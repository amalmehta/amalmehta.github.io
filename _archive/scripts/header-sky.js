// Cut from nav.js on 2026-12-24: the sun or moon on the header's bottom line, and the shooting star.
// Every page, the header: a tiny sun or moon rides the header's bottom line, sitting where it is in the sky for
// the visitor's own clock (sunrise at the left edge around 6 am, sunset at the right around 6 pm, then the moon
// crosses overnight), with a soft glow that warms at dawn and dusk and cools at night. It moves on its own a
// little each minute. Decoration only.
(() => {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const sky = document.createElement("span");
  sky.className = "sky";
  sky.setAttribute("aria-hidden", "true");
  sky.innerHTML = '<span class="sky-glow"></span><span class="sky-body"></span>';
  header.appendChild(sky);
  const NAMES = ["--bg", "--surface", "--line", "--page", "--faint"];
  const rgb = v => { const m = v.trim().match(/^#([0-9a-f]{6})$/i); return m ? [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)) : null; };
  let blending = 0, watch = null;
  const clear = root => { cancelAnimationFrame(blending); watch?.disconnect(); NAMES.forEach(n => root.style.removeProperty(n)); };
  const dusk = (root, evening) => {
    clear(root);
    const read = () => NAMES.map(n => rgb(getComputedStyle(root).getPropertyValue(n)));
    const from = read();
    root.toggleAttribute("data-evening", evening);
    const to = read(), theme = root.getAttribute("data-theme"), t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / 60000), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      if (k >= 1 || root.getAttribute("data-theme") !== theme) { clear(root); return; }
      NAMES.forEach((n, i) => { if (from[i] && to[i]) root.style.setProperty(n, `rgb(${from[i].map((c, j) => Math.round(c + (to[i][j] - c) * e)).join(", ")})`); });
      blending = requestAnimationFrame(step);
    };
    blending = requestAnimationFrame(step);
    watch = new MutationObserver(() => clear(root));  // a theme switch ends the blend at once
    watch.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  };
  const place = () => {
    const d = new Date(), h = d.getHours() + d.getMinutes() / 60;
    const day = h >= 6 && h < 18;
    const t = day ? (h - 6) / 12 : ((h + 6) % 24) / 12;   // 0 → 1 across the sky
    const phase = h >= 5 && h < 7.5 ? "dawn" : h >= 7.5 && h < 17 ? "day" : h >= 17 && h < 19.5 ? "dusk" : "night";
    sky.style.setProperty("--sky-x", `${(3 + t * 94).toFixed(2)}%`);
    sky.style.setProperty("--sky-lift", (Math.sin(Math.PI * t)).toFixed(3));
    sky.dataset.phase = phase;
    sky.classList.toggle("moon", !day);
    // Evening paper (2026-11-30): after sunset the page's paper warms and dims a shade, like lamplight
    // If it turns while someone is reading, the paper's colours shift over about a minute, like light fading or
    // coming up, instead of all at once: the old and new colours are blended frame by frame on the page's own
    // colour names, then handed back to the stylesheet. Switching the theme meanwhile ends the blend at once.
    const root = document.documentElement, evening = !day || phase === "dusk";
    if (root.classList.contains("paper-live") && root.hasAttribute("data-evening") !== evening
      && !matchMedia("(prefers-reduced-motion: reduce)").matches) dusk(root, evening);
    else root.toggleAttribute("data-evening", evening);
    requestAnimationFrame(() => root.classList.add("paper-live"));  // later changes fade slowly
    // The tab icon follows the same sky: a sun by day, a low orange sun at dawn and dusk, the moon at night.
    // (Browsers that only show the PNG icon keep the plain monogram.)
    if (icon) {
      const want = `${root}favicon-${!day ? "night" : phase === "day" ? "day" : "dusk"}.svg`;
      if (icon.getAttribute("href") !== want) icon.setAttribute("href", want);
    }
  };
  const icon = document.querySelector('link[rel="icon"][type="image/svg+xml"]');
  const root = icon ? icon.getAttribute("href").replace(/favicon[^/]*\.svg$/, "") : "";
  place();
  setInterval(place, 60000);
  // Shooting star (2026-12-20): at night, once a visit, a faint streak crosses the header sky a moment after the
  // page opens, then it's gone. Reduced motion skips it.
  let seen = true;
  try { seen = sessionStorage.getItem("shooting-star") === "1"; } catch (e) { /* private mode: none */ }
  if (!seen && sky.classList.contains("moon") && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    try { sessionStorage.setItem("shooting-star", "1"); } catch (e) { /* fine */ }
    setTimeout(() => {
      const star = document.createElement("span");
      star.className = "sky-star";
      const x = parseFloat(sky.style.getPropertyValue("--sky-x")) || 50;
      const left = x > 50 ? 12 + Math.random() * 25 : 55 + Math.random() * 25;   // across the sky from the moon
      star.style.setProperty("left", `${left.toFixed(1)}%`);
      star.style.setProperty("top", `${(10 + Math.random() * 25).toFixed(1)}%`);
      star.addEventListener("animationend", () => star.remove());
      sky.appendChild(star);
    }, 2200);
  }
})();

