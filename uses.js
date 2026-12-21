// Uses, four quiet touches:
//  1. Point at an item and a small ink sketch of it draws itself at the end of its row (a laptop, an editor's caret, a
//     terminal, shipping boxes, a hammer, a gem, a notebook…), and fades when you move on. Mouse only.
//  2. "Everything on this site was built on it": the count of changes after it counts up once, the first time it
//     comes into view (tools/make-changes.py keeps the number true after every commit).
//  3. What each project cost: the first time the table comes into view, the Paid column writes itself in, row by
//     row, left to right like a pen ("Nothing", "Nothing", … "$0.75 a trip").
//  4. Machine: the first time the laptop comes into view, its sketch draws itself, the lid opens and the screen
//     glows once (any pointer, not only a mouse).
// Without JavaScript, or with reduced motion, the page reads as written. Decoration only.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";

  // 3. The Paid column writes in
  const cost = document.querySelector(".cost-table");
  if (cost && !reduce && "IntersectionObserver" in window) {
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

  // 2. The count
  const count = document.querySelector(".built-count[data-n]");
  if (count && !reduce && "IntersectionObserver" in window) {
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

  // 1. Sketches, on a 24 × 24 grid, one stroke each where it can be
  const hover = matchMedia("(hover: hover)").matches;
  const SKETCH = {
    "16-inch MacBook Pro": "M2.5,17.5 H21.5 L20.5,19 H3.5 Z M10.5,17.5 H13.5",
    "Cursor": "M9,5 C10.5,5 11.5,5.5 12,6.5 C12.5,5.5 13.5,5 15,5 M12,6.5 V17.5 M9,19 C10.5,19 11.5,18.5 12,17.5 C12.5,18.5 13.5,19 15,19",
    "Claude Code": "M12,3.5 V8.5 M12,15.5 V20.5 M3.5,12 H8.5 M15.5,12 H20.5 M6,6 L9.2,9.2 M14.8,14.8 L18,18 M18,6 L14.8,9.2 M9.2,14.8 L6,18",
    "iTerm": "M3.5,5 H20.5 V19 H3.5 Z M3.5,8 H20.5 M6.5,11.5 L9.5,13.5 L6.5,15.5 M11,16 H15",
    "Docker": "M3,12 H21 C20.5,17 16.5,19.5 11.5,19.5 C6.5,19.5 3.5,16.5 3,12 Z M5,12 V9 H8.5 V12 M8.5,12 V9 H12 V12 M12,12 V9 H15.5 V12 M8.5,9 V6 H12 V9",
    "Xcode": "M5,19 L14.5,9.5 M12.5,7.5 L16.5,3.5 L20.5,7.5 L16.5,11.5 Z",
    "Obsidian": "M12,3 L18,9 L15.5,20.5 H8.5 L6,9 Z M12,3 L10.5,12 L8.5,20.5 M10.5,12 L18,9",
    "Notion": "M6,4 H16 L19,7 V20 H6 Z M16,4 V7 H19 M9,10 H16 M9,13 H16 M9,16 H13.5",
  };
  for (const li of document.querySelectorAll(".uses .inspo-item")) {
    const name = li.querySelector("strong")?.textContent.trim();
    const d = SKETCH[name], laptop = name === "16-inch MacBook Pro";
    if (!d || (!hover && !(laptop && !reduce))) continue;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "use-sketch");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", d);
    p.setAttribute("pathLength", "1");
    svg.appendChild(p);
    li.appendChild(svg);
    if (laptop) {  // 4. the lid on its own path, so it can open, and a screen that can glow
      const lid = document.createElementNS(NS, "path");
      lid.setAttribute("class", "use-lid");
      lid.setAttribute("d", "M5,6.5 H19 V15.5 H5 Z");
      lid.setAttribute("pathLength", "1");
      const glow = document.createElementNS(NS, "rect");
      glow.setAttribute("class", "use-glow");
      for (const [k, v] of Object.entries({ x: 6, y: 7.5, width: 12, height: 7, rx: 0.6 })) glow.setAttribute(k, v);
      svg.prepend(glow);
      svg.appendChild(lid);
      if (!reduce && "IntersectionObserver" in window) {
        const io = new IntersectionObserver(([e]) => {
          if (!e.isIntersecting) return;
          io.disconnect();
          li.classList.add("sketching", "waking");
          setTimeout(() => { li.classList.remove("waking"); if (!li.matches(":hover")) li.classList.remove("sketching"); }, 3000);
        }, { threshold: 1, rootMargin: "0px 0px -10% 0px" });
        io.observe(li);
      }
      if (!hover) continue;
    }
    li.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") li.classList.add("sketching"); });
    li.addEventListener("pointerleave", () => li.classList.remove("sketching"));
  }
})();
