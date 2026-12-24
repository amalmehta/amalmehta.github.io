// Every page's top menu: the warm underline under the page you're on glides to whichever link you point at,
// and slides back when the pointer leaves the menu. Without JS the underline simply sits under the current page;
// with reduced motion it moves without gliding. Below it: the back-to-top ring for long pages, the glow on
// whatever a link lands you on, and the bike that rides along the footer's ridge.
const navScriptAt = f => new URL(f, document.currentScript.src).href;  // beside nav.js, so the 404 page finds them at any depth
{ const s = document.createElement("script"); s.src = navScriptAt("search.js"); s.defer = true; document.head.append(s); }  // site search, on every page with this menu
{ const s = document.createElement("script"); s.src = navScriptAt("theme.js"); s.defer = true; document.head.append(s); }  // the light and dark switch beside it
{ const s = document.createElement("script"); s.src = navScriptAt("ago.js"); s.defer = true; document.head.append(s); }  // dates say how long ago, when you point at them
{ const s = document.createElement("script"); s.src = navScriptAt("underline.js"); s.defer = true; document.head.append(s); }  // link underlines draw in
{ const s = document.createElement("script"); s.src = navScriptAt("fadein.js"); s.defer = true; document.head.append(s); }  // lazy pictures fade in as they arrive
{ const s = document.createElement("script"); s.src = navScriptAt("outbound.js"); s.defer = true; document.head.append(s); }  // ↗ beside links that leave the site
{ const s = document.createElement("script"); s.src = navScriptAt("morph.js"); s.defer = true; document.head.append(s); }  // a card's title carries across into the page it opens
{ const s = document.createElement("script"); s.src = navScriptAt("craft.js"); s.defer = true; document.head.append(s); }  // ink focus rings, lamplight, shortcuts, redline
if (!document.documentElement.hasAttribute("data-saver")) { const s = document.createElement("script"); s.src = navScriptAt("latest.js"); s.defer = true; document.head.append(s); }  // the header lists the last three changes when you point at it
if (!document.documentElement.hasAttribute("data-saver")) { const s = document.createElement("script"); s.src = navScriptAt("labnew.js"); s.defer = true; document.head.append(s); }  // a dot on The lab when it has an update since your last visit
if (!document.documentElement.hasAttribute("data-saver")) { const s = document.createElement("script"); s.src = navScriptAt("somewhere.js"); s.defer = true; document.head.append(s); }  // the footer's "Somewhere new →": a deep dive or piece you haven't read
{ const s = document.createElement("script"); s.src = navScriptAt("wave.js"); s.defer = true; document.head.append(s); }  // the footer's "Say hi": a small ink hand waves once
{ const s = document.createElement("script"); s.src = navScriptAt("oasis.js"); s.defer = true; document.head.append(s); }  // "Welcome back." on a return visit, and a gentle line late at night
{ const s = document.createElement("script"); s.src = navScriptAt("lean.js"); s.defer = true; document.head.append(s); }  // a link's "→" leans onward when you point at it
{ const s = document.createElement("script"); s.src = navScriptAt("leave.js"); s.defer = true; document.head.append(s); }  // an ink line runs under the header on the way to another page
{ const s = document.createElement("script"); s.src = navScriptAt("ease.js"); s.defer = true; document.head.append(s); }  // the footer's "Still the page", "Larger text" and "Easier reading" switches
{ const s = document.createElement("script"); s.src = navScriptAt("help.js"); s.defer = true; document.head.append(s); }  // RSS explained, pictures that don't load, skipping big widgets, Esc puts away hover cards
{ const s = document.createElement("script"); s.src = navScriptAt("gentle.js"); s.defer = true; document.head.append(s); }  // a sprig for the season, ink marks between sections
{ const s = document.createElement("script"); s.src = navScriptAt("kindly.js"); s.defer = true; document.head.append(s); }  // back to where you were, reading offline
{ const s = document.createElement("script"); s.src = navScriptAt("readlater.js"); s.defer = true; document.head.append(s); }  // Read later, and the footer list of what's saved
{ const s = document.createElement("script"); s.src = navScriptAt("dates.js"); s.defer = true; document.head.append(s); }  // dates written day first where the visitor writes them that way
if (document.querySelector("article.writing.piece, main.case")) { const s = document.createElement("script"); s.src = navScriptAt("resume.js"); s.defer = true; document.head.append(s); }  // pick up where you left off
if (document.querySelector("main.case, #research .role, ol.thoughts")) { const s = document.createElement("script"); s.src = navScriptAt("plain.js"); s.defer = true; document.head.append(s); }  // plain words for technical terms in the deep dives, the Profile's work and Thinking
if (document.querySelector("article.writing.piece, main.case, ol.thoughts, ol.values")) { const s = document.createElement("script"); s.src = navScriptAt("listen.js"); s.defer = true; document.head.append(s); }  // Listen, and how long a deep dive takes to read
if (document.querySelector("main.case")) { const s = document.createElement("script"); s.src = navScriptAt("line-link.js"); s.defer = true; document.head.append(s); }  // Link to this and Ask about this, on a selected passage
if (document.querySelector("main.case")) { const s = document.createElement("script"); s.src = navScriptAt("kind.js"); s.defer = true; document.head.append(s); }  // where to start if the field is new, and a kind ending
if (/\b\d[\d,]* (feet|miles)\b/.test(document.querySelector("main")?.textContent || "")) { const s = document.createElement("script"); s.src = navScriptAt("units.js"); s.defer = true; document.head.append(s); }  // metres and kilometres beside feet and miles, outside the US
if (document.querySelector("main figure.photo, main figure.writing-photo, main.case .case-figure")) { const s = document.createElement("script"); s.src = navScriptAt("describe.js"); s.defer = true; document.head.append(s); }  // Describe, under pictures
{ const s = document.createElement("script"); s.src = navScriptAt("give.js"); s.defer = true; document.head.append(s); }  // buttons and cards give a little under a press
if (matchMedia("(any-pointer: coarse)").matches) { const s = document.createElement("script"); s.src = navScriptAt("swipe.js"); s.defer = true; document.head.append(s); }  // swipe between trip photos; pull the photo viewer or search down to close
if ("Translator" in self && !/^en\b/i.test(navigator.language || "en")) { const s = document.createElement("script"); s.src = navScriptAt("tongue.js"); s.defer = true; document.head.append(s); }  // read the page in your own language, translated on your device
if (document.querySelector("article.writing.piece")) { const s = document.createElement("script"); s.src = navScriptAt("initial.js"); s.defer = true; document.head.append(s); }  // the ink initial that opens a piece

