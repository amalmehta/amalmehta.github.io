// Profile: the "Now" chip rests on its first phrase. Pointing at it turns it over, every few seconds, through
// what's current (its data-also list, taken from Interests → Now): researching, reading, thinking about; each
// phrase slides up and out as the next slides in. Leaving it lets it rest again on the first. (Until 2026-11-30
// it turned over on its own; now nothing on the site moves unless you reach for it.) Screen readers hear the
// first phrase only, as written.
// With reduced motion, or without JavaScript, it just says the first one.
(() => {
  const chip = document.querySelector(".status-chip[data-also]");
  const what = chip && chip.querySelector(".now-what");
  if (!what || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const phrases = [what.textContent, ...chip.dataset.also.split("|").map(p => p.trim()).filter(Boolean)];
  if (phrases.length < 2) return;
  chip.setAttribute("aria-label", chip.textContent.trim());  // the chip keeps saying its first phrase to screen readers
  let k = 0, pointing = false;
  const show = (i) => {
    what.classList.add("now-out");
    setTimeout(() => {
      k = i;
      what.textContent = phrases[k];
      what.classList.remove("now-out");
      what.classList.add("now-in");
      requestAnimationFrame(() => requestAnimationFrame(() => what.classList.remove("now-in")));
    }, 280);
  };
  chip.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { pointing = true; show((k + 1) % phrases.length); } });
  chip.addEventListener("pointerleave", () => { pointing = false; if (k) show(0); });
  const turn = () => {
    if (!pointing || document.hidden) return;
    what.classList.add("now-out");
    setTimeout(() => {
      k = (k + 1) % phrases.length;
      what.textContent = phrases[k];
      what.classList.remove("now-out");
      what.classList.add("now-in");
      requestAnimationFrame(() => requestAnimationFrame(() => what.classList.remove("now-in")));
    }, 280);
  };
  setInterval(turn, 3800);
})();
