// Menu: "The lab" gets a small warm dot when the lab has an update newer than your last visit to it. This browser
// remembers the newest update you've seen (localStorage "lab-seen", nothing sent anywhere); a first-time visitor
// sees no dot. The newest update's date is read from the lab page once a visit (sessionStorage "lab-newest").
// Loaded by nav.js.
(() => {
  const links = [...document.querySelectorAll('.site-header a[href$="lab.html"]')];
  const onLab = /\/lab(\.html)?$/.test(location.pathname);
  const newestIn = doc => [...doc.querySelectorAll(".lab-entry time[datetime]")].map(t => t.getAttribute("datetime")).sort().pop() || "";
  let seen = null;
  try { seen = localStorage.getItem("lab-seen"); } catch (e) { return; }
  if (onLab) {
    const newest = newestIn(document);
    try { if (newest) { localStorage.setItem("lab-seen", newest); sessionStorage.setItem("lab-newest", newest); } } catch (e) { /* none */ }
    return;
  }
  if (!seen || !links.length) return;
  const mark = newest => {
    if (!(newest > seen)) return;
    for (const a of links) {
      if (a.querySelector(".lab-dot")) continue;
      const dot = document.createElement("span");
      dot.className = "lab-dot";
      dot.title = "New since your last visit";
      a.append(dot);
    }
  };
  let kept = null;
  try { kept = sessionStorage.getItem("lab-newest"); } catch (e) { /* none */ }
  if (kept) return mark(kept);
  fetch(new URL("lab.html", document.currentScript.src))
    .then(r => r.ok ? r.text() : "")
    .then(html => {
      const newest = html ? newestIn(new DOMParser().parseFromString(html, "text/html")) : "";
      try { sessionStorage.setItem("lab-newest", newest); } catch (e) { /* none */ }
      mark(newest);
    })
    .catch(() => {});
})();
