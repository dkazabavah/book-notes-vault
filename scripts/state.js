export const DEFAULT_SETTINGS = {
  targetPages: 1000,
  pagesPerChapter: 20,
  theme: "dark"
};

export const createInitialState = () => ({
  records: [],
  settings: { ...DEFAULT_SETTINGS },
  ui: {
    sort: "dateDesc",
    search: "",
    caseInsensitive: true,
    editingId: null
  }
});

export function nowISO() {
  return new Date().toISOString();
}

export function todayYYYYMMDD() {
  const d = new Date();
  const yyyy = String(d.getFullYear());
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function makeId(prefix = "rec") {
  const rand = Math.random().toString(16).slice(2, 8);
  const t = Date.now().toString(16).slice(-6);
  return `${prefix}_${t}_${rand}`;
}

export function normalizeSpaces(s) {
  return s.replace(/\s+/g, " ").trim();
}
