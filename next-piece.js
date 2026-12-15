// Writings pieces: below the piece, a link to the next one on the Writings list (newest first; the last piece
// leads back to the first). The list is read from writings.html, so a new piece joins without changing this file.
// Nothing shows without JS, offline, or when the piece is the only one.
(async () => {
  const here = document.querySelector("article.writing.piece:not(.trip-post)");
  if (!here) return;
  let list;
  try {
    const res = await fetch("writings.html");
    if (!res.ok) return;
    list = new DOMParser().parseFromString(await res.text(), "text/html");
  } catch (e) { return; }
  const items = [...list.querySelectorAll(".writings article.writing")].map(a => a.querySelector("h2 a")).filter(Boolean);
  const at = items.findIndex(a => a.getAttribute("href") === `writing-${here.id}.html`);
  if (at < 0 || items.length < 2) return;
  const next = items[(at + 1) % items.length];
  const p = document.createElement("p");
  p.className = "next-piece";
  p.dataset.prev = items[(at - 1 + items.length) % items.length].getAttribute("href");  // for ← in keys.js
  const a = document.createElement("a");
  a.href = next.getAttribute("href");
  a.textContent = `Next piece: ${next.textContent.trim()} →`;
  p.append(a);
  here.after(p);
})();
