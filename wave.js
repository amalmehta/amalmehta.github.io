// Every page's footer: pointing at (or tabbing to) "Say hi" makes a small ink hand wave once beside it, then fade.
// Loaded by nav.js. The hand takes no room in the line, so nothing shifts. Mouse and keyboard only; reduced
// motion leaves the link as it is. Decoration only (hidden from screen readers).
// "RSS" does the same with a signal: a dot, then three small ink waves going out from it one after another, then fade;
// so does "Follow by RSS" on Things I'm thinking about and the lab.
// The profile's "Redwood Center" draws a small ink redwood up just past its end, trunk first, then fades.
// "Download for Mac" (Apps you can use): pressing it drops the button's ↓ into a small tray, once.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const NS = "http://www.w3.org/2000/svg";
  for (const a of document.querySelectorAll('footer a, a[href="feed.xml"]')) {
    const rss = ["RSS", "Follow by RSS"].includes(a.textContent.trim());
    if (a.textContent.trim() !== "Say hi" && !rss) continue;
    let last = 0;
    const wave = () => {
      const now = performance.now();
      if (now - last < 1600) return;
      last = now;
      const box = document.createElement("span");
      box.className = rss ? "wave-hand rss-waves" : "wave-hand";
      box.setAttribute("aria-hidden", "true");
      const s = document.createElementNS(NS, "svg");
      s.setAttribute("viewBox", "0 0 16 18");
      if (rss) {
        s.innerHTML = '<circle cx="3" cy="15" r="1.6"/><path d="M3 10a5 5 0 0 1 5 5"/><path d="M3 6a9 9 0 0 1 9 9"/><path d="M3 2a13 13 0 0 1 13 13"/>';
        s.lastChild.addEventListener("animationend", () => box.remove());
        box.appendChild(s);
        a.after(box);
        return;
      }
      s.innerHTML = '<path d="M5 10 V4 a1 1 0 0 1 2 0 V8.5 M7 8 V2.8 a1 1 0 0 1 2 0 V8.5 M9 8.5 V3.8 a1 1 0 0 1 2 0 V9 M11 9.2 V5.8 a1 1 0 0 1 2 0 V11 c0 3.6 -2.1 6 -5 6 c-2 0 -3.1 -1 -4 -2.6 L1.9 11.2 a1 1 0 0 1 1.6 -1.2 L5 12 V10"/>';
      s.addEventListener("animationend", () => box.remove());
      box.appendChild(s);
      a.after(box);
    };
    a.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") wave(); });
    a.addEventListener("focus", () => { if (a.matches(":focus-visible")) wave(); });
  }
})();

// The redwood beside "Redwood Center", and the download's drop
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const redwood = document.querySelector('main a[href^="https://redwood.berkeley.edu"]');
  if (redwood) {
    let last = -Infinity;
    const grow = () => {
      const now = performance.now();
      if (now - last < 2200) return;
      last = now;
      const box = document.createElement("span");
      box.className = "redwood-box";
      box.setAttribute("aria-hidden", "true");
      box.innerHTML = '<svg viewBox="0 0 12 20"><path pathLength="1" d="M6 19.5V14"/><path pathLength="1" d="M6 14.5L10.6 15.2 6 9.2 1.4 15.2Z"/><path pathLength="1" d="M6 10.4L9.4 11 6 5.2 2.6 11Z"/><path pathLength="1" d="M6 6.4L8.2 6.9 6 1.2 3.8 6.9Z"/></svg>';
      box.firstChild.addEventListener("animationend", e => { if (e.animationName === "redwood-out") box.remove(); });
      redwood.after(box);
    };
    redwood.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") grow(); });
    redwood.addEventListener("focus", () => { if (redwood.matches(":focus-visible")) grow(); });
  }
  for (const a of document.querySelectorAll("a.download")) {
    a.addEventListener("click", () => {
      if (a.classList.contains("dl-drop")) return;
      a.classList.add("dl-drop");
      a.addEventListener("animationend", function done(e) {
        if (e.animationName !== "dl-tray") return;
        a.classList.remove("dl-drop");
        a.removeEventListener("animationend", done);
      });
    });
  }
})();
