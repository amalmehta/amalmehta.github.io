// Travel, Places I've been: the first time each card comes into view, once its drawing has developed (develop.js),
// a small ink passport stamp ("Been") presses onto the drawing's top corner, each at its own slight tilt, and
// stays. With reduced motion the stamps are simply there. Without JavaScript there are none. Decoration only.
(() => {
  const cards = [...document.querySelectorAll(".wishlist.been .photo")].filter(c => c.querySelector("img"));
  if (!cards.length) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window);
  const NS = "http://www.w3.org/2000/svg";
  const io = reduce ? null : new IntersectionObserver(es => {
    for (const e of es) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      e.target.classList.add("stamped");
    }
  }, { threshold: 0.6 });
  cards.forEach((card, i) => {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("class", "been-stamp");
    s.setAttribute("viewBox", "0 0 64 64");
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<circle cx="32" cy="32" r="28"/><circle cx="32" cy="32" r="23" class="thin"/>'
      + '<path class="thin" d="M13 26h38M13 38h38"/><text x="32" y="35.6" text-anchor="middle">BEEN</text>';
    s.style.setProperty("--tilt", `${(-15 + ((i * 7) % 11)).toFixed(0)}deg`);  // a steady scatter, not random each visit
    card.classList.add("been-card");
    card.querySelector("img").after(s);
    if (reduce) card.classList.add("stamped", "stamped-still");
    else io.observe(card);
  });
})();
