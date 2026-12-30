// Profile and Things I'm thinking about: a small "#" beside each entry's heading. It shows on
// hover or focus; clicking it puts that entry's address in the address bar and on the clipboard.
// Deep dives: the same "#" beside each part's title (Results, What didn't work…); a part without an id gets
// one from its title, and a link that arrives with that address scrolls to it.
// An experiment in The checking lab has one too.
// Interests, What I try to live by, Travel and Uses: the same "#" beside each section's title, and the browser
// tab's title follows the section you're reading ("Books · Live interests · Amal Mehta"), plain again at the top.
(() => {
  const slug = t => t.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  for (const h of document.querySelectorAll(".case .case-part > h2.section-title")) {
    const part = h.parentElement;
    if (!part.id) { const id = slug(h.textContent); if (id && !document.getElementById(id)) part.id = id; }
  }
  const sections = document.querySelector("main.case, .hero, .thoughts") ? [] :
    [...document.querySelectorAll("main h2.section-title")].filter(h => (h.id || h.closest("section[id]")) && !h.closest("[hidden]"));
  for (const h of sections) h.closest("section")?.classList.add("has-anchor");
  if (sections.length > 1) {
    const names = new Map(sections.map(h => [h, h.textContent.trim()]));  // read before the "#" is added
    const baseTitle = document.title;
    let queued = false;
    const follow = () => {
      queued = false;
      let on = null;
      for (const h of sections) if (h.offsetParent && h.getBoundingClientRect().top < innerHeight * 0.35) on = h;
      const title = on && scrollY > 80 ? `${names.get(on)} · ${baseTitle}` : baseTitle;
      if (document.title !== title) document.title = title;
    };
    addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(follow); } }, { passive: true });
    follow();
  }
  [...document.querySelectorAll(".project[id] > div > h3, .role[id] > div > h3, .mini[id] > h3, .thought[id] > h2, .case .case-part[id] > h2.section-title, .lab-tab[id] > h3"), ...sections].forEach(h => {
    const id = h.id || h.closest("[id]").id;
    const link = document.createElement("a");
    link.className = "anchor";
    link.href = "#" + id;
    link.textContent = "#";
    link.setAttribute("aria-label", "Link to " + h.textContent.trim());
    link.setAttribute("aria-live", "polite");  // so "Copied" is read out
    link.addEventListener("click", e => {
      e.preventDefault();
      history.replaceState(null, "", "#" + id);
      const url = location.href;
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => {
        link.textContent = "Copied";
        setTimeout(() => { link.textContent = "#"; }, 1500);
      }, () => {});
    });
    h.append("\u00a0", link);  // a no-break space keeps the "#" on the heading's last line instead of wrapping alone
  });

  // A link to an entry inside a closed group (Built for fun) opens the group, then goes to the entry.
  // Printing opens every group, since paper can't be clicked.
  const reveal = () => {
    const target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    const group = target && target.closest("details:not([open])");
    if (!group) return;
    group.open = true;
    target.scrollIntoView();
  };
  reveal();
  addEventListener("hashchange", reveal);
  // A deep-dive part's id is added above, after the browser has looked for it, so go there now
  const target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target && target.matches(".case-part")) target.scrollIntoView();
  // The page above it is still settling as it opens, so line up again once it has, unless you've moved on
  if (target && target.closest("main.case")) {
    let moved = false;
    ["wheel", "touchstart", "pointerdown", "keydown"].forEach(e => addEventListener(e, () => { moved = true; }, { once: true, passive: true }));
    const again = () => { if (!moved) (target.matches(".lab-tab") ? document.querySelector(".lab-tabs") : target).scrollIntoView({ behavior: "instant" }); };
    addEventListener("load", () => { again(); document.fonts.ready.then(() => setTimeout(again, 300)); });
  }
  addEventListener("beforeprint", () => document.querySelectorAll("details").forEach(d => { d.open = true; }));
})();

// A link to something inside a closed <details> opens it first, so it lands on it.
(() => {
  const open = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const el = id ? document.getElementById(id) : null;
    for (let d = el?.closest("details"); d; d = d.parentElement?.closest("details")) d.open = true;
    if (el && el.closest("details")) el.scrollIntoView();
  };
  addEventListener("hashchange", open);
  open();
})();
