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