(() => {
  const links = document.querySelector(".nav-links");
  if (!links || !matchMedia("(hover: hover)").matches) return;
  const glide = document.createElement("span");
  glide.className = "nav-glide";
  glide.setAttribute("aria-hidden", "true");
  links.appendChild(glide);
  links.classList.add("has-glide");
  const current = () => links.querySelector("a[aria-current]");
  const to = a => {
    const r = a?.getBoundingClientRect();
    if (!r || !r.width) { glide.style.opacity = "0"; return; }
    const box = links.getBoundingClientRect();
    glide.style.opacity = "1";
    glide.style.transform = `translate(${(r.left - box.left).toFixed(1)}px, ${(r.bottom - box.top).toFixed(1)}px)`;
    glide.style.width = `${r.width.toFixed(1)}px`;
  };
  for (const a of links.querySelectorAll("a")) a.addEventListener("pointerenter", () => to(a));
  links.addEventListener("pointerleave", () => to(current()));
  addEventListener("resize", () => to(current()));
  document.fonts?.ready.then(() => to(current()));
  to(current());
  requestAnimationFrame(() => links.classList.add("glide-ready"));  // only glide after the first placement
})();

// Long pages: once you're well down, a small round button shows in the corner. A warm ring around it fills
// as you read, and a tap takes you back to the top (gliding, unless reduced motion is on). The tap sends its arrow
// up and out of the ring, and it settles back in from below.
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "to-top";
  btn.setAttribute("aria-label", "Back to top");
  btn.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle class="to-top-track" cx="20" cy="20" r="17"/>'
    + '<circle class="to-top-ring" cx="20" cy="20" r="17" pathLength="1"/><path d="M20 26V14M14.5 19.5 20 14l5.5 5.5"/></svg>';
  document.body.appendChild(btn);
  btn.addEventListener("animationend", () => btn.classList.remove("lift"));
  btn.addEventListener("click", () => {
    btn.classList.remove("lift");
    void btn.offsetWidth;
    btn.classList.add("lift");
    scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    document.querySelector(".skip")?.focus({ preventScroll: true });
  });
  let queued = false;
  const update = () => {
    queued = false;
    const end = document.documentElement.scrollHeight - innerHeight;
    const long = end > innerHeight * 1.5;
    btn.classList.toggle("shown", long && scrollY > innerHeight * 1.2);
    btn.style.setProperty("--read", end > 0 ? Math.min(scrollY / end, 1).toFixed(4) : "0");
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  update();
})();

