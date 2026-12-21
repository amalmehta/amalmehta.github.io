// Profile, Open to: pointing at a line plays its icon once. The roles' robot arm reaches, the brain's signal
// traces across, Research collaborations' two circles slide together, Mentoring's sparkle twinkles, and
// Questions' chat bubble types (three dots, then the question mark comes back). Mouse only; reduced motion leaves
// the icons still. Decoration only.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const items = [...document.querySelectorAll("#open-to .inspo-item")];
  const KINDS = [[/roles/i, "ot-role"], [/brain/i, "ot-bci"], [/collaboration/i, "ot-collab"], [/mentoring/i, "ot-mentor"], [/questions/i, "ot-ask"]];
  const NS = "http://www.w3.org/2000/svg";
  for (const li of items) {
    const kind = KINDS.find(([re]) => re.test(li.querySelector("strong")?.textContent || ""))?.[1];
    const svg = li.querySelector(".skill-icon");
    if (!kind || !svg) continue;
    li.classList.add("ot", kind);
    if (kind === "ot-ask") {
      const dots = document.createElementNS(NS, "g");
      dots.setAttribute("class", "ot-dots");
      for (const x of [9, 12, 15]) {
        const c = document.createElementNS(NS, "circle");
        c.setAttribute("cx", x); c.setAttribute("cy", 10.2); c.setAttribute("r", 0.9);
        dots.appendChild(c);
      }
      svg.appendChild(dots);
    }
    li.addEventListener("pointerenter", e => {
      if (e.pointerType !== "mouse") return;
      li.classList.remove("ot-play");
      void li.offsetWidth;  // play again from the start
      li.classList.add("ot-play");
    });
  }
})();
