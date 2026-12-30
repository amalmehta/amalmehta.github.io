// Live interests: point at a tile, or tap it, and its drawing plays its motion once, then rests. Pointing again
// plays it again; nothing moves on its own as you scroll.
// (Reduced motion turns every tile animation off in styles.css.)
(() => {
  const tiles = document.querySelectorAll(".tile");
  if (!tiles.length) return;
  const play = tile => {
    if (tile.classList.contains("is-live")) return;
    tile.classList.add("is-live");
    setTimeout(() => tile.classList.remove("is-live"), 4200);  // the longest motion is 2.4s, slowed to 4s by nav.js
  };
  tiles.forEach(t => {
    t.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") play(t); });
    t.addEventListener("touchstart", () => play(t), { passive: true });
  });
})();
