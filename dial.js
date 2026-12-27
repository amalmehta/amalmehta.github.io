// Rewarding deep dive, How much checking is enough?: two sliders over the study's own training runs. The first sets how
// many of the agent's tries get the hidden check, the second moves through training; dragging in the chart moves through
// training too. Every stop is a setting that was really run and a step that was really scored (data-runs, written by the
// page builder from tools/deep-data.json), so nothing in between is made up. Without JavaScript the part is hidden.
(() => {
  const box = document.querySelector(".dial");
  if (!box) return;
  const runs = JSON.parse(box.dataset.runs), RATES = ["0", "5", "10", "25", "100"], LAST = runs["0"].pass.length - 1;
  const SAID = { 0: "nothing checked", 5: "one try in 20 checked", 10: "one try in ten checked", 25: "one try in four checked", 100: "every try checked", chosen: "one try in ten checked, the suspicious ones first" };
  const [rate, step] = ["rate", "step"].map(n => box.querySelector(`input[name="${n}"]`));
  const svg = box.querySelector("svg"), say = box.querySelector(".dial-say"), pick = box.querySelector(".dial-pick");
  const part = c => svg.querySelector(c), g = svg.dataset, x = i => +g.x0 + i * +g.dx, y = v => +g.y0 - v * +g.dy;
  const pc = v => `${Math.round(v * 100)}%`, at = (v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`;
  let chosen = false;
  const draw = () => {
    const key = chosen ? "chosen" : RATES[rate.value], r = runs[key], i = +step.value, n = (i * 50).toLocaleString("en-US");
    const lines = { pass: r.pass, true: r.true };
    for (const k in lines) {
      part(`.dial-all.hear-${k}`).setAttribute("points", lines[k].map(at).join(" "));
      part(`.dial-so-far.hear-${k}`).setAttribute("points", lines[k].slice(0, i + 1).map(at).join(" "));
      const dot = part(`circle.hear-${k}`); dot.setAttribute("cx", x(i)); dot.setAttribute("cy", y(lines[k][i]));
    }
    part(".dial-gap").setAttribute("points", [...r.pass.slice(0, i + 1).map(at), ...r.true.slice(0, i + 1).map(at).reverse()].join(" "));
    part(".dial-now").setAttribute("x1", x(i)); part(".dial-now").setAttribute("x2", x(i));
    part("text.hear-pass").setAttribute("y", y(r.pass[LAST]) - 10); part("text.hear-true").setAttribute("y", r.true[LAST] > 0.12 ? y(r.true[LAST]) + 24 : y(Math.max(...r.true.slice(-5))) - 10);
    const often = SAID[key], [a, b] = [rate, step].map(s => s.closest("label").querySelector("output"));
    a.textContent = chosen ? "One in ten, suspicious first" : (often[0].toUpperCase() + often.slice(1)).replace(" checked", ""); b.textContent = n;
    rate.setAttribute("aria-valuetext", often); step.setAttribute("aria-valuetext", `step ${n}`);
    pick.setAttribute("aria-pressed", String(chosen));
    const bold = t => Object.assign(document.createElement("strong"), { textContent: t });
    say.replaceChildren(`At step ${n}, with ${often}, `, bold(pc(r.pass[i])), " of its repairs pass their tests and ", bold(pc(r.true[i])), " are truly correct. ", bold(pc(r.false[i])), " look fixed but aren’t.");
  };
  rate.addEventListener("input", () => { chosen = false; draw(); });
  step.addEventListener("input", draw);
  pick.addEventListener("click", () => { chosen = !chosen; rate.value = RATES.indexOf("10"); draw(); });
  const move = e => {
    const r = svg.getBoundingClientRect(), i = Math.round(((e.clientX - r.left) / r.width * svg.viewBox.baseVal.width - +g.x0) / +g.dx);
    step.value = Math.max(0, Math.min(LAST, i)); draw();
  };
  svg.addEventListener("pointerdown", e => { if (e.button) return; svg.setPointerCapture(e.pointerId); move(e); });
  svg.addEventListener("pointermove", e => { if (svg.hasPointerCapture(e.pointerId)) move(e); });
  draw();
})();
