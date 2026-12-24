// BCI Projects deep dive, Your hand, decoded: draw in the box and 96 simulated electrodes fire as you move. A linear
// decoder, trained on simulated reaches from the first day, redraws your line from their spikes alone. "Weeks later"
// drifts the signals (each electrode's baseline and gain move, and what it listens to turns a little), so the same hand
// decodes wrong; "Re-centered" rescales each electrode to the range the decoder learned, from new spikes with no
// labels, as in the project. All of it runs in the browser, and nothing drawn leaves it.
// With reduced motion a line is simply there, not redrawn. Without JavaScript the part is hidden.
(() => {
  const N = 96, DT = 0.02, SPEED = 240;  // electrodes, seconds a bin, and the hand speed (pixels a second) called 1
  // ---- a small seeded random, so every visitor meets the same electrodes
  let s = 7;
  const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const poisson = m => { const l = Math.exp(-m); let k = 0, p = 1; do { k++; p *= rnd(); } while (p > l); return k - 1; };
  // ---- electrodes: each fires around its baseline, more when the hand moves its preferred way
  const day0 = Array.from({ length: N }, () => ({ base: 14 + 16 * rnd(), gain: 8 + 10 * rnd(), way: 2 * Math.PI * rnd() }));
  const pull = 0.9;  // the direction the baselines lean toward as the weeks pass
  const later = day0.map(e => ({ base: Math.max(3, e.base * (0.75 + 0.5 * rnd()) + 9 * Math.cos(e.way - pull)), gain: e.gain * (0.55 + 0.6 * rnd()), way: e.way + 0.62 * gauss() }));
  const fire = (day, [x, y]) => day.map(e => poisson(DT * Math.max(0, e.base + e.gain * (x * Math.cos(e.way) + y * Math.sin(e.way)))));
  const spikes = (day, v) => v.map(q => fire(day, q));
  const smoother = day => {  // spikes come in lumps: each electrode's recent rate, starting from rest
    const a = Math.exp(-DT / 0.09), now = day.map(e => e.base * DT);
    return r => { for (let i = 0; i < N; i++) now[i] = a * now[i] + (1 - a) * r[i]; return now.slice(); };
  };
  const smooth = (day, c) => c.map(smoother(day));
  const reaches = n => {  // a hand wandering out and back, so no direction is favoured
    let x = 0, y = 0;
    const v = Array.from({ length: n }, () => [x = 0.94 * x + 0.3 * gauss(), y = 0.94 * y + 0.3 * gauss()]);
    const m = v.reduce((o, q) => [o[0] + q[0] / n, o[1] + q[1] / n], [0, 0]);
    return v.map(q => [q[0] - m[0], q[1] - m[1]]);
  };
  const range = f => { const m = Array(N).fill(0), d = Array(N).fill(0); f.forEach(r => r.forEach((x, i) => { m[i] += x / f.length; })); f.forEach(r => r.forEach((x, i) => { d[i] += (x - m[i]) ** 2 / f.length; })); return { m, d: d.map(x => Math.sqrt(x) || 1) }; };
  const scale = (row, r) => row.map((x, i) => (x - r.m[i]) / r.d[i]);
  // ---- the decoder: ridge regression from rescaled spikes to velocity, fitted once on the first day
  const fit = (X, Y) => {
    const A = Array.from({ length: N }, (_, i) => Array.from({ length: N + 2 }, (_, j) => j === i ? 30 : 0));
    X.forEach((x, t) => { for (let i = 0; i < N; i++) { for (let j = 0; j < N; j++) A[i][j] += x[i] * x[j]; A[i][N] += x[i] * Y[t][0]; A[i][N + 1] += x[i] * Y[t][1]; } });
    for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) if (r !== c) { const k = A[r][c] / A[c][c]; for (let j = c; j < N + 2; j++) A[r][j] -= k * A[c][j]; }
    return A.map((row, i) => [row[N] / row[i], row[N + 1] / row[i]]);
  };
  let model = null;
  const train = () => {
    const v = reaches(4000), f = smooth(day0, spikes(day0, v)), first = range(f);
    return { first, W: fit(f.map(x => scale(x, first)), v), now: range(smooth(later, spikes(later, reaches(4000)))) };
  };
  // One bin at a time: the hand's velocity in, the spikes and the decoded velocity out
  const start = mode => {
    model = model || train();
    const day = mode === "first" ? day0 : later, rate = smoother(day), seen = mode === "fixed" ? model.now : model.first;
    return v => {
      const c = fire(day, v), z = scale(rate(c), seen);
      return { c, v: z.reduce((o, x, i) => [o[0] + x * model.W[i][0], o[1] + x * model.W[i][1]], [0, 0]) };
    };
  };
  const decode = (v, mode) => { const step = start(mode), o = v.map(step); return { c: o.map(x => x.c), v: o.map(x => x.v) }; };
  const r2 = (v, p) => {  // how much of the hand's movement the decoder explains
    const m = [0, 1].map(k => v.reduce((t, x) => t + x[k], 0) / v.length);
    let e = 0, a = 0; v.forEach((x, t) => [0, 1].forEach(k => { e += (x[k] - p[t][k]) ** 2; a += (x[k] - m[k]) ** 2; }));
    return 1 - e / (a || 1);
  };
  if (typeof document === "undefined") { module.exports = { decode, r2, reaches, SPEED, DT }; return; }

  const box = document.querySelector(".hand");
  if (!box) return;
  const pad = box.querySelector(".hand-pad"), raster = box.querySelector(".hand-spikes"), say = box.querySelector(".hand-say");
  const buttons = [...box.querySelectorAll("[data-day]")];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MAX = 300, WORDS = { first: "This is the day I trained it.", later: "Same hand, same decoder, weeks later. The signals have drifted.", fixed: "I rescaled each electrode from the new day’s spikes. No new labels." };
  let mode = "first", hand = null, out = null, shown = 0, frame = 0, drawing = null;
  const ink = name => getComputedStyle(box).getPropertyValue(name).trim();
  const ready = c => {  // a sharp canvas at its shown size
    const w = c.clientWidth, h = c.clientHeight, k = Math.min(devicePixelRatio || 1, 2);
    if (c.width !== Math.round(w * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); }
    const g = c.getContext("2d"); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h);
    return [g, w, h];
  };
  const path = (from, v, n) => { const p = [from]; for (let i = 0; i < n; i++) p.push([p[i][0] + v[i][0] * SPEED * DT, p[i][1] + v[i][1] * SPEED * DT]); return p; };
  const line = (g, p, color, width) => {  // like a pen: smooth, and a little thicker where it slows
    g.strokeStyle = g.fillStyle = color; g.lineJoin = g.lineCap = "round";
    const mid = i => [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2];
    let from = p[0], wide = width;
    for (let i = 1; i < p.length; i++) {
      const to = i < p.length - 1 ? mid(i) : p[i], fast = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / (DT * SPEED);
      wide += (width * (1.3 - 0.55 * Math.min(1, fast / 1.8)) - wide) * 0.2;
      g.lineWidth = wide; g.beginPath(); g.moveTo(...from); g.quadraticCurveTo(...p[i], ...to); g.stroke(); from = to;
    }
    g.beginPath(); g.arc(...p[p.length - 1], width + 1.2, 0, 7); g.fill();
  };
  const paint = () => {
    const [g] = ready(pad), [r, w, h] = ready(raster);
    if (!hand) return;
    const n = Math.min(shown, out.v.length);
    line(g, path(hand.from, hand.v, drawing ? n : hand.v.length), ink("--faint"), 2);
    if (n) line(g, path(hand.from, out.v, n), ink("--accent"), 3);
    r.fillStyle = ink("--text"); r.globalAlpha = 0.75;
    const dx = w / (drawing ? MAX : out.c.length), dy = h / N;
    for (let t = 0; t < n; t++) for (let i = 0; i < N; i++) if (out.c[t][i]) r.fillRect(t * dx, i * dy, Math.max(1, dx * 0.6), Math.max(1, dy * 0.85));
    r.globalAlpha = 1;
  };
  const tell = () => { say.textContent = `${WORDS[mode]} It gets R² ${Math.max(-1, r2(hand.v, out.v)).toFixed(2).replace("-", "−")}.`; };
  const replay = () => {  // the same hand again, through the chosen day
    cancelAnimationFrame(frame);
    out = decode(hand.v, mode); tell();
    if (still) { shown = out.v.length; paint(); return; }
    const t0 = performance.now(), n = out.v.length, long = Math.min(2600, n * DT * 700);  // a bit quicker than the hand was
    const go = now => { shown = Math.ceil(Math.min(1, (now - t0) / long) * n); paint(); if (shown < n) frame = requestAnimationFrame(go); };
    frame = requestAnimationFrame(go);
  };
  buttons.forEach(b => b.addEventListener("click", () => {
    mode = b.dataset.day; buttons.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    if (!drawing) replay();
  }));
  // Drawing: every 20 ms of movement is one bin of spikes, decoded as it comes
  const at = e => { const r = pad.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const finish = () => {
    if (!drawing) return;
    const before = drawing.before; drawing = null; cancelAnimationFrame(frame);
    if (hand.v.length < 20) { hand = before; replay(); return; }  // a tap, not a line
    shown = out.v.length; paint(); tell();
  };
  pad.addEventListener("pointerdown", e => {
    if (e.button) return;
    cancelAnimationFrame(frame); pad.setPointerCapture(e.pointerId);
    const p = at(e);
    drawing = { before: hand, last: p, now: p, t: performance.now(), step: start(mode) };
    hand = { from: p, v: [] }; out = { c: [], v: [] }; shown = 0; say.textContent = WORDS[mode];
    const tick = () => {
      if (!drawing) return;
      const d = drawing, n = Math.floor((performance.now() - d.t) / (DT * 1000));
      if (n > 0) {
        const v = [0, 1].map(k => (d.now[k] - d.last[k]) / (n * DT * SPEED));
        for (let i = 0; i < n && hand.v.length < MAX; i++) { const o = d.step(v); hand.v.push(v); out.c.push(o.c); out.v.push(o.v); }
        d.last = d.now; d.t += n * DT * 1000; shown = out.v.length; paint();
      }
      if (hand.v.length >= MAX) finish(); else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  });
  pad.addEventListener("pointermove", e => { if (drawing) drawing.now = at(e); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(n => pad.addEventListener(n, finish));
  // Until someone draws, a loop stands in for the hand: tilted, a little uneven, and slower round the bends, as hands are
  const sample = () => {
    const w = pad.clientWidth, h = pad.clientHeight, a = Math.min(w * 0.31, 200), b = h * 0.27, M = 900;
    const spot = u => {
      const t = u * 2 * Math.PI * 1.02, x = a * Math.sin(t) * (1 + 0.1 * Math.sin(t + 0.6)), y = b * Math.sin(2 * t) * (1 - 0.16 * Math.sin(t)) + 2.5 * Math.sin(5 * t + 1);
      return [w / 2 + x * 0.995 + y * 0.1, h / 2 - x * 0.1 + y * 0.995];
    };
    const p = Array.from({ length: M + 1 }, (_, i) => spot(i / M)), when = [0]; let far = 0;
    for (let i = 1; i <= M; i++) {  // speed follows the bend to the power of a third, as people's drawing does
      const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), q = p[Math.min(M, i + 1)], o = p[i - 1];
      const turn = Math.abs(Math.atan2((p[i][0] - o[0]) * (q[1] - p[i][1]) - (p[i][1] - o[1]) * (q[0] - p[i][0]), (p[i][0] - o[0]) * (q[0] - p[i][0]) + (p[i][1] - o[1]) * (q[1] - p[i][1]))) / d;
      const ease = Math.min(1, 0.25 + 10 * Math.min(i, M - i) / M);
      when.push(when[i - 1] + d / (ease * Math.max(turn, 0.006) ** (-1 / 3))); far += d;
    }
    const n = Math.round(Math.max(90, Math.min(230, far / (1.15 * SPEED * DT)))), at = [];
    for (let j = 0, i = 0; j <= n; j++) { while (i < M && when[i + 1] < when[M] * j / n) i++; at.push(p[Math.min(M, i + 1)]); }
    hand = { from: at[0], v: at.slice(1).map((q, i) => [0, 1].map(z => (q[z] - at[i][z]) / (DT * SPEED))) };
    replay();
  };
  new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); sample(); } }, { rootMargin: "0px 0px -15% 0px" }).observe(pad);
  addEventListener("resize", () => { if (hand && !drawing) paint(); });
  new MutationObserver(() => hand && paint()).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => hand && paint());
})();
