// Eight kindnesses, loaded by nav.js on every page:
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
//  6. Reading time: each piece and trip post says how long it takes to read ("6 min read", at 230 words a minute)
//     on its Posted line, and Writings says the same for each piece in its list (read from the piece's own page).
//  7. Mac only: on a phone, tablet or a Windows or Linux computer, the Mac apps' download buttons say "Mac only:
//     open this page on a Mac to download" instead of fetching a file that won't run there.
//  8. Reply to a question: on Thinking, each question ends with a quiet "Reply →" that opens an email with the
//     subject filled in ("Re: How do we revamp the education system?"), as the pieces and deep dives end.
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
    const tools = document.querySelector("main.case .case-tools");  // a deep dive keeps it behind "On this page"
    if (tools) tools.append(...(tools.childNodes.length ? [" · "] : []), btn);
    else {
      const read = line.querySelector(".read-later"), at0 = read ? read.previousSibling : null;  // before " · Read later"
      line.insertBefore(document.createTextNode(" · "), at0);
      line.insertBefore(btn, at0);
    }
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

  // 6. Reading time
  const minutes = (root) => {
    const copy = root.cloneNode(true);
    copy.querySelectorAll(".when, .more, .reply, figcaption, script, style, [aria-hidden='true']").forEach(n => n.remove());
    const words = (copy.textContent.match(/[A-Za-z0-9’'-]+/g) || []).length;
    return Math.max(1, Math.round(words / 230));
  };
  const stamp = (line, mins) => {
    if (!line || line.querySelector(".read-time")) return;
    line.append(Object.assign(document.createElement("span"), { className: "read-time", textContent: ` · ${mins} min read` }));
  };
  const piece = document.querySelector("article.writing.piece");
  if (piece) stamp(piece.querySelector(".when.posted"), minutes(piece));
  for (const entry of document.querySelectorAll(".writings > article.writing")) {
    const link = entry.querySelector("h2 a[href^='writing-']");
    if (!link) continue;
    fetch(link.getAttribute("href")).then(r => r.ok ? r.text() : Promise.reject())
      .then(html => {
        const page = new DOMParser().parseFromString(html, "text/html").querySelector("article.writing.piece");
        if (page) stamp(entry.querySelector(".when.posted"), minutes(page));
      }).catch(() => {});
  }

  // 7. Mac only
  const downloads = document.querySelectorAll("a.download");
  if (downloads.length) {
    const ua = navigator.userAgent, plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
    const touchMac = /mac/i.test(plat) && navigator.maxTouchPoints > 1;  // an iPad asking for the desktop site
    const mac = /mac/i.test(plat) && !touchMac && !/iPhone|iPad|Android/.test(ua);
    if (!mac) for (const a of downloads) {
      const note = Object.assign(document.createElement("span"), { className: "download mac-only", textContent: "Mac only: open this page on a Mac to download" });
      a.replaceWith(note);
    }
  }

  // 8. Reply to a question
  const mail = document.querySelector(".footer a.email[data-u][data-d]");
  if (mail) for (const q of document.querySelectorAll("ol.thoughts > li.thought")) {
    const h = q.querySelector("h2")?.cloneNode(true);
    h?.querySelectorAll(".anchor, [aria-hidden='true']").forEach(n => n.remove());  // not the heading's # link
    const question = h && h.textContent.replace(/\s+/g, " ").trim();
    if (!question || q.querySelector(".thought-reply")) continue;
    const p = Object.assign(document.createElement("p"), { className: "thought-reply" });
    p.append(Object.assign(document.createElement("a"), { className: "quiet-link",
      href: `mailto:${mail.dataset.u}@${mail.dataset.d}?subject=${encodeURIComponent("Re: " + question)}`, textContent: "Reply →" }));
    q.append(p);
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
