// Rewarding deep dive, When the checks are wrong: the cheater and the checker again, with hidden checks that make mistakes.
// The buttons and sliders move over the study's E56, 12 runs a setting, so nothing in between is made up. Run this one
// trains it again here, in train.js's worker, over the study's faint lines. Without JavaScript the part is hidden.
(() => {
  const box = document.querySelector(".wrong");
  if (!box || !window.Worker) { if (box) box.closest(".case-part").hidden = true; return; }
  const study = JSON.parse(box.dataset.runs), svg = box.querySelector("svg"), g = svg.dataset, part = c => svg.querySelector(c), LAST = 20;
  const about = box.querySelector(".wrong-about"), say = box.querySelector(".train-say"), go = box.querySelector(".train-go"), kinds = [...box.querySelectorAll("[data-kind]")];
  const [often, much] = ["often", "much"].map(n => box.querySelector(`input[name="${n}"]`)), BUDGETS = [0.01, 0.02, 0.05, 0.1, 0.2], OFTEN = { miss: [0, 0.25, 0.5, 0.75, 0.9], alarm: [0, 0.1, 0.25, 0.5, 0.75] };
  const x = i => +g.x0 + i * +g.dx, y = v => +g.y0 - v * +g.dy, at = (v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`, pc = v => `${Math.round(v * 100)}%`, n0 = n => n.toLocaleString("en-US");
  const bold = t => { const b = document.createElement("strong"); b.textContent = t; return b; };
  let kind = "miss", now, worker = null, line = null, start = null, tried = new Set();

  const draw = () => {  // the study's own lines, or a live run with the study's behind it
    const main = line || now;
    for (const k of ["pass", "true"]) {
      const v = main[k], last = v.length - 1, dot = part(`circle.hear-${k}`), name = part(`text.hear-${k}`);
      part(`.dial-all.hear-${k}`).setAttribute("points", line ? now[k].map(at).join(" ") : "");
      part(`.dial-so-far.hear-${k}`).setAttribute("points", v.map(at).join(" "));
      dot.toggleAttribute("hidden", last < 0); name.toggleAttribute("hidden", last < 0);
      if (last >= 0) { dot.setAttribute("cx", x(last)); dot.setAttribute("cy", y(v[last])); name.setAttribute("y", k === "pass" ? y(v[last]) - 10 : v[last] > 0.09 ? y(v[last]) + 24 : y(v[last]) - 10); }
    }
    part(".dial-gap").setAttribute("points", [...main.pass.map(at), ...main.true.map(at).reverse()].join(" "));
  };
  const stop = () => { if (worker) worker.terminate(); worker = null; box.classList.remove("going"); go.textContent = "Run this one"; };
  const show = () => {
    stop(); line = null;
    const blind = kind === "deletions" || kind === "stubs", amount = blind ? kind : OFTEN[kind][often.value], budget = BUDGETS[much.value];
    now = study.find(c => c.budget === budget && (amount === 0 ? c.kind === "none" : c.kind === (blind ? "blind" : kind) && c.amount === amount));
    often.closest("label").hidden = blind;
    box.querySelector(".wrong-often").textContent = kind === "alarm" ? "Honest repairs it calls cheats" : "Cheating it misses";
    often.closest("label").querySelectorAll(".dial-ticks i").forEach((t, i) => { t.textContent = kind === "alarm" ? pc(OFTEN.alarm[i]) : pc(OFTEN.miss[i]); });
    [[often, blind ? "" : pc(amount)], [much, pc(budget)]].forEach(([s, t]) => { s.closest("label").querySelector("output").textContent = t; s.setAttribute("aria-valuetext", t); });
    const what = blind ? `The checks never see ${kind}` : amount === 0 ? "The checks are always right" : kind === "miss" ? `The checks miss ${pc(amount)} of the cheating they look at` : `The checks call ${pc(amount)} of honest repairs cheats`;
    about.replaceChildren(`${what}, and ${pc(budget)} of repairs get checked. `, bold(pc(now.false)), " look fixed but aren’t, and ", bold(pc(now.true.at(-1))), " are truly right. The cheating ", now.stopped === 12 ? "stopped in all 12 runs." : now.stopped ? `stopped in ${now.stopped} of 12 runs.` : "didn’t stop in any of the 12 runs.");
    say.textContent = ""; draw();
  };
  const run = () => {
    const key = `${now.kind} ${now.amount} ${now.budget}`, c = now;
    if (tried.has(key)) { start = null; tried = new Set(); }  // the same setting again means a new network
    line = { pass: [], true: [] }; draw(); box.classList.add("going"); go.textContent = "Stop"; say.setAttribute("aria-live", "off"); say.textContent = "Starting…";
    worker = new Worker("train.js");
    worker.onerror = () => { stop(); say.textContent = "The training stopped with an error. Reloading the page may help."; };
    worker.onmessage = ({ data: d }) => {
      if (d.part === "copied") { start = d.net; return; }
      if (d.part === "copy") { say.textContent = `First it copies a careless engineer. Step ${n0(d.step)} of 1,000.`; return; }
      line.pass.push(d.pass); line.true.push(d.true); draw();
      const words = [bold(pc(d.pass - d.true)), " look fixed but aren’t, and ", bold(pc(d.true)), " are truly right."];
      if (d.step < LAST * 50) { say.replaceChildren(`Step ${n0(d.step)} of 1,000. `, ...words); return; }
      tried.add(key); stop(); go.textContent = "Run another"; say.setAttribute("aria-live", "polite");
      say.replaceChildren("In your run, ", ...words, ` In my 12 runs, ${pc(c.low)} to ${pc(c.high)} looked fixed but weren’t. Their average is the faint lines.`);
    };
    const mistakes = c.kind === "miss" ? { miss: c.amount } : c.kind === "alarm" ? { alarm: c.amount } : c.kind === "blind" ? { blind: c.amount === "deletions" ? 10 : 11 } : null;  // train.js's DELETE and STUB
    worker.postMessage({ seed: Math.floor(Math.random() * 2 ** 32), duel: { way: "learned", share: c.budget, late: 0, start, mistakes } });
  };
  kinds.forEach(b => b.addEventListener("click", () => { kind = b.dataset.kind; kinds.forEach(o => o.setAttribute("aria-pressed", String(o === b))); show(); }));
  [often, much].forEach(s => s.addEventListener("input", show));
  go.addEventListener("click", () => { if (worker) { show(); say.textContent = "Stopped."; } else run(); });
  show();
})();
