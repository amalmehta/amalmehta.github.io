// Writings pieces and trip posts, two touches at the end:
//  1. "Thanks for reading." writes itself in, left to right like a pen, the first time you reach it (phones too).
//  2. Point at "Reply by email →" and a small ink paper plane folds itself in beside the arrow and glides off, up
//     and to the right, once each time you point at it. Mouse only. Decoration, hidden from screen readers.
// With reduced motion, or without JavaScript, nothing moves and the words are simply there.
(() => {
  const t = document.querySelector(".reply .thanks");
  if (!t || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  t.classList.add("ink-ready");
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    t.classList.add("inked");
  }, { threshold: 1, rootMargin: "0px 0px -12% 0px" });
  io.observe(t.parentNode);  // its paragraph: the line itself is clipped to nothing until it writes in
})();

(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(hover: hover)").matches) return;
  const NS = "http://www.w3.org/2000/svg";
  for (const a of document.querySelectorAll(".reply a")) {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "reply-plane");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    for (const d of ["M2.5,11.5 L21,3.5 L14.5,20.5 L10.5,13.5 Z", "M10.5,13.5 L21,3.5"]) {
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", d);
      p.setAttribute("pathLength", "1");
      svg.appendChild(p);
    }
    a.parentElement.classList.add("has-plane");
    a.after(svg);
    let busy = false;
    a.addEventListener("pointerenter", e => {
      if (e.pointerType !== "mouse" || busy) return;
      busy = true;
      svg.classList.remove("fly");
      void svg.getBoundingClientRect();  // restart the flight
      svg.classList.add("fly");
    });
    svg.addEventListener("animationend", e => { if (e.animationName === "plane-fly") { svg.classList.remove("fly"); busy = false; } });
  }
})();
