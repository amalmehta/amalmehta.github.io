// Travel: the Trip timeline marks trips whose last day has passed as past, says how far off the next one is, and opens
// resting on it; you scroll it yourself. Without JS, or with reduced motion, it's a row that starts at the first trip.
(() => {
  const reel = document.querySelector(".reel");
  if (!reel) return;
  const today = new Date().toLocaleDateString("en-CA");
  const lastDay = card => [...card.querySelectorAll("time[datetime]")].pop()?.getAttribute("datetime") ?? "";
  for (const card of reel.children) if (lastDay(card) && lastDay(card) < today) card.classList.add("past");
  // The next trip says how far off it is: "in 5 days", "tomorrow", or "happening now" while it's on
  const upcoming = [...reel.children].find(card => lastDay(card) >= today);
  const firstDay = upcoming?.querySelector("time[datetime]")?.getAttribute("datetime");
  if (firstDay && /^\d{4}-\d{2}-\d{2}$/.test(firstDay)) {
    const days = Math.round((Date.parse(firstDay) - Date.parse(today)) / 86400000);
    const tag = document.createElement("span");
    tag.className = "trip-countdown";
    tag.textContent = days <= 0 ? "Happening now" : days === 1 ? "Tomorrow" : `In ${days} days`;
    upcoming.querySelector(".trip-dates")?.prepend(tag);
    upcoming.classList.add("next");
  }
  if (reel.children.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (getComputedStyle(reel).display !== "flex") return;  // an older cached stylesheet: leave the plain grid alone
  if (upcoming && !location.hash) reel.scrollLeft = Math.max(0, upcoming.offsetLeft - reel.firstElementChild.offsetLeft);
})();
