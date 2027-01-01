// Interests, A path into RL and BCI: a small tick after each paper marks it read. This browser remembers the ticks
// (localStorage "path-read", nothing sent anywhere), and a line at the top of the fold counts them: "3 of 8 read".
(() => {
  const section = document.getElementById("path");
  if (!section) return;
  let read = new Set();
  try { read = new Set(JSON.parse(localStorage.getItem("path-read") || "[]")); } catch (e) { return; }  // nowhere to remember: no ticks
  const papers = [...section.querySelectorAll('.path-steps > li > a[href^="#paper-"]:first-child')];
  if (!papers.length) return;
  const count = document.createElement("p");
  count.className = "path-count";
  count.setAttribute("aria-live", "polite");
  section.querySelector("summary").after(count);
  const tally = () => {
    const n = papers.filter(a => read.has(a.hash.slice(1))).length;
    count.textContent = n ? `${n} of ${papers.length} read` : "Tick each one you’ve read.";
  };
  for (const a of papers) {
    const id = a.hash.slice(1);
    const b = document.createElement("button");
    b.type = "button";
    b.className = "path-tick";
    b.setAttribute("aria-label", `Read: ${a.textContent.trim()}`);
    b.setAttribute("aria-pressed", String(read.has(id)));
    b.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5"/><path d="M5 8.4l2 2 4-4.6" pathLength="1"/></svg>';
    b.addEventListener("click", () => {
      read.has(id) ? read.delete(id) : read.add(id);
      b.setAttribute("aria-pressed", String(read.has(id)));
      try { localStorage.setItem("path-read", JSON.stringify([...read])); } catch (e) { /* not kept */ }
      tally();
    });
    a.after(" ", b);
  }
  tally();
})();
