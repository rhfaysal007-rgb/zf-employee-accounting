/* ZF Employee Accounting — Firebase Auth & Cloud Firestore Real-Time Sync */
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  doc,
  collection,
  getDoc,
  getDocs,
  getDocFromServer,
  getDocsFromServer,
  setDoc,
  deleteDoc,
  writeBatch,
  onSnapshot,
  query,
  where,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const ALLOWED_OWNER_EMAIL = "rh.faysal007@gmail.com";

const firebaseConfig = {
  apiKey: "AIzaSyDpaXEUIU9xQjvBzkpww6aG4kmCuRlKwkw",
  authDomain: "zf-employee-accounting.firebaseapp.com",
  projectId: "zf-employee-accounting",
  storageBucket: "zf-employee-accounting.firebasestorage.app",
  messagingSenderId: "799071353510",
  appId: "1:799071353510:web:593cd3e34ffbf7d762d267",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

let db;
try {
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager(),
    }),
  });
} catch (_) {
  db = getFirestore(app);
}

// Complete any pending Google redirect login and record error if any
let lastRedirectError = null;
getRedirectResult(auth).catch((err) => {
  lastRedirectError = err;
});

function normalizeExtraForCloud(extra) {
  if (!extra || typeof extra !== "object" || Array.isArray(extra)) return {};
  const out = {};
  const entries = Object.entries(extra).slice(0, 60);
  for (const [k, v] of entries) {
    const cleanKey = String(k || "").trim().slice(0, 60);
    if (!cleanKey) continue;
    if (typeof v === "number" && Number.isFinite(v)) {
      out[cleanKey] = Math.max(-1000000000000, Math.min(1000000000000, v));
    } else if (v != null && String(v).trim() !== "") {
      out[cleanKey] = String(v).slice(0, 500);
    }
  }
  return out;
}

