// Case studies: a thin warm line along the bottom of the header fills as you read the page, and each part's
// title lights up once the reading line reaches it, so you can see how far through you are.
// The browser tab's title follows the part you're reading ("Results · Drone Autonomy · Amal Mehta"), and goes back
// to the page's own title above the first part.
// Reaching the end (after scrolling) is noted in this browser (localStorage "read-case:<page>"), so the profile can
// tick that deep dive's link (deep-peek.js).
// Added only with JavaScript; without it the page reads the same, every title in full ink.
(() => {
  const main = document.querySelector("main.case");
  const header = document.querySelector(".site-header");
  if (!main || !header) return;
  const titles = [...main.querySelectorAll(".case-part > .section-title")];
  const bar = document.createElement("div");
  bar.className = "read-bar";
  bar.setAttribute("aria-hidden", "true");
  header.appendChild(bar);
  main.classList.add("case-track");
  let queued = false;
  const update = () => {
    queued = false;
    const end = document.documentElement.scrollHeight - innerHeight;
    const read = end > 0 ? Math.min(Math.max(scrollY / end, 0), 1) : 1;
    bar.style.setProperty("--read", read.toFixed(4));
    const line = innerHeight * 0.55;  // the reading line, a little above the middle of the screen
    let part = null;
    for (const t of titles) {
      const reached = read >= 0.999 || t.getBoundingClientRect().top < line;
      t.classList.toggle("reached", reached);
      if (reached) part = t;
    }
    const name = part && [...part.childNodes].filter(n => !(n.nodeType === 1 && n.matches("a, button, svg"))).map(n => n.textContent).join("").trim();  // without the "#" link
    const title = name && scrollY > 80 ? `${name} · ${baseTitle}` : baseTitle;
    if (document.title !== title) document.title = title;
    if (read >= 0.97 && scrollY > 200 && !noted) {
      noted = true;
      try { localStorage.setItem(`read-case:${location.pathname.split("/").pop()}`, "1"); } catch (e) { /* private mode: no tick */ }
    }
  };
  let noted = false;
  const baseTitle = document.title;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  update();
})();

// Case studies, the opening line: its key phrase (data-ink, set in tools/make-case-studies.py) is circled by
// hand in ink once, shortly after the page opens, the same circle the Featured cards on the profile have.
(() => {
  const hook = document.querySelector(".case .case-hook[data-ink]");
  const phrase = hook && hook.dataset.ink;
  if (!phrase) return;
  const walker = document.createTreeWalker(hook, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const at = node.data.indexOf(phrase);
    if (at < 0) continue;
    const range = document.createRange();
    range.setStart(node, at); range.setEnd(node, at + phrase.length);
    const mark = document.createElement("span");
    mark.className = "ink-mark";
    range.surroundContents(mark);
    const NS = "http://www.w3.org/2000/svg";
    const ring = document.createElementNS(NS, "svg");
    ring.setAttribute("class", "ink-ring"); ring.setAttribute("viewBox", "0 0 100 40");
    ring.setAttribute("preserveAspectRatio", "none"); ring.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", "M62,5 C26,0 3,9 4,21 C5,35 64,40 92,27 C104,18 84,3 44,7");
    path.setAttribute("pathLength", "1");
    ring.appendChild(path);
    mark.appendChild(ring);
    setTimeout(() => hook.classList.add("inked"), 700);
    break;
  }
})();
