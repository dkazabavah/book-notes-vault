import { compileRegex, highlight, escapeHTML } from "./search.js";
import { validateRecordInput } from "./validators.js";
import { todayYYYYMMDD, normalizeSpaces } from "./state.js";

export function bindUI({ state, setState, actions }) {
  const $ = (id) => document.getElementById(id);

  // Elements
  const addForm = $("addForm");
  const titleInput = $("titleInput");
  const authorInput = $("authorInput");
  const pagesInput = $("pagesInput");
  const tagInput = $("tagInput");
  const dateInput = $("dateInput");
  const noteInput = $("noteInput");

  const errTitle = $("errTitle");
  const errAuthor = $("errAuthor");
  const errPages = $("errPages");
  const errTag = $("errTag");
  const errDate = $("errDate");
  const errNotes = $("errNotes");

  const tbody = $("recordsTbody");
  const cards = $("recordsCards");
  const emptyState = $("emptyState");

  const searchInput = $("searchInput");
  const caseToggle = $("caseToggle");
  const sortSelect = $("sortSelect");
  const regexStatus = $("regexStatus");

  const statTotal = $("statTotal");
  const statPages = $("statPages");
  const statTopTag = $("statTopTag");
  const statLast = $("statLast");
  const trendChart = $("trendChart");
  const targetPill = $("targetPill");

  const ariaPolite = $("ariaPolite");
  const ariaAssertive = $("ariaAssertive");

  const btnClearAll = $("btnClearAll");
  const btnLoadSeed = $("btnLoadSeed");
  const btnResetForm = $("btnResetForm");

  const targetInput = $("targetInput");
  const btnSaveTarget = $("btnSaveTarget");

  const ppcInput = $("ppcInput");
  const convertPages = $("convertPages");
  const convertChapters = $("convertChapters");
  const btnSavePPC = $("btnSavePPC");

  const themeToggle = $("themeToggle");

  const btnExport = $("btnExport");
  const btnCopyExport = $("btnCopyExport");
  const importArea = $("importArea");
  const errImport = $("errImport");
  const btnImport = $("btnImport");

  // Defaults
  if (!dateInput.value) dateInput.value = todayYYYYMMDD();

  // Live conversion display
  const updateConversion = () => {
    const ppc = Number(state.settings.pagesPerChapter) || 20;
    const pages = Number(String(convertPages.value || "0").replace(",", "."));
    const ch = ppc > 0 ? (pages / ppc) : 0;
    convertChapters.textContent = `${isFinite(ch) ? ch.toFixed(2) : "0.00"} chapters`;
  };

  // Announcers
  const announcePolite = (msg) => { ariaPolite.textContent = msg; };
  const announceAssertive = (msg) => { ariaAssertive.textContent = msg; };

  // Form validation UI
  function setErrors(errors) {
    errTitle.textContent = errors.title || "";
    errAuthor.textContent = errors.author || "";
    errPages.textContent = errors.pages || "";
    errTag.textContent = errors.tag || "";
    errDate.textContent = errors.dateAdded || "";
    errNotes.textContent = errors.notes || "";
  }

  // Events: Add record
  addForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const input = {
      title: normalizeSpaces(titleInput.value),
      author: normalizeSpaces(authorInput.value),
      pages: normalizeSpaces(pagesInput.value),
      tag: normalizeSpaces(tagInput.value),
      dateAdded: dateInput.value,
      notes: noteInput.value
    };

    const errors = validateRecordInput(input);
    setErrors(errors);

    if (Object.keys(errors).length > 0) {
      announceAssertive("Fix the form errors before adding.");
      return;
    }

    actions.addRecord({
      title: input.title,
      author: input.author,
      pages: Number(input.pages),
      tag: input.tag,
      dateAdded: input.dateAdded,
      notes: input.notes.trim()
    });

    addForm.reset();
    dateInput.value = todayYYYYMMDD();
    setErrors({});
    announcePolite("Record added.");
  });

  btnResetForm.addEventListener("click", () => {
    addForm.reset();
    dateInput.value = todayYYYYMMDD();
    setErrors({});
    announcePolite("Form reset.");
  });

  // Search & Sort
  searchInput.addEventListener("input", () => {
    setState((s) => ({ ...s, ui: { ...s.ui, search: searchInput.value } }));
  });

  caseToggle.addEventListener("change", () => {
    setState((s) => ({ ...s, ui: { ...s.ui, caseInsensitive: caseToggle.checked } }));
  });

  sortSelect.addEventListener("change", () => {
    setState((s) => ({ ...s, ui: { ...s.ui, sort: sortSelect.value } }));
  });

  // Clear all
  btnClearAll.addEventListener("click", () => {
    if (!confirm("Delete ALL records? This cannot be undone.")) return;
    actions.clearAll();
    announceAssertive("All records cleared.");
  });

  // Load seed
  btnLoadSeed.addEventListener("click", async () => {
    try {
      await actions.loadSeed();
      announcePolite("Seed records loaded.");
    } catch (err) {
      announceAssertive("Failed to load seed.json. Are you using Live Server?");
    }
  });

  // Settings: target
  btnSaveTarget.addEventListener("click", () => {
    const v = normalizeSpaces(targetInput.value || "");
    if (!v) {
      actions.updateSettings({ targetPages: 0 });
      announcePolite("Target cleared.");
      return;
    }
    const n = Number(v);
    if (!Number.isFinite(n) || n < 0) {
      announceAssertive("Target must be a valid number.");
      return;
    }
    actions.updateSettings({ targetPages: Math.floor(n) });
    announcePolite("Target saved.");
  });

  // Settings: pages/chapter
  btnSavePPC.addEventListener("click", () => {
    const v = normalizeSpaces(ppcInput.value || "");
    const n = Number(v);
    if (!Number.isFinite(n) || n <= 0) {
      announceAssertive("Pages per chapter must be a number greater than 0.");
      return;
    }
    actions.updateSettings({ pagesPerChapter: n });
    announcePolite("Pages per chapter saved.");
    updateConversion();
  });

  convertPages.addEventListener("input", updateConversion);

  // Theme toggle
  themeToggle.addEventListener("change", () => {
    actions.updateSettings({ theme: themeToggle.checked ? "light" : "dark" });
  });

  // Export/Copy
  btnExport.addEventListener("click", () => actions.exportJSON());
  btnCopyExport.addEventListener("click", async () => {
    try {
      const text = actions.getExportString();
      await navigator.clipboard.writeText(text);
      announcePolite("JSON copied.");
    } catch {
      announceAssertive("Copy failed (clipboard blocked). Use Export instead.");
    }
  });

  // Import
  btnImport.addEventListener("click", () => {
    errImport.textContent = "";
    const raw = importArea.value.trim();
    if (!raw) {
      errImport.textContent = "Paste JSON first.";
      announceAssertive("Import failed.");
      return;
    }
    const ok = actions.importJSON(raw);
    if (ok) {
      importArea.value = "";
      announcePolite("Import complete.");
    } else {
      announceAssertive("Import failed. Check error message.");
    }
  });

  // Render
  function render() {
    // Apply theme
    document.documentElement.dataset.theme = state.settings.theme === "light" ? "light" : "dark";
    themeToggle.checked = (state.settings.theme === "light");

    // Settings values
    targetInput.value = state.settings.targetPages ? String(state.settings.targetPages) : "";
    ppcInput.value = String(state.settings.pagesPerChapter ?? 20);
    updateConversion();

    // Search regex compile
    const flags = state.ui.caseInsensitive ? "i" : "";
    const re = compileRegex(state.ui.search, flags);
    if (state.ui.search && !re) {
      regexStatus.textContent = "Invalid regex pattern.";
      regexStatus.style.color = "var(--bad)";
    } else if (state.ui.search && re) {
      regexStatus.textContent = "Regex OK.";
      regexStatus.style.color = "var(--good)";
    } else {
      regexStatus.textContent = "";
      regexStatus.style.color = "";
    }

    // Sort + filter
    const view = computeView(state.records, state.ui.sort, re);

    // Table/cards
    tbody.innerHTML = "";
    cards.innerHTML = "";

    emptyState.hidden = view.length !== 0;

    for (const r of view) {
      const isEditing = state.ui.editingId === r.id;

      // TABLE ROW
      const tr = document.createElement("tr");
      tr.innerHTML = isEditing ? editRowHTML(r) : viewRowHTML(r, re);

      // actions
      tr.querySelectorAll("[data-action]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const action = e.currentTarget.getAttribute("data-action");
          const id = e.currentTarget.getAttribute("data-id");
          handleRowAction(action, id, tr);
        });
      });

      tbody.appendChild(tr);

      // CARD
      const card = document.createElement("div");
      card.className = "card-item";
      card.innerHTML = isEditing ? editCardHTML(r) : viewCardHTML(r, re);

      card.querySelectorAll("[data-action]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const action = e.currentTarget.getAttribute("data-action");
          const id = e.currentTarget.getAttribute("data-id");
          handleRowAction(action, id, card);
        });
      });

      cards.appendChild(card);
    }

    // Stats
    const total = state.records.length;
    const totalPages = state.records.reduce((sum, x) => sum + (Number(x.pages) || 0), 0);
    statTotal.textContent = String(total);
    statPages.textContent = String(totalPages);

    const topTag = getTopTag(state.records);
    statTopTag.textContent = topTag || "—";

    const last = getLastAdded(state.records);
    statLast.textContent = last ? last.title : "—";

    // Target pill + ARIA live
    const target = Number(state.settings.targetPages) || 0;
    if (target > 0) {
      const remaining = target - totalPages;
      if (remaining >= 0) {
        targetPill.textContent = `Target: ${target} pages • Remaining: ${remaining}`;
        targetPill.style.borderColor = "color-mix(in srgb, var(--good) 30%, var(--border))";
        announcePolite(`You are under target by ${remaining} pages.`);
      } else {
        targetPill.textContent = `Target: ${target} pages • Over by: ${Math.abs(remaining)}`;
        targetPill.style.borderColor = "color-mix(in srgb, var(--bad) 40%, var(--border))";
        announceAssertive(`Target exceeded by ${Math.abs(remaining)} pages.`);
      }
    } else {
      targetPill.textContent = "No target set";
      targetPill.style.borderColor = "var(--border)";
    }

    // Chart
    renderTrendChart(trendChart, state.records);
  }

  function handleRowAction(action, id, rootEl) {
    const record = state.records.find((x) => x.id === id);
    if (!record) return;

    if (action === "edit") {
      setState((s) => ({ ...s, ui: { ...s.ui, editingId: id } }));
      announcePolite("Editing mode enabled.");
      return;
    }

    if (action === "cancel") {
      setState((s) => ({ ...s, ui: { ...s.ui, editingId: null } }));
      announcePolite("Edit canceled.");
      return;
    }

    if (action === "delete") {
      if (!confirm("Delete this record?")) return;
      actions.deleteRecord(id);
      announceAssertive("Record deleted.");
      return;
    }

    if (action === "save") {
      const inputs = {
        title: normalizeSpaces(rootEl.querySelector("[name='e_title']").value),
        author: normalizeSpaces(rootEl.querySelector("[name='e_author']").value),
        pages: normalizeSpaces(rootEl.querySelector("[name='e_pages']").value),
        tag: normalizeSpaces(rootEl.querySelector("[name='e_tag']").value),
        dateAdded: rootEl.querySelector("[name='e_date']").value,
        notes: rootEl.querySelector("[name='e_notes']").value
      };

      const errors = validateRecordInput(inputs);
      const errBox = rootEl.querySelector("[data-edit-error]");
      if (Object.keys(errors).length > 0) {
        errBox.textContent = Object.values(errors)[0];
        announceAssertive("Fix edit errors before saving.");
        return;
      }
      errBox.textContent = "";

      actions.updateRecord(id, {
        title: inputs.title,
        author: inputs.author,
        pages: Number(inputs.pages),
        tag: inputs.tag,
        dateAdded: inputs.dateAdded,
        notes: inputs.notes.trim()
      });
      setState((s) => ({ ...s, ui: { ...s.ui, editingId: null } }));
      announcePolite("Record updated.");
      return;
    }
  }

  // Initial UI state binding
  searchInput.value = state.ui.search;
  caseToggle.checked = state.ui.caseInsensitive;
  sortSelect.value = state.ui.sort;

  // Re-render on state changes
  return { render, announcePolite, announceAssertive };
}

