// Header: point at (or tab to) "Evolving site · updated 2 hr. ago" and a small card under it lists the last three
// changes, read from What changed the first time. Mouse and keyboard only; phones follow the link as written.
// The card is decoration (aria-hidden): the link itself goes to What changed. Loaded by nav.js; not on What changed.
(() => {
  const link = document.querySelector("a.nav-status");
  if (!link || !matchMedia("(hover: hover)").matches || document.querySelector(".changes li[data-t]")) return;
  const url = new URL("changes.html", document.currentScript.src).href;  // beside this script, so the 404 page finds it
  let got = null;
  const read = () => got || (got = fetch(url).then(r => r.ok ? r.text() : "").then(html => {
    if (!html) return [];
    const doc = new DOMParser().parseFromString(html, "text/html");
    return [...doc.querySelectorAll(".changes li[data-t]")].slice(0, 3).map(li => ({
      text: li.textContent.trim(),
      day: li.closest(".change-day")?.querySelector("time")?.textContent.trim() || "",
    }));
  }).catch(() => []));

  const card = document.createElement("div");
  card.className = "deep-peek latest-peek";
  card.setAttribute("aria-hidden", "true");
  document.body.append(card);
  let on = false, timer = 0;
  const show = async () => {
    on = true;
    const items = await read();
    if (!on || !items.length) return;
    card.replaceChildren(Object.assign(document.createElement("p"), { className: "deep-peek-when", textContent: "Lately" }));
    const ul = document.createElement("ul");
    for (const { text, day } of items) {
      const li = document.createElement("li");
      li.append(Object.assign(document.createElement("span"), { className: "latest-day", textContent: day.replace(/, \d{4}$/, "") }), " ", text);
      ul.append(li);
    }
    card.append(ul);
    const r = link.getBoundingClientRect();
    card.style.left = `${Math.min(Math.max(8, r.left), innerWidth - card.offsetWidth - 8)}px`;
    card.style.top = `${r.bottom + 10}px`;
    card.classList.add("shown");
  };
  const hide = () => { on = false; clearTimeout(timer); card.classList.remove("shown"); };
  link.addEventListener("pointerenter", () => { clearTimeout(timer); timer = setTimeout(show, 220); });
  link.addEventListener("pointerleave", hide);
  link.addEventListener("focus", show);
  link.addEventListener("blur", hide);
  addEventListener("scroll", hide, { passive: true });
  addEventListener("keydown", e => { if (e.key === "Escape") hide(); });
})();
