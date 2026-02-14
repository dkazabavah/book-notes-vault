import { createInitialState, nowISO, makeId } from "./state.js";
import { loadState, saveState, downloadJSON, fetchSeedJSON } from "./storage.js";
import { isValidImportArray } from "./validators.js";
import { bindUI } from "./ui.js";

let state = createInitialState();
const listeners = new Set();

function setState(updater) {
  const next = typeof updater === "function" ? updater(state) : updater;
  state = next;

  // persist
  saveState(state);

  // notify
  for (const fn of listeners) fn(state);
}

function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function hydrate() {
  const saved = loadState();
  if (saved && typeof saved === "object") {
    // minimal defensive merge
    state = {
      ...createInitialState(),
      ...saved,
      settings: { ...createInitialState().settings, ...(saved.settings || {}) },
      ui: { ...createInitialState().ui, ...(saved.ui || {}) }
    };
  }
}

const actions = {
  addRecord(data) {
    const ts = nowISO();
    const rec = {
      id: makeId("rec"),
      title: data.title,
      author: data.author,
      pages: data.pages,
      tag: data.tag,
      dateAdded: data.dateAdded,
      notes: data.notes || "",
      createdAt: ts,
      updatedAt: ts
    };
    setState((s) => ({ ...s, records: [rec, ...s.records] }));
  },

  updateRecord(id, patch) {
    setState((s) => {
      const records = s.records.map((r) => {
        if (r.id !== id) return r;
        return { ...r, ...patch, updatedAt: nowISO() };
      });
      return { ...s, records };
    });
  },

  deleteRecord(id) {
    setState((s) => ({ ...s, records: s.records.filter((r) => r.id !== id) }));
  },

  clearAll() {
    setState((s) => ({ ...s, records: [], ui: { ...s.ui, editingId: null } }));
  },

  updateSettings(patch) {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  },

  exportJSON() {
    downloadJSON("book-vault-export.json", state.records);
  },

  getExportString() {
    return JSON.stringify(state.records, null, 2);
  },

  importJSON(raw) {
    try {
      const parsed = JSON.parse(raw);
      const check = isValidImportArray(parsed);
      const errEl = document.getElementById("errImport");
      if (!check.ok) {
        errEl.textContent = check.message;
        return false;
      }
      errEl.textContent = "";
      setState((s) => ({ ...s, records: parsed, ui: { ...s.ui, editingId: null } }));
      return true;
    } catch {
      document.getElementById("errImport").textContent = "Invalid JSON (parse error).";
      return false;
    }
  },

  async loadSeed() {
    const seed = await fetchSeedJSON();
    const check = isValidImportArray(seed);
    if (!check.ok) throw new Error(check.message);
    setState((s) => ({ ...s, records: seed, ui: { ...s.ui, editingId: null } }));
  }
};

// Boot
hydrate();
saveState(state);

// UI wiring
const { render } = bindUI({ state, setState, actions });

// subscribe render
subscribe(() => render());

// first render
render();
