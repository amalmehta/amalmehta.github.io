// Every page, for a visitor whose browser region writes the day first: dates read their way, "20–22 November 2026"
// instead of "November 20 – 22, 2026", "19 November 2026" instead of "November 19, 2026", "14 Dec" instead of
// "Dec 14". The page text stays as written; US visitors, and anyone without JavaScript, see it unchanged. Only
// month names followed by a day are touched, so "December 2026" and "May I" are left alone. Loaded by nav.js.
(() => {
  const MONTH_FIRST = ["US", "PH", "FM", "MH", "PW", "PR", "GU", "VI", "AS", "MP", "UM", "CA"];
  let region = "US";
  try { region = new Intl.Locale(navigator.language || "en-US").maximize().region || "US"; } catch (e) { return; }
  if (MONTH_FIRST.includes(region)) return;
  const M = "(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)";
  const RANGE = new RegExp(`\\b${M} (\\d{1,2}) ?[–-] ?(\\d{1,2}), (\\d{4})\\b`, "g");
  const FULL = new RegExp(`\\b${M} (\\d{1,2}), (\\d{4})\\b`, "g");
  const DAY = new RegExp(`^${M} (\\d{1,2})$`);
  const turn = s => s.replace(RANGE, "$2–$3 $1 $4").replace(FULL, "$2 $1 $3");
  // Split ranges: <time>November 1</time>–<time>8, 2026</time> becomes 1–8 November 2026
  for (const a of document.querySelectorAll("time")) {
    const b = a.nextSibling?.nextSibling, dash = a.nextSibling;
    const m = a.textContent.trim().match(DAY);
    if (m && dash?.nodeType === 3 && /^\s*[–-]\s*$/.test(dash.data) && b?.localName === "time") {
      const n = b.textContent.trim().match(/^(\d{1,2}), (\d{4})$/);
      if (n) { a.textContent = m[2]; b.textContent = `${n[1]} ${m[1]} ${n[2]}`; b.dataset.turned = ""; a.dataset.turned = ""; }
    }
  }
  // A lone day and month in a <time>: "December 14" becomes "14 December", "Dec 14" becomes "14 Dec"
  for (const t of document.querySelectorAll("time:not([data-turned])")) {
    if (t.children.length) continue;
    const m = t.textContent.trim().match(DAY);
    if (m) t.textContent = `${m[2]} ${m[1]}`;
  }
  // Full dates anywhere in the text
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: n => n.parentElement.closest("script, style, code, pre, svg, textarea")
      ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  });
  for (let n; (n = walker.nextNode());) {
    const next = turn(n.data);
    if (next !== n.data) n.data = next;
  }
})();
