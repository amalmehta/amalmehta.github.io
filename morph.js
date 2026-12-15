// Morphing page moves: opening a deep dive from its card on the profile (a Featured card, a More projects line,
// or the "Next project" card at the end of a deep dive), or a piece from the Writings list, carries the card's
// title, year line and opening line across into the new page's heading, so the text you clicked becomes the
// page you land on. Going back plays it in reverse (when the browser keeps the page, as it usually does).
// Browsers with cross-document view transitions only (styles.css, "Morphing page moves"); everywhere else the
// pages cross-fade as before. Reduced motion turns view transitions off altogether. Loaded by nav.js.
(() => {
  if (!("onpageswap" in window)) return;
  const NAMES = ["m-title", "m-when", "m-hook"];
  const named = new Set();
  const name = (el, n) => { if (el) { el.style.viewTransitionName = n; named.add(el); } };
  const clear = () => { for (const el of named) el.style.viewTransitionName = ""; named.clear(); };
  const page = u => new URL(u, location.href).pathname.split("/").pop();
  const isTarget = u => /^(project-[\w-]+|writing-[\w-]+)\.html$/.test(page(u));
  // the parts of a card that become the new page's heading
  const parts = card => {
    if (card.matches(".next-card")) return [card.querySelector("strong")];
    if (card.matches("article.writing")) return [card.querySelector("h2")];
    const h = card.querySelector("h3");
    return [h, card.querySelector(".card-when"), h && h.nextElementSibling && h.nextElementSibling.matches("p:not([class])") ? h.nextElementSibling : null];
  };

  addEventListener("pageswap", e => {
    clear();
    const to = e.activation && e.activation.entry && e.activation.entry.url;
    if (!e.viewTransition || !to || !isTarget(to)) return;
    // Between deep dives (or pieces) the headings differ, so this page's heading just fades rather than stretching
    // into the next one's
    if (isTarget(location.href)) {
      for (const el of document.querySelectorAll(".page-head h1, .page-head .card-when, .case-hook")) name(el, "none");
    }
    const want = new URL(to).href.split("#")[0];
    const link = [...document.querySelectorAll(".project a.deep, .mini a, article.writing h2 a, a.next-card")]
      .find(a => a.href.split("#")[0] === want && a.getBoundingClientRect().height);
    const card = link && (link.closest(".project, .mini, article.writing") || link);
    if (!card) return;
    parts(card).forEach((el, k) => name(el, NAMES[k]));
  });
  // Back on this page: once the reverse move has played, the card goes back to being plain
  addEventListener("pagereveal", e => { if (e.viewTransition) e.viewTransition.finished.finally(clear); else clear(); });
})();
