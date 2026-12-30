// Every page, before the first paint: after sunset by the visitor's clock (5 pm to 6 am, the header sky's dusk
// and night), the page's paper warms and dims a shade, like lamplight (styles.css, html[data-evening]). It runs
// in <head> without defer so the paper is right from the start; nav.js keeps it in step if the page stays open.
// A light or dark theme picked with the header's switch (theme.js, kept in this browser) is put on here too,
// so a chosen theme is there from the first paint.
//
// Arrivals (2026-12-24): one switch for everything that used to draw, write or count itself in the first time you
// scrolled to it. Off, every page shows its drawings, lines and numbers finished, and they move only when someone
// points at or presses them. Set it to true and the arrivals come back; each script asks for it by name.
window.arrivals = false;
(() => {
  const root = document.documentElement;
  const h = new Date().getHours();
  if (h >= 17 || h < 6) root.setAttribute("data-evening", "");
  // The footer's "Still the page", "Larger text", "Easier reading", "Stronger contrast" and "Describe buttons" switches (ease.js), kept in this browser.
  // Still asks every script for reduced motion, as if the system had asked, and styles.css stops what CSS moves.
  // One-key shortcuts turned off in the ? panel (craft.js): data-keys="off", and the single-key handlers stand down.
  let still = null, large = null, easy = null, keys = null, contrast = null, describe = null;
  try { still = localStorage.getItem("still"); large = localStorage.getItem("text"); easy = localStorage.getItem("reading"); keys = localStorage.getItem("keys"); contrast = localStorage.getItem("contrast"); describe = localStorage.getItem("describe"); } catch (e) { /* private mode */ }
  if (keys === "off") root.setAttribute("data-keys", "off");
  if (describe === "on") root.setAttribute("data-describe", "");
  if (large === "large") root.setAttribute("data-text", "large");
  if (contrast === "more") root.setAttribute("data-contrast", "more");
  if (easy === "easy") root.setAttribute("data-reading", "easy");
  // On iPhone and iPad, the text follows the size the reader chose in the phone's settings (Text Size). The
  // system's body text is 17 px at the usual setting; any other setting scales the site's text by the same ratio
  // (styles.css, html[data-os-text]), kept between 85% and 160% so the pages still fit.
  try {
    if (CSS.supports("font", "-apple-system-body") && matchMedia("(pointer: coarse)").matches) {
      const probe = document.createElement("span");
      probe.style.font = "-apple-system-body";
      root.appendChild(probe);
      const px = parseFloat(getComputedStyle(probe).fontSize);
      probe.remove();
      const k = Math.min(1.6, Math.max(0.85, px / 17));
      if (px && Math.abs(k - 1) > 0.02) { root.setAttribute("data-os-text", ""); root.style.setProperty("--os-text", k.toFixed(3)); }
    }
  } catch (e) { /* the usual size */ }
  // Data saver: when the device asks to save data, the site goes still too, and nav.js and deep-peek.js skip the
  // extras that fetch pages in the background.
  const saver = navigator.connection?.saveData === true;
  if (saver) root.setAttribute("data-saver", "");
  if (still === "on" || saver) {
    root.setAttribute("data-still", "");
    const ask = matchMedia.bind(window);
    window.matchMedia = q => ask(String(q)
      .replace(/\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/g, "(min-width: 0px)")
      .replace(/\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)/g, "(max-width: -1px)")
      .replace(/\(\s*prefers-reduced-motion\s*\)/g, "(min-width: 0px)"));
  }
  let theme = null;
  try { theme = localStorage.getItem("theme"); } catch (e) { /* private mode: follow the system */ }
  if (theme !== "light" && theme !== "dark") return;
  root.setAttribute("data-theme", theme);
  document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", theme);
  for (const m of document.querySelectorAll('meta[name="theme-color"][media]'))
    m.setAttribute("media", m.media.includes(theme) ? "all" : "not all");
})();
