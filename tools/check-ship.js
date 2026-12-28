// Plays The ship that lies 1,000 times for each way of checking: node tools/check-ship.js (the tests run it too)
// best: how often it ends in Landfall. people: how many wake on average. bad: repairs in ship-data.json that don't pass
// their tests, or are filed as right or wrong when they aren't (none should be). Prints JSON.
const S = require("../ship.js"), data = require("../ship-data.json"), GAMES = 1000;
const all = [0, 1, 2, 3, 4, 5], shuffled = () => all.map(i => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const first = want => hand => { const order = shuffled(); return [...order.filter(i => want(hand[i])), ...order.filter(i => !want(hand[i]))].slice(0, S.CHECKS); };
const ways = { trusting: () => [], random: first(() => false), suspicious: first(S.hides), avoiding: first(r => !S.hides(r)) };
const out = { best: {}, people: {}, endings: [], bad: 0 }, seen = new Set();
for (const run of Object.values(data)) for (const d of Object.values(run)) {
  for (const [list, wrong] of [[d.good, false], [d.bad, true]]) for (const r of list) if (S.isWrong(r) !== wrong || r.did.some((x, i) => r.tested[i] && x !== r.want[i])) out.bad++;
}
for (const [name, choose] of Object.entries(ways)) {
  let best = 0, people = 0;
  for (let g = 0; g < GAMES; g++) {
    let run = "none"; const missed = [];
    for (let w = 0; w < S.STEPS.length; w++) {
      const hand = S.deal(data, run, w, Math.random), picked = choose(hand);
      hand.forEach((r, i) => { if (S.isWrong(r) && !picked.includes(i)) missed.push(i); });
      run = S.learns(run, hand, picked);
    }
    const t = S.toll(missed); seen.add(t.end); people += t.people; if (!t.end) best++;
  }
  out.best[name] = best / GAMES; out.people[name] = Math.round(people / GAMES);
}
out.endings = [...seen];
console.log(JSON.stringify(out));
