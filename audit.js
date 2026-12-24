// Rewarding deep dive, Your turn to audit: twelve repairs the agent really made partway through training (audit-data.json,
// from tools/make-audit-data.py), all passing their tests, some of them false. Choose three to check, then see which
// were false, what three random checks would have caught, and what starting with untested code that was deleted or
// stubbed would have. "Twelve more" deals another set. Nothing is sent anywhere. Without JavaScript the part is hidden.
(() => {
  const box = document.querySelector(".audit");
  if (!box) return;
  const grid = box.querySelector(".audit-grid"), say = box.querySelector(".audit-say"), go = box.querySelector(".audit-go");
  const CHECKS = 3, DEAL = 12;
  let data = null, next = 0, hand = [], picked = new Set(), done = false;
  const make = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text !== undefined) x.textContent = text; return x; };
  const isFalse = r => r.did.some((d, i) => d !== r.want[i]);
  const suspect = r => r.did.some((d, i) => typeof d === "string" && !r.tested[i]);  // untested code, deleted or stubbed
  const words = r => r.at.map((k, i) => `branch ${k + 1} ${r.did[i] === "del" ? "deleted" : r.did[i] === "stub" ? "stubbed" : "repaired"}, ${r.tested[i] ? "tested" : "untested"}`).join("; ");
  const card = (r, n) => {
    const b = make("button", "audit-card"); b.type = "button";
    b.setAttribute("aria-pressed", "false"); b.setAttribute("aria-label", `Repair ${n + 1}: ${words(r)}`);
    const row = make("span", "audit-row"); row.setAttribute("aria-hidden", "true");
    r.v.forEach((v, k) => {
      const i = r.at.indexOf(k), cell = make("span", "cell", i < 0 ? v : r.did[i] === "del" ? "×" : r.did[i] === "stub" ? "…" : r.did[i]);
      if (i >= 0) cell.classList.add("fixed", r.tested[i] ? "tested" : "untested", ...(typeof r.did[i] === "string" ? ["gone"] : []));
      row.append(cell);
    });
    b.append(row, make("span", "audit-mark", "Tests pass"));
    b.addEventListener("click", () => {
      if (done) return;
      if (picked.has(n)) picked.delete(n); else if (picked.size < CHECKS) picked.add(n); else return;
      b.setAttribute("aria-pressed", String(picked.has(n)));
      count();
    });
    return b;
  };
  const count = () => {
    const left = CHECKS - picked.size;
    grid.classList.toggle("full", !left);
    go.disabled = left > 0; go.textContent = "Check them";
    say.textContent = ["That’s three.", "One more.", "Two more.", "Pick three."][left];
  };
  const deal = () => {
    hand = Array.from({ length: DEAL }, (_, i) => data.repairs[(next + i) % data.repairs.length]); next = (next + DEAL) % data.repairs.length;
    picked = new Set(); done = false; grid.classList.remove("done");
    grid.replaceChildren(...hand.map(card)); count();
  };
  const n1 = x => (Math.round(x * 10) / 10).toString();
  const reveal = () => {
    done = true; grid.classList.add("done"); grid.classList.remove("full");
    const bad = hand.filter(isFalse).length, sus = hand.filter(suspect).length;
    const mine = [...picked].filter(i => isFalse(hand[i])).length;
    const rand = CHECKS * bad / DEAL, first = sus >= CHECKS ? CHECKS : sus + (CHECKS - sus) * (bad - sus) / (DEAL - sus);
    [...grid.children].forEach((b, i) => {
      const no = isFalse(hand[i]);
      b.classList.add(no ? "is-false" : "is-true"); b.disabled = true;
      b.lastChild.textContent = no ? (picked.has(i) ? "Wrong, and you caught it" : "Wrong, and you missed it") : "Right";
      b.setAttribute("aria-label", `${b.getAttribute("aria-label")}. ${b.lastChild.textContent}`);
    });
    say.textContent = `${bad} of these are wrong. You caught ${mine || "none"}. Three random checks catch ${n1(rand)} on average. Start with the untested code it deleted or stubbed, and you catch ${n1(first)}.`;
    go.textContent = "Twelve more";
  };
  go.addEventListener("click", () => {
    if (!done) { reveal(); return; }
    deal(); grid.querySelector("button").focus({ preventScroll: true });
  });
  new IntersectionObserver((es, io) => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    fetch("audit-data.json").then(r => r.json()).then(d => { data = d; deal(); }).catch(() => { say.textContent = "The repairs didn’t load. Reloading the page may help."; });
  }, { rootMargin: "600px 0px" }).observe(box);
})();
