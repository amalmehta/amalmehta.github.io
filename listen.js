// Deep dives, writings, trip posts, Things I'm thinking about and What I try to live by, under the title:
//  1. Deep dives say how long they take to read ("12 min read"), counted from the page's own words at 230 a minute.
//  2. A "Listen" button reads the page aloud with the browser's own voice, for anyone who'd rather listen. It starts
//     from where you are on the page, softly marks the paragraph it's reading, and keeps it in view while you
//     follow along. Press again to stop; leaving the page stops it too. Nothing is sent anywhere. Browsers
//     without speech get no button. It picks the most natural voice kept on the device (one that lives on a server
//     would send the text away), rests between paragraphs, longer around headings, and says symbols in words.
//     Loaded by nav.js.
(() => {
  const main = document.querySelector("main.case");
  const piece = document.querySelector("article.writing.piece");
  const list = !main && !piece && document.querySelector("ol.thoughts, ol.values") && document.querySelector("main");
  if (!main && !piece && !list) return;
  const SKIP = "figure, details, table, nav, aside, .stat, .links, .case-behind, .reply, .when, .refs, .qmap-figure, .feel, .side-bet, .page-updated, [hidden], [aria-hidden='true']";
  const sel = main
    ? ".page-head h1, .page-head .case-hook, .case-part h2, .case-part p, .case-part li"
    : list ? ".page-head h1, h2, h3, .thought > p:not(.thought-work, .open-for, .thought-reply), .value p, section li, section p"
    : ".page-head h1, article.piece > h2, article.piece > p, article.piece > ul > li, article.piece > ol > li";
  const read = () => [...document.querySelectorAll(sel)]
    .filter(el => !list || (list.contains(el) && el.checkVisibility?.() !== false && !(el.matches("li") && el.querySelector("p, h3"))))
    .filter(el => !el.closest(SKIP) && !(el.matches("li") && el.querySelector("p")) && el.textContent.trim())
    .filter((el, k, all) => !el.matches(".case-part h2") || all[k + 1]?.closest(".case-part") === el.closest(".case-part"));
  let blocks = read();
  const text = el => {
    const c = el.cloneNode(true);
    c.querySelectorAll(`svg, .anchor, .describe, .describe-text, .care-card, [aria-hidden='true']${list ? "" : ", button"}`).forEach(n => n.remove());
    if (list) c.querySelectorAll("strong").forEach(n => { if (n.nextSibling?.textContent.trim() && !/[.?!]$/.test(n.textContent.trim())) n.append(". "); });  // a name, then its line
    return c.textContent.replace(/\s+/g, " ").trim();
  };

  const line = main ? main.querySelector(".case-updated") : list ? list.querySelector(".page-updated") : piece.querySelector("p.when.posted");
  if (!line) return;
  if (main) {
    const words = blocks.reduce((s, el) => s + text(el).split(" ").filter(Boolean).length, 0);
    const span = document.createElement("span");
    span.className = "read-time";
    span.textContent = ` · ${Math.max(1, Math.round(words / 230))} min read`;
    line.append(span);
  }

  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "listen";
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/>'
    + '<path class="listen-wave" d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg><span>Listen</span>';
  const label = btn.querySelector("span");
  const spot = main?.querySelector(".case-tools") || line;  // a deep dive keeps it behind "On this page"
  spot.prepend(...(spot === line ? [] : [btn, ...(spot.childNodes.length ? [" · "] : [])]));
  if (spot === line) line.append(...(line.textContent.trim() ? [" · "] : []), btn);
  synth.getVoices();  // some browsers only start loading them when asked

  // The most natural voice on the device for the page's language, the visitor's own accent first; null leaves it to the browser
  const NOVELTY = /albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox|eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|espeak|compact/i;
  const voice = () => {
    const lang = (document.documentElement.lang || "en").toLowerCase().split("-")[0], mine = (navigator.language || "").replace("_", "-").toLowerCase();
    const rate = v => (/natural|neural|premium/i.test(v.name) ? 8 : /enhanced|siri/i.test(v.name) ? 6 : /samantha|ava|allison|zoe|evan|nathan|daniel|karen|moira|serena|tom\b/i.test(v.name) ? 3 : 0)
      + (v.lang.replace("_", "-").toLowerCase() === mine ? 2 : 0) + (v.default ? 1 : 0) - (NOVELTY.test(v.name) ? 20 : 0);
    return synth.getVoices().filter(v => v.localService && v.lang.toLowerCase().startsWith(lang)).sort((a, b) => rate(b) - rate(a))[0] || null;
  };
  const SAY = [[/R²/g, "R squared"], [/π0/g, "pi zero"], [/ ?± ?/g, " plus or minus "], [/(\d) ?× ?(\d)/g, "$1 by $2"], [/×(\d)/g, "times $1"], [/−(?=\d)/g, "minus "], [/[→←↗↩#]/g, " "], [/ · /g, ", "], [/(\d) ?ms\b/g, "$1 milliseconds"]];
  const aloud = el => (document.documentElement.lang || "en").startsWith("en") ? SAY.reduce((t, [a, b]) => t.replace(a, b), text(el)) : text(el);
  const rest = (el, then) => !then ? 0 : then.matches("h1, h2") ? 1000 : el.matches("h1, h2, h3") ? 550 : el.matches("li") ? 250 : 420;

  let on = false, i = 0, current = null, wait = 0, chosen = null;
  const inView = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  const mark = el => {
    const following = !current || inView(current);
    current?.classList.remove("aloud");
    current = el;
    el?.classList.add("aloud");
    if (el && following && !inView(el)) el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
  };
  const stop = () => {
    on = false;
    clearTimeout(wait);
    synth.cancel();
    mark(null);
    btn.classList.remove("playing");
    btn.setAttribute("aria-pressed", "false");
    label.textContent = "Listen";
  };
  const next = () => {
    if (!on) return;
    if (i >= blocks.length) { stop(); return; }
    const el = blocks[i];
    mark(el);
    const u = new SpeechSynthesisUtterance(aloud(el)), onward = () => { i++; wait = setTimeout(next, rest(el, blocks[i])); };
    if (chosen) u.voice = chosen;
    u.rate = 0.97;
    u.lang = document.documentElement.lang || "en";
    u.onend = () => { if (on && current === el) onward(); };
    u.onerror = e => { if (on && e.error !== "interrupted" && e.error !== "canceled") onward(); };
    synth.speak(u);
  };
  btn.setAttribute("aria-pressed", "false");
  btn.addEventListener("click", () => {
    if (on) { stop(); return; }
    synth.cancel();
    blocks = read(); chosen = voice();
    const top = (document.querySelector(".site-header")?.getBoundingClientRect().bottom || 0) + 8;
    const here = blocks.findIndex(el => el.getBoundingClientRect().bottom > top);
    i = here > 0 ? here : 0;  // from where you are reading
    on = true;
    btn.classList.add("playing");
    btn.setAttribute("aria-pressed", "true");
    label.textContent = "Stop listening";
    next();
  });
  addEventListener("pagehide", () => { if (on) stop(); });
})();
