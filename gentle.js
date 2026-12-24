// Every page with the menu, five gentle touches. Loaded by nav.js. Each is simply there; with arrivals on
// (paper.js) and no reduced motion, each is drawn once, then rests.
//  1. A sprig for the season: a small ink branch in the corner of each page's title, following the Bay Area's
//     season: a bare twig with a little snow in winter, blossom in spring, full leaves in summer, and in autumn a
//     few turned leaves, one drifting down. Not on phones, where the title needs the room.
//  2. Ink marks between sections: on Interests, Values and Travel, a small brush mark rests between the major
//     sections and draws itself in the first time it comes into view.
//  3. Stars over the ridge: after sunset by the visitor's clock (html[data-evening], paper.js), reaching the footer,
//     the season's constellation comes out star by star, brightest first, in the sky above the five-pass ridge
//     (Orion in winter, Leo in spring, Cygnus in summer, Cassiopeia in autumn), then holds still.
//  4. First light: in the morning (5 to 10 by the visitor's clock), a faint shaft of warm light falls across the
//     page's title once as it opens, then fades.
//  5. Pictures develop in: while a drawing or screenshot is still loading, its space shows a soft warm wash, and
//     the picture clears in from a blur as it arrives. (Travel and the photos in a piece develop their own way,
//     develop.js; the portrait has portrait.js.)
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
    if (still || !window.arrivals) sprig.classList.add("drawn");
    head.append(sprig);
    if (!still && window.arrivals) requestAnimationFrame(() => requestAnimationFrame(() => sprig.classList.add("drawn")));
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
      const mark = svg("section-mark", "0 0 80 16", '<circle cx="8" cy="9" r="1.3"/><path pathLength="1" d="M20 9C27 4 33 4 40 8.5S53 13 60 8"/><circle cx="72" cy="8" r="1.3"/>');
      sec.before(mark);
      marks.push(mark);
    });
    if (still || !window.arrivals) marks.forEach(m => m.classList.add("drawn"));
    else {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("drawn"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -15% 0px" });
      marks.forEach(m => io.observe(m));
    }
  }

  // 3. Stars over the ridge
  const footer = document.querySelector(".footer");
  if (footer && "IntersectionObserver" in window) {
    // The season's own constellation over the Bay Area, from its stars' real places in the sky:
    // [right ascension, declination (both in degrees), magnitude]. turn is how far it leans in the evening, in
    // degrees anticlockwise from north up: Orion climbing in the east, Leo high in the south, Cygnus on its side
    // in the east, Cassiopeia as an M above the north star.
    const SKY = {
      winter: { turn: 40, stars: [[88.79, 7.41, 0.5], [78.63, -8.2, 0.13], [81.28, 6.35, 1.64], [86.94, -9.67, 2.06], [85.19, -1.94, 1.77], [84.05, -1.2, 1.69], [83, -0.3, 2.23], [83.78, 9.93, 3.5]] },
      spring: { turn: 0, stars: [[152.09, 11.97, 1.4], [177.26, 14.57, 2.1], [154.99, 19.84, 2], [168.53, 20.52, 2.56], [168.56, 15.43, 3.3], [151.83, 16.76, 3.5], [154.17, 23.42, 3.4], [148.19, 26.01, 3.9], [146.46, 23.77, 3]] },
      summer: { turn: 52, stars: [[310.36, 45.28, 1.25], [305.56, 40.26, 2.2], [292.68, 27.96, 3.1], [311.55, 33.97, 2.5], [296.24, 45.13, 2.9], [299.08, 35.08, 3.9]] },
      autumn: { turn: 180, stars: [[10.13, 56.54, 2.24], [2.29, 59.15, 2.28], [14.18, 60.72, 2.15], [21.45, 60.24, 2.68], [28.6, 63.67, 3.35]] },
    };
    const month = +new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", month: "numeric" }).format(new Date());
    const { turn, stars } = SKY[month <= 2 || month === 12 ? "winter" : month <= 5 ? "spring" : month <= 8 ? "summer" : "autumn"];
    const rad = Math.PI / 180, mid = k => stars.reduce((t, s) => t + s[k], 0) / stars.length, ra0 = mid(0), dec0 = mid(1);
    const flat = stars.map(([ra, dec, mag]) => {  // onto a flat sky, north up and east to the left, then leaned
      const a = (ra - ra0) * rad, d = dec * rad, d0 = dec0 * rad;
      const c = Math.sin(d0) * Math.sin(d) + Math.cos(d0) * Math.cos(d) * Math.cos(a);
      const e = -Math.cos(d) * Math.sin(a) / c, n = (Math.cos(d0) * Math.sin(d) - Math.sin(d0) * Math.cos(d) * Math.cos(a)) / c;
      return { x: e * Math.cos(turn * rad) - n * Math.sin(turn * rad), y: e * Math.sin(turn * rad) + n * Math.cos(turn * rad), mag };
    });
    const xs = flat.map(p => p.x), ys = flat.map(p => p.y), w = Math.max(...xs) - Math.min(...xs), tall = Math.max(...ys) - Math.min(...ys);
    const scale = Math.min(130 / w, 46 / tall);  // 46px tall at most, starting 7px above the ridge, clear of the page above
    const STARS = flat.sort((p, q) => p.mag - q.mag).map(({ x, y, mag }) => [  // the brightest come out first
      (x - (Math.max(...xs) + Math.min(...xs)) / 2) * scale, 7 + (y - Math.min(...ys)) * scale,
      mag < 1.5 ? 6 - mag : 3.1 - 0.3 * mag, 0.95 - 0.1 * mag]);  // [px from its middle, px above the ridge, size, how bright]
    const io = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting) || !document.documentElement.hasAttribute("data-evening")) return;
      io.disconnect();
      STARS.forEach(([x, up, size, glow], i) => {
        const star = size > 4
          ? svg("ridge-star", "0 0 10 10", '<path d="M5 0L5.9 4.1L10 5L5.9 5.9L5 10L4.1 5.9L0 5L4.1 4.1Z"/>')
          : svg("ridge-star dot", "0 0 10 10", '<circle cx="5" cy="5" r="5"/>');
        star.style.left = `calc(74% + ${(x - size / 2).toFixed(1)}px)`;
        star.style.top = `${(-up - size / 2).toFixed(1)}px`;
        star.style.width = star.style.height = `${size.toFixed(1)}px`;
        star.style.setProperty("--glow", glow.toFixed(2));
        if (!still && window.arrivals) star.style.transitionDelay = `${(0.4 + i * 0.75 + (i % 3) * 0.2).toFixed(2)}s`;
        footer.append(star);
      });
      requestAnimationFrame(() => requestAnimationFrame(() => footer.querySelectorAll(".ridge-star").forEach(s => s.classList.add("out"))));
    }, { threshold: 0.5 });
    io.observe(footer);
  }

  // 4. First light
  const h = new Date().getHours(), title = document.querySelector("main .page-head h1, main .hero h1");
  if (title && h >= 5 && h < 10 && !still && window.arrivals) {
    const words = document.createRange();
    words.selectNodeContents(title);  // the title's words, not the full width of its line
    const box = title.parentElement, a = box.getBoundingClientRect(), b = words.getBoundingClientRect();
    const light = document.createElement("span");
    light.className = "first-light";
    light.setAttribute("aria-hidden", "true");
    const pad = Math.min(b.height * 0.6, 40);
    light.style.left = `${b.left - a.left - pad}px`;
    light.style.top = `${b.top - a.top - pad}px`;
    light.style.width = `${Math.min(b.width, box.clientWidth) + pad * 2}px`;
    light.style.height = `${b.height + pad * 2}px`;
    light.addEventListener("animationend", () => light.remove());
    box.append(light);
  }

  // 5. Pictures develop in
  for (const img of document.querySelectorAll("main img")) {
    if (img.complete || img.closest(".photos-page .photo, .writing-photo, .portrait") || img.width < 120) continue;
    img.classList.add("img-wait");
    const done = () => {
      img.classList.remove("img-wait");
      if (!still && window.arrivals && img.naturalWidth) {
        img.classList.add("img-in");
        img.addEventListener("animationend", () => img.classList.remove("img-in"), { once: true });
      }
    };
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
  }
})();
