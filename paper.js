// Every page, before the first paint: after sunset by the visitor's clock (5 pm to 6 am, the header sky's dusk
// and night), the page's paper warms and dims a shade, like lamplight (styles.css, html[data-evening]). It runs
// in <head> without defer so the paper is right from the start; nav.js keeps it in step if the page stays open.
(() => {
  const h = new Date().getHours();
  if (h >= 17 || h < 6) document.documentElement.setAttribute("data-evening", "");
})();
