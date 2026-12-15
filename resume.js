// Writings pieces, trip posts and deep dives: this browser remembers the paragraph you were on (localStorage
// "left:<page>", nothing sent anywhere). Come back to one you left partway and a small "Pick up where you left
// off" waits under the title; pressing it glides there and warms that paragraph for a moment. Reaching the end,
// or a link that already points somewhere on the page, shows nothing. Loaded by nav.js.
(() => {
  const body = document.querySelector("article.writing.piece") || document.querySelector("main.case");
  const head = document.querySelector("main .page-head");
  if (!body || !head) return;
  const key = "left:" + (location.pathname.split("/").pop() || "index.html");
  const blocks = [...body.querySelectorAll("p, h2, h3, figure, li, pre")].filter(el => (el.matches("figure") || el.textContent.trim().length > 20) && !el.closest("figure figure, li li, figure p, .page-head, nav, footer"));
  if (blocks.length < 5) return;
  const store = { get() { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } },
                  set(v) { try { v ? localStorage.setItem(key, JSON.stringify(v)) : localStorage.removeItem(key); } catch (e) { /* private mode */ } } };

  // Offer the way back
  const saved = store.get();
  const fresh = saved && Date.now() - saved.t < 60 * 864e5;
  if (fresh && saved.i >= 2 && saved.i < blocks.length && !location.hash) {
    setTimeout(() => {
      if (scrollY > 200) return;  // the browser already put them back
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pick-up";
      btn.textContent = "Pick up where you left off ↓";
      head.after(btn);
      requestAnimationFrame(() => btn.classList.add("shown"));
      btn.addEventListener("click", () => {
        const el = blocks[saved.i];
        el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
        el.classList.remove("picked-up"); void el.offsetWidth; el.classList.add("picked-up");
        el.addEventListener("animationend", () => el.classList.remove("picked-up"), { once: true });
        btn.remove();
      });
    }, 250);
  }

  // Remember where they are
  let queued = false;
  const note = () => {
    queued = false;
    const line = innerHeight * 0.3;
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 200) { store.set(null); return; }  // the end: nothing to come back to
    let i = 0;
    for (let k = 0; k < blocks.length; k++) { if (blocks[k].getBoundingClientRect().top <= line) i = k; else break; }
    if (scrollY > 400 && i >= 2) store.set({ i, t: Date.now() });
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; setTimeout(note, 400); } }, { passive: true });
})();
