// Every page with the menu: buttons, chips and cards that go somewhere give a little under a press, like something
// soft, and ease back when let go. Drawn over the page's own styles, so nothing about their layout changes. With
// reduced motion (or Still the page) nothing moves. Loaded by nav.js.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !Element.prototype.animate) return;
  const SOFT = "button, summary, .chip, .nav-links a, .links a, .download, .next-card, .tile[tabindex], .kind";
  let held = null;
  const small = el => { const w = el.offsetWidth; return w > 500 ? 0.992 : w > 200 ? 0.98 : 0.955; };
  const press = e => {
    if (e.button) return;
    const el = e.target.closest?.(SOFT);
    if (!el || el.disabled || el.closest("canvas, .pong, .math3d-controls") || getComputedStyle(el).display === "inline") return;
    const from = parseFloat(getComputedStyle(el).scale) || 1;  // some already sit a little larger under the pointer
    held = { el, from, to: from * small(el), at: performance.now() };
    held.move = el.animate({ scale: [String(from), String(held.to)] }, { duration: 110, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" });
  };
  const release = () => {
    if (!held) return;
    const { el, from, to, at, move } = held; held = null;
    setTimeout(() => {  // a quick tap still shows
      move.cancel();
      el.animate({ scale: [String(to), String(from + (from - to) * 0.22), String(from)], offset: [0, 0.45, 1] }, { duration: 340, easing: "ease-out" });
    }, Math.max(0, 90 - (performance.now() - at)));
  };
  addEventListener("pointerdown", press, { passive: true });
  ["pointerup", "pointercancel", "blur"].forEach(n => addEventListener(n, release, { passive: true }));
})();
