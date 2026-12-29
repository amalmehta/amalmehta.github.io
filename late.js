// Rewarding deep dive, How late is too late?: a map of when the checks start against how many there are. Every square is the
// study's E55, 12 runs each. Pressing one shows its runs, and can run it again here, in train.js's worker. A network trained
// with nobody checking is kept, so squares further along carry on from it. Without JavaScript the part is hidden.
(() => {
  const box = document.querySelector(".late");
  if (!box || !window.Worker) { if (box) box.closest(".case-part").hidden = true; return; }
  const study = JSON.parse(box.dataset.runs), svg = box.querySelector("svg"), g = svg.dataset, cells = [...box.querySelectorAll(".late-map button")];
  const about = box.querySelector(".late-about"), say = box.querySelector(".train-say"), go = box.querySelector(".train-go");
  const x = step => +g.x0 + step * +g.dx, y = v => +g.y0 - v * +g.dy, pc = v => `${Math.round(v * 100)}%`, n0 = n => n.toLocaleString("en-US");
  const points = (v, from = 0) => v.map((q, i) => `${x(from + i * 50).toFixed(1)},${y(q).toFixed(1)}`).join(" ");
  const bold = t => { const b = document.createElement("strong"); b.textContent = t; return b; };
  let at = null, worker = null, line = [], start = null, kept = [], tried = new Set();

  const draw = () => {
    const last = line.length - 1, dot = svg.querySelector("circle"), now = svg.querySelector(".dial-now");
    svg.querySelector(".dial-so-far").setAttribute("points", points(line));
    dot.toggleAttribute("hidden", last < 0); if (last >= 0) { dot.setAttribute("cx", x(last * 50)); dot.setAttribute("cy", y(line[last])); }
    now.setAttribute("x1", x(at.start)); now.setAttribute("x2", x(at.start));
  };
  const stop = () => { if (worker) worker.terminate(); worker = null; box.classList.remove("going"); go.textContent = "Run this one"; };
  const pick = b => {
    const c = study.cells[cells.indexOf(b)], when = c.start ? `after ${n0(c.start)} steps` : "from the start";
    stop(); at = c; line = []; cells.forEach(o => o.setAttribute("aria-pressed", String(o === b)));
    svg.querySelector(".dial-all").setAttribute("points", points([...study.before.slice(0, c.start / 50), ...c.curve])); draw();
    about.replaceChildren(`Checking ${pc(c.budget)} ${when}: `, bold(pc(c.false)), " looked fixed but weren’t, on average. The cheating ", c.stopped === 12 ? "stopped in all 12 runs." : c.stopped ? `stopped in ${c.stopped} of 12 runs.` : "didn’t stop in any of the 12 runs.");
    say.textContent = "The faint line is the average of those 12 runs.";
  };
  const run = () => {
    const c = at, key = `${c.start} ${c.budget}`, end = c.start + 500;
    if (tried.has(key)) { start = null; kept = []; tried = new Set(); }  // the same square again means new networks
    const from = start, old = kept.filter(k => k.step <= c.start).pop();
    line = old ? [...old.line] : []; draw(); box.classList.add("going"); go.textContent = "Stop"; say.setAttribute("aria-live", "off"); say.textContent = "Starting…";
    worker = new Worker("train.js");
    worker.onerror = () => { stop(); say.textContent = "The training stopped with an error. Reloading the page may help."; };
    worker.onmessage = ({ data: d }) => {
      if (d.part === "copied") { start = d.net; return; }
      if (d.part === "cheated") { kept = [...kept, { net: d.net, step: c.start, line: [...line] }].sort((a, b) => a.step - b.step); return; }
      if (d.part === "copy") { say.textContent = `First it copies a careless engineer. Step ${n0(d.step)} of 1,000.`; return; }
      line.push(d.pass - d.true); draw();
      if (d.step === end) {
        tried.add(key); stop(); go.textContent = "Run another"; say.setAttribute("aria-live", "polite");
        say.replaceChildren("Your run ended with ", bold(pc(d.pass - d.true)), ` looking fixed but wrong. Mine averaged ${pc(c.false)}, from ${pc(c.low)} to ${pc(c.high)}.`); return;
      }
      say.replaceChildren(`Step ${n0(d.step)} of ${n0(end)}. ${d.step < c.start ? "Nobody is checking yet." : `Checking ${pc(c.budget)}.`} `, bold(pc(d.pass - d.true)), " look fixed but aren’t.");
    };
    worker.postMessage({ seed: Math.floor(Math.random() * 2 ** 32), duel: { way: "learned", share: c.budget, late: c.start, steps: end, start: from, cheat: old && { net: old.net, step: old.step } } });
  };
  cells.forEach(b => b.addEventListener("click", () => pick(b)));
  go.addEventListener("click", () => { if (worker) { stop(); line = []; draw(); say.textContent = "Stopped."; } else run(); });
  pick(box.querySelector(".late-map [aria-pressed=true]") || cells[0]);
})();
