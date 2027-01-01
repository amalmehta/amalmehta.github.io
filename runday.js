// The lab: beside "Now running", which day of the run it is ("day 1"), counted in Bay Area days from the run's
// start (the section's data-since). The first time the title comes into view the number rolls up into place,
// counting up through the days when there are a few; after that it rests. Without JavaScript, or without a
// start date, there's no count; with reduced motion it's simply there.
(() => {
  const run = document.querySelector(".lab-run[data-since]");
  const title = run?.querySelector(".section-title");
  if (!title || !window.Intl) return;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
  const n = Math.round((Date.parse(today) - Date.parse(run.dataset.since)) / 864e5) + 1;
  if (!(n >= 1)) return;
  const day = document.createElement("span");
  day.className = "run-day";
  day.setAttribute("aria-hidden", "true");  // keeps the heading (and its anchor and search entry) as written
  day.innerHTML = '<span class="run-day-label">day </span><span class="run-day-n"></span>';
  const num = day.lastChild;
  num.textContent = n;
  day.title = `Day ${n} since the run started`;
  title.append(day);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.arrivals) return;
  day.classList.add("run-day-wait");
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    const steps = Math.min(n, 12), from = n - steps + 1;  // at most a dozen turns, ending on today
    let k = 0;
    const turn = () => {
      num.textContent = from + k;
      num.classList.remove("run-day-roll");
      void num.offsetWidth;
      num.classList.add("run-day-roll");
      if (++k < steps) setTimeout(turn, 90 + k * 12);
    };
    day.classList.remove("run-day-wait");
    turn();
  }, { threshold: 0.8 });
  io.observe(title);
})();

// The lab's older entries fold to their title and date. A link to one opens it, and printing opens them all.
(() => {
  const open = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const fold = id && document.getElementById(id)?.querySelector(":scope > .fold");
    if (fold) { fold.open = true; fold.parentElement.scrollIntoView({ behavior: "instant" }); }
  };
  addEventListener("hashchange", open);
  open();
  if (!scrollY) addEventListener("load", open, { once: true });
  addEventListener("beforeprint", () => document.querySelectorAll(".lab-entry > .fold").forEach(d => { d.open = true; }));
})();
