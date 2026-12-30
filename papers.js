// Interests, Papers that shaped me: a thin line of years above the lists (all groups together), first year to last, with a dot for each
// paper on its year (papers from the same year stack). The dots drop onto the line, one after another, the
// first time it scrolls into view; pointing at a paper lights its dot, and pointing at a dot lights its paper,
// or its group's name while the group is folded. Pressing a dot opens the group and goes to the paper.
// Added only with JavaScript, from the years already in the list; without it the list reads the same.
(() => {
  const list = document.querySelector("#papers .inspo");  // the first group; the line goes above its heading
  if (!list) return;
  const items = [...document.querySelectorAll("#papers .inspo > li")];
  const papers = items.map(li => ({ li, year: +((li.textContent.match(/\b(19|20)\d\d\b/) || [])[0]), title: li.querySelector("strong")?.textContent.trim() || "" }))
    .filter(p => p.year);
  if (papers.length < 2) return;
  // Years run left to right, but a long gap with no papers (Kalman in 1960, Bloom in 1984, then 2016 on) is folded
  // to two years' width and marked with a break, so the recent papers keep their room instead of crowding one end.
  const years = [...new Set(papers.map(p => p.year))].sort((a, b) => a - b), GAP = 6, FOLD = 2;
  const unit = { [years[0]]: 0 }, breaks = [];
  for (let k = 1; k < years.length; k++) {
    const a = years[k - 1], b = years[k], folded = b - a > GAP;
    for (let y = a + 1; y <= b; y++) unit[y] = unit[a] + (folded ? (y === b ? FOLD : FOLD / 2) : y - a);
    if (folded) breaks.push(unit[a] + FOLD / 2);
  }
  const total = Math.max(unit[years.at(-1)], 1), x = y => (unit[y] / total).toFixed(4);
  const line = document.createElement("div");
  line.className = "paper-line";
  line.setAttribute("aria-hidden", "true");
  let run = years[0];  // where the current unbroken run of years began
  for (let k = 0; k < years.length; k++) {  // a tick for every year in a run, and for the years either side of a break
    const from = years[k], to = years[k + 1] !== undefined && years[k + 1] - from <= GAP ? years[k + 1] - 1 : from;
    if (k && from - years[k - 1] > GAP) run = from;
    for (let y = from; y <= to; y++) {
      const tick = document.createElement("span");
      tick.className = "paper-year";
      tick.textContent = y;
      if ((y - run) % 2) tick.classList.add("minor");  // on a phone only every other year in a run is labelled
      tick.style.setProperty("--x", x(y));
      line.appendChild(tick);
    }
  }
  for (const b of breaks) {
    const mark = document.createElement("span");
    mark.className = "paper-break";
    mark.style.setProperty("--x", (b / total).toFixed(4));
    line.appendChild(mark);
  }
  const stacks = {};
  [...papers].sort((a, b) => a.year - b.year).forEach((p, k) => {
    const dot = document.createElement("span");
    dot.className = "paper-dot";
    dot.title = `${p.title}, ${p.year}`;
    dot.style.setProperty("--x", x(p.year));
    dot.style.setProperty("--stack", stacks[p.year] = (stacks[p.year] ?? -1) + 1);
    dot.style.setProperty("--d", `${(k * 0.09).toFixed(2)}s`);
    line.appendChild(dot);
    const group = p.li.closest("details");
    const on = () => { dot.classList.add("lit"); p.li.classList.add("paper-lit"); if (group && !group.open) group.classList.add("paper-lit"); };
    const off = () => { dot.classList.remove("lit"); p.li.classList.remove("paper-lit"); group?.classList.remove("paper-lit"); };
    dot.addEventListener("click", () => {
      if (group) group.open = true;
      p.li.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
    for (const t of [p.li, dot]) { t.addEventListener("pointerenter", on); t.addEventListener("pointerleave", off); }
    p.li.addEventListener("focusin", on); p.li.addEventListener("focusout", off);
  });
  (list.closest("details") || list).before(line);
  const drop = () => line.classList.add("dropped");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.arrivals) { line.classList.add("still"); return; }
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); drop(); } }, { threshold: 1 });
  io.observe(line);
})();
