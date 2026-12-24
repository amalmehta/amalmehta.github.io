// Touch screens: the photo viewers and the search box go where the finger takes them. Pull a full-screen picture, a
// trip's photos or the search box down to put it away; swipe a trip's photos left or right for the next one. Let go
// early and it settles back. The ×, the arrows and Esc work as before. A picture that's zoomed in is left alone (a drag
// looks around it), and so is a search list that isn't at its top. Loaded by nav.js on devices with a touch screen.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const find = t => {
    const layer = t.closest?.(".zoom-layer.open");
    if (layer) {
      const big = layer.querySelector(".zoom-img"), scale = +(/scale\(([\d.]+)\)/.exec(big.style.transform) || [0, 1])[1];
      return scale > 1.01 ? null : { el: big, away: () => { back(big, 300); layer.querySelector(".zoom-close").click(); } };
    }
    const trip = t.closest?.("dialog.trip-box[open]");
    if (trip) {
      const many = !trip.querySelector(".trip-next").hidden, el = trip.querySelector("figure");
      return { el, away: () => { trip.close(); el.style.translate = el.style.opacity = ""; }, side: many ? way => trip.querySelector(way < 0 ? ".trip-next" : ".trip-prev").click() : null };
    }
    const search = t.closest?.("dialog.search[open]");
    return search && (search.querySelector("ul")?.scrollTop || 0) <= 0 ? { el: search, away: () => { search.close(); search.style.translate = search.style.opacity = ""; } } : null;
  };
  const put = (el, x, y) => { el.style.translate = `${x}px ${y}px`; el.style.opacity = String(Math.max(0.35, 1 - Math.max(0, y) / 520)); };
  const back = (el, ms = 380) => {
    const from = { translate: el.style.translate || "0px 0px", opacity: el.style.opacity || "1" };
    el.style.translate = el.style.opacity = "";
    if (!still) el.animate([from, { translate: "0px 0px", opacity: "1" }], { duration: ms, easing: "cubic-bezier(.2,.9,.3,1.12)" });
  };
  let g = null;
  addEventListener("touchstart", e => {
    if (g || e.touches.length > 1) { if (g) { back(g.el); g = null; } return; }
    const f = find(e.target); if (!f) return;
    const t = e.touches[0]; g = { ...f, x: t.clientX, y: t.clientY, dx: 0, dy: 0, axis: "", v: 0, last: 0, at: e.timeStamp };
  }, { passive: true });
  addEventListener("touchmove", e => {
    if (!g) return;
    const t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
    if (!g.axis) {
      if (Math.hypot(dx, dy) < 9) return;
      g.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if ((g.axis === "x" && !g.side) || (g.axis === "y" && dy < 0)) { g = null; return; }  // not ours: let the page have it
    }
    if (e.cancelable) e.preventDefault();
    const now = g.axis === "x" ? dx : dy, gone = Math.max(1, e.timeStamp - g.at);
    g.v = 0.6 * g.v + 0.4 * (now - g.last) / gone; g.last = now; g.at = e.timeStamp; g.dx = dx; g.dy = dy;
    g.axis === "x" ? put(g.el, dx, 0) : put(g.el, 0, dy > 0 ? dy : dy / 5);
  }, { passive: false });
  const end = e => {
    if (!g) return;
    const s = g; g = null;
    if (!s.axis) return;
    if (e.type === "touchcancel") { back(s.el); return; }
    if (s.axis === "y") { s.dy > 110 || (s.dy > 30 && s.v > 0.55) ? s.away() : back(s.el); return; }
    const way = Math.sign(s.dx);
    if (Math.abs(s.dx) < 60 && Math.abs(s.v) < 0.45) { back(s.el); return; }
    s.side(way);  // the next photo comes in from the side the finger pulled from
    s.el.style.translate = `${still ? 0 : -way * 90}px 0px`; s.el.style.opacity = still ? "1" : "0.4"; back(s.el, 320);
  };
  addEventListener("touchend", end); addEventListener("touchcancel", end);
})();
