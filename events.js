// Interests and Athletics: each upcoming event or race says how far off it is, like the next trip on Travel:
// "In 136 days", "Tomorrow", or "Tonight" on the day. Worked out from today's date in the visitor's browser.
// A film's release date (.release) says "Out now" from that day on, until the tile moves to Films I love.
(() => {
  const today = Date.parse(new Date().toLocaleDateString("en-CA"));
  for (const time of document.querySelectorAll(".events time[datetime], .race-when time[datetime]")) {
    const day = time.getAttribute("datetime");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) continue;
    const days = Math.round((Date.parse(day) - today) / 86400000);
    if (days < 0) continue;
    const tag = document.createElement("span");
    tag.className = "trip-countdown";
    tag.textContent = days === 0 ? (time.closest(".race-when") ? "Today" : "Tonight") : days === 1 ? "Tomorrow" : `In ${days} days`;
    time.before(tag);
  }
  for (const time of document.querySelectorAll(".release time[datetime]")) {
    const day = time.getAttribute("datetime");
    if (/^\d{4}-\d{2}-\d{2}$/.test(day) && Date.parse(day) <= today) time.textContent = "Out now";
  }
})();
