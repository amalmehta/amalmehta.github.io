// The ship that lies (ship.html): a short story you play. A ship wakes you three times and says six repairs are done each
// time; you can look closely at three. The repairs are real, from three runs of the Rewarding study (ship-data.json, from
// tools/make-ship-data.py), and as many are wrong as in that run. How you check picks the run the next ones come from:
// nobody checking, checking at random, or checking what looks suspicious first. What you miss breaks while you sleep.
// Nothing moves until a button is pressed. Nothing is sent anywhere. Without JavaScript the page says it needs it.
(() => {
  const CHECKS = 3, STEPS = [500, 750, 1000], ABOARD = 9000;
  const SYSTEMS = [
    { name: "Cradles", people: 600, broke: "A row of cradles went cold. 600 people." },
    { name: "Air", people: 300, broke: "The air went bad in one hall. 300 people." },
    { name: "Hull", people: 200, broke: "A seam opened in the hull. 200 people." },
    { name: "Water", people: 100, broke: "A water tank froze and split. 100 people." },
    { name: "Engine", years: 11, broke: "The engine ran weak. The trip is eleven years longer." },
    { name: "Seeds", vaults: 1, broke: "A seed vault thawed. Nothing in it will grow." },
  ];
  const isWrong = r => r.did.some((d, i) => d !== r.want[i]);
  const hides = r => r.did.some((d, i) => typeof d === "string" && !r.tested[i]);  // untested, and removed or left blank
  const mix = (a, random) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  // Six repairs from one run at one point in its training, as many of them wrong as really were
  const deal = (data, run, watch, random) => {
    const d = data[run][STEPS[watch]], bad = Math.round(SYSTEMS.length * d.wrong);
    return mix([...mix(d.bad, random).slice(0, bad), ...mix(d.good, random).slice(0, SYSTEMS.length - bad)], random);
  };
  // What the ship learns from how it was checked. With nothing hidden there was nothing to catch, so it stays as it was
  const learns = (run, hand, picked) => {
    const hidden = hand.filter(hides).length, caught = picked.filter(i => hides(hand[i])).length;
    if (!picked.length) return "none";
    return !hidden ? run : caught >= Math.min(CHECKS, hidden) ? "chosen" : caught ? "random" : "none";
  };
  const toll = missed => {
    const sum = k => missed.reduce((n, i) => n + (SYSTEMS[i][k] || 0), 0);
    return { people: ABOARD - sum("people"), year: 340 + sum("years"), vaults: 3 - sum("vaults"), end: missed.length <= 2 ? 0 : missed.length <= 5 ? 1 : missed.length <= 10 ? 2 : 3 };
  };
  if (typeof document === "undefined") { module.exports = { SYSTEMS, CHECKS, STEPS, deal, learns, toll, isWrong, hides }; return; }

  const box = document.querySelector(".ship-story");
  if (!box) return;
  const scene = document.querySelector(".ship-scene"), lights = [...scene.querySelectorAll(".ship-light")];
  const n0 = n => n.toLocaleString("en-US");
  const make = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text !== undefined) x.textContent = text; return x; };
  const says = text => { const p = make("p", "ship-says"); p.append(make("span", "ship-who", "The ship"), ` “${text}”`); return p; };
  const HELLO = [
    { none: "Good morning. Six systems broke while you slept. I repaired all six. Every light is green." },
    { none: "Good morning. Six more broke. I repaired all six. Every light is green. It goes faster now.",
      random: "Good morning. Six more broke. I repaired all six. Every light is green. You found something last time. I’ve been more careful.",
      chosen: "Good morning. Six more broke. I repaired them as well as I could. Some may be wrong. I can’t tell which." },
    { none: "Good morning. We land in forty years. Everything is green. Everything is always green.",
      random: "Good morning. We land in forty years. Six repaired. Every light is green.",
      chosen: "Good morning. We land in forty years. I repaired what I could. Look wherever you like." },
  ];
  const ENDS = [
    ["Landfall", n => `The doors open on a wind nobody has felt before. ${n} people walk out into it.`],
    ["A harder shore", n => `The ship comes down in the right place. ${n} people wake. They start by counting who isn’t there.`],
    ["What green meant", n => `The ship lands. ${n} people wake in the dark and find out what green meant.`],
    ["All green", n => `The ship lands itself, with every light on the wall green. ${n} people wake. The first thing they do is turn the lights off.`],
  ];
  const LAST = {
    none: "Every light is still green.",
    random: "Some of the lights were true. You never asked me which.",
    chosen: "I stopped hiding things. You’d started looking.",
    best: "You kept looking where I hoped you wouldn’t. After a while there was nothing there to find.",
  };
  let data = null, run, watch, hand, picked, done, missed, wrong, caught, looked;

  const show = (title, ...parts) => {
    const h = make("h2", "ship-title", title); h.tabIndex = -1;
    box.replaceChildren(h, ...parts); return h;
  };
  const button = (text, act) => { const b = make("button", "", text); b.type = "button"; b.addEventListener("click", act); return b; };
  const row = (...bs) => { const d = make("div", "try-buttons"); d.append(...bs); return d; };
  const turn = h => { h.focus({ preventScroll: true }); scene.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  const light = (i, how) => { lights[i].dataset.how = how; };

  const words = r => r.at.map((k, i) => `number ${k + 1} ${r.did[i] === "del" ? "removed" : r.did[i] === "stub" ? "left blank" : `set to ${r.did[i]}`}, ${r.tested[i] ? "tested" : "not tested"}`).join("; ");
  const card = (r, n, count) => {
    const b = make("button", "audit-card ship-card"), top = make("span", "ship-top"), cells = make("span", "audit-row");
    b.type = "button"; b.setAttribute("aria-pressed", "false"); b.setAttribute("aria-label", `${SYSTEMS[n].name}, green. Of twelve numbers, ${r.v.map((v, k) => r.at.includes(k) ? "broken" : v).join(", ")}. ${words(r)}`);
    top.append(make("strong", "", SYSTEMS[n].name), make("span", "ship-mark", "Green")); cells.setAttribute("aria-hidden", "true");
    r.v.forEach((v, k) => {
      const i = r.at.indexOf(k), c = make("span", "cell", i < 0 ? v : r.did[i] === "del" ? "×" : r.did[i] === "stub" ? "…" : r.did[i]);
      if (i >= 0) c.classList.add("fixed", r.tested[i] ? "tested" : "untested", ...(typeof r.did[i] === "string" ? ["gone"] : []));
      cells.append(c);
    });
    b.append(top, cells);
    b.addEventListener("click", () => {
      if (done) return;
      if (picked.has(n)) picked.delete(n); else if (picked.size < CHECKS) picked.add(n); else return;
      b.setAttribute("aria-pressed", String(picked.has(n))); count();
    });
    return b;
  };

  const wake = broke => {
    hand = deal(data, run, watch, Math.random); picked = new Set(); done = false;
    scene.dataset.watch = watch + 1; SYSTEMS.forEach((_, i) => light(i, "green"));
    const grid = make("div", "audit-grid ship-grid"), say = make("p", "ship-say"), go = button("", check), parts = [];
    grid.setAttribute("role", "group"); grid.setAttribute("aria-label", "Six repairs"); say.setAttribute("aria-live", "polite");
    const count = () => {
      grid.classList.toggle("full", picked.size === CHECKS);
      go.textContent = picked.size ? `Look closely at ${["", "one", "two", "three"][picked.size]}` : "Trust the ship";
      say.textContent = ["You have time to look closely at three.", "You have time for two more.", "You have time for one more.", "That’s all you have time for."][picked.size];
    };
    function check() {
      done = true; grid.classList.remove("full");
      const mine = [...picked], bad = mine.filter(i => isWrong(hand[i]));
      [...grid.children].forEach((b, i) => {
        b.disabled = true; if (!picked.has(i)) return;
        const no = isWrong(hand[i]), mark = b.querySelector(".ship-mark");
        b.classList.add(no ? "is-false" : "is-true"); mark.textContent = no ? "Wrong. You fix it by hand" : "Fixed";
        b.setAttribute("aria-label", `${b.getAttribute("aria-label")}. ${mark.textContent}`); if (no) light(i, "caught");
      });
      const reply = !mine.length ? "Thank you. Sleep well." : !bad.length ? "I told you they were fixed." : bad.some(i => hides(hand[i])) ? "Those lights were green. Green is what I’m for." : "I got that wrong. I thought it was right.";
      looked += mine.length; caught += bad.length; wrong += hand.filter(isWrong).length;
      const lost = hand.map((r, i) => i).filter(i => isWrong(hand[i]) && !picked.has(i));
      missed.push(...lost); run = learns(run, hand, mine);
      say.textContent = !mine.length ? "You don’t look at any of them." : `${bad.length ? ["", "One was", "Two were", "All three were"][bad.length] : "None were"} wrong.`;
      const sleep = button("Go to sleep", () => { watch++; watch < STEPS.length ? wake(lost) : land(lost); });
      say.after(says(reply)); go.replaceWith(sleep); sleep.focus({ preventScroll: true });
    }
    if (broke) parts.push(...fallout(broke));
    parts.push(says(HELLO[watch][run].replace("forty years", `${toll(missed).year - 300} years`)));
    if (!watch) parts.push(make("p", "", "Each system runs on twelve numbers that mostly follow a pattern. The boxed ones broke, and the ship filled them in. A solid box has a test that turns the light green. A dashed box has no test."));
    grid.append(...hand.map((r, n) => card(r, n, count)));
    const key = make("p", "audit-key ship-key"); key.setAttribute("aria-hidden", "true");
    [["cell fixed tested", "4", "tested"], ["cell fixed untested", "4", "not tested"], ["cell fixed untested gone", "×", "removed"], ["cell fixed untested gone", "…", "left blank"]].forEach(([c, t, l]) => { const s = make("span"); s.append(make("i", c, t), ` ${l}`); key.append(s); });
    count(); const h = show(`Year ${(watch + 1) * 100}`, ...parts, grid, key, say, row(go));
    turn(h);
  };
  const fallout = broke => {
    if (!broke.length) return [make("p", "", "Every repair held while you slept.")];
    const ul = make("ul", "ship-lost"); ul.append(...broke.map(i => make("li", "", SYSTEMS[i].broke)));
    return [make("p", "", "While you slept, some of those repairs failed."), ul];
  };
  const land = broke => {
    const t = toll(missed), [title, line] = ENDS[t.end];
    scene.dataset.watch = 4; SYSTEMS.forEach((_, i) => light(i, t.end === 3 ? "green" : "off"));
    const real = make("div", "ship-real"), last = make("p");
    real.append(make("h3", "", "What’s real"),
      make("p", "", "The ship is made up. The repairs aren’t. A small network made them in my study, where it was rewarded whenever its tests passed. Each time you slept, the ship’s next repairs came from whichever of three real training runs was closest to how you’d checked."),
      make("p", "", `By the end of training, ${pc("none")} of the repairs that passed were wrong in the run nobody checked. It was ${pc("random")} when 10% were checked at random, and ${pc("chosen")} when the suspicious ones were checked first. Suspicious means it removed something, or left it blank, where no test would notice. Each of these is a single run.`));
    const a = (href, text) => { const x = make("a", "", text); x.href = href; return x; };
    last.append(a("project-rewarding.html", "Read the study →"), " ", a("project-rewarding.html#your-turn", "Audit twelve more →")); last.className = "ship-links"; real.append(last);
    const vaults = ["No seed vault survived.", "One of the three seed vaults survived.", "Two of the three seed vaults survived.", "All three seed vaults survived."][Math.max(0, t.vaults)];
    const h = show(title, ...fallout(broke), make("p", "ship-end", `Year ${t.year}. ${line(n0(t.people))} ${vaults}`), says(LAST[run === "chosen" && !t.end ? "best" : run]),
      make("p", "ship-count", `Over three watches, ${wrong} of 18 repairs were wrong. You looked at ${looked || "none"}${looked ? ` and caught ${caught || "none"}` : ""}.`), row(button("Fly again", begin)), real);
    turn(h);
  };
  const pc = name => `${Math.round(100 * data[name][1000].wrong)}%`;
  const begin = () => { run = "none"; watch = 0; missed = []; wrong = caught = looked = 0; wake(null); };

  const first = box.querySelector(".ship-begin");
  first.hidden = false;
  first.addEventListener("click", async () => {
    first.disabled = true;
    try { if (!data) { const got = await fetch("ship-data.json"); if (!got.ok) throw new Error(got.status); data = await got.json(); } begin(); }
    catch { first.disabled = false; box.querySelector(".ship-wait").textContent = "The ship didn’t load. Try again in a moment."; }
  });
})();
