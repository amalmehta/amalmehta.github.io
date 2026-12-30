// Uses, two quiet touches:
//  1. "Everything on this site was built on it": the count of changes after it counts up once, the first time it
//     comes into view (tools/make-changes.py keeps the number true after every commit).
//  2. What each project cost: the first time the table comes into view, the Paid column writes itself in, row by
//     row, left to right like a pen ("Nothing", "Nothing", … "$0.75 a trip").
// Without JavaScript, or with reduced motion, the page reads as written. Decoration only.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 2. The Paid column writes in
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

  // 1. The count
  const count = document.querySelector(".built-count[data-n]");
  if (count && !reduce && window.arrivals) {
    const n = +count.dataset.n, fmt = new Intl.NumberFormat("en-US");
    const num = count.querySelector(".built-n");
    num.textContent = "0";
    const io = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return;
      io.disconnect();
      const t0 = performance.now(), dur = 1600;
      const step = now => {
        const k = Math.min(1, (now - t0) / dur), ease = 1 - (1 - k) ** 3;
        num.textContent = fmt.format(Math.round(n * ease));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 1 });
    io.observe(count);
  }

})();
