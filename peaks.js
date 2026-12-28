// Home, Outside work: pointing at (or focusing) a mountain or the Salkantay trail shows a small glimpse
// above it, like the game glimpses: an ink ridge line draws itself up to the high point, then its height appears.
// All are drawn to one scale, so Half Dome sits lower than Kilimanjaro. It plays once each time it's shown and
// rests; nothing moves on its own. Decoration only (hidden from screen readers); the links work as before.
// "Biked from Seattle to DC" gets one too: an ink line draws itself across from Seattle to DC with a small bike
// riding along it, once.
(() => {
  const PEAKS = {
    "place-kilimanjaro": ["Uhuru Peak", 5895, [[0, 0], [.14, .1], [.28, .4], [.4, .86], [.46, .99], [.52, 1], [.58, .97], [.64, .84], [.76, .42], [.88, .14], [1, 0]]],
    "place-rainier": ["Mount Rainier", 4392, [[0, 0], [.12, .14], [.24, .42], [.34, .74], [.42, .94], [.5, 1], [.57, .97], [.66, .76], [.74, .5], [.79, .56], [.86, .24], [1, 0]]],
    "place-shasta": ["Mount Shasta", 4322, [[0, 0], [.12, .16], [.24, .5], [.31, .72], [.36, .74], [.42, .62], [.5, .84], [.56, 1], [.62, .88], [.74, .48], [.86, .18], [1, 0]]],
    "place-machu-picchu": ["Salkantay Pass", 4600, [[0, .42], [.12, .52], [.24, .46], [.36, .72], [.46, .93], [.52, 1], [.58, .9], [.7, .62], [.82, .68], [.92, .48], [1, .4]]],
    "place-yosemite": ["Half Dome", 2694, [[0, 0], [.16, .08], [.32, .38], [.46, .8], [.56, .97], [.62, 1], [.68, .97], [.71, .9], [.725, .22], [.84, .1], [1, 0]]],
  };
  const links = [...document.querySelectorAll("#outside a[href*='#place-']")]
    .filter(a => PEAKS[a.hash.slice(1)]);
  if (!links.length) return;
  const NS = "http://www.w3.org/2000/svg";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (name, attrs, parent) => { const n = document.createElementNS(NS, name); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (parent) parent.appendChild(n); return n; };
  const W = 160, H = 72, BASE = 62, TALL = 40, TOP = 5895;

  for (const a of links) {
    const [name, metres, pts] = PEAKS[a.hash.slice(1)];
    const peek = document.createElement("span");
    peek.className = "game-peek";
    peek.setAttribute("aria-hidden", "true");
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}` }, peek);
    const scale = TALL * metres / TOP;
    const xy = ([x, y]) => [14 + x * (W - 28), BASE - y * scale];
    const d = pts.map((p, i) => `${i ? "L" : "M"}${xy(p).map(v => v.toFixed(1)).join(",")}`).join(" ");
    el("path", { d: `M8,${BASE} H${W - 8}`, class: "pk-ground" }, svg);
    const ridge = el("path", { d, class: "pk-ridge", pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1 }, svg);
    const [sx, sy] = xy(pts.reduce((m, p) => p[1] > m[1] ? p : m));
    const dot = el("circle", { cx: sx, cy: sy, r: 2.6, class: "pk-dot", opacity: 0 }, svg);
    const tag = el("text", { x: 12, y: 15, class: "gp-label", opacity: 0 }, svg);
    tag.textContent = name;
    const high = el("text", { x: W - 12, y: 15, class: "pk-num", "text-anchor": "end", opacity: 0 }, svg);
    high.textContent = `${metres.toLocaleString("en-US")} m`;
    const frame = k => {  // k: time, 0 → 1 over the draw (eased), then the summit and its height fade in
      const p = Math.min(1, k), drawn = 1 - (1 - p) ** 2;
      ridge.setAttribute("stroke-dashoffset", (1 - drawn).toFixed(3));
      const f = Math.max(0, Math.min(1, (k - 0.85) / 0.3)).toFixed(2);
      for (const n of [dot, tag, high]) n.setAttribute("opacity", f);
    };

    const line = a.closest("p");
    line.classList.add("has-peeks");
    line.appendChild(peek);
    const place = () => {  // over the link's first line (Half Dome wraps), kept inside the paragraph
      const r = a.getClientRects()[0], p = line.getBoundingClientRect();
      const x = Math.max(W / 2, Math.min(p.width - W / 2, r.left - p.left + r.width / 2));
      peek.style.setProperty("--peek-x", `${x}px`); peek.style.setProperty("--peek-y", `${r.top - p.top}px`);
    };
    let raf = 0;
    const show = () => {
      place();
      peek.classList.add("on");
      if (reduce) { frame(2); return; }
      cancelAnimationFrame(raf);
      let t0 = 0;
      const tick = now => { t0 ||= now; const k = (now - t0) / 1100; frame(k); if (k < 1.15) raf = requestAnimationFrame(tick); };
      frame(0);
      raf = requestAnimationFrame(tick);
    };
    const hide = () => { peek.classList.remove("on"); cancelAnimationFrame(raf); raf = 0; };
    a.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") show(); });
    a.addEventListener("pointerleave", hide);
    a.addEventListener("focus", show);
    a.addEventListener("blur", hide);
  }
})();

// Outside work: the Seattle-to-DC ride, in the same glimpse box
(() => {
  const a = document.querySelector("#outside a[href=\"writing-a-hard-day.html\"]");
  if (!a) return;
  const NS = "http://www.w3.org/2000/svg";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (name, attrs, parent) => { const n = document.createElementNS(NS, name); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (parent) parent.appendChild(n); return n; };
  const W = 160, H = 72;
  const peek = document.createElement("span");
  peek.className = "game-peek";
  peek.setAttribute("aria-hidden", "true");
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}` }, peek);
  const route = el("path", { d: "M18,24 C34,20 46,30 62,28 S88,38 104,36 S128,44 142,50", class: "pk-ridge", pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1 }, svg);
  const ends = [el("circle", { cx: 18, cy: 24, r: 2.6, class: "pk-dot" }, svg), el("circle", { cx: 142, cy: 50, r: 2.6, class: "pk-dot", opacity: 0 }, svg)];
  el("text", { x: 12, y: 14, class: "gp-label" }, svg).textContent = "Seattle";
  const dc = el("text", { x: 148, y: 66, class: "gp-label", "text-anchor": "end", opacity: 0 }, svg);
  dc.textContent = "DC";
  const bike = el("g", { class: "rt-bike" }, svg);
  el("circle", { cx: -3.2, cy: 0, r: 2.3 }, bike); el("circle", { cx: 3.2, cy: 0, r: 2.3 }, bike);
  el("path", { d: "M-3.2,0 L-0.6,-3.6 L3.2,0 M-0.6,-3.6 L1.6,-3.6" }, bike);
  const frame = k => {
    const p = Math.min(1, Math.max(0, k)), drawn = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
    route.setAttribute("stroke-dashoffset", (1 - drawn).toFixed(3));
    const len = route.getTotalLength(), pt = route.getPointAtLength(len * drawn);
    bike.setAttribute("transform", `translate(${pt.x.toFixed(1)},${(pt.y - 3.2).toFixed(1)})`);
    const f = Math.max(0, Math.min(1, (k - 0.9) / 0.25)).toFixed(2);
    ends[1].setAttribute("opacity", f); dc.setAttribute("opacity", f);
  };
  const line = a.closest("p");
  line.classList.add("has-peeks");
  line.appendChild(peek);
  const place = () => {
    const r = a.getClientRects()[0], p = line.getBoundingClientRect();
    const x = Math.max(W / 2, Math.min(p.width - W / 2, r.left - p.left + r.width / 2));
    peek.style.setProperty("--peek-x", `${x}px`); peek.style.setProperty("--peek-y", `${r.top - p.top}px`);
  };
  let raf = 0;
  const show = () => {
    place();
    peek.classList.add("on");
    if (reduce) { frame(2); return; }
    cancelAnimationFrame(raf);
    let t0 = 0;
    const tick = now => { t0 ||= now; const k = (now - t0) / 1800; frame(k); if (k < 1.2) raf = requestAnimationFrame(tick); };
    frame(0);
    raf = requestAnimationFrame(tick);
  };
  const hide = () => { peek.classList.remove("on"); cancelAnimationFrame(raf); raf = 0; };
  a.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") show(); });
  a.addEventListener("pointerleave", hide);
  a.addEventListener("focus", show);
  a.addEventListener("blur", hide);
})();
