// Profile: under the name, a pen flourish (a long stroke with one small loop). It replaces the static brush stroke
// styles.css draws without JavaScript. (Until 2026-12-30 it drew itself as the page opened.)
(() => {
  const h1 = document.querySelector(".hero h1");
  if (!h1) return;
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "signature");
  svg.setAttribute("viewBox", "0 0 340 30");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(NS, "path");
  path.setAttribute("d", "M3,17 C60,11 120,7 182,11 C212,13 232,19 226,24 C218,29 203,17 218,12 C246,4 296,7 337,10");
  path.setAttribute("pathLength", "1");
  svg.appendChild(path);
  h1.appendChild(svg);
  h1.classList.add("signed");
})();
