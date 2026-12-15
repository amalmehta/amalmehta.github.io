// Profile: point at a "Deep dive →" link (or tab to it) and a small card shows what's behind it: the deep dive's
// title, its year line, its opening line and its key figure, read from the deep dive's own page the first time.
// Mouse and keyboard only; phones follow the link as written. The card is decoration (aria-hidden): the link
// itself says where it goes. Without JavaScript nothing changes.
(() => {
  if (!matchMedia("(hover: hover)").matches) return;
  const links = [...document.querySelectorAll('main a[href^="project-"][href$=".html"]')].filter(a => /Deep dive/.test(a.textContent));
  if (!links.length) return;
  const cache = new Map();  // href -> Promise of the card's parts, or null
  const read = href => {
    if (!cache.has(href)) cache.set(href, fetch(href).then(r => r.ok ? r.text() : "").then(html => {
      if (!html) return null;
      const doc = new DOMParser().parseFromString(html, "text/html");
      const head = doc.querySelector("main .page-head");
      const img = doc.querySelector("main .case-figure img");
      return head && {
        title: head.querySelector("h1")?.textContent.trim() || "",
        when: head.querySelector(".card-when")?.textContent.trim() || "",
        hook: head.querySelector(".case-hook")?.textContent.trim() || "",
        img: img && { src: img.getAttribute("src"), w: img.getAttribute("width"), h: img.getAttribute("height") },
      };
    }).catch(() => null));
    return cache.get(href);
  };

  const card = document.createElement("div");
  card.className = "deep-peek";
  card.setAttribute("aria-hidden", "true");
  document.body.append(card);
  let current = null, timer = 0;

  const place = a => {
    const r = a.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
    const left = Math.min(Math.max(8, r.left), innerWidth - w - 8);
    const below = r.bottom + 10 + h < innerHeight;
    card.style.left = `${left + scrollX}px`;
    card.style.top = `${(below ? r.bottom + 10 : r.top - 10 - h) + scrollY}px`;
  };
  const show = async a => {
    current = a;
    const parts = await read(a.getAttribute("href"));
    if (current !== a || !parts) return;
    card.replaceChildren();
    if (parts.img) {
      const im = document.createElement("img");
      im.src = parts.img.src; im.alt = "";
      if (parts.img.w) im.width = parts.img.w;
      if (parts.img.h) im.height = parts.img.h;
      card.append(im);
    }
    for (const [cls, text] of [["deep-peek-when", parts.when], ["deep-peek-title", parts.title], ["deep-peek-hook", parts.hook]]) {
      if (!text) continue;
      const p = document.createElement("p");
      p.className = cls; p.textContent = text;
      card.append(p);
    }
    card.classList.add("shown");
    place(a);
  };
  const hide = () => { current = null; clearTimeout(timer); card.classList.remove("shown"); };

  for (const a of links) {
    a.addEventListener("pointerenter", () => { clearTimeout(timer); timer = setTimeout(() => show(a), 220); });
    a.addEventListener("pointerleave", hide);
    a.addEventListener("focus", () => show(a));
    a.addEventListener("blur", hide);
  }
  addEventListener("scroll", () => { if (current) place(current); }, { passive: true });
  addEventListener("keydown", e => { if (e.key === "Escape") hide(); });
})();
