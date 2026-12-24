// Header: a small sun or moon beside Search (on phones, a "Dark" or "Light" button in the footer, where the menu has
// no room) switches the whole site between light and dark. Where the browser can (view transitions), the new
// theme spreads out in a circle from the button you pressed. The choice is kept in this browser (localStorage "theme")
// and put on before the first paint by paper.js; until you pick, the site follows your system. Loaded by nav.js.
// Pressed, the new icon turns in: the sun's rays a quarter turn, or the moon rocks once (reduced motion: no turn).
(() => {
  const links = document.querySelector(".nav-links");
  if (!links) return;
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  const current = () => root.dataset.theme || (system.matches ? "dark" : "light");
  const SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/></svg>';
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "nav-theme";
  const foot = document.createElement("button");
  foot.type = "button";
  const show = () => {
    const dark = current() === "dark";
    btn.innerHTML = dark ? SUN : MOON;
    btn.setAttribute("aria-label", dark ? "Switch to light" : "Switch to dark");
    btn.title = dark ? "Light" : "Dark";
    foot.innerHTML = (dark ? SUN : MOON) + (dark ? "Light" : "Dark");
    foot.setAttribute("aria-label", dark ? "Switch to light" : "Switch to dark");
  };
  const apply = theme => {
    root.dataset.theme = theme;
    document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", theme);
    for (const m of document.querySelectorAll('meta[name="theme-color"][media]')) {
      m.dataset.media ||= m.getAttribute("media");
      m.setAttribute("media", m.dataset.media.includes(theme) ? "all" : "not all");
    }
    show();
    dispatchEvent(new Event("themechange"));  // canvases that read the colors (pong.js) redraw
  };
  const turn = () => { for (const b of [btn, foot]) b.querySelector("svg")?.classList.add("theme-turn"); };
  const toggle = (e) => {
    const next = current() === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", next); } catch (e) { /* private mode: this page only */ }
    // Everything flips at once (no element fades on its own, like the 4 s evening paper), and the view
    // transition reveals the new page in a growing circle centred on the button
    root.classList.add("theme-switching");
    const done = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching", "theme-spread")));
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const r = (e?.currentTarget || btn).getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.classList.add("theme-spread");  // before the old snapshot, so the header is part of the one picture
      const vt = document.startViewTransition(() => { apply(next); turn(); });
      vt.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: 750, easing: "cubic-bezier(0.4, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
      vt.finished.finally(done);
    } else { apply(next); if (!matchMedia("(prefers-reduced-motion: reduce)").matches) turn(); done(); }
  };
  btn.addEventListener("click", toggle);
  foot.addEventListener("click", toggle);
  system.addEventListener?.("change", show);
  show();
  const search = links.querySelector(".nav-search");
  search ? search.before(btn) : links.append(btn);
  const first = document.querySelector(".footer p");
  if (first) {
    const p = document.createElement("p");
    p.className = "footer-theme";
    p.append(foot);
    (document.querySelector(".footer-ease") || first).after(p);  // with the reading settings (ease.js moves it there if it comes later)
  }
})();
