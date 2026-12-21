// Every page with the menu: following a link to another page on the site runs a thin ink line across under the
// header while the next page loads. Links that open elsewhere (new tab, another site, a file, a spot on the same
// page) leave it alone, and coming back with the browser's Back button clears it. Loaded by nav.js. Reduced motion
// shows no line. Decoration only.
(() => {
  const header = document.querySelector(".site-header");
  if (!header || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let line = null;
  const clear = () => { line?.remove(); line = null; };
  document.addEventListener("click", e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.("a[href]");
    if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
    let url;
    try { url = new URL(a.href, location.href); } catch { return; }
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return;  // a spot on this page
    if (!/(\/|\.html|\/[^./]+)$/.test(url.pathname)) return;                           // a PDF, a feed, a picture
    clear();
    line = document.createElement("span");
    line.className = "leave-line";
    line.setAttribute("aria-hidden", "true");
    header.appendChild(line);
  });
  addEventListener("pageshow", e => { if (e.persisted) clear(); });
})();
