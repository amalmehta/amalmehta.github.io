// Interests, Math I love: one 3D scene with twenty tabs, in the deep blue-and-yellow style of 3Blue1Brown.
// Drag to turn it; left alone it holds still. It opens at rest, showing its result; picking a topic, or Play, plays
// that scene once and then it rests again. Each scene frames itself to fit, glides between steps, and
// has level curves (or cross-section lines) on the surface with their shadow on the floor. Each can be played with:
//   Gradient descent: a narrow valley; plain steps zigzag across it, momentum glides down it. Click the valley
//     to drop both balls there.
//   Lagrange multipliers: a hill and a circle on the floor; the highest point of the hill above the circle is
//     where a level curve of the hill just touches it. Click the hill to change the circle's size.
//   Central limit theorem: the spread of the average of n rolls of a lopsided die, for n = 1 to 12; the
//     lopsided shape at the front becomes a bell at the back. A slider sets n.
//   Bayesian updating: the belief about a coin's bias after each flip, sharpening around 0.7; or flip it yourself.
//   Kalman filter: the belief about a hidden point's position, from wide to a narrow bell that follows it,
//     one noisy measurement per row. A new run on request.
//   KL divergence: KL(q ‖ p) over q's centre and width, a bowl that is zero only where q = p; a ball rolls q
//     down to p, and an inset draws the two bells. Click the bowl to start q somewhere else.
//   Policy gradient: a Gaussian policy over one action, round by round, pulled toward tries that beat the average.
//     A new run on request.
//   Softmax attention: one attention head's map for a short sentence, from even to sharp as the softmax sharpens.
//     Click a row to choose the word asking; a slider sets the sharpness.
//   The delta rule: a memory of key → value pairs, as Gated DeltaNet keeps it; when a key comes back with a new
//     value, the delta rule replaces the old one, while plain linear attention piles them up. A button switches rule.
//   Ring all-reduce: processes in a ring pass chunks of their gradients along until every one holds the full sum.
//     A slider sets how many processes.
//   Rescaling: twelve channels a decoder learned on one day drift on the next; rescaling each to a few seconds of
//     the new day's unlabelled data lines them back up. A slider sets the seconds.
//   Diffusion: noise run backwards into data (three bumps) along the probability-flow ODE. New noise on request.
//   Control barrier functions: a robot reaches a goal past an obstacle, its safety margin h never below 0; a robot
//     without the filter drives through. Click to move the start; a slider sets how fast it may near the edge.
//   Random walks: coin-flip walks on the floor, and the bell they spread into, wider like √t. New walks on request.
//   Markov chains: a six-state chain settling into the same shape from any start. Click a column to start there.
//   Fourier transform: a square wave built from spinning circles, one more per row; an inset spins them.
//     A slider sets how many.
//   Mandelbrot set: escape time as a landscape, the set a flat lake, diving toward the seahorse valley. Click to
//     dive somewhere else.
//   Navier–Stokes: a 2D fluid, simulated live; two sliding layers curl into vortices, with dye carried along.
//     The height is the fluid's spin. Click the fluid to stir in a vortex.
// Every scene can be paused and replayed. Drawn on a plain canvas: a perspective projection and depth-sorted,
// lit quads, no library. With reduced motion nothing turns or moves on its own, and each scene shows its
// finished state. Without JS the section is a plain list of the twenty ideas.
(() => {
  const root = document.querySelector(".math3d");
  const list = document.querySelector(".math-list");
  if (!root || !list) return;
  const canvas = root.querySelector("canvas");
  const g = canvas.getContext("2d");
  if (!g) return;
  root.hidden = false;
  list.hidden = true;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const C = { bg: "#080a12", floor: "#151a2b", grid: "#252c41", ink: "#f3ede1", faint: "#8f96a8", blue: "#45c6ff", yellow: "#ffd23f", green: "#7ee07a", red: "#ff5a4e" };
  const STOPS = [[0, [24, 16, 96]], [0.26, [38, 62, 200]], [0.5, [14, 160, 220]], [0.74, [80, 214, 120]], [1, [255, 214, 46]]];
  const LIGHT = (() => { const v = [-0.45, -0.55, 0.85], n = Math.hypot(...v); return v.map(c => c / n); })();
  const TAU = Math.PI * 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const gauss = () => Math.sqrt(-2 * Math.log(rand() + 1e-12)) * Math.cos(TAU * rand());
  const colour = h => {
    h = Math.min(Math.max(h, 0), 1);
    for (let i = 1; i < STOPS.length; i++) {
      const [t1, c1] = STOPS[i], [t0, c0] = STOPS[i - 1];
      if (h <= t1) { const f = (h - t0) / (t1 - t0); return c0.map((c, k) => c + (c1[k] - c) * f); }
    }
    return STOPS.at(-1)[1];
  };
  const levels = n => Array.from({ length: n }, (_, k) => (k + 1) / (n + 1));

  // ---------------------------------------------------------------- the camera, framed to fit every scene
  let yaw = -0.75, pitch = 0.55, goal = null, W = 0, H = 0, scale = 1, ox = 0, oy = 0, zTop = 1;
  const D = 4.2, TOP = 46, PAD = 14;  // camera distance; room at the top for the legend and the count
  const view = (x, y, z) => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const X = x * cy - y * sy, Y = x * sy + y * cy;
    const up = z * cp + Y * sp, depth = Y * cp - z * sp, s = D / (D + depth);
    return [X * s, -up * s, depth];
  };
  const P = (x, y, z) => { const [a, b, d] = view(x, y, z); return [ox + a * scale, oy + b * scale, d]; };
  // Fit the scene to the frame at the current turn; the zoom eases toward it, so turning breathes gently
  // instead of jumping, and nothing is ever cut off for long.
  let target = null;
  const fitTarget = () => {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const x of [-1.1, 1.1]) for (const y of [-1.1, 1.1]) for (const z of [0, zTop]) {
      const [a, b] = view(x, y, z); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b);
    }
    const top = scene?.inset && W >= INSET_W ? INSET_TOP : TOP;  // a scene with an inset keeps a taller band clear for it
    const sc = Math.min((W - 2 * PAD) / (x1 - x0), (H - top - PAD) / (y1 - y0));
    return [sc, W / 2 - sc * (x0 + x1) / 2, top + (H - top - PAD) / 2 - sc * (y0 + y1) / 2];
  };
  // A small flat drawing at the top right (two bells, spinning circles), only where there's room beside the legend
  const INSET_W = 560, INSET_TOP = 118;
  const inset = fn => { if (W >= INSET_W) fn(W - 250, 48, 232, 58); };
  const fit = (k = 1) => {
    if (!W) return;
    target = fitTarget();
    if (k >= 1) [scale, ox, oy] = target;
    else { scale = lerp(scale, target[0], k); ox = lerp(ox, target[1], k); oy = lerp(oy, target[2], k); }
  };
  const line = (pts, colour, width = 2, alpha = 1, dash) => {
    if (pts.length < 2) return;
    g.globalAlpha = alpha; g.strokeStyle = colour; g.lineWidth = width; g.lineJoin = g.lineCap = "round";
    if (dash) g.setLineDash(dash);
    g.beginPath(); pts.forEach(([x, y, z], i) => { const [sx, sy] = P(x, y, z); i ? g.lineTo(sx, sy) : g.moveTo(sx, sy); }); g.stroke();
    g.setLineDash([]); g.globalAlpha = 1;
  };
  const glowLine = (pts, colour, width) => { line(pts, colour, width * 3.2, 0.16); line(pts, colour, width); };
  const dot = (x, y, z, r, colour, glow = true) => {
    const [sx, sy] = P(x, y, z);
    if (glow) { const q = g.createRadialGradient(sx, sy, 0, sx, sy, r * 3.4); q.addColorStop(0, colour + "88"); q.addColorStop(1, colour + "00"); g.fillStyle = q; g.beginPath(); g.arc(sx, sy, r * 3.4, 0, TAU); g.fill(); }
    const q = g.createRadialGradient(sx - r * 0.35, sy - r * 0.35, r * 0.1, sx, sy, r);
    q.addColorStop(0, "#ffffff"); q.addColorStop(0.35, colour); q.addColorStop(1, colour);
    g.fillStyle = q; g.beginPath(); g.arc(sx, sy, r, 0, TAU); g.fill();
  };
  const text = (s, x, y, z, colour = C.faint, align = "center", size = 14) => {
    const [sx, sy] = P(x, y, z);
    g.fillStyle = colour; g.font = `italic ${size}px Newsreader, Georgia, serif`;
    // kept inside the frame: on a narrow canvas a label near the edge slides in instead of being cut off
    const w = g.measureText(s).width, left = align === "center" ? sx - w / 2 : align === "right" ? sx - w : sx;
    const nudge = Math.max(0, 6 - left) - Math.max(0, left + w - (W - 6));
    g.textAlign = align; g.fillText(s, sx + nudge, Math.min(Math.max(sy, size + 2), H - 4));
  };

  // ---------------------------------------------------------------- surfaces
  // A surface is a grid of heights in [0, 1] over the floor square [-1, 1]²; z = height × LIFT.
  // Its level curves are found once per surface, cell by cell (marching squares), and drawn with their cell,
  // so the depth sort hides them behind the hill like the surface itself.
  const LIFT = 0.95;
  const gx = (n, i) => -1 + 2 * i / (n - 1);
  const mesh = (nu, nv, h, lv = []) => {
    const z = [];
    for (let j = 0; j < nv; j++) { z.push([]); for (let i = 0; i < nu; i++) z[j].push(h(gx(nu, i), gx(nv, j), i, j)); }
    const segs = [];
    for (let j = 0; j < nv - 1; j++) {
      segs.push([]);
      for (let i = 0; i < nu - 1; i++) {
        const xs = [gx(nu, i), gx(nu, i + 1), gx(nu, i + 1), gx(nu, i)], ys = [gx(nv, j), gx(nv, j), gx(nv, j + 1), gx(nv, j + 1)];
        const v = [z[j][i], z[j][i + 1], z[j + 1][i + 1], z[j + 1][i]], cell = [];
        for (const L of lv) {
          const p = [];
          for (let e = 0; e < 4; e++) {
            const a = v[e], b = v[(e + 1) % 4];
            if ((a < L) !== (b < L)) { const t = (L - a) / (b - a); p.push([lerp(xs[e], xs[(e + 1) % 4], t), lerp(ys[e], ys[(e + 1) % 4], t), L]); }
          }
          if (p.length >= 2) cell.push([L, p[0], p[1]]);
          if (p.length === 4) cell.push([L, p[2], p[3]]);
        }
        segs[j].push(cell);
      }
    }
    return { nu, nv, z, segs };
  };
  const drawMesh = (m, { glow = null, alpha = 1, upTo = Infinity, rows = 0, contours = true } = {}) => {
    const { nu, nv, z } = m, quads = [];
    const pt = (i, j) => [gx(nu, i), gx(nv, j), z[j][i] * LIFT];
    const pr = [];
    for (let j = 0; j < nv; j++) { pr.push([]); for (let i = 0; i < nu; i++) pr[j].push(P(...pt(i, j))); }
    const strips = Math.min(nv - 1, Math.ceil(upTo));
    for (let j = 0; j < strips; j++) for (let i = 0; i < nu - 1; i++) {
      const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1);
      const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = d[0] - b[0], vy = d[1] - b[1], vz = d[2] - b[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const nn = Math.hypot(nx, ny, nz) || 1;
      nx /= nn; ny /= nn; nz /= nn; if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
      const diff = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]);
      const lit = 0.3 + 0.85 * diff, spec = Math.pow(diff, 22) * 70;
      const h = (a[2] + b[2] + c[2] + d[2]) / 4 / LIFT;
      const shine = glow == null ? 1 : 1 + 0.55 * Math.max(0, 1 - Math.abs(j + 0.5 - glow));
      const col = colour(h).map(v => Math.min(255, v * lit * shine + spec) | 0);
      const ps = [pr[j][i], pr[j][i + 1], pr[j + 1][i + 1], pr[j + 1][i]];
      quads.push([ps, (ps[0][2] + ps[1][2] + ps[2][2] + ps[3][2]) / 4, `rgb(${col})`, i, j]);
    }
    quads.sort((p, q) => q[1] - p[1]);
    g.globalAlpha = alpha; g.lineJoin = "round";
    for (const [ps, , col, i, j] of quads) {
      g.fillStyle = g.strokeStyle = col; g.lineWidth = 1; g.beginPath();
      g.moveTo(ps[0][0], ps[0][1]); for (let k = 1; k < 4; k++) g.lineTo(ps[k][0], ps[k][1]); g.closePath(); g.fill(); if (alpha === 1) g.stroke();
      const segs = contours ? m.segs[j][i] : [];
      if (segs.length || (rows && j % rows === 0)) {
        g.strokeStyle = "rgba(255,255,255,0.4)"; g.lineWidth = 1.1; g.beginPath();
        for (const [, p, q] of segs) { const A = P(p[0], p[1], p[2] * LIFT + 0.003), B = P(q[0], q[1], q[2] * LIFT + 0.003); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); }
        if (rows && j % rows === 0) { g.moveTo(ps[0][0], ps[0][1]); g.lineTo(ps[1][0], ps[1][1]); }
        g.stroke();
      }
    }
    g.globalAlpha = 1;
  };
  const floorContours = (m, alpha = 0.6) => {  // the level curves' shadow on the floor, each in its height's colour
    const byLevel = new Map();
    for (const row of m.segs) for (const cell of row) for (const s of cell) { if (!byLevel.has(s[0])) byLevel.set(s[0], []); byLevel.get(s[0]).push(s); }
    g.globalAlpha = alpha; g.lineWidth = 1.3; g.lineCap = "round";
    for (const [L, segs] of byLevel) {
      g.strokeStyle = `rgb(${colour(L).map(v => v | 0)})`; g.beginPath();
      for (const [, p, q] of segs) { const A = P(p[0], p[1], 0.002), B = P(q[0], q[1], 0.002); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); }
      g.stroke();
    }
    g.globalAlpha = 1;
  };
  const floor = () => {
    const sq = [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]].map(p => P(...p));
    g.fillStyle = C.floor; g.beginPath(); sq.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
    for (let k = -4; k <= 4; k++) { line([[k / 4, -1, 0], [k / 4, 1, 0]], C.grid, 1); line([[-1, k / 4, 0], [1, k / 4, 0]], C.grid, 1); }
  };
  const rowSlice = (m, r, colour) => {  // a bright curve across the surface at row r, which may fall between rows
    r = Math.min(Math.max(r, 0), m.nv - 1);
    const j0 = Math.floor(r), j1 = Math.min(j0 + 1, m.nv - 1), t = r - j0, y = lerp(gx(m.nv, j0), gx(m.nv, j1), t), pts = [];
    for (let i = 0; i < m.nu; i++) pts.push([gx(m.nu, i), y, lerp(m.z[j0][i], m.z[j1][i], t) * LIFT + 0.006]);
    glowLine(pts, colour, 3.2);
  };

  // ---------------------------------------------------------------- the six scenes
  // draw(state, t): t runs 0 → 1 between one step and the next, so everything glides instead of ticking.
  // Each scene is built the first time its tab opens (its meshes and fields cost time), then kept.
  const scenes = {
    descent: () => {
      const c = Math.cos(0.55), s = Math.sin(0.55), K = 2.2;
      const f = (x, y) => { const a = (x * c + y * s) * K, b = (-x * s + y * c) * K; return 0.15 * a * a + 1.6 * b * b; };
      const grad = (x, y) => { const a = (x * c + y * s) * K, b = (-x * s + y * c) * K, ga = 0.3 * a, gb = 3.2 * b; return [(c * ga - s * gb) * K, (s * ga + c * gb) * K]; };
      let top = 0; for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) top = Math.max(top, f(-1 + i / 10, -1 + j / 10));
      const m = mesh(40, 40, (x, y) => Math.sqrt(f(x, y) / top), levels(11));  // √ keeps the valley floor visible
      const zf = (x, y) => Math.sqrt(Math.max(f(x, y), 0) / top) * LIFT;
      const home = (() => { const a = -2.1 / K, b = 0.32 / K; return [a * c - b * s, a * s + b * c]; })();
      let start = home;
      const clamp = ([x, y]) => [Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))];
      return {
        steps: 90, every: 70, zTop: LIFT + 0.1,
        hint: "Drag to turn it. Click the valley to drop both balls there.",
        surface: zf,
        click(x, y) { start = [x, y]; return true; },
        reset() { start = home; },
        init: () => ({ plain: [start], heavy: [start], v: [0, 0] }),
        step(st) {
          const [px, py] = st.plain.at(-1), gp = grad(px, py);
          st.plain.push(clamp([px - 0.11 * gp[0], py - 0.11 * gp[1]]));
          const [hx, hy] = st.heavy.at(-1), gh = grad(hx, hy);
          st.v = [0.78 * st.v[0] - 0.026 * gh[0], 0.78 * st.v[1] - 0.026 * gh[1]];
          st.heavy.push(clamp([hx + st.v[0], hy + st.v[1]]));
        },
        draw(st, t) {
          floor(); floorContours(m, 0.4); drawMesh(m);
          const glide = p => p.length < 2 ? p : [...p.slice(0, -1), [lerp(p.at(-2)[0], p.at(-1)[0], t), lerp(p.at(-2)[1], p.at(-1)[1], t)]];
          const a = glide(st.plain), b = glide(st.heavy);
          const trail = (pts, col) => glowLine(pts.map(([x, y]) => [x, y, zf(x, y) + 0.012]), col, 2.6);
          trail(a, C.blue); trail(b, C.yellow);
          dot(0, 0, 0.012, 3, C.ink, false);
          const [px, py] = a.at(-1), [hx, hy] = b.at(-1);
          dot(px, py, zf(px, py) + 0.04, 7, C.blue); dot(hx, hy, zf(hx, hy) + 0.04, 7, C.yellow);
        },
        legend: [["gradient descent", C.blue], ["with momentum", C.yellow]],
      };
    },

    lagrange: () => {
      const cx = 0.75, cy = 0.45, home = 0.62;
      let R = home;
      const f = (x, y) => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / 0.55);
      const m = mesh(40, 40, f, levels(9));
      const ang = Math.atan2(cy, cx);
      const ring = (r, ox, oy, z = 0) => { const pts = []; for (let k = 0; k <= 120; k++) { const t = k / 120 * TAU; pts.push([ox + r * Math.cos(t), oy + r * Math.sin(t), z]); } return pts; };
      const inSquare = pts => pts.filter(([x, y]) => Math.abs(x) <= 1 && Math.abs(y) <= 1);
      return {
        steps: 160, every: 28, zTop: 1.3,
        hint: "Drag to turn it. Click the hill to make the circle bigger or smaller.",
        surface: (x, y) => f(x, y) * LIFT,
        click(x, y) { R = Math.min(0.95, Math.max(0.2, Math.hypot(x, y))); return true; },
        reset() { R = home; },
        init: () => ({ t: 0 }),
        step(st) { st.t++; },
        draw(st, tf) {
          const best = [R * Math.cos(ang), R * Math.sin(ang)], fBest = f(...best), touch = Math.abs(Math.hypot(cx, cy) - R);
          const tt = st.t + tf;
          floor(); floorContours(m, 0.5);
          line(inSquare(ring(touch, cx, cy)), C.yellow, 2, 0.9, [6, 6]);  // the level curve that just touches the circle
          glowLine(ring(R, 0, 0), C.blue, 2.6);
          drawMesh(m);
          glowLine(ring(R, 0, 0).map(([x, y]) => [x, y, f(x, y) * LIFT + 0.01]), C.yellow, 3);  // the hill along the circle
          // a point travels once round the circle and settles at the top
          const settle = Math.min(1, tt / 130), th = ang + TAU * (1 - settle) ** 2;
          const x = R * Math.cos(th), y = R * Math.sin(th);
          line([[x, y, 0], [x, y, f(x, y) * LIFT]], C.faint, 1.2, 0.8, [3, 4]);
          dot(x, y, 0.01, 4.5, C.blue, false);
          dot(x, y, f(x, y) * LIFT + 0.03, 7, tt > 128 ? C.red : C.ink);
          if (tt > 128) {
            const [bx, by] = best, u = [Math.cos(ang), Math.sin(ang)];
            g.globalAlpha = Math.min(1, (tt - 128) / 20);
            line([[bx, by, 0.01], [bx + u[0] * 0.3, by + u[1] * 0.3, 0.01]], C.blue, 3);
            line([[bx, by, 0.01], [bx + u[0] * 0.24, by + u[1] * 0.24, 0.01]], C.yellow, 3);
            text("∇f = λ∇g", bx + 0.05, by - 0.2, fBest * LIFT + 0.25, C.ink, "center", 16);
            g.globalAlpha = 1;
          }
        },
        legend: [["constraint g = r", C.blue], ["the hill f along it", C.yellow]],
      };
    },

    clt: () => {
      const w = [3, 1, 1, 1, 1, 3].map(v => v / 10), N = 12, NU = 64;
      const dists = [[1]];  // dists[n][k]: chance the n rolls sum to n + k
      for (let n = 1; n <= N; n++) { const prev = dists[n - 1], next = new Array(prev.length + 5).fill(0); prev.forEach((p, k) => w.forEach((q, f) => next[k + f] += p * q)); dists.push(next); }
      const dens = (n, mean) => {  // the average of n rolls lands on steps of 1/n; each step drawn as a narrow bell
        const h = 0.16 + 0.3 / n;
        return dists[n].reduce((sum, p, k) => sum + p * Math.exp(-((1 + k / n - mean) ** 2) / (2 * h * h)), 0) / (h * Math.sqrt(TAU));
      };
      let top = 0; for (let n = 1; n <= N; n++) for (let i = 0; i < NU; i++) top = Math.max(top, dens(n, 1 + 5 * i / (NU - 1)));
      const m = mesh(NU, N, (u, v, i, j) => dens(j + 1, 1 + 5 * i / (NU - 1)) / top, levels(6));
      let slider = null;
      return {
        steps: N - 1, every: 480, zTop: LIFT + 0.08,
        hint: "Drag to turn it. Slide to choose how many rolls are averaged.",
        init: () => ({ row: 0 }),
        step(st) { st.row = Math.min(st.row + 1, N - 1); },
        row: (st, t) => st.manual ? st.row : Math.min(st.row + t, N - 1),
        draw(st, t) {
          const r = this.row(st, t);
          floor(); floorContours(m, 0.45); drawMesh(m, { glow: r, rows: 1, contours: false }); rowSlice(m, r, C.yellow);
          text("average roll", 0, -1.2, 0); text("1", -1, -1.1, 0); text("6", 1, -1.1, 0);
          text("n = 1", 1.1, -1, 0, C.faint, "left"); text("n = 12", 1.1, 1, 0, C.faint, "left");
          if (slider && !st.manual) slider.value = Math.round(r) + 1;
        },
        controls(ui) {
          slider = ui.slider("rolls averaged", 1, N, 1, v => ui.hold(st => { st.row = v - 1; }));
        },
        status(st, t) { const n = Math.round(this.row(st, t)) + 1; return `average of ${n} roll${n > 1 ? "s" : ""}`; },
        legend: [["one lopsided die, mostly 1s and 6s", C.green]],
      };
    },

    bayes: () => {
      const N = 41, NU = 60, seeded = [];
      for (let k = 0; k < N - 1; k++) seeded.push(rand() < 0.7);
      const lg = x => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const q of c) s += q / ++y; return -t + Math.log(2.5066282746310005 * s / x); };
      const beta = (p, [a, b]) => Math.exp(a * Math.log(p) + b * Math.log(1 - p) + lg(a + b + 2) - lg(a + 1) - lg(b + 1));  // Beta(a + 1, b + 1)
      let flips, shown, counts, m;
      const build = fl => {  // the last 40 flips are drawn, one row each; counts include any flips before them
        flips = fl; shown = flips.slice(-(N - 1));
        const before = flips.slice(0, flips.length - shown.length), h0 = before.filter(Boolean).length;
        counts = [[h0, before.length - h0]];
        shown.forEach(h => { const [a, b] = counts.at(-1); counts.push(h ? [a + 1, b] : [a, b + 1]); });
        const raw = counts.map(c => Array.from({ length: NU }, (_, i) => beta((i + 0.5) / NU, c)));
        const top = Math.max(6.5, ...raw.flat());
        m = mesh(NU, N, (u, v, i, j) => j < raw.length ? raw[j][i] / top : 0, levels(6));
      };
      build(seeded);
      return {
        steps: N - 1, every: 240, zTop: LIFT + 0.08,
        hint: "Drag to turn it. Flip the coin yourself to see the belief move.",
        reset() { build(seeded); },
        init: () => ({ row: 0 }),
        step(st) { st.row = Math.min(st.row + 1, shown.length); },
        row: (st, t) => st.manual ? st.row : Math.min(st.row + t, shown.length),
        draw(st, t) {
          const r = this.row(st, t);
          floor();
          line([[0.4, -1, 0.004], [0.4, 1, 0.004]], C.yellow, 1.6, 0.85, [6, 6]);  // the true bias, 0.7
          shown.forEach((h, k) => { if (k < r) dot(-1.08, gx(N, k + 1), 0, 2.6, h ? C.yellow : C.faint, false); });
          drawMesh(m, { glow: r, upTo: Math.max(r, 0.02), rows: 4, contours: false }); rowSlice(m, r, C.yellow);
          text("bias of the coin", 0, -1.2, 0); text("0", -1, -1.1, 0); text("1", 1, -1.1, 0); text("0.7", 0.4, -1.1, 0, C.yellow);
        },
        controls(ui) {
          const flip = h => ui.hold(st => {
            build([...(st.manual ? flips : flips.slice(0, flips.length - shown.length + Math.round(this.row(st, 0)))), h]);
            st.row = shown.length;
          });
          ui.button("Heads", () => flip(true)); ui.button("Tails", () => flip(false));
          ui.button("Clear", () => ui.hold(st => { build([]); st.row = 0; }));
        },
        status(st, t) { const [a, b] = counts[Math.round(this.row(st, t))]; return `${a} head${a === 1 ? "" : "s"}, ${b} tail${b === 1 ? "" : "s"}`; },
        legend: [["heads", C.yellow], ["tails", C.faint]],
      };
    },

    // Kalman filter: a hidden point drifts along a line (x ← 0.97x + noise) and is measured with a lot of noise.
    // Each row is one step: the model moves the belief and widens it, then the measurement pulls it in by the
    // Kalman gain K = P / (P + R) and narrows it. The first row is the belief before any measurement.
    kalman: () => {
      const NV = 40, NU = 64, A = 0.97, Q = 0.006, R = 0.09, P0 = 0.25;
      const pdf = (x, mean, v) => Math.exp(-((x - mean) ** 2) / (2 * v)) / Math.sqrt(v);
      const cl = x => Math.max(-1, Math.min(1, x));
      let truth, meas, mu, Pv, gain, m, top;
      const run = () => {
        truth = [gauss() * 0.3]; meas = [null]; mu = [0]; Pv = [P0]; gain = [0];
        for (let j = 1; j < NV; j++) {
          truth.push(A * truth.at(-1) + gauss() * Math.sqrt(Q));
          const z = truth[j] + gauss() * Math.sqrt(R), mp = A * mu.at(-1), pp = A * A * Pv.at(-1) + Q, K = pp / (pp + R);
          meas.push(z); mu.push(mp + K * (z - mp)); Pv.push((1 - K) * pp); gain.push(K);
        }
        top = Math.max(...Pv.map(v => pdf(0, 0, v)));
        m = mesh(NU, NV, (u, v, i, j) => pdf(u, mu[j], Pv[j]) / top, levels(6));
      };
      run();
      return {
        steps: NV - 1, every: 240, zTop: LIFT + 0.08,
        hint: "Drag to turn it. Ask for a new run to watch the bell settle again.",
        init: () => ({ row: 0 }),
        step(st) { st.row = Math.min(st.row + 1, NV - 1); },
        row: (st, t) => Math.min(st.row + t, NV - 1),
        draw(st, t) {
          const r = this.row(st, t), j0 = Math.floor(r), j1 = Math.min(j0 + 1, NV - 1), f = r - j0, y = lerp(gx(NV, j0), gx(NV, j1), f);
          floor();
          line(truth.slice(0, j0 + 1).map((x, j) => [cl(x), gx(NV, j), 0.004]), C.green, 1.8, 0.9);
          for (let j = 1; j <= j0; j++) if (Math.abs(meas[j]) <= 1) dot(meas[j], gx(NV, j), 0.004, j === j0 ? 4 : 2.6, C.red, j === j0);
          drawMesh(m, { glow: r, upTo: Math.max(r, 0.02), alpha: 0.82, rows: 4, contours: false }); rowSlice(m, r, C.yellow);
          line(mu.slice(0, j0 + 1).map((x, j) => [cl(x), gx(NV, j), 0.006]), C.blue, 2.2, 0.95);  // the estimate, one smooth line on the floor beside the truth
          const mx = cl(lerp(mu[j0], mu[j1], f)), pk = lerp(pdf(0, 0, Pv[j0]), pdf(0, 0, Pv[j1]), f) / top * LIFT;
          dot(cl(lerp(truth[j0], truth[j1], f)), y, 0.008, 4, C.green, false);
          dot(mx, y, pk + 0.03, 6.5, C.blue);
          text("position", 0, -1.2, 0); text("time", 1.12, 0, 0, C.faint, "left");
        },
        controls(ui) { ui.button("New run", () => { run(); ui.replay(); }); },
        status(st, t) { const j = Math.round(this.row(st, t)); return j ? `trusting the measurement ${Math.round(gain[j] * 100)}%` : "before any measurement"; },
        legend: [["noisy measurements", C.red], ["where it really is", C.green], ["the estimate", C.blue]],
      };
    },

    // KL divergence: how far a model q has drifted from a reference p, both bells on the same line. The surface
    // is KL(q ‖ p) = ln(σp/σq) + (σq² + (μq − μp)²) / 2σp² − ½ over q's centre (across) and width (deep, on a log
    // scale); it is zero only where q = p. A ball rolls q down to p by Adam, and the inset draws both bells.
    kl: () => {
      const MP = 0.3, SP = 0.3, S0 = 0.1, S1 = 0.7;
      const sig = y => S0 * (S1 / S0) ** ((y + 1) / 2);
      const kl = (x, y) => { const s = sig(y); return Math.log(SP / s) + (s * s + (x - MP) ** 2) / (2 * SP * SP) - 0.5; };
      const grad = (x, y) => { const e = 1e-4; return [(kl(x + e, y) - kl(x - e, y)) / (2 * e), (kl(x, y + e) - kl(x, y - e)) / (2 * e)]; };
      const YP = 2 * Math.log(SP / S0) / Math.log(S1 / S0) - 1;  // the depth where q is as wide as p
      let top = 0; for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) top = Math.max(top, kl(-1 + i / 10, -1 + j / 10));
      const zf = (x, y) => Math.sqrt(Math.max(kl(x, y), 0) / top) * LIFT;  // √ keeps the bottom of the bowl visible
      const m = mesh(40, 40, (x, y) => zf(x, y) / LIFT, levels(10));
      const home = [-0.75, 0.8];
      let start = home;
      const bell = (x, mu, s) => Math.exp(-((x - mu) ** 2) / (2 * s * s)) / s;
      return {
        steps: 80, every: 70, zTop: LIFT + 0.1, inset: true,
        hint: "Drag to turn it. Click the bowl to start q somewhere else.",
        surface: zf,
        click(x, y) { start = [x, y]; return true; },
        reset() { start = home; },
        init: () => ({ path: [start], m: [0, 0], v: [0, 0], k: 0 }),
        step(st) {
          const p = [...st.path.at(-1)], gr = grad(...p);
          st.k++;
          for (let d = 0; d < 2; d++) {
            st.m[d] = 0.85 * st.m[d] + 0.15 * gr[d]; st.v[d] = 0.99 * st.v[d] + 0.01 * gr[d] ** 2;
            p[d] = Math.max(-1, Math.min(1, p[d] - 0.03 * (st.m[d] / (1 - 0.85 ** st.k)) / (Math.sqrt(st.v[d] / (1 - 0.99 ** st.k)) + 1e-8)));
          }
          st.path.push(p);
        },
        now(st, t) { const p = st.path; return p.length < 2 ? p[0] : [lerp(p.at(-2)[0], p.at(-1)[0], t), lerp(p.at(-2)[1], p.at(-1)[1], t)]; },
        draw(st, t) {
          floor(); floorContours(m, 0.4); drawMesh(m);
          const [qx, qy] = this.now(st, t);
          glowLine([...st.path.slice(0, -1), [qx, qy]].map(([x, y]) => [x, y, zf(x, y) + 0.012]), C.blue, 2.6);
          dot(MP, YP, 0.012, 4, C.yellow, false);
          dot(qx, qy, zf(qx, qy) + 0.04, 7, C.blue);
          text("centre of q", 0, -1.2, 0); text("narrow", 1.12, -1, 0, C.faint, "left"); text("wide", 1.12, 1, 0, C.faint, "left");
          inset((x0, y0, w, h) => {
            const sq = sig(qy), peak = Math.max(bell(0, 0, sq), bell(0, 0, SP)), sx = x => x0 + (x + 1) / 2 * w, sy = v => y0 + h - v / peak * h;
            const curve = (mu, s) => { g.beginPath(); for (let i = 0; i <= 120; i++) { const x = -1 + i / 60; g[i ? "lineTo" : "moveTo"](sx(x), sy(bell(x, mu, s))); } };
            g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0 + h); g.lineTo(x0 + w, y0 + h); g.stroke();
            curve(qx, sq); g.lineTo(sx(1), y0 + h); g.lineTo(sx(-1), y0 + h); g.closePath(); g.fillStyle = C.blue + "33"; g.fill();
            curve(qx, sq); g.strokeStyle = C.blue; g.lineWidth = 2; g.stroke();
            curve(MP, SP); g.strokeStyle = C.yellow; g.lineWidth = 2; g.stroke();
          });
        },
        status(st, t) { return `KL(q ‖ p) = ${Math.max(0, kl(...this.now(st, t))).toFixed(2)}`; },
        legend: [["q, the model", C.blue], ["p, the reference", C.yellow]],
      };
    },

    // Softmax attention: one attention head's map for a short sentence. Each row is a word asking (the query),
    // each column a word it may look at (the key: itself and earlier words only, as in a language model). The
    // height is the weight, softmax(β · score) along the row, so every row sums to 1. β ramps up from 0, where
    // each word spreads its attention evenly, to sharp, where it picks the few words that matter. The scores
    // are set by hand to read like a trained head ("it" looks back at "ball").
    attention: () => {
      const WORDS = ["the", "robot", "kicked", "the", "ball", "and", "it", "rolled", "far"], T = WORDS.length, SUB = 6, NM = T * SUB + 1, BMAX = 2.6;
      const S = WORDS.map(() => new Array(T).fill(0));
      for (let i = 0; i < T; i++) S[i][i] = 0.5;
      [[1, 0, 1], [2, 1, 2], [3, 2, 0.8], [4, 3, 1], [4, 2, 1.5], [5, 2, 1], [5, 4, 1], [6, 4, 2.6], [6, 1, 1.2], [7, 6, 2], [7, 4, 1.4], [8, 7, 2.2]].forEach(([i, j, v]) => { S[i][j] = v; });
      const weights = b => S.map((row, i) => { const e = row.map((s, j) => j <= i ? Math.exp(b * s) : 0), z = e.reduce((a, c) => a + c, 0); return e.map(c => c / z); });
      const cell = u => Math.min(T - 1, Math.max(0, Math.floor((u + 1) / 2 * T)));
      const mid = k => -1 + (2 * k + 1) / T;
      let q = 6, slider = null, cache = null;
      const at = b => {  // the surface for one sharpness, rebuilt only when β moves on by 0.01
        b = Math.round(b * 100) / 100;
        if (!cache || cache.b !== b) { const w = weights(b); cache = { b, w, m: mesh(NM, NM, (u, v) => w[cell(v)][cell(u)]) }; }
        return cache;
      };
      return {
        steps: 60, every: 80, zTop: LIFT + 0.1,
        hint: "Drag to turn it. Click a row to choose which word is asking; slide to sharpen the softmax.",
        surface: (x, y) => at(cache ? cache.b : 0).w[cell(y)][cell(x)] * LIFT,
        click(x, y) { q = cell(y); return false; },
        reset() { q = 6; },
        init: () => ({ k: 0, b: BMAX }),
        step(st) { st.k++; },
        beta(st, t) { return st.manual ? st.b : BMAX * Math.min(1, (st.k + t) / this.steps); },
        draw(st, t) {
          const { w, m } = at(this.beta(st, t)), top = w[q].indexOf(Math.max(...w[q]));
          floor(); drawMesh(m, { rows: SUB, contours: false });
          rowSlice(m, (q + 0.5) * SUB, C.yellow);
          WORDS.forEach((s, k) => {
            text(s, mid(k), -1.13, 0, k === top ? C.yellow : C.faint, "center", 13);  // the keys, along the front
            text(s, 1.08, mid(k), 0, k === q ? C.yellow : C.faint, "left", 13);        // the queries, down the side
          });
          if (slider && !st.manual) slider.value = Math.round(this.beta(st, t) / BMAX * 10);
        },
        controls(ui) { slider = ui.slider("sharpness", 0, 10, 0, v => ui.hold(st => { st.b = BMAX * v / 10; })); },
        status(st, t) { const w = at(this.beta(st, t)).w[q], top = w.indexOf(Math.max(...w)); return `“${WORDS[q]}” looks at “${WORDS[top]}” ${Math.round(w[top] * 100)}%`; },
        readout(st, t) {  // the asking word's weights in words, largest first, so they read without turning the scene
          const w = at(this.beta(st, t)).w[q];
          return `“${WORDS[q]}” → ` + w.map((v, k) => [v, k]).filter(([v]) => v >= 0.05).sort((a, b) => b[0] - a[0]).slice(0, 4).map(([v, k]) => `${WORDS[k]} ${Math.round(v * 100)}%`).join(" · ");
        },
        legend: [["the weights of the word asking", C.yellow]],
      };
    },

    // The delta rule: a fast-weight memory S (32 × 32) holds 8 keys, each with a value. Each row is one write: the
    // first 8 store every key once, then a random key comes back with a new value. Plain linear attention adds
    // v kᵀ on top, so a key's old values stay mixed in; the delta rule writes only what S gets wrong,
    // S ← S + β (v − S k) kᵀ (β = 1, unit keys), so the key now reads back exactly. The height is how far each
    // key's read-back S k is from its current value (√ of it, on one scale for both rules); a key not yet written
    // stays at 0. Keys overlap a little, as real ones do, so the delta rule's error isn't quite zero either.
    delta: () => {
      const DIM = 32, N = 8, T = 40, SUB = 6, NU = N * SUB + 1;
      let s = 11;
      const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      const nrm = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(TAU * rnd());
      const unit = () => { const v = Array.from({ length: DIM }, nrm), n = Math.hypot(...v); return v.map(c => c / n); };
      const keys = Array.from({ length: N }, unit);
      const writes = Array.from({ length: T }, (_, t) => [t < N ? t : Math.floor(rnd() * N), unit()]);
      const run = rule => {  // the error of every key after every write
        const S = Array.from({ length: DIM }, () => new Array(DIM).fill(0)), cur = new Array(N).fill(null), rows = [];
        const read = k => S.map(r => r.reduce((a, c, j) => a + c * k[j], 0));
        for (const [i, v] of writes) {
          const k = keys[i], add = rule === "delta" ? (r => v.map((c, a) => c - r[a]))(read(k)) : v;
          for (let a = 0; a < DIM; a++) for (let b = 0; b < DIM; b++) S[a][b] += add[a] * k[b];
          cur[i] = v;
          rows.push(keys.map((kk, n) => cur[n] ? Math.hypot(...read(kk).map((c, a) => c - cur[n][a])) : 0));
        }
        return rows;
      };
      const err = { delta: run("delta"), plain: run("plain") };
      const top = Math.max(...err.plain.flat());
      const cell = u => Math.min(N - 1, Math.max(0, Math.floor((u + 1) / 2 * N)));
      const mid = k => -1 + (2 * k + 1) / N;
      const meshes = Object.fromEntries(Object.entries(err).map(([r, e]) => [r, mesh(NU, T, (u, v, i, j) => Math.sqrt(e[j][cell(u)] / top))]));
      const NAME = { delta: "Delta rule", plain: "Plain linear attention" };
      let rule = "delta", btn = null;
      const avg = (r, j) => err[r][j].reduce((a, c) => a + c, 0) / Math.min(N, j + 1);
      return {
        steps: T - 1, every: 210, zTop: LIFT + 0.1,
        hint: "Drag to turn it. Switch rule to see the same writes in plain linear attention.",
        init: () => ({ row: 0 }),
        step(st) { st.row = Math.min(st.row + 1, T - 1); },
        row: (st, t) => Math.min(st.row + t, T - 1),
        draw(st, t) {
          const r = this.row(st, t), j = Math.round(r), m = meshes[rule], [i] = writes[j];
          floor();
          drawMesh(m, { glow: r, upTo: Math.max(r, 0.02), rows: 4, contours: false }); rowSlice(m, r, C.blue);
          dot(mid(i), gx(T, j), m.z[j][i * SUB + SUB / 2] * LIFT + 0.03, 4, C.yellow);
          for (let k = 0; k < N; k++) text(`k${k + 1}`, mid(k), -1.13, 0, k === i ? C.yellow : C.faint, "center", 13);
          text("write", 1.12, 0, 0, C.faint, "left");
        },
        controls(ui) {
          btn = ui.button(rule === "delta" ? "Show plain linear attention" : "Show the delta rule", () => {
            rule = rule === "delta" ? "plain" : "delta";
            btn.textContent = rule === "delta" ? "Show plain linear attention" : "Show the delta rule";
          });
        },
        status(st, t) { return `${NAME[rule]}: average error ${avg(rule, Math.round(this.row(st, t))).toFixed(2)}`; },
        readout(st, t) { const j = Math.round(this.row(st, t)); return `write ${j + 1} of ${T}, key k${writes[j][0] + 1} · average error: delta rule ${avg("delta", j).toFixed(2)}, plain ${avg("plain", j).toFixed(2)}`; },
        legend: [["the key written now", C.yellow], ["every key's error after it", C.blue]],
      };
    },

    // Ring all-reduce: P processes in a ring, each with its own gradient cut into P chunks. Each column is one chunk
    // on one process; each row is one step. The height is how much of the full sum that chunk holds (1/P to start).
    // In P − 1 steps of reduce-scatter each process passes one chunk to the next, which adds it to its own, until each
    // process holds one chunk summed over all P; in P − 1 steps of all-gather the finished chunks go round the ring
    // until every process has all of them. Each step, every process sends one chunk, 1/P of its data: 2(P − 1)/P in all.
    allreduce: () => {
      let P, T, m, rows, sent;
      const SUBV = 4, SUBU = 3;
      const build = n => {
        P = n; T = 2 * (P - 1) + 1;
        let cnt = Array.from({ length: P }, () => new Array(P).fill(1));
        rows = [cnt.map(r => r.slice())]; sent = [[]];
        for (let s = 0; s < 2 * (P - 1); s++) {
          const next = cnt.map(r => r.slice()), moves = [];
          for (let p = 0; p < P; p++) {
            const to = (p + 1) % P;
            if (s < P - 1) { const c = ((p - s) % P + P) % P; next[to][c] += cnt[p][c]; moves.push([to, c]); }
            else { const c = ((p + 1 - (s - (P - 1))) % P + P) % P; next[to][c] = P; moves.push([to, c]); }
          }
          cnt = next; rows.push(cnt.map(r => r.slice())); sent.push(moves);
        }
        const NU = P * P * SUBU + 1, NV = T * SUBV + 1;
        const col = u => Math.min(P * P - 1, Math.max(0, Math.floor((u + 1) / 2 * P * P)));
        const row = v => Math.min(T - 1, Math.max(0, Math.floor((v + 1) / 2 * T)));
        m = mesh(NU, NV, (u, v) => { const k = col(u); return rows[row(v)][Math.floor(k / P)][k % P] / P; });
      };
      build(4);
      const xOf = (p, c) => -1 + (2 * (p * P + c) + 1) / (P * P), yOf = j => -1 + (2 * j + 1) / T;
      return {
        every: 700, zTop: LIFT + 0.1,
        get steps() { return T - 1; },
        hint: "Drag to turn it. Slide to change how many processes share the ring.",
        init: () => ({ row: 0 }),
        step(st) { st.row = Math.min(st.row + 1, T - 1); },
        row: (st, t) => Math.min(st.row + t, T - 1),
        draw(st, t) {
          const r = this.row(st, t), j = Math.round(r);
          floor();
          drawMesh(m, { glow: (r + 0.5) * SUBV, upTo: Math.max((r + 1) * SUBV, 0.02), rows: SUBV, contours: false });
          rowSlice(m, (r + 0.5) * SUBV, C.blue);
          for (const [p, c] of sent[j]) dot(xOf(p, c), yOf(j), rows[j][p][c] / P * LIFT + 0.03, 3.6, C.yellow);
          for (let p = 0; p < P; p++) text(`process ${p + 1}`, -1 + (2 * p + 1) / P, -1.13, 0, C.faint, "center", P > 5 ? 11 : 13);
          text("step", 1.12, 0, 0, C.faint, "left");
        },
        controls(ui) { ui.slider("processes", 2, 8, P, v => { build(v); ui.replay(); }); },
        status(st, t) { const j = Math.round(this.row(st, t)); return j === 0 ? "each process holds its own gradient" : j < P ? `reduce-scatter, step ${j} of ${P - 1}` : `all-gather, step ${j - P + 1} of ${P - 1}`; },
        readout(st, t) { const j = Math.round(this.row(st, t)); return `${P} processes · each has sent ${(j / P).toFixed(2)} of its data so far, ${(2 * (P - 1) / P).toFixed(2)} by the end`; },
        legend: [["chunks just received", C.yellow], ["this step", C.blue]],
        view: [-0.3, 1.0],  // from higher up, so the rising steps aren't hidden behind each other
      };
    },

    // Rescaling: a decoder is trained on one day, with each of 12 channels scaled to mean 0 and spread 1. On a new
    // day the channels drift: each one's mean moves and its spread grows or shrinks. Each row is one channel, and the
    // surface is the spread of what the decoder sees from it. Rescaling uses the new day's own spikes, no labels:
    // each channel's mean and spread are estimated from the first few seconds (50 bins a second) and taken out.
    // With a fraction of a second the estimates are noisy; by a few seconds the rows line up with the trained shape
    // again. The drift and the data are made up for the picture; the idea is the one Neuro Falcon tests.
    rescale: () => {
      const N = 12, SUB = 5, NU = 64, NV = N * SUB + 1, HZ = 50, SPAN = 4.2;
      let s = 5;
      const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      const nrm = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(TAU * rnd());
      const drift = Array.from({ length: N }, () => [nrm() * 1.1, Math.exp(nrm() * 0.35)]);  // the new day's mean and spread
      const draws = drift.map(([mu, g]) => Array.from({ length: 20 * HZ }, () => mu + g * nrm()));
      const SECS = [null, 0, 0.1, 0.25, 0.5, 1, 2.5, 5, 20];  // null: the day it was trained
      const stats = sec => drift.map(([mu, g], c) => {
        if (sec === null) return [0, 1];
        if (sec === 0) return [mu, g];
        const x = draws[c].slice(0, Math.max(2, Math.round(sec * HZ))), m = x.reduce((a, b) => a + b, 0) / x.length;
        const sd = Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / (x.length - 1)) || 1;
        return [(mu - m) / sd, g / sd];
      });
      const phases = SECS.map(stats);
      const bell = (z, m, sd) => Math.exp(-((z - m) ** 2) / (2 * sd * sd)) / sd;
      const top = bell(0, 0, 1) * 1.6;
      const cell = v => Math.min(N - 1, Math.max(0, Math.floor((v + 1) / 2 * N)));
      let cache = null;
      const at = k => {
        k = Math.round(k * 50) / 50;
        if (!cache || cache.k !== k) {
          const a = Math.floor(k), b = Math.min(a + 1, phases.length - 1), f = k - a;
          const ps = phases[a].map(([m, sd], c) => [lerp(m, phases[b][c][0], f), lerp(sd, phases[b][c][1], f)]);
          cache = { k, ps, m: mesh(NU, NV, (u, v) => { const [m, sd] = ps[cell(v)]; return Math.min(1, bell(u * SPAN, m, sd) / top); }) };
        }
        return cache;
      };
      const label = k => { const sec = SECS[Math.round(k)]; return sec === null ? "the day it was trained" : sec === 0 ? "a new day, not rescaled" : `rescaled with ${sec} s of the new day`; };
      const off = ps => ps.reduce((a, [m, sd]) => a + Math.abs(m) + Math.abs(Math.log(sd)), 0) / N;
      let slider = null;
      return {
        steps: SECS.length - 1, every: 1100, zTop: LIFT + 0.1,
        hint: "Drag to turn it. Slide to rescale with more or less of the new day's data.",
        init: () => ({ k: 0 }),
        step(st) { st.k = Math.min(st.k + 1, SECS.length - 1); },
        now(st, t) { return st.manual ? st.k : Math.min(st.k + t, SECS.length - 1); },
        draw(st, t) {
          const k = this.now(st, t), { m } = at(k);
          floor();
          const ref = []; for (let i = 0; i <= 80; i++) { const u = -1 + i / 40; ref.push([u, 1.06, Math.min(1, bell(u * SPAN, 0, 1) / top) * LIFT]); }
          glowLine(ref, C.yellow, 2);  // the shape the decoder learned, standing behind the last channel
          drawMesh(m, { rows: SUB, contours: false });
          text("what the decoder sees", 0, -1.2, 0); text("channel", 1.12, 0, 0, C.faint, "left");
          if (slider && !st.manual) slider.value = Math.round(k);
        },
        controls(ui) { slider = ui.slider("seconds of the new day", 0, SECS.length - 1, 0, v => ui.hold(st => { st.k = v; })); },
        status(st, t) { return label(this.now(st, t)); },
        readout(st, t) { return `average drift from the trained shape: ${off(at(this.now(st, t)).ps).toFixed(2)}`; },
        legend: [["the shape the decoder learned", C.yellow]],
      };
    },

    // Pipeline bubble (GPipe): the model is cut into S stages, one per process, and each step's batch into M small
    // batches. Each small batch goes forward down the line, stage 1 to S, then backward up it, S to 1; a stage works
    // on one small batch per time slot, so the forward passes form a staircase and the backward passes another.
    // Each row is a time slot and each column a stage: up means that stage is working in that slot, flat means it's
    // waiting. With forward and backward taking equal time, the waiting share is (S − 1) / (M + S − 1): 4 stages
    // and 8 small batches wait 3/11, the 27% Distributed Training reports.
    pipeline: () => {
      let S, M, T, busy, m;
      const SUBU = 3, SUBV = 2;
      const build = () => {
        T = 2 * (M + S - 1);
        busy = Array.from({ length: T }, () => new Array(S).fill(null));
        for (let i = 0; i < M; i++) for (let s = 0; s < S; s++) {
          busy[s + i][s] = ["f", i];                                  // forward: batch i reaches stage s at slot s + i
          busy[M + S - 1 + (S - 1 - s) + i][s] = ["b", i];            // backward: from the last stage back to the first
        }
        const col = u => Math.min(S - 1, Math.max(0, Math.floor((u + 1) / 2 * S)));
        const row = v => Math.min(T - 1, Math.max(0, Math.floor((v + 1) / 2 * T)));
        m = mesh(S * SUBU + 1, T * SUBV + 1, (u, v) => busy[row(v)][col(u)] ? 0.55 : 0.02);
      };
      S = 4; M = 8; build();
      const xOf = s => -1 + (2 * s + 1) / S, yOf = j => -1 + (2 * j + 1) / T;
      const idle = () => (S - 1) / (M + S - 1);
      const now = (st, t) => Math.min(st.row + t, T - 1);
      return {
        every: 420, zTop: LIFT + 0.1,
        get steps() { return T - 1; },
        hint: "Drag to turn it. Slide to change the stages or how many small batches go down the line.",
        init: () => ({ row: 0 }),
        step(st) { st.row = Math.min(st.row + 1, T - 1); },
        draw(st, t) {
          const r = now(st, t), j = Math.round(r);
          floor();
          drawMesh(m, { glow: (r + 0.5) * SUBV, upTo: Math.max((r + 1) * SUBV, 0.02), rows: SUBV, contours: false });
          rowSlice(m, (r + 0.5) * SUBV, C.blue);
          for (let s = 0; s < S; s++) {
            const b = busy[j][s];
            if (b) dot(xOf(s), yOf(j), 0.55 * LIFT + 0.04, 3.6, b[0] === "f" ? C.yellow : C.green);
            text(`stage ${s + 1}`, xOf(s), -1.13, 0, C.faint, "center", S > 5 ? 11 : 13);
          }
          text("time", 1.12, 0, 0, C.faint, "left");
        },
        controls(ui) {
          ui.slider("stages", 2, 8, S, v => { S = v; build(); ui.replay(); });
          ui.slider("small batches", 1, 16, M, v => { M = v; build(); ui.replay(); });
        },
        status(st, t) {
          const j = Math.round(now(st, t)), w = busy[j].filter(Boolean).length;
          const f = busy[j].some(b => b && b[0] === "f"), b = busy[j].some(b => b && b[0] === "b");
          return `slot ${j + 1} of ${T}: ${w} of ${S} stages working${f && !b ? ", forward" : b && !f ? ", backward" : ""}`;
        },
        readout() { return `${S} stages · ${M} small batches · waiting ${(idle() * 100).toFixed(0)}% of each step`; },
        legend: [["forward", C.yellow], ["backward", C.green], ["this time slot", C.blue]],
        view: [-0.3, 1.0],
      };
    },

    // Tree search (PUCT, as in AlphaGo Zero): before a move, the engine runs simulations. Each one picks the move with
    // the highest Q(a) + c·P(a)·√N / (1 + n(a)): Q is how well that move has done so far, P the network's first guess,
    // N the simulations so far and n(a) this move's share of them. It plays the move it visited most. Here 9 candidate
    // moves have made-up priors and values: the network likes move 3 best, but move 7 wins more often. Each row adds
    // 4 simulations, 160 in all, as AlphaGo Lite runs on its full-search moves; height is each move's share of the
    // visits. A small c trusts the guess; a larger c tries more and finds move 7.
    mcts: () => {
      const K = 9, ROWS = 40, PER = 4, SUBU = 4, SUBV = 2;
      const logit = [0.2, 0.9, 1.9, 0.4, -0.3, 0.6, 1.0, -0.6, 0.1], value = [0.42, 0.50, 0.55, 0.40, 0.30, 0.47, 0.71, 0.25, 0.38];
      const ez = logit.map(Math.exp), zs = ez.reduce((a, b) => a + b, 0), prior = ez.map(x => x / zs);
      let c = 1.5, shares, m, picks, best;
      const run = () => {
        let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        const n = new Array(K).fill(0), w = new Array(K).fill(0);
        shares = []; picks = []; let N = 0;
        for (let r = 0; r < ROWS; r++) {
          const row = [];
          for (let k = 0; k < PER; k++) {
            let a = 0, top = -Infinity;
            for (let i = 0; i < K; i++) {
              const q = n[i] ? w[i] / n[i] : 0, u = q + c * prior[i] * Math.sqrt(N + 1) / (1 + n[i]);
              if (u > top) { top = u; a = i; }
            }
            n[a] += 1; w[a] += rnd() < value[a] ? 1 : 0; N += 1; row.push(a);   // a playout from here: a win or a loss
          }
          shares.push(n.map(x => x / N)); picks.push(row);
        }
        const last = shares[ROWS - 1]; best = last.indexOf(Math.max(...last));
        const col = u => Math.min(K - 1, Math.max(0, Math.floor((u + 1) / 2 * K)));
        const rowOf = v => Math.min(ROWS - 1, Math.max(0, Math.floor((v + 1) / 2 * ROWS)));
        m = mesh(K * SUBU + 1, ROWS * SUBV + 1, (u, v) => Math.min(1, Math.sqrt(shares[rowOf(v)][col(u)]) * 1.15));
      };
      run();
      const xOf = i => -1 + (2 * i + 1) / K, yOf = j => -1 + (2 * j + 1) / ROWS;
      const now = (st, t) => Math.min(st.row + t, ROWS - 1);
      return {
        steps: ROWS - 1, every: 260, zTop: LIFT + 0.1,
        hint: "Drag to turn it. Slide to trust the network's first guess more or less.",
        init: () => ({ row: 0 }),
        step(st) { st.row = Math.min(st.row + 1, ROWS - 1); },
        draw(st, t) {
          const r = now(st, t), j = Math.round(r);
          floor();
          const guess = []; for (let i = 0; i < K; i++) guess.push([xOf(i), 1.06, Math.min(1, Math.sqrt(prior[i]) * 1.15) * LIFT]);
          glowLine(guess, C.yellow, 2);   // the network's first guess, standing behind the last row
          drawMesh(m, { glow: (r + 0.5) * SUBV, upTo: Math.max((r + 1) * SUBV, 0.02), rows: SUBV, contours: false });
          rowSlice(m, (r + 0.5) * SUBV, C.blue);
          for (const a of new Set(picks[j])) dot(xOf(a), yOf(j), Math.min(1, Math.sqrt(shares[j][a]) * 1.15) * LIFT + 0.03, 3.4, C.green);
          for (let i = 0; i < K; i++) text(`${i + 1}`, xOf(i), -1.13, 0, i === best && j === ROWS - 1 ? C.ink : C.faint, "center", 13);
          text("move", 1.12, -1.13, 0, C.faint, "left"); text("simulations", 1.12, 0, 0, C.faint, "left");
        },
        controls(ui) { ui.slider("try new lines (c)", 1, 12, c * 4, v => { c = v / 4; run(); ui.replay(); }); },
        status(st, t) { const j = Math.round(now(st, t)); return j === ROWS - 1 ? `after ${ROWS * PER} simulations it plays move ${best + 1}` : `${(j + 1) * PER} simulations`; },
        readout(st, t) {
          const j = Math.round(now(st, t)), sh = shares[j], top = sh.indexOf(Math.max(...sh));
          return `c = ${c.toFixed(2)} · most visited: move ${top + 1}, ${(sh[top] * 100).toFixed(0)}% · the network's favorite: move ${prior.indexOf(Math.max(...prior)) + 1}`;
        },
        legend: [["the network's first guess", C.yellow], ["moves tried in this row", C.green], ["this row", C.blue]],
        view: [-0.3, 1.0],
      };
    },

    // Policy gradient (REINFORCE with a baseline): a Gaussian policy picks an action a in [−1, 1]; the reward has
    // a small hill at −0.5 and a taller one at 0.55. Each row is one round: 32 tries, each try's advantage
    // (its reward minus the round's average, over their spread) times ∇ log π(a) moves the policy's centre and
    // width. Tries that beat the average pull the policy toward them; the rest push it away. Heights are √ of
    // the policy's density, so the wide first rounds stay visible.
    pg: () => {
      const NV = 40, NU = 64, BATCH = 32, LR = 0.25;
      const reward = a => 0.55 * Math.exp(-((a + 0.5) ** 2) / 0.04) + Math.exp(-((a - 0.55) ** 2) / 0.025);
      const dens = (a, mu, s) => Math.exp(-((a - mu) ** 2) / (2 * s * s)) / s;
      let rounds, m, top;
      const run = () => {
        rounds = []; let mu = -0.15, ls = Math.log(0.42);
        for (let j = 0; j < NV; j++) {
          const s = Math.exp(ls), tries = Array.from({ length: BATCH }, () => Math.max(-1, Math.min(1, mu + s * gauss())));
          const r = tries.map(reward), b = r.reduce((x, y) => x + y, 0) / BATCH, sd = Math.sqrt(r.reduce((x, y) => x + (y - b) ** 2, 0) / BATCH) + 1e-6;
          rounds.push({ mu, s, tries, r, b });
          let gm = 0, gs = 0;
          tries.forEach((a, k) => { const z = (a - mu) / s, adv = (r[k] - b) / sd; gm += adv * z; gs += adv * (z * z - 1); });
          mu = Math.max(-1, Math.min(1, mu + LR * s * gm / BATCH * 2)); ls = Math.max(Math.log(0.06), ls + LR * gs / BATCH);
        }
        top = Math.max(...rounds.map(q => dens(0, 0, q.s)));
        m = mesh(NU, NV, (u, v, i, j) => Math.sqrt(dens(u, rounds[j].mu, rounds[j].s) / top), levels(6));
      };
      run();
      return {
        steps: NV - 1, every: 220, zTop: LIFT + 0.1,
        hint: "Drag to turn it. Ask for a new run to train it again from scratch.",
        init: () => ({ row: 0 }),
        step(st) { st.row = Math.min(st.row + 1, NV - 1); },
        row: (st, t) => Math.min(st.row + t, NV - 1),
        draw(st, t) {
          const r = this.row(st, t), j = Math.round(r), y = lerp(gx(NV, Math.floor(r)), gx(NV, Math.min(Math.floor(r) + 1, NV - 1)), r - Math.floor(r));
          floor();
          const back = []; for (let i = 0; i <= 120; i++) { const a = -1 + i / 60; back.push([a, 1.06, reward(a) * LIFT * 0.9]); }
          glowLine(back, C.green, 2);  // the reward, standing behind the last round
          const q = rounds[j];
          drawMesh(m, { glow: r, upTo: Math.max(r, 0.02), alpha: 0.85, rows: 4, contours: false }); rowSlice(m, r, C.blue);
          q.tries.forEach((a, k) => {  // this round's tries, standing on the reward each one got
            const z = reward(a) * LIFT * 0.9, col = q.r[k] > q.b ? C.yellow : C.red;
            line([[a, 1.06, 0], [a, 1.06, z]], col, 1, 0.3); dot(a, 1.06, z, 3.2, col, false);
          });
          const avg = q.b * LIFT * 0.9; line([[-1, 1.06, avg], [1, 1.06, avg]], C.ink, 1.2, 0.5, [4, 5]);  // the round's average: the line between pull and push
          text("action", 0, -1.2, 0); text("round", 1.12, 0, 0, C.faint, "left"); text("reward", -1.05, 1.06, 0.6, C.green, "right");
        },
        controls(ui) { ui.button("New run", () => { run(); ui.replay(); }); },
        status(st, t) { return `average reward ${rounds[Math.round(this.row(st, t))].b.toFixed(2)}`; },
        legend: [["tries that beat the average", C.yellow], ["tries that fell short", C.red], ["the reward", C.green], ["this round's average", C.ink]],
      };
    },

    walk: () => {
      const NV = 40, NU = 56, T0 = 0.1, sig = t => 0.42 * Math.sqrt(t);
      const tAt = j => T0 + (1 - T0) * j / (NV - 1);
      const pdf = (x, t) => Math.exp(-x * x / (2 * sig(t) ** 2)) / sig(t);
      const top = pdf(0, T0);
      const m = mesh(NU, NV, (u, v, i, j) => pdf(u, tAt(j)) / top, levels(6));
      // each walk starts with the same spread as the first row, then takes independent steps
      let walks;
      const newWalks = () => { walks = Array.from({ length: 26 }, () => { const p = [gauss() * sig(T0)]; for (let j = 1; j < NV; j++) p.push(p.at(-1) + gauss() * Math.sqrt(sig(tAt(j)) ** 2 - sig(tAt(j - 1)) ** 2)); return p; }); };
      newWalks();
      const cl = x => Math.max(-1, Math.min(1, x));
      return {
        steps: NV - 1, every: 170, zTop: LIFT + 0.08,
        hint: "Drag to turn it. Ask for new walks to see the same bell again.",
        init: () => ({ row: 0 }),
        step(st) { st.row = Math.min(st.row + 1, NV - 1); },
        draw(st, t) {
          const r = Math.min(st.row + t, NV - 1), j0 = Math.floor(r), j1 = Math.min(j0 + 1, NV - 1), f = r - j0, y = lerp(gx(NV, j0), gx(NV, j1), f);
          floor(); floorContours(m, 0.35);
          for (const sign of [1, -1]) { const pts = []; for (let j = 0; j < NV; j++) pts.push([sign * 2 * sig(tAt(j)), gx(NV, j), 0.003]); line(pts.filter(([x]) => Math.abs(x) <= 1), C.yellow, 1.8, 0.85); }
          const now = walks.map(p => cl(lerp(p[j0], p[j1], f)));
          walks.forEach((p, k) => {
            const pts = p.slice(0, j0 + 1).map((x, j) => [cl(x), gx(NV, j), 0.004]); pts.push([now[k], y, 0.004]);
            line(pts, C.blue, 1.4, 0.6);
            dot(now[k], y, 0.006, 2.4, C.blue, false);
          });
          drawMesh(m, { glow: r, alpha: 0.82, rows: 3, contours: false }); rowSlice(m, r, C.yellow);  // a little see-through, so the walks show beneath
          const tr = lerp(tAt(j0), tAt(j1), f);
          for (const x of now) dot(x, y, pdf(x, tr) / top * LIFT + 0.02, 3.2, C.blue, false);  // where each walk is now, riding on the bell
          text("position", 0, -1.2, 0); text("time", 1.12, 0, 0, C.faint, "left");
          text("±2√t", 2 * sig(1) + 0.05, 1.08, 0, C.yellow, "left");
        },
        controls(ui) { ui.button("New walks", () => { newWalks(); ui.replay(); }); },
        legend: [["coin-flip walks", C.blue], ["the bell they spread into", C.yellow]],
        view: [2.55, 0.72],  // the narrow bell at the back, spreading toward you
      };
    },

    // Diffusion: data (three narrow bumps) blurred into noise, then run backwards. The front row is pure noise and
    // the back row is the data; in between, x = αx₀ + √(1 − α²)·σε for α from 0 to 1. The surface is the density at
    // each α (√ of it, so the low noise row shows). The dots start as noise and follow the probability-flow ODE,
    // using the exact score of this mixture, which is what a perfectly trained model would learn; they end on the
    // bumps, in the right proportions.
    diffusion: () => {
      const NV = 40, NU = 72, SN = 0.42, MU = [-0.55, 0.08, 0.6], WT = [0.3, 0.4, 0.3], SG = [0.07, 0.06, 0.08], SUBS = 10;
      const vk = (k, a) => a * a * SG[k] ** 2 + (1 - a * a) * SN * SN;
      const dens = (x, a) => MU.reduce((s, mu, k) => s + WT[k] * Math.exp(-((x - a * mu) ** 2) / (2 * vk(k, a))) / Math.sqrt(vk(k, a)), 0);
      const vel = (x, a) => {  // E[dx/dα | x]: each bump's share of x, times where that bump would carry it
        const p = MU.map((mu, k) => WT[k] * Math.exp(-((x - a * mu) ** 2) / (2 * vk(k, a))) / Math.sqrt(vk(k, a))), z = p.reduce((s, c) => s + c, 0) || 1;
        return MU.reduce((s, mu, k) => s + p[k] / z * (mu + a * (SG[k] ** 2 - SN * SN) / vk(k, a) * (x - a * mu)), 0);
      };
      let top = 0; for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) top = Math.max(top, dens(gx(NU, i), j / (NV - 1)));
      const m = mesh(NU, NV, (u, v, i, j) => Math.sqrt(dens(u, j / (NV - 1)) / top), levels(6));
      let paths;
      const newNoise = () => {
        paths = Array.from({ length: 30 }, () => {
          let x = gauss() * SN; const p = [x];
          for (let j = 1; j < NV; j++) { for (let s = 0; s < SUBS; s++) { const a = (j - 1 + s / SUBS) / (NV - 1); x += vel(x, a) / (NV - 1) / SUBS; } p.push(x); }
          return p;
        });
      };
      newNoise();
      const cl = x => Math.max(-1, Math.min(1, x));
      return {
        steps: NV - 1, every: 150, zTop: LIFT + 0.08,
        hint: "Drag to turn it. Ask for new noise to watch it find the data again.",
        init: () => ({ row: 0 }),
        step(st) { st.row = Math.min(st.row + 1, NV - 1); },
        row: (st, t) => Math.min(st.row + t, NV - 1),
        draw(st, t) {
          const r = this.row(st, t), j0 = Math.floor(r), j1 = Math.min(j0 + 1, NV - 1), f = r - j0, y = lerp(gx(NV, j0), gx(NV, j1), f), a = r / (NV - 1);
          floor(); floorContours(m, 0.35);
          const now = paths.map(p => cl(lerp(p[j0], p[j1], f)));
          paths.forEach((p, k) => { const pts = p.slice(0, j0 + 1).map((x, j) => [cl(x), gx(NV, j), 0.004]); pts.push([now[k], y, 0.004]); line(pts, C.blue, 1.3, 0.6); });
          drawMesh(m, { glow: r, alpha: 0.82, rows: 3, contours: false }); rowSlice(m, r, C.yellow);
          for (const x of now) dot(x, y, Math.sqrt(dens(x, a) / top) * LIFT + 0.02, 3.2, C.blue, false);
          text("x", 0, -1.2, 0); text("noise", 1.1, -1, 0, C.faint, "left"); text("data", 1.1, 1, 0, C.faint, "left");
        },
        controls(ui) { ui.button("New noise", () => { newNoise(); ui.replay(); }); },
        status(st, t) { return `noise left ${Math.round(Math.sqrt(1 - (this.row(st, t) / (NV - 1)) ** 2) * 100)}%`; },
        legend: [["noise flowing back into data", C.blue], ["the density at this step", C.yellow]],
      };
    },

    // Control barrier functions: a robot heads for a goal past a round obstacle. h(x) = |x − c|² − r² is the safety
    // margin, positive outside. The nominal controller drives straight at the goal; the safety filter changes it as
    // little as it can so that dh/dt ≥ −γh, which lets the robot near the edge only as fast as the margin shrinks,
    // so h never goes below 0. The surface is level ground that drops in a cliff to the edge (flat inside the obstacle); the red ball has no filter.
    cbf: () => {
      const C0 = [0.08, -0.02], RO = 0.34, GOAL = [0.72, 0.58], DT = 0.03, home = [-0.78, -0.62];
      const h = ([x, y]) => (x - C0[0]) ** 2 + (y - C0[1]) ** 2 - RO * RO;
      const zf = (x, y) => { const v = h([x, y]); return v > 0 ? (1 - Math.exp(-v / 0.12)) * 0.75 * LIFT : 0; };  // level ground, then a cliff down to the edge
      const m = mesh(60, 60, (x, y) => zf(x, y) / LIFT, levels(7));
      let start = home, gamma = 3;
      const nominal = p => { let u = [2.2 * (GOAL[0] - p[0]), 2.2 * (GOAL[1] - p[1])]; const n = Math.hypot(...u); return n > 1 ? u.map(v => v / n) : u; };
      const safe = p => {  // the smallest change to the nominal command that keeps dh/dt ≥ −γh (one constraint, so in closed form)
        const u = nominal(p), g = [2 * (p[0] - C0[0]), 2 * (p[1] - C0[1])], c = g[0] * u[0] + g[1] * u[1] + gamma * h(p);
        if (c >= 0) return u;
        const l = -c / (g[0] ** 2 + g[1] ** 2); return [u[0] + l * g[0], u[1] + l * g[1]];
      };
      const ring = z => { const pts = []; for (let k = 0; k <= 96; k++) { const a = k / 96 * TAU; pts.push([C0[0] + RO * Math.cos(a), C0[1] + RO * Math.sin(a), z]); } return pts; };
      return {
        steps: 140, every: 45, zTop: LIFT + 0.1,
        hint: "Drag to turn it. Click the ground to start both robots there; slide to let it rush the edge more or less.",
        surface: zf,
        click(x, y) { if (h([x, y]) <= 0.01) return false; start = [x, y]; return true; },
        reset() { start = home; },
        init: () => ({ blue: [start], red: [start] }),
        step(st) {
          const b = st.blue.at(-1), u = safe(b); st.blue.push([b[0] + DT * u[0], b[1] + DT * u[1]]);
          const r = st.red.at(-1), v = nominal(r); st.red.push([r[0] + DT * v[0], r[1] + DT * v[1]]);
        },
        draw(st, t) {
          floor(); floorContours(m, 0.35);
          glowLine(ring(0.004), C.yellow, 2);
          drawMesh(m);
          const glide = p => p.length < 2 ? p : [...p.slice(0, -1), [lerp(p.at(-2)[0], p.at(-1)[0], t), lerp(p.at(-2)[1], p.at(-1)[1], t)]];
          const a = glide(st.blue), b = glide(st.red);
          glowLine(b.map(([x, y]) => [x, y, zf(x, y) + 0.012]), C.red, 2.2);
          glowLine(a.map(([x, y]) => [x, y, zf(x, y) + 0.012]), C.blue, 2.6);
          const zg = zf(...GOAL); line([[GOAL[0], GOAL[1], zg], [GOAL[0], GOAL[1], zg + 0.28]], C.green, 1.6, 0.9); dot(GOAL[0], GOAL[1], zg + 0.28, 4.5, C.green);
          const [rx, ry] = b.at(-1), [bx, by] = a.at(-1);
          dot(rx, ry, zf(rx, ry) + 0.04, 6.5, C.red); dot(bx, by, zf(bx, by) + 0.04, 7, C.blue);
        },
        controls(ui) {
          ui.slider("rushing the edge", 1, 10, gamma, v => { gamma = v; ui.replay(); });
        },
        status(st, t) { const p = st.blue.at(-1); return `safety margin h = ${Math.max(0, h(p)).toFixed(2)}`; },
        legend: [["with the safety filter", C.blue], ["without it", C.red], ["the edge, h = 0", C.yellow], ["the goal", C.green]],
      };
    },

    // Markov chains: six states, fixed odds of moving between them (each row of P sums to 1). The chain starts
    // surely in one state; each row is the next step, p ← pP. Whatever the start, the rows settle into the same
    // shape, the stationary distribution π = πP (dashed). Heights are √ of the chance, so small ones show.
    markov: () => {
      const P = [
        [0.2, 0.5, 0, 0, 0, 0.3],
        [0.1, 0.2, 0.6, 0, 0, 0.1],
        [0, 0.1, 0.3, 0.6, 0, 0],
        [0, 0, 0.2, 0.2, 0.6, 0],
        [0.4, 0, 0, 0.1, 0.3, 0.2],
        [0.5, 0.1, 0, 0, 0.1, 0.3],
      ], K = 6, NV = 20, SUB = 8, NU = K * SUB + 1;
      const next = p => p.map((_, j) => p.reduce((s, q, i) => s + q * P[i][j], 0));
      let pi = new Array(K).fill(1 / K); for (let k = 0; k < 500; k++) pi = next(pi);
      const cell = u => Math.min(K - 1, Math.max(0, Math.floor((u + 1) / 2 * K)));
      let from = 0, rows, m;
      const build = () => {
        rows = [Array.from({ length: K }, (_, k) => k === from ? 1 : 0)];
        for (let j = 1; j < NV; j++) rows.push(next(rows.at(-1)));
        m = mesh(NU, NV, (u, v, i, j) => Math.sqrt(rows[j][cell(u)]));
      };
      build();
      const tv = p => p.reduce((s, q, k) => s + Math.abs(q - pi[k]), 0) / 2;
      return {
        steps: NV - 1, every: 300, zTop: LIFT + 0.08,
        hint: "Drag to turn it. Click a column to start the chain there instead.",
        surface: (x, y) => Math.sqrt(rows[Math.round((y + 1) / 2 * (NV - 1))][cell(x)]) * LIFT,
        click(x) { from = cell(x); build(); return true; },
        reset() { from = 0; build(); },
        init: () => ({ row: 0 }),
        step(st) { st.row = Math.min(st.row + 1, NV - 1); },
        row: (st, t) => Math.min(st.row + t, NV - 1),
        draw(st, t) {
          const r = this.row(st, t), y = lerp(gx(NV, Math.floor(r)), gx(NV, Math.min(Math.floor(r) + 1, NV - 1)), r - Math.floor(r));
          floor(); drawMesh(m, { glow: r, upTo: Math.max(r, 0.02), rows: 1, contours: false }); rowSlice(m, r, C.yellow);
          rows[Math.round(r)].forEach((p, k) => { if (p > 0.004) dot(-1 + (2 * k + 1) / K, y, Math.sqrt(p) * LIFT + 0.03, 2.5 + 9 * p, C.yellow); });
          const steps = []; pi.forEach((q, k) => { const z = Math.sqrt(q) * LIFT + 0.01; steps.push([-1 + 2 * k / K, y, z], [-1 + 2 * (k + 1) / K, y, z]); });
          line(steps, C.ink, 1.6, 0.8, [5, 5]);
          for (let k = 0; k < K; k++) text(String(k + 1), -1 + (2 * k + 1) / K, -1.12, 0, k === from ? C.yellow : C.faint);
          text("state", 0, -1.25, 0); text("time", 1.12, 0, 0, C.faint, "left");
        },
        status(st, t) { return `${Math.round(tv(rows[Math.round(this.row(st, t))]) * 100)}% away from where it settles`; },
        legend: [["where the chain could be now", C.yellow], ["where it settles, from any start", C.ink]],
      };
    },

    // Fourier: a square wave as a stack of spinning circles. Row n adds the nth circle, (4/π) sin(kθ)/k for
    // k = 1, 3, 5, …; the bumps flatten and the edges sharpen, with a small overshoot at each jump that never
    // goes away (Gibbs). The inset spins the circles for the row in front, and their tip draws the wave.
    fourier: () => {
      const N = 10, NU = 161, SPIN = 48;  // SPIN steps per turn; each row gets one turn
      const sum = (n, th) => { let s = 0; for (let q = 0; q < n; q++) { const k = 2 * q + 1; s += Math.sin(k * th) / k; } return s * 4 / Math.PI; };
      const hOf = s => 0.5 + 0.38 * s;
      const m = mesh(NU, N, (u, v, i, j) => hOf(sum(j + 1, Math.PI * u)));
      const wrap = s => ((s + 1) % 2 + 2) % 2 - 1;
      const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
      let slider = null;
      return {
        steps: (N + 1) * SPIN, every: 30, zTop: LIFT + 0.08, inset: true,
        hint: "Drag to turn it. Slide to choose how many circles are added.",
        init: () => ({ s: 0, row: 0 }),
        step(st) { st.s++; },
        row(st, t) {  // holds each row for most of its turn, then glides to the next
          if (st.manual) return st.row;
          const s = (st.s + t) / SPIN, k = Math.floor(s);
          return Math.min(N - 1, k + ease((s - k - 0.8) / 0.2));
        },
        angle: (st, t) => (st.manual ? 0.6 : st.s + t) / SPIN * TAU,
        draw(st, t) {
          const r = this.row(st, t), n = Math.round(r) + 1, th = this.angle(st, t), y = lerp(gx(N, Math.floor(r)), gx(N, Math.min(Math.floor(r) + 1, N - 1)), r - Math.floor(r));
          floor(); drawMesh(m, { glow: r, rows: 1, contours: false }); rowSlice(m, r, C.yellow);
          const lo = hOf(-1) * LIFT, hi = hOf(1) * LIFT;
          line([[-1, y, lo], [0, y, lo], [0, y, hi], [1, y, hi]], C.ink, 1.4, 0.55, [5, 5]);  // the square wave it's heading for
          const x = wrap(th / Math.PI);
          dot(x, y, hOf(sum(n, th)) * LIFT + 0.03, 6, C.yellow);
          text("1 circle", 1.1, -1, 0, C.faint, "left"); text(`${N} circles`, 1.1, 1, 0, C.faint, "left");
          if (slider && !st.manual) slider.value = n;
          inset((x0, y0, w, h) => {
            const a = h / 2 / 1.25, cy = y0 + h / 2, wx = x0 + 84;
            let px = x0 + 34, py = cy;
            g.lineWidth = 1;
            for (let q = 0; q < n; q++) {
              const k = 2 * q + 1, rr = a * 4 / Math.PI / k, nx = px + rr * Math.cos(k * th), ny = py - rr * Math.sin(k * th);
              g.strokeStyle = "rgba(243,237,225,0.28)"; g.beginPath(); g.arc(px, py, rr, 0, TAU); g.stroke();
              g.strokeStyle = C.blue; g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke();
              px = nx; py = ny;
            }
            g.setLineDash([3, 4]); g.strokeStyle = C.faint; g.beginPath(); g.moveTo(px, py); g.lineTo(wx, py); g.stroke(); g.setLineDash([]);
            g.strokeStyle = C.yellow; g.lineWidth = 2; g.beginPath();
            for (let i = 0; i <= 140; i++) { const u = i / 140; g[i ? "lineTo" : "moveTo"](wx + u * (x0 + w - wx), cy - a * sum(n, th - u * TAU)); }
            g.stroke();
            g.fillStyle = C.yellow; g.beginPath(); g.arc(px, py, 3, 0, TAU); g.fill();
          });
        },
        controls(ui) { slider = ui.slider("circles", 1, N, 1, v => ui.hold(st => { st.row = v - 1; })); },
        status(st, t) { const n = Math.round(this.row(st, t)) + 1; return `${n} circle${n > 1 ? "s" : ""}`; },
        legend: [["the circles added so far", C.yellow], ["the square wave they build", C.ink]],
      };
    },

    // The Mandelbrot set: the points c for which z ← z² + c, from z = 0, never runs off to infinity. Outside it the
    // height is how long z takes to escape (smoothed, blurred lightly and on a log scale), so the set is a still,
    // flat lake and its edge a ridge of slow escapes. The view dives toward the seahorse valley; the surface is
    // rebuilt each step, with more iterations the deeper it goes.
    mandel: () => {
      const NM = 73, HOME = [-0.7436, 0.1318], C0 = [-0.6, 0], HW0 = 1.35, SHRINK = 0.965;
      let target = HOME;
      const land = (cx, cy, hw) => {
        const it = Math.round(60 + 40 * Math.log2(HW0 / hw)), raw = [];
        let mx = 1;
        for (let j = 0; j < NM; j++) { raw.push([]); for (let i = 0; i < NM; i++) {
          const ca = cx + gx(NM, i) * hw, cb = cy + gx(NM, j) * hw;
          let x = 0, y = 0, n = 0;
          while (n < it && x * x + y * y < 256) { const t = x * x - y * y + ca; y = 2 * x * y + cb; x = t; n++; }
          const v = n >= it ? -1 : n + 1 - Math.log2(Math.log2(x * x + y * y) / 2);
          raw[j].push(v); if (v > mx) mx = v;
        } }
        const at = (i, j) => raw[Math.min(NM - 1, Math.max(0, j))][Math.min(NM - 1, Math.max(0, i))];
        const soft = (i, j) => {  // a light 3×3 blur over the escaping points only; the lake stays flat
          let s = 0, w = 0;
          for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const v = at(i + di, j + dj), k = (di ? 1 : 2) * (dj ? 1 : 2); if (v >= 0) { s += k * v; w += k; } }
          return s / w;
        };
        return mesh(NM, NM, (u, v, i, j) => raw[j][i] < 0 ? 0 : 0.9 * Math.log1p(soft(i, j)) / Math.log1p(mx));
      };
      const viewAt = k => { const hw = HW0 * SHRINK ** k, f = hw / HW0; return [target[0] + (C0[0] - target[0]) * f, target[1] + (C0[1] - target[1]) * f, hw]; };
      let cache = null;
      const at = k => { if (!cache || cache.k !== k || cache.target !== target) cache = { k, target, m: land(...viewAt(k)) }; return cache.m; };
      return {
        steps: 100, every: 90, zTop: LIFT + 0.08,
        hint: "Drag to turn it. Click anywhere to dive toward that point instead.",
        surface: (x, y) => { const m = at(cache ? cache.k : 0), i = Math.round((x + 1) / 2 * (NM - 1)), j = Math.round((y + 1) / 2 * (NM - 1)); return m.z[j][i] * LIFT; },
        click(x, y) { const [cx, cy, hw] = viewAt(cache ? cache.k : 0); target = [cx + x * hw, cy + y * hw]; return true; },
        reset() { target = HOME; },
        init: () => ({ k: 0 }),
        step(st) { st.k++; },
        draw(st) { floor(); drawMesh(at(st.k), { contours: false }); },
        status(st) { return `zoom ×${Math.round(1 / SHRINK ** st.k)}`; },
        legend: [["the set: never escapes", "#2c4bd6"], ["its edge: slow to escape", C.yellow]],
      };
    },

    // Navier–Stokes in 2D, in its vorticity form: ∂ω/∂t + u·∇ω = ν∇²ω, with u found from ω through a stream
    // function (∇²ψ = −ω, u = ∂ψ/∂y, v = −∂ψ/∂x) on a periodic square. A band of fluid moves right through fluid
    // moving left; each edge is a thin sheet of spin, and a slight wobble grows until the sheets curl into
    // vortices (Kelvin–Helmholtz). The surface's height is the spin: up turns one way, down the other.
    navier: () => {
      const N = 64, h = 2 / N, U = 1, DEL = 0.07, NU_ = 0.0004, DT = 0.018, WMAX = U / DEL, NM = 65;  // NM: one surface point per grid point (65 closes the loop), so the two never beat against each other
      const idx = (i, j) => ((j & 63) << 6) | (i & 63);  // wraps round the periodic square (N = 64: a mask, not %)
      const at = (f, x, y) => {  // bilinear, periodic, x and y in [-1, 1)
        const fx = (x + 1) / h, fy = (y + 1) / h, i = Math.floor(fx), j = Math.floor(fy), a = fx - i, b = fy - j;
        return (1 - b) * ((1 - a) * f[idx(i, j)] + a * f[idx(i + 1, j)]) + b * ((1 - a) * f[idx(i, j + 1)] + a * f[idx(i + 1, j + 1)]);
      };
      const sech2 = s => { const c = Math.cosh(s); return 1 / (c * c); };
      const NN = N * N, RT = new Int32Array(NN), LT = new Int32Array(NN), UP = new Int32Array(NN), DN = new Int32Array(NN);
      for (let k = 0; k < NN; k++) { const i = k & 63, j = k >> 6; RT[k] = idx(i + 1, j); LT[k] = idx(i - 1, j); UP[k] = idx(i, j + 1); DN[k] = idx(i, j - 1); }
      const grid = () => new Float64Array(NN);
      const solve = (st, iters) => {  // ∇²ψ = −ω by over-relaxation, warm-started from the last step's ψ
        const w = st.w, psi = st.psi, u = st.u, v = st.v, hh = h * h, h2 = 2 * h;
        let mean = 0; for (let k = 0; k < NN; k++) mean += w[k]; mean /= NN;
        for (let it = 0; it < iters; it++) for (let k = 0; k < NN; k++) {
          psi[k] += 1.85 * ((psi[RT[k]] + psi[LT[k]] + psi[UP[k]] + psi[DN[k]] + hh * (w[k] - mean)) / 4 - psi[k]);
        }
        for (let k = 0; k < NN; k++) { u[k] = (psi[UP[k]] - psi[DN[k]]) / h2; v[k] = -(psi[RT[k]] - psi[LT[k]]) / h2; }
      };
      const wrap = s => ((s + 1) % 2 + 2) % 2 - 1;
      const soft = f => { const o = grid(); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) o[idx(i, j)] = (4 * f[idx(i, j)] + 2 * (f[idx(i + 1, j)] + f[idx(i - 1, j)] + f[idx(i, j + 1)] + f[idx(i, j - 1)]) + f[idx(i + 1, j + 1)] + f[idx(i - 1, j + 1)] + f[idx(i + 1, j - 1)] + f[idx(i - 1, j - 1)]) / 16; return o; };  // drawn smoothed: grid-scale ripples would show as a sawtooth
      let live = null;
      const stir = (st, x, y, s) => { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const dx = wrap(-1 + i * h - x), dy = wrap(-1 + j * h - y); st.w[idx(i, j)] += s * 0.8 * WMAX * Math.exp(-(dx * dx + dy * dy) / 0.012); } solve(st, 60); };
      let sign = 1;
      return {
        steps: 420, every: 40, zTop: LIFT + 0.1,
        hint: "Drag to turn it. Click the fluid to stir it.",
        surface: (x, y) => (live ? Math.min(1, Math.max(0, 0.5 + 0.5 * at(live.show, x, y) / (live.peak * 1.15))) : 0.5) * LIFT,
        click(x, y) { if (live) { stir(live, x, y, sign); sign = -sign; live.show = soft(live.w); let mx = 0; for (const q of live.w) mx = Math.max(mx, Math.abs(q)); live.peak = mx; } return false; },
        reset() { sign = 1; },
        init() {
          const st = { w: grid(), psi: grid(), u: grid(), v: grid(), show: null, peak: WMAX, mesh: null, meshOf: null, dye: [] };
          for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
            const x = -1 + i * h, y = -1 + j * h, wob = 0.035 * Math.sin(2 * Math.PI * x) + 0.012 * Math.sin(Math.PI * x);
            // the band −0.5 < y < 0.5 moves right, the rest left: ω = −∂u/∂y is a sheet of spin at each edge
            st.w[idx(i, j)] = WMAX * (sech2((y - 0.5 - wob) / DEL) - sech2((y + 0.5 + wob) / DEL));
          }
          solve(st, 500);
          for (const y0 of [-0.5, 0.5]) for (let k = 0; k < 120; k++) st.dye.push([-1 + 2 * k / 120, y0]);
          st.show = soft(st.w); live = st; return st;
        },
        step(st) {
          const w = st.w, u = st.u, v = st.v, fwd = grid(), back = grid(), next = grid(), hh = h * h;
          const carry = (f, out, dir) => { for (let k = 0; k < NN; k++) out[k] = at(f, wrap(-1 + (k & 63) * h - dir * DT * u[k]), wrap(-1 + (k >> 6) * h - dir * DT * v[k])); };
          carry(w, fwd, 1); carry(fwd, back, -1);  // carried by the flow, then back again: the round trip's error is taken off
          for (let k = 0; k < NN; k++) {
            const fi = Math.floor((wrap(-1 + (k & 63) * h - DT * u[k]) + 1) / h), fj = Math.floor((wrap(-1 + (k >> 6) * h - DT * v[k]) + 1) / h);
            const n0 = w[idx(fi, fj)], n1 = w[idx(fi + 1, fj)], n2 = w[idx(fi, fj + 1)], n3 = w[idx(fi + 1, fj + 1)];
            const sharp = Math.min(Math.max(fwd[k] + (w[k] - back[k]) / 2, Math.min(n0, n1, n2, n3)), Math.max(n0, n1, n2, n3));
            next[k] = sharp + DT * NU_ * (w[RT[k]] + w[LT[k]] + w[UP[k]] + w[DN[k]] - 4 * w[k]) / hh;  // then spread a little by viscosity
          }
          st.w = next; solve(st, 14); st.show = soft(next);
          let mx = 0; for (const q of next) mx = Math.max(mx, Math.abs(q));
          st.peak = mx;
          for (const d of st.dye) { d[0] = wrap(d[0] + DT * at(u, d[0], d[1])); d[1] = wrap(d[1] + DT * at(v, d[0], d[1])); }
        },
        draw(st) {
          // the surface is rebuilt only when the fluid moves on (25 times a second), not every frame
          const top = st.peak * 1.15;  // heights scale to the strongest spin now, so merging vortices stay lively
          const zAt = (x, y) => Math.min(1, Math.max(0, 0.5 + 0.5 * at(st.show, x, y) / top));
          if (st.meshOf !== st.show) { st.mesh = mesh(NM, NM, zAt, [0.18, 0.32, 0.68, 0.82]); st.meshOf = st.show; }
          floor(); floorContours(st.mesh, 0.45); drawMesh(st.mesh);
          for (const [x, y] of st.dye) dot(x, y, zAt(x, y) * LIFT + 0.02, 1.9, C.ink, false);
        },
        legend: [["spinning one way", C.yellow], ["the other way", C.blue], ["dye carried by the flow", C.ink]],
      };
    },
  };

  // ---------------------------------------------------------------- tabs, controls, dragging and the loop
  const built = {};
  const sceneFor = n => built[n] ??= scenes[n]();
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  // The ideas come in groups; only the group of the idea on show is open
  const openers = [...root.querySelectorAll(".math3d-groups button")];
  const groupOf = b => document.getElementById(b.getAttribute("aria-controls"));
  const openGroup = tab => openers.forEach(b => {
    const on = groupOf(b).contains(tab);
    b.setAttribute("aria-expanded", on); groupOf(b).hidden = !on;
  });
  const caption = root.querySelector(".math3d-caption");
  const hint = root.querySelector(".math3d-hint");
  const bar = document.createElement("div");
  bar.className = "math3d-controls";
  canvas.after(bar);
  // On a narrow canvas there's no room to draw the legend, so it sits under the scene as text instead
  const key = document.createElement("ul");
  key.className = "math3d-key";
  canvas.after(key);
  const readout = document.createElement("p");  // a line of numbers under the scene, for scenes that give one
  readout.className = "math3d-readout";
  key.after(readout);
  const items = Object.fromEntries([...list.querySelectorAll("li[data-scene]")].map(li => [li.dataset.scene, li]));
  let name = tabs[0].dataset.scene, scene = sceneFor(name), state, stepsDone, acc = 0, last = 0, onScreen = false, paused = false, pauseBtn = null;
  const restart = done => {
    state = scene.init(); stepsDone = 0; acc = 0;
    if (reduce || done) while (stepsDone < scene.steps) { scene.step(state); stepsDone++; }
  };
  const setPaused = p => { paused = p; if (pauseBtn) { pauseBtn.textContent = p ? "Play" : "Pause"; pauseBtn.setAttribute("aria-pressed", p); } };
  const ui = {
    button(label, fn, cls) {
      const b = document.createElement("button"); b.type = "button"; b.textContent = label; if (cls) b.className = cls;
      b.addEventListener("click", () => { fn(); paint(); }); bar.appendChild(b); return b;
    },
    slider(label, min, max, value, fn) {
      const l = document.createElement("label"), s = document.createElement("input");
      s.type = "range"; s.min = min; s.max = max; s.step = 1; s.value = value;
      s.addEventListener("input", () => { fn(+s.value); paint(); });
      l.append(label, s); bar.appendChild(l); return s;
    },
    hold(change) { state.manual = true; stepsDone = scene.steps; change(state); },  // the reader takes over: stop playing on its own
    replay() { restart(); setPaused(false); },
  };
  const choose = (tab, focus, rest) => {
    tabs.forEach(t => { const on = t === tab; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
    openGroup(tab);
    name = tab.dataset.scene; scene = sceneFor(name); restart(rest);
    zTop = scene.zTop || LIFT + 0.1;
    const v = scene.view || [-0.75, 0.55];
    if (reduce || !W || !onScreen) { [yaw, pitch] = v; goal = null; } else goal = v;
    fit();
    const li = items[name];
    if (li) { caption.innerHTML = li.innerHTML; canvas.setAttribute("aria-label", li.dataset.alt || li.textContent); }
    hint.textContent = scene.hint || "Drag to turn it.";
    key.replaceChildren(...scene.legend.map(([s, col]) => { const li = document.createElement("li"); li.style.setProperty("--key", col); li.textContent = s; return li; }));
    bar.replaceChildren();
    scene.controls?.(ui);
    const spacer = document.createElement("span"); spacer.className = "spacer"; bar.appendChild(spacer);
    pauseBtn = reduce ? null : ui.button("Pause", () => {
      if (paused && stepsDone >= scene.steps) restart();  // played out: Play starts it over
      setPaused(!paused);
    }, "quiet");
    setPaused(!!rest);
    ui.button("Replay", () => { scene.reset?.(); ui.replay(); }, "quiet");
    if (focus) tab.focus();
    paint();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => { choose(tab); history.replaceState(null, "", `#math-${tab.dataset.scene}`); });
    tab.addEventListener("keydown", e => {
      const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); choose(tabs[(i + k + tabs.length) % tabs.length], true); }
    });
  });

  openers.forEach(b => b.addEventListener("click", () => {
    if (b.getAttribute("aria-expanded") === "false") groupOf(b).querySelector('[role="tab"]').click();  // its first idea
  }));

  // A click (not a drag) on the scene hands the nearest point of the surface to the scene, if it wants one
  const pick = (sx, sy) => {
    let best = null, bd = Infinity;
    for (let i = 0; i <= 48; i++) for (let j = 0; j <= 48; j++) {
      const x = -1 + i / 24, y = -1 + j / 24, [px, py, depth] = P(x, y, scene.surface ? scene.surface(x, y) : 0);
      const d = Math.hypot(px - sx, py - sy);
      if (d > 40) continue;
      const score = d + Math.max(0, depth) * 8;  // nearer the camera wins, so a click lands on the side you see
      if (score < bd) { bd = score; best = [x, y]; }
    }
    if (best && scene.click(...best)) { restart(); setPaused(false); paint(); }
  };
  let drag = null;
  canvas.addEventListener("pointerdown", e => { drag = [e.clientX, e.clientY, yaw, pitch]; goal = null; canvas.setPointerCapture(e.pointerId); canvas.classList.add("grabbing"); });
  canvas.addEventListener("pointermove", e => {
    if (!drag) return;
    yaw = drag[2] - (e.clientX - drag[0]) * 0.008;
    pitch = Math.min(1.25, Math.max(0.12, drag[3] + (e.clientY - drag[1]) * 0.005));
    fit();
    if (reduce || !onScreen) paint();
  });
  const end = e => {
    if (drag && scene.click && Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) < 6) {
      const r = canvas.getBoundingClientRect(); pick(e.clientX - r.left, e.clientY - r.top);
    }
    drag = null; canvas.classList.remove("grabbing");
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", () => { drag = null; canvas.classList.remove("grabbing"); });

  const size = () => {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    key.hidden = W >= 480;
    fit();
  };
  function paint() {
    if (!W) return;
    const t = stepsDone < scene.steps ? Math.min(acc / scene.every, 1) : 1;
    const bg = g.createRadialGradient(W / 2, H * 0.5, 0, W / 2, H * 0.5, Math.max(W, H) * 0.75);
    bg.addColorStop(0, "#151a2b"); bg.addColorStop(1, C.bg);
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    scene.draw(state, t);
    const line = scene.readout ? scene.readout(state, t) : "";
    if (readout.textContent !== line) readout.textContent = line;
    readout.hidden = !line;
    if (scene.status) { g.font = "italic 16px Newsreader, Georgia, serif"; g.textAlign = "right"; g.fillStyle = C.yellow; g.fillText(scene.status(state, t), W - 18, 30); }
    g.font = "italic 14px Newsreader, Georgia, serif"; g.textAlign = "left";
    if (W >= 480) scene.legend.forEach(([s, col], i) => { g.fillStyle = col; g.fillRect(16, 21 + i * 20, 14, 3); g.fillText(s, 36, 26 + i * 20); });
  }
  const frame = now => {
    if (!onScreen) return;
    const dt = Math.min(now - (last || now), 100); last = now;
    if (goal && !drag) {  // glide to the new scene's view
      const k = 1 - Math.exp(-dt / 160), dy = ((goal[0] - yaw + Math.PI) % TAU + TAU) % TAU - Math.PI;
      yaw += dy * k; pitch += (goal[1] - pitch) * k; fit();
      if (Math.abs(dy) < 0.002 && Math.abs(goal[1] - pitch) < 0.002) goal = null;
    }
    if (!drag) fit(1 - Math.exp(-dt / 700));
    if (!reduce && !paused) {
      if (stepsDone < scene.steps) { acc += dt; while (acc >= scene.every && stepsDone < scene.steps) { acc -= scene.every; scene.step(state); stepsDone++; } }
      else setPaused(true);  // played once: rest
    }
    paint();
    requestAnimationFrame(frame);
  };

  // A link to interests.html#math-bayes (and so on) opens that tab; the ids sit on the no-JS list items
  const fromHash = () => {
    const tab = tabs.find(t => location.hash === `#math-${t.dataset.scene}`);
    if (!tab) return false;
    choose(tab);
    requestAnimationFrame(() => root.scrollIntoView({ block: "start" }));
    root.classList.remove("landed"); void root.offsetWidth; root.classList.add("landed");  // a warm ring, as other landings get
    return true;
  };
  size();
  new ResizeObserver(() => { size(); paint(); }).observe(canvas);
  if (!fromHash()) choose(tabs[0], false, true);
  addEventListener("hashchange", fromHash);
  new IntersectionObserver(([e]) => {
    const was = onScreen; onScreen = e.isIntersecting;
    if (onScreen && !was) { last = 0; requestAnimationFrame(frame); }
  }).observe(canvas);
})();
