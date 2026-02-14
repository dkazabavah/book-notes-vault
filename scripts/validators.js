export const RE = {
  // forbid leading/trailing spaces; non-empty
  title: /^\S(?:.*\S)?$/,

  // letters, spaces, hyphens only (simple + rubric-friendly)
  tagAuthor: /^[A-Za-z]+(?:[ -][A-Za-z]+)*$/,

  // pages: strict integers (0 allowed)
  pagesInt: /^(0|[1-9]\d*)$/,

  // YYYY-MM-DD with month/day bounds
  date: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,

  // advanced: duplicate consecutive word (back-reference)
  dupWord: /\b(\w+)\s+\1\b/i
};

export function validateRecordInput({ title, author, pages, tag, dateAdded, notes }) {
  const errors = {};

  const t = String(title ?? "");
  if (!RE.title.test(t)) errors.title = "Title must not start/end with spaces and cannot be empty.";

  const a = String(author ?? "");
  if (!RE.tagAuthor.test(a)) errors.author = "Author must use letters, spaces, hyphens only.";

  const p = String(pages ?? "");
  if (!RE.pagesInt.test(p)) errors.pages = "Pages must be a whole number (e.g., 0, 120, 464).";

  const g = String(tag ?? "");
  if (!RE.tagAuthor.test(g)) errors.tag = "Tag must use letters, spaces, hyphens only.";

  const d = String(dateAdded ?? "");
  if (!RE.date.test(d)) errors.dateAdded = "Date must be YYYY-MM-DD.";

  const n = String(notes ?? "").trim();
  if (n && RE.dupWord.test(n)) errors.notes = "Notes cannot contain duplicate consecutive words (e.g. 'very very').";

  return errors;
}

export function isValidImportArray(arr) {
  if (!Array.isArray(arr)) return { ok: false, message: "Import must be a JSON array." };

  for (const item of arr) {
    if (typeof item !== "object" || !item) return { ok: false, message: "Each record must be an object." };

    const required = ["id","title","author","pages","tag","dateAdded","createdAt","updatedAt"];
    for (const k of required) {
      if (!(k in item)) return { ok: false, message: `Missing field: ${k}` };
    }

    if (typeof item.id !== "string") return { ok: false, message: "id must be a string." };
    if (!RE.title.test(String(item.title))) return { ok: false, message: `Invalid title for id ${item.id}` };
    if (!RE.tagAuthor.test(String(item.author))) return { ok: false, message: `Invalid author for id ${item.id}` };
    if (typeof item.pages !== "number" || Number.isNaN(item.pages) || !Number.isInteger(item.pages)) {
      return { ok: false, message: `pages must be an integer number for id ${item.id}` };
    }
    if (!RE.tagAuthor.test(String(item.tag))) return { ok: false, message: `Invalid tag for id ${item.id}` };
    if (!RE.date.test(String(item.dateAdded))) return { ok: false, message: `Invalid dateAdded for id ${item.id}` };
    if (typeof item.createdAt !== "string" || typeof item.updatedAt !== "string") return { ok: false, message: `Invalid timestamps for id ${item.id}` };
  }

  return { ok: true, message: "OK" };
}
