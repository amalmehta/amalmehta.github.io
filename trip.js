// Trip posts: two pieces that draw themselves once, then rest.
//  1. The way there: a thin line traces the route across the sky of the top drawing when the page opens, from
//     the first place to the last; each stop's dot and name appear as the line reaches it.
//  2. Go-kart lap times: the first time the chart comes into view, each run's line draws lap by lap, each lap's
//     dot lands as the line reaches it, and the best-lap time shows last.
// Without JavaScript, or with reduced motion, both are simply there, already drawn. Decoration only.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const prime = (svg, line, stops, dur, after) => {
    const len = line.getTotalLength();
    line.style.strokeDasharray = `${len}px`;
    line.style.strokeDashoffset = `${len}px`;
    line.style.setProperty("--dur", `${dur}s`);  // transitions only start once it draws (styles.css)
    // each stop shows when the line gets there: its share of the length along the way
    for (const [el, at] of stops) el.style.setProperty("--delay", `${(dur * at / len).toFixed(2)}s`);
    for (const el of after) el.style.setProperty("--delay", `${dur + 0.15}s`);
    svg.classList.add("will-draw");
  };
  const lengthTo = (line, x) => {  // how far along the line it reaches x (lines here only ever move one way in x)
    const len = line.getTotalLength();
    let lo = 0, hi = len;
    const dir = Math.sign(line.getPointAtLength(len).x - line.getPointAtLength(0).x) || 1;
    for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if ((line.getPointAtLength(mid).x - x) * dir < 0) lo = mid; else hi = mid; }
    return hi;
  };
  const drawWhenSeen = (svg, threshold) => {
    const io = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return;
      io.disconnect();
      requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.add("drawn")));
    }, { threshold });
    io.observe(svg);
  };

  // 1. The way there
  for (const svg of document.querySelectorAll(".trip-route")) {
    const line = svg.querySelector(".trip-route-line");
    const stops = [...svg.querySelectorAll(".trip-route-stop")].map(g => [g, lengthTo(line, +g.querySelector("circle").getAttribute("cx"))]);
    prime(svg, line, stops, 2.4, []);
    drawWhenSeen(svg, 0.3);
  }

  // 2. Lap times
  for (const svg of document.querySelectorAll("svg.laps")) {
    for (const line of svg.querySelectorAll("polyline.laps-run")) {
      const run = [...line.classList].find(c => /^laps-run-\d+$/.test(c));
      const dots = [...svg.querySelectorAll(`circle.laps-dot.${run}`)].map(c => [c, lengthTo(line, +c.getAttribute("cx"))]);
      prime(svg, line, dots, 3, svg.querySelectorAll(`.laps-best.${run}, .laps-label.${run}`));
    }
    drawWhenSeen(svg, 0.6);
  }
})();
