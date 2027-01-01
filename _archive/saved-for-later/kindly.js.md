# Saved for later: kindly.js

## Cut 2026-12-31: Where to watch, under each film and show

```js
  // 5. Where to watch
  const shows = document.querySelectorAll("#media .tile, #films-watched .tile, #shows .tile, #shows-now .tile");
  if (shows.length) {
    const PLACES = "us ca gb ie au nz in de at ch fr it es pt nl be se no dk fi pl br mx ar co cl pe jp kr sg my ph th id za ae sa tr il hk tw".split(" ");
    let cc = "us";
    try { const r = new Intl.Locale(navigator.language).maximize().region; if (r && PLACES.includes(r.toLowerCase())) cc = r.toLowerCase(); } catch (e) { /* us */ }
    for (const tile of shows) {
      const h3 = tile.querySelector("h3"), title = h3 && h3.textContent.trim();
      if (!title || /^yes theory$/i.test(title) || tile.querySelector(".tile-watch")) continue;
      const a = Object.assign(document.createElement("a"), { className: "tile-watch quiet-link", textContent: "Where to watch →",
        href: `https://www.justwatch.com/${cc}/search?q=${encodeURIComponent(title)}` });
      a.setAttribute("aria-label", `Where to watch ${title}`);
      tile.append(a);
    }
  }
```

## Cut 2026-12-31: Reply under each question on Thinking

```js
//  7. Reply to a question: on Thinking, each question ends with a quiet "Reply →" that opens an email with the
//     subject filled in ("Re: How do we revamp the education system?"), as the pieces and deep dives end.
  // 7. Reply to a question
  const mail = document.querySelector(".footer a.email[data-u][data-d]");
  if (mail) for (const q of document.querySelectorAll("ol.thoughts > li.thought")) {
    const h = q.querySelector("h2")?.cloneNode(true);
    h?.querySelectorAll(".anchor, [aria-hidden='true']").forEach(n => n.remove());  // not the heading's # link
    const question = h && h.textContent.replace(/\s+/g, " ").trim();
    if (!question || q.querySelector(".thought-reply")) continue;
    const p = Object.assign(document.createElement("p"), { className: "thought-reply" });
    p.append(Object.assign(document.createElement("a"), { className: "quiet-link",
      href: `mailto:${mail.dataset.u}@${mail.dataset.d}?subject=${encodeURIComponent("Re: " + question)}`, textContent: "Reply →" }));
    q.append(p);
  }
```
