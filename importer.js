/* ZF Employee Accounting — Smart Excel (.xlsx, .xls, .csv) & PDF (.pdf) Auto-Importer */
(function () {
  "use strict";

  const XLSX_CDNS = [
    "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js",
    "https://unpkg.com/xlsx@0.18.5/dist/xlsx.full.min.js",
  ];

  const PDFJS_CDNS = [
    {
      lib: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js",
      worker: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js",
    },
    {
      lib: "https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.min.js",
      worker: "https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js",
    },
  ];

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[data-dynamic-src="${src}"]`);
      if (existing && existing.dataset.loaded === "1") return resolve();
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.dataset.dynamicSrc = src;
      s.onload = () => {
        s.dataset.loaded = "1";
        resolve();
      };
      s.onerror = () => {
        s.remove();
        reject(new Error("Failed to load " + src));
      };
      document.head.appendChild(s);
    });
  }

  async function ensureXLSX() {
    if (window.XLSX) return window.XLSX;
    for (const url of XLSX_CDNS) {
      try {
        await loadScript(url);
        if (window.XLSX) return window.XLSX;
      } catch (_) {}
    }
    throw new Error("Could not load Excel parser library. Check internet connection or upload a .csv file.");
  }

  async function ensurePDFJS() {
    if (window.pdfjsLib) return window.pdfjsLib;
    for (const pair of PDFJS_CDNS) {
      try {
        await loadScript(pair.lib);
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = pair.worker;
          return window.pdfjsLib;
        }
      } catch (_) {}
    }
    throw new Error("Could not load PDF parser library. Check your internet connection and try again.");
  }

  // ==================== VALUE NORMALIZERS ====================
  function todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function parseDateValue(val) {
    if (val == null || val === "") return todayISO();
    if (val instanceof Date && !isNaN(val.getTime())) {
      return `${val.getFullYear()}-${String(val.getMonth() + 1).padStart(2, "0")}-${String(val.getDate()).padStart(2, "0")}`;
    }
    // Excel serial number (between year 1980 and 2100)
    if (typeof val === "number" && val > 29000 && val < 75000) {
      const utc = new Date(Math.round((val - 25569) * 86400 * 1000));
      if (!isNaN(utc.getTime())) {
        return `${utc.getUTCFullYear()}-${String(utc.getUTCMonth() + 1).padStart(2, "0")}-${String(utc.getUTCDate()).padStart(2, "0")}`;
      }
    }
    const str = String(val).trim();
    if (!str) return todayISO();

    // YYYY-MM-DD or YYYY/MM/DD
    let m = str.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
    if (m) return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;

    // DD-MM-YYYY or DD/MM/YYYY
    m = str.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
    if (m) {
      const a = parseInt(m[1], 10);
      const b = parseInt(m[2], 10);
      const yr = m[3];
      // Prefer DD/MM/YYYY unless second part > 12
      const day = b > 12 ? b : a;
      const mon = b > 12 ? a : b;
      if (mon >= 1 && mon <= 12 && day >= 1 && day <= 31) {
        return `${yr}-${String(mon).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      }
    }

    const parsed = Date.parse(str);
    if (!isNaN(parsed)) {
      const d = new Date(parsed);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }
    return todayISO();
  }

  function parseMoney(val) {
    if (typeof val === "number" && !isNaN(val)) return Math.max(0, Math.round(val * 100) / 100);
    const s = String(val == null ? "" : val)
      .replace(/,/g, "")
      .replace(/[^\d.-]/g, "");
    const n = parseFloat(s);
    return isNaN(n) ? 0 : Math.max(0, Math.round(n * 100) / 100);
  }

  function matchSectionByName(text, sections) {
    const low = String(text || "").trim().toLowerCase();
    if (!low) return null;
    // Exact key or label match first
    for (const s of sections) {
      if (s.key.toLowerCase() === low || s.label.toLowerCase() === low) return s.key;
    }
    // Issue visa before generic visa
    if (low.includes("issue") && low.includes("visa")) {
      const iv = sections.find((s) => s.key === "issue-visa" || (s.label.toLowerCase().includes("issue") && s.label.toLowerCase().includes("visa")));
      if (iv) return iv.key;
    }
    for (const s of sections) {
      if (low.includes(s.label.toLowerCase()) || s.label.toLowerCase().includes(low)) return s.key;
    }
    if (low.includes("kafala") || low.includes("transfer") || low.includes("sponsor")) {
      const t = sections.find((s) => s.key === "transfer");
      if (t) return t.key;
    }
    if (low.includes("worker") || low.includes("onboard") || low.includes("staff") || low.includes("new")) {
      const nw = sections.find((s) => s.key === "new-worker");
      if (nw) return nw.key;
    }
    if (low.includes("visa") || low.includes("iqama") || low.includes("re-entry") || low.includes("passport")) {
      const v = sections.find((s) => s.key === "visa");
      if (v) return v.key;
    }
    return null;
  }

  function normalizeStatus(rawStatus, section) {
    const statuses = (section && section.statuses) || ["Completed", "Processing", "Pending", "Cancelled"];
    const s = String(rawStatus || "").trim();
    if (!s) return statuses[0] || "Pending";
    const low = s.toLowerCase();
    for (const opt of statuses) {
      if (opt.toLowerCase() === low) return opt;
    }
    if (low.includes("pend") || low.includes("wait") || low.includes("বাকি")) {
      return statuses.find((x) => x.toLowerCase().includes("pend")) || "Pending";
    }
    if (low.includes("done") || low.includes("comp") || low.includes("paid") || low.includes("approv") || low.includes("issu") || low.includes("activ")) {
      return statuses[0];
    }
    if (low.includes("proc") || low.includes("prog") || low.includes("onboard")) {
      return statuses[1] || statuses[0];
    }
    if (low.includes("cancel") || low.includes("reject") || low.includes("expir") || low.includes("left")) {
      return statuses[statuses.length - 1] || s;
    }
    return s;
  }

  // ==================== CSV PARSER (OFFLINE-SAFE) ====================
  function parseCSVText(text) {
    const clean = String(text || "").replace(/^\uFEFF/, "");
    const rows = [];
    let row = [];
    let cell = "";
    let inQuotes = false;

    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      if (inQuotes) {
        if (ch === '"') {
          if (clean[i + 1] === '"') {
            cell += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          cell += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ",") {
          row.push(cell.trim());
          cell = "";
        } else if (ch === "\r" || ch === "\n") {
          if (ch === "\r" && clean[i + 1] === "\n") i++;
          row.push(cell.trim());
          if (row.some((c) => c !== "")) rows.push(row);
          row = [];
          cell = "";
        } else {
          cell += ch;
        }
      }
    }
    row.push(cell.trim());
    if (row.some((c) => c !== "")) rows.push(row);
    return rows;
  }

  // ==================== SMART TABLE HEADER & ROW MAPPER ====================
  const HEADER_PATTERNS = {
    section:  /^(section|sheet|category\s*tab|page|tab|বিভাগ)$/i,
    date:     /(date|তারিখ|created|issued\s*on|day|month)/i,
    name:     /(employee\s*name|worker\s*name|applicant\s*name|full\s*name|staff\s*name|person|নাম|^name$)/i,
    docNo:    /(iqama|passport|visa\s*no|visa\s*number|id\s*no|id\s*number|border|ref|national\s*id|ইকামা|পাসপোর্ট|ভিসা\s*নং)/i,
    type:     /(transfer\s*type|visa\s*type|profession|nationality|job\s*role|role|designation|position|category|^type$|পেশা|ক্যাটাগরি)/i,
    status:   /(status|state|স্ট্যাটাস|অবস্থা)/i,
    cost:     /(total\s*fee|total\s*cost|visa\s*fee|total\s*amount|total\s*\(|amount|fee|cost|salary|bill|charge|মোট|টাকা|খরচ|ফি)/i,
    paid:     /(^paid|paid\s*\(|settled|received|advance|deposit|পরিশোধ|জমা)/i,
    due:      /(^due|due\s*\(|balance|remaining|unpaid|বাকি|বকেয়া)/i,
    notes:    /(note|remark|expiry|comment|detail|description|মন্তব্য|নোট)/i,
  };

  function detectHeaderRow(matrix) {
    let bestRowIdx = -1;
    let bestScore = 0;
    let bestMap = {};

    const scanLimit = Math.min(matrix.length, 25);
    for (let r = 0; r < scanLimit; r++) {
      const row = matrix[r];
      if (!Array.isArray(row)) continue;
      const map = {};
      let score = 0;

      for (let c = 0; c < row.length; c++) {
        const cell = String(row[c] == null ? "" : row[c]).trim();
        if (!cell || cell.length > 40) continue;
        for (const [field, rx] of Object.entries(HEADER_PATTERNS)) {
          if (map[field] === undefined && rx.test(cell)) {
            map[field] = c;
            score += field === "name" ? 3 : field === "cost" || field === "paid" || field === "docNo" ? 2 : 1;
            break;
          }
        }
      }

      if (score > bestScore && (map.name !== undefined || score >= 4)) {
        bestScore = score;
        bestRowIdx = r;
        bestMap = map;
      }
    }

    return { headerIdx: bestRowIdx, colMap: bestMap, score: bestScore };
  }

  function isTotalOrBoilerplateRow(nameVal, rawRow) {
    const lowName = String(nameVal || "").trim().toLowerCase();
    const joined = rawRow.map((x) => String(x == null ? "" : x).trim().toLowerCase()).join(" ");
    if (/^(grand\s*total|total|sub\s*total|sum|মোট)(\s|$|:)/i.test(lowName)) return true;
    if (/\d+\s*entries/.test(lowName)) return true;
    if (/^(grand\s*total|total)\b/.test(joined.trim())) return true;
    if (joined.includes("back to home dashboard")) return true;
    if (joined.includes("overall pending due")) return true;
    return false;
  }

  function extractRowsFromMatrix(matrix, sheetName, sections, targetMode, defaultSecKey) {
    const { headerIdx, colMap } = detectHeaderRow(matrix);
    const out = [];

    // Resolve default section for this sheet
    const matchedSheetSec = targetMode === "auto" ? matchSectionByName(sheetName, sections) : targetMode;
    const fallbackSecKey = matchedSheetSec || defaultSecKey || (sections[0] && sections[0].key) || "transfer";

    if (headerIdx === -1) {
      // Fallback: if no header found, treat rows with text + number as generic employee entries
      for (let r = 0; r < matrix.length; r++) {
        const row = matrix[r];
        if (!Array.isArray(row)) continue;
        const nonEmpty = row.map((v) => String(v == null ? "" : v).trim()).filter(Boolean);
        if (nonEmpty.length < 2) continue;
        if (isTotalOrBoilerplateRow(nonEmpty[0], row)) continue;
        const nameCandidate = nonEmpty.find((v) => /[a-zA-Z\u0980-\u09FF]{3,}/.test(v) && !/^\d{4}-\d{2}-\d{2}$/.test(v));
        if (!nameCandidate) continue;
        const nums = nonEmpty.filter((v) => /^[\d,.\s]+$/.test(v.replace(/SAR|BDT|AED|\$|৳/gi, "").trim())).map(parseMoney);
        const secObj = sections.find((s) => s.key === fallbackSecKey) || sections[0];
        out.push({
          selected: true,
          section: fallbackSecKey,
          date: todayISO(),
          name: nameCandidate,
          docNo: nonEmpty.find((v) => /^[A-Z]{0,2}\d{6,12}$/i.test(v)) || "",
          type: (secObj && secObj.types && secObj.types[0]) || "",
          status: (secObj && secObj.statuses && secObj.statuses[0]) || "Pending",
          cost: nums[0] || 0,
          paid: nums[1] || 0,
          notes: `Imported from ${sheetName || "file"}`,
        });
      }
      return out;
    }

    for (let r = headerIdx + 1; r < matrix.length; r++) {
      const row = matrix[r];
      if (!Array.isArray(row)) continue;

      const getVal = (field) => (colMap[field] !== undefined ? row[colMap[field]] : "");
      const rawName = String(getVal("name") == null ? "" : getVal("name")).trim();
      const rawDoc = String(getVal("docNo") == null ? "" : getVal("docNo")).trim();
      const rawCost = getVal("cost");
      const rawPaid = getVal("paid");
      const rawDue = getVal("due");

      // Skip blank lines
      if (!rawName && !rawDoc && !rawCost && !rawPaid) continue;
      if (isTotalOrBoilerplateRow(rawName, row)) continue;
      // Require at least a name or docNo
      if (!rawName && !rawDoc) continue;

      let secKey = fallbackSecKey;
      const rowSecVal = String(getVal("section") == null ? "" : getVal("section")).trim();
      if (targetMode === "auto" && rowSecVal) {
        const mSec = matchSectionByName(rowSecVal, sections);
        if (mSec) secKey = mSec;
      }
      const secObj = sections.find((s) => s.key === secKey) || sections[0];

      let cost = parseMoney(rawCost);
      let paid = parseMoney(rawPaid);
      const due = parseMoney(rawDue);
      if (cost === 0 && (paid > 0 || due > 0)) cost = paid + due;

      out.push({
        selected: true,
        section: secKey,
        date: parseDateValue(getVal("date")),
        name: rawName || `Worker ${rawDoc}`,
        docNo: rawDoc,
        type: String(getVal("type") == null ? "" : getVal("type")).trim() || ((secObj && secObj.types && secObj.types[0]) || ""),
        status: normalizeStatus(getVal("status"), secObj),
        cost,
        paid,
        notes: String(getVal("notes") == null ? "" : getVal("notes")).trim(),
      });
    }

    return out;
  }

  // ==================== EXCEL FILE PARSER (.xlsx / .xls / .csv) ====================
  async function parseSpreadsheetFile(file, sections, targetMode, defaultSecKey) {
    const ext = (file.name.split(".").pop() || "").toLowerCase();

    if (ext === "csv") {
      const text = await file.text();
      const matrix = parseCSVText(text);
      const rows = extractRowsFromMatrix(matrix, file.name.replace(/\.csv$/i, ""), sections, targetMode, defaultSecKey);
      return { rows, note: `Parsed CSV "${file.name}" (${rows.length} rows found).` };
    }

    const XLSX = await ensureXLSX();
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, { type: "array", cellDates: false });
    const allRows = [];
    const sheetSummary = [];

    const nonHomeSheets = wb.SheetNames.filter((n) => !/^(home|dashboard|overview|summary)$/i.test(n.trim()));
    const sheetsToScan = nonHomeSheets.length ? nonHomeSheets : wb.SheetNames;

    for (const sname of sheetsToScan) {
      const ws = wb.Sheets[sname];
      if (!ws) continue;
      const matrix = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "", raw: true });
      const extracted = extractRowsFromMatrix(matrix, sname, sections, targetMode, defaultSecKey);
      if (extracted.length) {
        allRows.push(...extracted);
        sheetSummary.push(`${sname}: ${extracted.length}`);
      }
    }

    return {
      rows: allRows,
      note: sheetSummary.length
        ? `Parsed Excel "${file.name}" (${sheetSummary.join(", ")}).`
        : `Read Excel "${file.name}", but no employee rows were detected.`,
    };
  }

  // ==================== PDF FILE PARSER (.pdf) ====================
  async function extractPdfLines(file) {
    const pdfjsLib = await ensurePDFJS();
    const buf = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
    const allLines = [];

    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      const items = content.items
        .map((it) => ({
          str: (it.str || "").trim(),
          x: it.transform ? it.transform[4] : 0,
          y: it.transform ? it.transform[5] : 0,
        }))
        .filter((it) => it.str.length > 0);

      // Group text items into visual lines by Y coordinate (tolerance 4pt)
      const groups = [];
      for (const it of items) {
        let g = groups.find((grp) => Math.abs(grp.y - it.y) <= 4.5);
        if (!g) {
          g = { y: it.y, items: [] };
          groups.push(g);
        }
        g.items.push(it);
      }

      groups.sort((a, b) => b.y - a.y); // top-to-bottom
      for (const g of groups) {
        g.items.sort((a, b) => a.x - b.x); // left-to-right
        // Split into column segments when large horizontal gap (> 18pt) exists
        const cells = [];
        let cur = "";
        let prevX = null;
        for (const it of g.items) {
          if (prevX !== null && it.x - prevX > 22) {
            if (cur.trim()) cells.push(cur.trim());
            cur = it.str;
          } else {
            cur = cur ? cur + " " + it.str : it.str;
          }
          prevX = it.x + it.str.length * 4.5;
        }
        if (cur.trim()) cells.push(cur.trim());
        allLines.push({
          text: g.items.map((i) => i.str).join(" ").trim(),
          cells,
        });
      }
    }

    return { numPages: pdf.numPages, lines: allLines };
  }

  function extractSingleEmployeeFromPdfText(fullText, fileName, sections, targetMode, defaultSecKey) {
    const cleanFileBase = fileName.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim();

    function grab(regexes) {
      for (const rx of regexes) {
        const m = fullText.match(rx);
        if (m && m[1] && m[1].trim()) return m[1].trim();
      }
      return "";
    }

    const name = grab([
      /(?:employee|worker|applicant|full|holder|beneficiary)\s*name\s*[:\-]\s*([^\n\r|]{2,60})/i,
      /(?:^|\n)\s*name\s*[:\-]\s*([^\n\r|]{2,60})/i,
      /الاسم\s*[:\-]?\s*([^\n\r]{2,60})/,
      /নাম\s*[:\-]\s*([^\n\r]{2,60})/,
    ]) || cleanFileBase;

    const docNo = grab([
      /(?:iqama|id\s*no\.?|id\s*number|border\s*no\.?|national\s*id)\s*[:\-]\s*([A-Z0-9-]{6,16})/i,
      /(?:passport\s*no\.?|passport\s*number|passport)\s*[:\-]\s*([A-Z0-9-]{6,15})/i,
      /(?:visa\s*no\.?|visa\s*number|entry\s*number|رقم\s*التأشيرة|رقم\s*الإقامة|رقم\s*الجواز)\s*[:\-]?\s*([A-Z0-9-]{6,16})/i,
      /\b([12]\d{9})\b/,            // Saudi 10-digit Iqama / ID
      /\b(60\d{8})\b/,              // Saudi 10-digit Visa number
      /\b([A-Z]{1,2}\d{7,9})\b/,    // Passport number pattern
    ]);

    const rawDate = grab([
      /(?:issue\s*date|transfer\s*date|arrival\s*date|joining\s*date|date)\s*[:\-]\s*(\d{4}[-/.]\d{1,2}[-/.]\d{1,2}|\d{1,2}[-/.]\d{1,2}[-/.]\d{4})/i,
      /\b(\d{4}[-/.]\d{2}[-/.]\d{2})\b/,
      /\b(\d{2}[-/.]\d{2}[-/.]\d{4})\b/,
    ]);

    const typeVal = grab([
      /(?:transfer\s*type|visa\s*type|profession|occupation|job\s*title|job\s*role|position|category)\s*[:\-]\s*([^\n\r|]{2,45})/i,
      /(?:nationality)\s*[:\-]\s*([^\n\r|]{2,35})/i,
    ]);

    const rawStatus = grab([
      /(?:status|state)\s*[:\-]\s*([A-Za-z\s/-]{3,24})/i,
    ]);

    const rawCost = grab([
      /(?:total\s*fee|total\s*cost|visa\s*fee|total\s*amount|grand\s*total|amount|fee|cost|salary)\s*[:\-]?\s*(?:SAR|BDT|AED|\$|৳)?\s*([\d,]+(?:\.\d{1,2})?)/i,
      /(?:SAR|SR)\s*([\d,]+(?:\.\d{1,2})?)/i,
    ]);

    const rawPaid = grab([
      /(?:paid\s*amount|amount\s*paid|paid|settled|received)\s*[:\-]?\s*(?:SAR|BDT|AED|\$|৳)?\s*([\d,]+(?:\.\d{1,2})?)/i,
    ]);

    const expiry = grab([
      /(?:expiry\s*date|valid\s*until|expires)\s*[:\-]\s*([^\n\r|]{4,28})/i,
    ]);

    // Auto-detect section from PDF content if targetMode === "auto"
    let secKey = targetMode === "auto" ? matchSectionByName(fullText.slice(0, 600) + " " + fileName, sections) : targetMode;
    secKey = secKey || defaultSecKey || (sections[0] && sections[0].key) || "transfer";
    const secObj = sections.find((s) => s.key === secKey) || sections[0];

    const cost = parseMoney(rawCost);
    const paid = parseMoney(rawPaid);

    return {
      selected: true,
      section: secKey,
      date: parseDateValue(rawDate),
      name: name.slice(0, 80),
      docNo: docNo.slice(0, 30),
      type: typeVal || ((secObj && secObj.types && secObj.types[0]) || ""),
      status: normalizeStatus(rawStatus || (paid > 0 && paid >= cost && cost > 0 ? secObj.statuses[0] : "Pending"), secObj),
      cost,
      paid,
      notes: [expiry ? `Expiry: ${expiry}` : "", `PDF: ${fileName}`].filter(Boolean).join(" • "),
    };
  }

  async function parsePdfFile(file, sections, targetMode, defaultSecKey) {
    const { numPages, lines } = await extractPdfLines(file);
    const fullText = lines.map((l) => l.text).join("\n");

    if (!fullText.trim()) {
      // Scanned image PDF — still give the user a clean editable row in preview!
      const secKey = (targetMode !== "auto" && targetMode) || defaultSecKey || (sections[0] && sections[0].key) || "transfer";
      const secObj = sections.find((s) => s.key === secKey) || sections[0];
      return {
        rows: [
          {
            selected: true,
            section: secKey,
            date: todayISO(),
            name: file.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim(),
            docNo: "",
            type: (secObj && secObj.types && secObj.types[0]) || "",
            status: "Pending",
            cost: 0,
            paid: 0,
            notes: `Scanned PDF (${file.name}) — fill details above`,
          },
        ],
        warning: true,
        note: `"${file.name}" looks like a scanned/image PDF (no selectable text). Added an editable row below so you can quickly complete the numbers.`,
      };
    }

    // 1. Try table extraction first if PDF has tabular rows (multiple lines with >= 3 cells)
    const matrix = lines.map((l) => l.cells);
    const { headerIdx } = detectHeaderRow(matrix);
    if (headerIdx !== -1) {
      const tableRows = extractRowsFromMatrix(matrix, file.name.replace(/\.pdf$/i, ""), sections, targetMode, defaultSecKey);
      if (tableRows.length > 0) {
        return {
          rows: tableRows,
          note: `Extracted ${tableRows.length} employee table row(s) from PDF "${file.name}" (${numPages} page${numPages > 1 ? "s" : ""}).`,
        };
      }
    }

    // 2. Fallback: Single employee document PDF (Visa / Iqama / Transfer slip / Offer letter)
    const singleRow = extractSingleEmployeeFromPdfText(fullText, file.name, sections, targetMode, defaultSecKey);
    return {
      rows: [singleRow],
      note: `Extracted employee details from PDF "${file.name}" (${numPages} page${numPages > 1 ? "s" : ""}). Review & click Import!`,
    };
  }

  // ==================== PUBLIC API ====================
  async function parseFiles(fileList, sections, targetMode, defaultSecKey) {
    const files = Array.from(fileList || []);
    const allRows = [];
    const notes = [];
    let hasWarning = false;

    for (const file of files) {
      const ext = (file.name.split(".").pop() || "").toLowerCase();
      if (ext === "pdf") {
        const res = await parsePdfFile(file, sections, targetMode, defaultSecKey);
        allRows.push(...res.rows);
        notes.push(res.note);
        if (res.warning) hasWarning = true;
      } else if (["xlsx", "xls", "csv"].includes(ext)) {
        const res = await parseSpreadsheetFile(file, sections, targetMode, defaultSecKey);
        allRows.push(...res.rows);
        notes.push(res.note);
      } else {
        notes.push(`Skipped unsupported file "${file.name}". Please upload .xlsx, .xls, .csv, or .pdf.`);
        hasWarning = true;
      }
    }

    return { rows: allRows, notes, hasWarning };
  }

  window.ZFImporter = {
    parseFiles,
  };
})();
