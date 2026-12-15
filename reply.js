// Writings pieces and trip posts: point at "Reply by email →" and a small ink paper plane folds itself in beside
// the arrow and glides off, up and to the right, once each time you point at it. Mouse only; with reduced motion
// nothing moves. Decoration, hidden from screen readers.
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
