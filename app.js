/* ZF Employee Accounting — Dynamic Customizable System (Buttons, Columns, Inline Excel Editing) */
(function () {
  "use strict";

  // Self-heal if CDN/browser served a stale cached index.html alongside the updated app.js
  if (!document.getElementById("sectionForm") || !document.getElementById("sidebarNav") || !document.getElementById("shareModal") || !document.getElementById("notifBtn") || !document.getElementById("authOverlay") || !document.getElementById("importModal") || !document.getElementById("addColModal")) {
    if (window.location.protocol.startsWith("http") && !window.location.search.includes("v=46")) {
      window.location.replace(window.location.pathname + "?v=47" + window.location.hash);
    }
    return;
  }

  const CURRENT_APP_VERSION  = "4.3.0";
  const STORAGE_KEY_RECORDS  = "zf_employee_accounting_v1";
  const STORAGE_KEY_SECTIONS = "zf_employee_accounting_sections_v2";
  const STORAGE_KEY_CONFIG   = "zf_employee_accounting_config_v2";
  const STORAGE_KEY_VIEWERS  = "zf_employee_accounting_viewers_v2";
  const STORAGE_KEY_PIN      = "zf_employee_accounting_pin_v2";
  const STORAGE_KEY_LOCK     = "zf_employee_accounting_lock_v2";
  const STORAGE_KEY_THEME    = "zf_employee_accounting_theme_v1";

  const APP_THEMES = {
    "classic": {
      id: "classic",
      name: "ZF Classic Teal",
      sub: "Default Teal & Excel Green",
      sw1: "#113b3e",
      sw2: "#107c41",
      metaColor: "#113b3e",
      chartCost: "#115e59",
      chartPaid: "#14b8a6",
      chartDue: "#f07167",
      dark: false,
    },
    "ios-light": {
      id: "ios-light",
      name: "iOS Frosted Glass",
      sub: "Apple Translucent Light & System Blue",
      sw1: "#f2f2f7",
      sw2: "#007aff",
      metaColor: "#f2f2f7",
      chartCost: "#1d4ed8",
      chartPaid: "#007aff",
      chartDue: "#ff3b30",
      dark: false,
    },
    "ios-dark": {
      id: "ios-dark",
      name: "iOS Midnight Pro",
      sub: "Apple Dark Glass & Vibrant Blue",
      sw1: "#0b0f19",
      sw2: "#0a84ff",
      metaColor: "#0b0f19",
      chartCost: "#0a84ff",
      chartPaid: "#30d158",
      chartDue: "#ff453a",
      dark: true,
    },
    "modern-indigo": {
      id: "modern-indigo",
      name: "Royal Indigo & Violet",
      sub: "Modern SaaS Indigo Harmony",
      sw1: "#1e1b4b",
      sw2: "#6366f1",
      metaColor: "#1e1b4b",
      chartCost: "#3730a3",
      chartPaid: "#6366f1",
      chartDue: "#f43f5e",
      dark: false,
    },
    "modern-ocean": {
      id: "modern-ocean",
      name: "Ocean Sky & Navy",
      sub: "Deep Navy & Luminous Sky Cyan",
      sw1: "#0c1e35",
      sw2: "#0ea5e9",
      metaColor: "#0c1e35",
      chartCost: "#075985",
      chartPaid: "#0ea5e9",
      chartDue: "#fb7185",
      dark: false,
    },
    "emerald-sand": {
      id: "emerald-sand",
      name: "Nordic Emerald & Sand",
      sub: "Forest Emerald & Warm Ivory Paper",
      sw1: "#063729",
      sw2: "#10b981",
      metaColor: "#063729",
      chartCost: "#065f46",
      chartPaid: "#10b981",
      chartDue: "#ea580c",
      dark: false,
    },
  };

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

  const DEFAULT_JUBAIL_ONEDRIVE_LINK = {
    name: "مكتب الجبيل 101 Al Jubail Office 101.xlsx",
    url: "https://1drv.ms/x/c/a550e9b13889deb9/IQCCGtb4dnBkTbII9uH7YO2lARDloU43hKvFZvbPQtZF6Ok?e=pGDiDG&nav=MTVfe0VEREFGRjRFLTNERTctNEQ0OS04OEY2LTc4MTlBNUE1QzlCOX0",
    embedUrl: "",
    embedOpen: false,
    msClientId: "",
    autoSync: true,
    lastSyncAt: "",
    lastSyncSummary: "",
  };

  function getDefaultNewVisaSection() {
    return {
      key: "new-visa",
      label: "New Visa",
      icon: "visa",
      sheetLayout: "issue-visa-excel",
      title: "New Visa — Al Jubail Office 101",
      subtitle: "Mirrors Al Jubail Office 101 OneDrive Excel with live column & row auto-sync",
      kpiLabel: "Total New Visa Cost",
      trackerTitle: "Al Jubail Office 101 Sheet",
      bannerTitle: "مكتب الجبيل 101 - Al Jubail Office 101",
      nameLabel: "Customer Name",
      docLabel: "Visa Number",
      typeLabel: "Occupation",
      costLabel: "Wakalah Amount",
      notesLabel: "Delegated Office",
      types: ["Driver - BD", "Technician - IN", "Cleaner - PK", "Helper - BD", "Electrician - NP", "Sales - EG", "Other"],
      statuses: ["Issued", "Processing", "Pending", "Rejected"],
      extraColumns: [],
      sheetDisplayMode: "excel-embed",
      linkedExcel: { ...DEFAULT_JUBAIL_ONEDRIVE_LINK },
    };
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
      getDefaultNewVisaSection(),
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

  // ==================== LARGE WORKBOOK IDB + STYLE-PALETTE STORAGE ====================
  const WB_IDB_NAME = "zf_emp_workbooks_idb_v1";
  const WB_IDB_STORE = "workbooks";
  const WB_INLINE_LIMIT_BYTES = 110000;
  const WB_STYLE_KEYS = ["bg", "color", "ff", "b", "i", "u", "str", "sz", "al", "va", "wr", "dir", "bt", "br", "bb", "bl", "brd"];
  const wbHydratingIds = new Set();
  const wbRamCache = new Map();
  let wbCloudUploadTimer = null;
  const wbDirtyCloudIds = new Set();

  function openWbIdb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") return reject(new Error("IndexedDB unavailable"));
      const req = indexedDB.open(WB_IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(WB_IDB_STORE)) db.createObjectStore(WB_IDB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("IndexedDB open failed"));
    });
  }

  async function wbIdbPut(wbId, packedJson) {
    try {
      const db = await openWbIdb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(WB_IDB_STORE, "readwrite");
        tx.objectStore(WB_IDB_STORE).put(packedJson, wbId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {}
  }

  async function wbIdbGet(wbId) {
    try {
      const db = await openWbIdb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(WB_IDB_STORE, "readonly");
        const req = tx.objectStore(WB_IDB_STORE).get(wbId);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch (_) {
      return null;
    }
  }

  function wbIdbDelete(wbId) {
    openWbIdb().then((db) => {
      const tx = db.transaction(WB_IDB_STORE, "readwrite");
      tx.objectStore(WB_IDB_STORE).delete(wbId);
    }).catch(() => {});
  }

  function packWorkbookForStorage(wb) {
    if (!wb || !Array.isArray(wb.sheets)) return wb;
    return {
      ...wb,
      _packed: 1,
      sheets: wb.sheets.map((sh) => {
        if (sh._packed) return sh;
        const styles = [];
        const styleIdxMap = new Map();
        const packedCells = {};
        const srcCells = sh.cells || {};
        for (const [k, cell] of Object.entries(srcCells)) {
          if (!cell || typeof cell !== "object") continue;
          const out = {};
          const stObj = {};
          let hasStyle = false;
          for (const [pk, pv] of Object.entries(cell)) {
            if (pv === undefined || pv === "") continue;
            if (WB_STYLE_KEYS.includes(pk)) {
              stObj[pk] = pv;
              hasStyle = true;
            } else {
              out[pk] = pv;
            }
          }
          if (hasStyle) {
            const sig = JSON.stringify(stObj);
            let idx = styleIdxMap.get(sig);
            if (idx === undefined) {
              idx = styles.length;
              styleIdxMap.set(sig, idx);
              styles.push(stObj);
            }
            out.s = idx;
          }
          if (Object.keys(out).length > 0) packedCells[k] = out;
        }
        const outSheet = { ...sh, cells: packedCells };
        if (styles.length) outSheet.styles = styles;
        outSheet._packed = 1;
        return outSheet;
      }),
    };
  }

  function unpackWorkbookFromStorage(packed) {
    if (!packed || typeof packed !== "object" || !Array.isArray(packed.sheets)) return packed;
    return {
      ...packed,
      _packed: undefined,
      sheets: packed.sheets.map((sh) => {
        if (!sh._packed || !Array.isArray(sh.styles)) {
          const clean = { ...sh };
          delete clean._packed;
          return clean;
        }
        const styles = sh.styles;
        const outCells = {};
        for (const [k, cell] of Object.entries(sh.cells || {})) {
          if (!cell || typeof cell !== "object") continue;
          const expanded = (typeof cell.s === "number" && styles[cell.s]) ? { ...styles[cell.s], ...cell } : { ...cell };
          delete expanded.s;
          outCells[k] = expanded;
        }
        const clean = { ...sh, cells: outCells };
        delete clean.styles;
        delete clean._packed;
        return clean;
      }),
    };
  }

  function makeWbRefStub(wb) {
    return {
      _wbRef: true,
      wbId: wb._wbId,
      fileName: wb.fileName || "Workbook.xlsx",
      activeSheetId: wb.activeSheetId || (wb.sheets && wb.sheets[0] && wb.sheets[0].id) || "",
      tabSummary: (wb.sheets || []).map((s) => ({
        id: s.id,
        name: s.name,
        rowCount: Number(s.rowCount) || 30,
        colCount: Number(s.colCount) || 15,
      })),
      savedAt: wb._wbSavedAt || Date.now(),
    };
  }

  function ensureWbId(sec, wb) {
    if (!wb._wbId) {
      const base = String((sec && sec.key) || "wb").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 40);
      wb._wbId = `wb_${base}_${Date.now().toString(36)}`;
    }
    return wb._wbId;
  }

  function estimateWbCellCount(wb) {
    if (!wb || !Array.isArray(wb.sheets)) return 0;
    let total = 0;
    for (const s of wb.sheets) total += Object.keys(s.cells || {}).length;
    return total;
  }

  function buildSectionsForStorage(sections, persistLargeIdb) {
    if (!Array.isArray(sections)) return sections;
    return sections.map((sec) => {
      if (!sec || typeof sec !== "object") return sec;
      let outSec = sec;
      const wb = sec.workbookData;
      if (wb && typeof wb === "object" && !wb._wbRef && Array.isArray(wb.sheets)) {
        const cellCount = estimateWbCellCount(wb);
        let shouldStub = Boolean(wb._wbExternal || cellCount > 1200);
        let packedJson = null;
        if (!shouldStub) {
          try {
            packedJson = JSON.stringify(packWorkbookForStorage(wb));
            if (packedJson.length > WB_INLINE_LIMIT_BYTES) shouldStub = true;
          } catch (_) {
            shouldStub = true;
          }
        }
        if (shouldStub) {
          const wbId = ensureWbId(sec, wb);
          wb._wbExternal = true;
          wb._wbSavedAt = wb._wbSavedAt || Date.now();
          wbRamCache.set(wbId, wb);
          if (persistLargeIdb) {
            if (!packedJson) {
              try { packedJson = JSON.stringify(packWorkbookForStorage(wb)); } catch (_) {}
            }
            if (packedJson) wbIdbPut(wbId, packedJson);
          }
          const stub = makeWbRefStub(wb);
          outSec = { ...sec, workbookData: stub };
        }
      }
      if (Array.isArray(outSec.subSheets) && outSec.subSheets.length) {
        outSec = {
          ...outSec,
          subSheets: outSec.subSheets.map((sub) => {
            if (sub && sub.workbookData && typeof sub.workbookData === "object" && !sub.workbookData._wbRef && Array.isArray(sub.workbookData.sheets)) {
              const subCells = estimateWbCellCount(sub.workbookData);
              if (sub.workbookData._wbExternal || subCells > 1200) {
                const subId = ensureWbId(sec, sub.workbookData);
                sub.workbookData._wbExternal = true;
                wbRamCache.set(subId, sub.workbookData);
                return { ...sub, workbookData: makeWbRefStub(sub.workbookData) };
              }
            }
            return sub;
          }),
        };
      }
      return outSec;
    });
  }

  function markWorkbookDirtyForCloud(wb, immediate) {
    if (!wb || wb._wbRef || !wb._wbExternal) return;
    wb._wbSavedAt = Date.now();
    const wbId = wb._wbId;
    if (!wbId) return;
    wbRamCache.set(wbId, wb);
    try {
      const packedJson = JSON.stringify(packWorkbookForStorage(wb));
      wbIdbPut(wbId, packedJson);
    } catch (_) {}
    wbDirtyCloudIds.add(wbId);
    if (wbCloudUploadTimer) clearTimeout(wbCloudUploadTimer);
    if (immediate) {
      flushDirtyWorkbooksToCloud();
    } else {
      wbCloudUploadTimer = setTimeout(flushDirtyWorkbooksToCloud, 900);
    }
  }

  async function flushDirtyWorkbooksToCloud() {
    if (!wbDirtyCloudIds.size || !state.cloudUser || !window.ZFCloud || !window.ZFCloud.saveWorkbookCloud) return;
    const ids = [...wbDirtyCloudIds];
    wbDirtyCloudIds.clear();
    for (const wbId of ids) {
      const wb = wbRamCache.get(wbId);
      if (!wb || wb._wbRef) continue;
      try {
        const packedJson = JSON.stringify(packWorkbookForStorage(wb));
        wbIdbPut(wbId, packedJson);
        setCloudStatus("syncing", "Syncing Excel Sheet...");
        const res = await window.ZFCloud.saveWorkbookCloud(state.cloudUser.uid, wbId, packedJson);
        setCloudStatus("synced", "Cloud Synced");
        if (res && res.chunks) {
          console.log(`Uploaded workbook ${wbId} in ${res.chunks} cloud chunk(s).`);
        }
      } catch (err) {
        console.error("Workbook cloud chunk upload error:", err);
        setCloudStatus("error", "Excel Sync Retry Needed");
        showToast("Excel sheet saved locally — cloud sync retry needed: " + (err && err.message ? err.message : "check connection"));
      }
    }
  }

  async function hydrateWorkbookIfNeeded(sec) {
    if (!sec || !sec.workbookData || !sec.workbookData._wbRef || !sec.workbookData.wbId) return;
    const wbId = sec.workbookData.wbId;
    if (wbRamCache.has(wbId)) {
      const cached = wbRamCache.get(wbId);
      if (cached && !cached._wbRef) {
        sec.workbookData = cached;
        return;
      }
    }
    if (wbHydratingIds.has(wbId)) return;
    wbHydratingIds.add(wbId);
    try {
      let rawJson = await wbIdbGet(wbId);
      if (!rawJson && state.cloudUser && window.ZFCloud && window.ZFCloud.loadWorkbookCloud) {
        rawJson = await window.ZFCloud.loadWorkbookCloud(state.cloudUser.uid, wbId);
        if (rawJson) await wbIdbPut(wbId, rawJson);
      }
      if (rawJson) {
        const parsed = unpackWorkbookFromStorage(JSON.parse(rawJson));
        if (parsed && Array.isArray(parsed.sheets) && parsed.sheets.length) {
          parsed._wbId = wbId;
          parsed._wbExternal = true;
          wbRamCache.set(wbId, parsed);
          sec.workbookData = parsed;
          if (state.view === sec.key) render();
        }
      }
    } catch (err) {
      console.error("Workbook hydrate failed:", err);
    } finally {
      wbHydratingIds.delete(wbId);
    }
  }

  function saveJSON(key, value) {
    try {
      const toSave = key === STORAGE_KEY_SECTIONS ? buildSectionsForStorage(value, true) : value;
      localStorage.setItem(key, JSON.stringify(toSave));
    } catch (err) {
      console.warn("localStorage save warning for " + key + ":", err && err.message);
    }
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
    ribbonTab: "home",       // "home" | "insert" | "page-layout" | "formulas" | "data" | "review" | "view"
    ribbonCollapsed: false,
    fullScreenSheet: false,
    appTheme: loadJSON(STORAGE_KEY_THEME, () => "classic"),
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
    if (Array.isArray(state.sections) && state.sections.length > 0 && state.sections[0]) {
      state.sections[0].appTheme = state.appTheme || "classic";
      state.sections.forEach((s) => commitActiveSubSheet(s));
    }
    const safeSections = buildSectionsForStorage(state.sections, true);
    state.sections.forEach((s) => {
      if (s && s.workbookData && !s.workbookData._wbRef && s.workbookData._wbExternal) {
        markWorkbookDirtyForCloud(s.workbookData, false);
      }
    });
    runCloudWrite((cloud, uid) =>
      cloud.saveWorkspaceMeta(uid, {
        config: state.config,
        sections: safeSections,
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

  async function buildViewerShareUrl(viewerName, targetSheetKey) {
    const payload = {
      v: 1,
      vn: viewerName || "Viewer",
      at: todayISO(),
      c: state.config,
      s: state.sections,
      r: state.records,
    };
    if (targetSheetKey) payload.sh = targetSheetKey;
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
        return `${baseUrl}?v=47#vz=${token}`;
      } catch (_) {}
    }
    return `${baseUrl}?v=47#view=${bytesToBase64Url(jsonBytes)}`;
  }

  async function tryLoadSharedViewerHash() {
    const hash = window.location.hash || "";
    if (hash.startsWith("#sheet=")) {
      const targetKey = decodeURIComponent(hash.slice(7));
      if (targetKey && getSection(targetKey)) {
        state.view = targetKey;
      }
      return false;
    }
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
      if (data.sh && state.sections.some((s) => s.key === data.sh)) {
        state.view = data.sh;
      }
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

  // ==================== EXCEL SUB-SHEETS (Sheet 1, Sheet 2, +, Delete & Replace) ====================
  function clonePlainObj(val) {
    if (val == null || typeof val !== "object") return val;
    try { return JSON.parse(JSON.stringify(val)); } catch (_) { return val; }
  }

  function cloneWorkbookLite(wb) {
    if (!wb || typeof wb !== "object") return null;
    if (wb._wbRef) return { ...wb };
    if (wb._wbExternal || estimateWbCellCount(wb) > 500) {
      if (wb._wbId) wbRamCache.set(wb._wbId, wb);
      return wb;
    }
    return clonePlainObj(wb);
  }

  function captureSubSheetState(sec, id, name) {
    return {
      id: id || "sheet1",
      name: String(name || "Sheet 1").trim().slice(0, 32) || "Sheet 1",
      sheetLayout: sec && sec.sheetLayout ? sec.sheetLayout : "",
      trackerTitle: sec && sec.trackerTitle ? sec.trackerTitle : "",
      bannerTitle: sec && sec.bannerTitle ? sec.bannerTitle : "",
      extraColumns: Array.isArray(sec && sec.extraColumns) ? clonePlainObj(sec.extraColumns) : [],
      hiddenCols: Array.isArray(sec && sec.hiddenCols) ? [...sec.hiddenCols] : [],
      ivLabels: sec && sec.ivLabels && typeof sec.ivLabels === "object" ? clonePlainObj(sec.ivLabels) : {},
      sheetStyle: sec && sec.sheetStyle && typeof sec.sheetStyle === "object" ? clonePlainObj(sec.sheetStyle) : null,
      linkedExcel: sec && sec.linkedExcel && typeof sec.linkedExcel === "object" ? clonePlainObj(sec.linkedExcel) : null,
      workbookData: sec && sec.workbookData && typeof sec.workbookData === "object" ? cloneWorkbookLite(sec.workbookData) : null,
      sheetDisplayMode: getSheetDisplayMode(sec),
    };
  }

  function applySubSheetToSection(sec, sub) {
    if (!sec || !sub) return;
    sec.activeSubSheetId = sub.id;
    sec.sheetLayout = sub.sheetLayout || "";
    if (sub.trackerTitle) sec.trackerTitle = sub.trackerTitle;
    else delete sec.trackerTitle;
    if (sub.bannerTitle) sec.bannerTitle = sub.bannerTitle;
    else delete sec.bannerTitle;
    sec.extraColumns = Array.isArray(sub.extraColumns) ? clonePlainObj(sub.extraColumns) : [];
    sec.hiddenCols = Array.isArray(sub.hiddenCols) ? [...sub.hiddenCols] : [];
    sec.ivLabels = sub.ivLabels && typeof sub.ivLabels === "object" ? clonePlainObj(sub.ivLabels) : {};
    sec.sheetStyle = sub.sheetStyle && typeof sub.sheetStyle === "object" ? clonePlainObj(sub.sheetStyle) : null;
    sec.linkedExcel = sub.linkedExcel && typeof sub.linkedExcel === "object" ? clonePlainObj(sub.linkedExcel) : null;
    if (sub.workbookData && typeof sub.workbookData === "object") sec.workbookData = cloneWorkbookLite(sub.workbookData);
    else delete sec.workbookData;
    sec.sheetDisplayMode = (sub.sheetDisplayMode === "excel-embed" || sub.sheetDisplayMode === "hidden" || sub.sheetDisplayMode === "deleted") ? sub.sheetDisplayMode : "builtin";
  }

  function commitActiveSubSheet(sec) {
    if (!sec || !Array.isArray(sec.subSheets) || !sec.subSheets.length) return;
    const curId = sec.activeSubSheetId || sec.subSheets[0].id;
    const idx = sec.subSheets.findIndex((s) => s.id === curId);
    const targetIdx = idx >= 0 ? idx : 0;
    const existingName = (sec.subSheets[targetIdx] && sec.subSheets[targetIdx].name) || "Sheet 1";
    sec.subSheets[targetIdx] = captureSubSheetState(sec, sec.subSheets[targetIdx].id || curId, existingName);
  }

  function ensureSectionHasSubSheets(sec) {
    if (!sec) return false;
    let changed = false;
    if (!Array.isArray(sec.subSheets) || sec.subSheets.length === 0) {
      sec.subSheets = [captureSubSheetState(sec, "sheet1", "Sheet 1")];
      sec.activeSubSheetId = "sheet1";
      changed = true;
    }
    if (!sec.activeSubSheetId || !sec.subSheets.some((s) => s.id === sec.activeSubSheetId)) {
      sec.activeSubSheetId = sec.subSheets[0].id;
      changed = true;
    }
    return changed;
  }

  function getFirstSubSheetId(sec) {
    if (sec && Array.isArray(sec.subSheets) && sec.subSheets.length && sec.subSheets[0].id) {
      return sec.subSheets[0].id;
    }
    return "sheet1";
  }

  function getActiveSubSheetId(sec) {
    if (!sec) return "sheet1";
    ensureSectionHasSubSheets(sec);
    return sec.activeSubSheetId || getFirstSubSheetId(sec);
  }

  function getActiveSubSheet(sec) {
    if (!sec) return null;
    ensureSectionHasSubSheets(sec);
    return sec.subSheets.find((s) => s.id === sec.activeSubSheetId) || sec.subSheets[0];
  }

  function getRecordSubSheetId(rec, sec) {
    if (rec && rec.extra && rec.extra.__sheetId) return String(rec.extra.__sheetId);
    return getFirstSubSheetId(sec);
  }

  function isRecordInSubSheet(rec, sec, subId) {
    if (!rec || !sec || rec.section !== sec.key) return false;
    return getRecordSubSheetId(rec, sec) === String(subId || getFirstSubSheetId(sec));
  }

  function isRecordInActiveSubSheet(rec, sec) {
    return isRecordInSubSheet(rec, sec, getActiveSubSheetId(sec));
  }

  function switchSubSheet(sec, subId) {
    if (!sec || !subId) return;
    ensureSectionHasSubSheets(sec);
    if (sec.activeSubSheetId === subId) return;
    commitActiveSubSheet(sec);
    const target = sec.subSheets.find((s) => s.id === subId);
    if (!target) return;
    applySubSheetToSection(sec, target);
    resetExcelSelectionForSection("");
    if (!isViewerMode()) {
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
    }
    render();
  }

  function renameSubSheet(sec, subId) {
    if (isViewerMode() || !sec) return;
    ensureSectionHasSubSheets(sec);
    const sub = sec.subSheets.find((s) => s.id === (subId || sec.activeSubSheetId));
    if (!sub) return;
    const next = prompt("Rename sheet tab:", sub.name || "Sheet 1");
    if (next === null) return;
    const trimmed = next.trim().slice(0, 32);
    if (!trimmed) return;
    sub.name = trimmed;
    saveJSON(STORAGE_KEY_SECTIONS, state.sections);
    syncWorkspaceToCloud();
    showToast(`Renamed tab to "${trimmed}"`);
    renderPreservingTableScroll(null);
  }

  function createNewSubSheet(sec, opts) {
    if (isViewerMode() || !sec) return null;
    ensureSectionHasSubSheets(sec);
    commitActiveSubSheet(sec);
    const o = opts || {};
    let idx = sec.subSheets.length + 1;
    let candidate = String(o.name || "").trim().slice(0, 32);
    if (!candidate) {
      while (sec.subSheets.some((s) => s.name.toLowerCase() === `sheet ${idx}`)) idx++;
      candidate = `Sheet ${idx}`;
    }
    const newId = "sh-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 5);
    const isVisa21 = o.layout === "issue-visa-excel";
    const newSub = {
      id: newId,
      name: candidate,
      sheetLayout: isVisa21 ? "issue-visa-excel" : "",
      trackerTitle: `${sec.label} — ${candidate}`,
      bannerTitle: isVisa21 ? `${sec.label} — ${candidate}` : "",
      extraColumns: [],
      hiddenCols: [],
      ivLabels: {},
      sheetStyle: getSheetStyle(null),
      linkedExcel: null,
    };
    sec.subSheets.push(newSub);
    applySubSheetToSection(sec, newSub);
    resetExcelSelectionForSection("");
    saveJSON(STORAGE_KEY_SECTIONS, state.sections);
    syncWorkspaceToCloud();
    return newSub;
  }

  function openAddSubSheetModal(sec) {
    if (isViewerMode() || !sec) return;
    ensureSectionHasSubSheets(sec);
    let idx = sec.subSheets.length + 1;
    while (sec.subSheets.some((s) => s.name.toLowerCase() === `sheet ${idx}`)) idx++;
    const defaultName = `Sheet ${idx}`;
    openExcelToolModal(
      `New Sheet Tab — ${sec.label}`,
      "Add another Microsoft Excel sheet inside this button (Sheet 1, Sheet 2, ...)",
      `
        <div class="new-subsheet-box">
          <div class="form-field">
            <label for="newSubSheetNameInput">Sheet Tab Name</label>
            <input type="text" id="newSubSheetNameInput" maxlength="32" value="${escapeHtml(defaultName)}" placeholder="e.g., Sheet 2, Al Jubail, Monthly..." />
          </div>
          <div class="new-subsheet-actions">
            <button type="button" id="createSubBlankBtn" class="btn btn-primary btn-sm">📄 Create Blank Excel Sheet</button>
            <button type="button" id="createSubWbBtn" class="btn btn-excel-replace btn-sm">📊 Blank Excel Grid (Formulas &amp; Merges)</button>
            <button type="button" id="createSubVisa21Btn" class="btn btn-sheet-quick btn-sm">📊 Create 21-Col Visa Sheet</button>
            <button type="button" id="createSubImportBtn" class="btn btn-secondary btn-sm">📥 Create &amp; Upload Excel / PDF</button>
            <button type="button" id="createSubLinkBtn" class="btn btn-secondary btn-sm">🔗 Create &amp; Paste OneDrive / Google Link</button>
          </div>
        </div>
      `
    );
    const getChosenName = () => {
      const inp = document.getElementById("newSubSheetNameInput");
      return (inp && inp.value.trim()) ? inp.value.trim() : defaultName;
    };
    const bBlank = document.getElementById("createSubBlankBtn");
    if (bBlank) bBlank.addEventListener("click", () => {
      const created = createNewSubSheet(sec, { name: getChosenName(), layout: "" });
      closeDynamicOverlay();
      render();
      if (created) showToast(`✓ Added "${created.name}"`);
    });
    const bWb = document.getElementById("createSubWbBtn");
    if (bWb) bWb.addEventListener("click", () => {
      const subName = getChosenName();
      const created = createNewSubSheet(sec, { name: subName, layout: "excel-workbook" });
      if (created) {
        sec.workbookData = createBlankWorkbookData(subName);
        sec.sheetLayout = "excel-workbook";
        sec.sheetDisplayMode = "builtin";
        commitActiveSubSheet(sec);
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
      }
      closeDynamicOverlay();
      render();
      if (created) showToast(`✓ Added Excel Worksheet "${created.name}" (with Formulas & Merges)`);
    });
    const bVisa = document.getElementById("createSubVisa21Btn");
    if (bVisa) bVisa.addEventListener("click", () => {
      const created = createNewSubSheet(sec, { name: getChosenName(), layout: "issue-visa-excel" });
      closeDynamicOverlay();
      render();
      if (created) showToast(`✓ Added 21-col sheet "${created.name}"`);
    });
    const bImp = document.getElementById("createSubImportBtn");
    if (bImp) bImp.addEventListener("click", () => {
      const created = createNewSubSheet(sec, { name: getChosenName(), layout: "" });
      closeDynamicOverlay();
      render();
      if (created) openImportModal(sec.key);
    });
    const bLnk = document.getElementById("createSubLinkBtn");
    if (bLnk) bLnk.addEventListener("click", () => {
      const created = createNewSubSheet(sec, { name: getChosenName(), layout: "" });
      closeDynamicOverlay();
      render();
      if (created) openLinkedExcelModal(sec);
    });
  }

  function deleteActiveSubSheet(sec, subIdArg) {
    if (isViewerMode() || !sec) return;
    ensureSectionHasSubSheets(sec);
    commitActiveSubSheet(sec);
    const targetId = subIdArg || sec.activeSubSheetId || sec.subSheets[0].id;
    const idx = sec.subSheets.findIndex((s) => s.id === targetId);
    if (idx < 0) return;
    const targetSub = sec.subSheets[idx];
    const matchingRecs = state.records.filter((r) => isRecordInSubSheet(r, sec, targetSub.id));
    const removedIds = matchingRecs.map((r) => r.id);

    if (sec.subSheets.length > 1) {
      if (!confirm(`Delete sheet tab "${targetSub.name}" (${matchingRecs.length} row${matchingRecs.length === 1 ? "" : "s"}) from ${sec.label}?`)) return;
      state.records = state.records.filter((r) => !isRecordInSubSheet(r, sec, targetSub.id));
      sec.subSheets.splice(idx, 1);
      const nextIdx = Math.max(0, idx - 1);
      applySubSheetToSection(sec, sec.subSheets[nextIdx]);
      resetExcelSelectionForSection("");
      saveJSON(STORAGE_KEY_RECORDS, state.records);
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      if (removedIds.length) deleteRecordsFromCloud(removedIds);
      syncWorkspaceToCloud();
      render();
      showToast(`🗑 Deleted "${targetSub.name}"`);
      return;
    }

    if (!confirm(`Delete & clear "${targetSub.name}" (${matchingRecs.length} row${matchingRecs.length === 1 ? "" : "s"}) in ${sec.label} so you can bring a brand new sheet?`)) return;
    state.records = state.records.filter((r) => r.section !== sec.key);
    sec.extraColumns = [];
    sec.hiddenCols = [];
    sec.sheetLayout = "";
    sec.ivLabels = {};
    sec.trackerTitle = `${sec.label} Tracker`;
    sec.bannerTitle = "";
    sec.sheetStyle = getSheetStyle(null);
    sec.linkedExcel = { url: "", name: "", embedUrl: "", embedOpen: false, msClientId: "", autoSync: false, disabled: true };
    sec.sheetDisplayMode = "deleted";
    sec.subSheets = [captureSubSheetState(sec, targetSub.id, "Sheet 1")];
    sec.activeSubSheetId = targetSub.id;
    resetExcelSelectionForSection("");
    saveJSON(STORAGE_KEY_RECORDS, state.records);
    saveJSON(STORAGE_KEY_SECTIONS, state.sections);
    if (removedIds.length) deleteRecordsFromCloud(removedIds);
    syncWorkspaceToCloud();
    render();
    showToast(`🗑 Sheet deleted in ${sec.label} — choose any option below to add a new sheet!`);
    const b4 = document.getElementById("afterDelBlankBtn");
    if (b4) b4.addEventListener("click", () => { closeDynamicOverlay(); showToast("Fresh blank Sheet 1 ready!"); });
  }

  function ensureAllSectionsHaveColumns(syncCloud) {
    let changed = false;
    state.sections.forEach((sec) => {
      if (!Array.isArray(sec.extraColumns)) {
        sec.extraColumns = getDefaultExtraColumnsForSection(sec.key);
        changed = true;
      }
      if (ensureSectionHasSubSheets(sec)) changed = true;
    });
    const firstSec = state.sections[0];
    if (firstSec && !firstSec.migratedNewVisa) {
      // Move pre-attached Al Jubail link off Issue Visa (if unused) onto dedicated New Visa page
      const ivSec = state.sections.find((s) => s.key === "issue-visa");
      if (ivSec && ivSec.linkedExcel && ivSec.linkedExcel.url === DEFAULT_JUBAIL_ONEDRIVE_LINK.url && !ivSec.linkedExcel.lastSyncAt) {
        delete ivSec.linkedExcel;
        commitActiveSubSheet(ivSec);
      }
      if (!state.sections.some((s) => s.key === "new-visa")) {
        const ivIdx = state.sections.findIndex((s) => s.key === "issue-visa");
        const nvSec = getDefaultNewVisaSection();
        ensureSectionHasSubSheets(nvSec);
        if (ivIdx >= 0) state.sections.splice(ivIdx + 1, 0, nvSec);
        else state.sections.push(nvSec);
      } else {
        const nvSec = state.sections.find((s) => s.key === "new-visa");
        if (nvSec && !nvSec.linkedExcel) {
          nvSec.linkedExcel = { ...DEFAULT_JUBAIL_ONEDRIVE_LINK };
          commitActiveSubSheet(nvSec);
        }
      }
      firstSec.migratedNewVisa = true;
      changed = true;
    } else {
      const nvSec = state.sections.find((s) => s.key === "new-visa");
      if (nvSec && !nvSec.linkedExcel) {
        nvSec.linkedExcel = { ...DEFAULT_JUBAIL_ONEDRIVE_LINK };
        commitActiveSubSheet(nvSec);
        changed = true;
      }
    }
    if (firstSec && !firstSec.migratedNewVisaOneDriveV361) {
      let nvSec = state.sections.find((s) => s.key === "new-visa");
      if (!nvSec) {
        const ivIdx = state.sections.findIndex((s) => s.key === "issue-visa");
        nvSec = getDefaultNewVisaSection();
        ensureSectionHasSubSheets(nvSec);
        if (ivIdx >= 0) state.sections.splice(ivIdx + 1, 0, nvSec);
        else state.sections.push(nvSec);
      } else {
        const prev = nvSec.linkedExcel || {};
        nvSec.linkedExcel = {
          ...DEFAULT_JUBAIL_ONEDRIVE_LINK,
          ...prev,
          name: DEFAULT_JUBAIL_ONEDRIVE_LINK.name,
          url: DEFAULT_JUBAIL_ONEDRIVE_LINK.url,
          autoSync: true,
          disabled: false,
        };
        nvSec.sheetDisplayMode = "excel-embed";
        commitActiveSubSheet(nvSec);
      }
      firstSec.migratedNewVisaOneDriveV361 = true;
      changed = true;
    }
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

  function toSafeNumber(v) {
    if (typeof v === "number") return Number.isFinite(v) ? v : 0;
    const cleaned = String(v == null ? "" : v).replace(/[^0-9.-]/g, "");
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : 0;
  }

  function calcStats(records) {
    let cost = 0, paid = 0, due = 0, pending = 0;
    for (const r of records) {
      const rCost = toSafeNumber(r.cost);
      const rPaid = toSafeNumber(r.paid);
      const rDue = Math.max(0, rCost - rPaid);
      cost += rCost;
      paid += rPaid;
      due += rDue;
      const stStr = String(r.status || "");
      if (rDue > 0 || /pending|unpaid|processing|progress|partial|due|قيد|معلق/i.test(stStr)) {
        pending += 1;
      }
    }
    const paidPct = cost > 0 ? Math.min(100, (paid / cost) * 100) : 0;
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
      const lockMark = isSheetPasswordProtected(sec) ? `<span class="nav-lock-badge" title="${isSheetCurrentlyLocked(sec) ? "Locked with password" : "Password protected (unlocked this session)"}">${isSheetCurrentlyLocked(sec) ? "🔒" : "🔓"}</span>` : "";
      html += `
        <div class="nav-row">
          <button class="nav-item ${active}" data-view="${escapeHtml(sec.key)}">
            <span class="nav-icon">${iconSvg}</span>
            <span class="nav-label">${escapeHtml(sec.label)}</span>
            ${lockMark}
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
      if (isSheetCurrentlyLocked(sec)) {
        document.body.classList.remove("excel-fullscreen");
        container.innerHTML = renderLockedSheetCardHTML(sec);
        bindLockedSheetEvents(sec);
      } else if (sec.sheetLayout === "excel-workbook" && sec.workbookData && sec.workbookData._wbRef) {
        hydrateWorkbookIfNeeded(sec);
        container.innerHTML = `
          <section class="card" style="padding:38px 24px;text-align:center;">
            <div style="font-size:32px;margin-bottom:10px;">📊</div>
            <h2 style="margin:0 0 6px;font-size:16px;">Loading Exact Excel Workbook…</h2>
            <p style="margin:0;color:var(--text-muted);font-size:13px;">${escapeHtml(sec.workbookData.fileName || sec.label)} — syncing all rows, merges, colors &amp; live formulas</p>
          </section>
        `;
      } else {
        if (isWorkbookSheet(sec)) {
          container.innerHTML = renderWorkbookSheetHTML(sec);
          bindWorkbookEvents(sec);
        } else {
          container.innerHTML = renderDetailHTML(sec);
          bindDetailEvents(sec);
        }
      }
    }
  }

  // ==================== HOME VIEW ====================
  function parseFlexibleDate(raw) {
    const s = String(raw || "").trim();
    if (!s) return null;
    // ISO YYYY-MM-DD or YYYY/MM/DD
    let m = s.match(/\b(20\d{2})[-/](\d{1,2})[-/](\d{1,2})\b/);
    if (m) {
      const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
      return Number.isNaN(d.getTime()) ? null : d;
    }
    // DD/MM/YYYY or DD-MM-YYYY (also handles MM/DD/YYYY when second segment > 12)
    m = s.match(/\b(\d{1,2})[-/](\d{1,2})[-/](20\d{2})\b/);
    if (m) {
      let a = Number(m[1]), b = Number(m[2]), y = Number(m[3]);
      let day = a, mon = b;
      if (b > 12 && a <= 12) { mon = a; day = b; }
      const d = new Date(y, mon - 1, day);
      return Number.isNaN(d.getTime()) ? null : d;
    }
    return null;
  }

  function calcExpiryStats(records, sec) {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const soonEnd = todayStart + 30 * 86400000;
    const expiryColIds = new Set();
    if (sec && Array.isArray(sec.extraColumns)) {
      sec.extraColumns.forEach((c) => {
        const lbl = String((c && c.label) || "");
        const id = String((c && c.id) || "");
        if (/expir|iqama|end\s*date|valid|انتهاء|صلاحية|اقامة|إقامة/i.test(lbl) || /expir|iqama/i.test(id)) {
          expiryColIds.add(id);
        }
      });
    }
    let expired = 0;
    let soon = 0;
    for (const r of records) {
      const statusStr = String(r.status || "").toLowerCase();
      if (/expired|منتهي/.test(statusStr)) {
        expired++;
        continue;
      }
      const candidates = [];
      if (r.expiryDate) candidates.push(r.expiryDate);
      if (r.notes && /exp|انتهاء|iqama|إقامة|اقامة|20\d{2}[-/]/i.test(String(r.notes))) {
        candidates.push(r.notes);
      }
      if (r.extra && typeof r.extra === "object") {
        Object.keys(r.extra).forEach((k) => {
          if (expiryColIds.has(k) || /expir|iqama/i.test(k)) {
            candidates.push(r.extra[k]);
          }
        });
      }
      let bestDate = null;
      for (const c of candidates) {
        const parsed = parseFlexibleDate(c);
        if (parsed) { bestDate = parsed.getTime(); break; }
      }
      if (bestDate !== null) {
        if (bestDate < todayStart) expired++;
        else if (bestDate <= soonEnd) soon++;
      }
    }
    return { expired, soon };
  }

  function renderHomeHTML() {
    const yrRecs = getYearRecords();
    const overall = calcStats(yrRecs);
    const bySec = {};
    const expBySec = {};
    const lockedBySec = {};
    let totalExpired = 0;
    let totalSoon = 0;
    let transferCount = 0;
    let visaCount = 0;
    let workerCount = 0;
    let lockedPagesCount = 0;

    for (const sec of state.sections) {
      const isLocked = isSheetCurrentlyLocked(sec);
      lockedBySec[sec.key] = isLocked;
      const secRecs = yrRecs.filter((r) => r.section === sec.key);
      const st = calcStats(secRecs);
      const ex = isLocked ? { expired: 0, soon: 0 } : calcExpiryStats(secRecs, sec);
      bySec[sec.key] = st;
      expBySec[sec.key] = ex;
      if (isLocked) {
        lockedPagesCount++;
      } else {
        totalExpired += ex.expired;
        totalSoon += ex.soon;
      }
      const keyLbl = `${sec.key} ${sec.label}`.toLowerCase();
      if (/transfer|تنازل|kafala/.test(keyLbl)) transferCount += st.count;
      else if (/visa|تأشير/.test(keyLbl)) visaCount += st.count;
      else if (/worker|employee|عامل|عمال/.test(keyLbl)) workerCount += st.count;
    }

    const duePct = overall.cost > 0 ? ((overall.due / overall.cost) * 100).toFixed(1) : "0.0";
    const cur = state.config.currency || "SAR";
    const totalVisibleCount = overall.count;
    const otherCount = Math.max(0, totalVisibleCount - transferCount - visaCount - workerCount);

    return `
      <section class="kpi-grid home-kpi-fin">
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Total Amount (All Sections)</span>
            <span class="kpi-chip kpi-chip-teal">${overall.count} Total</span>
          </div>
          <div class="kpi-value dark">${fmtMoney(overall.cost)}</div>
          <div class="kpi-foot">
            <span>Across ${state.sections.length} pages${lockedPagesCount ? ` (${lockedPagesCount} locked)` : ""}</span>
            <strong>${escapeHtml(cur)}</strong>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Total Paid / Deposit</span>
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

      <section class="home-emp-strip">
        <div class="home-emp-card teal">
          <div class="home-emp-ico">👥</div>
          <div>
            <div class="home-emp-label">Total Employees</div>
            <div class="home-emp-val">${totalVisibleCount}</div>
            <div class="home-emp-sub">All active pages</div>
          </div>
        </div>
        <div class="home-emp-card blue">
          <div class="home-emp-ico">🔁</div>
          <div>
            <div class="home-emp-label">Transfer</div>
            <div class="home-emp-val">${transferCount}</div>
            <div class="home-emp-sub">Transfer employees</div>
          </div>
        </div>
        <div class="home-emp-card indigo">
          <div class="home-emp-ico">🛂</div>
          <div>
            <div class="home-emp-label">Visa</div>
            <div class="home-emp-val">${visaCount}</div>
            <div class="home-emp-sub">Visa &amp; New Visa</div>
          </div>
        </div>
        <div class="home-emp-card slate">
          <div class="home-emp-ico">🧑‍💼</div>
          <div>
            <div class="home-emp-label">New Workers</div>
            <div class="home-emp-val">${workerCount}${otherCount ? ` <small>+${otherCount}</small>` : ""}</div>
            <div class="home-emp-sub">${otherCount ? "Workers + other pages" : "Worker sheets"}</div>
          </div>
        </div>
        <div class="home-emp-card red">
          <div class="home-emp-ico">⚠️</div>
          <div>
            <div class="home-emp-label">Iqama Expired</div>
            <div class="home-emp-val">${totalExpired}</div>
            <div class="home-emp-sub">Needs renewal now</div>
          </div>
        </div>
        <div class="home-emp-card amber">
          <div class="home-emp-ico">⏳</div>
          <div>
            <div class="home-emp-label">Expiring Soon</div>
            <div class="home-emp-val">${totalSoon}</div>
            <div class="home-emp-sub">Within next 30 days</div>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Every Page Summary (${state.sections.length} Pages)</h2>
            <span class="card-hint">Click any page card to open • Shows Employees, Paid, Due, Pending, Expired &amp; Expiring Soon</span>
          </div>
          ${isViewerMode() ? "" : `
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <button class="btn btn-primary btn-sm" id="homeOpenExactExcelBtn" title="Upload any .xlsx Excel file and open it exactly like Microsoft Excel">📂 Open Exact Excel (.xlsx)</button>
              <button class="btn btn-secondary btn-sm" id="homeAddSectionBtn">+ Add Page</button>
            </div>
          `}
        </div>
        <div class="home-pages-grid">
          ${state.sections.map((sec) => {
            const st = bySec[sec.key];
            const ex = expBySec[sec.key];
            const isLocked = lockedBySec[sec.key];
            const mode = getSheetDisplayMode(sec);
            const hasLiveExcel = Boolean(mode === "excel-embed" && sec.linkedExcel && !sec.linkedExcel.disabled && sec.linkedExcel.url);
            const statusChip = isLocked
              ? `<span class="hp-chip lock">🔒 Locked</span>`
              : hasLiveExcel
                ? `<span class="hp-chip live">📗 Live Excel</span>`
                : mode === "hidden"
                  ? `<span class="hp-chip muted">Hidden</span>`
                  : mode === "deleted"
                    ? `<span class="hp-chip red">Deleted</span>`
                    : `<span class="hp-chip ok">Active</span>`;
            const iconSvg = ICONS[sec.icon] || ICONS.document;
            return `
              <div class="home-page-card${isLocked ? " is-locked" : ""}" data-jump="${escapeHtml(sec.key)}" role="button" tabindex="0">
                <div class="hp-head">
                  <div class="hp-title-wrap">
                    <span class="hp-ico">${iconSvg}</span>
                    <span class="hp-name">${escapeHtml(sec.label)}</span>
                  </div>
                  ${statusChip}
                </div>
                ${isLocked ? `
                  <div class="hp-locked-msg">🔒 Password protected — click to unlock &amp; view full summary</div>
                ` : `
                  <div class="hp-metrics">
                    <div class="hp-metric">
                      <span>Employees</span>
                      <strong>${st.count}</strong>
                    </div>
                    <div class="hp-metric">
                      <span>Pending</span>
                      <strong class="${st.pending > 0 ? "txt-amber" : ""}">${st.pending}</strong>
                    </div>
                    <div class="hp-metric">
                      <span>Expired</span>
                      <strong class="${ex.expired > 0 ? "txt-red" : ""}">${ex.expired}</strong>
                    </div>
                    <div class="hp-metric">
                      <span>Soon (30d)</span>
                      <strong class="${ex.soon > 0 ? "txt-amber" : ""}">${ex.soon}</strong>
                    </div>
                  </div>
                  <div class="hp-fin">
                    <div>
                      <span class="hp-fin-lbl">Paid</span>
                      <span class="hp-fin-val green">${fmtMoney(st.paid)}</span>
                    </div>
                    <div style="text-align:right;">
                      <span class="hp-fin-lbl">Due</span>
                      <span class="hp-fin-val ${st.due > 0 ? "red" : "zero"}">${fmtMoney(st.due)}</span>
                    </div>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${Math.min(100, st.paidPct)}%"></div>
                  </div>
                  ${hasLiveExcel ? `<div class="hp-live-note">Rows synced inside app: ${st.count} (OneDrive iframe edits stay in Excel)</div>` : ""}
                `}
              </div>
            `;
          }).join("")}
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
          ${(() => {
            const thm = APP_THEMES[state.appTheme] || APP_THEMES.classic;
            return `
              <div class="chart-legend">
                <span class="legend-item"><span class="legend-dot" style="background:${thm.chartCost}"></span>Total Cost</span>
                <span class="legend-item"><span class="legend-dot" style="background:${thm.chartPaid}"></span>Paid</span>
                <span class="legend-item"><span class="legend-dot" style="background:${thm.chartDue}"></span>Due</span>
              </div>
            `;
          })()}
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Quick Status Overview</h2>
            <span class="card-hint">Live Totals</span>
          </div>
          <div class="mini-stats-pair" style="margin-top:4px;">
            <div class="mini-stat green">
              <div class="mini-stat-label">Collection Rate</div>
              <div class="mini-stat-val">${overall.paidPct.toFixed(1)}%</div>
            </div>
            <div class="mini-stat amber">
              <div class="mini-stat-label">Pending Items</div>
              <div class="mini-stat-val">${overall.pending}</div>
            </div>
          </div>
          <div class="mini-stats-pair" style="margin-top:10px;">
            <div class="mini-stat red">
              <div class="mini-stat-label">Iqama Expired</div>
              <div class="mini-stat-val">${totalExpired}</div>
            </div>
            <div class="mini-stat amber">
              <div class="mini-stat-label">Expiring (30d)</div>
              <div class="mini-stat-val">${totalSoon}</div>
            </div>
          </div>
          <p class="home-exp-tip">💡 Tip: Any row with Status <strong>"Expired"</strong> or an expiry date in <strong>Notes / Iqama Expiry</strong> columns is automatically counted above.</p>
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <h2 class="card-title">Complete Accounts &amp; Employee Summary</h2>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="card-hint">Live totals synced with all ${state.sections.length} pages</span>
            <button class="btn btn-excel-file btn-sm" id="homeOpenFileMenuBtn">File ▾</button>
            ${isViewerMode() ? "" : `<button class="btn btn-sheet-quick btn-sm" id="homeSummaryAddSecBtn">+ Add Section Row</button>`}
            <button class="btn btn-secondary btn-sm" id="copyHomeSummaryBtn">📋 Copy Summary</button>
          </div>
        </div>
        <div class="table-scroll">
          <table class="excel-table">
            <thead>
              <tr>
                <th>Section</th>
                <th class="center">Employees</th>
                <th class="center">Pending</th>
                <th class="center">Expired</th>
                <th class="center">Soon (30d)</th>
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
                const ex = expBySec[sec.key];
                const isLocked = lockedBySec[sec.key];
                return `
                  <tr>
                    <td class="cell-strong">${escapeHtml(sec.label)}${isLocked ? ` <span title="Locked">🔒</span>` : ""}</td>
                    <td class="center">${isLocked ? "—" : st.count}</td>
                    <td class="center">${isLocked ? "—" : st.pending}</td>
                    <td class="center ${!isLocked && ex.expired > 0 ? "cell-red" : ""}">${isLocked ? "—" : ex.expired}</td>
                    <td class="center ${!isLocked && ex.soon > 0 ? "txt-amber" : ""}">${isLocked ? "—" : ex.soon}</td>
                    <td class="num cell-strong">${isLocked ? "🔒" : fmtMoney(st.cost)}</td>
                    <td class="num cell-green">${isLocked ? "🔒" : fmtMoney(st.paid)}</td>
                    <td class="num ${!isLocked && st.due > 0 ? "cell-red" : "cell-zero"}">${isLocked ? "🔒" : fmtMoney(st.due)}</td>
                    <td class="center cell-strong">${isLocked ? "—" : `${st.paidPct.toFixed(1)}%`}</td>
                    <td class="center">
                      <button class="open-sheet-btn" data-jump="${escapeHtml(sec.key)}">${isLocked ? "Unlock →" : "Open →"}</button>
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
                <td class="center ${totalExpired > 0 ? "cell-red" : ""}">${totalExpired}</td>
                <td class="center ${totalSoon > 0 ? "txt-amber" : ""}">${totalSoon}</td>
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

    const thm = APP_THEMES[state.appTheme] || APP_THEMES.classic;
    const gridStroke = thm.dark ? "#2a364f" : "#e2e8f0";
    const axisStroke = thm.dark ? "#3b4b6b" : "#cbd5e1";
    const axisText = thm.dark ? "#94a3b8" : "#64748b";
    const labelText = thm.dark ? "#e2e8f0" : "#334155";

    let gridLines = "";
    for (let v = 0; v <= maxVal; v += step) {
      const y = padT + plotH - (v / maxVal) * plotH;
      gridLines += `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="${gridStroke}" stroke-width="1"/>
        <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="${axisText}" font-size="11" font-weight="600">
          ${v === 0 ? "0" : (v / 1000).toFixed(v % 1000 === 0 ? 0 : 1) + "k"}
        </text>
      `;
    }

    const groupW = plotW / count;
    const barW = Math.min(26, Math.max(12, (groupW - 32) / 3));
    const gap = 4;
    const colors = [
      { field: "cost", color: thm.chartCost },
      { field: "paid", color: thm.chartPaid },
      { field: "due",  color: thm.chartDue },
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
        <text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" fill="${labelText}" font-size="12" font-weight="700" style="cursor:pointer" data-jump="${escapeHtml(sec.key)}">
          ${escapeHtml(shortLbl)}
        </text>
      `;
    });

    return `
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Accounts bar chart">
        ${gridLines}
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="${axisStroke}" stroke-width="1.5"/>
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
    const homeOpenExactExcel = document.getElementById("homeOpenExactExcelBtn");
    if (homeOpenExactExcel) homeOpenExactExcel.addEventListener("click", () => openImportModal("__new_page__"));
    const homeSummaryAddSec = document.getElementById("homeSummaryAddSecBtn");
    if (homeSummaryAddSec) homeSummaryAddSec.addEventListener("click", () => openSectionModal(null));
    const homeFileBtn = document.getElementById("homeOpenFileMenuBtn");
    if (homeFileBtn) homeFileBtn.addEventListener("click", () => openExcelFileBackstage(null, "info"));

    const copyHomeBtn = document.getElementById("copyHomeSummaryBtn");
    if (copyHomeBtn) {
      copyHomeBtn.addEventListener("click", () => {
        const yrRecs = getYearRecords();
        const overall = calcStats(yrRecs);
        const cur = state.config.currency || "SAR";
        let sumExp = 0, sumSoon = 0;
        const lines = [
          ["Section", "Employees", "Pending", "Expired", "Expiring (30d)", `Total Cost (${cur})`, `Total Paid (${cur})`, `Total Due (${cur})`, "Paid %"].join("\t"),
          ...state.sections.map((sec) => {
            const recs = yrRecs.filter((r) => r.section === sec.key);
            const st = calcStats(recs);
            const ex = calcExpiryStats(recs, sec);
            sumExp += ex.expired;
            sumSoon += ex.soon;
            return [sec.label, st.count, st.pending, ex.expired, ex.soon, st.cost, st.paid, st.due, st.paidPct.toFixed(1) + "%"].join("\t");
          }),
          ["Grand Total", overall.count, overall.pending, sumExp, sumSoon, overall.cost, overall.paid, overall.due, overall.paidPct.toFixed(1) + "%"].join("\t"),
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
    headerSelected: false,
    cols: new Set(),
    lastColIdx: -1,
    rows: new Set(),
    lastRowIdx: -1,
    activeCell: null, // { recId, colKey, colIdx, rowIdx, addr }
    draggingCols: false,
    draggingRows: false,
  };

  const excelClip = {
    text: "",
    isCut: false,
    cutRecId: "",
    cutColKey: "",
    formatPainterStyle: null,
  };

  function resetExcelSelectionForSection(secKey) {
    if (excelSel.sectionKey !== secKey) {
      excelSel.sectionKey = secKey || "";
      excelSel.allSelected = false;
      excelSel.headerSelected = false;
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
      headerStyle: {},
      freezeHeader: true,
      freezeCols: 0,
      showGridlines: true,
      showHeadings: true,
      showFormulaBar: true,
      showBanner: true,
      wrapText: false,
      zoom: 100,
      rowDensity: "normal",
      rtl: false,
      pageOrientation: "landscape",
      pageMargins: "normal",
      pageSize: "A4",
      printGridlines: true,
      printHeadings: false,
      printArea: null,
      tableTheme: "default",
      condFmt: false,
      focusCell: false,
      focusColor: "#d9ead3",
      recentFocusColors: ["#d9ead3", "#fff200"],
      lastFillColor: "#fff200",
      lastTextColor: "#dc2626",
      recentFillColors: ["#4f81bd", "#9bbb59"],
      recentTextColors: ["#dc2626", "#1f497d"],
      wbFreezeRows: 0,
      wbFreezeCols: 0,
      showSlicer: false,
      showSparklines: false,
      pageLayoutView: false,
    };
    if (!sec) return defaultObj;
    if (!sec.sheetStyle || typeof sec.sheetStyle !== "object") {
      sec.sheetStyle = { ...defaultObj };
    }
    const st = sec.sheetStyle;
    if (!st.colStyles || typeof st.colStyles !== "object") st.colStyles = {};
    if (!st.cellStyles || typeof st.cellStyles !== "object") st.cellStyles = {};
    if (!st.colWidths || typeof st.colWidths !== "object") st.colWidths = {};
    if (!st.headerStyle || typeof st.headerStyle !== "object") st.headerStyle = {};
    if (typeof st.freezeHeader !== "boolean") st.freezeHeader = true;
    if (typeof st.freezeCols !== "number" || st.freezeCols < 0 || st.freezeCols > 2) st.freezeCols = 0;
    if (typeof st.showGridlines !== "boolean") st.showGridlines = true;
    if (typeof st.showHeadings !== "boolean") st.showHeadings = true;
    if (typeof st.showFormulaBar !== "boolean") st.showFormulaBar = true;
    if (typeof st.showBanner !== "boolean") st.showBanner = true;
    if (typeof st.wrapText !== "boolean") st.wrapText = false;
    if (typeof st.zoom !== "number" || st.zoom < 50 || st.zoom > 200) st.zoom = 100;
    if (!["compact", "normal", "tall"].includes(st.rowDensity)) st.rowDensity = "normal";
    if (typeof st.rtl !== "boolean") st.rtl = false;
    if (!["portrait", "landscape"].includes(st.pageOrientation)) st.pageOrientation = "landscape";
    if (!["normal", "narrow", "wide"].includes(st.pageMargins)) st.pageMargins = "normal";
    if (!["A4", "Letter"].includes(st.pageSize)) st.pageSize = "A4";
    if (typeof st.printGridlines !== "boolean") st.printGridlines = true;
    if (typeof st.printHeadings !== "boolean") st.printHeadings = false;
    if (!["default", "excel-green", "excel-blue", "excel-slate", "excel-purple", "excel-crimson"].includes(st.tableTheme)) st.tableTheme = "default";
    if (typeof st.condFmt !== "boolean") st.condFmt = false;
    if (typeof st.showSlicer !== "boolean") st.showSlicer = false;
    if (typeof st.showSparklines !== "boolean") st.showSparklines = false;
    if (typeof st.pageLayoutView !== "boolean") st.pageLayoutView = false;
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
    if (saved && saved >= 24 && saved <= 800) return saved;
    return getDefaultColWidth(vc);
  }

  function syncExcelTableTotalWidth(tbl) {
    if (!tbl) return 0;
    let total = 0;
    tbl.querySelectorAll("colgroup col").forEach((colEl) => {
      const w = parseFloat(colEl.style.width);
      if (!Number.isNaN(w) && w > 0) total += w;
    });
    if (total > 0) {
      tbl.style.width = Math.round(total) + "px";
    }
    return total;
  }

  function buildColGroupHTML(sec, visibleAllCols, ro) {
    const st = getSheetStyle(sec);
    const scale = (Number(st.zoom) || 100) / 100;
    const dataCols = visibleAllCols
      .map((vc) => {
        const w = Math.max(24, Math.round(getColWidth(sec, vc) * scale));
        return `<col data-col-key="${escapeHtml(vc.colKey)}" style="width:${w}px;" />`;
      })
      .join("");
    const numColW = st.showHeadings === false ? 0 : Math.round(42 * scale);
    const savedActW = Number(st.colWidths["__actions__"]);
    const actBaseW = (savedActW && savedActW >= 40 && savedActW <= 400) ? savedActW : (ro ? 86 : 144);
    const actColW = Math.round(actBaseW * scale);
    return `
      <colgroup>
        <col class="excel-col-rownum" style="width:${numColW}px;" />
        ${dataCols}
        <col data-col-key="__actions__" style="width:${actColW}px;" />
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

  function buildHeaderFormatStyleAttr(sec) {
    const st = getSheetStyle(sec);
    const hs = st.headerStyle || {};
    const rules = [];
    if (hs.bold) rules.push("font-weight:900 !important");
    if (hs.italic) rules.push("font-style:italic !important");
    if (hs.underline) rules.push("text-decoration:underline !important");
    if (hs.bg) rules.push(`background:${hs.bg} !important`);
    if (hs.color) rules.push(`color:${hs.color} !important`);
    if (hs.align) rules.push(`text-align:${hs.align} !important`);
    if (hs.vAlign) rules.push(`vertical-align:${hs.vAlign} !important`);
    return rules.length ? ` style="${rules.join(";")}"` : "";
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
    if (merged.fontSize) rules.push(`font-size:${Number(merged.fontSize)}px !important`);
    if (merged.bg) rules.push(`background:${merged.bg} !important`);
    if (merged.color) rules.push(`color:${merged.color} !important`);
    if (merged.align) rules.push(`text-align:${merged.align} !important`);
    if (merged.vAlign) rules.push(`vertical-align:${merged.vAlign} !important`);
    if (merged.borderStyle === "thick") rules.push("border:2px solid #0f172a !important");
    else if (merged.borderStyle === "all") rules.push("border:1px solid #475569 !important");
    else if (merged.borderStyle === "bottom") rules.push("border-bottom:2.5px solid #0f172a !important");
    else if (merged.borderStyle === "double-bottom") rules.push("border-top:1px solid #4472c4 !important;border-bottom:3px double #4472c4 !important");
    else if (merged.borderStyle === "box-gray") rules.push("border:1px solid #7f7f7f !important");
    else if (merged.borderStyle === "box-double") rules.push("border:3px double #3f3f3f !important");
    else if (merged.borderStyle === "heading-1") rules.push("border-bottom:2px solid #4472c4 !important");
    else if (merged.borderStyle === "heading-2") rules.push("border-bottom:1.5px solid #8faadc !important");
    else if (merged.borderStyle === "heading-3") rules.push("border-bottom:1px solid #b4c6e7 !important");
    else if (merged.borderStyle === "linked") rules.push("border-bottom:3px double #fa7d00 !important");
    else if (merged.borderStyle === "none") rules.push("border-color:transparent !important");
    return rules.length ? ` style="${rules.join(";")}"` : "";
  }

  function getMergedCellFormat(sec, recId, colKey) {
    const st = getSheetStyle(sec);
    return { ...(st.colStyles[colKey] || {}), ...(recId ? (st.cellStyles[`${recId}::${colKey}`] || {}) : {}) };
  }

  const O365_SHAPES_DEF = [
    { key: "rect",    label: "Rectangle", color: "#2563eb", svg: `<rect x="2" y="4" width="20" height="14" rx="1" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2"/>` },
    { key: "round",   label: "Rounded",   color: "#107c41", svg: `<rect x="2" y="4" width="20" height="14" rx="5" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2"/>` },
    { key: "oval",    label: "Circle",    color: "#7c3aed", svg: `<circle cx="12" cy="11" r="7.5" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2"/>` },
    { key: "diamond", label: "Diamond",   color: "#d97706", svg: `<polygon points="12,2 21,11 12,20 3,11" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2"/>` },
    { key: "arrow-r", label: "Arrow →",   color: "#0f766e", svg: `<path d="M3 11h14M12 5l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` },
    { key: "arrow-d", label: "Arrow ↓",   color: "#0284c7", svg: `<path d="M12 3v14M6 12l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` },
    { key: "star",    label: "Star ★",    color: "#eab308", svg: `<polygon points="12,2 15,8.5 22,9.3 17,14 18.3,21 12,17.5 5.7,21 7,14 2,9.3 9,8.5" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.8"/>` },
    { key: "check",   label: "Approved",  color: "#16a34a", svg: `<circle cx="12" cy="11" r="8" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 11.5l2.5 2.5 4.8-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` },
    { key: "warn",    label: "Warning",   color: "#dc2626", svg: `<polygon points="12,3 21,19 3,19" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8"/><path d="M12 9v4M12 16v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>` },
    { key: "cross",   label: "Rejected",  color: "#dc2626", svg: `<circle cx="12" cy="11" r="8" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8"/><path d="M9 8l6 6M15 8l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>` },
    { key: "badge",   label: "Tag Pill",  color: "#0f766e", svg: `<rect x="2" y="5" width="20" height="12" rx="6" fill="currentColor"/>` },
    { key: "callout", label: "Callout",   color: "#4338ca", svg: `<path d="M3 4h18v11H9l-4 4v-4H3z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>` },
  ];

  function renderInlineShapeHTML(token) {
    const parts = String(token || "").slice(9).split("::");
    const key = parts[0] || "rect";
    const def = O365_SHAPES_DEF.find((s) => s.key === key) || O365_SHAPES_DEF[0];
    const col = parts[1] || def.color;
    const lbl = parts.slice(2).join("::") || def.label;
    return `<span class="wb-shape-pill" style="color:${escapeHtml(col)};background:${escapeHtml(col)}18;border:1px solid ${escapeHtml(col)}55;"><svg viewBox="0 0 24 22" width="15" height="14" style="flex-shrink:0;">${def.svg}</svg><span>${escapeHtml(lbl)}</span></span>`;
  }

  // Safe Recursive-Descent Excel Formula Evaluator (=SUM, =AVERAGE, =COUNT, =MIN, =MAX, =IF, =ROUND, + - * / %)
  function lettersToColIdx(letters) {
    let idx = 0;
    const up = String(letters || "").toUpperCase();
    for (let i = 0; i < up.length; i++) {
      idx = idx * 26 + (up.charCodeAt(i) - 64);
    }
    return idx - 1;
  }

  function parseExcelDateSerial(val) {
    if (val == null || val === "") return null;
    if (typeof val === "number" && Number.isFinite(val)) {
      if (val > 20000 && val < 90000) return Math.floor(val);
      return null;
    }
    const s = String(val).trim();
    if (!s) return null;
    let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    if (m) {
      const dt = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
      return Number.isFinite(dt) ? Math.floor(dt / 86400000) + 25569 : null;
    }
    m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
    if (m) {
      const a = Number(m[1]), b = Number(m[2]), yr = Number(m[3]);
      let mon = a, day = b;
      if (a > 12 && b <= 12) { day = a; mon = b; }
      else if (b > 12 && a <= 12) { mon = a; day = b; }
      if (mon >= 1 && mon <= 12 && day >= 1 && day <= 31) {
        const dt = Date.UTC(yr, mon - 1, day);
        return Number.isFinite(dt) ? Math.floor(dt / 86400000) + 25569 : null;
      }
    }
    return null;
  }

  function isDateStringVal(val) {
    if (typeof val !== "string") return false;
    const s = val.trim();
    return /^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(s) || /^\d{1,2}[-/.]\d{1,2}[-/.]\d{4}$/.test(s);
  }

  function evalExcelFormula(rawExpr, getCellValFn, visited) {
    const expr = String(rawExpr || "").trim();
    if (!expr.startsWith("=")) return rawExpr;
    const src = expr.slice(1).trim();
    if (!src) return "";
    let pos = 0;
    const seen = visited || new Set();

    const skipWs = () => { while (pos < src.length && /\s/.test(src[pos])) pos++; };
    const peek = () => { skipWs(); return src[pos] || ""; };
    const toNum = (v) => {
      if (typeof v === "number") return Number.isFinite(v) ? v : 0;
      if (typeof v === "boolean") return v ? 1 : 0;
      const s = String(v == null ? "" : v).replace(/SAR|SR|,/gi, "").trim();
      if (!s) return 0;
      const n = Number(s);
      return Number.isFinite(n) ? n : 0;
    };

    const expandRange = (r1, c1, r2, c2) => {
      const vals = [];
      const rs = Math.min(r1, r2), re = Math.max(r1, r2);
      const cs = Math.min(c1, c2), ce = Math.max(c1, c2);
      if ((re - rs + 1) * (ce - cs + 1) > 4000) return vals;
      for (let r = rs; r <= re; r++) {
        for (let c = cs; c <= ce; c++) {
          vals.push(getCellValFn(r, c, seen));
        }
      }
      return vals;
    };

    function parseComparison() {
      let left = parseAddSub();
      skipWs();
      const two = src.slice(pos, pos + 2);
      if (two === ">=" || two === "<=" || two === "<>" || two === "!=") {
        pos += 2;
        const right = parseAddSub();
        if (two === ">=") return toNum(left) >= toNum(right);
        if (two === "<=") return toNum(left) <= toNum(right);
        return String(left ?? "") !== String(right ?? "");
      }
      const one = src[pos];
      if (one === "=" || one === ">" || one === "<") {
        pos++;
        const right = parseAddSub();
        if (one === "=") return String(left ?? "").toLowerCase() === String(right ?? "").toLowerCase() || (left !== "" && right !== "" && toNum(left) === toNum(right));
        if (one === ">") return toNum(left) > toNum(right);
        return toNum(left) < toNum(right);
      }
      return left;
    }

    function parseAddSub() {
      let left = parseMulDiv();
      while (true) {
        const ch = peek();
        if (ch === "+" || ch === "-") {
          pos++;
          const right = parseMulDiv();
          const lIsDateStr = isDateStringVal(left);
          const rIsDateStr = isDateStringVal(right);
          const lBlank = left === "" || left == null;
          const rBlank = right === "" || right == null;
          if (ch === "-" && lBlank && rIsDateStr) {
            left = "";
          } else if (ch === "-" && rBlank && lIsDateStr) {
            left = "";
          } else if (lIsDateStr || rIsDateStr) {
            const lSer = parseExcelDateSerial(left);
            const rSer = parseExcelDateSerial(right);
            if (lSer !== null && rSer !== null) {
              left = ch === "+" ? lSer + rSer : lSer - rSer;
            } else if (ch === "+" && lSer !== null && !rIsDateStr) {
              const dt = new Date(Math.round((lSer + toNum(right) - 25569) * 86400 * 1000));
              left = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
            } else if (ch === "-" && lSer !== null && !rIsDateStr) {
              const dt = new Date(Math.round((lSer - toNum(right) - 25569) * 86400 * 1000));
              left = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
            } else {
              left = ch === "+" ? toNum(left) + toNum(right) : toNum(left) - toNum(right);
            }
          } else {
            left = ch === "+" ? toNum(left) + toNum(right) : toNum(left) - toNum(right);
          }
        } else if (ch === "&") {
          pos++;
          const right = parseMulDiv();
          left = String(left ?? "") + String(right ?? "");
        } else break;
      }
      return left;
    }

    function parseMulDiv() {
      let left = parseUnary();
      while (true) {
        const ch = peek();
        if (ch === "*" || ch === "/") {
          pos++;
          const right = parseUnary();
          if (ch === "*") left = toNum(left) * toNum(right);
          else {
            const d = toNum(right);
            if (d === 0) throw new Error("#DIV/0!");
            left = toNum(left) / d;
          }
        } else break;
      }
      return left;
    }

    function parseUnary() {
      const ch = peek();
      if (ch === "+") { pos++; return toNum(parseUnary()); }
      if (ch === "-") { pos++; return -toNum(parseUnary()); }
      let v = parsePrimary();
      if (peek() === "%") { pos++; v = toNum(v) / 100; }
      return v;
    }

    function parseArgList() {
      const args = [];
      skipWs();
      if (src[pos] === ")") { pos++; return args; }
      while (pos < src.length) {
        skipWs();
        // Check if arg is a direct range A1:B5
        const rest = src.slice(pos);
        const rm = rest.match(/^\$?([A-Za-z]{1,3})\$?(\d+)\s*:\s*\$?([A-Za-z]{1,3})\$?(\d+)(?=\s*[,)])/);
        if (rm) {
          pos += rm[0].length;
          args.push({ __isRange: true, vals: expandRange(parseInt(rm[2], 10) - 1, lettersToColIdx(rm[1]), parseInt(rm[4], 10) - 1, lettersToColIdx(rm[3])) });
        } else {
          args.push(parseComparison());
        }
        skipWs();
        if (src[pos] === ",") { pos++; continue; }
        if (src[pos] === ")") { pos++; break; }
        break;
      }
      return args;
    }

    function flattenNumbers(args) {
      const out = [];
      for (const a of args) {
        const list = (a && a.__isRange) ? a.vals : [a];
        for (const item of list) {
          if (item == null || item === "") continue;
          const s = String(item).replace(/SAR|SR|,/gi, "").trim();
          if (s !== "" && !Number.isNaN(Number(s))) out.push(Number(s));
        }
      }
      return out;
    }

    function parsePrimary() {
      const ch = peek();
      if (ch === "(") {
        pos++;
        const v = parseComparison();
        if (peek() === ")") pos++;
        return v;
      }
      if (ch === '"' || ch === "'") {
        const q = ch;
        pos++;
        let out = "";
        while (pos < src.length && src[pos] !== q) out += src[pos++];
        if (src[pos] === q) pos++;
        return out;
      }
      const rest = src.slice(pos);
      const numMatch = rest.match(/^\d+(?:\.\d+)?/);
      if (numMatch) {
        pos += numMatch[0].length;
        return Number(numMatch[0]);
      }
      const fnMatch = rest.match(/^([A-Za-z_][A-Za-z0-9_.]*)\s*\(/);
      if (fnMatch) {
        const fnName = fnMatch[1].toUpperCase();
        pos += fnMatch[0].length;
        const args = parseArgList();
        if (fnName === "SUM") return flattenNumbers(args).reduce((a, b) => a + b, 0);
        if (fnName === "AVERAGE" || fnName === "AVG") {
          const ns = flattenNumbers(args);
          return ns.length ? ns.reduce((a, b) => a + b, 0) / ns.length : 0;
        }
        if (fnName === "COUNT") return flattenNumbers(args).length;
        if (fnName === "COUNTA") {
          let c = 0;
          args.forEach((a) => {
            const list = (a && a.__isRange) ? a.vals : [a];
            list.forEach((x) => { if (x != null && String(x).trim() !== "") c++; });
          });
          return c;
        }
        if (fnName === "MIN") {
          const ns = flattenNumbers(args);
          return ns.length ? Math.min(...ns) : 0;
        }
        if (fnName === "MAX") {
          const ns = flattenNumbers(args);
          return ns.length ? Math.max(...ns) : 0;
        }
        if (fnName === "ABS") return Math.abs(toNum(args[0]));
        if (fnName === "ROUND") {
          const d = Math.max(0, Math.min(6, Math.round(toNum(args[1] || 0))));
          const f = Math.pow(10, d);
          return Math.round(toNum(args[0]) * f) / f;
        }
        if (fnName === "LEN") return String(args[0] ?? "").length;
        if (fnName === "TODAY") return todayISO();
        if (fnName === "IF") {
          const cond = Boolean(args[0] && args[0] !== "FALSE" && args[0] !== 0);
          return cond ? (args[1] ?? "") : (args[2] ?? "");
        }
        if (fnName === "COUNTIF" && args.length >= 2) {
          const list = (args[0] && args[0].__isRange) ? args[0].vals : [args[0]];
          const crit = String(args[1] ?? "").trim();
          const cmpMatch = crit.match(/^(>=|<=|<>|!=|>|<|=)\s*(.+)$/);
          if (cmpMatch) {
            const op = cmpMatch[1];
            const rhsRaw = cmpMatch[2].trim();
            const rhsNum = Number(rhsRaw.replace(/,/g, ""));
            const isNumRhs = rhsRaw !== "" && Number.isFinite(rhsNum);
            return list.filter((x) => {
              const s = String(x ?? "").trim();
              if (s === "" && (op === ">" || op === ">=" || op === "<" || op === "<=")) return false;
              const lhsNum = Number(s.replace(/,/g, ""));
              if (isNumRhs && s !== "" && Number.isFinite(lhsNum)) {
                if (op === ">") return lhsNum > rhsNum;
                if (op === ">=") return lhsNum >= rhsNum;
                if (op === "<") return lhsNum < rhsNum;
                if (op === "<=") return lhsNum <= rhsNum;
                if (op === "=") return lhsNum === rhsNum;
                if (op === "<>" || op === "!=") return lhsNum !== rhsNum;
              }
              if (op === "=") return s.toLowerCase() === rhsRaw.toLowerCase();
              if (op === "<>" || op === "!=") return s.toLowerCase() !== rhsRaw.toLowerCase();
              return false;
            }).length;
          }
          return list.filter((x) => String(x ?? "").trim().toLowerCase() === crit.toLowerCase()).length;
        }
        return "#NAME?";
      }
      const refMatch = rest.match(/^\$?([A-Za-z]{1,3})\$?(\d+)/);
      if (refMatch) {
        pos += refMatch[0].length;
        const c = lettersToColIdx(refMatch[1]);
        const r = parseInt(refMatch[2], 10) - 1;
        return getCellValFn(r, c, seen);
      }
      const ident = rest.match(/^[A-Za-z_]+/);
      if (ident) {
        pos += ident[0].length;
        const up = ident[0].toUpperCase();
        if (up === "TRUE") return true;
        if (up === "FALSE") return false;
        return up;
      }
      pos++;
      return 0;
    }

    try {
      const res = parseComparison();
      if (typeof res === "number") {
        if (!Number.isFinite(res)) return "#ERR!";
        return Math.round(res * 10000) / 10000;
      }
      return res;
    } catch (err) {
      return (err && err.message && err.message.startsWith("#")) ? err.message : "#ERR!";
    }
  }

  function formatRichCellHTML(rawVal, recId, colKey, colType, sec, ro) {
    let str = rawVal == null ? "" : String(rawVal);

    // 0. Live Cell Formula Evaluation (=SUM, =A1+B1, etc.) in Accounting Tables
    if (str.trim().startsWith("=") && sec) {
      const visCols = getVisibleSheetCols(sec);
      const secRecs = sortRecords(getYearRecords().filter((r) => r.section === sec.key));
      const evaluated = evalExcelFormula(str.trim(), (rIdx, cIdx) => {
        const rr = secRecs[rIdx];
        const vc = visCols[cIdx];
        if (!rr || !vc) return 0;
        const v = getRecordCellRawValue(rr, vc.colKey, sec);
        if (String(v || "").trim().startsWith("=")) return 0;
        return v;
      });
      str = evaluated == null ? "" : String(evaluated);
    }

    // 1. Visual Shape Pill (__SHP__::key::color::label)
    if (str.startsWith("__SHP__::")) {
      return renderInlineShapeHTML(str);
    }

    // 1. Interactive Checkbox (either explicit checkbox column or __CHK__: token)
    if (colType === "checkbox" || str.startsWith("__CHK__:")) {
      const checked = str === "__CHK__:1" || str === "1" || str === "true" || str === "✓";
      return `<button type="button" class="excel-cell-checkbox${checked ? " checked" : ""}" ${ro ? "disabled" : `data-toggle-chk-rec="${escapeHtml(recId)}" data-toggle-chk-col="${escapeHtml(colKey)}"`} title="${ro ? (checked ? "Checked" : "Unchecked") : "Click to toggle checkbox"}">${checked ? "✓" : ""}</button>`;
    }

    // 2. Embedded Image Thumbnail (__IMG__::data:... or __IMG__::https://...)
    if (str.startsWith("__IMG__::")) {
      const src = str.slice(9).trim();
      if (src) {
        return `<span class="excel-cell-img-wrap"><img src="${escapeHtml(src)}" alt="Cell Image" class="excel-cell-img" data-preview-img="${escapeHtml(src)}" data-img-rec="${escapeHtml(recId)}" data-img-col="${escapeHtml(colKey)}" title="Click to view full image" /></span>`;
      }
      return "";
    }

    // 3. Live Clickable Hyperlink (__LINK__::url::label or plain https:// URL)
    if (str.startsWith("__LINK__::")) {
      const parts = str.slice(10).split("::");
      let url = (parts[0] || "").trim();
      const label = (parts.slice(1).join("::") || url).trim();
      if (url && !/^https?:\/\//i.test(url) && !/^mailto:/i.test(url)) url = "https://" + url;
      return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="excel-cell-link" data-excel-link="1" title="${escapeHtml(url)}">🔗 ${escapeHtml(label)}</a>`;
    }
    if (/^https?:\/\/\S+$/i.test(str.trim())) {
      const url = str.trim();
      const shortLbl = url.replace(/^https?:\/\/(www\.)?/i, "").slice(0, 30);
      return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="excel-cell-link" data-excel-link="1" title="${escapeHtml(url)}">🔗 ${escapeHtml(shortLbl)}</a>`;
    }

    // 4. Number Formatting (from Home -> Number group)
    const fmt = getMergedCellFormat(sec, recId, colKey);
    const numVal = str.trim() !== "" && !Number.isNaN(Number(str)) ? Number(str) : null;
    if (numVal !== null && (fmt.numFmt || colType === "number")) {
      const dec = typeof fmt.decimals === "number" ? fmt.decimals : (fmt.numFmt === "currency" ? 2 : (colType === "number" ? 2 : 0));
      const cur = state.config.currency || "SAR";
      if (fmt.numFmt === "currency") {
        return `${escapeHtml(cur)} ${numVal.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec })}`;
      }
      if (fmt.numFmt === "percent") {
        const pct = Math.abs(numVal) <= 1 ? numVal * 100 : numVal;
        return `${pct.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec })}%`;
      }
      if (fmt.numFmt === "number") {
        return numVal.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
      }
      if (colType === "number") {
        return numVal.toLocaleString("en-US", { maximumFractionDigits: typeof fmt.decimals === "number" ? fmt.decimals : 2 });
      }
    }

    return escapeHtml(str);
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
    if (st.freezeHeader && st.freezeCols === 2) return "❄️ Header + 2 Cols";
    if (st.freezeHeader && st.freezeCols === 1) return "❄️ Header + 1 Col";
    if (st.freezeHeader) return "❄️ Top Header Frozen";
    if (st.freezeCols === 2) return "❄️ First 2 Cols";
    if (st.freezeCols === 1) return "❄️ First Col Frozen";
    return "🔓 Unfrozen";
  }

  function renderExcelSlicerHTML(sec) {
    const st = getSheetStyle(sec);
    if (!st.showSlicer || !sec) return "";
    const statuses = Array.isArray(sec.statuses) ? sec.statuses : [];
    return `
      <div class="excel-slicer-bar" id="excelSlicerBar">
        <span class="excel-slicer-title">🎚 Status Slicer:</span>
        <button type="button" class="excel-slicer-pill${state.statusFilter === "all" && !state.pendingOnly ? " active" : ""}" data-slicer-status="all">All</button>
        ${statuses.map((s) => `<button type="button" class="excel-slicer-pill${state.statusFilter === s ? " active" : ""}" data-slicer-status="${escapeHtml(s)}">${escapeHtml(s)}</button>`).join("")}
        <button type="button" class="excel-slicer-pill${state.pendingOnly ? " active" : ""}" id="slicerPendingBtn">⏳ Due / Pending</button>
      </div>
    `;
  }

  function renderExcelRibbonAndFormulaHTML(sec, ro) {
    const st = getSheetStyle(sec);
    const hiddenCount = getHiddenCols(sec).length;
    const curFont = st.fontFamily || "";
    const curSize = Number(st.fontSize) || 13;
    const allowedTabs = ro
      ? ["home", "page-layout", "formulas", "data", "review", "view", "help", "draw"]
      : ["home", "insert", "page-layout", "formulas", "data", "review", "view", "help", "draw"];
    const curTab = allowedTabs.includes(state.ribbonTab) ? state.ribbonTab : "home";
    if (curTab !== state.ribbonTab) state.ribbonTab = curTab;
    const freezeOn = st.freezeHeader || st.freezeCols > 0;
    const freezeText = getFreezeStatusLabel(st);
    const cur = state.config.currency || "SAR";
    const hasPrintArea = Boolean(st.printArea && ((st.printArea.rowIds && st.printArea.rowIds.length) || (st.printArea.colKeys && st.printArea.colKeys.length)));
    const wbTitle = sec.bannerTitle || sec.trackerTitle || sec.label || "Workbook";
    const acctInitials = ((document.getElementById("accountName") && document.getElementById("accountName").textContent) || "RF")
      .trim().split(/\s+/).map((p) => p[0] || "").join("").slice(0, 2).toUpperCase() || "ZF";

    // 1. HOME TAB — Classic 2-Row Grouped Microsoft Excel Ribbon (Matching Insert Tab Layout)
    const homeBody = `
      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            ${ro ? "" : `<button type="button" class="excel-rib-btn excel-rib-sm" id="ribbonUndoBtn" title="Undo / Refresh latest saved data">↩</button>`}
            ${ro ? "" : `<button type="button" class="excel-rib-btn excel-rib-sm" id="ribbonPasteBtn" title="Paste into active cell">📋 Paste</button>`}
          </div>
          <div class="excel-rib-row">
            ${ro ? "" : `<button type="button" class="excel-rib-btn excel-rib-sm" id="ribbonCutBtn" title="Cut active cell">✂</button>`}
            <button type="button" class="excel-rib-btn excel-rib-sm" id="ribbonCopyCellBtn" title="Copy cell or range">📄</button>
            ${ro ? `<button type="button" class="excel-rib-btn excel-rib-sm" id="ribbonCopyTableBtn" title="Copy entire table">📑</button>` : `<button type="button" class="excel-rib-btn excel-rib-sm${excelClip.formatPainterStyle ? " active" : ""}" id="ribbonFormatPainterBtn" title="Format Painter">🖌</button>`}
          </div>
        </div>
        <div class="excel-rib-group-label">Clipboard</div>
      </div>

      ${ro ? "" : `
      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <select id="ribbonFontFamily" class="excel-ribbon-select o365-font-sel" title="Font family">
              <option value="" ${!curFont ? "selected" : ""}>Calibri</option>
              <option value="Arial, sans-serif" ${curFont === "Arial, sans-serif" ? "selected" : ""}>Arial</option>
              <option value="'Segoe UI', sans-serif" ${curFont === "'Segoe UI', sans-serif" ? "selected" : ""}>Segoe UI</option>
              <option value="Tahoma, sans-serif" ${curFont === "Tahoma, sans-serif" ? "selected" : ""}>Tahoma</option>
              <option value="Verdana, sans-serif" ${curFont === "Verdana, sans-serif" ? "selected" : ""}>Verdana</option>
              <option value="'Times New Roman', serif" ${curFont === "'Times New Roman', serif" ? "selected" : ""}>Times New Roman</option>
              <option value="'Courier New', monospace" ${curFont === "'Courier New', monospace" ? "selected" : ""}>Courier New</option>
            </select>
            <select id="ribbonFontSize" class="excel-ribbon-select o365-size-sel" title="Font size">
              ${[10, 11, 12, 13, 14, 15, 16, 18].map((sz) => `<option value="${sz}" ${curSize === sz ? "selected" : ""}>${sz}</option>`).join("")}
            </select>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="ribbonFontIncBtn" title="Increase Font Size">A<sup>▲</sup></button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="ribbonFontDecBtn" title="Decrease Font Size">A<sup>▼</sup></button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm" id="ribbonBoldBtn" data-fmt-toggle="bold" title="Bold"><strong>B</strong></button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="ribbonItalicBtn" data-fmt-toggle="italic" title="Italic"><em>I</em></button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="ribbonUnderlineBtn" data-fmt-toggle="underline" title="Underline"><span style="text-decoration:underline;">U</span></button>
            <div class="o365-split">
              <button type="button" class="excel-rib-btn excel-rib-sm o365-split-main" id="ribbonBorderCycleBtn" title="Cycle Borders">⊞</button>
              <button type="button" class="o365-split-arrow compact" id="o365BordersDropBtn" title="Borders Menu">▾</button>
            </div>
            <div class="o365-split">
              <button type="button" class="excel-rib-btn excel-rib-sm o365-split-main" id="ribbonFillMainBtn" title="Fill Colour (click to apply last colour)"><span class="o365-color-ico">🪣<i class="o365-color-bar" style="background:${escapeHtml(st.lastFillColor || "#fff200")};"></i></span></button>
              <button type="button" class="o365-split-arrow compact" id="o365FillDropBtn" title="Fill Colour Palette (Theme / Standard / Recent / No Fill / Highlight when...)">▾</button>
            </div>
            <div class="o365-split">
              <button type="button" class="excel-rib-btn excel-rib-sm o365-split-main" id="ribbonTextMainBtn" title="Font Colour (click to apply last colour)"><span class="o365-color-ico"><b>A</b><i class="o365-color-bar" style="background:${escapeHtml(st.lastTextColor || "#dc2626")};"></i></span></button>
              <button type="button" class="o365-split-arrow compact" id="o365TextDropBtn" title="Font Colour Palette (Theme / Standard / Recent / Automatic)">▾</button>
            </div>
          </div>
        </div>
        <div class="excel-rib-group-label">Font</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm" data-fmt-valign="top" title="Top Align">⤒</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" data-fmt-valign="middle" title="Middle Align">⬌</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" data-fmt-valign="bottom" title="Bottom Align">⤓</button>
            <button type="button" class="excel-rib-btn excel-rib-sm${st.wrapText ? " active" : ""}" id="ribbonWrapTextBtn" title="Wrap Text">↩ Wrap</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm" data-fmt-align="left" title="Align Left">⫷</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" data-fmt-align="center" title="Align Center">☰</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" data-fmt-align="right" title="Align Right">⫸</button>
            <div class="o365-split">
              <button type="button" class="excel-rib-btn excel-rib-sm o365-split-main" id="ribbonMergeCenterBtn" title="Merge & Center">⊞ Merge</button>
              <button type="button" class="o365-split-arrow compact" id="o365MergeDropBtn" title="Merge Options">▾</button>
            </div>
          </div>
        </div>
        <div class="excel-rib-group-label">Alignment</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <select id="ribbonNumFmtSelect" class="excel-ribbon-select o365-num-sel" title="Number Format">
              <option value="">General</option>
              <option value="currency">${escapeHtml(cur)}</option>
              <option value="number">1,234.00</option>
              <option value="percent">%</option>
            </select>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm" data-num-fmt="currency" title="Currency (${escapeHtml(cur)})">$€</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" data-num-fmt="percent" title="Percent">%</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" data-num-fmt="number" title="Comma">,</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="ribbonDecIncBtn" title="Increase Decimal">.0→</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="ribbonDecDecBtn" title="Decrease Decimal">→.0</button>
          </div>
        </div>
        <div class="excel-rib-group-label">Number</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm${st.condFmt ? " active" : ""}" id="ribbonCondFmtBtn" title="Conditional Formatting">🎨 Cond ▾</button>
            <button type="button" class="excel-rib-btn excel-rib-sm${st.tableTheme !== "default" ? " active" : ""}" id="ribbonTableThemeBtn" title="Format as Table Gallery (Light / Medium / Dark)">▦ Table ▾</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm o365-styles-trigger" id="o365CellStylesBtn" title="Cell Styles Gallery">
              <span class="o365-styles-ico">⌗</span><span>Cell Styles ▾</span>
            </button>
          </div>
        </div>
        <div class="excel-rib-group-label">Styles</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm excel-green" id="ribbonAddRowBtn" title="Insert Row">+ Row</button>
            <button type="button" class="excel-rib-btn excel-rib-sm excel-green" id="ribbonAddColBtn" title="Insert Column">+ Col</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="ribbonAutoFitBtn" title="AutoFit Column Width">↔</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="ribbonColWidthBtn" title="Set Column Width">⇄</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm" id="ribbonDelColsBtn" disabled title="Select columns then Delete">🗑 Col</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="ribbonDelRowsBtn" disabled title="Select rows then Delete">🗑 Row</button>
            ${hiddenCount > 0 ? `<button type="button" class="excel-rib-btn excel-rib-sm excel-green" id="ribbonRestoreColsBtn" title="Restore ${hiddenCount} hidden column(s)">↺${hiddenCount}</button>` : ""}
          </div>
        </div>
        <div class="excel-rib-group-label">Cells</div>
      </div>
      `}

      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <div class="o365-split">
              <button type="button" class="excel-rib-btn excel-rib-sm excel-green o365-split-main" id="ribbonAutoSumBtn" title="AutoSum (Σ SUM)"><strong>Σ</strong> Sum</button>
              <button type="button" class="o365-split-arrow compact" id="o365AutoSumDropBtn" title="More Functions">▾</button>
            </div>
            ${ro ? "" : `<button type="button" class="excel-rib-btn excel-rib-sm" id="ribbonClearCellsBtn" disabled title="Clear selected cells">⌫</button>`}
          </div>
          <div class="excel-rib-row">
            <div class="o365-split">
              <button type="button" class="excel-rib-btn excel-rib-sm o365-split-main" id="ribbonQuickSortBtn" title="Sort & Filter">A↓Z</button>
              <button type="button" class="o365-split-arrow compact" id="o365SortDropBtn" title="Sort & Filter Options">▾</button>
            </div>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="ribbonQuickFindBtn" title="Find in sheet">🔍 Find</button>
          </div>
        </div>
        <div class="excel-rib-group-label">Editing</div>
      </div>
    `;

    // 2. INSERT TAB — Complete Original Microsoft Excel Insert (Tables, Pivot, Image, Shapes, Charts, Checkbox, Sparklines, Slicer, Link, Comment, Text, Symbol)
    const insertBody = `
      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm excel-green" id="insPivotSummaryBtn" title="Insert Live Pivot Summary Breakdown of this sheet">▦ Pivot Summary</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="insNewSheetBtn" title="Insert New Worksheet / Sidebar Button">📄 New Sheet</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm" id="insAdd1RowBtn" title="Insert 1 Row">+1 Row</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="insAdd5RowsBtn" title="Insert 5 Rows">+5 Rows</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="insAddColBtn" title="Insert Named Column">+ Col</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="insAdd3ColsBtn" title="Insert 3 Blank Columns">+3 Cols</button>
          </div>
        </div>
        <div class="excel-rib-group-label">Tables & Rows</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm excel-green" id="insImageFileBtn" title="Insert Picture / Image from computer (Iqama, Passport, Visa, Receipt) into cell">🖼 Pictures</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="insImageUrlBtn" title="Insert Image from web URL into cell">🌐 Image URL</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm" id="insShapesGalleryBtn" title="Insert Shape / Badge into cell">🔷 Shapes ▾</button>
          </div>
        </div>
        <div class="excel-rib-group-label">Illustrations</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm excel-green" id="insCheckboxCellBtn" title="Insert interactive Checkbox (☐/☑) into active cell or add Checkbox column">☑ Checkbox</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm" id="insCheckboxColBtn" title="Insert a full Checkbox Column across all rows">☑ Check Col</button>
          </div>
        </div>
        <div class="excel-rib-group-label">Controls</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm" id="insSheetBarChartBtn" title="Show live Bar Chart of this worksheet">📊 Bar Chart</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="insSheetPieChartBtn" title="Show live Status Pie Chart of this worksheet">🥧 Pie Chart</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm${st.showSparklines ? " active" : ""}" id="insSparklineBtn" title="Toggle mini Paid% Sparkline bars inside rows">⚡ Sparkline</button>
            <button type="button" class="excel-rib-btn excel-rib-sm${st.showSlicer ? " active" : ""}" id="insSlicerBtn" title="Toggle 1-click Excel Status Slicer filter bar">🎚 Slicer</button>
          </div>
        </div>
        <div class="excel-rib-group-label">Charts & Slicer</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm excel-green" id="insLinkBtn" title="Insert clickable Hyperlink into active cell (or add Link column)">🔗 Link</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="insNoteBtn" title="Insert Comment / Note on active row">💬 Comment</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm" id="insNewEntryBtn" title="Insert via Text Entry Form">📝 Entry Form</button>
            <select id="insSymbolSelect" class="excel-ribbon-select" title="Insert Symbol into active cell">
              <option value="">Ω Symbol ▾</option>
              <option value="✓">✓ Checkmark</option>
              <option value="✗">✗ Cross</option>
              <option value="﷼">﷼ Saudi Riyal</option>
              <option value="★">★ Star</option>
              <option value="→">→ Arrow</option>
              <option value="⚠">⚠ Warning</option>
              <option value="📞">📞 Phone</option>
              <option value="©">© Copyright</option>
            </select>
          </div>
        </div>
        <div class="excel-rib-group-label">Links, Comments & Symbols</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm" id="insImportExcelBtn" title="Import Excel (.xlsx, .csv)">📗 Excel</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="insImportPdfBtn" title="Import Employee PDF">📕 PDF</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm" id="insHeaderTitleBtn" title="Edit Sheet Header & Title">📌 Header</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="insManageColsBtn" title="Manage Columns">⚙ Cols</button>
          </div>
        </div>
        <div class="excel-rib-group-label">Import & Header</div>
      </div>
    `;

    // 3. PAGE LAYOUT TAB — Complete Original Microsoft Excel Page Layout (Themes, Page Setup, Print Area, Sheet Right-to-Left!)
    const pageLayoutBody = `
      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm${st.tableTheme === "default" ? " active" : ""}" data-page-theme="default">Default</button>
            <button type="button" class="excel-rib-btn excel-rib-sm${st.tableTheme === "excel-green" ? " active" : ""}" data-page-theme="excel-green">Green</button>
            <button type="button" class="excel-rib-btn excel-rib-sm${st.tableTheme === "excel-blue" ? " active" : ""}" data-page-theme="excel-blue">Blue</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm${st.tableTheme === "excel-slate" ? " active" : ""}" data-page-theme="excel-slate">Slate</button>
            <button type="button" class="excel-rib-btn excel-rib-sm${st.tableTheme === "excel-purple" ? " active" : ""}" data-page-theme="excel-purple">Purple</button>
            <button type="button" class="excel-rib-btn excel-rib-sm${st.tableTheme === "excel-crimson" ? " active" : ""}" data-page-theme="excel-crimson">Crimson</button>
          </div>
        </div>
        <div class="excel-rib-group-label">Themes</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <select id="plMarginsSelect" class="excel-ribbon-select" title="Page Print Margins">
              <option value="normal" ${st.pageMargins === "normal" ? "selected" : ""}>Margins: Normal</option>
              <option value="narrow" ${st.pageMargins === "narrow" ? "selected" : ""}>Margins: Narrow</option>
              <option value="wide" ${st.pageMargins === "wide" ? "selected" : ""}>Margins: Wide</option>
            </select>
            <button type="button" class="excel-rib-btn excel-rib-sm active" id="plOrientationBtn" title="Toggle Portrait / Landscape print orientation">📄 ${st.pageOrientation === "landscape" ? "Landscape" : "Portrait"}</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="plSizeBtn" title="Toggle A4 / Letter paper size">📐 ${st.pageSize}</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm${hasPrintArea ? " active" : " excel-green"}" id="plSetPrintAreaBtn" title="Set Print Area from selected rows/columns (or entire sheet)">🖨 Set Print Area</button>
            ${hasPrintArea ? `<button type="button" class="excel-rib-btn excel-rib-sm danger-ready" id="plClearPrintAreaBtn" title="Clear active Print Area">✕ Clear Area</button>` : ""}
            <button type="button" class="excel-rib-btn excel-rib-sm" id="plPrintNowBtn" title="Print worksheet or Save as PDF">🖨 Print Preview</button>
          </div>
        </div>
        <div class="excel-rib-group-label">Page Setup & Print Area</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm${st.rtl ? " active" : " excel-green"}" id="plRtlBtn" title="Switch entire worksheet Right-to-Left (Arabic / RTL Excel layout)">⇄ Sheet Right-to-Left ${st.rtl ? "(ON)" : ""}</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm excel-check-btn${st.showGridlines ? " active" : ""}" id="plViewGridBtn">${st.showGridlines ? "☑" : "☐"} View Grid</button>
            <button type="button" class="excel-rib-btn excel-rib-sm excel-check-btn${st.printGridlines ? " active" : ""}" id="plPrintGridBtn">${st.printGridlines ? "☑" : "☐"} Print Grid</button>
            <button type="button" class="excel-rib-btn excel-rib-sm excel-check-btn${st.showHeadings ? " active" : ""}" id="plViewHeadBtn">${st.showHeadings ? "☑" : "☐"} Headings</button>
          </div>
        </div>
        <div class="excel-rib-group-label">Sheet Options</div>
      </div>
    `;

    // 4. FORMULAS TAB — Function Library (SUM, AVERAGE, COUNT, MAX, MIN, IF)
    const formulasBody = `
      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm excel-green" data-excel-fn="SUM" title="Calculate =SUM() on selected column or sheet">Σ SUM</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" data-excel-fn="AVERAGE" title="Calculate =AVERAGE()">x̄ AVERAGE</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" data-excel-fn="COUNT" title="Calculate =COUNT()"># COUNT</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm" data-excel-fn="MAX" title="Find =MAX() highest value">↑ MAX</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" data-excel-fn="MIN" title="Find =MIN() lowest value">↓ MIN</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" data-excel-fn="IF_DUE" title="Count unpaid rows via =COUNTIF(Due > 0)">⑂ IF Due</button>
          </div>
        </div>
        <div class="excel-rib-group-label">Function Library</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm${st.showFormulaBar ? " active" : ""}" id="fnToggleFormulaBarBtn">ƒx Formula Bar</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="fnRecalcBtn">🔄 Calculate Now</button>
          </div>
          <div class="excel-rib-row">
            <span class="excel-rib-chip">Select any column or click Σ SUM</span>
          </div>
        </div>
        <div class="excel-rib-group-label">Formula Auditing</div>
      </div>
    `;

    // 5. DATA TAB — Get Data, Sort, Filter, Remove Duplicates, Data Validation
    const isSort = (f, d) => state.sortField === f && state.sortDir === d;
    const dataBody = `
      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            ${ro ? "" : `<button type="button" class="excel-rib-btn excel-rib-sm" id="dataImportBtn">📗 From Excel/PDF</button>`}
            ${ro ? "" : `<button type="button" class="excel-rib-btn excel-rib-sm" id="dataLinkExcelBtn" title="Connect OneDrive Excel or Google Sheets live sync">🔗 Link Excel</button>`}
            <button type="button" class="excel-rib-btn excel-rib-sm" id="dataExportCsvBtn">⬇ Export CSV</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm excel-green" id="dataSyncCloudBtn">☁ Refresh All (Cloud Sync)</button>
          </div>
        </div>
        <div class="excel-rib-group-label">Get & Transform</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm${isSort("name", "asc") ? " active" : ""}" data-ribbon-sort="name:asc">A→Z</button>
            <button type="button" class="excel-rib-btn excel-rib-sm${isSort("name", "desc") ? " active" : ""}" data-ribbon-sort="name:desc">Z→A</button>
            <button type="button" class="excel-rib-btn excel-rib-sm${isSort("date", "desc") ? " active" : ""}" data-ribbon-sort="date:desc">📅 Latest</button>
            <button type="button" class="excel-rib-btn excel-rib-sm${isSort("cost", "desc") ? " active" : ""}" data-ribbon-sort="cost:desc">💰 High→Low</button>
            <button type="button" class="excel-rib-btn excel-rib-sm${isSort("cost", "asc") ? " active" : ""}" data-ribbon-sort="cost:asc">💰 Low→High</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm" id="dataFindBtn">🔍 Find</button>
            <button type="button" class="excel-rib-btn excel-rib-sm${state.pendingOnly ? " active" : ""}" id="dataPendingOnlyBtn">⏳ Pending Only</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="dataClearFilterBtn">✕ Clear Filter</button>
          </div>
        </div>
        <div class="excel-rib-group-label">Sort & Filter</div>
      </div>

      ${ro ? "" : `
      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm" id="dataRemoveDupesBtn" title="Find and remove duplicate rows in this sheet">🧹 Remove Duplicates</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm" id="dataValidationBtn" title="Edit allowed Status dropdown options for this sheet">✓ Data Validation</button>
          </div>
        </div>
        <div class="excel-rib-group-label">Data Tools</div>
      </div>
      `}
    `;

    // 6. REVIEW TAB — Workbook Statistics, Comments, Protect Sheet, Share
    const reviewBody = `
      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm excel-green" id="revStatsBtn" title="Show Workbook Statistics (sheets, rows, cells, totals)">📊 Workbook Statistics</button>
          </div>
          <div class="excel-rib-row">
            <span class="excel-rib-chip">${state.sections.length} Sheets • ${state.records.length} Records</span>
          </div>
        </div>
        <div class="excel-rib-group-label">Proofing</div>
      </div>

      ${ro ? "" : `
      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm" id="revNewCommentBtn" title="Add or edit comment/note on active row">💬 New Comment</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm" id="revDelCommentBtn" title="Delete note from active row">🗑 Delete Comment</button>
          </div>
        </div>
        <div class="excel-rib-group-label">Comments</div>
      </div>
      `}

      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm${ro ? " active" : ""}" id="revProtectSheetBtn" title="${ro ? "Unlock Admin editing" : "Protect Sheet (Read-Only Viewer Lock)"}">${ro ? "🔓 Unprotect Sheet" : "🔒 Protect Sheet"}</button>
            ${ro ? "" : `<button type="button" class="excel-rib-btn excel-rib-sm excel-green" id="revShareViewersBtn" title="Share Read-Only Viewer Link">🤝 Share / Viewers</button>`}
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm" id="revCopySheetLinkBtn" title="Copy direct Link to This Sheet">📌 Link to This Sheet</button>
          </div>
        </div>
        <div class="excel-rib-group-label">Protect & Share</div>
      </div>
    `;

    // 7. VIEW TAB — Workbook Views, Freeze Panes, Show, Zoom, Row Density
    const viewBody = `
      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm${!st.pageLayoutView && !state.fullScreenSheet ? " active" : ""}" id="viewNormalBtn">⊞ Normal</button>
            <button type="button" class="excel-rib-btn excel-rib-sm${st.pageLayoutView ? " active" : ""}" id="viewPageLayoutBtn">📄 Page Layout</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm${state.fullScreenSheet ? " active" : " excel-green"}" id="viewFullScreenBtn">${state.fullScreenSheet ? "✕ Exit Full Screen" : "⛶ Full Screen"}</button>
          </div>
        </div>
        <div class="excel-rib-group-label">Workbook Views</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm${(st.freezeHeader || st.freezeCols > 0 || st.wbFreezeRows > 0 || st.wbFreezeCols > 0) ? " active" : ""}" id="o365FreezeMenuBtn" title="Freeze Panes (Freeze at selection, Top Row, Up to Row N, First Column, Up to Col X)">❄️ Freeze Panes ▾</button>
            <button type="button" class="excel-rib-btn excel-rib-sm${st.freezeCols === 1 ? " active" : ""}" id="viewFreezeCol1Btn" title="Freeze First Column (# + Col A)">First Col</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm${st.freezeHeader && st.freezeCols === 2 ? " active" : ""}" id="viewFreezeHeader2ColsBtn" title="Freeze Top Header + First 2 Columns">Hdr + 2 Cols</button>
            <button type="button" class="excel-rib-btn excel-rib-sm${!st.freezeHeader && !st.freezeCols && !st.wbFreezeRows && !st.wbFreezeCols ? " active" : ""}" id="viewUnfreezeAllBtn" title="Unfreeze all rows & columns">🔓 Unfreeze</button>
          </div>
        </div>
        <div class="excel-rib-group-label">Freeze Panes</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <span class="o365-focus-split">
              <button type="button" class="excel-rib-btn excel-rib-sm${st.focusCell ? " active" : ""}" id="viewFocusCellToggleBtn" title="Highlight active row & column (Focus Cell)">╋ Focus Cell</button>
              <button type="button" class="excel-rib-btn excel-rib-sm${st.focusCell ? " active" : ""}" id="viewFocusCellDropBtn" title="Focus Cell Colour Options" style="padding:2px 5px;border-left:1px solid #cbd5e1;">▾</button>
            </span>
            <button type="button" class="excel-rib-btn excel-rib-sm excel-check-btn${st.showHeadings ? " active" : ""}" id="viewToggleHeadingsBtn">${st.showHeadings ? "☑" : "☐"} Headings</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm excel-check-btn${st.showGridlines ? " active" : ""}" id="viewToggleGridlinesBtn">${st.showGridlines ? "☑" : "☐"} Gridlines</button>
            <button type="button" class="excel-rib-btn excel-rib-sm excel-check-btn${st.showFormulaBar ? " active" : ""}" id="viewToggleFormulaBtn">${st.showFormulaBar ? "☑" : "☐"} Formula Bar</button>
            <button type="button" class="excel-rib-btn excel-rib-sm excel-check-btn${st.showBanner ? " active" : ""}" id="viewToggleBannerBtn">${st.showBanner ? "☑" : "☐"} Cards</button>
          </div>
        </div>
        <div class="excel-rib-group-label">Show &amp; Focus</div>
      </div>

      <div class="excel-ribbon-group">
        <div class="excel-rib-rows">
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm" id="viewZoomOutBtn" title="Zoom Out">−</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="viewZoomResetBtn" title="Reset Zoom to 100%">${st.zoom}%</button>
            <button type="button" class="excel-rib-btn excel-rib-sm" id="viewZoomInBtn" title="Zoom In">+</button>
          </div>
          <div class="excel-rib-row">
            <button type="button" class="excel-rib-btn excel-rib-sm${st.rowDensity === "compact" ? " active" : ""}" data-row-density="compact">Compact</button>
            <button type="button" class="excel-rib-btn excel-rib-sm${st.rowDensity === "normal" ? " active" : ""}" data-row-density="normal">Normal</button>
            <button type="button" class="excel-rib-btn excel-rib-sm${st.rowDensity === "tall" ? " active" : ""}" data-row-density="tall">Tall</button>
          </div>
        </div>
        <div class="excel-rib-group-label">Zoom & Rows</div>
      </div>
    `;

    const helpBody = `
      <div class="o365-group">
        <button type="button" class="o365-btn o365-btn-pill" id="o365HelpCheckUpdatesBtn">↻ Check Updates (v${CURRENT_APP_VERSION})</button>
        <button type="button" class="o365-btn o365-btn-pill" id="o365HelpSyncBtn">☁ Sync Cloud Now</button>
        <span class="o365-help-tip">Shortcuts: <b>Option+Q</b> Search • <b>Delete</b> Clear selected • <b>Esc</b> Exit Full Screen • Double-click edge to Auto-Fit</span>
      </div>
    `;

    const drawBody = `
      <div class="o365-group">
        <span class="o365-help-tip">Quick Highlight Pen (select cell, row, or column then click):</span>
        <button type="button" class="o365-btn o365-btn-pill" data-quick-fill="#fff200">🟡 Yellow</button>
        <button type="button" class="o365-btn o365-btn-pill" data-quick-fill="#bbf7d0">🟢 Green</button>
        <button type="button" class="o365-btn o365-btn-pill" data-quick-fill="#bae6fd">🔵 Blue</button>
        <button type="button" class="o365-btn o365-btn-pill" data-quick-fill="#fed7aa">🟠 Orange</button>
        <button type="button" class="o365-btn o365-btn-pill" data-quick-fill="#fecaca">🔴 Red</button>
        <button type="button" class="o365-btn o365-btn-pill" data-quick-fill="">🧼 Eraser</button>
      </div>
    `;

    const activePanelHTML =
      curTab === "insert"      ? insertBody :
      curTab === "page-layout" ? pageLayoutBody :
      curTab === "formulas"    ? formulasBody :
      curTab === "data"        ? dataBody :
      curTab === "review"      ? reviewBody :
      curTab === "view"        ? viewBody :
      curTab === "help"        ? helpBody :
      curTab === "draw"        ? drawBody :
      homeBody;

    return `
      <div class="excel-ribbon-shell o365-shell${st.tableTheme && st.tableTheme !== "default" ? ` wb-shell-theme-${st.tableTheme}` : ""}" id="excelRibbonShell">
        <div class="o365-topbar">
          <div class="o365-topbar-left">
            <button type="button" class="o365-icon-btn" id="o365WaffleBtn" title="Apps & File Menu" aria-label="Apps menu">
              <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><circle cx="3" cy="3" r="1.4"/><circle cx="8" cy="3" r="1.4"/><circle cx="13" cy="3" r="1.4"/><circle cx="3" cy="8" r="1.4"/><circle cx="8" cy="8" r="1.4"/><circle cx="13" cy="8" r="1.4"/><circle cx="3" cy="13" r="1.4"/><circle cx="8" cy="13" r="1.4"/><circle cx="13" cy="13" r="1.4"/></svg>
            </button>
            <div class="o365-excel-logo" aria-hidden="true">
              <img src="icons/zf-icon-192.png?v=11" width="24" height="24" alt="ZF Excel" style="border-radius:6px;display:block;object-fit:contain;" />
            </div>
            <span class="o365-wb-title" title="${escapeHtml(wbTitle)}">${escapeHtml(wbTitle)}</span>
            <span class="o365-cloud-ok" title="Saved & synced to Firebase Cloud">
              <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="#107c41" stroke-width="1.6"><path d="M5.5 14.5h9a3 3 0 0 0 .5-5.96A4.5 4.5 0 0 0 6.2 7.2a3.3 3.3 0 0 0-.7 7.3z"/><path d="m8 11.4 1.6 1.6 3.1-3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </span>
          </div>
          <div class="o365-topbar-center">
            <div class="o365-search-wrap">
              <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="#605e5c" stroke-width="1.8"><circle cx="9" cy="9" r="6"/><line x1="13.5" y1="13.5" x2="17" y2="17" stroke-linecap="round"/></svg>
              <input type="text" id="o365SearchInput" class="o365-search-input" value="${escapeHtml(state.search)}" placeholder="Search for tools, help, and more (Option + Q)" />
            </div>
          </div>
          <div class="o365-topbar-right">
            <button type="button" class="o365-icon-btn" id="o365SettingsBtn" title="Sheet Settings & Columns" aria-label="Settings">
              <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="2.7"/><path d="M10 2.5v1.8M10 15.7v1.8M2.5 10h1.8M15.7 10h1.8M4.7 4.7l1.3 1.3M14 14l1.3 1.3M15.3 4.7L14 6M6 14l-1.3 1.3" stroke-linecap="round"/></svg>
            </button>
            <div class="o365-avatar" title="Signed in account">${escapeHtml(acctInitials)}</div>
          </div>
        </div>

        <div class="excel-ribbon-tabs o365-tabs" role="tablist" aria-label="Microsoft Excel Ribbon Tabs">
          <div class="excel-ribbon-tab-list o365-tab-list">
            <button type="button" class="excel-rib-tab o365-tab" id="excelFileTabBtn" title="File Menu (Info, New, Open, Save, Print, Share, Export, Options)">File</button>
            <button type="button" class="excel-rib-tab o365-tab${curTab === "home" ? " active" : ""}" data-ribbon-tab="home" role="tab" aria-selected="${curTab === "home"}">Home</button>
            ${ro ? "" : `<button type="button" class="excel-rib-tab o365-tab${curTab === "insert" ? " active" : ""}" data-ribbon-tab="insert" role="tab" aria-selected="${curTab === "insert"}">Insert</button>`}
            <button type="button" class="excel-rib-tab o365-tab" id="o365ShareTabBtn" title="Open Share options">Share</button>
            <button type="button" class="excel-rib-tab o365-tab${curTab === "page-layout" ? " active" : ""}" data-ribbon-tab="page-layout" role="tab" aria-selected="${curTab === "page-layout"}">Page Layout</button>
            <button type="button" class="excel-rib-tab o365-tab${curTab === "formulas" ? " active" : ""}" data-ribbon-tab="formulas" role="tab" aria-selected="${curTab === "formulas"}">Formulas</button>
            <button type="button" class="excel-rib-tab o365-tab${curTab === "data" ? " active" : ""}" data-ribbon-tab="data" role="tab" aria-selected="${curTab === "data"}">Data</button>
            <button type="button" class="excel-rib-tab o365-tab${curTab === "review" ? " active" : ""}" data-ribbon-tab="review" role="tab" aria-selected="${curTab === "review"}">Review</button>
            <button type="button" class="excel-rib-tab o365-tab${curTab === "view" ? " active" : ""}" data-ribbon-tab="view" role="tab" aria-selected="${curTab === "view"}">View</button>
            <button type="button" class="excel-rib-tab o365-tab${curTab === "help" ? " active" : ""}" data-ribbon-tab="help" role="tab" aria-selected="${curTab === "help"}">Help</button>
            <button type="button" class="excel-rib-tab o365-tab${curTab === "draw" ? " active" : ""}" data-ribbon-tab="draw" role="tab" aria-selected="${curTab === "draw"}">Draw</button>
          </div>
          <div class="excel-ribbon-tab-right o365-tab-right">
            <button type="button" class="o365-pill-btn" id="o365CommentsBtn" title="Open Review / Comments">💬 Comments</button>
            <button type="button" class="o365-pill-btn" id="o365CatchUpBtn" title="Sync latest cloud changes">∿ Catch up</button>
            <button type="button" class="o365-pill-btn" id="o365EditingBtn" title="${ro ? "Read-Only Viewing mode" : "Editing mode active"}">${ro ? "👁 Viewing" : "✎ Editing ▾"}</button>
            <div class="excel-share-menu-wrap" id="excelShareMenuWrap">
              <button type="button" class="o365-share-green-btn" id="excelShareDropdownBtn" aria-expanded="false" title="Share, Copy Link, Link to This Sheet">👥 Share ▾</button>
              <div class="excel-share-dropdown hidden" id="excelShareDropdown" role="menu">
                ${ro ? "" : `<button type="button" class="excel-share-item" id="shareDropOpenModalBtn"><span>🤝</span><div><strong>Share</strong><small>Manage Read-Only Viewers & PIN</small></div></button>`}
                <button type="button" class="excel-share-item" id="shareDropCopyLinkBtn"><span>🔗</span><div><strong>Copy Link</strong><small>Copy live Read-Only Workbook link</small></div></button>
                <button type="button" class="excel-share-item" id="shareDropLinkSheetBtn"><span>📌</span><div><strong>Link to This Sheet</strong><small>Direct link to "${escapeHtml(sec.label)}"</small></div></button>
                <div class="excel-share-divider"></div>
                <button type="button" class="excel-share-item" id="shareDropCopyTableBtn"><span>📋</span><div><strong>Copy Table</strong><small>Paste straight into Excel / WhatsApp</small></div></button>
              </div>
            </div>
            <button type="button" class="o365-mini-chip${freezeOn ? " on" : ""}" id="ribbonFreezeStatusChip" title="Freeze Panes (${escapeHtml(freezeText)})">❄</button>
            <button type="button" class="o365-mini-chip${isSheetPasswordProtected(sec) ? " on" : ""}" data-sheet-lock-btn="1" title="${isSheetPasswordProtected(sec) ? "Sheet Password Protected — Click to Re-Lock / Change / Remove" : "Lock this entire sheet with a password"}">${isSheetPasswordProtected(sec) ? "🔓" : "🔒"}</button>
            <button type="button" class="o365-mini-chip" id="ribbonTabFullScreenBtn" title="${state.fullScreenSheet ? "Exit Full Screen (Esc)" : "Expand to Full Screen"}">${state.fullScreenSheet ? "⤡" : "⤢"}</button>
            ${ro ? "" : `<button type="button" class="o365-mini-chip danger js-delete-this-sheet" title="${sec.linkedExcel && !sec.linkedExcel.disabled && sec.linkedExcel.url ? "Delete this built-in table and keep ONLY the linked OneDrive Excel sheet" : "Delete this sheet"}">🗑</button>`}
            <button type="button" class="o365-mini-chip" id="ribbonCollapseBtn" title="${state.ribbonCollapsed ? "Expand Ribbon" : "Collapse Ribbon"}">${state.ribbonCollapsed ? "⌄" : "⌃"}</button>
          </div>
        </div>

        <div class="excel-ribbon o365-ribbon-tray${state.ribbonCollapsed ? " collapsed" : ""}" id="excelRibbon" role="toolbar" aria-label="Excel ${curTab} toolbar">
          <div class="o365-ribbon-card">
            ${activePanelHTML}
          </div>
        </div>
      </div>

      ${renderExcelSlicerHTML(sec)}

      ${st.showFormulaBar ? `
      <div class="excel-formula-bar o365-formula-bar" id="excelFormulaBar">
        <div class="excel-name-box o365-name-box" id="excelNameBox" title="Selected cell, Header, or column range">—</div>
        <div class="o365-fx-actions">
          <button type="button" class="o365-fx-act" id="o365FxCancelBtn" title="Clear formula box">×</button>
          <button type="button" class="o365-fx-act" id="o365FxCommitBtn" title="Confirm edit (Enter)">✓</button>
          <span class="o365-fx-badge">fx</span>
        </div>
        <input type="text" id="excelFormulaInput" class="excel-formula-input o365-formula-input" ${ro ? "readonly" : ""} placeholder="${ro ? "Click any cell to inspect or copy its full value..." : "Click any cell to edit, or drag column letters (A, B, C...)..."}" />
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
    letterCells.push(`<th class="has-resizer" data-col-key="__actions__" title="Drag border to resize Actions column">${colIndexToLetter(totalDataCols)}${ro ? "" : `<span class="col-resize-handle" data-resize-col="__actions__" data-resize-idx="${totalDataCols}"></span>`}</th>`);

    const grpCounts = {
      facility: visibleBaseCols.filter((c) => c.group === "facility").length,
      visa: visibleBaseCols.filter((c) => c.group === "visa").length,
      customer: visibleBaseCols.filter((c) => c.group === "customer").length,
      wakalah: visibleBaseCols.filter((c) => c.group === "wakalah").length,
    };

    const sheetBannerTitle = sec.bannerTitle || "VISAs Aljubail Office 5 - تأشيرات مكتب الجبيل 5";
    const displayMode = getSheetDisplayMode(sec);
    const kpiBannerHTML = `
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
    `;

    if (displayMode === "deleted") {
      return kpiBannerHTML + renderDeletedSheetCardHTML(sec, ro);
    }
    if (displayMode === "hidden") {
      return kpiBannerHTML + renderHiddenSheetCardHTML(sec, ro);
    }
    if (displayMode === "excel-embed") {
      return kpiBannerHTML + renderReplacedSheetCardHTML(sec, ro);
    }

    return `
      ${kpiBannerHTML}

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
            ${ro ? "" : `<button id="sheetReplaceExcelBtn" class="btn btn-excel-replace btn-sm" title="Replace this table with a live OneDrive / Google Excel sheet">📗 Replace w/ Excel</button>`}
            ${ro ? "" : `<button type="button" class="btn btn-sheet-lock btn-sm${isSheetPasswordProtected(sec) ? " protected" : ""}" data-sheet-lock-btn="1" title="${isSheetPasswordProtected(sec) ? "Re-Lock, Change or Remove Sheet Password" : "Lock this entire sheet with a password"}">${isSheetPasswordProtected(sec) ? "🔒 Lock / Pass" : "🔒 Lock"}</button>`}
            ${ro ? "" : `<button type="button" class="btn btn-sheet-hide btn-sm js-sheet-manage-menu-btn" title="Hide or Delete this sheet">✕ Hide / Delete ▾</button>`}
            ${ro ? "" : `<button id="sheetImportBtn" class="btn btn-secondary btn-sm">📥 Import</button>`}
            ${ro ? "" : `<button id="customizeColsBtn" class="btn btn-secondary btn-sm">⚙ Settings</button>`}
            <button id="copySectionTableBtn" class="btn btn-secondary btn-sm">📋 Copy</button>
            <button id="exportSectionCsvBtn" class="btn btn-secondary btn-sm">CSV</button>
            <button id="printSheetBtn" class="btn btn-secondary btn-sm">Print</button>
            ${ro ? "" : `<button id="sheetAddBtn" class="btn btn-primary btn-sm">+ Add Form Entry</button>`}
          </div>
        </div>

        ${renderLinkedExcelBarHTML(sec, ro)}

        ${renderExcelRibbonAndFormulaHTML(sec, ro)}

        <div class="iv-sheet-banner">
          <span>${escapeHtml(sheetBannerTitle)}</span>
          ${ro ? "" : `<button type="button" id="editIvBannerBtn" class="iv-banner-edit-btn" title="Rename sheet title banner">✎ Edit Title</button>`}
        </div>
        <div class="table-scroll" id="excelTableScroll">
          <table class="excel-table iv-excel-table excel-resizable" id="activeExcelTable" dir="${sheetSt.rtl ? "rtl" : "ltr"}"${buildTableFontStyleAttr(sec)}>
            ${buildColGroupHTML(sec, visibleAllCols, ro)}
            <thead>
              <tr class="excel-col-letters">
                <th class="excel-corner" id="excelCornerSelectAll" title="Click to select entire sheet (click again to clear)"><div class="excel-corner-triangle"></div></th>
                ${letterCells.join("")}
                ${ro ? "" : `<th class="excel-add-col-th" id="headerQuickAddCol" title="Add a new column">+</th>`}
              </tr>
              <tr class="iv-group-row excel-main-header-row">
                <th class="row-num-col${ro ? "" : " header-select-trigger"}" id="excelHeaderSelectBtn" rowspan="2" title="${ro ? "Header Row" : "Click arrow (▸) to select ONLY the Header row & change Header color!"}"><span class="hdr-num-wrap">#${ro ? "" : `<span class="header-sel-arrow">▸</span>`}</span></th>
                ${grpCounts.facility ? `<th colspan="${grpCounts.facility}" class="iv-grp-facility"${buildHeaderFormatStyleAttr(sec)}>Facility Data - بيانات المنشأة</th>` : ""}
                ${grpCounts.visa ? `<th colspan="${grpCounts.visa}" class="iv-grp-visa"${buildHeaderFormatStyleAttr(sec)}>Visa Data - بيانات التأشيرة</th>` : ""}
                ${grpCounts.customer ? `<th colspan="${grpCounts.customer}" class="iv-grp-customer"${buildHeaderFormatStyleAttr(sec)}>Customer - العميل</th>` : ""}
                ${grpCounts.wakalah ? `<th colspan="${grpCounts.wakalah}" class="iv-grp-wakalah"${buildHeaderFormatStyleAttr(sec)}>Wakalah - الوكالة</th>` : ""}
                ${extraCols.length ? `<th colspan="${extraCols.length}" class="iv-grp-extra"${buildHeaderFormatStyleAttr(sec)}>Custom Columns (+${extraCols.length})</th>` : ""}
                <th class="center" rowspan="2"${buildHeaderFormatStyleAttr(sec)}>${ro ? "Copy" : "Actions"}</th>
                ${ro ? "" : `<th class="center" rowspan="2" style="width:44px;min-width:44px;padding:6px;"><button type="button" class="row-btn" id="headerAddColBtn2" title="Add new column">+</button></th>`}
              </tr>
              <tr class="iv-col-header-row excel-main-header-row">
                ${visibleBaseCols.map((col, idx) => {
                  const lbl = getIvColLabel(sec, col);
                  const sortKey = col.storage === "core" ? col.key : ("extra:" + col.key);
                  return `
                    <th class="${col.hdCls} sortable has-resizer" data-col-idx="${idx}" data-col-key="${escapeHtml(col.key)}" data-sort="${escapeHtml(sortKey)}"${buildHeaderFormatStyleAttr(sec)}>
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
                    <th class="iv-hd-extra extra-col-th sortable has-resizer${col.type === "number" ? " num" : ""}" data-col-idx="${idx}" data-col-key="extra:${escapeHtml(col.id)}" data-sort="${escapeHtml(sortKey)}"${buildHeaderFormatStyleAttr(sec)}>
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
                    const cellHtml = formatRichCellHTML(val, r.id, col.key, col.kind, sec, ro);
                    return `<td class="${(extraCls + alignCls + edCls).trim()}" ${colMetaAttrs} ${ro ? "" : `data-inline-edit="${r.id}" ${dataAttr} data-kind="${col.kind}"`}${fmtStyle}>${cellHtml}</td>`;
                  }).join("");

                  const extraTds = extraCols
                    .map((col, eIdx) => {
                      const cIdx = visibleBaseCols.length + eIdx;
                      const colKey = "extra:" + col.id;
                      const rawVal = ex[col.id];
                      const isNum = col.type === "number";
                      const displayVal = formatRichCellHTML(rawVal, r.id, colKey, col.type || "text", sec, ro);
                      const fmtStyle = buildCellFormatStyleAttr(sec, r.id, colKey);
                      return `<td class="extra-col-td${isNum ? " num" : " center"}${edCls}" data-col-idx="${cIdx}" data-col-key="${escapeHtml(colKey)}" data-row-idx="${rowIdx}" data-rec-id="${r.id}" ${ro ? "" : `data-inline-edit="${r.id}" data-extra-col="${escapeHtml(col.id)}" data-kind="${escapeHtml(col.type || "text")}"`}${fmtStyle}>${displayVal}</td>`;
                    })
                    .join("");

                  const ivDue = Math.max(0, (Number(r.cost) || 0) - (Number(r.paid) || 0));
                  const condCls = sheetSt.condFmt ? (ivDue > 0 ? " excel-cond-due" : " excel-cond-paid") : "";
                  return `
                    <tr class="${condCls.trim()}" data-row-id="${r.id}" data-row-idx="${rowIdx}">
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
        <div class="excel-status-zoom-bar">
          ${ro ? `<div class="sheet-expand-group"><span class="excel-status-hint">Read-Only Sheet View</span></div>` : `
            <div class="sheet-expand-group compact">
              <button type="button" class="btn-xs-sheet" data-add-rows="1" title="Add 1 row">+1 Row</button>
              <button type="button" class="btn-xs-sheet" data-add-rows="5" title="Add 5 rows">+5</button>
              <button type="button" class="btn-xs-sheet" data-add-rows="10" title="Add 10 rows">+10</button>
              <button type="button" class="btn-xs-sheet" data-open-add-col="1" title="Add or manage columns">+ Cols</button>
              <button type="button" class="btn-xs-sheet danger js-delete-this-sheet" title="${sec.linkedExcel && !sec.linkedExcel.disabled && sec.linkedExcel.url ? "Delete old table and keep only OneDrive Excel" : "Delete this sheet"}">🗑 Del</button>
            </div>
          `}
          <div class="excel-status-zoom-controls">
            <button type="button" class="excel-sz-btn js-sheet-zoom-out" title="Zoom Out (−10%)" aria-label="Zoom out">−</button>
            <input type="range" class="excel-sz-slider js-sheet-zoom-slider" min="50" max="200" step="10" value="${sheetSt.zoom}" aria-label="Sheet zoom" />
            <button type="button" class="excel-sz-btn js-sheet-zoom-in" title="Zoom In (+10%)" aria-label="Zoom in">+</button>
            <button type="button" class="excel-sz-pct js-sheet-zoom-reset" title="Reset Zoom to 100%">${sheetSt.zoom}%</button>
          </div>
        </div>
      </section>
    `;
  }

  // ==================== EXACT EXCEL WORKBOOK ENGINE (LAYOUT, MERGES, TABS & FORMULAS) ====================
  function isWorkbookSheet(sec) {
    return Boolean(
      sec &&
      sec.sheetLayout === "excel-workbook" &&
      sec.workbookData &&
      Array.isArray(sec.workbookData.sheets) &&
      sec.workbookData.sheets.length > 0
    );
  }

  function createBlankWorkbookData(sheetName) {
    const id = `wb_0_${Date.now().toString(36)}`;
    return {
      fileName: sheetName || "Workbook.xlsx",
      activeSheetId: id,
      sheets: [{
        id,
        name: String(sheetName || "Sheet1").slice(0, 32),
        rowCount: 30,
        colCount: 15,
        cells: {},
        merges: [],
        colWidths: {},
        rowHeights: {},
      }],
    };
  }

  function getActiveWbSheet(sec) {
    if (!isWorkbookSheet(sec)) return null;
    const wb = sec.workbookData;
    const found = wb.sheets.find((s) => s.id === wb.activeSheetId) || wb.sheets[0];
    if (found) wb.activeSheetId = found.id;
    return found;
  }

  function wbEvalCell(wbSheet, r, c, visited) {
    if (!wbSheet || !wbSheet.cells) return "";
    const key = `${r},${c}`;
    const cell = wbSheet.cells[key];
    if (!cell) return "";
    if (!cell.f) return cell.v != null ? cell.v : "";
    const seen = visited || new Set();
    if (seen.has(key)) return "#CIRC!";
    const nextSeen = new Set(seen);
    nextSeen.add(key);
    return evalExcelFormula(cell.f, (rr, cc, vis) => wbEvalCell(wbSheet, rr, cc, vis), nextSeen);
  }

  function wbFormatCellDisplay(wbSheet, r, c, cell, evaluatedVal, sec) {
    if (evaluatedVal == null || evaluatedVal === "") return "";
    const s = String(evaluatedVal);
    if (s.startsWith("__SHP__::")) return renderInlineShapeHTML(s);
    if (s.startsWith("__CHK__:")) {
      const checked = s === "__CHK__:1";
      return `<button type="button" class="excel-cell-checkbox${checked ? " checked" : ""}" data-wb-chk="${r},${c}">${checked ? "✓" : ""}</button>`;
    }
    if (s.startsWith("__IMG__::")) {
      const src = s.slice(9).trim();
      return src ? `<span class="excel-cell-img-wrap"><img src="${escapeHtml(src)}" class="excel-cell-img" data-preview-img="${escapeHtml(src)}" /></span>` : "";
    }
    if (s.startsWith("__LINK__::")) {
      const parts = s.slice(10).split("::");
      const url = (parts[0] || "").trim();
      const lbl = (parts.slice(1).join("::") || url).trim();
      return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="excel-cell-link" data-excel-link="1">🔗 ${escapeHtml(lbl)}</a>`;
    }
    if (typeof evaluatedVal === "number" && Number.isFinite(evaluatedVal)) {
      if (cell && !cell.f && cell.fmtTxt) {
        return escapeHtml(cell.fmtTxt);
      }
      const nf = String((cell && cell.nf) || "").toLowerCase();
      const dec = (cell && typeof cell.dec === "number") ? cell.dec : (nf.includes("0.00") || nf === "currency" ? 2 : 0);
      const cur = (sec && state.config.currency) || "SAR";
      if (nf === "currency" || nf.includes("sar")) {
        return `${evaluatedVal.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec })} ${escapeHtml(cur)}`;
      }
      if (nf === "percent" || nf.includes("%")) {
        const pct = Math.abs(evaluatedVal) <= 1 ? evaluatedVal * 100 : evaluatedVal;
        return `${pct.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec })}%`;
      }
      if (nf === "number" || nf.includes(",")) {
        return evaluatedVal.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
      }
      if (nf) {
        return evaluatedVal.toLocaleString("en-US", { maximumFractionDigits: 2 });
      }
      return Math.abs(evaluatedVal) % 1 === 0
        ? evaluatedVal.toLocaleString("en-US")
        : evaluatedVal.toLocaleString("en-US", { maximumFractionDigits: 4 });
    }
    return escapeHtml(s);
  }

  function wbCellStyleAttr(cell, baseHeight, cfDec, freezeStyleExtra) {
    const rules = [];
    if (baseHeight) rules.push(`height:${baseHeight}px`);
    const bg = (cfDec && cfDec.bg) || (cell && cell.bg) || "";
    const rawColor = (cfDec && cfDec.color) || (cell && cell.color) || "";
    const color = rawColor || (bg && isDarkHexColor(bg) ? "#ffffff" : "");
    if (bg) rules.push(`background:${bg} !important`);
    if (color) rules.push(`color:${color} !important`);
    if (cell) {
      if (cell.b) rules.push("font-weight:800 !important");
      if (cell.i) rules.push("font-style:italic !important");
      if (cell.u) rules.push("text-decoration:underline !important");
      if (cell.str) rules.push("text-decoration:line-through !important");
      if (cell.ff) rules.push(`font-family:'${String(cell.ff).replace(/['"]/g, "")}', Calibri, Arial, sans-serif !important`);
      if (cell.dir === "rtl") rules.push("direction:rtl !important");
      if (cell.sz) rules.push(`font-size:${Number(cell.sz)}px !important`);
      if (cell.al) rules.push(`text-align:${cell.al} !important`);
      if (cell.va) rules.push(`vertical-align:${cell.va} !important`);
      if (cell.wr) rules.push("white-space:normal !important;word-break:break-word !important");
      if (cell.bt || cell.br || cell.bb || cell.bl) {
        if (cell.bt) rules.push(`border-top:${cell.bt} !important`);
        if (cell.br) rules.push(`border-right:${cell.br} !important`);
        if (cell.bb) rules.push(`border-bottom:${cell.bb} !important`);
        if (cell.bl) rules.push(`border-left:${cell.bl} !important`);
      } else if (cell.brd === "thick") rules.push("border:2px solid #0f172a !important");
      else if (cell.brd === "all") rules.push("border:1px solid #475569 !important");
      else if (cell.brd === "bottom") rules.push("border-bottom:2px solid #0f172a !important");
      else if (cell.brd === "double-bottom") rules.push("border-top:1px solid #4472c4 !important;border-bottom:3px double #4472c4 !important");
      else if (cell.brd === "box-gray") rules.push("border:1px solid #7f7f7f !important");
      else if (cell.brd === "box-double") rules.push("border:3px double #3f3f3f !important");
      else if (cell.brd === "heading-1") rules.push("border-bottom:2px solid #4472c4 !important");
      else if (cell.brd === "heading-2") rules.push("border-bottom:1.5px solid #8faadc !important");
      else if (cell.brd === "heading-3") rules.push("border-bottom:1px solid #b4c6e7 !important");
      else if (cell.brd === "linked") rules.push("border-bottom:3px double #fa7d00 !important");
      else if (cell.brd === "none") rules.push("border-color:transparent !important");
    }
    if (freezeStyleExtra) rules.push(freezeStyleExtra);
    return rules.length ? ` style="${rules.join(";")}"` : "";
  }

  const wbSel = { r1: 0, c1: 0, r2: 0, c2: 0 };
  const WB_PAGE_SIZE = 250;
  const wbPageState = {}; // sheetId -> { startRow: 0, showAll: false }

  function getWbPageWindow(sheet, merges) {
    const rowCount = Math.max(10, Number(sheet.rowCount) || 30);
    if (rowCount <= 350) return { start: 0, end: rowCount - 1, paginated: false, showAll: true, rowCount };
    const st = wbPageState[sheet.id] || { startRow: 0, showAll: false };
    wbPageState[sheet.id] = st;
    if (st.showAll) return { start: 0, end: rowCount - 1, paginated: true, showAll: true, rowCount };
    let start = Math.max(0, Math.min(rowCount - 1, Number(st.startRow) || 0));
    let end = Math.min(rowCount - 1, start + WB_PAGE_SIZE - 1);
    // Avoid splitting an active rowspan merge across page boundaries
    if (Array.isArray(merges) && merges.length) {
      for (const m of merges) {
        if (!m || (m.rs || 1) <= 1) continue;
        const mEnd = m.r + (m.rs || 1) - 1;
        if (m.r <= end && mEnd > end) {
          end = Math.min(rowCount - 1, mEnd);
        }
        if (m.r < start && mEnd >= start) {
          start = Math.max(0, m.r);
        }
      }
    }
    return { start, end, paginated: true, showAll: false, rowCount };
  }

  function wbNormalizedRange() {
    return {
      rs: Math.min(wbSel.r1, wbSel.r2),
      re: Math.max(wbSel.r1, wbSel.r2),
      cs: Math.min(wbSel.c1, wbSel.c2),
      ce: Math.max(wbSel.c1, wbSel.c2),
    };
  }

  function hexToRgba(hex, alpha) {
    const h = String(hex || "#d9ead3").replace("#", "").trim();
    const full = h.length === 3 ? h.split("").map((x) => x + x).join("") : h;
    const r = parseInt(full.slice(0, 2), 16) || 217;
    const g = parseInt(full.slice(2, 4), 16) || 234;
    const b = parseInt(full.slice(4, 6), 16) || 211;
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function renderWorkbookSheetHTML(sec) {
    const ro = isViewerMode();
    const st = getSheetStyle(sec);
    const wb = sec.workbookData;
    const sheet = getActiveWbSheet(sec);
    const scale = (Number(st.zoom) || 100) / 100;
    const rowCount = Math.max(10, Number(sheet.rowCount) || 30);
    const colCount = Math.max(6, Number(sheet.colCount) || 15);
    const merges = Array.isArray(sheet.merges) ? sheet.merges : [];
    const mergeStart = new Map();
    const covered = new Set();
    merges.forEach((m) => {
      if (!m || (m.rs <= 1 && m.cs <= 1)) return;
      mergeStart.set(`${m.r},${m.c}`, m);
      for (let rr = m.r; rr < m.r + (m.rs || 1); rr++) {
        for (let cc = m.c; cc < m.c + (m.cs || 1); cc++) {
          if (rr !== m.r || cc !== m.c) covered.add(`${rr},${cc}`);
        }
      }
    });

    const q = (state.search || "").trim().toLowerCase();
    const range = wbNormalizedRange();
    const themeClass = st.tableTheme && st.tableTheme !== "default" ? ` theme-${st.tableTheme}` : "";
    const gridClass = (st.showGridlines && !sheet.hideGridlines) ? "" : " no-gridlines";
    const wrapClass = st.wrapText ? " wrap-text-on" : "";
    const headClass = st.showHeadings ? "" : " no-headings";
    const isSheetRtl = Boolean(st.rtl || sheet.rtl);
    const numColW = st.showHeadings ? Math.round(42 * scale) : 0;
    const colHdrH = st.showHeadings ? Math.round(24 * scale) : 0;

    // Precompute scaled column widths + cumulative left offsets for Freeze Panes
    const colWidthsScaled = Array.from({ length: colCount }, (_, c) => {
      const hasExplicit = sheet.colWidths && Object.prototype.hasOwnProperty.call(sheet.colWidths, c);
      if (hasExplicit && Number(sheet.colWidths[c]) === 0) return 0;
      const baseW = hasExplicit ? Number(sheet.colWidths[c]) : 100;
      return Math.max(20, Math.round(baseW * scale));
    });
    const colLeftOffset = [numColW];
    for (let c = 0; c < colCount; c++) colLeftOffset.push(colLeftOffset[c] + colWidthsScaled[c]);

    const win = getWbPageWindow(sheet, merges);
    const fzRows = Math.max(0, Math.min(rowCount - 1, Number(st.wbFreezeRows) || 0));
    const fzCols = Math.max(0, Math.min(colCount - 1, Number(st.wbFreezeCols) || 0));
    const rowHeightsScaled = Array.from({ length: rowCount }, (_, r) => {
      const hasExplicit = sheet.rowHeights && Object.prototype.hasOwnProperty.call(sheet.rowHeights, r);
      if (hasExplicit && Number(sheet.rowHeights[r]) === 0) return 0;
      return hasExplicit ? Math.round(Number(sheet.rowHeights[r]) * scale) : Math.round(25 * scale);
    });
    const rowTopOffset = [colHdrH];
    for (let r = 0; r < rowCount; r++) rowTopOffset.push(rowTopOffset[r] + rowHeightsScaled[r]);

    // Compute live Conditional Formatting decorations (Highlight Rules, Top/Bottom, Data Bars, Colour Scales, Icon Sets)
    const cfMap = wbComputeCfDecorations(sheet);

    const colGroupHTML = `
      <colgroup>
        <col class="excel-col-rownum" style="width:${numColW}px;" />
        ${colWidthsScaled.map((w, c) => `<col data-wb-col="${c}" style="width:${w}px;" />`).join("")}
      </colgroup>
    `;

    const colLettersHTML = Array.from({ length: colCount }, (_, c) => {
      const selCol = c >= range.cs && c <= range.ce;
      const isFzC = c < fzCols;
      const isEdgeC = fzCols > 0 && c === fzCols - 1;
      const hdrExtra = isFzC ? ` style="left:${colLeftOffset[c]}px;z-index:22;"` : "";
      const fzCls = (isFzC ? " wb-frozen-hdr" : "") + (isEdgeC ? " wb-frozen-col-edge" : "");
      return `<th class="excel-col-letter has-resizer${selCol ? " col-selected" : ""}${fzCls}" data-wb-colhdr="${c}"${hdrExtra}>${colIndexToLetter(c)}${ro ? "" : `<span class="col-resize-handle" data-wb-resize-col="${c}"></span>`}</th>`;
    }).join("");

    // When searching inside a paginated sheet, collect matching rows across the ENTIRE workbook so nothing is hidden!
    let renderRowIndices = null;
    let searchMatchCount = 0;
    if (win.paginated && !win.showAll && q) {
      renderRowIndices = [];
      for (let r = 0; r < Math.min(rowCount, 4); r++) renderRowIndices.push(r);
      const addedSet = new Set(renderRowIndices);
      for (let r = 4; r < rowCount; r++) {
        let hitRow = false;
        for (let c = 0; c < colCount; c++) {
          const v = wbEvalCell(sheet, r, c);
          if (v != null && v !== "" && String(v).toLowerCase().includes(q)) {
            hitRow = true;
            break;
          }
        }
        if (hitRow) {
          searchMatchCount++;
          if (!addedSet.has(r)) { renderRowIndices.push(r); addedSet.add(r); }
          // Include full merge block rows so merged company cells stay intact in search results
          for (const m of merges) {
            if (m && r >= m.r && r < m.r + (m.rs || 1)) {
              for (let rr = m.r; rr < m.r + (m.rs || 1) && rr < rowCount; rr++) {
                if (!addedSet.has(rr)) { renderRowIndices.push(rr); addedSet.add(rr); }
              }
            }
          }
        }
      }
      renderRowIndices.sort((a, b) => a - b);
    }

    const rowsToRender = [];
    if (renderRowIndices) {
      for (const r of renderRowIndices) rowsToRender.push(r);
    } else {
      for (let r = 0; r < Math.min(fzRows, win.start); r++) rowsToRender.push(r);
      for (let r = win.start; r <= win.end; r++) rowsToRender.push(r);
    }

    const rowsHTML = [];
    for (const r of rowsToRender) {
      const rowH = rowHeightsScaled[r];
      const selRow = r >= range.rs && r <= range.re;
      const isFzR = r < fzRows;
      const isEdgeR = fzRows > 0 && r === fzRows - 1;
      const rowHdrExtra = [];
      if (isFzR) rowHdrExtra.push(`top:${rowTopOffset[r]}px;left:0;z-index:19`);
      else if (fzCols > 0) rowHdrExtra.push(`left:0;z-index:12`);
      const rhStyle = rowHdrExtra.length ? ` style="${rowHdrExtra.join(";")}"` : "";
      const rhCls = `excel-row-num${selRow ? " row-selected" : ""}${isFzR ? " wb-frozen-colhdr" : ""}${isEdgeR ? " wb-frozen-row-edge" : ""}`;
      const tds = [`<td class="${rhCls}" data-wb-rowhdr="${r}"${rhStyle}>${r + 1}</td>`];
      for (let c = 0; c < colCount; c++) {
        const key = `${r},${c}`;
        if (covered.has(key)) continue;
        const m = mergeStart.get(key);
        const rs = m ? Math.max(1, m.rs || 1) : 1;
        const cs = m ? Math.max(1, m.cs || 1) : 1;
        const cell = (sheet.cells && sheet.cells[key]) || null;
        const evalVal = wbEvalCell(sheet, r, c);
        const isPrimary = r === wbSel.r1 && c === wbSel.c1;
        const inRange = !isPrimary && r >= range.rs && r <= range.re && c >= range.cs && c <= range.ce;
        const searchHit = q && evalVal != null && String(evalVal).toLowerCase().includes(q);
        const isFzC = c < fzCols;
        const isEdgeC = fzCols > 0 && (c + cs - 1) === fzCols - 1;
        const isEdgeRC = fzRows > 0 && (r + rs - 1) === fzRows - 1;
        const isFocusAxis = Boolean(st.focusCell) && (r === wbSel.r1 || c === wbSel.c1);
        const isFocusCross = Boolean(st.focusCell) && isPrimary;
        const cfDec = cfMap.get(key) || null;

        const cls = [
          "wb-cell",
          isPrimary ? "wb-selected" : "",
          inRange ? "wb-in-range" : "",
          cell && cell.f ? "wb-has-formula" : "",
          searchHit ? "search-hit-cell" : "",
          (isFzR || isFzC) ? "wb-frozen-cell" : "",
          (isFzR && isFzC) ? "wb-frozen-both" : "",
          isEdgeRC ? "wb-frozen-row-edge" : "",
          isEdgeC ? "wb-frozen-col-edge" : "",
          isFocusAxis ? "wb-focus-axis" : "",
          isFocusCross ? "wb-focus-cross" : "",
        ].filter(Boolean).join(" ");

        const fzStyleParts = [];
        if (isFzR) fzStyleParts.push(`top:${rowTopOffset[r]}px`);
        if (isFzC) fzStyleParts.push(`left:${colLeftOffset[c]}px`);
        const spanAttr = (rs > 1 ? ` rowspan="${rs}"` : "") + (cs > 1 ? ` colspan="${cs}"` : "");
        const baseDisplayHTML = wbFormatCellDisplay(sheet, r, c, cell, evalVal, sec);
        const displayHTML = (cfDec && (cfDec.dataBar || cfDec.icon))
          ? `<div class="wb-cell-inner">${cfDec.dataBar ? `<span class="wb-databar-fill" style="width:${cfDec.dataBar.pct}%;background:${cfDec.dataBar.color};"></span>` : ""}${cfDec.icon ? `<span class="wb-icon-badge">${cfDec.icon}</span>` : ""}<span class="wb-cell-txt">${baseDisplayHTML}</span></div>`
          : baseDisplayHTML;
        tds.push(`<td class="${cls}" data-wb-r="${r}" data-wb-c="${c}"${spanAttr}${wbCellStyleAttr(cell, rs === 1 ? rowH : null, cfDec, fzStyleParts.join(";"))} title="${cell && cell.f ? escapeHtml(cell.f) : ""}">${displayHTML}</td>`);
      }
      rowsHTML.push(`<tr>${tds.join("")}</tr>`);
    }

    const activeTabIdx = wb.sheets.findIndex((s) => s.id === sheet.id);
    const allTabsHTML = wb.sheets.map((s, idx) => {
      const act = idx === activeTabIdx;
      const hasBg = Boolean(s.tabColor);
      const tc = hasBg
        ? (act
            ? ` style="background:${escapeHtml(s.tabColor)}33;border-bottom-color:${escapeHtml(s.tabColor)} !important;"`
            : ` style="background:${escapeHtml(s.tabColor)};color:${isDarkHexColor(s.tabColor) ? "#ffffff" : "#0f172a"};"`)
        : "";
      return `<button type="button" class="wb-sheet-tab${act ? " active" : ""}${hasBg ? " has-tab-bg" : ""}" data-wb-tab="${escapeHtml(s.id)}"${tc} title="Click to switch • Double-click to rename • Use ≡ menu for tab colors">${escapeHtml(s.name)}</button>`;
    }).join("");

    const focusTint = hexToRgba(st.focusColor || "#d9ead3", 0.55);
    const focusRing = st.focusColor && st.focusColor !== "#ffffff" ? st.focusColor : "#107c41";
    const tblStyleAttr = buildTableFontStyleAttr(sec);
    const combinedTblStyle = tblStyleAttr
      ? tblStyleAttr.slice(0, -1) + `;--wb-focus-tint:${focusTint};--wb-focus-ring:${focusRing};"`
      : ` style="--wb-focus-tint:${focusTint};--wb-focus-ring:${focusRing};"`;

    return `
      <section class="card" style="padding-bottom:0;overflow:visible;">
        <div class="tracker-toolbar">
          <div class="toolbar-left">
            <div class="search-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input type="text" id="wbSearchInput" value="${escapeHtml(state.search)}" placeholder="Search cells or formulas in ${escapeHtml(sheet.name)}..." />
            </div>
            <span class="hp-chip live" title="Live Excel Worksheet Grid with Formulas & Tabs">📊 ${rowCount.toLocaleString("en-US")} Rows × ${colCount} Cols</span>
            ${(fzRows || fzCols) ? `<span class="hp-chip" title="Frozen panes active">❄️ Frozen ${fzRows ? `R${fzRows}` : ""}${fzRows && fzCols ? " · " : ""}${fzCols ? `C${colIndexToLetter(fzCols - 1)}` : ""}</span>` : ""}
            ${win.paginated ? `
              <div class="wb-pager-strip" title="Navigate large Excel worksheet smoothly without lag">
                <button type="button" class="wb-pager-btn" id="wbPagePrevBtn" ${win.showAll || win.start <= 0 ? "disabled" : ""} title="Previous 250 rows">‹</button>
                <span class="wb-pager-lbl">${q ? `${searchMatchCount} match row(s)` : (win.showAll ? `All ${rowCount.toLocaleString("en-US")} rows` : `Rows ${win.start + 1}–${win.end + 1} of ${rowCount.toLocaleString("en-US")}`)}</span>
                <button type="button" class="wb-pager-btn" id="wbPageNextBtn" ${win.showAll || win.end >= rowCount - 1 ? "disabled" : ""} title="Next 250 rows">›</button>
                <button type="button" class="wb-pager-btn" id="wbPageJumpBtn" title="Jump to row number">Go</button>
                <button type="button" class="wb-pager-btn${win.showAll ? " active" : ""}" id="wbPageToggleAllBtn" title="Toggle showing all rows at once">${win.showAll ? "Paged" : "All"}</button>
              </div>
            ` : ""}
          </div>
          <div class="toolbar-right">
            ${ro ? "" : `<button id="sheetImportBtn" class="btn btn-excel-replace btn-sm" title="Upload another Excel file">📥 Import .xlsx</button>`}
            ${ro ? "" : `<button type="button" id="wbSwitchAccountingBtn" class="btn btn-sheet-quick btn-sm" title="Switch back to standard Accounting Table">🧾 Accounting Mode</button>`}
            ${ro ? "" : `<button type="button" class="btn btn-sheet-lock btn-sm${isSheetPasswordProtected(sec) ? " protected" : ""}" data-sheet-lock-btn="1">${isSheetPasswordProtected(sec) ? "🔒 Lock / Pass" : "🔒 Lock"}</button>`}
            ${ro ? "" : `<button type="button" class="btn btn-sheet-hide btn-sm js-sheet-manage-menu-btn">✕ Hide / Delete ▾</button>`}
            <button id="printSheetBtn" class="btn btn-secondary btn-sm">Print</button>
          </div>
        </div>

        ${renderExcelRibbonAndFormulaHTML(sec, ro)}

        <div class="table-scroll wb-scroll-pane${st.freezeHeader ? " freeze-header-on" : ""}${isSheetRtl ? " excel-rtl" : ""}${st.pageLayoutView ? " excel-page-layout-view" : ""}" id="excelTableScroll">
          <table class="excel-table wb-grid-table excel-resizable${themeClass}${gridClass}${wrapClass}${headClass}" id="activeExcelTable" dir="${isSheetRtl ? "rtl" : "ltr"}"${combinedTblStyle}>
            ${colGroupHTML}
            <thead>
              <tr class="excel-col-letters">
                <th class="excel-corner wb-frozen-hdr" id="wbCornerSelectAll" style="left:0;top:0;z-index:26;" title="Select whole worksheet"><div class="excel-corner-triangle"></div></th>
                ${colLettersHTML}
              </tr>
            </thead>
            <tbody>
              ${rowsHTML.join("")}
            </tbody>
          </table>
        </div>

        <div class="wb-footer-shell">
          <div class="wb-tabs-row">
            <div class="wb-tabs-left-controls">
              <button type="button" class="wb-tab-nav-btn" id="wbTabScrollLeft" title="Scroll tabs left">‹</button>
              <button type="button" class="wb-tab-nav-btn" id="wbTabScrollRight" title="Scroll tabs right">›</button>
              <button type="button" class="wb-tab-list-btn" id="wbAllTabsBtn" title="All sheets list, tab colors & rename">≡</button>
            </div>
            <div class="wb-tabs-scroll" id="wbTabsScrollStrip">
              ${allTabsHTML}
              ${ro ? "" : `<button type="button" class="wb-sheet-add-tab" id="wbAddTabBtn" title="Add new worksheet tab">+</button>`}
            </div>
            ${ro ? "" : `
              <div class="wb-tabs-right-mini">
                <button type="button" class="btn-xs-sheet" id="wbAddRowBtn" title="Add 5 more rows">+ Rows</button>
                <button type="button" class="btn-xs-sheet" id="wbAddColBtn" title="Add 2 more columns">+ Cols</button>
                <button type="button" class="btn-xs-sheet danger js-delete-this-sheet" title="Delete sheet">🗑 Del</button>
              </div>
            `}
          </div>
          <div class="wb-status-bar">
            <div class="wb-status-left">
              <button type="button" class="wb-stats-trigger" id="wbStatsBarBtn" title="View Workbook Statistics">Workbook Statistics</button>
            </div>
            <div class="wb-status-mid" id="wbLiveSelStats"></div>
            <div class="wb-status-right">
              <button type="button" class="wb-status-icon-btn" id="wbShortcutsBtn" title="Keyboard shortcuts">⌨</button>
              <button type="button" class="wb-status-icon-btn" id="wbHelpStatusBtn" title="App version & sync">?</button>
              <button type="button" class="wb-status-icon-btn" id="wbExportStatusBtn" title="Export active tab as CSV">↗</button>
              <button type="button" class="excel-sz-btn js-sheet-zoom-out" title="Zoom Out (−10%)">−</button>
              <button type="button" class="wb-zoom-pct-btn" id="wbZoomPresetBtn" title="Choose Zoom %">${st.zoom}% ▾</button>
              <button type="button" class="excel-sz-btn js-sheet-zoom-in" title="Zoom In (+10%)">+</button>
              <button type="button" class="wb-status-icon-btn" id="wbFullScreenStatusBtn" title="Toggle Full Screen">⛶</button>
            </div>
          </div>
        </div>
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
    letterCells.push(`<th class="has-resizer" data-col-key="__actions__" title="Drag border to resize Actions column">${colIndexToLetter(totalDataCols)}${ro ? "" : `<span class="col-resize-handle" data-resize-col="__actions__" data-resize-idx="${totalDataCols}"></span>`}</th>`);

    const builtinRenameBtn = (prop, currentLbl) =>
      ro ? "" : `<span class="col-th-tools"><button type="button" class="col-mini-btn" data-rename-builtin="${prop}" data-cur-label="${escapeHtml(currentLbl)}" title="Rename column">✎</button></span>`;

    const displayMode = getSheetDisplayMode(sec);
    const kpiBannerHTML = `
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
    `;

    if (displayMode === "deleted") {
      return kpiBannerHTML + renderDeletedSheetCardHTML(sec, ro);
    }
    if (displayMode === "hidden") {
      return kpiBannerHTML + renderHiddenSheetCardHTML(sec, ro);
    }
    if (displayMode === "excel-embed") {
      return kpiBannerHTML + renderReplacedSheetCardHTML(sec, ro);
    }

    return `
      ${kpiBannerHTML}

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
            ${ro ? "" : `<button id="sheetReplaceExcelBtn" class="btn btn-excel-replace btn-sm" title="Replace this table with a live OneDrive / Google Excel sheet">📗 Replace w/ Excel</button>`}
            ${ro ? "" : `<button type="button" class="btn btn-sheet-lock btn-sm${isSheetPasswordProtected(sec) ? " protected" : ""}" data-sheet-lock-btn="1" title="${isSheetPasswordProtected(sec) ? "Re-Lock, Change or Remove Sheet Password" : "Lock this entire sheet with a password"}">${isSheetPasswordProtected(sec) ? "🔒 Lock / Pass" : "🔒 Lock"}</button>`}
            ${ro ? "" : `<button type="button" class="btn btn-sheet-hide btn-sm js-sheet-manage-menu-btn" title="Hide or Delete this sheet">✕ Hide / Delete ▾</button>`}
            ${ro ? "" : `<button id="sheetImportBtn" class="btn btn-secondary btn-sm">📥 Import</button>`}
            ${ro ? "" : `<button id="customizeColsBtn" class="btn btn-secondary btn-sm">⚙ Settings</button>`}
            <button id="copySectionTableBtn" class="btn btn-secondary btn-sm">📋 Copy</button>
            <button id="exportSectionCsvBtn" class="btn btn-secondary btn-sm">CSV</button>
            <button id="printSheetBtn" class="btn btn-secondary btn-sm">Print</button>
            ${ro ? "" : `<button id="sheetAddBtn" class="btn btn-primary btn-sm">+ Add ${escapeHtml(sec.label)}</button>`}
          </div>
        </div>

        ${renderLinkedExcelBarHTML(sec, ro)}

        ${renderExcelRibbonAndFormulaHTML(sec, ro)}

        <div class="table-scroll" id="excelTableScroll">
          <table class="excel-table excel-resizable" id="activeExcelTable" dir="${sheetSt.rtl ? "rtl" : "ltr"}"${buildTableFontStyleAttr(sec)}>
            ${buildColGroupHTML(sec, visibleAllCols, ro)}
            <thead>
              <tr class="excel-col-letters">
                <th class="excel-corner" id="excelCornerSelectAll" title="Click to select entire sheet (click again to clear)"><div class="excel-corner-triangle"></div></th>
                ${letterCells.join("")}
                ${ro ? "" : `<th class="excel-add-col-th" id="headerQuickAddCol" title="Add a new column">+</th>`}
              </tr>
              <tr class="excel-main-header-row">
                <th class="row-num-col${ro ? "" : " header-select-trigger"}" id="excelHeaderSelectBtn" title="${ro ? "Header Row" : "Click arrow (▸) to select ONLY the Header row & change Header color!"}"><span class="hdr-num-wrap">#${ro ? "" : `<span class="header-sel-arrow">▸</span>`}</span></th>
                ${visibleBaseCols.map((c, idx) => {
                  const lbl = c.labelProp ? (sec[c.labelProp] || c.defaultLabel) : c.defaultLabel;
                  const alignCls = c.align === "center" ? " center" : c.align === "right" ? " num" : "";
                  const sortCls = c.sortable ? " sortable" : "";
                  const sortAttr = c.sortable ? ` data-sort="${c.key}"` : "";
                  const renameHtml = c.labelProp ? builtinRenameBtn(c.labelProp, lbl) : "";
                  return `<th class="${(alignCls + sortCls + " has-resizer").trim()}" data-col-idx="${idx}" data-col-key="${c.key}"${sortAttr}${buildHeaderFormatStyleAttr(sec)}><span class="col-th-inner"><span>${escapeHtml(lbl)}${c.sortable ? sortArrow(c.key) : ""}</span>${renameHtml}</span>${ro ? "" : `<span class="col-resize-handle" data-resize-col="${c.key}" data-resize-idx="${idx}"></span>`}</th>`;
                }).join("")}
                ${extraCols
                  .map((col, eIdx) => {
                    const idx = visibleBaseCols.length + eIdx;
                    const sortKey = "extra:" + col.id;
                    const isNum = col.type === "number";
                    return `
                      <th class="extra-col-th sortable has-resizer${isNum ? " num" : ""}" data-col-idx="${idx}" data-col-key="extra:${escapeHtml(col.id)}" data-sort="${escapeHtml(sortKey)}"${buildHeaderFormatStyleAttr(sec)}>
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
                <th class="center"${buildHeaderFormatStyleAttr(sec)}>${ro ? "Copy" : "Actions"}</th>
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
                      const pct = (Number(r.cost) || 0) > 0 ? Math.min(100, Math.round(((Number(r.paid) || 0) / Number(r.cost)) * 100)) : 100;
                      const sparkHtml = sheetSt.showSparklines ? `<div class="excel-spark-track" title="Paid ${pct}%"><div class="excel-spark-fill" style="width:${pct}%"></div></div>` : "";
                      return `<td class="num cell-green${edCls}" ${colMetaAttrs} ${ro ? "" : `data-inline-edit="${r.id}" data-field="paid" data-kind="number"`}${fmtStyle}>${fmtMoney(r.paid)}${sparkHtml}</td>`;
                    }
                    if (c.key === "due") {
                      return `<td class="num ${due > 0 ? "cell-red" : "cell-zero"}" ${colMetaAttrs}${fmtStyle}>${fmtMoney(due)}</td>`;
                    }
                    return `<td class="cell-muted${edCls}" ${colMetaAttrs} ${ro ? "" : `data-inline-edit="${r.id}" data-field="notes" data-kind="text"`}${fmtStyle}>${formatRichCellHTML(r.notes || "", r.id, "notes", "text", sec, ro)}</td>`;
                  }).join("");

                  const extraTds = extraCols
                    .map((col, eIdx) => {
                      const cIdx = visibleBaseCols.length + eIdx;
                      const colKey = "extra:" + col.id;
                      const rawVal = extraMap[col.id];
                      const isNum = col.type === "number";
                      const displayVal = formatRichCellHTML(rawVal, r.id, colKey, col.type || "text", sec, ro);
                      const fmtStyle = buildCellFormatStyleAttr(sec, r.id, colKey);
                      return `<td class="extra-col-td${isNum ? " num" : (col.type === "checkbox" || col.type === "image" ? " center" : "")}${edCls}" data-col-idx="${cIdx}" data-col-key="${escapeHtml(colKey)}" data-row-idx="${rowIdx}" data-rec-id="${r.id}" ${ro ? "" : `data-inline-edit="${r.id}" data-extra-col="${escapeHtml(col.id)}" data-kind="${escapeHtml(col.type || "text")}"`}${fmtStyle}>${displayVal}</td>`;
                    })
                    .join("");
                  const condCls = sheetSt.condFmt ? (due > 0 ? " excel-cond-due" : " excel-cond-paid") : "";
                  return `
                    <tr class="${condCls.trim()}" data-row-id="${r.id}" data-row-idx="${rowIdx}">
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
        <div class="excel-status-zoom-bar">
          ${ro ? `<div class="sheet-expand-group"><span class="excel-status-hint">Read-Only Sheet View</span></div>` : `
            <div class="sheet-expand-group compact">
              <button type="button" class="btn-xs-sheet" data-add-rows="1" title="Add 1 row">+1 Row</button>
              <button type="button" class="btn-xs-sheet" data-add-rows="5" title="Add 5 rows">+5</button>
              <button type="button" class="btn-xs-sheet" data-add-rows="10" title="Add 10 rows">+10</button>
              <button type="button" class="btn-xs-sheet" data-open-add-col="1" title="Add or manage columns">+ Cols</button>
              <button type="button" class="btn-xs-sheet danger js-delete-this-sheet" title="${sec.linkedExcel && !sec.linkedExcel.disabled && sec.linkedExcel.url ? "Delete old table and keep only OneDrive Excel" : "Delete this sheet"}">🗑 Del</button>
            </div>
          `}
          <div class="excel-status-zoom-controls">
            <button type="button" class="excel-sz-btn js-sheet-zoom-out" title="Zoom Out (−10%)" aria-label="Zoom out">−</button>
            <input type="range" class="excel-sz-slider js-sheet-zoom-slider" min="50" max="200" step="10" value="${sheetSt.zoom}" aria-label="Sheet zoom" />
            <button type="button" class="excel-sz-btn js-sheet-zoom-in" title="Zoom In (+10%)" aria-label="Zoom in">+</button>
            <button type="button" class="excel-sz-pct js-sheet-zoom-reset" title="Reset Zoom to 100%">${sheetSt.zoom}%</button>
          </div>
        </div>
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

    // If Format Painter is active, paint formatting onto this cell instead of opening text input
    if (excelClip.formatPainterStyle && td.dataset.recId && td.dataset.colKey) {
      const st = getSheetStyle(sec);
      st.cellStyles[`${td.dataset.recId}::${td.dataset.colKey}`] = { ...excelClip.formatPainterStyle };
      excelClip.formatPainterStyle = null;
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
      showToast("🖌 Format painted onto cell");
      renderPreservingTableScroll(null);
      return;
    }

    const recId = td.dataset.inlineEdit;
    const field = td.dataset.field || "";
    const extraColId = td.dataset.extraCol || "";
    const kind = td.dataset.kind || "text";
    const rec = state.records.find((r) => r.id === recId);
    if (!rec) return;

    const currentVal = extraColId
      ? ((rec.extra && rec.extra[extraColId] != null) ? rec.extra[extraColId] : "")
      : (rec[field] ?? "");

    // Skip raw inline text editor for interactive checkbox & image cells
    const strCur = String(currentVal || "");
    if (kind === "checkbox" || strCur.startsWith("__CHK__:") || strCur.startsWith("__IMG__::")) return;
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

    // Update corner triangle & Header-Only arrow highlights
    const cornerTh = document.getElementById("excelCornerSelectAll");
    if (cornerTh) {
      cornerTh.classList.toggle("all-selected", Boolean(excelSel.allSelected));
    }
    const hdrSelectTh = document.getElementById("excelHeaderSelectBtn");
    if (hdrSelectTh) {
      hdrSelectTh.classList.toggle("header-selected-btn", Boolean(excelSel.headerSelected));
    }
    tbl.querySelectorAll("thead tr.excel-main-header-row").forEach((tr) => {
      tr.classList.toggle("header-row-selected", Boolean(excelSel.headerSelected));
    });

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
      delColsBtn.textContent = colCount > 0 ? `🗑 Del Cols (${colCount})` : "🗑 Del Cols";
    }
    if (delRowsBtn) {
      delRowsBtn.disabled = rowCount === 0;
      delRowsBtn.classList.toggle("danger-ready", rowCount > 0);
      delRowsBtn.textContent = rowCount > 0 ? `🗑 Del Rows (${rowCount})` : "🗑 Del Rows";
    }
    if (clearBtn) {
      clearBtn.disabled = !excelSel.headerSelected && colCount === 0 && rowCount === 0 && !excelSel.activeCell;
    }

    if (nameBox && fxInput) {
      if (excelSel.headerSelected) {
        nameBox.textContent = "HEADER";
        if (document.activeElement !== fxInput) {
          fxInput.value = "";
          fxInput.placeholder = "Header row selected — pick Fill Color (🪣), Text Color (A), Bold (B), Italic (I), or Alignment to style ONLY the Header!";
        }
      } else if (excelSel.allSelected) {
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
    if (isWorkbookSheet(sec)) {
      const sheet = getActiveWbSheet(sec);
      if (!sheet) return;
      if (!sheet.cells) sheet.cells = {};
      const range = wbNormalizedRange();
      const mapStdToWb = {
        bold: "b", italic: "i", underline: "u", fontSize: "sz",
        align: "al", vAlign: "va", borderStyle: "brd", wrapText: "wr",
        numFmt: "nf", decimals: "dec", bg: "bg", color: "color",
      };
      const mapWbToStd = Object.fromEntries(Object.entries(mapStdToWb).map(([k, v]) => [v, k]));
      for (let r = range.rs; r <= range.re; r++) {
        for (let c = range.cs; c <= range.ce; c++) {
          const k = `${r},${c}`;
          const cur = sheet.cells[k] ? { ...sheet.cells[k] } : { v: "" };
          const stdPrev = {};
          for (const [wk, sk] of Object.entries(mapWbToStd)) {
            if (cur[wk] !== undefined) stdPrev[sk] = cur[wk];
          }
          const nextStd = patchFn(stdPrev) || {};
          for (const [sk, wk] of Object.entries(mapStdToWb)) {
            if (nextStd[sk] !== undefined && nextStd[sk] !== "" && nextStd[sk] !== false) {
              cur[wk] = nextStd[sk];
            } else {
              delete cur[wk];
            }
          }
          if (cur.v === "" && !cur.f && Object.keys(cur).length === 1) delete sheet.cells[k];
          else sheet.cells[k] = cur;
        }
      }
      commitActiveSubSheet(sec);
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
      renderPreservingTableScroll(null);
      return;
    }

    const st = getSheetStyle(sec);
    const hasHeader = Boolean(excelSel.headerSelected);
    const hasCols = excelSel.cols.size > 0;
    const hasCell = Boolean(excelSel.activeCell);

    if (!hasHeader && !hasCols && !hasCell) {
      showToast("Click #▸ for Header, click a column letter (A, B, C...), or click a cell first!");
      return;
    }

    if (hasHeader) {
      const prev = st.headerStyle || {};
      st.headerStyle = patchFn({ ...prev });
    } else if (hasCols) {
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
    if (excelSel.headerSelected) {
      const st = getSheetStyle(sec);
      st.headerStyle = {};
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
      showToast("Header formatting reset to default");
      renderPreservingTableScroll(null);
      return;
    }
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

  function applyExcelPrintPageStyles(st) {
    let styleEl = document.getElementById("excelPrintPageStyle");
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "excelPrintPageStyle";
      document.head.appendChild(styleEl);
    }
    const marginVal = st.pageMargins === "narrow" ? "6mm" : st.pageMargins === "wide" ? "20mm" : "12mm";
    const sizeVal = `${st.pageSize || "A4"} ${st.pageOrientation || "landscape"}`;
    styleEl.textContent = `
      @page { size: ${sizeVal}; margin: ${marginVal}; }
      @media print {
        ${st.printGridlines === false ? "table.excel-table td, table.excel-table th { border-color: transparent !important; }" : ""}
        ${st.printHeadings === false ? "table.excel-table thead tr.excel-col-letters, table.excel-table th.row-num-col, table.excel-table td.excel-row-num { display: none !important; }" : ""}
      }
    `;
  }

  function applyExcelViewAndFreeze(sec) {
    const scrollEl = document.getElementById("excelTableScroll");
    const tbl = document.getElementById("activeExcelTable");
    if (!scrollEl || !tbl || !sec) return;
    const st = getSheetStyle(sec);

    // Apply body Full Screen & Print @page rules
    document.body.classList.toggle("excel-fullscreen", Boolean(state.fullScreenSheet && state.view !== "home"));
    applyExcelPrintPageStyles(st);

    // Apply real Merge & Center (colSpan) from st.merges
    const merges = Array.isArray(st.merges) ? st.merges : [];
    merges.forEach((m) => {
      if (!m || !m.recId || !m.startColKey || !(m.span >= 2)) return;
      const startTd = tbl.querySelector(`tbody td[data-rec-id="${CSS.escape(m.recId)}"][data-col-key="${CSS.escape(m.startColKey)}"]`);
      if (!startTd || startTd.dataset.mergedApplied === "1") return;
      const toHide = [];
      let sib = startTd.nextElementSibling;
      for (let i = 1; i < m.span && sib && sib.dataset && sib.dataset.colKey; i++) {
        toHide.push(sib);
        sib = sib.nextElementSibling;
      }
      if (toHide.length > 0) {
        startTd.colSpan = toHide.length + 1;
        startTd.dataset.mergedApplied = "1";
        startTd.classList.add("excel-merged-cell");
        toHide.forEach((el) => el.remove());
      }
    });

    // Apply Print Area highlights & print exclusion markers
    const pa = st.printArea;
    const hasPa = Boolean(pa && ((pa.rowIds && pa.rowIds.length) || (pa.colKeys && pa.colKeys.length)));
    tbl.classList.toggle("print-area-active", hasPa);
    if (hasPa) {
      const paRows = new Set(pa.rowIds || []);
      const paCols = new Set(pa.colKeys || []);
      tbl.querySelectorAll("tbody tr[data-row-id]").forEach((tr) => {
        const inRow = paRows.size === 0 || paRows.has(tr.dataset.rowId);
        tr.classList.toggle("print-area-excluded", !inRow);
        tr.querySelectorAll("td[data-col-key]").forEach((td) => {
          const inCol = paCols.size === 0 || paCols.has(td.dataset.colKey);
          td.classList.toggle("print-area-cell", inRow && inCol);
          td.classList.toggle("print-area-excluded", !(inRow && inCol));
        });
      });
      tbl.querySelectorAll("thead th[data-col-key]").forEach((th) => {
        const inCol = paCols.size === 0 || paCols.has(th.dataset.colKey);
        th.classList.toggle("print-area-excluded", !inCol);
      });
    }

    // Toggle worksheet view, theme, RTL & layout classes
    scrollEl.classList.toggle("freeze-header-on", Boolean(st.freezeHeader));
    scrollEl.classList.toggle("freeze-cols-on", st.freezeCols > 0);
    scrollEl.classList.toggle("excel-rtl", Boolean(st.rtl));
    scrollEl.classList.toggle("excel-page-layout-view", Boolean(st.pageLayoutView));
    tbl.dir = st.rtl ? "rtl" : "ltr";
    tbl.classList.toggle("no-gridlines", !st.showGridlines);
    tbl.classList.toggle("no-headings", !st.showHeadings);
    tbl.classList.toggle("wrap-text-on", Boolean(st.wrapText));
    tbl.classList.toggle("density-compact", st.rowDensity === "compact");
    tbl.classList.toggle("density-tall", st.rowDensity === "tall");
    tbl.classList.remove("theme-excel-green", "theme-excel-blue", "theme-excel-slate", "theme-excel-purple", "theme-excel-crimson");
    if (st.tableTheme && st.tableTheme !== "default") {
      tbl.classList.add("theme-" + st.tableTheme);
    }

    // Reset previously applied inline sticky coordinates & freeze classes
    tbl.querySelectorAll("thead th, tbody td, tfoot td").forEach((cell) => {
      cell.style.top = "";
      cell.style.left = "";
      cell.style.right = "";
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

    // 2. Horizontal Freeze (LTR pins on `left`, RTL pins on `right`!)
    const sideProp = st.rtl ? "right" : "left";
    const rowNumTh = tbl.querySelector("thead th.row-num-col");
    const col0W = st.showHeadings
      ? Math.round((rowNumTh && rowNumTh.getBoundingClientRect().width) || 42)
      : 0;

    if (st.showHeadings) {
      tbl.querySelectorAll("thead th.excel-corner, thead th.row-num-col").forEach((th) => {
        th.style[sideProp] = "0px";
        th.style.zIndex = st.freezeHeader ? "30" : "18";
        th.classList.add("excel-frozen-corner");
      });
      tbl.querySelectorAll("tbody td.excel-row-num").forEach((td) => {
        td.style[sideProp] = "0px";
        td.style.zIndex = "12";
        td.classList.add("excel-frozen-col");
      });
      tbl.querySelectorAll("tfoot td.excel-foot-sticky").forEach((td) => {
        td.style[sideProp] = "0px";
        td.style.zIndex = st.freezeHeader ? "19" : "14";
        td.classList.add("excel-frozen-col");
      });
    }

    const freezeCount = Number(st.freezeCols) || 0;
    if (freezeCount > 0) {
      let cumSide = col0W;
      for (let k = 0; k < freezeCount; k++) {
        const headerTh = tbl.querySelector(`thead th[data-col-idx="${k}"]:not(.excel-col-letter)`);
        const letterTh = tbl.querySelector(`thead th.excel-col-letter[data-col-idx="${k}"]`);
        const refEl = headerTh || letterTh;
        if (!refEl) break;

        const offsetPx = Math.round(cumSide);
        const isEdge = k === freezeCount - 1;
        const colW = refEl.getBoundingClientRect().width || 120;

        [letterTh, headerTh].forEach((th) => {
          if (!th) return;
          th.style[sideProp] = offsetPx + "px";
          th.style.zIndex = st.freezeHeader ? "28" : "17";
          th.classList.add("excel-frozen-col", "excel-frozen-corner");
          if (isEdge) th.classList.add("excel-frozen-edge");
        });

        tbl.querySelectorAll(`tbody td[data-col-idx="${k}"]`).forEach((td) => {
          td.style[sideProp] = offsetPx + "px";
          td.style.zIndex = "12";
          td.classList.add("excel-frozen-col");
          if (isEdge) td.classList.add("excel-frozen-edge");
        });

        tbl.querySelectorAll(`tfoot td[data-col-idx="${k}"]`).forEach((td) => {
          td.style[sideProp] = offsetPx + "px";
          td.style.zIndex = st.freezeHeader ? "18" : "13";
          td.classList.add("excel-frozen-col");
          if (isEdge) td.classList.add("excel-frozen-edge");
        });

        cumSide += colW;
      }
    }
  }

  // ==================== EXCEL BACKSTAGE (FILE MENU), LIGHTBOX & TOOL MODALS ====================
  function ensureDynamicOverlayRoot() {
    let root = document.getElementById("excelDynamicOverlayRoot");
    if (!root) {
      root = document.createElement("div");
      root.id = "excelDynamicOverlayRoot";
      document.body.appendChild(root);
    }
    return root;
  }

  function closeDynamicOverlay() {
    const root = document.getElementById("excelDynamicOverlayRoot");
    if (root) root.innerHTML = "";
  }

  function openExcelToolModal(title, subtitle, bodyHTML) {
    const root = ensureDynamicOverlayRoot();
    root.innerHTML = `
      <div class="modal-backdrop" id="excelToolModalBackdrop" role="dialog" aria-modal="true">
        <div class="modal-card modal-lg">
          <div class="modal-header">
            <div>
              <h2 class="modal-title">${escapeHtml(title)}</h2>
              <p class="modal-subtitle">${escapeHtml(subtitle || "")}</p>
            </div>
            <button type="button" class="icon-btn" id="closeExcelToolModal" aria-label="Close">✕</button>
          </div>
          <div class="excel-tool-modal-body">${bodyHTML}</div>
        </div>
      </div>
    `;
    const bd = document.getElementById("excelToolModalBackdrop");
    document.getElementById("closeExcelToolModal").addEventListener("click", closeDynamicOverlay);
    bd.addEventListener("click", (e) => { if (e.target === bd) closeDynamicOverlay(); });
  }

  function openExcelImageLightbox(src, recId, colKey, sec) {
    const ro = isViewerMode();
    const root = ensureDynamicOverlayRoot();
    root.innerHTML = `
      <div class="modal-backdrop" id="excelImgLightbox" role="dialog" aria-modal="true">
        <div class="modal-card modal-md" style="text-align:center;">
          <div class="modal-header">
            <div>
              <h2 class="modal-title">Cell Image Preview</h2>
              <p class="modal-subtitle">${escapeHtml(sec ? sec.label : "Worksheet")}</p>
            </div>
            <button type="button" class="icon-btn" id="closeImgLightboxBtn" aria-label="Close">✕</button>
          </div>
          <div style="padding:14px 20px;">
            <img src="${escapeHtml(src)}" alt="Preview" style="max-width:100%;max-height:62vh;border-radius:10px;border:1px solid #cbd5e1;box-shadow:0 8px 24px rgba(15,23,42,0.14);" />
          </div>
          <div class="modal-actions" style="padding:12px 20px 18px;justify-content:center;">
            <a href="${escapeHtml(src)}" download="zf-cell-image.jpg" class="btn btn-secondary btn-sm">⬇ Download Image</a>
            ${ro ? "" : `<button type="button" class="btn btn-danger btn-sm" id="removeCellImgBtn">🗑 Remove Image</button>`}
            <button type="button" class="btn btn-primary btn-sm" id="doneImgLightboxBtn">Close</button>
          </div>
        </div>
      </div>
    `;
    const bd = document.getElementById("excelImgLightbox");
    document.getElementById("closeImgLightboxBtn").addEventListener("click", closeDynamicOverlay);
    document.getElementById("doneImgLightboxBtn").addEventListener("click", closeDynamicOverlay);
    bd.addEventListener("click", (e) => { if (e.target === bd) closeDynamicOverlay(); });
    const remBtn = document.getElementById("removeCellImgBtn");
    if (remBtn && !ro && recId && colKey && sec) {
      remBtn.addEventListener("click", () => {
        const rec = state.records.find((r) => r.id === recId);
        if (rec && setRecordCellRawValue(rec, colKey, "", sec)) {
          saveJSON(STORAGE_KEY_RECORDS, state.records);
          syncRecordToCloud(rec);
          closeDynamicOverlay();
          showToast("Image removed from cell");
          renderPreservingTableScroll(null);
        }
      });
    }
  }

  function compressImageFileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read image"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image file"));
        img.onload = () => {
          const maxDim = 320;
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; }
            else { w = Math.round((w * maxDim) / h); h = maxDim; }
          }
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, w);
          canvas.height = Math.max(1, h);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.72));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function openExcelFileBackstage(sec, initialSection) {
    const ro = isViewerMode();
    const activeSec = sec || (state.view !== "home" ? getSection(state.view) : null);
    let currentPane = initialSection || "info";
    const root = ensureDynamicOverlayRoot();

    const renderBackstage = () => {
      const yrRecs = getYearRecords();
      const overall = calcStats(yrRecs);
      const secRecs = activeSec ? yrRecs.filter((r) => r.section === activeSec.key) : yrRecs;
      const cur = state.config.currency || "SAR";
      const sheetName = activeSec ? activeSec.label : "Home Overview";
      const st = activeSec ? getSheetStyle(activeSec) : null;

      let rightHTML = "";
      if (currentPane === "info") {
        rightHTML = `
          <h2 class="bs-heading">Workbook Info</h2>
          <p class="bs-sub">${escapeHtml(state.config.appName || "ZF Employee Accounting")} • Version ${CURRENT_APP_VERSION}</p>
          <div class="bs-card-grid">
            <div class="bs-info-card">
              <div class="bs-card-title">📊 Active Sheet</div>
              <div class="bs-card-val">${escapeHtml(sheetName)}</div>
              <div class="bs-card-meta">${secRecs.length} rows in view • ${state.sections.length} total worksheets</div>
            </div>
            <div class="bs-info-card">
              <div class="bs-card-title">☁ Cloud Sync</div>
              <div class="bs-card-val">${escapeHtml(state.cloudStatus || "synced")}</div>
              <div class="bs-card-meta">Currency: ${escapeHtml(cur)} • Year Filter: ${escapeHtml(state.year)}</div>
            </div>
            <div class="bs-info-card">
              <div class="bs-card-title">💰 Workbook Totals</div>
              <div class="bs-card-val">${fmtMoney(overall.cost)}</div>
              <div class="bs-card-meta">Paid: ${fmtMoney(overall.paid)} • Due: ${fmtMoney(overall.due)}</div>
            </div>
            <div class="bs-info-card">
              <div class="bs-card-title">🔒 Access Mode</div>
              <div class="bs-card-val">${ro ? "Read-Only Viewer" : "Admin (Full Edit)"}</div>
              <div class="bs-card-meta">${ro ? "View, Filter, Freeze & Copy enabled" : "Editing, Formatting & Cloud Sync active"}</div>
            </div>
          </div>
          <div class="bs-action-list">
            <button type="button" class="bs-action-row" id="bsInfoProtectBtn">
              <span class="bs-act-ico">${ro ? "🔓" : "🔒"}</span>
              <div><strong>${ro ? "Unlock Admin Mode" : "Protect Workbook (Viewer Lock)"}</strong><small>Switch between full editing and read-only viewer protection</small></div>
            </button>
            <button type="button" class="bs-action-row" id="bsInfoStatsBtn">
              <span class="bs-act-ico">📈</span>
              <div><strong>Workbook Statistics</strong><small>View full breakdown across every worksheet & column</small></div>
            </button>
          </div>
        `;
      } else if (currentPane === "new") {
        rightHTML = `
          <h2 class="bs-heading">New</h2>
          <p class="bs-sub">Create a new worksheet page or insert new employee records</p>
          <div class="bs-action-list">
            <button type="button" class="bs-action-row" id="bsNewSheetBtn">
              <span class="bs-act-ico">📄</span>
              <div><strong>Blank Worksheet / Sidebar Button</strong><small>Adds a brand-new Excel sheet & clickable button to the left sidebar</small></div>
            </button>
            <button type="button" class="bs-action-row" id="bsNewEntryBtn">
              <span class="bs-act-ico">📝</span>
              <div><strong>New Employee Entry Form</strong><small>Add a structured accounting record to ${escapeHtml(sheetName)}</small></div>
            </button>
            ${activeSec ? `<button type="button" class="bs-action-row" id="bsNewBlankRowsBtn"><span class="bs-act-ico">➕</span><div><strong>Insert 5 Blank Excel Rows</strong><small>Instantly append 5 editable grid rows into ${escapeHtml(activeSec.label)}</small></div></button>` : ""}
          </div>
        `;
      } else if (currentPane === "open") {
        rightHTML = `
          <h2 class="bs-heading">Open / Import</h2>
          <p class="bs-sub">Auto-detect columns and rows from Microsoft Excel or PDF files</p>
          <div class="bs-action-list">
            <button type="button" class="bs-action-row" id="bsOpenExcelBtn">
              <span class="bs-act-ico">📗</span>
              <div><strong>Import Microsoft Excel (.xlsx, .xls, .csv)</strong><small>Automatically creates every detected column & enters all rows</small></div>
            </button>
            <button type="button" class="bs-action-row" id="bsOpenPdfBtn">
              <span class="bs-act-ico">📕</span>
              <div><strong>Import Employee PDF (.pdf)</strong><small>Extracts employee details from PDF documents straight into your sheet</small></div>
            </button>
            <button type="button" class="bs-action-row" id="bsOpenBackupBtn">
              <span class="bs-act-ico">🗂</span>
              <div><strong>Restore JSON Backup</strong><small>Open Settings & Backup to restore a saved workbook file</small></div>
            </button>
          </div>
        `;
      } else if (currentPane === "save") {
        rightHTML = `
          <h2 class="bs-heading">Save & Cloud Sync</h2>
          <p class="bs-sub">Changes save automatically to local storage and Cloud Firestore</p>
          <div class="bs-action-list">
            <button type="button" class="bs-action-row" id="bsSaveSyncBtn">
              <span class="bs-act-ico">☁</span>
              <div><strong>Sync Now with Cloud</strong><small>Force sync latest records, styles & columns with your Google account</small></div>
            </button>
            <button type="button" class="bs-action-row" id="bsSaveJsonBtn">
              <span class="bs-act-ico">💾</span>
              <div><strong>Save Copy (Download JSON Backup)</strong><small>Download a complete offline backup of all sheets & records</small></div>
            </button>
          </div>
        `;
      } else if (currentPane === "print") {
        rightHTML = `
          <h2 class="bs-heading">Print</h2>
          <p class="bs-sub">Print "${escapeHtml(sheetName)}" or save directly as a PDF document</p>
          <div class="bs-info-card" style="margin-bottom:14px;">
            <div class="bs-card-title">Current Page Setup</div>
            <div class="bs-card-meta">
              Orientation: <strong>${st ? st.pageOrientation.toUpperCase() : "LANDSCAPE"}</strong> •
              Paper: <strong>${st ? st.pageSize : "A4"}</strong> •
              Margins: <strong>${st ? st.pageMargins : "normal"}</strong> •
              Gridlines: <strong>${!st || st.printGridlines ? "ON" : "OFF"}</strong>
            </div>
          </div>
          <div class="bs-action-list">
            <button type="button" class="bs-action-row bs-primary" id="bsPrintNowBtn">
              <span class="bs-act-ico">🖨</span>
              <div><strong>Print / Save as PDF</strong><small>Opens your browser print dialog with current Page Layout & Print Area</small></div>
            </button>
            ${activeSec ? `<button type="button" class="bs-action-row" id="bsGoPageLayoutBtn"><span class="bs-act-ico">📐</span><div><strong>Configure Page Layout & Print Area</strong><small>Switch to Page Layout tab to change Orientation, Margins, RTL or Print Area</small></div></button>` : ""}
          </div>
        `;
      } else if (currentPane === "share") {
        rightHTML = `
          <h2 class="bs-heading">Share</h2>
          <p class="bs-sub">Share read-only access or copy direct links to this workbook or sheet</p>
          <div class="bs-action-list">
            ${ro ? "" : `
            <button type="button" class="bs-action-row bs-primary" id="bsShareModalBtn">
              <span class="bs-act-ico">🤝</span>
              <div><strong>Share with Viewers (Read-Only)</strong><small>Add viewers, set Admin PIN, and generate Read-Only Snapshot links</small></div>
            </button>`}
            <button type="button" class="bs-action-row" id="bsShareCopyLinkBtn">
              <span class="bs-act-ico">🔗</span>
              <div><strong>Copy Link</strong><small>Instantly copy a Read-Only link to the entire workbook</small></div>
            </button>
            <button type="button" class="bs-action-row" id="bsShareSheetLinkBtn">
              <span class="bs-act-ico">📌</span>
              <div><strong>Link to This Sheet (${escapeHtml(sheetName)})</strong><small>Copy a direct link that opens straight on "${escapeHtml(sheetName)}"</small></div>
            </button>
            <button type="button" class="bs-action-row" id="bsShareCopyTableBtn">
              <span class="bs-act-ico">📋</span>
              <div><strong>Copy Sheet Table</strong><small>Copy formatted rows & totals to paste into Excel or WhatsApp</small></div>
            </button>
          </div>
        `;
      } else if (currentPane === "export") {
        rightHTML = `
          <h2 class="bs-heading">Export</h2>
          <p class="bs-sub">Download spreadsheets ready to open in Microsoft Excel</p>
          <div class="bs-action-list">
            ${activeSec ? `
            <button type="button" class="bs-action-row bs-primary" id="bsExportCurrentCsvBtn">
              <span class="bs-act-ico">📗</span>
              <div><strong>Export Current Sheet (.csv for Excel)</strong><small>Download "${escapeHtml(activeSec.label)}" with all ${getVisibleSheetCols(activeSec).length} columns</small></div>
            </button>` : ""}
            <button type="button" class="bs-action-row" id="bsExportAllCsvBtn">
              <span class="bs-act-ico">📚</span>
              <div><strong>Export Entire Workbook (All Sheets .csv)</strong><small>Download all ${state.sections.length} sheets combined into one Excel CSV</small></div>
            </button>
            <button type="button" class="bs-action-row" id="bsExportPrintPdfBtn">
              <span class="bs-act-ico">📕</span>
              <div><strong>Create PDF / Print Document</strong><small>Save a clean formatted PDF of this worksheet</small></div>
            </button>
            ${ro ? "" : `
            <button type="button" class="bs-action-row" id="bsExportJsonBtn">
              <span class="bs-act-ico">💾</span>
              <div><strong>Export Full JSON Backup</strong><small>Full portable backup of settings, styles, sections & records</small></div>
            </button>`}
          </div>
        `;
      } else if (currentPane === "options") {
        rightHTML = `
          <h2 class="bs-heading">Options</h2>
          <p class="bs-sub">Customize workbook, sheets, sidebar buttons & desktop app</p>
          <div class="bs-action-list">
            ${!ro && activeSec ? `<button type="button" class="bs-action-row" id="bsOptSheetSettingsBtn"><span class="bs-act-ico">⚙</span><div><strong>Current Sheet Settings</strong><small>Edit "${escapeHtml(activeSec.label)}" title, icon, columns & statuses</small></div></button>` : ""}
            ${ro ? "" : `<button type="button" class="bs-action-row" id="bsOptAppSettingsBtn"><span class="bs-act-ico">🏢</span><div><strong>App Name, Logo & Currency (${escapeHtml(cur)})</strong><small>Open Settings & Backup modal</small></div></button>`}
            ${ro ? "" : `<button type="button" class="bs-action-row" id="bsOptManageBtnsBtn"><span class="bs-act-ico">📑</span><div><strong>Manage Sidebar Buttons</strong><small>Reorder, rename, or remove navigation tabs</small></div></button>`}
            <button type="button" class="bs-action-row" id="bsOptInstallBtn">
              <span class="bs-act-ico">💻</span>
              <div><strong>Install Desktop App (PWA)</strong><small>Install ZF Employee Accounting with the ZF Excel icon on your desktop</small></div>
            </button>
          </div>
        `;
      }

      const navItems = [
        { id: "info",    label: "Info",           ico: "ℹ",  show: true },
        { id: "new",     label: "New",            ico: "📄", show: !ro },
        { id: "open",    label: "Open / Import",  ico: "📂", show: !ro },
        { id: "save",    label: "Save / Sync",    ico: "💾", show: !ro },
        { id: "print",   label: "Print",          ico: "🖨", show: true },
        { id: "share",   label: "Share",          ico: "🤝", show: true },
        { id: "export",  label: "Export",         ico: "📤", show: true },
        { id: "options", label: "Options",        ico: "⚙",  show: true },
      ].filter((x) => x.show);

      root.innerHTML = `
        <div class="excel-backstage-backdrop" id="excelBackstageBackdrop" role="dialog" aria-modal="true" aria-label="Excel File Menu">
          <div class="excel-backstage-shell">
            <aside class="excel-bs-sidebar">
              <button type="button" class="excel-bs-back" id="bsBackBtn" title="Return to Sheet (Esc)">← Back</button>
              <div class="excel-bs-brand">ZF Excel • File</div>
              <nav class="excel-bs-nav">
                ${navItems.map((item) => `
                  <button type="button" class="excel-bs-nav-item${currentPane === item.id ? " active" : ""}" data-bs-pane="${item.id}">
                    <span>${item.ico}</span><span>${item.label}</span>
                  </button>
                `).join("")}
              </nav>
            </aside>
            <section class="excel-bs-content">
              ${rightHTML}
            </section>
          </div>
        </div>
      `;

      const bd = document.getElementById("excelBackstageBackdrop");
      document.getElementById("bsBackBtn").addEventListener("click", closeDynamicOverlay);
      bd.addEventListener("click", (e) => { if (e.target === bd) closeDynamicOverlay(); });
      root.querySelectorAll("[data-bs-pane]").forEach((btn) => {
        btn.addEventListener("click", () => {
          currentPane = btn.dataset.bsPane;
          renderBackstage();
        });
      });

      const wire = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener("click", fn); };
      wire("bsInfoProtectBtn", () => {
        closeDynamicOverlay();
        if (ro) {
          const unlockBtn = document.getElementById("unlockAdminBtn");
          if (unlockBtn) unlockBtn.click();
        } else {
          openShareModal();
        }
      });
      wire("bsInfoStatsBtn", () => { closeDynamicOverlay(); showWorkbookStatsModal(activeSec); });
      wire("bsNewSheetBtn", () => { closeDynamicOverlay(); openSectionModal(null); });
      wire("bsNewEntryBtn", () => { closeDynamicOverlay(); openRecordModal(activeSec ? activeSec.key : (state.sections[0] && state.sections[0].key)); });
      wire("bsNewBlankRowsBtn", () => { closeDynamicOverlay(); if (activeSec) addQuickBlankRow(activeSec, 5); });
      wire("bsOpenExcelBtn", () => { closeDynamicOverlay(); openImportModal(activeSec ? activeSec.key : null); });
      wire("bsOpenPdfBtn", () => { closeDynamicOverlay(); openImportModal(activeSec ? activeSec.key : null); });
      wire("bsOpenBackupBtn", () => { closeDynamicOverlay(); openSettingsModal(); });
      wire("bsSaveSyncBtn", () => {
        closeDynamicOverlay();
        const syncEl = document.getElementById("syncNowBtn") || document.getElementById("cloudSyncPill");
        if (syncEl) syncEl.click();
      });
      wire("bsSaveJsonBtn", () => { closeDynamicOverlay(); openSettingsModal(); });
      wire("bsPrintNowBtn", () => { closeDynamicOverlay(); setTimeout(() => window.print(), 80); });
      wire("bsGoPageLayoutBtn", () => {
        closeDynamicOverlay();
        state.ribbonTab = "page-layout";
        state.ribbonCollapsed = false;
        renderPreservingTableScroll(null);
      });
      wire("bsShareModalBtn", () => { closeDynamicOverlay(); openShareModal(); });
      wire("bsShareCopyLinkBtn", async () => {
        const url = await buildViewerShareUrl("Shared Viewer");
        closeDynamicOverlay();
        copyToClipboard(url, "🔗 Read-Only Workbook link copied!");
      });
      wire("bsShareSheetLinkBtn", async () => {
        const key = activeSec ? activeSec.key : "";
        const url = ro
          ? (window.location.origin + window.location.pathname + (key ? `#sheet=${encodeURIComponent(key)}` : ""))
          : await buildViewerShareUrl("Sheet Viewer", key);
        closeDynamicOverlay();
        copyToClipboard(url, `📌 Direct link to "${sheetName}" copied!`);
      });
      wire("bsShareCopyTableBtn", () => {
        closeDynamicOverlay();
        const btn = document.getElementById("copySectionTableBtn") || document.getElementById("copyHomeSummaryBtn");
        if (btn) btn.click();
      });
      wire("bsExportCurrentCsvBtn", () => { closeDynamicOverlay(); if (activeSec) exportCSV(activeSec.key); });
      wire("bsExportAllCsvBtn", () => { closeDynamicOverlay(); exportCSV(null); });
      wire("bsExportPrintPdfBtn", () => { closeDynamicOverlay(); setTimeout(() => window.print(), 80); });
      wire("bsExportJsonBtn", () => { closeDynamicOverlay(); openSettingsModal(); });
      wire("bsOptSheetSettingsBtn", () => { closeDynamicOverlay(); if (activeSec) openSectionModal(activeSec.key); });
      wire("bsOptAppSettingsBtn", () => { closeDynamicOverlay(); openSettingsModal(); });
      wire("bsOptManageBtnsBtn", () => { closeDynamicOverlay(); openManageModal(); });
      wire("bsOptInstallBtn", () => {
        closeDynamicOverlay();
        const inst = document.getElementById("installAppBtn");
        if (inst) inst.click();
      });
    };

    renderBackstage();
  }

  function showWorkbookStatsModal(activeSec) {
    const yrRecs = getYearRecords();
    const overall = calcStats(yrRecs);
    const rows = state.sections.map((s) => {
      const sRecs = yrRecs.filter((r) => r.section === s.key);
      const st = calcStats(sRecs);
      const cols = getVisibleSheetCols(s).length;
      return `<tr><td><strong>${escapeHtml(s.label)}</strong>${activeSec && activeSec.key === s.key ? " <span class='kpi-chip kpi-chip-teal'>Active</span>" : ""}</td><td class="center">${st.count}</td><td class="center">${cols}</td><td class="num">${fmtMoney(st.cost)}</td><td class="num cell-green">${fmtMoney(st.paid)}</td><td class="num ${st.due > 0 ? "cell-red" : "cell-zero"}">${fmtMoney(st.due)}</td></tr>`;
    }).join("");
    openExcelToolModal(
      "Workbook Statistics",
      `${state.sections.length} Worksheets • ${overall.count} Records • ${overall.pending} Pending`,
      `
        <div class="table-scroll" style="margin-top:6px;">
          <table class="excel-table" style="min-width:520px;">
            <thead><tr><th>Worksheet</th><th class="center">Rows</th><th class="center">Cols</th><th class="num">Total Cost</th><th class="num">Paid</th><th class="num">Due</th></tr></thead>
            <tbody>${rows}</tbody>
            <tfoot><tr><td>Grand Total</td><td class="center">${overall.count}</td><td class="center">—</td><td class="num">${fmtMoney(overall.cost)}</td><td class="num">${fmtMoney(overall.paid)}</td><td class="num">${fmtMoney(overall.due)}</td></tr></tfoot>
          </table>
        </div>
      `
    );
  }

  function showSheetPivotSummaryModal(sec) {
    const recs = getYearRecords().filter((r) => r.section === sec.key);
    const byStatus = {};
    recs.forEach((r) => {
      const k = (r.status || "Unspecified").trim() || "Unspecified";
      if (!byStatus[k]) byStatus[k] = { count: 0, cost: 0, paid: 0, due: 0 };
      const c = Number(r.cost) || 0;
      const p = Number(r.paid) || 0;
      byStatus[k].count += 1;
      byStatus[k].cost += c;
      byStatus[k].paid += p;
      byStatus[k].due += Math.max(0, c - p);
    });
    const totals = calcStats(recs);
    const rows = Object.entries(byStatus).map(([k, v]) => `
      <tr>
        <td><strong>${escapeHtml(k)}</strong></td>
        <td class="center">${v.count}</td>
        <td class="num">${fmtMoney(v.cost)}</td>
        <td class="num cell-green">${fmtMoney(v.paid)}</td>
        <td class="num ${v.due > 0 ? "cell-red" : "cell-zero"}">${fmtMoney(v.due)}</td>
      </tr>
    `).join("") || `<tr><td colspan="5" class="center cell-muted">No rows in this sheet yet.</td></tr>`;
    openExcelToolModal(
      `Pivot Summary — ${sec.label}`,
      `Grouped automatically by Status (${recs.length} rows)`,
      `
        <div class="table-scroll">
          <table class="excel-table" style="min-width:480px;">
            <thead><tr><th>Row Label (Status)</th><th class="center">Count</th><th class="num">Sum of Cost</th><th class="num">Sum of Paid</th><th class="num">Sum of Due</th></tr></thead>
            <tbody>${rows}</tbody>
            <tfoot><tr><td>Grand Total</td><td class="center">${totals.count}</td><td class="num">${fmtMoney(totals.cost)}</td><td class="num">${fmtMoney(totals.paid)}</td><td class="num">${fmtMoney(totals.due)}</td></tr></tfoot>
          </table>
        </div>
      `
    );
  }

  function showSheetChartModal(sec, kind) {
    const recs = getYearRecords().filter((r) => r.section === sec.key);
    const groups = {};
    recs.forEach((r) => {
      const k = (r.status || "Other").trim() || "Other";
      if (!groups[k]) groups[k] = { count: 0, cost: 0, paid: 0, due: 0 };
      groups[k].count += 1;
      groups[k].cost += Number(r.cost) || 0;
      groups[k].paid += Number(r.paid) || 0;
      groups[k].due += Math.max(0, (Number(r.cost) || 0) - (Number(r.paid) || 0));
    });
    const entries = Object.entries(groups);
    const palette = ["#107c41", "#0ea5e9", "#f59e0b", "#ef4444", "#8b5cf6", "#14b8a6"];

    if (kind === "pie") {
      const total = entries.reduce((a, [, v]) => a + v.count, 0) || 1;
      let startAngle = -Math.PI / 2;
      const slices = entries.map(([label, v], i) => {
        const frac = v.count / total;
        const angle = frac * Math.PI * 2;
        const endAngle = startAngle + angle;
        const x1 = 110 + 90 * Math.cos(startAngle);
        const y1 = 110 + 90 * Math.sin(startAngle);
        const x2 = 110 + 90 * Math.cos(endAngle);
        const y2 = 110 + 90 * Math.sin(endAngle);
        const large = angle > Math.PI ? 1 : 0;
        const color = palette[i % palette.length];
        const d = entries.length === 1
          ? `M110,20 A90,90 0 1,1 109.9,20 Z`
          : `M110,110 L${x1.toFixed(1)},${y1.toFixed(1)} A90,90 0 ${large},1 ${x2.toFixed(1)},${y2.toFixed(1)} Z`;
        startAngle = endAngle;
        return { label, v, frac, color, d };
      });
      openExcelToolModal(
        `Status Pie Chart — ${sec.label}`,
        `${recs.length} total rows grouped by Status`,
        `
          <div style="display:flex;align-items:center;justify-content:center;gap:28px;flex-wrap:wrap;padding:12px;">
            <svg width="220" height="220" viewBox="0 0 220 220">
              ${slices.map((s) => `<path d="${s.d}" fill="${s.color}" stroke="#ffffff" stroke-width="2"><title>${escapeHtml(s.label)}: ${s.v.count}</title></path>`).join("")}
            </svg>
            <div style="display:flex;flex-direction:column;gap:8px;min-width:200px;">
              ${slices.map((s) => `<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:13px;"><span style="display:inline-flex;align-items:center;gap:7px;"><span style="width:12px;height:12px;border-radius:3px;background:${s.color};display:inline-block;"></span><strong>${escapeHtml(s.label)}</strong></span><span>${s.v.count} (${(s.frac * 100).toFixed(0)}%)</span></div>`).join("")}
            </div>
          </div>
        `
      );
      return;
    }

    const maxCost = Math.max(100, ...entries.map(([, v]) => Math.max(v.cost, v.paid, v.due)));
    const barsHTML = entries.map(([label, v], i) => {
      const pct = Math.max(4, Math.round((v.cost / maxCost) * 100));
      const color = palette[i % palette.length];
      return `
        <div style="margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;margin-bottom:4px;">
            <span>${escapeHtml(label)} (${v.count})</span>
            <span>${fmtMoney(v.cost)} • Due ${fmtMoney(v.due)}</span>
          </div>
          <div style="height:18px;background:#e2e8f0;border-radius:6px;overflow:hidden;">
            <div style="width:${pct}%;height:100%;background:${color};border-radius:6px;"></div>
          </div>
        </div>
      `;
    }).join("") || `<p class="cell-muted">No rows to chart yet.</p>`;
    openExcelToolModal(`Column Chart — ${sec.label}`, `Amount breakdown by Status`, `<div style="padding:8px 4px;">${barsHTML}</div>`);
  }

  function wbInferAboveNumericRange(sheet, r, c) {
    let top = r - 1;
    let found = false;
    while (top >= 0) {
      const val = wbEvalCell(sheet, top, c);
      const isNum = val !== "" && val != null && !Number.isNaN(Number(String(val).replace(/,/g, "")));
      if (isNum) { found = true; top--; }
      else break;
    }
    const L = colIndexToLetter(c);
    if (found) return `${L}${top + 2}:${L}${r}`;
    return `${L}1:${L}${Math.max(1, r)}`;
  }

  function wbSetCellFormula(sec, sheet, r, c, formula) {
    if (isViewerMode() || !sheet) return;
    if (!sheet.cells) sheet.cells = {};
    const key = `${r},${c}`;
    const prev = sheet.cells[key] || {};
    const trimmed = String(formula || "").trim();
    if (!trimmed) {
      delete prev.f;
      prev.v = "";
    } else if (trimmed.startsWith("=")) {
      prev.f = trimmed;
      delete prev.v;
    } else {
      delete prev.f;
      const num = Number(trimmed.replace(/,/g, ""));
      prev.v = (/^-?\d+(\.\d+)?$/.test(trimmed.replace(/,/g, "")) && Number.isFinite(num)) ? num : trimmed;
    }
    if ((prev.v === "" || prev.v == null) && !prev.f && Object.keys(prev).filter((k) => k !== "v" && k !== "f").length === 0) {
      delete sheet.cells[key];
    } else {
      sheet.cells[key] = prev;
    }
    commitActiveSubSheet(sec);
    saveJSON(STORAGE_KEY_SECTIONS, state.sections);
    syncWorkspaceToCloud();
  }

  function runExcelFormulaFunction(sec, fnName) {
    if (!sec) return;
    if (isWorkbookSheet(sec)) {
      const sheet = getActiveWbSheet(sec);
      if (!sheet) return;
      const { r1, c1 } = wbSel;
      const rangeRef = wbInferAboveNumericRange(sheet, r1, c1);
      let formula = `=${fnName}(${rangeRef})`;
      if (fnName === "IF_DUE") formula = `=IF(${colIndexToLetter(c1)}${Math.max(1, r1)}>0,"Unpaid","Paid")`;
      else if (fnName === "COUNT") formula = `=COUNT(${rangeRef})`;
      else if (fnName === "TODAY") formula = `=TODAY()`;
      const fxInput = document.getElementById("excelFormulaInput");
      if (fxInput) fxInput.value = formula;
      if (!isViewerMode()) {
        wbSetCellFormula(sec, sheet, r1, c1, formula);
        renderPreservingTableScroll(null);
      }
      showToast(`Inserted formula ${formula} at ${colIndexToLetter(c1)}${r1 + 1}`);
      return;
    }
    const visCols = getVisibleSheetCols(sec);
    const secRecs = getYearRecords().filter((r) => r.section === sec.key);
    const fxInput = document.getElementById("excelFormulaInput");
    const nameBox = document.getElementById("excelNameBox");

    if (fnName === "IF_DUE") {
      const dueRows = secRecs.filter((r) => Math.max(0, (Number(r.cost) || 0) - (Number(r.paid) || 0)) > 0);
      const totalDue = dueRows.reduce((a, r) => a + Math.max(0, (Number(r.cost) || 0) - (Number(r.paid) || 0)), 0);
      const out = `=COUNTIF(Due, ">0") → ${dueRows.length} Unpaid Rows (Total Due: ${fmtMoney(totalDue)})`;
      if (nameBox) nameBox.textContent = "⑂ IF";
      if (fxInput) fxInput.value = out;
      showToast(`${dueRows.length} rows have unpaid Due (${fmtMoney(totalDue)})`);
      return;
    }

    let targetColKey = excelSel.cols.size === 1
      ? Array.from(excelSel.cols)[0]
      : (excelSel.activeCell ? excelSel.activeCell.colKey : "cost");
    const vc = visCols.find((v) => v.colKey === targetColKey) || visCols.find((v) => v.colKey === "cost");
    if (!vc) { runExcelAutoSum(sec); return; }

    const isStdNum = ["cost", "paid", "due"].includes(vc.colKey);
    const nums = secRecs.map((r) => {
      if (vc.colKey === "due") return Math.max(0, (Number(r.cost) || 0) - (Number(r.paid) || 0));
      if (isStdNum) return Number(r[vc.colKey]) || 0;
      const raw = getRecordCellRawValue(r, vc.colKey, sec);
      const n = Number(raw);
      return raw !== "" && !Number.isNaN(n) ? n : null;
    }).filter((n) => n !== null);

    const colIdx = visCols.indexOf(vc);
    const L = colIdx >= 0 ? colIndexToLetter(colIdx) : "A";
    const rangeRef = `${L}1:${L}${Math.max(1, secRecs.length)}`;
    let val = 0;
    if (fnName === "SUM") val = nums.reduce((a, b) => a + b, 0);
    else if (fnName === "AVERAGE") val = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
    else if (fnName === "COUNT") val = nums.length;
    else if (fnName === "MAX") val = nums.length ? Math.max(...nums) : 0;
    else if (fnName === "MIN") val = nums.length ? Math.min(...nums) : 0;

    const pretty = fnName === "COUNT" ? String(val) : (isStdNum ? fmtMoney(val) : val.toLocaleString("en-US", { maximumFractionDigits: 2 }));
    if (nameBox) nameBox.textContent = `ƒ ${fnName}`;
    if (fxInput) fxInput.value = `=${fnName}(${rangeRef}) → ${pretty}`;
    showToast(`${fnName}(${vc.label}) = ${pretty}`);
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
    if (isWorkbookSheet(sec)) {
      runExcelFormulaFunction(sec, "SUM");
      return;
    }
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

    // ===== 1. FILE TAB, SHARE DROPDOWN, RIBBON TABS, VIEW, PAGE LAYOUT, FORMULAS, DATA, REVIEW =====
    const fileTabBtn = document.getElementById("excelFileTabBtn");
    if (fileTabBtn) {
      fileTabBtn.addEventListener("click", () => openExcelFileBackstage(sec, "info"));
    }

    // Excel Share ▾ Dropdown (Share, Copy Link, Link to This Sheet, Copy Table)
    const shareDropBtn = document.getElementById("excelShareDropdownBtn");
    const shareDropMenu = document.getElementById("excelShareDropdown");
    if (shareDropBtn && shareDropMenu) {
      shareDropBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = !shareDropMenu.classList.contains("hidden");
        shareDropMenu.classList.toggle("hidden", isOpen);
        shareDropBtn.setAttribute("aria-expanded", String(!isOpen));
      });
      document.addEventListener("click", (e) => {
        if (!shareDropMenu.classList.contains("hidden") && !e.target.closest("#excelShareMenuWrap")) {
          shareDropMenu.classList.add("hidden");
          shareDropBtn.setAttribute("aria-expanded", "false");
        }
      }, { once: false });
    }

    const sdOpen = document.getElementById("shareDropOpenModalBtn");
    if (sdOpen && !ro) {
      sdOpen.addEventListener("click", () => {
        if (shareDropMenu) shareDropMenu.classList.add("hidden");
        openShareModal();
      });
    }
    const sdCopyLink = document.getElementById("shareDropCopyLinkBtn");
    if (sdCopyLink) {
      sdCopyLink.addEventListener("click", async () => {
        if (shareDropMenu) shareDropMenu.classList.add("hidden");
        const url = await buildViewerShareUrl("Shared Viewer");
        copyToClipboard(url, "🔗 Read-Only Workbook link copied!");
      });
    }
    const sdLinkSheet = document.getElementById("shareDropLinkSheetBtn");
    if (sdLinkSheet) {
      sdLinkSheet.addEventListener("click", async () => {
        if (shareDropMenu) shareDropMenu.classList.add("hidden");
        const url = ro
          ? `${window.location.origin}${window.location.pathname}#sheet=${encodeURIComponent(sec.key)}`
          : await buildViewerShareUrl("Sheet Viewer", sec.key);
        copyToClipboard(url, `📌 Direct link to "${sec.label}" copied!`);
      });
    }
    const sdCopyTable = document.getElementById("shareDropCopyTableBtn");
    if (sdCopyTable) {
      sdCopyTable.addEventListener("click", () => {
        if (shareDropMenu) shareDropMenu.classList.add("hidden");
        const copyTblBtn = document.getElementById("copySectionTableBtn");
        if (copyTblBtn) copyTblBtn.click();
      });
    }

    // Excel Slicer Pills (when Insert -> Slicer is ON)
    document.querySelectorAll("[data-slicer-status]").forEach((pill) => {
      pill.addEventListener("click", () => {
        state.statusFilter = pill.dataset.slicerStatus || "all";
        state.pendingOnly = false;
        renderPreservingTableScroll(null);
      });
    });
    const slicerPend = document.getElementById("slicerPendingBtn");
    if (slicerPend) {
      slicerPend.addEventListener("click", () => {
        state.pendingOnly = !state.pendingOnly;
        renderPreservingTableScroll(null);
      });
    }

    // Rich Cell Listeners: Image Lightbox Preview + Link Click + Checkbox Toggle
    tbl.querySelectorAll("img.excel-cell-img[data-preview-img]").forEach((img) => {
      img.addEventListener("click", (e) => {
        e.stopPropagation();
        openExcelImageLightbox(img.dataset.previewImg, img.dataset.imgRec, img.dataset.imgCol, sec);
      });
    });
    tbl.querySelectorAll("a[data-excel-link]").forEach((a) => {
      a.addEventListener("click", (e) => e.stopPropagation());
    });
    if (!ro) {
      tbl.querySelectorAll("button.excel-cell-checkbox[data-toggle-chk-rec]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const rec = state.records.find((r) => r.id === btn.dataset.toggleChkRec);
          const colKey = btn.dataset.toggleChkCol;
          if (!rec || !colKey) return;
          const curVal = String(getRecordCellRawValue(rec, colKey, sec) || "");
          const isChecked = curVal === "__CHK__:1" || curVal === "1" || curVal === "true" || curVal === "✓";
          const nextVal = isChecked ? "__CHK__:0" : "__CHK__:1";
          if (setRecordCellRawValue(rec, colKey, nextVal, sec)) {
            saveJSON(STORAGE_KEY_RECORDS, state.records);
            syncRecordToCloud(rec);
            renderPreservingTableScroll(null);
          }
        });
      });
    }

    // Page Layout Tab Handlers (Themes, Margins, Orientation, Size, Print Area, Sheet Right-to-Left!)
    document.querySelectorAll("[data-page-theme]").forEach((btn) => {
      btn.addEventListener("click", () => {
        updateSheetViewSetting(sec, (st) => { st.tableTheme = btn.dataset.pageTheme; }, `Theme: ${btn.textContent.trim()}`);
      });
    });
    const plMargins = document.getElementById("plMarginsSelect");
    if (plMargins) {
      plMargins.addEventListener("change", (e) => {
        updateSheetViewSetting(sec, (st) => { st.pageMargins = e.target.value; }, `Margins set to ${e.target.value}`);
      });
    }
    const plOrient = document.getElementById("plOrientationBtn");
    if (plOrient) {
      plOrient.addEventListener("click", () => {
        const next = getSheetStyle(sec).pageOrientation === "landscape" ? "portrait" : "landscape";
        updateSheetViewSetting(sec, (st) => { st.pageOrientation = next; }, `Orientation: ${next.toUpperCase()}`);
      });
    }
    const plSize = document.getElementById("plSizeBtn");
    if (plSize) {
      plSize.addEventListener("click", () => {
        const next = getSheetStyle(sec).pageSize === "A4" ? "Letter" : "A4";
        updateSheetViewSetting(sec, (st) => { st.pageSize = next; }, `Paper Size: ${next}`);
      });
    }
    const plSetPA = document.getElementById("plSetPrintAreaBtn");
    if (plSetPA) {
      plSetPA.addEventListener("click", () => {
        const selRows = Array.from(excelSel.rows);
        const selCols = Array.from(excelSel.cols);
        if (!selRows.length && !selCols.length && excelSel.activeCell) {
          selRows.push(excelSel.activeCell.recId);
        }
        if (!selRows.length && !selCols.length) {
          showToast("Select rows (1, 2, 3...) or columns (A, B, C...) first, then click Set Print Area!");
          return;
        }
        updateSheetViewSetting(sec, (st) => {
          st.printArea = { rowIds: selRows, colKeys: selCols };
        }, `🖨 Print Area set (${selRows.length || "all"} rows × ${selCols.length || "all"} cols)`);
      });
    }
    const plClearPA = document.getElementById("plClearPrintAreaBtn");
    if (plClearPA) {
      plClearPA.addEventListener("click", () => {
        updateSheetViewSetting(sec, (st) => { st.printArea = null; }, "Print Area cleared");
      });
    }
    const plPrintNow = document.getElementById("plPrintNowBtn");
    if (plPrintNow) plPrintNow.addEventListener("click", () => window.print());
    const plRtl = document.getElementById("plRtlBtn");
    if (plRtl) {
      plRtl.addEventListener("click", () => {
        const next = !getSheetStyle(sec).rtl;
        updateSheetViewSetting(sec, (st) => { st.rtl = next; }, next ? "⇄ Sheet Right-to-Left (RTL) ON" : "⇄ Sheet Left-to-Right (LTR) ON");
      });
    }
    const plViewGrid = document.getElementById("plViewGridBtn");
    if (plViewGrid) plViewGrid.addEventListener("click", () => updateSheetViewSetting(sec, (st) => { st.showGridlines = !st.showGridlines; }));
    const plPrintGrid = document.getElementById("plPrintGridBtn");
    if (plPrintGrid) plPrintGrid.addEventListener("click", () => updateSheetViewSetting(sec, (st) => { st.printGridlines = !st.printGridlines; }));
    const plViewHead = document.getElementById("plViewHeadBtn");
    if (plViewHead) plViewHead.addEventListener("click", () => updateSheetViewSetting(sec, (st) => { st.showHeadings = !st.showHeadings; }));

    // Formulas Tab Handlers
    document.querySelectorAll("[data-excel-fn]").forEach((btn) => {
      btn.addEventListener("click", () => runExcelFormulaFunction(sec, btn.dataset.excelFn));
    });
    const fnToggleFx = document.getElementById("fnToggleFormulaBarBtn");
    if (fnToggleFx) fnToggleFx.addEventListener("click", () => updateSheetViewSetting(sec, (st) => { st.showFormulaBar = !st.showFormulaBar; }));
    const fnRecalc = document.getElementById("fnRecalcBtn");
    if (fnRecalc) {
      fnRecalc.addEventListener("click", () => {
        renderPreservingTableScroll(null);
        showToast("🔄 All sheet formulas & totals recalculated");
      });
    }

    // Review Tab Handlers
    const revStats = document.getElementById("revStatsBtn");
    if (revStats) revStats.addEventListener("click", () => showWorkbookStatsModal(sec));
    const revProtect = document.getElementById("revProtectSheetBtn");
    if (revProtect) {
      revProtect.addEventListener("click", () => {
        if (ro) {
          const u = document.getElementById("unlockAdminBtn");
          if (u) u.click();
        } else {
          openShareModal();
        }
      });
    }
    const revShare = document.getElementById("revShareViewersBtn");
    if (revShare && !ro) revShare.addEventListener("click", () => openShareModal());
    const revCopySheetLink = document.getElementById("revCopySheetLinkBtn");
    if (revCopySheetLink) {
      revCopySheetLink.addEventListener("click", async () => {
        const url = ro
          ? `${window.location.origin}${window.location.pathname}#sheet=${encodeURIComponent(sec.key)}`
          : await buildViewerShareUrl("Sheet Viewer", sec.key);
        copyToClipboard(url, `📌 Direct link to "${sec.label}" copied!`);
      });
    }

    // View Normal & Page Layout View Buttons
    const viewNormalBtn = document.getElementById("viewNormalBtn");
    if (viewNormalBtn) {
      viewNormalBtn.addEventListener("click", () => {
        state.fullScreenSheet = false;
        updateSheetViewSetting(sec, (st) => { st.pageLayoutView = false; });
      });
    }
    const viewPageLayoutBtn = document.getElementById("viewPageLayoutBtn");
    if (viewPageLayoutBtn) {
      viewPageLayoutBtn.addEventListener("click", () => {
        updateSheetViewSetting(sec, (st) => { st.pageLayoutView = !st.pageLayoutView; });
      });
    }

    // Home Quick Sort & Quick Find (works in Viewer too)
    const qSortBtn = document.getElementById("ribbonQuickSortBtn");
    if (qSortBtn) {
      qSortBtn.addEventListener("click", () => {
        if (state.sortField === "name" && state.sortDir === "asc") {
          state.sortDir = "desc";
        } else {
          state.sortField = "name";
          state.sortDir = "asc";
        }
        showToast(`Sorted Name (${state.sortDir === "asc" ? "A→Z" : "Z→A"})`);
        renderPreservingTableScroll(null);
      });
    }
    const qFindBtn = document.getElementById("ribbonQuickFindBtn");
    if (qFindBtn) {
      qFindBtn.addEventListener("click", () => {
        const s = document.getElementById("tableSearch");
        if (s) { s.scrollIntoView({ behavior: "smooth", block: "center" }); s.focus(); s.select(); }
      });
    }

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
          excelClip.text = String(val);
          excelClip.isCut = false;
          excelClip.cutRecId = "";
          excelClip.cutColKey = "";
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

    // Microsoft Excel 365 Web header controls
    const o365Waffle = document.getElementById("o365WaffleBtn");
    if (o365Waffle) {
      o365Waffle.addEventListener("click", () => {
        const fileBtn = document.getElementById("excelFileTabBtn");
        if (fileBtn) fileBtn.click();
      });
    }
    const o365Settings = document.getElementById("o365SettingsBtn");
    if (o365Settings) {
      o365Settings.addEventListener("click", () => {
        const colBtn = document.getElementById("customizeColsBtn");
        if (colBtn) colBtn.click();
      });
    }
    const o365ShareTab = document.getElementById("o365ShareTabBtn");
    if (o365ShareTab) {
      o365ShareTab.addEventListener("click", (e) => {
        e.stopPropagation();
        const sdBtn = document.getElementById("excelShareDropdownBtn");
        if (sdBtn) sdBtn.click();
      });
    }
    const o365Comments = document.getElementById("o365CommentsBtn");
    if (o365Comments) {
      o365Comments.addEventListener("click", () => {
        state.ribbonTab = "review";
        state.ribbonCollapsed = false;
        renderPreservingTableScroll(null);
      });
    }
    const o365CatchUp = document.getElementById("o365CatchUpBtn");
    if (o365CatchUp) {
      o365CatchUp.addEventListener("click", () => {
        const syncBtn = document.getElementById("syncNowBtn");
        if (syncBtn) syncBtn.click();
        else showToast("☁ Cloud synced & up to date");
      });
    }
    const o365Undo = document.getElementById("ribbonUndoBtn");
    if (o365Undo) {
      o365Undo.addEventListener("click", () => {
        const syncBtn = document.getElementById("syncNowBtn");
        if (syncBtn) { syncBtn.click(); showToast("↩ Refreshed latest saved data from cloud"); }
        else showToast("Tip: Use Ctrl+Z inside any active cell while typing");
      });
    }
    const o365Search = document.getElementById("o365SearchInput");
    if (o365Search) {
      o365Search.addEventListener("input", (e) => {
        state.search = e.target.value;
        render();
        const next = document.getElementById("o365SearchInput");
        if (next) {
          next.focus();
          next.setSelectionRange(next.value.length, next.value.length);
        }
      });
    }
    const o365FxCancel = document.getElementById("o365FxCancelBtn");
    if (o365FxCancel) {
      o365FxCancel.addEventListener("click", () => {
        const fx = document.getElementById("excelFormulaInput");
        if (fx) { fx.value = ""; fx.blur(); }
      });
    }
    const o365FxCommit = document.getElementById("o365FxCommitBtn");
    if (o365FxCommit) {
      o365FxCommit.addEventListener("click", () => {
        const fx = document.getElementById("excelFormulaInput");
        if (fx) fx.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      });
    }
    const o365HelpUpd = document.getElementById("o365HelpCheckUpdatesBtn");
    if (o365HelpUpd) {
      o365HelpUpd.addEventListener("click", () => {
        const updBtn = document.getElementById("checkUpdatesBtn");
        if (updBtn) updBtn.click();
        else showToast(`App version v${CURRENT_APP_VERSION}`);
      });
    }
    const o365HelpSync = document.getElementById("o365HelpSyncBtn");
    if (o365HelpSync) {
      o365HelpSync.addEventListener("click", () => {
        const syncBtn = document.getElementById("syncNowBtn");
        if (syncBtn) syncBtn.click();
      });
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

    const dataLinkExcelBtn = document.getElementById("dataLinkExcelBtn");
    if (dataLinkExcelBtn && !ro) dataLinkExcelBtn.addEventListener("click", () => openLinkedExcelModal(sec));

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
    const o365FzBtn = document.getElementById("o365FreezeMenuBtn");
    if (o365FzBtn) {
      o365FzBtn.addEventListener("mousedown", (e) => e.preventDefault());
      o365FzBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openO365FreezePanesMenu(o365FzBtn, sec);
      });
    }
    const vFocusTog = document.getElementById("viewFocusCellToggleBtn");
    if (vFocusTog) {
      vFocusTog.addEventListener("click", () => {
        const next = !getSheetStyle(sec).focusCell;
        updateSheetViewSetting(sec, (st) => { st.focusCell = next; }, next ? "╋ Focus Cell ON" : "Focus Cell OFF");
      });
    }
    const vFocusDrop = document.getElementById("viewFocusCellDropBtn");
    if (vFocusDrop) {
      vFocusDrop.addEventListener("mousedown", (e) => e.preventDefault());
      vFocusDrop.addEventListener("click", (e) => {
        e.stopPropagation();
        openO365FocusCellMenu(vFocusDrop, sec);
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
        excelSel.headerSelected = false;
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

    // Ensure exact Excel table width (sum of <col> widths) so shrinking columns really makes them thinner!
    syncExcelTableTotalWidth(tbl);

    // Apply Freeze Panes & View geometry immediately + on next layout frame
    applyExcelViewAndFreeze(sec);
    requestAnimationFrame(() => applyExcelViewAndFreeze(sec));

    if (ro) {
      refreshExcelSelectionUI(sec);
      return;
    }

    // ===== 2. ADMIN-ONLY RIBBON & SELECTION CONTROLS (Header-Only Arrow, Home, Insert, Data, Review, Resize) =====
    // Header-Only Select Arrow (#▸) — selects ONLY the Header row so user can recolor/style ONLY the Header!
    const hdrSelectEl = document.getElementById("excelHeaderSelectBtn");
    if (hdrSelectEl) {
      hdrSelectEl.addEventListener("click", (e) => {
        e.stopPropagation();
        if (excelSel.headerSelected) {
          excelSel.headerSelected = false;
        } else {
          excelSel.headerSelected = true;
          excelSel.allSelected = false;
          excelSel.cols.clear();
          excelSel.rows.clear();
          excelSel.activeCell = null;
          showToast("Header selected — pick Fill Color (🪣), Text Color (A), or Bold to style ONLY the Header!");
        }
        refreshExcelSelectionUI(sec);
      });
    }

    // Home Clipboard: Cut, Paste, Format Painter
    const ribCut = document.getElementById("ribbonCutBtn");
    if (ribCut) {
      ribCut.addEventListener("click", () => {
        if (!excelSel.activeCell) { showToast("Select a cell to Cut first"); return; }
        const rec = state.records.find((r) => r.id === excelSel.activeCell.recId);
        const val = rec ? getRecordCellRawValue(rec, excelSel.activeCell.colKey, sec) : "";
        excelClip.text = String(val);
        excelClip.isCut = true;
        excelClip.cutRecId = excelSel.activeCell.recId;
        excelClip.cutColKey = excelSel.activeCell.colKey;
        copyToClipboard(String(val), `✂ Cut ${excelSel.activeCell.addr} — click target cell & Paste`);
      });
    }

    const ribPaste = document.getElementById("ribbonPasteBtn");
    if (ribPaste) {
      ribPaste.addEventListener("click", async () => {
        if (!excelSel.activeCell) { showToast("Click a target cell first to Paste"); return; }
        let clipText = excelClip.text;
        if (!clipText && navigator.clipboard && navigator.clipboard.readText) {
          try { clipText = await navigator.clipboard.readText(); } catch (_) {}
        }
        if (clipText == null || clipText === "") { showToast("Nothing copied yet — select a cell and click Copy or Cut first"); return; }
        const targetRec = state.records.find((r) => r.id === excelSel.activeCell.recId);
        if (!targetRec) return;
        if (setRecordCellRawValue(targetRec, excelSel.activeCell.colKey, clipText, sec)) {
          if (excelClip.isCut && excelClip.cutRecId && excelClip.cutColKey) {
            const srcRec = state.records.find((r) => r.id === excelClip.cutRecId);
            if (srcRec && (srcRec.id !== targetRec.id || excelClip.cutColKey !== excelSel.activeCell.colKey)) {
              setRecordCellRawValue(srcRec, excelClip.cutColKey, "", sec);
              syncRecordToCloud(srcRec);
            }
            excelClip.isCut = false;
          }
          saveJSON(STORAGE_KEY_RECORDS, state.records);
          syncRecordToCloud(targetRec);
          showToast(`📋 Pasted into ${excelSel.activeCell.addr}`);
          renderPreservingTableScroll(null);
        }
      });
    }

    const ribPainter = document.getElementById("ribbonFormatPainterBtn");
    if (ribPainter) {
      ribPainter.addEventListener("click", () => {
        if (excelClip.formatPainterStyle) {
          excelClip.formatPainterStyle = null;
          showToast("Format Painter cancelled");
          renderPreservingTableScroll(null);
          return;
        }
        const st = getSheetStyle(sec);
        let styleToCopy = null;
        if (excelSel.headerSelected) styleToCopy = { ...(st.headerStyle || {}) };
        else if (excelSel.activeCell) styleToCopy = getMergedCellFormat(sec, excelSel.activeCell.recId, excelSel.activeCell.colKey);
        else if (excelSel.cols.size === 1) styleToCopy = { ...(st.colStyles[Array.from(excelSel.cols)[0]] || {}) };
        if (!styleToCopy) { showToast("Click a styled cell first, then click Format Painter"); return; }
        excelClip.formatPainterStyle = styleToCopy;
        showToast("🖌 Format Painter ON — click any target cell to apply formatting");
        renderPreservingTableScroll(null);
      });
    }

    // Home Borders, Vertical Align, Real Merge & Center, Number Format, Decimals, Conditional Formatting, Table Styles, Cell Styles
    const ribBorder = document.getElementById("ribbonBorderCycleBtn");
    if (ribBorder) {
      ribBorder.addEventListener("mousedown", (e) => e.preventDefault());
      ribBorder.addEventListener("click", () => {
        const order = ["", "thick", "bottom", "none"];
        applyExcelFormatChange(sec, (prev) => {
          const curIdx = order.indexOf(prev.borderStyle || "");
          const next = order[(curIdx + 1) % order.length];
          const copy = { ...prev };
          if (next) copy.borderStyle = next; else delete copy.borderStyle;
          return copy;
        });
      });
    }

    document.querySelectorAll("[data-fmt-valign]").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => e.preventDefault());
      btn.addEventListener("click", () => {
        applyExcelFormatChange(sec, (prev) => ({ ...prev, vAlign: btn.dataset.fmtValign }));
      });
    });

    const ribMergeCenter = document.getElementById("ribbonMergeCenterBtn");
    if (ribMergeCenter) {
      ribMergeCenter.addEventListener("mousedown", (e) => e.preventDefault());
      ribMergeCenter.addEventListener("click", () => {
        const st = getSheetStyle(sec);
        if (!Array.isArray(st.merges)) st.merges = [];

        // Case 1: Active cell is clicked — toggle Merge & Center (unmerge if merged, or merge across N columns)
        if (excelSel.activeCell) {
          const { recId, colKey, colIdx } = excelSel.activeCell;
          const existingIdx = st.merges.findIndex((m) => m.recId === recId && m.startColKey === colKey);
          if (existingIdx >= 0) {
            st.merges.splice(existingIdx, 1);
            saveJSON(STORAGE_KEY_SECTIONS, state.sections);
            syncWorkspaceToCloud();
            showToast("Unmerged cells");
            renderPreservingTableScroll(null);
            return;
          }
          const maxSpan = Math.max(2, visCols.length - colIdx);
          if (visCols.length - colIdx < 2) {
            showToast("Select a cell that has at least 1 column to its right to Merge & Center");
            return;
          }
          const rawSpan = prompt(`Merge & Center how many columns across starting at ${excelSel.activeCell.addr}? (2–${Math.min(10, maxSpan)})`, "2");
          if (rawSpan === null) return;
          const span = Math.max(2, Math.min(maxSpan, parseInt(rawSpan, 10) || 2));
          st.merges.push({ recId, startColKey: colKey, span });
          const ck = `${recId}::${colKey}`;
          st.cellStyles[ck] = { ...(st.cellStyles[ck] || {}), align: "center" };
          saveJSON(STORAGE_KEY_SECTIONS, state.sections);
          syncWorkspaceToCloud();
          showToast(`⊞ Merged & Centered ${span} cells from ${excelSel.activeCell.addr}`);
          renderPreservingTableScroll(null);
          return;
        }

        // Case 2: Multiple columns selected + 1+ rows selected — merge across those columns on selected rows
        if (excelSel.cols.size >= 2) {
          const idxs = visCols.map((vc, i) => excelSel.cols.has(vc.colKey) ? i : -1).filter((i) => i >= 0);
          const startIdx = idxs[0];
          const span = idxs.length;
          const startColKey = visCols[startIdx].colKey;
          const targetRowIds = excelSel.rows.size > 0
            ? Array.from(excelSel.rows)
            : (getYearRecords().filter((r) => r.section === sec.key).slice(0, 1).map((r) => r.id));
          if (!targetRowIds.length) { showToast("No row available to merge"); return; }
          targetRowIds.forEach((rid) => {
            st.merges = st.merges.filter((m) => !(m.recId === rid && m.startColKey === startColKey));
            st.merges.push({ recId: rid, startColKey, span });
            const ck = `${rid}::${startColKey}`;
            st.cellStyles[ck] = { ...(st.cellStyles[ck] || {}), align: "center" };
          });
          saveJSON(STORAGE_KEY_SECTIONS, state.sections);
          syncWorkspaceToCloud();
          showToast(`⊞ Merged & Centered ${span} columns on ${targetRowIds.length} row(s)`);
          renderPreservingTableScroll(null);
          return;
        }

        showToast("Click a cell first, then click ⊞ Merge & Center!");
      });
    }

    const numFmtSel = document.getElementById("ribbonNumFmtSelect");
    if (numFmtSel) {
      numFmtSel.addEventListener("change", (e) => {
        const val = e.target.value;
        applyExcelFormatChange(sec, (prev) => {
          const next = { ...prev };
          if (val) next.numFmt = val; else delete next.numFmt;
          return next;
        });
      });
    }
    document.querySelectorAll("[data-num-fmt]").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => e.preventDefault());
      btn.addEventListener("click", () => {
        const fmt = btn.dataset.numFmt;
        applyExcelFormatChange(sec, (prev) => ({ ...prev, numFmt: fmt }));
      });
    });
    const decInc = document.getElementById("ribbonDecIncBtn");
    if (decInc) {
      decInc.addEventListener("mousedown", (e) => e.preventDefault());
      decInc.addEventListener("click", () => {
        applyExcelFormatChange(sec, (prev) => ({ ...prev, numFmt: prev.numFmt || "number", decimals: Math.min(4, (typeof prev.decimals === "number" ? prev.decimals : 1) + 1) }));
      });
    }
    const decDec = document.getElementById("ribbonDecDecBtn");
    if (decDec) {
      decDec.addEventListener("mousedown", (e) => e.preventDefault());
      decDec.addEventListener("click", () => {
        applyExcelFormatChange(sec, (prev) => ({ ...prev, numFmt: prev.numFmt || "number", decimals: Math.max(0, (typeof prev.decimals === "number" ? prev.decimals : 2) - 1) }));
      });
    }

    const condFmtBtn = document.getElementById("ribbonCondFmtBtn");
    if (condFmtBtn) {
      condFmtBtn.addEventListener("mousedown", (e) => e.preventDefault());
      condFmtBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openO365ConditionalFormattingMenu(condFmtBtn, sec);
      });
    }
    const tblThemeBtn = document.getElementById("ribbonTableThemeBtn");
    if (tblThemeBtn) {
      tblThemeBtn.addEventListener("mousedown", (e) => e.preventDefault());
      tblThemeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openO365TableDesignGallery(tblThemeBtn, sec);
      });
    }
    const cellStyleSel = document.getElementById("ribbonCellStyleSelect");
    if (cellStyleSel) {
      cellStyleSel.addEventListener("change", (e) => {
        const preset = e.target.value;
        e.target.value = "";
        if (!preset) return;
        if (O365_CELL_STYLES[preset]) {
          applyExcelFormatChange(sec, () => ({ ...O365_CELL_STYLES[preset] }));
        }
      });
    }

    // Visual Microsoft Excel 365 Popovers (Cell Styles Gallery, Merge & Center, Borders, AutoSum, Sort & Filter)
    const bordersDropBtn = document.getElementById("o365BordersDropBtn");
    if (bordersDropBtn) {
      bordersDropBtn.addEventListener("mousedown", (e) => e.preventDefault());
      bordersDropBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openO365BordersMenu(bordersDropBtn, sec);
      });
    }

    const mergeDropBtn = document.getElementById("o365MergeDropBtn");
    if (mergeDropBtn) {
      mergeDropBtn.addEventListener("mousedown", (e) => e.preventDefault());
      mergeDropBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openO365MergeMenu(mergeDropBtn, sec, visCols);
      });
    }

    const stylesBtn = document.getElementById("o365CellStylesBtn");
    if (stylesBtn) {
      stylesBtn.addEventListener("mousedown", (e) => e.preventDefault());
      stylesBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openO365CellStylesGallery(stylesBtn, sec);
      });
    }

    const sumDropBtn = document.getElementById("o365AutoSumDropBtn");
    if (sumDropBtn) {
      sumDropBtn.addEventListener("mousedown", (e) => e.preventDefault());
      sumDropBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openO365AutoSumMenu(sumDropBtn, sec);
      });
    }

    const sortDropBtn = document.getElementById("o365SortDropBtn");
    if (sortDropBtn) {
      sortDropBtn.addEventListener("mousedown", (e) => e.preventDefault());
      sortDropBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openO365SortFilterMenu(sortDropBtn, sec);
      });
    }

    // Helper to ensure an extra column exists (used by Insert Image / Checkbox / Link when no suitable cell is selected)
    function ensureExtraColByType(defaultLabel, colType) {
      if (!Array.isArray(sec.extraColumns)) sec.extraColumns = [];
      let col = sec.extraColumns.find((c) => c.type === colType);
      if (!col) {
        col = { id: "col_" + colType + "_" + Date.now().toString(36), label: defaultLabel, type: colType };
        sec.extraColumns.push(col);
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
      }
      return col;
    }

    // Insert Tab: Pivot Summary, Pictures/Image, Image URL, Shapes/Badge, Checkbox, Checkbox Col, Charts, Sparkline, Slicer, Link, Symbol, Header Title
    const insPivot = document.getElementById("insPivotSummaryBtn");
    if (insPivot) insPivot.addEventListener("click", () => showSheetPivotSummaryModal(sec));

    const insBarChart = document.getElementById("insSheetBarChartBtn");
    if (insBarChart) insBarChart.addEventListener("click", () => showSheetChartModal(sec, "bar"));

    const insPieChart = document.getElementById("insSheetPieChartBtn");
    if (insPieChart) insPieChart.addEventListener("click", () => showSheetChartModal(sec, "pie"));

    const insSpark = document.getElementById("insSparklineBtn");
    if (insSpark) {
      insSpark.addEventListener("click", () => {
        const next = !getSheetStyle(sec).showSparklines;
        updateSheetViewSetting(sec, (st) => { st.showSparklines = next; }, next ? "⚡ Sparklines ON" : "Sparklines OFF");
      });
    }
    const insSlicer = document.getElementById("insSlicerBtn");
    if (insSlicer) {
      insSlicer.addEventListener("click", () => {
        const next = !getSheetStyle(sec).showSlicer;
        updateSheetViewSetting(sec, (st) => { st.showSlicer = next; }, next ? "🎚 Status Slicer bar added" : "Slicer hidden");
      });
    }

    const insCheckboxCell = document.getElementById("insCheckboxCellBtn");
    if (insCheckboxCell) {
      insCheckboxCell.addEventListener("click", () => {
        if (excelSel.activeCell) {
          const rec = state.records.find((r) => r.id === excelSel.activeCell.recId);
          if (rec && excelSel.activeCell.colKey !== "cost" && excelSel.activeCell.colKey !== "paid" && excelSel.activeCell.colKey !== "due" && excelSel.activeCell.colKey !== "name") {
            if (setRecordCellRawValue(rec, excelSel.activeCell.colKey, "__CHK__:0", sec)) {
              saveJSON(STORAGE_KEY_RECORDS, state.records);
              syncRecordToCloud(rec);
              showToast(`☑ Checkbox inserted in ${excelSel.activeCell.addr}`);
              renderPreservingTableScroll(null);
              return;
            }
          }
        }
        // Otherwise create a dedicated Checkbox column across the whole sheet!
        const lbl = prompt("Insert Checkbox Column name:", "Verified");
        if (lbl === null) return;
        if (!Array.isArray(sec.extraColumns)) sec.extraColumns = [];
        sec.extraColumns.push({ id: "col_chk_" + Date.now().toString(36), label: lbl.trim() || "Check", type: "checkbox" });
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        showToast(`☑ Inserted Checkbox column "${lbl.trim() || "Check"}"`);
        renderPreservingTableScroll(null);
      });
    }

    const insCheckboxCol = document.getElementById("insCheckboxColBtn");
    if (insCheckboxCol) {
      insCheckboxCol.addEventListener("click", () => {
        const lbl = prompt("New Checkbox Column Name:", "Done");
        if (lbl === null) return;
        if (!Array.isArray(sec.extraColumns)) sec.extraColumns = [];
        sec.extraColumns.push({ id: "col_chk_" + Date.now().toString(36), label: lbl.trim() || "Done", type: "checkbox" });
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        showToast(`☑ Checkbox column "${lbl.trim() || "Done"}" added`);
        renderPreservingTableScroll(null);
      });
    }

    const insImgFile = document.getElementById("insImageFileBtn");
    if (insImgFile) {
      insImgFile.addEventListener("click", () => {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/*";
        input.addEventListener("change", async () => {
          const file = input.files && input.files[0];
          if (!file) return;
          try {
            const dataUrl = await compressImageFileToDataUrl(file);
            let rec = excelSel.activeCell ? state.records.find((r) => r.id === excelSel.activeCell.recId) : null;
            if (!rec) rec = getYearRecords().find((r) => r.section === sec.key);
            if (!rec) { showToast("Add at least 1 row before inserting an image"); return; }
            // Always store image data-URL inside rec.extra (so Firestore string length limits on core fields are never hit)
            let targetColKey = (excelSel.activeCell && excelSel.activeCell.colKey.startsWith("extra:")) ? excelSel.activeCell.colKey : null;
            if (!targetColKey) {
              const imgCol = ensureExtraColByType("Photo / File", "image");
              targetColKey = "extra:" + imgCol.id;
            }
            if (setRecordCellRawValue(rec, targetColKey, "__IMG__::" + dataUrl, sec)) {
              saveJSON(STORAGE_KEY_RECORDS, state.records);
              syncRecordToCloud(rec);
              showToast(`🖼 Image inserted for "${rec.name || "Row"}"`);
              renderPreservingTableScroll(null);
            }
          } catch (err) {
            showToast("Could not load image: " + (err && err.message ? err.message : "unknown error"));
          }
        });
        input.click();
      });
    }

    const insImgUrl = document.getElementById("insImageUrlBtn");
    if (insImgUrl) {
      insImgUrl.addEventListener("click", () => {
        const url = prompt("Paste Image URL (https://...):", "");
        if (!url || !url.trim()) return;
        let rec = excelSel.activeCell ? state.records.find((r) => r.id === excelSel.activeCell.recId) : null;
        if (!rec) rec = getYearRecords().find((r) => r.section === sec.key);
        if (!rec) { showToast("Add at least 1 row before inserting an image"); return; }
        let targetColKey = (excelSel.activeCell && excelSel.activeCell.colKey.startsWith("extra:")) ? excelSel.activeCell.colKey : null;
        if (!targetColKey) {
          const imgCol = ensureExtraColByType("Photo / File", "image");
          targetColKey = "extra:" + imgCol.id;
        }
        if (setRecordCellRawValue(rec, targetColKey, "__IMG__::" + url.trim(), sec)) {
          saveJSON(STORAGE_KEY_RECORDS, state.records);
          syncRecordToCloud(rec);
          showToast("🖼 Image URL inserted");
          renderPreservingTableScroll(null);
        }
      });
    }

    const insLink = document.getElementById("insLinkBtn");
    if (insLink) {
      insLink.addEventListener("click", () => {
        const url = prompt("Insert Link URL (e.g. https://qiwa.sa or Google Drive link):", "https://");
        if (!url || !url.trim() || url.trim() === "https://") return;
        const label = prompt("Link display text (optional):", url.trim().replace(/^https?:\/\/(www\.)?/i, "").slice(0, 28));
        if (label === null) return;
        let rec = excelSel.activeCell ? state.records.find((r) => r.id === excelSel.activeCell.recId) : null;
        if (!rec) rec = getYearRecords().find((r) => r.section === sec.key);
        if (!rec) { showToast("Add at least 1 row first"); return; }
        let targetColKey = (excelSel.activeCell && (excelSel.activeCell.colKey.startsWith("extra:") || excelSel.activeCell.colKey === "notes")) ? excelSel.activeCell.colKey : null;
        if (!targetColKey) {
          const linkCol = ensureExtraColByType("Document Link", "link");
          targetColKey = "extra:" + linkCol.id;
        }
        const token = `__LINK__::${url.trim()}::${(label || url).trim()}`;
        if (setRecordCellRawValue(rec, targetColKey, token, sec)) {
          saveJSON(STORAGE_KEY_RECORDS, state.records);
          syncRecordToCloud(rec);
          showToast("🔗 Clickable link inserted");
          renderPreservingTableScroll(null);
        }
      });
    }

    const insShapesBtn = document.getElementById("insShapesGalleryBtn");
    if (insShapesBtn) {
      insShapesBtn.addEventListener("mousedown", (e) => e.preventDefault());
      insShapesBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openO365ShapesGallery(insShapesBtn, sec);
      });
    }

    const insSymbolSel = document.getElementById("insSymbolSelect");
    if (insSymbolSel) {
      insSymbolSel.addEventListener("change", (e) => {
        const sym = e.target.value;
        e.target.value = "";
        if (!sym) return;
        if (!excelSel.activeCell) { showToast("Click any cell first to insert a Symbol"); return; }
        const rec = state.records.find((r) => r.id === excelSel.activeCell.recId);
        if (!rec) return;
        const prev = String(getRecordCellRawValue(rec, excelSel.activeCell.colKey, sec) || "");
        const nextVal = prev ? `${prev} ${sym}` : sym;
        if (setRecordCellRawValue(rec, excelSel.activeCell.colKey, nextVal, sec)) {
          saveJSON(STORAGE_KEY_RECORDS, state.records);
          syncRecordToCloud(rec);
          showToast(`Inserted symbol ${sym}`);
          renderPreservingTableScroll(null);
        }
      });
    }

    const insHdrTitle = document.getElementById("insHeaderTitleBtn");
    if (insHdrTitle) {
      insHdrTitle.addEventListener("click", () => {
        const editIv = document.getElementById("editIvBannerBtn");
        if (editIv) editIv.click();
        else openSectionModal(sec.key);
      });
    }

    // Data Tools: Remove Duplicates & Data Validation
    const removeDupesBtn = document.getElementById("dataRemoveDupesBtn");
    if (removeDupesBtn) {
      removeDupesBtn.addEventListener("click", () => {
        const seen = new Set();
        const dupeIds = [];
        state.records.filter((r) => r.section === sec.key).forEach((r) => {
          const sig = `${(r.name || "").trim().toLowerCase()}|${(r.docNo || "").trim().toLowerCase()}|${r.date || ""}|${Number(r.cost) || 0}`;
          if (seen.has(sig)) dupeIds.push(r.id);
          else seen.add(sig);
        });
        if (!dupeIds.length) {
          showToast("✓ No duplicate rows found in this sheet!");
          return;
        }
        if (!confirm(`Found ${dupeIds.length} exact duplicate row(s) in ${sec.label}. Remove them now?`)) return;
        const dupeSet = new Set(dupeIds);
        state.records = state.records.filter((r) => !dupeSet.has(r.id));
        saveJSON(STORAGE_KEY_RECORDS, state.records);
        deleteRecordsFromCloud(dupeIds);
        showToast(`🧹 Removed ${dupeIds.length} duplicate row(s)`);
        renderPreservingTableScroll(null);
      });
    }
    const dataValBtn = document.getElementById("dataValidationBtn");
    if (dataValBtn) dataValBtn.addEventListener("click", () => openSectionModal(sec.key));

    // Review Comments (Admin)
    const revNewC = document.getElementById("revNewCommentBtn");
    if (revNewC) {
      revNewC.addEventListener("click", () => {
        const rec = excelSel.activeCell ? state.records.find((r) => r.id === excelSel.activeCell.recId) : null;
        if (!rec) { showToast("Click any row/cell first to add a Comment"); return; }
        const txt = prompt(`Comment / Note for "${rec.name || "Row"}":`, rec.notes || "");
        if (txt === null) return;
        rec.notes = txt.trim();
        saveJSON(STORAGE_KEY_RECORDS, state.records);
        syncRecordToCloud(rec);
        showToast("💬 Comment saved");
        renderPreservingTableScroll(null);
      });
    }
    const revDelC = document.getElementById("revDelCommentBtn");
    if (revDelC) {
      revDelC.addEventListener("click", () => {
        const rec = excelSel.activeCell ? state.records.find((r) => r.id === excelSel.activeCell.recId) : null;
        if (!rec) { showToast("Click any row/cell first"); return; }
        rec.notes = "";
        saveJSON(STORAGE_KEY_RECORDS, state.records);
        syncRecordToCloud(rec);
        showToast("Comment cleared");
        renderPreservingTableScroll(null);
      });
    }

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
        excelSel.headerSelected = false;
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
        excelSel.headerSelected = false;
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
        excelSel.headerSelected = false;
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
        if (ck === "__actions__") {
          const finalW = ro ? 86 : 144;
          st.colWidths[ck] = finalW;
          const colEl = tbl.querySelector(`colgroup col[data-col-key="__actions__"]`);
          if (colEl) colEl.style.width = Math.round(finalW * scale) + "px";
          return;
        }
        const vc = visCols.find((v) => v.colKey === ck);
        if (!vc) return;
        let maxPx = measure(vc.label) + 34;
        tbl.querySelectorAll(`tbody td[data-col-key="${CSS.escape(ck)}"]`).forEach((td) => {
          const w = measure(td.innerText || td.textContent || "") + 24;
          if (w > maxPx) maxPx = w;
        });
        const finalW = Math.max(36, Math.min(520, Math.round(maxPx)));
        st.colWidths[ck] = finalW;
        const colEl = tbl.querySelector(`colgroup col[data-col-key="${CSS.escape(ck)}"]`);
        if (colEl) colEl.style.width = Math.round(finalW * scale) + "px";
      });

      syncExcelTableTotalWidth(tbl);
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
      applyExcelViewAndFreeze(sec);
      showToast(keys.length > 1 ? `Auto-fitted ${keys.length} columns` : "Column auto-fitted");
    }

    // Authentic Microsoft Excel Column Edge Drag-to-Resize (Pointer Events + Full-Height Green Guide Line + RTL + Double-Click Auto-Fit!)
    tbl.querySelectorAll(".col-resize-handle").forEach((handle) => {
      handle.addEventListener("click", (e) => e.stopPropagation());
      handle.addEventListener("mousedown", (e) => e.stopPropagation());

      handle.addEventListener("dblclick", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const ck = handle.dataset.resizeCol;
        const targets = excelSel.allSelected
          ? visCols.map((v) => v.colKey)
          : (excelSel.cols.size > 1 && excelSel.cols.has(ck) ? Array.from(excelSel.cols) : [ck]);
        autoFitColumns(targets);
      });

      handle.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        e.preventDefault();
        e.stopPropagation();

        const ck = handle.dataset.resizeCol;
        const isActions = ck === "__actions__";
        const isRtl = Boolean(getSheetStyle(sec).rtl);
        const colEl = tbl.querySelector(`colgroup col[data-col-key="${CSS.escape(ck)}"]`);
        const thEl = handle.parentElement;
        const startWidth = colEl
          ? (parseFloat(colEl.style.width) || thEl.getBoundingClientRect().width)
          : thEl.getBoundingClientRect().width;
        const startX = e.clientX;
        const targetKeys = (!isActions && excelSel.allSelected)
          ? visCols.map((v) => v.colKey)
          : (!isActions && excelSel.cols.size > 1 && excelSel.cols.has(ck) ? Array.from(excelSel.cols) : [ck]);
        const targetColEls = targetKeys
          .map((k) => ({ key: k, el: tbl.querySelector(`colgroup col[data-col-key="${CSS.escape(k)}"]`) }))
          .filter((x) => x.el);

        const scrollEl = document.getElementById("excelTableScroll");
        const tblRect = scrollEl ? scrollEl.getBoundingClientRect() : tbl.getBoundingClientRect();

        handle.classList.add("resizing");
        document.body.classList.add("excel-is-resizing");
        try { handle.setPointerCapture(e.pointerId); } catch (_) {}

        // Full-height vertical green Excel resize guide line
        const guide = document.createElement("div");
        guide.className = "excel-resize-guide";
        guide.style.top = Math.max(0, tblRect.top) + "px";
        guide.style.height = Math.max(120, tblRect.height) + "px";
        guide.style.left = e.clientX + "px";
        document.body.appendChild(guide);

        // Live floating width pill (shows px & Excel character-width approx)
        const badge = document.createElement("div");
        badge.className = "excel-resize-badge";
        const fmtBadge = (w) => {
          const ch = (w / 7.2).toFixed(1);
          return targetKeys.length > 1
            ? `${targetKeys.length} cols: ${ch} (${w} px)`
            : `Width: ${ch} (${w} px)`;
        };
        badge.textContent = fmtBadge(Math.round(startWidth));
        badge.style.left = Math.min(window.innerWidth - 175, Math.max(8, e.clientX + 12)) + "px";
        badge.style.top = Math.max(10, e.clientY - 34) + "px";
        document.body.appendChild(badge);

        const minPx = isActions ? 40 : 24;
        const maxPx = 800;
        let latestWidth = Math.round(startWidth);

        const onMove = (ev) => {
          const rawDx = ev.clientX - startX;
          const dx = isRtl ? -rawDx : rawDx;
          latestWidth = Math.max(minPx, Math.min(maxPx, Math.round(startWidth + dx)));
          targetColEls.forEach((item) => {
            item.el.style.width = latestWidth + "px";
          });
          syncExcelTableTotalWidth(tbl);

          // Position vertical green guide accurately along the moving edge
          const edgeRect = thEl.getBoundingClientRect();
          const guideX = isRtl ? edgeRect.left : edgeRect.right;
          guide.style.left = guideX + "px";

          badge.textContent = fmtBadge(latestWidth);
          badge.style.left = Math.min(window.innerWidth - 175, Math.max(8, ev.clientX + 12)) + "px";
          badge.style.top = Math.max(10, ev.clientY - 34) + "px";
        };

        const finishResize = (ev) => {
          handle.removeEventListener("pointermove", onMove);
          handle.removeEventListener("pointerup", finishResize);
          handle.removeEventListener("pointercancel", finishResize);
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", finishResize);
          try { handle.releasePointerCapture(ev.pointerId); } catch (_) {}
          handle.classList.remove("resizing");
          document.body.classList.remove("excel-is-resizing");
          guide.remove();
          badge.remove();

          const st = getSheetStyle(sec);
          const scale = (Number(st.zoom) || 100) / 100;
          const unscaledW = Math.max(minPx, Math.min(maxPx, Math.round(latestWidth / scale)));
          targetKeys.forEach((k) => { st.colWidths[k] = unscaledW; });
          saveJSON(STORAGE_KEY_SECTIONS, state.sections);
          syncWorkspaceToCloud();
          applyExcelViewAndFreeze(sec);
        };

        handle.addEventListener("pointermove", onMove);
        handle.addEventListener("pointerup", finishResize);
        handle.addEventListener("pointercancel", finishResize);
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", finishResize);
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

    const ribColWidth = document.getElementById("ribbonColWidthBtn");
    if (ribColWidth) {
      ribColWidth.addEventListener("click", () => {
        const targets = excelSel.cols.size > 0
          ? Array.from(excelSel.cols)
          : (excelSel.activeCell ? [excelSel.activeCell.colKey] : visCols.map((v) => v.colKey));
        if (!targets.length) return;
        const st = getSheetStyle(sec);
        const sampleVc = visCols.find((v) => v.colKey === targets[0]);
        const curW = sampleVc ? getColWidth(sec, sampleVc) : 130;
        const label = targets.length === 1 && sampleVc ? sampleVc.label : `${targets.length} columns`;
        const raw = prompt(`Set exact Column Width (px) for ${label} (24–800):`, String(curW));
        if (raw === null) return;
        const nextW = Math.max(24, Math.min(800, Math.round(Number(raw) || curW)));
        const scale = (Number(st.zoom) || 100) / 100;
        targets.forEach((k) => {
          st.colWidths[k] = nextW;
          const colEl = tbl.querySelector(`colgroup col[data-col-key="${CSS.escape(k)}"]`);
          if (colEl) colEl.style.width = Math.round(nextW * scale) + "px";
        });
        syncExcelTableTotalWidth(tbl);
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        applyExcelViewAndFreeze(sec);
        showToast(`Column width set to ${nextW}px`);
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

    const fillMainBtn = document.getElementById("ribbonFillMainBtn");
    if (fillMainBtn) {
      fillMainBtn.addEventListener("mousedown", (e) => e.preventDefault());
      fillMainBtn.addEventListener("click", () => {
        const c = getSheetStyle(sec).lastFillColor || "#fff200";
        applyExcelFormatChange(sec, (prev) => ({ ...prev, bg: c }));
      });
    }
    const fillDropBtn = document.getElementById("o365FillDropBtn");
    if (fillDropBtn) {
      fillDropBtn.addEventListener("mousedown", (e) => e.preventDefault());
      fillDropBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openO365CellColorMenu(fillDropBtn, sec, "fill");
      });
    }
    const textMainBtn = document.getElementById("ribbonTextMainBtn");
    if (textMainBtn) {
      textMainBtn.addEventListener("mousedown", (e) => e.preventDefault());
      textMainBtn.addEventListener("click", () => {
        const c = getSheetStyle(sec).lastTextColor || "#dc2626";
        applyExcelFormatChange(sec, (prev) => ({ ...prev, color: c }));
      });
    }
    const textDropBtn = document.getElementById("o365TextDropBtn");
    if (textDropBtn) {
      textDropBtn.addEventListener("mousedown", (e) => e.preventDefault());
      textDropBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openO365CellColorMenu(textDropBtn, sec, "text");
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
    if (e.altKey && (e.key === "q" || e.key === "Q")) {
      const s = document.getElementById("o365SearchInput");
      if (s) { e.preventDefault(); s.focus(); s.select(); return; }
    }
    if (e.key === "Escape") {
      if (document.getElementById("o365FloatingPopover")) {
        closeO365Popover();
        return;
      }
      const overlayRoot = document.getElementById("excelDynamicOverlayRoot");
      if (overlayRoot && overlayRoot.innerHTML.trim()) {
        closeDynamicOverlay();
        return;
      }
      if (state.fullScreenSheet) {
        state.fullScreenSheet = false;
        const hasLiveEmbed = Boolean(document.getElementById("sheetReplacedIframe") || document.getElementById("linkedEmbedFrameWrap"));
        document.body.classList.remove("excel-fullscreen");
        syncEmbedFullScreenButtons();
        if (!hasLiveEmbed) renderPreservingTableScroll(null);
        return;
      }
    }
    if (isViewerMode()) return;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (state.view === "home") return;
    const sec = getSection(state.view);
    if (!sec) return;
    if (isWorkbookSheet(sec)) return;
    if (e.key === "Delete" || e.key === "Backspace") {
      if (excelSel.cols.size > 0) {
        e.preventDefault();
        deleteSelectedExcelColumns(sec);
      } else if (excelSel.rows.size > 0) {
        e.preventDefault();
        deleteSelectedExcelRows(sec);
      }
    } else if (e.key === "Escape" && (excelSel.allSelected || excelSel.headerSelected || excelSel.cols.size > 0 || excelSel.rows.size > 0 || excelSel.activeCell)) {
      excelSel.allSelected = false;
      excelSel.headerSelected = false;
      excelSel.cols.clear();
      excelSel.rows.clear();
      excelSel.activeCell = null;
      refreshExcelSelectionUI(sec);
    }
  });

  // ==================== LINKED EXTERNAL EXCEL (MICROSOFT GRAPH ONEDRIVE + LIVE EMBED + CSV SYNC) ====================
  const STORAGE_KEY_MS_CLIENT = "zf_ms_graph_client_id_v1";
  const STORAGE_KEY_MS_TOKEN  = "zf_ms_graph_token_v1";
  const STORAGE_KEY_MS_PKCE   = "zf_ms_graph_pkce_pending_v1";
  let linkedAutoSyncTimer = null;

  function loadMsToken() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_MS_TOKEN);
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
  }

  function saveMsToken(tok) {
    try {
      if (!tok) localStorage.removeItem(STORAGE_KEY_MS_TOKEN);
      else localStorage.setItem(STORAGE_KEY_MS_TOKEN, JSON.stringify(tok));
    } catch (_) {}
  }

  function decodeHtmlEntities(str) {
    return String(str || "")
      .replace(/&amp;/gi, "&")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&#x27;/gi, "'")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">");
  }

  function extractEmbedSrc(input) {
    const raw = String(input || "").trim();
    if (!raw) return "";
    const iframeMatch = raw.match(/src\s*=\s*["']([^"']+)["']/i);
    const extracted = iframeMatch ? iframeMatch[1].trim() : raw;
    // Decode HTML entities so Microsoft's &amp; doesn't get double-escaped into &amp;amp;
    return decodeHtmlEntities(extracted).trim();
  }

  function detectLinkedSheetKind(rawUrl) {
    const u = String(rawUrl || "").trim().toLowerCase();
    if (!u) return "none";
    if (u.includes("1drv.ms") || u.includes("onedrive.live.com") || u.includes("sharepoint.com")) return "onedrive";
    if (u.includes("docs.google.com/spreadsheets")) return "gsheets";
    if (u.endsWith(".csv") || u.includes("output=csv") || u.includes("format=csv")) return "csv";
    return "url";
  }

  function toCsvFetchUrl(rawUrl) {
    const u = String(rawUrl || "").trim();
    if (!u) return "";
    const lower = u.toLowerCase();
    if (lower.includes("output=csv") || lower.includes("format=csv") || lower.endsWith(".csv")) return u;
    const gsMatch = u.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
    if (gsMatch) {
      const id = gsMatch[1];
      const gidMatch = u.match(/[#&?]gid=(\d+)/);
      const gid = gidMatch ? gidMatch[1] : "0";
      return `https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=${gid}`;
    }
    return u;
  }

  function encodeOneDriveSharingId(shareUrl) {
    const utf8 = new TextEncoder().encode(String(shareUrl || "").trim());
    const b64u = bytesToBase64Url(utf8);
    return "u!" + b64u;
  }

  async function sha256Base64Url(str) {
    const bytes = new TextEncoder().encode(str);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return bytesToBase64Url(new Uint8Array(digest));
  }

  function randomPkceVerifier() {
    const arr = new Uint8Array(32);
    crypto.getRandomValues(arr);
    return bytesToBase64Url(arr);
  }

  async function startMicrosoftGraphAuth(sec, explicitClientId) {
    const clientId = (explicitClientId || (sec && sec.linkedExcel && sec.linkedExcel.msClientId) || localStorage.getItem(STORAGE_KEY_MS_CLIENT) || "").trim();
    if (!clientId || !/^[0-9a-f-]{20,}$/i.test(clientId)) {
      openLinkedExcelModal(sec);
      showToast("Enter your Microsoft Azure Application (client) ID first");
      return;
    }
    localStorage.setItem(STORAGE_KEY_MS_CLIENT, clientId);
    if (sec && sec.linkedExcel) {
      sec.linkedExcel.msClientId = clientId;
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
    }
    const verifier = randomPkceVerifier();
    const challenge = await sha256Base64Url(verifier);
    const redirectUri = window.location.origin + window.location.pathname;
    localStorage.setItem(STORAGE_KEY_MS_PKCE, JSON.stringify({
      verifier,
      clientId,
      secKey: sec ? sec.key : "new-visa",
      redirectUri,
      createdAt: Date.now(),
    }));
    const params = new URLSearchParams({
      client_id: clientId,
      response_type: "code",
      redirect_uri: redirectUri,
      response_mode: "query",
      scope: "Files.Read User.Read offline_access",
      code_challenge: challenge,
      code_challenge_method: "S256",
      prompt: "select_account",
    });
    window.location.href = `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?${params.toString()}`;
  }

  async function handleMicrosoftAuthCallback() {
    const sp = new URLSearchParams(window.location.search);
    const code = sp.get("code");
    const errDesc = sp.get("error_description") || sp.get("error");
    const pendingRaw = localStorage.getItem(STORAGE_KEY_MS_PKCE);
    if (!code && !errDesc) return null;
    if (!pendingRaw) return null;
    localStorage.removeItem(STORAGE_KEY_MS_PKCE);

    let pending = null;
    try { pending = JSON.parse(pendingRaw); } catch (_) {}

    // Clean OAuth params from URL bar while preserving v=46 and hash
    sp.delete("code");
    sp.delete("state");
    sp.delete("session_state");
    sp.delete("error");
    sp.delete("error_description");
    const cleanSearch = sp.toString();
    history.replaceState(null, "", window.location.pathname + (cleanSearch ? "?" + cleanSearch : "?v=47") + window.location.hash);

    if (errDesc || !code || !pending) {
      showToast("Microsoft sign-in cancelled: " + (errDesc || "unknown error"));
      return null;
    }

    try {
      const body = new URLSearchParams({
        client_id: pending.clientId,
        scope: "Files.Read User.Read offline_access",
        code,
        redirect_uri: pending.redirectUri,
        grant_type: "authorization_code",
        code_verifier: pending.verifier,
      });
      const res = await fetch("https://login.microsoftonline.com/common/oauth2/v2.0/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
      const data = await res.json();
      if (!res.ok || !data.access_token) {
        throw new Error(data.error_description || data.error || "Token exchange failed");
      }
      saveMsToken({
        access_token: data.access_token,
        refresh_token: data.refresh_token || "",
        expires_at: Date.now() + ((Number(data.expires_in) || 3600) * 1000) - 60000,
        client_id: pending.clientId,
      });
      showToast("✅ Microsoft OneDrive Connected! Syncing sheet...");
      return pending.secKey || "new-visa";
    } catch (err) {
      showToast("Microsoft token error: " + (err && err.message ? err.message : String(err)));
      return null;
    }
  }

  async function getValidMsAccessToken(clientId) {
    const tok = loadMsToken();
    if (!tok) return null;
    if (clientId && tok.client_id && tok.client_id !== clientId) return null;
    if (tok.access_token && Date.now() < (Number(tok.expires_at) || 0)) {
      return tok.access_token;
    }
    if (!tok.refresh_token || !(tok.client_id || clientId)) return null;
    try {
      const body = new URLSearchParams({
        client_id: tok.client_id || clientId,
        scope: "Files.Read User.Read offline_access",
        refresh_token: tok.refresh_token,
        grant_type: "refresh_token",
      });
      const res = await fetch("https://login.microsoftonline.com/common/oauth2/v2.0/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
      const data = await res.json();
      if (!res.ok || !data.access_token) {
        saveMsToken(null);
        return null;
      }
      const nextTok = {
        access_token: data.access_token,
        refresh_token: data.refresh_token || tok.refresh_token,
        expires_at: Date.now() + ((Number(data.expires_in) || 3600) * 1000) - 60000,
        client_id: tok.client_id || clientId,
      };
      saveMsToken(nextTok);
      return nextTok.access_token;
    } catch (_) {
      return null;
    }
  }

  async function fetchOneDriveExcelFileViaGraph(shareUrl, fileName, accessToken) {
    const shareId = encodeOneDriveSharingId(shareUrl);
    const metaRes = await fetch(`https://graph.microsoft.com/v1.0/shares/${shareId}/driveItem`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (!metaRes.ok) {
      const errJson = await metaRes.json().catch(() => ({}));
      const msg = (errJson && errJson.error && errJson.error.message) || `HTTP ${metaRes.status}`;
      throw new Error(`OneDrive Graph error: ${msg}`);
    }
    const meta = await metaRes.json();
    const dlUrl = meta["@microsoft.graph.downloadUrl"] || `https://graph.microsoft.com/v1.0/shares/${shareId}/driveItem/content`;
    const headers = meta["@microsoft.graph.downloadUrl"] ? {} : { Authorization: `Bearer ${accessToken}` };
    const binRes = await fetch(dlUrl, { headers, cache: "no-store" });
    if (!binRes.ok) throw new Error(`OneDrive download HTTP ${binRes.status}`);
    const buf = await binRes.arrayBuffer();
    const finalName = meta.name || fileName || "onedrive-sheet.xlsx";
    return new File([buf], finalName, { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  }

  function getSheetDisplayMode(sec) {
    if (!sec) return "builtin";
    if (
      sec.sheetDisplayMode === "excel-embed" ||
      sec.sheetDisplayMode === "hidden" ||
      sec.sheetDisplayMode === "deleted"
    ) {
      return sec.sheetDisplayMode;
    }
    return "builtin";
  }

  function isValidOneDriveEmbedUrl(url) {
    const l = String(url || "").toLowerCase();
    return (
      l.includes("onedrive.live.com/embed") ||
      l.includes("action=embedview") ||
      l.includes("officeapps.live.com/op/embed") ||
      (l.includes("officeapps.live.com") && l.includes("embed")) ||
      l.includes("embed=true") ||
      l.includes("em=2")
    );
  }

  function classifyEmbedCandidate(candidateUrl) {
    const u = String(candidateUrl || "").trim();
    if (!u) return null;
    const lower = u.toLowerCase();
    // Google Sheets auto-convert to live embedded view/editor
    const gsMatch = u.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
    if (gsMatch) {
      if (lower.includes("/pubhtml") || lower.includes("/htmlembed") || lower.includes("/preview")) {
        return { src: u, kind: "gsheets", needsEmbedCode: false };
      }
      const id = gsMatch[1];
      const gidMatch = u.match(/[#&?]gid=(\d+)/);
      const gidQuery = gidMatch ? `&gid=${gidMatch[1]}` : "";
      return {
        src: `https://docs.google.com/spreadsheets/d/${id}/edit?rm=minimal${gidQuery}`,
        kind: "gsheets",
        needsEmbedCode: false,
      };
    }
    // OneDrive / SharePoint links ONLY work in iframe if they are real Embed URLs
    if (
      lower.includes("1drv.ms") ||
      lower.includes("onedrive.live.com") ||
      lower.includes("sharepoint.com") ||
      lower.includes("officeapps.live.com")
    ) {
      if (isValidOneDriveEmbedUrl(u)) {
        return { src: u, kind: "onedrive", needsEmbedCode: false };
      }
      return { src: "", kind: "onedrive", needsEmbedCode: true };
    }
    return { src: u, kind: detectLinkedSheetKind(u), needsEmbedCode: false };
  }

  function resolveEmbeddableExcelInfo(link) {
    const rawEmbed = extractEmbedSrc((link && link.embedUrl) || "");
    const rawUrl = extractEmbedSrc((link && link.url) || "");
    if (rawEmbed) {
      const embedCheck = classifyEmbedCandidate(rawEmbed);
      if (embedCheck && embedCheck.src) return embedCheck;
      if (embedCheck && embedCheck.needsEmbedCode) {
        return { src: "", kind: "onedrive", needsEmbedCode: true, blockedEmbedPasted: true };
      }
    }
    if (rawUrl) {
      const urlCheck = classifyEmbedCandidate(rawUrl);
      if (urlCheck) return urlCheck;
    }
    return { src: "", kind: "none", needsEmbedCode: false };
  }

  function getEmbedZoom(link) {
    const raw = Number(link && link.embedZoom);
    if (!Number.isFinite(raw)) return 100;
    return Math.min(200, Math.max(40, Math.round(raw)));
  }

  function getEmbedIframeStyleAttr(zoomPct) {
    const z = Math.min(200, Math.max(40, Number(zoomPct) || 100));
    if (z === 100) return `style="width:100%;height:100%;transform:none;transform-origin:0 0;"`;
    const scale = z / 100;
    const inv = (100 / scale).toFixed(4);
    return `style="width:${inv}%;height:${inv}%;transform:scale(${scale});transform-origin:0 0;"`;
  }

  function renderEmbedZoomBarHTML(zoomPct) {
    const z = Math.min(200, Math.max(40, Number(zoomPct) || 100));
    const isFs = Boolean(state.fullScreenSheet);
    const macSvg = isFs
      ? `<svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="7.5 1.5 7.5 4.5 10.5 4.5"/><polyline points="4.5 10.5 4.5 7.5 1.5 7.5"/></svg>`
      : `<svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="7 1.5 10.5 1.5 10.5 5"/><polyline points="5 10.5 1.5 10.5 1.5 7"/></svg>`;
    return `
      <div class="embed-zoom-bar js-embed-zoom-bar">
        <div class="embed-zoom-left">
          <span class="embed-zoom-label">Live Excel Zoom</span>
        </div>
        <div class="embed-zoom-controls">
          <button type="button" class="embed-zoom-btn js-embed-zoom-out" title="Zoom Out (−10%)" aria-label="Zoom out">−</button>
          <input type="range" class="embed-zoom-slider js-embed-zoom-slider" min="40" max="200" step="5" value="${z}" aria-label="Zoom level" />
          <button type="button" class="embed-zoom-btn js-embed-zoom-in" title="Zoom In (+10%)" aria-label="Zoom in">+</button>
          <button type="button" class="embed-zoom-pct js-embed-zoom-reset" title="Click to reset zoom to 100%">${z}%</button>
          <button type="button" class="mac-expand-btn js-embed-fullscreen-btn${isFs ? " active" : ""}" title="${isFs ? "Exit Full Screen (Esc)" : "Expand Excel to Full Screen"}" aria-label="${isFs ? "Shrink Excel sheet" : "Expand Excel sheet"}">${macSvg}</button>
        </div>
      </div>
    `;
  }

  function syncEmbedFullScreenButtons() {
    const isFs = Boolean(state.fullScreenSheet && state.view !== "home");
    const macSvg = isFs
      ? `<svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="7.5 1.5 7.5 4.5 10.5 4.5"/><polyline points="4.5 10.5 4.5 7.5 1.5 7.5"/></svg>`
      : `<svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="7 1.5 10.5 1.5 10.5 5"/><polyline points="5 10.5 1.5 10.5 1.5 7"/></svg>`;
    document.querySelectorAll(".js-embed-fullscreen-btn").forEach((btn) => {
      btn.classList.toggle("active", isFs);
      btn.innerHTML = macSvg;
      btn.title = isFs ? "Shrink back to normal (Esc)" : "Expand Excel sheet to Full Screen";
      btn.setAttribute("aria-label", isFs ? "Shrink Excel sheet" : "Expand Excel sheet");
    });
  }

  function toggleEmbedFullScreen() {
    state.fullScreenSheet = !state.fullScreenSheet;
    document.body.classList.toggle("excel-fullscreen", Boolean(state.fullScreenSheet && state.view !== "home"));
    syncEmbedFullScreenButtons();
  }

  let embedZoomSyncTimer = null;
  function bindEmbedZoomControls(sec) {
    document.querySelectorAll(".js-embed-fullscreen-btn").forEach((btn) => {
      btn.addEventListener("click", toggleEmbedFullScreen);
    });
    syncEmbedFullScreenButtons();
    const bars = document.querySelectorAll(".js-embed-zoom-bar");
    if (!bars.length) return;
    bars.forEach((bar) => {
      const wrap = bar.previousElementSibling;
      const iframe = wrap ? wrap.querySelector("iframe") : null;
      const outBtn = bar.querySelector(".js-embed-zoom-out");
      const inBtn = bar.querySelector(".js-embed-zoom-in");
      const slider = bar.querySelector(".js-embed-zoom-slider");
      const resetBtn = bar.querySelector(".js-embed-zoom-reset");
      if (!iframe || !slider) return;

      const applyZoom = (nextVal, immediateCloud) => {
        const z = Math.min(200, Math.max(40, Math.round(Number(nextVal) || 100)));
        slider.value = String(z);
        if (resetBtn) resetBtn.textContent = `${z}%`;
        if (z === 100) {
          iframe.style.width = "100%";
          iframe.style.height = "100%";
          iframe.style.transform = "none";
        } else {
          const scale = z / 100;
          const inv = `${(100 / scale).toFixed(4)}%`;
          iframe.style.width = inv;
          iframe.style.height = inv;
          iframe.style.transform = `scale(${scale})`;
          iframe.style.transformOrigin = "0 0";
        }
        if (sec && sec.linkedExcel) {
          sec.linkedExcel.embedZoom = z;
          commitActiveSubSheet(sec);
          saveJSON(STORAGE_KEY_SECTIONS, state.sections);
          if (embedZoomSyncTimer) clearTimeout(embedZoomSyncTimer);
          embedZoomSyncTimer = setTimeout(() => {
            syncWorkspaceToCloud();
          }, immediateCloud ? 150 : 600);
        }
      };

      if (outBtn) outBtn.addEventListener("click", () => applyZoom(Number(slider.value) - 10, true));
      if (inBtn) inBtn.addEventListener("click", () => applyZoom(Number(slider.value) + 10, true));
      if (resetBtn) resetBtn.addEventListener("click", () => applyZoom(100, true));
      slider.addEventListener("input", () => applyZoom(Number(slider.value), false));
    });
  }

  // ==================== MICROSOFT EXCEL 365 VISUAL POPOVERS ====================
  const O365_CELL_STYLES = {
    normal:        {},
    bad:           { bg: "#ffc7ce", color: "#9c0006" },
    good:          { bg: "#c6efce", color: "#006100" },
    neutral:       { bg: "#ffeb9c", color: "#9c5700" },
    calculation:   { bg: "#f2f2f2", color: "#fa7d00", bold: true, borderStyle: "box-gray" },
    check:         { bg: "#a5a5a5", color: "#ffffff", bold: true, borderStyle: "box-double" },
    explanatory:   { color: "#7f7f7f", italic: true },
    followed_link: { color: "#800080", underline: true },
    hyperlink:     { color: "#0563c1", underline: true },
    input:         { bg: "#ffcc99", color: "#3f3f76", borderStyle: "box-gray" },
    linked:        { color: "#fa7d00", borderStyle: "linked" },
    note:          { bg: "#ffffcc", color: "#0f172a", borderStyle: "box-gray" },
    output:        { bg: "#f2f2f2", color: "#3f3f3f", bold: true, borderStyle: "box-gray" },
    warning:       { color: "#ff0000" },
    heading1:      { color: "#1f3763", bold: true, fontSize: 16, borderStyle: "heading-1" },
    heading2:      { color: "#1f3763", bold: true, fontSize: 14, borderStyle: "heading-2" },
    heading3:      { color: "#1f3763", bold: true, fontSize: 13, borderStyle: "heading-3" },
    heading4:      { color: "#1f3763", bold: true, fontSize: 12 },
    title:         { color: "#1f3763", bold: true, fontSize: 18 },
    total:         { color: "#0f172a", bold: true, borderStyle: "double-bottom" },
    "a1_20":       { bg: "#d9e1f2", color: "#0f172a" },
    "a2_20":       { bg: "#f2dcdb", color: "#0f172a" },
    "a3_20":       { bg: "#e2efda", color: "#0f172a" },
    "a4_20":       { bg: "#e4dfec", color: "#0f172a" },
    "a5_20":       { bg: "#daeef3", color: "#0f172a" },
    "a6_20":       { bg: "#fce4d6", color: "#0f172a" },
    "a1_40":       { bg: "#b4c6e7", color: "#0f172a" },
    "a2_40":       { bg: "#e6b8b7", color: "#0f172a" },
    "a3_40":       { bg: "#c6e0b4", color: "#0f172a" },
    "a4_40":       { bg: "#ccc0da", color: "#0f172a" },
    "a5_40":       { bg: "#b7dee8", color: "#0f172a" },
    "a6_40":       { bg: "#f8cbad", color: "#0f172a" },
    "a1_60":       { bg: "#8ea9db", color: "#0f172a" },
    "a2_60":       { bg: "#da9694", color: "#0f172a" },
    "a3_60":       { bg: "#a9d08e", color: "#0f172a" },
    "a4_60":       { bg: "#b1a0c7", color: "#0f172a" },
    "a5_60":       { bg: "#92cddc", color: "#0f172a" },
    "a6_60":       { bg: "#f4b084", color: "#0f172a" },
    "a1_100":      { bg: "#4f81bd", color: "#ffffff" },
    "a2_100":      { bg: "#c0504d", color: "#ffffff" },
    "a3_100":      { bg: "#9bbb59", color: "#ffffff" },
    "a4_100":      { bg: "#8064a2", color: "#ffffff" },
    "a5_100":      { bg: "#4bacc6", color: "#ffffff" },
    "a6_100":      { bg: "#f79646", color: "#ffffff" },
    "nf_comma":    { numFmt: "number", decimals: 2 },
    "nf_comma0":   { numFmt: "number", decimals: 0 },
    "nf_curr":     { numFmt: "currency", decimals: 2 },
    "nf_curr0":    { numFmt: "currency", decimals: 0 },
    "nf_pct":      { numFmt: "percent", decimals: 0 },
  };

  let o365PopoverOutsideHandler = null;
  function closeO365Popover() {
    const old = document.getElementById("o365FloatingPopover");
    if (old) old.remove();
    if (o365PopoverOutsideHandler) {
      document.removeEventListener("mousedown", o365PopoverOutsideHandler, true);
      window.removeEventListener("resize", closeO365Popover);
      o365PopoverOutsideHandler = null;
    }
  }

  function showO365Popover(anchorEl, innerHTML, extraClass) {
    const existing = document.getElementById("o365FloatingPopover");
    const wasSame = existing && existing.dataset.anchorId === (anchorEl.id || "");
    closeO365Popover();
    if (wasSame) return null;

    const pop = document.createElement("div");
    pop.id = "o365FloatingPopover";
    pop.dataset.anchorId = anchorEl.id || "";
    pop.className = `o365-popover${extraClass ? " " + extraClass : ""}`;
    pop.innerHTML = innerHTML;
    document.body.appendChild(pop);

    const rect = anchorEl.getBoundingClientRect();
    const popW = pop.offsetWidth || 220;
    const popH = pop.offsetHeight || 200;
    let left = rect.left;
    if (left + popW > window.innerWidth - 10) left = Math.max(10, window.innerWidth - popW - 10);
    let top = rect.bottom + 4;
    if (top + popH > window.innerHeight - 10 && rect.top - popH > 10) {
      top = rect.top - popH - 4;
    }
    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;

    o365PopoverOutsideHandler = (ev) => {
      if (!pop.contains(ev.target) && !anchorEl.contains(ev.target)) {
        closeO365Popover();
      }
    };
    setTimeout(() => {
      document.addEventListener("mousedown", o365PopoverOutsideHandler, true);
      window.addEventListener("resize", closeO365Popover, { once: true });
    }, 0);
    return pop;
  }

  function openO365CellStylesGallery(anchorEl, sec) {
    const tile = (key, label, cls, inlineStyle) =>
      `<button type="button" class="o365-cs-tile ${cls || ""}" data-o365-style="${key}" style="${inlineStyle || ""}">${label}</button>`;
    const pop = showO365Popover(
      anchorEl,
      `
        <div class="o365-cs-section">Good, Bad and Neutral</div>
        <div class="o365-cs-grid-4">
          ${tile("normal", "Normal", "is-normal", "background:#ffffff;color:#0f172a;border:2px solid #7f7f7f;")}
          ${tile("bad", "Bad", "", "background:#ffc7ce;color:#9c0006;")}
          ${tile("good", "Good", "", "background:#c6efce;color:#006100;")}
          ${tile("neutral", "Neutral", "", "background:#ffeb9c;color:#9c5700;")}
        </div>

        <div class="o365-cs-section">Data and Model</div>
        <div class="o365-cs-grid-6">
          ${tile("calculation", "Calculation", "", "background:#f2f2f2;color:#fa7d00;font-weight:800;border:1px solid #7f7f7f;")}
          ${tile("check", "Check Cell", "", "background:#a5a5a5;color:#ffffff;font-weight:800;border:3px double #3f3f3f;")}
          ${tile("explanatory", "Explanatory ...", "", "color:#7f7f7f;font-style:italic;background:#ffffff;")}
          ${tile("followed_link", "Followed Hy...", "", "color:#800080;text-decoration:underline;background:#ffffff;")}
          ${tile("hyperlink", "Hyperlink", "", "color:#0563c1;text-decoration:underline;background:#ffffff;")}
          ${tile("input", "Input", "", "background:#ffcc99;color:#3f3f76;border:1px solid #7f7f7f;")}
          ${tile("linked", "Linked Cell", "", "color:#fa7d00;border-bottom:3px double #fa7d00;background:#ffffff;")}
          ${tile("note", "Note", "", "background:#ffffcc;color:#0f172a;border:1px solid #b2b2b2;")}
          ${tile("output", "Output", "", "background:#f2f2f2;color:#3f3f3f;font-weight:800;border:1px solid #3f3f3f;")}
          ${tile("warning", "Warning Text", "", "color:#ff0000;background:#ffffff;")}
        </div>

        <div class="o365-cs-section">Titles and Headings</div>
        <div class="o365-cs-grid-6">
          ${tile("heading1", "Heading 1", "", "color:#1f3763;font-weight:800;font-size:14px;border-bottom:2px solid #4472c4;background:#fff;")}
          ${tile("heading2", "Heading 2", "", "color:#1f3763;font-weight:800;font-size:12.5px;border-bottom:1.5px solid #8faadc;background:#fff;")}
          ${tile("heading3", "Heading 3", "", "color:#1f3763;font-weight:800;font-size:11.5px;border-bottom:1px solid #b4c6e7;background:#fff;")}
          ${tile("heading4", "Heading 4", "", "color:#1f3763;font-weight:700;font-size:11.5px;background:#fff;")}
          ${tile("title", "Title", "", "color:#1f3763;font-weight:800;font-size:15px;background:#fff;")}
          ${tile("total", "Total", "", "color:#0f172a;font-weight:800;border-top:1px solid #4472c4;border-bottom:3px double #4472c4;background:#fff;")}
        </div>

        <div class="o365-cs-section">Themed Cell Styles</div>
        <div class="o365-cs-grid-6">
          ${tile("a1_20", "20% - Accent1", "", "background:#d9e1f2;color:#0f172a;")}
          ${tile("a2_20", "20% - Accent2", "", "background:#f2dcdb;color:#0f172a;")}
          ${tile("a3_20", "20% - Accent3", "", "background:#e2efda;color:#0f172a;")}
          ${tile("a4_20", "20% - Accent4", "", "background:#e4dfec;color:#0f172a;")}
          ${tile("a5_20", "20% - Accent5", "", "background:#daeef3;color:#0f172a;")}
          ${tile("a6_20", "20% - Accent6", "", "background:#fce4d6;color:#0f172a;")}

          ${tile("a1_40", "40% - Accent1", "", "background:#b4c6e7;color:#0f172a;")}
          ${tile("a2_40", "40% - Accent2", "", "background:#e6b8b7;color:#0f172a;")}
          ${tile("a3_40", "40% - Accent3", "", "background:#c6e0b4;color:#0f172a;")}
          ${tile("a4_40", "40% - Accent4", "", "background:#ccc0da;color:#0f172a;")}
          ${tile("a5_40", "40% - Accent5", "", "background:#b7dee8;color:#0f172a;")}
          ${tile("a6_40", "40% - Accent6", "", "background:#f8cbad;color:#0f172a;")}

          ${tile("a1_60", "60% - Accent1", "", "background:#8ea9db;color:#0f172a;")}
          ${tile("a2_60", "60% - Accent2", "", "background:#da9694;color:#0f172a;")}
          ${tile("a3_60", "60% - Accent3", "", "background:#a9d08e;color:#0f172a;")}
          ${tile("a4_60", "60% - Accent4", "", "background:#b1a0c7;color:#0f172a;")}
          ${tile("a5_60", "60% - Accent5", "", "background:#92cddc;color:#0f172a;")}
          ${tile("a6_60", "60% - Accent6", "", "background:#f4b084;color:#0f172a;")}

          ${tile("a1_100", "Accent1", "", "background:#4f81bd;color:#ffffff;font-weight:700;")}
          ${tile("a2_100", "Accent2", "", "background:#c0504d;color:#ffffff;font-weight:700;")}
          ${tile("a3_100", "Accent3", "", "background:#9bbb59;color:#ffffff;font-weight:700;")}
          ${tile("a4_100", "Accent4", "", "background:#8064a2;color:#ffffff;font-weight:700;")}
          ${tile("a5_100", "Accent5", "", "background:#4bacc6;color:#ffffff;font-weight:700;")}
          ${tile("a6_100", "Accent6", "", "background:#f79646;color:#ffffff;font-weight:700;")}
        </div>

        <div class="o365-cs-section">Number Format</div>
        <div class="o365-cs-grid-5">
          ${tile("nf_comma", "Comma", "is-nf", "")}
          ${tile("nf_comma0", "Comma [0]", "is-nf", "")}
          ${tile("nf_curr", "Currency", "is-nf", "")}
          ${tile("nf_curr0", "Currency [0]", "is-nf", "")}
          ${tile("nf_pct", "Percent", "is-nf", "")}
        </div>
      `,
      "o365-popover-styles"
    );
    if (!pop) return;
    pop.querySelectorAll("[data-o365-style]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.o365Style;
        const spec = O365_CELL_STYLES[key];
        closeO365Popover();
        if (key.startsWith("nf_")) {
          applyExcelFormatChange(sec, (prev) => ({ ...prev, ...spec }));
        } else {
          applyExcelFormatChange(sec, () => (spec ? { ...spec } : {}));
        }
        showToast(`Applied Cell Style: ${btn.textContent.trim()}`);
      });
    });
  }

  function applyMergeAction(sec, visCols, action) {
    if (isWorkbookSheet(sec)) {
      if (isViewerMode()) return;
      const sheet = getActiveWbSheet(sec);
      if (!sheet) return;
      if (!Array.isArray(sheet.merges)) sheet.merges = [];
      if (!sheet.cells) sheet.cells = {};
      const { rs, re, cs, ce } = wbNormalizedRange();
      if (action === "unmerge") {
        const before = sheet.merges.length;
        sheet.merges = sheet.merges.filter((m) => {
          const mr2 = m.r + (m.rs || 1) - 1;
          const mc2 = m.c + (m.cs || 1) - 1;
          return mr2 < rs || m.r > re || mc2 < cs || m.c > ce;
        });
        if (sheet.merges.length === before) { showToast("No merged cells found in selection"); return; }
        commitActiveSubSheet(sec);
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        renderPreservingTableScroll(null);
        showToast("⊟ Unmerged cells");
        return;
      }
      if (rs === re && cs === ce) {
        const maxSpan = Math.max(2, (sheet.colCount || 15) - cs);
        const rawSpan = prompt(`Merge how many columns across starting at ${colIndexToLetter(cs)}${rs + 1}? (2–${Math.min(16, maxSpan)})`, "2");
        if (rawSpan === null) return;
        const span = Math.max(2, Math.min(maxSpan, parseInt(rawSpan, 10) || 2));
        sheet.merges = sheet.merges.filter((m) => !(m.r === rs && m.c === cs));
        sheet.merges.push({ r: rs, c: cs, rs: 1, cs: span });
        if (action === "merge-center") {
          const k = `${rs},${cs}`;
          sheet.cells[k] = { ...(sheet.cells[k] || { v: "" }), al: "center", va: "middle" };
        }
      } else if (action === "merge-across") {
        for (let r = rs; r <= re; r++) {
          sheet.merges = sheet.merges.filter((m) => !(m.r >= r && m.r <= r && m.c <= ce && (m.c + (m.cs || 1) - 1) >= cs));
          if (ce > cs) sheet.merges.push({ r, c: cs, rs: 1, cs: ce - cs + 1 });
        }
      } else {
        sheet.merges = sheet.merges.filter((m) => {
          const mr2 = m.r + (m.rs || 1) - 1;
          const mc2 = m.c + (m.cs || 1) - 1;
          return mr2 < rs || m.r > re || mc2 < cs || m.c > ce;
        });
        sheet.merges.push({ r: rs, c: cs, rs: re - rs + 1, cs: ce - cs + 1 });
        if (action === "merge-center") {
          const k = `${rs},${cs}`;
          sheet.cells[k] = { ...(sheet.cells[k] || { v: "" }), al: "center", va: "middle" };
        }
      }
      commitActiveSubSheet(sec);
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
      renderPreservingTableScroll(null);
      showToast(`⊞ Merged ${colIndexToLetter(cs)}${rs + 1}:${colIndexToLetter(ce)}${re + 1}`);
      return;
    }

    const st = getSheetStyle(sec);
    if (!Array.isArray(st.merges)) st.merges = [];

    if (action === "unmerge") {
      const before = st.merges.length;
      if (excelSel.activeCell) {
        const { recId, colKey } = excelSel.activeCell;
        st.merges = st.merges.filter((m) => !(m.recId === recId && m.startColKey === colKey));
      } else if (excelSel.rows.size > 0) {
        st.merges = st.merges.filter((m) => !excelSel.rows.has(m.recId));
      } else if (excelSel.cols.size > 0) {
        st.merges = st.merges.filter((m) => !excelSel.cols.has(m.startColKey));
      }
      if (st.merges.length === before) {
        showToast("No merged cells found in selection");
        return;
      }
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
      renderPreservingTableScroll(null);
      showToast("⊟ Unmerged cells");
      return;
    }

    const wantCenter = action === "merge-center";
    if (excelSel.activeCell) {
      const { recId, colKey, colIdx, addr } = excelSel.activeCell;
      const maxSpan = Math.max(2, visCols.length - colIdx);
      if (visCols.length - colIdx < 2) {
        showToast("Select a cell that has at least 1 column to its right to merge");
        return;
      }
      const label = action === "merge-center" ? "Merge & Center" : action === "merge-across" ? "Merge Across" : "Merge Cells";
      const rawSpan = prompt(`${label}: how many columns across starting at ${addr}? (2–${Math.min(12, maxSpan)})`, "2");
      if (rawSpan === null) return;
      const span = Math.max(2, Math.min(maxSpan, parseInt(rawSpan, 10) || 2));
      st.merges = st.merges.filter((m) => !(m.recId === recId && m.startColKey === colKey));
      st.merges.push({ recId, startColKey: colKey, span });
      if (wantCenter) {
        const ck = `${recId}::${colKey}`;
        st.cellStyles[ck] = { ...(st.cellStyles[ck] || {}), align: "center" };
      }
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
      renderPreservingTableScroll(null);
      showToast(`⊞ ${label}: merged ${span} columns from ${addr}`);
      return;
    }

    if (excelSel.cols.size >= 2) {
      const idxs = visCols.map((vc, i) => excelSel.cols.has(vc.colKey) ? i : -1).filter((i) => i >= 0);
      const startColKey = visCols[idxs[0]].colKey;
      const span = idxs.length;
      const targetRowIds = excelSel.rows.size > 0
        ? Array.from(excelSel.rows)
        : getYearRecords().filter((r) => r.section === sec.key).slice(0, 1).map((r) => r.id);
      if (!targetRowIds.length) { showToast("No row available to merge"); return; }
      targetRowIds.forEach((rid) => {
        st.merges = st.merges.filter((m) => !(m.recId === rid && m.startColKey === startColKey));
        st.merges.push({ recId: rid, startColKey, span });
        if (wantCenter) {
          const ck = `${rid}::${startColKey}`;
          st.cellStyles[ck] = { ...(st.cellStyles[ck] || {}), align: "center" };
        }
      });
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
      renderPreservingTableScroll(null);
      showToast(`⊞ Merged ${span} columns on ${targetRowIds.length} row(s)`);
      return;
    }

    showToast("Click a cell (or select multiple columns) first!");
  }

  function openO365MergeMenu(anchorEl, sec, visCols) {
    const pop = showO365Popover(
      anchorEl,
      `
        <button type="button" class="o365-menu-item" data-merge-act="merge-center"><span>⊞</span><div><strong>Merge &amp; Center</strong><small>Merge cells horizontally &amp; center text</small></div></button>
        <button type="button" class="o365-menu-item" data-merge-act="merge-across"><span>↔</span><div><strong>Merge Across</strong><small>Merge each selected row separately</small></div></button>
        <button type="button" class="o365-menu-item" data-merge-act="merge-cells"><span>⬚</span><div><strong>Merge Cells</strong><small>Keep existing alignment</small></div></button>
        <div class="o365-menu-sep"></div>
        <button type="button" class="o365-menu-item" data-merge-act="unmerge"><span>⊟</span><div><strong>Unmerge Cells</strong><small>Split merged cells back apart</small></div></button>
      `,
      "o365-popover-menu"
    );
    if (!pop) return;
    pop.querySelectorAll("[data-merge-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = btn.dataset.mergeAct;
        closeO365Popover();
        applyMergeAction(sec, visCols, act);
      });
    });
  }

  function openO365BordersMenu(anchorEl, sec) {
    const pop = showO365Popover(
      anchorEl,
      `
        <button type="button" class="o365-menu-item" data-border-act="all"><span>⊞</span><strong>All Borders</strong></button>
        <button type="button" class="o365-menu-item" data-border-act="thick"><span>▢</span><strong>Thick Box Border</strong></button>
        <button type="button" class="o365-menu-item" data-border-act="bottom"><span>▁</span><strong>Bottom Border</strong></button>
        <button type="button" class="o365-menu-item" data-border-act="double-bottom"><span>═</span><strong>Bottom Double Border (Total)</strong></button>
        <div class="o365-menu-sep"></div>
        <button type="button" class="o365-menu-item" data-border-act="none"><span>◌</span><strong>No Border</strong></button>
      `,
      "o365-popover-menu"
    );
    if (!pop) return;
    pop.querySelectorAll("[data-border-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const b = btn.dataset.borderAct;
        closeO365Popover();
        applyExcelFormatChange(sec, (prev) => {
          const copy = { ...prev };
          if (b) copy.borderStyle = b; else delete copy.borderStyle;
          return copy;
        });
      });
    });
  }

  function openO365AutoSumMenu(anchorEl, sec) {
    const pop = showO365Popover(
      anchorEl,
      `
        <button type="button" class="o365-menu-item" data-sum-fn="SUM"><span>Σ</span><strong>Sum</strong></button>
        <button type="button" class="o365-menu-item" data-sum-fn="AVERAGE"><span>x̄</span><strong>Average</strong></button>
        <button type="button" class="o365-menu-item" data-sum-fn="COUNT"><span>#</span><strong>Count Numbers</strong></button>
        <button type="button" class="o365-menu-item" data-sum-fn="MAX"><span>↑</span><strong>Max</strong></button>
        <button type="button" class="o365-menu-item" data-sum-fn="MIN"><span>↓</span><strong>Min</strong></button>
      `,
      "o365-popover-menu"
    );
    if (!pop) return;
    pop.querySelectorAll("[data-sum-fn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const fn = btn.dataset.sumFn;
        closeO365Popover();
        if (fn === "SUM") runExcelAutoSum(sec);
        else runExcelFormulaFunction(sec, fn);
      });
    });
  }

  function openO365SortFilterMenu(anchorEl, sec) {
    const pop = showO365Popover(
      anchorEl,
      `
        <button type="button" class="o365-menu-item" data-sf-act="name:asc"><span>A↓</span><strong>Sort A → Z</strong></button>
        <button type="button" class="o365-menu-item" data-sf-act="name:desc"><span>Z↓</span><strong>Sort Z → A</strong></button>
        <button type="button" class="o365-menu-item" data-sf-act="cost:desc"><span>9↓</span><strong>Amount: High → Low</strong></button>
        <button type="button" class="o365-menu-item" data-sf-act="cost:asc"><span>1↓</span><strong>Amount: Low → High</strong></button>
        <div class="o365-menu-sep"></div>
        <button type="button" class="o365-menu-item" data-sf-act="pending"><span>⏳</span><strong>${state.pendingOnly ? "Show All Rows" : "Filter Pending / Due Only"}</strong></button>
        <button type="button" class="o365-menu-item" data-sf-act="clear"><span>✕</span><strong>Clear All Filters</strong></button>
      `,
      "o365-popover-menu"
    );
    if (!pop) return;
    pop.querySelectorAll("[data-sf-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = btn.dataset.sfAct;
        closeO365Popover();
        if (act === "pending") {
          state.pendingOnly = !state.pendingOnly;
          renderPreservingTableScroll(null);
          return;
        }
        if (act === "clear") {
          state.search = "";
          state.statusFilter = "all";
          state.pendingOnly = false;
          renderPreservingTableScroll(null);
          showToast("Filters cleared");
          return;
        }
        const [field, dir] = act.split(":");
        state.sortField = field;
        state.sortDir = dir;
        renderPreservingTableScroll(null);
        showToast(`Sorted by ${field} (${dir.toUpperCase()})`);
      });
    });
  }

  function openO365ShapesGallery(anchorEl, sec) {
    const tiles = O365_SHAPES_DEF.map((d) => `
      <button type="button" class="o365-shape-tile" data-pick-shape="${escapeHtml(d.key)}" style="color:${escapeHtml(d.color)};">
        <svg viewBox="0 0 24 22" width="22" height="20">${d.svg}</svg>
        <span>${escapeHtml(d.label)}</span>
      </button>
    `).join("");
    const pop = showO365Popover(
      anchorEl,
      `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
          <strong style="font-size:12px;">Insert Shape / Status Badge</strong>
          <input type="text" id="o365ShapeTextInput" placeholder="Custom label (optional)" style="font-size:11px;padding:3px 6px;border:1px solid #cbd5e1;border-radius:5px;width:130px;" />
        </div>
        <div class="o365-shapes-grid">${tiles}</div>
      `,
      "o365-popover-styles"
    );
    if (!pop) return;
    pop.querySelectorAll("[data-pick-shape]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.pickShape;
        const def = O365_SHAPES_DEF.find((s) => s.key === key) || O365_SHAPES_DEF[0];
        const customLblEl = pop.querySelector("#o365ShapeTextInput");
        const customLbl = (customLblEl && customLblEl.value.trim()) || def.label;
        const token = `__SHP__::${def.key}::${def.color}::${customLbl}`;
        closeO365Popover();

        if (isWorkbookSheet(sec)) {
          const sheet = getActiveWbSheet(sec);
          if (!sheet) return;
          if (!sheet.cells) sheet.cells = {};
          const k = `${wbSel.r1},${wbSel.c1}`;
          sheet.cells[k] = { ...(sheet.cells[k] || {}), v: token };
          delete sheet.cells[k].f;
          commitActiveSubSheet(sec);
          saveJSON(STORAGE_KEY_SECTIONS, state.sections);
          syncWorkspaceToCloud();
          renderPreservingTableScroll(null);
          showToast(`🔷 Inserted shape "${customLbl}" at ${colIndexToLetter(wbSel.c1)}${wbSel.r1 + 1}`);
          return;
        }

        let targetRec = excelSel.activeCell ? state.records.find((r) => r.id === excelSel.activeCell.recId) : null;
        let targetColKey = excelSel.activeCell ? excelSel.activeCell.colKey : null;
        if (!targetRec) {
          targetRec = getYearRecords().find((r) => r.section === sec.key);
          if (!targetRec) {
            addQuickBlankRow(sec, 1);
            targetRec = getYearRecords().find((r) => r.section === sec.key);
          }
          if (targetRec) {
            const visCols = getVisibleSheetCols(sec);
            const fallbackCol = visCols.find((v) => v.colKey === "notes" || v.colKey === "status" || v.colKey === "name") || visCols[0];
            targetColKey = fallbackCol ? fallbackCol.colKey : "notes";
          }
        }
        if (targetRec && targetColKey && setRecordCellRawValue(targetRec, targetColKey, token, sec)) {
          saveJSON(STORAGE_KEY_RECORDS, state.records);
          syncRecordToCloud(targetRec);
          showToast(`🔷 Inserted shape "${customLbl}"`);
          renderPreservingTableScroll(null);
        }
      });
    });
  }

  function exportWbSheetCSV(sec) {
    const sheet = getActiveWbSheet(sec);
    if (!sheet) return;
    const rows = [];
    for (let r = 0; r < (sheet.rowCount || 1); r++) {
      const vals = [];
      let anyNonEmpty = false;
      for (let c = 0; c < (sheet.colCount || 1); c++) {
        const v = wbEvalCell(sheet, r, c);
        const s = v == null ? "" : String(v);
        if (s !== "") anyNonEmpty = true;
        vals.push(/"|,|\n/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
      }
      if (anyNonEmpty || rows.length > 0) rows.push(vals.join(","));
    }
    const blob = new Blob(["\uFEFF" + rows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${(sec.label || "sheet").replace(/[^a-z0-9_-]+/gi, "_")}_${(sheet.name || "tab").replace(/[^a-z0-9_-]+/gi, "_")}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    showToast(`⬇ Exported "${sheet.name}" as CSV`);
  }

  // ==================== v4.1.0: EXCEL 365 TABLE DESIGN, CONDITIONAL FORMATTING, FREEZE PANES, FOCUS CELL & TABS ====================
  function isDarkHexColor(hex) {
    const h = String(hex || "").replace("#", "").trim();
    if (h.length !== 6 && h.length !== 3) return false;
    const f = h.length === 3 ? h.split("").map((x) => x + x).join("") : h;
    const r = parseInt(f.slice(0, 2), 16) || 0;
    const g = parseInt(f.slice(2, 4), 16) || 0;
    const b = parseInt(f.slice(4, 6), 16) || 0;
    return (r * 0.299 + g * 0.587 + b * 0.114) < 145;
  }

  // 1. Format as Table Gallery (Light / Medium / Dark — 7-column palette matching Microsoft 365 Web Excel)
  const O365_TABLE_BASE_PALETTES = [
    { key: "gray",   name: "Slate",  dark: "#1f2937", mid: "#6b7280", soft: "#e5e7eb", light: "#f3f4f6", theme: "excel-slate" },
    { key: "blue",   name: "Blue",   dark: "#1e4e8c", mid: "#4472c4", soft: "#d9e1f2", light: "#eef2f9", theme: "excel-blue" },
    { key: "red",    name: "Red",    dark: "#991b1b", mid: "#c0504d", soft: "#f2dcdb", light: "#faeceb", theme: "excel-crimson" },
    { key: "green",  name: "Green",  dark: "#107c41", mid: "#70ad47", soft: "#e2efda", light: "#f1f7ed", theme: "excel-green" },
    { key: "purple", name: "Purple", dark: "#5b21b6", mid: "#8064a2", soft: "#e4dfec", light: "#f3f0f8", theme: "excel-purple" },
    { key: "teal",   name: "Teal",   dark: "#0e7490", mid: "#4bacc6", soft: "#daeef3", light: "#eef8fa", theme: "excel-blue" },
    { key: "orange", name: "Orange", dark: "#c2410c", mid: "#ed7d31", soft: "#fce4d6", light: "#fdf2eb", theme: "excel-crimson" },
  ];

  function buildO365TableDesigns() {
    const out = { Light: [], Medium: [], Dark: [] };
    // Light: 3 rows × 7 cols
    O365_TABLE_BASE_PALETTES.forEach((p) => {
      out.Light.push({ id: `light_1_${p.key}`, label: `Light ${p.name} 1`, headBg: p.light, headFg: "#0f172a", row1: "#ffffff", row2: p.light, brd: p.mid, theme: p.theme });
    });
    O365_TABLE_BASE_PALETTES.forEach((p) => {
      out.Light.push({ id: `light_2_${p.key}`, label: `Light ${p.name} 2`, headBg: p.dark, headFg: "#ffffff", row1: "#ffffff", row2: "#f8fafc", brd: p.dark, theme: p.theme });
    });
    O365_TABLE_BASE_PALETTES.forEach((p) => {
      out.Light.push({ id: `light_3_${p.key}`, label: `Light ${p.name} 3`, headBg: p.soft, headFg: "#0f172a", row1: "#ffffff", row2: p.soft, brd: p.mid, theme: p.theme, grid: true });
    });
    // Medium: 4 rows × 7 cols
    O365_TABLE_BASE_PALETTES.forEach((p) => {
      out.Medium.push({ id: `med_1_${p.key}`, label: `Medium ${p.name} 1`, headBg: p.mid, headFg: "#ffffff", row1: "#ffffff", row2: p.soft, brd: p.mid, theme: p.theme });
    });
    O365_TABLE_BASE_PALETTES.forEach((p) => {
      out.Medium.push({ id: `med_2_${p.key}`, label: `Medium ${p.name} 2`, headBg: p.mid, headFg: "#ffffff", row1: p.light, row2: p.soft, brd: p.mid, theme: p.theme, grid: true });
    });
    O365_TABLE_BASE_PALETTES.forEach((p) => {
      out.Medium.push({ id: `med_3_${p.key}`, label: `Medium ${p.name} 3`, headBg: p.dark, headFg: "#ffffff", row1: "#ffffff", row2: "#e5e7eb", brd: p.dark, theme: p.theme });
    });
    O365_TABLE_BASE_PALETTES.forEach((p) => {
      out.Medium.push({ id: `med_4_${p.key}`, label: `Medium ${p.name} 4`, headBg: p.soft, headFg: "#0f172a", row1: p.soft, row2: p.light, brd: p.mid, theme: p.theme, grid: true });
    });
    // Dark: 7 + 4
    O365_TABLE_BASE_PALETTES.forEach((p) => {
      out.Dark.push({ id: `dark_1_${p.key}`, label: `Dark ${p.name} 1`, headBg: "#0f172a", headFg: "#ffffff", row1: p.dark, row2: p.mid, rowFg: "#ffffff", brd: "#ffffff", theme: p.theme });
    });
    [O365_TABLE_BASE_PALETTES[0], O365_TABLE_BASE_PALETTES[2], O365_TABLE_BASE_PALETTES[4], O365_TABLE_BASE_PALETTES[6]].forEach((p) => {
      out.Dark.push({ id: `dark_2_${p.key}`, label: `Dark ${p.name} 2`, headBg: p.mid, headFg: "#ffffff", row1: p.soft, row2: p.light, brd: p.dark, theme: p.theme });
    });
    return out;
  }
  const O365_TABLE_DESIGNS = buildO365TableDesigns();

  function applyTableDesignToSelection(sec, design) {
    if (!sec || !design) return;
    if (isWorkbookSheet(sec)) {
      const sheet = getActiveWbSheet(sec);
      if (!sheet) return;
      if (!sheet.cells) sheet.cells = {};
      let { rs, re, cs, ce } = wbNormalizedRange();
      // If a single cell is clicked, auto-expand around non-empty block or use 6×5
      if (rs === re && cs === ce) {
        let minR = rs, maxR = rs, minC = cs, maxC = cs;
        const hasAny = Object.keys(sheet.cells).some((k) => {
          const cell = sheet.cells[k];
          return cell && ((cell.v !== "" && cell.v != null) || cell.f);
        });
        if (hasAny) {
          for (const k of Object.keys(sheet.cells)) {
            const cell = sheet.cells[k];
            if (!cell || ((cell.v === "" || cell.v == null) && !cell.f)) continue;
            const [rr, cc] = k.split(",").map(Number);
            if (rr >= rs && Math.abs(rr - rs) <= 40 && Math.abs(cc - cs) <= 20) {
              minR = Math.min(minR, rr); maxR = Math.max(maxR, rr);
              minC = Math.min(minC, cc); maxC = Math.max(maxC, cc);
            }
          }
        }
        if (maxR > minR || maxC > minC) {
          rs = minR; re = maxR; cs = minC; ce = maxC;
        } else {
          re = Math.min((sheet.rowCount || 30) - 1, rs + 5);
          ce = Math.min((sheet.colCount || 15) - 1, cs + 4);
        }
      }
      for (let r = rs; r <= re; r++) {
        for (let c = cs; c <= ce; c++) {
          const k = `${r},${c}`;
          const prev = sheet.cells[k] ? { ...sheet.cells[k] } : { v: "" };
          if (r === rs) {
            prev.bg = design.headBg;
            prev.color = design.headFg;
            prev.b = true;
            prev.brd = "bottom";
          } else {
            const stripe = (r - rs) % 2 === 1 ? design.row1 : design.row2;
            prev.bg = stripe;
            prev.color = design.rowFg || "#0f172a";
            prev.brd = design.grid ? "all" : "bottom";
          }
          sheet.cells[k] = prev;
        }
      }
      const st = getSheetStyle(sec);
      st.tableTheme = design.theme;
      commitActiveSubSheet(sec);
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
      renderPreservingTableScroll(null);
      showToast(`▦ Applied Table Design "${design.label}" (${colIndexToLetter(cs)}${rs + 1}:${colIndexToLetter(ce)}${re + 1})`);
      return;
    }
    updateSheetViewSetting(sec, (st) => {
      st.tableTheme = design.theme;
      st.headerStyle = { ...(st.headerStyle || {}), bg: design.headBg, color: design.headFg, bold: true };
    }, `▦ Applied Table Design: ${design.label}`);
  }

  function openO365TableDesignGallery(anchorEl, sec) {
    const swatchHTML = (d) => `
      <button type="button" class="o365-tg-swatch" data-tg-id="${escapeHtml(d.id)}" title="${escapeHtml(d.label)}" style="border-color:${d.brd};color:${d.rowFg || d.brd};">
        <span class="tg-hd" style="background:${d.headBg};"></span>
        <span class="tg-r" style="background:${d.row1};"><i></i><i></i><i></i></span>
        <span class="tg-r" style="background:${d.row2};"><i></i><i></i><i></i></span>
        <span class="tg-r" style="background:${d.row1};"><i></i><i></i><i></i></span>
      </button>
    `;
    const body = Object.entries(O365_TABLE_DESIGNS).map(([group, list]) => `
      <div class="o365-tg-section">${group}</div>
      <div class="o365-tg-grid">${list.map(swatchHTML).join("")}</div>
    `).join("");
    const pop = showO365Popover(anchorEl, body, "o365-table-gallery-pop");
    if (!pop) return;
    const allDesigns = [...O365_TABLE_DESIGNS.Light, ...O365_TABLE_DESIGNS.Medium, ...O365_TABLE_DESIGNS.Dark];
    pop.querySelectorAll("[data-tg-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = allDesigns.find((x) => x.id === btn.dataset.tgId);
        closeO365Popover();
        if (d) applyTableDesignToSelection(sec, d);
      });
    });
  }

  // 2. Conditional Formatting Engine (12 Colour Scales, Data Bars, Icon Sets, Highlight Rules, Top/Bottom, Manage Rules)
  const O365_COLOR_SCALES = [
    { id: "gyr", label: "Green - Yellow - Red", low: "#f8696b", mid: "#ffeb84", high: "#63be7b" },
    { id: "ryg", label: "Red - Yellow - Green", low: "#63be7b", mid: "#ffeb84", high: "#f8696b" },
    { id: "gwr", label: "Green - White - Red",  low: "#f8696b", mid: "#ffffff", high: "#63be7b" },
    { id: "rwg", label: "Red - White - Green",  low: "#63be7b", mid: "#ffffff", high: "#f8696b" },
    { id: "bwr", label: "Blue - White - Red",   low: "#f8696b", mid: "#ffffff", high: "#5a8ac6" },
    { id: "rwb", label: "Red - White - Blue",   low: "#5a8ac6", mid: "#ffffff", high: "#f8696b" },
    { id: "wr",  label: "White - Red",          low: "#f8696b", mid: "#fcb3b5", high: "#ffffff" },
    { id: "rw",  label: "Red - White",          low: "#ffffff", mid: "#fcb3b5", high: "#f8696b" },
    { id: "gw",  label: "Green - White",        low: "#ffffff", mid: "#b0ddb8", high: "#63be7b" },
    { id: "wg",  label: "White - Green",        low: "#63be7b", mid: "#b0ddb8", high: "#ffffff" },
    { id: "gy",  label: "Green - Yellow",       low: "#ffeb84", mid: "#b1d47f", high: "#63be7b" },
    { id: "yg",  label: "Yellow - Green",       low: "#63be7b", mid: "#b1d47f", high: "#ffeb84" },
  ];

  const O365_DATA_BAR_COLORS = [
    { id: "blue",   label: "Blue Data Bar",   color: "#638ec6" },
    { id: "green",  label: "Green Data Bar",  color: "#63c384" },
    { id: "red",    label: "Red Data Bar",    color: "#ff555a" },
    { id: "orange", label: "Orange Data Bar", color: "#ffb628" },
    { id: "teal",   label: "Teal Data Bar",   color: "#008aef" },
    { id: "purple", label: "Purple Data Bar", color: "#d6007b" },
  ];

  function interpHexColor(hexA, hexB, t) {
    const clamped = Math.max(0, Math.min(1, t));
    const parse = (h) => {
      const s = String(h || "#ffffff").replace("#", "");
      return [parseInt(s.slice(0, 2), 16) || 0, parseInt(s.slice(2, 4), 16) || 0, parseInt(s.slice(4, 6), 16) || 0];
    };
    const a = parse(hexA), b = parse(hexB);
    const r = Math.round(a[0] + (b[0] - a[0]) * clamped);
    const g = Math.round(a[1] + (b[1] - a[1]) * clamped);
    const bl = Math.round(a[2] + (b[2] - a[2]) * clamped);
    return `#${[r, g, bl].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  }

  function wbComputeCfDecorations(sheet) {
    const map = new Map();
    const rules = (sheet && Array.isArray(sheet.cfRules)) ? sheet.cfRules : [];
    if (!rules.length) return map;

    const getDec = (k) => {
      let d = map.get(k);
      if (!d) { d = {}; map.set(k, d); }
      return d;
    };
    const toFiniteNum = (v) => {
      if (v === "" || v == null) return null;
      const n = Number(String(v).replace(/,/g, "").replace(/[^\d.-]/g, ""));
      return Number.isFinite(n) && String(v).match(/\d/) ? n : null;
    };

    rules.forEach((rule) => {
      if (!rule || !rule.range) return;
      const { r1, c1, r2, c2 } = rule.range;
      const cellsInRange = [];
      for (let r = r1; r <= r2; r++) {
        for (let c = c1; c <= c2; c++) {
          const val = wbEvalCell(sheet, r, c);
          cellsInRange.push({ key: `${r},${c}`, r, c, val, num: toFiniteNum(val), txt: String(val ?? "").trim() });
        }
      }
      const nums = cellsInRange.map((x) => x.num).filter((n) => n !== null);
      const minN = nums.length ? Math.min(...nums) : 0;
      const maxN = nums.length ? Math.max(...nums) : 1;
      const avgN = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;

      if (rule.type === "gt" || rule.type === "lt" || rule.type === "eq" || rule.type === "between") {
        const v1 = Number(rule.v1);
        const v2 = Number(rule.v2);
        cellsInRange.forEach((x) => {
          if (x.num === null) return;
          const hit = (rule.type === "gt" && x.num > v1)
            || (rule.type === "lt" && x.num < v1)
            || (rule.type === "eq" && x.num === v1)
            || (rule.type === "between" && x.num >= Math.min(v1, v2) && x.num <= Math.max(v1, v2));
          if (hit) { const d = getDec(x.key); d.bg = rule.bg || "#fecaca"; d.color = rule.color || "#991b1b"; }
        });
      } else if (rule.type === "contains") {
        const q = String(rule.v1 || "").toLowerCase();
        if (!q) return;
        cellsInRange.forEach((x) => {
          if (x.txt.toLowerCase().includes(q)) {
            const d = getDec(x.key);
            d.bg = rule.bg || "#fef08a";
            d.color = rule.color || "#854d0e";
          }
        });
      } else if (rule.type === "duplicate") {
        const counts = new Map();
        cellsInRange.forEach((x) => {
          if (!x.txt) return;
          const k = x.txt.toLowerCase();
          counts.set(k, (counts.get(k) || 0) + 1);
        });
        cellsInRange.forEach((x) => {
          if (x.txt && counts.get(x.txt.toLowerCase()) > 1) {
            const d = getDec(x.key);
            d.bg = rule.bg || "#fecaca";
            d.color = rule.color || "#991b1b";
          }
        });
      } else if (rule.type === "topN" || rule.type === "bottomN") {
        const n = Math.max(1, parseInt(rule.v1, 10) || 10);
        const sorted = [...nums].sort((a, b) => rule.type === "topN" ? b - a : a - b);
        const cutoff = sorted[Math.min(n - 1, sorted.length - 1)];
        cellsInRange.forEach((x) => {
          if (x.num === null || !sorted.length) return;
          const hit = rule.type === "topN" ? x.num >= cutoff : x.num <= cutoff;
          if (hit) { const d = getDec(x.key); d.bg = rule.bg || "#bbf7d0"; d.color = rule.color || "#166534"; }
        });
      } else if (rule.type === "aboveAvg" || rule.type === "belowAvg") {
        cellsInRange.forEach((x) => {
          if (x.num === null || !nums.length) return;
          const hit = rule.type === "aboveAvg" ? x.num > avgN : x.num < avgN;
          if (hit) { const d = getDec(x.key); d.bg = rule.bg || "#bbf7d0"; d.color = rule.color || "#166534"; }
        });
      } else if (rule.type === "dataBar") {
        const span = Math.max(0.0001, maxN - Math.min(0, minN));
        cellsInRange.forEach((x) => {
          if (x.num === null) return;
          const pct = Math.max(4, Math.min(100, Math.round(((x.num - Math.min(0, minN)) / span) * 100)));
          getDec(x.key).dataBar = { pct, color: rule.barColor || "#638ec6" };
        });
      } else if (rule.type === "colorScale") {
        const sc = O365_COLOR_SCALES.find((s) => s.id === rule.scaleId) || O365_COLOR_SCALES[0];
        const span = Math.max(0.0001, maxN - minN);
        cellsInRange.forEach((x) => {
          if (x.num === null || !nums.length) return;
          const t = (x.num - minN) / span;
          const bg = t < 0.5 ? interpHexColor(sc.low, sc.mid, t * 2) : interpHexColor(sc.mid, sc.high, (t - 0.5) * 2);
          const d = getDec(x.key);
          d.bg = bg;
          d.color = isDarkHexColor(bg) ? "#ffffff" : "#0f172a";
        });
      } else if (rule.type === "iconSet") {
        const span = Math.max(0.0001, maxN - minN);
        const set = rule.iconSet || "traffic";
        cellsInRange.forEach((x) => {
          if (x.num === null || !nums.length) return;
          const t = (x.num - minN) / span;
          let icon = "●";
          if (set === "traffic") icon = t >= 0.66 ? "🟢" : t >= 0.33 ? "🟡" : "🔴";
          else if (set === "arrows") icon = t >= 0.66 ? "⬆️" : t >= 0.33 ? "➡️" : "⬇️";
          else if (set === "checks") icon = t >= 0.66 ? "✅" : t >= 0.33 ? "⚠️" : "❌";
          else icon = t >= 0.66 ? "★" : t >= 0.33 ? "◐" : "☆";
          getDec(x.key).icon = icon;
        });
      }
    });
    return map;
  }

  function parseRangeStrToCoords(rangeStr, sheet) {
    const clean = String(rangeStr || "").trim().toUpperCase().replace(/\$/g, "");
    const parts = clean.split(":");
    const parseOne = (tok) => {
      const m = tok.match(/^([A-Z]{1,3})(\d+)$/);
      if (!m) return null;
      return { r: Math.max(0, parseInt(m[2], 10) - 1), c: Math.max(0, lettersToColIdx(m[1])) };
    };
    const a = parseOne(parts[0]);
    if (!a) return { r1: 0, c1: 0, r2: Math.min(20, (sheet.rowCount || 30) - 1), c2: Math.min(10, (sheet.colCount || 15) - 1) };
    const b = parts[1] ? parseOne(parts[1]) : a;
    if (!b) return { r1: a.r, c1: a.c, r2: a.r, c2: a.c };
    return { r1: Math.min(a.r, b.r), c1: Math.min(a.c, b.c), r2: Math.max(a.r, b.r), c2: Math.max(a.c, b.c) };
  }

  function formatCoordsToRangeStr(rng) {
    return `${colIndexToLetter(rng.c1)}${rng.r1 + 1}:${colIndexToLetter(rng.c2)}${rng.r2 + 1}`;
  }

  function describeCfRule(rule) {
    if (!rule) return "";
    const map = {
      gt: `Value > ${rule.v1}`,
      lt: `Value < ${rule.v1}`,
      eq: `Value = ${rule.v1}`,
      between: `Between ${rule.v1} and ${rule.v2}`,
      contains: `Text contains "${rule.v1}"`,
      duplicate: "Duplicate Values",
      topN: `Top ${rule.v1 || 10} Items`,
      bottomN: `Bottom ${rule.v1 || 10} Items`,
      aboveAvg: "Above Average",
      belowAvg: "Below Average",
      dataBar: `Data Bar (${rule.barColor || "#638ec6"})`,
      colorScale: `Colour Scale (${(O365_COLOR_SCALES.find((s) => s.id === rule.scaleId) || {}).label || rule.scaleId})`,
      iconSet: `Icon Set (${rule.iconSet || "traffic"})`,
    };
    return map[rule.type] || rule.type;
  }

  function addWbCfRule(sec, sheet, ruleObj) {
    if (!sheet) return;
    if (!Array.isArray(sheet.cfRules)) sheet.cfRules = [];
    sheet.cfRules.push({ id: `cf_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`, ...ruleObj });
    commitActiveSubSheet(sec);
    saveJSON(STORAGE_KEY_SECTIONS, state.sections);
    syncWorkspaceToCloud();
    renderPreservingTableScroll(null);
  }

  function openCfRuleEditorModal(sec, sheet, initialType) {
    const rng = wbNormalizedRange();
    const defaultRange = formatCoordsToRangeStr(
      (rng.rs === rng.re && rng.cs === rng.ce)
        ? { r1: 0, c1: rng.cs, r2: Math.min(25, (sheet.rowCount || 30) - 1), c2: rng.ce }
        : { r1: rng.rs, c1: rng.cs, r2: rng.re, c2: rng.ce }
    );
    openExcelToolModal(
      "New Conditional Formatting Rule",
      "Create any custom rule for your Excel worksheet (highlights, top/bottom, data bars, colour scales, or icon sets)",
      `
        <div class="form-field" style="margin-bottom:10px;">
          <label for="cfRuleTypeSel">Rule Type</label>
          <select id="cfRuleTypeSel">
            <option value="gt" ${initialType === "gt" ? "selected" : ""}>Greater Than (&gt;)</option>
            <option value="lt" ${initialType === "lt" ? "selected" : ""}>Less Than (&lt;)</option>
            <option value="between" ${initialType === "between" ? "selected" : ""}>Between two values</option>
            <option value="eq" ${initialType === "eq" ? "selected" : ""}>Equal To (=)</option>
            <option value="contains" ${initialType === "contains" ? "selected" : ""}>Text that Contains</option>
            <option value="duplicate" ${initialType === "duplicate" ? "selected" : ""}>Duplicate Values</option>
            <option value="topN" ${initialType === "topN" ? "selected" : ""}>Top N Items</option>
            <option value="bottomN" ${initialType === "bottomN" ? "selected" : ""}>Bottom N Items</option>
            <option value="aboveAvg" ${initialType === "aboveAvg" ? "selected" : ""}>Above Average</option>
            <option value="belowAvg" ${initialType === "belowAvg" ? "selected" : ""}>Below Average</option>
            <option value="dataBar" ${initialType === "dataBar" ? "selected" : ""}>Data Bars</option>
            <option value="colorScale" ${initialType === "colorScale" ? "selected" : ""}>Colour Scale</option>
            <option value="iconSet" ${initialType === "iconSet" ? "selected" : ""}>Icon Set</option>
          </select>
        </div>
        <div class="form-field" style="margin-bottom:10px;">
          <label for="cfRuleRangeInp">Applies To Range (e.g., A1:F30)</label>
          <input type="text" id="cfRuleRangeInp" value="${escapeHtml(defaultRange)}" />
        </div>
        <div style="display:flex;gap:8px;margin-bottom:10px;" id="cfRuleValRow">
          <div class="form-field" style="flex:1;">
            <label for="cfRuleVal1Inp">Value / Text / N</label>
            <input type="text" id="cfRuleVal1Inp" placeholder="e.g., 100 or Paid or 10" value="${initialType === "topN" || initialType === "bottomN" ? "10" : ""}" />
          </div>
          <div class="form-field" style="flex:1;display:${initialType === "between" ? "block" : "none"};" id="cfRuleVal2Wrap">
            <label for="cfRuleVal2Inp">Max Value</label>
            <input type="text" id="cfRuleVal2Inp" placeholder="e.g., 500" />
          </div>
        </div>
        <div style="display:flex;gap:12px;margin-bottom:14px;align-items:center;flex-wrap:wrap;">
          <label style="font-size:12px;font-weight:600;display:flex;align-items:center;gap:6px;">
            Fill Color <input type="color" id="cfRuleBgInp" value="#bbf7d0" />
          </label>
          <label style="font-size:12px;font-weight:600;display:flex;align-items:center;gap:6px;">
            Text Color <input type="color" id="cfRuleFgInp" value="#166534" />
          </label>
          <select id="cfScalePickSel" style="display:none;font-size:12px;padding:4px 6px;">
            ${O365_COLOR_SCALES.map((s) => `<option value="${s.id}">${s.label}</option>`).join("")}
          </select>
          <select id="cfIconPickSel" style="display:none;font-size:12px;padding:4px 6px;">
            <option value="traffic">Traffic Lights (🟢🟡🔴)</option>
            <option value="arrows">Arrows (⬆️➡️⬇️)</option>
            <option value="checks">Status (✅⚠️❌)</option>
            <option value="stars">Stars (★◐☆)</option>
          </select>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="btn btn-secondary btn-sm" id="cfCancelBtn">Cancel</button>
          <button type="button" class="btn btn-primary btn-sm" id="cfSaveRuleBtn">✓ Apply Rule</button>
        </div>
      `
    );
    const typeSel = document.getElementById("cfRuleTypeSel");
    const v2Wrap = document.getElementById("cfRuleVal2Wrap");
    const scaleSel = document.getElementById("cfScalePickSel");
    const iconSel = document.getElementById("cfIconPickSel");
    const syncFields = () => {
      const t = typeSel.value;
      if (v2Wrap) v2Wrap.style.display = t === "between" ? "block" : "none";
      if (scaleSel) scaleSel.style.display = t === "colorScale" ? "inline-block" : "none";
      if (iconSel) iconSel.style.display = t === "iconSet" ? "inline-block" : "none";
    };
    typeSel.addEventListener("change", syncFields);
    syncFields();
    document.getElementById("cfCancelBtn").addEventListener("click", closeDynamicOverlay);
    document.getElementById("cfSaveRuleBtn").addEventListener("click", () => {
      const t = typeSel.value;
      const range = parseRangeStrToCoords(document.getElementById("cfRuleRangeInp").value, sheet);
      const v1 = document.getElementById("cfRuleVal1Inp").value.trim();
      const v2 = document.getElementById("cfRuleVal2Inp").value.trim();
      const bg = document.getElementById("cfRuleBgInp").value;
      const color = document.getElementById("cfRuleFgInp").value;
      closeDynamicOverlay();
      addWbCfRule(sec, sheet, {
        type: t,
        range,
        v1,
        v2,
        bg,
        color,
        barColor: bg,
        scaleId: scaleSel ? scaleSel.value : "gyr",
        iconSet: iconSel ? iconSel.value : "traffic",
      });
      showToast(`🎨 Added Conditional Formatting rule (${describeCfRule({ type: t, v1, v2, barColor: bg, scaleId: scaleSel && scaleSel.value, iconSet: iconSel && iconSel.value })})`);
    });
  }

  function openCfManageRulesModal(sec, sheet) {
    const rules = (sheet && Array.isArray(sheet.cfRules)) ? sheet.cfRules : [];
    const listHTML = rules.length
      ? rules.map((r) => `
          <div class="wb-cf-rule-row">
            <div>
              <strong>${escapeHtml(describeCfRule(r))}</strong>
              <div style="font-size:11px;color:#64748b;">Range: <code>${escapeHtml(formatCoordsToRangeStr(r.range))}</code></div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <span class="wb-cf-rule-preview" style="background:${escapeHtml(r.bg || "#e2e8f0")};color:${escapeHtml(r.color || "#0f172a")};">Aa</span>
              <button type="button" class="btn btn-secondary btn-sm" data-cf-del="${escapeHtml(r.id)}" style="color:#dc2626;">🗑 Delete</button>
            </div>
          </div>
        `).join("")
      : `<p style="font-size:12.5px;color:#64748b;padding:12px 0;">No conditional formatting rules on "${escapeHtml(sheet.name)}" yet. Click <strong>+ New Rule</strong> to add any custom rule!</p>`;
    openExcelToolModal(
      `Manage Rules — ${sheet.name}`,
      "Add, view, or delete any Conditional Formatting rule on this worksheet tab",
      `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong style="font-size:12px;">${rules.length} active rule(s)</strong>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-primary btn-sm" id="cfMgrNewBtn">+ New Rule</button>
            ${rules.length ? `<button type="button" class="btn btn-secondary btn-sm" id="cfMgrClearAllBtn" style="color:#dc2626;">Clear All</button>` : ""}
          </div>
        </div>
        <div style="max-height:300px;overflow-y:auto;">${listHTML}</div>
      `
    );
    document.getElementById("cfMgrNewBtn").addEventListener("click", () => openCfRuleEditorModal(sec, sheet, "gt"));
    const clrAll = document.getElementById("cfMgrClearAllBtn");
    if (clrAll) clrAll.addEventListener("click", () => {
      sheet.cfRules = [];
      commitActiveSubSheet(sec);
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
      closeDynamicOverlay();
      renderPreservingTableScroll(null);
      showToast("Cleared all Conditional Formatting rules");
    });
    document.querySelectorAll("[data-cf-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        sheet.cfRules = sheet.cfRules.filter((r) => r.id !== btn.dataset.cfDel);
        commitActiveSubSheet(sec);
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        openCfManageRulesModal(sec, sheet);
        renderPreservingTableScroll(null);
      });
    });
  }

  function openO365ConditionalFormattingMenu(anchorEl, sec) {
    const isWb = isWorkbookSheet(sec);
    const sheet = isWb ? getActiveWbSheet(sec) : null;
    const rng = isWb ? wbNormalizedRange() : null;
    const selRangeObj = isWb
      ? ((rng.rs === rng.re && rng.cs === rng.ce)
          ? { r1: 0, c1: rng.cs, r2: Math.min(25, (sheet.rowCount || 30) - 1), c2: rng.ce }
          : { r1: rng.rs, c1: rng.cs, r2: rng.re, c2: rng.ce })
      : null;

    const scaleTiles = O365_COLOR_SCALES.map((sc) => `
      <button type="button" class="o365-cs-scale-tile" data-cf-scale="${sc.id}" title="${sc.label}">
        <span style="background:${sc.high};"></span>
        <span style="background:${sc.mid};"></span>
        <span style="background:${sc.low};"></span>
      </button>
    `).join("");

    const dataBarItems = O365_DATA_BAR_COLORS.map((db) => `
      <button type="button" class="o365-cf-row" data-cf-bar="${db.color}">
        <span class="cf-ico" style="color:${db.color};">▮</span><span class="cf-lbl">${db.label}</span>
      </button>
    `).join("");

    const pop = showO365Popover(
      anchorEl,
      `
        <div class="o365-cf-title">Conditional Formatting</div>
        <div class="o365-cf-item-wrap">
          <button type="button" class="o365-cf-row"><span class="cf-ico">📊</span><span class="cf-lbl">Highlight Cell Rules</span><span class="cf-chev">›</span></button>
          <div class="o365-cf-sub">
            <button type="button" class="o365-cf-row" data-cf-open="gt"><span class="cf-lbl">Greater Than...</span></button>
            <button type="button" class="o365-cf-row" data-cf-open="lt"><span class="cf-lbl">Less Than...</span></button>
            <button type="button" class="o365-cf-row" data-cf-open="between"><span class="cf-lbl">Between...</span></button>
            <button type="button" class="o365-cf-row" data-cf-open="eq"><span class="cf-lbl">Equal To...</span></button>
            <button type="button" class="o365-cf-row" data-cf-open="contains"><span class="cf-lbl">Text that Contains...</span></button>
            <button type="button" class="o365-cf-row" data-cf-quick="duplicate"><span class="cf-lbl">Duplicate Values</span></button>
          </div>
        </div>
        <div class="o365-cf-item-wrap">
          <button type="button" class="o365-cf-row"><span class="cf-ico">↕️</span><span class="cf-lbl">Top/Bottom Rules</span><span class="cf-chev">›</span></button>
          <div class="o365-cf-sub">
            <button type="button" class="o365-cf-row" data-cf-quick="topN"><span class="cf-lbl">Top 10 Items</span></button>
            <button type="button" class="o365-cf-row" data-cf-quick="bottomN"><span class="cf-lbl">Bottom 10 Items</span></button>
            <button type="button" class="o365-cf-row" data-cf-quick="aboveAvg"><span class="cf-lbl">Above Average</span></button>
            <button type="button" class="o365-cf-row" data-cf-quick="belowAvg"><span class="cf-lbl">Below Average</span></button>
          </div>
        </div>
        <div class="o365-cf-item-wrap">
          <button type="button" class="o365-cf-row"><span class="cf-ico">📶</span><span class="cf-lbl">Data Bars</span><span class="cf-chev">›</span></button>
          <div class="o365-cf-sub">${dataBarItems}</div>
        </div>
        <div class="o365-cf-item-wrap">
          <button type="button" class="o365-cf-row"><span class="cf-ico">🎨</span><span class="cf-lbl">Colour Scales</span><span class="cf-chev">›</span></button>
          <div class="o365-cf-sub"><div class="o365-cs-scale-grid">${scaleTiles}</div></div>
        </div>
        <div class="o365-cf-item-wrap">
          <button type="button" class="o365-cf-row"><span class="cf-ico">🔺</span><span class="cf-lbl">Icon Sets</span><span class="cf-chev">›</span></button>
          <div class="o365-cf-sub">
            <button type="button" class="o365-cf-row" data-cf-icon="traffic"><span class="cf-lbl">🟢 🟡 🔴 Traffic Lights</span></button>
            <button type="button" class="o365-cf-row" data-cf-icon="arrows"><span class="cf-lbl">⬆️ ➡️ ⬇️ Arrows</span></button>
            <button type="button" class="o365-cf-row" data-cf-icon="checks"><span class="cf-lbl">✅ ⚠️ ❌ Indicators</span></button>
            <button type="button" class="o365-cf-row" data-cf-icon="stars"><span class="cf-lbl">★ ◐ ☆ Stars</span></button>
          </div>
        </div>
        <div class="o365-cf-sep"></div>
        <button type="button" class="o365-cf-row" data-cf-open="gt"><span class="cf-ico">➕</span><span class="cf-lbl">New Rule</span></button>
        <div class="o365-cf-item-wrap">
          <button type="button" class="o365-cf-row"><span class="cf-ico">🧹</span><span class="cf-lbl">Clear Rules</span><span class="cf-chev">›</span></button>
          <div class="o365-cf-sub">
            <button type="button" class="o365-cf-row" data-cf-clear="sel"><span class="cf-lbl">Clear from Selected Cells</span></button>
            <button type="button" class="o365-cf-row" data-cf-clear="all"><span class="cf-lbl">Clear from Entire Sheet</span></button>
          </div>
        </div>
        <button type="button" class="o365-cf-row" data-cf-manage="1"><span class="cf-ico">⚙️</span><span class="cf-lbl">Manage Rules</span></button>
      `,
      "o365-cf-pop"
    );
    if (!pop) return;

    // Flip submenus left if popover is near right edge of viewport
    const popRect = pop.getBoundingClientRect();
    if (popRect.right + 210 > window.innerWidth) {
      pop.querySelectorAll(".o365-cf-item-wrap").forEach((w) => w.classList.add("flip-left"));
    }

    const ensureWbOnly = () => {
      if (isWb) return true;
      const next = !getSheetStyle(sec).condFmt;
      updateSheetViewSetting(sec, (st) => { st.condFmt = next; }, next ? "🎨 Accounting Conditional Formatting ON (Due = Red, Paid = Green)" : "Conditional Formatting OFF");
      return false;
    };

    pop.querySelectorAll("[data-cf-open]").forEach((btn) => btn.addEventListener("click", () => {
      const t = btn.dataset.cfOpen; closeO365Popover();
      if (!ensureWbOnly()) return;
      openCfRuleEditorModal(sec, sheet, t);
    }));
    pop.querySelectorAll("[data-cf-quick]").forEach((btn) => btn.addEventListener("click", () => {
      const t = btn.dataset.cfQuick; closeO365Popover();
      if (!ensureWbOnly()) return;
      addWbCfRule(sec, sheet, { type: t, range: selRangeObj, v1: "10", bg: t === "duplicate" ? "#fecaca" : "#bbf7d0", color: t === "duplicate" ? "#991b1b" : "#166534" });
      showToast(`🎨 Applied ${describeCfRule({ type: t, v1: "10" })}`);
    }));
    pop.querySelectorAll("[data-cf-bar]").forEach((btn) => btn.addEventListener("click", () => {
      const barColor = btn.dataset.cfBar; closeO365Popover();
      if (!ensureWbOnly()) return;
      addWbCfRule(sec, sheet, { type: "dataBar", range: selRangeObj, barColor, bg: barColor, color: "#0f172a" });
      showToast("📶 Added Data Bar conditional formatting");
    }));
    pop.querySelectorAll("[data-cf-scale]").forEach((btn) => btn.addEventListener("click", () => {
      const scaleId = btn.dataset.cfScale; closeO365Popover();
      if (!ensureWbOnly()) return;
      addWbCfRule(sec, sheet, { type: "colorScale", range: selRangeObj, scaleId, bg: "#63be7b", color: "#0f172a" });
      showToast("🎨 Applied Colour Scale");
    }));
    pop.querySelectorAll("[data-cf-icon]").forEach((btn) => btn.addEventListener("click", () => {
      const iconSet = btn.dataset.cfIcon; closeO365Popover();
      if (!ensureWbOnly()) return;
      addWbCfRule(sec, sheet, { type: "iconSet", range: selRangeObj, iconSet, bg: "#f8fafc", color: "#0f172a" });
      showToast(`🔺 Applied Icon Set (${iconSet})`);
    }));
    pop.querySelectorAll("[data-cf-clear]").forEach((btn) => btn.addEventListener("click", () => {
      const mode = btn.dataset.cfClear; closeO365Popover();
      if (!isWb) { updateSheetViewSetting(sec, (st) => { st.condFmt = false; }, "Cleared Conditional Formatting"); return; }
      if (mode === "all") sheet.cfRules = [];
      else sheet.cfRules = (sheet.cfRules || []).filter((r) => (r.range.r2 < selRangeObj.r1 || r.range.r1 > selRangeObj.r2 || r.range.c2 < selRangeObj.c1 || r.range.c1 > selRangeObj.c2));
      commitActiveSubSheet(sec); saveJSON(STORAGE_KEY_SECTIONS, state.sections); syncWorkspaceToCloud(); renderPreservingTableScroll(null);
      showToast("🧹 Cleared Conditional Formatting rules");
    }));
    const mgrBtn = pop.querySelector("[data-cf-manage]");
    if (mgrBtn) mgrBtn.addEventListener("click", () => {
      closeO365Popover();
      if (!ensureWbOnly()) return;
      openCfManageRulesModal(sec, sheet);
    });
  }

  // 3. Freeze Panes Dropdown Menu (Exact Microsoft 365 Web Excel options)
  function openO365FreezePanesMenu(anchorEl, sec) {
    const isWb = isWorkbookSheet(sec);
    const st = getSheetStyle(sec);
    const activeRowNum = isWb ? (wbSel.r1 + 1) : 1;
    const activeColLetter = isWb ? colIndexToLetter(wbSel.c1) : "A";
    const isFrozen = isWb ? (st.wbFreezeRows > 0 || st.wbFreezeCols > 0) : (st.freezeHeader || st.freezeCols > 0);
    const pop = showO365Popover(
      anchorEl,
      `
        <button type="button" class="o365-cf-row" data-fz-act="selection"><span class="cf-ico">🧊</span><span class="cf-lbl">Freeze at selection</span></button>
        <div class="o365-cf-sep"></div>
        <button type="button" class="o365-cf-row" data-fz-act="top-row"><span class="cf-ico">▔</span><span class="cf-lbl">Top Row</span></button>
        <button type="button" class="o365-cf-row o365-fz-sub-row" data-fz-act="up-to-row"><span class="cf-lbl">Up to Row ${activeRowNum}</span></button>
        <div class="o365-cf-sep"></div>
        <button type="button" class="o365-cf-row" data-fz-act="first-col"><span class="cf-ico">▏</span><span class="cf-lbl">First Column</span></button>
        <button type="button" class="o365-cf-row o365-fz-sub-row" data-fz-act="up-to-col"><span class="cf-lbl">Up to Column ${activeColLetter}</span></button>
        ${isFrozen ? `<div class="o365-cf-sep"></div><button type="button" class="o365-cf-row" data-fz-act="unfreeze"><span class="cf-ico">🔓</span><span class="cf-lbl">Unfreeze Panes</span></button>` : ""}
      `,
      "o365-freeze-pop"
    );
    if (!pop) return;
    pop.querySelectorAll("[data-fz-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = btn.dataset.fzAct;
        closeO365Popover();
        if (isWb) {
          if (act === "selection") updateSheetViewSetting(sec, (s) => { s.wbFreezeRows = wbSel.r1; s.wbFreezeCols = wbSel.c1; }, `❄️ Frozen at ${colIndexToLetter(wbSel.c1)}${wbSel.r1 + 1}`);
          else if (act === "top-row") updateSheetViewSetting(sec, (s) => { s.wbFreezeRows = 1; }, "❄️ Top Row frozen");
          else if (act === "up-to-row") updateSheetViewSetting(sec, (s) => { s.wbFreezeRows = wbSel.r1 + 1; }, `❄️ Frozen up to Row ${wbSel.r1 + 1}`);
          else if (act === "first-col") updateSheetViewSetting(sec, (s) => { s.wbFreezeCols = 1; }, "❄️ First Column frozen");
          else if (act === "up-to-col") updateSheetViewSetting(sec, (s) => { s.wbFreezeCols = wbSel.c1 + 1; }, `❄️ Frozen up to Column ${colIndexToLetter(wbSel.c1)}`);
          else if (act === "unfreeze") updateSheetViewSetting(sec, (s) => { s.wbFreezeRows = 0; s.wbFreezeCols = 0; }, "🔓 All panes unfrozen");
        } else {
          if (act === "top-row" || act === "up-to-row") updateSheetViewSetting(sec, (s) => { s.freezeHeader = true; }, "❄️ Top Header frozen");
          else if (act === "first-col") updateSheetViewSetting(sec, (s) => { s.freezeCols = 1; }, "❄️ First Column frozen");
          else if (act === "up-to-col" || act === "selection") updateSheetViewSetting(sec, (s) => { s.freezeHeader = true; s.freezeCols = Math.max(1, s.freezeCols || 1); }, "❄️ Panes frozen");
          else if (act === "unfreeze") updateSheetViewSetting(sec, (s) => { s.freezeHeader = false; s.freezeCols = 0; }, "🔓 All panes unfrozen");
        }
      });
    });
  }

  // 4. Focus Cell Toggle + Theme/Standard Colour Matrix Picker
  const O365_THEME_COLOR_MATRIX = [
    ["#ffffff","#000000","#eeece1","#1f497d","#4f81bd","#c0504d","#9bbb59","#8064a2","#4bacc6","#f79646"],
    ["#f2f2f2","#7f7f7f","#ddd9c3","#c6d9f0","#dbe5f1","#f2dcdb","#ebf1dd","#e5e0ec","#dbeef3","#fdeada"],
    ["#d8d8d8","#595959","#c4bd97","#8db3e2","#b8cce4","#e5b9b7","#d7e3bc","#ccc1d9","#b7dde8","#fbd5b5"],
    ["#bfbfbf","#3f3f3f","#938953","#548dd4","#95b3d7","#d99694","#c3d69b","#b2a2c7","#92cddc","#fac08f"],
    ["#a5a5a5","#262626","#494429","#17365d","#366092","#953734","#76923c","#5f497a","#31859b","#e36c09"],
    ["#7f7f7f","#0c0c0c","#1d1b10","#0f243e","#244061","#632423","#4f6128","#3f3151","#205867","#974806"],
  ];
  const O365_STD_COLORS = ["#c00000","#ff0000","#ffc000","#ffff00","#92d050","#00b050","#00b0f0","#0070c0","#002060","#7030a0"];

  function openO365FocusCellMenu(anchorEl, sec) {
    const st = getSheetStyle(sec);
    const curColor = st.focusColor || "#d9ead3";
    const recent = Array.isArray(st.recentFocusColors) && st.recentFocusColors.length ? st.recentFocusColors : ["#d9ead3", "#fff200"];
    const dots = (arr) => arr.map((hex) => `<button type="button" class="o365-color-dot${curColor.toLowerCase() === hex.toLowerCase() ? " active" : ""}" data-focus-hex="${hex}" style="background:${hex};" title="${hex}"></button>`).join("");
    const pop = showO365Popover(
      anchorEl,
      `
        <button type="button" class="o365-cf-row" id="focusToggleMenuBtn">
          <span class="cf-ico">${st.focusCell ? "☑" : "☐"}</span>
          <span class="cf-lbl"><strong>Focus Cell</strong></span>
        </button>
        <div class="o365-cf-sep"></div>
        <div class="o365-cp-label">Theme Colours</div>
        <div class="o365-color-matrix">${O365_THEME_COLOR_MATRIX.flat().map((hex) => `<button type="button" class="o365-color-dot${curColor.toLowerCase() === hex.toLowerCase() ? " active" : ""}" data-focus-hex="${hex}" style="background:${hex};" title="${hex}"></button>`).join("")}</div>
        <div class="o365-cp-label">Standard Colours</div>
        <div class="o365-color-matrix">${dots(O365_STD_COLORS)}</div>
        <div class="o365-cp-label">Recent Colours</div>
        <div style="display:flex;align-items:center;gap:5px;padding:3px 2px;">
          ${dots(recent.slice(0, 8))}
          <input type="color" id="focusCustomColorInp" value="${escapeHtml(curColor)}" title="Custom Focus Colour" style="width:24px;height:20px;border:none;padding:0;cursor:pointer;background:transparent;" />
        </div>
      `,
      "o365-cf-pop"
    );
    if (!pop) return;
    const applyFocusHex = (hex) => {
      closeO365Popover();
      updateSheetViewSetting(sec, (s) => {
        s.focusCell = true;
        s.focusColor = hex;
        const prevRec = Array.isArray(s.recentFocusColors) ? s.recentFocusColors : [];
        s.recentFocusColors = [hex, ...prevRec.filter((x) => x.toLowerCase() !== hex.toLowerCase())].slice(0, 6);
      }, `╋ Focus Cell ON (${hex})`);
    };
    pop.querySelector("#focusToggleMenuBtn").addEventListener("click", () => {
      closeO365Popover();
      const next = !getSheetStyle(sec).focusCell;
      updateSheetViewSetting(sec, (s) => { s.focusCell = next; }, next ? "╋ Focus Cell ON" : "Focus Cell OFF");
    });
    pop.querySelectorAll("[data-focus-hex]").forEach((b) => b.addEventListener("click", () => applyFocusHex(b.dataset.focusHex)));
    const customInp = pop.querySelector("#focusCustomColorInp");
    if (customInp) customInp.addEventListener("change", (e) => applyFocusHex(e.target.value));
  }

  function openO365CellColorMenu(anchorEl, sec, mode) {
    const isFill = mode === "fill";
    const st = getSheetStyle(sec);
    const curColor = isFill ? (st.lastFillColor || "#fff200") : (st.lastTextColor || "#000000");
    const recList = isFill
      ? (Array.isArray(st.recentFillColors) && st.recentFillColors.length ? st.recentFillColors : ["#4f81bd", "#9bbb59"])
      : (Array.isArray(st.recentTextColors) && st.recentTextColors.length ? st.recentTextColors : ["#dc2626", "#1f497d"]);
    const dots = (arr) => arr.map((hex) => `<button type="button" class="o365-color-dot${curColor.toLowerCase() === hex.toLowerCase() ? " active" : ""}" data-cell-hex="${hex}" style="background:${hex};" title="${hex}"></button>`).join("");
    const pop = showO365Popover(
      anchorEl,
      `
        <div class="o365-cp-label" style="margin-top:0;">Theme Colours</div>
        <div class="o365-color-matrix">${O365_THEME_COLOR_MATRIX.flat().map((hex) => `<button type="button" class="o365-color-dot${curColor.toLowerCase() === hex.toLowerCase() ? " active" : ""}" data-cell-hex="${hex}" style="background:${hex};" title="${hex}"></button>`).join("")}</div>
        <div class="o365-cp-label">Standard Colours</div>
        <div class="o365-color-matrix">${dots(O365_STD_COLORS)}</div>
        <div class="o365-cp-label">Recent Colours</div>
        <div style="display:flex;align-items:center;gap:5px;padding:3px 2px 6px;">${dots(recList.slice(0, 8))}</div>
        <div class="o365-cf-sep"></div>
        <button type="button" class="o365-cf-row" id="cellColorClearBtn">
          <span class="cf-ico" style="color:#dc2626;">⊘</span>
          <span class="cf-lbl">${isFill ? "No Fill" : "Automatic"}</span>
        </button>
        ${isFill ? `
          <div class="o365-cf-sep"></div>
          <button type="button" class="o365-cf-row" id="cellColorHighlightWhenBtn">
            <span class="cf-ico">📊</span>
            <span class="cf-lbl">Highlight when...</span>
          </button>
        ` : ""}
        <div class="o365-cf-sep"></div>
        <label class="o365-cf-row" style="cursor:pointer;">
          <span class="cf-ico">🎨</span>
          <span class="cf-lbl">More Colours...</span>
          <input type="color" id="cellColorMoreInput" value="${escapeHtml(curColor)}" style="width:22px;height:20px;border:none;padding:0;background:transparent;cursor:pointer;" />
        </label>
      `,
      "o365-cf-pop"
    );
    if (!pop) return;

    const applyHex = (hex) => {
      closeO365Popover();
      const s = getSheetStyle(sec);
      if (isFill) {
        s.lastFillColor = hex;
        const prev = Array.isArray(s.recentFillColors) ? s.recentFillColors : [];
        s.recentFillColors = [hex, ...prev.filter((x) => x.toLowerCase() !== hex.toLowerCase())].slice(0, 8);
        applyExcelFormatChange(sec, (p) => ({ ...p, bg: hex }));
      } else {
        s.lastTextColor = hex;
        const prev = Array.isArray(s.recentTextColors) ? s.recentTextColors : [];
        s.recentTextColors = [hex, ...prev.filter((x) => x.toLowerCase() !== hex.toLowerCase())].slice(0, 8);
        applyExcelFormatChange(sec, (p) => ({ ...p, color: hex }));
      }
    };

    pop.querySelectorAll("[data-cell-hex]").forEach((b) => b.addEventListener("click", () => applyHex(b.dataset.cellHex)));
    pop.querySelector("#cellColorClearBtn").addEventListener("click", () => {
      closeO365Popover();
      applyExcelFormatChange(sec, (p) => {
        const next = { ...p };
        if (isFill) delete next.bg; else delete next.color;
        return next;
      });
    });
    const hw = pop.querySelector("#cellColorHighlightWhenBtn");
    if (hw) hw.addEventListener("click", () => {
      closeO365Popover();
      if (isWorkbookSheet(sec)) openCfRuleEditorModal(sec, getActiveWbSheet(sec), "gt");
      else openO365ConditionalFormattingMenu(document.getElementById("ribbonCondFmtBtn") || anchorEl, sec);
    });
    const more = pop.querySelector("#cellColorMoreInput");
    if (more) more.addEventListener("change", (e) => applyHex(e.target.value));
  }

  // 5. All-Sheets List & Tab Color Popover + Workbook Statistics Modal + Zoom Preset Menu
  const WB_TAB_COLORS = ["#16a34a", "#f59e0b", "#ef4444", "#2563eb", "#7c3aed", "#0891b2", "#ec4899", "#fb923c", "#64748b", ""];

  function openWbAllTabsPopover(anchorEl, sec) {
    const wb = sec.workbookData;
    const ro = isViewerMode();
    if (!wb || !Array.isArray(wb.sheets)) return;
    const rows = wb.sheets.map((s) => `
      <div style="padding:5px 6px;border-bottom:1px solid #e2e8f0;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
          <button type="button" class="o365-cf-row" data-jump-tab="${escapeHtml(s.id)}" style="padding:3px 4px;font-weight:${s.id === wb.activeSheetId ? "800" : "600"};">
            <span style="width:12px;height:12px;border-radius:3px;background:${escapeHtml(s.tabColor || "#cbd5e1")};display:inline-block;flex-shrink:0;"></span>
            <span class="cf-lbl">${escapeHtml(s.name)}</span>
          </button>
          ${ro ? "" : `<button type="button" class="btn-xs-sheet" data-ren-tab="${escapeHtml(s.id)}" title="Rename">✎</button>`}
        </div>
        ${ro ? "" : `<div class="wb-tab-color-dots">${WB_TAB_COLORS.map((c) => `<button type="button" class="wb-tab-color-dot" data-col-tab="${escapeHtml(s.id)}" data-col-val="${c}" style="background:${c || "#f8fafc"};" title="${c || "Clear color"}"></button>`).join("")}</div>`}
      </div>
    `).join("");
    const pop = showO365Popover(anchorEl, `<div class="o365-cf-title">All Sheets (${wb.sheets.length})</div><div style="max-height:320px;overflow-y:auto;">${rows}</div>`, "o365-cf-pop");
    if (!pop) return;
    pop.querySelectorAll("[data-jump-tab]").forEach((b) => b.addEventListener("click", () => {
      wb.activeSheetId = b.dataset.jumpTab;
      wbSel.r1 = wbSel.r2 = 0; wbSel.c1 = wbSel.c2 = 0;
      closeO365Popover();
      commitActiveSubSheet(sec); saveJSON(STORAGE_KEY_SECTIONS, state.sections); render();
    }));
    pop.querySelectorAll("[data-ren-tab]").forEach((b) => b.addEventListener("click", () => {
      const target = wb.sheets.find((s) => s.id === b.dataset.renTab);
      if (!target) return;
      const n = prompt("Rename sheet tab:", target.name);
      if (!n || !n.trim()) return;
      target.name = n.trim().slice(0, 32);
      closeO365Popover(); commitActiveSubSheet(sec); saveJSON(STORAGE_KEY_SECTIONS, state.sections); syncWorkspaceToCloud(); render();
    }));
    pop.querySelectorAll("[data-col-tab]").forEach((b) => b.addEventListener("click", () => {
      const target = wb.sheets.find((s) => s.id === b.dataset.colTab);
      if (!target) return;
      if (b.dataset.colVal) target.tabColor = b.dataset.colVal;
      else delete target.tabColor;
      closeO365Popover(); commitActiveSubSheet(sec); saveJSON(STORAGE_KEY_SECTIONS, state.sections); syncWorkspaceToCloud(); render();
    }));
  }

  function openWbStatsModal(sec) {
    const wb = sec.workbookData;
    const sheet = getActiveWbSheet(sec);
    if (!wb || !sheet) return;
    const cellEntries = Object.values(sheet.cells || {});
    const nonEmpty = cellEntries.filter((c) => c && ((c.v !== "" && c.v != null) || c.f)).length;
    const formulas = cellEntries.filter((c) => c && c.f).length;
    const totalAllCells = wb.sheets.reduce((sum, s) => sum + Object.keys(s.cells || {}).length, 0);
    const totalAllFormulas = wb.sheets.reduce((sum, s) => sum + Object.values(s.cells || {}).filter((c) => c && c.f).length, 0);
    openExcelToolModal(
      "Workbook Statistics",
      `Summary for "${wb.fileName || sec.label}"`,
      `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:12.5px;">
          <div style="padding:10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;">
            <strong style="display:block;margin-bottom:6px;">Current Sheet (${escapeHtml(sheet.name)})</strong>
            <div>Dimensions: <b>${sheet.rowCount} × ${sheet.colCount}</b></div>
            <div>Non-empty cells: <b>${nonEmpty}</b></div>
            <div>Formulas: <b>${formulas}</b></div>
            <div>Merged areas: <b>${(sheet.merges || []).length}</b></div>
            <div>CF Rules: <b>${(sheet.cfRules || []).length}</b></div>
          </div>
          <div style="padding:10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;">
            <strong style="display:block;margin-bottom:6px;">Entire Workbook</strong>
            <div>Total Sheets / Tabs: <b>${wb.sheets.length}</b></div>
            <div>Total Stored Cells: <b>${totalAllCells}</b></div>
            <div>Total Live Formulas: <b>${totalAllFormulas}</b></div>
          </div>
        </div>
      `
    );
  }

  function openWbZoomPresetMenu(anchorEl, sec) {
    const presets = [50, 75, 85, 100, 125, 150, 200];
    const cur = Number(getSheetStyle(sec).zoom) || 100;
    const pop = showO365Popover(
      anchorEl,
      presets.map((z) => `<button type="button" class="o365-cf-row" data-zoom-pick="${z}"><span class="cf-ico">${cur === z ? "●" : ""}</span><span class="cf-lbl"><strong>${z}%</strong></span></button>`).join(""),
      "o365-freeze-pop"
    );
    if (!pop) return;
    pop.querySelectorAll("[data-zoom-pick]").forEach((b) => b.addEventListener("click", () => {
      const z = Number(b.dataset.zoomPick);
      closeO365Popover();
      updateSheetViewSetting(sec, (s) => { s.zoom = z; });
    }));
  }

  function bindWorkbookEvents(sec) {
    const tbl = document.getElementById("activeExcelTable");
    const sheet = getActiveWbSheet(sec);
    if (!tbl || !sheet) return;
    const ro = isViewerMode();
    if (!sheet.cells) sheet.cells = {};
    if (!Array.isArray(sheet.merges)) sheet.merges = [];
    if (!sheet.colWidths) sheet.colWidths = {};
    if (!sheet.rowHeights) sheet.rowHeights = {};

    const wb = sec.workbookData;
    const maxR = Math.max(1, Number(sheet.rowCount) || 30) - 1;
    const maxC = Math.max(1, Number(sheet.colCount) || 15) - 1;
    wbSel.r1 = Math.max(0, Math.min(maxR, wbSel.r1));
    wbSel.c1 = Math.max(0, Math.min(maxC, wbSel.c1));
    wbSel.r2 = Math.max(0, Math.min(maxR, wbSel.r2));
    wbSel.c2 = Math.max(0, Math.min(maxC, wbSel.c2));

    const refreshWbUI = () => {
      const rng = wbNormalizedRange();
      const stNow = getSheetStyle(sec);
      const focusOn = Boolean(stNow.focusCell);
      tbl.querySelectorAll("td.wb-cell").forEach((td) => {
        const r = Number(td.dataset.wbR);
        const c = Number(td.dataset.wbC);
        const rs = Number(td.getAttribute("rowspan")) || 1;
        const cs = Number(td.getAttribute("colspan")) || 1;
        const isPrimary = wbSel.r1 >= r && wbSel.r1 < r + rs && wbSel.c1 >= c && wbSel.c1 < c + cs;
        const overlaps = !(r + rs - 1 < rng.rs || r > rng.re || c + cs - 1 < rng.cs || c > rng.ce);
        td.classList.toggle("wb-selected", isPrimary);
        td.classList.toggle("wb-in-range", !isPrimary && overlaps);
        td.classList.toggle("wb-focus-axis", focusOn && (r === wbSel.r1 || c === wbSel.c1));
        td.classList.toggle("wb-focus-cross", focusOn && isPrimary);
      });
      tbl.querySelectorAll("[data-wb-colhdr]").forEach((th) => {
        const c = Number(th.dataset.wbColhdr);
        th.classList.toggle("col-selected", c >= rng.cs && c <= rng.ce);
      });
      tbl.querySelectorAll("[data-wb-rowhdr]").forEach((td) => {
        const r = Number(td.dataset.wbRowhdr);
        td.classList.toggle("row-selected", r >= rng.rs && r <= rng.re);
      });
      const nameBox = document.getElementById("excelNameBox");
      if (nameBox) {
        const a1 = `${colIndexToLetter(wbSel.c1)}${wbSel.r1 + 1}`;
        nameBox.textContent = (rng.rs === rng.re && rng.cs === rng.ce)
          ? a1
          : `${colIndexToLetter(rng.cs)}${rng.rs + 1}:${colIndexToLetter(rng.ce)}${rng.re + 1}`;
      }
      const fx = document.getElementById("excelFormulaInput");
      if (fx && document.activeElement !== fx) {
        const cell = sheet.cells[`${wbSel.r1},${wbSel.c1}`];
        fx.value = cell ? (cell.f ? cell.f : (cell.v != null ? String(cell.v) : "")) : "";
      }
      // Live selection statistics in sticky bottom status bar
      const statsEl = document.getElementById("wbLiveSelStats");
      if (statsEl) {
        const nums = [];
        let nonEmpty = 0;
        const limit = 2500;
        let checked = 0;
        for (let r = rng.rs; r <= rng.re && checked < limit; r++) {
          for (let c = rng.cs; c <= rng.ce && checked < limit; c++, checked++) {
            const v = wbEvalCell(sheet, r, c);
            if (v !== "" && v != null) {
              nonEmpty++;
              const n = Number(String(v).replace(/,/g, ""));
              if (Number.isFinite(n) && String(v).match(/\d/)) nums.push(n);
            }
          }
        }
        if (nums.length >= 2) {
          const sum = nums.reduce((a, b) => a + b, 0);
          statsEl.textContent = `Average: ${(sum / nums.length).toLocaleString("en-US", { maximumFractionDigits: 2 })}  •  Count: ${nonEmpty}  •  Sum: ${sum.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
        } else if (nonEmpty > 1) {
          statsEl.textContent = `Count: ${nonEmpty}`;
        } else {
          statsEl.textContent = "";
        }
      }
      const delColsBtn = document.getElementById("ribbonDelColsBtn");
      if (delColsBtn) delColsBtn.disabled = ro;
      const delRowsBtn = document.getElementById("ribbonDelRowsBtn");
      if (delRowsBtn) delRowsBtn.disabled = ro;
    };

    const startCellEdit = (td, initialChar) => {
      if (ro || !td || td.querySelector(".wb-cell-editor")) return;
      const r = Number(td.dataset.wbR);
      const c = Number(td.dataset.wbC);
      const key = `${r},${c}`;
      const cell = sheet.cells[key];
      const existing = cell ? (cell.f ? cell.f : (cell.v != null ? String(cell.v) : "")) : "";
      const inp = document.createElement("input");
      inp.type = "text";
      inp.className = "wb-cell-editor";
      inp.value = initialChar !== undefined ? initialChar : existing;
      td.style.position = "relative";
      td.appendChild(inp);
      inp.focus();
      if (initialChar === undefined) inp.select();
      let done = false;
      const finish = (commit, moveRow, moveCol) => {
        if (done) return;
        done = true;
        const val = inp.value;
        inp.remove();
        if (commit && val !== existing) {
          wbSetCellFormula(sec, sheet, r, c, val);
        }
        if (moveRow || moveCol) {
          wbSel.r1 = wbSel.r2 = Math.max(0, Math.min(maxR, r + (moveRow || 0)));
          wbSel.c1 = wbSel.c2 = Math.max(0, Math.min(maxC, c + (moveCol || 0)));
        }
        renderPreservingTableScroll(null);
      };
      inp.addEventListener("keydown", (e) => {
        e.stopPropagation();
        if (e.key === "Enter") { e.preventDefault(); finish(true, e.shiftKey ? -1 : 1, 0); }
        else if (e.key === "Tab") { e.preventDefault(); finish(true, 0, e.shiftKey ? -1 : 1); }
        else if (e.key === "Escape") { e.preventDefault(); finish(false, 0, 0); }
      });
      inp.addEventListener("blur", () => finish(true, 0, 0));
    };

    const wbClearRange = () => {
      if (ro) return;
      const rng = wbNormalizedRange();
      for (let r = rng.rs; r <= rng.re; r++) {
        for (let c = rng.cs; c <= rng.ce; c++) {
          const k = `${r},${c}`;
          if (sheet.cells[k]) {
            delete sheet.cells[k].f;
            sheet.cells[k].v = "";
          }
        }
      }
      commitActiveSubSheet(sec);
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
      renderPreservingTableScroll(null);
      showToast("Cleared cell contents");
    };

    const wbCopyRange = (isCut) => {
      const rng = wbNormalizedRange();
      const lines = [];
      for (let r = rng.rs; r <= rng.re; r++) {
        const cols = [];
        for (let c = rng.cs; c <= rng.ce; c++) {
          const cell = sheet.cells[`${r},${c}`];
          cols.push(cell ? (cell.f || (cell.v != null ? String(cell.v) : "")) : "");
        }
        lines.push(cols.join("\t"));
      }
      const txt = lines.join("\n");
      excelClip.text = txt;
      excelClip.isCut = Boolean(isCut);
      excelClip.wbSrc = isCut ? { rs: rng.rs, re: rng.re, cs: rng.cs, ce: rng.ce } : null;
      copyToClipboard(txt, `${isCut ? "✂ Cut" : "📋 Copied"} ${colIndexToLetter(rng.cs)}${rng.rs + 1}`);
    };

    const wbPasteRange = async () => {
      if (ro) return;
      let txt = excelClip.text;
      if (!txt && navigator.clipboard && navigator.clipboard.readText) {
        try { txt = await navigator.clipboard.readText(); } catch (_) {}
      }
      if (!txt) { showToast("Nothing copied yet"); return; }
      const rows = txt.split(/\r?\n/);
      rows.forEach((line, dr) => {
        const parts = line.split("\t");
        parts.forEach((val, dc) => {
          const rr = wbSel.r1 + dr;
          const cc = wbSel.c1 + dc;
          if (rr >= sheet.rowCount) sheet.rowCount = rr + 1;
          if (cc >= sheet.colCount) sheet.colCount = cc + 1;
          const k = `${rr},${cc}`;
          const prev = sheet.cells[k] || {};
          if (val.startsWith("=")) { prev.f = val; delete prev.v; }
          else { delete prev.f; prev.v = val !== "" && /^-?\d+(\.\d+)?$/.test(val) ? Number(val) : val; }
          sheet.cells[k] = prev;
        });
      });
      if (excelClip.isCut && excelClip.wbSrc) {
        for (let r = excelClip.wbSrc.rs; r <= excelClip.wbSrc.re; r++) {
          for (let c = excelClip.wbSrc.cs; c <= excelClip.wbSrc.ce; c++) {
            const insideTarget = r >= wbSel.r1 && r < wbSel.r1 + rows.length && c >= wbSel.c1 && c < wbSel.c1 + (rows[0] || "").split("\t").length;
            if (!insideTarget && sheet.cells[`${r},${c}`]) {
              delete sheet.cells[`${r},${c}`].f;
              sheet.cells[`${r},${c}`].v = "";
            }
          }
        }
        excelClip.isCut = false;
        excelClip.wbSrc = null;
      }
      commitActiveSubSheet(sec);
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
      renderPreservingTableScroll(null);
      showToast(`📋 Pasted at ${colIndexToLetter(wbSel.c1)}${wbSel.r1 + 1}`);
    };

    const wbDeleteRows = () => {
      if (ro) return;
      const rng = wbNormalizedRange();
      const count = rng.re - rng.rs + 1;
      if (sheet.rowCount - count < 1) { showToast("Must keep at least 1 row"); return; }
      if (!confirm(`Delete row(s) ${rng.rs + 1}–${rng.re + 1}?`)) return;
      const nextCells = {};
      for (const [k, v] of Object.entries(sheet.cells)) {
        const [rr, cc] = k.split(",").map(Number);
        if (rr >= rng.rs && rr <= rng.re) continue;
        nextCells[`${rr > rng.re ? rr - count : rr},${cc}`] = v;
      }
      sheet.cells = nextCells;
      sheet.merges = sheet.merges.filter((m) => (m.r + (m.rs || 1) - 1) < rng.rs || m.r > rng.re).map((m) => m.r > rng.re ? { ...m, r: m.r - count } : m);
      sheet.rowCount = Math.max(10, sheet.rowCount - count);
      wbSel.r1 = wbSel.r2 = Math.min(sheet.rowCount - 1, rng.rs);
      commitActiveSubSheet(sec);
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
      renderPreservingTableScroll(null);
      showToast(`🗑 Deleted ${count} row(s)`);
    };

    const wbDeleteCols = () => {
      if (ro) return;
      const rng = wbNormalizedRange();
      const count = rng.ce - rng.cs + 1;
      if (sheet.colCount - count < 1) { showToast("Must keep at least 1 column"); return; }
      if (!confirm(`Delete column(s) ${colIndexToLetter(rng.cs)}–${colIndexToLetter(rng.ce)}?`)) return;
      const nextCells = {};
      for (const [k, v] of Object.entries(sheet.cells)) {
        const [rr, cc] = k.split(",").map(Number);
        if (cc >= rng.cs && cc <= rng.ce) continue;
        nextCells[`${rr},${cc > rng.ce ? cc - count : cc}`] = v;
      }
      sheet.cells = nextCells;
      sheet.merges = sheet.merges.filter((m) => (m.c + (m.cs || 1) - 1) < rng.cs || m.c > rng.ce).map((m) => m.c > rng.ce ? { ...m, c: m.c - count } : m);
      sheet.colCount = Math.max(5, sheet.colCount - count);
      wbSel.c1 = wbSel.c2 = Math.min(sheet.colCount - 1, rng.cs);
      commitActiveSubSheet(sec);
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
      renderPreservingTableScroll(null);
      showToast(`🗑 Deleted ${count} column(s)`);
    };

    // Cell Selection & Drag Range
    let wbDragging = false;
    tbl.querySelectorAll("td.wb-cell").forEach((td) => {
      td.addEventListener("mousedown", (e) => {
        if (e.button !== 0 || e.target.closest("button,a,input")) return;
        const r = Number(td.dataset.wbR);
        const c = Number(td.dataset.wbC);
        if (e.shiftKey) {
          wbSel.r2 = r;
          wbSel.c2 = c;
        } else {
          wbSel.r1 = wbSel.r2 = r;
          wbSel.c1 = wbSel.c2 = c;
          wbDragging = true;
        }
        refreshWbUI();
      });
      td.addEventListener("mouseenter", () => {
        if (!wbDragging) return;
        wbSel.r2 = Number(td.dataset.wbR);
        wbSel.c2 = Number(td.dataset.wbC);
        refreshWbUI();
      });
      td.addEventListener("dblclick", (e) => {
        if (ro || e.target.closest("button,a")) return;
        startCellEdit(td);
      });
    });
    if (window._wbStopDrag) window.removeEventListener("mouseup", window._wbStopDrag);
    window._wbStopDrag = () => { wbDragging = false; };
    window.addEventListener("mouseup", window._wbStopDrag);

    // Checkbox toggle inside workbook cells
    tbl.querySelectorAll("[data-wb-chk]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (ro) return;
        const key = btn.dataset.wbChk;
        const cur = sheet.cells[key] && String(sheet.cells[key].v) === "__CHK__:1";
        sheet.cells[key] = { ...(sheet.cells[key] || {}), v: cur ? "__CHK__:0" : "__CHK__:1" };
        delete sheet.cells[key].f;
        commitActiveSubSheet(sec);
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        renderPreservingTableScroll(null);
      });
    });

    // Column Header & Row Header & Corner Selection
    tbl.querySelectorAll("[data-wb-colhdr]").forEach((th) => {
      th.addEventListener("mousedown", (e) => {
        if (e.button !== 0 || e.target.closest(".col-resize-handle")) return;
        const c = Number(th.dataset.wbColhdr);
        if (e.shiftKey) { wbSel.c2 = c; wbSel.r1 = 0; wbSel.r2 = maxR; }
        else { wbSel.c1 = wbSel.c2 = c; wbSel.r1 = 0; wbSel.r2 = maxR; }
        refreshWbUI();
      });
    });
    tbl.querySelectorAll("[data-wb-rowhdr]").forEach((td) => {
      td.addEventListener("mousedown", (e) => {
        if (e.button !== 0) return;
        const r = Number(td.dataset.wbRowhdr);
        if (e.shiftKey) { wbSel.r2 = r; wbSel.c1 = 0; wbSel.c2 = maxC; }
        else { wbSel.r1 = wbSel.r2 = r; wbSel.c1 = 0; wbSel.c2 = maxC; }
        refreshWbUI();
      });
    });
    const wbCorner = document.getElementById("wbCornerSelectAll");
    if (wbCorner) {
      wbCorner.addEventListener("click", () => {
        wbSel.r1 = 0; wbSel.c1 = 0; wbSel.r2 = maxR; wbSel.c2 = maxC;
        refreshWbUI();
        showToast("Whole worksheet selected");
      });
    }

    // Column Resize Handles
    tbl.querySelectorAll("[data-wb-resize-col]").forEach((handle) => {
      handle.addEventListener("pointerdown", (e) => {
        if (ro) return;
        e.preventDefault();
        e.stopPropagation();
        const c = Number(handle.dataset.wbResizeCol);
        const colEl = tbl.querySelector(`colgroup col[data-wb-col="${c}"]`);
        const startX = e.clientX;
        const startW = colEl ? colEl.getBoundingClientRect().width : 100;
        const scale = (Number(getSheetStyle(sec).zoom) || 100) / 100;
        const onMove = (ev) => {
          const next = Math.max(32, Math.min(600, Math.round(startW + (ev.clientX - startX))));
          if (colEl) colEl.style.width = next + "px";
          sheet.colWidths[c] = Math.round(next / scale);
        };
        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          commitActiveSubSheet(sec);
          saveJSON(STORAGE_KEY_SECTIONS, state.sections);
          syncWorkspaceToCloud();
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    });

    // Keyboard navigation when viewing workbook (replaces previous listener via reference on window)
    if (window._wbKeyHandler) document.removeEventListener("keydown", window._wbKeyHandler);
    window._wbKeyHandler = (e) => {
      if (!isWorkbookSheet(getSection(state.view))) return;
      const tag = (document.activeElement && document.activeElement.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowDown") { e.preventDefault(); wbSel.r1 = wbSel.r2 = Math.min(maxR, wbSel.r1 + 1); refreshWbUI(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); wbSel.r1 = wbSel.r2 = Math.max(0, wbSel.r1 - 1); refreshWbUI(); }
      else if (e.key === "ArrowRight" || e.key === "Tab") { e.preventDefault(); wbSel.c1 = wbSel.c2 = Math.min(maxC, wbSel.c1 + 1); refreshWbUI(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); wbSel.c1 = wbSel.c2 = Math.max(0, wbSel.c1 - 1); refreshWbUI(); }
      else if ((e.key === "Delete" || e.key === "Backspace") && !ro) { e.preventDefault(); wbClearRange(); }
      else if ((e.key === "Enter" || e.key === "F2") && !ro) {
        e.preventDefault();
        const activeTd = tbl.querySelector(`td.wb-cell[data-wb-r="${wbSel.r1}"][data-wb-c="${wbSel.c1}"]`);
        startCellEdit(activeTd);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "c") { e.preventDefault(); wbCopyRange(false); }
      else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "x" && !ro) { e.preventDefault(); wbCopyRange(true); }
      else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "v" && !ro) { e.preventDefault(); wbPasteRange(); }
      else if (!ro && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.length === 1) {
        const activeTd = tbl.querySelector(`td.wb-cell[data-wb-r="${wbSel.r1}"][data-wb-c="${wbSel.c1}"]`);
        if (activeTd) { e.preventDefault(); startCellEdit(activeTd, e.key); }
      }
    };
    document.addEventListener("keydown", window._wbKeyHandler);

    // Formula Bar Commit / Cancel
    const fxInput = document.getElementById("excelFormulaInput");
    if (fxInput) {
      fxInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !ro) {
          e.preventDefault();
          wbSetCellFormula(sec, sheet, wbSel.r1, wbSel.c1, fxInput.value);
          renderPreservingTableScroll(null);
        }
      });
    }
    const fxCancel = document.getElementById("o365FxCancelBtn");
    if (fxCancel) fxCancel.addEventListener("click", () => { refreshWbUI(); if (fxInput) fxInput.blur(); });
    const fxCommit = document.getElementById("o365FxCommitBtn");
    if (fxCommit && !ro) fxCommit.addEventListener("click", () => {
      if (fxInput) { wbSetCellFormula(sec, sheet, wbSel.r1, wbSel.c1, fxInput.value); renderPreservingTableScroll(null); }
    });

    // Shared Top Header & Ribbon Tabs / Controls
    document.querySelectorAll("[data-ribbon-tab]").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        const nextTab = tabBtn.dataset.ribbonTab;
        if (ro && nextTab === "insert") return;
        state.ribbonTab = nextTab;
        state.ribbonCollapsed = false;
        renderPreservingTableScroll(null);
      });
    });
    const colBtn = document.getElementById("ribbonCollapseBtn");
    if (colBtn) colBtn.addEventListener("click", () => { state.ribbonCollapsed = !state.ribbonCollapsed; renderPreservingTableScroll(null); });
    const fileBtn = document.getElementById("excelFileTabBtn");
    if (fileBtn) fileBtn.addEventListener("click", () => openExcelFileBackstage(sec, "info"));
    const waffle = document.getElementById("o365WaffleBtn");
    if (waffle) waffle.addEventListener("click", () => openExcelFileBackstage(sec, "info"));
    const shareBtn = document.getElementById("excelShareDropdownBtn");
    const shareMenu = document.getElementById("excelShareDropdown");
    if (shareBtn && shareMenu) {
      shareBtn.addEventListener("click", (e) => { e.stopPropagation(); shareMenu.classList.toggle("hidden"); });
      if (window._wbShareDocClick) document.removeEventListener("click", window._wbShareDocClick);
      window._wbShareDocClick = (e) => {
        const curMenu = document.getElementById("excelShareDropdown");
        if (curMenu && !e.target.closest("#excelShareMenuWrap")) curMenu.classList.add("hidden");
      };
      document.addEventListener("click", window._wbShareDocClick);
    }
    const o365Share = document.getElementById("o365ShareTabBtn");
    if (o365Share && shareBtn) o365Share.addEventListener("click", (e) => { e.stopPropagation(); shareBtn.click(); });
    const sdOpen = document.getElementById("shareDropOpenModalBtn");
    if (sdOpen && !ro) sdOpen.addEventListener("click", () => { if (shareMenu) shareMenu.classList.add("hidden"); openShareModal(); });
    const sdLink = document.getElementById("shareDropCopyLinkBtn");
    if (sdLink) sdLink.addEventListener("click", async () => { if (shareMenu) shareMenu.classList.add("hidden"); copyToClipboard(await buildViewerShareUrl("Shared Viewer"), "🔗 Read-Only link copied!"); });
    const sdSheet = document.getElementById("shareDropLinkSheetBtn");
    if (sdSheet) sdSheet.addEventListener("click", async () => { if (shareMenu) shareMenu.classList.add("hidden"); copyToClipboard(await buildViewerShareUrl("Sheet Viewer", sec.key), `📌 Direct link copied!`); });
    const sdCopy = document.getElementById("shareDropCopyTableBtn");
    if (sdCopy) sdCopy.addEventListener("click", () => { if (shareMenu) shareMenu.classList.add("hidden"); exportWbSheetCSV(sec); });
    const o365Catch = document.getElementById("o365CatchUpBtn");
    if (o365Catch) o365Catch.addEventListener("click", () => { const s = document.getElementById("syncNowBtn"); if (s) s.click(); });
    const o365Comments = document.getElementById("o365CommentsBtn");
    if (o365Comments) o365Comments.addEventListener("click", () => { state.ribbonTab = "review"; state.ribbonCollapsed = false; renderPreservingTableScroll(null); });
    const o365Search = document.getElementById("o365SearchInput");
    const wbSearch = document.getElementById("wbSearchInput");
    [o365Search, wbSearch].filter(Boolean).forEach((inp) => {
      inp.addEventListener("input", (e) => {
        state.search = e.target.value;
        const id = inp.id;
        render();
        const nxt = document.getElementById(id);
        if (nxt) { nxt.focus(); nxt.setSelectionRange(nxt.value.length, nxt.value.length); }
      });
    });

    // Home Formatting, Clipboard, Alignment, Borders, Merge, Styles, Formulas, Themes
    const bPaste = document.getElementById("ribbonPasteBtn");
    if (bPaste && !ro) bPaste.addEventListener("click", wbPasteRange);
    const bCut = document.getElementById("ribbonCutBtn");
    if (bCut && !ro) bCut.addEventListener("click", () => wbCopyRange(true));
    const bCopy = document.getElementById("ribbonCopyCellBtn");
    if (bCopy) bCopy.addEventListener("click", () => wbCopyRange(false));
    const bClear = document.getElementById("ribbonClearCellsBtn");
    if (bClear && !ro) bClear.addEventListener("click", wbClearRange);
    const bFontSel = document.getElementById("ribbonFontFamily");
    if (bFontSel && !ro) bFontSel.addEventListener("change", (e) => updateSheetViewSetting(sec, (st) => { st.fontFamily = e.target.value; }));
    const bSizeSel = document.getElementById("ribbonFontSize");
    if (bSizeSel && !ro) bSizeSel.addEventListener("change", (e) => applyExcelFormatChange(sec, (p) => ({ ...p, fontSize: Number(e.target.value) || 12 })));
    const bFInc = document.getElementById("ribbonFontIncBtn");
    if (bFInc && !ro) bFInc.addEventListener("click", () => applyExcelFormatChange(sec, (p) => ({ ...p, fontSize: Math.min(36, (Number(p.fontSize) || 12) + 1) })));
    const bFDec = document.getElementById("ribbonFontDecBtn");
    if (bFDec && !ro) bFDec.addEventListener("click", () => applyExcelFormatChange(sec, (p) => ({ ...p, fontSize: Math.max(8, (Number(p.fontSize) || 12) - 1) })));
    document.querySelectorAll("[data-fmt-toggle]").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => e.preventDefault());
      btn.addEventListener("click", () => applyExcelFormatChange(sec, (p) => ({ ...p, [btn.dataset.fmtToggle]: !p[btn.dataset.fmtToggle] })));
    });
    document.querySelectorAll("[data-quick-fill]").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => e.preventDefault());
      btn.addEventListener("click", () => applyExcelFormatChange(sec, (p) => { const n = { ...p }; if (btn.dataset.quickFill) n.bg = btn.dataset.quickFill; else delete n.bg; return n; }));
    });
    const fillMainB = document.getElementById("ribbonFillMainBtn");
    if (fillMainB && !ro) {
      fillMainB.addEventListener("mousedown", (e) => e.preventDefault());
      fillMainB.addEventListener("click", () => applyExcelFormatChange(sec, (p) => ({ ...p, bg: getSheetStyle(sec).lastFillColor || "#fff200" })));
    }
    const fillDropB = document.getElementById("o365FillDropBtn");
    if (fillDropB && !ro) {
      fillDropB.addEventListener("mousedown", (e) => e.preventDefault());
      fillDropB.addEventListener("click", (e) => { e.stopPropagation(); openO365CellColorMenu(fillDropB, sec, "fill"); });
    }
    const textMainB = document.getElementById("ribbonTextMainBtn");
    if (textMainB && !ro) {
      textMainB.addEventListener("mousedown", (e) => e.preventDefault());
      textMainB.addEventListener("click", () => applyExcelFormatChange(sec, (p) => ({ ...p, color: getSheetStyle(sec).lastTextColor || "#dc2626" })));
    }
    const textDropB = document.getElementById("o365TextDropBtn");
    if (textDropB && !ro) {
      textDropB.addEventListener("mousedown", (e) => e.preventDefault());
      textDropB.addEventListener("click", (e) => { e.stopPropagation(); openO365CellColorMenu(textDropB, sec, "text"); });
    }
    document.querySelectorAll("[data-fmt-align]").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => e.preventDefault());
      btn.addEventListener("click", () => applyExcelFormatChange(sec, (p) => ({ ...p, align: btn.dataset.fmtAlign })));
    });
    document.querySelectorAll("[data-fmt-valign]").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => e.preventDefault());
      btn.addEventListener("click", () => applyExcelFormatChange(sec, (p) => ({ ...p, vAlign: btn.dataset.fmtValign })));
    });
    const wrapB = document.getElementById("ribbonWrapTextBtn");
    if (wrapB && !ro) wrapB.addEventListener("click", () => applyExcelFormatChange(sec, (p) => ({ ...p, wrapText: !p.wrapText })));
    const borderB = document.getElementById("ribbonBorderCycleBtn");
    if (borderB && !ro) borderB.addEventListener("click", () => applyExcelFormatChange(sec, (p) => { const ord = ["", "all", "thick", "bottom", "none"]; const nx = ord[(ord.indexOf(p.borderStyle || "") + 1) % ord.length]; const c = { ...p }; if (nx) c.borderStyle = nx; else delete c.borderStyle; return c; }));
    const borderDrop = document.getElementById("o365BordersDropBtn");
    if (borderDrop && !ro) borderDrop.addEventListener("click", (e) => { e.stopPropagation(); openO365BordersMenu(borderDrop, sec); });
    const mergeBtn = document.getElementById("ribbonMergeCenterBtn");
    if (mergeBtn && !ro) mergeBtn.addEventListener("click", () => applyMergeAction(sec, [], "merge-center"));
    const mergeDrop = document.getElementById("o365MergeDropBtn");
    if (mergeDrop && !ro) mergeDrop.addEventListener("click", (e) => { e.stopPropagation(); openO365MergeMenu(mergeDrop, sec, []); });
    const stylesB = document.getElementById("o365CellStylesBtn");
    if (stylesB && !ro) stylesB.addEventListener("click", (e) => { e.stopPropagation(); openO365CellStylesGallery(stylesB, sec); });
    const sumB = document.getElementById("ribbonAutoSumBtn");
    if (sumB) sumB.addEventListener("click", () => runExcelAutoSum(sec));
    const sumDrop = document.getElementById("o365AutoSumDropBtn");
    if (sumDrop) sumDrop.addEventListener("click", (e) => { e.stopPropagation(); openO365AutoSumMenu(sumDrop, sec); });
    const numFmtS = document.getElementById("ribbonNumFmtSelect");
    if (numFmtS && !ro) numFmtS.addEventListener("change", (e) => applyExcelFormatChange(sec, (p) => { const n = { ...p }; if (e.target.value) n.numFmt = e.target.value; else delete n.numFmt; return n; }));
    document.querySelectorAll("[data-num-fmt]").forEach((btn) => btn.addEventListener("click", () => applyExcelFormatChange(sec, (p) => ({ ...p, numFmt: btn.dataset.numFmt }))));
    const decInc = document.getElementById("ribbonDecIncBtn");
    if (decInc && !ro) decInc.addEventListener("click", () => applyExcelFormatChange(sec, (p) => ({ ...p, numFmt: p.numFmt || "number", decimals: Math.min(4, (typeof p.decimals === "number" ? p.decimals : 1) + 1) })));
    const decDec = document.getElementById("ribbonDecDecBtn");
    if (decDec && !ro) decDec.addEventListener("click", () => applyExcelFormatChange(sec, (p) => ({ ...p, numFmt: p.numFmt || "number", decimals: Math.max(0, (typeof p.decimals === "number" ? p.decimals : 2) - 1) })));
    const condFmtB = document.getElementById("ribbonCondFmtBtn");
    if (condFmtB) {
      condFmtB.addEventListener("mousedown", (e) => e.preventDefault());
      condFmtB.addEventListener("click", (e) => {
        e.stopPropagation();
        openO365ConditionalFormattingMenu(condFmtB, sec);
      });
    }
    const tblThemeB = document.getElementById("ribbonTableThemeBtn");
    if (tblThemeB) {
      tblThemeB.addEventListener("mousedown", (e) => e.preventDefault());
      tblThemeB.addEventListener("click", (e) => {
        e.stopPropagation();
        openO365TableDesignGallery(tblThemeB, sec);
      });
    }
    const addRowsHelper = (n) => { sheet.rowCount = (Number(sheet.rowCount) || 30) + n; commitActiveSubSheet(sec); saveJSON(STORAGE_KEY_SECTIONS, state.sections); syncWorkspaceToCloud(); renderPreservingTableScroll(null); showToast(`+${n} rows added`); };
    const addColsHelper = (n) => { sheet.colCount = (Number(sheet.colCount) || 15) + n; commitActiveSubSheet(sec); saveJSON(STORAGE_KEY_SECTIONS, state.sections); syncWorkspaceToCloud(); renderPreservingTableScroll(null); showToast(`+${n} columns added`); };
    const rAddRow = document.getElementById("ribbonAddRowBtn"); if (rAddRow && !ro) rAddRow.addEventListener("click", () => addRowsHelper(1));
    const rAddCol = document.getElementById("ribbonAddColBtn"); if (rAddCol && !ro) rAddCol.addEventListener("click", () => addColsHelper(1));
    const rDelCol = document.getElementById("ribbonDelColsBtn"); if (rDelCol && !ro) rDelCol.addEventListener("click", wbDeleteCols);
    const rDelRow = document.getElementById("ribbonDelRowsBtn"); if (rDelRow && !ro) rDelRow.addEventListener("click", wbDeleteRows);

    // Insert / Page Layout / Formulas / Data / Review / View
    const insShapes = document.getElementById("insShapesGalleryBtn");
    if (insShapes && !ro) insShapes.addEventListener("click", (e) => { e.stopPropagation(); openO365ShapesGallery(insShapes, sec); });
    const insChk = document.getElementById("insCheckboxCellBtn");
    if (insChk && !ro) insChk.addEventListener("click", () => { sheet.cells[`${wbSel.r1},${wbSel.c1}`] = { ...(sheet.cells[`${wbSel.r1},${wbSel.c1}`] || {}), v: "__CHK__:0" }; commitActiveSubSheet(sec); saveJSON(STORAGE_KEY_SECTIONS, state.sections); syncWorkspaceToCloud(); renderPreservingTableScroll(null); showToast("☑ Checkbox inserted"); });
    const insSym = document.getElementById("insSymbolSelect");
    if (insSym && !ro) insSym.addEventListener("change", (e) => { const sym = e.target.value; e.target.value = ""; if (!sym) return; const k = `${wbSel.r1},${wbSel.c1}`; const prev = (sheet.cells[k] && sheet.cells[k].v != null) ? String(sheet.cells[k].v) : ""; wbSetCellFormula(sec, sheet, wbSel.r1, wbSel.c1, prev ? `${prev} ${sym}` : sym); renderPreservingTableScroll(null); });
    const ins1 = document.getElementById("insAdd1RowBtn"); if (ins1 && !ro) ins1.addEventListener("click", () => addRowsHelper(1));
    const ins5 = document.getElementById("insAdd5RowsBtn"); if (ins5 && !ro) ins5.addEventListener("click", () => addRowsHelper(5));
    const ins10 = document.getElementById("insAdd10RowsBtn"); if (ins10 && !ro) ins10.addEventListener("click", () => addRowsHelper(10));
    const insC1 = document.getElementById("insAddColBtn"); if (insC1 && !ro) insC1.addEventListener("click", () => addColsHelper(1));
    const insC3 = document.getElementById("insAdd3ColsBtn"); if (insC3 && !ro) insC3.addEventListener("click", () => addColsHelper(3));
    const insImpX = document.getElementById("insImportExcelBtn"); if (insImpX && !ro) insImpX.addEventListener("click", () => openImportModal(sec.key));
    const insImpP = document.getElementById("insImportPdfBtn"); if (insImpP && !ro) insImpP.addEventListener("click", () => openImportModal(sec.key));
    const insLnk = document.getElementById("insLinkBtn");
    if (insLnk && !ro) insLnk.addEventListener("click", () => { const u = prompt("Paste URL (https://...):"); if (!u) return; const lbl = prompt("Display text:", u) || u; wbSetCellFormula(sec, sheet, wbSel.r1, wbSel.c1, `__LINK__::${u.trim()}::${lbl.trim()}`); renderPreservingTableScroll(null); });
    const insImgUrl = document.getElementById("insImageUrlBtn");
    if (insImgUrl && !ro) insImgUrl.addEventListener("click", () => { const u = prompt("Paste Image URL (https://...):"); if (!u) return; wbSetCellFormula(sec, sheet, wbSel.r1, wbSel.c1, `__IMG__::${u.trim()}`); renderPreservingTableScroll(null); });
    const insPrn = document.getElementById("insPrintBtn"); if (insPrn) insPrn.addEventListener("click", () => window.print());
    document.querySelectorAll("[data-page-theme]").forEach((btn) => btn.addEventListener("click", () => updateSheetViewSetting(sec, (st) => { st.tableTheme = btn.dataset.pageTheme; }, `Theme: ${btn.textContent.trim()}`)));
    const plRtl = document.getElementById("plRtlBtn"); if (plRtl) plRtl.addEventListener("click", () => updateSheetViewSetting(sec, (st) => { st.rtl = !st.rtl; }));
    const plVG = document.getElementById("plViewGridBtn"); if (plVG) plVG.addEventListener("click", () => updateSheetViewSetting(sec, (st) => { st.showGridlines = !st.showGridlines; }));
    const plVH = document.getElementById("plViewHeadBtn"); if (plVH) plVH.addEventListener("click", () => updateSheetViewSetting(sec, (st) => { st.showHeadings = !st.showHeadings; }));
    const plPrn = document.getElementById("plPrintNowBtn"); if (plPrn) plPrn.addEventListener("click", () => window.print());
    document.querySelectorAll("[data-excel-fn]").forEach((btn) => btn.addEventListener("click", () => runExcelFormulaFunction(sec, btn.dataset.excelFn)));
    const fnRecalc = document.getElementById("fnRecalcBtn"); if (fnRecalc) fnRecalc.addEventListener("click", () => { renderPreservingTableScroll(null); showToast("🔄 Formulas recalculated"); });
    const fnFx = document.getElementById("fnToggleFormulaBarBtn"); if (fnFx) fnFx.addEventListener("click", () => updateSheetViewSetting(sec, (st) => { st.showFormulaBar = !st.showFormulaBar; }));
    const dImp = document.getElementById("dataImportBtn"); if (dImp && !ro) dImp.addEventListener("click", () => openImportModal(sec.key));
    const dExp = document.getElementById("dataExportCsvBtn"); if (dExp) dExp.addEventListener("click", () => exportWbSheetCSV(sec));
    const dSync = document.getElementById("dataSyncCloudBtn"); if (dSync) dSync.addEventListener("click", () => { const s = document.getElementById("syncNowBtn"); if (s) s.click(); });
    const vGrid = document.getElementById("viewToggleGridlinesBtn"); if (vGrid) vGrid.addEventListener("click", () => updateSheetViewSetting(sec, (st) => { st.showGridlines = !st.showGridlines; }));
    const vHead = document.getElementById("viewToggleHeadingsBtn"); if (vHead) vHead.addEventListener("click", () => updateSheetViewSetting(sec, (st) => { st.showHeadings = !st.showHeadings; }));
    const vFx = document.getElementById("viewToggleFormulaBtn"); if (vFx) vFx.addEventListener("click", () => updateSheetViewSetting(sec, (st) => { st.showFormulaBar = !st.showFormulaBar; }));
    const vFzMenu = document.getElementById("o365FreezeMenuBtn");
    if (vFzMenu) {
      vFzMenu.addEventListener("mousedown", (e) => e.preventDefault());
      vFzMenu.addEventListener("click", (e) => { e.stopPropagation(); openO365FreezePanesMenu(vFzMenu, sec); });
    }
    const vFzCol1 = document.getElementById("viewFreezeCol1Btn");
    if (vFzCol1) vFzCol1.addEventListener("click", () => updateSheetViewSetting(sec, (st) => { st.wbFreezeCols = st.wbFreezeCols === 1 ? 0 : 1; }, getSheetStyle(sec).wbFreezeCols === 1 ? "First column unfrozen" : "❄️ First Column frozen"));
    const vFzH2 = document.getElementById("viewFreezeHeader2ColsBtn");
    if (vFzH2) vFzH2.addEventListener("click", () => updateSheetViewSetting(sec, (st) => { st.wbFreezeRows = 1; st.wbFreezeCols = 2; }, "❄️ Top Row + 2 Columns frozen"));
    const vUnfz = document.getElementById("viewUnfreezeAllBtn");
    if (vUnfz) vUnfz.addEventListener("click", () => updateSheetViewSetting(sec, (st) => { st.wbFreezeRows = 0; st.wbFreezeCols = 0; st.freezeHeader = false; st.freezeCols = 0; }, "🔓 All panes unfrozen"));
    const vFocusTog = document.getElementById("viewFocusCellToggleBtn");
    if (vFocusTog) vFocusTog.addEventListener("click", () => {
      const next = !getSheetStyle(sec).focusCell;
      updateSheetViewSetting(sec, (st) => { st.focusCell = next; }, next ? "╋ Focus Cell ON" : "Focus Cell OFF");
    });
    const vFocusDrop = document.getElementById("viewFocusCellDropBtn");
    if (vFocusDrop) {
      vFocusDrop.addEventListener("mousedown", (e) => e.preventDefault());
      vFocusDrop.addEventListener("click", (e) => { e.stopPropagation(); openO365FocusCellMenu(vFocusDrop, sec); });
    }
    const vZoomOut = document.getElementById("viewZoomOutBtn");
    if (vZoomOut) vZoomOut.addEventListener("click", () => updateSheetViewSetting(sec, (st) => { st.zoom = Math.max(50, (Number(st.zoom) || 100) - 10); }));
    const vZoomReset = document.getElementById("viewZoomResetBtn");
    if (vZoomReset) vZoomReset.addEventListener("click", () => updateSheetViewSetting(sec, (st) => { st.zoom = 100; }));
    const vZoomIn = document.getElementById("viewZoomInBtn");
    if (vZoomIn) vZoomIn.addEventListener("click", () => updateSheetViewSetting(sec, (st) => { st.zoom = Math.min(200, (Number(st.zoom) || 100) + 10); }));
    const vFs = document.getElementById("viewFullScreenBtn"); if (vFs) vFs.addEventListener("click", () => { state.fullScreenSheet = !state.fullScreenSheet; renderPreservingTableScroll(null); });
    const tFs = document.getElementById("ribbonTabFullScreenBtn"); if (tFs) tFs.addEventListener("click", () => { state.fullScreenSheet = !state.fullScreenSheet; renderPreservingTableScroll(null); });
    const vNorm = document.getElementById("viewNormalBtn"); if (vNorm) vNorm.addEventListener("click", () => { state.fullScreenSheet = false; updateSheetViewSetting(sec, (st) => { st.pageLayoutView = false; }); });
    const vPL = document.getElementById("viewPageLayoutBtn"); if (vPL) vPL.addEventListener("click", () => updateSheetViewSetting(sec, (st) => { st.pageLayoutView = !st.pageLayoutView; }));
    const rStats = document.getElementById("revStatsBtn"); if (rStats) rStats.addEventListener("click", () => showToast(`Sheet "${sheet.name}": ${Object.keys(sheet.cells).length} cells, ${sheet.merges.length} merges, ${wb.sheets.length} tab(s)`));
    const rProtect = document.getElementById("revProtectSheetBtn"); if (rProtect && !ro) rProtect.addEventListener("click", () => openSheetLockModal(sec));
    const rShare = document.getElementById("revShareViewersBtn"); if (rShare && !ro) rShare.addEventListener("click", () => openShareModal());
    const hUpd = document.getElementById("o365HelpCheckUpdatesBtn"); if (hUpd) hUpd.addEventListener("click", () => { const u = document.getElementById("checkUpdatesBtn"); if (u) u.click(); });
    const hSync = document.getElementById("o365HelpSyncBtn"); if (hSync) hSync.addEventListener("click", () => { const s = document.getElementById("syncNowBtn"); if (s) s.click(); });

    // Top Toolbar Buttons
    const impBtn = document.getElementById("sheetImportBtn");
    if (impBtn && !ro) impBtn.addEventListener("click", () => openImportModal(sec.key));
    const prnBtn = document.getElementById("printSheetBtn");
    if (prnBtn) prnBtn.addEventListener("click", () => window.print());
    const swAccBtn = document.getElementById("wbSwitchAccountingBtn");
    if (swAccBtn && !ro) {
      swAccBtn.addEventListener("click", () => {
        sec.sheetLayout = "";
        sec.sheetDisplayMode = "builtin";
        commitActiveSubSheet(sec);
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        render();
        showToast("Switched to Accounting Table (your Excel worksheet stays saved!)");
      });
    }
    document.querySelectorAll("[data-sheet-lock-btn]").forEach((btn) => btn.addEventListener("click", () => openSheetLockModal(sec)));
    document.querySelectorAll(".js-sheet-manage-menu-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openO365SheetManageMenu(
          btn,
          sec,
          false,
          () => { sec.sheetDisplayMode = "hidden"; commitActiveSubSheet(sec); saveJSON(STORAGE_KEY_SECTIONS, state.sections); syncWorkspaceToCloud(); render(); },
          () => {
            if (!confirm(`Delete Excel worksheet "${wb.fileName || sec.label}" from ${sec.label}?`)) return;
            delete sec.workbookData;
            sec.sheetLayout = "";
            sec.sheetDisplayMode = "deleted";
            commitActiveSubSheet(sec);
            saveJSON(STORAGE_KEY_SECTIONS, state.sections);
            syncWorkspaceToCloud();
            render();
            showToast("🗑 Excel worksheet deleted — add a new one anytime");
          }
        );
      });
    });

    // Bottom Workbook Tabs Strip & Controls
    tbl.closest("section").querySelectorAll("[data-wb-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        wb.activeSheetId = tab.dataset.wbTab;
        wbSel.r1 = wbSel.r2 = 0; wbSel.c1 = wbSel.c2 = 0;
        commitActiveSubSheet(sec);
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        render();
      });
      tab.addEventListener("dblclick", () => {
        if (ro) return;
        const target = wb.sheets.find((s) => s.id === tab.dataset.wbTab);
        if (!target) return;
        const nextName = prompt("Rename sheet tab:", target.name);
        if (!nextName || !nextName.trim()) return;
        target.name = nextName.trim().slice(0, 32);
        commitActiveSubSheet(sec);
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        render();
      });
    });
    const addTabB = document.getElementById("wbAddTabBtn");
    if (addTabB && !ro) {
      addTabB.addEventListener("click", () => {
        const nextNum = wb.sheets.length + 1;
        const name = prompt("New sheet tab name:", `Sheet${nextNum}`);
        if (!name || !name.trim()) return;
        const id = `wb_${Date.now().toString(36)}_${nextNum}`;
        wb.sheets.push({ id, name: name.trim().slice(0, 32), rowCount: 30, colCount: 15, cells: {}, merges: [], colWidths: {}, rowHeights: {} });
        wb.activeSheetId = id;
        wbSel.r1 = wbSel.r2 = 0; wbSel.c1 = wbSel.c2 = 0;
        commitActiveSubSheet(sec);
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        render();
        showToast(`✓ Added tab "${name.trim()}"`);
      });
    }
    const wbAddR = document.getElementById("wbAddRowBtn"); if (wbAddR && !ro) wbAddR.addEventListener("click", () => addRowsHelper(5));
    const wbAddC = document.getElementById("wbAddColBtn"); if (wbAddC && !ro) wbAddC.addEventListener("click", () => addColsHelper(2));
    document.querySelectorAll(".js-delete-this-sheet").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (wb.sheets.length > 1) {
          if (!confirm(`Delete sheet tab "${sheet.name}"?`)) return;
          const idx = wb.sheets.findIndex((s) => s.id === sheet.id);
          wb.sheets.splice(idx, 1);
          wb.activeSheetId = wb.sheets[Math.max(0, idx - 1)].id;
        } else {
          if (!confirm(`Delete entire Excel worksheet from ${sec.label}?`)) return;
          delete sec.workbookData;
          sec.sheetLayout = "";
          sec.sheetDisplayMode = "deleted";
        }
        commitActiveSubSheet(sec);
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        render();
      });
    });

    // Bottom Tab Scroll & All-Sheets List + Workbook Statistics Status Bar Controls
    const tabScrollStrip = document.getElementById("wbTabsScrollStrip");
    const tScrollL = document.getElementById("wbTabScrollLeft");
    if (tScrollL && tabScrollStrip) tScrollL.addEventListener("click", () => { tabScrollStrip.scrollLeft -= 140; });
    const tScrollR = document.getElementById("wbTabScrollRight");
    if (tScrollR && tabScrollStrip) tScrollR.addEventListener("click", () => { tabScrollStrip.scrollLeft += 140; });
    const allTabsBtn = document.getElementById("wbAllTabsBtn");
    if (allTabsBtn) allTabsBtn.addEventListener("click", (e) => { e.stopPropagation(); openWbAllTabsPopover(allTabsBtn, sec); });
    const statsBarBtn = document.getElementById("wbStatsBarBtn");
    if (statsBarBtn) statsBarBtn.addEventListener("click", () => openWbStatsModal(sec));
    const kbBtn = document.getElementById("wbShortcutsBtn");
    if (kbBtn) kbBtn.addEventListener("click", () => showToast("Shortcuts: Double-click cell to edit • Arrows navigate • Delete clear • Ctrl+C/X/V • Esc exit fullscreen"));
    const helpStatusB = document.getElementById("wbHelpStatusBtn");
    if (helpStatusB) helpStatusB.addEventListener("click", () => showToast(`ZF Employee Accounting v${CURRENT_APP_VERSION}`));
    const expStatusB = document.getElementById("wbExportStatusBtn");
    if (expStatusB) expStatusB.addEventListener("click", () => exportWbSheetCSV(sec));
    const zoomPresetB = document.getElementById("wbZoomPresetBtn");
    if (zoomPresetB) zoomPresetB.addEventListener("click", (e) => { e.stopPropagation(); openWbZoomPresetMenu(zoomPresetB, sec); });
    const fsStatusB = document.getElementById("wbFullScreenStatusBtn");
    if (fsStatusB) fsStatusB.addEventListener("click", () => { state.fullScreenSheet = !state.fullScreenSheet; renderPreservingTableScroll(null); });

    // Large Workbook Row Pagination Controls (>350 rows)
    const pPrev = document.getElementById("wbPagePrevBtn");
    if (pPrev) pPrev.addEventListener("click", () => {
      const cur = wbPageState[sheet.id] || { startRow: 0, showAll: false };
      wbPageState[sheet.id] = { startRow: Math.max(0, (cur.startRow || 0) - WB_PAGE_SIZE), showAll: false };
      render();
      const sc = document.getElementById("excelTableScroll"); if (sc) sc.scrollTop = 0;
    });
    const pNext = document.getElementById("wbPageNextBtn");
    if (pNext) pNext.addEventListener("click", () => {
      const cur = wbPageState[sheet.id] || { startRow: 0, showAll: false };
      wbPageState[sheet.id] = { startRow: Math.min(Math.max(0, (sheet.rowCount || 30) - WB_PAGE_SIZE), (cur.startRow || 0) + WB_PAGE_SIZE), showAll: false };
      render();
      const sc = document.getElementById("excelTableScroll"); if (sc) sc.scrollTop = 0;
    });
    const pJump = document.getElementById("wbPageJumpBtn");
    if (pJump) pJump.addEventListener("click", () => {
      const ans = prompt(`Jump to row number (1–${sheet.rowCount || 30}):`, String((wbPageState[sheet.id] && wbPageState[sheet.id].startRow || 0) + 1));
      if (!ans) return;
      const rNum = Math.max(1, Math.min(Number(sheet.rowCount) || 30, Math.round(Number(ans) || 1)));
      const targetStart = Math.floor((rNum - 1) / WB_PAGE_SIZE) * WB_PAGE_SIZE;
      wbPageState[sheet.id] = { startRow: targetStart, showAll: false };
      wbSel.r1 = wbSel.r2 = rNum - 1;
      render();
    });
    const pAll = document.getElementById("wbPageToggleAllBtn");
    if (pAll) pAll.addEventListener("click", () => {
      const cur = wbPageState[sheet.id] || { startRow: 0, showAll: false };
      const nextAll = !cur.showAll;
      if (nextAll && (sheet.rowCount || 0) > 1000) {
        if (!confirm(`Show all ${sheet.rowCount} rows at once? On Safari this may take 2–3 seconds to render.`)) return;
      }
      wbPageState[sheet.id] = { startRow: cur.startRow || 0, showAll: nextAll };
      render();
    });

    // Zoom Controls (bottom-right)
    const setZoom = (z) => updateSheetViewSetting(sec, (st) => { st.zoom = Math.min(200, Math.max(50, Math.round(Number(z) || 100))); });
    document.querySelectorAll(".js-sheet-zoom-out").forEach((b) => b.addEventListener("click", () => setZoom((Number(getSheetStyle(sec).zoom) || 100) - 10)));
    document.querySelectorAll(".js-sheet-zoom-in").forEach((b) => b.addEventListener("click", () => setZoom((Number(getSheetStyle(sec).zoom) || 100) + 10)));
    document.querySelectorAll(".js-sheet-zoom-reset").forEach((b) => b.addEventListener("click", () => setZoom(100)));
    document.querySelectorAll(".js-sheet-zoom-slider").forEach((sl) => sl.addEventListener("change", () => setZoom(Number(sl.value))));

    refreshWbUI();
  }

  function openO365SheetManageMenu(anchorEl, sec, isEmbedView, onHide, onDelete) {
    const pop = showO365Popover(
      anchorEl,
      `
        <button type="button" class="o365-menu-item" data-sh-act="hide"><span>✕</span><div><strong>Hide Sheet</strong><small>Cut/hide safely — restore anytime</small></div></button>
        <div class="o365-menu-sep"></div>
        <button type="button" class="o365-menu-item" data-sh-act="delete"><span style="color:#dc2626;">🗑</span><div><strong style="color:#dc2626;">${isEmbedView ? "Delete Excel Link" : "Delete Sheet"}</strong><small>${isEmbedView ? "Remove link & add new sheet" : "Clear & show Add New Sheet card"}</small></div></button>
      `,
      "o365-popover-menu"
    );
    if (!pop) return;
    pop.querySelectorAll("[data-sh-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = btn.dataset.shAct;
        closeO365Popover();
        if (act === "hide") onHide();
        else if (act === "delete") onDelete();
      });
    });
  }

  // ==================== PER-SHEET PASSWORD LOCK (SHA-256 SALTED) ====================
  const SESSION_UNLOCKED_KEY = "zf_emp_unlocked_sheets_v1";
  function loadUnlockedSet() {
    try {
      const arr = JSON.parse(sessionStorage.getItem(SESSION_UNLOCKED_KEY) || "[]");
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (_) {
      return new Set();
    }
  }
  function saveUnlockedSet(setObj) {
    try {
      sessionStorage.setItem(SESSION_UNLOCKED_KEY, JSON.stringify([...setObj]));
    } catch (_) {}
  }
  function isSheetPasswordProtected(sec) {
    return Boolean(sec && sec.sheetLock && sec.sheetLock.locked && sec.sheetLock.hash);
  }
  function isSheetCurrentlyLocked(sec) {
    if (!isSheetPasswordProtected(sec)) return false;
    return !loadUnlockedSet().has(sec.key);
  }
  function markSheetUnlocked(secKey, unlocked) {
    const s = loadUnlockedSet();
    if (unlocked) s.add(secKey);
    else s.delete(secKey);
    saveUnlockedSet(s);
  }
  async function hashSheetPassword(password, saltHex) {
    const input = `${saltHex}::${String(password || "")}`;
    const bytes = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  function randomSaltHex() {
    const arr = new Uint8Array(12);
    crypto.getRandomValues(arr);
    return [...arr].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  async function verifySheetPassword(sec, candidate) {
    if (!isSheetPasswordProtected(sec)) return true;
    const h = await hashSheetPassword(candidate, sec.sheetLock.salt || "");
    return h === sec.sheetLock.hash;
  }

  function renderLockedSheetCardHTML(sec) {
    const hint = (sec.sheetLock && sec.sheetLock.hint) ? sec.sheetLock.hint : "";
    return `
      <section class="card sheet-locked-card">
        <div class="sheet-locked-icon">🔒</div>
        <h3 class="sheet-locked-title">Sheet Locked — ${escapeHtml(sec.label)}</h3>
        <p class="sheet-locked-sub">This entire sheet is protected with a password. Enter the password to view, edit, hide, or delete this sheet.</p>
        ${hint ? `<div class="sheet-locked-hint">💡 Hint: <strong>${escapeHtml(hint)}</strong></div>` : ""}
        <form id="sheetUnlockForm" class="sheet-locked-form" autocomplete="off">
          <div class="sheet-locked-input-wrap">
            <input type="password" id="sheetUnlockPwdInput" class="sheet-locked-input" placeholder="Enter sheet password..." required />
            <button type="button" id="sheetUnlockToggleEye" class="sheet-locked-eye" title="Show/hide password" aria-label="Show or hide password">👁</button>
          </div>
          <div id="sheetUnlockError" class="sheet-locked-error hidden"></div>
          <button type="submit" class="btn btn-primary btn-sm sheet-locked-btn">🔓 Unlock Sheet</button>
        </form>
      </section>
    `;
  }

  function bindLockedSheetEvents(sec) {
    const input = document.getElementById("sheetUnlockPwdInput");
    const errEl = document.getElementById("sheetUnlockError");
    const eyeBtn = document.getElementById("sheetUnlockToggleEye");
    const form = document.getElementById("sheetUnlockForm");
    if (input) setTimeout(() => input.focus(), 40);
    if (eyeBtn && input) {
      eyeBtn.addEventListener("click", () => {
        input.type = input.type === "password" ? "text" : "password";
        input.focus();
      });
    }
    if (form && input) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const pwd = input.value;
        if (!pwd) return;
        const ok = await verifySheetPassword(sec, pwd);
        if (!ok) {
          if (errEl) {
            errEl.textContent = "Incorrect password — please try again.";
            errEl.classList.remove("hidden");
          }
          input.select();
          return;
        }
        markSheetUnlocked(sec.key, true);
        showToast(`🔓 Unlocked "${sec.label}" for this session`);
        render();
      });
    }
  }

  function openSheetLockModal(sec) {
    if (!sec) return;
    const isProtected = isSheetPasswordProtected(sec);
    if (!isProtected) {
      openExcelToolModal(
        `🔒 Lock Sheet — ${sec.label}`,
        "Protect this entire sheet with a password so nobody can view, edit, or delete it without unlocking",
        `
          <form id="sheetLockSetupForm" class="sheet-lock-modal-form" autocomplete="off">
            <div class="form-field">
              <label for="lockNewPwdInput">New Password</label>
              <input type="password" id="lockNewPwdInput" minlength="4" required placeholder="At least 4 characters..." />
            </div>
            <div class="form-field" style="margin-top:10px;">
              <label for="lockConfirmPwdInput">Confirm Password</label>
              <input type="password" id="lockConfirmPwdInput" minlength="4" required placeholder="Re-enter password..." />
            </div>
            <div class="form-field" style="margin-top:10px;">
              <label for="lockHintInput">Password Hint <em>(Optional)</em></label>
              <input type="text" id="lockHintInput" maxlength="60" placeholder="e.g., Office PIN, birth year..." />
            </div>
            <div id="lockSetupError" class="sheet-locked-error hidden" style="margin-top:8px;"></div>
            <div class="modal-actions" style="margin-top:16px;justify-content:flex-end;gap:8px;">
              <button type="submit" class="btn btn-primary btn-sm">🔒 Lock Entire Sheet</button>
            </div>
          </form>
        `
      );
      const form = document.getElementById("sheetLockSetupForm");
      const errEl = document.getElementById("lockSetupError");
      setTimeout(() => { const n = document.getElementById("lockNewPwdInput"); if (n) n.focus(); }, 40);
      if (form) {
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          const p1 = (document.getElementById("lockNewPwdInput").value || "");
          const p2 = (document.getElementById("lockConfirmPwdInput").value || "");
          const hint = (document.getElementById("lockHintInput").value || "").trim();
          if (p1.length < 4) {
            errEl.textContent = "Password must be at least 4 characters.";
            errEl.classList.remove("hidden");
            return;
          }
          if (p1 !== p2) {
            errEl.textContent = "Passwords do not match.";
            errEl.classList.remove("hidden");
            return;
          }
          const salt = randomSaltHex();
          const hash = await hashSheetPassword(p1, salt);
          sec.sheetLock = { locked: true, salt, hash, hint, lockedAt: new Date().toISOString() };
          markSheetUnlocked(sec.key, false);
          saveJSON(STORAGE_KEY_SECTIONS, state.sections);
          syncWorkspaceToCloud();
          closeDynamicOverlay();
          render();
          showToast(`🔒 "${sec.label}" is now locked with your password!`);
        });
      }
      return;
    }

    openExcelToolModal(
      `🔒 Password Lock — ${sec.label}`,
      "This sheet is currently password-protected (unlocked for this session)",
      `
        <div class="sheet-lock-modal-form">
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
            <button type="button" id="lockNowActionBtn" class="btn btn-primary btn-sm">🔒 Lock Sheet Now</button>
          </div>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:12px 0;" />
          <div class="form-field">
            <label for="lockCurrentPwdInput">Current Password <em>(required to change or remove lock)</em></label>
            <input type="password" id="lockCurrentPwdInput" placeholder="Enter current password..." />
          </div>
          <div class="form-field" style="margin-top:10px;">
            <label for="lockChangeNewPwdInput">New Password <em>(only to change)</em></label>
            <input type="password" id="lockChangeNewPwdInput" minlength="4" placeholder="Enter new password..." />
          </div>
          <div class="form-field" style="margin-top:10px;">
            <label for="lockChangeHintInput">Hint <em>(Optional)</em></label>
            <input type="text" id="lockChangeHintInput" maxlength="60" value="${escapeHtml((sec.sheetLock && sec.sheetLock.hint) || "")}" placeholder="Optional hint..." />
          </div>
          <div id="lockManageError" class="sheet-locked-error hidden" style="margin-top:8px;"></div>
          <div class="modal-actions" style="margin-top:16px;justify-content:space-between;flex-wrap:wrap;gap:8px;">
            <button type="button" id="lockRemoveActionBtn" class="btn btn-danger btn-sm">🔓 Remove Password</button>
            <button type="button" id="lockUpdateActionBtn" class="btn btn-sheet-quick btn-sm">💾 Change Password</button>
          </div>
        </div>
      `
    );
    const errEl = document.getElementById("lockManageError");
    const showErr = (msg) => { errEl.textContent = msg; errEl.classList.remove("hidden"); };
    const lockNowBtn = document.getElementById("lockNowActionBtn");
    if (lockNowBtn) {
      lockNowBtn.addEventListener("click", () => {
        markSheetUnlocked(sec.key, false);
        closeDynamicOverlay();
        render();
        showToast(`🔒 "${sec.label}" locked!`);
      });
    }
    const removeBtn = document.getElementById("lockRemoveActionBtn");
    if (removeBtn) {
      removeBtn.addEventListener("click", async () => {
        const cur = document.getElementById("lockCurrentPwdInput").value || "";
        if (!cur) return showErr("Enter the current password to remove the lock.");
        if (!(await verifySheetPassword(sec, cur))) return showErr("Incorrect current password.");
        delete sec.sheetLock;
        markSheetUnlocked(sec.key, false);
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        closeDynamicOverlay();
        render();
        showToast(`🔓 Password lock removed from "${sec.label}"`);
      });
    }
    const updateBtn = document.getElementById("lockUpdateActionBtn");
    if (updateBtn) {
      updateBtn.addEventListener("click", async () => {
        const cur = document.getElementById("lockCurrentPwdInput").value || "";
        const nextPwd = document.getElementById("lockChangeNewPwdInput").value || "";
        const hint = (document.getElementById("lockChangeHintInput").value || "").trim();
        if (!cur) return showErr("Enter the current password first.");
        if (!(await verifySheetPassword(sec, cur))) return showErr("Incorrect current password.");
        if (nextPwd.length < 4) return showErr("New password must be at least 4 characters.");
        const salt = randomSaltHex();
        const hash = await hashSheetPassword(nextPwd, salt);
        sec.sheetLock = { locked: true, salt, hash, hint, lockedAt: new Date().toISOString() };
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        closeDynamicOverlay();
        showToast(`✓ Password updated for "${sec.label}"`);
      });
    }
  }

  function renderReplacedSheetCardHTML(sec, ro) {
    const link = sec && sec.linkedExcel && !sec.linkedExcel.disabled ? sec.linkedExcel : null;
    const embedInfo = resolveEmbeddableExcelInfo(link);
    const msToken = loadMsToken();
    const isOneDrive = Boolean(link && detectLinkedSheetKind(link.url) === "onedrive");
    const hasMsAuth = Boolean(isOneDrive && msToken && msToken.access_token);
    const isAutoCsv = Boolean(link && (detectLinkedSheetKind(link.url) === "gsheets" || detectLinkedSheetKind(link.url) === "csv"));
    const autoReady = hasMsAuth || isAutoCsv;
    const titleText = (link && link.name) || `${sec.label} — Live Excel Sheet`;
    const embedZoom = getEmbedZoom(link);

    const statusBadge = embedInfo.src
      ? `<span class="linked-badge ok">🟢 Live Excel Sheet</span>`
      : (link && link.url
          ? `<span class="linked-badge warn">🟡 OneDrive Link Added — Finish Embed</span>`
          : `<span class="linked-badge warn">🟡 No Excel Link Yet</span>`);

    let bodyHTML = "";
    if (embedInfo.src) {
      const isOdEmbed = embedInfo.kind === "onedrive";
      bodyHTML = `
        ${isOdEmbed ? `<div class="sheet-embed-hint">💡 Sheet not loading? <button type="button" id="sheetOpenEmbedSetupBtn" class="sheet-embed-hint-link">Paste Embed Code</button>${link && link.url ? ` • <a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer" class="sheet-embed-hint-link">↗ Open in Excel</a>` : ""}</div>` : ""}
        <div class="sheet-replace-embed-wrap">
          <div class="sheet-replace-iframe-stage">
            <iframe id="sheetReplacedIframe" src="${escapeHtml(embedInfo.src)}" class="sheet-replace-iframe" ${getEmbedIframeStyleAttr(embedZoom)} frameborder="0" allowfullscreen allow="clipboard-read; clipboard-write" title="${escapeHtml(titleText)}"></iframe>
          </div>
          ${renderEmbedZoomBarHTML(embedZoom)}
        </div>
      `;
    } else if (link && link.url && embedInfo.needsEmbedCode) {
      bodyHTML = `
        <div class="sheet-onedrive-guide">
          <div class="sheet-onedrive-guide-icon">📗</div>
          <h3>${embedInfo.blockedEmbedPasted ? "That Link Is Blocked Inside Websites (Blank White Box Fix!)" : "OneDrive Excel Link Connected! Choose How to Show It Live"}</h3>
          <p>${embedInfo.blockedEmbedPasted
            ? `<strong>Microsoft blocks regular <code>1drv.ms</code> / <code>onedrive.live.com</code> share links from displaying inside iframes</strong> — that's why it showed a blank white box! Use any of the 3 working options below for <strong>${escapeHtml(sec.label)}</strong>:`
            : `Microsoft blocks short <code>1drv.ms</code> share links from appearing inside other websites directly. Pick any option below so your OneDrive edits appear right here in <strong>${escapeHtml(sec.label)}</strong>:`}</p>
          <div class="sheet-guide-steps">
            <div class="sheet-guide-step">
              <div class="sheet-guide-step-title">1️⃣ Live Excel Inside This Page (10 sec)</div>
              <div class="sheet-guide-step-desc">Open your sheet in OneDrive → click <strong>File → Share → Embed</strong> → copy the Embed code (<code>&lt;iframe ...&gt;</code>) and paste it here. Whatever you edit in OneDrive updates live right here!</div>
              <button type="button" id="sheetOpenEmbedSetupBtn" class="btn btn-primary btn-sm">📋 Paste Embed Code</button>
            </div>
            <div class="sheet-guide-step">
              <div class="sheet-guide-step-title">2️⃣ Automatic 30s Sync (Graph API)</div>
              <div class="sheet-guide-step-desc">Connect your Microsoft account once so every new row &amp; edit in OneDrive syncs automatically into the built-in table every 30 seconds.</div>
              <button type="button" id="sheetGuideConnectMsBtn" class="btn btn-sheet-quick btn-sm">🔐 ${hasMsAuth ? "Sync OneDrive Now" : "Connect Microsoft"}</button>
            </div>
            <div class="sheet-guide-step">
              <div class="sheet-guide-step-title">3️⃣ Open, Drop .xlsx, or Use Google Sheets</div>
              <div class="sheet-guide-step-desc">Migrated personal OneDrive accounts often return HTTP <code>403</code> for embeds even when public. Open in Excel Online, drop the downloaded <code>.xlsx</code> file to mirror all rows immediately, or use <strong>Google Sheets</strong> (100% live embed + 30s auto-sync).</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">↗ Open Excel</a>
                <button type="button" id="sheetGuideDropXlsxBtn" class="btn btn-secondary btn-sm">📥 Drop .xlsx</button>
              </div>
            </div>
          </div>
          <div class="sheet-status-note">
            Status: <strong>${link.embedUrl ? "Embed URL saved (blocked by OneDrive? Try Google Sheets or Drop .xlsx)" : "No OneDrive Embed Code saved yet — only Share Link is attached"}</strong>
          </div>
        </div>
      `;
    } else {
      bodyHTML = `
        <div class="sheet-onedrive-guide">
          <div class="sheet-onedrive-guide-icon">📊</div>
          <h3>Attach an Excel Sheet to Replace This Page</h3>
          <p>Paste any <strong>OneDrive Excel Embed code</strong>, <strong>OneDrive link</strong>, or <strong>Google Sheets link</strong> to display your live online spreadsheet directly inside <strong>${escapeHtml(sec.label)}</strong>.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
            <button type="button" id="sheetEmptyLinkExcelBtn" class="btn btn-primary btn-sm">📗 Paste Excel / OneDrive Link</button>
            <button type="button" id="sheetRestoreBuiltInBtn" class="btn btn-secondary btn-sm">⇄ Back to Built-in Sheet</button>
          </div>
        </div>
      `;
    }

    return `
      <section class="card sheet-replace-card">
        <div class="sheet-replace-bar${embedInfo.src ? "" : " needs-setup"}">
          <div class="sheet-replace-info">
            ${embedInfo.src ? `<button type="button" class="mac-expand-btn js-embed-fullscreen-btn${state.fullScreenSheet ? " active" : ""}" title="${state.fullScreenSheet ? "Shrink back to normal (Esc)" : "Expand Excel sheet to Full Screen"}" aria-label="Expand or shrink Excel sheet">${state.fullScreenSheet ? `<svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="7.5 1.5 7.5 4.5 10.5 4.5"/><polyline points="4.5 10.5 4.5 7.5 1.5 7.5"/></svg>` : `<svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="7 1.5 10.5 1.5 10.5 5"/><polyline points="5 10.5 1.5 10.5 1.5 7"/></svg>`}</button>` : ""}
            ${statusBadge}
            ${link && link.url
              ? `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer" class="sheet-replace-title">📗 ${escapeHtml(titleText)}</a>`
              : `<span class="sheet-replace-title">${escapeHtml(titleText)}</span>`}
            ${link && link.lastSyncSummary ? `<span class="linked-excel-meta">${escapeHtml(link.lastSyncSummary)}</span>` : ""}
          </div>
          <div class="sheet-replace-actions">
            ${embedInfo.src ? `<button type="button" id="sheetReloadEmbedBtn" class="btn btn-secondary btn-sm" title="Reload live Excel view to see latest changes">↻ Reload</button>` : ""}
            ${!ro && autoReady ? `<button type="button" id="linkedSyncNowBtn" class="btn btn-sheet-quick btn-sm" title="Pull latest rows from OneDrive / Google Sheets into built-in records">↻ Sync Data</button>` : ""}
            ${link && link.url ? `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">↗ Open in Excel</a>` : ""}
            ${ro ? "" : `<button type="button" id="linkedSettingsBtn" class="btn btn-secondary btn-sm" title="Edit Excel link, Embed code, or OneDrive API">⚙ Change Link</button>`}
            ${ro ? "" : `<button type="button" id="sheetSwitchToBuiltInBtn" class="btn btn-sheet-quick btn-sm" title="Bring back the built-in 21-column Excel table">⇄ Built-in Sheet</button>`}
            ${ro ? "" : `<button type="button" class="btn btn-sheet-lock btn-sm${isSheetPasswordProtected(sec) ? " protected" : ""}" data-sheet-lock-btn="1" title="${isSheetPasswordProtected(sec) ? "Re-Lock, Change or Remove Sheet Password" : "Lock this entire sheet with a password"}">${isSheetPasswordProtected(sec) ? "🔒 Lock / Pass" : "🔒 Lock"}</button>`}
            ${ro ? "" : `<button type="button" class="btn btn-sheet-hide btn-sm js-sheet-manage-embed-btn" title="Hide or Delete this Excel sheet">✕ Hide / Delete ▾</button>`}
          </div>
        </div>
        ${bodyHTML}
      </section>
    `;
  }

  function renderHiddenSheetCardHTML(sec, ro) {
    const link = sec && sec.linkedExcel && !sec.linkedExcel.disabled && sec.linkedExcel.url ? sec.linkedExcel : null;
    return `
      <section class="card sheet-hidden-card">
        <div class="sheet-hidden-icon">🗂️</div>
        <h3 class="sheet-hidden-title">Sheet Hidden — ${escapeHtml(sec.label)}</h3>
        <p class="sheet-hidden-sub">Your accounting records and any linked OneDrive Excel sheet are 100% safely stored in the cloud. Bring back either sheet, add a new sheet, or delete it anytime.</p>
        <div class="sheet-hidden-actions">
          ${ro ? "" : `<button type="button" id="sheetRestoreBuiltInBtn" class="btn btn-primary btn-sm">↺ Restore Built-in Sheet</button>`}
          ${ro ? "" : (link
            ? `<button type="button" id="sheetRestoreExcelBtn" class="btn btn-excel-replace btn-sm">📗 Restore ${escapeHtml(link.name || "Linked Excel")}</button>`
            : `<button type="button" id="sheetReplaceExcelBtn" class="btn btn-excel-replace btn-sm">📗 Insert OneDrive / Google Excel</button>`)}
          ${ro ? "" : `<button type="button" id="sheetAddNewQuickBtn" class="btn btn-sheet-quick btn-sm">+ Add New Sheet</button>`}
          ${ro ? "" : `<button type="button" id="sheetEmptyLinkExcelBtn" class="btn btn-secondary btn-sm">⚙ Change Excel Link</button>`}
          ${ro ? "" : `<button type="button" class="btn btn-sheet-lock btn-sm${isSheetPasswordProtected(sec) ? " protected" : ""}" data-sheet-lock-btn="1">${isSheetPasswordProtected(sec) ? "🔒 Lock / Pass" : "🔒 Lock Sheet"}</button>`}
          ${ro ? "" : `<button type="button" id="sheetDeleteHiddenBtn" class="btn btn-sheet-delete btn-sm">🗑 Delete Sheet</button>`}
        </div>
      </section>
    `;
  }

  function renderDeletedSheetCardHTML(sec, ro) {
    const existingRows = getYearRecords().filter((r) => r.section === sec.key).length;
    return `
      <section class="card sheet-deleted-card">
        <div class="sheet-deleted-icon">🗑️</div>
        <h3 class="sheet-deleted-title">Sheet Deleted — Add a New Sheet (${escapeHtml(sec.label)})</h3>
        <p class="sheet-deleted-sub">The previous sheet has been removed. Choose any option below to add a brand-new Excel sheet right here anytime.</p>
        <div class="sheet-deleted-actions">
          ${ro ? "" : `<button type="button" id="sheetAddNewBlankBtn" class="btn btn-primary btn-sm">📄 + New Blank Excel Sheet</button>`}
          ${ro ? "" : `<button type="button" id="sheetAddNewWbBtn" class="btn btn-sheet-quick btn-sm">📊 + Blank Excel Grid (Formulas)</button>`}
          ${ro ? "" : `<button type="button" id="sheetOpenExactXlsxBtn" class="btn btn-excel-replace btn-sm">📂 Open .xlsx File Exactly</button>`}
          ${ro ? "" : `<button type="button" id="sheetAddNewExcelLinkBtn" class="btn btn-excel-replace btn-sm">📗 + Link OneDrive / Google Excel</button>`}
          ${ro ? "" : `<button type="button" id="sheetAddNewImportBtn" class="btn btn-secondary btn-sm">📥 + Upload .xlsx / CSV / PDF</button>`}
          ${ro ? "" : `<button type="button" class="btn btn-sheet-lock btn-sm${isSheetPasswordProtected(sec) ? " protected" : ""}" data-sheet-lock-btn="1">${isSheetPasswordProtected(sec) ? "🔒 Lock / Pass" : "🔒 Lock Sheet"}</button>`}
          ${!ro && existingRows > 0 ? `<button type="button" id="sheetRestoreBuiltInBtn" class="btn btn-secondary btn-sm">↺ Open Built-in Table (${existingRows} row${existingRows === 1 ? "" : "s"})</button>` : ""}
        </div>
      </section>
    `;
  }

  function renderLinkedExcelBarHTML(sec, ro) {
    const link = sec && sec.linkedExcel;
    if (!link || link.disabled || !link.url) {
      return "";
    }
    const kind = detectLinkedSheetKind(link.url);
    const isOneDrive = kind === "onedrive";
    const isAutoCsv = kind === "gsheets" || kind === "csv";
    const msToken = loadMsToken();
    const hasMsAuth = Boolean(isOneDrive && msToken && msToken.access_token);
    const isAutoReady = isAutoCsv || hasMsAuth;
    const badgeCls = isAutoReady ? "ok" : "warn";
    const badgeTxt = isAutoReady
      ? (link.autoSync ? "🟢 OneDrive Auto-Sync ON" : (hasMsAuth ? "🟢 OneDrive Connected" : "🟢 Auto-Sync ON"))
      : (isOneDrive ? "🟡 OneDrive Linked" : "🔵 Linked Sheet");
    const noteTxt = isOneDrive
      ? (hasMsAuth
          ? `Connected via Microsoft Graph API • Last sync: ${link.lastSyncAt || "Just now"}`
          : "OneDrive linked — click Connect MS / Setup to enable live Microsoft Graph auto-sync, or Drop .xlsx to mirror instantly.")
      : (link.lastSyncAt ? `Last synced: ${link.lastSyncAt}${link.lastSyncSummary ? " • " + link.lastSyncSummary : ""}` : "Ready to pull new rows automatically.");
    const embedInfo = resolveEmbeddableExcelInfo(link);
    const embedSrc = embedInfo.src;
    const embedZoom = getEmbedZoom(link);
    const embedFrameHTML = (embedSrc && link.embedOpen)
      ? `
        <div class="linked-embed-frame-wrap" id="linkedEmbedFrameWrap">
          <div class="linked-embed-frame-head">
            <span>📊 Live OneDrive Excel — ${escapeHtml(link.name || sec.label)}</span>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              ${ro ? "" : `<button type="button" class="btn btn-excel-replace btn-sm js-switch-full-excel" title="Hide the old table underneath and show ONLY this OneDrive Excel sheet full size">★ Only This Excel</button>`}
              ${ro ? "" : `<button type="button" class="btn btn-sheet-delete btn-sm js-delete-old-keep-excel" title="Delete old built-in rows below and keep ONLY this OneDrive Excel sheet">🗑 Delete Old Sheet</button>`}
              <a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">↗ Full Tab</a>
              ${ro ? "" : `<button type="button" id="linkedCloseEmbedBtn" class="btn btn-secondary btn-sm">✕ Hide Preview</button>`}
            </div>
          </div>
          <div class="linked-embed-iframe-stage">
            <iframe src="${escapeHtml(embedSrc)}" class="linked-embed-iframe" ${getEmbedIframeStyleAttr(embedZoom)} frameborder="0" allowfullscreen allow="clipboard-read; clipboard-write" title="Live Excel View"></iframe>
          </div>
          ${renderEmbedZoomBarHTML(embedZoom)}
        </div>
      `
      : "";

    return `
      <div class="linked-excel-bar ${badgeCls}" id="linkedExcelBar">
        <div class="linked-excel-info">
          <span class="linked-badge ${badgeCls}">${badgeTxt}</span>
          <a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer" class="linked-excel-name" title="${escapeHtml(noteTxt)}">
            📗 ${escapeHtml(link.name || "Linked Excel Sheet")}
          </a>
          ${link.lastSyncSummary ? `<span class="linked-excel-meta">${escapeHtml(link.lastSyncSummary)}</span>` : ""}
        </div>
        <div class="linked-excel-actions">
          <a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">↗ Open Excel</a>
          ${embedSrc ? `<button type="button" id="linkedToggleEmbedBtn" class="btn btn-secondary btn-sm">${link.embedOpen ? "▾ Hide Embed" : "📺 Live View"}</button>` : ""}
          ${ro ? "" : `
            <button type="button" class="btn btn-excel-replace btn-sm js-switch-full-excel" title="Hide old table underneath and show ONLY this Excel sheet full size">★ Only Excel</button>
            <button type="button" class="btn btn-sheet-delete btn-sm js-delete-old-keep-excel" title="Delete old built-in table rows and keep ONLY this linked Excel sheet">🗑 Delete Old Sheet</button>
            ${isAutoReady
              ? `<button type="button" id="linkedSyncNowBtn" class="btn btn-sheet-quick btn-sm" title="Fetch & mirror latest rows + columns automatically">↻ Sync Now</button>`
              : `<button type="button" id="linkedSyncNowBtn" class="btn btn-sheet-quick btn-sm" title="Connect Microsoft API / Auto-Sync">${link.msClientId ? "🔐 Connect Microsoft" : "↻ Auto-Sync Setup"}</button>`}
            <button type="button" id="linkedImportFileBtn" class="btn btn-secondary btn-sm" title="Drop downloaded .xlsx file directly into ${escapeHtml(sec.label)}">📥 Drop .xlsx</button>
            <button type="button" id="linkedSettingsBtn" class="btn btn-secondary btn-sm" title="Configure OneDrive API Client ID, Embed URL, or Link">⚙ Link</button>
          `}
        </div>
      </div>
      ${embedFrameHTML}
    `;
  }

  async function applySyncedParsedFileToSection(sec, parsed) {
    const rows = (parsed && parsed.rows) || [];
    let createdCols = 0;
    const colIdRemap = {};
    if (!Array.isArray(sec.extraColumns)) sec.extraColumns = [];
    const detectedCols = (parsed && parsed.detectedColumnsBySection && parsed.detectedColumnsBySection[sec.key]) || [];
    detectedCols.forEach((col) => {
      const existing = sec.extraColumns.find((x) => x.id === col.id || x.label.toLowerCase() === String(col.label || "").toLowerCase());
      if (existing) {
        colIdRemap[col.id] = existing.id;
      } else {
        sec.extraColumns.push({ id: col.id, label: String(col.label || "Column").slice(0, 60), type: col.type || "text" });
        colIdRemap[col.id] = col.id;
        createdCols++;
      }
    });

    // Map existing records in this section by signature OR exact docNo+name so updates & new rows both mirror cleanly!
    const existingSigSet = new Set();
    const byDocOrName = new Map();
    state.records.filter((r) => r.section === sec.key).forEach((r) => {
      const nm = (r.name || "").trim().toLowerCase();
      const doc = (r.docNo || "").trim().toLowerCase();
      existingSigSet.add(`${nm}|${doc}|${r.date || ""}|${Number(r.cost) || 0}`);
      if (doc && nm) byDocOrName.set(`dn:${doc}|${nm}`, r);
      else if (doc) byDocOrName.set(`d:${doc}`, r);
    });

    const added = [];
    const updated = [];
    const now = Date.now();

    rows.forEach((row, i) => {
      const rawExtra = (row.extra && typeof row.extra === "object") ? row.extra : {};
      const mappedExtra = {};
      for (const [k, v] of Object.entries(rawExtra)) {
        if (v == null || String(v).trim() === "") continue;
        mappedExtra[colIdRemap[k] || k] = v;
      }
      const cleanName = String(row.name || "").trim() || (row.docNo ? `Worker ${row.docNo}` : `Row ${i + 1}`);
      const cleanDoc = String(row.docNo || "").trim();
      const cleanDate = row.date || todayISO();
      const cleanCost = Math.max(0, Number(row.cost) || 0);
      const cleanPaid = Math.max(0, Number(row.paid) || 0);
      const cleanType = String(row.type || "").trim();
      const cleanStatus = String(row.status || "Pending").trim();
      const cleanNotes = String(row.notes || "").trim();

      const sig = `${cleanName.toLowerCase()}|${cleanDoc.toLowerCase()}|${cleanDate}|${cleanCost}`;
      if (existingSigSet.has(sig)) return;

      const matchRec = (cleanDoc && byDocOrName.get(`dn:${cleanDoc.toLowerCase()}|${cleanName.toLowerCase()}`))
        || (cleanDoc && byDocOrName.get(`d:${cleanDoc.toLowerCase()}`));

      if (matchRec) {
        let changed = false;
        if (cleanStatus && matchRec.status !== cleanStatus) { matchRec.status = cleanStatus; changed = true; }
        if (matchRec.cost !== cleanCost) { matchRec.cost = cleanCost; changed = true; }
        if (matchRec.paid !== cleanPaid) { matchRec.paid = cleanPaid; changed = true; }
        if (cleanNotes && matchRec.notes !== cleanNotes) { matchRec.notes = cleanNotes; changed = true; }
        if (!matchRec.extra || typeof matchRec.extra !== "object") matchRec.extra = {};
        for (const [ek, ev] of Object.entries(mappedExtra)) {
          if (matchRec.extra[ek] !== ev) { matchRec.extra[ek] = ev; changed = true; }
        }
        if (changed) updated.push(matchRec);
        existingSigSet.add(sig);
        return;
      }

      const rec = {
        id: `lnk-${now}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        section: sec.key,
        date: cleanDate,
        name: cleanName,
        docNo: cleanDoc,
        type: cleanType,
        status: cleanStatus,
        cost: cleanCost,
        paid: cleanPaid,
        notes: cleanNotes,
        extra: mappedExtra,
      };
      existingSigSet.add(sig);
      added.push(rec);
    });

    if (added.length > 0) {
      state.records = [...added, ...state.records];
    }
    if (added.length > 0 || updated.length > 0) {
      saveJSON(STORAGE_KEY_RECORDS, state.records);
      runCloudWrite(async (cloud, uid) => {
        for (const rec of [...added, ...updated]) await cloud.saveRecord(uid, rec);
      });
    }
    return { added: added.length, updated: updated.length, createdCols };
  }

  async function syncLinkedExcelNow(sec, silent) {
    if (isViewerMode() || !sec || !sec.linkedExcel || !sec.linkedExcel.url) return;
    const link = sec.linkedExcel;
    const kind = detectLinkedSheetKind(link.url);
    const clientId = (link.msClientId || localStorage.getItem(STORAGE_KEY_MS_CLIENT) || "").trim();

    if (kind === "onedrive") {
      const token = await getValidMsAccessToken(clientId);
      if (!token) {
        if (!silent) {
          if (clientId) startMicrosoftGraphAuth(sec, clientId);
          else openLinkedExcelModal(sec);
        }
        return;
      }
      if (!window.ZFImporter) {
        if (!silent) showToast("Importer module not ready — refresh page");
        return;
      }
      const btn = document.getElementById("linkedSyncNowBtn");
      if (btn) { btn.disabled = true; btn.textContent = "↻ Syncing..."; }
      try {
        const xlsxFile = await fetchOneDriveExcelFileViaGraph(link.url, link.name, token);
        const parsed = await window.ZFImporter.parseFiles([xlsxFile], state.sections, sec.key, sec.key);
        const res = await applySyncedParsedFileToSection(sec, parsed);
        const stamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        link.lastSyncAt = stamp;
        link.lastSyncSummary = res.added || res.updated
          ? `+${res.added} new${res.updated ? `, ${res.updated} updated` : ""} (${stamp})`
          : `Synced (${stamp})`;
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        if (!silent || res.added > 0 || res.updated > 0 || res.createdCols > 0) {
          showToast(res.added > 0 || res.updated > 0
            ? `↻ OneDrive Synced: +${res.added} new, ${res.updated} updated${res.createdCols ? `, +${res.createdCols} cols` : ""}`
            : `✓ ${sec.label} matches OneDrive`);
        }
        if (res.added > 0 || res.updated > 0 || res.createdCols > 0 || !silent) renderPreservingTableScroll(null);
      } catch (err) {
        link.lastSyncSummary = "OneDrive sync error";
        if (!silent) showToast("OneDrive sync error: " + (err && err.message ? err.message : String(err)));
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = "↻ Sync Now"; }
      }
      return;
    }

    if (kind !== "gsheets" && kind !== "csv") {
      if (!silent) openLinkedExcelModal(sec);
      return;
    }
    if (!window.ZFImporter) {
      if (!silent) showToast("Importer module not ready — refresh page");
      return;
    }
    const fetchUrl = toCsvFetchUrl(link.url);
    const btn = document.getElementById("linkedSyncNowBtn");
    if (btn) { btn.disabled = true; btn.textContent = "↻ Syncing..."; }
    try {
      const res = await fetch(fetchUrl, { cache: "no-store" });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} — make sure the Google Sheet is set to "Anyone with the link" or "Publish to web (CSV)"`);
      }
      const csvText = await res.text();
      if (!csvText || /^\s*<!doctype html/i.test(csvText) || /^\s*<html/i.test(csvText)) {
        throw new Error("Server returned a login HTML page instead of CSV data. Publish the sheet as CSV to enable automatic sync.");
      }
      const fakeFile = new File([csvText], (link.name || "linked-sheet") + ".csv", { type: "text/csv" });
      const parsed = await window.ZFImporter.parseFiles([fakeFile], state.sections, sec.key, sec.key);
      const summary = await applySyncedParsedFileToSection(sec, parsed);

      const stamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      link.lastSyncAt = stamp;
      link.lastSyncSummary = summary.added > 0 || summary.updated > 0
        ? `+${summary.added} new${summary.updated ? `, ${summary.updated} upd` : ""} (${stamp})`
        : `Up to date (${stamp})`;
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();

      if (!silent || summary.added > 0 || summary.updated > 0 || summary.createdCols > 0) {
        showToast(summary.added > 0 || summary.updated > 0
          ? `↻ Synced +${summary.added} new row(s)${summary.createdCols ? ` + ${summary.createdCols} new col(s)` : ""} into ${sec.label}!`
          : `✓ ${sec.label} is already up to date`);
      }
      if (summary.added > 0 || summary.updated > 0 || summary.createdCols > 0 || !silent) renderPreservingTableScroll(null);
    } catch (err) {
      link.lastSyncSummary = "Sync error";
      if (!silent) {
        showToast("Sync failed: " + (err && err.message ? err.message : String(err)));
      }
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "↻ Sync Now"; }
    }
  }

  function openLinkedExcelModal(sec, defaultReplaceMode) {
    if (isViewerMode() || !sec) return;
    const link = sec.linkedExcel && !sec.linkedExcel.disabled ? sec.linkedExcel : { name: "", url: "", embedUrl: "", msClientId: "", autoSync: true };
    const savedCid = (link.msClientId || localStorage.getItem(STORAGE_KEY_MS_CLIENT) || "").trim();
    const msTok = loadMsToken();
    const hasMsAuth = Boolean(msTok && msTok.access_token);
    const kind = detectLinkedSheetKind(link.url);
    const isOneDrive = kind === "onedrive";
    const replaceChecked = defaultReplaceMode === true || getSheetDisplayMode(sec) === "excel-embed";
    const statusBox = isOneDrive
      ? (hasMsAuth
          ? `<div class="linked-modal-notice ok"><strong>🟢 Microsoft OneDrive Connected!</strong> Auto-sync pulls new rows &amp; updates from <strong>${escapeHtml(link.name || "OneDrive")}</strong> automatically every 30s.</div>`
          : `<div class="linked-modal-notice warn">
               <strong>Microsoft OneDrive Live Sheet &amp; Auto-Sync Setup:</strong><br/>
               1️⃣ <strong>Show Live Excel Here (10 sec, No Azure):</strong> Open Excel in OneDrive → <em>File → Share → Embed</em> → copy the Embed code &amp; paste it in <strong>Embed URL / &lt;iframe&gt;</strong> below.<br/>
               2️⃣ <strong>Automatic 30s Row Sync:</strong> Paste your Microsoft Azure SPA <code>Application (client) ID</code> &amp; click <strong>🔐 Connect Microsoft</strong>.<br/>
               3️⃣ <strong>Instant Copy:</strong> Click <strong>📥 Drop .xlsx File</strong> to clone all columns &amp; rows right now.
             </div>`)
      : (kind === "gsheets" || kind === "csv"
          ? `<div class="linked-modal-notice ok"><strong>🟢 Live Embed + 30s Auto-Sync Supported!</strong> Google Sheets shows live inside this page AND auto-syncs new rows &amp; columns every 30 seconds.</div>`
          : `<div class="linked-modal-notice">Paste any <strong>OneDrive Excel link</strong>, <strong>Embed &lt;iframe&gt; code</strong>, or <strong>Google Sheets link</strong>.</div>`);

    openExcelToolModal(
      `Linked Excel — ${sec.label}`,
      "Replace built-in sheet with live OneDrive / Google Excel & auto-sync",
      `
        <div class="linked-modal-form">
          ${statusBox}
          <div class="form-field">
            <label for="lnkNameInput">Sheet / File Name</label>
            <input type="text" id="lnkNameInput" value="${escapeHtml(link.name || "")}" placeholder="e.g., Al Jubail Office 101.xlsx" />
          </div>
          <div class="form-field" style="margin-top:9px;">
            <label for="lnkUrlInput">OneDrive / Excel / Google Sheets Share URL</label>
            <input type="url" id="lnkUrlInput" value="${escapeHtml(link.url || "")}" placeholder="https://1drv.ms/x/... or https://docs.google.com/spreadsheets/..." />
          </div>
          <div class="form-field" style="margin-top:9px;">
            <label for="lnkEmbedInput">Embed URL or &lt;iframe&gt; Code <em>(Paste OneDrive File → Share → Embed code to show live inside ${escapeHtml(sec.label)})</em></label>
            <input type="text" id="lnkEmbedInput" value="${escapeHtml(link.embedUrl || "")}" placeholder="Paste OneDrive File → Share → Embed code or URL..." />
          </div>
          <div class="form-field" style="margin-top:9px;">
            <label for="lnkMsClientInput">Microsoft Azure App Client ID <em>(Optional — for 30s background OneDrive Graph Sync)</em></label>
            <input type="text" id="lnkMsClientInput" value="${escapeHtml(savedCid)}" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" />
          </div>
          <label class="linked-auto-check">
            <input type="checkbox" id="lnkReplaceModeCheck" ${replaceChecked ? "checked" : ""} />
            <span><strong>Replace built-in sheet</strong> with this live Excel view inside ${escapeHtml(sec.label)} (you can switch back anytime)</span>
          </label>
          <label class="linked-auto-check">
            <input type="checkbox" id="lnkAutoSyncCheck" ${link.autoSync !== false ? "checked" : ""} />
            <span>Auto-sync new rows every 30 seconds while viewing this sheet</span>
          </label>
          <div class="modal-actions" style="margin-top:16px;justify-content:space-between;flex-wrap:wrap;gap:8px;">
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${link.url ? `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">↗ Open Excel</a>` : ""}
              <button type="button" id="lnkModalImportBtn" class="btn btn-sheet-quick btn-sm">📥 Drop .xlsx File</button>
              <button type="button" id="lnkConnectMsBtn" class="btn btn-primary btn-sm">🔐 ${hasMsAuth ? "Reconnect Microsoft" : "Connect Microsoft"}</button>
              ${hasMsAuth ? `<button type="button" id="lnkDisconnectMsBtn" class="btn btn-secondary btn-sm">Sign Out MS</button>` : ""}
              ${link.url ? `<button type="button" id="lnkRemoveBtn" class="btn btn-danger btn-sm">Unlink</button>` : ""}
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" id="lnkSaveSyncBtn" class="btn btn-primary btn-sm">Save &amp; Show Excel</button>
            </div>
          </div>
        </div>
      `
    );

    const impBtn = document.getElementById("lnkModalImportBtn");
    if (impBtn) impBtn.addEventListener("click", () => { closeDynamicOverlay(); openImportModal(sec.key); });

    const msConnectBtn = document.getElementById("lnkConnectMsBtn");
    if (msConnectBtn) {
      msConnectBtn.addEventListener("click", () => {
        const cid = (document.getElementById("lnkMsClientInput").value || "").trim();
        const nextName = (document.getElementById("lnkNameInput").value || "").trim() || "Linked Excel";
        const nextUrl = (document.getElementById("lnkUrlInput").value || "").trim();
        const nextEmbed = extractEmbedSrc(document.getElementById("lnkEmbedInput").value || "");
        if (nextUrl) {
          sec.linkedExcel = {
            ...(sec.linkedExcel || {}),
            name: nextName,
            url: nextUrl,
            embedUrl: nextEmbed,
            msClientId: cid,
            autoSync: Boolean(document.getElementById("lnkAutoSyncCheck").checked),
            disabled: false,
          };
          saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        }
        startMicrosoftGraphAuth(sec, cid);
      });
    }

    const msDisBtn = document.getElementById("lnkDisconnectMsBtn");
    if (msDisBtn) {
      msDisBtn.addEventListener("click", () => {
        saveMsToken(null);
        closeDynamicOverlay();
        showToast("Disconnected Microsoft OneDrive token");
        renderPreservingTableScroll(null);
      });
    }

    const remBtn = document.getElementById("lnkRemoveBtn");
    if (remBtn) {
      remBtn.addEventListener("click", () => {
        if (!confirm(`Remove linked Excel URL from "${sec.label}"?`)) return;
        sec.linkedExcel = { url: "", name: "", embedUrl: "", embedOpen: false, msClientId: "", autoSync: false, disabled: true };
        if (sec.sheetDisplayMode === "excel-embed") sec.sheetDisplayMode = "builtin";
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        closeDynamicOverlay();
        showToast("Linked Excel removed");
        renderPreservingTableScroll(null);
      });
    }

    const saveBtn = document.getElementById("lnkSaveSyncBtn");
    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        const nextName = (document.getElementById("lnkNameInput").value || "").trim() || "Linked Excel";
        const nextUrl = (document.getElementById("lnkUrlInput").value || "").trim();
        const nextEmbed = extractEmbedSrc(document.getElementById("lnkEmbedInput").value || "");
        const nextCid = (document.getElementById("lnkMsClientInput").value || "").trim();
        const nextAuto = Boolean(document.getElementById("lnkAutoSyncCheck").checked);
        const wantReplace = Boolean(document.getElementById("lnkReplaceModeCheck").checked);
        if (!nextUrl && !nextEmbed) {
          showToast("Please paste a valid OneDrive / Excel URL or Embed code");
          return;
        }
        if (nextCid) localStorage.setItem(STORAGE_KEY_MS_CLIENT, nextCid);
        const embedCheck = nextEmbed ? classifyEmbedCandidate(nextEmbed) : null;
        const embedIsBlocked = Boolean(embedCheck && embedCheck.needsEmbedCode);
        const cleanEmbed = embedIsBlocked ? "" : nextEmbed;
        const finalUrl = nextUrl || nextEmbed;
        const nextKind = detectLinkedSheetKind(finalUrl);
        sec.linkedExcel = {
          name: nextName,
          url: finalUrl,
          embedUrl: cleanEmbed,
          embedOpen: Boolean(cleanEmbed && !wantReplace),
          embedZoom: getEmbedZoom(link),
          msClientId: nextCid,
          autoSync: nextAuto,
          lastSyncAt: link.lastSyncAt || "",
          lastSyncSummary: link.lastSyncSummary || "",
          disabled: false,
        };
        sec.sheetDisplayMode = wantReplace ? "excel-embed" : "builtin";
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
        closeDynamicOverlay();
        renderPreservingTableScroll(null);
        if (nextKind === "gsheets" || nextKind === "csv" || (nextKind === "onedrive" && loadMsToken())) {
          syncLinkedExcelNow(sec, false);
        } else if (embedIsBlocked) {
          showToast("⚠️ Regular OneDrive link can't load inside an iframe. Paste File → Share → Embed code instead.");
        } else if (cleanEmbed) {
          showToast(`📗 Live Excel sheet loaded inside ${sec.label}!`);
        } else {
          showToast("🔗 Link saved! Paste Embed code for live view or Connect Microsoft for 30s auto-sync.");
        }
      });
    }
  }

  let lastAutoSyncAttemptMs = 0;
  function setupLinkedAutoSyncTimer(sec) {
    if (linkedAutoSyncTimer) {
      clearInterval(linkedAutoSyncTimer);
      linkedAutoSyncTimer = null;
    }
    if (!sec || isViewerMode() || !sec.linkedExcel || !sec.linkedExcel.autoSync || !sec.linkedExcel.url) return;
    const kind = detectLinkedSheetKind(sec.linkedExcel.url);
    const hasMs = kind === "onedrive" && Boolean(loadMsToken());
    if (kind !== "gsheets" && kind !== "csv" && !hasMs) return;
    const now = Date.now();
    if (now - lastAutoSyncAttemptMs > 25000) {
      lastAutoSyncAttemptMs = now;
      setTimeout(() => {
        if (state.view === sec.key && !document.hidden) {
          syncLinkedExcelNow(sec, true);
        }
      }, 650);
    }
    linkedAutoSyncTimer = setInterval(() => {
      if (state.view === sec.key && !document.hidden) {
        lastAutoSyncAttemptMs = Date.now();
        syncLinkedExcelNow(sec, true);
      }
    }, 30000);
  }

  function bindDetailEvents(sec) {
    setupLinkedAutoSyncTimer(sec);
    document.body.classList.toggle("excel-fullscreen", Boolean(state.fullScreenSheet && state.view !== "home"));

    // Wire Replace / Hide / Restore Sheet buttons (active in ALL 3 display modes!)
    const setModeAndRender = (mode, toastMsg) => {
      if (isViewerMode()) return;
      sec.sheetDisplayMode = mode;
      commitActiveSubSheet(sec);
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
      render();
      if (toastMsg) showToast(toastMsg);
    };

    const replaceExcelBtn = document.getElementById("sheetReplaceExcelBtn");
    if (replaceExcelBtn) {
      replaceExcelBtn.addEventListener("click", () => {
        const hasLink = Boolean(sec.linkedExcel && !sec.linkedExcel.disabled && (sec.linkedExcel.url || sec.linkedExcel.embedUrl));
        if (hasLink) {
          setModeAndRender("excel-embed", `Switched ${sec.label} to Live Excel mode`);
        } else {
          openLinkedExcelModal(sec, true);
        }
      });
    }
    const hideBuiltInBtn = document.getElementById("sheetHideBuiltInBtn");
    if (hideBuiltInBtn) {
      hideBuiltInBtn.addEventListener("click", () => {
        setModeAndRender("hidden", `Sheet hidden — click "Restore Built-in Sheet" anytime to bring it back`);
      });
    }
    const hideExcelBtn = document.getElementById("sheetHideExcelBtn");
    if (hideExcelBtn) {
      hideExcelBtn.addEventListener("click", () => {
        setModeAndRender("hidden", `Excel sheet hidden — click Restore anytime`);
      });
    }
    const deleteBuiltInBtn = document.getElementById("sheetDeleteBuiltInBtn");
    if (deleteBuiltInBtn) {
      deleteBuiltInBtn.addEventListener("click", () => deleteActiveSubSheet(sec));
    }
    const handleDeleteOldKeepExcel = () => {
      if (isViewerMode()) return;
      const oldRecs = state.records.filter((r) => r.section === sec.key);
      const removedIds = oldRecs.map((r) => r.id);
      const msg = oldRecs.length
        ? `Delete the old built-in table (${oldRecs.length} row${oldRecs.length === 1 ? "" : "s"}) in "${sec.label}" and keep ONLY the linked OneDrive Excel sheet?`
        : `Delete the old built-in table in "${sec.label}" and keep ONLY the linked OneDrive Excel sheet?`;
      if (!confirm(msg)) return;
      if (oldRecs.length) {
        state.records = state.records.filter((r) => r.section !== sec.key);
        saveJSON(STORAGE_KEY_RECORDS, state.records);
        if (removedIds.length) deleteRecordsFromCloud(removedIds);
      }
      sec.extraColumns = [];
      sec.hiddenCols = [];
      sec.sheetLayout = "";
      sec.ivLabels = {};
      sec.bannerTitle = "";
      sec.sheetDisplayMode = "excel-embed";
      if (sec.linkedExcel) sec.linkedExcel.embedOpen = false;
      commitActiveSubSheet(sec);
      resetExcelSelectionForSection("");
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      syncWorkspaceToCloud();
      render();
      showToast(`🗑 Old table deleted — ONLY live OneDrive Excel sheet remains in ${sec.label}!`);
    };
    document.querySelectorAll(".js-delete-this-sheet").forEach((btn) => {
      btn.addEventListener("click", () => {
        const hasLinked = Boolean(sec.linkedExcel && !sec.linkedExcel.disabled && sec.linkedExcel.url);
        if (hasLinked) handleDeleteOldKeepExcel();
        else deleteActiveSubSheet(sec);
      });
    });
    const deleteExcelBtn = document.getElementById("sheetDeleteExcelBtn");
    if (deleteExcelBtn) {
      deleteExcelBtn.addEventListener("click", () => {
        if (isViewerMode()) return;
        const linkName = (sec.linkedExcel && sec.linkedExcel.name) || "linked Excel sheet";
        if (!confirm(`Delete "${linkName}" from ${sec.label}? You can add a new Excel or built-in sheet right after.`)) return;
        sec.linkedExcel = { url: "", name: "", embedUrl: "", embedOpen: false, msClientId: "", autoSync: false, disabled: true };
        setModeAndRender("deleted", `🗑 Deleted "${linkName}" — add a new sheet anytime below`);
      });
    }
    const deleteHiddenBtn = document.getElementById("sheetDeleteHiddenBtn");
    if (deleteHiddenBtn) {
      deleteHiddenBtn.addEventListener("click", () => deleteActiveSubSheet(sec));
    }
    const addNewQuickBtn = document.getElementById("sheetAddNewQuickBtn");
    if (addNewQuickBtn) {
      addNewQuickBtn.addEventListener("click", () => openAddSubSheetModal(sec));
    }
    const addNewBlankBtn = document.getElementById("sheetAddNewBlankBtn");
    if (addNewBlankBtn) {
      addNewBlankBtn.addEventListener("click", () => {
        sec.sheetLayout = "";
        setModeAndRender("builtin", `📄 Created fresh blank sheet in ${sec.label}`);
      });
    }
    const addNewWbBtn = document.getElementById("sheetAddNewWbBtn");
    if (addNewWbBtn) {
      addNewWbBtn.addEventListener("click", () => {
        sec.workbookData = createBlankWorkbookData(sec.label);
        sec.sheetLayout = "excel-workbook";
        setModeAndRender("builtin", `📊 Created Excel Worksheet with Formulas in ${sec.label}`);
      });
    }
    const openExactXlsxBtn = document.getElementById("sheetOpenExactXlsxBtn");
    if (openExactXlsxBtn) {
      openExactXlsxBtn.addEventListener("click", () => {
        sec.sheetDisplayMode = "builtin";
        commitActiveSubSheet(sec);
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        openImportModal(sec.key);
      });
    }
    document.querySelectorAll(".js-sheet-manage-menu-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openO365SheetManageMenu(
          btn,
          sec,
          false,
          () => setModeAndRender("hidden", `Sheet hidden — click "Restore Built-in Sheet" anytime to bring it back`),
          () => {
            const hasLinked = Boolean(sec.linkedExcel && !sec.linkedExcel.disabled && sec.linkedExcel.url);
            if (hasLinked) handleDeleteOldKeepExcel();
            else deleteActiveSubSheet(sec);
          }
        );
      });
    });
    document.querySelectorAll(".js-sheet-manage-embed-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openO365SheetManageMenu(
          btn,
          sec,
          true,
          () => setModeAndRender("hidden", `Excel sheet hidden — click Restore anytime`),
          () => {
            if (isViewerMode()) return;
            const linkName = (sec.linkedExcel && sec.linkedExcel.name) || "linked Excel sheet";
            if (!confirm(`Delete "${linkName}" from ${sec.label}? You can add a new Excel or built-in sheet right after.`)) return;
            sec.linkedExcel = { url: "", name: "", embedUrl: "", embedOpen: false, msClientId: "", autoSync: false, disabled: true };
            setModeAndRender("deleted", `🗑 Deleted "${linkName}" — add a new sheet anytime below`);
          }
        );
      });
    });

    // Built-in Excel bottom-right zoom controls (zooms ONLY the Excel sheet table)
    const setTableZoom = (nextZoom) => {
      const z = Math.min(200, Math.max(50, Math.round(Number(nextZoom) || 100)));
      updateSheetViewSetting(sec, (st) => { st.zoom = z; });
    };
    document.querySelectorAll(".js-sheet-zoom-out").forEach((b) => {
      b.addEventListener("click", () => setTableZoom((Number(getSheetStyle(sec).zoom) || 100) - 10));
    });
    document.querySelectorAll(".js-sheet-zoom-in").forEach((b) => {
      b.addEventListener("click", () => setTableZoom((Number(getSheetStyle(sec).zoom) || 100) + 10));
    });
    document.querySelectorAll(".js-sheet-zoom-reset").forEach((b) => {
      b.addEventListener("click", () => setTableZoom(100));
    });
    document.querySelectorAll(".js-sheet-zoom-slider").forEach((sl) => {
      sl.addEventListener("change", () => setTableZoom(Number(sl.value)));
    });

    document.querySelectorAll("[data-sheet-lock-btn]").forEach((btn) => {
      btn.addEventListener("click", () => openSheetLockModal(sec));
    });
    const addNewExcelLinkBtn = document.getElementById("sheetAddNewExcelLinkBtn");
    if (addNewExcelLinkBtn) {
      addNewExcelLinkBtn.addEventListener("click", () => openLinkedExcelModal(sec, true));
    }
    const addNewImportBtn = document.getElementById("sheetAddNewImportBtn");
    if (addNewImportBtn) {
      addNewImportBtn.addEventListener("click", () => {
        sec.sheetDisplayMode = "builtin";
        commitActiveSubSheet(sec);
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        openImportModal(sec.key);
      });
    }
    const switchToBuiltInBtn = document.getElementById("sheetSwitchToBuiltInBtn");
    if (switchToBuiltInBtn) {
      switchToBuiltInBtn.addEventListener("click", () => {
        setModeAndRender("builtin", `Restored built-in ${sec.label} table`);
      });
    }
    const restoreBuiltInBtn = document.getElementById("sheetRestoreBuiltInBtn");
    if (restoreBuiltInBtn) {
      restoreBuiltInBtn.addEventListener("click", () => {
        setModeAndRender("builtin", `Restored built-in ${sec.label} table`);
      });
    }
    const restoreExcelBtn = document.getElementById("sheetRestoreExcelBtn");
    if (restoreExcelBtn) {
      restoreExcelBtn.addEventListener("click", () => {
        setModeAndRender("excel-embed", `Restored linked Excel sheet`);
      });
    }
    document.querySelectorAll(".js-switch-full-excel").forEach((btn) => {
      btn.addEventListener("click", () => {
        setModeAndRender("excel-embed", `Showing ONLY live OneDrive Excel sheet in ${sec.label}`);
      });
    });
    document.querySelectorAll(".js-delete-old-keep-excel").forEach((btn) => {
      btn.addEventListener("click", handleDeleteOldKeepExcel);
    });
    const reloadEmbedBtn = document.getElementById("sheetReloadEmbedBtn");
    if (reloadEmbedBtn) {
      reloadEmbedBtn.addEventListener("click", () => {
        const frame = document.getElementById("sheetReplacedIframe");
        if (frame) {
          const curSrc = frame.getAttribute("src") || "";
          frame.setAttribute("src", curSrc);
          showToast("↻ Reloaded live Excel sheet");
        }
      });
    }
    const openEmbedSetupBtn = document.getElementById("sheetOpenEmbedSetupBtn");
    if (openEmbedSetupBtn) openEmbedSetupBtn.addEventListener("click", () => openLinkedExcelModal(sec, true));
    const emptyLinkExcelBtn = document.getElementById("sheetEmptyLinkExcelBtn");
    if (emptyLinkExcelBtn) emptyLinkExcelBtn.addEventListener("click", () => openLinkedExcelModal(sec, true));
    const guideConnectMsBtn = document.getElementById("sheetGuideConnectMsBtn");
    if (guideConnectMsBtn) {
      guideConnectMsBtn.addEventListener("click", () => {
        const tok = loadMsToken();
        if (tok && tok.access_token) syncLinkedExcelNow(sec, false);
        else openLinkedExcelModal(sec, true);
      });
    }
    const guideDropXlsxBtn = document.getElementById("sheetGuideDropXlsxBtn");
    if (guideDropXlsxBtn) guideDropXlsxBtn.addEventListener("click", () => openImportModal(sec.key));

    const lnkSyncBtn = document.getElementById("linkedSyncNowBtn");
    if (lnkSyncBtn) lnkSyncBtn.addEventListener("click", () => syncLinkedExcelNow(sec, false));
    const lnkImpBtn = document.getElementById("linkedImportFileBtn");
    if (lnkImpBtn) lnkImpBtn.addEventListener("click", () => openImportModal(sec.key));
    const lnkSetBtn = document.getElementById("linkedSettingsBtn");
    if (lnkSetBtn) lnkSetBtn.addEventListener("click", () => openLinkedExcelModal(sec, getSheetDisplayMode(sec) === "excel-embed"));

    bindEmbedZoomControls(sec);

    if (getSheetDisplayMode(sec) !== "builtin") {
      return;
    }

    bindExcelRibbonAndSelectionEvents(sec);
    const lnkToggleEmbed = document.getElementById("linkedToggleEmbedBtn");
    if (lnkToggleEmbed) {
      lnkToggleEmbed.addEventListener("click", () => {
        if (sec.linkedExcel) {
          sec.linkedExcel.embedOpen = !sec.linkedExcel.embedOpen;
          saveJSON(STORAGE_KEY_SECTIONS, state.sections);
          renderPreservingTableScroll(null);
        }
      });
    }
    const lnkCloseEmbed = document.getElementById("linkedCloseEmbedBtn");
    if (lnkCloseEmbed) {
      lnkCloseEmbed.addEventListener("click", () => {
        if (sec.linkedExcel) {
          sec.linkedExcel.embedOpen = false;
          saveJSON(STORAGE_KEY_SECTIONS, state.sections);
          renderPreservingTableScroll(null);
        }
      });
    }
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
      const sLinkedUrlEl = document.getElementById("sLinkedUrl");
      const sLinkedEmbedEl = document.getElementById("sLinkedEmbedUrl");
      const sDisplayModeEl = document.getElementById("sDisplayMode");
      if (sLinkedUrlEl) sLinkedUrlEl.value = (existing.linkedExcel && !existing.linkedExcel.disabled && existing.linkedExcel.url) || "";
      if (sLinkedEmbedEl) sLinkedEmbedEl.value = (existing.linkedExcel && !existing.linkedExcel.disabled && existing.linkedExcel.embedUrl) || "";
      if (sDisplayModeEl) sDisplayModeEl.value = getSheetDisplayMode(existing);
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
      const sLinkedUrlEl = document.getElementById("sLinkedUrl");
      const sLinkedEmbedEl = document.getElementById("sLinkedEmbedUrl");
      const sDisplayModeEl = document.getElementById("sDisplayMode");
      if (sLinkedUrlEl) sLinkedUrlEl.value = "";
      if (sLinkedEmbedEl) sLinkedEmbedEl.value = "";
      if (sDisplayModeEl) sDisplayModeEl.value = "builtin";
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
    const sLinkedUrlEl = document.getElementById("sLinkedUrl");
    const sLinkedEmbedEl = document.getElementById("sLinkedEmbedUrl");
    const sDisplayModeEl = document.getElementById("sDisplayMode");
    const typedLinkUrl = sLinkedUrlEl ? sLinkedUrlEl.value.trim() : "";
    const typedEmbed = sLinkedEmbedEl ? extractEmbedSrc(sLinkedEmbedEl.value.trim()) : "";
    const chosenDisplayMode = sDisplayModeEl ? sDisplayModeEl.value : getSheetDisplayMode(prevSec);
    let nextLinkedExcel = prevSec && prevSec.linkedExcel ? { ...prevSec.linkedExcel } : null;
    if (typedLinkUrl || typedEmbed) {
      const prevLnk = (prevSec && prevSec.linkedExcel && !prevSec.linkedExcel.disabled) ? prevSec.linkedExcel : {};
      nextLinkedExcel = {
        ...prevLnk,
        name: prevLnk.name || `${label}.xlsx`,
        url: typedLinkUrl || prevLnk.url || typedEmbed,
        embedUrl: typedEmbed,
        autoSync: prevLnk.autoSync !== false,
        disabled: false,
      };
    } else if (sLinkedUrlEl && prevSec && prevSec.linkedExcel && prevSec.linkedExcel.url && !typedLinkUrl) {
      nextLinkedExcel = { url: "", name: "", embedUrl: "", embedOpen: false, msClientId: "", autoSync: false, disabled: true };
    }

    const secData = {
      key: existingKey || slugify(label),
      label,
      icon: chosenIcon || "document",
      title: sTitle.value.trim() || `${label} View`,
      subtitle: sSubtitle.value.trim() || `Track ${label} accounts, payments, and pending dues`,
      kpiLabel: sKpiLabel.value.trim() || `Total ${label} Amount`,
      trackerTitle: (prevSec && prevSec.trackerTitle) ? prevSec.trackerTitle : `${label} Tracker`,
      nameLabel: sNameCol.value.trim() || "Employee Name",
      docLabel: sDocCol.value.trim() || "Iqama / Ref No.",
      typeLabel: sTypeCol.value.trim() || "Category",
      costLabel: sCostCol.value.trim() || "Total Amount",
      notesLabel: sNotesCol.value.trim() || "Notes",
      types: parseCsvList(sTypes.value, ["General", "Other"]),
      statuses: parseCsvList(sStatuses.value, ["Completed", "Processing", "Pending", "Cancelled"]),
      extraColumns: prevSec && Array.isArray(prevSec.extraColumns) ? prevSec.extraColumns : getDefaultExtraColumnsForSection(existingKey || slugify(label)),
      sheetDisplayMode: (chosenDisplayMode === "excel-embed" || chosenDisplayMode === "hidden" || chosenDisplayMode === "deleted") ? chosenDisplayMode : "builtin",
      ...(nextLinkedExcel ? { linkedExcel: nextLinkedExcel } : {}),
      ...(prevSec && prevSec.sheetLayout ? { sheetLayout: prevSec.sheetLayout } : {}),
      ...(prevSec && prevSec.workbookData ? { workbookData: prevSec.workbookData } : {}),
      ...(prevSec && prevSec.bannerTitle ? { bannerTitle: prevSec.bannerTitle } : {}),
      ...(prevSec && prevSec.ivLabels ? { ivLabels: prevSec.ivLabels } : {}),
      ...(prevSec && Array.isArray(prevSec.hiddenCols) ? { hiddenCols: prevSec.hiddenCols } : {}),
      ...(prevSec && prevSec.sheetStyle ? { sheetStyle: prevSec.sheetStyle } : {}),
      ...(prevSec && Array.isArray(prevSec.subSheets) ? { subSheets: prevSec.subSheets } : {}),
      ...(prevSec && prevSec.activeSubSheetId ? { activeSubSheetId: prevSec.activeSubSheetId } : {}),
      ...(prevSec && prevSec.appTheme ? { appTheme: prevSec.appTheme } : {}),
      ...(prevSec && prevSec.sheetLock ? { sheetLock: prevSec.sheetLock } : {}),
      ...(prevSec && prevSec.migratedNewVisa ? { migratedNewVisa: prevSec.migratedNewVisa } : {}),
      ...(prevSec && prevSec.migratedNewVisaOneDriveV361 ? { migratedNewVisaOneDriveV361: prevSec.migratedNewVisaOneDriveV361 } : {}),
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
  let importMode = "workbook"; // "workbook" | "rows"
  let importWorkbookDraft = null;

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
    const tableScrollEl = importPreviewWrap ? importPreviewWrap.querySelector(".table-scroll") : null;
    const oldWbCard = document.getElementById("wbPreviewCardBox");
    if (oldWbCard) oldWbCard.remove();

    if (importMode === "workbook") {
      if (tableScrollEl) tableScrollEl.classList.add("hidden");
      if (!importWorkbookDraft || !Array.isArray(importWorkbookDraft.sheets) || !importWorkbookDraft.sheets.length) {
        importPreviewWrap.classList.add("hidden");
        confirmImportBtn.disabled = true;
        confirmImportBtn.textContent = "✓ Load Excel Worksheet";
        return;
      }
      importPreviewWrap.classList.remove("hidden");
      let totalCells = 0, totalFormulas = 0, totalMerges = 0;
      const tabChips = importWorkbookDraft.sheets.map((s) => {
        const cCount = Object.keys(s.cells || {}).length;
        const fCount = Object.values(s.cells || {}).filter((x) => x && x.f).length;
        const mCount = (s.merges || []).length;
        totalCells += cCount; totalFormulas += fCount; totalMerges += mCount;
        return `<span class="wb-preview-tab-chip"${s.tabColor ? ` style="border-bottom:3px solid ${escapeHtml(s.tabColor)};"` : ""}>${escapeHtml(s.name)} (${cCount} cells${fCount ? `, ${fCount}ƒ` : ""})</span>`;
      }).join("");
      importPreviewCount.textContent = `${importWorkbookDraft.fileName} • ${importWorkbookDraft.sheets.length} tab(s), ${totalCells} cells, ${totalFormulas} formulas, ${totalMerges} merges`;
      const card = document.createElement("div");
      card.id = "wbPreviewCardBox";
      card.className = "wb-preview-card";
      card.innerHTML = `
        <div style="font-size:13px;font-weight:700;color:#065f46;">✓ Exact Excel Worksheet Ready — Colors, Merges, Tabs &amp; Formulas Preserved</div>
        <div class="wb-preview-tabs">${tabChips}</div>
        <div style="font-size:11.5px;color:#475569;margin-top:8px;">All formulas (=SUM, =IF, arithmetic, etc.) stay live and editable inside your app just like Microsoft Excel.</div>
      `;
      importPreviewWrap.appendChild(card);
      confirmImportBtn.disabled = false;
      confirmImportBtn.textContent = `✓ Load Exact Worksheet (${importWorkbookDraft.sheets.length} tab${importWorkbookDraft.sheets.length > 1 ? "s" : ""})`;
      return;
    }

    if (tableScrollEl) tableScrollEl.classList.remove("hidden");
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
    importWorkbookDraft = null;
    importMode = "workbook";
    document.querySelectorAll(".import-mode-pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.impMode === importMode);
    });
    setImportStatus("", "");
    importFileInput.value = "";

    const curViewSec = defaultSecKey === "__new_page__"
      ? "__new_page__"
      : (defaultSecKey && getSection(defaultSecKey)
          ? defaultSecKey
          : (state.view !== "home" && getSection(state.view) ? state.view : "__new_page__"));

    importTargetSection.innerHTML =
      `<option value="__new_page__" ${curViewSec === "__new_page__" ? "selected" : ""}>✨ + Create New Sidebar Page (Exact File Name)</option>` +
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
      const firstFile = fileList[0];
      const ext = (firstFile && firstFile.name ? firstFile.name.split(".").pop().toLowerCase() : "");
      if (importMode === "workbook" && (ext === "xlsx" || ext === "xls" || ext === "csv")) {
        if (typeof window.ZFImporter.parseWorkbookExact !== "function") {
          setImportStatus("Workbook engine not loaded — please hard-refresh (Option+Cmd+R on Safari).", "error");
          return;
        }
        const wbData = await window.ZFImporter.parseWorkbookExact(firstFile);
        if (!wbData || !Array.isArray(wbData.sheets) || !wbData.sheets.length) {
          setImportStatus("Could not read any sheets from this Excel file.", "warn");
          return;
        }
        importWorkbookDraft = wbData;
        const fCount = wbData.sheets.reduce((sum, s) => sum + Object.values(s.cells || {}).filter((x) => x && x.f).length, 0);
        const rCount = wbData.sheets.reduce((sum, s) => sum + (Number(s.rowCount) || 0), 0);
        const mCount = wbData.sheets.reduce((sum, s) => sum + (s.merges || []).length, 0);
        setImportStatus(`Loaded "${wbData.fileName}" — ${wbData.sheets.length} tab(s), ${rCount.toLocaleString("en-US")} rows, ${mCount.toLocaleString("en-US")} merges, ${fCount.toLocaleString("en-US")} live formula(s) ready!`, "ok");
        renderImportPreview();
        return;
      }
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
    importWorkbookDraft = null;
    setImportStatus("", "");
    renderImportPreview();
  });

  document.querySelectorAll(".import-mode-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      const next = pill.dataset.impMode === "rows" ? "rows" : "workbook";
      if (importMode === next) return;
      importMode = next;
      document.querySelectorAll(".import-mode-pill").forEach((p) => p.classList.toggle("active", p.dataset.impMode === importMode));
      setImportStatus("", "");
      renderImportPreview();
    });
  });

  confirmImportBtn.addEventListener("click", () => {
    if (isViewerMode()) return;
    if (importMode === "workbook") {
      if (!importWorkbookDraft || !Array.isArray(importWorkbookDraft.sheets) || !importWorkbookDraft.sheets.length) {
        showToast("Please drop or choose an .xlsx / .xls / .csv file first");
        return;
      }
      const chosenKey = importTargetSection.value;
      let sec = null;
      const loadedName = importWorkbookDraft.fileName || "Excel Sheet.xlsx";
      const tabCnt = importWorkbookDraft.sheets.length;
      if (chosenKey === "__new_page__" || (!chosenKey && state.view === "home")) {
        const cleanTitle = loadedName
          .replace(/\.(xlsx|xls|csv)$/i, "")
          .replace(/[_-]+/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 36) || "Excel Sheet";
        let slug = cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 28) || "excel-sheet";
        let uniqueKey = slug;
        let n = 2;
        while (state.sections.some((s) => s.key === uniqueKey)) uniqueKey = `${slug}-${n++}`;
        sec = {
          key: uniqueKey,
          label: cleanTitle,
          icon: "excel",
          title: cleanTitle,
          subtitle: `Exact Excel Workbook — ${loadedName}`,
          kpiLabel: `Total ${cleanTitle}`,
          trackerTitle: cleanTitle,
          nameLabel: "Employee Name",
          docLabel: "Iqama / ID No.",
          typeLabel: "Category / Role",
          costLabel: "Total Fee",
          notesLabel: "Notes",
          types: ["General", "Other"],
          statuses: ["Completed", "Processing", "Pending", "Cancelled"],
          sheetLayout: "excel-workbook",
          sheetDisplayMode: "builtin",
        };
        state.sections.push(sec);
        ensureSectionHasSubSheets(sec);
      } else {
        const fallbackKey = (chosenKey && chosenKey !== "auto")
          ? chosenKey
          : (state.view !== "home" && getSection(state.view) ? state.view : (state.sections[0] && state.sections[0].key));
        sec = getSection(fallbackKey) || state.sections[0];
      }
      if (!sec) return;
      ensureWbId(sec, importWorkbookDraft);
      const cellCnt = estimateWbCellCount(importWorkbookDraft);
      if (cellCnt > 1200) {
        importWorkbookDraft._wbExternal = true;
      } else {
        try {
          if (JSON.stringify(packWorkbookForStorage(importWorkbookDraft)).length > WB_INLINE_LIMIT_BYTES) {
            importWorkbookDraft._wbExternal = true;
          }
        } catch (_) {
          importWorkbookDraft._wbExternal = true;
        }
      }
      importWorkbookDraft._wbSavedAt = Date.now();
      sec.workbookData = importWorkbookDraft;
      sec.sheetLayout = "excel-workbook";
      sec.sheetDisplayMode = "builtin";
      const firstSheet = importWorkbookDraft.sheets[0];
      if (firstSheet && firstSheet.id) {
        importWorkbookDraft.activeSheetId = firstSheet.id;
        wbPageState[firstSheet.id] = { startRow: 0, showAll: false };
      }
      wbRamCache.set(importWorkbookDraft._wbId, importWorkbookDraft);
      commitActiveSubSheet(sec);
      saveJSON(STORAGE_KEY_SECTIONS, state.sections);
      if (importWorkbookDraft._wbExternal) {
        markWorkbookDirtyForCloud(importWorkbookDraft, true);
      }
      syncWorkspaceToCloud();
      wbSel.r1 = wbSel.r2 = 0; wbSel.c1 = wbSel.c2 = 0;
      importWorkbookDraft = null;
      closeImportModal();
      switchView(sec.key);
      showToast(`✓ Loaded "${loadedName}" (${tabCnt} tab${tabCnt > 1 ? "s" : ""}) with exact colors, merges & live formulas!`);
      return;
    }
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
    if (e.altKey && (e.key === "q" || e.key === "Q")) {
      const s = document.getElementById("o365SearchInput");
      if (s) { e.preventDefault(); s.focus(); s.select(); return; }
    }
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
    navigator.serviceWorker.register("./sw.js?v=47").catch(() => {});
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
      // Preserve already-hydrated large workbookData in RAM if wbId matches incoming stub
      const prevWbByKey = new Map();
      for (const s of (state.sections || [])) {
        if (s && s.workbookData && !s.workbookData._wbRef && s.workbookData._wbId) {
          prevWbByKey.set(s.workbookData._wbId, s.workbookData);
        }
      }
      state.sections = ws.sections.map((s) => {
        if (s && s.workbookData && s.workbookData._wbRef && s.workbookData.wbId) {
          const id = s.workbookData.wbId;
          const live = prevWbByKey.get(id) || wbRamCache.get(id);
          if (live && !live._wbRef && (!s.workbookData.savedAt || (live._wbSavedAt || 0) >= s.workbookData.savedAt)) {
            return { ...s, workbookData: live };
          }
          hydrateWorkbookIfNeeded(s);
        }
        return s;
      });
      if (ws.sections[0] && typeof ws.sections[0].appTheme === "string" && APP_THEMES[ws.sections[0].appTheme]) {
        applyAppTheme(ws.sections[0].appTheme, false);
      }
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
          sections: buildSectionsForStorage(state.sections, true),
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

  // ==================== BOTTOM-LEFT MINI THEME SWITCHER (iOS & MODERN THEMES) ====================
  function applyAppTheme(themeId, persistAndSync) {
    const thm = APP_THEMES[themeId] || APP_THEMES.classic;
    state.appTheme = thm.id;
    document.documentElement.setAttribute("data-app-theme", thm.id);
    saveJSON(STORAGE_KEY_THEME, thm.id);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", thm.metaColor);

    const dotEl = document.getElementById("appThemeLiveDot");
    if (dotEl) dotEl.style.background = thm.sw2;

    const pop = document.getElementById("appThemePopover");
    if (pop) {
      pop.querySelectorAll("[data-pick-theme]").forEach((row) => {
        const active = row.dataset.pickTheme === thm.id;
        row.classList.toggle("active", active);
        const chk = row.querySelector(".theme-opt-check");
        if (chk) chk.textContent = active ? "✓" : "";
      });
    }

    if (persistAndSync) {
      if (!isViewerMode() && Array.isArray(state.sections) && state.sections.length > 0) {
        state.sections[0].appTheme = thm.id;
        saveJSON(STORAGE_KEY_SECTIONS, state.sections);
        syncWorkspaceToCloud();
      }
      renderPreservingTableScroll(null);
    }
  }

  function initAppThemeDock() {
    applyAppTheme(state.appTheme || "classic", false);
    if (document.getElementById("appThemeDock")) return;

    const dock = document.createElement("div");
    dock.id = "appThemeDock";
    dock.className = "app-theme-dock";
    const curThm = APP_THEMES[state.appTheme] || APP_THEMES.classic;

    dock.innerHTML = `
      <button type="button" id="appThemeBtn" class="app-theme-mini-btn" aria-label="Change App Theme" aria-expanded="false" title="Themes (iOS & Modern Colors)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="13.5" cy="6.5" r=".8" fill="currentColor"/>
          <circle cx="17.5" cy="10.5" r=".8" fill="currentColor"/>
          <circle cx="8.5" cy="7.5" r=".8" fill="currentColor"/>
          <circle cx="6.5" cy="12.5" r=".8" fill="currentColor"/>
          <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.68-.75 1.68-1.68 0-.43-.17-.83-.44-1.13-.27-.3-.43-.7-.43-1.13 0-.93.75-1.68 1.68-1.68H16.5c3.04 0 5.5-2.46 5.5-5.5C22 5.98 17.52 2 12 2z"/>
        </svg>
        <span id="appThemeLiveDot" class="app-theme-live-dot" style="background:${curThm.sw2};"></span>
      </button>

      <div id="appThemePopover" class="app-theme-popover hidden" role="menu" aria-label="Choose Theme">
        <div class="app-theme-pop-head">
          <span>Appearance & Themes</span>
        </div>
        <div class="app-theme-list">
          ${Object.values(APP_THEMES).map((t) => {
            const isAct = t.id === curThm.id;
            return `
              <button type="button" class="app-theme-opt${isAct ? " active" : ""}" data-pick-theme="${t.id}" role="menuitem">
                <span class="theme-opt-swatch">
                  <span class="sw-half" style="background:${t.sw1};"></span>
                  <span class="sw-half" style="background:${t.sw2};"></span>
                </span>
                <span class="theme-opt-text">
                  <strong>${escapeHtml(t.name)}</strong>
                  <small>${escapeHtml(t.sub)}</small>
                </span>
                <span class="theme-opt-check">${isAct ? "✓" : ""}</span>
              </button>
            `;
          }).join("")}
        </div>
      </div>
    `;

    document.body.appendChild(dock);

    const btn = document.getElementById("appThemeBtn");
    const pop = document.getElementById("appThemePopover");

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = pop.classList.contains("hidden");
      pop.classList.toggle("hidden", !willOpen);
      btn.setAttribute("aria-expanded", String(willOpen));
    });

    pop.querySelectorAll("[data-pick-theme]").forEach((opt) => {
      opt.addEventListener("click", (e) => {
        e.stopPropagation();
        const nextId = opt.dataset.pickTheme;
        applyAppTheme(nextId, true);
        pop.classList.add("hidden");
        btn.setAttribute("aria-expanded", "false");
        const chosen = APP_THEMES[nextId];
        if (chosen) showToast(`🎨 Theme: ${chosen.name}`);
      });
    });

    document.addEventListener("click", (e) => {
      if (!pop.classList.contains("hidden") && !e.target.closest("#appThemeDock")) {
        pop.classList.add("hidden");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Initial boot (checks if opened via Read-Only Shared Viewer link or Microsoft OAuth callback first!)
  (async function init() {
    initAppThemeDock();
    const msRedirectSec = await handleMicrosoftAuthCallback();
    await tryLoadSharedViewerHash();
    if (msRedirectSec && getSection(msRedirectSec) && !isViewerMode()) {
      state.view = msRedirectSec;
    }
    if (state.sections && state.sections[0] && state.sections[0].appTheme && APP_THEMES[state.sections[0].appTheme] && !localStorage.getItem(STORAGE_KEY_THEME)) {
      applyAppTheme(state.sections[0].appTheme, false);
    }
    render();
    bootCloudSync();
    if (msRedirectSec && !isViewerMode()) {
      const targetSec = getSection(msRedirectSec);
      if (targetSec) setTimeout(() => syncLinkedExcelNow(targetSec, false), 450);
    }
    checkForAppUpdate(false);
    setInterval(() => checkForAppUpdate(false), 180000);
  })();
})();
