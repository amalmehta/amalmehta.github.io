// Every page with the menu, three gentle touches. Loaded by nav.js. Each is drawn once, then rests; with reduced
// motion (or Still the page) each is simply there.
//  1. A sprig for the season: a small ink branch in the corner of each page's title, following the Bay Area's
//     season: a bare twig with a little snow in winter, blossom in spring, full leaves in summer, and in autumn a
//     few turned leaves, one drifting down. Not on phones, where the title needs the room.
//  2. Ink marks between sections: on Interests, Values and Travel, a small brush mark rests between the major
//     sections and draws itself in the first time it comes into view.
//  3. Good to see you again: someone coming back after two weeks or more sees it for a few seconds under the
//     header, once. Kept in this browser only (localStorage "last-seen"); nothing is sent anywhere.
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const svg = (cls, box, inner) => {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("class", cls);
    s.setAttribute("viewBox", box);
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = inner;
    return s;
  };

  // 1. A sprig for the season
  const head = document.querySelector("main .page-head");
  if (head) {
    const m = +new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", month: "numeric" }).format(new Date());
    const season = m <= 2 || m === 12 ? "winter" : m <= 5 ? "spring" : m <= 8 ? "summer" : "autumn";
    const branch = '<path class="sp-branch" pathLength="1" d="M6 60C16 52 25 44 33 33C39 24 46 15 58 7"/>'
      + '<path class="sp-branch" pathLength="1" d="M24 45C31 43 37 44 44 48"/><path class="sp-branch" pathLength="1" d="M38 22C42 23 46 22 50 19"/>';
    const leaf = (x, y, r, cls = "sp-leaf") => `<path class="${cls}" transform="translate(${x} ${y}) rotate(${r})" d="M0 0C3 -3 8 -3 11 0C8 3 3 3 0 0Z"/>`;
    const bloom = (x, y) => `<g class="sp-bloom" transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<circle cx="${(2.4 * Math.cos(a * Math.PI / 180)).toFixed(2)}" cy="${(2.4 * Math.sin(a * Math.PI / 180)).toFixed(2)}" r="1.9"/>`).join("")}<circle class="sp-heart" r="1"/></g>`;
    const parts = {
      winter: '<path class="sp-snow" d="M27 40.5c2-2.4 4.6-3.6 7-3.4"/><path class="sp-snow" d="M41 27.5c1.6-2.2 3.6-3.2 5.6-3"/><path class="sp-snow" d="M50 15.5c1.4-1.8 3-2.6 4.6-2.4"/><path class="sp-snow" d="M36 45c2.2-1.2 4.4-1.2 6.4 0"/>'
        + '<circle class="sp-flake" cx="20" cy="38" r="1.1"/><circle class="sp-flake" cx="52" cy="32" r="0.9"/><circle class="sp-flake" cx="12" cy="46" r="0.8"/><circle class="sp-flake" cx="46" cy="40" r="1"/>',
      spring: bloom(44, 48) + bloom(50, 19) + bloom(58, 7) + bloom(30, 37) + leaf(18, 53, -30) + leaf(36, 28, -70),
      summer: [leaf(14, 54, -20), leaf(22, 47, -80), leaf(30, 38, -10), leaf(36, 28, -75), leaf(44, 18, -15), leaf(44, 48, 10), leaf(50, 19, -40), leaf(56, 9, -30), leaf(32, 44, 40)].join(""),
      autumn: [leaf(22, 47, -80, "sp-leaf sp-turned"), leaf(36, 28, -75, "sp-leaf sp-turned"), leaf(44, 48, 10, "sp-leaf sp-turned"), leaf(52, 15, -40, "sp-leaf sp-turned")].join("")
        + `<g class="sp-falling">${leaf(40, 52, 30, "sp-leaf sp-turned")}</g>`,
    };
    const sprig = svg(`sprig sprig-${season}`, "0 0 64 64", branch + parts[season]);
    if (still) sprig.classList.add("drawn");
    head.append(sprig);
    if (!still) requestAnimationFrame(() => requestAnimationFrame(() => sprig.classList.add("drawn")));
  }

  // 2. Ink marks between sections
  const PAGES = /(?:^|\/)(interests|values|photos)\.html$/;
  if (PAGES.test(location.pathname)) {
    const top = [...document.querySelectorAll("main > section")].filter(s => !s.hidden);
    const marks = [];
    top.forEach((sec, i) => {
      if (!i) return;
      const prev = top[i - 1];
      if (prev.classList.contains("media") && sec.classList.contains("media")) return;  // the lists of films, shows… stay together
      const mark = svg("ink-mark", "0 0 80 16", '<circle cx="8" cy="9" r="1.3"/><path pathLength="1" d="M20 9C27 4 33 4 40 8.5S53 13 60 8"/><circle cx="72" cy="8" r="1.3"/>');
      sec.before(mark);
      marks.push(mark);
    });
    if (still || !("IntersectionObserver" in window)) marks.forEach(m => m.classList.add("drawn"));
    else {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("drawn"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -15% 0px" });
      marks.forEach(m => io.observe(m));
    }
  }

  // 3. Good to see you again
  let last = null;
  try { last = +localStorage.getItem("last-seen") || null; localStorage.setItem("last-seen", String(Date.now())); } catch (e) { return; }
  if (!last || Date.now() - last < 14 * 86400000) return;
  const note = Object.assign(document.createElement("p"), { className: "welcome-back", textContent: "Good to see you again." });
  note.setAttribute("role", "status");
  document.body.append(note);
  requestAnimationFrame(() => requestAnimationFrame(() => note.classList.add("on")));
  setTimeout(() => { note.classList.remove("on"); setTimeout(() => note.remove(), 1200); }, 4500);
})();
