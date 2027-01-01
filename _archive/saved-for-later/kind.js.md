# Saved for later: kind.js

## Cut 2026-12-31: New to RL? and Thanks for reading, at the end of each deep dive

```js
// Deep dives, three touches:
//  1. At the end, by the question behind it, RL and BCI deep dives say where to begin if the field is new to you: "New to RL? Start with
//     A path into RL and BCI →", linking to that reading list on Interests.
//  2. The page ends the way the writings do: "Thanks for reading." and a reply link with the subject filled in
//     ("Re: <the deep dive>"); reply.js then writes the thanks in and folds the paper plane, as on a piece.
//  3. Parts of the page: under the title, a folded "On this page" with the page's parts (In 90 seconds · The question ·
//     … · Results), so someone short on time can go straight to the part they want. Listen, Read later and Share
//     sit in it too (listen.js, readlater.js, kindly.js). (From 2026-12-22 to 2026-12-30 the parts were an open line.)
// Without JavaScript none of these show. Loaded by nav.js.
(() => {
  const main = document.querySelector("main.case");
  if (!main) return;
  const page = location.pathname.split("/").pop().replace(/\.html$/, "");
  const FIELD = {
    "project-alphago": "RL", "project-drone": "RL", "project-post-training": "RL", "project-rewarding": "RL",
    "project-robot-soccer": "RL", "project-bci": "BCI", "project-neuro-falcon": "BCI",
  };
  const head = main.querySelector(".page-head");
  const field = FIELD[page];
  if (head && field) {
    const p = document.createElement("p");
    p.className = "case-start";
    const a = document.createElement("a");
    a.href = "interests.html#path";
    a.textContent = "A path into RL and BCI →";
    p.append(`New to ${field}? Start with `, a);
    const behind = main.querySelector(".case-behind"), end = main.querySelector(".case-nav");
    behind ? behind.after(p) : end ? end.before(p) : main.append(p);
  }

  // 3. On this page
  const slug = t => t.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");  // as anchors.js
  const parts = [...main.querySelectorAll("section.case-part")].map(part => {
    const h = part.querySelector("h2");
    if (!h) return null;
    const c = h.cloneNode(true);
    c.querySelectorAll(".anchor, [aria-hidden='true']").forEach(n => n.remove());
    const name = c.textContent.replace(/\s+/g, " ").trim();
    if (!part.id) { const id = slug(name); if (id && !document.getElementById(id)) part.id = id; }
    return part.id && name ? { id: part.id, name } : null;
  }).filter(Boolean);
  const fold = head?.querySelector("details.case-parts");
  if (fold && parts.length > 2) {
    const line = document.createElement("nav");
    line.setAttribute("aria-label", "Parts of this page");
    parts.forEach(({ id, name }, n) => {
      if (n) line.append(" · ");
      const a = document.createElement("a");
      a.className = "quiet-link";
      a.href = `#${id}`;
      a.textContent = name;
      line.append(a);
    });
    fold.querySelector("summary").after(line);
    fold.hidden = false;
  }

  const title = head?.querySelector("h1")?.textContent.trim();
  const mail = document.querySelector(".footer a.email[data-u][data-d]");
  const nav = main.querySelector(".case-nav");
  if (!title || !mail) return;
  const p = document.createElement("p");
  p.className = "reply";
  const thanks = document.createElement("span");
  thanks.className = "thanks";
  thanks.textContent = "Thanks for reading.";
  const a = document.createElement("a");
  a.className = "email";
  a.href = `mailto:${mail.dataset.u}@${mail.dataset.d}?subject=${encodeURIComponent("Re: " + title)}`;
  a.textContent = "Questions welcome by email; I read every one →";
  p.append(thanks, document.createElement("br"), a);
  nav ? nav.before(p) : main.append(p);
  const s = document.createElement("script");
  s.src = new URL("reply.js", document.currentScript.src).href;
  document.head.append(s);
})();
```

## Cut 2026-12-31: the email line that ended each deep dive

```js
// Deep dives, two touches:
//  1. After the question behind it, a reply link with the subject filled in ("Re: <the deep dive>"); reply.js folds
//     the paper plane beside it, as on a piece. Then the next project's card (nextcase.js), and that's the end.
//  2. Parts of the page: under the title, a folded "On this page" with the page's parts (In 90 seconds · The question ·
//     … · Results), so someone short on time can go straight to the part they want. Listen, Read later and Share
//     sit in it too (listen.js, readlater.js, kindly.js). (From 2026-12-22 to 2026-12-30 the parts were an open line.)
  const title = head?.querySelector("h1")?.textContent.trim();
  const mail = document.querySelector(".footer a.email[data-u][data-d]");
  const nav = main.querySelector(".case-nav");
  if (!title || !mail) return;
  const p = document.createElement("p");
  p.className = "reply";
  const a = document.createElement("a");
  a.className = "email";
  a.href = `mailto:${mail.dataset.u}@${mail.dataset.d}?subject=${encodeURIComponent("Re: " + title)}`;
  a.textContent = "Questions welcome by email; I read every one →";
  p.append(a);
  nav ? nav.before(p) : main.append(p);
  const s = document.createElement("script");
  s.src = new URL("reply.js", document.currentScript.src).href;
  document.head.append(s);
```
