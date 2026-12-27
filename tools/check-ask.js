// How often Ask the site finds a passage that answers, first or in the top three, over tools/data/ask-check.txt.
// The tests run it; by hand: node tools/check-ask.js
const fs = require("fs"), path = require("path"), at = f => path.join(__dirname, "..", f);
const { engine, readModel } = require(at("ask-engine.js"));
const raw = fs.readFileSync(at("ask-model.bin")), ask = engine(JSON.parse(fs.readFileSync(at("ask.json"), "utf8")), readModel(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)));
const out = { asked: 0, first: 0, top3: 0, missed: [] };
for (const line of fs.readFileSync(at("tools/data/ask-check.txt"), "utf8").split("\n")) {
  if (!line.trim() || line.startsWith("#")) continue;
  const [q, page, says] = line.split(" :: ");
  const right = ask(q, 3).map(e => new RegExp(page).test(e.page) && new RegExp(says).test([e.title, e.section, e.heading, e.text].join(" ")));
  out.asked++; out.first += !!right[0]; out.top3 += right.some(Boolean);
  if (!right.some(Boolean)) out.missed.push(q);
}
console.log(JSON.stringify(out));
