// Profile: a faint five-pass ridge along the bottom of the intro. (Until 2026-12-30 pointing at it set off a few dots
// learning to cross it.)
(() => {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const canvas = document.createElement("canvas");
  canvas.className = "hero-ridge";
  canvas.setAttribute("aria-hidden", "true");
  hero.prepend(canvas);
  const ctx = canvas.getContext("2d");

  // The ridge: five passes, the same profile as the Outside work divider. x and height run 0..1.
  const PEAKS = [[0.12, 0.45], [0.3, 0.75], [0.49, 0.55], [0.68, 1], [0.87, 0.65]];
  const raw = x => PEAKS.reduce((s, [c, h]) => s + h * Math.exp(-Math.abs(x - c) / 0.05), 0);
  const top = Math.max(...Array.from({ length: 400 }, (_, i) => raw(i / 400)));
  const height = x => raw(x) / top;

  const draw = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2), { width: w, height: h } = canvas.getBoundingClientRect();
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 0.5; ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--warm").trim(); ctx.lineWidth = 1.5; ctx.beginPath();
    for (let i = 0; i <= 300; i++) { const x = i / 300; ctx[i ? "lineTo" : "moveTo"](x * w, h - 6 - height(x) * (h - 26)); }
    ctx.stroke();
  };
  new ResizeObserver(draw).observe(canvas);
})();
