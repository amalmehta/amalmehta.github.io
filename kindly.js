// Two kindnesses, loaded by nav.js on every page:
//  1. Back to where you were: when a link jumps within the page, a small "↩ Back" pill shows for a while and
//     returns the reader to the spot they left. It goes once they're back, press Esc, or after ten seconds.
//  2. Read offline: registers sw.js, which keeps a copy of each page opened here, and keeps whatever is on the Read
//     later list, so those still open with no signal.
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
    addEventListener("storage", e => { if (e.key === "read-later") keep(); });
  }
})();
