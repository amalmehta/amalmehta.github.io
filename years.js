// Profile, Research & work: a thin line of years above the entries, from the first year to now. Each role is a bar
// over its years (bars that overlap take separate lanes) and each publication or report is a dot on its year.
// Pointing at a mark names it; clicking one goes to its entry. Built only with JavaScript, from the years already
// on the page; without it the page reads the same.
(() => {
  const research = document.querySelector("#research");
  if (!research) return;
  const now = new Date().getFullYear();
  const span = s => { const y = (s.match(/\b(19|20)\d\d\b/g) || []).map(Number); if (!y.length) return null; return [y[0], /now/i.test(s) ? now : y.at(-1)]; };
  const marks = [];
  for (const el of research.querySelectorAll("article.role, .earlier li")) {
    const when = el.querySelector(".when"), name = el.querySelector("h3, strong");
    const yrs = when && span(when.textContent);
    if (yrs && name) marks.push({ el, kind: "role", from: yrs[0], to: yrs[1], name: name.textContent.trim() });
  }
  for (const el of document.querySelectorAll("#writeups article.role")) {
    const when = el.querySelector(".when"), name = el.querySelector("h3");
    const yrs = when && span(when.textContent);
    if (yrs && name) marks.push({ el, kind: "pub", from: yrs[0], to: yrs[0], name: name.textContent.trim() });
  }
  if (marks.length < 2) return;
  const first = Math.min(...marks.map(m => m.from)), last = Math.max(now, ...marks.map(m => m.to)), n = last - first + 1;
  const x = y => ((y - first) / n * 100).toFixed(3) + "%";
  const strip = document.createElement("div");
  strip.className = "year-strip";
  for (let y = first; y <= last; y++) {
    const t = document.createElement("span");
    t.className = "year-tick"; t.innerHTML = `<span class="year-century">${String(y).slice(0, 2)}</span>${String(y).slice(2)}`; t.style.left = `calc(${x(y)} + ${(50 / n).toFixed(3)}%)`;
    strip.appendChild(t);
  }
  const lanes = [];  // the end year of the last bar in each lane
  const stacks = {};
  marks.sort((a, b) => a.from - b.from || b.to - a.to).forEach(m => {
    const a = document.createElement("a");
    a.href = m.el.id ? `#${m.el.id}` : "#research";
    a.title = `${m.name}, ${m.from === m.to ? m.from : `${m.from}–${m.to === now ? "now" : m.to}`}`;
    a.setAttribute("aria-label", a.title);
    a.style.left = x(m.from);
    if (m.kind === "role") {
      let lane = lanes.findIndex(end => end < m.from);
      if (lane < 0) lane = lanes.push(0) - 1;
      lanes[lane] = m.to;
      a.className = "year-bar";
      a.style.width = `calc(${((m.to - m.from + 1) / n * 100).toFixed(3)}% - 4px)`;
      a.style.setProperty("--lane", lane);
    } else {
      a.className = "year-dot";
      a.style.left = `calc(${x(m.from)} + ${(50 / n).toFixed(3)}%)`;
      a.style.setProperty("--stack", stacks[m.from] = (stacks[m.from] ?? -1) + 1);
    }
    strip.appendChild(a);
  });
  strip.style.setProperty("--lanes", lanes.length);
  const key = document.createElement("p");
  key.className = "year-key";
  key.innerHTML = '<span class="year-key-bar"></span> roles <span class="year-key-dot"></span> papers and reports';
  research.querySelector(".section-title").after(strip, key);
})();
