// Deep dives, two touches:
//  1. Under the title, RL and BCI deep dives say where to begin if the field is new to you: "New to RL? Start with
//     A path into RL and BCI →", linking to that reading list on Interests.
//  2. The page ends the way the writings do: "Thanks for reading." and a reply link with the subject filled in
//     ("Re: <the deep dive>"); reply.js then writes the thanks in and folds the paper plane, as on a piece.
// Without JavaScript the reply link goes to the contact form. Loaded by nav.js.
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
    (head.querySelector(".case-behind") || head.querySelector(".case-hook") || head.querySelector("h1"))?.after(p);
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
