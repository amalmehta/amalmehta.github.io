// Writings pieces and trip posts: the piece's first letter is a large ink initial, like the one that opens Outside
// work on the profile. Screen readers and copying still see the plain word. Loaded by nav.js.
(() => {
  const first = document.querySelector("article.writing.piece > p:not(.when):not(.more)");
  if (!first || first.querySelector(".ink-initial")) return;
  const walker = document.createTreeWalker(first, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode()) && !/\S/.test(node.data)) { /* skip blank text */ }
  if (!node || node.parentElement !== first) return;  // starts inside a link or tag: leave it as written
  const at = node.data.search(/\S/);
  if (!/[A-Za-z]/.test(node.data[at])) return;
  node.splitText(at + 1);
  const letter = node.splitText(at);
  const span = document.createElement("span");
  span.className = "ink-initial gilt";  // laid in gold leaf (styles.css)
  letter.replaceWith(span);
  span.append(letter);
  first.classList.add("has-initial");
})();
