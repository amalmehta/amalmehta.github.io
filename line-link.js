// Writings pieces and trip posts: select a sentence and a small "Link to this" button appears beside it. It copies
// a link to the piece that opens with that line highlighted (a text fragment, #:~:text=…, which browsers
// scroll to and mark on their own). Selections outside the piece's paragraphs, or under three words, get nothing.
(() => {
  const piece = document.querySelector(".writing.piece");
  if (!piece || !navigator.clipboard) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "line-link";
  btn.textContent = "Link to this";
  btn.hidden = true;
  document.body.append(btn);

  // Text fragments need - , & encoded on top of the usual
  const enc = s => encodeURIComponent(s).replace(/-/g, "%2D");
  let link = "";
  const place = () => {
    const sel = getSelection();
    const text = sel && !sel.isCollapsed ? sel.toString().replace(/\s+/g, " ").trim() : "";
    const range = text && sel.getRangeAt(0);
    const node = range && range.commonAncestorContainer;
    const el = node && (node.nodeType === 1 ? node : node.parentElement);
    const w = text.split(" ");
    if (!el || !piece.contains(el) || el.closest(".when, .reply, h1, figure") || w.length < 3) { btn.hidden = true; return; }
    const frag = w.length > 10 ? `${enc(w.slice(0, 4).join(" "))},${enc(w.slice(-4).join(" "))}` : enc(text);
    link = `${location.origin}${location.pathname}#:~:text=${frag}`;
    const r = range.getBoundingClientRect();
    btn.textContent = "Link to this";
    btn.hidden = false;
    btn.style.left = `${Math.min(Math.max(r.left + r.width / 2 + scrollX, 60), document.documentElement.clientWidth - 60)}px`;
    btn.style.top = `${r.bottom + scrollY + 8}px`;
    btn.classList.remove("shown");
    requestAnimationFrame(() => btn.classList.add("shown"));
  };
  let t;
  document.addEventListener("selectionchange", () => { clearTimeout(t); t = setTimeout(place, 250); });
  btn.addEventListener("pointerdown", e => e.preventDefault());  // keep the selection while pressing
  btn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(link); btn.textContent = "Link copied"; }
    catch { btn.textContent = "Couldn't copy"; }
  });
})();
