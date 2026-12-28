// Writings list, quiet touches:
//  1. Point at a piece and the lines after its first one fade in under it, a short preview of how it goes on.
//     Read from the piece's own page the first time you point at it. Mouse only; phones see the list as written.
//  2. A piece you've read to the end (reading.js notes it, in this browser only) gets a small ink tick beside its
//     title, which draws itself once. With every piece read, a line under the list says "You’ve read every
//     piece. Thank you."
//  3. A piece posted since your last visit (this browser remembers the day, localStorage "writings-seen") says
//     "new since your last visit" in warm ink after its date. The first visit marks nothing.
//  4. Each piece says how long it takes to read ("4 min read"), counted from the piece's own page at 230 words a
//     minute, so it stays right when a piece changes.
// Without JavaScript the list reads as written.
(() => {
  const entries = [...document.querySelectorAll(".writings > .writing[id]")];
  if (!entries.length) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";

  // 2. Read ticks
  for (const a of entries) {
    let read = false;
    try { read = localStorage.getItem(`read-writing:${a.id}`) === "1"; } catch (e) { /* none */ }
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
    a.querySelector("h2").append(" ", tick);
    if (!reduce) requestAnimationFrame(() => requestAnimationFrame(() => tick.classList.add("drawn")));
    else tick.classList.add("drawn");
  }

  // Every piece read: a quiet thank-you under the list
  if (entries.every(a => { try { return localStorage.getItem(`read-writing:${a.id}`) === "1"; } catch (e) { return false; } })) {
    const all = Object.assign(document.createElement("p"), { className: "read-all", textContent: "You’ve read every piece. Thank you." });
    document.querySelector(".writings").after(all);
  }

  // 3. New since your last visit
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  let seen = null;
  try { seen = localStorage.getItem("writings-seen"); localStorage.setItem("writings-seen", ymd(new Date())); } catch (e) { /* private mode */ }
  if (seen) for (const piece of entries) {
    const line = piece.querySelector("p.when.posted");
    const posted = line?.querySelector("time")?.getAttribute("datetime");
    if (!posted || posted <= seen) continue;
    const n = document.createElement("span");
    n.className = "new-since";
    n.textContent = "new since your last visit";
    line.append(n);
  }

  // 4. Reading time
  for (const piece of entries) {
    const href = piece.querySelector("h2 a")?.getAttribute("href"), line = piece.querySelector("p.when.posted");
    if (!href || !line || !/^writing-[\w-]+\.html$/.test(href)) continue;
    fetch(href).then(r => r.ok ? r.text() : "").then(html => {
      if (!html) return;
      const doc = new DOMParser().parseFromString(html, "text/html");
      const words = [...doc.querySelectorAll("article.piece > p:not(.when):not(.reply), article.piece > ul > li, article.piece > ol > li")].map(p => p.textContent.trim().split(/\s+/).filter(Boolean).length).reduce((s, n) => s + n, 0);
      if (!words || line.querySelector(".read-time")) return;  // kindly.js may have got there first
      const span = document.createElement("span");
      span.className = "read-time";
      span.textContent = ` · ${Math.max(1, Math.round(words / 230))} min read`;
      line.querySelector(".new-since") ? line.querySelector(".new-since").before(span) : line.append(span);
    }).catch(() => {});
  }

  // 1. Previews
  if (!matchMedia("(hover: hover)").matches) return;
  const sentences = t => (t.match(/[^.!?]+(?:[.!?]+[”’)]*|$)\s*/g) || []).map(s => s.trim()).filter(Boolean);
  for (const a of entries) {
    const href = a.querySelector("h2 a")?.getAttribute("href");
    const shown = a.querySelector("p:not(.when):not(.more)");
    if (!href || !shown || !/^writing-[\w-]+\.html$/.test(href)) continue;
    let peek = null, asked = false;
    const open = () => {
      if (peek) { a.classList.add("peeking"); return; }
      if (asked) return;
      asked = true;
      fetch(href).then(r => r.ok ? r.text() : "").then(html => {
        if (!html) return;
        const doc = new DOMParser().parseFromString(html, "text/html");
        const paras = [...doc.querySelectorAll("article.piece > p:not(.when):not(.reply)")].map(p => p.textContent.replace(/\s+/g, " ").trim());
        const all = sentences(paras.join(" "));
        const first = shown.textContent.trim();
        const start = all.findIndex(s => s === first || first.startsWith(s));
        let out = "", i = start + 1;
        for (; i < all.length && out.length < 140; i++) out = out ? `${out} ${all[i]}` : all[i];
        if (!out) return;
        peek = document.createElement("div");
        peek.className = "writing-peek";
        peek.setAttribute("aria-hidden", "true");  // the piece itself is one link away
        const inner = document.createElement("p");
        inner.textContent = out + (i < all.length ? " …" : "");
        peek.appendChild(inner);
        shown.after(peek);
        requestAnimationFrame(() => requestAnimationFrame(() => { if (a.matches(":hover")) a.classList.add("peeking"); }));
      }).catch(() => {});
    };
    a.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") open(); });
    a.addEventListener("pointerleave", () => a.classList.remove("peeking"));
  }

})();
