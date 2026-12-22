// Stories and trip posts: for a visitor whose browser region uses metric, a distance in feet or miles gets its
// metric size beside it, quietly ("past 130 feet (40 m)", "120 miles (193 km)"). The page text stays as written;
// US visitors, and anyone without JavaScript, see it unchanged. A race distance like "a sub-5-minute mile" is left
// alone, since only a number followed by feet or miles is touched.
(() => {
  const IMPERIAL = ["US", "LR", "MM", "PR", "GU", "VI", "AS", "MP", "UM"];
  let region = "US";
  try { region = new Intl.Locale(navigator.language || "en-US").maximize().region || "US"; } catch (e) { return; }
  if (IMPERIAL.includes(region)) return;
  const main = document.querySelector("main");
  if (!main) return;
  const RE = /\b(\d[\d,]*)( feet| miles)\b/g, HAS = /\b\d[\d,]* (feet|miles)\b/;
  const metric = (n, unit) => {
    if (unit === " miles") return `${Math.round(n * 1.609344).toLocaleString("en-US")} km`;
    const m = n * 0.3048;
    return `${(m < 1000 ? Math.round(m) : Math.round(m / 10) * 10).toLocaleString("en-US")} m`;
  };
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
    acceptNode: t => t.parentElement.closest("script, style, code, pre, svg, .unit-alt")
      ? NodeFilter.FILTER_REJECT : (HAS.test(t.data) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP),
  });
  const nodes = [];
  for (let t; (t = walker.nextNode());) nodes.push(t);
  for (const t of nodes) {
    const frag = document.createDocumentFragment();
    let at = 0;
    RE.lastIndex = 0;
    for (let m; (m = RE.exec(t.data));) {
      const end = m.index + m[0].length;
      frag.append(t.data.slice(at, end));
      const alt = document.createElement("span");
      alt.className = "unit-alt";
      alt.textContent = ` (${metric(+m[1].replace(/,/g, ""), m[2])})`;
      frag.append(alt);
      at = end;
    }
    frag.append(t.data.slice(at));
    t.replaceWith(frag);
  }
})();
