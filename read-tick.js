// Profile: a deep dive you've read to the end (noted by case.js in this browser) gets a small hand-drawn tick after its
// "Deep dive →" link, drawn in once as the link comes into view. Nothing is sent anywhere.
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const io = "IntersectionObserver" in window && !reduce && new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); setTimeout(() => e.target.classList.add("drawn"), 200); }
  }, { threshold: 1 });
  for (const a of document.querySelectorAll('a[href^="project-"]')) {
    if (!/^Deep dive/.test(a.textContent.trim())) continue;
    let read = false;
    try { read = localStorage.getItem(`read-case:${a.getAttribute("href").split("#")[0]}`) === "1"; } catch (e) { /* none */ }
    if (!read) continue;
    const tick = document.createElement("span");
    tick.className = "read-tick";
    tick.setAttribute("role", "img");
    tick.setAttribute("aria-label", "You’ve read this");
    tick.title = "You’ve read this";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 20 20");
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", "M3.5,10.8 C5.2,12 6.6,13.6 7.8,15.4 C10.2,10.6 13.2,6.8 16.8,4");
    p.setAttribute("pathLength", "1");
    svg.appendChild(p);
    tick.appendChild(svg);
    a.after(" ", tick);
    io ? io.observe(tick) : tick.classList.add("drawn");
  }
})();
