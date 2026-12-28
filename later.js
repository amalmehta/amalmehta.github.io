// Profile: the scripts for parts of the page further down load only as those parts come near the screen, and
// the console note once the page has settled, so the first view downloads and runs less. Each script works the
// same as when it loaded with the page. Without IntersectionObserver everything loads at once.
(() => {
  const NEAR = [
    ["#bci-projects", ["bci-demo.js"]],
    ["#research", ["sketches.js", "cite.js"]],
    ["#more-projects", ["sketches.js", "gamebox.js"]],
    ["#apps", ["apps-live.js"]],
    ["#outside", ["games.js", "peaks.js", "outside.js"]],
  ];
  const SETTLED = ["mischief.js"];
  const loaded = new Set();  // a jump down the page can skip #research, so More projects asks for its sketches too
  const load = src => loaded.has(src) || loaded.add(src) && document.head.append(Object.assign(document.createElement("script"), { src }));
  if (!("IntersectionObserver" in window)) {
    NEAR.flatMap(([, srcs]) => srcs).concat(SETTLED).forEach(load);
    return;
  }
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      e.target._later.forEach(load);
    }
  }, { rootMargin: "800px 0px" });
  for (const [sel, srcs] of NEAR) {
    const el = document.querySelector(sel);
    if (!el) continue;
    el._later = srcs;
    io.observe(el);
  }
  const settle = () => SETTLED.forEach(load);
  if ("requestIdleCallback" in window) requestIdleCallback(settle, { timeout: 3000 });
  else setTimeout(settle, 1500);
})();
