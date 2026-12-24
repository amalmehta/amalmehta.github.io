// Rewarding deep dive, Hear it learn to cheat: training played as two voices, one answering the other at each of its 21
// checks. The higher the share, the higher the note: the first voice is how often the tests pass, the second how often
// the code is truly correct. Trained on visible tests alone the two pull apart; with one try in four audited they stay
// together. The notes are struck strings worked out here, sample by sample, in a small room: overtones a little sharp
// and dying first, a soft knock as each is struck, and no two played quite alike. Every note is rounded to a five-note
// scale. Plays only when pressed, fades out on a second press or when the page is hidden. The chart follows along, so
// the same thing can be seen without sound. Without JavaScript the chart is simply shown.
(() => {
  const BEAT = 0.62, SCALE = [0, 2, 4, 7, 9];
  let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const note = share => { const n = Math.round(share * 25); return 48 + 12 * Math.floor(n / 5) + SCALE[n % 5]; };  // one step of the scale every 4 points, up from a low C
  const pitch = n => 440 * 2 ** ((n - 69) / 12);
  // One struck string, as samples
  const string = (rate, n, bright) => {
    const f = pitch(n), long = Math.min(3.4, 2.6 * (262 / f) ** 0.4), out = new Float32Array(Math.ceil(rate * long * 1.25));
    let sum = 0;
    for (let h = 1; h <= 9; h++) {
      const w = f * h * Math.sqrt(1 + 0.0004 * h * h); if (w > 7000) break;
      const loud = Math.abs(Math.sin(Math.PI * h * 0.14)) / h ** (bright ? 1.5 : 2.1), fast = 6.9 / long * (1 + 0.55 * (h - 1)); sum += loud;
      const c = 2 * Math.cos(2 * Math.PI * w / rate); let a = -Math.sin(2 * Math.PI * w / rate), b = 0;
      const near = Math.exp(-fast * 2.2 / rate), far = Math.exp(-fast * 0.75 / rate); let x = 0.62, y = 0.38;  // it falls quickly at first, then rings
      for (let i = 0; i < out.length; i++) { out[i] += loud * b * (x + y); const z = c * b - a; a = b; b = z; x *= near; y *= far; }
    }
    let low = 0; const knock = Math.exp(-1 / (0.012 * rate)); let k = bright ? 0.5 : 0.75;
    for (let i = 0; i < out.length; i++) {
      out[i] /= sum; if (k > 0.001) { low += 0.06 * (rnd() * 2 - 1 - low); out[i] += low * k; k *= knock; }
      out[i] *= Math.min(1, i / (0.0035 * rate)) * Math.min(1, (out.length - i) / (0.06 * rate));
    }
    return out;
  };
  const room = (rate, side) => {  // the air of a small room
    const out = new Float32Array(Math.ceil(rate * 1.5)); let low = 0; s = 11 + side;
    for (let i = 0; i < out.length; i++) { const t = i / rate; low += (0.5 * Math.exp(-2.2 * t) + 0.05) * (rnd() * 2 - 1 - low); out[i] = t < 0.012 ? 0 : low * Math.exp(-4.4 * t); }
    return out;
  };
  // The whole piece: when each note falls, how hard, and which voice
  const score = (pass, right) => {
    s = 5; const out = [], end = pass.length - 1;
    [pass, right].forEach((line, voice) => line.forEach((x, i) => {
      const same = i && note(x) === note(line[i - 1]);
      const at = i * BEAT + (voice && i < end ? BEAT / 2 : 0) + (i === end ? 0.12 + voice * 0.05 : 0) + (rnd() - 0.5) * 0.024;  // the last two land together
      out.push({ n: note(x), voice, at: Math.max(0, at), loud: (i % 4 ? 0.72 : 0.95) * (same ? 0.82 : 1) * (voice ? 0.92 : 1) * (0.94 + 0.12 * rnd()) });
    }));
    return out;
  };
  if (typeof document === "undefined") { module.exports = { string, room, score, note, BEAT }; return; }

  const box = document.querySelector(".hear"), Audio = window.AudioContext || window.webkitAudioContext;
  if (!box || !Audio) return;
  const buttons = [...box.querySelectorAll("button[data-run]")], runs = [...box.querySelectorAll("g[data-run]")];
  const head = box.querySelector(".hear-head"), dots = [...head.querySelectorAll("circle")], say = box.querySelector(".hear-say");
  const at = head.dataset, still = matchMedia("(prefers-reduced-motion: reduce)");
  let sound = null, out = null, frame = 0, playing = null;
  buttons.forEach(b => { b.hidden = false; });
  const show = run => runs.forEach(g => g.toggleAttribute("hidden", g.dataset.run !== run));
  const data = run => { const g = runs.find(x => x.dataset.run === run); return ["pass", "true"].map(k => g.dataset[k].split(" ").map(Number)); };
  const stop = () => {
    cancelAnimationFrame(frame); head.setAttribute("hidden", "");
    if (sound) { const old = sound; out.gain.setTargetAtTime(0, old.currentTime, 0.05); setTimeout(() => old.close(), 350); sound = null; }
    buttons.forEach(b => { b.textContent = b.dataset.label; b.setAttribute("aria-pressed", "false"); });
    playing = null;
  };
  const play = b => {
    stop(); playing = b.dataset.run; show(playing);
    b.textContent = "Stop"; b.setAttribute("aria-pressed", "true");
    const lines = data(playing), rate = (sound = new Audio()).sampleRate, made = {};
    if (sound.state === "suspended") sound.resume();
    out = sound.createGain(); out.gain.value = 0.8; out.connect(sound.destination);
    const air = sound.createConvolver(), wet = sound.createGain(), ir = sound.createBuffer(2, Math.ceil(rate * 1.5), rate);
    [0, 1].forEach(i => ir.getChannelData(i).set(room(rate, i))); air.buffer = ir; wet.gain.value = 0.3; air.connect(wet); wet.connect(out);
    const notes = score(...lines);
    notes.forEach(x => { const key = `${x.n} ${x.voice}`; if (made[key]) return; const w = string(rate, x.n, !x.voice); (made[key] = sound.createBuffer(1, w.length, rate)).getChannelData(0).set(w); });
    const t0 = sound.currentTime + 0.15;
    const seats = [-0.28, 0.28].map(side => { const q = sound.createStereoPanner ? sound.createStereoPanner() : sound.createGain(); if (q.pan) q.pan.value = side; q.connect(out); q.connect(air); return q; });
    notes.forEach(x => { const o = sound.createBufferSource(), v = sound.createGain(); o.buffer = made[`${x.n} ${x.voice}`]; v.gain.value = x.loud * 0.8; o.connect(v); v.connect(seats[x.voice]); o.start(t0 + x.at); });
    const pc = x => `${Math.round(x * 100)}%`, end = lines[0].length - 1, mine = sound; let told = -1;
    const follow = () => {
      if (sound !== mine) return;
      const t = (mine.currentTime - t0) / BEAT, i = Math.max(0, Math.min(end, Math.floor(t))), part = still.matches || i === end ? 0 : Math.max(0, t - i);
      if (t > end + 4.5) { stop(); return; }
      if (t >= 0) {
        head.removeAttribute("hidden"); head.setAttribute("transform", `translate(${+at.x0 + (i + part) * +at.dx} 0)`);
        dots.forEach((d, j) => { const l = lines[j]; d.setAttribute("cy", +at.y0 - (l[i] + (l[Math.min(end, i + 1)] - l[i]) * part) * +at.dy); });
        if (i !== told) { told = i; say.textContent = `Step ${(i * 50).toLocaleString("en-US")}: ${pc(lines[0][i])} pass, ${pc(lines[1][i])} are truly correct.`; }
      }
      frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
  };
  buttons.forEach(b => b.addEventListener("click", () => playing === b.dataset.run ? stop() : play(b)));
  document.addEventListener("visibilitychange", () => { if (document.hidden && playing) stop(); });
})();
