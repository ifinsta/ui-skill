/* console.js — keyboard-first behaviour for the dense console example.
   j / k move the active row, x toggles its selection, / focuses search,
   Escape clears. Selection drives the bulk bar and the detail pane. */
(function () {
  "use strict";
  const table = document.querySelector("[data-console-table]");
  if (!table) return;
  const rows = Array.from(table.querySelectorAll("tbody tr[data-row]"));
  const bulk = document.querySelector("[data-console-bulk]");
  const count = document.querySelector("[data-console-count]");
  const ref = document.querySelector("[data-console-ref]");
  const amount = document.querySelector("[data-console-amount]");
  const search = document.querySelector("[data-console-search]");
  const all = table.querySelector("thead input[type=checkbox]");
  let active = 0;

  function sync() {
    const picked = rows.filter((r) => r.querySelector("input").checked);
    rows.forEach((r) => r.setAttribute("aria-selected", r.querySelector("input").checked ? "true" : "false"));
    bulk.hidden = picked.length === 0;
    count.textContent = picked.length + " selected";
    all.checked = picked.length === rows.length;
    all.indeterminate = picked.length > 0 && picked.length < rows.length;
  }
  function focusRow(i) {
    active = Math.max(0, Math.min(rows.length - 1, i));
    const r = rows[active];
    r.focus({ preventScroll: false });
    r.scrollIntoView({ block: "nearest" });
    ref.textContent = r.cells[2].textContent;
    amount.textContent = r.cells[9].textContent;
  }
  rows.forEach((r, i) => {
    r.addEventListener("click", (e) => { if (e.target.tagName !== "INPUT") focusRow(i); });
    r.querySelector("input").addEventListener("change", sync);
  });
  all.addEventListener("change", () => { rows.forEach((r) => { r.querySelector("input").checked = all.checked; }); sync(); });
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, select, [contenteditable]")) {
      if (e.key === "Escape") e.target.blur();
      return;
    }
    if (e.key === "j") { e.preventDefault(); focusRow(active + 1); }
    else if (e.key === "k") { e.preventDefault(); focusRow(active - 1); }
    else if (e.key === "x") { e.preventDefault(); const c = rows[active].querySelector("input"); c.checked = !c.checked; sync(); }
    else if (e.key === "/") { e.preventDefault(); search.focus(); }
  });
  sync();
})();
