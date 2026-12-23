// Five kindnesses, loaded by nav.js on every page:
//  1. Back to where you were: when a link jumps within the page, a small "↩ Back" pill shows for a while and
//     returns the reader to the spot they left. It goes once they're back, press Esc, or after ten seconds.
//  2. Read offline: registers sw.js, which keeps a copy of each page opened here, and keeps whatever is on the Read
//     later list, so those still open with no signal.
//  3. Share: on phones, deep dives, pieces and trip posts get a quiet "Share" on the line under the title, which
//     opens the phone's own share sheet with the page's title and address. Desktops keep "Link to this".
//  4. Printed from: a printed deep dive, piece or trip post ends with where it came from and the day it was printed,
//     so a paper copy can find its way back. Only on paper.
//  5. Where to watch: on Interests, each film and show gets a quiet "Where to watch →" that looks it up on JustWatch
//     for the reader's own country (from the browser's language, e.g. en-GB → gb). Yes Theory, on YouTube, is left out.
(() => {
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Back to where you were
  const pill = Object.assign(document.createElement("button"), { type: "button", className: "back-pill", textContent: "↩ Back" });
  pill.setAttribute("aria-label", "Back to where you were");
  pill.hidden = true;
  document.body.append(pill);
  let from = null, timer = 0;
  const hide = () => { pill.classList.remove("on"); clearTimeout(timer); timer = setTimeout(() => { pill.hidden = true; }, 300); from = null; };
  const show = (y, hash) => {
    from = { y, hash };
    clearTimeout(timer);
    pill.hidden = false;
    requestAnimationFrame(() => pill.classList.add("on"));
    timer = setTimeout(hide, 10000);
  };
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains("skip") || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = decodeURIComponent(a.getAttribute("href").slice(1));
    const el = id && id !== "top" && document.getElementById(id);
    if (!el) return;
    const far = Math.abs(el.getBoundingClientRect().top) > innerHeight * 0.8;  // a real jump, not a nudge
    if (far) { const y = scrollY, hash = location.hash; setTimeout(() => show(y, hash), 400); }
  });
  pill.addEventListener("click", () => {
    if (!from) return hide();
    const { y, hash } = from;
    history.replaceState(null, "", hash || location.pathname + location.search);
    scrollTo({ top: y, behavior: still() ? "auto" : "smooth" });
    hide();
  });
  addEventListener("scroll", () => { if (from && Math.abs(scrollY - from.y) < 40) hide(); }, { passive: true });
  addEventListener("keydown", e => { if (e.key === "Escape" && from) hide(); });

  // 3. Share
  const line = document.querySelector("main.case .case-updated") || document.querySelector("main .page-head p.when.posted, article.writing.piece p.when.posted");
  if (line && navigator.share && matchMedia("(pointer: coarse)").matches) {
    const btn = Object.assign(document.createElement("button"), { type: "button", className: "share-this", textContent: "Share" });
    const title = (document.querySelector("main h1")?.textContent || document.title).replace(/\s+/g, " ").trim();
    const url = (document.querySelector('link[rel="canonical"]') || {}).href || location.href.split("#")[0];
    btn.addEventListener("click", () => navigator.share({ title, url }).catch(() => {}));
    const read = line.querySelector(".read-later"), at0 = read ? read.previousSibling : null;  // before " · Read later"
    line.insertBefore(document.createTextNode(" · "), at0);
    line.insertBefore(btn, at0);
  }

  // 4. Printed from
  if (line || document.querySelector("article.writing.piece, main.case")) {
    const from = Object.assign(document.createElement("p"), { className: "printed-from" });
    const where = ((document.querySelector('link[rel="canonical"]') || {}).href || location.href.split("#")[0]).replace(/^https?:\/\//, "");
    const stamp = () => {
      const day = new Date().toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
      from.textContent = `From ${where}, printed ${day}`;
    };
    stamp();
    (document.querySelector("main") || document.body).append(from);
    addEventListener("beforeprint", stamp);
  }

  // 5. Where to watch
  const shows = document.querySelectorAll("#media .tile, #films-watched .tile, #shows .tile, #shows-now .tile");
  if (shows.length) {
    const PLACES = "us ca gb ie au nz in de at ch fr it es pt nl be se no dk fi pl br mx ar co cl pe jp kr sg my ph th id za ae sa tr il hk tw".split(" ");
    let cc = "us";
    try { const r = new Intl.Locale(navigator.language).maximize().region; if (r && PLACES.includes(r.toLowerCase())) cc = r.toLowerCase(); } catch (e) { /* us */ }
    for (const tile of shows) {
      const h3 = tile.querySelector("h3"), title = h3 && h3.textContent.trim();
      if (!title || /^yes theory$/i.test(title) || tile.querySelector(".tile-watch")) continue;
      const a = Object.assign(document.createElement("a"), { className: "tile-watch quiet-link", textContent: "Where to watch →",
        href: `https://www.justwatch.com/${cc}/search?q=${encodeURIComponent(title)}` });
      a.setAttribute("aria-label", `Where to watch ${title}`);
      tile.append(a);
    }
  }

  // 2. Read offline
  if ("serviceWorker" in navigator && isSecureContext) {
    const sheet = document.querySelector('link[rel="stylesheet"]');
    const root = new URL(".", sheet ? sheet.href : location.href);
    const keep = () => {
      let list = [];
      try { list = JSON.parse(localStorage.getItem("read-later") || "[]").map(x => x && x.u).filter(Boolean); } catch (e) { /* storage off */ }
      navigator.serviceWorker.ready.then(reg => reg.active && reg.active.postMessage({ keep: list.map(u => new URL(u, root).href) }));
    };
    addEventListener("load", () => {
      navigator.serviceWorker.register(new URL("sw.js", root)).then(keep).catch(() => {});
    });
    document.addEventListener("read-later-change", keep);
    navigator.serviceWorker.addEventListener("message", e => { if (e.data && e.data.kept) document.dispatchEvent(new CustomEvent("offline-kept")); });
    addEventListener("storage", e => { if (e.key === "read-later") keep(); });
  }
})();
