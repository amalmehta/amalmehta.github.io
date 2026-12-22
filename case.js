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

// The question: in each deep dive's opening part, its central question ("The question is…", else the first
// sentence there that asks one, else the part's last line, which says what the work sets out to do) gets an ink underline that draws itself along the words, line by line, the first
// time it comes into view. With reduced motion it's simply there. Decoration only.
(() => {
  const parts = [...document.querySelectorAll("main.case .case-part")];
  const part = parts.find(s => s.querySelector("h2")?.textContent.trim() === "The question") || parts[0];
  if (!part) return;
  const paras = [...part.querySelectorAll(":scope > p")];
  let p = paras.find(x => x.textContent.trim().startsWith("The question is")), text = p?.firstChild, from = 0, to;
  if (p && text?.nodeType === 3) to = text.data.indexOf(".", 0) + 1 || text.data.length;
  else {  // the first sentence that ends in "?", within one run of text
    p = null;
    for (const x of paras) {
      for (const n of x.childNodes) {
        if (n.nodeType !== 3) continue;
        const q = n.data.indexOf("?");
        if (q < 0) continue;
        const start = Math.max(n.data.lastIndexOf(". ", q) + 2, n.data.lastIndexOf("? ", q - 1) + 2, 0);
        [p, text, from, to] = [x, n, start === 1 ? 0 : start, q + 1];
        break;
      }
      if (p) break;
    }
  }
  if (!p && paras.length) {  // no question asked outright: the part's last line, which says what the work sets out to do
    p = paras[paras.length - 1];
    text = p.firstChild;
    if (text?.nodeType !== 3) return;
    from = 0;
    to = (text.data.indexOf(". ") + 1) || text.data.length;
  }
  if (!p || !(to > from)) return;
  const tail = text.splitText(from);
  tail.splitText(to - from);
  const span = document.createElement("span");
  span.className = "case-q";
  tail.replaceWith(span);
  span.append(tail);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { span.classList.add("drawn"); return; }
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    span.classList.add("drawn");
  }, { threshold: 1, rootMargin: "0px 0px -15% 0px" });
  io.observe(span);
})();

// What's next: the first time its last line comes into view, a dotted ink arrow trails off the end of it, pointing
// onward, and stays. With reduced motion it's simply there. Decoration only.
(() => {
  const part = [...document.querySelectorAll("main.case .case-part")].find(s => s.querySelector("h2")?.textContent.trim().startsWith("What’s next"));
  const last = part && [...part.querySelectorAll(":scope > p, :scope > ul > li:last-child, :scope > ol > li:last-child")].pop();
  if (!last) return;
  const NS = "http://www.w3.org/2000/svg";
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("class", "next-arrow");
  s.setAttribute("viewBox", "0 0 44 12");
  s.setAttribute("aria-hidden", "true");
  s.innerHTML = '<path class="na-trail" d="M2 7.5C12 9 22 3.5 34 6" pathLength="1"/><path class="na-head" d="M30 2.2 36.5 6.2 30.5 9.8"/>';
  last.append(s);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { s.classList.add("drawn"); return; }
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    s.classList.add("drawn");
  }, { threshold: 1, rootMargin: "0px 0px -15% 0px" });
  io.observe(s);
})();

// Rewarding What You Can't Verify: the first time the 12-branch table comes into view, its rows come in one after
// another (Reference, Visible test, After SFT, After RL), so the hack plays out in order, and the RL row's two
// "deleted" branches are struck through last. Plays once; with reduced motion, or without JS, the table is just there.
(() => {
  const t = document.querySelector(".hack-table");
  if (!t || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const rows = [...t.tBodies[0].rows];
  rows.forEach((r, i) => r.style.setProperty("--d", `${(i * 0.55).toFixed(2)}s`));
  t.style.setProperty("--s", `${(rows.length * 0.55 + 0.2).toFixed(2)}s`);
  t.classList.add("hack-wait");
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    t.classList.add("hack-play");
    setTimeout(() => t.classList.remove("hack-wait", "hack-play"), (rows.length * 0.55 + 1) * 1000);
  }, { threshold: 0.3 });
  io.observe(t);
})();

// Deep dives with a video: while it plays with "Read the narration" open, the paragraph being spoken stays full ink
// and the others soften, moving on with the voice. There are no timed captions to read, so each paragraph's turn is
// estimated from its share of the words over the video's length. Pausing or closing the narration clears it.
// Opening "Read the narration" brings its paragraphs in one after another (not with reduced motion).
// When the video finishes it fades back to its poster picture, ready to play again (with reduced motion, no fade).
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  for (const det of document.querySelectorAll("details.narration")) {
    if (!still) {
      const paras = [...det.querySelectorAll("p")];
      paras.forEach((p, i) => p.style.setProperty("--i", i));
      det.addEventListener("toggle", () => {
        if (!det.open) return;
        det.classList.remove("narr-open");
        void det.offsetWidth;
        det.classList.add("narr-open");
        setTimeout(() => det.classList.remove("narr-open"), paras.length * 120 + 600);
      });
    }
    let fig = det.previousElementSibling;
    while (fig && !fig.matches(".case-video")) fig = fig.previousElementSibling;
    const video = fig && fig.querySelector("video");
    const ps = [...det.querySelectorAll("p")];
    if (!video || ps.length < 2) continue;
    const words = ps.map(p => p.textContent.trim().split(/\s+/).length);
    const total = words.reduce((a, b) => a + b, 0);
    let acc = 0;
    const ends = words.map(w => (acc += w) / total);
    let now = -1;
    const clear = () => { det.classList.remove("narr-on"); ps.forEach(p => p.classList.remove("narr-now")); now = -1; };
    const follow = () => {
      if (!det.open || video.paused || !video.duration) return clear();
      const f = video.currentTime / video.duration;
      const k = Math.max(0, ends.findIndex(e => f < e));
      if (k === now) return;
      det.classList.add("narr-on");
      ps.forEach((p, i) => p.classList.toggle("narr-now", i === k));
      now = k;
    };
    for (const ev of ["timeupdate", "play", "pause", "ended", "seeked"]) video.addEventListener(ev, follow);
    det.addEventListener("toggle", follow);
  }
})();

(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  for (const video of document.querySelectorAll(".case-video video")) {
    video.addEventListener("ended", () => {
      if (document.fullscreenElement || document.webkitFullscreenElement) return;
      if (still) { video.load(); return; }
      video.classList.add("vid-rest");
      setTimeout(() => { video.load(); video.classList.remove("vid-rest"); }, 450);
    });
  }
})();
