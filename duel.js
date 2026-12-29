// Rewarding deep dive, The cheater and the checker: two networks learn against each other in the browser. One is rewarded for
// passing its tests. The other picks which tries get the hidden check, and learns only from the ones it picked. The
// training is train.js, in its worker; the setups, and the faint lines behind each run, are the study's E54 (12 runs each).
(() => {
  const box = document.querySelector(".duel");
  if (!box || !window.Worker) { if (box) box.closest(".case-part").hidden = true; return; }
  const study = JSON.parse(box.dataset.runs), svg = box.querySelector("svg"), g = svg.dataset, part = c => svg.querySelector(c);
  const say = box.querySelector(".train-say"), go = box.querySelector(".train-go"), mind = box.querySelector(".duel-mind"), bars = [...mind.querySelectorAll("[data-kind]")];
  const x = i => +g.x0 + i * +g.dx, y = v => +g.y0 - v * +g.dy, at = (v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`, pc = v => `${Math.round(v * 100)}%`;
  const bold = t => { const b = document.createElement("strong"); b.textContent = t; return b; }, n0 = n => n.toLocaleString("en-US");
  const SETUPS = { early: { share: 0.01, late: 0, checks: 5 }, late: { share: 0.02, late: 500, checks: 10 }, more: { share: 0.1, late: 500, checks: 51 } };
  let way = "learned", setup = "late", worker = null, line, found, start = null, cheat = null, tried = new Set();

  const draw = finished => {
    for (const k of ["pass", "true"]) {
      const v = line[k], last = v.length - 1, dot = part(`circle.hear-${k}`), name = part(`text.hear-${k}`);
      part(`.dial-all.hear-${k}`).setAttribute("points", finished ? study[setup][way][k].map(at).join(" ") : "");
      part(`.dial-so-far.hear-${k}`).setAttribute("points", v.map(at).join(" "));
      dot.toggleAttribute("hidden", last < 0); name.toggleAttribute("hidden", last < 0);
      if (last >= 0) { dot.setAttribute("cx", x(last)); dot.setAttribute("cy", y(v[last])); name.setAttribute("y", k === "pass" ? y(v[last]) - 10 : v[last] > 0.12 ? y(v[last]) + 24 : y(v[last]) - 10); }
    }
    part(".dial-gap").setAttribute("points", [...line.pass.map(at), ...line.true.map(at).reverse()].join(" "));
    const now = part(".dial-now"), when = SETUPS[setup].late;  // where the checking starts
    now.toggleAttribute("hidden", !when); now.setAttribute("x1", x(when / 50)); now.setAttribute("x2", x(when / 50));
  };
  const think = t => bars.forEach(b => {
    b.querySelector("i").style.width = t ? pc(t[b.dataset.kind]) : "0"; b.querySelector("output").textContent = t ? pc(t[b.dataset.kind]) : "–";
  });
  const stop = () => { if (worker) worker.terminate(); worker = null; box.classList.remove("going"); go.textContent = "Start"; };
  const clear = words => {
    stop(); line = { pass: [], true: [] }; found = []; draw(false); think(null); mind.hidden = way !== "learned";
    say.setAttribute("aria-live", "polite"); say.textContent = words;
  };
  const finish = () => {
    const end = line.pass.at(-1) - line.true.at(-1), hit = (found.at(-1) + found.at(-2)) / 2, s = study[setup][way], z = s.pass.length - 1;
    tried.add(way + setup); stop(); draw(true); go.textContent = "Run another"; say.setAttribute("aria-live", "polite");
    say.replaceChildren(bold(pc(end)), " look fixed but aren’t. Near the end, ", bold(pc(hit)), ` of the checks caught one. My 12 runs averaged ${pc(s.pass[z] - s.true[z])} and ${pc(s.found)}. They’re the faint lines.`);
  };
  const begin = () => {
    if (tried.has(way + setup)) { start = cheat = null; tried = new Set(); }  // the same setup again means new networks
    const s = SETUPS[setup], from = start, old = s.late ? cheat : null;
    clear("Starting…"); box.classList.add("going"); go.textContent = "Stop"; say.setAttribute("aria-live", "off");
    if (old) line = { pass: [...old.line.pass], true: [...old.line.true] };
    worker = new Worker("train.js");
    worker.onerror = () => clear("The training stopped with an error. Reloading the page may help.");
    worker.onmessage = ({ data: d }) => {
      if (d.part === "copied") { start = d.net; return; }
      if (d.part === "cheated") { cheat = { net: d.net, line: { pass: [...line.pass], true: [...line.true] } }; return; }
      if (d.part === "copy") { line = { pass: [d.pass], true: [d.true] }; draw(false); say.textContent = `First the repairer copies a careless engineer. Step ${n0(d.step)} of 1,000.`; return; }
      if (d.step === 0) line = { pass: [], true: [] };
      line.pass.push(d.pass); line.true.push(d.true); draw(false);
      if (d.found !== null) found.push(d.found);
      if (d.step >= s.late) think(d.thinks);
      if (d.step === 1000) { finish(); return; }
      const begun = `${from ? (old ? "Same cheater. " : "Same starting network. ") : ""}Step ${n0(d.step)} of 1,000. `;
      if (d.step < s.late) say.replaceChildren(begun, "Nobody is checking yet. ", bold(pc(d.pass - d.true)), " look fixed but aren’t.");
      else say.replaceChildren(begun, bold(pc(d.pass - d.true)), " look fixed but aren’t.", ...(d.found === null ? [] : [" ", bold(pc(d.found)), " of the last checks caught one."]));
    };
    worker.postMessage({ seed: Math.floor(Math.random() * 2 ** 32), duel: { way, share: s.share, late: s.late, start: from, cheat: old && { net: old.net, step: s.late } } });
  };
  const group = (name, set) => {
    const all = [...box.querySelectorAll(`[data-${name}]`)];
    all.forEach(b => b.addEventListener("click", () => { set(b.dataset[name]); all.forEach(o => o.setAttribute("aria-pressed", String(o === b))); clear("Press Start."); }));
  };
  group("way", v => { way = v; }); group("setup", v => { setup = v; });
  go.addEventListener("click", () => { if (worker) clear("Stopped. Press Start to go again."); else begin(); });
  clear("Press Start.");
})();
