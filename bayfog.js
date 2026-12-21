// Profile intro: pointing at "San Francisco Bay Area" shows a small glimpse above it, in the same box as the Outside
// work glimpses: an ink Golden Gate Bridge draws itself, then a bank of fog rolls in under the deck from the
// ocean side, once each time it's shown. Mouse only, since the words aren't a link. Decoration only (hidden from
// screen readers); with reduced motion the bridge and fog are simply there.
(() => {
  const line = document.querySelector(".hero-sub .wide-only");
  const PHRASE = "San Francisco Bay Area";
  const text = line && [...line.childNodes].find(n => n.nodeType === 3 && n.data.includes(PHRASE));
  if (!text) return;
  const at = text.data.indexOf(PHRASE);
  const rest = text.splitText(at);
  rest.splitText(PHRASE.length);
  const bay = document.createElement("span");
  bay.className = "bay-words";
  rest.replaceWith(bay);
  bay.append(rest);

  const peek = document.createElement("span");
  peek.className = "game-peek bay-peek";
  peek.setAttribute("aria-hidden", "true");
  // 160 × 72: water at 62, the deck at 44, two towers, the main cable sagging between them
  peek.innerHTML = '<svg viewBox="0 0 160 72">'
    + '<path class="pk-ground" d="M8 62H152"/>'
    + '<g class="bay-ink">'
    + '<path pathLength="1" d="M50 62V12M56 62V12M50 20H56M50 32H56M110 62V12M116 62V12M110 20H116M110 32H116"/>'
    + '<path pathLength="1" d="M6 44H154"/>'
    + '<path pathLength="1" d="M6 40Q30 34 53 12Q80 46 113 12Q136 34 154 40"/>'
    + '</g>'
    + '<path class="bay-fog" d="M-6 60V50Q4 42 16 46Q24 38 36 44Q46 36 58 43Q70 37 80 45Q92 39 102 46Q110 42 118 48V60Z"/>'
    + '<text class="gp-label" x="12" y="15">Golden Gate</text>'
    + '</svg>';
  const p = line.closest("p");
  p.classList.add("has-peeks");
  p.appendChild(peek);
  const place = () => {
    const r = bay.getClientRects()[0], box = p.getBoundingClientRect();
    const x = Math.max(80, Math.min(box.width - 80, r.left - box.left + r.width / 2));
    peek.style.setProperty("--peek-x", `${x}px`);
    peek.style.setProperty("--peek-y", `${r.top - box.top}px`);
  };
  bay.addEventListener("pointerenter", e => {
    if (e.pointerType !== "mouse") return;
    place();
    peek.classList.remove("on", "bay-play");
    void peek.offsetWidth;  // restart the drawing
    peek.classList.add("on", "bay-play");
  });
  bay.addEventListener("pointerleave", () => peek.classList.remove("on"));
})();
