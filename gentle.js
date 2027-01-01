// Every page with the menu: while a drawing or screenshot is still loading, its space shows a soft warm wash.
// (Travel, the photos in a piece and the portrait are left alone.) Loaded by nav.js.
(() => {
  for (const img of document.querySelectorAll("main img")) {
    if (img.complete || img.closest(".photos-page .photo, .writing-photo, .portrait") || img.width < 120) continue;
    img.classList.add("img-wait");
    const done = () => img.classList.remove("img-wait");
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
  }
})();
