// Every page with the menu: point at a date (a <time datetime="2026-11-20"> or "2026-11") and how long ago it was
// shows above it ("3 weeks ago"), worked out from today in the visitor's browser. On touch screens a tap shows it.
// Left out: dates still to come, the header's "updated" note, upcoming events (they count down already) and the
// questions on Things I'm thinking about (they say how long they've been open). Loaded by nav.js.
(() => {
  const DAY = 86400000;
  const now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const skip = ".nav-status, .events" + (document.querySelector('script[src="ticking.js"]') ? ", .when" : "");
  const plural = (n, unit) => `${n} ${unit}${n === 1 ? "" : "s"} ago`;
  const words = iso => {
    const [y, m, d] = iso.split("-").map(Number);
    if (!y || !m) return "";
    if (!d) {  // a month: count whole months back from this one
      const months = (now.getFullYear() - y) * 12 + now.getMonth() + 1 - m;
      if (months < 0) return "";
      return months === 0 ? "this month" : months === 1 ? "last month" : months < 12 ? plural(months, "month") : plural(Math.floor(months / 12), "year");
    }
    const days = Math.round((today - Date.UTC(y, m - 1, d)) / DAY);
    if (days < 0) return "";
    if (days === 0) return "today";
    if (days === 1) return "yesterday";
    if (days < 14) return plural(days, "day");
    if (days < 60) return plural(Math.floor(days / 7), "week");
    if (days < 365) return plural(Math.round(days / 30.44), "month");
    return plural(Math.floor(days / 365.25), "year");
  };
  for (const t of document.querySelectorAll("time[datetime]")) {
    if (t.closest(skip) || t.closest("[hidden]")) continue;
    const ago = words(t.getAttribute("datetime"));
    if (!ago) continue;
    t.dataset.ago = ago;
    t.classList.add("has-ago");
    t.addEventListener("click", e => {  // touch: a tap shows it; tap again or elsewhere to hide
      if (matchMedia("(hover: hover)").matches || t.closest("a")) return;
      for (const o of document.querySelectorAll("time.ago-shown")) if (o !== t) o.classList.remove("ago-shown");
      t.classList.toggle("ago-shown");
      e.stopPropagation();
    });
  }
  document.addEventListener("click", () => { for (const o of document.querySelectorAll("time.ago-shown")) o.classList.remove("ago-shown"); });
})();
