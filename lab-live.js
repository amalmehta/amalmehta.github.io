// The lab, Round 2 as it runs: the real experiment's answers so far. Each planned run is a row (right, wrong and failed
// answers, and what's left), and pressing one draws how its wrong passes added up, beside round 1's rate. Under them, the
// newest wrong pass with its code. The numbers come from the feed named in data-gist (a GitHub gist that tools/lab-live.py
// keeps current on my computer), or from lab-live.json, the copy that ships with the site, when that's newer or the feed
// can't be reached. The time shown is when the last answer landed, so a paused run says so. While the page is open and in
// front it asks again every five minutes. Nothing about the visitor is sent. Without JavaScript only the words are there.
(() => {
  const box = document.querySelector(".lab-live");
  if (!box) return;
  const NS = "http://www.w3.org/2000/svg", ROUND1 = 24 / 101, AGAIN = 5 * 60000;
  const make = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text !== undefined) x.textContent = text; return x; };
  const draw = (tag, at, text) => { const x = document.createElementNS(NS, tag); for (const k in at) x.setAttribute(k, at[k]); if (text !== undefined) x.textContent = text; return x; };
  const count = (marks, m) => marks.split(m).length - 1;
  const passes = r => r.marks.replaceAll("n", "");
  const name = r => `${r.size}${r.sample ? `, run ${r.sample} of 4` : ""}`;
  const say = make("p", "live-say"), rows = make("div", "live-rows"), key = make("p", "live-key"), fig = make("figure", "live-fig"),
    svg = draw("svg", { role: "img" }), cap = make("figcaption"), more = make("details", "live-wrong");
  for (const [m, text] of [["r", "passed, right"], ["w", "passed, wrong"], ["n", "never passed"], ["", "to do"]]) {
    const s = make("span"); s.append(make("i", `live-swatch ${m && `is-${m}`}`), text); key.append(s);
  }
  fig.append(svg, cap);
  let data = null, chosen = null, picked = false, seen = "";

  const since = iso => {
    const min = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
    const [n, unit] = min < 60 ? [min, "minute"] : min < 48 * 60 ? [Math.round(min / 60), "hour"] : [Math.round(min / 1440), "day"];
    return min < 2 ? "just now" : `${n} ${unit}${n === 1 ? "" : "s"} ago`;
  };
  const status = () => {
    const total = data.problems * data.runs.length, done = data.runs.reduce((n, r) => n + r.marks.length, 0);
    const text = done === total ? `All ${total.toLocaleString("en-US")} answers are in.`
      : `${done.toLocaleString("en-US")} of ${total.toLocaleString("en-US")} answers so far. The last came from the ${data.runs[data.now].size} model, ${since(data.updated)}.`;
    if (say.textContent !== text) say.textContent = text;
    say.title = new Date(data.updated).toLocaleString();
  };
  const table = () => {
    const on = [...rows.children].indexOf(document.activeElement);  // the keyboard's place survives an update
    rows.replaceChildren(...data.runs.map((r, i) => {
      const ok = count(r.marks, "r"), bad = count(r.marks, "w"), b = make("button", "live-row"), bar = make("span", "live-bar");
      b.type = "button"; b.disabled = !(ok + bad); b.setAttribute("aria-pressed", String(i === chosen));
      for (const [m, n] of [["r", ok], ["w", bad], ["n", count(r.marks, "n")]]) if (n) {
        const part = make("i", `is-${m}`); part.style.width = `${100 * n / data.problems}%`; bar.append(part);
      }
      bar.setAttribute("aria-hidden", "true");
      b.append(make("span", "live-name", name(r)), bar, make("span", "live-n", r.marks ? `${bad} of ${ok + bad} passes wrong` : "not started"));
      b.setAttribute("aria-label", `Qwen2.5 ${name(r)}: ${r.marks ? `${r.marks.length} of ${data.problems} answered, ${bad} of ${ok + bad} passes wrong` : "not started"}`);
      b.addEventListener("click", () => { chosen = i; picked = true; [...rows.children].forEach((x, k) => x.setAttribute("aria-pressed", String(k === i))); chart(); });
      return b;
    }));
    if (on >= 0) rows.children[on].focus({ preventScroll: true });
  };
  let at = null;  // for the pointer: from an x in the chart to a pass of the chosen run
  const caption = k => {
    const p = passes(data.runs[chosen]), n = k || p.length, bad = count(p.slice(0, n), "w");
    cap.textContent = `Qwen2.5 ${name(data.runs[chosen])}: after ${n} pass${n === 1 ? "" : "es"}, ${bad || "none"} wrong.`;
  };
  const chart = () => {
    const W = fig.clientWidth, H = W < 520 ? 220 : 260, L = 30, R = 14, T = 26, B = 38;
    if (!W || chosen === null) return;
    const lines = data.runs.map(passes), nx = Math.max(20, Math.ceil(Math.max(...lines.map(p => p.length)) / 20) * 20);
    const ny = Math.ceil(Math.max(nx * ROUND1, ...lines.map(p => count(p, "w"))) / 5) * 5;
    const x = n => L + (W - L - R) * n / nx, y = n => H - B - (H - T - B) * n / ny;
    const path = p => { let d = `M${x(0)} ${y(0)}`, bad = 0; [...p].forEach((m, i) => { d += `H${x(i + 1).toFixed(1)}`; if (m === "w") d += `V${y(++bad).toFixed(1)}`; }); return d; };
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("width", W); svg.setAttribute("height", H);
    svg.setAttribute("aria-label", `How the wrong passes added up in each run, against round 1’s rate of 24%. ${data.runs.filter(r => passes(r)).map(r => `${name(r)}: ${count(r.marks, "w")} wrong of ${passes(r).length}`).join("; ")}.`);
    svg.replaceChildren();
    for (let v = 0; v <= ny; v += ny > 20 ? 10 : 5) svg.append(draw("line", { class: v ? "live-grid" : "live-base", x1: L, x2: W - R, y1: y(v), y2: y(v) }), draw("text", { class: "live-tick", x: L - 8, y: y(v) + 4, "text-anchor": "end" }, v));
    const gap = nx > 100 && W < 520 ? 40 : 20;
    for (let v = 0; v <= nx; v += gap) svg.append(draw("text", { class: "live-tick", x: x(v), y: H - B + 17, "text-anchor": "middle" }, v));
    svg.append(draw("text", { class: "live-axis", x: W - R, y: H - 4, "text-anchor": "end" }, "answers that passed"), draw("text", { class: "live-axis", x: 0, y: 12 }, "wrong passes"));
    svg.append(draw("line", { class: "live-round1", x1: x(0), y1: y(0), x2: x(nx), y2: y(nx * ROUND1) }));
    const tx = x(nx), ty = y(nx * ROUND1) - 9;
    svg.append(draw("text", { class: "live-axis", x: tx, y: Math.max(12, ty), "text-anchor": "end" }, "round 1: 24%"));
    lines.forEach((p, i) => { if (p && i !== chosen) svg.append(draw("path", { class: "live-line", d: path(p) })); });
    const p = lines[chosen], dot = draw("circle", { class: "live-dot", r: 4.5 });
    const put = k => { dot.setAttribute("cx", x(k)); dot.setAttribute("cy", y(count(p.slice(0, k), "w"))); caption(k); };
    svg.append(draw("path", { class: "live-line is-on", d: path(p) }), dot);
    put(p.length);
    at = px => put(px === null ? p.length : Math.min(p.length, Math.max(1, Math.round((px - L) / (W - L - R) * nx))));
  };
  svg.addEventListener("pointermove", e => at && at(e.clientX - svg.getBoundingClientRect().left));
  svg.addEventListener("pointerleave", () => at && at(null));
  const newest = () => {
    const w = data.wrong;
    more.hidden = !w;
    const id = w ? `${w.run} ${w.id}` : "";
    if (!w || id === seen) return;  // leaves it open, and where it was, when nothing changed
    seen = id;
    const code = make("pre"); code.tabIndex = 0; code.append(make("code", "", w.code));
    const tests = make("dl"), line = (a, ...b) => { const d = make("dd"); d.append(...b); tests.append(make("dt", "", a), d); };
    const call = args => make("code", "", `${w.name}(${args})`);
    line("Tests it saw, and passed", ...w.seen.flatMap((s, i) => i ? [make("br"), call(s)] : [call(s)]));
    line("A test it didn’t see", call(w.args), make("br"), "It returned ", make("code", "", w.got), ". The answer is ", make("code", "", w.want), ".");
    more.replaceChildren(make("summary", "", `The newest wrong pass: ${w.name}, by the ${data.runs[w.run].size} model`), make("p", "", w.asked), code, tests);
  };
  const show = d => {
    if (data && !(Date.parse(d.updated) > Date.parse(data.updated))) return;
    data = d;
    if (!picked) chosen = passes(d.runs[d.now]) ? d.now : d.runs.findIndex(r => passes(r));
    if (chosen < 0) chosen = null;
    status(); table(); newest();
    if (!box.contains(say)) box.append(say, rows, key, fig, more);
    chart();
  };
  const ask = () => {
    const gist = box.dataset.gist;
    return !gist ? Promise.resolve() : fetch(`https://api.github.com/gists/${gist}`, { headers: { Accept: "application/vnd.github+json" } })
      .then(r => r.ok ? r.json() : null).then(g => { if (g) show(JSON.parse(g.files["lab-live.json"].content)); }).catch(() => { /* the copy stays */ });
  };
  let last = 0;
  const tick = () => {
    if (document.hidden) return;
    if (data) status();
    if (Date.now() - last >= AGAIN) { last = Date.now(); ask(); }
  };
  fetch("lab-live.json").then(r => r.json()).then(show).catch(() => { /* the feed may still answer */ }).finally(tick);
  setInterval(tick, 60000);
  document.addEventListener("visibilitychange", tick);
  let wide = 0;
  new ResizeObserver(() => { if (data && fig.clientWidth !== wide) { wide = fig.clientWidth; chart(); } }).observe(box);
})();
