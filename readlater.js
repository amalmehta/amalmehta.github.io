// Read later, for when there isn't time now:
//  1. Writings and trip posts get a quiet "Read later" at the end of the line under the title, and deep dives get it
//     behind "On this page". Pressed, it
//     reads "Saved to read later"; pressed again, it lets go.
//  2. Every page's footer, while anything is saved, lists it under "Saved to read: 2", each with a Remove, and
//     "ready offline" once its copy is kept for reading with no signal (sw.js).
// Kept in this browser only (localStorage "read-later"); nothing is sent anywhere. Loaded by nav.js.
(() => {
  const KEY = "read-later";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]").filter(x => x && x.u && x.t); } catch (e) { return []; } };
  const save = list => {
    try { list.length ? localStorage.setItem(KEY, JSON.stringify(list)) : localStorage.removeItem(KEY); } catch (e) { /* private mode */ }
    document.dispatchEvent(new CustomEvent("read-later-change"));  // kindly.js keeps these pages for reading offline
  };
  try { localStorage.getItem(KEY); } catch (e) { return; }  // storage off: nothing to keep it in
  const here = location.pathname.split("/").pop() || "index.html";

  // 2. The footer list
  const pages = document.querySelector(".footer .footer-pages") || document.querySelector(".footer p");
  const box = document.createElement("details");
  box.className = "footer-later";
  const summary = document.createElement("summary");
  const ul = document.createElement("ul");
  box.append(summary, ul);
  const paint = () => {
    const list = load();
    box.hidden = !list.length;
    summary.textContent = `Saved to read: ${list.length}`;
    ul.replaceChildren(...list.map(item => {
      const li = document.createElement("li");
      const a = Object.assign(document.createElement("a"), { href: item.u, textContent: item.t });
      if (item.u === here) a.setAttribute("aria-current", "page");
      const x = Object.assign(document.createElement("button"), { type: "button", className: "later-remove", textContent: "Remove" });
      x.setAttribute("aria-label", `Remove ${item.t}`);
      x.addEventListener("click", () => { save(load().filter(i => i.u !== item.u)); paint(); mark && mark.paint(); });
      li.append(a, " ", x);
      ready(li, item.u);
      return li;
    }));
    if (!list.length) box.open = false;
  };
  // Once sw.js has kept a saved page's copy, it says so: "ready offline" (kindly.js passes the word along)
  const base = new URL(".", document.querySelector('link[rel="stylesheet"]')?.href || location.href);
  const ready = (li, u) => {
    if (!("caches" in window)) return;
    caches.open("kept-v1").then(c => c.match(new URL(u, base).href)).then(hit => {
      if (!hit || li.querySelector(".later-ready")) return;
      const tag = Object.assign(document.createElement("span"), { className: "later-ready", textContent: "ready offline" });
      li.insertBefore(tag, li.querySelector(".later-remove"));
      li.insertBefore(document.createTextNode(" "), li.querySelector(".later-remove"));
    }).catch(() => {});
  };
  document.addEventListener("offline-kept", () => paint());
  if (pages) { pages.after(box); paint(); }
  addEventListener("storage", e => { if (e.key === KEY) { paint(); mark && mark.paint(); } });  // saved in another tab

  // 1. The mark under the title
  let mark = null;
  const line = document.querySelector("main.case .case-tools") || document.querySelector("article.writing.piece p.when.posted");
  const title = document.querySelector("main h1")?.textContent.replace(/\s+/g, " ").trim();
  if (!line || !title) return;
  const btn = Object.assign(document.createElement("button"), { type: "button", className: "read-later" });
  mark = { paint: () => {
    const on = load().some(i => i.u === here);
    btn.textContent = on ? "Saved to read later" : "Read later";
    btn.setAttribute("aria-pressed", String(on));
  } };
  btn.addEventListener("click", () => {
    const list = load(), on = list.some(i => i.u === here);
    save(on ? list.filter(i => i.u !== here) : [...list, { u: here, t: title }]);
    mark.paint(); paint();
  });
  mark.paint();
  const sep = document.createTextNode(" · ");
  line.append(...(line.childNodes.length ? [sep] : []), btn);
  // The read time and Listen (listen.js) may land after it; keep Read later last on the line
  const mo = new MutationObserver(() => { if (line.lastChild !== btn) { mo.disconnect(); line.append(sep, btn); mo.observe(line, { childList: true }); } });
  mo.observe(line, { childList: true });
  setTimeout(() => mo.disconnect(), 4000);
})();
