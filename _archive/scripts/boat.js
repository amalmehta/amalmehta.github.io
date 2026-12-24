// Things I'm thinking about, Ideas I won't get to: point at an idea and a small paper boat sets off under it,
// drifting across with a little bob and fading out at the far side, like letting it go. Once per point; mouse
// only. With reduced motion nothing moves. Decoration only (hidden from screen readers).
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const NS = "http://www.w3.org/2000/svg";
  for (const li of document.querySelectorAll("#ideas .inspo-item")) {
    let sailing = false;
    li.addEventListener("pointerenter", e => {
      if (e.pointerType !== "mouse" || sailing) return;
      sailing = true;
      const s = document.createElementNS(NS, "svg");
      s.setAttribute("class", "idea-boat");
      s.setAttribute("viewBox", "0 0 22 14");
      s.setAttribute("aria-hidden", "true");
      s.innerHTML = '<path d="M1 7 L6 7 L8.5 2 L11 7 L13.5 2 L16 7 L21 7 L17 12 H5 Z"/><path class="wake" d="M-6 13.5 Q-3 12.5 0 13.5 T6 13.5"/>';
      s.style.setProperty("--dist", `${Math.max(80, li.clientWidth - 40)}px`);
      s.addEventListener("animationend", ev => { if (ev.target === s) { s.remove(); sailing = false; } });
      li.appendChild(s);
    });
  }
})();
