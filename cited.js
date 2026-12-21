// Live citation counts, from OpenAlex's open API (api.openalex.org), asked once for every paper on the page:
//  1. Profile, Publications: each "Paper (SPIE Digital Library) →" link gets a faint "cited 6 times" after it.
//  2. Interests, Papers that shaped me: each paper's authors and year gain "· cited 44,470 times".
// Papers are matched by their DOI, or their arXiv id for arXiv links (OpenAlex files an arXiv paper under its
// published version, and keeps the arXiv id with it), or failing those by title (a preprint's DOI can be lost).
// Kept for this tab's session (sessionStorage "cited") so moving between pages doesn't ask again for half an hour.
// If OpenAlex doesn't answer, or doesn't know a paper, nothing is added. Nothing about the visitor is sent.
// The first time each count comes into view, it counts up to its number (not with reduced motion).
(() => {
  const KEY = "cited", FRESH = 30 * 60000;
  const keyOf = href => {  // "doi:10.1038/nature24270" or "arxiv:1707.06347"
    try {
      const u = new URL(href, location.href), path = decodeURIComponent(u.pathname.slice(1)).toLowerCase();
      if (u.hostname === "doi.org") {
        const arx = path.match(/^10\.48550\/arxiv\.(.+)$/);
        return arx ? `arxiv:${arx[1].replace(/v\d+$/, "")}` : `doi:${path}`;
      }
      if (u.hostname === "arxiv.org" && /^(abs|pdf)\//.test(path)) return `arxiv:${path.slice(4).replace(/\.pdf$|v\d+$/g, "")}`;
    } catch (e) { /* not a paper link */ }
    return null;
  };
  const named = t => "title:" + (t || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
  const spots = [];  // [key, place the count goes after, how it reads, title key]
  for (const a of document.querySelectorAll('main article.role .links a[href^="https://doi.org/"]')) {
    const k = keyOf(a.href);
    if (k && /^Paper\b/.test(a.textContent.trim())) spots.push([k, a, "mine"]);
  }
  for (const li of document.querySelectorAll("main .inspo-item")) {
    const strong = li.querySelector("strong"), a = strong?.querySelector("a[href]"), by = strong?.nextSibling;
    const k = a && keyOf(a.href);
    if (k && by?.nodeType === 3 && by.textContent.trim()) spots.push([k, by, "read", named(a.textContent)]);
  }
  if (!spots.length) return;
  const counts = () => {
    try {
      const kept = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if (kept && Date.now() - kept.t < FRESH && spots.every(s => s[0] in kept.c || kept.asked?.includes(s[0]))) return Promise.resolve(kept.c);
    } catch (e) { /* private mode: ask each time */ }
    const keys = [...new Set(spots.map(s => s[0]))];
    const dois = keys.map(k => k.startsWith("doi:") ? k.slice(4) : `10.48550/arxiv.${k.slice(6)}`);
    const url = `https://api.openalex.org/works?filter=doi:${dois.map(encodeURIComponent).join("|")}&select=ids,title,cited_by_count&per_page=100`;
    return fetch(url).then(r => r.ok ? r.json() : { results: [] }).then(d => {
      const c = {};
      for (const w of d.results || []) {
        const n = w.cited_by_count;
        if (!(n > 0)) continue;
        if (w.ids?.doi) { const k = keyOf(w.ids.doi); if (k) c[k] = n; }
        if (w.ids?.arxiv) { const k = keyOf(w.ids.arxiv); if (k) c[k] = n; }
        if (w.title) c[named(w.title)] = n;
      }
      try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), c, asked: keys })); } catch (e) { /* none */ }
      return c;
    }).catch(() => ({}));
  };
  const times = n => n === 1 ? "once" : n === 2 ? "twice" : `${n.toLocaleString("en-US")} times`;
  counts().then(c => {
    for (const [k, at, kind, title] of spots) {
      const n = c[k] || (title && c[title]);
      if (!n) continue;
      const span = document.createElement("span");
      span.className = "cited";
      span.title = "Citations counted by OpenAlex";
      if (kind === "mine") {
        span.textContent = `cited ${times(n)}`;
        at.after(" ", span);
      } else {
        const line = document.createElement("span");  // authors, year and count stay one line in the card
        line.className = "paper-by";
        at.replaceWith(line, " ");
        line.append(at.textContent.trim(), span);
        span.textContent = ` · cited ${times(n)}`;
      }
      requestAnimationFrame(() => span.classList.add("shown"));
      if (n > 2 && countUp) {  // counted up when it comes into view (below)
        span.dataset.n = n;
        span.dataset.pre = kind === "mine" ? "cited " : " · cited ";
        span.classList.add("cited-wait");  // hidden until it starts counting, so the full number doesn't flash first
        countUp.observe(span);
      }
    }
  });
  // Counting up, once each
  const countUp = matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window) ? null
    : new IntersectionObserver(es => {
      for (const e of es) {
        if (!e.isIntersecting) continue;
        countUp.unobserve(e.target);
        const span = e.target, n = +span.dataset.n, pre = span.dataset.pre;
        const dur = Math.min(1800, 700 + Math.log10(n) * 250);
        let t0 = 0;
        const step = now => {
          t0 ||= now;
          const k = Math.min(1, (now - t0) / dur), x = Math.max(1, Math.round(n * (1 - (1 - k) ** 3)));
          span.textContent = k < 1 ? `${pre}${x.toLocaleString("en-US")} times` : `${pre}${times(n)}`;
          span.classList.remove("cited-wait");
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    }, { threshold: 1 });
})();
