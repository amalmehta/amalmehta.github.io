// Profile: point at a "Deep dive →" link (or tab to it) and a small card shows what's behind it: the deep dive's
// title, its year line, its opening line and its key figure, read from the deep dive's own page the first time.
// Mouse and keyboard only; phones follow the link as written. The card is decoration (aria-hidden): the link
// itself says where it goes. Without JavaScript nothing changes.
// The "Latest writing" chip does the same for its piece: the title, when it was posted and its first lines.
// A PDF link (the resume, the thesis, the paper draft, class reports) shows a picture of the PDF's first page
// (images/pdf-peeks, made by tools/make-pdf-peeks.sh) under what it is.
// A deep dive you've read to the end (noted by case.js in this browser) gets a small hand-drawn tick after its
// link, drawn in once as the link comes into view.
// Interests, Things I'm thinking about and Uses (its cost table) load this too: there, every link to a deep dive ("Robot Soccer →",
// "the project") shows the same card, since none of them says "Deep dive".
// A link to a paper on Interests (Thinking's "Reading on this") shows that paper: its title, authors and year,
// and its gist. A link to a question on Thinking (from Interests, and each deep dive's "The question behind it",
// which loads this too) shows the question, how long it's been open and its first line.
(() => {
  if (document.documentElement.hasAttribute("data-saver")) return;  // the device is saving data: no fetching pages to preview
  if (!matchMedia("(hover: hover)").matches) return;
  const profile = !!document.getElementById("featured"), caseStudy = !!document.querySelector("main .case-hook");
  const links = [...document.querySelectorAll('main a[href^="project-"]')].filter(a => !caseStudy && /^project-[a-z-]+\.html(#[\w-]*)?$/.test(a.getAttribute("href")) && (!profile || /Deep dive/.test(a.textContent)))
    .concat([...document.querySelectorAll('main a[href^="interests.html#paper-"], main a[href^="thinking.html#"], main .path-steps a[href^="#paper-"]')])
    .concat([...document.querySelectorAll("main a.latest-writing")])
    .concat([...document.querySelectorAll('main a[href$=".pdf"]')]);
  const PDFS = new Set(["amal-mehta-resume", "robot-soccer-thesis", "drone-meta-learning-quadrotor", "rewarding-what-you-cant-verify", "aa273-pose-graph-optimization", "cs285-defensive-iterative-retraining", "cs330-few-shot-imitation-learning", "alphafold-from-scratch"]);
  const pdfParts = a => {  // what the link is, from the entry it sits in, and its first page
    const name = a.getAttribute("href").split("/").pop().replace(/\.pdf$/, "");
    if (!PDFS.has(name)) return null;
    const entry = a.closest("article, li, .role, .project");
    const heading = entry?.querySelector("h3");
    const title = heading ? [...heading.childNodes].filter(n => !(n.nodeType === 1 && n.matches("a.anchor, a.try-badge, button, svg"))).map(n => n.textContent).join("").trim() : "";
    return { pdf: true, title: title || a.textContent.replace(/\s*\(.*$/, "").replace("→", "").trim(), when: a.textContent.replace("→", "").trim(), hook: "",
             img: { src: `images/pdf-peeks/${name}.jpg`, w: 320, h: 414 } };
  };
  if (!links.length) return;
  const pages = new Map();  // page -> Promise of its parsed document, or null
  const page = path => {
    if (!pages.has(path)) pages.set(path, fetch(path).then(r => r.ok ? r.text() : "").then(html => html ? new DOMParser().parseFromString(html, "text/html") : null).catch(() => null));
    return pages.get(path);
  };
  const DAY = 86400000;
  const short = text => {  // whole sentences up to about 200 characters, so the card stays small
    let out = "";
    for (const sentence of text.match(/[^.!?]+[.!?]+(\s|$)/g) || [text]) { if ((out + sentence).length > 200) break; out += sentence; }
    return out.trim() || text.slice(0, 180).replace(/\s+\S*$/, "") + "…";
  };
  const spot = (doc, id) => {  // a paper on Interests, or a question on Thinking
    const el = doc.getElementById(id);
    if (!el) return null;
    if (el.matches(".inspo-item")) {
      const strong = el.querySelector("strong");
      const next = strong?.nextSibling;  // the authors and year, with the citation count once cited.js has added it
      const by = next?.nodeType === 3 ? next.textContent.trim() : next?.matches?.(".paper-by") ? next.textContent.trim() : "";
      return { title: strong?.textContent.trim() || "", when: by, hook: el.querySelector(".paper-gist")?.textContent.trim() || "", img: null };
    }
    if (el.matches(".thought")) {
      const added = el.querySelector(".when time[datetime]")?.getAttribute("datetime");
      const [y, m, d] = (added || "").split("-").map(Number);  // counted as Thinking counts it (ticking.js)
      const days = added ? Math.max(0, Math.floor((new Date() - new Date(y, (m || 1) - 1, d || 1)) / DAY)) : null;
      return { title: el.querySelector("h2")?.textContent.trim() || "", when: days == null ? "" : days === 0 ? "Opened today" : `Open ${days} day${days === 1 ? "" : "s"}`,
               hook: short(el.querySelector(":scope > p:not(.bet):not(.thought-work):not(.when)")?.textContent.trim() || ""), img: null };
    }
    return null;
  };
  const cache = new Map();  // href -> Promise of the card's parts, or null
  const read = href => {
    if (!cache.has(href)) cache.set(href, page(href.split("#")[0]).then(doc => {
      if (!doc) return null;
      const id = href.split("#")[1];
      if (id && /^(interests|thinking)\.html$/.test(href.split("#")[0])) return spot(doc, decodeURIComponent(id));
      const piece = doc.querySelector("article.writing.piece");
      if (piece) {  // a Writings piece: its title, when it was posted, and its first lines
        const lines = [...piece.querySelectorAll(":scope > p:not(.when):not(.more)")].map(p => p.textContent.trim()).filter(Boolean);
        let hook = "";
        for (const l of lines) { if (/:$/.test(l) || (hook && (hook + " " + l).length > 260)) break; hook = hook ? hook + " " + l : l; }  // stop before a line that leads into a list
        if (hook.length > 300) hook = hook.slice(0, 280).replace(/\s+\S*$/, "") + "…";
        return { title: doc.querySelector("main .page-head h1")?.textContent.trim() || "", when: piece.querySelector(".when.posted")?.textContent.trim() || "", hook, img: null };
      }
      const head = doc.querySelector("main .page-head");
      const img = doc.querySelector("main .case-figure img");
      return head && {
        title: head.querySelector("h1")?.textContent.trim() || "",
        when: head.querySelector(".card-when")?.textContent.trim() || "",
        hook: head.querySelector(".case-hook")?.textContent.trim() || "",
        img: img && { src: img.getAttribute("src"), w: img.getAttribute("width"), h: img.getAttribute("height") },
      };
    }).catch(() => null));
    return cache.get(href);
  };

  const card = document.createElement("div");
  card.className = "deep-peek";
  card.setAttribute("aria-hidden", "true");
  document.body.append(card);
  let current = null, timer = 0;

  const place = a => {
    const r = a.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
    const left = Math.min(Math.max(8, r.left), innerWidth - w - 8);
    const below = r.bottom + 10 + h < innerHeight;
    card.style.left = `${left + scrollX}px`;
    card.style.top = `${(below ? r.bottom + 10 : r.top - 10 - h) + scrollY}px`;
  };
  const show = async a => {
    current = a;
    const href = a.getAttribute("href");
    const parts = /\.pdf$/.test(href) ? pdfParts(a)
      : href.startsWith("#") ? spot(document, decodeURIComponent(href.slice(1)))  // a paper further down this page (A path into RL and BCI)
      : await read(/^(interests|thinking)\.html#/.test(href) ? href : href.split("#")[0]);
    if (current !== a || !parts) return;
    card.replaceChildren();
    card.classList.toggle("is-pdf", !!parts.pdf);
    if (parts.img) {
      const im = document.createElement("img");
      im.src = parts.img.src; im.alt = "";
      if (parts.img.w) im.width = parts.img.w;
      if (parts.img.h) im.height = parts.img.h;
      card.append(im);
    }
    for (const [cls, text] of [["deep-peek-when", parts.when], ["deep-peek-title", parts.title], ["deep-peek-hook", parts.hook]]) {
      if (!text) continue;
      const p = document.createElement("p");
      p.className = cls; p.textContent = text;
      card.append(p);
    }
    card.classList.add("shown");
    place(a);
  };
  const hide = () => { current = null; clearTimeout(timer); card.classList.remove("shown"); };

  for (const a of links) {
    a.addEventListener("pointerenter", () => { clearTimeout(timer); timer = setTimeout(() => show(a), 220); });
    a.addEventListener("pointerleave", hide);
    a.addEventListener("focus", () => show(a));
    a.addEventListener("blur", hide);
  }
  addEventListener("scroll", () => { if (current) place(current); }, { passive: true });
  addEventListener("keydown", e => { if (e.key === "Escape") hide(); });
})();

// Read ticks: after "Deep dive →", for each deep dive read to the end in this browser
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
