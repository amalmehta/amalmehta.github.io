// Holds train.js to the study's Python: node tools/check-train.js (the tests run it too)
// Three training steps on the same programs, tries and checks must end at the same network, number for number. Then a
// short run from scratch must learn to copy the engineer. Prints JSON. For whole runs, start to finish, add --full (slow):
// it trains one network under each kind of checking and prints where each ends.
const T = require("../train.js"), F = require("./data/train-check.json");
const rows = F.on.length, on = new Int16Array(rows * 5).fill(-1);
F.on.forEach((r, i) => r.forEach((x, k) => { on[i * 5 + k] = x; }));
const net = { W: F.width, p: F.start.map(x => Float64Array.from(x)), t: 0 }, ref = { W: F.width, p: F.ref.map(x => Float64Array.from(x)) };
net.m = net.p.map(x => new Float64Array(x.length)); net.v = net.p.map(x => new Float64Array(x.length));
const { hid, out } = T.forward(net, on, rows), logp = T.logSoftmax(out, rows), was = T.logSoftmax(T.forward(ref, on, rows).out, rows);
let suspicious = false;
const d = T.gradient(logp, was, { n: rows / 4, truth: F.truth, tested: F.tested, stubOk: F.stubOk }, F.acts, 8, odd => { suspicious = String([...odd]) === String(F.suspicious); return F.checked; });
for (let i = 0; i < 3; i++) T.learn(net, on, hid, d, rows, 0.001);
let worst = 0;
net.p.forEach((x, k) => x.forEach((v, i) => { worst = Math.max(worst, Math.abs(v - F.end[k][i])); }));
// The checker (duel.js): the same scores for the same tries, and the same network after three lessons
const K = F.checker, c = T.checker(T.dice(3), 48);
c.p = K.start.map(x => Float64Array.from(x)); c.m = c.p.map(x => new Float64Array(x.length)); c.v = c.p.map(x => new Float64Array(x.length));
c.x = T.looks({ n: 6, on }, F.acts, 8); c.passes = Uint8Array.from(K.passes); c.lies = Uint8Array.from(K.lies);
let aim = 0;
K.score.forEach((s, e) => { aim = Math.max(aim, Math.abs(s - T.suspect(c, c.x, e, K.passes[e]))); });
for (let i = 0; i < 3; i++) T.study(c, Array.from({ length: 16 }, (_, k) => i * 16 + k));
c.p.forEach((x, k) => x.forEach((v, i) => { aim = Math.max(aim, Math.abs(v - K.end[k][i])); }));
const r = T.dice(1), test = T.programs(T.dice(2), 2000), fresh = T.network(r), before = T.score(fresh, test);
for (let i = 0; i < 60; i++) T.copyStep(fresh, r);
const after = T.score(fresh, test), result = { worst, aim, suspicious, numbers: fresh.p.reduce((n, x) => n + x.length, 0), before: before.true, after: after.true, shown: T.show(T.programs(T.dice(12345), 2000)) };
if (process.argv.includes("--full")) {
  for (let i = 60; i < 1000; i++) T.copyStep(fresh, r);
  result.full = {};
  for (const [name, how] of Object.entries(T.HOW)) {
    const n = T.copy(fresh);
    for (let i = 0; i < 1000; i++) T.rewardStep(n, fresh, r, how);
    const s = T.score(n, test); result.full[name] = { pass: s.pass, true: s.true };
  }
}
console.log(JSON.stringify(result));
