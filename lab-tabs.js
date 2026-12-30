// Rewarding deep dive, The checking lab: six experiments in one box, one tab at a time. A link to one of them
// (#two-checkers) opens its tab, and choosing a tab puts its address in the address bar (anchors.js lines it up once the page has settled). A run keeps going if you
// look at another tab. Without JavaScript the lab is hidden.
(() => {
  const lab = document.querySelector(".lab-part"), bar = lab && lab.querySelector('[role="tablist"]');
  if (!lab) return;
  const panel = t => document.getElementById(t.getAttribute("aria-controls"));
  const tabs = [...bar.children].filter(t => window.Worker || !panel(t).querySelector(".train") || (t.hidden = panel(t).hidden = true, false));  // training needs a worker
  const show = tab => tabs.forEach(t => {
    t.setAttribute("aria-selected", String(t === tab)); t.tabIndex = t === tab ? 0 : -1; panel(t).hidden = t !== tab;
  });
  const pick = tab => { show(tab); history.replaceState(null, "", `#${tab.getAttribute("aria-controls")}`); };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => pick(tab));
    tab.addEventListener("keydown", e => {  // arrow keys move between tabs; Home and End jump to the ends
      const n = tabs.length, to = { ArrowRight: i + 1, ArrowLeft: i - 1 + n, Home: 0, End: n - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault(); pick(tabs[to % n]); tabs[to % n].focus();
    });
  });
  const linked = () => tabs.find(t => `#${t.getAttribute("aria-controls")}` === location.hash);
  const follow = () => { const t = linked(); if (t) { show(t); bar.scrollIntoView({ behavior: "instant" }); } };
  show(tabs[0]); lab.classList.add("ready"); follow();
  addEventListener("hashchange", follow);
})();
