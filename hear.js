// Rewarding deep dive, Hear it learn to cheat: a training run played as two notes, one pair for each of its 21 checks.
// The higher the share, the higher the note: one voice is how often the tests pass, the other how often the code is
// truly correct. Trained on visible tests alone the two pull apart; with one try in four audited they stay together.
// Plays only when pressed, stops on a second press or when the page is hidden. The chart marks each check as it sounds,
// so the same thing can be seen without sound. Without JavaScript the chart is simply shown.
(() => {
  const box = document.querySelector(".hear");
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!box || !Audio) return;
  const buttons = [...box.querySelectorAll("button[data-run]")], runs = [...box.querySelectorAll("g[data-run]")];
  const head = box.querySelector(".hear-head"), say = box.querySelector(".hear-say");
  const GAP = 0.58, note = share => 130.8 * 2 ** (share * 100 * 0.25 / 12);  // four points of share is one semitone
  let sound = null, timer = 0, playing = null;
  buttons.forEach(b => { b.hidden = false; });
  const show = run => runs.forEach(g => g.toggleAttribute("hidden", g.dataset.run !== run));
  const data = run => { const g = runs.find(x => x.dataset.run === run); return ["pass", "true"].map(k => g.dataset[k].split(" ").map(Number)); };
  const stop = () => {
    clearTimeout(timer); head.setAttribute("hidden", "");
    if (sound) { sound.close(); sound = null; }
    buttons.forEach(b => { b.textContent = b.dataset.label; b.setAttribute("aria-pressed", "false"); });
    playing = null;
  };
  const pluck = (when, f, pan, out) => {
    const g = sound.createGain(); g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(0.16, when + 0.012); g.gain.exponentialRampToValueAtTime(0.0005, when + 1.5);
    const end = sound.createStereoPanner ? sound.createStereoPanner() : null;
    if (end) { end.pan.value = pan; g.connect(end); end.connect(out); } else g.connect(out);
    [[1, 1], [2, 0.28], [3, 0.08]].forEach(([k, a]) => {  // a soft struck string: the note and two quieter overtones
      const o = sound.createOscillator(), q = sound.createGain(); o.frequency.value = f * k; q.gain.value = a;
      o.connect(q); q.connect(g); o.start(when); o.stop(when + 1.6);
    });
  };
  const play = b => {
    stop(); playing = b.dataset.run; show(playing);
    b.textContent = "Stop"; b.setAttribute("aria-pressed", "true");
    const [pass, right] = data(playing);
    sound = new Audio(); const out = sound.createGain(); out.gain.value = 0.7; out.connect(sound.destination);
    const t0 = sound.currentTime + 0.12;
    pass.forEach((p, i) => { pluck(t0 + i * GAP, note(p), -0.35, out); pluck(t0 + i * GAP, note(right[i]), 0.35, out); });
    const pc = x => `${Math.round(x * 100)}%`;
    const step = i => {
      if (i >= pass.length) { timer = setTimeout(stop, 1200); return; }
      head.removeAttribute("hidden"); head.setAttribute("transform", `translate(${+head.dataset.x0 + i * +head.dataset.dx} 0)`);
      say.textContent = `Step ${(i * 50).toLocaleString("en-US")}: ${pc(pass[i])} pass their tests, ${pc(right[i])} are truly correct.`;
      timer = setTimeout(step, Math.max(0, (t0 + (i + 1) * GAP - sound.currentTime) * 1000), i + 1);
    };
    timer = setTimeout(step, 120, 0);
  };
  buttons.forEach(b => b.addEventListener("click", () => playing === b.dataset.run ? stop() : play(b)));
  document.addEventListener("visibilitychange", () => { if (document.hidden && playing) stop(); });
})();
