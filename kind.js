// Deep dives, parts of the page: under the title, a folded "On this page" with the page's parts (In 90 seconds ·
// The question · … · Results), so someone short on time can go straight to the part they want. Listen, Read later and
// Share sit in it too (listen.js, readlater.js, kindly.js). (From 2026-12-22 to 2026-12-30 the parts were an open line.)
// Without JavaScript it stays hidden. Loaded by nav.js.
(() => {
  const main = document.querySelector("main.case");
  if (!main) return;
  const head = main.querySelector(".page-head");

  // On this page
  const slug = t => t.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");  // as anchors.js
  const parts = [...main.querySelectorAll("section.case-part")].map(part => {
    const h = part.querySelector("h2");
    if (!h) return null;
    const c = h.cloneNode(true);
    c.querySelectorAll(".anchor, [aria-hidden='true']").forEach(n => n.remove());
    const name = c.textContent.replace(/\s+/g, " ").trim();
    if (!part.id) { const id = slug(name); if (id && !document.getElementById(id)) part.id = id; }
    return part.id && name ? { id: part.id, name } : null;
  }).filter(Boolean);
  const fold = head?.querySelector("details.case-parts");
  if (fold && parts.length > 2) {
    const line = document.createElement("nav");
    line.setAttribute("aria-label", "Parts of this page");
    parts.forEach(({ id, name }, n) => {
      if (n) line.append(" · ");
      const a = document.createElement("a");
      a.className = "quiet-link";
      a.href = `#${id}`;
      a.textContent = name;
      line.append(a);
    });
    fold.querySelector("summary").after(line);
    fold.hidden = false;
  }
})();
