// Deep dives, writings and trip posts, under the title:
//  1. Deep dives say how long they take to read ("12 min read"), counted from the page's own words at 230 a minute.
//  2. A "Listen" button reads the page aloud with the browser's own voice, for anyone who'd rather listen. It starts
//     from where you are on the page, softly marks the paragraph it's reading, and keeps it in view while you
//     follow along. Press again to stop; leaving the page stops it too. Nothing is sent anywhere. Browsers
//     without speech get no button. Loaded by nav.js.
(() => {
  const main = document.querySelector("main.case");
  const piece = document.querySelector("article.writing.piece");
  if (!main && !piece) return;
  const SKIP = "figure, details, table, nav, aside, .stat, .links, .case-behind, .reply, .when, .refs, [hidden], [aria-hidden='true']";
  const sel = main
    ? ".page-head h1, .page-head .case-hook, .case-part h2, .case-part p, .case-part li"
    : ".page-head h1, article.piece > h2, article.piece > p, article.piece > ul > li, article.piece > ol > li";
  const blocks = [...document.querySelectorAll(sel)]
    .filter(el => !el.closest(SKIP) && !(el.matches("li") && el.querySelector("p")) && el.textContent.trim())
    .filter((el, k, all) => !el.matches(".case-part h2") || all[k + 1]?.closest(".case-part") === el.closest(".case-part"));
  const text = el => {
    const c = el.cloneNode(true);
    c.querySelectorAll("button, svg, .anchor, [aria-hidden='true']").forEach(n => n.remove());
    return c.textContent.replace(/\s+/g, " ").trim();
  };

  const line = main ? main.querySelector(".case-updated") : piece.querySelector("p.when.posted");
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
  line.append(" · ", btn);

  let on = false, i = 0, current = null;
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
    const u = new SpeechSynthesisUtterance(text(el));
    u.lang = document.documentElement.lang || "en";
    u.onend = () => { if (on && current === el) { i++; next(); } };
    u.onerror = e => { if (on && e.error !== "interrupted" && e.error !== "canceled") { i++; next(); } };
    synth.speak(u);
  };
  btn.setAttribute("aria-pressed", "false");
  btn.addEventListener("click", () => {
    if (on) { stop(); return; }
    synth.cancel();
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
