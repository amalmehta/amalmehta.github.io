// Writings pieces, trip posts and deep dives: select a sentence and a small "Link to this" button appears beside it.
// It copies a link to the page that opens with that line highlighted (a text fragment, #:~:text=…, which browsers
// scroll to and mark on their own). Selections outside the page's own text, or under three words, get nothing.
// In a deep dive an "Ask about this →" sits beside it: it opens an email to me with the deep dive's name in the
// subject and the passage quoted, with its link, so a question can start from exactly where someone got stuck.
// Pieces load this themselves; nav.js loads it on deep dives.
(() => {
  const piece = document.querySelector(".writing.piece");
  const deep = piece ? null : document.querySelector("main.case");
  const area = piece || deep;
  if (!area || area.dataset.lineLink) return;
  area.dataset.lineLink = "";
  const box = document.createElement("div");
  box.className = "line-link";
  box.hidden = true;
  const copy = Object.assign(document.createElement("button"), { type: "button", className: "line-link-copy", textContent: "Link to this" });
  if (navigator.clipboard) box.append(copy);
  const mail = document.querySelector(".email[data-u][data-d]");
  const ask = deep && mail ? Object.assign(document.createElement("a"), { className: "line-link-ask", textContent: "Ask about this →" }) : null;
  if (ask) box.append(ask);
  if (!box.children.length) return;
  document.body.append(box);

  // Text fragments need - , & encoded on top of the usual
  const enc = s => encodeURIComponent(s).replace(/-/g, "%2D");
  const title = (document.querySelector("main h1")?.textContent || document.title).replace(/\s+/g, " ").trim();
  let link = "";
  const place = () => {
    const sel = getSelection();
    const text = sel && !sel.isCollapsed ? sel.toString().replace(/\s+/g, " ").trim() : "";
    const range = text && sel.getRangeAt(0);
    const node = range && range.commonAncestorContainer;
    const el = node && (node.nodeType === 1 ? node : node.parentElement);
    const w = text.split(" ");
    if (!el || !area.contains(el) || el.closest(".when, .reply, h1, figure, .case-nav, .line-link") || w.length < 3) { box.hidden = true; return; }
    const frag = w.length > 10 ? `${enc(w.slice(0, 4).join(" "))},${enc(w.slice(-4).join(" "))}` : enc(text);
    link = `${location.origin}${location.pathname}#:~:text=${frag}`;
    if (ask) {
      const quote = text.length > 600 ? `${text.slice(0, 600)}…` : text;
      const to = `${mail.dataset.u}@${mail.dataset.d}`;
      ask.href = `mailto:${to}?subject=${encodeURIComponent(`Question about ${title}`)}&body=${encodeURIComponent(`About this part:\n\n“${quote}”\n\n${link}\n\n`)}`;
    }
    const r = range.getBoundingClientRect();
    copy.textContent = "Link to this";
    box.hidden = false;
    box.style.left = `${Math.min(Math.max(r.left + r.width / 2 + scrollX, 110), document.documentElement.clientWidth - 110)}px`;
    box.style.top = `${r.bottom + scrollY + 8}px`;
    box.classList.remove("shown");
    requestAnimationFrame(() => box.classList.add("shown"));
  };
  let t;
  document.addEventListener("selectionchange", () => { clearTimeout(t); t = setTimeout(place, 250); });
  box.addEventListener("pointerdown", e => { if (e.target === copy) e.preventDefault(); });  // keep the selection while pressing
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(link); copy.textContent = "Link copied"; }
    catch { copy.textContent = "Couldn't copy"; }
  });
})();
