// Site search: ⌘K (Ctrl+K), or / when you're not typing, or the Search button in the top menu, opens a box that
// looks through every page, project, role, paper, math scene, book and note (search.json, built by
// tools/make-search.py). Arrow keys move, Enter goes, Escape closes. Loaded by nav.js; without JS there's no button.
// Before you type, it offers a few places to start: the newest piece and the newest question (from feed.xml) and the
// latest change (from changes.xml). And its empty box types out one thing to try ("Try: robot soccer"), a different
// one each time it opens; typing stops it. With reduced motion the suggestion is simply there.
// Opening it, the box eases down into place (not with reduced motion).
// When nothing matches, a small ink lens sweeps once across "Nothing yet. Try fewer words." (not with reduced motion).
// Spelling is forgiven: when nothing matches, a word the site never uses is swapped for the nearest one it does
// ("reinforcment" for "reinforcement"), and the results say "Showing results for reinforcement".
// Ask the site: a question ("has the drone flown for real?") gets a first row, Ask the site. Choosing it finds the passages
// on the site most likely to answer (ask-engine.js, over ask.json) and shows them word for word, each linked to its place.
// A small language model (ask-model.bin, 3.7 MB) is fetched the first time someone asks, and runs here in the browser:
// the question is never sent anywhere, and no words are written for the answer. If the model can't load, words alone do it.
(() => {
  const base = new URL(".", document.currentScript.src);  // the site root, even from the 404 page at any depth
  const links = document.querySelector(".nav-links");
  if (!links || typeof HTMLDialogElement !== "function") return;
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "nav-search";
  btn.setAttribute("aria-label", `Search the site (${mac ? "⌘" : "Ctrl+"}K)`);
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg><kbd></kbd>';
  btn.querySelector("kbd").textContent = mac ? "⌘K" : "Ctrl K";
  links.append(btn);

  const box = document.createElement("dialog");
  box.className = "search";
  box.setAttribute("aria-label", "Search the site");
  box.innerHTML = '<input type="search" placeholder="Search, or ask a question…" aria-label="Search the site" autocomplete="off" spellcheck="false"><p class="search-fixed" role="status" hidden>Showing results for <strong></strong></p><ul role="listbox" aria-label="Results"></ul><p class="search-empty" hidden><span>Nothing yet. Try fewer words.</span><svg class="search-lens" viewBox="0 0 16 16" aria-hidden="true"><circle cx="6.5" cy="6.5" r="4.5"/><path d="M10 10l4 4"/></svg></p>';
  document.body.append(box);
  const input = box.querySelector("input"), list = box.querySelector("ul"), empty = box.querySelector(".search-empty");
  const fixedNote = box.querySelector(".search-fixed");
  let data = null, hits = [], at = 0, asking = 0;
  const note = document.createElement("p");
  note.className = "search-fixed ask-note"; note.setAttribute("role", "status"); note.hidden = true;
  list.before(note);

  const load = () => data || (data = fetch(new URL("search.json", base)).then(r => r.json()).catch(() => []));
  let starts = null;
  const startHere = () => starts || (starts = Promise.all(["feed.xml", "changes.xml"].map(f =>
    fetch(new URL(f, base)).then(r => r.ok ? r.text() : "").then(x => [...new DOMParser().parseFromString(x, "application/xml").querySelectorAll("item")].map(i => ({
      t: i.querySelector("title")?.textContent.trim() || "", link: i.querySelector("link")?.textContent.trim() || "",
      when: Date.parse(i.querySelector("pubDate")?.textContent || "") || 0, x: i.querySelector("description")?.textContent.trim() || "",
    }))).catch(() => []))).then(([feed, changes]) => {
      const newest = test => feed.filter(i => test.test(i.link)).sort((a, b) => b.when - a.when)[0];
      const local = link => link.replace(/^https:\/\/amalmehta\.com\//, "") || "index.html";
      const out = [];
      const piece = newest(/\/writing-[\w-]+\.html$/), question = newest(/\/thinking\.html#/), change = changes[0];
      if (piece) out.push({ t: piece.t, u: local(piece.link), p: "Newest piece", x: "" });
      if (question) out.push({ t: question.t, u: local(question.link), p: "Newest question", x: "" });
      if (change) out.push({ t: change.x.split(/(?<=\.)\s/)[0] || change.t, u: local(change.link), p: "Latest change", x: change.t.replace(/^Site changes, /, "") });
      return out;
    }));
  const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const score = (e, words) => {
    const t = norm(e.t), all = `${t} ${norm(e.x)} ${norm(e.p)}`;
    if (!words.every(w => all.includes(w))) return 0;
    return words.reduce((s, w) => s + (t.startsWith(w) ? 6 : t.includes(w) ? 4 : 1), 0) + (e.p ? 0 : 1);
  };
  // Forgiving spelling: the words the site uses, with how often, and the nearest one to a word it doesn't
  let vocab = null, text = "";
  const far = (a, b, most) => {  // edit distance, swaps of two neighbours counting once; stops past most
    if (Math.abs(a.length - b.length) > most) return most + 1;
    let p2 = null, p = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const c = [i];
      let low = i;
      for (let j = 1; j <= b.length; j++) {
        let d = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, p2[j - 2] + 1);
        c.push(d);
        low = Math.min(low, d);
      }
      if (low > most) return most + 1;
      p2 = p; p = c;
    }
    return p[b.length];
  };
  const respell = (words, all) => {
    if (!vocab) {
      text = all.map(e => `${norm(e.t)} ${norm(e.x)} ${norm(e.p)}`).join(" ");
      vocab = new Map();
      for (const w of text.split(/[^a-z0-9]+/)) if (w.length > 2) vocab.set(w, (vocab.get(w) || 0) + 1);
    }
    return words.map(w => {
      if (w.length < 4 || text.includes(w)) return w;
      const most = w.length < 7 ? 1 : 2;
      let best = w, bestD = most + 1, bestN = 0;
      for (const [v, n] of vocab) {
        const d = far(w, v, most);
        if (d <= most && (d < bestD || (d === bestD && n > bestN))) { best = v; bestD = d; bestN = n; }
      }
      return best;
    });
  };
  const ASKS = /^(who|whom|whose|what|whats|when|where|which|why|how|is|are|was|were|do|does|did|can|could|should|would|will|has|have|tell)\b/i;
  const asks = q => { const n = q.trim().split(/\s+/).length; return /\?\s*$/.test(q) ? n > 1 : n > 2 && ASKS.test(q.trim()); };
  const askRow = q => ({ t: "Ask the site", x: q.trim(), p: "", ask: q.trim() });
  let brain = null;
  const think = () => brain || (brain = (async () => {
    const get = (f, as) => fetch(new URL(f, base)).then(r => { if (!r.ok) throw new Error(f); return r[as](); });
    const engine = new Promise((yes, no) => { const s = document.createElement("script"); s.src = new URL("ask-engine.js", base); s.onload = yes; s.onerror = no; document.head.append(s); });
    const [pages, model] = await Promise.all([get("ask.json", "json"), get("ask-model.bin", "arrayBuffer").catch(() => null), engine]);
    return askEngine.engine(pages, model && askEngine.readModel(model));
  })().catch(err => { brain = null; throw err; }));
  // Where a passage is: its section, and in browsers that can, the passage itself, picked out
  const place = e => {
    const said = e.text.includes(" · ") ? "" : e.text.replace(/^[^.:]{1,60}: (?=[A-Z])/, ""), w = said.split(" ");
    const enc = s => encodeURIComponent(s).replace(/-/g, "%2D");
    const pick = !said ? "" : w.length > 10 ? `${enc(w.slice(0, 5).join(" "))},${enc(w.slice(-4).join(" "))}` : enc(said);
    return `${e.page}${e.id || pick ? "#" : ""}${e.id}${pick ? `:~:text=${pick}` : ""}`;
  };
  const ask = async q => {
    const mine = ++asking;
    input.value = q; fixedNote.hidden = empty.hidden = true; hits = []; show(); empty.hidden = true;
    note.hidden = false; note.textContent = "Reading the site. Your question stays on this device.";
    let found = [];
    try { const find = await think(); await new Promise(r => setTimeout(r)); found = find(q, 4); }
    catch { if (mine === asking) note.textContent = "That didn’t load. Try again in a moment."; return; }
    if (mine !== asking) return;  // typed on while it loaded
    const near = Math.max(0, ...found.slice(0, 3).map(e => e.cover)), sure = near >= 0.4;
    if (near < 0.15) found = [];
    note.textContent = !found.length ? "Nothing on the site about that. Try other words." : sure ? "From the site, word for word:" : "The site may not answer that. The closest it comes:";
    hits = found.map(e => ({ t: e.title, p: [e.section, e.heading].filter((h, i, all) => h && h !== e.title && all.indexOf(h) === i).join(" · "), u: place(e), quote: e.text, words: e.hits }));
    at = 0; list.classList.remove("search-starts"); show(); empty.hidden = true; list.scrollTop = 0;
  };
  const marked = e => {  // the passage, with the words that matched picked out
    const p = document.createElement("span");
    p.className = "ask-quote";
    for (const bit of e.quote.split(/([\p{L}\p{N}’']+)/u)) p.append(askEngine.words(bit).some(w => e.words.has(w)) ? Object.assign(document.createElement("mark"), { textContent: bit }) : bit);
    return p;
  };
  const go = e => { if (e.ask) { ask(e.ask); return; } box.close(); location.href = new URL(e.u, base).href; };
  const show = () => {
    list.replaceChildren(...hits.map((e, k) => {
      const li = document.createElement("li"), a = document.createElement("a");
      li.setAttribute("role", "option"); li.setAttribute("aria-selected", k === at);
      if (e.ask) { a.href = "#"; li.className = "ask-row"; } else a.href = new URL(e.u, base).href;
      if (e.quote) { li.className = "ask-found"; a.append(marked(e)); }
      a.append(Object.assign(document.createElement("strong"), { textContent: e.t }));
      if (e.p) a.append(Object.assign(document.createElement("span"), { className: "search-where", textContent: e.p }));
      if (e.x) a.append(Object.assign(document.createElement("span"), { className: "search-text", textContent: e.x }));
      a.addEventListener("click", ev => { ev.preventDefault(); go(e); });
      a.addEventListener("pointermove", () => { if (at !== k) { at = k; mark(); } });
      li.append(a);
      return li;
    }));
    const was = empty.hidden;
    empty.hidden = !!hits.length || !input.value.trim();
    if (was && !empty.hidden && !matchMedia("(prefers-reduced-motion: reduce)").matches) {  // the lens sweeps once
      empty.style.setProperty("--w", `${empty.firstChild.offsetWidth}px`);
      empty.classList.remove("sweep");
      void empty.offsetWidth;
      empty.classList.add("sweep");
    }
  };
  const mark = () => [...list.children].forEach((li, k) => { li.setAttribute("aria-selected", k === at); if (k === at) li.scrollIntoView({ block: "nearest" }); });
  const run = async () => {
    asking++; note.hidden = true;
    const q = input.value, words = norm(q).split(/\s+/).filter(Boolean), all = await load();
    if (q !== input.value) return;  // typed on while it loaded
    const rank = ws => all.map(e => [score(e, ws), e]).filter(([s]) => s).sort((a, b) => b[0] - a[0]).slice(0, 8).map(([, e]) => e);
    hits = words.length ? rank(words) : [...await startHere(), askRow("Has the drone flown for real?")];
    if (q !== input.value) return;
    let fixed = "";
    if (words.length && !hits.length) {
      const again = respell(words, all);
      if (again.join(" ") !== words.join(" ")) { hits = rank(again); if (hits.length) fixed = again.join(" "); }
    }
    if (asks(q)) hits.unshift(askRow(q));
    else if (!hits.length && words.length > 1) hits = [askRow(q)];
    fixedNote.hidden = !fixed;
    fixedNote.querySelector("strong").textContent = fixed;
    list.classList.toggle("search-starts", !words.length);
    at = 0; show();
  };
  // One thing to try, typed into the empty box's placeholder
  const TRY = ["robot soccer", "Ramanujan", "reward hacking", "Kilimanjaro", "Feynman", "BCI", "Dune", "does he ski?", "how do you stop an AI from cheating?"];
  const PLAIN = input.placeholder;
  let tryAt = Math.floor(Math.random() * TRY.length), typing = 0;
  const suggest = () => {
    clearInterval(typing);
    if (input.value) return;
    const text = `Try: ${TRY[tryAt++ % TRY.length]}`;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { input.placeholder = text; return; }
    let n = 0;
    input.placeholder = "";
    typing = setInterval(() => {
      if (input.value || !box.open) { clearInterval(typing); input.placeholder = text; return; }  // whole, if they clear it again
      input.placeholder = text.slice(0, ++n);
      if (n >= text.length) clearInterval(typing);
    }, 70);
  };
  box.addEventListener("close", () => { clearInterval(typing); input.placeholder = PLAIN; });
  let arriving = 0;
  const open = () => {
    if (box.open) return;
    load();
    box.classList.add("search-arriving");
    clearTimeout(arriving);
    arriving = setTimeout(() => box.classList.remove("search-arriving"), 900);
    box.showModal(); input.select(); run(); setTimeout(suggest, 350);
  };
  input.addEventListener("input", run);
  input.addEventListener("keydown", e => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (hits.length) { at = (at + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length; mark(); } }
    if (e.key === "Enter" && hits[at]) { e.preventDefault(); go(hits[at]); }
  });
  box.addEventListener("click", e => { if (e.target === box) box.close(); });  // a click outside the box
  btn.addEventListener("click", open);
  addEventListener("keydown", e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); box.open ? box.close() : open(); }
    else if (e.key === "/" && !typing && !box.open && document.documentElement.getAttribute("data-keys") !== "off") { e.preventDefault(); open(); }
  });
})();
