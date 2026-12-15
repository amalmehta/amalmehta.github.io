// Every page with the menu: pointing at a link that leaves the site (GitHub, LinkedIn, a paper) slides a small ↗ in
// beside it, so you know before you click. Only links in text, not buttons, menus or pictures. Loaded by nav.js.
(() => {
  if (!matchMedia("(hover: hover)").matches) return;
  const home = new Set([location.host, "amalmehta.com", "www.amalmehta.com"]);
  for (const a of document.querySelectorAll('main a[href^="http"], .footer a[href^="http"]')) {
    let url;
    try { url = new URL(a.href); } catch (e) { continue; }
    if (home.has(url.host) || a.matches(".email, .download, .try-badge, [class*='btn'], [class*='button']") || a.closest("nav, .links .download")) continue;
    if (a.querySelector("img, svg, picture, canvas") || getComputedStyle(a).display !== "inline") continue;
    a.classList.add("out");
  }
})();
