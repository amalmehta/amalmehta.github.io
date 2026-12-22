// Every page, before the first paint: after sunset by the visitor's clock (5 pm to 6 am, the header sky's dusk
// and night), the page's paper warms and dims a shade, like lamplight (styles.css, html[data-evening]). It runs
// in <head> without defer so the paper is right from the start; nav.js keeps it in step if the page stays open.
// A light or dark theme picked with the header's switch (theme.js, kept in this browser) is put on here too,
// so a chosen theme is there from the first paint.
(() => {
  const root = document.documentElement;
  const h = new Date().getHours();
  if (h >= 17 || h < 6) root.setAttribute("data-evening", "");
  // The footer's "Still the page", "Larger text" and "Easier reading" switches (ease.js), kept in this browser.
  // Still asks every script for reduced motion, as if the system had asked, and styles.css stops what CSS moves.
  // One-key shortcuts turned off in the ? panel (craft.js): data-keys="off", and the single-key handlers stand down.
  let still = null, large = null, easy = null, keys = null;
  try { still = localStorage.getItem("still"); large = localStorage.getItem("text"); easy = localStorage.getItem("reading"); keys = localStorage.getItem("keys"); } catch (e) { /* private mode */ }
  if (keys === "off") root.setAttribute("data-keys", "off");
  if (large === "large") root.setAttribute("data-text", "large");
  if (easy === "easy") root.setAttribute("data-reading", "easy");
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
