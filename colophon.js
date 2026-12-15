// Colophon, two live touches:
//  1. Type: a slider sets both specimens' weight anywhere from 400 to 600 (the fonts are variable).
//  2. Colour: each swatch shows its value in the theme you're looking at, and for inks, its contrast on the
//     paper. Both follow the light and dark switch, and the evening paper.
// Without JavaScript the specimens rest at their own weights and the swatches show their colours by name.
(() => {
  const slider = document.querySelector("#spec-w");
  if (slider) {
    const out = document.querySelector('output[for="spec-w"]'), specs = document.querySelectorAll(".specimen");
    const set = () => { for (const s of specs) s.style.fontWeight = slider.value; out.textContent = slider.value; };
    slider.closest("[hidden]")?.removeAttribute("hidden");
    slider.addEventListener("input", set);
    set();
  }
  document.querySelector(".col-d")?.removeAttribute("hidden");

  const INKS = new Set(["text", "muted", "faint", "accent", "warm", "been", "redline"]);
  const rgb = c => (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
  const hex = c => "#" + rgb(c).map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
  const lum = c => rgb(c).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  // read each colour from a bare probe, since the paper and the chips fade between themes
  const probe = document.createElement("span");
  probe.hidden = true;
  document.body.append(probe);
  const token = t => { probe.style.color = `var(--${t})`; return getComputedStyle(probe).color; };
  const fill = () => {
    const paper = token("bg");
    for (const sw of document.querySelectorAll(".sw")) {
      const c = token(sw.dataset.t);
      sw.querySelector(".sw-hex").textContent = hex(c) + (INKS.has(sw.dataset.t) ? ` · ${ratio(c, paper).toFixed(1)}:1` : "");
    }
  };
  fill();
  addEventListener("themechange", () => requestAnimationFrame(fill));
  new MutationObserver(() => requestAnimationFrame(fill)).observe(document.documentElement, { attributes: true, attributeFilter: ["data-evening", "data-theme"] });
})();
