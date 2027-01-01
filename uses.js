// Uses, on Colophon: what each project cost. The first time the table comes into view, the Paid column writes itself
// in, row by row, left to right like a pen ("Nothing", "Nothing", … "$0.75 a trip").
// Without JavaScript, or with reduced motion, it reads as written. Decoration only.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const cost = document.querySelector(".cost-table");
  if (cost && !reduce && window.arrivals) {
    const cells = [...cost.querySelectorAll("tbody tr")].map(r => r.cells[3]).filter(Boolean);
    cells.forEach((td, i) => {
      const ink = document.createElement("span");  // the inner span is clipped, so the cell itself stays observable
      ink.className = "paid-ink";
      ink.append(...td.childNodes);
      td.append(ink);
      ink.style.setProperty("--d", `${(i * 0.22).toFixed(2)}s`);
    });
    cost.classList.add("paid-wait");
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      cost.classList.add("paid-write");
      setTimeout(() => cost.classList.remove("paid-wait", "paid-write"), cells.length * 220 + 1200);
    }, { threshold: 0.4 });
    io.observe(cost);
  }
})();
