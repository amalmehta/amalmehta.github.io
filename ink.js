// Ink thread, on the profile: one pen line runs down the page's left margin, looping past each section title. Wide
// screens only, and added only with JavaScript so the plain page stays as written. With arrivals on (paper.js) and no
// reduced motion it draws itself as you scroll; otherwise it's simply there. (Until 2026-12-30 this file also circled
// a number on the Featured cards and drew a small second chart under each; those are in _archive/saved-for-later.)
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const svg = (name, attrs = {}, parent) => {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  // A smooth curve through points (Catmull-Rom as cubic Béziers).
  const smooth = (p) => {
    let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
      d += ` C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)},${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)},${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`;
    }
    return d;
  };

  const main = document.querySelector("main");
  if (!main) return;
  const layer = svg("svg", { class: "ink-thread", "aria-hidden": "true" });
  const path = svg("path", { pathLength: "1" }, layer);
  document.body.appendChild(layer);
  let top = 0, height = 1;
  const build = () => {
    const titles = [...main.querySelectorAll(".section-title")].filter((t) => t.offsetParent && !t.closest("[hidden]"));
    const first = titles[0]?.getBoundingClientRect();
    if (!first || first.left < 90) { layer.style.display = "none"; return; }
    layer.style.display = "";
    const docTop = scrollY, x = first.left - 46;
    const pts = [];
    titles.forEach((t, i) => {
      const r = t.getBoundingClientRect(), yy = r.top + docTop + r.height / 2;
      if (i > 0) {  // a gentle wander between titles
        const prev = pts[pts.length - 1][1], gap = yy - 40 - prev;
        for (let k = 1; k < 4; k++) pts.push([x + (k % 2 ? 9 : -7), prev + gap * k / 4]);
      }
      pts.push([x, yy - 40], [x + 15, yy - 6], [x + 2, yy + 13], [x - 13, yy], [x + 1, yy - 12], [x + 5, yy + 30]);
    });
    top = pts[0][1] - 10;
    height = pts[pts.length - 1][1] - top + 10;
    layer.style.top = top + "px";
    layer.style.height = height + "px";
    layer.setAttribute("viewBox", `0 ${top} ${innerWidth} ${height}`);
    layer.setAttribute("width", innerWidth);
    layer.setAttribute("height", height);
    path.setAttribute("d", smooth(pts));
    draw();
  };
  const draw = () => {
    if (reduce || !window.arrivals) { path.style.strokeDashoffset = "0"; return; }
    const k = Math.min(1, Math.max(0, (scrollY + innerHeight * 0.7 - top) / height));
    path.style.strokeDashoffset = String(1 - k);
  };
  let pending = 0;
  addEventListener("scroll", () => { if (!pending) pending = requestAnimationFrame(() => { pending = 0; draw(); }); }, { passive: true });
  let builtAt = innerWidth;  // only a new width reshapes the thread (iPhone Safari fires resize as its address bar shrinks)
  addEventListener("resize", () => { if (innerWidth === builtAt) return; builtAt = innerWidth; clearTimeout(build.t); build.t = setTimeout(build, 150); });
  addEventListener("load", build);
  document.fonts?.ready.then(build);
  build();
})();
