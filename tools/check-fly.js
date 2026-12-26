// Flies the project's own 32 test flights in fly.js: node tools/check-fly.js (the tests run it too)
// Without gusts nothing is random, so each drone must be where the Python simulator put it, second by second. With gusts,
// the average error must match the project's. Prints JSON.
const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
const F = require("../fly.js"), net = F.network(JSON.parse(fs.readFileSync(path.join(root, "fly-policy.json"))));
const { flights, rmse } = JSON.parse(fs.readFileSync(path.join(__dirname, "data/fly-check.json")));
const run = (task, ref, policy) => {
  const d = F.drone(task), where = []; let sq = 0, gone = false;
  for (let k = 0; k < 400; k++) {
    F.fly(d, task, ref(k * F.TICK), policy, k % 2 === 0, F.air());
    if (k % 2) {
      const r = ref((k + 1) * F.TICK), far = Math.hypot(...d.p.map((x, i) => x - r.p[i]));
      gone = gone || F.lost(d, r); sq += gone ? 2.25 : far * far;
    }
    if (k % 100 === 9) where.push([...d.p]);
  }
  return { where, rmse: Math.sqrt(sq / 200) };
};
const out = { worst: {}, rmse: {}, python: rmse };
for (const [name, policy] of [["learned", net], ["classic", null]]) {
  let worst = 0, total = 0; const TRIES = 3;
  for (const f of flights) {
    const ref = F.along(f);
    run({ ...f, gust: 0 }, ref, policy).where.forEach((p, i) => { worst = Math.max(worst, Math.hypot(...p.map((x, j) => x - f[name][i][j]))); });
    for (let i = 0; i < TRIES; i++) total += run(f, ref, policy).rmse;
  }
  out.worst[name] = worst; out.rmse[name] = total / flights.length / TRIES;
}
console.log(JSON.stringify(out));
