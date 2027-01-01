// Every page with the menu: if the connection drops, a small note under the header says "You're offline. This page
// will keep working." It goes by itself, and nothing is said when the connection returns. Loaded by nav.js.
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
})();
