// Thinking's question map (built by tools/make-question-map.py): pointing at or focusing a node lights its lines
// and the nodes at their other ends, and fades the rest. A question lights its work and reading; a piece of work
// or reading lights the questions it serves. Pointing at a question's own heading further down lights it in the
// map the same way (mouse only).
// The first time the map comes into view, its lines draw out from each question, top to bottom, to its work on
// the left and its reading on the right, then rest (not with reduced motion).
(() => {
  const map = document.querySelector(".qmap");
  if (!map) return;
  const edges = [...map.querySelectorAll(".qe")];
  const nodes = new Map([...map.querySelectorAll(".qn")].map(n => [n.dataset.key, n]));
  const clear = () => {
    map.classList.remove("hl");
    for (const el of map.querySelectorAll(".on")) el.classList.remove("on");
  };
  const light = key => {
    clear();
    const mine = edges.filter(e => e.dataset.a === key || e.dataset.b === key);
    if (!mine.length) return;
    map.classList.add("hl");
    nodes.get(key)?.classList.add("on");
    for (const e of mine) {
      e.classList.add("on");
      nodes.get(e.dataset.a === key ? e.dataset.b : e.dataset.a)?.classList.add("on");
    }
  };
  // The lines draw out from the questions, once
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (const e of edges) {
      const q = [e.dataset.a, e.dataset.b].find(k => /^q\d+$/.test(k));
      e.setAttribute("pathLength", "1");
      e.style.setProperty("--d", `${(+(q || "q0").slice(1) * 0.14).toFixed(2)}s`);
      if ([e.dataset.a, e.dataset.b].some(k => /^w/.test(k))) e.classList.add("qe-in");  // work lines end at the question: draw them from that end
    }
    map.classList.add("qdraw-ready");
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      map.classList.add("qdrawn");
      setTimeout(() => map.classList.remove("qdraw-ready", "qdrawn"), 2400);  // back to plain lines
    }, { threshold: 0.35 });
    io.observe(map);
  }
  for (const [key, node] of nodes) {
    node.addEventListener("pointerenter", () => light(key));
    node.addEventListener("focus", () => light(key));
    node.addEventListener("pointerleave", clear);
    node.addEventListener("blur", clear);
  }
  // A question's heading in the list lights the same question in the map
  for (const [key, node] of nodes) {
    if (!node.classList.contains("qn-q")) continue;
    const h = document.getElementById((node.getAttribute("href") || "").slice(1))?.querySelector("h2");
    if (!h) continue;
    h.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") light(key); });
    h.addEventListener("pointerleave", clear);
  }
})();
