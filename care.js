// What I try to live by, two quiet touches:
//  1. Things I care about: pointing at (or tabbing to) a line shows a small card under it linking to where that
//     care lives on the site (its data-at), a deep dive or a question. On phones the card simply sits under it.
//  2. Someday: the first time it comes into view, a faint horizon line draws across and the two lines rise above
//     it one after the other, like a sunrise, then rest.
// Without JavaScript, or with reduced motion for the second, the lists read as written.
(() => {
  for (const li of document.querySelectorAll("#things-i-care-about .inspo-item[data-at]")) {
    const card = document.createElement("a");
    card.className = "care-card";
    card.href = li.dataset.at;
    const where = document.createElement("span");
    where.className = "care-where";
    where.textContent = li.dataset.atWhere || "";
    const title = document.createElement("span");
    title.className = "care-title";
    title.textContent = (li.dataset.atTitle || "") + " →";
    card.append(where, title);
    li.classList.add("has-card");
    li.append(card);
  }

  const someday = document.querySelector("#someday .inspo");
  if (!someday || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  someday.classList.add("to-rise");
  const io = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting)) return;
    io.disconnect();
    someday.classList.add("risen");
  }, { rootMargin: "0px 0px -20% 0px" });
  io.observe(someday);
})();
