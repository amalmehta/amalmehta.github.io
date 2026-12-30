// Every page with the menu, two gentle touches. Loaded by nav.js.
//  1. With arrivals on (paper.js), "Take care." writes itself in, left to right like a pen, the first time you
//     reach the footer. Otherwise it's simply there.
//  2. Offline: if the connection drops, a small note under the header says "You're offline. This page will keep working.",
//     and "Back online." when it returns.
(() => {
  const care = document.querySelector(".footer .take-care");
  // 1. Take care writes itself in (the words go in an inner span, so the line itself stays visible to watch for)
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
})();

// 2. Offline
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
