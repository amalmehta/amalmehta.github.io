// What changed: what's new since you were last here. Each change carries when it went in (data-t, from
// tools/make-changes.py); this browser remembers the newest one you've seen (localStorage, nothing sent anywhere).
// Next time, the changes after it turn their timeline dot warm, once, and a quiet line above the list says
// how many. The first visit marks nothing. Without JavaScript the list reads as written.
(() => {
  const items = [...document.querySelectorAll(".changes li[data-t]")];
  if (!items.length) return;
  const newest = Math.max(...items.map(li => +li.dataset.t));
  let seen = 0;
  try { seen = +(localStorage.getItem("changes-seen") || 0); localStorage.setItem("changes-seen", String(newest)); } catch (e) { return; }
  if (!seen) return;
  const fresh = items.filter(li => +li.dataset.t > seen);
  if (!fresh.length) return;
  for (const li of fresh) li.classList.add("is-new");
  const note = document.createElement("p");
  note.className = "since-note";
  note.textContent = `${fresh.length} new since you were here.`;
  document.querySelector(".changes").before(note);
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add("since-shown")));
})();
