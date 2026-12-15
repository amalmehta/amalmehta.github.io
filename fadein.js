// Every page with the menu: pictures that load as you scroll (loading="lazy") fade in softly when they arrive,
// instead of popping in. Ones already loaded show at once. Pictures with their own entrance are left alone: Travel's
// developing drawings and a piece's photos (develop.js), Little joys (joys.js), the portrait (portrait.js).
// With reduced motion nothing changes. Loaded by nav.js.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const own = ".photos-page .photo, .writing-photo, #joys, .portrait, .trip-peek, .zoom-layer";
  for (const img of document.querySelectorAll('img[loading="lazy"]')) {
    if (img.complete || img.closest(own)) continue;
    img.classList.add("img-wait");
    const show = () => { img.classList.add("img-in"); img.classList.remove("img-wait"); };
    img.addEventListener("load", () => requestAnimationFrame(show), { once: true });
    img.addEventListener("error", show, { once: true });
  }
})();
