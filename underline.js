// Every page with the menu: pointing at a link in running text draws its underline in from left to right, quickly,
// instead of it appearing all at once, like the menu and the project links already do. Only links that have no underline until you point at them, sit in a line
// of text, and hold no picture; links that are always underlined stay as they are. Mouse only; with reduced
// motion the underline simply appears. Loaded by nav.js.
(() => {
  if (!matchMedia("(hover: hover)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const mark = () => {
    for (const a of document.querySelectorAll("main a[href], .footer a[href]")) {
      if (a.querySelector("img, svg, picture, canvas")) continue;
      const cs = getComputedStyle(a);
      if (cs.display !== "inline" || cs.textDecorationLine !== "none" || cs.backgroundImage !== "none") continue;
      a.classList.add("draw-line");
    }
  };
  "requestIdleCallback" in window ? requestIdleCallback(mark) : setTimeout(mark, 200);
})();
