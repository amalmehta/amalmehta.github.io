// Things I'm thinking about: under each question, how long it's been open ("open 47 days"), counted from the
// date it was added. Without JS the questions read as before.
// A question added since your last visit (kept in this browser, localStorage "thinking-seen") says so beside the
// count, in warm ink; nothing is marked on a first visit. A question shown again after being hidden is new from its
// data-shown date rather than the date it was first added.
(() => {
  const DAY = 86400000, today = new Date();
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  let seen = null;
  try { seen = localStorage.getItem("thinking-seen"); localStorage.setItem("thinking-seen", ymd(today)); } catch (e) { /* private mode: nothing marked */ }
  for (const li of document.querySelectorAll("li.thought:not([hidden])")) {
    const time = li.querySelector("time[datetime]"), h = li.querySelector("h2");
    if (!time || !h) continue;
    const iso = time.getAttribute("datetime"), parts = iso.split("-").map(Number);
    const added = new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
    const days = Math.max(0, Math.floor((today - added) / DAY));
    const p = document.createElement("p");
    p.className = "open-for";
    p.innerHTML = '<span class="open-dot" aria-hidden="true"></span><span class="open-text"></span>';
    const text = p.querySelector(".open-text");
    text.textContent = days === 0 ? "opened today" : `open ${days} day${days === 1 ? "" : "s"}`;
    h.after(p);
    const shown = li.querySelector("[data-shown]")?.dataset.shown || iso;  // on its "Added" line
    if (seen && shown > seen) {
      const n = document.createElement("span");
      n.className = "new-since";
      n.textContent = "new since your last visit";
      p.append(n);
      li.classList.add("is-new");
    }
  }
})();
