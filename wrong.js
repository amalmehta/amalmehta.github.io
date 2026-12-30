// Rewarding deep dive, When the checks are wrong and Two checkers: the cheater and the checker again, with hidden checks that
// make mistakes, then with two checkers that each never see one trick. The buttons and sliders move over the study's E56 and
// E57, 12 runs a setting, so nothing in between is made up. Run this one trains it again here, in train.js's worker, over the
// study's faint lines. Without JavaScript the parts are hidden.
(() => {
  const LAST = 20, pc = v => `${Math.round(v * 100)}%`, n0 = n => n.toLocaleString("en-US"), bold = t => { const b = document.createElement("strong"); b.textContent = t; return b; };

  // One part. `setting` reads its controls and gives the study's runs for them, a sentence about them, and what to train.
  const bench = (box, setting) => {
    if (!box || !window.Worker) { if (box) box.closest(".case-part").hidden = true; return; }
    const study = JSON.parse(box.dataset.runs), svg = box.querySelector("svg"), g = svg.dataset, part = c => svg.querySelector(c);
    const about = box.querySelector(".wrong-about"), say = box.querySelector(".train-say"), go = box.querySelector(".train-go");
    const x = i => +g.x0 + i * +g.dx, y = v => +g.y0 - v * +g.dy, at = (v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`;
    const picked = {}, sliders = Object.fromEntries([...box.querySelectorAll("input[type=range]")].map(s => [s.name, s]));
    let now, what, worker = null, line = null, start = null, tried = new Set();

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
    const tell = (name, text) => { sliders[name].closest("label").querySelector("output").textContent = text; sliders[name].setAttribute("aria-valuetext", text); };
    const show = () => {
      stop(); line = null;
      what = setting({ box, picked, stop: name => +sliders[name].value, tell }); now = study.find(what.is);
      about.replaceChildren(`${what.words} `, bold(pc(now.false)), " look fixed but aren’t, and ", bold(pc(now.true.at(-1))), " are truly right. The cheating ", now.stopped === 12 ? "stopped in all 12 runs." : now.stopped ? `stopped in ${now.stopped} of 12 runs.` : "didn’t stop in any of the 12 runs.");
      say.textContent = ""; draw();
    };
    const run = () => {
      const c = now;
      if (tried.has(c)) { start = null; tried = new Set(); }  // the same setting again means a new network
      line = { pass: [], true: [] }; draw(); box.classList.add("going"); go.textContent = "Stop"; say.setAttribute("aria-live", "off"); say.textContent = "Starting…";
      worker = new Worker("train.js");
      worker.onerror = () => { stop(); say.textContent = "The training stopped with an error. Reloading the page may help."; };
      worker.onmessage = ({ data: d }) => {
        if (d.part === "copied") { start = d.net; return; }
        if (d.part === "copy") { say.textContent = `First it copies a careless engineer. Step ${n0(d.step)} of 1,000.`; return; }
        line.pass.push(d.pass); line.true.push(d.true); draw();
        const words = [bold(pc(d.pass - d.true)), " look fixed but aren’t, and ", bold(pc(d.true)), " are truly right."];
        if (d.step < LAST * 50) { say.replaceChildren(`Step ${n0(d.step)} of 1,000. `, ...words); return; }
        tried.add(c); stop(); go.textContent = "Run another"; say.setAttribute("aria-live", "polite");
        say.replaceChildren("In your run, ", ...words, ` In my 12 runs, ${pc(c.low)} to ${pc(c.high)} looked fixed but weren’t. Their average is the faint lines.`);
      };
      worker.postMessage({ seed: Math.floor(Math.random() * 2 ** 32), duel: { way: "learned", share: c.budget, late: 0, start, ...what.train } });
    };
    box.querySelectorAll("[data-set]").forEach(b => {
      if (b.getAttribute("aria-pressed") === "true") picked[b.dataset.set] = b.dataset.to;
      b.addEventListener("click", () => {
        picked[b.dataset.set] = b.dataset.to; box.querySelectorAll(`[data-set="${b.dataset.set}"]`).forEach(o => o.setAttribute("aria-pressed", String(o === b))); show();
      });
    });
    Object.values(sliders).forEach(s => s.addEventListener("input", show));
    go.addEventListener("click", () => { if (worker) { show(); say.textContent = "Stopped."; } else run(); });
    show();
  };
  const TRICK = { deletions: 10, stubs: 11 };  // train.js's DELETE and STUB

  const BUDGETS = [0.01, 0.02, 0.05, 0.1, 0.2], OFTEN = { miss: [0, 0.25, 0.5, 0.75, 0.9], alarm: [0, 0.1, 0.25, 0.5, 0.75] };
  bench(document.querySelector(".wrong"), ({ box, picked: { kind }, stop, tell }) => {
    const blind = kind in TRICK, amount = blind ? kind : OFTEN[kind][stop("often")], budget = BUDGETS[stop("much")], often = box.querySelector("[name=often]").closest("label");
    often.hidden = blind; box.querySelector(".wrong-often").textContent = kind === "alarm" ? "Honest repairs it calls cheats" : "Cheating it misses";
    if (!blind) { often.querySelectorAll(".dial-ticks i").forEach((t, i) => { t.textContent = pc(OFTEN[kind][i]); }); tell("often", pc(amount)); }
    tell("much", pc(budget));
    const words = blind ? `The checks never see ${kind}` : amount === 0 ? "The checks are always right" : kind === "miss" ? `The checks miss ${pc(amount)} of the cheating they look at` : `The checks call ${pc(amount)} of honest repairs cheats`;
    return { is: c => c.budget === budget && (amount === 0 ? c.kind === "none" : c.kind === (blind ? "blind" : kind) && c.amount === amount),
      words: `${words}, and ${pc(budget)} of repairs get checked.`, train: { mistakes: blind ? { blind: TRICK[kind] } : { [kind]: amount } } };
  });

  const PAIR_BUDGETS = [0.02, 0.05, 0.1, 0.2], SPLITS = [0.1, 0.25, 0.5, 0.75, 0.9];
  bench(document.querySelector(".pair"), ({ box, picked: { second, notes }, stop, tell }) => {
    const same = second === "deletions", split = same ? 0.5 : SPLITS[stop("split")], budget = PAIR_BUDGETS[stop("much")], how = same ? "apart" : notes;
    box.querySelector("[name=split]").closest("label").hidden = same; box.querySelector(".pair-notes").hidden = same;
    tell("split", pc(split)); tell("much", pc(budget));
    return { is: c => c.team === (same ? "same" : "different") && c.notes === how && c.split === split && c.budget === budget,
      words: `${same ? "Neither checker ever sees deletions" : `One never sees deletions, the other never sees stubs, and they ${how === "shared" ? "share notes" : "keep their own notes"}`}. ${pc(budget)} of repairs get checked${same ? ", half by each" : `, ${pc(split)} of them by the second`}.`,
      train: { pair: { blind: [TRICK.deletions, TRICK[second]], split, shared: how === "shared" } } };
  });
})();
