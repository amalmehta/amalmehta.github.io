// Every page's footer: "Somewhere new →" at the end of the page links opens a deep dive or Writings piece picked
// at random, from those this browser hasn't read to the end yet (the read marks deep-peek.js and writings.js
// already show: localStorage "read-case:<page>" and "read-writing:<id>"); once everything's been read, any of
// them. The list comes from the site's search index (search.json), fetched on the first click. Loaded by nav.js.
// Without JavaScript the footer reads as before.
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
  a.addEventListener("click", e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    fetch(new URL("search.json", base))
      .then(r => r.ok ? r.json() : [])
      .then(index => {
        const all = [...new Set(index.map(x => x.u).filter(u => /^(project|writing)-[a-z0-9-]+\.html$/.test(u) && u !== here))];
        const fresh = all.filter(u => !read(u));
        const pool = fresh.length ? fresh : all;
        location.href = pool.length ? new URL(pool[Math.floor(Math.random() * pool.length)], base).href : a.href;
      })
      .catch(() => { location.href = a.href; });
  });
  pages.append(" · ", a);
})();
