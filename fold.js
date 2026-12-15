// Profile, phones only: More projects and Apps start folded behind a "Show the 4 projects" button, so the page is
// shorter to scroll past; one tap opens the list for good. A link or search result that lands inside a folded list
// opens it first. Computers, and phones without JavaScript, see both lists as written.
(() => {
  const phone = matchMedia("(max-width: 600px)");
  const lists = [];
  for (const [sel, one, many] of [["#more-projects .minis", "project", "projects"], ["#apps .apps", "app", "apps"]]) {
    const list = document.querySelector(sel);
    const n = list?.children.length || 0;
    if (n < 2) continue;
    list.id ||= `${list.closest("section").id}-list`;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "fold-toggle";
    btn.textContent = `Show the ${n} ${n === 1 ? one : many}`;
    btn.setAttribute("aria-controls", list.id);
    list.before(btn);
    const set = open => {
      list.classList.toggle("folded", !open);
      btn.hidden = open;
      btn.setAttribute("aria-expanded", String(open));
    };
    btn.addEventListener("click", () => { set(true); list.querySelector("a, button")?.focus({ preventScroll: true }); });
    lists.push({ list, set });
    set(!phone.matches);
  }
  if (!lists.length) return;
  phone.addEventListener("change", e => { if (!e.matches) for (const l of lists) l.set(true); });
  const reveal = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const target = id && document.getElementById(id);
    for (const l of lists) if (target && l.list.contains(target)) { l.set(true); target.scrollIntoView(); }
  };
  addEventListener("hashchange", reveal);
  reveal();
})();
