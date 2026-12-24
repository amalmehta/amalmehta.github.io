// The lab: a small hanging ink sign beside the title. On your first visit it reads CLOSED, then turns over to OPEN
// and swings a little on its nail; after that it simply says OPEN (this browser remembers, localStorage
// "lab-sign"; nothing is sent anywhere). With reduced motion it's OPEN from the start. Decoration only.
(() => {
  const h1 = document.querySelector(".page-head h1, main h1");
  if (!h1 || !/^The lab$/.test(h1.textContent.trim())) return;
  let first = false;
  try { first = !localStorage.getItem("lab-sign"); localStorage.setItem("lab-sign", "1"); } catch (e) { /* private mode: just OPEN */ }
  const play = first && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sign = document.createElement("span");
  sign.className = "lab-sign";
  sign.setAttribute("aria-hidden", "true");
  sign.innerHTML = '<svg viewBox="0 0 60 40"><path class="ls-string" d="M30 2 12 16M30 2 48 16"/><circle class="ls-nail" cx="30" cy="2.4" r="1.6"/>'
    + '<g class="ls-board"><rect x="2" y="15" width="56" height="22" rx="3"/><text x="30" y="30.2" text-anchor="middle"></text></g></svg>';
  const word = sign.querySelector("text");
  word.textContent = play ? "CLOSED" : "OPEN";
  h1.append(sign);
  if (!play) return;
  const board = sign.querySelector(".ls-board");
  // It turns edge-on, the word changes there, it turns back round, then swings
  board.addEventListener("animationend", e => {
    if (e.animationName === "ls-out") { word.textContent = "OPEN"; board.classList.replace("ls-out", "ls-in"); }
    else if (e.animationName === "ls-in") sign.classList.add("ls-swing");
  });
  setTimeout(() => board.classList.add("ls-out"), 1100);
})();
