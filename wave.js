// Every page's footer: pointing at (or tabbing to) "Say hi" makes a small ink hand wave once beside it, then fade.
// Loaded by nav.js. The hand takes no room in the line, so nothing shifts. Mouse and keyboard only; reduced
// motion leaves the link as it is. Decoration only (hidden from screen readers).
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const NS = "http://www.w3.org/2000/svg";
  for (const a of document.querySelectorAll("footer a")) {
    if (a.textContent.trim() !== "Say hi") continue;
    let last = 0;
    const wave = () => {
      const now = performance.now();
      if (now - last < 1600) return;
      last = now;
      const box = document.createElement("span");
      box.className = "wave-hand";
      box.setAttribute("aria-hidden", "true");
      const s = document.createElementNS(NS, "svg");
      s.setAttribute("viewBox", "0 0 16 18");
      s.innerHTML = '<path d="M5 10 V4 a1 1 0 0 1 2 0 V8.5 M7 8 V2.8 a1 1 0 0 1 2 0 V8.5 M9 8.5 V3.8 a1 1 0 0 1 2 0 V9 M11 9.2 V5.8 a1 1 0 0 1 2 0 V11 c0 3.6 -2.1 6 -5 6 c-2 0 -3.1 -1 -4 -2.6 L1.9 11.2 a1 1 0 0 1 1.6 -1.2 L5 12 V10"/>';
      s.addEventListener("animationend", () => box.remove());
      box.appendChild(s);
      a.after(box);
    };
    a.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") wave(); });
    a.addEventListener("focus", () => { if (a.matches(":focus-visible")) wave(); });
  }
})();
