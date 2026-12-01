// What I try to live by, My predictions: under "I'll mark each one right or wrong in October 2027", a thin line
// shows how far through that year it is ("2 of 12 months"). It fills once, the first time it's seen, then rests;
// coming back later finds it a little further along. Worked out from today's date in the visitor's browser.
// Without JavaScript the sentence says it all; with reduced motion the line is simply at its place.
(() => {
  const note = document.querySelector(".belief-note[data-from][data-check]");
  if (!note) return;
  const from = new Date(note.dataset.from + "T00:00:00"), to = new Date(note.dataset.check + "T00:00:00");
  const frac = Math.max(0, Math.min(1, (Date.now() - from) / (to - from)));
  const months = Math.round(frac * 12);
  const clock = document.createElement("div");
  clock.className = "pred-clock";
  clock.setAttribute("aria-label", frac >= 1 ? "Time to check them" : `${months} of 12 months until checking`);
  clock.setAttribute("role", "img");
  const track = document.createElement("span");
  track.className = "pred-track";
  const fill = document.createElement("span");
  fill.className = "pred-fill";
  track.appendChild(fill);
  const label = document.createElement("span");
  label.className = "pred-label";
  label.setAttribute("aria-hidden", "true");
  label.textContent = frac >= 1 ? "Time to check" : `${months} of 12 months`;
  clock.append(track, label);
  note.after(clock);
  const set = () => fill.style.setProperty("--frac", frac.toFixed(3));
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { set(); return; }
  // The predictions sit in a tab, so this waits until that tab is open and the line is on screen
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    requestAnimationFrame(() => requestAnimationFrame(set));
  }, { threshold: 1 });
  io.observe(track);
})();
