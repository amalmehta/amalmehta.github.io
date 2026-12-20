// Writings, How I decide: beside "When two options look even, pick the one you'll learn more from", a small ink
// path comes to a fork. The first time the line comes into view, the path draws itself up to the split; the flat
// branch stays faint and the climbing one inks in to a dot at the top, then it rests. With reduced motion it's simply there.
// Decoration only (hidden from screen readers); the line reads the same without it.
(() => {
  const li = document.querySelector("[data-fork]");
  if (!li) return;
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "fork");
  svg.setAttribute("viewBox", "0 0 48 24");
  svg.setAttribute("aria-hidden", "true");
  const parts = [
    ["fork-trunk", "M2,18.2 C7,17.6 12,18.1 18.5,17.4"],
    ["fork-easy", "M18.5,17.4 C25,17.1 33,18 46,17.5"],
    ["fork-hard", "M18.5,17.4 C23.5,15.2 27.5,11.4 31,8.6 C33,7 34.6,5.6 36.2,4.6"],
  ];
  for (const [cls, d] of parts) {
    const p = document.createElementNS(NS, "path");
    p.setAttribute("class", cls);
    p.setAttribute("d", d);
    p.setAttribute("pathLength", "1");
    svg.appendChild(p);
  }
  const dot = document.createElementNS(NS, "circle");
  dot.setAttribute("class", "fork-top");
  dot.setAttribute("cx", "36.6");
  dot.setAttribute("cy", "4.3");
  dot.setAttribute("r", "1.9");
  svg.appendChild(dot);
  li.appendChild(svg);
  const draw = () => svg.classList.add("drawn");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { draw(); return; }
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    requestAnimationFrame(() => requestAnimationFrame(draw));
  }, { threshold: 1 });
  io.observe(svg);
})();
