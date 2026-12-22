// Every page with the menu, three small helps. Loaded by nav.js.
//  1. RSS explained: pointing at (or tabbing to) a link to the feed shows one plain line under it: "Get new pieces in
//     a feed reader app. No email needed." On a phone the first tap shows the line and a second tap follows the link.
//  2. A picture that fails to load gives way to a soft box with its written description, not a broken-image icon.
//  3. Skip past big widgets: keyboard users meet a "Skip the map" link before the travel map and the question map,
//     so they don't have to tab through every pin and line. It shows only when focused.
//  4. Esc puts away whatever pointing or focusing brought up (a card, a preview, a glimpse, lit-up lines), without
//     moving the mouse: each script hears the pointer leave and the focus go, as if you had moved away. Focus
//     itself stays where it was. Dialogs and search close on Esc themselves, so they're left alone.
//  5. Words from other languages (Mystère, Cirque du Soleil, Clásico, rabona) are marked with their language, so a
//     screen reader says them the French or Spanish way. Nothing changes on screen. Place names are left as they are.
(() => {
  // 1. RSS explained
  const WORDS = "Get new pieces in a feed reader app. No email needed.";
  const feeds = [...document.querySelectorAll('a[href$="feed.xml"]')];
  if (feeds.length) {
    const note = document.createElement("span");
    note.id = "rss-note";
    note.hidden = true;
    note.textContent = WORDS;
    document.body.append(note);
    const tip = document.createElement("div");
    tip.className = "plain-tip";
    tip.setAttribute("aria-hidden", "true");
    tip.textContent = WORDS;
    document.body.append(tip);
    let shown = null;
    const show = a => {
      shown = a;
      tip.classList.add("on");
      const r = a.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      const x = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 8));
      const below = r.bottom + 8 + h < innerHeight;
      tip.style.setProperty("left", `${x.toFixed(1)}px`);
      tip.style.setProperty("top", `${(below ? r.bottom + 8 : r.top - 8 - h).toFixed(1)}px`);
    };
    const hide = () => { shown = null; tip.classList.remove("on"); delete tip.dataset.tapped; };
    for (const a of feeds) {
      a.setAttribute("aria-describedby", note.id);
      a.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") show(a); });
      a.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") hide(); });
      a.addEventListener("focus", () => show(a));
      a.addEventListener("blur", hide);
      let touched = false;
      a.addEventListener("pointerdown", e => { touched = e.pointerType !== "mouse"; });
      a.addEventListener("click", e => {
        if (!touched || shown === a && tip.dataset.tapped === "1") return;  // a mouse click, or the second tap: go
        e.preventDefault();
        show(a);
        tip.dataset.tapped = "1";
      });
    }
    addEventListener("scroll", () => { if (shown) hide(); }, { passive: true });
    addEventListener("keydown", e => { if (e.key === "Escape") hide(); });
  }

  // 2. Pictures that don't load
  const fallback = img => {
    const words = img.alt.replace(/^(Drawing|Photo|Picture|Screenshot):\s*/i, "").trim();
    if (!words || img.dataset.missing) return;
    img.dataset.missing = "1";
    const box = document.createElement("span");
    box.className = "img-missing";
    box.setAttribute("role", "img");
    box.setAttribute("aria-label", img.alt);
    const head = document.createElement("span");
    head.className = "img-missing-head";
    head.textContent = "This picture didn’t load. It shows:";
    const text = document.createElement("span");
    text.textContent = words.charAt(0).toUpperCase() + words.slice(1) + (/[.!?]$/.test(words) ? "" : ".");
    box.append(head, text);
    img.hidden = true;
    img.after(box);
  };
  for (const img of document.querySelectorAll("main img[alt]")) {
    if (img.complete && img.getAttribute("src") && img.naturalWidth === 0) fallback(img);
    else img.addEventListener("error", () => fallback(img), { once: true });
  }

  // 3. Skip past big widgets
  for (const [sel, label] of [["figure.travel-map", "Skip the map"], ["figure.qmap-figure", "Skip the question map"]]) {
    const fig = document.querySelector(sel);
    if (!fig) continue;
    const id = `after-${sel.split(".")[1]}`;
    const land = document.createElement("span");
    land.id = id;
    land.tabIndex = -1;
    fig.after(land);
    const a = document.createElement("a");
    a.className = "skip-widget";
    a.href = `#${id}`;
    a.textContent = label;
    a.addEventListener("click", e => { e.preventDefault(); land.focus(); });
    fig.before(a);
  }

  // 4. Esc puts away what pointing or focusing brought up
  addEventListener("keydown", e => {
    if (e.key !== "Escape" || e.defaultPrevented) return;
    if (document.querySelector("dialog[open], .zoom-layer, [aria-modal='true']")) return;
    const hovered = [...document.querySelectorAll(":hover")].reverse();  // innermost first, as a real move away
    const send = (el, type, Kind) => { try { el.dispatchEvent(new Kind(type, { bubbles: type.endsWith("out"), pointerType: "mouse" })); } catch (err) { /* old browser */ } };
    for (const el of hovered) {
      send(el, "pointerout", window.PointerEvent || MouseEvent); send(el, "pointerleave", window.PointerEvent || MouseEvent);
      send(el, "mouseout", MouseEvent); send(el, "mouseleave", MouseEvent);
    }
    const f = document.activeElement;
    if (f && f !== document.body) { send(f, "focusout", FocusEvent); send(f, "blur", FocusEvent); }
  });

  // 5. Words from other languages, said the right way
  const FOREIGN = [["Cirque du Soleil", "fr"], ["Mystère", "fr"], ["Clásico", "es"], ["rabona", "es"]];
  const LANG = new RegExp(`(${FOREIGN.map(([w]) => w).join("|")})`);
  const main = document.querySelector("main");
  if (main && LANG.test(main.textContent)) {
    const tw = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.parentElement.closest("script, style, svg, [lang]:not(html)") ? NodeFilter.FILTER_REJECT
        : (LANG.test(n.data) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP),
    });
    const found = [];
    for (let n; (n = tw.nextNode());) found.push(n);
    for (const n of found) {
      const frag = document.createDocumentFragment();
      for (const part of n.data.split(LANG)) {
        const hit = FOREIGN.find(([w]) => w === part);
        if (!hit) { if (part) frag.append(part); continue; }
        frag.append(Object.assign(document.createElement("span"), { lang: hit[1], textContent: part }));
      }
      n.replaceWith(frag);
    }
  }
})();
