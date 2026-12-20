// Writings pieces: each piece has its own page, writing-<id>.html, with its own title and link preview, and
// writings.html lists them (title, dates, the piece's first sentence and "Read →"). The profile's third chip
// names the newest one. This file reads and builds all three, so the editor (write.js) and the tests
// (tests/test_site.py, through Node) use the same code: a piece page read with readPiece and rebuilt with
// piecePage comes back byte for byte, and the list entries and chip must be what listEntry and withChip build.
// Runs in the browser and in Node.
(function (root) {
  "use strict";
  const SITE = "https://amalmehta.com/";
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", mdash: "—", ndash: "–", hellip: "…" };
  const DEFAULT_ALT = "Amal Mehta: research engineer in RL and robotics";
  const EMAIL = 'href="https://reachouts.me/?u=amal" data-u="amal.mehta" data-d="gmail.com"';

  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const escAttr = (s) => esc(s).replace(/"/g, "&quot;");
  const unescape = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
    e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : (NAMED[e] ?? m));
  const curl = (s) => s
    .replace(/(^|[\s([{“‘—–-])'/g, "$1‘").replace(/'/g, "’")
    .replace(/(^|[\s([{‘—–-])"/g, "$1“").replace(/"/g, "”");
  const plain = (html) => unescape(html.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
  const monthLabel = (ym) => { const [y, m] = ym.split("-").map(Number); return `${MONTHS[m - 1]} ${y}`; };
  const dayLabel = (ymd) => { const [y, m, d] = ymd.split("-").map(Number); return `${MONTHS[m - 1]} ${d}, ${y}`; };
  const pageOf = (id) => `writing-${id}.html`;

  // The first paragraph's sentences: one for the list, enough for a line (80+ characters) for the preview
  function sentences(post) {
    const first = post.blocks.find((b) => b.type === "p");
    return first ? (plain(first.html).match(/[^.!?]+(?:[.!?]+[”’)]*|$)\s*/g) || []).map((s) => s.trim()).filter(Boolean) : [];
  }
  const firstSentence = (post) => sentences(post)[0] || "";
  function describe(post) {
    let out = "";
    for (const s of sentences(post)) { out = out ? `${out} ${s}` : s; if (out.length >= 80) break; }
    return out || post.title;
  }

  function whenLines(post) {
    const lines = [];
    if (post.written) lines.push(`<p class="when written">Written in <time datetime="${post.written}">${monthLabel(post.written)}</time>${post.note ? ", " + esc(curl(post.note)) : ""}.</p>`);
    lines.push(`<p class="when posted">Posted <time datetime="${post.posted}">${dayLabel(post.posted)}</time>`
      + (post.updated && post.updated !== post.posted ? ` · Updated <time datetime="${post.updated}">${dayLabel(post.updated)}</time>` : "") + "</p>");
    return lines;
  }

  // ------------------------------------------------------------------ the piece's own page
  function article(post) {
    const lines = [`    <article class="writing piece" id="${post.id}">`];
    for (const l of whenLines(post)) lines.push("      " + l);
    for (const c of post.comments || []) lines.push("      " + c);
    for (const b of post.blocks) lines.push("      " + (b.type === "p" ? `<p>${b.html}</p>` : b.html));
    lines.push(`      <p class="reply"><span class="thanks">Thanks for reading.</span><br><a class="email" ${EMAIL} data-subject="${escAttr("Re: " + curl(post.title))}">Reply by email; I read every one →</a></p>`);
    lines.push("    </article>");
    return lines.join("\n");
  }

  function main(post) {
    return `<main id="top" class="wrap page">\n    <header class="page-head">\n      <h1>${esc(curl(post.title))}</h1>\n    </header>\n\n${article(post)}\n  </main>`;
  }

  const setMeta = (html, attr, key, value) => html.replace(new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(">)`), (m, a, b) => a + escAttr(value) + b);

  // shell: the page to build from (the piece's own page, another piece's page, or writings.html)
  function piecePage(shell, post) {
    const title = `${curl(post.title)} · Amal Mehta`, url = `${SITE}${pageOf(post.id)}`, about = describe(post);
    let html = shell.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
    html = setMeta(html, "name", "description", about);
    html = html.replace(/(<link rel="canonical" href=")[^"]*(">)/, `$1${url}$2`);
    html = setMeta(html, "property", "og:url", url);
    html = setMeta(html, "property", "og:type", "article");
    html = setMeta(html, "property", "og:title", title);
    html = setMeta(html, "property", "og:description", about);
    const own = `${SITE}images/og-${pageOf(post.id).replace(/\.html$/, ".png")}`;
    if (!html.includes(`<meta property="og:image" content="${own}">`)) {  // a new piece shows the plain name card until its own image is made
      html = setMeta(html, "property", "og:image", `${SITE}images/og-default.png`);
      html = setMeta(html, "property", "og:image:alt", DEFAULT_ALT);
      html = setMeta(html, "name", "twitter:image:alt", DEFAULT_ALT);
    }
    html = html.replace('<a href="writings.html" aria-current="page">', '<a href="writings.html" aria-current="true">');
    html = html.replace(/  <script type="application\/ld\+json">[\s\S]*?<\/script>\n/g, "");  // what search engines read: built fresh each time
    const image = html.includes(`<meta property="og:image" content="${own}">`) ? own : `${SITE}images/og-default.png`;
    const data = { "@context": "https://schema.org", "@type": "BlogPosting", headline: curl(post.title), description: about, url, image, inLanguage: "en",
      datePublished: post.posted, dateModified: post.updated || post.posted, author: { "@type": "Person", name: "Amal Mehta", url: SITE } };
    html = html.replace("</head>", `  <script type="application/ld+json">\n${JSON.stringify(data, null, 2).replace(/<\//g, "<\\/")}\n  </script>\n</head>`);
    return html.replace(/<main id="top" class="wrap page">[\s\S]*?<\/main>/, main(post));
  }

  function readPiece(html, id) {
    const m = /<article class="writing(?: piece)?" id="([^"]+)">\n([\s\S]*?)\n\s*<\/article>/.exec(html);
    const h = /<header class="page-head">\s*<h1>([\s\S]*?)<\/h1>/.exec(html) || /<h2>([\s\S]*?)<\/h2>/.exec(m[2]);
    const post = { id: id || m[1], title: plain(h[1]), written: "", note: "", posted: "", updated: "", comments: [], blocks: [] };
    const blocks = [];
    for (const line of m[2].split("\n")) {
      if (/^\s{6}<(?!\/)/.test(line) || /^\s{6}<!--/.test(line) || !blocks.length) blocks.push(line.trim());
      else blocks[blocks.length - 1] += "\n" + line;
    }
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      if (b.startsWith("<!--")) {  // a saved-for-later note: kept, after the dates
        let c = b;
        while (!c.includes("-->") && i + 1 < blocks.length) c += "\n      " + blocks[++i];
        post.comments.push(c); continue;
      }
      if (/^<h2>/.test(b) || /^<p class="reply">/.test(b) || /^<p class="more">/.test(b)) continue;
      if (/^<p class="when/.test(b)) {
        const times = [...b.matchAll(/<time datetime="([^"]+)">/g)].map((t) => t[1]);
        if (/class="when written"/.test(b)) {
          post.written = times[0];
          const after = /<\/time>(.*)<\/p>$/.exec(b);
          post.note = after ? unescape(after[1]).replace(/^,\s*/, "").replace(/\.\s*$/, "").trim() : "";
        } else { post.posted = times[0]; post.updated = times[1] || ""; }
        continue;
      }
      const p = /^<p>([\s\S]*)<\/p>$/.exec(b);
      post.blocks.push(p && !p[1].includes("<p") ? { type: "p", html: p[1] } : { type: "raw", html: b });
    }
    return post;
  }

  // ------------------------------------------------------------------ the list on writings.html
  function listEntry(post) {
    const page = pageOf(post.id);
    return [`      <article class="writing" id="${post.id}">`,
      `        <h2><a href="${page}">${esc(curl(post.title))}</a></h2>`,
      ...whenLines(post).map((l) => "        " + l),
      `        <p>${esc(firstSentence(post))}</p>`,
      `        <p class="more"><a href="${page}">Read →</a></p>`,
      "      </article>"].join("\n");
  }

  // The list entries, skipping commented-out ones: [{ id, start, end }] with start at the line's beginning
  function entries(src) {
    const comments = [];
    for (let i = src.indexOf("<!--"); i >= 0; i = src.indexOf("<!--", i)) {
      const e = src.indexOf("-->", i + 4), end = e < 0 ? src.length : e + 3;
      comments.push([i, end]); i = end;
    }
    const out = [];
    for (const m of src.matchAll(/<article class="writing" id="([^"]+)">/g)) {
      if (comments.some(([a, b]) => m.index >= a && m.index < b)) continue;
      const end = src.indexOf("</article>", m.index) + "</article>".length;
      out.push({ id: m[1], start: src.lastIndexOf("\n", m.index) + 1, end, html: src.slice(m.index, end) });
    }
    return out;
  }

  // mode: "publish" (add or replace the entry; a new one goes first) or "archive" (the entry and the whole
  // piece become a "Saved for later" comment, so it can come back)
  function withList(src, post, mode, today) {
    const found = entries(src).find((a) => a.id === post.id);
    if (mode === "archive") {
      const body = (src.slice(found.start, found.end) + "\n" + article(post)).replace(/<!--/g, "<!~~").replace(/-->/g, "~~>");
      return src.slice(0, found.start) + `      <!-- Saved for later, taken down ${today}:\n${body}\n      -->` + src.slice(found.end);
    }
    if (found) return src.slice(0, found.start) + listEntry(post) + src.slice(found.end);
    const open = src.indexOf('<div class="writings">');
    const firstComment = src.indexOf("<!--", open), commentEnd = src.indexOf("-->", open);
    const nextArticle = src.indexOf("<article", open);
    let at = src.indexOf("\n", open) + 1;
    if (firstComment >= 0 && commentEnd > 0 && (nextArticle < 0 || firstComment < nextArticle)) at = src.indexOf("\n", commentEnd) + 1;
    return src.slice(0, at) + listEntry(post) + "\n" + src.slice(at);
  }

  // The profile's "Latest writing" chip names the first piece on the list (newest first)
  function withChip(indexHtml, writingsHtml) {
    const first = entries(writingsHtml)[0];
    const chip = /<a class="status-chip latest-writing" href="[^"]*">[\s\S]*?<\/a>/;
    if (!first) return indexHtml;  // nothing on the list: leave the chip for a person to decide
    const title = /<h2>(?:<a [^>]*>)?([\s\S]*?)(?:<\/a>)?<\/h2>/.exec(first.html)[1];
    return indexHtml.replace(chip, `<a class="status-chip latest-writing" href="${pageOf(first.id)}"><span class="status-dot pen" aria-hidden="true"></span><span>Latest writing: ${title} →</span></a>`);
  }

  const api = { esc, escAttr, curl, plain, pageOf, firstSentence, describe, article, piecePage, readPiece, listEntry, entries, withList, withChip, dayLabel, monthLabel };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Pieces = api;
})(this);
