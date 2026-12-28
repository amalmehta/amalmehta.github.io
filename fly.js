// Drone Autonomy deep dive, Fly it yourself: two copies of the drone in the same air, following the same moving dot. The
// left one flies the tuned classic controller (L1 adaptive); the right one flies the plain controller plus the learned
// correction, the very network from the paper (fly-policy.json, 6,340 weights, from tools/make-fly-data.py). It's a
// line-by-line copy of the project's simulator (dynamics.py, control.py, tracking.py): 500 steps of physics a second, and
// the tests fly 32 of the project's own flights here and check each lands in the same place.
// Drag in the picture or use the arrow keys to lead them; sliders set the wind, the load, a worn motor and the delay.
// On Mars the gravity and the air change, the rotors push as hard as here, and the dot slows to suit (tools/check-mars.js
// measures how both do there). Tell them the gravity, and both controllers plan with it; otherwise they still think it's Earth.
// Nothing moves until Fly is pressed, and it stops when scrolled away. Without JavaScript the part is hidden.
(() => {
  // ---- the drone, its simulator and its two controllers
  const G = 9.81, MASS = 2, HOVER = MASS * G, FMAX = 2.1 * HOVER / 4, DT = 0.002, TICK = 0.01, J0 = [0.0217, 0.0217, 0.04];
  const ARM = 0.25 / Math.SQRT2, YAW = 0.016, RATE = [25, 25, 10], RATE_I = 15, WMAX = 4, TAU = 0.04, GUST_TAU = 0.5;
  const MX = [ARM, -ARM, ARM, -ARM], MY = [-ARM, ARM, ARM, -ARM], MS = [1, 1, -1, -1];  // where each motor is, and which way it spins
  const GAINS = { p: [6, 6, 8], d: [4, 4, 5], i: [0.5, 0.5, 1], att: 8 }, L1_POLE = 10, L1_CUT = 40;
  const TILT = Math.tan(35 * Math.PI / 180), START = [0, 0, 1.5], LOST = 1.5, TIPPED = Math.cos(70 * Math.PI / 180);
  // drag: how much thinner the air is. pace: a lean pushes less in weak gravity, so the dot slows until the same leans do
  const MARS = { g: 3.71, drag: 0.020 / 1.225, pace: Math.sqrt(3.71 / G) };
  const clip = (x, a, b) => Math.min(Math.max(x, a), b);
  const calm = () => ({ mass: 1, eff: [1, 1, 1, 1], drag: 1, wind: [0, 0, 0], gust: 0, delay: 0 });

  const drone = (task, p = START) => {
    const g = task.g ?? G, hover = MASS * (task.told ? g : G), f = MASS * task.mass * g / 4 / (task.eff.reduce((a, b) => a + b) / 4);
    return {
      p: [...p], v: [0, 0, 0], R: [1, 0, 0, 0, 1, 0, 0, 0, 1], w: [0, 0, 0], wi: [0, 0, 0], f: [f, f, f, f], gust: [0, 0, 0],
      sent: Array.from({ length: 7 }, () => [hover, 0, 0, 0]),  // commands on their way, newest first
      sum: [0, 0, 0], guess: [0, 0, 0], push: [0, 0, 0], T: hover, last: [0, 0, 0, 0], act: [0, 0, 0, 0],
    };
  };

  // One 10 ms tick of physics: five steps of the rate loop, the motors, the air and the body. noise: 15 normal numbers
  const physics = (d, task, noise) => {
    const c = d.sent[task.delay], g0 = task.g ?? G, m = MASS * task.mass, k = 0.3 * task.drag, J = J0.map(j => j * (1 + 0.5 * (task.mass - 1))), { p, v, w, R } = d;
    const want = [1, 2, 3].map(i => clip(c[i], -WMAX, WMAX)), kick = task.gust * Math.sqrt(2 * DT / GUST_TAU);
    for (let s = 0; s < 5; s++) {
      const h = J0.map((j, i) => j * w[i]), spin = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]], q = [0, 0, 0];
      for (let i = 0; i < 3; i++) {
        d.wi[i] = clip(d.wi[i] + (want[i] - w[i]) * DT, -0.5, 0.5);
        q[i] = J0[i] * (RATE[i] * (want[i] - w[i]) + RATE_I * d.wi[i]) + spin[i];
      }
      const level = [0, 1, 2, 3].map(i => c[0] / 4 + q[0] * MY[i] / (4 * ARM * ARM) - q[1] * MX[i] / (4 * ARM * ARM)), turn = MS.map(x => x * q[2] / (4 * YAW));
      let ease = 1;  // when a motor would pass its limit, give up turning first, then shift the thrust
      for (let i = 0; i < 4; i++) {
        const all = level[i] + turn[i];
        if (all > FMAX && turn[i] > 0) ease = Math.min(ease, Math.max(0, (FMAX - level[i]) / turn[i]));
        else if (all < 0 && turn[i] < 0) ease = Math.min(ease, Math.max(0, -level[i] / turn[i]));
      }
      const ask = level.map((x, i) => x + ease * turn[i]), hi = Math.max(...ask), lo = Math.min(...ask);
      const shift = hi > FMAX && lo >= 0 ? Math.max(FMAX - hi, -lo) : lo < 0 && hi <= FMAX ? Math.min(-lo, FMAX - hi) : 0;
      let T = 0, tx = 0, ty = 0, tz = 0;
      for (let i = 0; i < 4; i++) {
        d.f[i] += (clip(ask[i] + shift, 0, FMAX) - d.f[i]) * (DT / TAU);
        const f = d.f[i] * task.eff[i];
        T += f; tx += MY[i] * f; ty -= MX[i] * f; tz += MS[i] * YAW * f;
      }
      for (let i = 0; i < 3; i++) {
        d.gust[i] += -d.gust[i] * (DT / GUST_TAU) + kick * noise[s * 3 + i];
        v[i] += (R[i * 3 + 2] * T / m - k / m * (v[i] - task.wind[i] - d.gust[i]) - (i === 2 ? g0 : 0)) * DT;
        p[i] += v[i] * DT;
      }
      const g = J.map((j, i) => j * w[i]);
      const a = w[0] + DT * (tx - (w[1] * g[2] - w[2] * g[1])) / J[0], b = w[1] + DT * (ty - (w[2] * g[0] - w[0] * g[2])) / J[1], e = w[2] + DT * (tz - (w[0] * g[1] - w[1] * g[0])) / J[2];
      w[0] = a; w[1] = b; w[2] = e;
      const th = Math.hypot(a, b, e) * DT;
      if (th > 1e-10) {
        const x = a * DT / th, y = b * DT / th, z = e * DT / th, sn = Math.sin(th), cs = 1 - Math.cos(th);
        const E = [1 - cs * (y * y + z * z), -sn * z + cs * x * y, sn * y + cs * x * z, sn * z + cs * x * y, 1 - cs * (x * x + z * z), -sn * x + cs * y * z, -sn * y + cs * x * z, sn * x + cs * y * z, 1 - cs * (x * x + y * y)];
        for (let r = 0; r < 9; r += 3) {
          const [i, j, l] = [R[r], R[r + 1], R[r + 2]];
          for (let n = 0; n < 3; n++) R[r + n] = i * E[n] + j * E[3 + n] + l * E[6 + n];
        }
      }
      if (p[2] < 0) { p[2] = 0; v[0] = v[1] = 0; v[2] = Math.max(0, v[2]); }
    }
    const nx = Math.hypot(R[0], R[3], R[6]); R[0] /= nx; R[3] /= nx; R[6] /= nx;  // keep the axes square
    const dot = R[0] * R[1] + R[3] * R[4] + R[6] * R[7]; R[1] -= dot * R[0]; R[4] -= dot * R[3]; R[7] -= dot * R[6];
    const ny = Math.hypot(R[1], R[4], R[7]); R[1] /= ny; R[4] /= ny; R[7] /= ny;
    R[2] = R[3] * R[7] - R[6] * R[4]; R[5] = R[6] * R[1] - R[0] * R[7]; R[8] = R[0] * R[4] - R[3] * R[1];
  };

  // The geometric controller: from where the dot is, how hard to push and how fast to turn. With adapt it's L1 adaptive
  // control, which guesses what else is pushing the drone from its speed, and cancels that
  const e1 = Math.exp(-L1_POLE * TICK), L1_GAIN = -L1_POLE * e1 / (1 - e1), L1_MIX = 1 - Math.exp(-L1_CUT * TICK);
  const control = (d, ref, adapt, g) => {
    const { p, v, R } = d, a = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const far = clip(ref.p[i] - p[i], -2, 2);
      d.sum[i] = clip(d.sum[i] + far * TICK, -4, 4);
      a[i] = ref.a[i] + GAINS.p[i] * far + GAINS.d[i] * (ref.v[i] - v[i]) + GAINS.i[i] * d.sum[i] + (i === 2 ? g : 0);
      if (adapt) {
        const off = d.guess[i] - v[i], s = L1_GAIN * off;
        d.push[i] += L1_MIX * (s - d.push[i]);
        d.guess[i] += (R[i * 3 + 2] * d.T / MASS + s - L1_POLE * off - (i === 2 ? g : 0)) * TICK;
        a[i] -= d.push[i];
      }
    }
    a[2] = Math.max(a[2], 0.3 * g);
    const side = Math.hypot(a[0], a[1]), most = TILT * a[2];
    if (side > most) { a[0] *= most / side; a[1] *= most / side; }
    const T = clip(MASS * (a[0] * R[2] + a[1] * R[5] + a[2] * R[8]), 0, 4 * FMAX), n = Math.hypot(...a), z = a.map(x => x / n);
    const ny = Math.hypot(z[1], z[2]), y = [0, z[2] / ny, -z[1] / ny], x = [y[1] * z[2] - y[2] * z[1], y[2] * z[0] - y[0] * z[2], y[0] * z[1] - y[1] * z[0]];
    const by = (u, c) => u[0] * R[c] + u[1] * R[3 + c] + u[2] * R[6 + c];
    const turn = [by(z, 1) - by(y, 2), by(x, 2) - by(z, 0), by(y, 0) - by(x, 1)].map(q => clip(-GAINS.att * 0.5 * q, -WMAX, WMAX));
    return [T, ...turn];
  };

  // The learned correction: 29 numbers in, two layers of 64, four small nudges out
  const network = ({ sizes, weights }) => {
    const raw = atob(weights), bytes = Uint8Array.from(raw, c => c.charCodeAt(0)), all = new Float32Array(bytes.buffer), layers = [];
    for (let i = 0, at = 0; i < sizes.length - 1; i++) { const n = sizes[i] * sizes[i + 1]; layers.push([all.subarray(at, at + n), all.subarray(at + n, at += n + sizes[i + 1])]); }
    return see => layers.reduce((h, [W, b], l) => {
      const out = Array.from(b);
      for (let i = 0; i < h.length; i++) for (let j = 0; j < out.length; j++) out[j] += h[i] * W[i * out.length + j];
      return l < layers.length - 1 ? out.map(Math.tanh) : out.map(x => clip(x, -1, 1));
    }, see);
  };
  const sees = (d, ref) => {
    const { p, v, R, w } = d, all = i => [0, 1, 2].map(i);
    return [...all(i => clip(ref.p[i] - p[i], -1.5, 1.5)), ...all(i => clip(ref.v[i] - v[i], -3, 3)), ...all(i => 0.3 * v[i]), R[0], R[3], R[6], R[2], R[5], R[8],
      ...all(i => 0.3 * w[i]), ...all(i => 0.2 * ref.a[i]), ...d.act, d.last[0], 0.3 * d.last[1], 0.3 * d.last[2], 0.3 * d.last[3]];
  };

  // One tick of one drone. net: the learned correction, asked every other tick; without it, the classic controller adapts
  const fly = (d, task, ref, net, think, noise) => {
    if (net && think) d.act = net(sees(d, ref));
    const g = task.told ? task.g : G, hover = MASS * g, c = control(d, ref, !net, g);  // the gravity it believes in
    d.last = [c[0] / hover - 1, c[1], c[2], c[3]];
    if (net) { c[0] += 0.25 * hover * d.act[0]; c[1] += d.act[1]; c[2] += d.act[2]; c[3] += 0.5 * d.act[3]; }
    d.T = c[0];
    d.sent.pop(); d.sent.unshift(c);
    physics(d, task, noise);
  };
  const lost = (d, ref) => Math.hypot(...d.p.map((x, i) => x - ref.p[i])) > LOST || d.R[8] < TIPPED || d.p[2] < 0.05;
  // A path like the ones it trained on: two slow swings in each direction, at most 2 m/s
  const along = ({ A, w }) => t => {
    const r = { p: [...START], v: [0, 0, 0], a: [0, 0, 0] };
    A.forEach((row, i) => row.forEach((a, k) => { const q = w[i][k]; r.p[i] += a * (1 - Math.cos(q * t)); r.v[i] += a * q * Math.sin(q * t); r.a[i] += a * q * q * Math.cos(q * t); }));
    return r;
  };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  const air = () => Array.from({ length: 15 }, gauss);
  if (typeof document === "undefined") { module.exports = { drone, fly, along, network, lost, air, TICK, MARS }; return; }

  // ---- the page
  const box = document.querySelector(".fly");
  if (!box) return;
  const view = box.querySelector(".fly-view"), chart = box.querySelector(".fly-miss"), say = box.querySelector(".fly-say");
  const go = box.querySelector(".fly-go"), fresh = box.querySelector(".fly-new"), sliders = [...box.querySelectorAll("input[type=range]")];
  const outs = ["classic", "learned"].map(n => box.querySelector(`[data-miss="${n}"]`));
  const planets = [...box.querySelectorAll("[data-planet]")], ask = box.querySelector(".fly-told"), told = ask.querySelector("input"), marsNote = box.querySelector(".fly-mars");
  const task = calm(), WINDOW = 500, KEEP = 1200;  // the average is over the last 5 seconds, the chart shows 12
  let mars = false, shape, net = null, on = false, frame = 0, was = 0, owed = 0, tick = 0, path, ref, goal = null, eye, pair, shown = 0;
  const ink = name => getComputedStyle(box).getPropertyValue(name).trim();
  const side = (name, learned) => ({ name, learned, d: drone(task), trail: [], miss: [], fell: 0, spin: [0, 0, 0, 0] });

  const newPath = () => {
    const r = (a, b) => a + (b - a) * Math.random(), most = [2, 2, 0.6];
    const A = [0, 1, 2].map(i => [0, 1].map(() => r(0.2, 1) * (i === 2 ? 0.3 : 1))), w = A.map(x => x.map(() => 2 * Math.PI * r(0.1, 0.5)));
    A.forEach((x, i) => { const v = x[0] * w[i][0] + x[1] * w[i][1], k = Math.min(1, most[i] / v); x.forEach((a, j) => { x[j] = a * k * (Math.random() < 0.5 ? -1 : 1); }); });
    shape = { A, w }; again();
  };
  const again = () => {  // the same path from the start, with two fresh drones
    path = along({ A: shape.A, w: shape.w.map(r => r.map(x => x * (mars ? MARS.pace : 1))) }); ref = path(0); goal = null; tick = 0; owed = 0; eye = [...START];
    pair = [side("classic", false), side("learned", true)];
  };
  // Led by hand, the dot chases the pointer smoothly, never faster than the paths it trained on
  const lead = () => {
    const far = [0, 1, 2].map(i => 2 * (goal[i] - ref.p[i])), fast = Math.hypot(...far), top = mars ? 2 * MARS.pace : 2, k = fast > top ? top / fast : 1;
    const pull = far.map((x, i) => 4 * (x * k - ref.v[i])), hard = Math.hypot(...pull), push = mars ? 5 * MARS.g / G : 5, h = hard > push ? push / hard : 1;
    const a = ref.a.map((x, i) => x + (pull[i] * h - x) * TICK / 0.12), v = ref.v.map((x, i) => x + a[i] * TICK);
    return { a, v, p: ref.p.map((x, i) => x + v[i] * TICK) };
  };
  const step = () => {
    const noise = air();  // the same gusts for both
    for (const s of pair) {
      if (s.fell) {  // it lost the dot: the motors stop, it drops, and two seconds later it gets another go
        s.d.sent.pop(); s.d.sent.unshift([0, 0, 0, 0]); s.d.sent.fill([0, 0, 0, 0]); physics(s.d, task, noise);
        if (++s.fell > 200) { s.d = drone(task, ref.p); s.d.v = [...ref.v]; s.d.guess = [...ref.v]; s.trail = []; s.miss = []; s.fell = 0; if (!pair.some(x => x.fell)) words(); }
      } else fly(s.d, task, ref, s.learned ? net : null, tick % 2 === 0, noise);
      s.spin = s.spin.map((x, i) => x + Math.sqrt(Math.max(0, s.d.f[i])) * 0.09);
    }
    tick++;
    if (goal) { steer(); ref = lead(); } else ref = path(tick * TICK);
    for (const s of pair) {
      if (s.fell) continue;
      s.miss.push(Math.hypot(...s.d.p.map((x, i) => x - ref.p[i]))); if (s.miss.length > KEEP) s.miss.shift();
      if (tick % 4 === 0) { s.trail.push([...s.d.p]); if (s.trail.length > 60) s.trail.shift(); }
      if (lost(s.d, ref)) { s.fell = 1; say.textContent = s.learned ? "The learned correction lost it." : "The classic controller lost it."; }
    }
    eye = eye.map((x, i) => x + (ref.p[i] - x) * TICK / 0.7);
  };

  // ---- drawing: a camera that follows the dot, the same for both sides
  const UP = 0.42, FAR = 4.2, SIN = Math.sin(UP), COS = Math.cos(UP);
  const lens = (cx, cy, f) => q => {
    const x = q[0] - eye[0], y = q[1] - eye[1], z = q[2] - eye[2], deep = FAR + y * COS - z * SIN, k = f / Math.max(0.6, deep);
    return [cx + x * k, cy - (y * SIN + z * COS) * k, k];
  };
  const ready = c => {
    const w = c.clientWidth, h = c.clientHeight, k = Math.min(devicePixelRatio || 1, 2);
    if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); }
    const g = c.getContext("2d"); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h);
    return [g, w, h];
  };
  const line = (g, p, color, width, alpha = 1) => {
    if (p.length < 2) return;
    g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = width; g.lineJoin = g.lineCap = "round";
    g.beginPath(); p.forEach((q, i) => g[i ? "lineTo" : "moveTo"](q[0], q[1])); g.stroke(); g.globalAlpha = 1;
  };
  const body = (g, at, s, color, c) => {
    const { p, R, f } = s.d, out = q => at([0, 1, 2].map(i => p[i] + R[i * 3] * q[0] + R[i * 3 + 1] * q[1] + R[i * 3 + 2] * q[2]));
    const fill = (pts, col, alpha) => { g.globalAlpha = alpha; g.fillStyle = col; g.beginPath(); pts.forEach((q, i) => g[i ? "lineTo" : "moveTo"](q[0], q[1])); g.closePath(); g.fill(); g.globalAlpha = 1; };
    const block = (z, w, h, col) => {
      const top = [[-w, -w, z + h], [w, -w, z + h], [w, w, z + h], [-w, w, z + h]].map(out), low = [[-w, -w, z], [w, -w, z], [w, w, z], [-w, w, z]].map(out);
      fill(low, col, 1); [0, 1, 2, 3].forEach(i => fill([low[i], low[(i + 1) % 4], top[(i + 1) % 4], top[i]], col, 1)); fill(top, col, 1); fill(top, c.surface, 0.28);
    };
    const extra = task.mass - 1;
    if (extra > 0.005) {  // the load hangs under it, bigger when heavier
      const w = 0.035 + 0.1 * Math.cbrt(extra) * 0.7, z = -0.09 - 2 * w;
      line(g, [out([0, 0, 0]), out([0, 0, z + 2 * w])], c.muted, 1.5); block(z, w, 2 * w, c.muted);
    }
    [[0, 1], [2, 3]].forEach(([i, j]) => line(g, [out([MX[i], MY[i], 0]), out([MX[j], MY[j], 0])], c.text, Math.max(2, at(p)[2] * 0.022)));
    block(-0.03, 0.07, 0.07, color);
    for (let m = 0; m < 4; m++) {
      const ring = n => Array.from({ length: 25 }, (_, i) => { const t = i / 24 * 2 * Math.PI; return out([MX[m] + n * Math.cos(t), MY[m] + n * Math.sin(t), 0.05]); });
      const worn = task.eff[m] < 0.995, tip = s.spin[m] * MS[m];
      fill(ring(0.127), worn ? c.redline : color, 0.12 + 0.16 * f[m] / FMAX); line(g, ring(0.127), worn ? c.redline : color, worn ? 1.8 : 1, worn ? 0.95 : 0.6);
      line(g, [-1, 1].map(k => out([MX[m] + k * 0.12 * Math.cos(tip), MY[m] + k * 0.12 * Math.sin(tip), 0.05])), c.text, 1.6, 0.6);
    }
  };
  const lay = () => { const w = view.clientWidth, h = view.clientHeight; return { half: w / 2, h, f: Math.min(w / 2 * 1.55, h * 1.7) }; };
  const paint = () => {
    const c = Object.fromEntries(["text", "muted", "faint", "line", "accent", "warm", "surface", "redline"].map(n => [n, ink(`--${n}`)]));
    const [g, W, H] = ready(view), { half, f } = lay();
    pair.forEach((s, i) => {
      const color = s.learned ? c.accent : c.warm, at = lens(half * (i + 0.5), H * 0.46, f);
      g.save(); g.beginPath(); g.rect(half * i, 0, half, H); g.clip();
      const gx = Math.round(eye[0]), gy = Math.round(eye[1]);
      if (mars) {  // red ground
        g.globalAlpha = 0.09; g.fillStyle = c.warm; g.beginPath(); [[-5, -2], [5, -2], [5, 6], [-5, 6]].forEach(([x, y], n) => { const q = at([gx + x, gy + y, 0]); g[n ? "lineTo" : "moveTo"](q[0], q[1]); }); g.fill(); g.globalAlpha = 1;
      }
      for (let k = -5; k <= 5; k++) {  // the floor, a line every meter
        line(g, [at([gx + k, gy - 2, 0]), at([gx + k, gy + 6, 0])], c.line, 1); if (k > -3) line(g, [at([gx - 5, gy + k, 0]), at([gx + 5, gy + k, 0])], c.line, 1);
      }
      const speed = Math.hypot(task.wind[0] + s.d.gust[0], task.wind[1] + s.d.gust[1]);
      if (speed > 0.1) for (let k = 0; k < 14; k++) {  // the wind, as streaks as long as it is strong
        const seed = k * 0.618 % 1, x = eye[0] - 2 + ((seed * 4 + tick * TICK * task.wind[0] - eye[0]) % 4 + 4) % 4, y = eye[1] - 1 + k % 5 * 0.6, z = 0.5 + k * 0.37 % 2;
        line(g, [at([x, y, z]), at([x + 0.12 * (task.wind[0] + s.d.gust[0]), y + 0.12 * (task.wind[1] + s.d.gust[1]), z])], c.faint, 1.2, 0.45);
      }
      const foot = at([s.d.p[0], s.d.p[1], 0]);
      g.globalAlpha = 0.12; g.fillStyle = c.text; g.beginPath(); g.ellipse(foot[0], foot[1], foot[2] * 0.24, foot[2] * 0.1, 0, 0, 7); g.fill(); g.globalAlpha = 1;
      if (!goal) { const soon = []; for (let t = 0; t < 2.5; t += 0.08) soon.push(at(path(tick * TICK + t).p)); g.setLineDash([2, 6]); line(g, soon, c.faint, 1.5, 0.9); g.setLineDash([]); }
      line(g, s.trail.map(at), color, 2, 0.55);
      body(g, at, s, color, c);
      const dot = at(ref.p); line(g, [at(s.d.p), dot], c.text, 1, 0.5);
      g.fillStyle = c.text; g.beginPath(); g.arc(dot[0], dot[1], 4.5, 0, 7); g.fill(); g.strokeStyle = c.surface; g.lineWidth = 1.5; g.stroke();
      g.restore();
    });
    line(g, [[half, 0], [half, H]], c.line, 1);
    const [m, w, h] = ready(chart), top = 60, y = v => h - 6 - Math.min(v * 100, top) / top * (h - 16);  // cm, cut off at 60
    m.font = `500 11px ${ink("--sans")}`; m.fillStyle = c.muted;
    [0, 25, 50].forEach(v => { line(m, [[34, y(v / 100)], [w - 8, y(v / 100)]], c.line, 1); m.textAlign = "right"; m.fillText(v, 28, y(v / 100) + 4); });
    pair.forEach(s => line(m, s.miss.filter((_, i) => (s.miss.length - i) % 5 === 0).map((v, i, all) => [w - 8 - (all.length - 1 - i) * 5 / KEEP * (w - 42), y(v)]), s.learned ? c.accent : c.warm, 2));
  };
  const tell = () => pair.forEach((s, i) => {
    const last = s.miss.slice(-WINDOW);
    outs[i].textContent = s.fell ? "lost it" : last.length < 100 ? "–" : `${Math.round(100 * Math.sqrt(last.reduce((t, x) => t + x * x, 0) / last.length))} cm`;
  });

  const loop = now => {
    if (!on) return;
    owed = Math.min(owed + (now - was) / 1000, 0.1); was = now;
    while (owed >= TICK) { step(); owed -= TICK; }
    paint(); if (now - shown > 300) { shown = now; tell(); }
    frame = requestAnimationFrame(loop);
  };
  const stop = () => { on = false; cancelAnimationFrame(frame); go.textContent = "Fly"; };
  const start = async () => {
    if (on) return;
    on = true; go.textContent = "Pause";
    if (!net) try {
      const got = await fetch("fly-policy.json"); if (!got.ok) throw new Error(got.status);
      net = network(await got.json());
    } catch { stop(); say.textContent = "The network didn’t load. Try again in a moment."; return; }
    if (on) { was = performance.now(); cancelAnimationFrame(frame); frame = requestAnimationFrame(loop); }
  };
  go.addEventListener("click", () => on ? stop() : start());
  fresh.addEventListener("click", () => { newPath(); words(); tell(); paint(); start(); });

  // ---- the conditions; past the range it trained on, each says so
  const SET = {
    wind: v => { task.wind = [v, 0, 0]; task.gust = 0.32 * v; return [`${v.toFixed(1)} m/s, gusty`, v > 2.5]; },
    load: v => { task.mass = 1 + v / 100; return [v ? `+${v}%, ${(MASS * v / 100).toFixed(1)} kg` : "none", v > 30]; },
    motor: v => { task.eff = [v / 100, 1, 1, 1]; return [`${v}% of its thrust`, v < 75]; },
    delay: v => { task.delay = v / 10; return [`${v} ms`, v > 30]; },
  };
  const words = () => {
    const past = sliders.filter(x => x.closest("label").classList.contains("past")).length;
    say.textContent = past ? "That’s past what the correction trained on, so either one can lose it." : !mars ? "" : told.checked ? "Both know the gravity now." : "Neither one knows it left Earth.";
  };
  const set = x => {
    const [text, past] = SET[x.name](+x.value), l = x.closest("label");
    l.querySelector("output").textContent = text; l.classList.toggle("past", past); x.setAttribute("aria-valuetext", past ? `${text}, past what it trained on` : text);
  };
  sliders.forEach(x => x.addEventListener("input", () => { set(x); words(); if (!on) paint(); }));

  // ---- which planet, and whether they know it
  const land = () => {
    task.g = mars ? MARS.g : G; task.drag = mars ? MARS.drag : 1; task.told = mars && told.checked;
    planets.forEach(b => b.setAttribute("aria-pressed", (b.dataset.planet === "mars") === mars)); ask.hidden = marsNote.hidden = !mars;
    again(); words(); tell(); paint();
  };
  planets.forEach(b => b.addEventListener("click", () => { mars = b.dataset.planet === "mars"; land(); }));
  told.addEventListener("change", land);

  // ---- leading them: the dot goes to the pointer, at the height it's at; the camera follows, so holding to one side keeps going
  let hold = null; const keys = new Set();
  const WAY = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
  const steer = () => {
    if (hold) {
      const { half, h, f } = lay(), x = (hold[0] % half) - half / 2, up = h * 0.46 - hold[1], z = goal[2] - eye[2];
      const y = clip((up * (FAR - z * SIN) - f * z * COS) / (f * SIN - up * COS), -1.6, 2.2);
      goal = [eye[0] + clip(x * (FAR + y * COS - z * SIN) / f, -1.6, 1.6), eye[1] + y, goal[2]];
    } else if (keys.size) {
      const [x, y] = [...keys].reduce((o, k) => [o[0] + WAY[k][0], o[1] + WAY[k][1]], [0, 0]);
      goal = [ref.p[0] + 0.9 * x, ref.p[1] + 0.9 * y, goal[2]];
    }
  };
  const take = () => { if (!goal) goal = [...ref.p.slice(0, 2), 1.5]; start(); };
  const at = e => { const r = view.getBoundingClientRect(); return [clip(e.clientX - r.left, 0, r.width - 1), clip(e.clientY - r.top, 0, r.height)]; };
  view.addEventListener("pointerdown", e => { if (e.button) return; view.setPointerCapture(e.pointerId); hold = at(e); take(); });
  view.addEventListener("pointermove", e => { if (hold) hold = at(e); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(n => view.addEventListener(n, () => { if (hold) goal = [...ref.p.slice(0, 2), goal[2]]; hold = null; }));
  view.addEventListener("keydown", e => { if (!WAY[e.key] || e.metaKey || e.ctrlKey || e.altKey) return; e.preventDefault(); keys.add(e.key); take(); });
  view.addEventListener("keyup", e => { if (keys.delete(e.key) && !keys.size) goal = [...ref.p.slice(0, 2), goal[2]]; });
  view.addEventListener("blur", () => keys.clear());

  sliders.forEach(set); newPath(); paint();
  new IntersectionObserver(es => { if (!es[es.length - 1].isIntersecting) stop(); }).observe(view);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  addEventListener("resize", () => { if (!on) paint(); });
  new MutationObserver(() => { if (!on) paint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (!on) paint(); });
})();
