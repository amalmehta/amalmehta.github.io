// Every page with the menu, three gentle touches. Loaded by nav.js.
//  1. Welcome back: coming back after a while (more than half an hour since your last page here), a small
//     "Welcome back." fades in under the header once, rests a few seconds, and fades away; after two weeks
//     or more away it reads "Good to see you again." instead. This browser keeps
//     only when you last opened a page (localStorage "last-visit"); nothing is sent anywhere.
//  2. With arrivals on (paper.js), "Take care." writes itself in, left to right like a pen, the first time you
//     reach the footer. Otherwise it's simply there.
//  3. Offline: if the connection drops, a note the same way says "You're offline. This page will keep working.",
//     and "Back online." when it returns.
(() => {
  const care = document.querySelector(".footer .take-care");
  // 2. Take care writes itself in (the words go in an inner span, so the line itself stays visible to watch for)
  if (care && window.arrivals && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const ink = document.createElement("span");
    ink.className = "ink";
    ink.textContent = care.textContent;
    care.replaceChildren(ink);
    care.classList.add("ink-ready");
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      care.classList.add("inked");
    }, { threshold: 1, rootMargin: "0px 0px -6% 0px" });
    io.observe(care);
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
    note.textContent = now - last >= 14 * 86400000 ? "Good to see you again." : "Welcome back.";  // after two weeks or more away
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

// 4. Offline
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let note = null, gone = 0;
  const say = (words, rest) => {
    clearTimeout(gone);
    note?.remove();
    note = document.createElement("div");
    note.className = "welcome-back";
    note.setAttribute("role", "status");
    note.textContent = words;
    const header = document.querySelector(".site-header");
    note.style.top = ((header ? header.getBoundingClientRect().bottom : 0) + 12) + "px";
    document.body.appendChild(note);
    void note.offsetWidth;
    note.classList.add("in");
    const n = note;
    gone = setTimeout(() => { n.classList.remove("in"); setTimeout(() => n.remove(), reduce ? 0 : 900); }, rest);
  };
  addEventListener("offline", () => say("You’re offline. This page will keep working.", 6000));
  addEventListener("online", () => say("Back online.", 3000));
})();