function normalizeRecordForCloud(r) {
  const rawId = String(r && r.id ? r.id : "rec-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6));
  const id = rawId.replace(/\//g, "-").slice(0, 120);
  return {
    id,
    section: String((r && r.section) || "transfer").slice(0, 80),
    date: String((r && r.date) || "").slice(0, 20),
    name: String((r && r.name) || "Untitled").trim().slice(0, 200) || "Untitled",
    docNo: String((r && r.docNo) || "").slice(0, 100),
    type: String((r && r.type) || "").slice(0, 120),
    status: String((r && r.status) || "Pending").slice(0, 60),
    cost: Math.min(1000000000000, Math.max(0, Number(r && r.cost) || 0)),
    paid: Math.min(1000000000000, Math.max(0, Number(r && r.paid) || 0)),
    notes: String((r && r.notes) || "").slice(0, 1000),
    extra: normalizeExtraForCloud(r && r.extra),
    updatedAt: serverTimestamp(),
  };
}

function normalizeWorkspaceForCloud(meta) {
  const cfg = (meta && meta.config) || {};
  const sections = Array.isArray(meta && meta.sections) && meta.sections.length
    ? meta.sections.slice(0, 60)
    : [{ key: "transfer", label: "Transfer", icon: "transfer", title: "Transfer View", subtitle: "", kpiLabel: "Total Transfer Fees", trackerTitle: "Transfer Tracker", nameLabel: "Employee Name", docLabel: "Iqama / ID No.", typeLabel: "Transfer Type", costLabel: "Total Fee", notesLabel: "Notes", types: ["Other"], statuses: ["Completed", "Pending"] }];
  const viewers = Array.isArray(meta && meta.viewers) ? meta.viewers.slice(0, 200) : [];
  return {
    config: {
      appName: String(cfg.appName || "ZF Employee Accounting").slice(0, 120),
      brandLogo: String(cfg.brandLogo || "ZF").slice(0, 10),
      currency: String(cfg.currency || "SAR").slice(0, 12),
      homeTitle: String(cfg.homeTitle || "Home View").slice(0, 120),
      homeSubtitle: String(cfg.homeSubtitle || "ZF Employee Accounting — Live overview across all sections").slice(0, 300),
    },
    sections,
    viewers,
    adminPin: String((meta && meta.adminPin) || "").slice(0, 20),
    schemaVersion: 2,
    updatedAt: serverTimestamp(),
  };
}

function workspaceDocRef(uid) {
  return doc(db, "users", uid, "meta", "workspace");
}

function recordsColRef(uid) {
  return collection(db, "users", uid, "records");
}

function recordDocRef(uid, recordId) {
  return doc(db, "users", uid, "records", String(recordId).replace(/\//g, "-").slice(0, 120));
}

function workbooksColRef(uid) {
  return collection(db, "users", uid, "workbooks");
}

function workbookChunkDocRef(uid, chunkDocId) {
  return doc(db, "users", uid, "workbooks", String(chunkDocId).replace(/\//g, "-").slice(0, 160));
}

function splitUtf8SafeChunks(str, maxBytes) {
  const s = String(str || "");
  if (!s.length) return [];
  const encoder = typeof TextEncoder !== "undefined" ? new TextEncoder() : null;
  const chunks = [];
  let start = 0;
  // Conservative char step guarantees UTF-8 byte count stays safely below maxBytes even with Arabic/Bengali text
  const step = Math.max(10000, Math.floor(maxBytes / 3));
  while (start < s.length) {
    let end = Math.min(s.length, start + maxBytes);
    if (encoder) {
      let slice = s.slice(start, end);
      while (encoder.encode(slice).length > maxBytes && end > start + step) {
        end = start + Math.floor((end - start) * 0.72);
        slice = s.slice(start, end);
      }
      if (encoder.encode(slice).length > maxBytes) {
        end = Math.min(s.length, start + step);
        slice = s.slice(start, end);
      }
      chunks.push(slice);
    } else {
      end = Math.min(s.length, start + step);
      chunks.push(s.slice(start, end));
    }
    start = end;
  }
  return chunks;
}

async function commitBatchedOps(ops) {
  const CHUNK = 400;
  for (let i = 0; i < ops.length; i += CHUNK) {
    const batch = writeBatch(db);
    const slice = ops.slice(i, i + CHUNK);
    for (const op of slice) {
      if (op.type === "set") {
        batch.set(op.ref, op.data);
      } else if (op.type === "delete") {
        batch.delete(op.ref);
      }
    }
    await batch.commit();
  }
}

function stripServerFields(data, docId) {
  return {
    id: data.id || docId,
    section: data.section || "transfer",
    date: data.date || "",
    name: data.name || "",
    docNo: data.docNo || "",
    type: data.type || "",
    status: data.status || "Pending",
    cost: Number(data.cost) || 0,
    paid: Number(data.paid) || 0,
    notes: data.notes || "",
    extra: data.extra && typeof data.extra === "object" && !Array.isArray(data.extra) ? { ...data.extra } : {},
  };
}

let activeUnsubs = [];

function disconnectWorkspace() {
  for (const unsub of activeUnsubs) {
    try { unsub(); } catch (_) {}
  }
  activeUnsubs = [];
}

const ZFCloud = {
  isReady: true,
  projectId: firebaseConfig.projectId,
  allowedOwnerEmail: ALLOWED_OWNER_EMAIL,

  isAuthorizedUser(user) {
    if (!user || !user.email) return false;
    return user.email.trim().toLowerCase() === ALLOWED_OWNER_EMAIL && user.emailVerified !== false;
  },

  getCurrentUser() {
    return auth.currentUser;
  },

  onAuthChange(cb) {
    return onAuthStateChanged(auth, cb);
  },

  async signInWithGoogle() {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({
      prompt: "select_account",
      login_hint: ALLOWED_OWNER_EMAIL,
    });
    try {
      const res = await signInWithPopup(auth, provider);
      if (res && res.user && !this.isAuthorizedUser(res.user)) {
        const wrongEmail = res.user.email || "unknown account";
        await firebaseSignOut(auth);
        const err = new Error(`Access denied for ${wrongEmail}. Please sign in with ${ALLOWED_OWNER_EMAIL}.`);
        err.code = "auth/unauthorized-email";
        throw err;
      }
      return res.user;
    } catch (err) {
      if (
        err &&
        (err.code === "auth/popup-blocked" ||
          err.code === "auth/operation-not-supported-in-this-environment")
      ) {
        await signInWithRedirect(auth, provider);
        return null;
      }
      throw err;
    }
  },

  getLastRedirectError() {
    const err = lastRedirectError;
    lastRedirectError = null;
    return err;
  },

  async signOut() {
    disconnectWorkspace();
    await firebaseSignOut(auth);
  },

  async saveWorkspaceMeta(uid, meta) {
    if (!uid) return;
    await setDoc(workspaceDocRef(uid), normalizeWorkspaceForCloud(meta));
  },

  async saveRecord(uid, record) {
    if (!uid || !record) return;
    const normalized = normalizeRecordForCloud(record);
    await setDoc(recordDocRef(uid, normalized.id), normalized);
  },

  async deleteRecord(uid, recordId) {
    if (!uid || !recordId) return;
    await deleteDoc(recordDocRef(uid, recordId));
  },

  async deleteRecordsByIds(uid, ids) {
    if (!uid || !Array.isArray(ids) || !ids.length) return;
    const ops = ids.map((id) => ({ type: "delete", ref: recordDocRef(uid, id) }));
    await commitBatchedOps(ops);
  },

  async saveWorkbookCloud(uid, wbId, jsonPayload) {
    if (!uid || !wbId || typeof jsonPayload !== "string" || !jsonPayload.length) return { chunks: 0 };
    const safeWbId = String(wbId).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120);
    const chunks = splitUtf8SafeChunks(jsonPayload, 380000);
    if (!chunks.length || chunks.length > 100) {
      throw new Error("Workbook too large for cloud chunk limit (" + chunks.length + " chunks).");
    }
    const totalChunks = chunks.length;
    const ops = [];
    const keepIds = new Set();
    for (let i = 0; i < totalChunks; i++) {
      const docId = `${safeWbId}__c${String(i).padStart(3, "0")}`;
      keepIds.add(docId);
      ops.push({
        type: "set",
        ref: workbookChunkDocRef(uid, docId),
        data: {
          id: docId,
          wbId: safeWbId,
          chunkIndex: i,
          totalChunks,
          payload: chunks[i],
          updatedAt: serverTimestamp(),
        },
      });
    }
    try {
      const prevSnap = await getDocs(query(workbooksColRef(uid), where("wbId", "==", safeWbId)));
      prevSnap.forEach((d) => {
        if (!keepIds.has(d.id)) ops.push({ type: "delete", ref: d.ref });
      });
    } catch (_) {}
    await commitBatchedOps(ops);
    return { chunks: totalChunks, wbId: safeWbId };
  },

  async loadWorkbookCloud(uid, wbId) {
    if (!uid || !wbId) return null;
    const safeWbId = String(wbId).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120);
    const snap = await getDocs(query(workbooksColRef(uid), where("wbId", "==", safeWbId)));
    if (snap.empty) return null;
    const parts = [];
    snap.forEach((d) => {
      const data = d.data();
      if (data && typeof data.payload === "string") {
        parts.push({ idx: Number(data.chunkIndex) || 0, payload: data.payload });
      }
    });
    if (!parts.length) return null;
    parts.sort((a, b) => a.idx - b.idx);
    return parts.map((p) => p.payload).join("");
  },

  async deleteWorkbookCloud(uid, wbId) {
    if (!uid || !wbId) return;
    const safeWbId = String(wbId).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120);
    const snap = await getDocs(query(workbooksColRef(uid), where("wbId", "==", safeWbId)));
    const ops = [];
    snap.forEach((d) => ops.push({ type: "delete", ref: d.ref }));
    if (ops.length) await commitBatchedOps(ops);
  },

  async replaceAllRecords(uid, newRecords) {
    if (!uid) return;
    const existingSnap = await getDocs(recordsColRef(uid));
    const keepIds = new Set();
    const ops = [];

    for (const rec of newRecords || []) {
      const normalized = normalizeRecordForCloud(rec);
      keepIds.add(normalized.id);
      ops.push({ type: "set", ref: recordDocRef(uid, normalized.id), data: normalized });
    }

    existingSnap.forEach((d) => {
      if (!keepIds.has(d.id)) {
        ops.push({ type: "delete", ref: d.ref });
      }
    });

    if (ops.length) {
      await commitBatchedOps(ops);
    }
  },

  async ensureInitialMigration(uid, localBundle) {
    const wsRef = workspaceDocRef(uid);
    let snap = null;
    try {
      snap = await getDocFromServer(wsRef);
    } catch (_) {
      snap = await getDoc(wsRef);
    }
    if (snap && snap.exists()) {
      return { migrated: false };
    }

    // First-time cloud setup for this user: upload current local workspace & records
    const wsPayload = normalizeWorkspaceForCloud({
      config: localBundle.config,
      sections: localBundle.sections,
      viewers: localBundle.viewers,
      adminPin: localBundle.adminPin,
    });
    const ops = [{ type: "set", ref: wsRef, data: wsPayload }];
    const localRecords = Array.isArray(localBundle.records) ? localBundle.records : [];
    for (const r of localRecords) {
      const normalized = normalizeRecordForCloud(r);
      ops.push({ type: "set", ref: recordDocRef(uid, normalized.id), data: normalized });
    }
    await commitBatchedOps(ops);
    return { migrated: true, count: localRecords.length };
  },

  subscribeWorkspace(uid, handlers) {
    disconnectWorkspace();
    const { onWorkspace, onRecords, onSyncMeta, onError } = handlers || {};

    let metaState = { wsPending: false, wsCache: false, recPending: false, recCache: false };
    const emitSyncState = () => {
      if (!onSyncMeta) return;
      const pending = metaState.wsPending || metaState.recPending;
      const fromCache = metaState.wsCache && metaState.recCache;
      onSyncMeta({ pending, fromCache });
    };

    const unsubWs = onSnapshot(
      workspaceDocRef(uid),
      { includeMetadataChanges: true },
      (snap) => {
        metaState.wsPending = snap.metadata.hasPendingWrites;
        metaState.wsCache = snap.metadata.fromCache;
        if (snap.exists() && onWorkspace) {
          onWorkspace(snap.data());
        }
        emitSyncState();
      },
      (err) => {
        if (onError) onError(err);
      }
    );

    const unsubRecs = onSnapshot(
      recordsColRef(uid),
      { includeMetadataChanges: true },
      (snap) => {
        metaState.recPending = snap.metadata.hasPendingWrites;
        metaState.recCache = snap.metadata.fromCache;
        if (onRecords) {
          const list = [];
          snap.forEach((d) => {
            list.push(stripServerFields(d.data(), d.id));
          });
          onRecords(list);
        }
        emitSyncState();
      },
      (err) => {
        if (onError) onError(err);
      }
    );

    activeUnsubs = [unsubWs, unsubRecs];
    return disconnectWorkspace;
  },

  async forceRefresh(uid) {
    if (!uid) return null;
    const [wsSnap, recSnap] = await Promise.all([
      getDocFromServer(workspaceDocRef(uid)),
      getDocsFromServer(recordsColRef(uid)),
    ]);
    const records = [];
    recSnap.forEach((d) => records.push(stripServerFields(d.data(), d.id)));
    return {
      workspace: wsSnap.exists() ? wsSnap.data() : null,
      records,
    };
  },

  formatAuthError(err) {
    const code = (err && err.code) || "";
    switch (code) {
      case "auth/user-disabled":
        return "This Google account has been disabled.";
      case "auth/popup-closed-by-user":
        return "Google Sign-In window was closed. Click again to sign in.";
      case "auth/cancelled-popup-request":
        return "Sign-in request was interrupted. Please click Continue with Google again.";
      case "auth/unauthorized-email":
        return err.message || `Only ${ALLOWED_OWNER_EMAIL} is authorized to sign in.`;
      case "auth/unauthorized-domain":
        return "This domain needs authorization for Google Sign-In. Add it in Firebase Console → Authorized domains, or sign in via zf-employee-accounting.web.app.";
      case "auth/network-request-failed":
        return "Network error. Please check your internet connection.";
      case "auth/too-many-requests":
        return "Too many attempts. Please wait a moment and try again.";
      default:
        return (err && err.message) || "Google Sign-In failed. Please try again.";
    }
  },
};

window.ZFCloud = ZFCloud;
window.dispatchEvent(new CustomEvent("zf-cloud-ready", { detail: ZFCloud }));
