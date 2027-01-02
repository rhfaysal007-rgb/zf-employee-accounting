/* ZF Employee Accounting — Universal Excel (.xlsx, .xls, .csv) & PDF (.pdf) Auto-Schema Importer */
(function () {
  "use strict";

  const XLSX_STYLED_CDNS = [
    "https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js",
    "https://unpkg.com/xlsx-js-style@1.2.0/dist/xlsx.bundle.js",
  ];
  const XLSX_CDNS = [
    ...XLSX_STYLED_CDNS,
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

  function parseDateValue(val, fallbackToday) {
    if (val == null || val === "") return fallbackToday ? todayISO() : "";
    if (val instanceof Date && !isNaN(val.getTime())) {
      return `${val.getFullYear()}-${String(val.getMonth() + 1).padStart(2, "0")}-${String(val.getDate()).padStart(2, "0")}`;
    }
    if (typeof val === "number" && val > 29000 && val < 75000) {
      const utc = new Date(Math.round((val - 25569) * 86400 * 1000));
      if (!isNaN(utc.getTime())) {
        return `${utc.getUTCFullYear()}-${String(utc.getUTCMonth() + 1).padStart(2, "0")}-${String(utc.getUTCDate()).padStart(2, "0")}`;
      }
    }
    const str = String(val).trim();
    if (!str) return fallbackToday ? todayISO() : "";

    let m = str.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
    if (m) return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;

    m = str.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
    if (m) {
      const a = parseInt(m[1], 10);
      const b = parseInt(m[2], 10);
      const yr = m[3];
      const day = b > 12 ? b : a;
      const mon = b > 12 ? a : b;
      if (mon >= 1 && mon <= 12 && day >= 1 && day <= 31) {
        return `${yr}-${String(mon).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      }
    }

    if (/[a-zA-Z]{3}/.test(str) && /\d{4}/.test(str)) {
      const parsed = Date.parse(str);
      if (!isNaN(parsed)) {
        const d = new Date(parsed);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      }
    }
    return fallbackToday ? todayISO() : str;
  }

  function parseMoney(val) {
    if (typeof val === "number" && Number.isFinite(val)) return Math.max(0, Math.round(val * 100) / 100);
    const s = String(val == null ? "" : val)
      .replace(/,/g, "")
      .replace(/[^\d.-]/g, "");
    const n = parseFloat(s);
    return isNaN(n) ? 0 : Math.max(0, Math.round(n * 100) / 100);
  }

  function isNumericLike(val) {
    if (typeof val === "number" && Number.isFinite(val)) return true;
    const s = String(val == null ? "" : val).trim();
    if (!s) return false;
    const cleaned = s.replace(/SAR|SR|BDT|AED|USD|\$|৳|,/gi, "").trim();
    return /^-?\d+(?:\.\d+)?$/.test(cleaned);
  }

  function isDateLike(val) {
    if (val instanceof Date && !isNaN(val.getTime())) return true;
    if (typeof val === "number" && val > 35000 && val < 65000) return true;
    const s = String(val == null ? "" : val).trim();
    return /^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(s) || /^\d{1,2}[-/.]\d{1,2}[-/.]\d{4}$/.test(s);
  }

  function formatCellText(val, forceDate) {
    if (val == null || val === "") return "";
    if (val instanceof Date && !isNaN(val.getTime())) return parseDateValue(val, false);
    if (forceDate) return parseDateValue(val, false);
    if (typeof val === "boolean") return val ? "Yes" : "No";
    return String(val).replace(/\s+/g, " ").trim();
  }

  function matchSectionByName(text, sections) {
    const low = String(text || "").trim().toLowerCase();
    if (!low) return null;
    for (const s of sections) {
      if (s.key.toLowerCase() === low || s.label.toLowerCase() === low) return s.key;
    }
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
    if (low.includes("visa") || low.includes("iqama") || low.includes("re-entry") || low.includes("passport") || low.includes("تأشير")) {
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

  // ==================== CSV PARSER ====================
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

  // ==================== UNIVERSAL HEADER & AUTO-COLUMN ENGINE ====================
  const CORE_HEADER_PATTERNS = {
    section:  /^(section|sheet|category\s*tab|page|tab|বিভাগ)$/i,
    date:     /^(date|issue\s*date|created|entry\s*date|visa\s*date|তারিখ|التاريخ|تاريخ)$/i,
    name:     /(employee\s*name|worker\s*name|applicant\s*name|customer\s*name|client\s*name|full\s*name|staff\s*name|^customer$|^employee$|^worker$|^name$|اسم\s*العامل|اسم\s*العميل|العميل|الاسم|নাম)/i,
    docNo:    /(iqama|passport|visa\s*no|visa\s*number|id\s*no|id\s*number|national\s*id|رقم\s*الإقامة|رقم\s*التأشيرة|رقم\s*الجواز|ইকামা|পাসপোর্ট|ভিসা\s*নং)/i,
    type:     /(transfer\s*type|visa\s*type|profession|occupation|job\s*role|job\s*title|^role$|^type$|designation|position|category|المهنة|نوع|পেশা|ক্যাটাগরি)/i,
    status:   /(^status$|^state$|visa\s*validity|validity|স্ট্যাটাস|অবস্থা|الحالة|صلاحية)/i,
    cost:     /(total\s*fee|total\s*cost|visa\s*fee|total\s*amount|total\s*\(|wakalah\s*price|^amount$|^fee$|^cost$|salary|bill|charge|السعر|سعر\s*الوكالة|মোট|টাকা|খরচ|ফি)/i,
    paid:     /(^paid|paid\s*\(|settled|received|advance|deposit|المدفوع|পরিশোধ|জমা)/i,
    due:      /(^due|due\s*\(|balance|remaining|unpaid|المتبقي|বাকি|বকেয়া)/i,
    notes:    /(^notes?$|^remarks?$|comment|description|expiry\s*\/\s*notes|ملاحظات|মন্তব্য|নোট)/i,
  };

  // Known Issue Visa 21-column keys (for seamless mapping when importing into Issue Visa!)
  const ISSUE_VISA_EXTRA_PATTERNS = {
    unn:                 /(^unn$|unified\s*no|الرقم\s*الموحد)/i,
    gosi:                /(^gosi$|التأمينات)/i,
    qiwa:                /(^qiwa$|قوى)/i,
    borderNo:            /(border\s*no|border\s*number|رقم\s*الحدود)/i,
    nationality:         /(nationality|الجنسية)/i,
    embassy:             /(embassy|السفارة)/i,
    invoiceNo:           /(invoice|فاتورة|رقم\s*الفاتورة)/i,
    customerPhone:       /(phone|mobile|whatsapp|جوال|رقم\s*الجوال)/i,
    initialPayment:      /(initial\s*pay|دفعة\s*أولى|الدفعة\s*الأولى)/i,
    wakalahDone:         /(wakalah\s*acc|accomplish|إنجاز\s*الوكالة)/i,
    wakalahDate:         /(wakalah\s*date|تاريخ\s*الوكالة)/i,
    afterWakalahPayment: /(after\s*wakalah|بعد\s*الوكالة)/i,
    broker:              /(broker|agent|الوسيط|المكتب)/i,
    issuingAuthority:    /(issuing\s*auth|جهة\s*الإصدار)/i,
  };

  function isSerialIndexHeader(text) {
    return /^(#|sl\.?|sr\.?|s\.?\s*no\.?|no\.?|id|رقم|م)$/i.test(String(text || "").trim());
  }

  function isLikelyHeaderText(val) {
    const s = String(val == null ? "" : val).trim();
    if (!s) return false;
    if (s.length > 75) return false;
    // Pure numbers, 10-digit IDs, or dates are data, not headers
    if (/^[\d,.\s+-]+$/.test(s)) return false;
    if (/^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(s)) return false;
    if (/^\d{1,2}[-/.]\d{1,2}[-/.]\d{4}$/.test(s)) return false;
    // Contains letters (English, Arabic, Bengali, etc.)
    return /[a-zA-Z\u0600-\u06FF\u0980-\u09FF]/.test(s);
  }

  function isTotalOrBoilerplateRow(row) {
    const nonEmpty = row.map((x) => String(x == null ? "" : x).trim()).filter(Boolean);
    if (!nonEmpty.length) return true;
    const first = nonEmpty[0].toLowerCase();
    const joined = nonEmpty.join(" ").toLowerCase();
    if (/^(grand\s*total|total|sub\s*total|sum|الإجمالي|المجموع|মোট)(\s|$|:)/i.test(first)) return true;
    if (nonEmpty.length >= 2 && /^(grand\s*total|total|sub\s*total)$/i.test(nonEmpty[1])) return true;
    if (/^\d+\s*(entries|rows)$/i.test(first)) return true;
    if (joined.includes("back to home dashboard") || joined.includes("overall pending due")) return true;
    return false;
  }

  function findActiveColBounds(matrix) {
    let minC = Infinity;
    let maxC = -1;
    for (const row of matrix) {
      if (!Array.isArray(row)) continue;
      for (let c = 0; c < row.length; c++) {
        if (row[c] != null && String(row[c]).trim() !== "") {
          if (c < minC) minC = c;
          if (c > maxC) maxC = c;
        }
      }
    }
    if (maxC < minC) return { minC: 0, maxC: -1 };
    return { minC, maxC };
  }

  function detectSmartHeaderRow(matrix, minC, maxC) {
    const scanLimit = Math.min(matrix.length, 20);
    let bestIdx = -1;
    let bestScore = -1;

    for (let r = 0; r < scanLimit; r++) {
      const row = matrix[r];
      if (!Array.isArray(row)) continue;

      let nonEmpty = 0;
      let textHeaders = 0;
      let keywordHits = 0;
      let dataLikeCells = 0;

      for (let c = minC; c <= maxC; c++) {
        const val = row[c];
        const s = String(val == null ? "" : val).trim();
        if (!s) continue;
        nonEmpty++;
        if (isLikelyHeaderText(s)) {
          textHeaders++;
          let hit = false;
          for (const rx of Object.values(CORE_HEADER_PATTERNS)) {
            if (rx.test(s)) { keywordHits += 3; hit = true; break; }
          }
          if (!hit) {
            for (const rx of Object.values(ISSUE_VISA_EXTRA_PATTERNS)) {
              if (rx.test(s)) { keywordHits += 3; hit = true; break; }
            }
          }
        } else {
          dataLikeCells++;
        }
      }

      // Skip single-cell title banners (e.g. "Transfer Tracker" or "VISAs Aljubail Office 5")
      if (nonEmpty < 2) continue;

      // Score strongly prefers rows with many text headers, keyword hits, and few pure-number/date data cells
      const score = keywordHits + textHeaders * 2 - dataLikeCells * 3;
      if (score > bestScore && textHeaders >= 2) {
        bestScore = score;
        bestIdx = r;
      }
    }

    // Check if the row right AFTER bestIdx is also a bilingual header row (e.g. Arabic header row above English header row!)
    if (bestIdx !== -1 && bestIdx + 1 < matrix.length) {
      const curRow = matrix[bestIdx] || [];
      const nextRow = matrix[bestIdx + 1] || [];
      let nextNonEmpty = 0, nextText = 0, nextData = 0;
      for (let c = minC; c <= maxC; c++) {
        const s = String(nextRow[c] == null ? "" : nextRow[c]).trim();
        if (!s) continue;
        nextNonEmpty++;
        if (isLikelyHeaderText(s)) nextText++;
        else nextData++;
      }
      // If next row has >= 60% text headers and almost no numeric/date data AND >= as many columns as curRow,
      // then curRow was likely a group/Arabic sub-header and nextRow is the real column header!
      let curNonEmpty = 0;
      for (let c = minC; c <= maxC; c++) {
        if (String(curRow[c] == null ? "" : curRow[c]).trim()) curNonEmpty++;
      }
      if (nextNonEmpty >= 3 && nextData === 0 && nextText >= nextNonEmpty * 0.8 && nextNonEmpty >= curNonEmpty) {
        // Combine bilingual labels if curRow has complementary text (e.g., Arabic + English), else prefer nextRow
        bestIdx = bestIdx + 1;
      }
    }

    return bestIdx;
  }

  function makeColId(label, idx, usedIds) {
    const slug = String(label || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 28);
    let id = slug ? `imp_${slug}` : `imp_col_${idx + 1}`;
    let n = 2;
    while (usedIds.has(id)) {
      id = `${slug ? "imp_" + slug : "imp_col"}_${n++}`;
    }
    usedIds.add(id);
    return id;
  }

  function extractRowsAndColumnsFromMatrix(matrix, sheetName, sections, targetMode, defaultSecKey) {
    const { minC, maxC } = findActiveColBounds(matrix);
    if (maxC < minC) return { rows: [], detectedColumns: [] };

    const matchedSheetSec = targetMode === "auto" ? matchSectionByName(sheetName, sections) : targetMode;
    const fallbackSecKey = matchedSheetSec || defaultSecKey || (sections[0] && sections[0].key) || "transfer";
    const fallbackSec = sections.find((s) => s.key === fallbackSecKey) || sections[0];
    const isTargetIssueVisa = fallbackSec && (fallbackSec.key === "issue-visa" || fallbackSec.layout === "issue-visa-excel");

    const headerIdx = detectSmartHeaderRow(matrix, minC, maxC);
    const dataStartRow = headerIdx !== -1 ? headerIdx + 1 : 0;

    // Collect every active column index between minC and maxC that actually has header OR data
    const activeCols = [];
    for (let c = minC; c <= maxC; c++) {
      let hasAny = false;
      const hdrTxt = headerIdx !== -1 ? formatCellText(matrix[headerIdx][c], false) : "";
      if (hdrTxt) hasAny = true;
      if (!hasAny) {
        for (let r = dataStartRow; r < matrix.length; r++) {
          if (matrix[r] && matrix[r][c] != null && String(matrix[r][c]).trim() !== "") {
            hasAny = true;
            break;
          }
        }
      }
      if (hasAny) {
        // Also peek 1 row above headerIdx in case a column's label sits in a merged header cell above
        let fallbackHdr = hdrTxt;
        if (!fallbackHdr && headerIdx > 0 && matrix[headerIdx - 1]) {
          fallbackHdr = formatCellText(matrix[headerIdx - 1][c], false);
        }
        activeCols.push({
          colIdx: c,
          rawLabel: fallbackHdr || `Column ${activeCols.length + 1}`,
        });
      }
    }

    if (!activeCols.length) return { rows: [], detectedColumns: [] };

    // Map each active column to either:
    //  - a core field (date, name, docNo, type, status, cost, paid, due, notes, section)
    //  - an Issue Visa built-in extra field (when target is Issue Visa)
    //  - a skipped pure serial-number column (# / S.No where values are 1,2,3...)
    //  - OR an auto-created custom column!
    const usedCore = {};
    const usedIv = {};
    const usedExtraIds = new Set();
    const existingExtraByLabel = new Map();
    if (fallbackSec && Array.isArray(fallbackSec.extraColumns)) {
      for (const ec of fallbackSec.extraColumns) {
        existingExtraByLabel.set(String(ec.label || "").trim().toLowerCase(), ec);
        usedExtraIds.add(ec.id);
      }
    }

    const colDescriptors = [];
    const detectedColumns = [];

    for (let i = 0; i < activeCols.length; i++) {
      const { colIdx, rawLabel } = activeCols[i];
      const lbl = rawLabel.slice(0, 60);

      // Sample values in this column to infer type & check if it's just row numbers 1,2,3...
      const samples = [];
      for (let r = dataStartRow; r < matrix.length && samples.length < 20; r++) {
        const row = matrix[r];
        if (!Array.isArray(row) || isTotalOrBoilerplateRow(row)) continue;
        const v = row[colIdx];
        if (v != null && String(v).trim() !== "") samples.push(v);
      }

      // Skip pure 1,2,3... serial column if header is "#" / "S.No"
      if (isSerialIndexHeader(lbl) && samples.length > 0 && samples.every((v, idx) => Number(v) === idx + 1)) {
        continue;
      }

      // 1. Check Issue Visa built-in fields first when targeting Issue Visa
      let matchedIv = null;
      if (isTargetIssueVisa) {
        for (const [ivKey, rx] of Object.entries(ISSUE_VISA_EXTRA_PATTERNS)) {
          if (!usedIv[ivKey] && rx.test(lbl)) {
            matchedIv = ivKey;
            usedIv[ivKey] = true;
            break;
          }
        }
      }
      if (matchedIv) {
        colDescriptors.push({ colIdx, role: "iv-extra", key: matchedIv, label: lbl });
        continue;
      }

      // 2. Check Core fields (only if header row exists!)
      let matchedCore = null;
      if (headerIdx !== -1) {
        for (const [field, rx] of Object.entries(CORE_HEADER_PATTERNS)) {
          if (!usedCore[field] && rx.test(lbl)) {
            matchedCore = field;
            usedCore[field] = true;
            break;
          }
        }
      }
      if (matchedCore) {
        colDescriptors.push({ colIdx, role: "core", field: matchedCore, label: lbl });
        continue;
      }

      // 3. Otherwise -> Auto-Create (or reuse existing) Custom Column!
      const lowLbl = lbl.toLowerCase();
      const existingCol = existingExtraByLabel.get(lowLbl);

      // Infer data type from sample cells
      let inferredType = "text";
      if (samples.length > 0) {
        const allDates = samples.every((v) => isDateLike(v)) && /(date|expiry|تاريخ|তারিখ)/i.test(lbl);
        const allNums = samples.every((v) => isNumericLike(v)) && !/(phone|mobile|iqama|passport|visa|unn|gosi|qiwa|border|id|invoice|no|رقم|জوال)/i.test(lbl);
        if (allDates) inferredType = "date";
        else if (allNums) inferredType = "number";
      }

      const colMeta = existingCol
        ? { id: existingCol.id, label: existingCol.label, type: existingCol.type || inferredType, isExisting: true }
        : { id: makeColId(lbl, i, usedExtraIds), label: lbl, type: inferredType, isExisting: false };

      detectedColumns.push(colMeta);
      colDescriptors.push({ colIdx, role: "custom", colMeta, label: lbl });
    }

    // Extract ALL data rows!
    const rows = [];
    for (let r = dataStartRow; r < matrix.length; r++) {
      const rawRow = matrix[r];
      if (!Array.isArray(rawRow)) continue;

      // Skip blank rows & Total rows
      let nonEmptyCount = 0;
      for (let c = minC; c <= maxC; c++) {
        if (rawRow[c] != null && String(rawRow[c]).trim() !== "") nonEmptyCount++;
      }
      if (nonEmptyCount === 0) continue;
      if (isTotalOrBoilerplateRow(rawRow)) continue;

      // Skip repeated header row mid-sheet
      if (headerIdx !== -1) {
        let sameAsHeader = 0;
        for (const d of colDescriptors) {
          if (formatCellText(rawRow[d.colIdx], false).toLowerCase() === d.label.toLowerCase()) sameAsHeader++;
        }
        if (sameAsHeader >= Math.max(3, Math.floor(colDescriptors.length * 0.7))) continue;
      }

      let secKey = fallbackSecKey;
      let dateVal = "";
      let nameVal = "";
      let docNoVal = "";
      let typeVal = "";
      let statusVal = "";
      let costVal = 0;
      let paidVal = 0;
      let dueVal = 0;
      let notesVal = "";
      const extra = {};

      for (const desc of colDescriptors) {
        const rawCell = rawRow[desc.colIdx];
        if (rawCell == null || String(rawCell).trim() === "") continue;

        if (desc.role === "core") {
          switch (desc.field) {
            case "section": {
              if (targetMode === "auto") {
                const m = matchSectionByName(formatCellText(rawCell, false), sections);
                if (m) secKey = m;
              }
              break;
            }
            case "date":   dateVal = parseDateValue(rawCell, false); break;
            case "name":   nameVal = formatCellText(rawCell, false); break;
            case "docNo":  docNoVal = formatCellText(rawCell, false); break;
            case "type":   typeVal = formatCellText(rawCell, false); break;
            case "status": statusVal = formatCellText(rawCell, false); break;
            case "cost":   costVal = parseMoney(rawCell); break;
            case "paid":   paidVal = parseMoney(rawCell); break;
            case "due":    dueVal = parseMoney(rawCell); break;
            case "notes":  notesVal = formatCellText(rawCell, false); break;
          }
        } else if (desc.role === "iv-extra") {
          const isDt = desc.key === "wakalahDate";
          extra[desc.key] = formatCellText(rawCell, isDt);
        } else if (desc.role === "custom") {
          const cm = desc.colMeta;
          if (cm.type === "number") {
            extra[cm.id] = parseMoney(rawCell);
          } else if (cm.type === "date") {
            extra[cm.id] = parseDateValue(rawCell, false);
          } else {
            extra[cm.id] = formatCellText(rawCell, false);
          }
        }
      }

      // If no explicit Name column existed or Name was blank on this row, pick the first meaningful text cell so ZERO rows are dropped!
      if (!nameVal) {
        const firstMeaningful = Object.values(extra).find((v) => typeof v === "string" && v.trim().length > 0);
        nameVal = docNoVal || firstMeaningful || typeVal || `Row ${rows.length + 1}`;
      }

      const secObj = sections.find((s) => s.key === secKey) || fallbackSec;
      if (costVal === 0 && (paidVal > 0 || dueVal > 0)) costVal = paidVal + dueVal;

      rows.push({
        selected: true,
        section: secKey,
        date: dateVal || todayISO(),
        name: String(nameVal).slice(0, 200),
        docNo: String(docNoVal).slice(0, 100),
        type: String(typeVal || ((secObj && secObj.types && secObj.types[0]) || "")).slice(0, 120),
        status: normalizeStatus(statusVal, secObj),
        cost: costVal,
        paid: paidVal,
        notes: String(notesVal).slice(0, 1000),
        extra,
      });
    }

    return { rows, detectedColumns, targetSecKey: fallbackSecKey };
  }

  // ==================== EXCEL FILE PARSER (.xlsx / .xls / .csv) ====================
  async function parseSpreadsheetFile(file, sections, targetMode, defaultSecKey) {
    const ext = (file.name.split(".").pop() || "").toLowerCase();

    if (ext === "csv") {
      const text = await file.text();
      const matrix = parseCSVText(text);
      const res = extractRowsAndColumnsFromMatrix(matrix, file.name.replace(/\.csv$/i, ""), sections, targetMode, defaultSecKey);
      const newCols = res.detectedColumns.filter((c) => !c.isExisting);
      return {
        rows: res.rows,
        detectedColumnsBySection: { [res.targetSecKey]: res.detectedColumns },
        note: `Parsed CSV "${file.name}": ${res.rows.length} row(s)` + (newCols.length ? ` + ${newCols.length} new column(s) auto-detected` : "") + ".",
      };
    }

    const XLSX = await ensureXLSX();
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, { type: "array", cellDates: false });
    const allRows = [];
    const detectedColumnsBySection = {};
    const sheetSummary = [];

    const nonHomeSheets = wb.SheetNames.filter((n) => !/^(home|dashboard|overview|summary)$/i.test(n.trim()));
    const sheetsToScan = nonHomeSheets.length ? nonHomeSheets : wb.SheetNames;

    for (const sname of sheetsToScan) {
      const ws = wb.Sheets[sname];
      if (!ws) continue;
      const matrix = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "", raw: true });
      const res = extractRowsAndColumnsFromMatrix(matrix, sname, sections, targetMode, defaultSecKey);
      if (res.rows.length) {
        allRows.push(...res.rows);
        const secKey = res.targetSecKey;
        if (!detectedColumnsBySection[secKey]) detectedColumnsBySection[secKey] = [];
        for (const col of res.detectedColumns) {
          if (!detectedColumnsBySection[secKey].some((x) => x.id === col.id || x.label.toLowerCase() === col.label.toLowerCase())) {
            detectedColumnsBySection[secKey].push(col);
          }
        }
        const newColCount = res.detectedColumns.filter((c) => !c.isExisting).length;
        sheetSummary.push(`${sname}: ${res.rows.length} rows` + (newColCount ? ` + ${newColCount} cols` : ""));
      }
    }

    return {
      rows: allRows,
      detectedColumnsBySection,
      note: sheetSummary.length
        ? `Loaded Excel "${file.name}" (${sheetSummary.join(" | ")}). All columns & rows will be auto-created!`
        : `Excel "${file.name}" appears to have no data cells.`,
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

      const groups = [];
      for (const it of items) {
        let g = groups.find((grp) => Math.abs(grp.y - it.y) <= 4.5);
        if (!g) {
          g = { y: it.y, items: [] };
          groups.push(g);
        }
        g.items.push(it);
      }

      groups.sort((a, b) => b.y - a.y);
      for (const g of groups) {
        g.items.sort((a, b) => a.x - b.x);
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
      /(?:employee|worker|applicant|customer|full|holder|beneficiary)\s*name\s*[:\-]\s*([^\n\r|]{2,60})/i,
      /(?:^|\n)\s*name\s*[:\-]\s*([^\n\r|]{2,60})/i,
      /الاسم\s*[:\-]?\s*([^\n\r]{2,60})/,
      /নাম\s*[:\-]\s*([^\n\r]{2,60})/,
    ]) || cleanFileBase;

    const docNo = grab([
      /(?:iqama|id\s*no\.?|id\s*number|border\s*no\.?|national\s*id)\s*[:\-]\s*([A-Z0-9-]{6,16})/i,
      /(?:passport\s*no\.?|passport\s*number|passport)\s*[:\-]\s*([A-Z0-9-]{6,15})/i,
      /(?:visa\s*no\.?|visa\s*number|entry\s*number|رقم\s*التأشيرة|رقم\s*الإقامة|رقم\s*الجواز)\s*[:\-]?\s*([A-Z0-9-]{6,16})/i,
      /\b([12]\d{9})\b/,
      /\b(60\d{8})\b/,
      /\b([A-Z]{1,2}\d{7,9})\b/,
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

    const rawStatus = grab([/(?:status|state)\s*[:\-]\s*([A-Za-z\s/-]{3,24})/i]);

    const rawCost = grab([
      /(?:total\s*fee|total\s*cost|visa\s*fee|total\s*amount|grand\s*total|amount|fee|cost|salary)\s*[:\-]?\s*(?:SAR|BDT|AED|\$|৳)?\s*([\d,]+(?:\.\d{1,2})?)/i,
      /(?:SAR|SR)\s*([\d,]+(?:\.\d{1,2})?)/i,
    ]);

    const rawPaid = grab([
      /(?:paid\s*amount|amount\s*paid|paid|settled|received)\s*[:\-]?\s*(?:SAR|BDT|AED|\$|৳)?\s*([\d,]+(?:\.\d{1,2})?)/i,
    ]);

    const expiry = grab([/(?:expiry\s*date|valid\s*until|expires)\s*[:\-]\s*([^\n\r|]{4,28})/i]);

    let secKey = targetMode === "auto" ? matchSectionByName(fullText.slice(0, 600) + " " + fileName, sections) : targetMode;
    secKey = secKey || defaultSecKey || (sections[0] && sections[0].key) || "transfer";
    const secObj = sections.find((s) => s.key === secKey) || sections[0];

    const cost = parseMoney(rawCost);
    const paid = parseMoney(rawPaid);

    return {
      selected: true,
      section: secKey,
      date: parseDateValue(rawDate, true),
      name: name.slice(0, 80),
      docNo: docNo.slice(0, 30),
      type: typeVal || ((secObj && secObj.types && secObj.types[0]) || ""),
      status: normalizeStatus(rawStatus || (paid > 0 && paid >= cost && cost > 0 ? secObj.statuses[0] : "Pending"), secObj),
      cost,
      paid,
      notes: [expiry ? `Expiry: ${expiry}` : "", `PDF: ${fileName}`].filter(Boolean).join(" • "),
      extra: {},
    };
  }

  async function parsePdfFile(file, sections, targetMode, defaultSecKey) {
    const { numPages, lines } = await extractPdfLines(file);
    const fullText = lines.map((l) => l.text).join("\n");

    if (!fullText.trim()) {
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
            extra: {},
          },
        ],
        detectedColumnsBySection: {},
        warning: true,
        note: `"${file.name}" looks like a scanned/image PDF (no selectable text). Added an editable row below.`,
      };
    }

    const matrix = lines.map((l) => l.cells);
    const { minC, maxC } = findActiveColBounds(matrix);
    const headerIdx = maxC >= minC ? detectSmartHeaderRow(matrix, minC, maxC) : -1;
    if (headerIdx !== -1 && maxC - minC >= 2) {
      const res = extractRowsAndColumnsFromMatrix(matrix, file.name.replace(/\.pdf$/i, ""), sections, targetMode, defaultSecKey);
      if (res.rows.length > 0) {
        return {
          rows: res.rows,
          detectedColumnsBySection: { [res.targetSecKey]: res.detectedColumns },
          note: `Extracted ${res.rows.length} table row(s) from PDF "${file.name}" (${numPages} page${numPages > 1 ? "s" : ""}).`,
        };
      }
    }

    const singleRow = extractSingleEmployeeFromPdfText(fullText, file.name, sections, targetMode, defaultSecKey);
    return {
      rows: [singleRow],
      detectedColumnsBySection: {},
      note: `Extracted employee details from PDF "${file.name}" (${numPages} page${numPages > 1 ? "s" : ""}).`,
    };
  }

  // ==================== PUBLIC API ====================
  async function parseFiles(fileList, sections, targetMode, defaultSecKey) {
    const files = Array.from(fileList || []);
    const allRows = [];
    const detectedColumnsBySection = {};
    const notes = [];
    let hasWarning = false;

    for (const file of files) {
      const ext = (file.name.split(".").pop() || "").toLowerCase();
      if (ext === "pdf") {
        const res = await parsePdfFile(file, sections, targetMode, defaultSecKey);
        allRows.push(...res.rows);
        notes.push(res.note);
        if (res.warning) hasWarning = true;
        if (res.detectedColumnsBySection) {
          for (const [k, cols] of Object.entries(res.detectedColumnsBySection)) {
            if (!detectedColumnsBySection[k]) detectedColumnsBySection[k] = [];
            for (const c of cols) {
              if (!detectedColumnsBySection[k].some((x) => x.id === c.id || x.label.toLowerCase() === c.label.toLowerCase())) {
                detectedColumnsBySection[k].push(c);
              }
            }
          }
        }
      } else if (["xlsx", "xls", "csv"].includes(ext)) {
        const res = await parseSpreadsheetFile(file, sections, targetMode, defaultSecKey);
        allRows.push(...res.rows);
        notes.push(res.note);
        if (res.detectedColumnsBySection) {
          for (const [k, cols] of Object.entries(res.detectedColumnsBySection)) {
            if (!detectedColumnsBySection[k]) detectedColumnsBySection[k] = [];
            for (const c of cols) {
              if (!detectedColumnsBySection[k].some((x) => x.id === c.id || x.label.toLowerCase() === c.label.toLowerCase())) {
                detectedColumnsBySection[k].push(c);
              }
            }
          }
        }
      } else {
        notes.push(`Skipped unsupported file "${file.name}". Please upload .xlsx, .xls, .csv, or .pdf.`);
        hasWarning = true;
      }
    }

    return { rows: allRows, detectedColumnsBySection, notes, hasWarning };
  }

  // ==================== EXACT EXCEL WORKBOOK & FORMULA PARSER ====================
  const OFFICE_THEME_HEX = [
    "FFFFFF", // 0 bg1
    "000000", // 1 tx1
    "E7E6E6", // 2 bg2
    "44546A", // 3 tx2
    "4472C4", // 4 accent1
    "ED7D31", // 5 accent2
    "A5A5A5", // 6 accent3
    "FFC000", // 7 accent4
    "5B9BD5", // 8 accent5
    "70AD47", // 9 accent6
  ];

  const INDEXED_HEX = {
    0: "000000", 1: "FFFFFF", 2: "FF0000", 3: "00FF00", 4: "0000FF", 5: "FFFF00", 6: "FF00FF", 7: "00FFFF",
    8: "000000", 9: "FFFFFF", 10: "FF0000", 11: "00FF00", 12: "0000FF", 13: "FFFF00", 14: "FF00FF", 15: "00FFFF",
    16: "800000", 17: "008000", 18: "000080", 19: "808000", 20: "800080", 21: "008080", 22: "C0C0C0", 23: "808080",
    24: "9999FF", 25: "993366", 26: "FFFFCC", 27: "CCFFFF", 28: "660066", 29: "FF8080", 30: "0066CC", 31: "CCCCFF",
    40: "00CCFF", 41: "CCFFFF", 42: "CCFFCC", 43: "FFFF99", 44: "99CCFF", 45: "FF99CC", 46: "CC99FF", 47: "FFCC99",
    48: "3366FF", 49: "33CCCC", 50: "99CC00", 51: "FFCC00", 52: "FF9900", 53: "FF6600", 54: "666699", 55: "969696",
    56: "003366", 57: "339966", 58: "003300", 59: "333300", 60: "993300", 61: "993366", 62: "333399", 63: "333333",
  };

  function applyTint(hex6, tint) {
    if (!hex6 || typeof tint !== "number" || Math.abs(tint) < 0.005) return "#" + hex6;
    const r = parseInt(hex6.slice(0, 2), 16);
    const g = parseInt(hex6.slice(2, 4), 16);
    const b = parseInt(hex6.slice(4, 6), 16);
    const adj = (ch) => {
      const val = tint < 0 ? ch * (1 + tint) : ch + (255 - ch) * tint;
      return Math.max(0, Math.min(255, Math.round(val))).toString(16).padStart(2, "0");
    };
    return "#" + adj(r) + adj(g) + adj(b);
  }

  function resolveXlsxColor(colorObj) {
    if (!colorObj || typeof colorObj !== "object") return "";
    if (colorObj.rgb && typeof colorObj.rgb === "string") {
      let clean = colorObj.rgb.replace(/^#/, "").trim();
      if (clean.length === 8) clean = clean.slice(2);
      if (/^[0-9a-fA-F]{6}$/.test(clean)) return applyTint(clean.toUpperCase(), colorObj.tint);
    }
    if (typeof colorObj.theme === "number" && OFFICE_THEME_HEX[colorObj.theme]) {
      return applyTint(OFFICE_THEME_HEX[colorObj.theme], colorObj.tint);
    }
    if (typeof colorObj.indexed === "number" && INDEXED_HEX[colorObj.indexed]) {
      return applyTint(INDEXED_HEX[colorObj.indexed], colorObj.tint);
    }
    return "";
  }

  async function ensureStyledXLSX() {
    if (window.XLSX && window.__zfStyledXlsxReady) return window.XLSX;
    for (const url of XLSX_STYLED_CDNS) {
      try {
        await loadScript(url);
        if (window.XLSX) {
          window.__zfStyledXlsxReady = true;
          return window.XLSX;
        }
      } catch (_) {}
    }
    return ensureXLSX();
  }

  function mapXlsxBorderSide(sideObj) {
    if (!sideObj || !sideObj.style || sideObj.style === "none") return "";
    const st = String(sideObj.style).toLowerCase();
    const col = resolveXlsxColor(sideObj.color) || "#000000";
    if (st === "double") return `3px double ${col}`;
    if (st === "thick") return `3px solid ${col}`;
    if (st === "medium" || st === "mediumdashed" || st === "mediumdashdot") {
      return `2px ${st.includes("dash") ? "dashed" : "solid"} ${col}`;
    }
    if (st === "dashed" || st === "dashdot" || st === "dashdotdot") return `1px dashed ${col}`;
    if (st === "dotted" || st === "hair") return `1px dotted ${col}`;
    return `1px solid ${col}`;
  }

  async function parseWorkbookExact(file) {
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (ext === "csv") {
      const text = await file.text();
      const matrix = parseCSVText(text);
      const cells = {};
      let maxC = 14;
      matrix.forEach((row, r) => {
        if (r >= 220) return;
        row.forEach((val, c) => {
          if (c >= 40) return;
          if (c > maxC) maxC = c;
          if (val !== "" && val != null) {
            const s = String(val);
            cells[`${r},${c}`] = s.startsWith("=") ? { f: s, v: "" } : { v: isNumericLike(s) ? Number(s.replace(/,/g, "")) : s };
          }
        });
      });
      return {
        fileName: file.name,
        sheets: [{
          id: "wb_0",
          name: file.name.replace(/\.csv$/i, "").slice(0, 32) || "Sheet1",
          rowCount: Math.max(28, Math.min(220, matrix.length + 5)),
          colCount: Math.max(14, Math.min(40, maxC + 3)),
          cells,
          merges: [],
          colWidths: {},
          rowHeights: {},
        }],
      };
    }

    const XLSX = await ensureStyledXLSX();
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, {
      type: "array",
      cellFormula: true,
      cellStyles: true,
      cellNF: true,
      cellDates: true,
      sheetStubs: false,
    });

    const wbSheetsMeta = (wb.Workbook && wb.Workbook.Sheets) || [];
    const parsedSheets = [];

    wb.SheetNames.forEach((sname, sheetIdx) => {
      const ws = wb.Sheets[sname];
      if (!ws) return;
      const refStr = ws["!ref"] || "A1:N28";
      const range = XLSX.utils.decode_range(refStr);
      const rawMaxR = Math.min(2599, Math.max(27, range.e.r + 2));
      const rawMaxC = Math.min(59, Math.max(14, range.e.c + 1));

      const cells = {};
      for (let r = range.s.r; r <= Math.min(range.e.r, rawMaxR); r++) {
        for (let c = range.s.c; c <= Math.min(range.e.c, rawMaxC); c++) {
          const addr = XLSX.utils.encode_cell({ r, c });
          const cell = ws[addr];
          if (!cell) continue;
          const obj = {};
          if (cell.f) obj.f = "=" + String(cell.f).replace(/^=/, "");
          if (cell.v instanceof Date && !isNaN(cell.v.getTime())) {
            const isoDate = parseDateValue(cell.v, false);
            obj.v = cell.w ? String(cell.w) : isoDate;
            if (cell.w && isoDate && cell.w !== isoDate) obj.dt = isoDate;
          } else if (cell.t === "b") {
            obj.v = cell.v ? "TRUE" : "FALSE";
          } else if (typeof cell.v === "number" && Number.isFinite(cell.v)) {
            obj.v = cell.v;
            if (cell.w && cell.z && cell.z !== "General") {
              obj.fmtTxt = String(cell.w).slice(0, 60);
            }
          } else if (cell.w != null && cell.w !== "") {
            obj.v = String(cell.w);
          } else if (cell.v != null && cell.v !== "") {
            obj.v = String(cell.v);
          }
          if (cell.z && cell.z !== "General") obj.nf = String(cell.z).slice(0, 40);

          if (cell.s && typeof cell.s === "object") {
            const fill = cell.s.fill || cell.s || {};
            const pType = fill.patternType || (fill.fgColor ? "solid" : "none");
            if (pType !== "none") {
              const bg = resolveXlsxColor(fill.fgColor || fill.bgColor);
              if (bg) obj.bg = bg;
            }
            const fnt = cell.s.font || {};
            const col = resolveXlsxColor(fnt.color);
            if (col) obj.color = col;
            if (fnt.name && String(fnt.name).trim()) obj.ff = String(fnt.name).trim().slice(0, 40);
            if (fnt.bold) obj.b = 1;
            if (fnt.italic) obj.i = 1;
            if (fnt.underline) obj.u = 1;
            if (fnt.strike) obj.str = 1;
            if (fnt.sz && fnt.sz >= 6 && fnt.sz <= 48) {
              const px = Math.round(fnt.sz * 1.25);
              if (px !== 13) obj.sz = px;
            }
            const al = cell.s.alignment || {};
            if (al.horizontal && ["left", "center", "right", "justify"].includes(al.horizontal)) obj.al = al.horizontal;
            if (al.vertical && ["top", "middle", "center", "bottom"].includes(al.vertical)) {
              obj.va = al.vertical === "center" ? "middle" : al.vertical;
            }
            if (al.wrapText) obj.wr = 1;
            if (al.readingOrder === 2) obj.dir = "rtl";
            const brd = cell.s.border || {};
            const bt = mapXlsxBorderSide(brd.top);
            const br = mapXlsxBorderSide(brd.right);
            const bb = mapXlsxBorderSide(brd.bottom);
            const bl = mapXlsxBorderSide(brd.left);
            if (bt) obj.bt = bt;
            if (br) obj.br = br;
            if (bb) obj.bb = bb;
            if (bl) obj.bl = bl;
          }

          // Skip pure empty non-visible cells (no value/formula/fill/border) so 2,000+ row sheets stay fast & compact
          const hasVisible = obj.v !== undefined || obj.f || obj.bg || obj.bt || obj.br || obj.bb || obj.bl;
          if (hasVisible) {
            cells[`${r},${c}`] = obj;
          }
        }
      }

      const merges = [];
      if (Array.isArray(ws["!merges"])) {
        ws["!merges"].forEach((m) => {
          if (m.s.r <= rawMaxR && m.s.c <= rawMaxC) {
            merges.push({
              r: m.s.r,
              c: m.s.c,
              rs: Math.max(1, Math.min(rawMaxR - m.s.r + 1, m.e.r - m.s.r + 1)),
              cs: Math.max(1, Math.min(rawMaxC - m.s.c + 1, m.e.c - m.s.c + 1)),
            });
          }
        });
      }

      const colWidths = {};
      if (Array.isArray(ws["!cols"])) {
        ws["!cols"].forEach((colObj, ci) => {
          if (ci <= rawMaxC && colObj) {
            if (colObj.hidden) {
              colWidths[ci] = 0;
              return;
            }
            const px = colObj.wpx || (colObj.wch ? Math.round(colObj.wch * 7.6 + 6) : 0);
            if (px >= 16) colWidths[ci] = Math.min(600, Math.max(20, px));
          }
        });
      }

      const rowHeights = {};
      if (Array.isArray(ws["!rows"])) {
        ws["!rows"].forEach((rowObj, ri) => {
          if (ri <= rawMaxR && rowObj) {
            if (rowObj.hidden) {
              rowHeights[ri] = 0;
              return;
            }
            const px = rowObj.hpx || (rowObj.hpt ? Math.round(rowObj.hpt * 1.333) : 0);
            if (px >= 14) rowHeights[ri] = Math.min(260, Math.max(16, px));
          }
        });
      }

      const meta = wbSheetsMeta[sheetIdx] || {};
      const tabColor = meta.TabColor ? resolveXlsxColor(meta.TabColor) : "";
      const view0 = (ws["!views"] && ws["!views"][0]) || {};
      const isRtl = Boolean(view0.rightToLeft);
      const showGrid = view0.showGridLines !== false;

      parsedSheets.push({
        id: `wb_${sheetIdx}_${Date.now().toString(36)}`,
        name: String(sname || `Sheet ${sheetIdx + 1}`).slice(0, 32),
        ...(tabColor ? { tabColor } : {}),
        ...(isRtl ? { rtl: true } : {}),
        ...(showGrid === false ? { hideGridlines: true } : {}),
        rowCount: rawMaxR + 1,
        colCount: rawMaxC + 1,
        cells,
        merges,
        colWidths,
        rowHeights,
      });
    });

    return {
      fileName: file.name,
      sheets: parsedSheets,
    };
  }

  window.ZFImporter = {
    parseFiles,
    parseWorkbookExact,
  };
})();
