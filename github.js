// Live from GitHub, two quiet lines, from GitHub's public API: my own recent pushes (public activity, its last 300
// events, so a repo's daily bot commits don't count), and my public repos for anything older than that reaches. Kept for this tab's session
// (sessionStorage "gh-repos") so moving between pages doesn't ask again for half an hour.
//  1. Profile: each "Source on GitHub →" or "Code →" link to one of my repos gets a faint "updated 2 days ago" after it.
//     Deep dives too: their "Code and write-ups on GitHub →" links. A repo the activity doesn't reach is asked for
//     my own newest commit there instead (one small request per repo, kept as "gh-commits" for half an hour).
//  2. Interests, Now: under "Building.", the repo I last pushed to, when, and what it is, from the repo's own GitHub
//     description ("Last pushed to path-finder, 3 hours ago: a travel planner that reads your taste.").
//     The site's own repo is left out; What changed covers it.
//  3. The lab: under what's running, when I last committed to its repos (the section's data-repos):
//     "Last commit 3 hours ago, in PostTrainingLab." Commit messages are left out; they're often housekeeping.
//     A small commit node (a dot on a line, like a git graph) draws itself in beside it as it arrives.
// If GitHub doesn't answer, nothing is added. Public repos only; nothing about the visitor is sent.
(() => {
  const USER = "amalmehta", SITE = "amalmehta.github.io", KEY = "gh-repos", FRESH = 30 * 60000;
  const codeLinks = [...document.querySelectorAll(`main a[href^="https://github.com/${USER}/"]`)]
    .filter(a => /GitHub|^Code/.test(a.textContent.trim()) && !a.closest(".app-meta"));
  const now = document.querySelector("#now li[data-github]");
  const lab = document.querySelector(".lab-run[data-repos]");
  if (!codeLinks.length && !now && !lab) return;
  const repos = () => {
    try {
      const kept = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if (kept && Date.now() - kept.t < FRESH) return Promise.resolve(kept.repos);
    } catch (e) { /* private mode: ask each time */ }
    const get = path => fetch(`https://api.github.com/${path}`, { headers: { Accept: "application/vnd.github+json" } }).then(r => r.ok ? r.json() : []);
    const pages = [1, 2, 3].map(n => get(`users/${USER}/events/public?per_page=100&page=${n}`));  // GitHub keeps at most 300
    return Promise.all([Promise.all(pages).then(p => p.flat()), get(`users/${USER}/repos?per_page=100&sort=pushed`)])
      .then(([events, list]) => {
        const mine = new Map();  // repo -> my newest push that the activity still shows (newest first)
        for (const e of events) {
          const name = e.type === "PushEvent" && e.repo?.name?.split("/")[1];
          if (name && !mine.has(name.toLowerCase())) mine.set(name.toLowerCase(), e.created_at);
        }
        const reach = Math.min(Date.now(), ...events.map(e => Date.parse(e.created_at)).filter(Boolean));  // how far back the activity goes
        const out = [];
        for (const r of list) {
          if (r.private || r.fork) continue;
          const key = r.name.toLowerCase(), old = Date.parse(r.pushed_at) < reach;
          const when = mine.get(key) || (old ? r.pushed_at : null);  // a recent push that isn't mine is a bot's: say nothing
          if (when) out.push([key, r.name, when, r.html_url, r.description || ""]);
        }
        out.sort((a, b) => Date.parse(b[2]) - Date.parse(a[2]));
        try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), repos: out })); } catch (e) { /* none */ }
        return out;
      })
      .catch(() => []);
  };
  const rtf = "RelativeTimeFormat" in Intl && new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const ago = iso => {
    const s = (Date.now() - Date.parse(iso)) / 1000;
    if (!rtf || !(s >= 0)) return "";
    return s < 3600 ? "just now"
      : s < 86400 ? rtf.format(-Math.round(s / 3600), "hour")
      : s < 30 * 86400 ? rtf.format(-Math.round(s / 86400), "day")
      : s < 365 * 86400 ? rtf.format(-Math.round(s / (30 * 86400)), "month")
      : rtf.format(-Math.round(s / (365 * 86400)), "year");
  };
  const what = (name, text) => {  // a repo's description, short: no leading "Name — ", up to its first ". " or ", and", lower-case start
    let d = (text || "").trim().replace(new RegExp(`^${name.replace(/[^A-Za-z0-9]/g, ".?")}\\s*(—|–|-|:)\\s*`, "i"), "");
    d = d.split(/[.;]\s|, and | — | – /)[0].replace(/[.,;]$/, "").trim();
    if (/^[A-Z][a-z]/.test(d)) d = d[0].toLowerCase() + d.slice(1);
    return d.length > 3 ? d : "";
  };
  const fresh = (a, iso) => {
    const when = ago(iso);
    if (!when) return;
    const span = document.createElement("span");
    span.className = "code-fresh";
    span.textContent = `updated ${when}`;
    span.title = new Date(iso).toLocaleString();
    a.after(" ", span);
  };
  const commit = name => {  // my newest commit in a repo: { when, msg }, or null
    let kept = {};
    try { kept = JSON.parse(sessionStorage.getItem("gh-commits") || "{}"); } catch (e) { /* none */ }
    if (kept[name] && "msg" in kept[name] && Date.now() - kept[name].t < FRESH) return Promise.resolve(kept[name].when ? kept[name] : null);
    return fetch(`https://api.github.com/repos/${USER}/${name}/commits?author=${USER}&per_page=1`, { headers: { Accept: "application/vnd.github+json" } })
      .then(r => r.ok ? r.json() : [])
      .then(c => {
        const when = Array.isArray(c) && c[0]?.commit?.committer?.date || null;
        const msg = when ? (c[0].commit.message || "").split("\n")[0].trim() : "";
        try { kept[name] = { t: Date.now(), when, msg }; sessionStorage.setItem("gh-commits", JSON.stringify(kept)); } catch (e) { /* none */ }
        return when ? { when, msg } : null;
      })
      .catch(() => null);
  };
  const newest = name => commit(name).then(c => c && c.when);  // a deep dive's repo: when I last committed there
  const deepDive = !!document.querySelector("main .case-hook");
  if (lab) {
    const names = lab.dataset.repos.split(/\s+/).filter(Boolean);
    Promise.all(names.map(n => commit(n).then(c => c && { ...c, name: n }))).then(found => {
      const last = found.filter(Boolean).sort((a, b) => Date.parse(b.when) - Date.parse(a.when))[0];
      const when = last && ago(last.when);
      if (!when) return;
      const p = document.createElement("p");
      p.className = "lab-commit";
      const link = Object.assign(document.createElement("a"), { href: `https://github.com/${USER}/${last.name}/commits`, textContent: last.name });
      const node = document.createElement("span");  // a commit node, like a git graph's, that draws itself in once
      node.className = "commit-node";
      node.setAttribute("aria-hidden", "true");
      node.innerHTML = '<svg viewBox="0 0 10 16"><path pathLength="1" d="M5 0V5.4"/><circle cx="5" cy="8" r="2.4"/><path pathLength="1" d="M5 10.6V16"/></svg>';
      p.append(node, `Last commit ${when}, in `, link, ".");
      lab.querySelector("p")?.after(p);
      requestAnimationFrame(() => p.classList.add("shown"));
    });
  }
  (codeLinks.length || now ? repos() : Promise.resolve([])).then(list => {  // the lab needs only its commits
    const by = new Map(list.map(r => [r[0], r]));
    for (const a of codeLinks) {
      const name = new URL(a.href).pathname.split("/")[2];
      const repo = name && by.get(name.toLowerCase());
      if (repo) fresh(a, repo[2]);
      else if (name && deepDive) newest(name).then(when => when && fresh(a, when));
    }
    if (!list.length) return;
    if (now) {
      const last = list.find(r => r[0] !== SITE && Date.now() - Date.parse(r[2]) < 30 * 86400000);
      if (!last) return;
      const p = document.createElement("span");
      p.className = "now-pushed";
      const link = Object.assign(document.createElement("a"), { href: last[3], textContent: last[1] });
      const about = what(last[1], last[4]);
      p.append("Last pushed to ", link, `, ${ago(last[2])}${about ? ": " + about : ""}.`);
      now.append(" ", p);
      requestAnimationFrame(() => p.classList.add("shown"));
    }
  });
})();
