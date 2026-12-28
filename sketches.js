// Profile: small working sketches, shown finished; each plays when you point at it.
//   Publications, the melanoma paper: a slice of tissue, pink with purple nuclei, and the tumour's outline
//     tracing itself around the dense cells, then filling in, like the model drawing its mask.
//   Earlier research: a star flares into a supernova beside the cosmology line, and particle tracks spray out
//     beside the particle-physics line.
//   Publications & reports: a tiny sketch beside each title. The thesis: a ball chipped into a goal. The two
//     melanoma papers: dense cells and the tumour's outline tracing itself round them. Few-shot imitation: a
//     ghost arm shows a reach once and a solid arm copies it. Defensive retraining: two sumo agents, one
//     shoving the other out of the ring. WaferSat: a laser beam reaches a tiny wafer with a sail, and it speeds off.
//     Pose graphs: a drifting trajectory, a loop-closure edge, and the corrected loop drawing itself in.
//     Contract extraction: a term in a contract lights up and a check mark ticks beside it.
//   More projects, Drone Autonomy: a floor plan with a wall in the way; the planned path draws itself from
//     start to goal around the wall's end, and a tiny quadrotor flies it.
//   Research & work, Edmodo: thirty scattered documents drift into three topic clusters, and a faint ring
//     settles round each, like the NLP pulling themes out of 100,000 of them.
//   More projects, Neuro Falcon: a decoder's accuracy sinks day after day (R² 0.33 on its own week down to 0.16),
//     then snaps back up (0.31) once the new day's inputs are re-normalised, the README's GRU numbers.
//   More projects, the rest: a small still figure each, from the project's own data (tools/draw-mini-figs.py).
// Decoration only (hidden from screen readers), added with JavaScript; with reduced motion each shows its
// finished state.
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (name, attrs, parent) => {
    const n = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (parent) parent.appendChild(n);
    return n;
  };
  let seed = 11;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // A sketch rests in its finished state and plays when you point at it; `go` restarts its animations
  const playOnHover = (svg, go) => {
    const run = () => { svg.classList.remove("played", "still"); void svg.getBoundingClientRect(); svg.classList.add("played"); go(); };
    svg.classList.add("played", "still");
    if (!reduce) svg.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") run(); });
  };

  // ---------------------------------------------------------------- the tissue slice and its mask
  const paper = document.querySelector("#spie-2023 > div");
  if (paper) {
    const svg = el("svg", { class: "sketch seg-sketch", viewBox: "0 0 100 80", "aria-hidden": "true" });
    el("path", { class: "seg-tissue", d: "M10,40 C8,22 24,8 46,9 C66,8 90,16 92,36 C94,56 80,72 56,72 C34,74 12,62 10,40Z" }, svg);
    for (let k = 0; k < 5; k++) el("path", { class: "seg-streak", d: `M${16 + k * 14},${20 + rand() * 10} q${8 + rand() * 6},${14 + rand() * 10} ${2 + rand() * 6},${30 + rand() * 10}` }, svg);
    const tumour = "M44,30 C52,22 68,24 72,34 C76,42 72,54 62,56 C54,58 50,52 42,52 C34,51 34,38 44,30Z";
    const inside = (x, y) => Math.hypot((x - 57) / 16, (y - 41) / 13) < 1;
    for (let k = 0; k < 120; k++) {
      const x = 12 + rand() * 78, y = 12 + rand() * 58;
      if (Math.hypot((x - 51) / 41, (y - 40) / 31) > 1) continue;  // keep to the slice
      const dense = inside(x, y);
      if (!dense && rand() < 0.45) continue;
      el("circle", { class: dense ? "seg-nucleus dense" : "seg-nucleus", cx: x.toFixed(1), cy: y.toFixed(1), r: (dense ? 1.5 + rand() * 0.9 : 0.9 + rand() * 0.7).toFixed(2) }, svg);
    }
    el("path", { class: "seg-fill", d: tumour }, svg);
    el("path", { class: "seg-outline", d: tumour, pathLength: 1 }, svg);
    paper.prepend(svg);
    paper.classList.add("has-sketch");
    playOnHover(svg, () => {});
  }

  // ---------------------------------------------------------------- Edmodo: documents drifting into topics
  const edmodo = document.querySelector("#edmodo > div");
  if (edmodo) {
    const svg = el("svg", { class: "sketch ed-sketch", viewBox: "0 0 160 64", "aria-hidden": "true" });
    const topics = [[32, 34], [80, 24], [128, 40]];
    for (const [k, [cx, cy]] of topics.entries()) el("circle", { class: `ed-ring t${k}`, cx, cy, r: 17 }, svg);
    for (let n = 0; n < 30; n++) {
      const k = n % 3, [cx, cy] = topics[k];
      const x = 6 + rand() * 144, y = 6 + rand() * 48;              // where it starts
      const a = rand() * Math.PI * 2, d = 4 + rand() * 9;           // where it lands, near its topic
      const tx = cx + Math.cos(a) * d - 2.5, ty = cy + Math.sin(a) * d * 0.8 - 3;
      const doc = el("g", { class: `ed-doc t${k}` }, svg);
      el("rect", { x: x.toFixed(1), y: y.toFixed(1), width: 5, height: 6, rx: 0.7 }, doc);
      el("path", { d: `M${(x + 1.2).toFixed(1)},${(y + 2.2).toFixed(1)} h2.6 M${(x + 1.2).toFixed(1)},${(y + 3.8).toFixed(1)} h1.8` }, doc);
      doc.style.setProperty("--dx", `${(tx - x).toFixed(1)}px`);
      doc.style.setProperty("--dy", `${(ty - y).toFixed(1)}px`);
      doc.style.setProperty("--k", (rand() * 0.5).toFixed(2));
    }
    edmodo.prepend(svg);
    playOnHover(svg, () => {});
  }

  // ---------------------------------------------------------------- the drone and its planned path
  const drone = document.querySelector("li.mini#drone-autonomy");  // only as a More projects line; the Featured card has its own picture
  if (drone) {
    const svg = el("svg", { class: "sketch drone-sketch", viewBox: "0 0 160 64", "aria-hidden": "true" });
    el("rect", { class: "plan-room", x: 3, y: 3, width: 154, height: 58, rx: 3 }, svg);
    el("path", { class: "plan-wall", d: "M80,3 V40" }, svg);
    el("path", { class: "plan-wall", d: "M118,61 V48" }, svg);
    const route = "M18,20 C30,34 52,50 72,50 L92,50 C108,50 112,36 124,30 L142,22";
    el("path", { class: "plan-route", d: route, pathLength: 1 }, svg);
    el("circle", { class: "plan-start", cx: 18, cy: 20, r: 3 }, svg);
    el("path", { class: "plan-goal", d: "M142,22 V8 L151,11.5 L142,15" }, svg);
    const quad = el("g", { class: "plan-drone" }, svg);
    el("path", { d: "M-5,-5 L5,5 M5,-5 L-5,5" }, quad);
    for (const [x, y] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) el("circle", { cx: x, cy: y, r: 3 }, quad);
    const fly = el("animateMotion", { path: route, dur: "2.6s", begin: "indefinite", fill: "freeze", rotate: "auto", calcMode: "spline", keyTimes: "0;1", keySplines: "0.45 0 0.35 1" }, quad);
    if (reduce) quad.setAttribute("transform", "translate(142 22)");
    else quad.setAttribute("transform", "translate(18 20)");
    drone.prepend(svg);
    playOnHover(svg, () => { quad.removeAttribute("transform"); try { fly.beginElement(); } catch { /* not ready */ } });
  }

  // ---------------------------------------------------------------- Neuro Falcon: drift, then re-normalising
  const falcon = document.querySelector("li.mini#neuro-falcon");
  if (falcon) {
    const svg = el("svg", { class: "sketch nf-sketch", viewBox: "0 0 160 64", "aria-hidden": "true" });
    const y = v => (56 - v * 130).toFixed(1);
    el("path", { class: "nf-axis", d: "M6,56 H154" }, svg);
    el("path", { class: "nf-ref", d: `M6,${y(0.33)} H154` }, svg);
    const days = [[14, 0.33], [40, 0.27], [66, 0.22], [92, 0.18], [118, 0.16]];
    el("path", { class: "nf-sink", d: "M" + days.map(([x, v]) => `${x},${y(v)}`).join(" L"), pathLength: 1 }, svg);
    days.forEach(([x, v], k) => el("circle", { class: "nf-day", cx: x, cy: y(v), r: 2.2 }, svg).style.setProperty("--k", k));
    el("path", { class: "nf-snap", d: `M118,${y(0.16)} C128,${y(0.16)} 132,${y(0.31)} 142,${y(0.31)}`, pathLength: 1 }, svg);
    el("circle", { class: "nf-end", cx: 142, cy: y(0.31), r: 3 }, svg);
    falcon.prepend(svg);
    playOnHover(svg, () => {});
  }

  // ---------------------------------------------------------------- the other More projects: a small still figure each
  // (worked out from each project's own data by tools/draw-mini-figs.py; nothing here moves)
  const FIGS = {
    "alphago-lite": [72, "<path class='f-line' d='M4,4H68M4,4V68M4,12H68M12,4V68M4,20H68M20,4V68M4,28H68M28,4V68M4,36H68M36,4V68M4,44H68M44,4V68M4,52H68M52,4V68M4,60H68M60,4V68M4,68H68M68,4V68'/><circle class='f-black' cx='20' cy='4' r='3.6'/><circle class='f-black' cx='12' cy='12' r='3.6'/><circle class='f-black' cx='20' cy='12' r='3.6'/><circle class='f-white' cx='36' cy='12' r='3.6'/><circle class='f-white' cx='44' cy='12' r='3.6'/><circle class='f-black' cx='52' cy='12' r='3.6'/><circle class='f-black' cx='60' cy='12' r='3.6'/><circle class='f-black' cx='4' cy='20' r='3.6'/><circle class='f-black' cx='20' cy='20' r='3.6'/><circle class='f-white' cx='28' cy='20' r='3.6'/><circle class='f-white' cx='44' cy='20' r='3.6'/><circle class='f-black' cx='52' cy='20' r='3.6'/><circle class='f-white' cx='60' cy='20' r='3.6'/><circle class='f-black' cx='12' cy='28' r='3.6'/><circle class='f-white' cx='20' cy='28' r='3.6'/><circle class='f-white' cx='52' cy='28' r='3.6'/><circle class='f-white' cx='68' cy='28' r='3.6'/><circle class='f-white' cx='12' cy='36' r='3.6'/><circle class='f-white' cx='20' cy='36' r='3.6'/><circle class='f-white' cx='28' cy='36' r='3.6'/><circle class='f-white' cx='44' cy='36' r='3.6'/><circle class='f-white' cx='60' cy='36' r='3.6'/><circle class='f-black' cx='28' cy='44' r='3.6'/><circle class='f-white' cx='36' cy='44' r='3.6'/><circle class='f-white' cx='52' cy='44' r='3.6'/><circle class='f-black' cx='28' cy='52' r='3.6'/><circle class='f-white' cx='36' cy='52' r='3.6'/><circle class='f-white' cx='44' cy='52' r='3.6'/><circle class='f-black' cx='12' cy='60' r='3.6'/><circle class='f-black' cx='28' cy='60' r='3.6'/><circle class='f-white' cx='36' cy='60' r='3.6'/><circle class='f-black' cx='20' cy='68' r='3.6'/><circle class='f-white' cx='28' cy='68' r='3.6'/><circle class='f-white' cx='36' cy='68' r='3.6'/><circle class='f-white' cx='44' cy='68' r='3.6'/><circle class='f-warm' cx='68' cy='28' r='1.6'/>"],
    "path-finder": [40.9, "<path class='f-land' d='M37.3,30.4L33.1,29.7L27.3,30.6L24.4,34.4L25.4,40L25.4,40L21.4,37.9L17.5,38L18.2,34.3L14.2,34.4L13.9,39.5L11.5,46.2L10,50.3L10.3,53.6L13.2,53.8L15.1,58L15.9,62L18.4,64.6L21.1,65.2L23.4,67.5L23.4,67.5L22,69.4L19,70L18.7,67.6L15,65.6L14.2,66.4L14.2,66.4L12.4,64.7L11.7,62.4L9.3,59.8L7.1,57.6L6.3,60.3L5.5,57.7L6,54.8L7.3,50.4L7.3,50.4L9.5,45.7L11.9,41.4L10.2,37.2L10.3,35L9.7,32.4L6.7,28.8L5.7,26.4L7.2,25.6L8.9,21.6L7,18.5L4.2,15.2L2,11.1L3.9,10.3L6,5.3L9.1,5.1L11.8,3.1L14.3,2L14.3,2L16.3,3.4L16.5,6.2L19.6,6.4L18.5,11.3L18.6,15.4L23.3,12.7L24.7,13.5L27.3,13.3L28.2,11.7L31.6,12.1L35,15.8L35.3,20.4L38.9,24.4L38.8,28.3L37.3,30.4Z'/><path class='f-route' d='M16.1,32.7L9.2,9.5L13.1,49.6'/><circle class='f-warm' cx='16.1' cy='32.7' r='2.6'/><circle class='f-warm' cx='9.2' cy='9.5' r='2.6'/><circle class='f-warm' cx='13.1' cy='49.6' r='2.6'/>"],
    "distributed-training": [140, "<path class='f-thin' d='M5,8C28,8 30,8 52,8'/><circle class='f-blue' cx='5' cy='8' r='2.6'/><path class='f-thin' d='M5,26C28,26 30,8 52,8'/><circle class='f-blue' cx='5' cy='26' r='2.6'/><path class='f-thin' d='M5,44C28,44 30,8 52,8'/><circle class='f-blue' cx='5' cy='44' r='2.6'/><path class='f-thin' d='M5,62C28,62 30,8 52,8'/><circle class='f-blue' cx='5' cy='62' r='2.6'/><path class='f-warm-line' d='M52,8L52.6,16.2L53.1,23.6L53.7,27.7L54.3,33.6L54.8,37.1L55.4,40.7L55.9,42L56.5,43.1L57.1,43.6L57.6,46.1L58.2,47.1L58.8,47L59.3,47.8L59.9,50.9L60.5,51.6L61,50.2L61.6,51.7L62.1,51.7L62.7,52.4L63.3,51.7L63.8,52.9L64.4,52.8L65,51.9L65.5,54.1L66.1,52.2L66.7,55.8L67.2,55.5L67.8,54.3L68.3,53.8L68.9,55.9L69.5,56.8L70,57.5L70.6,56.7L71.2,54.5L71.7,56.3L72.3,56.3L72.9,57L73.4,57.6L74,55.9L74.6,57.1L75.1,55.9L75.7,57.6L76.2,56.4L76.8,56.9L77.4,58.9L77.9,56.4L78.5,58.8L79.1,56.2L79.6,55.9L80.2,57.7L80.8,57.9L81.3,58.5L81.9,58.8L82.4,57.7L83,56.8L83.6,58.1L84.1,56.6L84.7,57.9L85.3,56.8L85.8,58.1L86.4,59L87,58.8L87.5,59.6L88.1,57.8L88.6,58L89.2,58.2L89.8,56L90.3,58.8L90.9,58.2L91.5,59.5L92,60.2L92.6,56.4L93.2,58.9L93.7,59.7L94.3,59.2L94.8,60.2L95.4,59.3L96,58L96.5,58L97.1,58.6L97.7,60.8L98.2,59.5L98.8,57.5L99.4,60.4L99.9,60.6L100.5,58.7L101,58.5L101.6,59.3L102.2,60.1L102.7,57.5L103.3,58.9L103.9,58.6L104.4,60.5L105,59L105.6,59.3L106.1,59L106.7,60.8L107.2,58.6L107.8,58.8L108.4,59.3L108.9,59.4L109.5,58.8L110.1,59.7L110.6,58.9L111.2,60.6L111.8,59.9L112.3,60.7L112.9,60.8L113.4,60L114,58.7L114.6,59.9L115.1,59.5L115.7,59.7L116.3,59.5L116.8,60.5L117.4,60.4L118,59.5L118.5,59.8L119.1,58.8L119.7,59.5L120.2,60.2L120.8,60L121.3,59.7L121.9,59.9L122.5,60.3L123,59.4L123.6,60.1L124.2,60.5L124.7,59.9L125.3,60L125.9,60.9L126.4,60.4L127,61.8L127.5,59.5L128.1,60.5L128.7,59.5L129.2,59.8L129.8,61.1L130.4,61.4L130.9,59.1L131.5,60.3L132.1,60.8L132.6,61.1L133.2,58.9L133.7,59.5L134.3,59.9L134.9,59.4L135.4,62L136,60.5'/>"],
    "post-training-lab": [72, "<rect class='f-wall' x='43.5' y='1.5' width='13' height='13' rx='1.5'/><rect class='f-wall' x='1.5' y='29.5' width='13' height='13' rx='1.5'/><rect class='f-wall' x='15.5' y='29.5' width='13' height='13' rx='1.5'/><rect class='f-wall' x='29.5' y='29.5' width='13' height='13' rx='1.5'/><rect class='f-wall' x='43.5' y='29.5' width='13' height='13' rx='1.5'/><rect class='f-wall' x='15.5' y='43.5' width='13' height='13' rx='1.5'/><rect class='f-wall' x='1.5' y='57.5' width='13' height='13' rx='1.5'/><rect class='f-wall' x='43.5' y='57.5' width='13' height='13' rx='1.5'/><rect class='f-door' x='58' y='30' width='12' height='12' rx='1.5'/><path class='f-warm-line' d='M50,22L36,22L36,8L22,8L8,8L8,22L22,22L36,22L50,22L64,22L64,36L64,50L50,50L36,50L36,64L22,64'/><circle class='f-blue' cx='8' cy='8' r='3'/><circle class='f-warm' cx='22' cy='64' r='3.4'/>"],
    "reward-hack-zoo": [140, "<path class='f-line' d='M5,6H135M5,66H135'/><path class='f-bar' d='M5,57.4L31,48.9L57,66L83,48.9L109,48.9L135,57.4'/><path class='f-bar' d='M5,57.4L31,66L57,57.4L83,40.3L109,57.4L135,66'/><path class='f-bar' d='M5,57.4L31,31.7L57,57.4L83,66L109,66L135,66'/><path class='f-warm-line' d='M5,57.4L31,6L57,6L83,6L109,6L135,6'/><path class='f-warm-line' d='M5,57.4L31,6L57,6L83,6L109,6L135,6'/><path class='f-warm-line' d='M5,57.4L31,23.1L57,6L83,6L109,6L135,6'/><circle class='f-warm' cx='135' cy='6' r='3.2'/>"],
    "replicate-sota": [140, "<path class='f-bar' d='M4,33V20M4,39V52'/><path class='f-bar' d='M9.7,33V20M9.7,39V52'/><path class='f-bar' d='M15.4,33V20M15.4,39V52'/><path class='f-warm-line' d='M21.1,33V9M21.1,39V63'/><path class='f-bar' d='M26.8,33V20M26.8,39V52'/><path class='f-bar' d='M32.5,33V20M32.5,39V52'/><path class='f-bar' d='M38.2,33V20M38.2,39V52'/><path class='f-warm-line' d='M43.9,33V9M43.9,39V63'/><path class='f-bar' d='M49.6,33V20M49.6,39V52'/><path class='f-bar' d='M55.3,33V20M55.3,39V52'/><path class='f-bar' d='M61,33V20M61,39V52'/><path class='f-warm-line' d='M66.7,33V9M66.7,39V63'/><path class='f-bar' d='M72.4,33V20M72.4,39V52'/><path class='f-bar' d='M78.1,33V20M78.1,39V52'/><path class='f-bar' d='M83.8,33V20M83.8,39V52'/><path class='f-warm-line' d='M89.5,33V9M89.5,39V63'/><path class='f-bar' d='M95.2,33V20M95.2,39V52'/><path class='f-bar' d='M100.9,33V20M100.9,39V52'/><path class='f-bar' d='M106.6,33V20M106.6,39V52'/><path class='f-warm-line' d='M112.3,33V9M112.3,39V63'/><path class='f-bar' d='M118,33V20M118,39V52'/><path class='f-bar' d='M123.7,33V20M123.7,39V52'/><path class='f-bar' d='M129.4,33V20M129.4,39V52'/><path class='f-warm-line' d='M135.1,33V9M135.1,39V63'/>"],
    "alphafold": [140, "<path class='f-thin' d='M8,33L16.3,48.7L24.5,52.4L32.8,42.7L41.1,29.6L49.3,25.4L57.6,34.1L65.9,48.3L74.1,56L82.4,50.4L90.7,35.5L98.9,22.7L107.2,21L115.5,30.4L123.7,42.5L132,48.1'/><path class='f-dash' d='M24.5,52.4L107.2,21'/><circle class='f-blue' cx='8' cy='33' r='2.3'/><circle class='f-blue' cx='16.3' cy='48.7' r='2.3'/><circle class='f-warm' cx='24.5' cy='52.4' r='3.2'/><circle class='f-blue' cx='32.8' cy='42.7' r='2.3'/><circle class='f-blue' cx='41.1' cy='29.6' r='2.3'/><circle class='f-blue' cx='49.3' cy='25.4' r='2.3'/><circle class='f-blue' cx='57.6' cy='34.1' r='2.3'/><circle class='f-blue' cx='65.9' cy='48.3' r='2.3'/><circle class='f-blue' cx='74.1' cy='56' r='2.3'/><circle class='f-blue' cx='82.4' cy='50.4' r='2.3'/><circle class='f-blue' cx='90.7' cy='35.5' r='2.3'/><circle class='f-blue' cx='98.9' cy='22.7' r='2.3'/><circle class='f-warm' cx='107.2' cy='21' r='3.2'/><circle class='f-blue' cx='115.5' cy='30.4' r='2.3'/><circle class='f-blue' cx='123.7' cy='42.5' r='2.3'/><circle class='f-blue' cx='132' cy='48.1' r='2.3'/>"],
  };
  for (const [id, [w, body]] of Object.entries(FIGS)) {
    const li = document.querySelector(`li.mini#${id}`);
    if (!li) continue;
    const svg = el("svg", { class: "sketch mini-fig", viewBox: `0 0 ${w} 72`, "aria-hidden": "true" });
    svg.innerHTML = body;
    li.prepend(svg);
  }

  // ---------------------------------------------------------------- earlier research: a supernova and particle tracks
  for (const li of document.querySelectorAll(".earlier-list li")) {
    const text = li.textContent;
    const kind = /supernova/i.test(text) ? "nova" : /particle/i.test(text) ? "tracks" : null;
    if (!kind) continue;
    const svg = el("svg", { class: `spark spark-${kind}`, viewBox: "0 0 24 24", "aria-hidden": "true" });
    if (kind === "nova") {
      el("circle", { class: "nova-glow", cx: 12, cy: 12, r: 9 }, svg);
      el("path", { class: "nova-rays", d: "M12,2 V7 M12,17 V22 M2,12 H7 M17,12 H22 M5,5 L8.5,8.5 M15.5,15.5 L19,19 M19,5 L15.5,8.5 M8.5,15.5 L5,19", pathLength: 1 }, svg);
      el("circle", { class: "nova-core", cx: 12, cy: 12, r: 2.2 }, svg);
    } else {
      for (const d of ["M4,20 C8,14 12,11 21,9", "M4,20 C9,16 13,15 20,17", "M4,20 C6,13 8,8 11,3", "M4,20 C10,18 15,20 22,22", "M4,20 C7,15 13,9 16,4"])
        el("path", { class: "track", d, pathLength: 1 }, svg);
      el("circle", { class: "vertex", cx: 4, cy: 20, r: 1.6 }, svg);
    }
    li.lastElementChild.appendChild(svg);
    playOnHover(svg, () => {});
  }

  // ---------------------------------------------------------------- publications & reports
  const pubs = { "robot-soccer-thesis": "kick", "spie-2023": "cells", "uscap-2022": "cells", "few-shot-imitation": "arm", "defensive-retraining": "sumo", "wafersat-2016": "sail", "pose-graph-2023": "graph", "informs-2021": "contract" };
  for (const [id, kind] of Object.entries(pubs)) {
    const h = document.querySelector(`#writeups #${id} h3`);
    if (!h) continue;
    const svg = el("svg", { class: `spark spark-${kind}`, viewBox: "0 0 24 24", "aria-hidden": "true" });
    if (kind === "kick") {
      el("path", { class: "kick-goal", d: "M16,21 V9 H22 V21" }, svg);
      el("path", { class: "kick-arc", d: "M3,20 Q10,4 19,13", pathLength: 1 }, svg);
      el("circle", { class: "kick-ball", cx: 3, cy: 20, r: 1.9 }, svg);
    } else if (kind === "cells") {
      for (const [x, y, r] of [[5, 6, 1.1], [19, 5, 1], [4, 18, 1], [20, 19, 1.1], [12, 3, 0.9], [11, 21, 0.9]]) el("circle", { class: "cell", cx: x, cy: y, r }, svg);
      for (const [x, y] of [[10, 10], [13, 9], [14, 13], [10, 14], [12, 12], [8, 12], [15, 11]]) el("circle", { class: "cell dense", cx: x, cy: y, r: 1.3 }, svg);
      el("path", { class: "cell-outline", d: "M7,11 C7,7 15,6 17,10 C18,14 15,17 11,16 C8,16 7,14 7,11Z", pathLength: 1 }, svg);
    } else if (kind === "arm") {
      el("path", { class: "arm-base", d: "M3,21 H9" }, svg);
      for (const cls of ["arm-ghost", "arm-copy"]) {
        const g = el("g", { class: cls }, svg);
        el("path", { d: "M6,20 L6,12 L14,9" }, g);
        el("circle", { cx: 14, cy: 9, r: 1.3 }, g);
      }
      el("circle", { class: "arm-target", cx: 18, cy: 16, r: 1.6 }, svg);
    } else if (kind === "contract") {
      el("rect", { class: "ct-doc", x: 3, y: 3, width: 12, height: 18, rx: 1.5 }, svg);
      for (const y of [7, 10.5, 14, 17.5]) el("path", { class: "ct-line", d: `M5.5,${y} H12.5` }, svg);
      el("rect", { class: "ct-mark", x: 5, y: 9.3, width: 8, height: 2.4, rx: 0.6 }, svg);
      el("path", { class: "ct-check", d: "M16.5,11.5 L18.6,13.8 L22,9", pathLength: 1 }, svg);
    } else if (kind === "graph") {
      el("path", { class: "pg-drift", d: "M5,18 L5,7 L13,3.5 L21,7.5 L22,18.5 L14,22.5" }, svg);
      el("path", { class: "pg-close", d: "M14,22.5 L5,18" }, svg);
      el("path", { class: "pg-fixed", d: "M5,18 L5,7 L12,4 L19,7 L19,17 L12,20 Z", pathLength: 1 }, svg);
      for (const [x, y] of [[5, 18], [5, 7], [12, 4], [19, 7], [19, 17], [12, 20]]) el("circle", { class: "pg-node", cx: x, cy: y, r: 1.3 }, svg);
    } else if (kind === "sail") {
      for (const [x, y] of [[17, 5], [21, 9], [19, 18], [22, 15]]) el("circle", { class: "sail-star", cx: x, cy: y, r: 0.6 }, svg);
      for (const d of ["M1,9 H8", "M1,12 H8.8", "M1,15 H8"]) el("path", { class: "sail-beam", d, pathLength: 1 }, svg);
      const craft = el("g", { class: "sail-craft" }, svg);
      el("path", { class: "sail-sheet", d: "M8,6 Q10.6,12 8,18" }, craft);
      el("rect", { class: "sail-wafer", x: 9.6, y: 11, width: 2.2, height: 2, rx: 0.3 }, craft);
    } else {
      el("circle", { class: "sumo-ring", cx: 12, cy: 13, r: 9 }, svg);
      el("circle", { class: "sumo-a", cx: 8, cy: 13, r: 2.6 }, svg);
      el("circle", { class: "sumo-b", cx: 14, cy: 13, r: 2.6 }, svg);
    }
    h.appendChild(svg);
    playOnHover(svg, () => {});
  }
})();
