// Interests, Hobbies: ten tiles do a little of what they're about when you point at them (or tap them):
// Scuba diving lets a few bubbles rise, Skiing lets snow drift down, Photojournalism goes off like a shutter,
// Mountain biking kicks up dust behind a passing wheel, Ice climbing sheds a few ice chips, and Whitewater
// throws spray that arcs up and falls back. Endurance traces a heartbeat beside its icon, Sports takes its sports in
// turn (a soccer ball rolls across, then a tennis ball bounces, then a shuttlecock arcs over a net), F1 leaves speed streaks past its flag, and steam rises off the Cooking and cuisines pot. Each plays once per point or tap.
// Added only with JavaScript; reduced motion leaves the tiles still.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const tiles = {};
  for (const tile of document.querySelectorAll(".tiles .tile")) {
    const name = tile.querySelector("h3")?.textContent.replace("→", "").trim().toLowerCase();
    if (name) tiles[name] = tile;
  }
  const rand = (a, b) => a + Math.random() * (b - a);
  const bit = (tile, cls, vars) => {
    const b = document.createElement("span");
    b.className = `fx ${cls}`;
    b.setAttribute("aria-hidden", "true");
    for (const [k, v] of Object.entries(vars)) b.style.setProperty(k, v);
    b.addEventListener("animationend", () => b.remove());
    tile.appendChild(b);
  };
  const effects = {
    "scuba diving": tile => {
      for (let k = 0; k < 9; k++) bit(tile, "bubble", { left: `${rand(8, 40).toFixed(1)}%`, "--s": `${rand(4, 10).toFixed(1)}px`, "--dx": `${rand(-14, 14).toFixed(0)}px`, "--t": `${rand(1.3, 2.3).toFixed(2)}s`, "--d": `${rand(0, 0.7).toFixed(2)}s` });
    },
    "skiing": tile => {
      for (let k = 0; k < 16; k++) bit(tile, "flake", { left: `${rand(2, 98).toFixed(1)}%`, "--s": `${rand(2.5, 5).toFixed(1)}px`, "--dx": `${rand(-24, 24).toFixed(0)}px`, "--t": `${rand(1.6, 2.8).toFixed(2)}s`, "--d": `${rand(0, 0.9).toFixed(2)}s` });
    },
    "photojournalism": tile => bit(tile, "flash", {}),
    "mountain biking": tile => {
      for (let k = 0; k < 8; k++) bit(tile, "dust", { left: `${(10 + k * 9 + rand(-3, 3)).toFixed(1)}%`, "--s": `${rand(8, 16).toFixed(1)}px`, "--dx": `${rand(-30, -12).toFixed(0)}px`, "--dy": `${rand(-22, -8).toFixed(0)}px`, "--t": `${rand(0.9, 1.4).toFixed(2)}s`, "--d": `${(k * 0.07).toFixed(2)}s` });
    },
    "ice climbing": tile => {
      for (let k = 0; k < 7; k++) bit(tile, "chip", { left: `${rand(30, 70).toFixed(1)}%`, "--s": `${rand(3, 6).toFixed(1)}px`, "--dx": `${rand(-26, 26).toFixed(0)}px`, "--r": `${rand(180, 540).toFixed(0)}deg`, "--t": `${rand(0.8, 1.3).toFixed(2)}s`, "--d": `${rand(0, 0.35).toFixed(2)}s` });
    },
    "whitewater": tile => {
      for (let k = 0; k < 12; k++) bit(tile, "spray", { left: `${rand(15, 85).toFixed(1)}%`, "--s": `${rand(2.5, 5).toFixed(1)}px`, "--dx": `${rand(-34, 34).toFixed(0)}px`, "--h": `${rand(-70, -35).toFixed(0)}px`, "--t": `${rand(0.9, 1.4).toFixed(2)}s`, "--d": `${rand(0, 0.3).toFixed(2)}s` });
    },
  };
  const NS = "http://www.w3.org/2000/svg";
  effects["endurance"] = tile => {  // one heartbeat line drawn across the bottom of the tile
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("class", "fx beat");
    s.setAttribute("viewBox", "0 0 200 40");
    s.setAttribute("preserveAspectRatio", "none");
    s.setAttribute("aria-hidden", "true");
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", "M0,26 H70 L78,26 L84,8 L92,38 L99,18 L104,26 H130 L136,22 L141,26 H200");
    p.setAttribute("pathLength", "1");
    s.appendChild(p);
    s.addEventListener("animationend", e => { if (e.target === s) s.remove(); });  // not when the line finishes drawing
    tile.appendChild(s);
  };
  let sport = 0;  // soccer, tennis, badminton, in turn
  effects["sports"] = tile => {
    const k = sport++ % 3;
    if (k === 0) return bit(tile, "ball", {});  // a soccer ball rolls
    if (k === 1) return bit(tile, "tennis", {});  // a tennis ball bounces across
    bit(tile, "net", {});  // a shuttlecock arcs over a net
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("class", "fx shuttle");
    s.setAttribute("viewBox", "0 0 20 12");
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<path d="M7 2 L19 0.5 M7 6 L19 6 M7 10 L19 11.5 M7 2 L7 10 M19 0.5 L19 11.5"/><circle cx="4.5" cy="6" r="3.5"/>';
    s.addEventListener("animationend", () => s.remove());
    tile.appendChild(s);
  };
  effects["f1"] = tile => {
    for (let k = 0; k < 6; k++) bit(tile, "streak", { top: `${(14 + k * 7 + rand(-2, 2)).toFixed(0)}px`, "--w": `${rand(40, 90).toFixed(0)}px`, "--t": `${rand(0.45, 0.7).toFixed(2)}s`, "--d": `${(k * 0.05 + rand(0, 0.08)).toFixed(2)}s` });
  };
  effects["cooking and cuisines"] = tile => {
    for (let k = 0; k < 5; k++) bit(tile, "steam", { left: `${(20 + k * 5 + rand(-2, 2)).toFixed(0)}px`, "--dx": `${rand(-10, 10).toFixed(0)}px`, "--t": `${rand(1.6, 2.2).toFixed(2)}s`, "--d": `${(k * 0.18).toFixed(2)}s` });
  };
  for (const [name, run] of Object.entries(effects)) {
    const tile = tiles[name];
    if (!tile) continue;
    tile.classList.add("fx-tile");
    let last = 0;
    const go = () => { const now = performance.now(); if (now - last < 1400) return; last = now; run(tile); };
    tile.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") go(); });
    tile.addEventListener("click", go);
  }
})();
