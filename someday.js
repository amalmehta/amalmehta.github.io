// Travel, Expeditions: beside "Climbing it, someday." on Cerro Torre, a small ink peak draws itself the first time
// it comes into view, then a dotted route climbs partway up its face and stops at a small red dot, for someday.
// It plays once and rests. Without JavaScript there's no peak; with reduced motion it's simply there, route and
// all. Decoration only (hidden from screen readers).
(() => {
  const cap = document.querySelector("#place-cerro-torre figcaption");
  if (!cap) return;
  const NS = "http://www.w3.org/2000/svg";
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("class", "someday");
  s.setAttribute("viewBox", "0 0 40 28");
  s.setAttribute("aria-hidden", "true");
  const route = [[13, 26], [15, 24], [16.6, 22], [18, 19.8], [19.1, 17.4], [20.1, 15], [20.9, 12.6]];
  s.innerHTML = '<path class="peak" pathLength="1" d="M2 27 L12 19 L16 21 L21 4 L22.5 2 L24 4 L27 18 L31 15 L38 27"/>'
    + route.map(([x, y]) => `<circle class="step" cx="${x}" cy="${y}" r="0.75"/>`).join("")
    + '<circle class="here" cx="21.4" cy="11.2" r="1.5"/>';
  s.querySelectorAll(".step, .here").forEach((c, i) => c.style.setProperty("--i", i));  // not a style attribute: the CSP forbids those
  cap.appendChild(s);
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  s.classList.add("to-draw");
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    setTimeout(() => s.classList.add("drawn"), 300);
  }, { threshold: 1 });
  io.observe(cap);
})();
