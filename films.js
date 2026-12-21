// Interests, Films I love: pointing at (or tapping) a film's tile plays a bit of it, once, in place of the
// usual bounce: Inception's top spins and starts to wobble (and keeps us guessing), The Matrix rains green
// code behind its pill, Interstellar's ring turns all the way round its planet, and Ratatouille's chef's hat
// puffs up twice. Shows I've loved do the same: The Buried Life's list ticks itself off, Yes Theory's compass
// needle swings and settles, Psych's pineapple wobbles, Avatar's air swirls round, and Community's columns rise.
// Added only with JavaScript; reduced motion leaves the tiles still. Decoration only.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const sections = ["media", "shows"].map(id => document.getElementById(id)).filter(Boolean);  // Films I love, Shows I've loved
  const KEYS = { "inception": "inception", "the matrix": "matrix", "interstellar": "interstellar", "ratatouille": "ratatouille",
    "the buried life": "buried", "yes theory": "yes", "psych": "psych", "avatar: the last airbender": "avatar", "community": "community" };
  const NS = "http://www.w3.org/2000/svg";
  for (const tile of sections.flatMap(s => [...s.querySelectorAll(".tile")])) {
    const key = KEYS[tile.querySelector("h3")?.textContent.trim().toLowerCase()];
    if (!key) continue;
    tile.classList.add(`film-${key}`);
    if (key === "matrix") {  // three columns of code, behind the pill
      const svg = tile.querySelector(".tile-icon");
      const rain = document.createElementNS(NS, "g");
      rain.setAttribute("class", "code-rain");
      [[5, 0], [11.5, 0.35], [18, 0.15]].forEach(([x, d]) => {
        const col = document.createElementNS(NS, "g");
        col.style.setProperty("--d", `${d}s`);
        for (let k = 0; k < 4; k++) {
          const r = document.createElementNS(NS, "rect");
          Object.entries({ x: x - 0.9, y: 1 + k * 3.2, width: 1.8, height: 2, rx: 0.4 }).forEach(([a, v]) => r.setAttribute(a, v));
          r.style.opacity = (0.35 + k * 0.2).toFixed(2);
          col.appendChild(r);
        }
        rain.appendChild(col);
      });
      svg.prepend(rain);
    }
  }
})();
