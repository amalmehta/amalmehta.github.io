// Interests, A path into RL and BCI, two touches:
//  1. The first time each list scrolls into view, a thin line runs down beside it and each step lights up in turn.
//     Without JS, or with reduced motion, the steps are simply shown.
//  2. A small tick after each paper marks it read. This browser remembers the ticks (localStorage "path-read",
//     nothing sent anywhere), and a line under the heading counts them: "3 of 8 read".
(() => {
  const section = document.getElementById("path");
  if (!section) return;
  const lists = section.querySelectorAll(".path-steps");

  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver(es => {
      for (const e of es) if (e.isIntersecting) { e.target.classList.add("play"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -15% 0px" });
    for (const ol of lists) {
      const items = ol.querySelectorAll(":scope > li");
      items.forEach((li, i) => li.style.setProperty("--i", i));
      ol.style.setProperty("--n", items.length);
      ol.classList.add("animated");
      io.observe(ol);
    }
  }

  let read = new Set();
  try { read = new Set(JSON.parse(localStorage.getItem("path-read") || "[]")); } catch (e) { return; }  // nowhere to remember: no ticks
  const papers = [...section.querySelectorAll('.path-steps > li > a[href^="#paper-"]:first-child')];
  if (!papers.length) return;
  const count = document.createElement("p");
  count.className = "path-count";
  count.setAttribute("aria-live", "polite");
  section.querySelector(".section-title").after(count);
  const tally = () => {
    const n = papers.filter(a => read.has(a.hash.slice(1))).length;
    count.textContent = n ? `${n} of ${papers.length} read` : "Tick each one you’ve read.";
  };
  for (const a of papers) {
    const id = a.hash.slice(1);
    const b = document.createElement("button");
    b.type = "button";
    b.className = "path-tick";
    b.setAttribute("aria-label", `Read: ${a.textContent.trim()}`);
    b.setAttribute("aria-pressed", String(read.has(id)));
    b.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5"/><path d="M5 8.4l2 2 4-4.6" pathLength="1"/></svg>';
    b.addEventListener("click", () => {
      read.has(id) ? read.delete(id) : read.add(id);
      b.setAttribute("aria-pressed", String(read.has(id)));
      try { localStorage.setItem("path-read", JSON.stringify([...read])); } catch (e) { /* not kept */ }
      tally();
    });
    a.after(" ", b);
  }
  tally();
})();
