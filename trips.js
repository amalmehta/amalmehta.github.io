// Travel: a trip card with photos (images/trips/trips.json, written by tools/add-trip-photos.py) gets a small
// "N photos" button in the top-left corner of its drawing. Pressing it opens the photos one at a time over the page: arrows or the
// ‹ › buttons step through them, Esc, the × or a click outside closes. Without JS, or with no photos, nothing shows.
// Below it, the Trip posts list: each trip's drawing slides in beside it as you point at it.
(() => {
  const cards = document.querySelectorAll('figure.photo[id^="place-"]');
  if (!cards.length || !window.fetch) return;
  fetch("images/trips/trips.json").then(r => (r.ok ? r.json() : {})).then(all => {
    let box = null, list = [], at = 0, name = "", opener = null;
    const build = () => {
      box = document.createElement("dialog");
      box.className = "trip-box";
      box.innerHTML = '<figure><img alt=""><figcaption><span class="trip-cap"></span><span class="trip-count"></span></figcaption></figure>'
        + '<button type="button" class="trip-prev" aria-label="Previous photo">‹</button>'
        + '<button type="button" class="trip-next" aria-label="Next photo">›</button>'
        + '<button type="button" class="trip-close" aria-label="Close">×</button>';
      document.body.append(box);
      box.querySelector(".trip-prev").addEventListener("click", () => show(at - 1));
      box.querySelector(".trip-next").addEventListener("click", () => show(at + 1));
      box.querySelector(".trip-close").addEventListener("click", () => box.close());
      box.addEventListener("click", e => { if (e.target === box) box.close(); });
      box.addEventListener("keydown", e => {
        if (e.key === "ArrowLeft") show(at - 1);
        if (e.key === "ArrowRight") show(at + 1);
      });
      box.addEventListener("close", () => opener?.focus());
    };
    const show = i => {
      at = (i + list.length) % list.length;
      const p = list[at], img = box.querySelector("img");
      img.src = p.src; img.width = p.w; img.height = p.h;
      img.alt = p.caption || `Photo from ${name}, ${at + 1} of ${list.length}`;
      box.querySelector(".trip-cap").textContent = p.caption || name;
      box.querySelector(".trip-count").textContent = list.length > 1 ? `${at + 1} / ${list.length}` : "";
      box.querySelector(".trip-prev").hidden = box.querySelector(".trip-next").hidden = list.length < 2;
      if (list.length > 1) new Image().src = list[(at + 1) % list.length].src;  // the next one loads while you look
    };
    for (const card of cards) {
      const photos = all[card.id.slice(6)];
      const cap = card.querySelector("figcaption");
      if (!photos?.length || !cap) continue;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "trip-photos";
      btn.innerHTML = `<img src="${photos[0].thumb}" alt="" width="28" height="28" loading="lazy"><span>${photos.length} photo${photos.length > 1 ? "s" : ""}</span>`;
      const frame = card.querySelector(".place-frame");  // map.js's wrapper round the drawing: sit in its corner, so the button shows even on the sideways-scrolling Trip timeline
      (frame || cap).append(btn);
      btn.addEventListener("click", e => {
        e.stopPropagation();  // not a click on the drawing, which would open the map patch
        if (!box) build();
        list = photos; name = cap.querySelector("strong")?.textContent || ""; opener = btn;
        show(0);
        box.showModal();
      });
    }
  }).catch(() => {});
})();

// Travel, Trip posts: point at a trip and its place drawing slides in beside it, then slides away when you move on.
// Wide screens with a mouse only (there's room to the right of the list); decoration, hidden from screen readers.
(() => {
  if (!matchMedia("(hover: hover) and (min-width: 1000px)").matches) return;
  for (const entry of document.querySelectorAll(".trip-entry[data-drawing]")) {
    let peek = null;
    entry.addEventListener("pointerenter", e => {
      if (e.pointerType !== "mouse") return;
      if (!peek) {
        peek = document.createElement("img");
        peek.className = "trip-peek";
        peek.src = entry.dataset.drawing;
        peek.alt = "";
        peek.setAttribute("aria-hidden", "true");
        peek.width = 1200; peek.height = 800;
        entry.appendChild(peek);
        peek.decode().catch(() => {}).then(() => requestAnimationFrame(() => { if (entry.matches(":hover")) entry.classList.add("peeking"); }));
        return;
      }
      entry.classList.add("peeking");
    });
    entry.addEventListener("pointerleave", () => entry.classList.remove("peeking"));
  }
})();
