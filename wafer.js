// Profile, WaferSat: press "Send one" and a small chip leaves the Sun for Alpha Centauri, with two clocks under it:
// years on Earth and years on board. The numbers are special relativity at a steady quarter of light speed (the
// speed UC Santa Barbara's group gives for a wafer) over 4.344 light-years, leaving out the short push at the start:
// 17.4 years on Earth, 16.8 on board. Nothing moves until it's pressed. With reduced motion the chip is simply
// there and the clocks show the end. Without JavaScript only the sentence shows.
(() => {
  const line = document.querySelector("#wafersat-2016 .wafer-line");
  if (!line) return;
  const SPEED = 0.25, FAR = 4.344, EARTH = FAR / SPEED, BOARD = EARTH * Math.sqrt(1 - SPEED * SPEED);
  const FROM = 26, TO = 352, LASTS = 7000;
  const box = document.createElement("div");
  box.className = "wafer";
  box.innerHTML = '<svg viewBox="0 0 400 64" aria-hidden="true">'
    + '<line class="way" x1="26" y1="26" x2="366" y2="26"/><line class="beam" x1="26" y1="26" x2="26" y2="26"/>'
    + '<circle class="sun" cx="14" cy="26" r="7"/><circle class="far-star" cx="374" cy="23" r="4.5"/><circle class="far-star" cx="384" cy="29" r="3.5"/>'
    + '<text x="4" y="54">Sun</text><text x="396" y="54" text-anchor="end">Alpha Centauri</text>'
    + '<g class="chip"><rect x="-6" y="-6" width="12" height="12" rx="1.5"/><path d="M-3 -2H3M-3 1H1M-3 3.5H3"/></g></svg>'
    + '<div class="wafer-foot"><button type="button">Send one</button><span class="wafer-clocks" role="status"></span></div>';
  line.after(box);
  const chip = box.querySelector(".chip"), beam = box.querySelector(".beam"), button = box.querySelector("button");
  const clocks = box.querySelector(".wafer-clocks");
  const place = f => {
    const x = FROM + (TO - FROM) * f;
    chip.setAttribute("transform", `translate(${x.toFixed(1)} 26)`);
    beam.setAttribute("x2", x.toFixed(1));
    beam.style.opacity = f > 0 && f < 0.3 ? (0.7 * (1 - f / 0.3)).toFixed(2) : 0;  // the laser only pushes near home
  };
  const tell = f => { clocks.textContent = `${(EARTH * f).toFixed(1)} years on Earth, ${(BOARD * f).toFixed(1)} on board`; };
  let frame = 0;
  place(0);
  button.addEventListener("click", () => {
    cancelAnimationFrame(frame);
    const done = () => { place(1); clocks.removeAttribute("aria-hidden"); tell(1); clocks.append(", at a quarter of light speed"); button.textContent = "Send another"; };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { done(); return; }
    clocks.setAttribute("aria-hidden", "true");  // a screen reader hears the arrival, not every tick
    const start = performance.now();
    const step = now => {
      const f = Math.min(1, Math.max(0, (now - start) / LASTS));
      if (f === 1) { done(); return; }
      place(f); tell(f);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  });
})();
