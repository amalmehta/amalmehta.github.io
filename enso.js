// Home: an ensō closes the visit the way the opening one began it. The first time the footer comes into view, a
// small brush circle draws itself once above the little-things line (or the sign-off) (heavy where the brush lands, dry where it lifts, left a
// little open), then rests. As the brush lifts, the sign-off under it ("Create from your soul.") writes itself in
// from left to right, once. With reduced motion both are simply there. Decoration only.
(() => {
  const anchor = document.querySelector(".footer .little-things") || document.querySelector(".footer .signoff")
    || document.querySelector(".footer .take-care");  // since 2026-12-22 the profile has no sign-off: the circle sits above Take care
  if (!anchor) return;
  const canvas = document.createElement("canvas");
  canvas.className = "enso-close";
  canvas.setAttribute("aria-hidden", "true");
  anchor.before(canvas);
  const SIZE = 64, dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = canvas.height = SIZE * dpr;
  const g = canvas.getContext("2d");
  g.scale(dpr, dpr);

  // The same brush as the opening ensō (chaos-scenes.js, scene 7), at a small size
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const R = SIZE * 0.36, cx = SIZE / 2, cy = SIZE / 2, N = 260, a0 = Math.PI * 0.72, sweep = Math.PI * 1.86;
  const stamps = Array.from({ length: N }, (_, i) => {
    const t = i / (N - 1), a = a0 + t * sweep;
    const r = R * (1 + 0.018 * Math.sin(5.3 * t + 0.4));
    const w = R * 0.17 * (0.5 + 0.55 * (1 - t) ** 0.8) * (0.55 + 0.45 * Math.min(1, t / 0.05));
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a), w,
             dry: t < 0.74 ? 0 : (t - 0.74) / 0.26, bristles: Array.from({ length: 7 }, () => rnd()) };
  });
  const draw = k => {
    g.clearRect(0, 0, SIZE, SIZE);
    g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--text").trim() || "#29241f";
    for (let i = 0, n = Math.floor(N * k); i < n; i++) {
      const s = stamps[i];
      if (!s.dry) { g.globalAlpha = 0.82; g.beginPath(); g.arc(s.x, s.y, s.w / 2, 0, 6.2832); g.fill(); continue; }
      g.globalAlpha = 0.75 - 0.35 * s.dry;
      s.bristles.forEach((b, j) => {
        if (b < s.dry * 0.85) return;
        const o = (j / 6 - 0.5) * s.w;
        g.beginPath(); g.arc(s.x + s.nx * o, s.y + s.ny * o, s.w * 0.09, 0, 6.2832); g.fill();
      });
    }
    g.globalAlpha = 1;
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { draw(1); return; }
  const signoff = document.querySelector(".footer .signoff");
  signoff?.classList.add("to-write");
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    let t0 = 0;
    const ease = k => 1 - (1 - k) ** 1.6;
    const frame = now => {
      t0 ||= now;
      const k = Math.min(1, (now - t0) / 2600);
      draw(ease(k));
      if (k < 1) requestAnimationFrame(frame);
      if (k > 0.8) signoff?.classList.add("written");
    };
    requestAnimationFrame(frame);
  }, { threshold: 1 });
  io.observe(canvas);
  // Dark or light, the ink follows the page
  matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => draw(1));
  addEventListener("themechange", () => draw(1));
})();
