// Writings: as you read a piece, a thin line beside it fills to show how far through you are, and the paragraph
// you're on stays full ink while the rest of the piece softens a little. Leaving the piece clears both.
// Reaching the end of a piece is noted in this browser (localStorage) for the tick on the Writings list.
// While you're in a piece, a small "3 min left" (or "40 sec left", in tens, for the last minute and a half) sits at
// the bottom of the screen and counts down as you read, at about 230 words a minute, fading out near the end.
// Only pieces with several paragraphs. With reduced motion the line still fills but nothing fades.
(() => {
  const pieces = [...document.querySelectorAll(".writing")].filter(a => a.querySelectorAll("p:not(.when)").length >= 3);
  if (!pieces.length) return;
  for (const a of pieces) {
    const fill = document.createElement("span");
    fill.className = "read-fill";
    fill.setAttribute("aria-hidden", "true");
    a.classList.add("has-read");
    a.prepend(fill);
  }
  // Minutes left: one small note for the page, worded from the words still below the reading line
  const left = document.createElement("p");
  left.className = "read-left";
  left.setAttribute("aria-hidden", "true");
  document.body.append(left);
  const words = new Map(pieces.flatMap(a => [...a.querySelectorAll("p:not(.when)")].map(p => [p, (p.textContent.match(/\S+/g) || []).length])));
  let queued = false;
  const update = () => {
    let showLeft = "";
    queued = false;
    const mark = innerHeight * 0.42;
    for (const a of pieces) {
      const paras = [...a.querySelectorAll("p:not(.when)")];
      const top = paras[0].getBoundingClientRect().top, bottom = paras.at(-1).getBoundingClientRect().bottom;
      const inside = top < mark && bottom > mark * 0.5;
      const prog = Math.min(Math.max((mark - top) / (bottom - top), 0), 1);
      a.style.setProperty("--read", prog.toFixed(4));
      a.classList.toggle("reading", inside);
      let now = null;
      if (inside) for (const p of paras) { const r = p.getBoundingClientRect(); if (r.top <= mark && r.bottom >= mark - 24) { now = p; break; } }
      if (inside && !now) now = paras.find(p => p.getBoundingClientRect().top > mark) || paras.at(-1);
      for (const p of paras) p.classList.toggle("now", p === now);
      if (inside) {
        let rest = 0;
        for (const p of paras) {
          const r = p.getBoundingClientRect();
          rest += words.get(p) * Math.min(Math.max((r.bottom - mark) / (r.height || 1), 0), 1);
        }
        const sec = rest / 230 * 60;  // about 230 words a minute
        if (sec >= 90) showLeft = `${Math.round(sec / 60)} min left`;
        else if (sec >= 10) showLeft = `${Math.round(sec / 10) * 10} sec left`;
      }
      // Read to the end (its last line on screen, after scrolling): noted in this browser only, so the Writings list can tick it (writings.js)
      if (scrollY > 200 && bottom <= innerHeight && a.id && a.matches(".piece:not(.trip-post)") && !a.dataset.noted) {
        a.dataset.noted = "1";
        try { localStorage.setItem(`read-writing:${a.id}`, "1"); } catch (e) { /* private mode: no tick */ }
      }
    }
    if (showLeft && left.textContent !== showLeft) left.textContent = showLeft;
    left.classList.toggle("shown", !!showLeft);
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  update();
})();