function computeView(records, sort, re) {
  let arr = [...records];

  // filter via regex across fields
  if (re) {
    arr = arr.filter((r) => {
      const blob = `${r.title} ${r.author} ${r.pages} ${r.tag} ${r.dateAdded} ${r.notes || ""}`;
      return re.test(blob);
    });
  }

  // sort
  const by = {
    dateDesc: (a,b) => (b.dateAdded || "").localeCompare(a.dateAdded || ""),
    dateAsc: (a,b) => (a.dateAdded || "").localeCompare(b.dateAdded || ""),
    titleAsc: (a,b) => (a.title || "").localeCompare(b.title || ""),
    titleDesc: (a,b) => (b.title || "").localeCompare(a.title || ""),
    pagesAsc: (a,b) => (a.pages || 0) - (b.pages || 0),
    pagesDesc: (a,b) => (b.pages || 0) - (a.pages || 0)
  }[sort];

  arr.sort(by || byDateDesc);
  return arr;
}
function byDateDesc(a,b){ return (b.dateAdded||"").localeCompare(a.dateAdded||""); }

function viewRowHTML(r, re) {
  const t = highlight(r.title, re);
  const a = highlight(r.author, re);
  const g = highlight(r.tag, re);
  const d = highlight(r.dateAdded, re);
  const u = escapeHTML(new Date(r.updatedAt).toLocaleString());

  return `
    <td>${t}</td>
    <td>${a}</td>
    <td>${escapeHTML(String(r.pages))}</td>
    <td>${g}</td>
    <td>${d}</td>
    <td class="muted small">${u}</td>
    <td class="td-actions">
      <button class="btn" type="button" data-action="edit" data-id="${r.id}">Edit</button>
      <button class="btn" type="button" data-action="delete" data-id="${r.id}">Delete</button>
    </td>
  `;
}

