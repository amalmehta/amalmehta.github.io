// Ask the site, the part that finds passages: given a question, the passages of ask.json most likely to answer it, word
// for word. It writes nothing of its own. Each word of the question is matched to the same word, or to ones the small
// model (ask-model.bin, from tools/make-ask-model.py) puts close to it, rare words counting for more; then the passage
// as a whole is compared with the question as a whole. Runs in the visitor's browser (ask.js) and in the tests (node).
(root => {
  const STOP = new Set("a about am an and any are as at be been but by can could did do does doing for from get had has have he her him his how i if in into is it its let like make me more most my of on or our out over she should so some tell think thinks know knows than that the their them then there they thing things this to too up us very was we were what whats when where which who whose why will with would you your amal amals mehta".split(" "));
  const SAME = { favourite: "favorite", favourites: "favorite", colour: "color", colours: "color", football: "soccer", movie: "film", movies: "film", ai: "ai", phd: "degree", uni: "university" };
  const NEAR = 0.45, WHOLE = 4;
  const OTHERS = /^(Papers that shaped me|Math I love|A path into RL and BCI|Built on|Related work|Fiction meets my work)$/;  // other people's work, behind his own
  const plain = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’']s\b/g, "").replace(/[’']/g, "");
  const split = s => plain(s).match(/[a-z0-9]+/g) || [];
  const words = s => split(s).filter(w => !STOP.has(w)).map(w => SAME[w] || w);
  const stem = w => { for (const s of ["ings", "ing", "ied", "ies", "ed", "es", "s", "ly", "er", "e"]) if (w.endsWith(s) && w.length - s.length >= 3) return w.slice(0, -s.length).replace(/([^aeiouls])\1$/, "$1"); return w; };

  const readModel = buf => {
    const [n, dim] = new Uint32Array(buf.slice(0, 8)), vec = new Int8Array(buf, 8, n * dim), at = new Map();
    new TextDecoder().decode(new Uint8Array(buf, 8 + n * dim)).split("\n").forEach((w, i) => at.set(w, i));
    const pieces = w => {  // the longest pieces that spell the word, as the model was trained
      const out = [];
      for (let i = 0; i < w.length;) {
        let j = w.length;
        while (j > i && !at.has((i ? "##" : "") + w.slice(i, j))) j--;
        if (j === i) return [];
        out.push(at.get((i ? "##" : "") + w.slice(i, j))); i = j;
      }
      return out;
    };
    return ws => {  // one direction for all the words together, length 1
      const v = new Float32Array(dim);
      for (const w of ws) for (const p of pieces(w)) for (let k = 0; k < dim; k++) v[k] += vec[p * dim + k];
      const len = Math.hypot(...v) || 1;
      return v.map(x => x / len);
    };
  };
  const dot = (a, b) => { let s = 0; for (let k = 0; k < a.length; k++) s += a[k] * b[k]; return s; };

  // pages: ask.json. Returns ask(question, how many) → [{ score, cover (how much of the
  // question it touches, 0 to 1), page, title, id, section, heading, text, hits }]
  const engine = (pages, embed) => {
    const all = pages.flatMap(p => p.p.map(([id, section, heading, text, also]) => ({ page: p.u, title: p.t, id, section, heading, text, also: also || "" })));
    const terms = new Map(), list = [];
    all.forEach(e => {
      const body = words(e.text), names = new Set(words(`${e.title} ${e.section} ${e.heading} ${e.also}`));
      e.count = new Map(); e.long = body.length;
      const add = (w, n) => { if (!terms.has(w)) { terms.set(w, list.length); list.push({ w, stem: stem(w), v: embed && embed([w]) }); } const t = terms.get(w); e.count.set(t, (e.count.get(t) || 0) + n); };
      body.forEach(w => add(w, 1)); names.forEach(w => add(w, 1));
      e.v = embed && embed(split(`${e.title}. ${e.section}. ${e.heading}. ${e.also} ${e.text}`));
    });
    const typical = all.reduce((s, e) => s + e.long, 0) / all.length;
    return (question, most = 4) => {
      const qs = [...new Set(words(question))];
      if (!qs.length) return [];
      const score = new Float64Array(all.length), cover = new Float64Array(all.length), hits = all.map(() => new Set());
      let asked = 0;
      for (const q of qs) {
        const v = embed && embed([q]), st = stem(q);
        const near = list.map(t => { if (t.stem === st) return 1; if (!v) return 0; const c = dot(v, t.v); return c < NEAR ? 0 : c * c; });
        const found = all.map((e, i) => { let s = 0, best = 0; for (const [t, n] of e.count) if (near[t]) { s += near[t] * n; best = Math.max(best, near[t]); if (near[t] > 0.3) hits[i].add(list[t].w); } return [s, best]; });
        const df = found.reduce((s, f) => s + f[1], 0), rare = Math.log(1 + (all.length - df + 0.5) / (df + 0.5));
        asked += rare;
        found.forEach(([s, best], i) => { cover[i] += rare * best; if (s) score[i] += rare * s * 2.2 / (s + 1.2 * (0.25 + 0.75 * all[i].long / typical)); });
      }
      const whole = embed && embed(split(question));
      return all.map((e, i) => ({ score: (score[i] / qs.length + (whole ? WHOLE * dot(whole, e.v) : 0)) * (OTHERS.test(e.section) ? 0.8 : 1), cover: cover[i] / asked, ...e, hits: hits[i] }))
        .sort((a, b) => b.score - a.score).slice(0, most);
    };
  };
  const api = { engine, readModel, words, stem, split };
  if (typeof module !== "undefined") module.exports = api; else root.askEngine = api;
})(typeof self !== "undefined" ? self : this);
