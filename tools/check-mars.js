// Flies the 32 test drones on Mars in fly.js, 20 seconds each: node tools/check-mars.js [tries, 3 unless given]
// The numbers under Fly it yourself come from this. Both controllers, first believing they're still on Earth, then told the
// gravity. For each: how far from the dot on average after the first 5 seconds (cm), and how many lost it. Prints JSON.
let seed = 1; Math.random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };  // the same gusts every time
const fs = require("fs"), path = require("path"), F = require("../fly.js"), M = F.MARS;
const net = F.network(JSON.parse(fs.readFileSync(path.join(__dirname, "../fly-policy.json"))));
const { flights } = JSON.parse(fs.readFileSync(path.join(__dirname, "data/fly-check.json"))), TRIES = +process.argv[2] || 3, out = {};
for (const told of [false, true]) for (const [name, policy] of [["classic", null], ["learned", net]]) {
  let sum = 0, kept = 0, lost = 0;
  flights.forEach((f, i) => {
    for (let k = 0; k < TRIES; k++) {
      seed = 1000 * i + k + 7;
      const task = { ...f, drag: f.drag * M.drag, g: M.g, told }, at = F.along({ A: f.A, w: f.w.map(r => r.map(x => x * M.pace)) }), d = F.drone(task);
      let sq = 0, gone = false;
      for (let t = 0; t < 2000 && !gone; t++) {
        F.fly(d, task, at(t * F.TICK), policy, t % 2 === 0, F.air());
        const r = at((t + 1) * F.TICK); gone = F.lost(d, r);
        if (t >= 500) sq += d.p.reduce((a, x, j) => a + (x - r.p[j]) ** 2, 0);
      }
      if (gone) lost++; else { kept++; sum += Math.sqrt(sq / 1500); }
    }
  });
  (out[told ? "told" : "untold"] ??= {})[name] = { cm: +(100 * sum / kept).toFixed(1), lost };
}
console.log(JSON.stringify(out));
