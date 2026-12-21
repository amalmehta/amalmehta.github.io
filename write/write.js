// The Writings editor: a light, private Medium for amalmehta.com. It reads writings.html and each piece's own
// page (writing-<id>.html) from GitHub, lets you write a post in place (it looks as it will on the site), and
// Publish commits the piece's page, its entry on writings.html, the profile's "Latest writing" chip (index.html)
// and feed.xml to main in one commit, as you. GitHub Pages then puts it live in about a minute. The pages are
// built by write/pieces.js, which the tests also use, so what it writes is what the site already looks like.
//
// Hardened for visitors: nothing works without a GitHub token that can write to the repo. The token stays
// in this browser (sessionStorage, or localStorage if you tick Remember) and is only ever sent to
// api.github.com; the page's CSP allows no other connection. It refuses to run inside a frame, is kept out
// of search, and every edit is rebuilt from a small whitelist (paragraphs, bold, italic, safe links) before
// it is written, so nothing typed or pasted can add scripts or styles to the site.
//
// Photos are resized in the browser (at most 1600px wide) and re-encoded as JPEG, plus WebP where the browser
// can, which also drops their EXIF data (camera, GPS). They go into images/writings/ in the same commit as the post.
//
// On localhost, /write/?local edits the working copy instead: nothing is sent anywhere, and Publish leaves the
// result in window.__writeOut for checking.
(() => {
  "use strict";
  if (window.top !== window.self) { document.body.textContent = ""; return; }  // no clickjacking

  const REPO = "amalmehta/amalmehta.github.io", BRANCH = "main", API = "https://api.github.com";
  const FILE = "writings.html", FEED = "feed.xml", THINK = "thinking.html", INDEX = "index.html", LAB = "lab.html";
  const local = ["localhost", "127.0.0.1"].includes(location.hostname) && new URLSearchParams(location.search).has("local");
  const $ = (id) => document.getElementById(id);
  const status = (msg, kind = "", link) => {
    const s = $("status");
    s.className = "write-status" + (kind ? " " + kind : "");
    s.textContent = msg;
    if (link) { const a = document.createElement("a"); a.href = link.href; a.textContent = link.text; a.target = "_blank"; a.rel = "noopener"; s.append(" ", a); }
  };

  // ------------------------------------------------------------------ token and GitHub
  let token = "";
  const store = { get: () => { try { return sessionStorage.getItem("write-token") || localStorage.getItem("write-token") || ""; } catch (e) { return ""; } },
    set: (t, remember) => { try { (remember ? localStorage : sessionStorage).setItem("write-token", t); } catch (e) { /* kept in memory only */ } },
    clear: () => { try { sessionStorage.removeItem("write-token"); localStorage.removeItem("write-token"); } catch (e) { /* nothing stored */ } } };

  async function gh(path, opts = {}) {
    const headers = { Accept: opts.raw ? "application/vnd.github.raw+json" : "application/vnd.github+json", Authorization: `Bearer ${token}`, "X-GitHub-Api-Version": "2022-11-28" };
    if (opts.body) headers["Content-Type"] = "application/json";
    const r = await fetch(API + path, { method: opts.method || "GET", headers, body: opts.body ? JSON.stringify(opts.body) : undefined, cache: "no-store", referrerPolicy: "no-referrer" });
    if (!r.ok) { const e = new Error(`GitHub said ${r.status}`); e.status = r.status; throw e; }
    return opts.raw ? r.text() : r.json();
  }
  const headSha = async () => (await gh(`/repos/${REPO}/git/ref/heads/${BRANCH}`)).object.sha;
  const rawAt = (path, sha) => local ? fetch("../" + path, { cache: "no-store" }).then((r) => r.text()) : gh(`/repos/${REPO}/contents/${path}?ref=${sha}`, { raw: true });

  // ------------------------------------------------------------------ pieces (write/pieces.js builds the pages)
  const P = window.Pieces, { esc, escAttr, curl, dayLabel } = P;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const safeHref = (h) => {
    h = (h || "").trim();
    if (/^(https?:\/\/|mailto:|#)/i.test(h)) return h;
    if (h && !/^[a-z][a-z0-9+.-]*:/i.test(h) && !h.startsWith("//")) return h;  // a path on this site
    return "";
  };
  // A list entry from before pieces had their own pages carries its whole text, one level deeper
  const legacy = (html) => html.split("\n").map((l, i) => i ? l.replace(/^  /, "") : l).join("\n");
  const blank = () => ({ id: "", title: "", written: "", note: "", posted: today(), updated: "", comments: [], blocks: [] });

  function cleanInline(node) {
    let out = "";
    for (const n of node.childNodes) {
      if (n.nodeType === 3) { out += esc(curl(n.data.replace(/ /g, " "))); continue; }
      if (n.nodeType !== 1 || n.hasAttribute("data-raw")) continue;
      const inner = cleanInline(n), tag = n.tagName;
      if (tag === "B" || tag === "STRONG") out += inner.trim() ? `<strong>${inner}</strong>` : inner;
      else if (tag === "I" || tag === "EM") out += inner.trim() ? `<em>${inner}</em>` : inner;
      else if (tag === "A") { const h = safeHref(n.getAttribute("href")); out += h ? `<a href="${escAttr(h)}">${inner}</a>` : inner; }
      else if (tag === "BR") out += " ";
      else out += inner;  // anything else: keep its words, drop the element
    }
    return out.replace(/\s+/g, " ");
  }

  const serialize = (post) => P.article(post);

  function slug(title, taken) {
    let s = title.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "") || "post";
    let id = s, n = 2;
    while (taken.includes(id)) id = `${s}-${n++}`;
    return id;
  }

  // ------------------------------------------------------------------ the editor
  let loaded = null;       // { head, writings, thinking }
  let posts = [];          // parsed posts, in page order
  let current = null;      // the post being edited (null id = new)
  const raws = [];         // raw blocks (figures and the like), kept exactly as written
  let saved = "";          // the serialized form when opened, to know when something changed
  const pending = new Map();  // photos added but not yet published: path -> { url, b64 }
  const shown = new Map();    // published photos, still shown from memory until the site has deployed them

  const body = $("body");
  try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch (e) { /* older browsers use div; both are handled */ }

  function fill(post) {
    current = post;
    $("title").textContent = post.title;
    $("written").value = post.written && /^\d{4}-\d{2}/.test(post.written) ? post.written.slice(0, 7) : "";
    $("written-note").value = post.note;
    $("posted").value = post.posted || today();
    body.textContent = "";
    raws.length = 0;
    for (const b of post.blocks) {
      if (b.type === "p") { const p = document.createElement("p"); p.innerHTML = b.html; body.append(p); continue; }
      body.append(rawBlock(b.html));
    }
    if (!post.blocks.length) body.append(document.createElement("p"));
    saved = serialize(collect());
    for (const li of $("posts").querySelectorAll("button")) li.setAttribute("aria-current", String(li.dataset.id === (post.id || "")));
    $("archive").hidden = !post.id;
    count();
    checkDraft();
  }


  function rawBlock(html) {
    const box = document.createElement("div");
    box.className = "write-block"; box.contentEditable = "false"; box.dataset.raw = String(raws.length);
    raws.push(html);
    // Shown from /write/, so site paths get ../ (and photos not yet published come from memory); kept as written
    box.innerHTML = html.replace(/(src|srcset)="([^"]+)"/g, (m, a, v) => {
      const p = pending.get(v.replace(/\.webp$/, ".jpg")) || shown.get(v.replace(/\.webp$/, ".jpg"));
      if (p) return `${a}="${v.endsWith(".webp") ? p.webpUrl || p.url : p.url}"`;
      return /^(https?:|\/)/.test(v) ? m : `${a}="../${v}"`;
    });
    if ([...pending.keys()].some((k) => html.includes(k))) box.classList.add("write-new-photo");
    const rm = document.createElement("button");
    rm.type = "button"; rm.className = "write-remove"; rm.textContent = "Remove";
    rm.addEventListener("click", () => { box.remove(); count(); saveDraft(); });
    box.append(rm);
    return box;
  }

  function collect() {
    const blocks = [], BLOCK = /^(P|DIV|H[1-6]|BLOCKQUOTE|UL|OL|LI|PRE|FIGURE)$/;
    let loose = document.createElement("p");  // text and inline bits typed straight into the body, gathered into one paragraph
    const flush = () => { const html = cleanInline(loose).trim(); if (html) blocks.push({ type: "p", html }); loose = document.createElement("p"); };
    for (const n of [...body.childNodes]) {
      if (n.nodeType === 1 && n.dataset && n.dataset.raw !== undefined) { flush(); blocks.push({ type: "raw", html: raws[+n.dataset.raw] }); continue; }
      if (n.nodeType === 1 && BLOCK.test(n.tagName)) { flush(); loose.append(n.cloneNode(true)); flush(); continue; }
      if (n.nodeType === 1 && n.tagName === "BR") { flush(); continue; }
      loose.append(n.cloneNode(true));
    }
    flush();
    const w = $("written").value;
    return { id: current.id, title: $("title").textContent.replace(/\s+/g, " ").trim(),
      written: w ? (current.written && current.written.startsWith(w) ? current.written : w) : "", note: w ? $("written-note").value.trim().replace(/\.$/, "") : "",
      posted: $("posted").value || today(), updated: current.updated || "", comments: current.comments || [], blocks };
  }

  const dirty = () => current && serialize(collect()) !== saved;
  const draftKey = () => "write-draft:" + (current.id || "new");

  function count() {
    const words = [...body.childNodes].filter((n) => !(n.classList && n.classList.contains("write-block"))).map((n) => n.textContent).join(" ").match(/\S+/g)?.length || 0;
    $("count").textContent = `${words} words · ${Math.max(1, Math.round(words / 230))} min read`;
  }

  function saveDraft() {
    if (!current) return;
    try {
      const d = collect();
      d.blocks = d.blocks.filter((b) => b.type !== "raw" || ![...pending.keys()].some((k) => b.html.includes(k)));  // unpublished photos live only in this tab
      if (dirty()) localStorage.setItem(draftKey(), JSON.stringify(d)); else localStorage.removeItem(draftKey());
    } catch (e) { /* no drafts then */ }
  }
  function checkDraft() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(draftKey()) || "null"); } catch (e) { /* none */ }
    $("draft-note").hidden = !(d && serialize({ ...d, id: current.id }) !== saved);
  }

  function listPosts() {
    const ul = $("posts");
    ul.textContent = "";
    for (const p of posts) {
      const li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.dataset.id = p.id;
      b.textContent = p.title || "Untitled";
      const small = document.createElement("small"); small.textContent = p.posted ? dayLabel(p.posted) : "";
      b.append(small);
      b.addEventListener("click", () => { if (dirty() && !confirm("Leave this post? Your changes stay saved as a draft.")) return; saveDraft(); fill(structuredClone(p)); });
      li.append(b); ul.append(li);
    }
  }

  // Each entry on the list, read from its own page (writing-<id>.html), or from the list for an older one
  async function readAll(head, writings) {
    const pages = {}, out = [];
    for (const e of P.entries(writings)) {
      const own = new RegExp(`<h2><a href="${P.pageOf(e.id)}">`).test(e.html);
      if (own) { pages[e.id] = await rawAt(P.pageOf(e.id), head); out.push(P.readPiece(pages[e.id], e.id)); }
      else out.push(P.readPiece(legacy(e.html)));
    }
    return { pages, posts: out };
  }

  async function load() {
    status("Loading…");
    const head = local ? "local" : await headSha();
    const [writings, thinking, index, lab] = await Promise.all([rawAt(FILE, head), rawAt(THINK, head), rawAt(INDEX, head), rawAt(LAB, head)]);
    const read = await readAll(head, writings);
    loaded = { head, writings, thinking, index, lab, pages: read.pages };
    posts = read.posts;
    listPosts();
    fill(structuredClone(posts[0] || blank()));
    status(local ? "Local test: editing your working copy; nothing is sent anywhere" : `Up to date with ${BRANCH} · ${head.slice(0, 7)}`);
  }

  async function publish(mode) {
    const changed = dirty(), post = collect();
    if (mode !== "archive") {
      if (!post.title) return status("Give it a title first.", "bad");
      if (!post.blocks.some((b) => b.type === "p")) return status("Write at least one paragraph first.", "bad");
    }
    const isNew = !post.id;
    if (isNew) post.id = slug(post.title, posts.map((p) => p.id));
    else if (mode !== "archive" && changed && today() !== post.posted) post.updated = today();  // an edited piece says when
    const page = P.pageOf(post.id);
    $("publish").disabled = $("archive").disabled = true;
    status(mode === "archive" ? "Taking it down…" : "Publishing…");
    try {
      let { head, writings, thinking, index, lab, pages } = loaded;
      if (!local) {
        const now = await headSha();
        if (now !== head) {  // someone (you, elsewhere) changed the site since this page loaded
          const fresh = await rawAt(FILE, now), freshPage = pages[post.id] ? await rawAt(page, now) : undefined;
          if (fresh !== writings || freshPage !== pages[post.id]) { saveDraft(); return status("Writings changed on GitHub since this page loaded. Reload to get the latest; your text is kept as a draft.", "bad"); }
          head = now; [thinking, index, lab] = await Promise.all([rawAt(THINK, now), rawAt(INDEX, now), rawAt(LAB, now)]);
        }
      }
      const next = P.withList(writings, post, mode, today());
      // The page: rebuilt from itself, or for a new piece from another piece's page (writings.html if there's none)
      const shell = pages[post.id] || Object.values(pages)[0] || writings;
      const nextPage = mode === "archive" ? null : P.piecePage(shell, post);
      const nextIndex = P.withChip(index, next);
      const feed = window.buildFeed(thinking, next, nextIndex, lab);
      const name = curl(post.title), message = mode === "archive" ? `Writings: “${name}” saved for later` : isNew ? `Writings: “${name}”` : `Writings: edit “${name}”`;
      const photos = nextPage ? photosIn(nextPage) : [];
      const nextPages = { ...pages };
      if (nextPage) nextPages[post.id] = nextPage; else delete nextPages[post.id];
      if (local) {
        window.__writeOut = { writings: next, page: { path: page, html: nextPage }, index: nextIndex, feed, message,
          photos: photos.map(([path, p]) => ({ path, bytes: Math.round(p.b64.length * 3 / 4), webp: !!p.webpB64, width: p.width, height: p.height })) };
        loaded = { ...loaded, writings: next, index: nextIndex, pages: nextPages };
        status(`Local test: built “${name}” (see window.__writeOut); nothing was published`, "ok");
      } else {
        const base = await gh(`/repos/${REPO}/git/commits/${head}`);
        const entries = [{ path: FILE, mode: "100644", type: "blob", content: next }, { path: FEED, mode: "100644", type: "blob", content: feed },
          nextPage ? { path: page, mode: "100644", type: "blob", content: nextPage } : { path: page, mode: "100644", type: "blob", sha: null }];
        if (nextIndex !== index) entries.push({ path: INDEX, mode: "100644", type: "blob", content: nextIndex });
        for (const [path, p] of photos) {
          status(`Uploading ${path.split("/").pop()}…`);
          for (const [file, b64] of [[path, p.b64], [path.replace(/\.jpg$/, ".webp"), p.webpB64]]) {
            if (!b64) continue;
            const blob = await gh(`/repos/${REPO}/git/blobs`, { method: "POST", body: { content: b64, encoding: "base64" } });
            entries.push({ path: file, mode: "100644", type: "blob", sha: blob.sha });
          }
        }
        status("Publishing…");
        const tree = await gh(`/repos/${REPO}/git/trees`, { method: "POST", body: { base_tree: base.tree.sha, tree: entries } });
        const commit = await gh(`/repos/${REPO}/git/commits`, { method: "POST", body: { message, tree: tree.sha, parents: [head] } });
        await gh(`/repos/${REPO}/git/refs/heads/${BRANCH}`, { method: "PATCH", body: { sha: commit.sha, force: false } });
        loaded = { head: commit.sha, writings: next, thinking, index: nextIndex, pages: nextPages };
        status(mode === "archive" ? `Taken down · live in about a minute ·` : `Published · live in about a minute ·`, "ok", { href: commit.html_url, text: commit.sha.slice(0, 7) });
      }
      for (const [path, p] of photos) { shown.set(path, p); pending.delete(path); }  // published: from now on they come from the site
      try { localStorage.removeItem("write-draft:" + (isNew ? "new" : post.id)); } catch (e) { /* fine */ }
      posts = P.entries(loaded.writings).map((e) => loaded.pages[e.id] ? P.readPiece(loaded.pages[e.id], e.id) : P.readPiece(legacy(e.html)));
      listPosts();
      const again = posts.find((p) => p.id === post.id);
      fill(structuredClone(again || posts[0] || blank()));
    } catch (e) {
      saveDraft();
      status(e.status === 409 || e.status === 422 ? "The site changed while publishing. Reload and try again; your text is kept as a draft." : `Couldn’t publish: ${e.message}. Your text is kept as a draft.`, "bad");
    } finally { $("publish").disabled = $("archive").disabled = false; }
  }


  // ------------------------------------------------------------------ photos
  const photosIn = (html) => [...pending].filter(([path]) => html.includes(`"${path}"`));
  const toB64 = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.onerror = no; r.readAsDataURL(blob); });
  const encode = (canvas, type, q) => new Promise((ok) => canvas.toBlob(ok, type, q));

  async function addPhoto(file) {
    status("Preparing the photo…");
    let bmp;
    try { bmp = await createImageBitmap(file, { imageOrientation: "from-image" }); }
    catch (e) { return status("Couldn’t read that photo. Try a JPEG or PNG.", "bad"); }
    const scale = Math.min(1, 1600 / bmp.width), w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    canvas.getContext("2d").drawImage(bmp, 0, 0, w, h);
    const jpg = await encode(canvas, "image/jpeg", 0.84);
    let webp = await encode(canvas, "image/webp", 0.8);
    if (!webp || webp.type !== "image/webp") webp = null;  // Safari can't write WebP; the JPEG alone is fine
    const alt = (prompt("Describe the photo for someone who can’t see it (alt text):", "") || "").trim();
    if (!alt) return status("Photo not added: it needs a description.", "bad");
    const caption = (prompt("Caption under the photo (optional):", "") || "").trim();
    const d = new Date(), stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const path = `images/writings/${stamp}-${Math.random().toString(36).slice(2, 7)}.jpg`;
    pending.set(path, { url: URL.createObjectURL(jpg), webpUrl: webp && URL.createObjectURL(webp), b64: await toB64(jpg), webpB64: webp && await toB64(webp), width: w, height: h });
    const img = `<img src="${path}" alt="Photo: ${escAttr(curl(alt))}" loading="lazy" width="${w}" height="${h}">`;
    const html = `<figure class="writing-photo"><picture>${webp ? `<source type="image/webp" srcset="${path.replace(/\.jpg$/, ".webp")}">` : ""}${img}</picture>`
      + (caption ? `\n          <figcaption>${esc(curl(caption))}</figcaption>` : "") + "</figure>";
    // Put it after the paragraph the cursor is in, or at the end
    const sel = getSelection();
    let at = sel.rangeCount && body.contains(sel.anchorNode) ? sel.anchorNode : null;
    while (at && at.parentNode !== body) at = at.parentNode;
    const block = rawBlock(html);
    if (at) at.after(block); else body.append(block);
    if (!block.nextSibling) block.after(document.createElement("p"));
    count();
    status(`Photo added (${w}×${h}); it uploads when you publish`, "ok");
  }
  $("add-photo").addEventListener("click", () => $("photo-file").click());
  $("photo-file").addEventListener("change", (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) addPhoto(f); });

  // ------------------------------------------------------------------ wiring
  body.addEventListener("input", () => { count(); clearTimeout(body.t); body.t = setTimeout(saveDraft, 800); });
  for (const id of ["title", "written", "written-note", "posted"]) $(id).addEventListener("input", () => { clearTimeout(body.t); body.t = setTimeout(saveDraft, 800); });
  $("title").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); body.focus(); } });
  $("title").addEventListener("paste", (e) => { e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData.getData("text/plain") || "").replace(/\s+/g, " ")); });
  body.addEventListener("paste", (e) => {  // paste as plain paragraphs: nothing from elsewhere's formatting comes along
    e.preventDefault();
    const paras = (e.clipboardData.getData("text/plain") || "").replace(/\r/g, "").split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean);
    paras.forEach((p, i) => { if (i) document.execCommand("insertParagraph"); document.execCommand("insertText", false, p); });
  });
  body.addEventListener("drop", (e) => e.preventDefault());  // no dragging in images or HTML

  // The floating format bar
  const tools = $("tools");
  document.addEventListener("selectionchange", () => {
    const s = getSelection();
    if (!s.rangeCount || s.isCollapsed || !body.contains(s.anchorNode)) { tools.hidden = true; return; }
    const r = s.getRangeAt(0).getBoundingClientRect(), page = document.querySelector(".write-page").getBoundingClientRect();
    tools.hidden = false;
    tools.style.left = Math.max(0, r.left - page.left + r.width / 2 - tools.offsetWidth / 2) + "px";
    tools.style.top = r.top - page.top - tools.offsetHeight - 8 + "px";
  });
  for (const b of tools.querySelectorAll("button")) {
    b.addEventListener("mousedown", (e) => e.preventDefault());  // keep the selection
    b.addEventListener("click", () => {
      const cmd = b.dataset.cmd;
      if (cmd === "link") {
        const url = safeHref(prompt("Link to (https://… or a page on this site):", "https://") || "");
        if (url && url !== "https://") document.execCommand("createLink", false, url);
      } else document.execCommand(cmd);
      saveDraft();
    });
  }

  $("new-post").addEventListener("click", () => {
    if (dirty() && !confirm("Start a new post? Your changes here stay saved as a draft.")) return;
    saveDraft();
    fill(blank());
    $("title").focus();
  });
  $("publish").addEventListener("click", () => publish("publish"));
  $("archive").addEventListener("click", () => { if (confirm("Take this post off the site? It’s kept in writings.html as a “Saved for later” comment, so it can come back.")) publish("archive"); });
  $("draft-restore").addEventListener("click", () => {
    try { const d = JSON.parse(localStorage.getItem(draftKey())); const keep = saved; fill({ ...d, id: current.id, updated: current.updated, comments: current.comments }); saved = keep; } catch (e) { /* nothing to restore */ }
    $("draft-note").hidden = true;
  });
  $("draft-discard").addEventListener("click", () => { try { localStorage.removeItem(draftKey()); } catch (e) { /* fine */ } $("draft-note").hidden = true; });
  addEventListener("beforeunload", (e) => { if (dirty() || pending.size && photosIn(serialize(collect())).length) { saveDraft(); e.preventDefault(); } });

  async function signIn(t, remember) {
    token = t;
    $("gate-error").textContent = "";
    try {
      if (!local) {
        const repo = await gh(`/repos/${REPO}`);
        if (!repo.permissions || !repo.permissions.push) throw Object.assign(new Error("that token can’t write to the site"), { status: 403 });
      }
      if (remember !== undefined) store.set(t, remember);
      $("gate").hidden = true; $("desk").hidden = false; $("actions").hidden = false;
      await load();
    } catch (e) {
      token = ""; store.clear();
      $("gate").hidden = false; $("desk").hidden = true; $("actions").hidden = true;
      $("gate-error").textContent = e.status === 401 ? "That token wasn’t accepted." : e.status === 404 || e.status === 403 ? "That token can’t write to the site’s repository." : `Couldn’t sign in: ${e.message}`;
      status("");
    }
  }
  $("sign-in").addEventListener("click", () => { const t = $("token").value.trim(); $("token").value = ""; if (t) signIn(t, $("remember").checked); });
  $("token").addEventListener("keydown", (e) => { if (e.key === "Enter") $("sign-in").click(); });
  $("sign-out").addEventListener("click", () => { store.clear(); token = ""; location.reload(); });

  if (local) signIn("local");
  else { const t = store.get(); if (t) signIn(t); }
})();
