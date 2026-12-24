// Profile: the pencil-sketch portrait is revealed by a soft sweep, as if being drawn, the first time the profile
// opens in a visit. The rings around it ease in after.
// Without JS, or with reduced motion, it's simply shown.
(() => {
  const img = document.querySelector(".hero .portrait");
  if (!img || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try { if (sessionStorage.getItem("portrait-drawn") === "1") return; sessionStorage.setItem("portrait-drawn", "1"); } catch (e) { return; }
  img.classList.add("sketching");
  img.addEventListener("animationend", () => img.classList.remove("sketching"), { once: true });
})();

// Phones have no hover, so a tap on the portrait shows the small INFP under it (styles.css shows it on hover),
// and another tap hides it.
(() => {
  const box = document.querySelector(".hero .portrait-box");
  if (!box || !matchMedia("(hover: none)").matches) return;
  box.addEventListener("click", () => box.classList.toggle("tapped"));
})();
