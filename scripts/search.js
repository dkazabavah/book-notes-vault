export function compileRegex(input, flags = "i") {
  try {
    if (!input) return null;
    return new RegExp(input, flags);
  } catch {
    return null;
  }
}

export function highlight(text, re) {
  const raw = String(text ?? "");
  if (!re) return escapeHTML(raw);

  // Ensure global for multiple matches
  const flags = re.flags.includes("g") ? re.flags : re.flags + "g";
  const rg = new RegExp(re.source, flags);

  let out = "";
  let lastIndex = 0;
  let loops = 0;
  const MAX_MATCHES = 200;

  while (loops < MAX_MATCHES) {
    const m = rg.exec(raw);
    if (!m) break;

    const start = m.index;
    const match = m[0] ?? "";
    const end = start + match.length;

    // Prevent infinite loops on zero-length matches
    if (match.length === 0) {
      rg.lastIndex = start + 1;
      continue;
    }

    out += escapeHTML(raw.slice(lastIndex, start));
    out += `<mark>${escapeHTML(match)}</mark>`;
    lastIndex = end;

    loops++;
  }

  out += escapeHTML(raw.slice(lastIndex));
  return out;
}

export function escapeHTML(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
