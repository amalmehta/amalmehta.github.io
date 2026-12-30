// Profile: the portrait.
// Phones have no hover, so a tap on the portrait shows the small INFP under it (styles.css shows it on hover),
// and another tap hides it.
(() => {
  const box = document.querySelector(".hero .portrait-box");
  if (!box || !matchMedia("(hover: none)").matches) return;
  box.addEventListener("click", () => box.classList.toggle("tapped"));
})();
