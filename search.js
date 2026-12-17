// Site search: ⌘K (Ctrl+K), or / when you're not typing, or the Search button in the top menu, opens a box that
// looks through every page, project, role, paper, math scene, book and note (search.json, built by
// tools/make-search.py). Arrow keys move, Enter goes, Escape closes. Loaded by nav.js; without JS there's no button.
(() => {
  const base = new URL(".", document.currentScript.src);  // the site root, even from the 404 page at any depth
  const links = document.querySelector(".nav-links");
  if (!links || typeof HTMLDialogElement !== "function") return;
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "nav-search";
  btn.setAttribute("aria-label", `Search the site (${mac ? "⌘" : "Ctrl+"}K)`);
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg><kbd></kbd>';
  btn.querySelector("kbd").textContent = mac ? "⌘K" : "Ctrl K";
  links.append(btn);

  const box = document.createElement("dialog");
  box.className = "search";
  box.setAttribute("aria-label", "Search the site");
  box.innerHTML = '<input type="search" placeholder="Search projects, papers, math, books…" aria-label="Search the site" autocomplete="off" spellcheck="false"><ul role="listbox" aria-label="Results"></ul><p class="search-empty" hidden>Nothing yet. Try fewer words.</p>';
  document.body.append(box);
  const input = box.querySelector("input"), list = box.querySelector("ul"), empty = box.querySelector(".search-empty");
  let data = null, hits = [], at = 0;

  const load = () => data || (data = fetch(new URL("search.json", base)).then(r => r.json()).catch(() => []));
  const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const score = (e, words) => {
    const t = norm(e.t), all = `${t} ${norm(e.x)} ${norm(e.p)}`;
    if (!words.every(w => all.includes(w))) return 0;
    return words.reduce((s, w) => s + (t.startsWith(w) ? 6 : t.includes(w) ? 4 : 1), 0) + (e.p ? 0 : 1);
  };
  const go = e => { box.close(); location.href = new URL(e.u, base).href; };
  const show = () => {
    list.replaceChildren(...hits.map((e, k) => {
      const li = document.createElement("li"), a = document.createElement("a");
      li.setAttribute("role", "option"); li.setAttribute("aria-selected", k === at);
      a.href = new URL(e.u, base).href;
      a.append(Object.assign(document.createElement("strong"), { textContent: e.t }));
      if (e.p) a.append(Object.assign(document.createElement("span"), { className: "search-where", textContent: e.p }));
      if (e.x) a.append(Object.assign(document.createElement("span"), { className: "search-text", textContent: e.x }));
      a.addEventListener("click", ev => { ev.preventDefault(); go(e); });
      a.addEventListener("pointermove", () => { if (at !== k) { at = k; mark(); } });
      li.append(a);
      return li;
    }));
    empty.hidden = !!hits.length || !input.value.trim();
  };
  const mark = () => [...list.children].forEach((li, k) => { li.setAttribute("aria-selected", k === at); if (k === at) li.scrollIntoView({ block: "nearest" }); });
  const run = async () => {
    const q = input.value, words = norm(q).split(/\s+/).filter(Boolean), all = await load();
    if (q !== input.value) return;  // typed on while it loaded
    hits = words.length ? all.map(e => [score(e, words), e]).filter(([s]) => s).sort((a, b) => b[0] - a[0]).slice(0, 8).map(([, e]) => e) : [];
    at = 0; show();
  };
  const open = () => { if (box.open) return; load(); box.showModal(); input.select(); run(); };
  input.addEventListener("input", run);
  input.addEventListener("keydown", e => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (hits.length) { at = (at + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length; mark(); } }
    if (e.key === "Enter" && hits[at]) { e.preventDefault(); go(hits[at]); }
  });
  box.addEventListener("click", e => { if (e.target === box) box.close(); });  // a click outside the box
  btn.addEventListener("click", open);
  addEventListener("keydown", e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); box.open ? box.close() : open(); }
    else if (e.key === "/" && !typing && !box.open) { e.preventDefault(); open(); }
  });
})();
