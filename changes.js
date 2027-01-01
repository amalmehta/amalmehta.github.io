// What changed: what's new since you were last here. Each change carries when it went in (data-t, from
// tools/make-changes.py); this browser remembers the newest one you've seen (localStorage, nothing sent anywhere).
// Next time, the changes after it turn their timeline dot warm, once, and a quiet line above the list says
// how many. The first visit marks nothing. Without JavaScript the list reads as written.
// Older days are folded: a link to a day (the strip's dots, the RSS feed) opens it, and so does having something new in it.
(() => {
  const open = () => {
    const day = /^#day-[\d-]+$/.test(location.hash) && document.querySelector(location.hash);
    const fold = day && day.querySelector("details:not([open])");
    if (fold) { fold.open = true; day.scrollIntoView(); }
  };
  addEventListener("hashchange", open);
  // Pressing the dot of the day already in the address fires no hashchange
  document.querySelectorAll('.activity a[href^="#day-"]').forEach(a => a.addEventListener("click", () => setTimeout(open)));
  open();
})();
(() => {
  const items = [...document.querySelectorAll(".changes li[data-t]")];
  if (!items.length) return;
  const newest = Math.max(...items.map(li => +li.dataset.t));
  let seen = 0;
  try { seen = +(localStorage.getItem("changes-seen") || 0); localStorage.setItem("changes-seen", String(newest)); } catch (e) { return; }
  if (!seen) return;
  const fresh = items.filter(li => +li.dataset.t > seen);
  if (!fresh.length) return;
  for (const li of fresh) { li.classList.add("is-new"); const fold = li.closest("details"); if (fold) fold.open = true; }
  const note = document.createElement("p");
  note.className = "since-note";
  note.textContent = `${fresh.length} new since you were here.`;
  document.querySelector(".changes").before(note);
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add("since-shown")));
})();
