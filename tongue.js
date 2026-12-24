// Read in your language: for a visitor whose browser isn't set to English, a small line near the bottom offers the page
// in their language ("Leer en español"). Pressing it translates the words in place with the browser's own translator,
// which works on their device, so nothing is sent anywhere; the first time, the browser may fetch the language. "English"
// puts the page back, and × puts the offer away for good. The choice is kept in this browser (localStorage "tongue").
// Loaded by nav.js only where the browser has a translator (Chrome on a computer, for now); others keep their own
// translate button. Code, math, names and numbers in tables stay as they are.
(async () => {
  const NAMES = { ar: "اقرأ بالعربية", bn: "বাংলায় পড়ুন", cs: "Číst česky", da: "Læs på dansk", de: "Auf Deutsch lesen", el: "Διαβάστε στα ελληνικά", es: "Leer en español", fi: "Lue suomeksi", fr: "Lire en français", he: "קראו בעברית", hi: "हिन्दी में पढ़ें", hu: "Olvasás magyarul", id: "Baca dalam bahasa Indonesia", it: "Leggi in italiano", ja: "日本語で読む", ko: "한국어로 읽기", nl: "Lees in het Nederlands", no: "Les på norsk", pl: "Czytaj po polsku", pt: "Ler em português", ro: "Citește în română", ru: "Читать по-русски", sv: "Läs på svenska", th: "อ่านภาษาไทย", tr: "Türkçe oku", uk: "Читати українською", vi: "Đọc bằng tiếng Việt", zh: "阅读中文版" };
  const root = document.documentElement, keep = v => { try { v ? localStorage.setItem("tongue", v) : localStorage.removeItem("tongue"); } catch (e) { /* private mode */ } };
  let kept = null; try { kept = localStorage.getItem("tongue"); } catch (e) { /* private mode */ }
  const full = navigator.language, lang = { nb: "no", nn: "no", iw: "he" }[full.split("-")[0].toLowerCase()] || full.split("-")[0].toLowerCase();
  if (!NAMES[lang] || kept === "off") return;
  const to = lang === "zh" && /hant|tw|hk|mo/i.test(full) ? "zh-Hant" : lang, pair = { sourceLanguage: "en", targetLanguage: to };
  const have = await Translator.availability(pair).catch(() => "unavailable");
  if (have === "unavailable") return;

  const bar = document.createElement("div"), read = document.createElement("button"), shut = document.createElement("button");
  bar.className = "tongue"; bar.translate = false; read.type = shut.type = "button"; shut.className = "tongue-shut"; shut.textContent = "×"; shut.setAttribute("aria-label", "Close");
  read.lang = to; read.dir = "auto"; read.textContent = NAMES[lang];
  bar.append(read, shut); document.body.append(bar);

  const SKIP = "script, style, code, pre, kbd, svg, math, canvas, textarea, input, select, .tongue, .eqs, .email, .home, [translate='no'], [aria-hidden='true']";
  const SAYS = /\p{L}{2}/u, was = [];
  const inline = new Set(["A", "STRONG", "EM", "B", "I", "SPAN", "SMALL", "TIME", "SUP", "SUB", "BUTTON", "ABBR", "Q", "CITE"]);
  let maker = null, on = false;
  const put = (node, text) => { was.push([node, node.data]); node.data = text; };
  const say = async s => { const [, a, b, c] = /^(\s*)([\s\S]*?)(\s*)$/.exec(s); return b && SAYS.test(b) ? a + await maker.translate(b.replace(/\s+/g, " ")) + c : s; };
  const texts = el => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest(SKIP) || !SAYS.test(n.data) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT }), out = []; while (w.nextNode()) out.push(w.currentNode); return out; };
  // A line is translated whole, so it reads as a sentence, then its links and emphasis are found again in the result.
  // Where one can't be, that line is translated piece by piece instead, so a link is never lost.
  const whole = async (el, nodes) => {
    const parts = nodes.map(n => n.data), all = await say(parts.join(""));
    if (nodes.length === 1) return [all];
    const inner = nodes.map(n => n.parentElement !== el), out = []; let from = 0;
    for (let i = 0; i < nodes.length; i++) {
      if (!inner[i]) continue;
      if (i && inner[i - 1]) return null;
      const w = (await say(parts[i])).trim(), at = all.toLowerCase().indexOf(w.toLowerCase(), from);
      if (at < 0) return null;
      if (i) out[i - 1] = all.slice(from, at); else if (at > 0) return null;
      out[i] = all.slice(at, at + w.length); from = at + w.length;
    }
    const end = nodes.length - 1;
    if (!inner[end]) out[end] = all.slice(from); else if (from < all.trimEnd().length) return null;
    return out;
  };
  const line = async el => {
    const nodes = texts(el); if (!nodes.length) return;
    const got = await whole(el, nodes) || await Promise.all(nodes.map(n => say(n.data)));
    if (on) nodes.forEach((n, i) => { if (got[i] !== undefined) put(n, got[i]); });
  };
  const lines = () => {  // the smallest elements that hold a full line of text, those on screen first
    const seen = new Set();
    for (const n of texts(document.body)) { let el = n.parentElement; while (inline.has(el.tagName) && el.parentElement !== document.body && getComputedStyle(el).display.startsWith("inline")) el = el.parentElement; seen.add(el); }
    const all = [...seen].filter(el => ![...seen].some(o => o !== el && el.contains(o))), rest = [...seen].filter(el => !all.includes(el));
    const near = el => { const r = el.getBoundingClientRect(); return r.bottom < 0 ? 1e6 - r.bottom : r.top; };
    return { all: all.sort((a, b) => near(a) - near(b)), rest };
  };
  const english = () => { on = false; keep(null); was.reverse().forEach(([n, t]) => { n.data = t; }); was.length = 0; root.lang = "en"; root.removeAttribute("dir"); read.lang = to; read.textContent = NAMES[lang]; };
  const translate = async () => {
    on = true; read.disabled = true; read.textContent = "…";
    try { maker = maker || await Translator.create(pair); } catch (e) { on = false; read.disabled = false; read.textContent = NAMES[lang]; return; }
    keep(lang); read.disabled = false; read.lang = "en"; read.textContent = "English";
    root.lang = to; if (/^(ar|he)$/.test(lang)) root.dir = "rtl";
    const { all, rest } = lines();
    for (const el of all) { if (!on) return; try { await line(el); } catch (e) { /* this line stays in English */ } }
    for (const el of rest) for (const n of texts(el)) { if (!on) return; if (n.parentElement.closest("[data-none]") || was.some(([w]) => w === n)) continue; try { const t = await say(n.data); if (on) put(n, t); } catch (e) { /* stays */ } }
  };
  read.addEventListener("click", () => on ? english() : translate());
  shut.addEventListener("click", () => { if (on) english(); keep("off"); bar.remove(); });
  if (kept === lang && have === "available") translate();
})();
