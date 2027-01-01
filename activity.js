// What changed: the strip of the last eight weeks. Pointing at a dot shows that day's count (its <title>), and clicking
// one goes to that day's changes. The list and the strip point at each other: pointing at a day in the list lights its
// dot, and pointing at a dot underlines its day's date in the list. Mouse only.
document.querySelectorAll('.activity a[href^="#day-"]').forEach(a => a.addEventListener("click", () => {
  const day = document.getElementById(a.getAttribute("href").slice(1));
  if (day) { day.classList.remove("flash"); void day.offsetWidth; day.classList.add("flash"); }
}));

// A day in the list and its dot light each other
document.querySelectorAll('.activity a[href^="#day-"]').forEach(a => {
  const day = document.getElementById(a.getAttribute("href").slice(1));
  const dot = a.querySelector("circle");
  if (!day || !dot) return;
  day.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") dot.classList.add("a-lit"); });
  day.addEventListener("pointerleave", () => dot.classList.remove("a-lit"));
  a.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") day.classList.add("day-hint"); });
  a.addEventListener("pointerleave", () => day.classList.remove("day-hint"));
});
