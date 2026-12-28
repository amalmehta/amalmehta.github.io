// Travel: the map folds into a globe. Pressing it (or its button) bends the same drawing round a sphere, pins, links,
// routes and all, so everything map.js does with them still works. Drag it, or use the arrow keys, to spin it; on a
// touch screen a sideways drag spins and an up-and-down one still scrolls the page. A name in the Been list, or a pin
// reached with the Tab key, turns to face you. Pressing the button again lays it flat, exactly as it was. The
// coastlines (globe.json, from tools/make-map.py) load when they're first wanted. It never turns by itself. With
// reduced motion it changes at once. Without JavaScript there's just the map.
(() => {
  const fig = document.querySelector(".travel-map"), svg = fig?.querySelector("svg");
  if (!svg) return;
  const NS = "http://www.w3.org/2000/svg", RAD = Math.PI / 180, still = matchMedia("(prefers-reduced-motion: reduce)");
  // The flat map's projection, Equal Earth, as in tools/make-map.py
  const A = [1.340264, -0.081106, 0.000893, 0.003796], M = Math.sqrt(3) / 2, NORTH = 84, SOUTH = -62;
  const up = t => t * (A[0] + A[1] * t * t + t ** 6 * (A[2] + A[3] * t * t));
  const slope = t => A[0] + 3 * A[1] * t * t + t ** 6 * (7 * A[2] + 9 * A[3] * t * t);
  const tilted = lat => Math.asin(M * Math.sin(lat * RAD));
  const SCALE = 600 / (Math.PI / (M * A[0])), TOP = up(tilted(NORTH));
  const flat = (lon, lat) => { const t = tilted(Math.max(SOUTH, Math.min(NORTH, lat))); return [600 + lon * RAD * Math.cos(t) / (M * slope(t)) * SCALE, (TOP - up(t)) * SCALE]; };
  const unflat = (x, y) => {  // back from the map to a place, by Newton's method
    const v = TOP - y / SCALE;
    let t = v / A[0];
    for (let i = 0; i < 6; i++) t -= (up(t) - v) / slope(t);
    return [(x - 600) / SCALE * M * slope(t) / Math.cos(t) / RAD, Math.asin(Math.sin(t) / M) / RAD];
  };
  const [vx, vy, vw, vh] = svg.getAttribute("viewBox").split(" ").map(Number);
  const CX = vx + vw / 2, CY = vy + vh / 2, R = 285, ROOM = 2 * R + 48, START = [30, 20], TILT = 55;

  // A place, ready to put on the map or the globe: [flat x, flat y, sin and cos of its latitude, then of its longitude]
  const spot = (lon, lat, xy = flat(lon, lat)) => [...xy, Math.sin(lat * RAD), Math.cos(lat * RAD), Math.sin(lon * RAD), Math.cos(lon * RAD)];
  let lon0 = 0, lat0 = 0, fold = 0, on = false, face = [0, 1, 0, 1];
  const at = [0, 0, 0];  // the last place put: x, y, and how far it is toward you (below 0 it's round the back)
  const put = s => {
    const sin = s[4] * face[3] - s[5] * face[2], cos = s[5] * face[3] + s[4] * face[2];
    let x = s[3] * sin, y = face[1] * s[2] - face[0] * s[3] * cos;
    at[2] = face[0] * s[2] + face[1] * s[3] * cos;
    if (at[2] < 0) { const k = Math.hypot(x, y) || 1; x /= k; y /= k; }  // round the back: it waits on the rim
    at[0] = s[0] + (CX + R * x - s[0]) * fold;
    at[1] = s[1] + (CY - R * y - s[1]) * fold;
  };
  const tenth = v => Math.round(v * 10) / 10;
  const shape = rings => {
    let d = "";
    for (const ring of rings) {
      let part = "", seen = fold < 1;
      for (let i = 0; i < ring.length; i++) {
        put(ring[i]);
        if (at[2] > 0) seen = true;
        part += (i && !(ring[i][6] && fold < 1) ? "L" : "M") + tenth(at[0]) + " " + tenth(at[1]);
      }
      if (seen) d += part + "Z";  // else wholly round the back
    }
    return d;
  };
  const line = spots => {  // a line leaves off where it goes round the back
    let d = "", pen = false;
    for (const s of spots) { put(s); const show = at[2] > (fold - 1) * 1.01; if (show) d += (pen ? "L" : "M") + tenth(at[0]) + " " + tenth(at[1]); pen = show; }
    return d;
  };

  let parts = null, loading = null;
  const load = () => loading ||= fetch("globe.json").then(r => { if (!r.ok) throw r; return r.json(); }).catch(e => { loading = null; throw e; });
  const ready = data => {
    if (parts) return;
    fig.classList.remove("pins-wait", "pins-in");
    svg.flat = svg.cloneNode(true);
    const ring = steps => {
      const out = [];
      let lon = 0, lat = 0;
      for (let i = 0; i < steps.length; i += 2) {
        const a = lon, b = lat;
        lon += steps[i] / 10; lat += steps[i + 1] / 10;
        const jump = i && Math.abs(lon - a) > 180;  // over the date line: one step on the globe, the whole map's width when flat
        const n = i && !jump ? Math.ceil(Math.max(Math.abs(lon - a), Math.abs(lat - b)) / 4) : 1;  // long straight borders bend too
        for (let k = 1; k <= n; k++) out.push(spot(a + (lon - a) * k / n, b + (lat - b) * k / n));
        out.at(-1).push(jump);
      }
      return out;
    };
    const lands = [...svg.querySelectorAll("path.map-land")];
    const south = document.createElementNS(NS, "path");  // Antarctica, which the flat map leaves off
    south.setAttribute("class", "map-land");
    lands.at(-1).after(south);
    const grid = [];
    for (let lon = -180; lon < 180; lon += 30) grid.push(Array.from({ length: 57 }, (_, i) => spot(lon, -84 + i * 3)));
    for (let lat = -60; lat <= 60; lat += 30) grid.push(Array.from({ length: 121 }, (_, i) => spot(-180 + i * 3, lat)));
    const sea = svg.querySelector(".map-ocean"), n = sea.getTotalLength();
    parts = {
      south, grid, sea, gridPath: svg.querySelector(".map-grid"),
      lands: [...lands, south].map((el, i) => {
        const rings = data[i].map(ring), all = rings.flat(), sum = [0, 0, 0];  // its middle, and how far it reaches from there
        for (const s of all) { sum[0] += s[3] * s[5]; sum[1] += s[3] * s[4]; sum[2] += s[2]; }
        const long = Math.hypot(...sum) || 1, m = sum.map(v => v / long), flatways = Math.hypot(m[0], m[1]) || 1;
        const reach = Math.min(...all.map(s => m[0] * s[3] * s[5] + m[1] * s[3] * s[4] + m[2] * s[2]));
        return [el, rings, [0, 0, m[2], flatways, m[1] / flatways, m[0] / flatways], reach > 0 ? Math.sqrt(1 - reach * reach) : 2];
      }),
      rim: Array.from({ length: 180 }, (_, i) => { const p = sea.getPointAtLength(n * i / 180), a = Math.atan2(p.y - CY, p.x - CX); return [p.x, p.y, CX + R * Math.cos(a), CY + R * Math.sin(a)]; }),
      routes: [...svg.querySelectorAll(".map-route-glow, .map-route-line")].map(el => {
        const long = el.getTotalLength();
        return [el, Array.from({ length: 41 }, (_, i) => { const p = el.getPointAtLength(long * i / 40); return spot(...unflat(p.x, p.y), [p.x, p.y]); })];
      }),
      dots: [...svg.querySelectorAll(".pin, .map-route-end")].map(el => {
        const c = el.matches(".pin") ? el.querySelector(".pin-dot") : el, x = +c.getAttribute("cx"), y = +c.getAttribute("cy");
        return [el, spot(...unflat(x, y), [x, y])];
      }),
    };
  };

  const draw = () => {
    face = [Math.sin(lat0 * RAD), Math.cos(lat0 * RAD), Math.sin(lon0 * RAD), Math.cos(lon0 * RAD)];
    for (const land of parts.lands) {
      const [el, rings, mid, wide] = land;
      put(mid);
      const gone = fold === 1 && at[2] < -wide;  // facing away: nothing to work out
      if (!gone) el.setAttribute("d", shape(rings)); else if (!land.gone) el.setAttribute("d", "");
      land.gone = gone;
    }
    parts.south.style.opacity = fold;
    parts.gridPath.setAttribute("d", parts.grid.map(line).join(""));
    parts.sea.setAttribute("d", "M" + parts.rim.map(p => `${(p[0] + (p[2] - p[0]) * fold).toFixed(1)} ${(p[1] + (p[3] - p[1]) * fold).toFixed(1)}`).join("L") + "Z");
    for (const [el, spots] of parts.routes) el.setAttribute("d", line(spots));
    for (const [el, s] of parts.dots) {
      put(s);
      el.setAttribute("transform", `translate(${(at[0] - s[0]).toFixed(1)} ${(at[1] - s[1]).toFixed(1)})`);
      el.classList.toggle("is-behind", at[2] < (fold - 1) * 1.01);
    }
    const wide = fig.clientWidth || vw, tall = Math.min(wide, 560), gw = ROOM * wide / tall;  // the globe gets a taller frame than the map
    const w = vw + (gw - vw) * fold, h = vh + (ROOM - vh) * fold;
    svg.setAttribute("viewBox", `${(CX - w / 2).toFixed(1)} ${(CY - h / 2).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
  };
  const lay = () => {  // flat again: every attribute as the page had it
    const was = svg.flat, back = (sel, names) => { const from = was.querySelectorAll(sel); svg.querySelectorAll(sel).forEach((el, i) => { for (const a of names) from[i].hasAttribute(a) ? el.setAttribute(a, from[i].getAttribute(a)) : el.removeAttribute(a); }); };
    parts.south.remove();
    back("path.map-land, .map-ocean, .map-grid", ["d"]);
    back(".map-route-glow, .map-route-line", ["d", "mask"]);
    for (const [el] of parts.dots) { el.removeAttribute("transform"); el.classList.remove("is-behind"); }
    svg.setAttribute("viewBox", `${vx} ${vy} ${vw} ${vh}`);
  };

  let run = 0;
  const stop = () => { cancelAnimationFrame(run); run = 0; };
  const move = (ms, to, then) => {  // glide to a facing and a fold
    stop();
    const from = { lon: lon0, lat: lat0, fold }, far = ((to.lon - lon0 + 540) % 360 + 360) % 360 - 180, t0 = performance.now();
    const step = now => {
      const f = still.matches || !ms ? 1 : Math.min(1, Math.max(0, (now - t0) / ms)), e = f < 0.5 ? 4 * f ** 3 : 1 - (2 - 2 * f) ** 3 / 2;
      lon0 = from.lon + far * e; lat0 = from.lat + (to.lat - from.lat) * e; fold = from.fold + (to.fold - from.fold) * e;
      draw();
      if (f < 1) run = requestAnimationFrame(step); else { run = 0; then?.(); }
    };
    step(t0);
  };
  const turnTo = s => move(700, { lon: Math.atan2(s[4], s[5]) / RAD, lat: Math.max(-TILT, Math.min(TILT, Math.asin(s[2]) / RAD)), fold: 1 });

  const btn = document.createElement("button");
  btn.type = "button"; btn.className = "globe-btn"; btn.textContent = "Fold into a globe";
  const was = svg.getAttribute("aria-labelledby");
  const set = go => {
    load().then(data => {
      on = go;
      btn.textContent = on ? "Lay it flat" : "Fold into a globe";
      fig.classList.toggle("is-globe", on);
      if (on) {
        const first = !parts;
        ready(data);
        if (!parts.south.isConnected) svg.querySelectorAll("path.map-land")[data.length - 2].after(parts.south);
        if (first || !fold) { lon0 = 0; lat0 = 0; }
        svg.querySelectorAll("[mask]").forEach(p => p.removeAttribute("mask"));
        svg.tabIndex = 0;
        svg.removeAttribute("aria-labelledby"); svg.setAttribute("aria-label", "Globe of my travels. The arrow keys spin it.");
        move(1300, { lon: START[0], lat: START[1], fold: 1 });
      } else {
        svg.removeAttribute("tabindex"); svg.removeAttribute("aria-label"); svg.setAttribute("aria-labelledby", was);
        move(1300, { lon: 0, lat: 0, fold: 0 }, lay);
      }
    }).catch(() => { btn.textContent = "The globe didn’t load"; });
  };
  btn.addEventListener("click", () => set(!on));
  btn.addEventListener("pointerenter", () => load().catch(() => {}));
  svg.after(btn);

  // Spinning it, with a short glide when it's let go
  let hold = null, dragged = false;
  const spin = (dx, dy) => { const k = svg.viewBox.baseVal.width / svg.clientWidth / R / RAD; lon0 -= dx * k; lat0 = Math.max(-TILT, Math.min(TILT, lat0 + dy * k)); };
  let due = 0;
  const soon = () => { due ||= requestAnimationFrame(() => { due = 0; if (parts && on && fold === 1) draw(); }); };
  svg.addEventListener("pointerdown", e => { dragged = false; if (!on || e.button || fold < 1) return; stop(); hold = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, vx: 0, vy: 0 }; });
  addEventListener("pointermove", e => {
    if (!hold || e.pointerId !== hold.id) return;
    const dx = e.clientX - hold.x, dy = e.clientY - hold.y, dt = Math.max(1, e.timeStamp - hold.t);
    if (!dragged && Math.hypot(dx, dy) < 5) return;
    if (!dragged) { dragged = true; fig.classList.add("is-spinning"); }
    spin(dx, dy); soon();
    hold = { id: hold.id, x: e.clientX, y: e.clientY, t: e.timeStamp, vx: dx / dt, vy: dy / dt };
  });
  const drop = e => {
    if (!hold || e.pointerId !== hold.id) return;
    let { vx: x, vy: y, t } = hold;
    const fast = Math.max(1, Math.hypot(x, y) / 0.8);  // a hard flick turns it about a quarter way at most
    x /= fast; y /= fast;
    hold = null; fig.classList.remove("is-spinning");
    if (!dragged || e.type === "pointercancel" || still.matches || e.timeStamp - t > 60) return;
    let last = performance.now();
    const glide = now => { const dt = Math.min(40, Math.max(0, now - last)); last = now; const f = Math.exp(-dt / 220); spin(x * dt, y * dt); draw(); x *= f; y *= f; run = Math.hypot(x, y) > 0.02 ? requestAnimationFrame(glide) : 0; };
    run = requestAnimationFrame(glide);
  };
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
  svg.addEventListener("mousedown", e => { if (on) e.preventDefault(); });  // the focus ring is for the keyboard
  svg.addEventListener("dragstart", e => { if (on) e.preventDefault(); });
  svg.addEventListener("click", e => {
    if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; }  // a drag that ends on a pin isn't a press
    else if (!on && !run && !e.target.closest(".pin")) set(true);
  }, true);
  svg.addEventListener("keydown", e => {
    const by = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, 12], ArrowDown: [0, -12] }[e.key];
    if (!on || !by || e.target !== svg) return;
    e.preventDefault();
    move(180, { lon: lon0 + by[0], lat: Math.max(-TILT, Math.min(TILT, lat0 + by[1])), fold: 1 });
  });
  const find = el => parts?.dots.find(([x]) => x === el)?.[1];
  svg.addEventListener("focusin", e => { const s = on && !hold && e.target.matches("a:focus-visible") && find(e.target.querySelector(".pin")); if (s) turnTo(s); });
  fig.querySelector("div.map-been")?.addEventListener("click", e => { const s = on && e.target.closest('.been-name[aria-pressed="true"]') && find(svg.querySelector(".pin-been.pin-lit")); if (s) turnTo(s); });
  new ResizeObserver(() => { if (on && fold === 1 && !run) draw(); }).observe(fig);
})();
