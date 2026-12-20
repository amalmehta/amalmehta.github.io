// What I try to live by, three quiet touches:
//  1. Things I care about: pointing at (or tabbing to) a line shows a small card under it linking to where that
//     care lives on the site (its data-at), a deep dive or a question. On phones the card simply sits under it.
//  2. Someday: the first time it comes into view, a faint horizon line draws across and the two lines rise above
//     it one after the other, like a sunrise, then rest.
//  3. Ways I want to lead my life: beside "Lead with love.", a small ink heart draws itself once, the first time
//     the line comes into view, and its inside warms. Decoration only (hidden from screen readers).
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

// 3. Lead with love: an ink heart draws itself once
(() => {
  const li = [...document.querySelectorAll("#how-i-want-to-live .inspo-item")].find(l => l.textContent.trim() === "Lead with love.");
  if (!li) return;
  const NS = "http://www.w3.org/2000/svg";
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("class", "love-heart");
  s.setAttribute("viewBox", "0 0 20 18");
  s.setAttribute("aria-hidden", "true");
  s.innerHTML = '<path pathLength="1" d="M10 16.5 C4 12 1.5 9 1.5 5.8 C1.5 3.3 3.4 1.5 5.7 1.5 C7.6 1.5 9.1 2.7 10 4.4 C10.9 2.7 12.4 1.5 14.3 1.5 C16.6 1.5 18.5 3.3 18.5 5.8 C18.5 9 16 12 10 16.5 Z"/>';
  li.appendChild(s);
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return s.classList.add("drawn");
  s.classList.add("to-draw");
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    setTimeout(() => s.classList.add("drawn"), 250);
  }, { threshold: 1 });
  io.observe(li);
})();
