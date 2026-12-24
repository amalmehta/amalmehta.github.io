// The profile's North star: the Belief card shows one of my current beliefs, a different one each visit, and a press
// shows the next. With arrivals on (paper.js), it fades through my current beliefs once, starting from a different one each
// visit, and comes to rest on the first. It holds while a cursor or keyboard is on it, and a tap holds or resumes it.
// Without JS, or with reduced motion, it stays on the first line.
(() => {
  const line = document.querySelector(".ns-text[data-lines]");
  if (!line || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const lines = JSON.parse(line.dataset.lines), EVERY = 7000, FADE = 400;
  let at = Math.floor(Math.random() * lines.length), hovered = false, focused = false, held = false;
  // Every other line once, in order from wherever it starts, ending on the first.
  const queue = [...lines.keys()].slice(at + 1).concat([...lines.keys()].slice(1, at), [0]);

  // Room for the longest line, so the page below doesn't shift as they change.
  const fit = () => {
    line.style.minHeight = "";
    let tallest = 0;
    const shown = line.textContent;
    for (const text of lines) { line.textContent = text; tallest = Math.max(tallest, line.offsetHeight); }
    line.textContent = shown;
    line.style.minHeight = `${tallest}px`;
  };

  if (!window.arrivals) {  // one belief a visit; a press shows the next
    line.textContent = lines[at];
    line.classList.add("rotating");
    line.tabIndex = 0;
    line.setAttribute("role", "button");
    line.title = "Press for the next one";
    line.setAttribute("aria-live", "polite");
    fit();
    new ResizeObserver(() => requestAnimationFrame(fit)).observe(line.parentElement);
    const next = () => { at = (at + 1) % lines.length; line.textContent = lines[at]; };
    line.addEventListener("click", next);
    line.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); next(); } });
    return;
  }
  line.textContent = lines[at];
  line.classList.add("rotating");
  line.tabIndex = 0;
  fit();
  new ResizeObserver(() => requestAnimationFrame(fit)).observe(line.parentElement);

  line.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hovered = true; });
  line.addEventListener("pointerleave", () => { hovered = false; });
  line.addEventListener("focus", () => { focused = line.matches(":focus-visible"); });
  line.addEventListener("blur", () => { focused = false; });
  line.addEventListener("pointerup", e => { if (e.pointerType !== "mouse") held = !held; });

  const timer = setInterval(() => {
    if (hovered || focused || held || document.hidden) return;
    if (!queue.length) { clearInterval(timer); return; }
    at = queue.shift();
    line.classList.add("fading");
    setTimeout(() => {
      line.textContent = lines[at];
      line.classList.remove("fading");
    }, FADE);
  }, EVERY);
})();
