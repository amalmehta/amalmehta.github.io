// Travel: point at a place card that has a pin on the map (Places I'd like to go, Going, Expeditions) and its
// caption says how far it is from home in the Bay Area, counting up the first time ("5,140 miles from home"), as
// the crow flies. The coordinates come from the map's own pins (data-ll, written by tools/make-map.py). Mouse
// only; with reduced motion the number is simply there. Without JavaScript the captions read as written.
// Visitors whose browser region uses metric see kilometres ("8,270 km from home"), as units.js does in the text.
(() => {
  const HOME = [37.77, -122.42];  // San Francisco
  const rad = d => d * Math.PI / 180;
  const miles = ([a, b], [c, d]) => {  // great-circle distance (haversine)
    const h = Math.sin(rad(c - a) / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(rad(d - b) / 2) ** 2;
    return 3958.8 * 2 * Math.asin(Math.sqrt(h));
  };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmt = new Intl.NumberFormat("en-US");
  let region = "US";
  try { region = new Intl.Locale(navigator.language || "en-US").maximize().region || "US"; } catch (e) { /* keep miles */ }
  const metric = !["US", "LR", "MM", "PR", "GU", "VI", "AS", "MP", "UM"].includes(region);
  const unit = metric ? "km" : "miles";
  for (const link of document.querySelectorAll('.travel-map a[href^="#place-"]')) {
    const ll = link.querySelector(".pin:not(.pin-been)[data-ll]")?.dataset.ll.split(",").map(Number);
    const cap = document.querySelector(`${link.getAttribute("href")} figcaption`);
    if (!ll || ll.length !== 2 || !cap) continue;
    const n = Math.round(miles(HOME, ll) * (metric ? 1.609344 : 1) / 10) * 10;
    const far = document.createElement("span");
    far.className = "far";
    far.setAttribute("aria-hidden", "true");  // decoration; the caption already names the place
    cap.append(far);
    let counted = false;
    const fig = cap.closest("figure");
    fig.classList.add("far-host");  // the distance sits over the drawing's corner, so nothing shifts
    fig.addEventListener("pointerenter", e => {
      if (e.pointerType !== "mouse") return;
      fig.classList.add("far-shown");
      if (counted || reduce) { far.textContent = `${fmt.format(n)} ${unit} from home`; return; }
      counted = true;
      const t0 = performance.now();
      const step = now => {
        const k = Math.min(1, (now - t0) / 900), ease = 1 - (1 - k) ** 3;
        far.textContent = `${fmt.format(Math.round(n * ease / 10) * 10)} ${unit} from home`;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    fig.addEventListener("pointerleave", () => fig.classList.remove("far-shown"));
  }
})();
