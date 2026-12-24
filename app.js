/* ZF Employee Accounting — Dynamic Customizable System (Buttons, Columns, Inline Excel Editing) */
(function () {
  "use strict";

  // Self-heal if CDN/browser served a stale cached index.html alongside the updated app.js
  if (!document.getElementById("sectionForm") || !document.getElementById("sidebarNav") || !document.getElementById("shareModal") || !document.getElementById("notifBtn") || !document.getElementById("authOverlay") || !document.getElementById("importModal") || !document.getElementById("addColModal")) {
    if (window.location.protocol.startsWith("http") && !window.location.search.includes("v=23")) {
      window.location.replace(window.location.pathname + "?v=23" + window.location.hash);
    }
    return;
  }

  const CURRENT_APP_VERSION  = "3.0.0";
  const STORAGE_KEY_RECORDS  = "zf_employee_accounting_v1";
  const STORAGE_KEY_SECTIONS = "zf_employee_accounting_sections_v2";
  const STORAGE_KEY_CONFIG   = "zf_employee_accounting_config_v2";
  const STORAGE_KEY_VIEWERS  = "zf_employee_accounting_viewers_v2";
  const STORAGE_KEY_PIN      = "zf_employee_accounting_pin_v2";
  const STORAGE_KEY_LOCK     = "zf_employee_accounting_lock_v2";

  // ==================== ICON LIBRARY ====================
  const ICONS = {
    home:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>',
    transfer:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
    visa:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M14 10h4"/><path d="M14 14h4"/><path d="M6.5 17a3.5 3.5 0 0 1 5 0"/></svg>',
    document:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="m9 15 2 2 4-4"/></svg>',
    worker:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>',
    money:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/></svg>',
    wallet:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>',
    briefcase: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>',
    building:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01"/></svg>',
    calendar:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    chart:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    shield:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    car:       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2"/><circle cx="6.5" cy="16.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/></svg>',
    tag:       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
    star:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  };

  const PICKABLE_ICONS = [
    "transfer", "visa", "document", "worker", "money", "wallet",
    "briefcase", "building", "calendar", "chart", "shield", "car", "tag", "star"
  ];

  // ==================== DEFAULT DATA & CONFIG ====================
  function getDefaultConfig() {
    return {
      appName: "ZF Employee Accounting",
      brandLogo: "ZF",
      currency: "SAR",
      homeTitle: "Home View",
      homeSubtitle: "ZF Employee Accounting — Live overview across all sections",
    };
  }

  const BUILTIN_DATA_COLS = 9;
  const DEFAULT_TOTAL_DATA_COLS = 21;

  const ISSUE_VISA_PAYMENT_OPTIONS = [
    "",
    "Fully Paid - مدفوع بالكامل",
    "Partial Paid - مدفوع جزئي",
    "Pending - قيد الانتظار",
    "Unpaid - غير مدفوع",
  ];

  const ISSUE_VISA_BASE_COLS = [
    // Group 1: Facility Data - بيانات المنشأة (3 cols)
    { key: "unn",                 storage: "extra", label: "UNN Number",            sub: "الرقم الموحد",        group: "facility", hdCls: "iv-hd-facility",  kind: "text",    align: "center" },
    { key: "gosi",                storage: "extra", label: "GOSI",                  sub: "رقم التأمينات",       group: "facility", hdCls: "iv-hd-facility",  kind: "text",    align: "center" },
    { key: "qiwa",                storage: "extra", label: "Qiwa",                  sub: "رقم قوى",             group: "facility", hdCls: "iv-hd-qiwa",      kind: "text",    align: "center" },
    // Group 2: Visa Data - بيانات التأشيرة (6 cols)
    { key: "date",                storage: "core",  label: "Visa Date",             sub: "تاريخ التأشيرة",      group: "visa",     hdCls: "iv-hd-visa",      kind: "date",    align: "center" },
    { key: "docNo",               storage: "core",  label: "Visa Number",           sub: "رقم التأشيرة",        group: "visa",     hdCls: "iv-hd-visa",      kind: "text",    align: "center" },
    { key: "borderNo",            storage: "extra", label: "Border Number",         sub: "رقم الحدود",          group: "visa",     hdCls: "iv-hd-visa",      kind: "text",    align: "center" },
    { key: "nationality",         storage: "extra", label: "Nationality",           sub: "الجنسية",             group: "visa",     hdCls: "iv-hd-visa",      kind: "text",    align: "center" },
    { key: "embassy",             storage: "extra", label: "Embassy",               sub: "السفارة",             group: "visa",     hdCls: "iv-hd-visa",      kind: "text",    align: "center" },
    { key: "type",                storage: "core",  label: "Occupation",            sub: "المهنة",              group: "visa",     hdCls: "iv-hd-visa",      kind: "text",    align: "center", cellCls: "iv-cell-occupation" },
    // Group 3: Customer - العميل (4 cols)
    { key: "invoiceNo",           storage: "extra", label: "Invoice No",            sub: "رقم الفاتورة",        group: "customer", hdCls: "iv-hd-invoice",   kind: "text",    align: "center", cellCls: "iv-cell-invoice" },
    { key: "name",                storage: "core",  label: "Customer Name",         sub: "اسم العميل",          group: "customer", hdCls: "iv-hd-customer",  kind: "text",    align: "left" },
    { key: "customerPhone",       storage: "extra", label: "Customer Phone",        sub: "جوال العميل",         group: "customer", hdCls: "iv-hd-customer",  kind: "text",    align: "center" },
    { key: "initialPayment",      storage: "extra", label: "Initial Payment",       sub: "القسط الأولي",        group: "customer", hdCls: "iv-hd-payment",   kind: "payment", align: "center" },
    // Group 4: Wakalah - الوكالة (8 cols)
    { key: "notes",               storage: "core",  label: "Delegated Office",      sub: "مكتب التفويض",        group: "wakalah",  hdCls: "iv-hd-wakalah",   kind: "text",    align: "center" },
    { key: "wakalahDone",         storage: "extra", label: "Wakalah Accomplished",  sub: "إنجاز الوكالة",       group: "wakalah",  hdCls: "iv-hd-wakalah",   kind: "tick",    align: "center" },
    { key: "wakalahDate",         storage: "extra", label: "Wakalah Date",          sub: "تاريخ الوكالة",       group: "wakalah",  hdCls: "iv-hd-wakalah",   kind: "date",    align: "center" },
    { key: "cost",                storage: "core",  label: "Wakalah Amount",        sub: "مبلغ الوكالة",        group: "wakalah",  hdCls: "iv-hd-wakalah",   kind: "money",   align: "right" },
    { key: "afterWakalahPayment", storage: "extra", label: "After Wakalah Payment", sub: "القسط ما بعد الوكالة", group: "wakalah",  hdCls: "iv-hd-payment",   kind: "payment", align: "center" },
    { key: "status",              storage: "core",  label: "STATUS",                sub: "الحالة",              group: "wakalah",  hdCls: "iv-hd-status",    kind: "text",    align: "center" },
    { key: "broker",              storage: "extra", label: "Broker",                sub: "দলাল",                group: "wakalah",  hdCls: "iv-hd-broker",    kind: "text",    align: "center" },
    { key: "issuingAuthority",    storage: "extra", label: "Visa Issuing Authority", sub: "",                   group: "wakalah",  hdCls: "iv-hd-authority", kind: "check",   align: "center" },
  ];

  function isIssueVisaSheet(sec) {
    return Boolean(sec && (sec.key === "issue-visa" || sec.sheetLayout === "issue-visa-excel"));
  }

  function getIvColLabel(sec, col) {
    if (sec && sec.ivLabels && typeof sec.ivLabels[col.key] === "string" && sec.ivLabels[col.key].trim()) {
      return sec.ivLabels[col.key].trim();
    }
    return col.label;
  }

  function getIvCellValue(rec, col) {
    if (!rec) return "";
    if (col.storage === "core") return rec[col.key] ?? "";
    return (rec.extra && rec.extra[col.key] != null) ? rec.extra[col.key] : "";
  }

  function ivPaymentCellClass(val) {
    const s = String(val || "").toLowerCase();
    if (!s) return "";
    if (s.includes("full") || s.includes("بالكامل")) return "iv-cell-paid-full";
    if (s.includes("unpaid") || s.includes("غير مدفوع")) return "iv-cell-paid-unpaid";
    return "iv-cell-paid-part";
  }

  function getDefaultExtraColumns() {
    const cols = [];
    for (let n = BUILTIN_DATA_COLS + 1; n <= DEFAULT_TOTAL_DATA_COLS; n++) {
      cols.push({ id: "col_" + n, label: "Column " + n, type: "text" });
    }
    return cols;
  }

  function colIndexToLetter(index) {
    let n = index;
    let out = "";
    while (n >= 0) {
      out = String.fromCharCode((n % 26) + 65) + out;
      n = Math.floor(n / 26) - 1;
    }
    return out;
  }

  function getDefaultExtraColumnsForSection(secKey) {
    if (secKey === "visa") {
      return getDefaultExtraColumns();
    }
    return [];
  }

  function getExtraCols(sec) {
    if (!sec) return [];
    if (!Array.isArray(sec.extraColumns)) {
      sec.extraColumns = getDefaultExtraColumnsForSection(sec.key);
    }
    return sec.extraColumns;
  }

  function getDefaultSections() {
    return [
      {
        key: "transfer",
        label: "Transfer",
        icon: "transfer",
        title: "Transfer View",
        subtitle: "Manage sponsorship (Kafala) & branch transfer fees, payments, and due balances",
        kpiLabel: "Total Transfer Fees",
        trackerTitle: "Transfer Tracker",
        nameLabel: "Employee Name",
        docLabel: "Iqama / ID No.",
        typeLabel: "Transfer Type",
        costLabel: "Total Fee",
        notesLabel: "Notes",
        types: ["Kafala Transfer", "Branch Transfer", "Sponsor Change", "Iqama Transfer", "Other"],
        statuses: ["Completed", "In Progress", "Pending", "Cancelled"],
        extraColumns: [],
      },
      {
        key: "visa",
        label: "Visa",
        icon: "visa",
        title: "Visa View",
        subtitle: "Track employee work visa renewals, exit/re-entry permits, and visa accounting",
        kpiLabel: "Total Visa Expenses",
        trackerTitle: "Visa Tracker",
        nameLabel: "Employee Name",
        docLabel: "Passport / Iqama",
        typeLabel: "Visa Type",
        costLabel: "Total Cost",
        notesLabel: "Expiry / Notes",
        types: ["Work Visa", "Visa Renewal", "Exit / Re-Entry", "Final Exit", "Family Visit"],
        statuses: ["Approved", "Processing", "Pending", "Expired"],
        extraColumns: getDefaultExtraColumns(),
      },
      {
        key: "issue-visa",
        label: "Issue Visa",
        icon: "document",
        title: "Issue Visa View",
        subtitle: "Track newly issued recruitment visas, government fees, agent charges, and dues",
        kpiLabel: "Total Issue Visa Cost",
        trackerTitle: "Issue Visa Tracker",
        nameLabel: "Applicant Name",
        docLabel: "Visa Number",
        typeLabel: "Profession / Nat.",
        costLabel: "Visa Fee",
        notesLabel: "Notes",
        types: ["Driver - BD", "Technician - IN", "Cleaner - PK", "Helper - BD", "Electrician - NP", "Sales - EG", "Other"],
        statuses: ["Issued", "Processing", "Pending", "Rejected"],
        extraColumns: [],
      },
      {
        key: "new-worker",
        label: "New Worker",
        icon: "worker",
        title: "New Worker View",
        subtitle: "Track newly arrived workers, onboarding costs, Iqama issuance, and account balances",
        kpiLabel: "Total New Worker Cost",
        trackerTitle: "New Worker Tracker",
        nameLabel: "Worker Name",
        docLabel: "Passport / Iqama",
        typeLabel: "Job Role",
        costLabel: "Total Cost",
        notesLabel: "Notes",
        types: ["Driver", "Technician", "General Worker", "Cleaner", "Electrician", "Supervisor", "Office Staff"],
        statuses: ["Active", "Onboarding", "Pending", "Left"],
        extraColumns: [],
      },
    ];
  }

  function getDefaultRecords() {
    return [
      { id: "tr-1", section: "transfer", date: "2026-01-08", name: "Mohammed Al-Harbi", docNo: "2489103421", type: "Kafala Transfer", status: "Completed", cost: 4500, paid: 4500, notes: "1st transfer completed" },
      { id: "tr-2", section: "transfer", date: "2026-01-19", name: "Abdul Rahman Khan", docNo: "2510448920", type: "Kafala Transfer", status: "In Progress", cost: 6000, paid: 3500, notes: "Qiwa approval pending" },
      { id: "tr-3", section: "transfer", date: "2026-02-04", name: "Tariqul Islam", docNo: "2467821903", type: "Branch Transfer", status: "Completed", cost: 2500, paid: 2500, notes: "Riyadh to Jeddah" },
      { id: "tr-4", section: "transfer", date: "2026-02-15", name: "Kamrul Hasan", docNo: "2539012478", type: "Sponsor Change", status: "Pending", cost: 5000, paid: 2000, notes: "Awaiting employer sign-off" },
      { id: "tr-5", section: "transfer", date: "2026-03-02", name: "Sajid Mahmood", docNo: "2498712340", type: "Kafala Transfer", status: "Completed", cost: 4000, paid: 3000, notes: "Balance scheduled next month" },

      { id: "vs-1", section: "visa", date: "2026-01-12", name: "Nayeem Hossain", docNo: "A09482711", type: "Work Visa", status: "Approved", cost: 3200, paid: 3200, notes: "Valid until 2027-01-12" },
      { id: "vs-2", section: "visa", date: "2026-01-27", name: "Imran Ahmed", docNo: "2478901234", type: "Exit / Re-Entry", status: "Approved", cost: 800, paid: 800, notes: "60-day vacation permit" },
      { id: "vs-3", section: "visa", date: "2026-02-10", name: "Faisal Al-Qahtani", docNo: "B11829304", type: "Visa Renewal", status: "Processing", cost: 2600, paid: 1600, notes: "Medical test submitted" },
      { id: "vs-4", section: "visa", date: "2026-02-22", name: "Rashedul Alam", docNo: "2501928374", type: "Exit / Re-Entry", status: "Pending", cost: 600, paid: 0, notes: "Travel scheduled April" },
      { id: "vs-5", section: "visa", date: "2026-03-06", name: "Bilal Siddiqui", docNo: "A08391022", type: "Family Visit", status: "Approved", cost: 1800, paid: 1200, notes: "3-month multiple entry" },

      { id: "iv-1", section: "issue-visa", date: "2026-01-15", name: "Jahidul Islam", docNo: "6094827101", type: "Driver - BD", status: "Issued", cost: 5500, paid: 5500, notes: "Stamped at Dhaka embassy" },
      { id: "iv-2", section: "issue-visa", date: "2026-01-29", name: "Arjun Kumar", docNo: "6094831245", type: "Technician - IN", status: "Issued", cost: 4800, paid: 4000, notes: "Ticket booking in progress" },
      { id: "iv-3", section: "issue-visa", date: "2026-02-11", name: "Usman Farooq", docNo: "6094850912", type: "Cleaner - PK", status: "Processing", cost: 4200, paid: 2200, notes: "MOFA number generated" },
      { id: "iv-4", section: "issue-visa", date: "2026-02-25", name: "Mehedi Hasan", docNo: "6094867731", type: "Helper - BD", status: "Pending", cost: 5000, paid: 1500, notes: "Awaiting medical clearance" },
      { id: "iv-5", section: "issue-visa", date: "2026-03-08", name: "Ramesh Thapa", docNo: "6094881029", type: "Electrician - NP", status: "Issued", cost: 4600, paid: 4600, notes: "Ready for arrival" },

      { id: "nw-1", section: "new-worker", date: "2026-01-10", name: "Rakibul Mia", docNo: "E04928173", type: "General Worker", status: "Active", cost: 3800, paid: 3800, notes: "Iqama & insurance issued" },
      { id: "nw-2", section: "new-worker", date: "2026-01-24", name: "Salman Raza", docNo: "PK8392014", type: "Driver", status: "Active", cost: 4200, paid: 3200, notes: "License processing" },
      { id: "nw-3", section: "new-worker", date: "2026-02-09", name: "Ashraful Haque", docNo: "E05192044", type: "Electrician", status: "Onboarding", cost: 3500, paid: 2000, notes: "Assigned to Site B" },
      { id: "nw-4", section: "new-worker", date: "2026-02-21", name: "Deepak Verma", docNo: "IN7283910", type: "Technician", status: "Pending", cost: 3900, paid: 1400, notes: "Arriving next week" },
      { id: "nw-5", section: "new-worker", date: "2026-03-05", name: "Habibur Rahman", docNo: "E05481920", type: "Cleaner", status: "Active", cost: 3100, paid: 3100, notes: "All onboarding paid" },
    ];
  }

  // ==================== STORAGE ====================
  function loadJSON(key, fallbackFn) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed != null) return parsed;
      }
    } catch (_) {}
    const def = fallbackFn();
    saveJSON(key, def);
    return def;
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  // ==================== STATE ====================
  let state = {
    view: "home",
    year: "2026",
    search: "",
    statusFilter: "all",
    pendingOnly: false,
    sortField: "date",
    sortDir: "desc",
    ribbonTab: "home",       // "home" | "insert" | "data" | "view"
    ribbonCollapsed: false,
    fullScreenSheet: false,
    mode: "admin",         // "admin" | "local-viewer" | "shared-viewer"
    viewerName: "",
    snapshotAt: "",
    config: loadJSON(STORAGE_KEY_CONFIG, getDefaultConfig),
    sections: loadJSON(STORAGE_KEY_SECTIONS, getDefaultSections),
    records: loadJSON(STORAGE_KEY_RECORDS, getDefaultRecords),
    viewers: loadJSON(STORAGE_KEY_VIEWERS, () => []),
    adminPin: loadJSON(STORAGE_KEY_PIN, () => ""),
    availableUpdate: null, // { version, releasedAt, title, notes }
    dismissedUpdateVer: "",
    lastUpdateCheck: "",
    cloudUser: null,
    cloudStatus: "connecting", // "connecting" | "synced" | "syncing" | "offline" | "signed-out" | "readonly" | "error"
  };

  // ==================== CLOUD SYNC HELPERS ====================
  function setCloudStatus(status, label) {
    state.cloudStatus = status;
    const pill = document.getElementById("cloudSyncPill");
    const txt = document.getElementById("cloudSyncText");
    if (!pill || !txt) return;
    pill.classList.remove("syncing", "offline", "error");
    if (status === "syncing" || status === "connecting") {
      pill.classList.add("syncing");
      txt.textContent = label || (status === "connecting" ? "Connecting..." : "Syncing...");
    } else if (status === "offline") {
      pill.classList.add("offline");
      txt.textContent = label || "Offline • Saved Locally";
    } else if (status === "error") {
      pill.classList.add("error");
      txt.textContent = label || "Sync Issue";
    } else if (status === "readonly") {
      txt.textContent = label || "Read-Only Snapshot";
    } else if (status === "signed-out") {
      pill.classList.add("offline");
      txt.textContent = label || "Sign In Required";
    } else {
      txt.textContent = label || "Cloud Synced";
    }
  }

  function canCloudWrite() {
    return Boolean(
      window.ZFCloud &&
      state.cloudUser &&
      state.mode !== "shared-viewer"
    );
  }

  function runCloudWrite(fn) {
    if (!canCloudWrite()) return;
    setCloudStatus("syncing", "Saving...");
    Promise.resolve()
      .then(() => fn(window.ZFCloud, state.cloudUser.uid))
      .then(() => {
        setCloudStatus(navigator.onLine ? "synced" : "offline");
      })
      .catch((err) => {
        console.error("Cloud save failed:", err);
        setCloudStatus(navigator.onLine ? "error" : "offline", navigator.onLine ? "Sync Retry Needed" : "Offline • Queued");
        if (navigator.onLine) {
          showToast("Cloud sync warning: " + (err && err.message ? err.message : "check connection"));
        }
      });
  }

  function syncWorkspaceToCloud() {
    runCloudWrite((cloud, uid) =>
      cloud.saveWorkspaceMeta(uid, {
        config: state.config,
        sections: state.sections,
        viewers: state.viewers,
        adminPin: state.adminPin,
      })
    );
  }

  function syncRecordToCloud(rec) {
    if (!rec) return;
    runCloudWrite((cloud, uid) => cloud.saveRecord(uid, rec));
  }

  function deleteRecordFromCloud(recId) {
    if (!recId) return;
    runCloudWrite((cloud, uid) => cloud.deleteRecord(uid, recId));
  }

  function deleteRecordsFromCloud(ids) {
    if (!Array.isArray(ids) || !ids.length) return;
    runCloudWrite((cloud, uid) => cloud.deleteRecordsByIds(uid, ids));
  }

  function replaceAllRecordsInCloud(records) {
    runCloudWrite((cloud, uid) => cloud.replaceAllRecords(uid, records));
  }

  if (loadJSON(STORAGE_KEY_LOCK, () => false) === true) {
    state.mode = "local-viewer";
  }

  function isViewerMode() {
    return state.mode === "shared-viewer" || state.mode === "local-viewer";
  }

  // ==================== VIEWER LINK ENCODE / DECODE & CLIPBOARD ====================
  function bytesToBase64Url(bytes) {
    let bin = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function base64UrlToBytes(b64u) {
    const b64 = b64u.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((b64u.length + 3) % 4);
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  async function buildViewerShareUrl(viewerName) {
    const payload = {
      v: 1,
      vn: viewerName || "Viewer",
      at: todayISO(),
      c: state.config,
      s: state.sections,
      r: state.records,
    };
    const jsonBytes = new TextEncoder().encode(JSON.stringify(payload));
    const baseUrl = window.location.origin + window.location.pathname;

    if (typeof CompressionStream === "function") {
      try {
        const cs = new CompressionStream("deflate-raw");
        const writer = cs.writable.getWriter();
        writer.write(jsonBytes);
        writer.close();
        const buf = await new Response(cs.readable).arrayBuffer();
        const token = bytesToBase64Url(new Uint8Array(buf));
        return `${baseUrl}?v=23#vz=${token}`;
      } catch (_) {}
    }
    return `${baseUrl}?v=23#view=${bytesToBase64Url(jsonBytes)}`;
  }

  async function tryLoadSharedViewerHash() {
    const hash = window.location.hash || "";
    if (!hash.startsWith("#vz=") && !hash.startsWith("#view=")) return false;
    try {
      let jsonStr = "";
      if (hash.startsWith("#vz=")) {
        const compressed = base64UrlToBytes(hash.slice(4));
        const ds = new DecompressionStream("deflate-raw");
        const writer = ds.writable.getWriter();
        writer.write(compressed);
        writer.close();
        const buf = await new Response(ds.readable).arrayBuffer();
        jsonStr = new TextDecoder().decode(buf);
      } else {
        const rawBytes = base64UrlToBytes(hash.slice(6));
        jsonStr = new TextDecoder().decode(rawBytes);
      }
      const data = JSON.parse(jsonStr);
      if (!data || !Array.isArray(data.s) || !Array.isArray(data.r)) return false;
      state.mode = "shared-viewer";
      state.viewerName = data.vn || "Viewer";
      state.snapshotAt = data.at || "";
      state.config = { ...getDefaultConfig(), ...(data.c || {}) };
      state.sections = data.s;
      state.records = data.r;
      state.year = "all";
      const yrSel = document.getElementById("yearFilter");
      if (yrSel) yrSel.value = "all";
      return true;
    } catch (_) {
      showToast("Invalid or corrupted viewer link");
      return false;
    }
  }

  async function copyToClipboard(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast(successMsg || "Copied to clipboard");
        return true;
      }
    } catch (_) {}
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(successMsg || "Copied to clipboard");
      return true;
    } catch (_) {
      prompt("Copy the text below:", text);
      return false;
    }
  }

  if (!Array.isArray(state.sections) || state.sections.length === 0) {
    state.sections = getDefaultSections();
    saveJSON(STORAGE_KEY_SECTIONS, state.sections);
  }
  function ensureAllSectionsHaveColumns(syncCloud) {
    let changed = false;
    state.sections.forEach((sec) => {
      if (!Array.isArray(sec.extraColumns)) {
        sec.extraColumns = getDefaultExtraColumnsForSection(sec.key);
        changed = true;
      }
    });
    if (changed) {
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      if (syncCloud) syncWorkspaceToCloud();
    }
    return changed;
  }
  ensureAllSectionsHaveColumns(false);
  if (!Array.isArray(state.records)) {
    state.records = getDefaultRecords();
    saveJSON(STORAGE_KEY_RECORDS, state.records);
  }

  // ==================== HELPERS ====================
  function getSection(key) {
    return state.sections.find((s) => s.key === key) || null;
  }

  function fmtMoney(val) {
    const num = Number(val) || 0;
    const cur = (state.config.currency || "SAR").trim();
    return `${cur} ${num.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function statusBadgeClass(status, section) {
    const s = String(status || "").toLowerCase();
    if (s.includes("pend") || s.includes("wait") || s.includes("hold")) return "status-pending";
    if (s.includes("cancel") || s.includes("expir") || s.includes("reject") || s.includes("left") || s.includes("unpaid")) return "status-negative";
    if (s.includes("proc") || s.includes("prog") || s.includes("onboard") || s.includes("part")) return "status-progress";
    if (section && Array.isArray(section.statuses)) {
      const idx = section.statuses.indexOf(status);
      if (idx === 0) return "status-positive";
      if (idx === 1) return "status-progress";
      if (idx === 2) return "status-pending";
      if (idx >= 3) return "status-negative";
    }
    return "status-positive";
  }

  function getYearRecords() {
    const validKeys = new Set(state.sections.map((s) => s.key));
    const activeRecs = state.records.filter((r) => validKeys.has(r.section));
    if (state.year === "all") return activeRecs;
    return activeRecs.filter((r) => (r.date || "").startsWith(state.year));
  }

  function calcStats(records) {
    let cost = 0, paid = 0, pending = 0;
    for (const r of records) {
      cost += Number(r.cost) || 0;
      paid += Number(r.paid) || 0;
      if (String(r.status || "").toLowerCase().includes("pend")) pending += 1;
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
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function slugify(text) {
    const base = String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    let key = base || "page-" + Date.now().toString(36);
    let n = 2;
    while (key === "home" || getSection(key)) {
      key = `${base || "page"}-${n++}`;
    }
    return key;
  }

  // ==================== SIDEBAR & BRANDING ====================
  function renderBrandAndSidebar() {
    const viewer = isViewerMode();
    document.body.classList.toggle("viewer-mode", viewer);

    const viewerBadge = document.getElementById("viewerBadge");
    const unlockBtn = document.getElementById("unlockAdminBtn");
    if (viewer) {
      const who = state.viewerName ? `Viewer: ${state.viewerName}` : "Viewer Mode";
      const snap = state.snapshotAt ? ` • Updated ${state.snapshotAt}` : "";
      viewerBadge.textContent = `👁 ${who} • Read-Only (Copy Allowed)${snap}`;
      viewerBadge.classList.remove("hidden");
      unlockBtn.classList.toggle("hidden", state.mode !== "local-viewer");
    } else {
      viewerBadge.classList.add("hidden");
      unlockBtn.classList.add("hidden");
    }

    const cfg = state.config;
    document.title = (cfg.appName || "ZF Employee Accounting") + (viewer ? " (Viewer)" : "");
    const logoEl = document.getElementById("brandLogo");
    const logoCode = (cfg.brandLogo || "ZF").trim().toUpperCase().slice(0, 3);
    if (!logoEl.dataset.defaultLogo) {
      logoEl.dataset.defaultLogo = logoEl.innerHTML;
    }
    if (logoCode === "ZF") {
      logoEl.classList.add("brand-mark-zf");
      if (!logoEl.querySelector("img")) logoEl.innerHTML = logoEl.dataset.defaultLogo;
    } else {
      logoEl.classList.remove("brand-mark-zf");
      logoEl.textContent = logoCode;
    }
    const words = (cfg.appName || "ZF Employee Accounting").trim().split(/\s+/);
    const shortTop = words.length > 2 ? words.slice(0, 2).join(" ") : cfg.appName;
    const shortSub = words.length > 2 ? `${words.slice(2).join(" ")} • ${cfg.currency}` : `Dashboard • ${cfg.currency}`;
    document.getElementById("brandName").textContent = shortTop;
    document.getElementById("brandSub").textContent = shortSub;
    document.getElementById("currencyPill").textContent = cfg.currency || "SAR";

    const yrRecs = getYearRecords();
    const overall = calcStats(yrRecs);
    document.getElementById("sidebarTotalDue").textContent = fmtMoney(overall.due);
    document.getElementById("sidebarSubInfo").textContent = `${overall.count} records • ${overall.pending} pending`;

    // Render dynamic navigation buttons
    const navEl = document.getElementById("sidebarNav");
    const homeActive = state.view === "home" ? "active" : "";

    let html = `
      <div class="nav-row">
        <button class="nav-item ${homeActive}" data-view="home">
          <span class="nav-icon">${ICONS.home}</span>
          <span class="nav-label">Home</span>
        </button>
      </div>
    `;

    for (const sec of state.sections) {
      const cnt = yrRecs.filter((r) => r.section === sec.key).length;
      const active = state.view === sec.key ? "active" : "";
      const iconSvg = ICONS[sec.icon] || ICONS.document;
      html += `
        <div class="nav-row">
          <button class="nav-item ${active}" data-view="${escapeHtml(sec.key)}">
            <span class="nav-icon">${iconSvg}</span>
            <span class="nav-label">${escapeHtml(sec.label)}</span>
            <span class="nav-badge">${cnt}</span>
          </button>
          ${viewer ? "" : `<button class="nav-edit-dot" data-edit-section="${escapeHtml(sec.key)}" title="Edit '${escapeHtml(sec.label)}' button & columns">✎</button>`}
        </div>
      `;
    }

    navEl.innerHTML = html;

    navEl.querySelectorAll("[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });
    navEl.querySelectorAll("[data-edit-section]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openSectionModal(btn.dataset.editSection);
      });
    });
  }

  function switchView(viewKey) {
    if (viewKey !== "home" && !getSection(viewKey)) {
      viewKey = "home";
    }
    state.view = viewKey;
    state.search = "";
    state.statusFilter = "all";
    state.pendingOnly = false;
    if (viewKey === "home") {
      state.fullScreenSheet = false;
      document.body.classList.remove("excel-fullscreen");
    }
    closeMobileSidebar();
    render();
  }

  function closeMobileSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarOverlay").classList.remove("open");
  }

  // ==================== MAIN RENDER ====================
  function render() {
    renderBrandAndSidebar();
    renderNotifications();
    const titleEl = document.getElementById("pageTitle");
    const subEl = document.getElementById("pageSubtitle");
    const editBtn = document.getElementById("editCurrentPageBtn");
    const container = document.getElementById("viewContainer");

    if (state.view === "home") {
      document.body.classList.remove("excel-fullscreen");
      titleEl.textContent = state.config.homeTitle || "Home View";
      subEl.textContent = state.config.homeSubtitle || `${state.config.appName} — Live overview`;
      editBtn.textContent = "⚙ Edit App";
      editBtn.title = "Edit App Name, Currency & Home Title";
      container.innerHTML = renderHomeHTML();
      bindHomeEvents();
    } else {
      const sec = getSection(state.view);
      if (!sec) {
        switchView("home");
        return;
      }
      titleEl.textContent = sec.title || `${sec.label} View`;
      subEl.textContent = sec.subtitle || `Manage ${sec.label} records and balances`;
      editBtn.textContent = "✎ Edit Page";
      editBtn.title = `Customize "${sec.label}" button, columns & dropdowns`;
      container.innerHTML = renderDetailHTML(sec);
      bindDetailEvents(sec);
    }
  }

  // ==================== HOME VIEW ====================
  function renderHomeHTML() {
    const yrRecs = getYearRecords();
    const overall = calcStats(yrRecs);
    const bySec = {};
    for (const sec of state.sections) {
      bySec[sec.key] = calcStats(yrRecs.filter((r) => r.section === sec.key));
    }
    const duePct = overall.cost > 0 ? ((overall.due / overall.cost) * 100).toFixed(1) : "0.0";
    const cur = state.config.currency || "SAR";

    return `
      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Total Amount (All Sections)</span>
            <span class="kpi-chip kpi-chip-teal">${overall.count} Records</span>
          </div>
          <div class="kpi-value dark">${fmtMoney(overall.cost)}</div>
          <div class="kpi-foot">
            <span>Across ${state.sections.length} active sections</span>
            <strong>${escapeHtml(cur)}</strong>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Total Paid</span>
            <span class="kpi-chip kpi-chip-green">${overall.paidPct.toFixed(1)}% Settled</span>
          </div>
          <div class="kpi-value green">${fmtMoney(overall.paid)}</div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${Math.min(100, overall.paidPct)}%"></div>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Total Due Balance</span>
            <span class="kpi-chip kpi-chip-red">${overall.pending} Pending</span>
          </div>
          <div class="kpi-value red">${fmtMoney(overall.due)}</div>
          <div class="kpi-foot">
            <span>Remaining unpaid balance</span>
            <strong>${duePct}% due</strong>
          </div>
        </div>
      </section>

      <section class="home-split">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Accounts Breakdown by Section (${escapeHtml(cur)})</h2>
            <span class="card-hint">Click any section bar to jump directly</span>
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
            ${isViewerMode() ? `<span class="card-hint">1-Click View</span>` : `<button class="btn btn-secondary btn-sm" id="homeAddSectionBtn">+ Add Button</button>`}
          </div>
          <div class="quick-list">
            ${state.sections.map((sec) => {
              const st = bySec[sec.key];
              return `
                <div class="quick-row" data-jump="${escapeHtml(sec.key)}">
                  <div class="quick-row-top">
                    <div>
                      <div class="quick-name">${escapeHtml(sec.label)}</div>
                      <div class="quick-meta">${st.count} records • Paid ${fmtMoney(st.paid)}</div>
                    </div>
                    <div class="quick-due ${st.due > 0 ? "has-due" : "settled"}">
                      ${st.due > 0 ? "Due " + fmtMoney(st.due) : "All Settled"}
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

      <section class="card">
        <div class="card-header">
          <h2 class="card-title">Complete Accounts Summary</h2>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="card-hint">Live totals synced with all ${state.sections.length} pages</span>
            ${isViewerMode() ? "" : `<button class="btn btn-sheet-quick btn-sm" id="homeSummaryAddSecBtn">+ Add Section Row</button>`}
            <button class="btn btn-secondary btn-sm" id="copyHomeSummaryBtn">📋 Copy Summary</button>
          </div>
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
                <th class="center">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${state.sections.map((sec) => {
                const st = bySec[sec.key];
                return `
                  <tr>
                    <td class="cell-strong">${escapeHtml(sec.label)}</td>
                    <td class="center">${st.count}</td>
                    <td class="center">${st.pending}</td>
                    <td class="num cell-strong">${fmtMoney(st.cost)}</td>
                    <td class="num cell-green">${fmtMoney(st.paid)}</td>
                    <td class="num ${st.due > 0 ? "cell-red" : "cell-zero"}">${fmtMoney(st.due)}</td>
                    <td class="center cell-strong">${st.paidPct.toFixed(1)}%</td>
                    <td class="center">
                      <button class="open-sheet-btn" data-jump="${escapeHtml(sec.key)}">Open →</button>
                      ${isViewerMode() ? "" : `<button class="row-btn" data-edit-sec="${escapeHtml(sec.key)}" title="Edit section settings" style="margin-left:4px;">✎</button>`}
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
                <td class="num">${fmtMoney(overall.cost)}</td>
                <td class="num cell-green">${fmtMoney(overall.paid)}</td>
                <td class="num ${overall.due > 0 ? "cell-red" : "cell-zero"}">${fmtMoney(overall.due)}</td>
                <td class="center">${overall.paidPct.toFixed(1)}%</td>
                <td class="center">${escapeHtml(cur)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    `;
  }

  function buildBarChartSVG(bySec) {
    const count = Math.max(1, state.sections.length);
    const W = Math.max(620, count * 135);
    const H = 265;
    const padL = 70, padR = 18, padT = 18, padB = 36;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxValRaw = Math.max(
      1000,
      ...state.sections.map((s) => Math.max(bySec[s.key].cost, bySec[s.key].paid, bySec[s.key].due))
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

    const groupW = plotW / count;
    const barW = Math.min(26, Math.max(12, (groupW - 32) / 3));
    const gap = 4;
    const colors = [
      { field: "cost", color: "#115e59" },
      { field: "paid", color: "#14b8a6" },
      { field: "due",  color: "#f07167" },
    ];

    let bars = "";
    state.sections.forEach((sec, i) => {
      const st = bySec[sec.key];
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
            data-jump="${escapeHtml(sec.key)}"
            data-sec="${escapeHtml(sec.label)}"
            data-cost="${st.cost}" data-paid="${st.paid}" data-due="${st.due}"
          />
        `;
      });

      const shortLbl = sec.label.length > 14 ? sec.label.slice(0, 13) + "…" : sec.label;
      bars += `
        <text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" fill="#334155" font-size="12" font-weight="700" style="cursor:pointer" data-jump="${escapeHtml(sec.key)}">
          ${escapeHtml(shortLbl)}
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
    document.querySelectorAll("[data-edit-sec]").forEach((btn) => {
      btn.addEventListener("click", () => openSectionModal(btn.dataset.editSec));
    });
    const homeAddSec = document.getElementById("homeAddSectionBtn");
    if (homeAddSec) homeAddSec.addEventListener("click", () => openSectionModal(null));
    const homeSummaryAddSec = document.getElementById("homeSummaryAddSecBtn");
    if (homeSummaryAddSec) homeSummaryAddSec.addEventListener("click", () => openSectionModal(null));

    const copyHomeBtn = document.getElementById("copyHomeSummaryBtn");
    if (copyHomeBtn) {
      copyHomeBtn.addEventListener("click", () => {
        const yrRecs = getYearRecords();
        const overall = calcStats(yrRecs);
        const cur = state.config.currency || "SAR";
        const lines = [
          ["Section", "Records", "Pending", `Total Cost (${cur})`, `Total Paid (${cur})`, `Total Due (${cur})`, "Paid %"].join("\t"),
          ...state.sections.map((sec) => {
            const st = calcStats(yrRecs.filter((r) => r.section === sec.key));
            return [sec.label, st.count, st.pending, st.cost, st.paid, st.due, st.paidPct.toFixed(1) + "%"].join("\t");
          }),
          ["Grand Total", overall.count, overall.pending, overall.cost, overall.paid, overall.due, overall.paidPct.toFixed(1) + "%"].join("\t"),
        ];
        copyToClipboard(lines.join("\n"), "Summary table copied (ready to paste in Excel / WhatsApp)");
      });
    }

    const tip = document.getElementById("chartTooltip");
    document.querySelectorAll(".chart-bar").forEach((bar) => {
      bar.addEventListener("mouseenter", (e) => {
        tip.innerHTML = `
          <div style="font-weight:800;margin-bottom:4px;color:#5eead4">${bar.dataset.sec}</div>
          <div>Total Cost: <strong>${fmtMoney(bar.dataset.cost)}</strong></div>
          <div>Paid: <strong style="color:#6ee7b7">${fmtMoney(bar.dataset.paid)}</strong></div>
          <div>Due: <strong style="color:#fca5a5">${fmtMoney(bar.dataset.due)}</strong></div>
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

  // ==================== DETAIL VIEW (WITH INLINE EXCEL CELL EDITING & DYNAMIC COLUMNS/ROWS) ====================
  // ==================== EXCEL RIBBON, SELECTION & FORMATTING ENGINE ====================
  const STANDARD_BASE_COLS = [
    { key: "date",   kind: "date",   align: "left",   sortable: true,  labelProp: null,         defaultLabel: "Date" },
    { key: "name",   kind: "text",   align: "left",   sortable: true,  labelProp: "nameLabel",  defaultLabel: "Name" },
    { key: "docNo",  kind: "text",   align: "left",   sortable: false, labelProp: "docLabel",   defaultLabel: "ID / Ref" },
    { key: "type",   kind: "type",   align: "left",   sortable: true,  labelProp: "typeLabel",  defaultLabel: "Category" },
    { key: "status", kind: "status", align: "center", sortable: true,  labelProp: null,         defaultLabel: "Status" },
    { key: "cost",   kind: "number", align: "right",  sortable: true,  labelProp: "costLabel",  defaultLabel: "Total" },
    { key: "paid",   kind: "number", align: "right",  sortable: true,  labelProp: null,         defaultLabel: "Paid" },
    { key: "due",    kind: "due",    align: "right",  sortable: true,  labelProp: null,         defaultLabel: "Due" },
    { key: "notes",  kind: "text",   align: "left",   sortable: false, labelProp: "notesLabel", defaultLabel: "Notes" },
  ];

  const excelSel = {
    sectionKey: "",
    allSelected: false,
    cols: new Set(),
    lastColIdx: -1,
    rows: new Set(),
    lastRowIdx: -1,
    activeCell: null, // { recId, colKey, colIdx, rowIdx, addr }
    draggingCols: false,
    draggingRows: false,
  };

  function resetExcelSelectionForSection(secKey) {
    if (excelSel.sectionKey !== secKey) {
      excelSel.sectionKey = secKey || "";
      excelSel.allSelected = false;
      excelSel.cols.clear();
      excelSel.lastColIdx = -1;
      excelSel.rows.clear();
      excelSel.lastRowIdx = -1;
      excelSel.activeCell = null;
      excelSel.draggingCols = false;
      excelSel.draggingRows = false;
    }
  }

  function getHiddenCols(sec) {
    return sec && Array.isArray(sec.hiddenCols) ? sec.hiddenCols : [];
  }

  function getSheetStyle(sec) {
    const defaultObj = {
      fontFamily: "",
      fontSize: 13,
      colStyles: {},
      cellStyles: {},
      colWidths: {},
      freezeHeader: true,
      freezeCols: 0,
      showGridlines: true,
      showHeadings: true,
      showFormulaBar: true,
      showBanner: true,
      wrapText: false,
      zoom: 100,
      rowDensity: "normal",
    };
    if (!sec) return defaultObj;
    if (!sec.sheetStyle || typeof sec.sheetStyle !== "object") {
      sec.sheetStyle = { ...defaultObj };
    }
    const st = sec.sheetStyle;
    if (!st.colStyles || typeof st.colStyles !== "object") st.colStyles = {};
    if (!st.cellStyles || typeof st.cellStyles !== "object") st.cellStyles = {};
    if (!st.colWidths || typeof st.colWidths !== "object") st.colWidths = {};
    if (typeof st.freezeHeader !== "boolean") st.freezeHeader = true;
    if (typeof st.freezeCols !== "number" || st.freezeCols < 0 || st.freezeCols > 2) st.freezeCols = 0;
    if (typeof st.showGridlines !== "boolean") st.showGridlines = true;
    if (typeof st.showHeadings !== "boolean") st.showHeadings = true;
    if (typeof st.showFormulaBar !== "boolean") st.showFormulaBar = true;
    if (typeof st.showBanner !== "boolean") st.showBanner = true;
    if (typeof st.wrapText !== "boolean") st.wrapText = false;
    if (typeof st.zoom !== "number" || st.zoom < 75 || st.zoom > 130) st.zoom = 100;
    if (!["compact", "normal", "tall"].includes(st.rowDensity)) st.rowDensity = "normal";
    return st;
  }

  function getDefaultColWidth(vc) {
    if (!vc) return 130;
    if (vc.isExtra) return 135;
    switch (vc.colKey) {
      case "date":
      case "wakalahDate": return 118;
      case "name": return 170;
      case "docNo":
      case "borderNo":
      case "unn":
      case "gosi":
      case "qiwa":
      case "invoiceNo":
      case "customerPhone": return 130;
      case "type":
      case "notes":
      case "nationality":
      case "embassy":
      case "broker": return 148;
      case "status": return 118;
      case "cost":
      case "paid":
      case "due": return 116;
      case "initialPayment":
      case "afterWakalahPayment": return 155;
      case "wakalahDone":
      case "issuingAuthority": return 96;
      default: return 130;
    }
  }

  function getColWidth(sec, vc) {
    const st = getSheetStyle(sec);
    const saved = Number(st.colWidths[vc.colKey]);
    if (saved && saved >= 44 && saved <= 700) return saved;
    return getDefaultColWidth(vc);
  }

  function buildColGroupHTML(sec, visibleAllCols, ro) {
    const st = getSheetStyle(sec);
    const scale = (Number(st.zoom) || 100) / 100;
    const dataCols = visibleAllCols
      .map((vc) => {
        const w = Math.max(44, Math.round(getColWidth(sec, vc) * scale));
        return `<col data-col-key="${escapeHtml(vc.colKey)}" style="width:${w}px;" />`;
      })
      .join("");
    const numColW = st.showHeadings === false ? 0 : Math.round(42 * scale);
    return `
      <colgroup>
        <col class="excel-col-rownum" style="width:${numColW}px;" />
        ${dataCols}
        <col style="width:${Math.round((ro ? 86 : 144) * scale)}px;" />
        ${ro ? "" : `<col style="width:${Math.round(44 * scale)}px;" />`}
      </colgroup>
    `;
  }

  function getVisibleSheetCols(sec) {
    const hidden = new Set(getHiddenCols(sec));
    const extras = getExtraCols(sec);
    const list = [];
    if (isIssueVisaSheet(sec)) {
      ISSUE_VISA_BASE_COLS.forEach((c) => {
        if (!hidden.has(c.key)) {
          list.push({
            colKey: c.key,
            isExtra: false,
            label: getIvColLabel(sec, c),
            meta: c,
          });
        }
      });
    } else {
      STANDARD_BASE_COLS.forEach((c) => {
        if (!hidden.has(c.key)) {
          list.push({
            colKey: c.key,
            isExtra: false,
            label: c.labelProp ? (sec[c.labelProp] || c.defaultLabel) : c.defaultLabel,
            meta: c,
          });
        }
      });
    }
    extras.forEach((col) => {
      list.push({
        colKey: "extra:" + col.id,
        extraId: col.id,
        isExtra: true,
        label: col.label,
        meta: col,
      });
    });
    return list;
  }

  function buildCellFormatStyleAttr(sec, recId, colKey) {
    const st = getSheetStyle(sec);
    const cs = st.colStyles[colKey] || {};
    const cell = recId ? (st.cellStyles[`${recId}::${colKey}`] || {}) : {};
    const merged = { ...cs, ...cell };
    const rules = [];
    if (merged.bold) rules.push("font-weight:800 !important");
    if (merged.italic) rules.push("font-style:italic !important");
    if (merged.underline) rules.push("text-decoration:underline !important");
    if (merged.bg) rules.push(`background:${merged.bg} !important`);
    if (merged.color) rules.push(`color:${merged.color} !important`);
    if (merged.align) rules.push(`text-align:${merged.align} !important`);
    return rules.length ? ` style="${rules.join(";")}"` : "";
  }

  function buildTableFontStyleAttr(sec) {
    const st = getSheetStyle(sec);
    const rules = [];
    if (st.fontFamily) rules.push(`font-family:${st.fontFamily}`);
    const baseSize = (st.fontSize && Number(st.fontSize) >= 9 && Number(st.fontSize) <= 24) ? Number(st.fontSize) : 13;
    const scaledSize = Math.round(baseSize * ((Number(st.zoom) || 100) / 100) * 10) / 10;
    rules.push(`font-size:${scaledSize}px`);
    return ` style="${rules.join(";")}"`;
  }

  function getFreezeStatusLabel(st) {
    if (st.freezeHeader && st.freezeCols === 2) return "❄️ Header + 2 Cols Frozen";
    if (st.freezeHeader && st.freezeCols === 1) return "❄️ Header + 1 Col Frozen";
    if (st.freezeHeader) return "❄️ Top Header Frozen";
    if (st.freezeCols === 2) return "❄️ First 2 Cols Frozen";
    if (st.freezeCols === 1) return "❄️ First Col Frozen";
    return "🔓 Unfrozen";
  }

  function renderExcelRibbonAndFormulaHTML(sec, ro) {
    const st = getSheetStyle(sec);
    const hiddenCount = getHiddenCols(sec).length;
    const curFont = st.fontFamily || "";
    const curSize = Number(st.fontSize) || 13;
    const curTab = (ro && state.ribbonTab === "insert") ? "view" : (state.ribbonTab || "home");
    if (curTab !== state.ribbonTab) state.ribbonTab = curTab;
    const freezeOn = st.freezeHeader || st.freezeCols > 0;
    const freezeText = getFreezeStatusLabel(st);
    const cur = state.config.currency || "SAR";

    const homeBody = `
      <div class="excel-ribbon-group">
        <div class="excel-rib-controls">
          <button type="button" class="excel-rib-btn" id="ribbonCopyCellBtn" title="Copy active cell or selected range">📋 Copy</button>
          <button type="button" class="excel-rib-btn" id="ribbonCopyTableBtn" title="Copy entire table to clipboard">📑 Copy Table</button>
        </div>
        <div class="excel-rib-group-label">Clipboard</div>
      </div>

      ${ro ? "" : `
      <div class="excel-ribbon-group">
        <div class="excel-rib-controls">
          <select id="ribbonFontFamily" class="excel-ribbon-select" title="Font family">
            <option value="" ${!curFont ? "selected" : ""}>Calibri</option>
            <option value="Arial, sans-serif" ${curFont === "Arial, sans-serif" ? "selected" : ""}>Arial</option>
            <option value="'Segoe UI', sans-serif" ${curFont === "'Segoe UI', sans-serif" ? "selected" : ""}>Segoe UI</option>
            <option value="Tahoma, sans-serif" ${curFont === "Tahoma, sans-serif" ? "selected" : ""}>Tahoma</option>
            <option value="Verdana, sans-serif" ${curFont === "Verdana, sans-serif" ? "selected" : ""}>Verdana</option>
            <option value="'Times New Roman', serif" ${curFont === "'Times New Roman', serif" ? "selected" : ""}>Times New Roman</option>
            <option value="'Courier New', monospace" ${curFont === "'Courier New', monospace" ? "selected" : ""}>Courier New</option>
          </select>
          <select id="ribbonFontSize" class="excel-ribbon-select" title="Font size">
            ${[10, 11, 12, 13, 14, 15, 16, 18].map((sz) => `<option value="${sz}" ${curSize === sz ? "selected" : ""}>${sz}</option>`).join("")}
          </select>
          <button type="button" class="excel-rib-btn" id="ribbonFontIncBtn" title="Increase font size">A▲</button>
          <button type="button" class="excel-rib-btn" id="ribbonFontDecBtn" title="Decrease font size">A▼</button>
          <button type="button" class="excel-rib-btn" id="ribbonBoldBtn" data-fmt-toggle="bold" title="Bold"><strong>B</strong></button>
          <button type="button" class="excel-rib-btn" id="ribbonItalicBtn" data-fmt-toggle="italic" title="Italic"><em>I</em></button>
          <button type="button" class="excel-rib-btn" id="ribbonUnderlineBtn" data-fmt-toggle="underline" title="Underline"><span style="text-decoration:underline;">U</span></button>
          <label class="excel-color-picker-wrap" title="Fill color">
            <span>🪣</span>
            <input type="color" id="ribbonFillColor" class="excel-color-input" value="#fff200" />
          </label>
          <div class="excel-swatch-row" title="Quick fill colors">
            <button type="button" class="excel-swatch" data-quick-fill="#fff200" style="background:#fff200;" title="Yellow Fill"></button>
            <button type="button" class="excel-swatch" data-quick-fill="#00b050" style="background:#00b050;" title="Green Fill"></button>
            <button type="button" class="excel-swatch" data-quick-fill="#d1fae5" style="background:#d1fae5;" title="Light Green Fill"></button>
            <button type="button" class="excel-swatch" data-quick-fill="#bae6fd" style="background:#bae6fd;" title="Sky Blue Fill"></button>
            <button type="button" class="excel-swatch" data-quick-fill="#fdba74" style="background:#fdba74;" title="Orange Fill"></button>
            <button type="button" class="excel-swatch" data-quick-fill="" style="background:#ffffff;" title="Clear Fill">×</button>
          </div>
          <label class="excel-color-picker-wrap" title="Font text color">
            <span style="color:#dc2626;border-bottom:2px solid #dc2626;line-height:1;">A</span>
            <input type="color" id="ribbonTextColor" class="excel-color-input" value="#0f172a" />
          </label>
        </div>
        <div class="excel-rib-group-label">Font</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-controls">
          <button type="button" class="excel-rib-btn" data-fmt-align="left" title="Align Left">⫷</button>
          <button type="button" class="excel-rib-btn" data-fmt-align="center" title="Align Center">☰</button>
          <button type="button" class="excel-rib-btn" data-fmt-align="right" title="Align Right">⫸</button>
          <button type="button" class="excel-rib-btn${st.wrapText ? " active" : ""}" id="ribbonWrapTextBtn" title="Wrap long text across multiple lines">↩ Wrap Text</button>
        </div>
        <div class="excel-rib-group-label">Alignment</div>
      </div>
      `}

      <div class="excel-ribbon-group">
        <div class="excel-rib-controls">
          <button type="button" class="excel-rib-btn excel-green" id="ribbonAutoSumBtn" title="Calculate live AutoSum (Total, Paid, Due or selected column sum)">Σ AutoSum</button>
          <span class="excel-rib-chip" title="Active accounting currency">${escapeHtml(cur)}</span>
        </div>
        <div class="excel-rib-group-label">Number</div>
      </div>

      ${ro ? "" : `
      <div class="excel-ribbon-group">
        <div class="excel-rib-controls">
          <button type="button" class="excel-rib-btn excel-green" id="ribbonAddColBtn" title="Insert 1 or more columns">+ Col</button>
          <button type="button" class="excel-rib-btn excel-green" id="ribbonAddRowBtn" title="Insert new blank row">+ Row</button>
          <button type="button" class="excel-rib-btn" id="ribbonDelColsBtn" disabled title="Select column letters (A, B, C...) then click to delete">🗑 Del Cols</button>
          <button type="button" class="excel-rib-btn" id="ribbonDelRowsBtn" disabled title="Select row numbers (1, 2, 3...) then click to delete">🗑 Del Rows</button>
          <button type="button" class="excel-rib-btn" id="ribbonClearCellsBtn" disabled title="Clear values in selected columns/rows/cell">⌫ Clear</button>
          <button type="button" class="excel-rib-btn" id="ribbonAutoFitBtn" title="Auto-fit selected column widths (or all columns)">↔ Auto-Fit</button>
          ${hiddenCount > 0 ? `<button type="button" class="excel-rib-btn excel-green" id="ribbonRestoreColsBtn" title="Restore ${hiddenCount} deleted built-in column(s)">↺ Restore (${hiddenCount})</button>` : ""}
        </div>
        <div class="excel-rib-group-label">Cells & Editing</div>
      </div>
      `}
    `;

    const insertBody = `
      <div class="excel-ribbon-group">
        <div class="excel-rib-controls">
          <button type="button" class="excel-rib-btn excel-green" id="insAdd1RowBtn" title="Insert 1 blank row">+ 1 Row</button>
          <button type="button" class="excel-rib-btn" id="insAdd5RowsBtn" title="Insert 5 blank rows">+ 5 Rows</button>
          <button type="button" class="excel-rib-btn" id="insAdd10RowsBtn" title="Insert 10 blank rows">+ 10 Rows</button>
        </div>
        <div class="excel-rib-group-label">Rows</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-controls">
          <button type="button" class="excel-rib-btn excel-green" id="insAddColBtn" title="Add custom named column">+ Insert Column</button>
          <button type="button" class="excel-rib-btn" id="insAdd3ColsBtn" title="Quickly add 3 new blank columns">+ 3 Blank Cols</button>
          <button type="button" class="excel-rib-btn" id="insManageColsBtn" title="Reorder, rename or delete columns">⚙ Manage Cols</button>
        </div>
        <div class="excel-rib-group-label">Columns</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-controls">
          <button type="button" class="excel-rib-btn excel-green" id="insNewEntryBtn" title="Open full employee entry form">📝 New Entry Form</button>
          <button type="button" class="excel-rib-btn" id="insNewSheetBtn" title="Create a new sidebar button & worksheet">📄 New Sheet / Button</button>
        </div>
        <div class="excel-rib-group-label">Forms & Sheets</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-controls">
          <button type="button" class="excel-rib-btn" id="insImportExcelBtn" title="Auto-import columns & rows from Microsoft Excel (.xlsx, .csv)">📗 Import Excel</button>
          <button type="button" class="excel-rib-btn" id="insImportPdfBtn" title="Auto-extract employee records from PDF file">📕 Import PDF</button>
        </div>
        <div class="excel-rib-group-label">Import Data</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-controls">
          <button type="button" class="excel-rib-btn" id="insChartsBtn" title="Jump to interactive Bar Charts on Home dashboard">📊 Charts</button>
          <button type="button" class="excel-rib-btn" id="insNoteBtn" title="Insert or edit Note on active employee row">💬 Insert Note</button>
          <button type="button" class="excel-rib-btn" id="insPrintBtn" title="Print worksheet or save as PDF">🖨 Print / PDF</button>
        </div>
        <div class="excel-rib-group-label">Charts & Output</div>
      </div>
    `;

    const isSort = (f, d) => state.sortField === f && state.sortDir === d;
    const dataBody = `
      <div class="excel-ribbon-group">
        <div class="excel-rib-controls">
          <button type="button" class="excel-rib-btn${isSort("name", "asc") ? " active" : ""}" data-ribbon-sort="name:asc" title="Sort Name A to Z">A→Z Name</button>
          <button type="button" class="excel-rib-btn${isSort("name", "desc") ? " active" : ""}" data-ribbon-sort="name:desc" title="Sort Name Z to A">Z→A Name</button>
          <button type="button" class="excel-rib-btn${isSort("date", "desc") ? " active" : ""}" data-ribbon-sort="date:desc" title="Sort by Latest Date">📅 Latest Date</button>
          <button type="button" class="excel-rib-btn${isSort("cost", "desc") ? " active" : ""}" data-ribbon-sort="cost:desc" title="Sort Highest Amount first">💰 High→Low</button>
          <button type="button" class="excel-rib-btn${isSort("cost", "asc") ? " active" : ""}" data-ribbon-sort="cost:asc" title="Sort Lowest Amount first">💰 Low→High</button>
        </div>
        <div class="excel-rib-group-label">Sort</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-controls">
          <button type="button" class="excel-rib-btn" id="dataFindBtn" title="Search across every column in this sheet">🔍 Find</button>
          <button type="button" class="excel-rib-btn${state.pendingOnly ? " active" : ""}" id="dataPendingOnlyBtn" title="Show only Pending / Due balance rows">⏳ Pending Only</button>
          <button type="button" class="excel-rib-btn" id="dataClearFilterBtn" title="Clear search, status & pending filters">✕ Clear Filter</button>
        </div>
        <div class="excel-rib-group-label">Filter</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-controls">
          ${ro ? "" : `<button type="button" class="excel-rib-btn" id="dataImportBtn" title="Import Excel or PDF file">📥 Import</button>`}
          <button type="button" class="excel-rib-btn" id="dataExportCsvBtn" title="Download this sheet as Excel CSV">⬇ Export CSV</button>
          <button type="button" class="excel-rib-btn excel-green" id="dataSyncCloudBtn" title="Sync latest changes with Cloud">☁ Cloud Sync</button>
        </div>
        <div class="excel-rib-group-label">Data Tools</div>
      </div>
    `;

    const viewBody = `
      <div class="excel-ribbon-group">
        <div class="excel-rib-controls">
          <button type="button" class="excel-rib-btn${st.freezeHeader && st.freezeCols === 0 ? " active" : (st.freezeHeader ? " freeze-partial" : "")}" id="viewFreezeHeaderBtn" title="Freeze top column letters (A–Z), header rows & bottom Total row while scrolling">❄️ Freeze Top Header</button>
          <button type="button" class="excel-rib-btn${st.freezeCols === 1 ? " active" : ""}" id="viewFreezeCol1Btn" title="Freeze First Column (# + Column A) while scrolling horizontally">❄️ Freeze First Col</button>
          <button type="button" class="excel-rib-btn${st.freezeHeader && st.freezeCols === 2 ? " active" : ""}" id="viewFreezeHeader2ColsBtn" title="Freeze Top Header + First 2 Columns (A & B) simultaneously">❄️ Header + 2 Cols</button>
          <button type="button" class="excel-rib-btn${!st.freezeHeader && st.freezeCols === 0 ? " active" : ""}" id="viewUnfreezeAllBtn" title="Unfreeze all frozen rows and columns">🔓 Unfreeze All</button>
        </div>
        <div class="excel-rib-group-label">Freeze Panes</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-controls">
          <button type="button" class="excel-rib-btn excel-check-btn${st.showGridlines ? " active" : ""}" id="viewToggleGridlinesBtn" title="Show or hide Excel cell gridlines">${st.showGridlines ? "☑" : "☐"} Gridlines</button>
          <button type="button" class="excel-rib-btn excel-check-btn${st.showHeadings ? " active" : ""}" id="viewToggleHeadingsBtn" title="Show or hide A–Z column letters and 1–9 row numbers">${st.showHeadings ? "☑" : "☐"} Headings</button>
          <button type="button" class="excel-rib-btn excel-check-btn${st.showFormulaBar ? " active" : ""}" id="viewToggleFormulaBtn" title="Show or hide the fx Formula Bar">${st.showFormulaBar ? "☑" : "☐"} Formula Bar</button>
          <button type="button" class="excel-rib-btn excel-check-btn${st.showBanner ? " active" : ""}" id="viewToggleBannerBtn" title="Show or hide top KPI summary cards">${st.showBanner ? "☑" : "☐"} Summary Cards</button>
        </div>
        <div class="excel-rib-group-label">Show</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-controls">
          <button type="button" class="excel-rib-btn" id="viewZoomOutBtn" title="Zoom Out">−</button>
          <button type="button" class="excel-rib-btn" id="viewZoomResetBtn" title="Reset Zoom to 100%">${st.zoom}%</button>
          <button type="button" class="excel-rib-btn" id="viewZoomInBtn" title="Zoom In">+</button>
        </div>
        <div class="excel-rib-group-label">Zoom</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-controls">
          <button type="button" class="excel-rib-btn${st.rowDensity === "compact" ? " active" : ""}" data-row-density="compact" title="Compact row height (more rows visible)">Compact</button>
          <button type="button" class="excel-rib-btn${st.rowDensity === "normal" ? " active" : ""}" data-row-density="normal" title="Normal Excel row height">Normal</button>
          <button type="button" class="excel-rib-btn${st.rowDensity === "tall" ? " active" : ""}" data-row-density="tall" title="Spacious row height">Tall</button>
          <button type="button" class="excel-rib-btn${state.fullScreenSheet ? " active" : " excel-green"}" id="viewFullScreenBtn" title="Expand Excel sheet to Full Screen (Esc to exit)">${state.fullScreenSheet ? "✕ Exit Full Screen" : "⛶ Full Screen"}</button>
        </div>
        <div class="excel-rib-group-label">Window & Rows</div>
      </div>
    `;

    const activePanelHTML =
      curTab === "insert" ? insertBody :
      curTab === "data"   ? dataBody :
      curTab === "view"   ? viewBody :
      homeBody;

    return `
      <div class="excel-ribbon-shell" id="excelRibbonShell">
        <div class="excel-ribbon-tabs" role="tablist" aria-label="Microsoft Excel Ribbon Tabs">
          <div class="excel-ribbon-tab-list">
            <button type="button" class="excel-rib-tab${curTab === "home" ? " active" : ""}" data-ribbon-tab="home" role="tab" aria-selected="${curTab === "home"}">Home</button>
            ${ro ? "" : `<button type="button" class="excel-rib-tab${curTab === "insert" ? " active" : ""}" data-ribbon-tab="insert" role="tab" aria-selected="${curTab === "insert"}">Insert</button>`}
            <button type="button" class="excel-rib-tab${curTab === "data" ? " active" : ""}" data-ribbon-tab="data" role="tab" aria-selected="${curTab === "data"}">Data</button>
            <button type="button" class="excel-rib-tab${curTab === "view" ? " active" : ""}" data-ribbon-tab="view" role="tab" aria-selected="${curTab === "view"}">View</button>
          </div>
          <div class="excel-ribbon-tab-right">
            <button type="button" class="excel-freeze-chip${freezeOn ? " on" : ""}" id="ribbonFreezeStatusChip" title="Click to open View → Freeze Panes">${freezeText}</button>
            <span class="excel-zoom-chip" title="Current worksheet zoom">${st.zoom}%</span>
            <button type="button" class="excel-tab-mini-btn${state.fullScreenSheet ? " active" : ""}" id="ribbonTabFullScreenBtn" title="${state.fullScreenSheet ? "Exit Full Screen (Esc)" : "Full Screen Excel View"}">${state.fullScreenSheet ? "✕ Exit Full" : "⛶ Full"}</button>
            <button type="button" class="excel-tab-mini-btn" id="ribbonCollapseBtn" title="${state.ribbonCollapsed ? "Expand Ribbon" : "Collapse Ribbon"}">${state.ribbonCollapsed ? "▼" : "▲"}</button>
          </div>
        </div>

        <div class="excel-ribbon${state.ribbonCollapsed ? " collapsed" : ""}" id="excelRibbon" role="toolbar" aria-label="Excel ${curTab} toolbar">
          ${activePanelHTML}
        </div>
      </div>

      ${st.showFormulaBar ? `
      <div class="excel-formula-bar" id="excelFormulaBar">
        <div class="excel-name-box" id="excelNameBox" title="Selected cell or column range">—</div>
        <div class="excel-fx-badge">fx</div>
        <input type="text" id="excelFormulaInput" class="excel-formula-input" ${ro ? "readonly" : ""} placeholder="${ro ? "Click any cell to inspect or copy its full value..." : "Click any cell to edit here, or click & drag column letters (A, B, C...) to select multiple columns..."}" />
      </div>
      ` : ""}
    `;
  }

  function renderIssueVisaExcelHTML(sec) {
    resetExcelSelectionForSection(sec.key);
    const extraCols = getExtraCols(sec);
    const hidden = new Set(getHiddenCols(sec));
    const visibleBaseCols = ISSUE_VISA_BASE_COLS.filter((c) => !hidden.has(c.key));
    const visibleAllCols = getVisibleSheetCols(sec);
    const totalDataCols = visibleAllCols.length;
    const sectionAll = getYearRecords().filter((r) => r.section === sec.key);
    const fullStats = calcStats(sectionAll);
    const cur = state.config.currency || "SAR";
    const ro = isViewerMode();
    const sheetSt = getSheetStyle(sec);

    const q = state.search.trim().toLowerCase();
    let filtered = sectionAll.filter((r) => {
      if (state.statusFilter !== "all" && r.status !== state.statusFilter) return false;
      if (state.pendingOnly) {
        const dueVal = Math.max(0, (Number(r.cost) || 0) - (Number(r.paid) || 0));
        const isPendStatus = /pending|unpaid|processing|progress|partial|due/i.test(String(r.status || ""));
        if (dueVal <= 0 && !isPendStatus) return false;
      }
      if (!q) return true;
      if (
        (r.name || "").toLowerCase().includes(q) ||
        (r.docNo || "").toLowerCase().includes(q) ||
        (r.type || "").toLowerCase().includes(q) ||
        (r.notes || "").toLowerCase().includes(q) ||
        (r.date || "").toLowerCase().includes(q) ||
        (r.status || "").toLowerCase().includes(q)
      ) return true;
      if (r.extra && typeof r.extra === "object") {
        return Object.values(r.extra).some((v) => String(v == null ? "" : v).toLowerCase().includes(q));
      }
      return false;
    });

    filtered = sortRecords(filtered);
    const shownStats = calcStats(filtered);
    const sortArrow = (field) =>
      state.sortField === field ? (state.sortDir === "asc" ? " ▲" : " ▼") : "";

    const letterCells = visibleAllCols.map((vc, i) =>
      `<th class="excel-col-letter has-resizer" data-col-idx="${i}" data-col-key="${escapeHtml(vc.colKey)}" title="Click or drag letters to select • Drag right edge to resize • Double-click edge to Auto-Fit">${colIndexToLetter(i)}${ro ? "" : `<span class="col-resize-handle" data-resize-col="${escapeHtml(vc.colKey)}" data-resize-idx="${i}"></span>`}</th>`
    );
    letterCells.push(`<th>${colIndexToLetter(totalDataCols)}</th>`);

    const grpCounts = {
      facility: visibleBaseCols.filter((c) => c.group === "facility").length,
      visa: visibleBaseCols.filter((c) => c.group === "visa").length,
      customer: visibleBaseCols.filter((c) => c.group === "customer").length,
      wakalah: visibleBaseCols.filter((c) => c.group === "wakalah").length,
    };

    const sheetBannerTitle = sec.bannerTitle || "VISAs Aljubail Office 5 - تأشيرات مكتب الجبيل 5";

    return `
      <section class="card detail-banner${sheetSt.showBanner ? "" : " hidden"}">
        <div>
          <div class="banner-hero-label">${escapeHtml(sec.kpiLabel || ("Total " + sec.label))} (${escapeHtml(cur)})</div>
          <div class="banner-hero-value">${fmtMoney(fullStats.cost)}</div>
          <div class="banner-hero-sub">${fullStats.count} Visas • ${totalDataCols} Columns${totalDataCols ? ` (A–${colIndexToLetter(totalDataCols - 1)})` : ""}</div>
        </div>
        <div class="banner-stats">
          <div class="banner-box paid">
            <div class="banner-box-label">Total Paid</div>
            <div class="banner-box-val">${fmtMoney(fullStats.paid)}</div>
          </div>
          <div class="banner-box due">
            <div class="banner-box-label">Total Due</div>
            <div class="banner-box-val">${fmtMoney(fullStats.due)}</div>
          </div>
          <div class="banner-box">
            <div class="banner-box-label">Pending Items</div>
            <div class="banner-box-val">${fullStats.pending}</div>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <h2 class="card-title">${escapeHtml(sec.trackerTitle || "Issue Visa Sheet")}</h2>
            <span class="col-count-badge">${totalDataCols} Columns${totalDataCols ? ` (${colIndexToLetter(0)}–${colIndexToLetter(totalDataCols - 1)})` : ""}</span>
          </div>
          <span class="card-hint">${ro ? "👁 Read-Only Mode" : "💡 Drag or Shift-Click column letters (A, B, C...) to multi-select & delete • Use Excel bar to format any cell or column!"}</span>
        </div>

        <div class="tracker-toolbar">
          <div class="toolbar-left">
            <div class="search-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input type="text" id="tableSearch" value="${escapeHtml(state.search)}" placeholder="Search UNN, Visa No, Border No, Invoice, Customer, Broker..." />
            </div>
            <select id="statusFilterSelect" class="filter-select" aria-label="Filter by status">
              <option value="all" ${state.statusFilter === "all" ? "selected" : ""}>All Statuses</option>
              ${sec.statuses
                .map((st) => `<option value="${escapeHtml(st)}" ${state.statusFilter === st ? "selected" : ""}>${escapeHtml(st)}</option>`)
                .join("")}
            </select>
          </div>
          <div class="toolbar-right">
            ${ro ? "" : `<button id="sheetAddRowBtn" class="btn btn-sheet-quick btn-sm" title="Insert a new blank row directly into the sheet">+ Add Row</button>`}
            ${ro ? "" : `<button id="sheetAddColBtn" class="btn btn-sheet-quick btn-sm" title="Add 1 or more new columns to this sheet">+ Add Column</button>`}
            ${ro ? "" : `<button id="sheetImportBtn" class="btn btn-secondary btn-sm">📥 Import Excel / PDF</button>`}
            ${ro ? "" : `<button id="customizeColsBtn" class="btn btn-secondary btn-sm">⚙ Sheet Settings</button>`}
            <button id="copySectionTableBtn" class="btn btn-secondary btn-sm">📋 Copy Table</button>
            <button id="exportSectionCsvBtn" class="btn btn-secondary btn-sm">Export CSV</button>
            <button id="printSheetBtn" class="btn btn-secondary btn-sm">Print / PDF</button>
            ${ro ? "" : `<button id="sheetAddBtn" class="btn btn-primary btn-sm">+ Add Form Entry</button>`}
          </div>
        </div>

        ${renderExcelRibbonAndFormulaHTML(sec, ro)}

        <div class="iv-sheet-banner">
          <span>${escapeHtml(sheetBannerTitle)}</span>
          ${ro ? "" : `<button type="button" id="editIvBannerBtn" class="iv-banner-edit-btn" title="Rename sheet title banner">✎ Edit Title</button>`}
        </div>
        <div class="table-scroll" id="excelTableScroll">
          <table class="excel-table iv-excel-table excel-resizable" id="activeExcelTable"${buildTableFontStyleAttr(sec)}>
            ${buildColGroupHTML(sec, visibleAllCols, ro)}
            <thead>
              <tr class="excel-col-letters">
                <th class="excel-corner" id="excelCornerSelectAll" title="Click to select entire sheet (click again to clear)"><div class="excel-corner-triangle"></div></th>
                ${letterCells.join("")}
                ${ro ? "" : `<th class="excel-add-col-th" id="headerQuickAddCol" title="Add a new column">+</th>`}
              </tr>
              <tr class="iv-group-row">
                <th class="row-num-col" rowspan="2">#</th>
                ${grpCounts.facility ? `<th colspan="${grpCounts.facility}" class="iv-grp-facility">Facility Data - بيانات المنشأة</th>` : ""}
                ${grpCounts.visa ? `<th colspan="${grpCounts.visa}" class="iv-grp-visa">Visa Data - بيانات التأشيرة</th>` : ""}
                ${grpCounts.customer ? `<th colspan="${grpCounts.customer}" class="iv-grp-customer">Customer - العميل</th>` : ""}
                ${grpCounts.wakalah ? `<th colspan="${grpCounts.wakalah}" class="iv-grp-wakalah">Wakalah - الوكالة</th>` : ""}
                ${extraCols.length ? `<th colspan="${extraCols.length}" class="iv-grp-extra">Custom Columns (+${extraCols.length})</th>` : ""}
                <th class="center" rowspan="2">${ro ? "Copy" : "Actions"}</th>
                ${ro ? "" : `<th class="center" rowspan="2" style="width:44px;min-width:44px;padding:6px;"><button type="button" class="row-btn" id="headerAddColBtn2" title="Add new column">+</button></th>`}
              </tr>
              <tr class="iv-col-header-row">
                ${visibleBaseCols.map((col, idx) => {
                  const lbl = getIvColLabel(sec, col);
                  const sortKey = col.storage === "core" ? col.key : ("extra:" + col.key);
                  return `
                    <th class="${col.hdCls} sortable has-resizer" data-col-idx="${idx}" data-col-key="${escapeHtml(col.key)}" data-sort="${escapeHtml(sortKey)}">
                      ${col.sub ? `<span class="iv-th-ar">${escapeHtml(col.sub)}</span>` : ""}
                      <span class="col-th-inner" style="justify-content:center;">
                        <span class="iv-th-en">${escapeHtml(lbl)}${sortArrow(sortKey)}</span>
                        ${ro ? "" : `<span class="col-th-tools"><button type="button" class="col-mini-btn" data-rename-iv-col="${escapeHtml(col.key)}" data-cur-label="${escapeHtml(lbl)}" title="Rename column">✎</button></span>`}
                      </span>
                      ${ro ? "" : `<span class="col-resize-handle" data-resize-col="${escapeHtml(col.key)}" data-resize-idx="${idx}"></span>`}
                    </th>
                  `;
                }).join("")}
                ${extraCols.map((col, eIdx) => {
                  const idx = visibleBaseCols.length + eIdx;
                  const sortKey = "extra:" + col.id;
                  return `
                    <th class="iv-hd-extra extra-col-th sortable has-resizer${col.type === "number" ? " num" : ""}" data-col-idx="${idx}" data-col-key="extra:${escapeHtml(col.id)}" data-sort="${escapeHtml(sortKey)}">
                      <span class="col-th-inner" style="justify-content:center;">
                        <span class="iv-th-en">${escapeHtml(col.label)}${sortArrow(sortKey)}</span>
                        ${
                          ro
                            ? ""
                            : `<span class="col-th-tools">
                                 <button type="button" class="col-mini-btn" data-rename-col="${escapeHtml(col.id)}" title="Rename column">✎</button>
                                 <button type="button" class="col-mini-btn del" data-del-col="${escapeHtml(col.id)}" title="Delete column">×</button>
                               </span>`
                        }
                      </span>
                      ${ro ? "" : `<span class="col-resize-handle" data-resize-col="extra:${escapeHtml(col.id)}" data-resize-idx="${idx}"></span>`}
                    </th>
                  `;
                }).join("")}
              </tr>
            </thead>
            <tbody>
              ${filtered
                .map((r, rowIdx) => {
                  const edCls = ro ? "" : " editable-cell";
                  const ex = (r.extra && typeof r.extra === "object") ? r.extra : {};
                  const baseTds = visibleBaseCols.map((col, cIdx) => {
                    const val = getIvCellValue(r, col);
                    const fmtStyle = buildCellFormatStyleAttr(sec, r.id, col.key);
                    const colMetaAttrs = `data-col-idx="${cIdx}" data-col-key="${escapeHtml(col.key)}" data-row-idx="${rowIdx}" data-rec-id="${r.id}"`;
                    if (col.kind === "payment") {
                      const pCls = ivPaymentCellClass(val);
                      const opts = ISSUE_VISA_PAYMENT_OPTIONS.includes(String(val || ""))
                        ? ISSUE_VISA_PAYMENT_OPTIONS
                        : [String(val), ...ISSUE_VISA_PAYMENT_OPTIONS];
                      return `
                        <td class="${pCls} center" ${colMetaAttrs}${fmtStyle}>
                          ${
                            ro
                              ? escapeHtml(String(val || ""))
                              : `<select class="iv-pay-select" data-iv-payment="${r.id}" data-iv-col="${col.key}" aria-label="${escapeHtml(col.label)}">
                                   ${opts.map((o) => `<option value="${escapeHtml(o)}" ${String(val || "") === o ? "selected" : ""}>${escapeHtml(o || "— Select —")}</option>`).join("")}
                                 </select>`
                          }
                        </td>
                      `;
                    }
                    if (col.kind === "tick") {
                      const isDone = val === true || val === "1" || val === "✓" || String(val).toLowerCase() === "yes";
                      return `
                        <td class="center" ${colMetaAttrs}${fmtStyle}>
                          <button type="button" class="iv-wakalah-tick ${isDone ? "" : "empty"}" ${ro ? "disabled" : `data-iv-toggle="${r.id}" data-iv-col="${col.key}"`} title="Toggle Wakalah Accomplished">${isDone ? "✓" : "○"}</button>
                        </td>
                      `;
                    }
                    if (col.kind === "check") {
                      const isChecked = val === true || val === "1" || val === "✓" || String(val).toLowerCase() === "yes";
                      return `
                        <td class="center" ${colMetaAttrs}${fmtStyle}>
                          <button type="button" class="iv-check-btn ${isChecked ? "checked" : ""}" ${ro ? "disabled" : `data-iv-toggle="${r.id}" data-iv-col="${col.key}"`} title="Toggle Visa Issuing Authority">${isChecked ? "✓" : ""}</button>
                        </td>
                      `;
                    }
                    if (col.kind === "money") {
                      const numVal = Number(val) || 0;
                      const formatted = numVal ? `${cur} ${numVal.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 2 })}` : "";
                      return `<td class="num cell-strong${edCls}" ${colMetaAttrs} ${ro ? "" : `data-inline-edit="${r.id}" data-field="cost" data-kind="number"`}${fmtStyle}>${escapeHtml(formatted)}</td>`;
                    }
                    const extraCls = col.cellCls && String(val || "").trim() ? ` ${col.cellCls}` : "";
                    const alignCls = col.align === "center" ? " center" : col.align === "right" ? " num" : "";
                    const dataAttr = col.storage === "core"
                      ? `data-field="${col.key}"`
                      : `data-extra-col="${col.key}"`;
                    return `<td class="${(extraCls + alignCls + edCls).trim()}" ${colMetaAttrs} ${ro ? "" : `data-inline-edit="${r.id}" ${dataAttr} data-kind="${col.kind}"`}${fmtStyle}>${escapeHtml(String(val || ""))}</td>`;
                  }).join("");

                  const extraTds = extraCols
                    .map((col, eIdx) => {
                      const cIdx = visibleBaseCols.length + eIdx;
                      const colKey = "extra:" + col.id;
                      const rawVal = ex[col.id];
                      const isNum = col.type === "number";
                      const displayVal = rawVal != null && rawVal !== ""
                        ? (isNum ? Number(rawVal).toLocaleString("en-US", { maximumFractionDigits: 2 }) : escapeHtml(String(rawVal)))
                        : "";
                      const fmtStyle = buildCellFormatStyleAttr(sec, r.id, colKey);
                      return `<td class="extra-col-td${isNum ? " num" : " center"}${edCls}" data-col-idx="${cIdx}" data-col-key="${escapeHtml(colKey)}" data-row-idx="${rowIdx}" data-rec-id="${r.id}" ${ro ? "" : `data-inline-edit="${r.id}" data-extra-col="${escapeHtml(col.id)}" data-kind="${escapeHtml(col.type || "text")}"`}${fmtStyle}>${displayVal}</td>`;
                    })
                    .join("");

                  return `
                    <tr data-row-id="${r.id}" data-row-idx="${rowIdx}">
                      <td class="excel-row-num${ro ? "" : " row-selectable"}" data-select-row="${r.id}" data-row-idx="${rowIdx}" title="${ro ? "" : "Click or Shift-Click to select row(s)"}">${rowIdx + 1}</td>
                      ${baseTds}
                      ${extraTds}
                      <td class="center">
                        <div class="row-actions">
                          <button class="row-btn copy" data-copy-row="${r.id}" title="Copy row details">📋</button>
                          ${ro ? "" : `<button class="row-btn" data-edit="${r.id}" title="Edit in form">✎</button>`}
                          ${ro ? "" : `<button class="row-btn del" data-delete="${r.id}" title="Delete row">🗑</button>`}
                        </div>
                      </td>
                      ${ro ? "" : `<td></td>`}
                    </tr>
                  `;
                })
                .join("")}
              ${
                ro
                  ? (filtered.length === 0
                      ? `<tr><td colspan="${totalDataCols + 2}" class="center cell-muted" style="padding:24px;">No visa rows yet.</td></tr>`
                      : "")
                  : [0, 1, 2]
                      .map((offset) => `
                        <tr class="excel-blank-row" data-quick-add-row="1" title="Click to add a new Issue Visa row">
                          <td class="excel-row-num">${filtered.length + offset + 1}</td>
                          ${Array.from({ length: totalDataCols }, (_, ci) => `<td data-col-idx="${ci}">${offset === 0 && ci === 0 ? "+ Click to add new row..." : ""}</td>`).join("")}
                          <td></td>
                          <td></td>
                        </tr>
                      `)
                      .join("")
              }
            </tbody>
            <tfoot>
              <tr>
                <td class="center excel-foot-sticky">Σ</td>
                ${visibleAllCols.map((vc, idx) => {
                  if (idx === 0) return `<td data-col-idx="${idx}">Total: ${shownStats.count} Rows</td>`;
                  if (!vc.isExtra && vc.colKey === "cost") return `<td class="num" data-col-idx="${idx}">${fmtMoney(shownStats.cost)}</td>`;
                  if (vc.isExtra && vc.meta.type === "number") {
                    const sum = filtered.reduce((acc, r) => acc + (Number(r.extra && r.extra[vc.extraId]) || 0), 0);
                    return `<td class="num" data-col-idx="${idx}">${sum.toLocaleString("en-US", { maximumFractionDigits: 2 })}</td>`;
                  }
                  return `<td data-col-idx="${idx}"></td>`;
                }).join("")}
                <td colspan="${ro ? 1 : 2}" class="num">
                  <button class="open-sheet-btn" data-jump="home">← Home</button>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        ${
          ro
            ? ""
            : `
            <div class="sheet-expand-bar">
              <div class="sheet-expand-group">
                <span class="sheet-expand-label">Expand Table:</span>
                <button type="button" class="btn btn-sheet-quick btn-sm" data-add-rows="1">+ 1 Row</button>
                <button type="button" class="btn btn-sheet-quick btn-sm" data-add-rows="5">+ 5 Rows</button>
                <button type="button" class="btn btn-sheet-quick btn-sm" data-add-rows="10">+ 10 Rows</button>
              </div>
              <div class="sheet-expand-group">
                <button type="button" class="btn btn-sheet-quick btn-sm" data-open-add-col="1">+ Add / Manage Columns</button>
              </div>
            </div>
          `
        }
      </section>
    `;
  }

  function renderDetailHTML(sec) {
    if (isIssueVisaSheet(sec)) {
      return renderIssueVisaExcelHTML(sec);
    }
    resetExcelSelectionForSection(sec.key);
    const extraCols = getExtraCols(sec);
    const hidden = new Set(getHiddenCols(sec));
    const visibleBaseCols = STANDARD_BASE_COLS.filter((c) => !hidden.has(c.key));
    const visibleAllCols = getVisibleSheetCols(sec);
    const totalDataCols = visibleAllCols.length;
    const sectionAll = getYearRecords().filter((r) => r.section === sec.key);
    const fullStats = calcStats(sectionAll);
    const cur = state.config.currency || "SAR";
    const ro = isViewerMode();
    const sheetSt = getSheetStyle(sec);

    const q = state.search.trim().toLowerCase();
    let filtered = sectionAll.filter((r) => {
      if (state.statusFilter !== "all" && r.status !== state.statusFilter) return false;
      if (state.pendingOnly) {
        const dueVal = Math.max(0, (Number(r.cost) || 0) - (Number(r.paid) || 0));
        const isPendStatus = /pending|unpaid|processing|progress|partial|due/i.test(String(r.status || ""));
        if (dueVal <= 0 && !isPendStatus) return false;
      }
      if (!q) return true;
      if (
        (r.name || "").toLowerCase().includes(q) ||
        (r.docNo || "").toLowerCase().includes(q) ||
        (r.type || "").toLowerCase().includes(q) ||
        (r.notes || "").toLowerCase().includes(q) ||
        (r.date || "").toLowerCase().includes(q)
      ) {
        return true;
      }
      if (r.extra && typeof r.extra === "object") {
        return Object.values(r.extra).some((v) => String(v == null ? "" : v).toLowerCase().includes(q));
      }
      return false;
    });

    filtered = sortRecords(filtered);
    const shownStats = calcStats(filtered);
    const sortArrow = (field) =>
      state.sortField === field ? (state.sortDir === "asc" ? " ▲" : " ▼") : "";

    const letterCells = visibleAllCols.map((vc, i) =>
      `<th class="excel-col-letter has-resizer" data-col-idx="${i}" data-col-key="${escapeHtml(vc.colKey)}" title="Click or drag letters to select • Drag right edge to resize • Double-click edge to Auto-Fit">${colIndexToLetter(i)}${ro ? "" : `<span class="col-resize-handle" data-resize-col="${escapeHtml(vc.colKey)}" data-resize-idx="${i}"></span>`}</th>`
    );
    letterCells.push(`<th>${colIndexToLetter(totalDataCols)}</th>`);

    const builtinRenameBtn = (prop, currentLbl) =>
      ro ? "" : `<span class="col-th-tools"><button type="button" class="col-mini-btn" data-rename-builtin="${prop}" data-cur-label="${escapeHtml(currentLbl)}" title="Rename column">✎</button></span>`;

    return `
      <section class="card detail-banner${sheetSt.showBanner ? "" : " hidden"}">
        <div>
          <div class="banner-hero-label">${escapeHtml(sec.kpiLabel || ("Total " + sec.label))} (${escapeHtml(cur)})</div>
          <div class="banner-hero-value">${fmtMoney(fullStats.cost)}</div>
          <div class="banner-hero-sub">${fullStats.count} Records • ${fullStats.paidPct.toFixed(0)}% Settled • ${totalDataCols} Columns</div>
        </div>
        <div class="banner-stats">
          <div class="banner-box paid">
            <div class="banner-box-label">Total Paid</div>
            <div class="banner-box-val">${fmtMoney(fullStats.paid)}</div>
          </div>
          <div class="banner-box due">
            <div class="banner-box-label">Total Due</div>
            <div class="banner-box-val">${fmtMoney(fullStats.due)}</div>
          </div>
          <div class="banner-box">
            <div class="banner-box-label">Pending Items</div>
            <div class="banner-box-val">${fullStats.pending}</div>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <h2 class="card-title">${escapeHtml(sec.trackerTitle || (sec.label + " Tracker"))}</h2>
            <span class="col-count-badge">${totalDataCols} Columns${totalDataCols ? ` (${colIndexToLetter(0)}–${colIndexToLetter(totalDataCols - 1)})` : ""}</span>
          </div>
          <span class="card-hint">${ro ? "👁 Read-Only Mode — You can view, search, filter, copy & export" : "💡 Drag or Shift-Click column letters (A, B, C...) to multi-select & delete • Use Excel bar to format any cell or column!"}</span>
        </div>

        <div class="tracker-toolbar">
          <div class="toolbar-left">
            <div class="search-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input type="text" id="tableSearch" value="${escapeHtml(state.search)}" placeholder="Search across all ${totalDataCols} columns..." />
            </div>
            <select id="statusFilterSelect" class="filter-select" aria-label="Filter by status">
              <option value="all" ${state.statusFilter === "all" ? "selected" : ""}>All Statuses</option>
              ${sec.statuses
                .map((st) => `<option value="${escapeHtml(st)}" ${state.statusFilter === st ? "selected" : ""}>${escapeHtml(st)}</option>`)
                .join("")}
            </select>
          </div>
          <div class="toolbar-right">
            ${ro ? "" : `<button id="sheetAddRowBtn" class="btn btn-sheet-quick btn-sm" title="Insert a new blank row directly into the sheet">+ Add Row</button>`}
            ${ro ? "" : `<button id="sheetAddColBtn" class="btn btn-sheet-quick btn-sm" title="Add 1 or more new columns to this sheet">+ Add Column</button>`}
            ${ro ? "" : `<button id="sheetImportBtn" class="btn btn-secondary btn-sm">📥 Import Excel / PDF</button>`}
            ${ro ? "" : `<button id="customizeColsBtn" class="btn btn-secondary btn-sm">⚙ Sheet Settings</button>`}
            <button id="copySectionTableBtn" class="btn btn-secondary btn-sm">📋 Copy Table</button>
            <button id="exportSectionCsvBtn" class="btn btn-secondary btn-sm">Export CSV</button>
            <button id="printSheetBtn" class="btn btn-secondary btn-sm">Print / PDF</button>
            ${ro ? "" : `<button id="sheetAddBtn" class="btn btn-primary btn-sm">+ Add ${escapeHtml(sec.label)}</button>`}
          </div>
        </div>

        ${renderExcelRibbonAndFormulaHTML(sec, ro)}

        <div class="table-scroll" id="excelTableScroll">
          <table class="excel-table excel-resizable" id="activeExcelTable"${buildTableFontStyleAttr(sec)}>
            ${buildColGroupHTML(sec, visibleAllCols, ro)}
            <thead>
              <tr class="excel-col-letters">
                <th class="excel-corner" id="excelCornerSelectAll" title="Click to select entire sheet (click again to clear)"><div class="excel-corner-triangle"></div></th>
                ${letterCells.join("")}
                ${ro ? "" : `<th class="excel-add-col-th" id="headerQuickAddCol" title="Add a new column">+</th>`}
              </tr>
              <tr>
                <th class="row-num-col">#</th>
                ${visibleBaseCols.map((c, idx) => {
                  const lbl = c.labelProp ? (sec[c.labelProp] || c.defaultLabel) : c.defaultLabel;
                  const alignCls = c.align === "center" ? " center" : c.align === "right" ? " num" : "";
                  const sortCls = c.sortable ? " sortable" : "";
                  const sortAttr = c.sortable ? ` data-sort="${c.key}"` : "";
                  const renameHtml = c.labelProp ? builtinRenameBtn(c.labelProp, lbl) : "";
                  return `<th class="${(alignCls + sortCls + " has-resizer").trim()}" data-col-idx="${idx}" data-col-key="${c.key}"${sortAttr}><span class="col-th-inner"><span>${escapeHtml(lbl)}${c.sortable ? sortArrow(c.key) : ""}</span>${renameHtml}</span>${ro ? "" : `<span class="col-resize-handle" data-resize-col="${c.key}" data-resize-idx="${idx}"></span>`}</th>`;
                }).join("")}
                ${extraCols
                  .map((col, eIdx) => {
                    const idx = visibleBaseCols.length + eIdx;
                    const sortKey = "extra:" + col.id;
                    const isNum = col.type === "number";
                    return `
                      <th class="extra-col-th sortable has-resizer${isNum ? " num" : ""}" data-col-idx="${idx}" data-col-key="extra:${escapeHtml(col.id)}" data-sort="${escapeHtml(sortKey)}">
                        <span class="col-th-inner">
                          <span>${escapeHtml(col.label)}${sortArrow(sortKey)}</span>
                          ${
                            ro
                              ? ""
                              : `<span class="col-th-tools">
                                   <button type="button" class="col-mini-btn" data-rename-col="${escapeHtml(col.id)}" title="Rename column">✎</button>
                                   <button type="button" class="col-mini-btn del" data-del-col="${escapeHtml(col.id)}" title="Delete column">×</button>
                                 </span>`
                          }
                        </span>
                        ${ro ? "" : `<span class="col-resize-handle" data-resize-col="extra:${escapeHtml(col.id)}" data-resize-idx="${idx}"></span>`}
                      </th>
                    `;
                  })
                  .join("")}
                <th class="center">${ro ? "Copy" : "Actions"}</th>
                ${ro ? "" : `<th class="center" style="width:44px;min-width:44px;padding:6px;"><button type="button" class="row-btn" id="headerAddColBtn2" title="Add new column">+</button></th>`}
              </tr>
            </thead>
            <tbody>
              ${filtered
                .map((r, rowIdx) => {
                  const due = Math.max(0, (Number(r.cost) || 0) - (Number(r.paid) || 0));
                  const stClass = statusBadgeClass(r.status, sec);
                  const statusOpts = sec.statuses.includes(r.status) ? sec.statuses : [r.status, ...sec.statuses];
                  const edCls = ro ? "" : " editable-cell";
                  const extraMap = (r.extra && typeof r.extra === "object") ? r.extra : {};
                  const baseTds = visibleBaseCols.map((c, cIdx) => {
                    const fmtStyle = buildCellFormatStyleAttr(sec, r.id, c.key);
                    const colMetaAttrs = `data-col-idx="${cIdx}" data-col-key="${c.key}" data-row-idx="${rowIdx}" data-rec-id="${r.id}"`;
                    if (c.key === "date") {
                      return `<td class="cell-muted${edCls}" ${colMetaAttrs} ${ro ? "" : `data-inline-edit="${r.id}" data-field="date" data-kind="date"`}${fmtStyle}>${escapeHtml(r.date || "")}</td>`;
                    }
                    if (c.key === "name") {
                      return `<td class="cell-strong${edCls}" ${colMetaAttrs} ${ro ? "" : `data-inline-edit="${r.id}" data-field="name" data-kind="text"`}${fmtStyle}>${escapeHtml(r.name)}</td>`;
                    }
                    if (c.key === "docNo") {
                      return `<td class="cell-muted${edCls}" ${colMetaAttrs} ${ro ? "" : `data-inline-edit="${r.id}" data-field="docNo" data-kind="text"`}${fmtStyle}>${escapeHtml(r.docNo || "")}</td>`;
                    }
                    if (c.key === "type") {
                      return `<td class="${edCls.trim()}" ${colMetaAttrs} ${ro ? "" : `data-inline-edit="${r.id}" data-field="type" data-kind="type"`}${fmtStyle}>${escapeHtml(r.type || "")}</td>`;
                    }
                    if (c.key === "status") {
                      return `
                        <td class="center" ${colMetaAttrs}${fmtStyle}>
                          ${
                            ro
                              ? `<span class="status-pill ${stClass}">${escapeHtml(r.status || "")}</span>`
                              : `<select class="status-select ${stClass}" data-inline-status="${r.id}" aria-label="Change status">
                                  ${statusOpts
                                    .map((st) => `<option value="${escapeHtml(st)}" ${r.status === st ? "selected" : ""}>${escapeHtml(st)}</option>`)
                                    .join("")}
                                 </select>`
                          }
                        </td>
                      `;
                    }
                    if (c.key === "cost") {
                      return `<td class="num cell-strong${edCls}" ${colMetaAttrs} ${ro ? "" : `data-inline-edit="${r.id}" data-field="cost" data-kind="number"`}${fmtStyle}>${fmtMoney(r.cost)}</td>`;
                    }
                    if (c.key === "paid") {
                      return `<td class="num cell-green${edCls}" ${colMetaAttrs} ${ro ? "" : `data-inline-edit="${r.id}" data-field="paid" data-kind="number"`}${fmtStyle}>${fmtMoney(r.paid)}</td>`;
                    }
                    if (c.key === "due") {
                      return `<td class="num ${due > 0 ? "cell-red" : "cell-zero"}" ${colMetaAttrs}${fmtStyle}>${fmtMoney(due)}</td>`;
                    }
                    return `<td class="cell-muted${edCls}" ${colMetaAttrs} ${ro ? "" : `data-inline-edit="${r.id}" data-field="notes" data-kind="text"`}${fmtStyle}>${escapeHtml(r.notes || "")}</td>`;
                  }).join("");

                  const extraTds = extraCols
                    .map((col, eIdx) => {
                      const cIdx = visibleBaseCols.length + eIdx;
                      const colKey = "extra:" + col.id;
                      const rawVal = extraMap[col.id];
                      const isNum = col.type === "number";
                      const displayVal = rawVal != null && rawVal !== ""
                        ? (isNum ? Number(rawVal).toLocaleString("en-US", { maximumFractionDigits: 2 }) : escapeHtml(String(rawVal)))
                        : "";
                      const fmtStyle = buildCellFormatStyleAttr(sec, r.id, colKey);
                      return `<td class="extra-col-td${isNum ? " num" : ""}${edCls}" data-col-idx="${cIdx}" data-col-key="${escapeHtml(colKey)}" data-row-idx="${rowIdx}" data-rec-id="${r.id}" ${ro ? "" : `data-inline-edit="${r.id}" data-extra-col="${escapeHtml(col.id)}" data-kind="${escapeHtml(col.type || "text")}"`}${fmtStyle}>${displayVal}</td>`;
                    })
                    .join("");
                  return `
                    <tr data-row-id="${r.id}" data-row-idx="${rowIdx}">
                      <td class="excel-row-num${ro ? "" : " row-selectable"}" data-select-row="${r.id}" data-row-idx="${rowIdx}" title="${ro ? "" : "Click or Shift-Click to select row(s)"}">${rowIdx + 1}</td>
                      ${baseTds}
                      ${extraTds}
                      <td class="center">
                        <div class="row-actions">
                          <button class="row-btn copy" data-copy-row="${r.id}" title="Copy row details">📋${ro ? " Copy" : ""}</button>
                          ${ro ? "" : (due > 0 ? `<button class="row-btn pay" data-pay-full="${r.id}" title="Mark fully paid">✓ Paid</button>` : "")}
                          ${ro ? "" : `<button class="row-btn" data-edit="${r.id}" title="Edit in form">✎</button>`}
                          ${ro ? "" : `<button class="row-btn del" data-delete="${r.id}" title="Delete row">🗑</button>`}
                        </div>
                      </td>
                      ${ro ? "" : `<td></td>`}
                    </tr>
                  `;
                })
                .join("")}
              ${
                ro
                  ? (filtered.length === 0
                      ? `<tr><td colspan="${totalDataCols + 2}" class="center cell-muted" style="padding:24px;">No records found in ${escapeHtml(sec.label)}.</td></tr>`
                      : "")
                  : [0, 1, 2]
                      .map((offset) => `
                        <tr class="excel-blank-row" data-quick-add-row="1" title="Click to add a new row directly into the sheet">
                          <td class="excel-row-num">${filtered.length + offset + 1}</td>
                          ${Array.from({ length: totalDataCols }, (_, ci) => `<td data-col-idx="${ci}">${offset === 0 && ci === 0 ? "+ Click to add new row..." : ""}</td>`).join("")}
                          <td></td>
                          <td></td>
                        </tr>
                      `)
                      .join("")
              }
            </tbody>
            <tfoot>
              <tr>
                <td class="center excel-foot-sticky">Σ</td>
                ${visibleAllCols.map((vc, idx) => {
                  if (!vc.isExtra && vc.colKey === "cost") return `<td class="num" data-col-idx="${idx}">${fmtMoney(shownStats.cost)}</td>`;
                  if (!vc.isExtra && vc.colKey === "paid") return `<td class="num cell-green" data-col-idx="${idx}">${fmtMoney(shownStats.paid)}</td>`;
                  if (!vc.isExtra && vc.colKey === "due") return `<td class="num ${shownStats.due > 0 ? "cell-red" : "cell-zero"}" data-col-idx="${idx}">${fmtMoney(shownStats.due)}</td>`;
                  if (idx === 0) return `<td data-col-idx="${idx}">Total (${shownStats.count})</td>`;
                  if (vc.isExtra && vc.meta.type === "number") {
                    const sum = filtered.reduce((acc, r) => acc + (Number(r.extra && r.extra[vc.extraId]) || 0), 0);
                    return `<td class="num" data-col-idx="${idx}">${sum.toLocaleString("en-US", { maximumFractionDigits: 2 })}</td>`;
                  }
                  return `<td data-col-idx="${idx}"></td>`;
                }).join("")}
                <td colspan="${ro ? 1 : 2}" class="num">
                  <button class="open-sheet-btn" data-jump="home">← Home</button>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        ${
          ro
            ? ""
            : `
            <div class="sheet-expand-bar">
              <div class="sheet-expand-group">
                <span class="sheet-expand-label">Expand Table:</span>
                <button type="button" class="btn btn-sheet-quick btn-sm" data-add-rows="1">+ 1 Row</button>
                <button type="button" class="btn btn-sheet-quick btn-sm" data-add-rows="5">+ 5 Rows</button>
                <button type="button" class="btn btn-sheet-quick btn-sm" data-add-rows="10">+ 10 Rows</button>
              </div>
              <div class="sheet-expand-group">
                <button type="button" class="btn btn-sheet-quick btn-sm" data-open-add-col="1">+ Add / Manage Columns</button>
              </div>
            </div>
          `
        }
      </section>
    `;
  }

  function sortRecords(list) {
    const dir = state.sortDir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      if (state.sortField === "due") {
        return (((Number(a.cost) || 0) - (Number(a.paid) || 0)) - ((Number(b.cost) || 0) - (Number(b.paid) || 0))) * dir;
      }
      if (state.sortField === "cost" || state.sortField === "paid") {
        return ((Number(a[state.sortField]) || 0) - (Number(b[state.sortField]) || 0)) * dir;
      }
      if (String(state.sortField || "").startsWith("extra:")) {
        const colId = state.sortField.slice(6);
        const va = (a.extra && a.extra[colId]) ?? "";
        const vb = (b.extra && b.extra[colId]) ?? "";
        const na = Number(va);
        const nb = Number(vb);
        if (va !== "" && vb !== "" && !Number.isNaN(na) && !Number.isNaN(nb)) {
          return (na - nb) * dir;
        }
        return String(va).toLowerCase().localeCompare(String(vb).toLowerCase()) * dir;
      }
      return String(a[state.sortField] || "").toLowerCase().localeCompare(String(b[state.sortField] || "").toLowerCase()) * dir;
    });
  }

  function renderPreservingTableScroll(focusSelector) {
    const scrollEl = document.getElementById("excelTableScroll");
    const prevLeft = scrollEl ? scrollEl.scrollLeft : 0;
    render();
    const nextScrollEl = document.getElementById("excelTableScroll");
    if (nextScrollEl) nextScrollEl.scrollLeft = prevLeft;
    if (focusSelector) {
      const nextTd = document.querySelector(focusSelector);
      if (nextTd) {
        const sec = getSection(state.view);
        if (sec) startInlineCellEdit(nextTd, sec);
      }
    }
  }

  function startInlineCellEdit(td, sec) {
    if (isViewerMode()) return;
    if (td.querySelector("input, select")) return;
    const recId = td.dataset.inlineEdit;
    const field = td.dataset.field || "";
    const extraColId = td.dataset.extraCol || "";
    const kind = td.dataset.kind || "text";
    const rec = state.records.find((r) => r.id === recId);
    if (!rec) return;

    const currentVal = extraColId
      ? ((rec.extra && rec.extra[extraColId] != null) ? rec.extra[extraColId] : "")
      : (rec[field] ?? "");
    let editor;

    if (kind === "type") {
      editor = document.createElement("input");
      editor.type = "text";
      editor.className = "inline-input";
      editor.value = currentVal;
      const listId = "inline-type-list-" + sec.key;
      let dl = document.getElementById(listId);
      if (!dl) {
        dl = document.createElement("datalist");
        dl.id = listId;
        document.body.appendChild(dl);
      }
      dl.innerHTML = sec.types.map((t) => `<option value="${escapeHtml(t)}"></option>`).join("");
      editor.setAttribute("list", listId);
    } else {
      editor = document.createElement("input");
      editor.type = kind === "number" ? "number" : kind === "date" ? "date" : "text";
      editor.className = "inline-input" + (kind === "number" ? " num-input" : "");
      if (kind === "number") {
        if (!extraColId) editor.min = "0";
        editor.step = "any";
      }
      editor.value = currentVal;
    }

    td.innerHTML = "";
    td.appendChild(editor);
    editor.focus();
    if (editor.select) editor.select();

    let committed = false;
    const commit = (tabDir) => {
      if (committed) return;
      committed = true;

      let nextSelector = null;
      if (tabDir) {
        const rowTds = Array.from(td.parentElement.querySelectorAll("td.editable-cell"));
        const curIdx = rowTds.indexOf(td);
        const targetTd = rowTds[curIdx + tabDir];
        if (targetTd) {
          if (targetTd.dataset.extraCol) {
            nextSelector = `td.editable-cell[data-inline-edit="${recId}"][data-extra-col="${targetTd.dataset.extraCol}"]`;
          } else if (targetTd.dataset.field) {
            nextSelector = `td.editable-cell[data-inline-edit="${recId}"][data-field="${targetTd.dataset.field}"]`;
          }
        }
      }

      let newVal = editor.value;
      if (kind === "number") {
        if (extraColId && String(newVal).trim() === "") {
          newVal = "";
        } else {
          const parsed = Number(newVal) || 0;
          newVal = extraColId ? parsed : Math.max(0, parsed);
        }
      } else {
        newVal = newVal.trim();
        if (field === "name" && !newVal) {
          renderPreservingTableScroll(nextSelector);
          return;
        }
      }

      if (extraColId) {
        if (!rec.extra || typeof rec.extra !== "object") rec.extra = {};
        const prevVal = rec.extra[extraColId] ?? "";
        if (prevVal !== newVal) {
          if (newVal === "") delete rec.extra[extraColId];
          else rec.extra[extraColId] = newVal;
          saveJSON(STORAGE_KEY_RECORDS, state.records);
          syncRecordToCloud(rec);
          showToast("Saved");
        }
      } else if (rec[field] !== newVal) {
        rec[field] = newVal;
        saveJSON(STORAGE_KEY_RECORDS, state.records);
        syncRecordToCloud(rec);
        showToast("Saved");
      }
      renderPreservingTableScroll(nextSelector);
    };

    editor.addEventListener("blur", () => commit(0));
    editor.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        commit(0);
      } else if (e.key === "Tab") {
        e.preventDefault();
        commit(e.shiftKey ? -1 : 1);
      } else if (e.key === "Escape") {
        committed = true;
        renderPreservingTableScroll(null);
      }
    });
  }

  function addQuickBlankRow(sec, countArg) {
    if (isViewerMode() || !sec) return;
    const count = Math.max(1, Math.min(25, parseInt(countArg, 10) || 1));
    const existingCount = state.records.filter((r) => r.section === sec.key).length;
    const isIv = isIssueVisaSheet(sec);
    const now = Date.now();
    const created = [];

    for (let i = 0; i < count; i++) {
      const num = existingCount + i + 1;
      const newRec = {
        id: `rec-${now}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        section: sec.key,
        date: todayISO(),
        name: isIv ? `Customer ${num}` : `New Row ${num}`,
        docNo: "",
        type: isIv ? "" : ((sec.types && sec.types[0]) || ""),
        status: isIv ? "6 - Month" : ((sec.statuses && sec.statuses[0]) || "Pending"),
        cost: isIv ? 75 : 0,
        paid: 0,
        notes: "",
        extra: isIv
          ? {
              unn: "",
              gosi: "",
              qiwa: "",
              borderNo: "",
              nationality: "",
              embassy: "",
              invoiceNo: "",
              customerPhone: "",
              initialPayment: "",
              wakalahDone: "",
              wakalahDate: "",
              afterWakalahPayment: "",
              broker: "",
              issuingAuthority: "",
            }
          : {},
      };
      created.push(newRec);
    }

    state.records = [...created, ...state.records];
    if (state.year !== "all" && !created[0].date.startsWith(state.year)) {
      state.year = "all";
      const yrSel = document.getElementById("yearFilter");
      if (yrSel) yrSel.value = "all";
    }
    if (state.statusFilter !== "all") state.statusFilter = "all";
    if (state.search) state.search = "";
    saveJSON(STORAGE_KEY_RECORDS, state.records);
    runCloudWrite(async (cloud, uid) => {
      for (const r of created) await cloud.saveRecord(uid, r);
    });
    showToast(count === 1 ? "New row added — start typing!" : `Added ${count} new rows — click any cell to type!`);
    const firstRec = created[0];
    const focusSel = isIv
      ? `td.editable-cell[data-inline-edit="${firstRec.id}"][data-extra-col="unn"]`
      : `td.editable-cell[data-inline-edit="${firstRec.id}"][data-field="name"]`;
    renderPreservingTableScroll(focusSel);
  }

  // ==================== ADD COLUMN MODAL ====================
  const addColModal = document.getElementById("addColModal");
  const addColForm = document.getElementById("addColForm");
  const newColLabel = document.getElementById("newColLabel");
  const newColType = document.getElementById("newColType");
  const newColCount = document.getElementById("newColCount");
  const existingColsWrap = document.getElementById("existingColsWrap");
  const existingColsCount = document.getElementById("existingColsCount");
  const existingColsList = document.getElementById("existingColsList");
  let addColTargetSecKey = "";

  function renderExistingColsInModal(sec) {
    if (!existingColsWrap || !existingColsList) return;
    const extras = getExtraCols(sec);
    if (!extras.length) {
      existingColsWrap.classList.add("hidden");
      return;
    }
    existingColsWrap.classList.remove("hidden");
    if (existingColsCount) existingColsCount.textContent = extras.length;
    existingColsList.innerHTML = extras
      .map((col, idx) => `
        <div class="manage-row">
          <div class="manage-row-info">
            <div>
              <div class="manage-row-name">${escapeHtml(col.label)}</div>
              <div class="manage-row-meta">Type: ${escapeHtml(col.type || "text")}</div>
            </div>
          </div>
          <div class="manage-row-actions">
            <button type="button" class="row-btn" data-mcol-left="${idx}" ${idx === 0 ? "disabled" : ""} title="Move Left">←</button>
            <button type="button" class="row-btn" data-mcol-right="${idx}" ${idx === extras.length - 1 ? "disabled" : ""} title="Move Right">→</button>
            <button type="button" class="row-btn" data-mcol-rename="${escapeHtml(col.id)}" title="Rename">✎</button>
            <button type="button" class="row-btn del" data-mcol-del="${escapeHtml(col.id)}" title="Delete">🗑</button>
          </div>
        </div>
      `)
      .join("");

    existingColsList.querySelectorAll("[data-mcol-left]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.mcolLeft);
        if (i > 0) {
          [extras[i - 1], extras[i]] = [extras[i], extras[i - 1]];
          saveJSON(STORAGE_KEY_SECTIONS, state.sections);
          syncWorkspaceToCloud();
          renderExistingColsInModal(sec);
          renderPreservingTableScroll(null);
        }
      });
    });

    existingColsList.querySelectorAll("[data-mcol-right]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.mcolRight);
        if (i < extras.length - 1) {
          [extras[i + 1], extras[i]] = [extras[i], extras[i + 1]];
          saveJSON(STORAGE_KEY_SECTIONS, state.sections);
          syncWorkspaceToCloud();
          renderExistingColsInModal(sec);
          renderPreservingTableScroll(null);
        }
      });
    });

    existingColsList.querySelectorAll("[data-mcol-rename]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const col = extras.find((c) => c.id === btn.dataset.mcolRename);
        if (!col) return;
        const nextName = prompt("Rename column header:", col.label);
        if (nextName === null) return;
        const trimmed = nextName.trim().slice(0, 60);
        if (!trimmed) return;
        col.label = trimmed;
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        renderExistingColsInModal(sec);
        renderPreservingTableScroll(null);
      });
    });

    existingColsList.querySelectorAll("[data-mcol-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const colId = btn.dataset.mcolDel;
        const col = extras.find((c) => c.id === colId);
        if (!col || !confirm(`Delete column "${col.label}" from ${sec.label}?`)) return;
        sec.extraColumns = extras.filter((c) => c.id !== colId);
        const touched = [];
        for (const r of state.records) {
          if (r.section === sec.key && r.extra && Object.prototype.hasOwnProperty.call(r.extra, colId)) {
            delete r.extra[colId];
            touched.push(r);
          }
        }
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        saveJSON(STORAGE_KEY_RECORDS, state.records);
        syncWorkspaceToCloud();
        runCloudWrite(async (cloud, uid) => {
          for (const r of touched) await cloud.saveRecord(uid, r);
        });
        renderExistingColsInModal(sec);
        renderPreservingTableScroll(null);
        showToast(`Deleted column "${col.label}"`);
      });
    });
  }

  function openAddColModal(secKey) {
    if (isViewerMode()) return;
    const sec = getSection(secKey);
    if (!sec) return;
    addColTargetSecKey = sec.key;
    const baseCount = isIssueVisaSheet(sec) ? ISSUE_VISA_BASE_COLS.length : BUILTIN_DATA_COLS;
    const nextNum = baseCount + getExtraCols(sec).length + 1;
    newColLabel.value = "";
    newColLabel.placeholder = `e.g., Mobile, Sponsor, Remarks (blank = Column ${nextNum})`;
    newColType.value = "text";
    newColCount.value = "1";
    renderExistingColsInModal(sec);
    addColModal.classList.remove("hidden");
    setTimeout(() => newColLabel.focus(), 50);
  }

  function closeAddColModal() {
    if (addColModal) addColModal.classList.add("hidden");
  }

  if (addColForm) {
    addColForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (isViewerMode()) return;
      const sec = getSection(addColTargetSecKey);
      if (!sec) return;
      const extras = getExtraCols(sec);
      const isIv = isIssueVisaSheet(sec);
      const baseCount = isIv ? ISSUE_VISA_BASE_COLS.length : BUILTIN_DATA_COLS;
      const maxExtras = isIv ? 42 : 55;
      const count = Math.max(1, Math.min(20, parseInt(newColCount.value, 10) || 1));
      if (extras.length + count > maxExtras) {
        alert(`Maximum ${baseCount + maxExtras} columns per sheet allowed.`);
        return;
      }
      const baseLabel = newColLabel.value.trim();
      const type = newColType.value || "text";
      const now = Date.now();
      for (let i = 0; i < count; i++) {
        const colNum = baseCount + extras.length + 1;
        const label = baseLabel
          ? (count === 1 ? baseLabel : `${baseLabel} ${i + 1}`)
          : `Column ${colNum}`;
        extras.push({
          id: `col_${now}_${i}_${Math.random().toString(36).slice(2, 5)}`,
          label: label.slice(0, 60),
          type,
        });
      }
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
      closeAddColModal();
      showToast(`Added ${count} column${count > 1 ? "s" : ""} (Total: ${baseCount + extras.length} columns)`);
      render();
      const scrollEl = document.getElementById("excelTableScroll");
      if (scrollEl) scrollEl.scrollLeft = scrollEl.scrollWidth;
    });
  }

  const closeAddColBtn = document.getElementById("closeAddColModal");
  if (closeAddColBtn) closeAddColBtn.addEventListener("click", closeAddColModal);
  const cancelAddColBtn = document.getElementById("cancelAddColBtn");
  if (cancelAddColBtn) cancelAddColBtn.addEventListener("click", closeAddColModal);
  if (addColModal) addColModal.addEventListener("click", (e) => { if (e.target === addColModal) closeAddColModal(); });

  function getRecordCellRawValue(rec, colKey, sec) {
    if (!rec || !colKey) return "";
    if (colKey.startsWith("extra:")) {
      const id = colKey.slice(6);
      return (rec.extra && rec.extra[id] != null) ? String(rec.extra[id]) : "";
    }
    if (isIssueVisaSheet(sec)) {
      const ivCol = ISSUE_VISA_BASE_COLS.find((c) => c.key === colKey);
      if (ivCol) return String(getIvCellValue(rec, ivCol) ?? "");
    }
    if (colKey === "due") {
      return String(Math.max(0, (Number(rec.cost) || 0) - (Number(rec.paid) || 0)));
    }
    return rec[colKey] != null ? String(rec[colKey]) : "";
  }

  function setRecordCellRawValue(rec, colKey, newRaw, sec) {
    if (!rec || !colKey || colKey === "due") return false;
    if (colKey.startsWith("extra:")) {
      const id = colKey.slice(6);
      if (!rec.extra || typeof rec.extra !== "object") rec.extra = {};
      const colObj = getExtraCols(sec).find((c) => c.id === id);
      const isNum = colObj && colObj.type === "number";
      const val = String(newRaw).trim();
      if (!val) delete rec.extra[id];
      else rec.extra[id] = isNum ? (Number(val) || 0) : val;
      return true;
    }
    if (isIssueVisaSheet(sec)) {
      const ivCol = ISSUE_VISA_BASE_COLS.find((c) => c.key === colKey);
      if (ivCol && ivCol.storage === "extra") {
        if (!rec.extra || typeof rec.extra !== "object") rec.extra = {};
        const val = String(newRaw).trim();
        if (!val) delete rec.extra[colKey];
        else rec.extra[colKey] = val;
        return true;
      }
    }
    if (colKey === "cost" || colKey === "paid") {
      rec[colKey] = Math.max(0, Number(newRaw) || 0);
      return true;
    }
    const trimmed = String(newRaw || "").trim();
    if (colKey === "name" && !trimmed) return false;
    rec[colKey] = trimmed;
    return true;
  }

  function refreshExcelSelectionUI(sec) {
    const tbl = document.getElementById("activeExcelTable");
    if (!tbl || !sec) return;
    const visCols = getVisibleSheetCols(sec);
    const selectedIdxSet = new Set();
    visCols.forEach((vc, i) => {
      if (excelSel.cols.has(vc.colKey)) selectedIdxSet.add(i);
    });

    // Update corner triangle highlight
    const cornerTh = document.getElementById("excelCornerSelectAll");
    if (cornerTh) {
      cornerTh.classList.toggle("all-selected", Boolean(excelSel.allSelected));
    }

    // Update column letter highlights
    tbl.querySelectorAll("th.excel-col-letter").forEach((th) => {
      const idx = Number(th.dataset.colIdx);
      th.classList.toggle("col-selected", selectedIdxSet.has(idx));
    });

    // Update column cells & headers with green range highlight + left/right borders
    tbl.querySelectorAll("th[data-col-idx]:not(.excel-col-letter), td[data-col-idx]").forEach((cell) => {
      const idx = Number(cell.dataset.colIdx);
      const isSel = selectedIdxSet.has(idx);
      cell.classList.toggle("col-cell-selected", isSel);
      cell.classList.toggle("col-sel-left", isSel && !selectedIdxSet.has(idx - 1));
      cell.classList.toggle("col-sel-right", isSel && !selectedIdxSet.has(idx + 1));
    });

    // Update row selection highlights
    tbl.querySelectorAll("tbody tr[data-row-id]").forEach((tr) => {
      tr.classList.toggle("row-selected", excelSel.rows.has(tr.dataset.rowId));
    });

    // Update active cell outline
    tbl.querySelectorAll("td.excel-cell-active").forEach((td) => td.classList.remove("excel-cell-active"));
    if (excelSel.activeCell) {
      const activeTd = tbl.querySelector(
        `td[data-rec-id="${CSS.escape(excelSel.activeCell.recId)}"][data-col-key="${CSS.escape(excelSel.activeCell.colKey)}"]`
      );
      if (activeTd) activeTd.classList.add("excel-cell-active");
    }

    // Update Ribbon Buttons & Formula Bar
    const delColsBtn = document.getElementById("ribbonDelColsBtn");
    const delRowsBtn = document.getElementById("ribbonDelRowsBtn");
    const clearBtn = document.getElementById("ribbonClearCellsBtn");
    const nameBox = document.getElementById("excelNameBox");
    const fxInput = document.getElementById("excelFormulaInput");

    const colCount = selectedIdxSet.size;
    const rowCount = excelSel.rows.size;

    if (delColsBtn) {
      delColsBtn.disabled = colCount === 0;
      delColsBtn.classList.toggle("danger-ready", colCount > 0);
      delColsBtn.textContent = colCount > 0 ? `🗑 Delete Cols (${colCount})` : "🗑 Delete Cols";
    }
    if (delRowsBtn) {
      delRowsBtn.disabled = rowCount === 0;
      delRowsBtn.classList.toggle("danger-ready", rowCount > 0);
      delRowsBtn.textContent = rowCount > 0 ? `🗑 Delete Rows (${rowCount})` : "🗑 Delete Rows";
    }
    if (clearBtn) {
      clearBtn.disabled = colCount === 0 && rowCount === 0 && !excelSel.activeCell;
    }

    if (nameBox && fxInput) {
      if (excelSel.allSelected) {
        nameBox.textContent = "ALL";
        if (document.activeElement !== fxInput) {
          fxInput.value = "";
          fxInput.placeholder = `Entire sheet selected (${colCount} columns, ${rowCount} rows) — drag any column border to resize all, click ↔ Auto-Fit, or apply formatting`;
        }
      } else if (colCount > 0) {
        const sortedIdx = Array.from(selectedIdxSet).sort((a, b) => a - b);
        const firstL = colIndexToLetter(sortedIdx[0]);
        const lastL = colIndexToLetter(sortedIdx[sortedIdx.length - 1]);
        nameBox.textContent = colCount === 1 ? `${firstL}:${firstL}` : `${firstL}:${lastL}`;
        if (document.activeElement !== fxInput) {
          fxInput.value = "";
          fxInput.placeholder = `${colCount} column${colCount > 1 ? "s" : ""} selected (${sortedIdx.map((i) => colIndexToLetter(i)).join(", ")}) — click 🗑 Delete Cols or use format buttons above`;
        }
      } else if (rowCount > 0) {
        nameBox.textContent = `${rowCount} Row${rowCount > 1 ? "s" : ""}`;
        if (document.activeElement !== fxInput) {
          fxInput.value = "";
          fxInput.placeholder = `${rowCount} row${rowCount > 1 ? "s" : ""} selected — click 🗑 Delete Rows or ⌫ Clear`;
        }
      } else if (excelSel.activeCell) {
        nameBox.textContent = excelSel.activeCell.addr || "Cell";
        const rec = state.records.find((r) => r.id === excelSel.activeCell.recId);
        if (document.activeElement !== fxInput) {
          fxInput.value = rec ? getRecordCellRawValue(rec, excelSel.activeCell.colKey, sec) : "";
          fxInput.placeholder = "Edit cell value and press Enter...";
        }
      } else {
        nameBox.textContent = "—";
        if (document.activeElement !== fxInput) {
          fxInput.value = "";
          fxInput.placeholder = "Click any cell to edit here, or click & drag column letters (A, B, C...) to select multiple columns...";
        }
      }
    }
  }

  function applyExcelFormatChange(sec, patchFn) {
    if (isViewerMode() || !sec) return;
    const st = getSheetStyle(sec);
    const hasCols = excelSel.cols.size > 0;
    const hasCell = Boolean(excelSel.activeCell);

    if (!hasCols && !hasCell) {
      showToast("Select a column (click letter A, B, C...) or a cell first!");
      return;
    }

    if (hasCols) {
      excelSel.cols.forEach((colKey) => {
        const prev = st.colStyles[colKey] || {};
        st.colStyles[colKey] = patchFn({ ...prev });
      });
    } else if (hasCell) {
      const ck = `${excelSel.activeCell.recId}::${excelSel.activeCell.colKey}`;
      const prev = st.cellStyles[ck] || {};
      st.cellStyles[ck] = patchFn({ ...prev });
    }

    saveJSON(STORAGE_KEY_SECTIONS, state.sections);
    syncWorkspaceToCloud();
    renderPreservingTableScroll(null);
  }

  function deleteSelectedExcelColumns(sec) {
    if (isViewerMode() || !sec || excelSel.cols.size === 0) return;
    const visCols = getVisibleSheetCols(sec);
    const targets = visCols
      .map((vc, idx) => ({ ...vc, idx, letter: colIndexToLetter(idx) }))
      .filter((vc) => excelSel.cols.has(vc.colKey));
    if (!targets.length) return;
    if (targets.length >= visCols.length) {
      alert("You must keep at least 1 column in the sheet.");
      return;
    }

    const previewNames = targets.slice(0, 6).map((t) => `${t.letter} (${t.label})`).join(", ") + (targets.length > 6 ? ` +${targets.length - 6} more` : "");
    if (!confirm(`Delete ${targets.length} selected column${targets.length > 1 ? "s" : ""}?\n${previewNames}`)) return;

    const removeExtraIds = new Set();
    if (!Array.isArray(sec.hiddenCols)) sec.hiddenCols = [];
    const st = getSheetStyle(sec);

    targets.forEach((t) => {
      if (t.isExtra) {
        removeExtraIds.add(t.extraId);
      } else if (!sec.hiddenCols.includes(t.colKey)) {
        sec.hiddenCols.push(t.colKey);
      }
      delete st.colStyles[t.colKey];
      if (state.sortField === t.colKey) state.sortField = "date";
    });

    if (removeExtraIds.size > 0) {
      sec.extraColumns = getExtraCols(sec).filter((c) => !removeExtraIds.has(c.id));
    }

    excelSel.cols.clear();
    excelSel.lastColIdx = -1;
    excelSel.activeCell = null;
    saveJSON(STORAGE_KEY_SECTIONS, state.sections);
    syncWorkspaceToCloud();
    showToast(`Deleted ${targets.length} column${targets.length > 1 ? "s" : ""}`);
    renderPreservingTableScroll(null);
  }

  function deleteSelectedExcelRows(sec) {
    if (isViewerMode() || !sec || excelSel.rows.size === 0) return;
    const ids = Array.from(excelSel.rows);
    if (!confirm(`Delete ${ids.length} selected row${ids.length > 1 ? "s" : ""} from ${sec.label}?`)) return;
    const idSet = new Set(ids);
    state.records = state.records.filter((r) => !idSet.has(r.id));
    excelSel.rows.clear();
    excelSel.lastRowIdx = -1;
    excelSel.activeCell = null;
    saveJSON(STORAGE_KEY_RECORDS, state.records);
    deleteRecordsFromCloud(ids);
    showToast(`Deleted ${ids.length} row${ids.length > 1 ? "s" : ""}`);
    renderPreservingTableScroll(null);
  }

  function clearSelectedExcelValues(sec) {
    if (isViewerMode() || !sec) return;
    const secRecords = getYearRecords().filter((r) => r.section === sec.key);
    const modified = [];

    if (excelSel.cols.size > 0) {
      if (!confirm(`Clear cell values in ${excelSel.cols.size} selected column(s)?`)) return;
      secRecords.forEach((r) => {
        let touched = false;
        excelSel.cols.forEach((ck) => {
          if (ck !== "name" && ck !== "due") {
            if (setRecordCellRawValue(r, ck, "", sec)) touched = true;
          }
        });
        if (touched) modified.push(r);
      });
    } else if (excelSel.rows.size > 0) {
      if (!confirm(`Clear editable values in ${excelSel.rows.size} selected row(s)?`)) return;
      const visCols = getVisibleSheetCols(sec);
      secRecords.forEach((r) => {
        if (!excelSel.rows.has(r.id)) return;
        visCols.forEach((vc) => {
          if (vc.colKey !== "name" && vc.colKey !== "due") {
            setRecordCellRawValue(r, vc.colKey, "", sec);
          }
        });
        modified.push(r);
      });
    } else if (excelSel.activeCell) {
      const rec = state.records.find((r) => r.id === excelSel.activeCell.recId);
      if (rec && excelSel.activeCell.colKey !== "name" && excelSel.activeCell.colKey !== "due") {
        setRecordCellRawValue(rec, excelSel.activeCell.colKey, "", sec);
        modified.push(rec);
      }
    }

    if (modified.length) {
      saveJSON(STORAGE_KEY_RECORDS, state.records);
      modified.forEach((r) => syncRecordToCloud(r));
      showToast(`Cleared values in ${modified.length} row${modified.length > 1 ? "s" : ""}`);
      renderPreservingTableScroll(null);
    }
  }

  function applyExcelViewAndFreeze(sec) {
    const scrollEl = document.getElementById("excelTableScroll");
    const tbl = document.getElementById("activeExcelTable");
    if (!scrollEl || !tbl || !sec) return;
    const st = getSheetStyle(sec);

    // Apply body Full Screen state
    document.body.classList.toggle("excel-fullscreen", Boolean(state.fullScreenSheet && state.view !== "home"));

    // Toggle worksheet view classes
    scrollEl.classList.toggle("freeze-header-on", Boolean(st.freezeHeader));
    scrollEl.classList.toggle("freeze-cols-on", st.freezeCols > 0);
    tbl.classList.toggle("no-gridlines", !st.showGridlines);
    tbl.classList.toggle("no-headings", !st.showHeadings);
    tbl.classList.toggle("wrap-text-on", Boolean(st.wrapText));
    tbl.classList.toggle("density-compact", st.rowDensity === "compact");
    tbl.classList.toggle("density-tall", st.rowDensity === "tall");

    // Reset previously applied inline sticky coordinates & freeze classes
    tbl.querySelectorAll("thead th, tbody td, tfoot td").forEach((cell) => {
      cell.style.top = "";
      cell.style.left = "";
      cell.style.zIndex = "";
      cell.classList.remove("excel-frozen-col", "excel-frozen-edge", "excel-frozen-corner", "excel-frozen-head");
    });

    // 1. Vertical Freeze: Sticky thead rows (supports multi-row Issue Visa headers) + sticky tfoot Total row
    if (st.freezeHeader) {
      let cumTop = 0;
      const headRows = Array.from(tbl.querySelectorAll("thead tr"));
      headRows.forEach((tr) => {
        if (!st.showHeadings && tr.classList.contains("excel-col-letters")) return;
        const rect = tr.getBoundingClientRect();
        if (rect.height <= 0) return;
        const topPx = Math.round(cumTop);
        Array.from(tr.children).forEach((th) => {
          th.style.top = topPx + "px";
          th.style.zIndex = "20";
          th.classList.add("excel-frozen-head");
        });
        cumTop += rect.height;
      });

      tbl.querySelectorAll("tfoot td").forEach((td) => {
        td.style.zIndex = "15";
      });
    }

    // 2. Horizontal Freeze: Pin '#' column (if headings shown) + first st.freezeCols data columns
    const rowNumTh = tbl.querySelector("thead th.row-num-col");
    const col0W = st.showHeadings
      ? Math.round((rowNumTh && rowNumTh.getBoundingClientRect().width) || 42)
      : 0;

    // Always pin '#' row-number column on left when headings are visible
    if (st.showHeadings) {
      tbl.querySelectorAll("thead th.excel-corner, thead th.row-num-col").forEach((th) => {
        th.style.left = "0px";
        th.style.zIndex = st.freezeHeader ? "30" : "18";
        th.classList.add("excel-frozen-corner");
      });
      tbl.querySelectorAll("tbody td.excel-row-num").forEach((td) => {
        td.style.left = "0px";
        td.style.zIndex = "12";
        td.classList.add("excel-frozen-col");
      });
      tbl.querySelectorAll("tfoot td.excel-foot-sticky").forEach((td) => {
        td.style.left = "0px";
        td.style.zIndex = st.freezeHeader ? "19" : "14";
        td.classList.add("excel-frozen-col");
      });
    }

    const freezeCount = Number(st.freezeCols) || 0;
    if (freezeCount > 0) {
      let cumLeft = col0W;
      for (let k = 0; k < freezeCount; k++) {
        const headerTh = tbl.querySelector(`thead th[data-col-idx="${k}"]:not(.excel-col-letter)`);
        const letterTh = tbl.querySelector(`thead th.excel-col-letter[data-col-idx="${k}"]`);
        const refEl = headerTh || letterTh;
        if (!refEl) break;

        const leftPx = Math.round(cumLeft);
        const isEdge = k === freezeCount - 1;
        const colW = refEl.getBoundingClientRect().width || 120;

        // Pin individual column header cells (skip group colspan headers intentionally)
        [letterTh, headerTh].forEach((th) => {
          if (!th) return;
          th.style.left = leftPx + "px";
          th.style.zIndex = st.freezeHeader ? "28" : "17";
          th.classList.add("excel-frozen-col", "excel-frozen-corner");
          if (isEdge) th.classList.add("excel-frozen-edge");
        });

        // Pin tbody cells (both data rows & blank rows)
        tbl.querySelectorAll(`tbody td[data-col-idx="${k}"]`).forEach((td) => {
          td.style.left = leftPx + "px";
          td.style.zIndex = "12";
          td.classList.add("excel-frozen-col");
          if (isEdge) td.classList.add("excel-frozen-edge");
        });

        // Pin tfoot cells
        tbl.querySelectorAll(`tfoot td[data-col-idx="${k}"]`).forEach((td) => {
          td.style.left = leftPx + "px";
          td.style.zIndex = st.freezeHeader ? "18" : "13";
          td.classList.add("excel-frozen-col");
          if (isEdge) td.classList.add("excel-frozen-edge");
        });

        cumLeft += colW;
      }
    }
  }

  function updateSheetViewSetting(sec, mutatorFn, toastMsg) {
    if (!sec) return;
    const st = getSheetStyle(sec);
    mutatorFn(st);
    if (!isViewerMode()) {
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
    }
    if (toastMsg) showToast(toastMsg);
    renderPreservingTableScroll(null);
  }

  function runExcelAutoSum(sec) {
    if (!sec) return;
    const visCols = getVisibleSheetCols(sec);
    const cur = state.config.currency || "SAR";
    const secRecs = getYearRecords().filter((r) => r.section === sec.key);
    const fxInput = document.getElementById("excelFormulaInput");
    const nameBox = document.getElementById("excelNameBox");

    // If a single column or active cell column is selected and numeric, sum that column
    let targetColKey = null;
    if (excelSel.cols.size === 1) {
      targetColKey = Array.from(excelSel.cols)[0];
    } else if (excelSel.activeCell) {
      targetColKey = excelSel.activeCell.colKey;
    }

    if (targetColKey) {
      const vc = visCols.find((v) => v.colKey === targetColKey);
      const isStdNum = ["cost", "paid", "due"].includes(targetColKey);
      const isExtraNum = vc && vc.isExtra && vc.meta.type === "number";
      if (vc && (isStdNum || isExtraNum)) {
        const nums = secRecs.map((r) => {
          if (targetColKey === "due") return Math.max(0, (Number(r.cost) || 0) - (Number(r.paid) || 0));
          if (isStdNum) return Number(r[targetColKey]) || 0;
          return Number(r.extra && r.extra[vc.extraId]) || 0;
        });
        const total = nums.reduce((a, b) => a + b, 0);
        const avg = nums.length ? total / nums.length : 0;
        const colIdx = visCols.indexOf(vc);
        const letter = colIdx >= 0 ? colIndexToLetter(colIdx) : "";
        const formulaStr = `=SUM(${letter}1:${letter}${Math.max(1, nums.length)}) → ${isStdNum ? fmtMoney(total) : total.toLocaleString("en-US", { maximumFractionDigits: 2 })}  (Avg: ${avg.toLocaleString("en-US", { maximumFractionDigits: 1 })}, Count: ${nums.length})`;
        if (nameBox) nameBox.textContent = "Σ SUM";
        if (fxInput) fxInput.value = formulaStr;
        showToast(`${vc.label} AutoSum: ${isStdNum ? fmtMoney(total) : total.toLocaleString("en-US", { maximumFractionDigits: 2 })}`);
        return;
      }
    }

    // Default: full sheet accounting summary AutoSum
    const stats = calcStats(secRecs);
    const summaryStr = `=SUM(${sec.label}) → Total: ${fmtMoney(stats.cost)} | Paid: ${fmtMoney(stats.paid)} | Due: ${fmtMoney(stats.due)} (${stats.count} rows, ${cur})`;
    if (nameBox) nameBox.textContent = "Σ SUM";
    if (fxInput) fxInput.value = summaryStr;
    showToast(`AutoSum (${sec.label}): Total ${fmtMoney(stats.cost)} • Due ${fmtMoney(stats.due)}`);
  }

  function bindExcelRibbonAndSelectionEvents(sec) {
    const tbl = document.getElementById("activeExcelTable");
    if (!tbl) return;
    const ro = isViewerMode();
    const visCols = getVisibleSheetCols(sec);

    // ===== 1. RIBBON TAB SWITCHING, VIEW, DATA & CLIPBOARD (Works in BOTH Admin & Viewer Mode) =====
    document.querySelectorAll("[data-ribbon-tab]").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        const nextTab = tabBtn.dataset.ribbonTab;
        if (ro && nextTab === "insert") return;
        state.ribbonTab = nextTab;
        state.ribbonCollapsed = false;
        renderPreservingTableScroll(null);
      });
    });

    const collapseBtn = document.getElementById("ribbonCollapseBtn");
    if (collapseBtn) {
      collapseBtn.addEventListener("click", () => {
        state.ribbonCollapsed = !state.ribbonCollapsed;
        renderPreservingTableScroll(null);
      });
    }

    const freezeChip = document.getElementById("ribbonFreezeStatusChip");
    if (freezeChip) {
      freezeChip.addEventListener("click", () => {
        state.ribbonTab = "view";
        state.ribbonCollapsed = false;
        renderPreservingTableScroll(null);
      });
    }

    const toggleFullScreen = () => {
      state.fullScreenSheet = !state.fullScreenSheet;
      renderPreservingTableScroll(null);
    };
    const tabFsBtn = document.getElementById("ribbonTabFullScreenBtn");
    if (tabFsBtn) tabFsBtn.addEventListener("click", toggleFullScreen);
    const viewFsBtn = document.getElementById("viewFullScreenBtn");
    if (viewFsBtn) viewFsBtn.addEventListener("click", toggleFullScreen);

    // Clipboard & AutoSum (Home tab)
    const ribCopyCell = document.getElementById("ribbonCopyCellBtn");
    if (ribCopyCell) {
      ribCopyCell.addEventListener("click", () => {
        if (excelSel.activeCell) {
          const rec = state.records.find((r) => r.id === excelSel.activeCell.recId);
          const val = rec ? getRecordCellRawValue(rec, excelSel.activeCell.colKey, sec) : "";
          copyToClipboard(String(val), `Copied cell ${excelSel.activeCell.addr}: "${String(val).slice(0, 40)}"`);
        } else {
          const copyTblBtn = document.getElementById("copySectionTableBtn");
          if (copyTblBtn) copyTblBtn.click();
        }
      });
    }

    const ribCopyTable = document.getElementById("ribbonCopyTableBtn");
    if (ribCopyTable) {
      ribCopyTable.addEventListener("click", () => {
        const copyTblBtn = document.getElementById("copySectionTableBtn");
        if (copyTblBtn) copyTblBtn.click();
      });
    }

    const ribAutoSum = document.getElementById("ribbonAutoSumBtn");
    if (ribAutoSum) {
      ribAutoSum.addEventListener("click", () => runExcelAutoSum(sec));
    }

    // Data Tab: Sort, Filter, Export, Cloud Sync
    document.querySelectorAll("[data-ribbon-sort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [field, dir] = String(btn.dataset.ribbonSort || "").split(":");
        if (!field) return;
        state.sortField = field;
        state.sortDir = dir === "asc" ? "asc" : "desc";
        showToast(`Sorted by ${field} (${state.sortDir.toUpperCase()})`);
        renderPreservingTableScroll(null);
      });
    });

    const dataFindBtn = document.getElementById("dataFindBtn");
    if (dataFindBtn) {
      dataFindBtn.addEventListener("click", () => {
        const searchEl = document.getElementById("tableSearch");
        if (searchEl) {
          searchEl.scrollIntoView({ behavior: "smooth", block: "center" });
          searchEl.focus();
          searchEl.select();
        }
      });
    }

    const dataPendingBtn = document.getElementById("dataPendingOnlyBtn");
    if (dataPendingBtn) {
      dataPendingBtn.addEventListener("click", () => {
        state.pendingOnly = !state.pendingOnly;
        showToast(state.pendingOnly ? "Showing Pending / Due rows only" : "Showing all rows");
        renderPreservingTableScroll(null);
      });
    }

    const dataClearFilterBtn = document.getElementById("dataClearFilterBtn");
    if (dataClearFilterBtn) {
      dataClearFilterBtn.addEventListener("click", () => {
        state.search = "";
        state.statusFilter = "all";
        state.pendingOnly = false;
        showToast("All filters cleared");
        renderPreservingTableScroll(null);
      });
    }

    const dataImportBtn = document.getElementById("dataImportBtn");
    if (dataImportBtn && !ro) dataImportBtn.addEventListener("click", () => openImportModal(sec.key));

    const dataExportBtn = document.getElementById("dataExportCsvBtn");
    if (dataExportBtn) dataExportBtn.addEventListener("click", () => exportCSV(sec.key));

    const dataSyncBtn = document.getElementById("dataSyncCloudBtn");
    if (dataSyncBtn) {
      dataSyncBtn.addEventListener("click", () => {
        const syncEl = document.getElementById("syncNowBtn") || document.getElementById("cloudSyncPill");
        if (syncEl) syncEl.click();
      });
    }

    // View Tab: Freeze Panes (Top Header, First Col, Header + 2 Cols, Unfreeze All)
    const vfHeader = document.getElementById("viewFreezeHeaderBtn");
    if (vfHeader) {
      vfHeader.addEventListener("click", () => {
        updateSheetViewSetting(sec, (st) => {
          st.freezeHeader = !st.freezeHeader;
        }, getSheetStyle(sec).freezeHeader ? "Top header unfrozen" : "❄️ Top Header & Total row frozen!");
      });
    }

    const vfCol1 = document.getElementById("viewFreezeCol1Btn");
    if (vfCol1) {
      vfCol1.addEventListener("click", () => {
        const nextCols = getSheetStyle(sec).freezeCols === 1 ? 0 : 1;
        updateSheetViewSetting(sec, (st) => {
          st.freezeCols = nextCols;
        }, nextCols === 1 ? "❄️ First Column (A) frozen!" : "First column unfrozen");
      });
    }

    const vfHeader2 = document.getElementById("viewFreezeHeader2ColsBtn");
    if (vfHeader2) {
      vfHeader2.addEventListener("click", () => {
        const curSt = getSheetStyle(sec);
        const already = curSt.freezeHeader && curSt.freezeCols === 2;
        updateSheetViewSetting(sec, (st) => {
          if (already) {
            st.freezeCols = 0;
          } else {
            st.freezeHeader = true;
            st.freezeCols = 2;
          }
        }, already ? "First 2 columns unfrozen (Header stays frozen)" : "❄️ Top Header + First 2 Columns (A & B) frozen!");
      });
    }

    const vfUnfreeze = document.getElementById("viewUnfreezeAllBtn");
    if (vfUnfreeze) {
      vfUnfreeze.addEventListener("click", () => {
        updateSheetViewSetting(sec, (st) => {
          st.freezeHeader = false;
          st.freezeCols = 0;
        }, "🔓 All panes unfrozen");
      });
    }

    // View Tab: Show / Hide (Gridlines, Headings, Formula Bar, Summary Cards)
    const vtGrid = document.getElementById("viewToggleGridlinesBtn");
    if (vtGrid) {
      vtGrid.addEventListener("click", () => {
        updateSheetViewSetting(sec, (st) => { st.showGridlines = !st.showGridlines; });
      });
    }

    const vtHead = document.getElementById("viewToggleHeadingsBtn");
    if (vtHead) {
      vtHead.addEventListener("click", () => {
        updateSheetViewSetting(sec, (st) => { st.showHeadings = !st.showHeadings; });
      });
    }

    const vtFx = document.getElementById("viewToggleFormulaBtn");
    if (vtFx) {
      vtFx.addEventListener("click", () => {
        updateSheetViewSetting(sec, (st) => { st.showFormulaBar = !st.showFormulaBar; });
      });
    }

    const vtBanner = document.getElementById("viewToggleBannerBtn");
    if (vtBanner) {
      vtBanner.addEventListener("click", () => {
        updateSheetViewSetting(sec, (st) => { st.showBanner = !st.showBanner; });
      });
    }

    // View Tab: Zoom (- / 100% / +)
    const zoomSteps = [75, 85, 90, 100, 110, 120, 130];
    const vzOut = document.getElementById("viewZoomOutBtn");
    if (vzOut) {
      vzOut.addEventListener("click", () => {
        updateSheetViewSetting(sec, (st) => {
          const idx = zoomSteps.findIndex((z) => z >= st.zoom);
          const nextIdx = Math.max(0, (idx === -1 ? zoomSteps.length - 1 : idx) - 1);
          st.zoom = zoomSteps[nextIdx];
        });
      });
    }

    const vzReset = document.getElementById("viewZoomResetBtn");
    if (vzReset) {
      vzReset.addEventListener("click", () => {
        updateSheetViewSetting(sec, (st) => { st.zoom = 100; }, "Zoom reset to 100%");
      });
    }

    const vzIn = document.getElementById("viewZoomInBtn");
    if (vzIn) {
      vzIn.addEventListener("click", () => {
        updateSheetViewSetting(sec, (st) => {
          const idx = zoomSteps.findIndex((z) => z >= st.zoom);
          const nextIdx = Math.min(zoomSteps.length - 1, (idx === -1 ? 3 : idx) + 1);
          st.zoom = zoomSteps[nextIdx];
        });
      });
    }

    // View Tab: Row Density (Compact / Normal / Tall)
    document.querySelectorAll("[data-row-density]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = btn.dataset.rowDensity;
        if (!["compact", "normal", "tall"].includes(d)) return;
        updateSheetViewSetting(sec, (st) => { st.rowDensity = d; });
      });
    });

    // Track active cell in BOTH Admin & Viewer mode (so Formula Bar & Copy work for Viewers too)
    tbl.querySelectorAll("td[data-rec-id][data-col-key]").forEach((td) => {
      td.addEventListener("mousedown", () => {
        const colIdx = Number(td.dataset.colIdx);
        const rowIdx = Number(td.dataset.rowIdx);
        excelSel.allSelected = false;
        excelSel.cols.clear();
        excelSel.rows.clear();
        excelSel.activeCell = {
          recId: td.dataset.recId,
          colKey: td.dataset.colKey,
          colIdx,
          rowIdx,
          addr: `${colIndexToLetter(colIdx)}${rowIdx + 1}`,
        };
        refreshExcelSelectionUI(sec);
      });
    });

    // Apply Freeze Panes & View geometry immediately + on next layout frame
    applyExcelViewAndFreeze(sec);
    requestAnimationFrame(() => applyExcelViewAndFreeze(sec));

    if (ro) {
      refreshExcelSelectionUI(sec);
      return;
    }

    // ===== 2. ADMIN-ONLY RIBBON & SELECTION CONTROLS (Insert, Format, Resize, Delete) =====
    // Insert Tab Handlers
    const ins1 = document.getElementById("insAdd1RowBtn");
    if (ins1) ins1.addEventListener("click", () => addQuickBlankRow(sec, 1));
    const ins5 = document.getElementById("insAdd5RowsBtn");
    if (ins5) ins5.addEventListener("click", () => addQuickBlankRow(sec, 5));
    const ins10 = document.getElementById("insAdd10RowsBtn");
    if (ins10) ins10.addEventListener("click", () => addQuickBlankRow(sec, 10));

    const insAddCol = document.getElementById("insAddColBtn");
    if (insAddCol) insAddCol.addEventListener("click", () => openAddColModal(sec.key));

    const insAdd3Cols = document.getElementById("insAdd3ColsBtn");
    if (insAdd3Cols) {
      insAdd3Cols.addEventListener("click", () => {
        if (!Array.isArray(sec.extraColumns)) sec.extraColumns = [];
        const baseCount = (isIssueVisaSheet(sec) ? ISSUE_VISA_BASE_COLS.length : BUILTIN_DATA_COLS) + sec.extraColumns.length;
        for (let i = 1; i <= 3; i++) {
          sec.extraColumns.push({
            id: "col_" + Date.now().toString(36) + "_" + i + "_" + Math.random().toString(36).slice(2, 5),
            label: "Column " + (baseCount + i),
            type: "text",
          });
        }
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        showToast("Inserted 3 blank columns");
        renderPreservingTableScroll(null);
      });
    }

    const insManageCols = document.getElementById("insManageColsBtn");
    if (insManageCols) insManageCols.addEventListener("click", () => openAddColModal(sec.key));

    const insNewEntry = document.getElementById("insNewEntryBtn");
    if (insNewEntry) insNewEntry.addEventListener("click", () => openRecordModal(sec.key));

    const insNewSheet = document.getElementById("insNewSheetBtn");
    if (insNewSheet) insNewSheet.addEventListener("click", () => openSectionModal(null));

    const insImportExcel = document.getElementById("insImportExcelBtn");
    if (insImportExcel) insImportExcel.addEventListener("click", () => openImportModal(sec.key));

    const insImportPdf = document.getElementById("insImportPdfBtn");
    if (insImportPdf) insImportPdf.addEventListener("click", () => openImportModal(sec.key));

    const insCharts = document.getElementById("insChartsBtn");
    if (insCharts) insCharts.addEventListener("click", () => switchView("home"));

    const insNote = document.getElementById("insNoteBtn");
    if (insNote) {
      insNote.addEventListener("click", () => {
        let rec = null;
        if (excelSel.activeCell) {
          rec = state.records.find((r) => r.id === excelSel.activeCell.recId);
        } else if (excelSel.rows.size === 1) {
          const rid = Array.from(excelSel.rows)[0];
          rec = state.records.find((r) => r.id === rid);
        }
        if (!rec) {
          showToast("Click any employee row/cell first, then click Insert Note");
          return;
        }
        const nextNote = prompt(`Insert / Edit Note for "${rec.name || "Row"}":`, rec.notes || "");
        if (nextNote === null) return;
        rec.notes = nextNote.trim();
        saveJSON(STORAGE_KEY_RECORDS, state.records);
        syncRecordToCloud(rec);
        showToast("Note saved");
        renderPreservingTableScroll(null);
      });
    }

    const insPrint = document.getElementById("insPrintBtn");
    if (insPrint) insPrint.addEventListener("click", () => window.print());

    // Font Size +/- and Wrap Text (Home Tab)
    const fontIncBtn = document.getElementById("ribbonFontIncBtn");
    if (fontIncBtn) {
      fontIncBtn.addEventListener("click", () => {
        updateSheetViewSetting(sec, (st) => {
          st.fontSize = Math.min(20, (Number(st.fontSize) || 13) + 1);
        });
      });
    }

    const fontDecBtn = document.getElementById("ribbonFontDecBtn");
    if (fontDecBtn) {
      fontDecBtn.addEventListener("click", () => {
        updateSheetViewSetting(sec, (st) => {
          st.fontSize = Math.max(9, (Number(st.fontSize) || 13) - 1);
        });
      });
    }

    const wrapBtn = document.getElementById("ribbonWrapTextBtn");
    if (wrapBtn) {
      wrapBtn.addEventListener("click", () => {
        updateSheetViewSetting(sec, (st) => {
          st.wrapText = !st.wrapText;
        }, getSheetStyle(sec).wrapText ? "Wrap Text turned OFF" : "↩ Wrap Text turned ON");
      });
    }

    // Column Letter Click / Drag / Shift+Click / Ctrl+Click Multi-Select
    tbl.querySelectorAll("th.excel-col-letter").forEach((th) => {
      th.addEventListener("mousedown", (e) => {
        if (e.button !== 0 || e.target.closest(".col-resize-handle")) return;
        e.preventDefault();
        const idx = Number(th.dataset.colIdx);
        const colKey = th.dataset.colKey;
        excelSel.allSelected = false;
        excelSel.rows.clear();
        excelSel.activeCell = null;

        if (e.shiftKey && excelSel.lastColIdx >= 0) {
          const lo = Math.min(excelSel.lastColIdx, idx);
          const hi = Math.max(excelSel.lastColIdx, idx);
          excelSel.cols.clear();
          for (let i = lo; i <= hi; i++) {
            if (visCols[i]) excelSel.cols.add(visCols[i].colKey);
          }
        } else if (e.metaKey || e.ctrlKey) {
          if (excelSel.cols.has(colKey)) excelSel.cols.delete(colKey);
          else excelSel.cols.add(colKey);
          excelSel.lastColIdx = idx;
        } else {
          excelSel.cols.clear();
          excelSel.cols.add(colKey);
          excelSel.lastColIdx = idx;
          excelSel.draggingCols = true;
        }
        refreshExcelSelectionUI(sec);
      });

      th.addEventListener("mouseenter", () => {
        if (!excelSel.draggingCols || excelSel.lastColIdx < 0) return;
        const idx = Number(th.dataset.colIdx);
        const lo = Math.min(excelSel.lastColIdx, idx);
        const hi = Math.max(excelSel.lastColIdx, idx);
        excelSel.cols.clear();
        for (let i = lo; i <= hi; i++) {
          if (visCols[i]) excelSel.cols.add(visCols[i].colKey);
        }
        refreshExcelSelectionUI(sec);
      });
    });

    // Row Number Click / Drag / Shift+Click Multi-Row Select
    const rowEls = Array.from(tbl.querySelectorAll("tbody tr[data-row-id]"));
    tbl.querySelectorAll("td.excel-row-num.row-selectable").forEach((td) => {
      td.addEventListener("mousedown", (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        const rowId = td.dataset.selectRow;
        const rIdx = Number(td.dataset.rowIdx);
        excelSel.allSelected = false;
        excelSel.cols.clear();
        excelSel.activeCell = null;

        if (e.shiftKey && excelSel.lastRowIdx >= 0) {
          const lo = Math.min(excelSel.lastRowIdx, rIdx);
          const hi = Math.max(excelSel.lastRowIdx, rIdx);
          excelSel.rows.clear();
          for (let i = lo; i <= hi; i++) {
            if (rowEls[i]) excelSel.rows.add(rowEls[i].dataset.rowId);
          }
        } else if (e.metaKey || e.ctrlKey) {
          if (excelSel.rows.has(rowId)) excelSel.rows.delete(rowId);
          else excelSel.rows.add(rowId);
          excelSel.lastRowIdx = rIdx;
        } else {
          excelSel.rows.clear();
          excelSel.rows.add(rowId);
          excelSel.lastRowIdx = rIdx;
          excelSel.draggingRows = true;
        }
        refreshExcelSelectionUI(sec);
      });

      td.addEventListener("mouseenter", () => {
        if (!excelSel.draggingRows || excelSel.lastRowIdx < 0) return;
        const rIdx = Number(td.dataset.rowIdx);
        const lo = Math.min(excelSel.lastRowIdx, rIdx);
        const hi = Math.max(excelSel.lastRowIdx, rIdx);
        excelSel.rows.clear();
        for (let i = lo; i <= hi; i++) {
          if (rowEls[i]) excelSel.rows.add(rowEls[i].dataset.rowId);
        }
        refreshExcelSelectionUI(sec);
      });
    });

    // Top-Left Corner Triangle (◢) — Select Entire Sheet (or toggle off)
    const cornerEl = document.getElementById("excelCornerSelectAll");
    if (cornerEl) {
      cornerEl.addEventListener("click", () => {
        if (excelSel.allSelected) {
          excelSel.allSelected = false;
          excelSel.cols.clear();
          excelSel.rows.clear();
          excelSel.activeCell = null;
        } else {
          excelSel.allSelected = true;
          excelSel.activeCell = null;
          excelSel.cols.clear();
          visCols.forEach((vc) => excelSel.cols.add(vc.colKey));
          excelSel.rows.clear();
          rowEls.forEach((tr) => excelSel.rows.add(tr.dataset.rowId));
        }
        refreshExcelSelectionUI(sec);
      });
    }

    // Auto-Fit Column Widths Helper
    function autoFitColumns(targetKeys) {
      const keys = targetKeys && targetKeys.length ? targetKeys : visCols.map((v) => v.colKey);
      const st = getSheetStyle(sec);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const fontSz = Number(st.fontSize) || 13;
      const fontFam = st.fontFamily || "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
      if (ctx) ctx.font = `700 ${fontSz}px ${fontFam}`;

      const measure = (text) => {
        const s = String(text || "").trim();
        if (!s) return 0;
        return ctx ? ctx.measureText(s).width : s.length * 8;
      };

      const scale = (Number(st.zoom) || 100) / 100;
      keys.forEach((ck) => {
        const vc = visCols.find((v) => v.colKey === ck);
        if (!vc) return;
        let maxPx = measure(vc.label) + 38;
        tbl.querySelectorAll(`tbody td[data-col-key="${CSS.escape(ck)}"]`).forEach((td) => {
          const w = measure(td.innerText || td.textContent || "") + 28;
          if (w > maxPx) maxPx = w;
        });
        const finalW = Math.max(66, Math.min(380, Math.round(maxPx)));
        st.colWidths[ck] = finalW;
        const colEl = tbl.querySelector(`colgroup col[data-col-key="${CSS.escape(ck)}"]`);
        if (colEl) colEl.style.width = Math.round(finalW * scale) + "px";
      });

      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
      applyExcelViewAndFreeze(sec);
      showToast(keys.length > 1 ? `Auto-fitted ${keys.length} columns` : "Column auto-fitted");
    }

    // Column Right-Edge Drag-to-Resize (Single, Multi-Selected, or Whole Sheet!)
    tbl.querySelectorAll(".col-resize-handle").forEach((handle) => {
      handle.addEventListener("click", (e) => e.stopPropagation());

      handle.addEventListener("dblclick", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const ck = handle.dataset.resizeCol;
        const targets = excelSel.allSelected
          ? visCols.map((v) => v.colKey)
          : (excelSel.cols.size > 1 && excelSel.cols.has(ck) ? Array.from(excelSel.cols) : [ck]);
        autoFitColumns(targets);
      });

      handle.addEventListener("mousedown", (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();

        const ck = handle.dataset.resizeCol;
        const colEl = tbl.querySelector(`colgroup col[data-col-key="${CSS.escape(ck)}"]`);
        const thEl = handle.parentElement;
        const startWidth = colEl
          ? (parseInt(colEl.style.width, 10) || thEl.getBoundingClientRect().width)
          : thEl.getBoundingClientRect().width;
        const startX = e.clientX;
        const targetKeys = excelSel.allSelected
          ? visCols.map((v) => v.colKey)
          : (excelSel.cols.size > 1 && excelSel.cols.has(ck) ? Array.from(excelSel.cols) : [ck]);
        const targetColEls = targetKeys
          .map((k) => ({ key: k, el: tbl.querySelector(`colgroup col[data-col-key="${CSS.escape(k)}"]`) }))
          .filter((x) => x.el);

        handle.classList.add("resizing");
        document.body.classList.add("excel-is-resizing");

        const badge = document.createElement("div");
        badge.className = "excel-resize-badge";
        badge.textContent = targetKeys.length > 1
          ? `${targetKeys.length} cols: ${Math.round(startWidth)}px`
          : `Width: ${Math.round(startWidth)}px`;
        badge.style.left = Math.min(window.innerWidth - 150, e.clientX + 12) + "px";
        badge.style.top = Math.max(12, e.clientY - 34) + "px";
        document.body.appendChild(badge);

        let latestWidth = Math.round(startWidth);

        const onMove = (ev) => {
          const dx = ev.clientX - startX;
          latestWidth = Math.max(46, Math.min(650, Math.round(startWidth + dx)));
          targetColEls.forEach((item) => {
            item.el.style.width = latestWidth + "px";
          });
          badge.textContent = targetKeys.length > 1
            ? `${targetKeys.length} cols: ${latestWidth}px`
            : `Width: ${latestWidth}px`;
          badge.style.left = Math.min(window.innerWidth - 150, ev.clientX + 12) + "px";
          badge.style.top = Math.max(12, ev.clientY - 34) + "px";
        };

        const onUp = () => {
          window.removeEventListener("mousemove", onMove);
          window.removeEventListener("mouseup", onUp);
          handle.classList.remove("resizing");
          document.body.classList.remove("excel-is-resizing");
          badge.remove();

          const st = getSheetStyle(sec);
          const scale = (Number(st.zoom) || 100) / 100;
          const unscaledW = Math.max(46, Math.min(650, Math.round(latestWidth / scale)));
          targetKeys.forEach((k) => { st.colWidths[k] = unscaledW; });
          saveJSON(STORAGE_KEY_SECTIONS, state.sections);
          syncWorkspaceToCloud();
          applyExcelViewAndFreeze(sec);
        };

        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", onUp);
      });
    });

    const ribAutoFit = document.getElementById("ribbonAutoFitBtn");
    if (ribAutoFit) {
      ribAutoFit.addEventListener("click", () => {
        const targets = excelSel.cols.size > 0
          ? Array.from(excelSel.cols)
          : visCols.map((v) => v.colKey);
        autoFitColumns(targets);
      });
    }

    // Ribbon Formatting Controls
    const fontSel = document.getElementById("ribbonFontFamily");
    if (fontSel) {
      fontSel.addEventListener("change", (e) => {
        const st = getSheetStyle(sec);
        st.fontFamily = e.target.value;
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        renderPreservingTableScroll(null);
      });
    }

    const sizeSel = document.getElementById("ribbonFontSize");
    if (sizeSel) {
      sizeSel.addEventListener("change", (e) => {
        const st = getSheetStyle(sec);
        st.fontSize = Number(e.target.value) || 13;
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        renderPreservingTableScroll(null);
      });
    }

    document.querySelectorAll("[data-fmt-toggle]").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => e.preventDefault());
      btn.addEventListener("click", () => {
        const prop = btn.dataset.fmtToggle;
        applyExcelFormatChange(sec, (prev) => ({ ...prev, [prop]: !prev[prop] }));
      });
    });

    document.querySelectorAll("[data-quick-fill]").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => e.preventDefault());
      btn.addEventListener("click", () => {
        const color = btn.dataset.quickFill;
        applyExcelFormatChange(sec, (prev) => {
          const next = { ...prev };
          if (color) next.bg = color;
          else delete next.bg;
          return next;
        });
      });
    });

    const fillPicker = document.getElementById("ribbonFillColor");
    if (fillPicker) {
      fillPicker.addEventListener("change", (e) => {
        const color = e.target.value;
        applyExcelFormatChange(sec, (prev) => ({ ...prev, bg: color }));
      });
    }

    const textPicker = document.getElementById("ribbonTextColor");
    if (textPicker) {
      textPicker.addEventListener("change", (e) => {
        const color = e.target.value;
        applyExcelFormatChange(sec, (prev) => ({ ...prev, color }));
      });
    }

    document.querySelectorAll("[data-fmt-align]").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => e.preventDefault());
      btn.addEventListener("click", () => {
        const align = btn.dataset.fmtAlign;
        applyExcelFormatChange(sec, (prev) => ({ ...prev, align }));
      });
    });

    const ribAddCol = document.getElementById("ribbonAddColBtn");
    if (ribAddCol) ribAddCol.addEventListener("click", () => openAddColModal(sec.key));

    const ribAddRow = document.getElementById("ribbonAddRowBtn");
    if (ribAddRow) ribAddRow.addEventListener("click", () => addQuickBlankRow(sec, 1));

    const ribDelCols = document.getElementById("ribbonDelColsBtn");
    if (ribDelCols) ribDelCols.addEventListener("click", () => deleteSelectedExcelColumns(sec));

    const ribDelRows = document.getElementById("ribbonDelRowsBtn");
    if (ribDelRows) ribDelRows.addEventListener("click", () => deleteSelectedExcelRows(sec));

    const ribClear = document.getElementById("ribbonClearCellsBtn");
    if (ribClear) ribClear.addEventListener("click", () => clearSelectedExcelValues(sec));

    const ribRestore = document.getElementById("ribbonRestoreColsBtn");
    if (ribRestore) {
      ribRestore.addEventListener("click", () => {
        sec.hiddenCols = [];
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        showToast("Restored all hidden columns");
        renderPreservingTableScroll(null);
      });
    }

    // Formula bar direct edit
    const fxInput = document.getElementById("excelFormulaInput");
    if (fxInput) {
      fxInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && excelSel.activeCell) {
          e.preventDefault();
          const rec = state.records.find((r) => r.id === excelSel.activeCell.recId);
          if (rec && setRecordCellRawValue(rec, excelSel.activeCell.colKey, fxInput.value, sec)) {
            saveJSON(STORAGE_KEY_RECORDS, state.records);
            syncRecordToCloud(rec);
            showToast("Saved");
            renderPreservingTableScroll(null);
          }
        }
      });
    }

    refreshExcelSelectionUI(sec);
  }

  // Recompute sticky freeze coordinates on window resize
  window.addEventListener("resize", () => {
    if (state.view && state.view !== "home") {
      const sec = getSection(state.view);
      if (sec) applyExcelViewAndFreeze(sec);
    }
  });

  // Stop column/row drag on global mouseup & support Delete/Escape keys
  window.addEventListener("mouseup", () => {
    excelSel.draggingCols = false;
    excelSel.draggingRows = false;
  });

  document.addEventListener("keydown", (e) => {
    const tag = (document.activeElement && document.activeElement.tagName) || "";
    if (e.key === "Escape" && state.fullScreenSheet) {
      state.fullScreenSheet = false;
      renderPreservingTableScroll(null);
      return;
    }
    if (isViewerMode()) return;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (state.view === "home") return;
    const sec = getSection(state.view);
    if (!sec) return;
    if (e.key === "Delete" || e.key === "Backspace") {
      if (excelSel.cols.size > 0) {
        e.preventDefault();
        deleteSelectedExcelColumns(sec);
      } else if (excelSel.rows.size > 0) {
        e.preventDefault();
        deleteSelectedExcelRows(sec);
      }
    } else if (e.key === "Escape" && (excelSel.allSelected || excelSel.cols.size > 0 || excelSel.rows.size > 0 || excelSel.activeCell)) {
      excelSel.allSelected = false;
      excelSel.cols.clear();
      excelSel.rows.clear();
      excelSel.activeCell = null;
      refreshExcelSelectionUI(sec);
    }
  });

  function bindDetailEvents(sec) {
    bindExcelRibbonAndSelectionEvents(sec);
    const extraCols = getExtraCols(sec);
    const searchInput = document.getElementById("tableSearch");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.search = e.target.value;
        render();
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

    const addRowBtn = document.getElementById("sheetAddRowBtn");
    if (addRowBtn) addRowBtn.addEventListener("click", () => addQuickBlankRow(sec, 1));

    const addColBtn = document.getElementById("sheetAddColBtn");
    if (addColBtn) addColBtn.addEventListener("click", () => openAddColModal(sec.key));

    document.querySelectorAll("[data-add-rows]").forEach((btn) => {
      btn.addEventListener("click", () => addQuickBlankRow(sec, Number(btn.dataset.addRows) || 1));
    });
    document.querySelectorAll("[data-open-add-col]").forEach((btn) => {
      btn.addEventListener("click", () => openAddColModal(sec.key));
    });

    const headerQuickAddCol = document.getElementById("headerQuickAddCol");
    if (headerQuickAddCol) headerQuickAddCol.addEventListener("click", () => openAddColModal(sec.key));

    const headerAddColBtn2 = document.getElementById("headerAddColBtn2");
    if (headerAddColBtn2) headerAddColBtn2.addEventListener("click", () => openAddColModal(sec.key));

    const editIvBannerBtn = document.getElementById("editIvBannerBtn");
    if (editIvBannerBtn) {
      editIvBannerBtn.addEventListener("click", () => {
        if (isViewerMode()) return;
        const curTitle = sec.bannerTitle || "VISAs Aljubail Office 5 - تأشيرات مكتب الجبيل 5";
        const nextTitle = prompt("Edit sheet top banner title:", curTitle);
        if (nextTitle === null) return;
        const trimmed = nextTitle.trim().slice(0, 140);
        if (!trimmed) return;
        sec.bannerTitle = trimmed;
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        showToast("Sheet title updated");
        renderPreservingTableScroll(null);
      });
    }

    document.querySelectorAll("[data-rename-iv-col]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (isViewerMode()) return;
        const colKey = btn.dataset.renameIvCol;
        const curLabel = btn.dataset.curLabel || "";
        const nextName = prompt("Rename column header:", curLabel);
        if (nextName === null) return;
        const trimmed = nextName.trim().slice(0, 60);
        if (!trimmed || trimmed === curLabel) return;
        if (!sec.ivLabels || typeof sec.ivLabels !== "object") sec.ivLabels = {};
        sec.ivLabels[colKey] = trimmed;
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        showToast(`Renamed column to "${trimmed}"`);
        renderPreservingTableScroll(null);
      });
    });

    document.querySelectorAll("[data-iv-payment]").forEach((sel) => {
      sel.addEventListener("change", (e) => {
        if (isViewerMode()) return;
        const rec = state.records.find((r) => r.id === sel.dataset.ivPayment);
        const colKey = sel.dataset.ivCol;
        if (!rec || !colKey) return;
        if (!rec.extra || typeof rec.extra !== "object") rec.extra = {};
        const val = e.target.value;
        if (val) rec.extra[colKey] = val;
        else delete rec.extra[colKey];
        if (colKey === "afterWakalahPayment") {
          const lower = val.toLowerCase();
          if (lower.includes("full") || lower.includes("بالكامل")) {
            rec.paid = Number(rec.cost) || 0;
          } else if (lower.includes("unpaid") || lower.includes("غير مدفوع")) {
            rec.paid = 0;
          }
        }
        saveJSON(STORAGE_KEY_RECORDS, state.records);
        syncRecordToCloud(rec);
        showToast("Payment updated");
        renderPreservingTableScroll(null);
      });
    });

    document.querySelectorAll("[data-iv-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (isViewerMode()) return;
        const rec = state.records.find((r) => r.id === btn.dataset.ivToggle);
        const colKey = btn.dataset.ivCol;
        if (!rec || !colKey) return;
        if (!rec.extra || typeof rec.extra !== "object") rec.extra = {};
        const curVal = rec.extra[colKey];
        const isNowOn = !(curVal === true || curVal === "1" || curVal === "✓" || String(curVal || "").toLowerCase() === "yes");
        if (isNowOn) rec.extra[colKey] = "1";
        else delete rec.extra[colKey];
        saveJSON(STORAGE_KEY_RECORDS, state.records);
        syncRecordToCloud(rec);
        renderPreservingTableScroll(null);
      });
    });

    document.querySelectorAll("[data-rename-col]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (isViewerMode()) return;
        const col = extraCols.find((c) => c.id === btn.dataset.renameCol);
        if (!col) return;
        const nextName = prompt("Rename column header:", col.label);
        if (nextName === null) return;
        const trimmed = nextName.trim().slice(0, 60);
        if (!trimmed || trimmed === col.label) return;
        col.label = trimmed;
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        showToast(`Renamed column to "${trimmed}"`);
        renderPreservingTableScroll(null);
      });
    });

    document.querySelectorAll("[data-rename-builtin]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (isViewerMode()) return;
        const prop = btn.dataset.renameBuiltin;
        const curLabel = btn.dataset.curLabel || "";
        const nextName = prompt("Rename column header:", curLabel);
        if (nextName === null) return;
        const trimmed = nextName.trim().slice(0, 60);
        if (!trimmed || trimmed === curLabel) return;
        sec[prop] = trimmed;
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        showToast(`Renamed column to "${trimmed}"`);
        renderPreservingTableScroll(null);
      });
    });

    document.querySelectorAll("[data-del-col]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (isViewerMode()) return;
        const colId = btn.dataset.delCol;
        const col = extraCols.find((c) => c.id === colId);
        if (!col) return;
        if (!confirm(`Delete column "${col.label}" from ${sec.label}?`)) return;
        sec.extraColumns = extraCols.filter((c) => c.id !== colId);
        if (state.sortField === "extra:" + colId) state.sortField = "date";
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        showToast(`Deleted column "${col.label}"`);
        renderPreservingTableScroll(null);
      });
    });

    const addBtn = document.getElementById("sheetAddBtn");
    if (addBtn) addBtn.addEventListener("click", () => openRecordModal(sec.key));

    const sheetImportBtn = document.getElementById("sheetImportBtn");
    if (sheetImportBtn) sheetImportBtn.addEventListener("click", () => openImportModal(sec.key));

    const customizeBtn = document.getElementById("customizeColsBtn");
    if (customizeBtn) customizeBtn.addEventListener("click", () => openSectionModal(sec.key));

    const copyTblBtn = document.getElementById("copySectionTableBtn");
    if (copyTblBtn) {
      copyTblBtn.addEventListener("click", () => {
        const cur = state.config.currency || "SAR";
        const q = state.search.trim().toLowerCase();
        const list = sortRecords(
          getYearRecords().filter((r) => {
            if (r.section !== sec.key) return false;
            if (state.statusFilter !== "all" && r.status !== state.statusFilter) return false;
            if (!q) return true;
            if (
              (r.name || "").toLowerCase().includes(q) ||
              (r.docNo || "").toLowerCase().includes(q) ||
              (r.type || "").toLowerCase().includes(q) ||
              (r.notes || "").toLowerCase().includes(q) ||
              (r.date || "").toLowerCase().includes(q)
            ) return true;
            if (r.extra && typeof r.extra === "object") {
              return Object.values(r.extra).some((v) => String(v == null ? "" : v).toLowerCase().includes(q));
            }
            return false;
          })
        );
        const st = calcStats(list);
        if (isIssueVisaSheet(sec)) {
          const header = [
            ...ISSUE_VISA_BASE_COLS.map((c) => getIvColLabel(sec, c)),
            ...extraCols.map((c) => c.label),
          ].join("\t");
          const rows = list.map((r) => {
            const ex = (r.extra && typeof r.extra === "object") ? r.extra : {};
            const baseVals = ISSUE_VISA_BASE_COLS.map((c) => {
              const v = getIvCellValue(r, c);
              if (c.kind === "tick" || c.kind === "check") return (v === "1" || v === true || v === "✓") ? "✓" : "";
              return v;
            });
            return [...baseVals, ...extraCols.map((c) => (ex[c.id] != null ? ex[c.id] : ""))].join("\t");
          });
          copyToClipboard([header, ...rows].join("\n"), `Copied ${sec.label} table (${list.length} rows, ${ISSUE_VISA_BASE_COLS.length + extraCols.length} cols)`);
          return;
        }
        const header = [
          "Date", sec.nameLabel, sec.docLabel, sec.typeLabel, "Status",
          `${sec.costLabel} (${cur})`, `Paid (${cur})`, `Due (${cur})`, sec.notesLabel,
          ...extraCols.map((c) => c.label),
        ].join("\t");
        const rows = list.map((r) => {
          const due = Math.max(0, (Number(r.cost) || 0) - (Number(r.paid) || 0));
          const ex = (r.extra && typeof r.extra === "object") ? r.extra : {};
          return [
            r.date, r.name, r.docNo, r.type, r.status, r.cost, r.paid, due, r.notes,
            ...extraCols.map((c) => (ex[c.id] != null ? ex[c.id] : "")),
          ].join("\t");
        });
        const total = [
          "Total", `${st.count} Entries`, "", "", "", st.cost, st.paid, st.due, "",
          ...extraCols.map((c) => c.type === "number" ? list.reduce((acc, r) => acc + (Number(r.extra && r.extra[c.id]) || 0), 0) : ""),
        ].join("\t");
        copyToClipboard([header, ...rows, total].join("\n"), `Copied ${sec.label} table (${list.length} rows, ${BUILTIN_DATA_COLS + extraCols.length} cols)`);
      });
    }

    document.querySelectorAll("[data-copy-row]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rec = state.records.find((r) => r.id === btn.dataset.copyRow);
        if (!rec) return;
        if (isIssueVisaSheet(sec)) {
          const ex = (rec.extra && typeof rec.extra === "object") ? rec.extra : {};
          const lines = ISSUE_VISA_BASE_COLS.map((c) => {
            const v = getIvCellValue(rec, c);
            if (c.kind === "tick" || c.kind === "check") {
              return (v === "1" || v === true || v === "✓") ? `${getIvColLabel(sec, c)}: ✓` : null;
            }
            return v != null && String(v).trim() !== "" ? `${getIvColLabel(sec, c)}: ${v}` : null;
          }).filter(Boolean);
          extraCols.forEach((c) => {
            if (ex[c.id] != null && String(ex[c.id]).trim() !== "") lines.push(`${c.label}: ${ex[c.id]}`);
          });
          copyToClipboard(lines.join("\n"), `Copied "${rec.name}" details`);
          return;
        }
        const due = Math.max(0, (Number(rec.cost) || 0) - (Number(rec.paid) || 0));
        const ex = (rec.extra && typeof rec.extra === "object") ? rec.extra : {};
        const extraLines = extraCols
          .filter((c) => ex[c.id] != null && String(ex[c.id]).trim() !== "")
          .map((c) => `${c.label}: ${ex[c.id]}`);
        const text = [
          `${sec.label}: ${rec.name}`,
          rec.docNo ? `${sec.docLabel}: ${rec.docNo}` : null,
          rec.type ? `${sec.typeLabel}: ${rec.type}` : null,
          `Date: ${rec.date} | Status: ${rec.status}`,
          `${sec.costLabel}: ${fmtMoney(rec.cost)} | Paid: ${fmtMoney(rec.paid)} | Due: ${fmtMoney(due)}`,
          rec.notes ? `Notes: ${rec.notes}` : null,
          ...extraLines,
        ].filter(Boolean).join("\n");
        copyToClipboard(text, `Copied "${rec.name}" details`);
      });
    });

    const exportBtn = document.getElementById("exportSectionCsvBtn");
    if (exportBtn) exportBtn.addEventListener("click", () => exportCSV(sec.key));

    const printBtn = document.getElementById("printSheetBtn");
    if (printBtn) printBtn.addEventListener("click", () => window.print());

    document.querySelectorAll("th.sortable").forEach((th) => {
      th.addEventListener("click", (e) => {
        if (e.target.closest("button") || e.target.closest(".col-resize-handle")) return;
        const field = th.dataset.sort;
        if (state.sortField === field) {
          state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
        } else {
          state.sortField = field;
          state.sortDir = "asc";
        }
        renderPreservingTableScroll(null);
      });
    });

    // Click any cell to inline-edit just like Excel!
    document.querySelectorAll("td.editable-cell").forEach((td) => {
      td.addEventListener("click", () => startInlineCellEdit(td, sec));
    });

    // Click any blank Excel grid row to instantly insert a new editable row!
    document.querySelectorAll("tr[data-quick-add-row]").forEach((tr) => {
      tr.addEventListener("click", () => addQuickBlankRow(sec));
    });

    document.querySelectorAll("[data-inline-status]").forEach((sel) => {
      sel.addEventListener("change", (e) => {
        const rec = state.records.find((r) => r.id === sel.dataset.inlineStatus);
        if (rec) {
          rec.status = e.target.value;
          saveJSON(STORAGE_KEY_RECORDS, state.records);
          syncRecordToCloud(rec);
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
          const s = getSection(rec.section);
          if (s && s.statuses.length) rec.status = s.statuses[0];
          saveJSON(STORAGE_KEY_RECORDS, state.records);
          syncRecordToCloud(rec);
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
        if (rec && confirm(`Delete "${rec.name}" from ${sec.label}?`)) {
          state.records = state.records.filter((r) => r.id !== rec.id);
          saveJSON(STORAGE_KEY_RECORDS, state.records);
          deleteRecordFromCloud(rec.id);
          showToast(`Deleted "${rec.name}"`);
          render();
        }
      });
    });

    document.querySelectorAll("[data-jump]").forEach((el) => {
      el.addEventListener("click", () => switchView(el.dataset.jump));
    });
  }

  // ==================== ADD / EDIT RECORD MODAL ====================
  const recordModal = document.getElementById("recordModal");
  const fSection = document.getElementById("fSection");
  const fDate = document.getElementById("fDate");
  const fName = document.getElementById("fName");
  const fDocNo = document.getElementById("fDocNo");
  const fType = document.getElementById("fType");
  const fTypeList = document.getElementById("fTypeList");
  const fStatus = document.getElementById("fStatus");
  const fCost = document.getElementById("fCost");
  const fPaid = document.getElementById("fPaid");
  const fNotes = document.getElementById("fNotes");
  const editRecordId = document.getElementById("editRecordId");

  function syncModalFieldsForSection(sectionKey, selectedType, selectedStatus, existingExtra) {
    const sec = getSection(sectionKey) || state.sections[0];
    if (!sec) return;
    const cur = state.config.currency || "SAR";
    document.getElementById("lblName").textContent = sec.nameLabel || "Name";
    document.getElementById("lblDocNo").textContent = sec.docLabel || "ID / Ref No.";
    document.getElementById("lblType").textContent = sec.typeLabel || "Category";
    document.getElementById("lblCost").textContent = `${sec.costLabel || "Total"} (${cur})`;
    document.getElementById("lblNotes").textContent = sec.notesLabel || "Notes";

    fTypeList.innerHTML = sec.types.map((t) => `<option value="${escapeHtml(t)}"></option>`).join("");
    if (selectedType !== undefined) fType.value = selectedType || (sec.types[0] || "");

    const statusOpts = selectedStatus && !sec.statuses.includes(selectedStatus)
      ? [selectedStatus, ...sec.statuses]
      : sec.statuses;
    fStatus.innerHTML = statusOpts
      .map((s) => `<option value="${escapeHtml(s)}" ${s === selectedStatus ? "selected" : ""}>${escapeHtml(s)}</option>`)
      .join("");

    const extraWrap = document.getElementById("fExtraColumnsWrap");
    if (extraWrap) {
      const extraCols = getExtraCols(sec);
      const ivExtraBase = isIssueVisaSheet(sec)
        ? ISSUE_VISA_BASE_COLS.filter((c) => c.storage === "extra").map((c) => ({
            id: c.key,
            label: getIvColLabel(sec, c),
            type: c.kind === "date" ? "date" : (c.kind === "tick" || c.kind === "check") ? "text" : "text",
            hint: (c.kind === "tick" || c.kind === "check") ? "1 = Checked, blank = Unchecked" : (c.kind === "payment" ? "e.g., Fully Paid - مدفوع بالكامل" : "Optional"),
          }))
        : [];
      const modalExtraFields = [...ivExtraBase, ...extraCols.map((c) => ({ id: c.id, label: c.label, type: c.type || "text", hint: "Optional" }))];
      if (!modalExtraFields.length) {
        extraWrap.innerHTML = "";
        extraWrap.classList.add("hidden");
      } else {
        const ex = (existingExtra && typeof existingExtra === "object") ? existingExtra : {};
        extraWrap.classList.remove("hidden");
        extraWrap.innerHTML =
          `<div class="form-section-divider span-2">${isIssueVisaSheet(sec) ? "Issue Visa Columns" : "Extra Columns"} (${modalExtraFields.length})</div>` +
          modalExtraFields
            .map((col) => {
              const val = ex[col.id] != null ? String(ex[col.id]) : "";
              const inputType = col.type === "number" ? "number" : col.type === "date" ? "date" : "text";
              const stepAttr = col.type === "number" ? `step="any"` : "";
              return `
                <div class="form-field">
                  <label for="fExtra_${escapeHtml(col.id)}">${escapeHtml(col.label)}</label>
                  <input type="${inputType}" ${stepAttr} id="fExtra_${escapeHtml(col.id)}" data-modal-extra="${escapeHtml(col.id)}" data-extra-type="${escapeHtml(col.type || "text")}" value="${escapeHtml(val)}" placeholder="${escapeHtml(col.hint || "Optional")}" />
                </div>
              `;
            })
            .join("");
      }
    }
  }

  function updateDuePreview() {
    const cost = Number(fCost.value) || 0;
    const paid = Number(fPaid.value) || 0;
    const due = Math.max(0, cost - paid);
    const el = document.getElementById("liveDuePreview");
    el.textContent = fmtMoney(due);
    el.classList.toggle("settled", due === 0 && cost > 0);
  }

  function openRecordModal(defaultSection, existingRecord) {
    if (isViewerMode()) return;
    if (!state.sections.length) {
      showToast("Add a sidebar button first!");
      openSectionModal(null);
      return;
    }

    fSection.innerHTML = state.sections
      .map((s) => `<option value="${escapeHtml(s.key)}">${escapeHtml(s.label)}</option>`)
      .join("");

    const secKey = existingRecord
      ? existingRecord.section
      : (getSection(defaultSection) ? defaultSection : state.sections[0].key);
    fSection.value = secKey;
    const sec = getSection(secKey);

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
      syncModalFieldsForSection(secKey, existingRecord.type, existingRecord.status, existingRecord.extra);
    } else {
      document.getElementById("modalTitle").textContent = `Add ${sec.label} Entry`;
      document.getElementById("saveRecordBtn").textContent = "Save Entry";
      editRecordId.value = "";
      fDate.value = todayISO();
      fName.value = "";
      fDocNo.value = "";
      fCost.value = "";
      fPaid.value = "";
      fNotes.value = "";
      syncModalFieldsForSection(secKey, sec.types[0] || "", sec.statuses[0] || "Pending", {});
    }

    updateDuePreview();
    recordModal.classList.remove("hidden");
    setTimeout(() => fName.focus(), 50);
  }

  function closeRecordModal() { recordModal.classList.add("hidden"); }

  fSection.addEventListener("change", () => {
    const sec = getSection(fSection.value);
    syncModalFieldsForSection(fSection.value, sec ? (sec.types[0] || "") : "", sec ? (sec.statuses[0] || "") : "");
    if (!editRecordId.value && sec) {
      document.getElementById("modalTitle").textContent = `Add ${sec.label} Entry`;
    }
  });
  fCost.addEventListener("input", updateDuePreview);
  fPaid.addEventListener("input", updateDuePreview);

  document.getElementById("recordForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const extraObj = {};
    document.querySelectorAll("[data-modal-extra]").forEach((inp) => {
      const colId = inp.dataset.modalExtra;
      const colType = inp.dataset.extraType || "text";
      const raw = inp.value;
      if (colType === "number") {
        if (String(raw).trim() !== "") extraObj[colId] = Number(raw) || 0;
      } else {
        const trimmed = String(raw || "").trim();
        if (trimmed) extraObj[colId] = trimmed;
      }
    });

    const payload = {
      id: editRecordId.value || "rec-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      section: fSection.value,
      date: fDate.value || todayISO(),
      name: fName.value.trim(),
      docNo: fDocNo.value.trim(),
      type: fType.value.trim(),
      status: fStatus.value,
      cost: Math.max(0, Number(fCost.value) || 0),
      paid: Math.max(0, Number(fPaid.value) || 0),
      notes: fNotes.value.trim(),
      extra: extraObj,
    };

    if (!payload.name) return;

    if (editRecordId.value) {
      const idx = state.records.findIndex((r) => r.id === editRecordId.value);
      if (idx !== -1) state.records[idx] = payload;
      showToast("Entry updated");
    } else {
      state.records.unshift(payload);
      const sec = getSection(payload.section);
      showToast(`Added to ${sec ? sec.label : payload.section}`);
    }

    if (state.year !== "all" && !payload.date.startsWith(state.year)) {
      state.year = "all";
      document.getElementById("yearFilter").value = "all";
    }

    saveJSON(STORAGE_KEY_RECORDS, state.records);
    syncRecordToCloud(payload);
    closeRecordModal();
    if (state.view !== "home" && state.view !== payload.section) {
      switchView(payload.section);
    } else {
      render();
    }
  });

  // ==================== ADD / EDIT SIDEBAR BUTTON (SECTION) MODAL ====================
  const sectionModal = document.getElementById("sectionModal");
  const editSectionKey = document.getElementById("editSectionKey");
  const sLabel = document.getElementById("sLabel");
  const sTitle = document.getElementById("sTitle");
  const sSubtitle = document.getElementById("sSubtitle");
  const sNameCol = document.getElementById("sNameCol");
  const sDocCol = document.getElementById("sDocCol");
  const sTypeCol = document.getElementById("sTypeCol");
  const sCostCol = document.getElementById("sCostCol");
  const sNotesCol = document.getElementById("sNotesCol");
  const sKpiLabel = document.getElementById("sKpiLabel");
  const sTypes = document.getElementById("sTypes");
  const sStatuses = document.getElementById("sStatuses");
  const deleteSectionBtn = document.getElementById("deleteSectionBtn");
  let chosenIcon = "money";

  function renderIconPicker(selected) {
    chosenIcon = selected || "money";
    const picker = document.getElementById("iconPicker");
    picker.innerHTML = PICKABLE_ICONS.map((ik) => `
      <button type="button" class="icon-choice ${ik === chosenIcon ? "selected" : ""}" data-pick-icon="${ik}" title="${ik}">
        ${ICONS[ik]}
      </button>
    `).join("");

    picker.querySelectorAll("[data-pick-icon]").forEach((btn) => {
      btn.addEventListener("click", () => {
        chosenIcon = btn.dataset.pickIcon;
        picker.querySelectorAll(".icon-choice").forEach((b) => b.classList.toggle("selected", b === btn));
      });
    });
  }

  function openSectionModal(secKey) {
    if (isViewerMode()) return;
    const existing = secKey ? getSection(secKey) : null;
    if (existing) {
      document.getElementById("sectionModalTitle").textContent = `Edit "${existing.label}" Button & Page`;
      document.getElementById("saveSectionBtn").textContent = "Save Changes";
      editSectionKey.value = existing.key;
      sLabel.value = existing.label || "";
      sTitle.value = existing.title || "";
      sSubtitle.value = existing.subtitle || "";
      sNameCol.value = existing.nameLabel || "Employee Name";
      sDocCol.value = existing.docLabel || "Iqama / ID No.";
      sTypeCol.value = existing.typeLabel || "Category";
      sCostCol.value = existing.costLabel || "Total Amount";
      sNotesCol.value = existing.notesLabel || "Notes";
      sKpiLabel.value = existing.kpiLabel || "";
      sTypes.value = (existing.types || []).join(", ");
      sStatuses.value = (existing.statuses || []).join(", ");
      renderIconPicker(existing.icon || "document");
      deleteSectionBtn.classList.toggle("hidden", state.sections.length <= 1);
    } else {
      document.getElementById("sectionModalTitle").textContent = "Add New Sidebar Button";
      document.getElementById("saveSectionBtn").textContent = "Create Button";
      editSectionKey.value = "";
      sLabel.value = "";
      sTitle.value = "";
      sSubtitle.value = "";
      sNameCol.value = "Employee Name";
      sDocCol.value = "Iqama / Ref No.";
      sTypeCol.value = "Category";
      sCostCol.value = "Total Amount";
      sNotesCol.value = "Notes";
      sKpiLabel.value = "";
      sTypes.value = "General, Advance, Monthly, Other";
      sStatuses.value = "Completed, Processing, Pending, Cancelled";
      renderIconPicker("money");
      deleteSectionBtn.classList.add("hidden");
    }

    sectionModal.classList.remove("hidden");
    setTimeout(() => sLabel.focus(), 50);
  }

  function closeSectionModal() { sectionModal.classList.add("hidden"); }

  function parseCsvList(str, fallback) {
    const arr = String(str || "")
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
    return arr.length ? arr : fallback;
  }

  document.getElementById("sectionForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const label = sLabel.value.trim();
    if (!label) return;

    const existingKey = editSectionKey.value;
    const prevSec = existingKey ? getSection(existingKey) : null;
    const secData = {
      key: existingKey || slugify(label),
      label,
      icon: chosenIcon || "document",
      title: sTitle.value.trim() || `${label} View`,
      subtitle: sSubtitle.value.trim() || `Track ${label} accounts, payments, and pending dues`,
      kpiLabel: sKpiLabel.value.trim() || `Total ${label} Amount`,
      trackerTitle: `${label} Tracker`,
      nameLabel: sNameCol.value.trim() || "Employee Name",
      docLabel: sDocCol.value.trim() || "Iqama / Ref No.",
      typeLabel: sTypeCol.value.trim() || "Category",
      costLabel: sCostCol.value.trim() || "Total Amount",
      notesLabel: sNotesCol.value.trim() || "Notes",
      types: parseCsvList(sTypes.value, ["General", "Other"]),
      statuses: parseCsvList(sStatuses.value, ["Completed", "Processing", "Pending", "Cancelled"]),
      extraColumns: prevSec && Array.isArray(prevSec.extraColumns) ? prevSec.extraColumns : getDefaultExtraColumnsForSection(existingKey || slugify(label)),
      ...(prevSec && prevSec.bannerTitle ? { bannerTitle: prevSec.bannerTitle } : {}),
      ...(prevSec && prevSec.ivLabels ? { ivLabels: prevSec.ivLabels } : {}),
      ...(prevSec && Array.isArray(prevSec.hiddenCols) ? { hiddenCols: prevSec.hiddenCols } : {}),
      ...(prevSec && prevSec.sheetStyle ? { sheetStyle: prevSec.sheetStyle } : {}),
    };

    if (existingKey) {
      const idx = state.sections.findIndex((s) => s.key === existingKey);
      if (idx !== -1) state.sections[idx] = secData;
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
      closeSectionModal();
      showToast(`Updated "${label}" button`);
      render();
    } else {
      state.sections.push(secData);
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
      closeSectionModal();
      showToast(`Added "${label}" button to sidebar!`);
      switchView(secData.key);
    }

    if (!manageModal.classList.contains("hidden")) renderManageButtonsList();
  });

  deleteSectionBtn.addEventListener("click", () => {
    const key = editSectionKey.value;
    const sec = getSection(key);
    if (!sec || state.sections.length <= 1) return;
    const recCount = state.records.filter((r) => r.section === key).length;
    const msg = recCount > 0
      ? `Delete "${sec.label}" button AND its ${recCount} records?`
      : `Delete "${sec.label}" button from the sidebar?`;
    if (confirm(msg)) {
      const removedIds = state.records.filter((r) => r.section === key).map((r) => r.id);
      state.sections = state.sections.filter((s) => s.key !== key);
      state.records = state.records.filter((r) => r.section !== key);
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      saveJSON(STORAGE_KEY_RECORDS, state.records);
      syncWorkspaceToCloud();
      deleteRecordsFromCloud(removedIds);
      closeSectionModal();
      if (state.view === key) state.view = "home";
      showToast(`Deleted "${sec.label}"`);
      render();
      if (!manageModal.classList.contains("hidden")) renderManageButtonsList();
    }
  });

  // ==================== MANAGE ALL BUTTONS MODAL ====================
  const manageModal = document.getElementById("manageModal");

  function renderManageButtonsList() {
    const listEl = document.getElementById("manageButtonsList");
    listEl.innerHTML = state.sections.map((sec, idx) => {
      const cnt = state.records.filter((r) => r.section === sec.key).length;
      return `
        <div class="manage-row">
          <div class="manage-row-info">
            <span class="manage-row-icon">${ICONS[sec.icon] || ICONS.document}</span>
            <div>
              <div class="manage-row-name">${escapeHtml(sec.label)}</div>
              <div class="manage-row-meta">${cnt} records • Columns: ${escapeHtml(sec.nameLabel)}, ${escapeHtml(sec.costLabel)}</div>
            </div>
          </div>
          <div class="manage-row-actions">
            <button class="row-btn" data-move-up="${idx}" ${idx === 0 ? "disabled" : ""} title="Move Up">↑</button>
            <button class="row-btn" data-move-down="${idx}" ${idx === state.sections.length - 1 ? "disabled" : ""} title="Move Down">↓</button>
            <button class="row-btn" data-manage-edit="${escapeHtml(sec.key)}" title="Edit button & columns">✎ Edit</button>
            ${
              state.sections.length > 1
                ? `<button class="row-btn del" data-manage-del="${escapeHtml(sec.key)}" title="Delete">🗑</button>`
                : ""
            }
          </div>
        </div>
      `;
    }).join("");

    listEl.querySelectorAll("[data-move-up]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.moveUp);
        if (i > 0) {
          [state.sections[i - 1], state.sections[i]] = [state.sections[i], state.sections[i - 1]];
          saveJSON(STORAGE_KEY_SECTIONS, state.sections);
          syncWorkspaceToCloud();
          renderManageButtonsList();
          render();
        }
      });
    });

    listEl.querySelectorAll("[data-move-down]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.moveDown);
        if (i < state.sections.length - 1) {
          [state.sections[i + 1], state.sections[i]] = [state.sections[i], state.sections[i + 1]];
          saveJSON(STORAGE_KEY_SECTIONS, state.sections);
          syncWorkspaceToCloud();
          renderManageButtonsList();
          render();
        }
      });
    });

    listEl.querySelectorAll("[data-manage-edit]").forEach((btn) => {
      btn.addEventListener("click", () => openSectionModal(btn.dataset.manageEdit));
    });

    listEl.querySelectorAll("[data-manage-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.manageDel;
        const sec = getSection(key);
        if (!sec || state.sections.length <= 1) return;
        const cnt = state.records.filter((r) => r.section === key).length;
        if (confirm(`Delete "${sec.label}"${cnt ? ` and its ${cnt} records` : ""}?`)) {
          const removedIds = state.records.filter((r) => r.section === key).map((r) => r.id);
          state.sections = state.sections.filter((s) => s.key !== key);
          state.records = state.records.filter((r) => r.section !== key);
          saveJSON(STORAGE_KEY_SECTIONS, state.sections);
          saveJSON(STORAGE_KEY_RECORDS, state.records);
          syncWorkspaceToCloud();
          deleteRecordsFromCloud(removedIds);
          if (state.view === key) state.view = "home";
          renderManageButtonsList();
          render();
          showToast(`Deleted "${sec.label}"`);
        }
      });
    });
  }

  function openManageModal() {
    if (isViewerMode()) return;
    renderManageButtonsList();
    manageModal.classList.remove("hidden");
  }

  // ==================== SHARE & VIEWER ACCESS MODAL (ADMIN ONLY) ====================
  const shareModal = document.getElementById("shareModal");

  function renderViewersList() {
    const listEl = document.getElementById("viewersList");
    document.getElementById("viewerCount").textContent = state.viewers.length;
    if (!state.viewers.length) {
      listEl.innerHTML = `<div class="backup-item" style="justify-content:center;color:var(--text-muted);font-size:13px;">No viewers added yet. Add a viewer above to generate a Read-Only link.</div>`;
      return;
    }

    listEl.innerHTML = state.viewers.map((v) => `
      <div class="manage-row">
        <div class="manage-row-info">
          <span class="manage-row-icon">👁</span>
          <div>
            <div class="manage-row-name">${escapeHtml(v.name)} <span class="pill pill-blue" style="font-size:10.5px;padding:2px 7px;margin-left:4px;">Viewer Only</span></div>
            <div class="manage-row-meta">${escapeHtml(v.contact || "Read-Only + Copy Access")} • Added ${escapeHtml(v.createdAt || "")}</div>
          </div>
        </div>
        <div class="manage-row-actions">
          <button class="btn btn-primary btn-sm" data-copy-viewer-link="${v.id}">🔗 Copy Link</button>
          <button class="btn btn-secondary btn-sm" data-preview-viewer="${v.id}" title="Open Viewer Preview in new tab">👁 Preview</button>
          <button class="row-btn del" data-del-viewer="${v.id}" title="Remove viewer">🗑</button>
        </div>
      </div>
    `).join("");

    listEl.querySelectorAll("[data-copy-viewer-link]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const v = state.viewers.find((x) => x.id === btn.dataset.copyViewerLink);
        if (!v) return;
        const url = await buildViewerShareUrl(v.name);
        copyToClipboard(url, `Copied Read-Only Viewer link for "${v.name}"!`);
      });
    });

    listEl.querySelectorAll("[data-preview-viewer]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const v = state.viewers.find((x) => x.id === btn.dataset.previewViewer);
        if (!v) return;
        const url = await buildViewerShareUrl(v.name);
        window.open(url, "_blank", "noopener");
      });
    });

    listEl.querySelectorAll("[data-del-viewer]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const v = state.viewers.find((x) => x.id === btn.dataset.delViewer);
        if (v && confirm(`Remove viewer "${v.name}" from your list?`)) {
          state.viewers = state.viewers.filter((x) => x.id !== v.id);
          saveJSON(STORAGE_KEY_VIEWERS, state.viewers);
          syncWorkspaceToCloud();
          renderViewersList();
          showToast(`Removed "${v.name}"`);
        }
      });
    });
  }

  function openShareModal() {
    if (isViewerMode()) return;
    document.getElementById("adminPinInput").value = state.adminPin || "";
    renderViewersList();
    shareModal.classList.remove("hidden");
  }

  document.getElementById("addViewerForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (isViewerMode()) return;
    const nameEl = document.getElementById("vName");
    const contactEl = document.getElementById("vContact");
    const name = nameEl.value.trim();
    if (!name) return;

    const viewer = {
      id: "vw-" + Date.now(),
      name,
      contact: contactEl.value.trim(),
      createdAt: todayISO(),
    };
    state.viewers.unshift(viewer);
    saveJSON(STORAGE_KEY_VIEWERS, state.viewers);
    syncWorkspaceToCloud();
    nameEl.value = "";
    contactEl.value = "";
    renderViewersList();

    const url = await buildViewerShareUrl(viewer.name);
    copyToClipboard(url, `Added "${viewer.name}" & copied their Read-Only link!`);
  });

  document.getElementById("savePinBtn").addEventListener("click", () => {
    if (isViewerMode()) return;
    const pin = document.getElementById("adminPinInput").value.trim();
    state.adminPin = pin;
    saveJSON(STORAGE_KEY_PIN, pin);
    syncWorkspaceToCloud();
    showToast(pin ? "Admin PIN saved" : "Admin PIN cleared");
  });

  document.getElementById("lockViewerModeBtn").addEventListener("click", () => {
    if (isViewerMode()) return;
    const typedPin = document.getElementById("adminPinInput").value.trim();
    if (typedPin !== state.adminPin) {
      state.adminPin = typedPin;
      saveJSON(STORAGE_KEY_PIN, typedPin);
      syncWorkspaceToCloud();
    }
    state.mode = "local-viewer";
    state.viewerName = "";
    saveJSON(STORAGE_KEY_LOCK, true);
    shareModal.classList.add("hidden");
    render();
    showToast("Switched to Read-Only Viewer Mode");
  });

  document.getElementById("unlockAdminBtn").addEventListener("click", () => {
    if (state.mode !== "local-viewer") return;
    if (state.adminPin) {
      const entered = prompt("Enter Admin PIN to unlock editing:");
      if (entered === null) return;
      if (entered.trim() !== state.adminPin) {
        alert("Incorrect Admin PIN.");
        return;
      }
    }
    state.mode = "admin";
    saveJSON(STORAGE_KEY_LOCK, false);
    render();
    showToast("Admin Mode unlocked");
  });

  document.getElementById("openShareModalBtn").addEventListener("click", openShareModal);
  document.getElementById("closeShareModal").addEventListener("click", () => shareModal.classList.add("hidden"));
  shareModal.addEventListener("click", (e) => { if (e.target === shareModal) shareModal.classList.add("hidden"); });

  // ==================== APP SETTINGS & BACKUP ====================
  const backupModal = document.getElementById("backupModal");

  function openSettingsModal() {
    if (isViewerMode()) return;
    document.getElementById("cfgAppName").value = state.config.appName || "";
    document.getElementById("cfgBrandLogo").value = state.config.brandLogo || "ZF";
    document.getElementById("cfgCurrency").value = state.config.currency || "SAR";
    document.getElementById("cfgHomeTitle").value = state.config.homeTitle || "Home View";
    document.getElementById("cfgHomeSubtitle").value = state.config.homeSubtitle || "";
    backupModal.classList.remove("hidden");
  }

  document.getElementById("appSettingsForm").addEventListener("submit", (e) => {
    e.preventDefault();
    state.config = {
      appName: document.getElementById("cfgAppName").value.trim() || "ZF Employee Accounting",
      brandLogo: document.getElementById("cfgBrandLogo").value.trim().toUpperCase() || "ZF",
      currency: document.getElementById("cfgCurrency").value.trim() || "SAR",
      homeTitle: document.getElementById("cfgHomeTitle").value.trim() || "Home View",
      homeSubtitle: document.getElementById("cfgHomeSubtitle").value.trim() || "Live overview across all sections",
    };
    saveJSON(STORAGE_KEY_CONFIG, state.config);
    syncWorkspaceToCloud();
    render();
    showToast("App settings saved");
  });

  function csvCell(val) {
    const s = String(val == null ? "" : val);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  function exportCSV(sectionKey) {
    const list = sectionKey
      ? getYearRecords().filter((r) => r.section === sectionKey)
      : getYearRecords();
    const cur = state.config.currency || "SAR";
    const targetSec = sectionKey ? getSection(sectionKey) : null;
    if (targetSec && isIssueVisaSheet(targetSec)) {
      const ivExtras = getExtraCols(targetSec);
      const headers = [
        ...ISSUE_VISA_BASE_COLS.map((c) => getIvColLabel(targetSec, c)),
        ...ivExtras.map((c) => c.label),
      ];
      const rows = list.map((r) => {
        const ex = (r.extra && typeof r.extra === "object") ? r.extra : {};
        const baseVals = ISSUE_VISA_BASE_COLS.map((c) => {
          const v = getIvCellValue(r, c);
          if (c.kind === "tick" || c.kind === "check") return (v === "1" || v === true || v === "✓") ? "Yes" : "";
          return v;
        });
        return [...baseVals, ...ivExtras.map((c) => (ex[c.id] != null ? ex[c.id] : ""))]
          .map(csvCell)
          .join(",");
      });
      const csvContent = "\uFEFF" + [headers.map(csvCell).join(","), ...rows].join("\r\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ZF_Issue_Visa_${todayISO()}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("Exported Issue Visa Excel CSV file");
      return;
    }
    let exportExtraCols = [];
    if (targetSec) {
      exportExtraCols = getExtraCols(targetSec);
    } else {
      const seen = new Set();
      state.sections.forEach((s) => {
        getExtraCols(s).forEach((c) => {
          if (!seen.has(c.id)) {
            seen.add(c.id);
            exportExtraCols.push(c);
          }
        });
      });
    }
    const headers = [
      "Section", "Date",
      targetSec ? (targetSec.nameLabel || "Name") : "Name",
      targetSec ? (targetSec.docLabel || "ID / Ref No.") : "ID / Ref No.",
      targetSec ? (targetSec.typeLabel || "Category / Type") : "Category / Type",
      "Status",
      `${targetSec ? (targetSec.costLabel || "Total") : "Total"} (${cur})`,
      `Paid (${cur})`, `Due (${cur})`,
      targetSec ? (targetSec.notesLabel || "Notes") : "Notes",
      ...exportExtraCols.map((c) => c.label),
    ];
    const rows = list.map((r) => {
      const due = Math.max(0, (Number(r.cost) || 0) - (Number(r.paid) || 0));
      const sec = getSection(r.section);
      const ex = (r.extra && typeof r.extra === "object") ? r.extra : {};
      return [
        sec ? sec.label : r.section, r.date, r.name, r.docNo, r.type, r.status, r.cost, r.paid, due, r.notes,
        ...exportExtraCols.map((c) => (ex[c.id] != null ? ex[c.id] : "")),
      ]
        .map(csvCell)
        .join(",");
    });

    const csvContent = "\uFEFF" + [headers.map(csvCell).join(","), ...rows].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ZF_Employee_Accounting_${sectionKey || "all"}_${todayISO()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Exported Excel CSV file");
  }

  function downloadJsonBackup() {
    if (isViewerMode()) return;
    const payload = {
      app: state.config.appName,
      version: 2,
      exportedAt: new Date().toISOString(),
      config: state.config,
      sections: state.sections,
      records: state.records,
      viewers: state.viewers,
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
    showToast("Full backup JSON downloaded");
  }

  // ==================== GLOBAL EVENT WIRING ====================
  document.getElementById("yearFilter").addEventListener("change", (e) => {
    state.year = e.target.value;
    render();
  });

  document.getElementById("globalAddBtn").addEventListener("click", () => {
    openRecordModal(state.view === "home" ? (state.sections[0]?.key || "transfer") : state.view);
  });

  document.getElementById("addSectionBtn").addEventListener("click", () => openSectionModal(null));
  document.getElementById("manageButtonsBtn").addEventListener("click", openManageModal);
  document.getElementById("editBrandBtn").addEventListener("click", openSettingsModal);
  document.getElementById("openBackupModalBtn").addEventListener("click", openSettingsModal);
  document.getElementById("exportAllCsvBtn").addEventListener("click", () => exportCSV(null));

  document.getElementById("editCurrentPageBtn").addEventListener("click", () => {
    if (state.view === "home") openSettingsModal();
    else openSectionModal(state.view);
  });

  // Modal close handlers
  document.getElementById("closeRecordModal").addEventListener("click", closeRecordModal);
  document.getElementById("cancelRecordBtn").addEventListener("click", closeRecordModal);
  recordModal.addEventListener("click", (e) => { if (e.target === recordModal) closeRecordModal(); });

  document.getElementById("closeSectionModal").addEventListener("click", closeSectionModal);
  document.getElementById("cancelSectionBtn").addEventListener("click", closeSectionModal);
  sectionModal.addEventListener("click", (e) => { if (e.target === sectionModal) closeSectionModal(); });

  document.getElementById("closeManageModal").addEventListener("click", () => manageModal.classList.add("hidden"));
  document.getElementById("doneManageBtn").addEventListener("click", () => manageModal.classList.add("hidden"));
  document.getElementById("manageAddNewBtn").addEventListener("click", () => openSectionModal(null));
  manageModal.addEventListener("click", (e) => { if (e.target === manageModal) manageModal.classList.add("hidden"); });

  document.getElementById("closeBackupModal").addEventListener("click", () => backupModal.classList.add("hidden"));
  backupModal.addEventListener("click", (e) => { if (e.target === backupModal) backupModal.classList.add("hidden"); });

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
        if (Array.isArray(data.sections) && data.sections.length) {
          state.sections = data.sections;
          saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        }
        if (data.config && typeof data.config === "object") {
          state.config = { ...getDefaultConfig(), ...data.config };
          saveJSON(STORAGE_KEY_CONFIG, state.config);
        }
        if (Array.isArray(data.viewers)) {
          state.viewers = data.viewers;
          saveJSON(STORAGE_KEY_VIEWERS, state.viewers);
        }
        saveJSON(STORAGE_KEY_RECORDS, state.records);
        syncWorkspaceToCloud();
        replaceAllRecordsInCloud(state.records);
        backupModal.classList.add("hidden");
        state.view = "home";
        render();
        showToast(`Restored ${list.length} records & settings`);
      } catch (_) {
        alert("Invalid backup file. Please select a valid ZF Employee Accounting JSON file.");
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  });

  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    if (confirm("Reset buttons, settings, and records back to default demo data?")) {
      state.config = getDefaultConfig();
      state.sections = getDefaultSections();
      state.records = getDefaultRecords();
      saveJSON(STORAGE_KEY_CONFIG, state.config);
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      saveJSON(STORAGE_KEY_RECORDS, state.records);
      syncWorkspaceToCloud();
      replaceAllRecordsInCloud(state.records);
      backupModal.classList.add("hidden");
      state.view = "home";
      render();
      showToast("Default demo data restored");
    }
  });

  document.getElementById("clearAllBtn").addEventListener("click", () => {
    if (confirm("Delete ALL table records across all pages? (Your custom buttons and settings will stay intact.)")) {
      state.records = [];
      saveJSON(STORAGE_KEY_RECORDS, state.records);
      replaceAllRecordsInCloud([]);
      backupModal.classList.add("hidden");
      render();
      showToast("All records cleared");
    }
  });

  // Mobile sidebar & Desktop collapsible sidebar arrow toggle
  document.getElementById("openSidebarBtn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebarOverlay").classList.add("open");
  });
  document.getElementById("closeSidebarBtn").addEventListener("click", closeMobileSidebar);
  document.getElementById("sidebarOverlay").addEventListener("click", closeMobileSidebar);

  const SIDEBAR_COLLAPSE_KEY = "zf_sidebar_collapsed_v1";
  const appShellEl = document.querySelector(".app-shell");
  const toggleSidebarCollapseBtn = document.getElementById("toggleSidebarCollapseBtn");

  function setSidebarCollapsed(collapsed) {
    if (!appShellEl) return;
    appShellEl.classList.toggle("sidebar-collapsed", Boolean(collapsed));
    if (toggleSidebarCollapseBtn) {
      toggleSidebarCollapseBtn.setAttribute("aria-expanded", String(!collapsed));
      toggleSidebarCollapseBtn.title = collapsed
        ? "Show sidebar"
        : "Hide sidebar for wider Excel view";
    }
    try {
      localStorage.setItem(SIDEBAR_COLLAPSE_KEY, collapsed ? "1" : "0");
    } catch (_) {}
  }

  if (toggleSidebarCollapseBtn) {
    try {
      if (localStorage.getItem(SIDEBAR_COLLAPSE_KEY) === "1") {
        setSidebarCollapsed(true);
      }
    } catch (_) {}
    toggleSidebarCollapseBtn.addEventListener("click", () => {
      const isNowCollapsed = !(appShellEl && appShellEl.classList.contains("sidebar-collapsed"));
      setSidebarCollapsed(isNowCollapsed);
    });
  }

  // Compact single collapsible box for Account & Tools in sidebar
  const sidebarToolsBox = document.getElementById("sidebarToolsBox");
  const sidebarToolsToggle = document.getElementById("sidebarToolsToggle");
  const sidebarToolsBody = document.getElementById("sidebarToolsBody");
  if (sidebarToolsToggle && sidebarToolsBox && sidebarToolsBody) {
    sidebarToolsToggle.addEventListener("click", () => {
      const willOpen = sidebarToolsBody.classList.contains("hidden");
      sidebarToolsBody.classList.toggle("hidden", !willOpen);
      sidebarToolsBox.classList.toggle("open", willOpen);
      sidebarToolsToggle.setAttribute("aria-expanded", String(willOpen));
    });
  }

  // ==================== NOTIFICATIONS & UPDATE CENTER ====================
  const notifBtn = document.getElementById("notifBtn");
  const notifPanel = document.getElementById("notifPanel");
  const notifBadge = document.getElementById("notifBadge");
  const notifList = document.getElementById("notifList");

  function compareSemver(a, b) {
    const pa = String(a || "0").split(".").map((n) => parseInt(n, 10) || 0);
    const pb = String(b || "0").split(".").map((n) => parseInt(n, 10) || 0);
    const len = Math.max(pa.length, pb.length);
    for (let i = 0; i < len; i++) {
      const da = pa[i] || 0;
      const db = pb[i] || 0;
      if (da > db) return 1;
      if (da < db) return -1;
    }
    return 0;
  }

  async function checkForAppUpdate(manual) {
    if (!window.location.protocol.startsWith("http")) {
      if (manual) showToast(`Running offline (v${CURRENT_APP_VERSION})`);
      return;
    }
    const checkBtn = document.getElementById("checkUpdatesBtn");
    if (manual && checkBtn) {
      checkBtn.disabled = true;
      checkBtn.textContent = "Checking...";
    }
    try {
      const res = await fetch(`version.json?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      state.lastUpdateCheck = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      if (data && data.version && compareSemver(data.version, CURRENT_APP_VERSION) > 0) {
        const isNewAlert = !state.availableUpdate || state.availableUpdate.version !== data.version;
        state.availableUpdate = data;
        state.dismissedUpdateVer = "";
        renderNotifications();
        if (isNewAlert || manual) {
          showToast(`New update v${data.version} available — click 🔔 to accept!`);
        }
      } else {
        state.availableUpdate = null;
        renderNotifications();
        if (manual) showToast(`App is up to date (v${CURRENT_APP_VERSION})`);
      }
    } catch (_) {
      if (manual) showToast("Could not check for updates right now");
    } finally {
      if (checkBtn) {
        checkBtn.disabled = false;
        checkBtn.textContent = "↻ Check";
      }
    }
  }

  function acceptAppUpdate() {
    const nextVer = (state.availableUpdate && state.availableUpdate.version) || Date.now();
    const cleanVer = String(nextVer).replace(/[^a-zA-Z0-9._-]/g, "");
    showToast("Updating app...");
    window.location.replace(`${window.location.pathname}?v=${cleanVer}${window.location.hash}`);
  }

  function renderNotifications() {
    const yrRecs = getYearRecords();
    const pendingRecs = yrRecs.filter((r) => String(r.status || "").toLowerCase().includes("pend"));
    const hasAppUpdate = Boolean(state.availableUpdate && state.availableUpdate.version !== state.dismissedUpdateVer);
    const totalCount = (hasAppUpdate ? 1 : 0) + pendingRecs.length;

    const verLbl = document.getElementById("notifVersionLabel");
    if (verLbl) {
      verLbl.textContent = `Version ${CURRENT_APP_VERSION}` + (state.lastUpdateCheck ? ` • Checked ${state.lastUpdateCheck}` : "");
    }

    if (totalCount > 0) {
      notifBadge.textContent = totalCount > 99 ? "99+" : String(totalCount);
      notifBadge.classList.remove("hidden");
    } else {
      notifBadge.classList.add("hidden");
    }
    notifBtn.classList.toggle("has-update", hasAppUpdate);

    const viewer = isViewerMode();
    let html = "";

    // 1. App Update Card
    if (hasAppUpdate) {
      const u = state.availableUpdate;
      html += `
        <div class="notif-section-label">App Update Available</div>
        <div class="notif-card update-ready">
          <div class="notif-card-top">
            <div class="notif-card-title">🚀 New Version v${escapeHtml(u.version)} Ready</div>
            <span class="pill pill-green" style="font-size:10.5px;padding:2px 7px;">New</span>
          </div>
          <div class="notif-card-desc">${escapeHtml(u.title || "System Update")}${u.notes ? " — " + escapeHtml(u.notes) : ""}</div>
          <div class="notif-card-actions">
            <button type="button" class="btn btn-primary btn-sm" id="acceptAppUpdateBtn">✓ Accept & Update</button>
            <button type="button" class="btn btn-secondary btn-sm" id="dismissAppUpdateBtn">Later</button>
          </div>
        </div>
      `;
    } else {
      html += `
        <div class="notif-card uptodate">
          <div class="notif-card-top">
            <div class="notif-card-title">✓ System Up to Date (v${escapeHtml(CURRENT_APP_VERSION)})</div>
          </div>
          <div class="notif-card-desc">Click "↻ Check" anytime to check for new updates. Your saved records stay safe on update.</div>
        </div>
      `;
    }

    // 2. Pending Account Approvals / Updates
    html += `<div class="notif-section-label">Pending Updates & Approvals (${pendingRecs.length})</div>`;
    if (pendingRecs.length === 0) {
      html += `
        <div class="notif-card">
          <div class="notif-card-desc" style="text-align:center;">🎉 No pending items! All employee records are up to date.</div>
        </div>
      `;
    } else {
      for (const r of pendingRecs.slice(0, 10)) {
        const sec = getSection(r.section);
        const secName = sec ? sec.label : r.section;
        const due = Math.max(0, (Number(r.cost) || 0) - (Number(r.paid) || 0));
        const nextStatus = sec && sec.statuses && sec.statuses[0] ? sec.statuses[0] : "Completed";
        html += `
          <div class="notif-card pending-item">
            <div class="notif-card-top">
              <div class="notif-card-title">${escapeHtml(r.name)}</div>
              <span class="pill pill-blue" style="font-size:10.5px;padding:2px 7px;">${escapeHtml(secName)}</span>
            </div>
            <div class="notif-card-desc">
              ${escapeHtml(r.type || "Entry")} • Date: ${escapeHtml(r.date || "—")} • Due: <strong>${fmtMoney(due)}</strong>
            </div>
            <div class="notif-card-actions">
              ${
                viewer
                  ? ""
                  : `<button type="button" class="btn btn-primary btn-sm" data-notif-approve="${r.id}">✓ Accept (${escapeHtml(nextStatus)})</button>`
              }
              <button type="button" class="btn btn-secondary btn-sm" data-notif-open="${escapeHtml(r.section)}">Open →</button>
            </div>
          </div>
        `;
      }
      if (pendingRecs.length > 10) {
        html += `<div class="notif-card-desc" style="text-align:center;">+ ${pendingRecs.length - 10} more pending items</div>`;
      }
    }

    notifList.innerHTML = html;

    const acceptBtn = document.getElementById("acceptAppUpdateBtn");
    if (acceptBtn) acceptBtn.addEventListener("click", acceptAppUpdate);

    const dismissBtn = document.getElementById("dismissAppUpdateBtn");
    if (dismissBtn) {
      dismissBtn.addEventListener("click", () => {
        if (state.availableUpdate) state.dismissedUpdateVer = state.availableUpdate.version;
        renderNotifications();
      });
    }

    notifList.querySelectorAll("[data-notif-approve]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (isViewerMode()) return;
        const rec = state.records.find((x) => x.id === btn.dataset.notifApprove);
        if (!rec) return;
        const sec = getSection(rec.section);
        rec.status = (sec && sec.statuses && sec.statuses[0]) || "Completed";
        saveJSON(STORAGE_KEY_RECORDS, state.records);
        syncRecordToCloud(rec);
        showToast(`Accepted "${rec.name}" → ${rec.status}`);
        render();
      });
    });

    notifList.querySelectorAll("[data-notif-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        notifPanel.classList.add("hidden");
        notifBtn.setAttribute("aria-expanded", "false");
        switchView(btn.dataset.notifOpen);
      });
    });
  }

  notifBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const willOpen = notifPanel.classList.contains("hidden");
    notifPanel.classList.toggle("hidden", !willOpen);
    notifBtn.setAttribute("aria-expanded", String(willOpen));
    if (willOpen) {
      renderNotifications();
      checkForAppUpdate(false);
    }
  });

  document.getElementById("checkUpdatesBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    checkForAppUpdate(true);
  });

  document.addEventListener("click", (e) => {
    if (!notifPanel.classList.contains("hidden") && !notifPanel.contains(e.target) && !notifBtn.contains(e.target)) {
      notifPanel.classList.add("hidden");
      notifBtn.setAttribute("aria-expanded", "false");
    }
  });

  // ==================== SMART EXCEL & PDF AUTO-IMPORT MODAL ====================
  const importModal = document.getElementById("importModal");
  const importTargetSection = document.getElementById("importTargetSection");
  const importAutoCreateCols = document.getElementById("importAutoCreateCols");
  const importSkipDupes = document.getElementById("importSkipDupes");
  const importDropzone = document.getElementById("importDropzone");
  const importFileInput = document.getElementById("importFileInput");
  const importStatusBanner = document.getElementById("importStatusBanner");
  const importPreviewWrap = document.getElementById("importPreviewWrap");
  const importPreviewCount = document.getElementById("importPreviewCount");
  const importPreviewHeadRow = document.getElementById("importPreviewHeadRow");
  const importPreviewBody = document.getElementById("importPreviewBody");
  const confirmImportBtn = document.getElementById("confirmImportBtn");

  let importDraftRows = [];
  let importDetectedColsBySec = {};

  function getPreviewExtraCols() {
    const seen = new Map();
    for (const cols of Object.values(importDetectedColsBySec)) {
      for (const c of cols || []) {
        if (!seen.has(c.id)) seen.set(c.id, c);
      }
    }
    return Array.from(seen.values());
  }

  function setImportStatus(text, kind) {
    if (!text) {
      importStatusBanner.classList.add("hidden");
      importStatusBanner.textContent = "";
      return;
    }
    importStatusBanner.textContent = text;
    importStatusBanner.className = "import-status" + (kind ? " " + kind : "");
  }

  function renderImportPreview() {
    if (!importDraftRows.length) {
      importPreviewWrap.classList.add("hidden");
      confirmImportBtn.disabled = true;
      confirmImportBtn.textContent = "✓ Import Selected Rows";
      return;
    }

    importPreviewWrap.classList.remove("hidden");
    const extraPreviewCols = getPreviewExtraCols();
    const newColsCount = extraPreviewCols.filter((c) => !c.isExisting).length;
    const selectedCount = importDraftRows.filter((r) => r.selected).length;
    const colInfo = newColsCount > 0 && importAutoCreateCols && importAutoCreateCols.checked
      ? ` • +${newColsCount} new column${newColsCount > 1 ? "s" : ""} will be auto-created`
      : "";
    importPreviewCount.textContent = `${selectedCount} of ${importDraftRows.length} row(s) selected${colInfo}`;
    confirmImportBtn.disabled = selectedCount === 0;
    confirmImportBtn.textContent = `✓ Import ${selectedCount} Row${selectedCount === 1 ? "" : "s"}`;

    const allChecked = selectedCount === importDraftRows.length && importDraftRows.length > 0;
    if (importPreviewHeadRow) {
      importPreviewHeadRow.innerHTML = `
        <th class="center" style="width:36px;"><input type="checkbox" id="importSelectAll" ${allChecked ? "checked" : ""} title="Select / Unselect All" /></th>
        <th>Section</th>
        <th>Date</th>
        <th>Name</th>
        <th>ID / Passport / Visa</th>
        <th>Type / Role</th>
        <th>Status</th>
        <th class="num">Total</th>
        <th class="num">Paid</th>
        <th>Notes</th>
        ${extraPreviewCols.map((c) => `<th>${escapeHtml(c.label)}${c.isExisting ? "" : " ✨"}</th>`).join("")}
      `;
      const selAll = document.getElementById("importSelectAll");
      if (selAll) {
        selAll.addEventListener("change", () => {
          const checked = selAll.checked;
          importDraftRows.forEach((r) => { r.selected = checked; });
          renderImportPreview();
        });
      }
    }

    importPreviewBody.innerHTML = importDraftRows
      .map((row, idx) => {
        const sec = getSection(row.section) || state.sections[0];
        const statuses = (sec && sec.statuses) || ["Completed", "Processing", "Pending", "Cancelled"];
        const statusOpts = statuses.includes(row.status) ? statuses : [row.status, ...statuses];
        const ex = (row.extra && typeof row.extra === "object") ? row.extra : {};
        return `
          <tr>
            <td class="center">
              <input type="checkbox" data-imp-check="${idx}" ${row.selected ? "checked" : ""} />
            </td>
            <td>
              <select class="imp-inp" data-imp-field="section" data-imp-idx="${idx}">
                ${state.sections.map((s) => `<option value="${escapeHtml(s.key)}" ${s.key === row.section ? "selected" : ""}>${escapeHtml(s.label)}</option>`).join("")}
              </select>
            </td>
            <td><input type="date" class="imp-inp" data-imp-field="date" data-imp-idx="${idx}" value="${escapeHtml(row.date || "")}" /></td>
            <td><input type="text" class="imp-inp" data-imp-field="name" data-imp-idx="${idx}" value="${escapeHtml(row.name || "")}" placeholder="Employee Name" /></td>
            <td><input type="text" class="imp-inp" data-imp-field="docNo" data-imp-idx="${idx}" value="${escapeHtml(row.docNo || "")}" placeholder="ID / Passport" /></td>
            <td><input type="text" class="imp-inp" data-imp-field="type" data-imp-idx="${idx}" value="${escapeHtml(row.type || "")}" placeholder="Category" /></td>
            <td>
              <select class="imp-inp" data-imp-field="status" data-imp-idx="${idx}">
                ${statusOpts.map((st) => `<option value="${escapeHtml(st)}" ${st === row.status ? "selected" : ""}>${escapeHtml(st)}</option>`).join("")}
              </select>
            </td>
            <td><input type="number" min="0" step="any" class="imp-inp num-inp" data-imp-field="cost" data-imp-idx="${idx}" value="${Number(row.cost) || 0}" /></td>
            <td><input type="number" min="0" step="any" class="imp-inp num-inp" data-imp-field="paid" data-imp-idx="${idx}" value="${Number(row.paid) || 0}" /></td>
            <td><input type="text" class="imp-inp" data-imp-field="notes" data-imp-idx="${idx}" value="${escapeHtml(row.notes || "")}" placeholder="Notes" /></td>
            ${extraPreviewCols.map((c) => {
              const v = ex[c.id] != null ? ex[c.id] : "";
              const inpType = c.type === "number" ? "number" : c.type === "date" ? "date" : "text";
              return `<td><input type="${inpType}" class="imp-inp${c.type === "number" ? " num-inp" : ""}" data-imp-extra="${escapeHtml(c.id)}" data-imp-idx="${idx}" value="${escapeHtml(String(v))}" /></td>`;
            }).join("")}
          </tr>
        `;
      })
      .join("");

    importPreviewBody.querySelectorAll("[data-imp-check]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const i = Number(cb.dataset.impCheck);
        if (importDraftRows[i]) importDraftRows[i].selected = cb.checked;
        renderImportPreview();
      });
    });

    importPreviewBody.querySelectorAll("[data-imp-field]").forEach((el) => {
      const evName = el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(evName, () => {
        const i = Number(el.dataset.impIdx);
        const f = el.dataset.impField;
        if (!importDraftRows[i]) return;
        if (f === "cost" || f === "paid") {
          importDraftRows[i][f] = Math.max(0, Number(el.value) || 0);
        } else {
          importDraftRows[i][f] = el.value;
          if (f === "section") renderImportPreview();
        }
      });
    });

    importPreviewBody.querySelectorAll("[data-imp-extra]").forEach((el) => {
      el.addEventListener("input", () => {
        const i = Number(el.dataset.impIdx);
        const colId = el.dataset.impExtra;
        if (!importDraftRows[i]) return;
        if (!importDraftRows[i].extra || typeof importDraftRows[i].extra !== "object") importDraftRows[i].extra = {};
        importDraftRows[i].extra[colId] = el.type === "number" && el.value !== "" ? (Number(el.value) || 0) : el.value;
      });
    });
  }

  function openImportModal(defaultSecKey) {
    if (isViewerMode()) return;
    importDraftRows = [];
    importDetectedColsBySec = {};
    setImportStatus("", "");
    importFileInput.value = "";

    const curViewSec = defaultSecKey && getSection(defaultSecKey)
      ? defaultSecKey
      : (state.view !== "home" && getSection(state.view) ? state.view : null);

    importTargetSection.innerHTML =
      `<option value="auto" ${!curViewSec ? "selected" : ""}>Auto-Detect (by Sheet / PDF content)</option>` +
      state.sections
        .map((s) => `<option value="${escapeHtml(s.key)}" ${curViewSec === s.key ? "selected" : ""}>${escapeHtml(s.label)}</option>`)
        .join("");

    renderImportPreview();
    importModal.classList.remove("hidden");
  }

  function closeImportModal() {
    importModal.classList.add("hidden");
  }

  async function handleImportFiles(fileList) {
    if (isViewerMode() || !fileList || !fileList.length) return;
    if (!window.ZFImporter) {
      setImportStatus("Import module did not load. Please refresh the page.", "error");
      return;
    }
    setImportStatus(`Reading ${fileList.length} file(s)... Please wait...`, "");
    try {
      const targetMode = importTargetSection.value || "auto";
      const fallbackSec = (state.view !== "home" && getSection(state.view) ? state.view : (state.sections[0] && state.sections[0].key)) || "transfer";
      const res = await window.ZFImporter.parseFiles(fileList, state.sections, targetMode, fallbackSec);
      if (res.detectedColumnsBySection) {
        for (const [sk, cols] of Object.entries(res.detectedColumnsBySection)) {
          if (!importDetectedColsBySec[sk]) importDetectedColsBySec[sk] = [];
          for (const c of cols || []) {
            if (!importDetectedColsBySec[sk].some((x) => x.id === c.id || x.label.toLowerCase() === c.label.toLowerCase())) {
              importDetectedColsBySec[sk].push(c);
            }
          }
        }
      }
      if (res.rows && res.rows.length) {
        importDraftRows.push(...res.rows);
        setImportStatus(res.notes.join(" "), res.hasWarning ? "warn" : "ok");
      } else {
        setImportStatus(res.notes.join(" ") || "No data rows found in the uploaded file.", "warn");
      }
      renderImportPreview();
    } catch (err) {
      console.error("Import error:", err);
      setImportStatus("Import failed: " + (err && err.message ? err.message : String(err)), "error");
    } finally {
      importFileInput.value = "";
    }
  }

  document.getElementById("openImportModalBtn").addEventListener("click", () => openImportModal(null));
  document.getElementById("closeImportModal").addEventListener("click", closeImportModal);
  document.getElementById("cancelImportBtn").addEventListener("click", closeImportModal);
  importModal.addEventListener("click", (e) => { if (e.target === importModal) closeImportModal(); });
  if (importAutoCreateCols) importAutoCreateCols.addEventListener("change", renderImportPreview);

  importDropzone.addEventListener("click", () => importFileInput.click());
  importDropzone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      importFileInput.click();
    }
  });
  importFileInput.addEventListener("change", (e) => handleImportFiles(e.target.files));

  importDropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    importDropzone.classList.add("dragover");
  });
  importDropzone.addEventListener("dragleave", () => importDropzone.classList.remove("dragover"));
  importDropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    importDropzone.classList.remove("dragover");
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
      handleImportFiles(e.dataTransfer.files);
    }
  });

  document.getElementById("importAddBlankRowBtn").addEventListener("click", () => {
    const secKey = (importTargetSection.value !== "auto" && importTargetSection.value) || (state.sections[0] && state.sections[0].key) || "transfer";
    const sec = getSection(secKey) || state.sections[0];
    importDraftRows.push({
      selected: true,
      section: secKey,
      date: todayISO(),
      name: "",
      docNo: "",
      type: (sec && sec.types && sec.types[0]) || "",
      status: (sec && sec.statuses && sec.statuses[0]) || "Pending",
      cost: 0,
      paid: 0,
      notes: "",
      extra: {},
    });
    renderImportPreview();
  });

  document.getElementById("importClearPreviewBtn").addEventListener("click", () => {
    importDraftRows = [];
    importDetectedColsBySec = {};
    setImportStatus("", "");
    renderImportPreview();
  });

  confirmImportBtn.addEventListener("click", () => {
    if (isViewerMode()) return;
    const chosen = importDraftRows.filter((r) => {
      if (!r.selected) return false;
      const hasExtra = r.extra && Object.values(r.extra).some((v) => v != null && String(v).trim() !== "");
      return Boolean(String(r.name || "").trim() || String(r.docNo || "").trim() || hasExtra);
    });
    if (!chosen.length) {
      showToast("Please select at least one row to import");
      return;
    }

    // 1. Auto-create all newly detected Excel columns on each target section!
    let createdColsTotal = 0;
    const shouldCreateCols = !importAutoCreateCols || importAutoCreateCols.checked;
    const colIdRemap = {}; // maps imported colId -> existing or newly created colId per section

    if (shouldCreateCols) {
      const affectedSections = [...new Set(chosen.map((r) => (getSection(r.section) ? r.section : (state.sections[0] && state.sections[0].key))))];
      const allDetectedCols = getPreviewExtraCols();

      for (const secKey of affectedSections) {
        const sec = getSection(secKey);
        if (!sec) continue;
        const extras = getExtraCols(sec);
        const maxExtras = isIssueVisaSheet(sec) ? 42 : 55;
        const colsForSec = (importDetectedColsBySec[secKey] && importDetectedColsBySec[secKey].length)
          ? importDetectedColsBySec[secKey]
          : allDetectedCols;
        colIdRemap[secKey] = {};

        for (const col of colsForSec) {
          // Only create columns that actually have data in at least one chosen row for this section (or came from this section's Excel sheet)
          const existing = extras.find((e) => e.id === col.id || String(e.label || "").trim().toLowerCase() === String(col.label || "").trim().toLowerCase());
          if (existing) {
            colIdRemap[secKey][col.id] = existing.id;
          } else if (extras.length < maxExtras) {
            extras.push({
              id: col.id,
              label: String(col.label || "Column").slice(0, 60),
              type: col.type || "text",
            });
            colIdRemap[secKey][col.id] = col.id;
            createdColsTotal++;
          }
        }
      }

      if (createdColsTotal > 0) {
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
      }
    }

    // 2. Build & deduplicate records (preserving ALL extra custom column values!)
    const skipDupes = importSkipDupes.checked;
    const existingKeys = new Set(
      state.records.map((r) => `${r.section}|${(r.name || "").trim().toLowerCase()}|${(r.docNo || "").trim().toLowerCase()}|${r.date || ""}|${Number(r.cost) || 0}`)
    );

    const added = [];
    let skipped = 0;
    const now = Date.now();
    chosen.forEach((row, i) => {
      const targetSecKey = getSection(row.section) ? row.section : ((state.sections[0] && state.sections[0].key) || "transfer");
      const rawExtra = (row.extra && typeof row.extra === "object") ? row.extra : {};
      const mappedExtra = {};
      const remap = colIdRemap[targetSecKey] || {};
      for (const [k, v] of Object.entries(rawExtra)) {
        if (v == null || String(v).trim() === "") continue;
        const finalKey = remap[k] || k;
        mappedExtra[finalKey] = v;
      }

      const rec = {
        id: `imp-${now}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        section: targetSecKey,
        date: row.date || todayISO(),
        name: String(row.name || "").trim() || (row.docNo ? `Worker ${row.docNo}` : `Row ${i + 1}`),
        docNo: String(row.docNo || "").trim(),
        type: String(row.type || "").trim(),
        status: String(row.status || "Pending").trim(),
        cost: Math.max(0, Number(row.cost) || 0),
        paid: Math.max(0, Number(row.paid) || 0),
        notes: String(row.notes || "").trim(),
        extra: mappedExtra,
      };
      const dupeKey = `${rec.section}|${rec.name.toLowerCase()}|${rec.docNo.toLowerCase()}|${rec.date}|${rec.cost}`;
      if (skipDupes && existingKeys.has(dupeKey)) {
        skipped++;
        return;
      }
      existingKeys.add(dupeKey);
      added.push(rec);
    });

    if (!added.length) {
      showToast(skipped > 0 ? `All ${skipped} rows were already in your records` : "Nothing to import");
      return;
    }

    state.records = [...added, ...state.records];
    saveJSON(STORAGE_KEY_RECORDS, state.records);
    runCloudWrite(async (cloud, uid) => {
      for (const rec of added) {
        await cloud.saveRecord(uid, rec);
      }
    });

    if (state.year !== "all" && added.some((r) => !(r.date || "").startsWith(state.year))) {
      state.year = "all";
      const yrSel = document.getElementById("yearFilter");
      if (yrSel) yrSel.value = "all";
    }

    closeImportModal();
    const targetSections = [...new Set(added.map((r) => r.section))];
    if (targetSections.length === 1) {
      switchView(targetSections[0]);
    } else {
      render();
    }

    const colMsg = createdColsTotal > 0 ? ` + ${createdColsTotal} new column${createdColsTotal > 1 ? "s" : ""}` : "";
    const skipMsg = skipped > 0 ? ` (${skipped} duplicates skipped)` : "";
    showToast(`✓ Imported ${added.length} row${added.length === 1 ? "" : "s"}${colMsg}${skipMsg}!`);
  });

  // ESC closes open modals
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeRecordModal();
      closeSectionModal();
      closeImportModal();
      closeAddColModal();
      manageModal.classList.add("hidden");
      backupModal.classList.add("hidden");
      shareModal.classList.add("hidden");
      notifPanel.classList.add("hidden");
      notifBtn.setAttribute("aria-expanded", "false");
    }
  });

  // React to hash changes (e.g. opening a shared viewer link)
  window.addEventListener("hashchange", async () => {
    await tryLoadSharedViewerHash();
    render();
  });

  // ==================== PWA DESKTOP INSTALL SUPPORT ====================
  let deferredInstallPrompt = null;
  const installAppBtn = document.getElementById("installAppBtn");

  if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js?v=23").catch(() => {});
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installAppBtn) installAppBtn.classList.add("sidebar-tool-highlight");
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    showToast("ZF Employee Accounting installed to Desktop!");
  });

  if (installAppBtn) {
    installAppBtn.addEventListener("click", async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        if (choice && choice.outcome === "accepted") {
          showToast("Installing ZF Employee Accounting...");
        }
      } else {
        const isMacSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
        if (isMacSafari) {
          alert("Desktop-এ ডাউনলোড/ইনস্টল করতে Safari মেনু থেকে:\nFile → Add to Dock ক্লিক করুন (ZF লোগো সহ অ্যাপ আইকন সেভ হবে)।");
        } else {
          alert("Desktop-এ ইনস্টল করতে ব্রাউজারের অ্যাড্রেস বারের ডান পাশে 'Install' (⬇) আইকন অথবা মেনু (⋮) → 'Save and Share → Install ZF Employee Accounting' ক্লিক করুন।");
        }
      }
    });
  }

  // ==================== CLOUD AUTH & REAL-TIME SYNC WIRING (GOOGLE ONLY) ====================
  const authOverlay = document.getElementById("authOverlay");
  const authLoadingState = document.getElementById("authLoadingState");
  const authFormWrap = document.getElementById("authFormWrap");
  const authMessage = document.getElementById("authMessage");
  const authFallbackLink = document.getElementById("authFallbackLink");
  const googleSignInBtn = document.getElementById("googleSignInBtn");
  const googleSignInLabel = document.getElementById("googleSignInLabel");
  const cloudAccountCard = document.getElementById("cloudAccountCard");
  const accountAvatar = document.getElementById("accountAvatar");
  const accountName = document.getElementById("accountName");
  const accountEmail = document.getElementById("accountEmail");
  const syncNowBtn = document.getElementById("syncNowBtn");
  const signOutBtn = document.getElementById("signOutBtn");
  const cloudSyncPill = document.getElementById("cloudSyncPill");

  let activeCloudUid = null;

  function showAuthMsg(text, kind, showFallbackUrl) {
    if (authFallbackLink) {
      authFallbackLink.classList.toggle("hidden", !showFallbackUrl);
    }
    if (!authMessage) return;
    if (!text) {
      authMessage.classList.add("hidden");
      authMessage.textContent = "";
      authMessage.className = "auth-message hidden";
      return;
    }
    authMessage.textContent = text;
    authMessage.className = "auth-message " + (kind === "success" ? "success" : "error");
  }

  function updateAccountCard(user) {
    if (!cloudAccountCard) return;
    if (!user) {
      cloudAccountCard.classList.add("hidden");
      return;
    }
    cloudAccountCard.classList.remove("hidden");
    const email = user.email || "";
    const name = user.displayName || (email ? email.split("@")[0] : "Google Account");
    if (accountName) accountName.textContent = name;
    if (accountEmail) accountEmail.textContent = email || "Signed In with Google";
    if (accountAvatar) {
      if (user.photoURL) {
        accountAvatar.innerHTML = `<img src="${escapeHtml(user.photoURL)}" alt="${escapeHtml(name)}" referrerpolicy="no-referrer" />`;
      } else {
        accountAvatar.textContent = name.slice(0, 2).toUpperCase() || "ZF";
      }
    }
  }

  function setAuthGateVisible(visible, loading) {
    if (!authOverlay) return;
    if (!visible) {
      authOverlay.classList.add("hidden");
      return;
    }
    authOverlay.classList.remove("hidden");
    if (authLoadingState) authLoadingState.classList.toggle("hidden", !loading);
    if (authFormWrap) authFormWrap.classList.toggle("hidden", Boolean(loading));
  }

  if (googleSignInBtn) {
    googleSignInBtn.addEventListener("click", async () => {
      if (!window.ZFCloud) return;
      showAuthMsg("", "error", false);
      googleSignInBtn.disabled = true;
      if (googleSignInLabel) googleSignInLabel.textContent = "Signing in with Google...";
      try {
        await window.ZFCloud.signInWithGoogle();
      } catch (err) {
        const isUnauthDomain = Boolean(err && err.code === "auth/unauthorized-domain");
        showAuthMsg(window.ZFCloud.formatAuthError(err), "error", isUnauthDomain);
      } finally {
        googleSignInBtn.disabled = false;
        if (googleSignInLabel) googleSignInLabel.textContent = "Continue with Google";
      }
    });
  }

  async function handleManualCloudSync() {
    if (!window.ZFCloud || !state.cloudUser || state.mode === "shared-viewer") return;
    setCloudStatus("syncing", "Syncing...");
    try {
      const fresh = await window.ZFCloud.forceRefresh(state.cloudUser.uid);
      if (fresh) {
        if (fresh.workspace) applyCloudWorkspace(fresh.workspace);
        if (Array.isArray(fresh.records)) applyCloudRecords(fresh.records);
      }
      setCloudStatus("synced", "Cloud Synced");
      showToast("☁ Synced latest data from cloud");
    } catch (err) {
      setCloudStatus(navigator.onLine ? "error" : "offline");
      showToast(navigator.onLine ? "Could not reach cloud right now" : "Offline — using local cached data");
    }
  }

  if (syncNowBtn) syncNowBtn.addEventListener("click", handleManualCloudSync);
  if (cloudSyncPill) cloudSyncPill.addEventListener("click", handleManualCloudSync);

  if (signOutBtn) {
    signOutBtn.addEventListener("click", async () => {
      if (!window.ZFCloud) return;
      if (!confirm("Sign out of your cloud account on this device?")) return;
      try {
        await window.ZFCloud.signOut();
        [STORAGE_KEY_RECORDS, STORAGE_KEY_SECTIONS, STORAGE_KEY_CONFIG, STORAGE_KEY_VIEWERS, STORAGE_KEY_PIN, STORAGE_KEY_LOCK]
          .forEach((k) => { try { localStorage.removeItem(k); } catch (_) {} });
        state.config = getDefaultConfig();
        state.sections = getDefaultSections();
        state.records = [];
        state.viewers = [];
        state.adminPin = "";
        state.mode = "admin";
        render();
        showToast("Signed out — local cache cleared");
      } catch (err) {
        showToast("Sign-out failed");
      }
    });
  }

  function applyCloudWorkspace(ws) {
    if (!ws || state.mode === "shared-viewer") return;
    if (ws.config && typeof ws.config === "object") {
      state.config = { ...getDefaultConfig(), ...ws.config };
      saveJSON(STORAGE_KEY_CONFIG, state.config);
    }
    if (Array.isArray(ws.sections) && ws.sections.length) {
      state.sections = ws.sections;
      const upgradedCols = ensureAllSectionsHaveColumns(false);
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      if (upgradedCols) syncWorkspaceToCloud();
      if (state.view !== "home" && !getSection(state.view)) {
        state.view = "home";
      }
    }
    if (Array.isArray(ws.viewers)) {
      state.viewers = ws.viewers;
      saveJSON(STORAGE_KEY_VIEWERS, state.viewers);
    }
    if (typeof ws.adminPin === "string") {
      state.adminPin = ws.adminPin;
      saveJSON(STORAGE_KEY_PIN, state.adminPin);
    }
    const editingInline = document.activeElement && document.activeElement.classList.contains("inline-input");
    if (!editingInline) render();
  }

  function applyCloudRecords(records) {
    if (!Array.isArray(records) || state.mode === "shared-viewer") return;
    state.records = records.slice().sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
    saveJSON(STORAGE_KEY_RECORDS, state.records);
    const editingInline = document.activeElement && document.activeElement.classList.contains("inline-input");
    if (!editingInline) render();
  }

  function waitForZFCloud(timeoutMs) {
    return new Promise((resolve) => {
      if (window.ZFCloud) return resolve(window.ZFCloud);
      let done = false;
      const finish = (cloud) => {
        if (done) return;
        done = true;
        resolve(cloud || null);
      };
      window.addEventListener("zf-cloud-ready", () => finish(window.ZFCloud), { once: true });
      setTimeout(() => finish(window.ZFCloud || null), timeoutMs || 6000);
    });
  }

  async function bootCloudSync() {
    if (state.mode === "shared-viewer") {
      setAuthGateVisible(false);
      setCloudStatus("readonly", "Read-Only Snapshot");
      return;
    }

    if (!window.location.protocol.startsWith("http")) {
      setAuthGateVisible(false);
      setCloudStatus("offline", "Local File Mode");
      return;
    }

    setAuthGateVisible(true, true);
    setCloudStatus("connecting", "Connecting...");

    const cloud = await waitForZFCloud(7000);
    if (!cloud) {
      setAuthGateVisible(false);
      setCloudStatus("offline", "Offline Mode");
      showToast("Cloud module could not load — running offline");
      return;
    }

    cloud.onAuthChange(async (user) => {
      if (state.mode === "shared-viewer") return;

      if (user && cloud.isAuthorizedUser && !cloud.isAuthorizedUser(user)) {
        const wrongEmail = user.email || "this account";
        await cloud.signOut().catch(() => {});
        state.cloudUser = null;
        activeCloudUid = null;
        updateAccountCard(null);
        setCloudStatus("signed-out", "Unauthorized Account");
        setAuthGateVisible(true, false);
        showAuthMsg(`Access denied for ${wrongEmail}. Please sign in with ${cloud.allowedOwnerEmail}.`, "error", false);
        return;
      }

      state.cloudUser = user || null;
      updateAccountCard(user);

      if (!user) {
        activeCloudUid = null;
        setCloudStatus("signed-out", "Sign In Required");
        setAuthGateVisible(true, false);
        const redirectErr = cloud.getLastRedirectError && cloud.getLastRedirectError();
        if (redirectErr) {
          showAuthMsg(cloud.formatAuthError(redirectErr), "error", redirectErr.code === "auth/unauthorized-domain");
        }
        return;
      }

      setAuthGateVisible(false);
      if (activeCloudUid === user.uid) return;
      activeCloudUid = user.uid;
      setCloudStatus("syncing", "Syncing Cloud...");

      try {
        const res = await cloud.ensureInitialMigration(user.uid, {
          config: state.config,
          sections: state.sections,
          records: state.records,
          viewers: state.viewers,
          adminPin: state.adminPin,
        });
        if (res && res.migrated) {
          showToast(`☁ Backed up ${res.count || 0} records to your online cloud!`);
        }
      } catch (err) {
        console.error("Initial cloud check error:", err);
      }

      cloud.subscribeWorkspace(user.uid, {
        onWorkspace: applyCloudWorkspace,
        onRecords: applyCloudRecords,
        onSyncMeta: ({ pending, fromCache }) => {
          if (pending) {
            setCloudStatus("syncing", "Saving to Cloud...");
          } else if (fromCache && !navigator.onLine) {
            setCloudStatus("offline", "Offline • Cached");
          } else {
            setCloudStatus("synced", "Cloud Synced");
          }
        },
        onError: (err) => {
          console.error("Firestore subscription error:", err);
          setCloudStatus("error", "Sync Error");
        },
      });
    });

    window.addEventListener("online", () => {
      if (state.cloudUser) setCloudStatus("synced", "Cloud Synced");
    });
    window.addEventListener("offline", () => {
      if (state.cloudUser) setCloudStatus("offline", "Offline • Saved Locally");
    });
  }

  // Initial boot (checks if opened via Read-Only Shared Viewer link first!)
  (async function init() {
    await tryLoadSharedViewerHash();
    render();
    bootCloudSync();
    checkForAppUpdate(false);
    setInterval(() => checkForAppUpdate(false), 180000);
  })();
})();