function editRowHTML(r) {
  return `
    <td><input name="e_title" value="${escapeHTML(r.title)}" /></td>
    <td><input name="e_author" value="${escapeHTML(r.author)}" /></td>
    <td><input name="e_pages" inputmode="decimal" value="${escapeHTML(String(r.pages))}" /></td>
    <td><input name="e_tag" value="${escapeHTML(r.tag)}" /></td>
    <td><input name="e_date" type="date" value="${escapeHTML(r.dateAdded)}" /></td>
    <td class="muted small">${escapeHTML(new Date(r.updatedAt).toLocaleString())}</td>
    <td class="td-actions">
      <button class="btn primary" type="button" data-action="save" data-id="${r.id}">Save</button>
      <button class="btn ghost" type="button" data-action="cancel" data-id="${r.id}">Cancel</button>
      <div class="error" data-edit-error style="margin-top:.35rem;"></div>
    </td>
  `;
}

function viewCardHTML(r, re) {
  return `
    <div><strong>${highlight(r.title, re)}</strong></div>
    <div class="meta">
      <span>Author: ${highlight(r.author, re)}</span>
      <span>Pages: ${escapeHTML(String(r.pages))}</span>
      <span>Tag: ${highlight(r.tag, re)}</span>
      <span>Date: ${highlight(r.dateAdded, re)}</span>
    </div>
    <div class="meta">
      <span>Updated: ${escapeHTML(new Date(r.updatedAt).toLocaleString())}</span>
    </div>
    <div class="actions">
      <button class="btn" type="button" data-action="edit" data-id="${r.id}">Edit</button>
      <button class="btn" type="button" data-action="delete" data-id="${r.id}">Delete</button>
    </div>
  `;
}

