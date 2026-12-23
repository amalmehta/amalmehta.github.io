// Rewarding's deep dive: buttons over the 50 predictions, one per verdict with its count. Pressing one shows only
// those; pressing it again, or All, brings back the rest. Without JavaScript all 50 are listed.
(() => {
  const table = document.querySelector(".preds");
  if (!table) return;
  const rows = [...table.querySelectorAll("tbody tr[data-verdict]")];
  const bar = document.createElement("div");
  bar.className = "pred-filter";
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Show predictions by verdict");
  const buttons = ["all", "supported", "refuted", "mixed", "deferred"].map(kind => {
    const b = document.createElement("button");
    const n = kind === "all" ? rows.length : rows.filter(r => r.dataset.verdict === kind).length;
    b.type = "button";
    b.dataset.kind = kind;
    b.textContent = `${kind[0].toUpperCase()}${kind.slice(1)} ${n}`;
    bar.append(b);
    return b;
  });
  let on = "all";
  const show = kind => {
    on = kind;
    for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.kind === kind));
    for (const r of rows) r.hidden = kind !== "all" && r.dataset.verdict !== kind;
  };
  bar.addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (b) show(b.dataset.kind === on ? "all" : b.dataset.kind);
  });
  show("all");
  table.before(bar);
})();
