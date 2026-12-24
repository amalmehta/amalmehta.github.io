// The lab: a small ink beaker beside "Now running", whose liquid bubbles once the first time it comes into view,
// and again each time you point at the title. Without JavaScript there's no beaker; with reduced motion it sits
// still. Decoration only (hidden from screen readers).
(() => {
  const title = document.querySelector(".lab-run .section-title");
  if (!title) return;
  const NS = "http://www.w3.org/2000/svg";
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("class", "beaker");
  s.setAttribute("viewBox", "0 0 20 24");
  s.setAttribute("aria-hidden", "true");
  s.innerHTML = '<path class="liquid" d="M4.4 15.5 H15.6 L17.5 20 Q18 22 16 22 H4 Q2 22 2.5 20 Z"/>'
    + '<path class="glass" d="M5.5 2 H14.5 M7 2 V9 L2.5 20 Q2 22 4 22 H16 Q18 22 17.5 20 L13 9 V2"/>'
    + [[8, 19.5, 1.3, 0], [11.5, 20, 1, 0.25], [9.8, 18, 0.8, 0.5], [12.6, 18.6, 1.2, 0.7], [7.2, 18.4, 0.7, 0.95]]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("");
  s.querySelectorAll("circle").forEach((c, i) => c.style.setProperty("--d", `${[0, 0.25, 0.5, 0.7, 0.95][i]}s`));  // not a style attribute: the CSP forbids those
  title.appendChild(s);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let last = 0;
  const bubble = () => {
    const now = performance.now();
    if (now - last < 2200) return;
    last = now;
    s.classList.remove("bubbling");
    void s.getBoundingClientRect();  // so the bubbles start again from the bottom
    s.classList.add("bubbling");
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); setTimeout(bubble, 300); } }, { threshold: 1 });
    io.observe(title);
  }
  title.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") bubble(); });
})();
