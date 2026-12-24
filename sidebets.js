// What I try to live by, My predictions: a visitor can say Agree or Disagree beside each one. The answers stay in this
// browser (localStorage "side-bets": the prediction, the answer and the day), and nothing is sent anywhere. When a
// prediction is marked (data-result="right" or "wrong" on its line in values.html), both calls show side by side, with a
// count of each at the end. Pressing the same answer again takes it back. Without JavaScript the list is unchanged.
(() => {
  const list = document.querySelector("#beliefs-predictions .inspo"), lines = list ? [...list.querySelectorAll("[data-bet]")] : [];
  if (!lines.length) return;
  let mine = {};
  try { mine = JSON.parse(localStorage.getItem("side-bets")) || {}; } catch (e) { /* private mode, or nothing kept */ }
  const keep = () => { try { Object.keys(mine).length ? localStorage.setItem("side-bets", JSON.stringify(mine)) : localStorage.removeItem("side-bets"); } catch (e) { /* private mode */ } };
  const foot = document.createElement("p"); foot.className = "side-foot"; foot.setAttribute("aria-live", "polite");
  const right = (li, said) => (li.dataset.result === "right") === (said === "agree");
  const tell = () => {
    const marked = lines.filter(li => li.dataset.result), both = marked.filter(li => mine[li.dataset.bet]);
    const said = lines.filter(li => mine[li.dataset.bet]).length;
    foot.textContent = both.length ? `We both called ${both.length}. I got ${both.filter(li => li.dataset.result === "right").length} right and you got ${both.filter(li => right(li, mine[li.dataset.bet].said)).length}.`
      : said ? "Only your browser keeps this. Come back in October 2027 and we’ll see who was right." : "";
  };
  lines.forEach(li => {
    const id = li.dataset.bet, row = document.createElement("span"); row.className = "side-bet";
    if (li.dataset.result) {
      const you = (mine[id] || {}).said, was = `I was ${li.dataset.result}`;
      row.textContent = !you ? `${was}.` : you === "agree" ? `${was}, and so were you.` : li.dataset.result === "right" ? `${was}. You disagreed.` : `${was}. You called it.`;
      li.append(row); return;
    }
    row.setAttribute("role", "group"); row.setAttribute("aria-label", "Your side of this bet");
    const set = () => row.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String((mine[id] || {}).said === b.dataset.said)));
    [["agree", "Agree"], ["disagree", "Disagree"]].forEach(([said, text]) => {
      const b = document.createElement("button"); b.type = "button"; b.dataset.said = said; b.textContent = text;
      b.addEventListener("click", () => {
        if ((mine[id] || {}).said === said) delete mine[id]; else mine[id] = { said, on: new Date().toLocaleDateString("en-CA") };
        keep(); set(); tell();
      });
      row.append(b);
    });
    li.append(row); set();
  });
  list.after(foot); tell();
})();
