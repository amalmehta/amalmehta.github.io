# Saved for later: the portrait's sweep, 2026-12-30

Cut from the Profile. The portrait is there from the start. The full earlier files are in git at 0a9ae27.

## portrait.js, the first part

````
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
````

## styles.css

````
/* portrait.js: the portrait is swept in like a pencil drawing, then its rings ease in */
.portrait.sketch-wait, .portrait.sketching { box-shadow: 0 0 0 0 var(--bg), 0 0 0 0 var(--accent), 0 0 0 0 var(--bg), 0 0 0 0 transparent; }
.portrait.sketch-wait { opacity: 0; }
.portrait.sketching { -webkit-mask: linear-gradient(110deg, #000 42%, transparent 58%) 100% 0 / 260% 100% no-repeat; mask: linear-gradient(110deg, #000 42%, transparent 58%) 100% 0 / 260% 100% no-repeat; animation: portrait-sweep 1.8s cubic-bezier(.45,.05,.35,1) 0.15s forwards; }
@keyframes portrait-sweep { to { -webkit-mask-position: 0 0; mask-position: 0 0; } }
````