function editCardHTML(r) {
  return `
    <div class="field">
      <label>Title</label>
      <input name="e_title" value="${escapeHTML(r.title)}" />
    </div>
    <div class="field">
      <label>Author</label>
      <input name="e_author" value="${escapeHTML(r.author)}" />
    </div>
    <div class="field">
      <label>Pages</label>
      <input name="e_pages" inputmode="decimal" value="${escapeHTML(String(r.pages))}" />
    </div>
    <div class="field">
      <label>Tag</label>
      <input name="e_tag" value="${escapeHTML(r.tag)}" />
    </div>
    <div class="field">
      <label>Date Added</label>
      <input name="e_date" type="date" value="${escapeHTML(r.dateAdded)}" />
    </div>
    <div class="field">
      <label>Notes</label>
      <textarea name="e_notes" rows="2">${escapeHTML(r.notes || "")}</textarea>
    </div>
    <div class="row">
      <button class="btn primary" type="button" data-action="save" data-id="${r.id}">Save</button>
      <button class="btn ghost" type="button" data-action="cancel" data-id="${r.id}">Cancel</button>
    </div>
    <div class="error" data-edit-error></div>
  `;
}

function getTopTag(records) {
  const map = new Map();
  for (const r of records) {
    const k = (r.tag || "").toLowerCase();
    if (!k) continue;
    map.set(k, (map.get(k) || 0) + 1);
  }
  let best = null;
  for (const [k, v] of map.entries()) {
    if (!best || v > best.v) best = { k, v };
  }
  return best ? best.k : "";
}

function getLastAdded(records) {
  const arr = [...records].sort((a,b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  return arr[0] || null;
}

function renderTrendChart(root, records) {
  root.innerHTML = "";
  const days = lastNDays(7);
  const counts = days.map((d) => {
    const c = records.filter((r) => String(r.createdAt || "").slice(0,10) === d).length;
    return { d, c };
  });

  const max = Math.max(1, ...counts.map(x => x.c));

  for (const item of counts) {
    const col = document.createElement("div");
    col.style.display = "grid";
    col.style.gridTemplateRows = "1fr auto";
    col.style.gap = ".35rem";

    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.height = `${(item.c / max) * 100}%`;
    bar.title = `${item.d}: ${item.c}`;

    const label = document.createElement("div");
    label.className = "bar-label";
    label.textContent = item.d.slice(5);

    col.appendChild(bar);
    col.appendChild(label);
    root.appendChild(col);
  }
}

function lastNDays(n) {
  const out = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const yyyy = String(d.getFullYear());
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    out.push(`${yyyy}-${mm}-${dd}`);
  }
  return out;
}