// Landing on a spot: when a link takes you to a section or card on a page (or a page opens at one), the section's
// title, or the card itself, glows warm for a moment so you can see where you are. Reduced motion skips the glow.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const land = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id || id === "top") return;
    const el = document.getElementById(id);
    if (!el) return;
    const title = el.matches("section") ? el.querySelector(":scope > .section-title, :scope > header .section-title") : null;
    const target = title || el;
    target.classList.remove("arrived", "flash");
    void target.offsetWidth;  // restart the animation if it's the same spot again
    target.classList.add(title ? "arrived" : "flash");
  };
  addEventListener("hashchange", land);
  if (location.hash) setTimeout(land, 350);  // after the page has scrolled there
})();

// The footer's top edge is the five-pass ridge from the Seattle-to-DC ride. The first time you reach the bottom
// of a page, the little bike signed on every drawing rides along it once, climbing and descending each pass. It
// slows a little on each climb and picks up a little speed on the way down, like the real ride.
(() => {
  const footer = document.querySelector(".footer");
  if (!footer || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const NS = "http://www.w3.org/2000/svg";
  const bike = document.createElementNS(NS, "svg");
  bike.setAttribute("class", "footer-bike");
  bike.setAttribute("viewBox", "0 0 72 44");
  bike.setAttribute("aria-hidden", "true");
  bike.innerHTML = '<g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">'
    + '<circle cx="14" cy="30" r="12"/><circle cx="58" cy="30" r="12"/><path d="M14 30 L28 30 L22 13 M28 30 L46 13 L22 13 M46 13 L58 30 M28 30 L36 13"/>'
    + '<path d="M19 8 H27 M22 13 L21 8"/><path d="M46 13 L47 7 Q52 6 53 10 Q53 13 50 13"/><path d="M4 15 H20 M5 15 V25 H18 V15"/><path d="M51 19 H62 V27 H52 Z"/></g>';
  let ridge = null;
  const go = () => {
    footer.appendChild(bike);
    const w = footer.clientWidth - 32, H = 20, DURATION = 7000, start = performance.now();
    const at = x => {  // the ridge's height at x (0..1000), by straight lines between its points
      let i = ridge.findIndex(p => p[0] >= x);
      if (i <= 0) return ridge[Math.max(i, 0)][1];
      const [x0, y0] = ridge[i - 1], [x1, y1] = ridge[i];
      return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
    };
    // Its pace along the ridge: a little slower uphill, a little quicker down, easing in and out at the ends.
    // Time to cover each step of x is worked out once, then the ride plays back through that table.
    const N = 400, times = [0];
    for (let i = 1; i <= N; i++) {
      const xa = (i - 1) * 1000 / N, xb = i * 1000 / N;
      const grade = -((at(xb) - at(xa)) / 24 * H) / ((xb - xa) / 1000 * w);  // up is positive
      const pace = (grade > 0 ? 1 / (1 + 1.2 * Math.min(grade, 1)) : 1 + Math.min(-grade, 1) * 0.3)
        * (0.35 + 0.65 * Math.min(1, xb / 70, (1000 - xa) / 70));
      times.push(times[i - 1] + 1 / pace);
    }
    const xAt = t => {  // where the bike is, a share t of the way through the ride's time
      const target = t * times[N];
      let lo = 0, hi = N;
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (times[mid] < target) lo = mid; else hi = mid; }
      const f = (target - times[lo]) / ((times[hi] - times[lo]) || 1);
      return (lo + Math.min(Math.max(f, 0), 1)) * 1000 / N;
    };
    const step = now => {
      const t = Math.min((now - start) / DURATION, 1);
      const x = xAt(t);
      const px = 16 + (x / 1000) * w, py = (at(x) / 24) * H;
      const slope = ((at(Math.min(x + 6, 1000)) - at(Math.max(x - 6, 0))) / 24 * H) / (12 / 1000 * w);
      bike.style.transform = `translate(${(px - 14).toFixed(1)}px, ${(py - 19).toFixed(1)}px) rotate(${(Math.atan(slope) * 180 / Math.PI).toFixed(1)}deg)`;
      bike.style.opacity = t < 0.04 ? (t / 0.04).toFixed(2) : t > 0.96 ? ((1 - t) / 0.04).toFixed(2) : "1";
      if (t < 1) requestAnimationFrame(step); else bike.remove();
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting) || !ridge) return;
    io.disconnect();
    go();
  }, { threshold: 0.9 });
  fetch(new URL("images/ridge.svg", document.querySelector('link[rel="stylesheet"]')?.href || location.href))
    .then(r => r.text())
    .then(text => {
      const d = (text.match(/ d="([^"]+)"/) || [])[1] || "";
      const pts = [...d.matchAll(/[ML]\s*([\d.]+)[ ,]([\d.]+)/g)].map(m => [+m[1], +m[2]]);
      const end = pts.findIndex((p, i) => i > 0 && p[0] < pts[i - 1][0]);  // the top line only, not the way back
      ridge = end > 0 ? pts.slice(0, end) : pts;
      if (ridge.length > 1) io.observe(footer);
    })
    .catch(() => {});
})();

