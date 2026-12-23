/* ZF Employee Accounting — Core Application Logic (Offline-Ready, LocalStorage Persisted) */
(function () {
  "use strict";

  const STORAGE_KEY = "zf_employee_accounting_v1";

  const SECTIONS = {
    transfer: {
      key: "transfer",
      label: "Transfer",
      title: "Transfer View",
      subtitle: "Manage sponsorship (Kafala) & branch transfer fees, payments, and due balances",
      kpiLabel: "Total Transfer Fees (SAR)",
      trackerTitle: "Transfer Tracker",
      nameLabel: "Employee Name",
      docLabel: "Iqama / ID No.",
      typeLabel: "Transfer Type",
      costLabel: "Total Fee",
      notesLabel: "Notes",
      types: ["Kafala Transfer", "Branch Transfer", "Sponsor Change", "Iqama Transfer", "Other"],
      statuses: ["Completed", "In Progress", "Pending", "Cancelled"],
      statusClass: {
        Completed: "status-positive",
        "In Progress": "status-progress",
        Pending: "status-pending",
        Cancelled: "status-negative",
      },
    },
    visa: {
      key: "visa",
      label: "Visa",
      title: "Visa View",
      subtitle: "Track employee work visa renewals, exit/re-entry permits, and visa accounting",
      kpiLabel: "Total Visa Expenses (SAR)",
      trackerTitle: "Visa Tracker",
      nameLabel: "Employee Name",
      docLabel: "Passport / Iqama",
      typeLabel: "Visa Type",
      costLabel: "Total Cost",
      notesLabel: "Expiry / Notes",
      types: ["Work Visa", "Visa Renewal", "Exit / Re-Entry", "Final Exit", "Family Visit"],
      statuses: ["Approved", "Processing", "Pending", "Expired"],
      statusClass: {
        Approved: "status-positive",
        Processing: "status-progress",
        Pending: "status-pending",
        Expired: "status-negative",
      },
    },
    "issue-visa": {
      key: "issue-visa",
      label: "Issue Visa",
      title: "Issue Visa View",
      subtitle: "Track newly issued recruitment visas, government fees, agent charges, and dues",
      kpiLabel: "Total Issue Visa Cost (SAR)",
      trackerTitle: "Issue Visa Tracker",
      nameLabel: "Applicant Name",
      docLabel: "Visa Number",
      typeLabel: "Profession / Nat.",
      costLabel: "Visa Fee",
      notesLabel: "Notes",
      types: ["Driver - BD", "Technician - IN", "Cleaner - PK", "Helper - BD", "Electrician - NP", "Sales - EG", "Other"],
      statuses: ["Issued", "Processing", "Pending", "Rejected"],
      statusClass: {
        Issued: "status-positive",
        Processing: "status-progress",
        Pending: "status-pending",
        Rejected: "status-negative",
      },
    },
    "new-worker": {
      key: "new-worker",
      label: "New Worker",
      title: "New Worker View",
      subtitle: "Track newly arrived workers, onboarding costs, Iqama issuance, and account balances",
      kpiLabel: "Total New Worker Cost (SAR)",
      trackerTitle: "New Worker Tracker",
      nameLabel: "Worker Name",
      docLabel: "Passport / Iqama",
      typeLabel: "Job Role",
      costLabel: "Total Cost",
      notesLabel: "Notes",
      types: ["Driver", "Technician", "General Worker", "Cleaner", "Electrician", "Supervisor", "Office Staff"],
      statuses: ["Active", "Onboarding", "Pending", "Left"],
      statusClass: {
        Active: "status-positive",
        Onboarding: "status-progress",
        Pending: "status-pending",
        Left: "status-negative",
      },
    },
  };

  const SECTION_ORDER = ["transfer", "visa", "issue-visa", "new-worker"];

  function getDefaultRecords() {
    return [
      // Transfer
      { id: "tr-1", section: "transfer", date: "2026-01-08", name: "Mohammed Al-Harbi", docNo: "2489103421", type: "Kafala Transfer", status: "Completed", cost: 4500, paid: 4500, notes: "1st transfer completed" },
      { id: "tr-2", section: "transfer", date: "2026-01-19", name: "Abdul Rahman Khan", docNo: "2510448920", type: "Kafala Transfer", status: "In Progress", cost: 6000, paid: 3500, notes: "Qiwa approval pending" },
      { id: "tr-3", section: "transfer", date: "2026-02-04", name: "Tariqul Islam", docNo: "2467821903", type: "Branch Transfer", status: "Completed", cost: 2500, paid: 2500, notes: "Riyadh to Jeddah" },
      { id: "tr-4", section: "transfer", date: "2026-02-15", name: "Kamrul Hasan", docNo: "2539012478", type: "Sponsor Change", status: "Pending", cost: 5000, paid: 2000, notes: "Awaiting employer sign-off" },
      { id: "tr-5", section: "transfer", date: "2026-03-02", name: "Sajid Mahmood", docNo: "2498712340", type: "Kafala Transfer", status: "Completed", cost: 4000, paid: 3000, notes: "Balance scheduled next month" },
      // Visa
      { id: "vs-1", section: "visa", date: "2026-01-12", name: "Nayeem Hossain", docNo: "A09482711", type: "Work Visa", status: "Approved", cost: 3200, paid: 3200, notes: "Valid until 2027-01-12" },
      { id: "vs-2", section: "visa", date: "2026-01-27", name: "Imran Ahmed", docNo: "2478901234", type: "Exit / Re-Entry", status: "Approved", cost: 800, paid: 800, notes: "60-day vacation permit" },
      { id: "vs-3", section: "visa", date: "2026-02-10", name: "Faisal Al-Qahtani", docNo: "B11829304", type: "Visa Renewal", status: "Processing", cost: 2600, paid: 1600, notes: "Medical test submitted" },
      { id: "vs-4", section: "visa", date: "2026-02-22", name: "Rashedul Alam", docNo: "2501928374", type: "Exit / Re-Entry", status: "Pending", cost: 600, paid: 0, notes: "Travel scheduled April" },
      { id: "vs-5", section: "visa", date: "2026-03-06", name: "Bilal Siddiqui", docNo: "A08391022", type: "Family Visit", status: "Approved", cost: 1800, paid: 1200, notes: "3-month multiple entry" },
      // Issue Visa
      { id: "iv-1", section: "issue-visa", date: "2026-01-15", name: "Jahidul Islam", docNo: "6094827101", type: "Driver - BD", status: "Issued", cost: 5500, paid: 5500, notes: "Stamped at Dhaka embassy" },
      { id: "iv-2", section: "issue-visa", date: "2026-01-29", name: "Arjun Kumar", docNo: "6094831245", type: "Technician - IN", status: "Issued", cost: 4800, paid: 4000, notes: "Ticket booking in progress" },
      { id: "iv-3", section: "issue-visa", date: "2026-02-11", name: "Usman Farooq", docNo: "6094850912", type: "Cleaner - PK", status: "Processing", cost: 4200, paid: 2200, notes: "MOFA number generated" },
      { id: "iv-4", section: "issue-visa", date: "2026-02-25", name: "Mehedi Hasan", docNo: "6094867731", type: "Helper - BD", status: "Pending", cost: 5000, paid: 1500, notes: "Awaiting medical clearance" },
      { id: "iv-5", section: "issue-visa", date: "2026-03-08", name: "Ramesh Thapa", docNo: "6094881029", type: "Electrician - NP", status: "Issued", cost: 4600, paid: 4600, notes: "Ready for arrival" },
      // New Worker
      { id: "nw-1", section: "new-worker", date: "2026-01-10", name: "Rakibul Mia", docNo: "E04928173", type: "General Worker", status: "Active", cost: 3800, paid: 3800, notes: "Iqama & insurance issued" },
      { id: "nw-2", section: "new-worker", date: "2026-01-24", name: "Salman Raza", docNo: "PK8392014", type: "Driver", status: "Active", cost: 4200, paid: 3200, notes: "License processing" },
      { id: "nw-3", section: "new-worker", date: "2026-02-09", name: "Ashraful Haque", docNo: "E05192044", type: "Electrician", status: "Onboarding", cost: 3500, paid: 2000, notes: "Assigned to Site B" },
      { id: "nw-4", section: "new-worker", date: "2026-02-21", name: "Deepak Verma", docNo: "IN7283910", type: "Technician", status: "Pending", cost: 3900, paid: 1400, notes: "Arriving next week" },
      { id: "nw-5", section: "new-worker", date: "2026-03-05", name: "Habibur Rahman", docNo: "E05481920", type: "Cleaner", status: "Active", cost: 3100, paid: 3100, notes: "All onboarding paid" },
    ];
  }

  // ==================== STATE ====================
  let state = {
    view: "home",
    year: "2026",
    search: "",
    statusFilter: "all",
    sortField: "date",
    sortDir: "desc",
    records: loadRecords(),
  };

  function loadRecords() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {
      // ignore corrupted storage
    }
    const defaults = getDefaultRecords();
    saveRecords(defaults);
    return defaults;
  }

  function saveRecords(records) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch (_) {
      // ignore storage quota errors
    }
  }

  // ==================== HELPERS ====================
  function fmtSAR(val) {
    const num = Number(val) || 0;
    return "SAR " + num.toLocaleString("en-US", { maximumFractionDigits: 0 });
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getYearRecords() {
    if (state.year === "all") return state.records;
    return state.records.filter((r) => (r.date || "").startsWith(state.year));
  }

  function calcStats(records) {
    let cost = 0;
    let paid = 0;
    let pending = 0;
    for (const r of records) {
      cost += Number(r.cost) || 0;
      paid += Number(r.paid) || 0;
      if (r.status === "Pending") pending += 1;
    }
    const due = Math.max(0, cost - paid);
    const paidPct = cost > 0 ? (paid / cost) * 100 : 0;
    return { count: records.length, cost, paid, due, pending, paidPct };
  }

  function showToast(message) {
    const container = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "all 0.2s ease";
      setTimeout(() => el.remove(), 220);
    }, 2600);
  }

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  // ==================== NAVIGATION & SIDEBAR ====================
  function switchView(viewKey) {
    state.view = viewKey;
    state.search = "";
    state.statusFilter = "all";
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewKey);
    });
    closeMobileSidebar();
    render();
  }

  function updateSidebarStats() {
    const yrRecs = getYearRecords();
    const overall = calcStats(yrRecs);
    document.getElementById("sidebarTotalDue").textContent = fmtSAR(overall.due);
    document.getElementById("sidebarSubInfo").textContent = `${overall.count} records • ${overall.pending} pending`;

    for (const key of SECTION_ORDER) {
      const cnt = yrRecs.filter((r) => r.section === key).length;
      const badge = document.getElementById("badge-" + key);
      if (badge) badge.textContent = cnt;
    }
  }

  function closeMobileSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarOverlay").classList.remove("open");
  }

  // ==================== RENDER DISPATCH ====================
  function render() {
    updateSidebarStats();
    const titleEl = document.getElementById("pageTitle");
    const subEl = document.getElementById("pageSubtitle");
    const container = document.getElementById("viewContainer");

    if (state.view === "home") {
      titleEl.textContent = "Home View";
      subEl.textContent = "ZF Employee Accounting — Live overview across Transfer, Visa, Issue Visa & New Worker";
      container.innerHTML = renderHomeHTML();
      bindHomeEvents();
    } else {
      const cfg = SECTIONS[state.view];
      titleEl.textContent = cfg.title;
      subEl.textContent = cfg.subtitle;
      container.innerHTML = renderDetailHTML(cfg);
      bindDetailEvents(cfg);
    }
  }

  // ==================== HOME VIEW ====================
  function renderHomeHTML() {
    const yrRecs = getYearRecords();
    const overall = calcStats(yrRecs);
    const bySec = {};
    for (const key of SECTION_ORDER) {
      bySec[key] = calcStats(yrRecs.filter((r) => r.section === key));
    }

    const duePct = overall.cost > 0 ? ((overall.due / overall.cost) * 100).toFixed(1) : "0.0";

    return `
      <!-- 3 Hero KPI Cards -->
      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Total Amount (All Sections)</span>
            <span class="kpi-chip kpi-chip-teal">${overall.count} Records</span>
          </div>
          <div class="kpi-value dark">${fmtSAR(overall.cost)}</div>
          <div class="kpi-foot">
            <span>Across 4 employee accounting sections</span>
            <strong>SAR</strong>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Total Paid</span>
            <span class="kpi-chip kpi-chip-green">${overall.paidPct.toFixed(1)}% Settled</span>
          </div>
          <div class="kpi-value green">${fmtSAR(overall.paid)}</div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${Math.min(100, overall.paidPct)}%"></div>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Total Due Balance</span>
            <span class="kpi-chip kpi-chip-red">${overall.pending} Pending</span>
          </div>
          <div class="kpi-value red">${fmtSAR(overall.due)}</div>
          <div class="kpi-foot">
            <span>Remaining unpaid balance</span>
            <strong>${duePct}% due</strong>
          </div>
        </div>
      </section>

      <!-- Chart + Quick Balances Split -->
      <section class="home-split">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Accounts Breakdown by Section (SAR)</h2>
            <span class="card-hint">Click any section bar to open its sheet</span>
          </div>
          <div class="chart-wrap">
            ${buildBarChartSVG(bySec)}
          </div>
          <div class="chart-legend">
            <span class="legend-item"><span class="legend-dot" style="background:#115e59"></span>Total Cost</span>
            <span class="legend-item"><span class="legend-dot" style="background:#14b8a6"></span>Paid</span>
            <span class="legend-item"><span class="legend-dot" style="background:#f07167"></span>Due</span>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Quick Section Balances</h2>
            <span class="card-hint">1-Click Jump</span>
          </div>
          <div class="quick-list">
            ${SECTION_ORDER.map((key) => {
              const cfg = SECTIONS[key];
              const st = bySec[key];
              return `
                <div class="quick-row" data-jump="${key}">
                  <div class="quick-row-top">
                    <div>
                      <div class="quick-name">${cfg.label}</div>
                      <div class="quick-meta">${st.count} records • Paid ${fmtSAR(st.paid)}</div>
                    </div>
                    <div class="quick-due ${st.due > 0 ? "has-due" : "settled"}">
                      ${st.due > 0 ? "Due " + fmtSAR(st.due) : "All Settled"}
                    </div>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${Math.min(100, st.paidPct)}%"></div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>

          <div class="mini-stats-pair">
            <div class="mini-stat green">
              <div class="mini-stat-label">Collection Rate</div>
              <div class="mini-stat-val">${overall.paidPct.toFixed(1)}%</div>
            </div>
            <div class="mini-stat amber">
              <div class="mini-stat-label">Pending Items</div>
              <div class="mini-stat-val">${overall.pending} Records</div>
            </div>
          </div>
        </div>
      </section>

      <!-- Full Summary Table -->
      <section class="card">
        <div class="card-header">
          <h2 class="card-title">Complete Accounts Summary</h2>
          <span class="card-hint">Live totals synced with every sheet</span>
        </div>
        <div class="table-scroll">
          <table class="excel-table">
            <thead>
              <tr>
                <th>Section</th>
                <th class="center">Records</th>
                <th class="center">Pending</th>
                <th class="num">Total Cost</th>
                <th class="num">Total Paid</th>
                <th class="num">Total Due</th>
                <th class="center">Paid %</th>
                <th class="center">Action</th>
              </tr>
            </thead>
            <tbody>
              ${SECTION_ORDER.map((key) => {
                const cfg = SECTIONS[key];
                const st = bySec[key];
                return `
                  <tr>
                    <td class="cell-strong">${cfg.label}</td>
                    <td class="center">${st.count}</td>
                    <td class="center">${st.pending}</td>
                    <td class="num cell-strong">${fmtSAR(st.cost)}</td>
                    <td class="num cell-green">${fmtSAR(st.paid)}</td>
                    <td class="num ${st.due > 0 ? "cell-red" : "cell-zero"}">${fmtSAR(st.due)}</td>
                    <td class="center cell-strong">${st.paidPct.toFixed(1)}%</td>
                    <td class="center">
                      <button class="open-sheet-btn" data-jump="${key}">Open Sheet →</button>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
            <tfoot>
              <tr>
                <td>Grand Total</td>
                <td class="center">${overall.count}</td>
                <td class="center">${overall.pending}</td>
                <td class="num">${fmtSAR(overall.cost)}</td>
                <td class="num cell-green">${fmtSAR(overall.paid)}</td>
                <td class="num ${overall.due > 0 ? "cell-red" : "cell-zero"}">${fmtSAR(overall.due)}</td>
                <td class="center">${overall.paidPct.toFixed(1)}%</td>
                <td class="center">SAR</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    `;
  }

  function buildBarChartSVG(bySec) {
    const W = 620;
    const H = 265;
    const padL = 70;
    const padR = 18;
    const padT = 18;
    const padB = 36;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxValRaw = Math.max(
      1000,
      ...SECTION_ORDER.map((k) => Math.max(bySec[k].cost, bySec[k].paid, bySec[k].due))
    );
    const step = niceStep(maxValRaw / 4);
    const maxVal = Math.ceil(maxValRaw / step) * step;

    let gridLines = "";
    for (let v = 0; v <= maxVal; v += step) {
      const y = padT + plotH - (v / maxVal) * plotH;
      gridLines += `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/>
        <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#64748b" font-size="11" font-weight="600">
          ${v === 0 ? "0" : (v / 1000).toFixed(v % 1000 === 0 ? 0 : 1) + "k"}
        </text>
      `;
    }

    const groupW = plotW / SECTION_ORDER.length;
    const barW = Math.min(26, (groupW - 36) / 3);
    const gap = 5;
    const colors = [
      { field: "cost", color: "#115e59", label: "Total Cost" },
      { field: "paid", color: "#14b8a6", label: "Paid" },
      { field: "due", color: "#f07167", label: "Due" },
    ];

    let bars = "";
    SECTION_ORDER.forEach((key, i) => {
      const cfg = SECTIONS[key];
      const st = bySec[key];
      const cx = padL + groupW * i + groupW / 2;
      const totalBarsW = barW * 3 + gap * 2;
      const startX = cx - totalBarsW / 2;

      colors.forEach((c, bi) => {
        const val = st[c.field];
        const bh = maxVal > 0 ? Math.max(val > 0 ? 3 : 0, (val / maxVal) * plotH) : 0;
        const x = startX + bi * (barW + gap);
        const y = padT + plotH - bh;
        bars += `
          <rect class="chart-bar"
            x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}"
            rx="4" fill="${c.color}"
            data-jump="${key}"
            data-sec="${escapeHtml(cfg.label)}"
            data-metric="${c.label}"
            data-val="${val}"
            data-cost="${st.cost}"
            data-paid="${st.paid}"
            data-due="${st.due}"
          />
        `;
      });

      bars += `
        <text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" fill="#334155" font-size="12" font-weight="700" style="cursor:pointer" data-jump="${key}">
          ${escapeHtml(cfg.label)}
        </text>
      `;
    });

    return `
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Accounts bar chart">
        ${gridLines}
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#cbd5e1" stroke-width="1.5"/>
        ${bars}
      </svg>
    `;
  }

  function niceStep(rough) {
    const pow = Math.pow(10, Math.floor(Math.log10(rough)));
    const frac = rough / pow;
    let nice = 1;
    if (frac <= 1.5) nice = 1;
    else if (frac <= 3) nice = 2;
    else if (frac <= 7) nice = 5;
    else nice = 10;
    return nice * pow;
  }

  function bindHomeEvents() {
    document.querySelectorAll("[data-jump]").forEach((el) => {
      el.addEventListener("click", () => switchView(el.dataset.jump));
    });

    const tip = document.getElementById("chartTooltip");
    document.querySelectorAll(".chart-bar").forEach((bar) => {
      bar.addEventListener("mouseenter", (e) => {
        tip.innerHTML = `
          <div style="font-weight:800;margin-bottom:4px;color:#5eead4">${bar.dataset.sec}</div>
          <div>Total Cost: <strong>${fmtSAR(bar.dataset.cost)}</strong></div>
          <div>Paid: <strong style="color:#6ee7b7">${fmtSAR(bar.dataset.paid)}</strong></div>
          <div>Due: <strong style="color:#fca5a5">${fmtSAR(bar.dataset.due)}</strong></div>
        `;
        tip.classList.remove("hidden");
        positionTooltip(e, tip);
      });
      bar.addEventListener("mousemove", (e) => positionTooltip(e, tip));
      bar.addEventListener("mouseleave", () => tip.classList.add("hidden"));
    });
  }

  function positionTooltip(e, tip) {
    const x = Math.min(window.innerWidth - tip.offsetWidth - 14, e.clientX + 14);
    const y = Math.max(12, e.clientY - tip.offsetHeight - 10);
    tip.style.left = x + "px";
    tip.style.top = y + "px";
  }

  // ==================== DETAIL VIEW ====================
  function renderDetailHTML(cfg) {
    const sectionAll = getYearRecords().filter((r) => r.section === cfg.key);
    const fullStats = calcStats(sectionAll);

    // Apply search + status filter + sort
    const q = state.search.trim().toLowerCase();
    let filtered = sectionAll.filter((r) => {
      if (state.statusFilter !== "all" && r.status !== state.statusFilter) return false;
      if (!q) return true;
      return (
        (r.name || "").toLowerCase().includes(q) ||
        (r.docNo || "").toLowerCase().includes(q) ||
        (r.type || "").toLowerCase().includes(q) ||
        (r.notes || "").toLowerCase().includes(q) ||
        (r.date || "").toLowerCase().includes(q)
      );
    });

    filtered = sortRecords(filtered);
    const shownStats = calcStats(filtered);
    const sortArrow = (field) =>
      state.sortField === field ? (state.sortDir === "asc" ? " ▲" : " ▼") : "";

    return `
      <!-- Top Summary Banner Card -->
      <section class="card detail-banner">
        <div>
          <div class="banner-hero-label">${cfg.kpiLabel}</div>
          <div class="banner-hero-value">${fmtSAR(fullStats.cost)}</div>
          <div class="banner-hero-sub">${fullStats.count} Records • ${fullStats.paidPct.toFixed(0)}% Settled</div>
        </div>
        <div class="banner-stats">
          <div class="banner-box paid">
            <div class="banner-box-label">Total Paid</div>
            <div class="banner-box-val">${fmtSAR(fullStats.paid)}</div>
          </div>
          <div class="banner-box due">
            <div class="banner-box-label">Total Due</div>
            <div class="banner-box-val">${fmtSAR(fullStats.due)}</div>
          </div>
          <div class="banner-box">
            <div class="banner-box-label">Pending Items</div>
            <div class="banner-box-val">${fullStats.pending}</div>
          </div>
        </div>
      </section>

      <!-- Tracker Table Card -->
      <section class="card">
        <div class="card-header">
          <h2 class="card-title">${cfg.trackerTitle}</h2>
          <span class="card-hint">Change Status directly in the table, or click ✎ to edit any entry</span>
        </div>

        <div class="tracker-toolbar">
          <div class="toolbar-left">
            <div class="search-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input type="text" id="tableSearch" value="${escapeHtml(state.search)}" placeholder="Search name, ID/passport, type, notes..." />
            </div>
            <select id="statusFilterSelect" class="filter-select" aria-label="Filter by status">
              <option value="all" ${state.statusFilter === "all" ? "selected" : ""}>All Statuses</option>
              ${cfg.statuses
                .map((st) => `<option value="${escapeHtml(st)}" ${state.statusFilter === st ? "selected" : ""}>${escapeHtml(st)}</option>`)
                .join("")}
            </select>
          </div>
          <div class="toolbar-right">
            <button id="exportSectionCsvBtn" class="btn btn-secondary btn-sm">Export Sheet CSV</button>
            <button id="printSheetBtn" class="btn btn-secondary btn-sm">Print / PDF</button>
            <button id="sheetAddBtn" class="btn btn-primary btn-sm">+ Add ${cfg.label}</button>
          </div>
        </div>

        <div class="table-scroll">
          ${
            filtered.length === 0
              ? `
              <div class="empty-state">
                <strong>No records found</strong>
                <p>Click "+ Add ${cfg.label}" to add your first entry or clear your search filter.</p>
                <button class="btn btn-primary btn-sm" id="emptyAddBtn">+ Add ${cfg.label} Entry</button>
              </div>
            `
              : `
              <table class="excel-table">
                <thead>
                  <tr>
                    <th class="sortable" data-sort="date">Date${sortArrow("date")}</th>
                    <th class="sortable" data-sort="name">${cfg.nameLabel}${sortArrow("name")}</th>
                    <th>${cfg.docLabel}</th>
                    <th class="sortable" data-sort="type">${cfg.typeLabel}${sortArrow("type")}</th>
                    <th class="center sortable" data-sort="status">Status${sortArrow("status")}</th>
                    <th class="num sortable" data-sort="cost">${cfg.costLabel}${sortArrow("cost")}</th>
                    <th class="num sortable" data-sort="paid">Paid${sortArrow("paid")}</th>
                    <th class="num sortable" data-sort="due">Due${sortArrow("due")}</th>
                    <th>${cfg.notesLabel}</th>
                    <th class="center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${filtered
                    .map((r) => {
                      const due = Math.max(0, (Number(r.cost) || 0) - (Number(r.paid) || 0));
                      const stClass = cfg.statusClass[r.status] || "status-pending";
                      return `
                        <tr>
                          <td class="cell-muted">${escapeHtml(r.date || "")}</td>
                          <td class="cell-strong">${escapeHtml(r.name)}</td>
                          <td class="cell-muted">${escapeHtml(r.docNo || "—")}</td>
                          <td>${escapeHtml(r.type || "—")}</td>
                          <td class="center">
                            <select class="status-select ${stClass}" data-inline-status="${r.id}" aria-label="Change status">
                              ${cfg.statuses
                                .map((st) => `<option value="${escapeHtml(st)}" ${r.status === st ? "selected" : ""}>${escapeHtml(st)}</option>`)
                                .join("")}
                            </select>
                          </td>
                          <td class="num cell-strong">${fmtSAR(r.cost)}</td>
                          <td class="num cell-green">${fmtSAR(r.paid)}</td>
                          <td class="num ${due > 0 ? "cell-red" : "cell-zero"}">${fmtSAR(due)}</td>
                          <td class="cell-muted">${escapeHtml(r.notes || "")}</td>
                          <td class="center">
                            <div class="row-actions">
                              ${
                                due > 0
                                  ? `<button class="row-btn pay" data-pay-full="${r.id}" title="Mark fully paid">✓ Paid</button>`
                                  : ""
                              }
                              <button class="row-btn" data-edit="${r.id}" title="Edit record">✎</button>
                              <button class="row-btn del" data-delete="${r.id}" title="Delete record">🗑</button>
                            </div>
                          </td>
                        </tr>
                      `;
                    })
                    .join("")}
                </tbody>
                <tfoot>
                  <tr>
                    <td>Total</td>
                    <td>${shownStats.count} Entries</td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td class="num">${fmtSAR(shownStats.cost)}</td>
                    <td class="num cell-green">${fmtSAR(shownStats.paid)}</td>
                    <td class="num ${shownStats.due > 0 ? "cell-red" : "cell-zero"}">${fmtSAR(shownStats.due)}</td>
                    <td colspan="2" class="num">
                      <button class="open-sheet-btn" data-jump="home">← Back to Home</button>
                    </td>
                  </tr>
                </tfoot>
              </table>
            `
          }
        </div>
      </section>
    `;
  }

  function sortRecords(list) {
    const dir = state.sortDir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      let va, vb;
      if (state.sortField === "due") {
        va = (Number(a.cost) || 0) - (Number(a.paid) || 0);
        vb = (Number(b.cost) || 0) - (Number(b.paid) || 0);
        return (va - vb) * dir;
      }
      if (state.sortField === "cost" || state.sortField === "paid") {
        return ((Number(a[state.sortField]) || 0) - (Number(b[state.sortField]) || 0)) * dir;
      }
      va = String(a[state.sortField] || "").toLowerCase();
      vb = String(b[state.sortField] || "").toLowerCase();
      return va.localeCompare(vb) * dir;
    });
  }

  function bindDetailEvents(cfg) {
    const searchInput = document.getElementById("tableSearch");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.search = e.target.value;
        render();
        // Restore focus & cursor at end
        const next = document.getElementById("tableSearch");
        if (next) {
          next.focus();
          next.setSelectionRange(next.value.length, next.value.length);
        }
      });
    }

    const statusSel = document.getElementById("statusFilterSelect");
    if (statusSel) {
      statusSel.addEventListener("change", (e) => {
        state.statusFilter = e.target.value;
        render();
      });
    }

    const addBtn = document.getElementById("sheetAddBtn");
    if (addBtn) addBtn.addEventListener("click", () => openRecordModal(cfg.key));

    const emptyAddBtn = document.getElementById("emptyAddBtn");
    if (emptyAddBtn) emptyAddBtn.addEventListener("click", () => openRecordModal(cfg.key));

    const exportBtn = document.getElementById("exportSectionCsvBtn");
    if (exportBtn) exportBtn.addEventListener("click", () => exportCSV(cfg.key));

    const printBtn = document.getElementById("printSheetBtn");
    if (printBtn) printBtn.addEventListener("click", () => window.print());

    document.querySelectorAll("th.sortable").forEach((th) => {
      th.addEventListener("click", () => {
        const field = th.dataset.sort;
        if (state.sortField === field) {
          state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
        } else {
          state.sortField = field;
          state.sortDir = "asc";
        }
        render();
      });
    });

    document.querySelectorAll("[data-inline-status]").forEach((sel) => {
      sel.addEventListener("change", (e) => {
        const id = sel.dataset.inlineStatus;
        const rec = state.records.find((r) => r.id === id);
        if (rec) {
          rec.status = e.target.value;
          saveRecords(state.records);
          showToast(`Status updated to ${rec.status}`);
          render();
        }
      });
    });

    document.querySelectorAll("[data-pay-full]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rec = state.records.find((r) => r.id === btn.dataset.payFull);
        if (rec) {
          rec.paid = Number(rec.cost) || 0;
          rec.status = SECTIONS[rec.section].statuses[0];
          saveRecords(state.records);
          showToast(`${rec.name} marked as fully paid`);
          render();
        }
      });
    });

    document.querySelectorAll("[data-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rec = state.records.find((r) => r.id === btn.dataset.edit);
        if (rec) openRecordModal(rec.section, rec);
      });
    });

    document.querySelectorAll("[data-delete]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rec = state.records.find((r) => r.id === btn.dataset.delete);
        if (rec && confirm(`Delete "${rec.name}" from ${SECTIONS[rec.section].label}?`)) {
          state.records = state.records.filter((r) => r.id !== rec.id);
          saveRecords(state.records);
          showToast(`Deleted "${rec.name}"`);
          render();
        }
      });
    });

    document.querySelectorAll("[data-jump]").forEach((el) => {
      el.addEventListener("click", () => switchView(el.dataset.jump));
    });
  }

  // ==================== ADD / EDIT MODAL ====================
  const recordModal = document.getElementById("recordModal");
  const fSection = document.getElementById("fSection");
  const fDate = document.getElementById("fDate");
  const fName = document.getElementById("fName");
  const fDocNo = document.getElementById("fDocNo");
  const fType = document.getElementById("fType");
  const fStatus = document.getElementById("fStatus");
  const fCost = document.getElementById("fCost");
  const fPaid = document.getElementById("fPaid");
  const fNotes = document.getElementById("fNotes");
  const editRecordId = document.getElementById("editRecordId");

  function syncModalFieldsForSection(sectionKey, selectedType, selectedStatus) {
    const cfg = SECTIONS[sectionKey];
    document.getElementById("lblName").textContent = cfg.nameLabel;
    document.getElementById("lblDocNo").textContent = cfg.docLabel;
    document.getElementById("lblType").textContent = cfg.typeLabel;
    document.getElementById("lblCost").textContent = `${cfg.costLabel} (SAR)`;
    document.getElementById("lblNotes").textContent = cfg.notesLabel;

    fType.innerHTML = cfg.types
      .map((t) => `<option value="${escapeHtml(t)}" ${t === selectedType ? "selected" : ""}>${escapeHtml(t)}</option>`)
      .join("");
    fStatus.innerHTML = cfg.statuses
      .map((s) => `<option value="${escapeHtml(s)}" ${s === selectedStatus ? "selected" : ""}>${escapeHtml(s)}</option>`)
      .join("");
  }

  function updateDuePreview() {
    const cost = Number(fCost.value) || 0;
    const paid = Number(fPaid.value) || 0;
    const due = Math.max(0, cost - paid);
    const el = document.getElementById("liveDuePreview");
    el.textContent = fmtSAR(due);
    el.classList.toggle("settled", due === 0 && cost > 0);
  }

  function openRecordModal(defaultSection, existingRecord) {
    const secKey = existingRecord ? existingRecord.section : (SECTIONS[defaultSection] ? defaultSection : "transfer");
    fSection.value = secKey;

    if (existingRecord) {
      document.getElementById("modalTitle").textContent = "Edit Entry";
      document.getElementById("saveRecordBtn").textContent = "Update Entry";
      editRecordId.value = existingRecord.id;
      fDate.value = existingRecord.date || todayISO();
      fName.value = existingRecord.name || "";
      fDocNo.value = existingRecord.docNo || "";
      fCost.value = existingRecord.cost ?? 0;
      fPaid.value = existingRecord.paid ?? 0;
      fNotes.value = existingRecord.notes || "";
      syncModalFieldsForSection(secKey, existingRecord.type, existingRecord.status);
    } else {
      document.getElementById("modalTitle").textContent = `Add ${SECTIONS[secKey].label} Entry`;
      document.getElementById("saveRecordBtn").textContent = "Save Entry";
      editRecordId.value = "";
      fDate.value = todayISO();
      fName.value = "";
      fDocNo.value = "";
      fCost.value = "";
      fPaid.value = "";
      fNotes.value = "";
      syncModalFieldsForSection(secKey, null, null);
    }

    updateDuePreview();
    recordModal.classList.remove("hidden");
    setTimeout(() => fName.focus(), 50);
  }

  function closeRecordModal() {
    recordModal.classList.add("hidden");
  }

  fSection.addEventListener("change", () => {
    syncModalFieldsForSection(fSection.value, null, null);
    if (!editRecordId.value) {
      document.getElementById("modalTitle").textContent = `Add ${SECTIONS[fSection.value].label} Entry`;
    }
  });
  fCost.addEventListener("input", updateDuePreview);
  fPaid.addEventListener("input", updateDuePreview);

  document.getElementById("recordForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const payload = {
      id: editRecordId.value || "rec-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      section: fSection.value,
      date: fDate.value || todayISO(),
      name: fName.value.trim(),
      docNo: fDocNo.value.trim(),
      type: fType.value,
      status: fStatus.value,
      cost: Math.max(0, Number(fCost.value) || 0),
      paid: Math.max(0, Number(fPaid.value) || 0),
      notes: fNotes.value.trim(),
    };

    if (!payload.name) return;

    if (editRecordId.value) {
      const idx = state.records.findIndex((r) => r.id === editRecordId.value);
      if (idx !== -1) state.records[idx] = payload;
      showToast("Entry updated successfully");
    } else {
      state.records.unshift(payload);
      showToast(`Added to ${SECTIONS[payload.section].label}`);
    }

    // If year filter hides newly added year, switch year filter to "all"
    if (state.year !== "all" && !payload.date.startsWith(state.year)) {
      state.year = "all";
      document.getElementById("yearFilter").value = "all";
    }

    saveRecords(state.records);
    closeRecordModal();
    if (state.view !== "home" && state.view !== payload.section) {
      switchView(payload.section);
    } else {
      render();
    }
  });

  // ==================== EXPORT CSV & JSON BACKUP ====================
  function csvCell(val) {
    const s = String(val == null ? "" : val);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  function exportCSV(sectionKey) {
    const list = sectionKey
      ? getYearRecords().filter((r) => r.section === sectionKey)
      : getYearRecords();

    const headers = ["Section", "Date", "Name", "ID / Passport / Visa No.", "Type / Role", "Status", "Total (SAR)", "Paid (SAR)", "Due (SAR)", "Notes"];
    const rows = list.map((r) => {
      const due = Math.max(0, (Number(r.cost) || 0) - (Number(r.paid) || 0));
      return [
        SECTIONS[r.section]?.label || r.section,
        r.date,
        r.name,
        r.docNo,
        r.type,
        r.status,
        r.cost,
        r.paid,
        due,
        r.notes,
      ].map(csvCell).join(",");
    });

    const csvContent = "\uFEFF" + [headers.map(csvCell).join(","), ...rows].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const suffix = sectionKey ? sectionKey : "all-sections";
    a.href = url;
    a.download = `ZF_Employee_Accounting_${suffix}_${todayISO()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Exported Excel CSV file");
  }

  function downloadJsonBackup() {
    const payload = {
      app: "ZF Employee Accounting",
      exportedAt: new Date().toISOString(),
      currency: "SAR",
      records: state.records,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ZF_Employee_Accounting_Backup_${todayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Backup JSON downloaded");
  }

  // ==================== GLOBAL EVENT WIRING ====================
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  document.getElementById("yearFilter").addEventListener("change", (e) => {
    state.year = e.target.value;
    render();
  });

  document.getElementById("globalAddBtn").addEventListener("click", () => {
    openRecordModal(state.view === "home" ? "transfer" : state.view);
  });

  document.getElementById("closeRecordModal").addEventListener("click", closeRecordModal);
  document.getElementById("cancelRecordBtn").addEventListener("click", closeRecordModal);
  recordModal.addEventListener("click", (e) => {
    if (e.target === recordModal) closeRecordModal();
  });

  // Backup modal
  const backupModal = document.getElementById("backupModal");
  document.getElementById("openBackupModalBtn").addEventListener("click", () => {
    backupModal.classList.remove("hidden");
  });
  document.getElementById("closeBackupModal").addEventListener("click", () => {
    backupModal.classList.add("hidden");
  });
  backupModal.addEventListener("click", (e) => {
    if (e.target === backupModal) backupModal.classList.add("hidden");
  });

  document.getElementById("exportAllCsvBtn").addEventListener("click", () => exportCSV(null));
  document.getElementById("downloadJsonBtn").addEventListener("click", downloadJsonBackup);

  document.getElementById("restoreJsonInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        const list = Array.isArray(data) ? data : data.records;
        if (!Array.isArray(list)) throw new Error("Invalid format");
        state.records = list;
        saveRecords(state.records);
        backupModal.classList.add("hidden");
        render();
        showToast(`Restored ${list.length} records from backup`);
      } catch (_) {
        alert("Invalid backup file. Please select a valid ZF Employee Accounting JSON file.");
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  });

  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    if (confirm("Reset all sections back to the sample demo records?")) {
      state.records = getDefaultRecords();
      saveRecords(state.records);
      backupModal.classList.add("hidden");
      render();
      showToast("Demo data restored");
    }
  });

  document.getElementById("clearAllBtn").addEventListener("click", () => {
    if (confirm("Delete ALL records across Transfer, Visa, Issue Visa, and New Worker? This cannot be undone unless you have a backup.")) {
      state.records = [];
      saveRecords(state.records);
      backupModal.classList.add("hidden");
      render();
      showToast("All records cleared");
    }
  });

  // Mobile sidebar
  document.getElementById("openSidebarBtn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebarOverlay").classList.add("open");
  });
  document.getElementById("closeSidebarBtn").addEventListener("click", closeMobileSidebar);
  document.getElementById("sidebarOverlay").addEventListener("click", closeMobileSidebar);

  // ESC closes modals
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeRecordModal();
      backupModal.classList.add("hidden");
    }
  });

  // Initial render
  render();
})();
