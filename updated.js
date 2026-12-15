// Header: "Evolving site · Nov 2026" turns into how long ago the site last changed. GitHub Pages stamps
// every file with the time of the last deploy, so the page's own Last-Modified is when it last went live.
// Older than a month, or with no stamp, it keeps the month.
// And if the site went live again after the newest change you saw on What changed (changes.js keeps that in this
// browser), a small warm dot glows once beside it. Opening What changed clears it.
(() => {
  const time = document.querySelector(".nav-status time");
  const when = Date.parse(document.lastModified);
  if (!time || !when || !("RelativeTimeFormat" in Intl)) return;
  const show = () => {
    const s = (Date.now() - when) / 1000;
    if (s < 0 || s > 30 * 86400) return;
    const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto", style: "short" });
    const ago = s < 60 ? "just now"
      : s < 3600 ? rtf.format(-Math.round(s / 60), "minute")
      : s < 86400 ? rtf.format(-Math.round(s / 3600), "hour")
      : rtf.format(-Math.round(s / 86400), "day");
    time.textContent = `updated ${ago}`;
    time.dateTime = new Date(when).toISOString();
    time.title = new Date(when).toLocaleString();
  };
  show();
  setInterval(show, 60000);
  try {
    const seen = +(localStorage.getItem("changes-seen") || 0) * 1000;
    // a deploy lands a few minutes after its change is written, so allow 20 minutes before calling it news
    if (seen && when > seen + 20 * 60000 && !document.querySelector(".changes li[data-t]")) {
      const dot = document.createElement("span");
      dot.className = "news-dot";
      dot.setAttribute("aria-label", "new since you last looked");
      time.after(dot);
    }
  } catch (e) { /* private mode: no dot */ }
})();
