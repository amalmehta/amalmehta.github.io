// Interests → Films I love: a "Recently watched" row with my last few Letterboxd diary entries and their stars,
// each linking to its entry, plus a link to all my reviews. The entries come from data/letterboxd.json, which the
// Letterboxd workflow refreshes daily (tools/fetch-letterboxd.py). With no username or no entries, nothing shows.
// The first time the row comes into view, the stars fill in one by one, film after film (not with reduced motion).
(() => {
  const section = document.getElementById("media");
  if (!section || !window.fetch) return;
  fetch("data/letterboxd.json").then(r => (r.ok ? r.json() : null)).then(data => {
    if (!data?.user || !data.films?.length) return;
    const stars = r => (r == null ? "" : "★".repeat(Math.floor(r)) + (r % 1 ? "½" : ""));
    const box = document.createElement("div");
    box.className = "watched";
    const title = document.createElement("p");
    title.className = "watched-title";
    title.textContent = "Recently watched";
    const list = document.createElement("ul");
    for (const f of data.films) {
      const li = document.createElement("li"), a = document.createElement("a");
      a.href = f.url;
      a.innerHTML = "<strong></strong> <span class=\"watched-year\"></span> <span class=\"watched-stars\"></span>";
      a.querySelector("strong").textContent = f.title;
      a.querySelector(".watched-year").textContent = f.year;
      const s = a.querySelector(".watched-stars");
      for (const ch of stars(f.rating)) s.append(Object.assign(document.createElement("span"), { className: "star", textContent: ch }));
      if (f.rating != null) s.setAttribute("aria-label", `${f.rating} out of 5`);
      if (f.review) a.append(Object.assign(document.createElement("span"), { className: "watched-review", textContent: "Review →" }));
      li.append(a);
      list.append(li);
    }
    const all = document.createElement("a");
    all.className = "quiet-link watched-all";
    all.href = `https://letterboxd.com/${encodeURIComponent(data.user)}/`;
    all.textContent = "All my reviews on Letterboxd →";
    box.append(title, list, all);
    section.append(box);
    // The stars fill in one by one, the first time the row comes into view
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    box.querySelectorAll(".watched-stars .star").forEach((st, i) => st.style.setProperty("--i", i));
    box.classList.add("stars-ready");
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      box.classList.add("stars-in");
    }, { threshold: 0.6 });
    io.observe(box);
  }).catch(() => {});
})();
