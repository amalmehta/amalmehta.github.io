// Things I'm thinking about, the question about touch: a strip of ice, sand and honey to slide across. The pointer
// itself is hidden over the strip and a small stone follows it by each material's rules: on ice it glides on past you,
// in sand it drags and catches and leaves a groove, in honey it lags and pulls a thread. The hand feels a texture though
// only the picture changed (researchers call it pseudo-haptics). Works with a mouse, a finger or the arrow keys, and
// moves only while someone moves it. Nothing runs off screen. Without JavaScript the strip is hidden.
(() => {
  const box = document.querySelector(".feel");
  if (!box) return;
  const c = box.querySelector("canvas"), say = box.querySelector(".feel-say"), g = c.getContext("2d");
  const LAND = ["ice", "sand", "honey"], been = new Set();
  const base = document.createElement("canvas");  // the materials, painted once; marks fade on top
  const p = { x: 0, y: 0, vx: 0, vy: 0 }, to = { x: 0, y: 0 };
  let W = 0, H = 0, k = 1, frame = 0, last = 0, inside = false, idle = 0, marks = [], caught = null;
  const dark = () => { const t = document.documentElement.dataset.theme; return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches; };
  let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const land = x => LAND[Math.min(2, Math.max(0, Math.floor(x / W * 3)))];
  const lay = () => {
    W = c.clientWidth; H = c.clientHeight; k = Math.min(devicePixelRatio || 1, 2); if (!W) return;
    c.width = base.width = Math.round(W * k); c.height = base.height = Math.round(H * k);
    const b = base.getContext("2d"), n = dark(), w = W / 3; s = 3; b.setTransform(k, 0, 0, k, 0, 0);
    const wash = (i, a, z) => { const f = b.createLinearGradient(0, 0, 0, H); f.addColorStop(0, a); f.addColorStop(1, z); b.fillStyle = f; b.fillRect(i * w, 0, w + 1, H); };
    wash(0, n ? "#22323d" : "#e3eff5", n ? "#1b2932" : "#cfe2ec"); wash(1, n ? "#40372a" : "#ecdcb9", n ? "#352d22" : "#e2cda2"); wash(2, n ? "#5b3d12" : "#f2c463", n ? "#472d0b" : "#dd9f35");
    b.save(); b.beginPath(); b.rect(0, 0, w, H); b.clip();  // ice: long scratches and a few pale cracks
    for (let i = 0; i < 16; i++) { const x = rnd() * w, y = rnd() * H, l = 30 + rnd() * 90, a = -0.35 + rnd() * 0.3; b.strokeStyle = n ? `rgba(210,232,244,${0.05 + rnd() * 0.12})` : `rgba(255,255,255,${0.45 + rnd() * 0.45})`; b.lineWidth = 0.6 + rnd(); b.beginPath(); b.moveTo(x, y); b.lineTo(x + l * Math.cos(a), y + l * Math.sin(a)); b.stroke(); }
    b.restore();
    for (let i = 0; i < w * H / 26; i++) { b.fillStyle = rnd() < 0.5 ? (n ? "rgba(255,236,200,.10)" : "rgba(255,255,255,.5)") : (n ? "rgba(0,0,0,.28)" : "rgba(140,104,52,.24)"); b.fillRect(w + rnd() * w, rnd() * H, 1.3, 1.3); }  // sand: grains
    const f = b.createLinearGradient(0, 0, 0, H * 0.45); f.addColorStop(0, `rgba(255,248,220,${n ? 0.16 : 0.55})`); f.addColorStop(1, "rgba(255,248,220,0)"); b.fillStyle = f; b.fillRect(2 * w, 0, w, H * 0.45);  // honey: light on its surface
    if (!p.x) { p.x = to.x = W * 0.08; p.y = to.y = H / 2; }
    draw();
  };
  const draw = () => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base, 0, 0); g.setTransform(k, 0, 0, k, 0, 0); g.lineCap = "round";
    const n = dark();
    for (const m of marks) {
      if (m.on === "ice") { g.strokeStyle = n ? `rgba(225,242,250,${0.4 * m.life})` : `rgba(255,255,255,${0.95 * m.life})`; g.lineWidth = 1.5; }
      else if (m.on === "sand") { g.strokeStyle = n ? `rgba(18,13,6,${0.5 * m.life})` : `rgba(150,110,56,${0.42 * m.life})`; g.lineWidth = 13; }
      else { g.strokeStyle = n ? `rgba(255,205,110,${0.28 * m.life})` : `rgba(255,236,170,${0.6 * m.life})`; g.lineWidth = 4 + 10 * m.life; }
      g.beginPath(); g.moveTo(m.a, m.b); g.lineTo(m.x, m.y); g.stroke();
    }
    if (inside && land(p.x) === "honey") {  // the thread it pulls toward your hand
      const d = Math.hypot(to.x - p.x, to.y - p.y);
      if (d > 8) { g.strokeStyle = n ? "rgba(255,205,110,.55)" : "rgba(176,112,20,.55)"; g.lineWidth = Math.max(0.8, 7 - d / 22); g.beginPath(); g.moveTo(p.x, p.y); g.quadraticCurveTo((p.x + to.x) / 2, (p.y + to.y) / 2 + Math.min(16, d / 7), to.x, to.y); g.stroke(); }
    }
    g.fillStyle = "rgba(40,28,14,.2)"; g.beginPath(); g.ellipse(p.x + 1.5, p.y + 4, 9.5, 7, 0, 0, 7); g.fill();
    g.fillStyle = n ? "#d9d3c8" : "#4a433b"; g.beginPath(); g.ellipse(p.x, p.y, 9.5, 8, 0.2, 0, 7); g.fill();
    g.fillStyle = `rgba(255,255,255,${n ? 0.5 : 0.28})`; g.beginPath(); g.ellipse(p.x - 3, p.y - 3, 3, 2, 0.2, 0, 7); g.fill();
  };
  const step = now => {
    const dt = Math.min(0.032, (now - last) / 1000 || 0.016); last = now;
    const on = land(p.x), dx = to.x - p.x, dy = to.y - p.y, d = Math.hypot(dx, dy), a = p.x, b = p.y;
    if (on === "ice") {  // barely held: it speeds up late and slides on past
      p.vx += (dx * 20 - p.vx * 1.9) * dt; p.vy += (dy * 20 - p.vy * 1.9) * dt; caught = null;
    } else if (on === "sand") {  // catches, gives way, catches again
      if (caught === null) caught = 20;
      if (d > caught) { const v = Math.min(420, (d - 3) * 9) / d; p.vx = dx * v; p.vy = dy * v; if (rnd() < 0.3) caught = 20 + rnd() * 20; else caught = Math.max(4, caught - 4); }
      else { p.vx = p.vy = 0; caught = Math.max(caught, 16); }
    } else { p.vx = dx * 1.7; p.vy = dy * 1.7; caught = null; }  // the slower the closer
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.x < 10 || p.x > W - 10) { p.x = Math.min(W - 10, Math.max(10, p.x)); p.vx *= -0.3; }
    if (p.y < 10 || p.y > H - 10) { p.y = Math.min(H - 10, Math.max(10, p.y)); p.vy *= -0.3; }
    const moved = Math.hypot(p.x - a, p.y - b);
    if (moved > 0.15) marks.push({ a, b, x: p.x, y: p.y, on, life: 1 });
    const fade = { ice: 0.9, sand: 0.22, honey: 0.55 };
    marks = marks.filter(m => (m.life -= fade[m.on] * dt) > 0).slice(-700);
    if (moved > 0.5 && !been.has(on)) { been.add(on); if (been.size === 3) say.textContent = "Only the picture changed."; }
    draw();
    idle = moved < 0.05 && !marks.length ? idle + dt : 0;
    frame = idle > 0.4 ? 0 : requestAnimationFrame(step);
  };
  const wake = () => { idle = 0; if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); } };
  const at = e => { const r = c.getBoundingClientRect(); return [Math.min(W - 6, Math.max(6, e.clientX - r.left)), Math.min(H - 6, Math.max(6, e.clientY - r.top))]; };
  c.addEventListener("pointerenter", e => { inside = true; [to.x, to.y] = at(e); if (!been.size) { p.x = to.x; p.y = to.y; } wake(); });
  c.addEventListener("pointermove", e => { inside = true; [to.x, to.y] = at(e); wake(); });
  ["pointerleave", "pointercancel"].forEach(n => c.addEventListener(n, () => { inside = false; to.x = p.x; to.y = p.y; }));
  c.addEventListener("keydown", e => {
    const d = { ArrowLeft: [-26, 0], ArrowRight: [26, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[e.key];
    if (!d || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault(); inside = true; to.x = Math.min(W - 6, Math.max(6, to.x + d[0])); to.y = Math.min(H - 6, Math.max(6, to.y + d[1])); wake();
  });
  c.addEventListener("blur", () => { inside = false; });
  new ResizeObserver(lay).observe(c);
  new MutationObserver(lay).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", lay);
})();
