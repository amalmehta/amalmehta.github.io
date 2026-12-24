// Every page's footer: "Somewhere new →" at the end of the page links opens a deep dive or Writings piece picked
// at random, from those this browser hasn't read to the end yet (the read marks deep-peek.js and writings.js
// already show: localStorage "read-case:<page>" and "read-writing:<id>"); once everything's been read, any of
// them. The list comes from the site's search index (search.json). Pointing at the link (or tabbing to it) picks
// where it'll go and shows that page's title in a small card above it first, so you know before you go; a click
// goes there. Once you've read them all, it says "You've read everything here. Thank you." instead. Loaded by
// nav.js. Without JavaScript the footer reads as before.
(() => {
  const pages = document.querySelector(".footer .footer-pages");
  if (!pages) return;
  const base = new URL(".", document.currentScript.src);  // the site's root, at any depth (the 404 page)
  const here = location.pathname.split("/").pop();
  const read = u => {
    try {
      return u.startsWith("project-") ? localStorage.getItem(`read-case:${u}`) === "1"
        : localStorage.getItem(`read-writing:${u.replace(/^writing-|\.html$/g, "")}`) === "1";
    } catch (e) { return false; }
  };
  const a = document.createElement("a");
  a.className = "somewhere";
  a.href = new URL("writings.html", base).href;  // where it goes if the index can't be read
  a.textContent = "Somewhere new →";
  a.title = "A deep dive or piece you haven’t read yet";
  let pick = null;  // { u, t }: chosen once per page, on the first point, focus or click
  const choose = () => pick || (pick = fetch(new URL("search.json", base))
    .then(r => r.ok ? r.json() : [])
    .then(index => {
      const docs = index.filter(x => !x.p && /^(project|writing)-[a-z0-9-]+\.html$/.test(x.u) && x.u !== here);
      const all = [...new Map(docs.map(x => [x.u, x])).values()];
      keepList(index);
      const fresh = all.filter(x => !read(x.u));
      const pool = fresh.length ? fresh : all;
      const one = pool[Math.floor(Math.random() * pool.length)];
      if (one) a.href = new URL(one.u, base).href;
      return one || null;
    })
    .catch(() => null));
  const wrap = document.createElement("span");
  wrap.className = "somewhere-wrap";
  const card = document.createElement("span");
  card.className = "somewhere-card";
  card.setAttribute("aria-hidden", "true");  // the link's own name says where it goes once picked
  const peek = () => choose().then(one => {
    if (!one) return;
    card.replaceChildren(Object.assign(document.createElement("span"), { className: "somewhere-kind", textContent: one.u.startsWith("project-") ? "A deep dive" : "A piece" }),
      Object.assign(document.createElement("strong"), { textContent: one.t }));
    a.setAttribute("aria-label", `Somewhere new: ${one.t}`);
    wrap.classList.add("open");
  });
  const hide = () => wrap.classList.remove("open");
  a.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") peek(); });
  a.addEventListener("pointerleave", hide);
  a.addEventListener("focus", peek);
  a.addEventListener("blur", hide);
  a.addEventListener("click", e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    choose().then(() => { location.href = a.href; });
  });
  wrap.append(a, card);
  pages.append(" · ", wrap);
  // When the row wraps, each "·" stays at the end of its line rather than starting the next one
  for (const n of pages.childNodes) if (n.nodeType === Node.TEXT_NODE) n.data = n.data.replace(/ · /g, "\u00a0· ");

  // All caught up: once every deep dive and piece has been read here, the link gives way to a thank-you. The list
  // of them is kept from the last time the index was read (localStorage "somewhere-list"), and checked against a
  // fresh index once a visit before the thank-you shows, so a new piece brings the link back.
  function keepList(index) {
    const list = [...new Set(index.filter(x => !x.p && /^(project|writing)-[a-z0-9-]+\.html$/.test(x.u)).map(x => x.u))];
    try { localStorage.setItem("somewhere-list", JSON.stringify(list)); } catch (e) { /* private mode */ }
    return list;
  }
  let kept = [];
  try { kept = JSON.parse(localStorage.getItem("somewhere-list") || "[]"); } catch (e) { kept = []; }
  const allRead = list => list.length > 0 && list.every(read);
  if (!allRead(kept)) return;
  fetch(new URL("search.json", base)).then(r => r.ok ? r.json() : null).then(index => {
    if (!index || !allRead(keepList(index))) return;
    const thanks = document.createElement("span");
    thanks.className = "caught-up";
    thanks.textContent = "You’ve read everything here. Thank you.";
    wrap.replaceWith(thanks);
  }).catch(() => {});
})();
