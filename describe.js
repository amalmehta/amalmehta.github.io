// Travel's drawings, trip posts, a piece's photos and the deep dives' figures: a small "Describe" button under each picture shows its written
// description (the same words screen readers hear) under it, for anyone who can't make out the picture. Press again
// to put it away. The button shows once its picture is pointed at, tapped or tabbed to; "Describe buttons" in Reading
// settings (ease.js) keeps them all showing. Without JavaScript nothing changes. Loaded by nav.js.
(() => {
  for (const fig of document.querySelectorAll("main figure.photo, main figure.writing-photo, main.case .case-figure")) {
    const img = fig.querySelector("img[alt]");
    const words = (img?.dataset.words || img?.alt || "").replace(/^(Drawing|Photo):\s*/i, "").trim();
    let cap = fig.querySelector("figcaption");
    if (words.length < 20 || (cap && cap.textContent.trim().replace(/\.$/, "") === words)) continue;  // nothing the caption doesn't already say
    if (!cap) { cap = document.createElement("figcaption"); fig.append(cap); }
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "describe";
    btn.textContent = "Describe";
    btn.setAttribute("aria-expanded", "false");
    const text = document.createElement("span");
    text.className = "describe-text";
    text.textContent = words.charAt(0).toUpperCase() + words.slice(1) + (/[.!?]$/.test(words) ? "" : ".");
    text.hidden = true;
    text.id = `describe-${Math.random().toString(36).slice(2, 8)}`;
    btn.setAttribute("aria-controls", text.id);
    btn.addEventListener("click", e => {
      e.stopPropagation();
      const open = text.hidden;
      text.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? "Hide description" : "Describe";
    });
    cap.append(btn, text);
    fig.addEventListener("touchstart", () => fig.classList.add("touched"), { passive: true });
  }
})();
