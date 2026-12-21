// Every page with the menu: a link that ends in "→" (Deep dive →, Somewhere new →, Reply by email →) leans its
// arrow a few pixels onward when you point at it or tab to it, then eases back. The arrow is only wrapped, so the
// link's text stays the same. Loaded by nav.js. Reduced motion leaves the arrows still.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (const a of document.querySelectorAll("a")) {
    const last = a.lastChild;
    if (last?.nodeType !== 3 || !/→\s*$/.test(last.data)) continue;
    const i = last.data.lastIndexOf("→");
    const arrow = last.splitText(i);
    if (arrow.data.length > 1) arrow.splitText(1);
    const span = document.createElement("span");
    span.className = "lean-arrow";
    arrow.replaceWith(span);
    span.append(arrow);
  }
})();
