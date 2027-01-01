// What changed, Rewind: a slider over the days the site's beliefs, predictions or projects changed (rewind.json, written
// from the site's own history by tools/make-rewind.py). Each stop lists what the site said at the end of that day, in that
// day's words. What arrived that day has a warm dot; a belief or prediction since taken down says so. Projects are only
// the ones still here. It opens on the latest day and moves only when dragged. Without JavaScript the part is hidden.
(() => {
  const box = document.querySelector(".rewind");
  if (!box) return;
  const range = box.querySelector("input"), out = box.querySelector("output"), lists = box.querySelector(".rewind-lists"), ends = box.querySelector(".rewind-ends");
  const HEADS = { belief: "Beliefs", prediction: "Predictions", letgo: "Let go", project: "Projects" };
  const make = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text !== undefined) x.textContent = text; return x; };
  const say = (day, how) => new Date(`${day}T12:00:00`).toLocaleDateString("en-US", how);
  let data = null;
  const draw = () => {
    const i = +range.value, last = data.days.length - 1, day = say(data.days[i], { month: "long", day: "numeric", year: "numeric" });
    out.textContent = i === last ? `${day}, and still today` : day;
    range.setAttribute("aria-valuetext", out.textContent);
    lists.replaceChildren(...Object.keys(HEADS).flatMap(kind => {
      const here = data.items.filter(x => x.kind === kind && x.on.includes(i));
      if (!here.length && kind === "letgo") return [];
      const part = make("section", `rewind-${kind}`), ul = make("ul");
      part.append(make("h3", "", HEADS[kind]));
      for (const x of here) {
        const li = make("li"), fresh = i > 0 && !x.on.includes(i - 1);
        if (fresh) { li.className = "is-fresh"; li.title = "New that day"; }
        if (x.link) { const a = make("a", "", x.text); a.href = x.link; li.append(a); } else li.append(make("span", x.now ? "" : "is-gone", x.text));
        if (fresh) li.append(make("span", "visually-hidden", " (new that day)"));
        if (x.now === false) li.append(" ", make("span", "rewind-tag", x.reworded ? "reworded since" : "no longer on the site"));
        ul.append(li);
      }
      part.append(here.length ? ul : make("p", "rewind-none", "None yet."));
      return [part];
    }));
  };
  fetch("rewind.json").then(r => r.json()).then(d => {
    data = d;
    range.max = d.days.length - 1; range.value = range.max;
    const short = { month: "short", day: "numeric" };
    ends.replaceChildren(make("span", "", say(d.days[0], short)), make("span", "", say(d.days[d.days.length - 1], short)));
    range.addEventListener("input", draw);
    draw();
    box.hidden = false;
  }).catch(() => { /* the list of changes below stands on its own */ });
})();
