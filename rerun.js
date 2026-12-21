// Case studies, Rerun it: the first time the box comes into view, its commands type themselves in line by line
// behind a caret, then rest. A small "Copy" in its corner copies them all and says "Copied" for a moment, with a
// small ink tick that draws itself (the same tick as the email's Copy).
// Without JavaScript the commands are simply there; with reduced motion they're there and Copy still works.
(() => {
  const pre = document.querySelector(".rerun pre");
  const code = pre && pre.querySelector("code");
  if (!code) return;
  const text = code.textContent;

  // Copy, in a frame around the box so it stays put when a long line scrolls sideways
  const box = document.createElement("div");
  box.className = "rerun-box";
  pre.before(box);
  box.appendChild(pre);
  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "rerun-copy";
  copy.textContent = "Copy";
  copy.setAttribute("aria-label", "Copy the commands");
  box.appendChild(copy);
  let reset = 0;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(text);
      copy.textContent = "Copied";
      copy.insertAdjacentHTML("afterbegin", '<svg class="copy-tick" viewBox="0 0 12 10" aria-hidden="true"><path pathLength="1" d="M1.5 5.5 L4.6 8.4 L10.5 1.6"/></svg>');
    }
    catch { getSelection().selectAllChildren(code); copy.textContent = "Selected"; }
    clearTimeout(reset);
    reset = setTimeout(() => { copy.textContent = "Copy"; }, 1800);
  });

  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const lines = text.split("\n");
  pre.setAttribute("aria-label", text);  // screen readers get the whole thing at once
  code.textContent = "";
  const typed = document.createTextNode("");
  const caret = document.createElement("span");
  caret.className = "rerun-caret";
  caret.setAttribute("aria-hidden", "true");
  const rest = document.createElement("span");  // what's still to type holds its place, so the box keeps its size
  rest.className = "rerun-rest";
  rest.setAttribute("aria-hidden", "true");
  rest.textContent = text;
  code.append(typed, caret, rest);
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    const PER_LINE = 380, PAUSE = 140;  // ms to type a line, and the rest before the next
    let t0 = 0;
    const frame = now => {
      t0 ||= now;
      const el = now - t0, i = Math.min(lines.length - 1, Math.floor(el / (PER_LINE + PAUSE)));
      const k = Math.min(1, (el - i * (PER_LINE + PAUSE)) / PER_LINE);
      typed.data = lines.slice(0, i).map(l => l + "\n").join("") + lines[i].slice(0, Math.ceil(lines[i].length * k));
      rest.textContent = text.slice(typed.data.length);
      if (i === lines.length - 1 && k === 1) { typed.data = text; rest.remove(); caret.classList.add("rest"); return; }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }, { threshold: 0.6 });
  io.observe(pre);
})();
