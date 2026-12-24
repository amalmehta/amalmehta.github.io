// What I try to live by, Kobe Bryant's drawing: point at it (or tap it) and the gym's row of lights switches
// on one by one, then the ball leaves his hands, arcs to the hoop and drops through the net, and he has it again.
// It plays through, on a copy of the drawing laid over the picture, which is then taken away, leaving the picture
// exactly as it was. Without JavaScript, or with reduced motion, the drawing is simply there. Decoration only.
(() => {
  const img = document.querySelector('.inspo-card img[src$="kobe-gym.svg"]');
  if (!img || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const fig = img.closest("figure");
  let svg = null;
  let ready = null, playing = false;
  const load = () => ready ||= fetch(img.getAttribute("src")).then(r => r.ok ? r.text() : Promise.reject()).then(text => {
    svg = new DOMParser().parseFromString(text, "image/svg+xml").documentElement;
    if (svg.nodeName !== "svg") return Promise.reject();
  });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const start = () => {
    if (playing) return;
    playing = true;
    load().then(play).catch(() => {}).finally(() => { playing = false; });
  };
  fig.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") start(); });
  fig.addEventListener("click", start);

  async function play() {
    const s = document.importNode(svg, true);
    s.removeAttribute("width");
    s.removeAttribute("height");
    s.setAttribute("class", "gym-play");
    s.setAttribute("aria-hidden", "true");
    Object.assign(s.style, { top: img.offsetTop + "px", left: img.offsetLeft + "px", width: img.offsetWidth + "px", height: img.offsetHeight + "px", borderRadius: getComputedStyle(img).borderRadius });
    const lit = [...s.querySelectorAll('rect[fill="#fff4d6"]')];
    const cones = [...s.querySelectorAll('polygon[fill="url(#kcone)"]')];
    const pool = s.querySelector('ellipse[fill="url(#kpool)"]');
    const arc = s.querySelector('path[stroke-dasharray]');
    const ball = s.querySelector('circle[fill="#d8692c"]');
    if (lit.length !== 4 || cones.length !== 4 || !pool || !arc || !ball) return;
    // The ball and its seams move together
    const seams = ball.nextElementSibling?.nodeName === "path" ? ball.nextElementSibling : null;
    const g = document.createElementNS(svg.namespaceURI, "g");
    ball.before(g);
    g.append(ball, ...(seams ? [seams] : []));
    // Lights off to begin with
    for (const r of lit) { r.style.fill = "#2a2932"; r.style.transition = "fill 0.3s ease"; }
    for (const c of [...cones, pool]) { c.style.opacity = "0"; c.style.transition = "opacity 0.7s ease"; }
    arc.style.opacity = "0";
    arc.style.transition = "opacity 0.6s ease";
    fig.classList.add("gym-host");
    img.after(s);
    await wait(250);
    for (let k = 0; k < 4; k++) {
      lit[k].style.fill = "";
      cones[k].style.opacity = "";
      if (k === 3) pool.style.opacity = "";
      await wait(340);
    }
    await wait(450);
    // The shot: along the same curve as the drawing's dotted arc, then down through the net
    const P0 = [608, 236], C = [800, 70], P2 = [985, 270];
    await anim(1100, t => {
      const u = 1 - t, x = u * u * P0[0] + 2 * u * t * C[0] + t * t * P2[0], y = u * u * P0[1] + 2 * u * t * C[1] + t * t * P2[1];
      g.setAttribute("transform", `translate(${(x - P0[0]).toFixed(1)} ${(y - P0[1]).toFixed(1)}) rotate(${(t * 300).toFixed(0)} ${P0[0]} ${P0[1]})`);
    }, t => t);
    await anim(420, t => {
      g.setAttribute("transform", `translate(${P2[0] - P0[0]} ${(P2[1] - P0[1] + t * 70).toFixed(1)})`);
      g.style.opacity = String(1 - t);
    }, t => t * t);
    await wait(300);
    g.removeAttribute("transform");
    g.style.transition = "opacity 0.6s ease";
    g.style.opacity = "1";
    arc.style.opacity = "";
    await wait(800);
    s.remove();
    fig.classList.remove("gym-host");
  }

  function anim(ms, step, ease) {
    return new Promise(done => {
      const t0 = performance.now();
      const tick = now => {
        const t = Math.min(1, (now - t0) / ms);
        step(ease(t));
        if (t < 1) requestAnimationFrame(tick); else done();
      };
      requestAnimationFrame(tick);
    });
  }
})();
