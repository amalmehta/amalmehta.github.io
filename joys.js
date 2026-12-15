// Interests, Little joys: the first time each drawing comes into view, it's drawn in as a pale sketch, sweeping
// from one corner to the other, then colours in. Once only. Without JS, or with reduced motion, the drawings are
// simply there in colour.
(() => {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const figs = [...document.querySelectorAll("#joys .inspo-card .photo")].filter(f => f.querySelector("img"));
  const io = new IntersectionObserver(es => {
    for (const e of es) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      const f = e.target, img = f.querySelector("img");
      const go = () => requestAnimationFrame(() => {
        f.classList.add("joy-drawn");
        setTimeout(() => f.classList.add("joy-coloured"), 1300);
      });
      img.complete ? go() : img.addEventListener("load", go, { once: true });
    }
  }, { threshold: 0.4 });
  for (const f of figs) { f.classList.add("joy-sketch"); io.observe(f); }
})();
