// Redline: the page marks up its own layout, the way a designer marks up a spec. Fetched by craft.js the first
// time you press r (or the Colophon page's button); r or Esc turns it off.
//   The column: the content column's edges, with its width written across the top.
//   The rhythm: faint rules a body line apart, down the whole page, so you can see text sit on them.
//   Point at anything: its box in red, its padding shaded, and a tag with its font, weight, size over line height,
//   letter spacing, colour (by the site's own name for it, --text, --accent…) and size; and the gap down to
//   whatever comes next, measured.
// Everything is drawn over the page and ignores the mouse, so links still work underneath.
(() => {
  const root = document.documentElement;
  const TOKENS = ["text", "muted", "faint", "accent", "warm", "been", "bg", "surface", "line"];
  let layer = null, box = null, pad = null, tag = null, gap = null, cols = null, badge = null, on = false, px = -1, py = -1, names = null;

  const el = (cls, parent, tagName = "div") => { const d = document.createElement(tagName); d.className = cls; parent.append(d); return d; };
  const hex = c => { const v = (c.match(/[\d.]+/g) || []).map(Number); return "#" + v.slice(0, 3).map(x => Math.round(x).toString(16).padStart(2, "0")).join("") + (v.length > 3 && v[3] < 1 ? ` ${Math.round(v[3] * 100)}%` : ""); };
  const n = v => { const f = parseFloat(v); return Math.round(f * 10) / 10; };
  const colourNames = () => {
    const probe = el("", document.body, "span"), out = new Map();
    for (const t of TOKENS) { probe.style.color = `var(--${t})`; out.set(getComputedStyle(probe).color, `--${t}`); }
    probe.remove();
    return out;
  };

  const build = () => {
    layer = el("rl", document.body);
    layer.setAttribute("aria-hidden", "true");
    el("rl-rhythm", layer);
    cols = el("rl-cols", layer);
    pad = el("rl-pad", layer);
    box = el("rl-box", layer);
    gap = el("rl-gap", layer);
    el("rl-gap-n", gap, "span");
    tag = el("rl-tag", layer);
    badge = el("rl-badge", document.body);
    badge.setAttribute("role", "status");
    const x = el("rl-close", badge, "button");
    x.type = "button"; x.textContent = "×"; x.setAttribute("aria-label", "Turn off the redline");
    x.addEventListener("click", () => toggle(false));
    names = colourNames();
    addEventListener("themechange", () => { names = colourNames(); });
  };

  // the content column and the body line, measured from the page as it is now
  const column = () => {
    const main = document.querySelector("main") || document.body;
    const r = main.getBoundingClientRect(), s = getComputedStyle(main);
    const left = r.left + parseFloat(s.paddingLeft), right = r.right - parseFloat(s.paddingRight);
    cols.style.left = `${left}px`; cols.style.width = `${right - left}px`;
    cols.dataset.w = `${Math.round(right - left)}`;
    const b = getComputedStyle(document.body), line = parseFloat(b.lineHeight) || parseFloat(b.fontSize) * 1.5;
    layer.style.setProperty("--rl-line", `${line}px`);
    layer.style.setProperty("--rl-shift", `${-(scrollY % line)}px`);
    badge.firstChild && badge.firstChild.nodeType === 3 && badge.firstChild.remove();
    badge.prepend(document.createTextNode(`Redline · column ${Math.round(right - left)} px · body ${n(b.fontSize)}/${n(line)} · r to close`));
  };

  // the element worth describing under the pointer: the text itself where there is some, not a wrapper
  const pick = (x, y) => {
    let t = document.elementFromPoint(x, y);
    if (!t || t === document.body || t === root || t.closest(".rl, .rl-badge, .site-header .nav-glide")) return null;
    if (t.matches("svg *")) t = t.closest("svg");
    return t;
  };
  const spec = t => {
    const s = getComputedStyle(t), r = t.getBoundingClientRect();
    const fam = s.fontFamily.split(",")[0].replace(/["']/g, "").trim();
    const ls = s.letterSpacing === "normal" ? "" : ` · ${n(parseFloat(s.letterSpacing) / parseFloat(s.fontSize))}em`;
    const lh = s.lineHeight === "normal" ? "normal" : n(s.lineHeight);
    const cls = typeof t.className === "string" && t.className.trim() ? "." + t.className.trim().split(/\s+/)[0] : "";
    return [
      `${t.tagName.toLowerCase()}${cls}`,
      `${fam} ${s.fontWeight}${s.fontStyle === "italic" ? " italic" : ""} · ${n(s.fontSize)}/${lh}${ls}`,
      `${names.has(s.color) ? names.get(s.color) + " " : ""}${hex(s.color)} · ${Math.round(r.width)} × ${Math.round(r.height)}`,
    ];
  };
  const show = () => {
    if (!on || px < 0) return;
    const t = pick(px, py);
    if (!t) { layer.classList.remove("hit"); return; }
    layer.classList.add("hit");
    const r = t.getBoundingClientRect(), s = getComputedStyle(t);
    Object.assign(box.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    const p = ["Top", "Right", "Bottom", "Left"].map(k => parseFloat(s[`padding${k}`]) || 0);
    Object.assign(pad.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderWidth: p.map(v => `${v}px`).join(" ") });
    const lines = spec(t);
    tag.replaceChildren(...lines.map((l, i) => Object.assign(document.createElement(i ? "span" : "strong"), { textContent: l })));
    const tw = tag.offsetWidth, th = tag.offsetHeight;
    const above = r.top - th - 8 > 8;
    tag.style.left = `${Math.max(8, Math.min(innerWidth - tw - 8, r.left))}px`;
    tag.style.top = `${above ? r.top - th - 8 : Math.min(innerHeight - th - 8, r.bottom + 8)}px`;
    // the gap down to the next thing below it, in the same parent
    let next = t.nextElementSibling;
    while (next && (!next.getClientRects().length || getComputedStyle(next).position === "absolute")) next = next.nextElementSibling;
    const nr = next && next.getBoundingClientRect();
    const g = nr ? Math.round(nr.top - r.bottom) : 0;
    if (nr && g > 2 && g < 400) {
      gap.hidden = false;
      Object.assign(gap.style, { left: `${r.left + Math.min(r.width, nr.width) / 2}px`, top: `${r.bottom}px`, height: `${g}px` });
      gap.firstChild.textContent = g;
    } else gap.hidden = true;
  };

  const move = e => { px = e.clientX; py = e.clientY; requestAnimationFrame(show); };
  const scroll = () => { column(); requestAnimationFrame(show); };
  const key = e => { if (e.key === "Escape" && on) { toggle(false); } };
  const toggle = force => {
    on = typeof force === "boolean" ? force : !on;
    if (on && !layer) build();
    root.classList.toggle("redline", on);
    if (on) {
      column();
      addEventListener("pointermove", move, { passive: true });
      addEventListener("scroll", scroll, { passive: true });
      addEventListener("resize", scroll, { passive: true });
      addEventListener("keydown", key);
      show();
    } else {
      removeEventListener("pointermove", move);
      removeEventListener("scroll", scroll);
      removeEventListener("resize", scroll);
      removeEventListener("keydown", key);
      layer && layer.classList.remove("hit");
    }
    for (const b of document.querySelectorAll("[data-redline]")) b.setAttribute("aria-pressed", on);
  };
  window.redline = { toggle };
})();
