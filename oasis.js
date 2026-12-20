// Every page with the menu, two gentle touches. Loaded by nav.js.
//  1. Welcome back: coming back after a while (more than half an hour since your last page here), a small
//     "Welcome back." fades in under the header once, rests a few seconds, and fades away. This browser keeps
//     only when you last opened a page (localStorage "last-visit"); nothing is sent anywhere.
//  2. Late at night: between midnight and 5 am by your own clock, the footer adds "It's late. Be gentle with
//     yourself." under "Take care."
(() => {
  // 2. Late at night
  const hour = new Date().getHours();
  const care = document.querySelector(".footer .take-care");
  if (care && hour < 5) {
    const p = document.createElement("p");
    p.className = "late-note";
    p.textContent = "It’s late. Be gentle with yourself.";
    care.after(p);
  }

  // 1. Welcome back
  let last = 0, greeted = true;
  const now = Date.now();
  try {
    last = +localStorage.getItem("last-visit") || 0;
    localStorage.setItem("last-visit", String(now));
    greeted = sessionStorage.getItem("welcomed") === "1";
    sessionStorage.setItem("welcomed", "1");  // once per visit, at most
  } catch (e) { return; }
  if (greeted || !last || now - last < 30 * 60 * 1000) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const show = () => {
    const note = document.createElement("div");
    note.className = "welcome-back";
    note.setAttribute("role", "status");
    note.textContent = "Welcome back.";
    const header = document.querySelector(".site-header");
    note.style.top = ((header ? header.getBoundingClientRect().bottom : 0) + 12) + "px";
    document.body.appendChild(note);
    void note.offsetWidth;  // lay it out first, so the fade runs
    note.classList.add("in");
    setTimeout(() => {
      note.classList.remove("in");
      setTimeout(() => note.remove(), reduce ? 0 : 900);
    }, 3600);
  };
  // On the profile, after the opening ensō if it's playing
  setTimeout(show, document.documentElement.classList.contains("chaos-intro") ? 4300 : 900);
})();
