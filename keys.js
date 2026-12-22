// Writings pieces and deep dives: ← and → go to the previous and next one, following the links already on the
// page (a deep dive's "← … · … →" links; a piece's "Next piece" link, and the piece before it on the Writings
// list). Only when you're not typing, nothing else open has the keys, and no modifier is held. The links' titles
// mention the keys. Pressing one nudges its link that way and then follows it like a click, so the ink line runs
// under the header as for any other link (with reduced motion it simply goes).
(() => {
  const target = dir => {
    const nav = [...document.querySelectorAll(".case-nav a")];
    if (nav.length) return dir < 0 ? nav.find(a => a.textContent.trim().startsWith("←")) : nav.find(a => a.textContent.trim().endsWith("→"));
    const np = document.querySelector(".next-piece");
    if (!np) return null;
    if (dir > 0) return np.querySelector("a");
    return np.dataset.prev ? Object.assign(document.createElement("a"), { href: np.dataset.prev }) : null;
  };
  if (!document.querySelector(".case-nav, article.writing.piece:not(.trip-post)")) return;
  const hint = () => {
    const prev = target(-1), next = target(1);
    if (prev && prev.isConnected) prev.title ||= "Previous (←)";
    if (next && next.isConnected) next.title ||= "Next (→)";
  };
  hint();
  new MutationObserver((_, mo) => { if (document.querySelector(".next-piece")) { hint(); mo.disconnect(); } }).observe(document.body, { childList: true, subtree: true });
  addEventListener("keydown", e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    if (document.documentElement.getAttribute("data-keys") === "off") return;  // one-key shortcuts turned off (craft.js)
    const el = document.activeElement;
    if (el && el !== document.body && !el.matches("a, button")) return;  // typing, or inside something that scrolls sideways
    if (document.querySelector("dialog[open], .zoom-layer, [aria-modal='true']")) return;
    const a = target(e.key === "ArrowLeft" ? -1 : 1);
    if (!a) return;
    e.preventDefault();
    if (!a.isConnected) { location.href = a.href; return; }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { a.click(); return; }
    a.classList.add(e.key === "ArrowLeft" ? "key-nudge-l" : "key-nudge-r");
    setTimeout(() => { a.classList.remove("key-nudge-l", "key-nudge-r"); a.click(); }, 200);
  });
})();
