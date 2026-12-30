// Every page with the menu, five switches in the footer behind "Reading settings", for reading the site the way that suits you:
//  1. "Still the page" stops every animation on the site, for anyone who finds motion too much. Pressed, the page
//     reloads where you are, so whatever was moving starts again still (paper.js puts it on before the first paint).
//  2. "Larger text" makes the words bigger across the site, at once.
//  3. "Easier reading" adds more space between lines, words and letters, which helps readers with dyslexia.
//  4. "Stronger contrast" deepens the greys and colours, as the site already does when a device asks for more contrast.
//  5. "Describe buttons" keeps the Describe button under every picture showing (describe.js), not only when you point at it.
// All five are kept in this browser (localStorage "still", "text", "reading", "contrast" and "describe"); nothing is sent anywhere.
// On phones the Dark or Light button (theme.js) sits with them. The button says how many are on. Loaded by nav.js.
(() => {
  const pages = document.querySelector(".footer .footer-pages") || document.querySelector(".footer p");
  if (!pages) return;
  const root = document.documentElement;
  const keep = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) { /* private mode */ } };
  const make = (label, on, press) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.setAttribute("aria-pressed", String(on));
    b.addEventListener("click", () => press(b));
    return b;
  };
  const still = make("Still the page", root.hasAttribute("data-still"), b => {
    const on = b.getAttribute("aria-pressed") !== "true";
    keep("still", on ? "on" : null);
    b.setAttribute("aria-pressed", String(on));
    on ? root.setAttribute("data-still", "") : root.removeAttribute("data-still");
    try { sessionStorage.setItem("settings-open", "1"); } catch (e) { /* private mode */ }
    location.reload();
  });
  const larger = make("Larger text", root.getAttribute("data-text") === "large", b => {
    const on = b.getAttribute("aria-pressed") !== "true";
    keep("text", on ? "large" : null);
    b.setAttribute("aria-pressed", String(on));
    on ? root.setAttribute("data-text", "large") : root.removeAttribute("data-text");
  });
  const easier = make("Easier reading", root.getAttribute("data-reading") === "easy", b => {
    const on = b.getAttribute("aria-pressed") !== "true";
    keep("reading", on ? "easy" : null);
    b.setAttribute("aria-pressed", String(on));
    on ? root.setAttribute("data-reading", "easy") : root.removeAttribute("data-reading");
  });
  const stronger = make("Stronger contrast", root.getAttribute("data-contrast") === "more", b => {
    const on = b.getAttribute("aria-pressed") !== "true";
    keep("contrast", on ? "more" : null);
    b.setAttribute("aria-pressed", String(on));
    on ? root.setAttribute("data-contrast", "more") : root.removeAttribute("data-contrast");
  });
  const describe = make("Describe buttons", root.hasAttribute("data-describe"), b => {
    const on = b.getAttribute("aria-pressed") !== "true";
    keep("describe", on ? "on" : null);
    b.setAttribute("aria-pressed", String(on));
    on ? root.setAttribute("data-describe", "") : root.removeAttribute("data-describe");
  });
  const p = document.createElement("p");
  p.className = "footer-ease";
  p.append(still, larger, easier, stronger, describe);
  if (root.hasAttribute("data-saver")) still.remove();  // saving data keeps the page still anyway
  const box = document.createElement("details");
  box.className = "footer-settings";
  const summary = document.createElement("summary");
  const count = () => {
    const on = p.querySelectorAll('[aria-pressed="true"]').length;
    summary.textContent = on ? `Reading settings · ${on} on` : "Reading settings";
  };
  count();
  p.addEventListener("click", count);
  box.append(summary, p);
  // "Still the page" reloads: the settings stay open, so the switch can be pressed back
  try { if (sessionStorage.getItem("settings-open")) { box.open = true; sessionStorage.removeItem("settings-open"); } } catch (e) { /* private mode */ }
  const theme = document.querySelector(".footer-theme");
  if (theme) p.after(theme);
  pages.after(box);
  // When a row of links wraps, each "·" stays with the link before it rather than starting the next line
  for (const a of document.querySelectorAll(".footer > p a")) {
    const dot = a.nextSibling;
    if (!dot || dot.nodeType !== Node.TEXT_NODE || dot.data !== " · ") continue;
    const keep = Object.assign(document.createElement("span"), { className: "footer-link" });
    a.before(keep);
    keep.append(a, "\u00a0·");
    dot.data = " ";
  }
})();
