// Every page with the menu, four touches for people who look closely. Loaded by nav.js.
//  1. Ink focus rings: moving through the page with the keyboard, the focused link or button gets a loop drawn
//     round it in ink, a little uneven and overshooting where it started, like circling a word with a pen.
//     It replaces the plain outline only while this script runs; without it the outline stays.
//  2. Lamplight: after sunset (paper.js's evening, 5 pm to 6 am), a soft warm pool of light follows the mouse over
//     the paper, carried a beat behind it, with the paper's grain showing faintly inside it. Mouse only.
//  3. Shortcuts: ? shows them all; g then a letter goes to a page (g w Writings, g i Interests…); d switches light
//     and dark; r turns on the redline. Never while you're typing or with a modifier held.
//  4. Redline (redline.js, fetched the first time): the page marks up its own layout like a designer's spec.
// Reduced motion: the ring appears without drawing itself and the lamp follows the mouse without lagging.
(() => {
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const NS = "http://www.w3.org/2000/svg";

  // ---- 1. Ink focus rings ----
  const ring = document.createElementNS(NS, "svg");
  ring.setAttribute("class", "focus-ink");
  ring.setAttribute("aria-hidden", "true");
  const pen = document.createElementNS(NS, "path");
  ring.append(pen);
  root.classList.add("ink-focus");
  let focused = null, size = "";
  // A small seeded wobble, so the same element always gets the same loop
  const seeded = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909)) >>> 0) / 4294967296;
  const loop = (w, h, seed) => {
    const rnd = seeded(seed), pad = 5, round = w < 60 && Math.abs(w - h) < 14;
    const W = w + pad * 2, H = h + pad * 2, r = round ? Math.max(W, H) / 2 : Math.min(12, H / 2);
    const amp = [rnd() * 1.4 + 0.4, rnd() * 1.2 + 0.3], ph = [rnd() * 6.3, rnd() * 6.3];
    const start = 0.62 + rnd() * 0.1, over = 0.12 + rnd() * 0.06;  // the pen starts near the top left and overshoots
    const tilt = (rnd() - 0.5) * (round ? 0.1 : 0.022);  // held a little off square
    const pts = [], n = Math.max(48, Math.round((W + H) / 5));
    for (let i = 0; i <= n; i++) {
      const t = start + (i / n) * (1 + over), a = t * Math.PI * 2;
      // a rounded rectangle (or a circle) as a superellipse, so corners stay soft at any size
      const c = Math.cos(a), s = Math.sin(a);
      const k = round ? 2 : Math.max(2.6, Math.min(8, (Math.min(W, H) / r) * 2));
      let x = Math.sign(c) * Math.pow(Math.abs(c), 2 / k) * W / 2, y = Math.sign(s) * Math.pow(Math.abs(s), 2 / k) * H / 2;
      // wobble a pixel or two in and out, and spiral out by a few pixels, so the end passes outside the start
      const off = amp[0] * Math.sin(a * 2 + ph[0]) + amp[1] * Math.sin(a * 3 + ph[1]) + (i / n) * 4.5;
      const len = Math.hypot(x, y) || 1;
      x += (x / len) * off; y += (y / len) * off;
      pts.push([x * Math.cos(tilt) - y * Math.sin(tilt) + w / 2, x * Math.sin(tilt) + y * Math.cos(tilt) + h / 2]);
    }
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      d += `Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
    }
    return d;
  };
  const hash = el => [...(el.id || el.textContent || el.tagName).slice(0, 40)].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261);
  const place = (draw) => {
    if (!focused || !focused.isConnected) return;
    const rects = focused.getClientRects();
    const b = rects.length > 1 && getComputedStyle(focused).display === "inline" ? rects[0] : focused.getBoundingClientRect();
    if (!b.width && !b.height) { ring.classList.remove("on"); return; }
    ring.style.transform = `translate(${b.left}px, ${b.top}px)`;
    const key = `${Math.round(b.width)}x${Math.round(b.height)}`;
    if (key !== size) {
      size = key;
      ring.setAttribute("width", Math.ceil(b.width)); ring.setAttribute("height", Math.ceil(b.height));
      pen.setAttribute("d", loop(b.width, b.height, hash(focused)));
      draw = true;
    }
    if (draw) {
      const len = pen.getTotalLength();
      ring.style.setProperty("--len", len.toFixed(0));
      ring.classList.remove("drawn");
      void ring.getBoundingClientRect();  // restart the stroke
      ring.classList.add("on");
      requestAnimationFrame(() => ring.classList.add("drawn"));
    }
  };
  addEventListener("focusin", e => {
    const el = e.target;
    if (!(el instanceof Element) || !el.matches(":focus-visible") || el.matches("input, textarea, select, [contenteditable], [tabindex='-1']")) { ring.classList.remove("on"); focused = null; return; }
    focused = el; size = "";
    (el.closest("dialog[open]") || document.body).append(ring);  // inside an open dialog, or the dialog would cover it
    place(true);
  });
  addEventListener("focusout", () => { focused = null; ring.classList.remove("on", "drawn"); });
  const follow = () => { if (focused) place(false); };
  addEventListener("scroll", follow, { capture: true, passive: true });
  addEventListener("resize", follow, { passive: true });

  // ---- 2. Lamplight ----
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const lamp = document.createElement("div");
    lamp.className = "lamp";
    lamp.setAttribute("aria-hidden", "true");
    let x = -999, y = -999, tx = x, ty = y, raf = 0, shown = false;
    const set = () => { lamp.style.setProperty("--lx", `${x.toFixed(1)}px`); lamp.style.setProperty("--ly", `${y.toFixed(1)}px`); };
    const tick = () => {
      x += (tx - x) * 0.16; y += (ty - y) * 0.16;
      set();
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.4 ? requestAnimationFrame(tick) : 0;
    };
    addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse" || !root.hasAttribute("data-evening")) { if (shown) { lamp.classList.remove("on"); shown = false; } return; }
      tx = e.clientX; ty = e.clientY;
      if (!shown) {
        if (!lamp.isConnected) document.body.append(lamp);
        if (x < -900) { x = tx; y = ty; }
        shown = true;
        requestAnimationFrame(() => lamp.classList.add("on"));
      }
      if (calm.matches) { x = tx; y = ty; set(); }
      else if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { lamp.classList.remove("on"); shown = false; });
  }

  // ---- 3. Shortcuts ----
  const GO = [
    ["h", "index.html", "Profile"],
    ["p", "index.html#featured", "Projects"],
    ["i", "interests.html", "Interests"],
    ["w", "writings.html", "Writings"],
    ["k", "thinking.html", "Things I’m thinking about"],
    ["t", "photos.html", "Travel"],
    ["v", "values.html", "What I try to live by"],
    ["n", "changes.html", "What changed"],
    ["u", "uses.html", "Uses"],
    ["c", "colophon.html", "Colophon"],
  ];
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  let sheet = null, chip = null, waiting = 0;
  const row = (keys, label) => {
    const li = document.createElement("li");
    const k = document.createElement("span");
    k.className = "keys-k";
    keys.forEach((key, j) => {
      if (key === "or") return k.append(Object.assign(document.createElement("span"), { className: "keys-then", textContent: "or" }));
      if (j && keys[j - 1] !== "or") k.append(Object.assign(document.createElement("span"), { className: "keys-then", textContent: "then" }));
      k.append(Object.assign(document.createElement("kbd"), { textContent: key }));
    });
    li.append(k, Object.assign(document.createElement("span"), { className: "keys-what", textContent: label }));
    return li;
  };
  const group = (title, rows) => {
    const sec = document.createElement("section");
    sec.append(Object.assign(document.createElement("h3"), { textContent: title }));
    const ul = document.createElement("ul");
    ul.append(...rows.map(r => row(...r)));
    sec.append(ul);
    return sec;
  };
  const openSheet = () => {
    if (!sheet) {
      sheet = document.createElement("dialog");
      sheet.className = "keys-sheet";
      sheet.setAttribute("aria-label", "Keyboard shortcuts");
      const head = document.createElement("header");
      const h = Object.assign(document.createElement("h2"), { textContent: "Shortcuts", tabIndex: -1 });
      h.autofocus = true;  // the list opens on its title, not on Close
      head.append(h);
      const x = Object.assign(document.createElement("button"), { type: "button", className: "keys-close", textContent: "×" });
      x.setAttribute("aria-label", "Close");
      x.addEventListener("click", () => sheet.close());
      head.append(x);
      sheet.append(head,
        group("Anywhere", [[[mac ? "⌘K" : "Ctrl K", "or", "/"], "Search"], [["?"], "These shortcuts"], [["d"], "Light or dark"], [["r"], "Redline"], [["Esc"], "Close what’s open"]]),
        group("Go to", GO.map(([k, , label]) => [["g", k], label])),
        group("Deep dives and pieces", [[["←"], "Previous"], [["→"], "Next"]]));
      // One-key shortcuts can be turned off, for voice control and screen readers that send keys by accident.
      // Kept in this browser (localStorage "keys"); ⌘K or Ctrl K and Esc still work, and this list still opens
      // from the Colophon's "Show them".
      const foot = Object.assign(document.createElement("p"), { className: "keys-off-row" });
      const sw = Object.assign(document.createElement("button"), { type: "button", className: "keys-switch" });
      const note = Object.assign(document.createElement("span"), { className: "keys-off-note" });
      const paint = () => {
        const off = document.documentElement.getAttribute("data-keys") === "off";
        sw.textContent = off ? "Turn one-key shortcuts on" : "Turn one-key shortcuts off";
        sw.setAttribute("aria-pressed", String(off));
        note.textContent = off ? "Off: only ⌘K or Ctrl K and Esc work. This list opens from the Colophon." : "For voice control or a screen reader that sends keys by accident.";
      };
      sw.addEventListener("click", () => {
        const off = document.documentElement.getAttribute("data-keys") !== "off";
        if (off) document.documentElement.setAttribute("data-keys", "off"); else document.documentElement.removeAttribute("data-keys");
        try { off ? localStorage.setItem("keys", "off") : localStorage.removeItem("keys"); } catch (e) { /* this visit only */ }
        paint();
      });
      paint();
      foot.append(sw, note);
      sheet.append(foot);
      sheet.addEventListener("click", e => { if (e.target === sheet) sheet.close(); });  // a click on the backdrop
      document.body.append(sheet);
    }
    if (!sheet.open) sheet.showModal();
  };
  const hint = on => {
    if (!chip) {
      chip = document.createElement("div");
      chip.className = "keys-chip";
      chip.setAttribute("aria-hidden", "true");
      chip.innerHTML = "<kbd>g</kbd><span>then a letter</span>";
      document.body.append(chip);
    }
    chip.classList.toggle("on", on);
  };
  let redline = null;
  const toggleRedline = () => {
    if (window.redline) return window.redline.toggle();
    if (redline) return;
    redline = document.createElement("script");
    redline.src = "redline.js";
    redline.onload = () => window.redline && window.redline.toggle();
    document.head.append(redline);
  };
  // the Colophon page's button
  for (const b of document.querySelectorAll("[data-redline]")) { b.hidden = false; b.addEventListener("click", toggleRedline); }
  for (const b of document.querySelectorAll("[data-shortcuts]")) { b.hidden = false; b.addEventListener("click", openSheet); }

  addEventListener("keydown", e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (document.documentElement.getAttribute("data-keys") === "off") return;  // turned off in this list
    const el = document.activeElement;
    if (el && (el.matches("input, textarea, select") || el.isContentEditable)) return;
    if (document.querySelector("dialog[open]:not(.keys-sheet), .zoom-layer, [aria-modal='true']")) return;
    const key = e.key;
    if (waiting) {
      clearTimeout(waiting); waiting = 0; hint(false);
      const to = GO.find(g => g[0] === key.toLowerCase());
      if (to) { e.preventDefault(); location.href = to[1]; }
      return;
    }
    if (key === "?" || (e.shiftKey && e.code === "Slash")) { e.preventDefault(); sheet && sheet.open ? sheet.close() : openSheet(); return; }
    if (key === "r" || key === "R") { e.preventDefault(); if (sheet && sheet.open) sheet.close(); toggleRedline(); return; }
    if (e.shiftKey) return;
    if (key === "g") { if (sheet && sheet.open) sheet.close(); waiting = setTimeout(() => { waiting = 0; hint(false); }, 1500); hint(true); return; }
    if (key === "d") { const t = document.querySelector(".nav-theme"); if (t) { e.preventDefault(); t.click(); } }
  });
})();
