// Things I'm thinking about, the question about touch: a strip of ice, sand and honey to slide across. The pointer
// itself is hidden over the strip and a small stone goes with it by each material's rules: ice barely holds it, so it
// keeps going when you stop; sand has to be pushed, a little harder in some places than others, and keeps the groove;
// honey gives slowly and pulls a thread. The hand feels a texture though only the picture changed (researchers call it
// pseudo-haptics). Works with a mouse, a finger or the arrow keys, and moves only while someone moves it, then comes to
// rest. Nothing runs off screen. Without JavaScript the strip is hidden.
(() => {
  const box = document.querySelector(".feel");
  if (!box) return;
  const c = box.querySelector("canvas"), say = box.querySelector(".feel-say"), g = c.getContext("2d");
  const sheet = () => { const el = document.createElement("canvas"); return { el, g: el.getContext("2d"), age: 99 }; };
  const base = sheet();  // the materials, painted once
  const marks = { ice: sheet(), ridge: sheet(), groove: sheet(), honey: sheet() };  // what the stone leaves, fading
  const LASTS = { ice: 1.6, ridge: 7, groove: 7, honey: 2.6 };  // seconds until a mark is gone
  const p = { x: 0, y: 0, vx: 0, vy: 0, on: "" }, to = { x: 0, y: 0 }, hand = { x: 0, y: 0, vx: 0, vy: 0 };
  const been = new Set();
  let W = 0, H = 0, k = 1, frame = 0, last = 0, inside = false, rest = 0, wash = 0;
  const dark = () => { const t = document.documentElement.dataset.theme; return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches; };
  let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  // Where one ends and the next begins: sand has blown a little onto the ice, and the honey has crept out in lobes
  const shore = y => W / 3 + 6 * Math.sin(y / 19 + 1) + 3 * Math.sin(y / 7.3);
  const lip = y => W * 2 / 3 + 5 - 13 * Math.abs(Math.sin(y / H * 5.6 + 0.5)) ** 0.7;
  const land = (x, y) => x < shore(y) ? "ice" : x < lip(y) ? "sand" : "honey";
  const lumps = (x, y) => 0.5 + 0.25 * Math.sin(x / 5.1 + Math.sin(y / 9)) + 0.25 * Math.sin(x / 2.3 + y / 6.7);  // 0 to 1: how firmly the sand holds here
  const edge = (b, f, side) => { b.beginPath(); b.moveTo(side, 0); for (let y = 0; y <= H; y += 2) b.lineTo(f(y), y); b.lineTo(f(H), H); b.lineTo(side, H); b.closePath(); };
  const lay = () => {
    W = c.clientWidth; H = c.clientHeight; k = Math.min(devicePixelRatio || 1, 2); if (!W) return;
    [{ el: c, g }, base, ...Object.values(marks)].forEach(m => { m.el.width = Math.round(W * k); m.el.height = Math.round(H * k); m.g.setTransform(k, 0, 0, k, 0, 0); m.g.lineCap = "round"; });
    edge(marks.ice.g, shore, 0); marks.ice.g.clip(); edge(marks.honey.g, lip, W + 20); marks.honey.g.clip();  // each mark stays on its own material
    [marks.ridge.g, marks.groove.g].forEach(m => { edge(m, shore, W + 20); m.clip(); edge(m, lip, 0); m.clip(); });
    const b = base.g, n = dark(), w = W / 3; s = 3;
    const fall = (a, z) => { const f = b.createLinearGradient(0, 0, 0, H); f.addColorStop(0, a); f.addColorStop(1, z); return f; };
    // sand: soft ripples, then grains
    b.fillStyle = fall(n ? "#40372a" : "#ecdcb9", n ? "#352d22" : "#e2cda2"); b.fillRect(0, 0, W, H);
    for (let y = -6; y < H + 12; y += 13) {
      b.beginPath(); for (let x = w - 14; x <= 2 * w + 14; x += 5) b.lineTo(x, y + 4 * Math.sin(x / 31 + y / 23) + 1.6 * Math.sin(x / 11 + y));
      b.strokeStyle = n ? "rgba(0,0,0,.13)" : "rgba(150,112,58,.13)"; b.lineWidth = 5; b.stroke();
    }
    const grain = (x, y) => { b.fillStyle = rnd() < 0.5 ? (n ? "rgba(255,236,200,.11)" : "rgba(255,255,255,.5)") : (n ? "rgba(0,0,0,.28)" : "rgba(140,104,52,.26)"); const z = 0.8 + rnd() * 0.8; b.fillRect(x, y, z, z); };
    for (let i = 0; i < w * H / 16; i++) grain(w - 14 + rnd() * (w + 28), rnd() * H);
    // ice: cloudy, with the long curves skates leave
    b.save(); edge(b, shore, 0); b.clip();
    b.fillStyle = fall(n ? "#22323d" : "#e3eff5", n ? "#1b2932" : "#cfe2ec"); b.fillRect(0, 0, w + 20, H);
    for (let i = 0; i < 7; i++) { const x = rnd() * w, y = rnd() * H, r = 26 + rnd() * 50, f = b.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, n ? "rgba(210,232,244,.06)" : "rgba(255,255,255,.5)"); f.addColorStop(1, "rgba(255,255,255,0)"); b.fillStyle = f; b.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 11; i++) { const r = 90 + rnd() * 240, a = rnd() * 6.3, x = rnd() * w - r * Math.cos(a), y = rnd() * H - r * Math.sin(a), l = 0.12 + rnd() * 0.4; b.strokeStyle = n ? `rgba(210,232,244,${0.05 + rnd() * 0.1})` : `rgba(255,255,255,${0.4 + rnd() * 0.45})`; b.lineWidth = 0.5 + rnd() * 0.8; b.beginPath(); b.arc(x, y, r, a - l, a + l); b.stroke(); }
    b.restore();
    for (let i = 0; i < H * 1.6; i++) { const y = rnd() * H; grain(shore(y) - 26 * rnd() ** 3, y); }  // sand blown onto it
    // honey: thicker at its edge, light on top, a few bubbles
    b.save(); b.shadowColor = n ? "rgba(0,0,0,.5)" : "rgba(110,70,10,.4)"; b.shadowBlur = 5 * k; edge(b, lip, W + 20); b.fillStyle = fall(n ? "#5b3d12" : "#f2c463", n ? "#472d0b" : "#dd9f35"); b.fill(); b.restore();
    b.save(); edge(b, lip, W + 20); b.clip();
    b.strokeStyle = n ? "rgba(255,205,110,.2)" : "rgba(255,244,200,.75)"; b.lineWidth = 2; b.beginPath(); for (let y = 0; y <= H; y += 2) b.lineTo(lip(y) + 5, y); b.stroke();
    const f = b.createLinearGradient(0, 0, 0, H * 0.45); f.addColorStop(0, `rgba(255,248,220,${n ? 0.14 : 0.5})`); f.addColorStop(1, "rgba(255,248,220,0)"); b.fillStyle = f; b.fillRect(2 * w - 20, 0, w + 20, H * 0.45);
    for (let i = 0; i < 7; i++) { b.strokeStyle = n ? "rgba(255,220,150,.22)" : "rgba(255,250,225,.8)"; b.lineWidth = 0.9; b.beginPath(); b.arc(2 * w + 18 + rnd() * (w - 28), 12 + rnd() * (H - 24), 1.2 + rnd() * 2.2, 0, 7); b.stroke(); }
    b.restore();
    if (!p.x) { p.x = to.x = hand.x = W * 0.08; p.y = to.y = hand.y = H / 2; }
    p.x = Math.min(W - 10, p.x);
    draw();
  };
  const draw = () => {
    const n = dark();
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base.el, 0, 0);
    for (const [name, seen] of [["ice", n ? 0.4 : 0.95], ["ridge", n ? 0.16 : 0.6], ["groove", n ? 0.5 : 0.4], ["honey", n ? 0.26 : 0.5]]) {
      if (marks[name].age < LASTS[name]) { g.globalAlpha = seen; g.drawImage(marks[name].el, 0, 0); }
    }
    g.globalAlpha = 1; g.setTransform(k, 0, 0, k, 0, 0);
    const x = p.x, y = p.y;
    if (inside && p.on === "honey") {  // the thread it pulls toward your hand
      const d = Math.hypot(to.x - x, to.y - y);
      if (d > 9) { g.strokeStyle = n ? "rgba(255,205,110,.55)" : "rgba(176,112,20,.5)"; g.lineCap = "round"; g.lineWidth = Math.max(0.7, 8 / (1 + d / 22)); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + to.x) / 2, (y + to.y) / 2 + Math.min(14, d / 7), to.x, to.y); g.stroke(); }
    }
    g.fillStyle = `rgba(40,28,14,${p.on === "ice" ? 0.14 : 0.24})`; g.beginPath(); g.ellipse(x + 1.5, y + 4, 10, 7, 0, 0, 7); g.fill();
    const f = g.createRadialGradient(x - 3, y - 4, 1, x, y, 11);
    f.addColorStop(0, n ? "#f4efe6" : "#857c70"); f.addColorStop(0.55, n ? "#cfc8bb" : "#554d44"); f.addColorStop(1, n ? "#9b9387" : "#352f29");
    g.fillStyle = f; g.beginPath(); g.ellipse(x, y, 9.5, 8, 0.2, 0, 7); g.fill();
  };
  // ---- how it moves, in steps of 1/240 s so every screen feels the same
  const push = dt => {
    const dx = to.x - p.x, dy = to.y - p.y, d = Math.hypot(dx, dy) || 1e-6;
    p.on = land(p.x, p.y);
    if (p.on === "ice") {
      const pull = inside ? 22 : 0, hold = inside ? 6.5 : 2;  // let go and it slides to a stop by itself
      p.vx += (((inside ? hand.vx : 0) - p.vx) * hold + dx * pull) * dt;
      p.vy += (((inside ? hand.vy : 0) - p.vy) * hold + dy * pull) * dt;
    } else {
      const sand = p.on === "sand", need = 6 + 10 * lumps(p.x, p.y);
      const v = !inside ? 0 : sand ? Math.max(0, d - need) * 15 / d : 2.4, soon = Math.min(1, (sand ? 38 : 7) * dt);
      p.vx += (dx * v - p.vx) * soon; p.vy += (dy * v - p.vy) * soon;
    }
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.x < 10 || p.x > W - 10) { p.x = Math.min(W - 10, Math.max(10, p.x)); p.vx *= -0.35; }
    if (p.y < 10 || p.y > H - 10) { p.y = Math.min(H - 10, Math.max(10, p.y)); p.vy *= -0.35; }
  };
  const leave = (name, a, b, width, color, off = 0) => { const m = marks[name]; m.age = 0; m.g.strokeStyle = color; m.g.lineWidth = width; m.g.beginPath(); m.g.moveTo(a + off, b + off); m.g.lineTo(p.x + off, p.y + off); m.g.stroke(); };
  const fade = dt => {
    wash += dt; if (wash < 0.1) return;
    for (const [name, m] of Object.entries(marks)) {
      if (m.age >= LASTS[name]) continue;
      m.age += wash; m.g.globalCompositeOperation = "destination-out"; m.g.fillStyle = `rgba(0,0,0,${1 - Math.exp(-3 * wash / LASTS[name])})`; m.g.fillRect(0, 0, W, H); m.g.globalCompositeOperation = "source-over";
      if (m.age >= LASTS[name]) m.g.clearRect(0, 0, W, H);
    }
    wash = 0;
  };
  const step = now => {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)), a = p.x, b = p.y; last = now;
    const soon = Math.min(1, dt / 0.045);
    hand.vx += ((to.x - hand.x) / dt - hand.vx) * soon; hand.vy += ((to.y - hand.y) / dt - hand.vy) * soon; hand.x = to.x; hand.y = to.y;
    const n = Math.ceil(dt * 240); for (let i = 0; i < n; i++) push(dt / n);
    const moved = Math.hypot(p.x - a, p.y - b);
    if (moved > 0.1) {
      const on = [land(a, b), p.on];
      if (on.includes("ice")) leave("ice", a, b, 1.3, dark() ? "#e1f2fa" : "#fff");
      if (on.includes("sand")) { leave("ridge", a, b, 20, dark() ? "#ffe6b8" : "#fff6de"); leave("groove", a, b, 12, dark() ? "#120d06" : "#966e38", 0.8); }
      if (on.includes("honey")) leave("honey", a, b, 11, dark() ? "#ffcd6e" : "#ffeeb4");
    }
    fade(dt);
    if (moved > 0.4 && !been.has(p.on)) { been.add(p.on); if (been.size === 3) say.textContent = "Nothing pushed back. Only the picture changed."; }
    draw();
    rest = moved < 0.03 && Object.entries(marks).every(([name, m]) => m.age >= LASTS[name]) ? rest + dt : 0;
    frame = rest > 0.4 ? 0 : requestAnimationFrame(step);
  };
  const wake = () => { rest = 0; if (!frame) { last = performance.now(); hand.x = to.x; hand.y = to.y; hand.vx = hand.vy = 0; frame = requestAnimationFrame(step); } };
  const at = e => { const r = c.getBoundingClientRect(); return [Math.min(W - 6, Math.max(6, e.clientX - r.left)), Math.min(H - 6, Math.max(6, e.clientY - r.top))]; };
  const come = e => { [to.x, to.y] = at(e); inside = true; hand.x = to.x; hand.y = to.y; hand.vx = hand.vy = 0; if (!been.size) { p.x = to.x; p.y = to.y; } wake(); };
  c.addEventListener("pointerenter", come);
  c.addEventListener("pointermove", e => { if (!inside) { come(e); return; } wake(); [to.x, to.y] = at(e); });
  ["pointerleave", "pointercancel"].forEach(n => c.addEventListener(n, () => { inside = false; }));
  c.addEventListener("keydown", e => {
    const d = { ArrowLeft: [-26, 0], ArrowRight: [26, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[e.key];
    if (!d || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault(); if (!inside) { inside = true; to.x = p.x; to.y = p.y; } wake();
    to.x = Math.min(W - 6, Math.max(6, to.x + d[0])); to.y = Math.min(H - 6, Math.max(6, to.y + d[1]));
  });
  c.addEventListener("blur", () => { inside = false; });
  new ResizeObserver(lay).observe(c);
  new MutationObserver(lay).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", lay);
})();