// Section titles: the brush stroke under each paints itself in as it scrolls into view. styles.css does this
// with scroll-driven animation where browsers support it; elsewhere (Safari, Firefox) this does the same.
(() => {
  if (CSS.supports("animation-timeline: view()") || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) { e.target.classList.add("brushed"); io.unobserve(e.target); }
  }, { rootMargin: "0px 0px -15% 0px" });
  for (const t of document.querySelectorAll(".section-title")) {
    const r = t.getBoundingClientRect();
    if (r.top < innerHeight * 0.85 && r.bottom > 0) continue;  // already on screen: leave it painted
    t.classList.add("brush-wait");
    io.observe(t);
  }
})();

// Header: once you scroll past the top it settles, a little more solid with a soft shadow and the name a touch
// smaller, and relaxes back when you return to the top. Nothing moves on the page; only the bar changes.
(() => {
  const header = document.querySelector(".site-header");
  if (!header) return;
  let queued = false;
  const update = () => { queued = false; header.classList.toggle("settled", scrollY > 24); };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();

// Every page, the header: a tiny sun or moon rides the header's bottom line, sitting where it is in the sky for
// the visitor's own clock (sunrise at the left edge around 6 am, sunset at the right around 6 pm, then the moon
// crosses overnight), with a soft glow that warms at dawn and dusk and cools at night. It moves on its own a
// little each minute. Decoration only.
(() => {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const sky = document.createElement("span");
  sky.className = "sky";
  sky.setAttribute("aria-hidden", "true");
  sky.innerHTML = '<span class="sky-glow"></span><span class="sky-body"></span>';
  header.appendChild(sky);
  const NAMES = ["--bg", "--surface", "--line", "--page", "--faint"];
  const rgb = v => { const m = v.trim().match(/^#([0-9a-f]{6})$/i); return m ? [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)) : null; };
  let blending = 0, watch = null;
  const clear = root => { cancelAnimationFrame(blending); watch?.disconnect(); NAMES.forEach(n => root.style.removeProperty(n)); };
  const dusk = (root, evening) => {
    clear(root);
    const read = () => NAMES.map(n => rgb(getComputedStyle(root).getPropertyValue(n)));
    const from = read();
    root.toggleAttribute("data-evening", evening);
    const to = read(), theme = root.getAttribute("data-theme"), t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / 60000), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      if (k >= 1 || root.getAttribute("data-theme") !== theme) { clear(root); return; }
      NAMES.forEach((n, i) => { if (from[i] && to[i]) root.style.setProperty(n, `rgb(${from[i].map((c, j) => Math.round(c + (to[i][j] - c) * e)).join(", ")})`); });
      blending = requestAnimationFrame(step);
    };
    blending = requestAnimationFrame(step);
    watch = new MutationObserver(() => clear(root));  // a theme switch ends the blend at once
    watch.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  };
  const place = () => {
    const d = new Date(), h = d.getHours() + d.getMinutes() / 60;
    const day = h >= 6 && h < 18;
    const t = day ? (h - 6) / 12 : ((h + 6) % 24) / 12;   // 0 → 1 across the sky
    const phase = h >= 5 && h < 7.5 ? "dawn" : h >= 7.5 && h < 17 ? "day" : h >= 17 && h < 19.5 ? "dusk" : "night";
    sky.style.setProperty("--sky-x", `${(3 + t * 94).toFixed(2)}%`);
    sky.style.setProperty("--sky-lift", (Math.sin(Math.PI * t)).toFixed(3));
    sky.dataset.phase = phase;
    sky.classList.toggle("moon", !day);
    // Evening paper (2026-11-30): after sunset the page's paper warms and dims a shade, like lamplight
    // If it turns while someone is reading, the paper's colours shift over about a minute, like light fading or
    // coming up, instead of all at once: the old and new colours are blended frame by frame on the page's own
    // colour names, then handed back to the stylesheet. Switching the theme meanwhile ends the blend at once.
    const root = document.documentElement, evening = !day || phase === "dusk";
    if (root.classList.contains("paper-live") && root.hasAttribute("data-evening") !== evening
      && !matchMedia("(prefers-reduced-motion: reduce)").matches) dusk(root, evening);
    else root.toggleAttribute("data-evening", evening);
    requestAnimationFrame(() => root.classList.add("paper-live"));  // later changes fade slowly
    // The tab icon follows the same sky: a sun by day, a low orange sun at dawn and dusk, the moon at night.
    // (Browsers that only show the PNG icon keep the plain monogram.)
    if (icon) {
      const want = `${root}favicon-${!day ? "night" : phase === "day" ? "day" : "dusk"}.svg`;
      if (icon.getAttribute("href") !== want) icon.setAttribute("href", want);
    }
  };
  const icon = document.querySelector('link[rel="icon"][type="image/svg+xml"]');
  const root = icon ? icon.getAttribute("href").replace(/favicon[^/]*\.svg$/, "") : "";
  place();
  setInterval(place, 60000);
  // Shooting star (2026-12-20): at night, once a visit, a faint streak crosses the header sky a moment after the
  // page opens, then it's gone. Reduced motion skips it.
  let seen = true;
  try { seen = sessionStorage.getItem("shooting-star") === "1"; } catch (e) { /* private mode: none */ }
  if (!seen && sky.classList.contains("moon") && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    try { sessionStorage.setItem("shooting-star", "1"); } catch (e) { /* fine */ }
    setTimeout(() => {
      const star = document.createElement("span");
      star.className = "sky-star";
      const x = parseFloat(sky.style.getPropertyValue("--sky-x")) || 50;
      const left = x > 50 ? 12 + Math.random() * 25 : 55 + Math.random() * 25;   // across the sky from the moon
      star.style.setProperty("left", `${left.toFixed(1)}%`);
      star.style.setProperty("top", `${(10 + Math.random() * 25).toFixed(1)}%`);
      star.addEventListener("animationend", () => star.remove());
      sky.appendChild(star);
    }, 2200);
  }
})();

// Every page, calm (2026-11-30): every longer CSS animation and transition (anything over 0.4 s: reveals,
// drawings, glows) runs at 0.6x speed, so motion settles in rather than snaps. Quick hover feedback stays quick.
(() => {
  if (!document.getAnimations) return;
  const soften = e => {
    const el = e.target;
    if (!el || !el.getAnimations) return;
    if (el.closest && el.closest(".chaos-loader, .zoom-layer")) return;  // timed by their scripts, which remove them on schedule
    for (const a of el.getAnimations({ subtree: true })) {
      if (a.playbackRate !== 1 || !("animationName" in a || "transitionProperty" in a)) continue;
      const d = a.effect && a.effect.getTiming().duration;
      if (typeof d === "number" && d > 400) a.playbackRate = 0.6;
    }
  };
  addEventListener("animationstart", soften, true);
  addEventListener("transitionrun", soften, true);
})();

// Every page's header: pointing at (or focusing) "Evolving site · updated …" shows a small card with the most
// recent change, in its own words, from the What changed page. Fetched once, the first time it's wanted.
(() => {
  const status = document.querySelector(".nav-status");
  const brand = status && status.closest(".nav-brand");
  if (!brand) return;
  const card = document.createElement("span");
  card.className = "latest-change";
  card.setAttribute("aria-hidden", "true");
  brand.appendChild(card);
  let loaded = null;
  const load = () => loaded ||= fetch(new URL(status.getAttribute("href"), location.href))
    .then(r => (r.ok ? r.text() : Promise.reject()))
    .then(html => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      const day = doc.querySelector(".change-day");
      const when = day?.querySelector("time")?.textContent.replace(/, \d{4}$/, "") || "";
      const line = day?.querySelector("ul li")?.textContent.trim() || "";
      if (!line) return Promise.reject();
      card.innerHTML = '<span class="lc-when"></span><span class="lc-line"></span>';
      card.querySelector(".lc-when").textContent = `Latest · ${when}`;
      card.querySelector(".lc-line").textContent = line;
    });
  const show = () => load().then(() => card.classList.add("on"), () => {});
  const hide = () => card.classList.remove("on");
  status.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") show(); });
  status.addEventListener("pointerleave", hide);
  status.addEventListener("focus", show);
  status.addEventListener("blur", hide);
})();

// Every page: a click lets a single faint ink ring spread and fade from where you pressed, like a drop in still
// water. Nothing else happens; with reduced motion there's none.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  addEventListener("pointerdown", e => {
    if (e.button !== 0) return;
    const ring = document.createElement("span");
    ring.className = "ink-ripple";
    ring.setAttribute("aria-hidden", "true");
    ring.style.left = `${e.clientX}px`;
    ring.style.top = `${e.clientY}px`;
    document.body.appendChild(ring);
    ring.addEventListener("animationend", () => ring.remove(), { once: true });
    setTimeout(() => ring.remove(), 4000);  // a backstop
  }, { passive: true });
})();
