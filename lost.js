// Page not found: guesses the page you meant from the address you typed (/hard-day → A hard day), using the
// site's search index, and offers it under the apology, with a thin ink trail drawing itself toward the link.
// Nothing shows when no page is a fair match. It also adds Search the site to the line of links.
// Without JavaScript the page reads as written.
(() => {
  const head = document.querySelector("main .page-head");
  if (!head) return;
  const more = document.querySelector("main .more");
  if (more) {  // the same search as the top menu's button, once nav.js has added it
    const a = Object.assign(document.createElement("a"), { href: "#", textContent: "Search the site" });
    a.addEventListener("click", e => { e.preventDefault(); document.querySelector(".nav-search")?.click(); });
    more.append(" · ", a);
  }
  const stop = new Set(["html", "index", "the", "a", "an", "of", "and", "to", "in", "on", "for", "www", "amp", "page", "pages"]);
  const words = s => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ’']/g, "").split(/[^a-z0-9]+/).filter(w => w.length > 1 && !stop.has(w));
  const asked = words(decodeURIComponent(location.pathname + " " + location.hash));
  if (!asked.length) return;
  const near = (a, b) => a === b || (a.length >= 4 && b.length >= 4 && (a.startsWith(b) || b.startsWith(a)));
  fetch(location.origin + "/search.json").then(r => r.ok ? r.json() : []).then(list => {
    let best = null, bestScore = 0;
    for (const e of list) {
      const t = words(e.t), u = words(e.u);
      let score = 0;
      for (const w of asked) score += t.some(x => near(x, w)) ? 3 : u.some(x => near(x, w)) ? 2 : 0;
      score -= e.u.length / 1000;  // on a tie, the page itself over a part of it
      if (score > bestScore) { best = e; bestScore = score; }
    }
    if (!best || bestScore < 2.5) return;
    const p = document.createElement("p");
    p.className = "guess";
    p.innerHTML = '<svg class="guess-trail" viewBox="0 0 120 24" aria-hidden="true"><path d="M2 18 C 20 4, 34 22, 52 12 S 86 6, 100 13 L 116 12" pathLength="1"/><path class="guess-tip" d="M110 7 L 117 12 L 110 17" pathLength="1"/></svg>Looking for <a></a>?';
    const a = p.querySelector("a");
    a.href = new URL(best.u, location.origin + "/").href;
    a.textContent = best.t.split(" · ")[0];
    head.after(p);
    requestAnimationFrame(() => requestAnimationFrame(() => p.classList.add("drawn")));
  }, () => {});
})();
