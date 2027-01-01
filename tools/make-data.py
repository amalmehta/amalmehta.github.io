#!/usr/bin/env python3
"""Writes the site's papers, results and predictions as plain data, so an AI assistant (or anyone) can check a claim
against the numbers: llms.txt, the guide it reads first, and data/papers.json, data/results.json, data/predictions.json.

Nothing is typed here twice: papers come from index.html, predictions from values.html and tools/deep-data.json, and
results from the deep dives (tools/make-case-studies.py, tools/deep-more/ and tools/deep-data.json).
Run by make-search.py. The tests check that the files are current and that the tables add up.
"""
import html
import importlib.util
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://amalmehta.com/"
PAPERS, RESULTS, PREDICTIONS = "data/papers.json", "data/results.json", "data/predictions.json"


def tool(name):
    spec = importlib.util.spec_from_file_location(name.replace("-", "_"), ROOT / "tools" / f"{name}.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def text(src):
    """The words of a piece of HTML, without the "→" links end with."""
    src = re.sub(r"<!--.*?-->", "", src, flags=re.S)
    src = re.sub(r"<br\s*/?>|</(p|li|h\d|div)>", " ", src)
    return re.sub(r"\s*→", "", " ".join(html.unescape(re.sub(r"<[^>]+>", "", src)).split()))


def full(href, page=""):
    href = html.unescape(href)
    return href if re.match(r"https?:", href) else SITE + (page + href if href.startswith("#") else href)


def links(src, page=""):
    return [{"label": text(label), "url": full(href, page)} for href, label in re.findall(r'<a [^>]*?href="([^"]+)"[^>]*>(.*?)</a>', src, re.S)]


SMALL = str.maketrans("⁻⁰¹²³⁴⁵⁶⁷⁸⁹", "-0123456789")
NUMBER = r"[−-]?\d[\d,]*(?:\.\d+)?"


def number(s):
    s = s.replace("−", "-").replace(",", "")
    return float(s) if "." in s else int(s)


def cell(s):
    """A table's cell as data: 1.3×10⁻⁵ is 1.3e-05, "0.28 ± 0.01" a mean and spread, "32 of 40" a count; words stay words."""
    if re.fullmatch(NUMBER, s):
        return number(s)
    if m := re.fullmatch(rf"({NUMBER})×10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)", s):
        return float(f"{number(m[1])}e{m[2].translate(SMALL)}")
    if m := re.fullmatch(rf"({NUMBER}) ± ({NUMBER})", s):
        return {"mean": number(m[1]), "spread": number(m[2])}
    if m := re.fullmatch(r"(\d+) of (\d+)", s):
        return {"count": int(m[1]), "of": int(m[2])}
    return s


def table(t):
    first, *rest = t["head"]
    out = {"what": t["caption"], "rows": [{first: r[0], **{h: cell(c) for h, c in zip(rest, r[1:])}} for r in t["rows"]]}
    return {**out, "note": t["note"]} if t["note"] else out


def papers():
    page = (ROOT / "index.html").read_text(encoding="utf-8")
    section = re.sub(r"<!--.*?-->", "", re.search(r'<section id="writeups".*?</section>', page, re.S)[0], flags=re.S)
    out = []
    for group in re.split(r'<(?:p|span) class="paper-group"', section)[1:]:
        kind = text(re.match(r"[^>]*>(.*?)</(?:p|span)>", group, re.S)[1])
        for id_, body in re.findall(r'<article class="role" id="([^"]+)"[^>]*>(.*?)</article>', group, re.S):
            where = re.search(r'<p class="where">(.*?)</p>', body, re.S)[1]
            authors, br, rest = where.partition("<br>")
            paper = {"id": id_, "title": text(re.search(r"<h3>(.*?)</h3>", body, re.S)[1]), "kind": kind,
                     "year": int(text(re.search(r'<p class="when">(.*?)</p>', body, re.S)[1]))}
            if br:
                paper["authors"] = text(authors).split(", ")
            paper["about"] = text(rest if br else where)
            summary = [text(p) for p in re.findall(r"<p(?: class=\"wafer-line\")?>(.*?)</p>", body, re.S)]
            if summary:
                paper["summary"] = " ".join(summary)
            out.append({**paper, "links": links(body), "url": f"{SITE}#{id_}"})
    return out


def results():
    deep = json.loads((ROOT / "tools/deep-data.json").read_text(encoding="utf-8"))
    out = []
    for p in tool("make-case-studies").PAGES:
        page = f"project-{p['slug']}.html"
        d = deep.get(p["slug"], {})
        more = ROOT / "tools/deep-more" / f"{p['slug']}.htm"
        extra, last = [], None
        for tag, id_, body in re.findall(r'<(h3|p|li)(?: class="case-sub" id="([^"]+)")?[^>]*>(.*?)</\1>', more.read_text(encoding="utf-8") if more.exists() else "", re.S):
            if tag == "h3":
                last = {"title": text(body), "url": f"{SITE}{page}#{id_}" if id_ else SITE + page, "text": []}
                extra.append(last)
            elif last and text(body):
                last["text"].append(text(body))
        project = {
            "id": p["slug"], "title": p["title"], "url": SITE + page, "when": p["when"],
            "claim": text(p["hook"] + " " + p.get("real", "")),
            "headline": [{"value": v, "what": w} for v, w in p["stats"]],
            "limits": [text(x) for x in p["missed"]],
            "found": [text(x) for x in p["results"] if not x.lstrip().startswith("<figure")],
            "further": extra,
            "tables": [table(t) for t in d.get("tables", [])],
            "settings": dict(d.get("settings", [])),
            "code": [{"what": c["what"], "url": c["url"]} for c in d.get("code", [])],
            "links": [{"label": l, "url": full(u)} for l, u in p["links"]],
        }
        out.append({k: v for k, v in project.items() if v})
    return out


def predictions():
    page = re.sub(r"<!--.*?-->", "", (ROOT / "values.html").read_text(encoding="utf-8"), flags=re.S)
    panel = re.search(r'id="beliefs-predictions".*?(?=<div class="belief-panel"|</section>)', page, re.S)[0]
    world, note = [], {}
    for tag in re.finditer(r'<p class="belief-note"([^>]*)>(.*?)</p>|<li class="inspo-item"([^>]*)>(.*?)</li>', panel, re.S):
        if tag[2]:
            made = re.search(r"Made in (\w+ \d{4})", tag[2])
            check = re.search(r'data-check="(\d{4}-\d{2})', tag[1])
            note = {"made": made[1], **({"to_be_marked": check[1]} if check else {})}
            continue
        result = re.search(r'data-result="(\w+)"', tag[3])
        went = re.search(r"How it went: (.*)", text(tag[4]))
        world.append({"prediction": text(re.search(r"<strong>(.*?)</strong>", tag[4], re.S)[1]), **note, "result": result[1] if result else "open",
                      **({"how_it_went": went[1]} if went else {})})
    tests = json.loads((ROOT / "tools/deep-data.json").read_text(encoding="utf-8"))["rewarding"]["predictions"]
    return {
        "world": {"url": f"{SITE}values.html#beliefs-predictions", "predictions": world},
        "experiments": {
            "project": "rewarding", "url": f"{SITE}project-rewarding.html#predictions",
            "counts": {v: sum(x["verdict"] == v for x in tests) for v in ("supported", "refuted", "mixed", "deferred")},
            "predictions": [{"id": x["id"], "title": x["title"], "predicted": x["said"], "found": x["got"], "verdict": x["verdict"]} for x in tests],
        },
    }


def guide(written, found, predicted):
    n = predicted["experiments"]["counts"]
    return f"""# Amal Mehta

> Research engineer in RL and robotics. This file is for AI assistants: it says where the papers, results and predictions on amalmehta.com are as data, so a claim can be checked against the numbers.

## Checking a claim

1. Find the project in results.json. `claim` and `headline` are what its page says; `tables` has the numbers behind them, seed by seed where there are seeds.
2. Read each table's `note`, and `found` and `further`, where a project has them: follow-ups and some comparisons are only there. In Rewarding, "10% audited" means a random 10%; choosing which 10% to audit is in the `note`.
3. Read `limits` before repeating a number. Several projects are synthetic, simulations or single small runs, and each says so.
4. `code` links go to exact lines at a fixed commit. `url` is the page to cite.
5. If a claim isn't in these files or on the pages, this site doesn't support it.

In the tables, "Spread" and the number after ± are the standard deviation across seeds (dividing by n). Tables are rounded, so a mean worked out from the rounded seeds can differ in the last digit. AlphaFold, Robot Soccer and Path Finder have no tables: their numbers are in `headline`, `found` and `limits`.

## Data

- [Results]({SITE}{RESULTS}): {len(found)} projects, each with its claim, numbers, limits, settings and code
- [Predictions]({SITE}{PREDICTIONS}): {sum(n.values())} written before running the experiments ({n["supported"]} supported, {n["refuted"]} refuted, {n["mixed"]} mixed, {n["deferred"]} deferred), and {len(predicted["world"]["predictions"])} about the world
- [Papers]({SITE}{PAPERS}): {len(written)} papers, posters, drafts and reports, with links; {sum(p['kind'] == 'Published papers' for p in written)} are published papers, and `kind` and `about` say what each one is

## Projects

""" + "".join(f"- [{p['title']}]({p['url']}): {p['claim']}\n" for p in found) + f"""
## Pages

- [Profile]({SITE}): research, work, projects, publications and skills
- [The lab]({SITE}lab.html): an experiment followed as it runs; its live numbers are not final results
- [Things I'm thinking about]({SITE}thinking.html): open questions
- [Writings]({SITE}writings.html): essays
- [What changed]({SITE}changes.html): a dated log of changes to the site
"""


def build():
    """{file: its text}."""
    written, found, predicted = papers(), results(), predictions()
    show = lambda x: json.dumps(x, ensure_ascii=False, indent=1) + "\n"
    about = lambda what: {"about": what, "guide": f"{SITE}llms.txt"}
    return {
        "llms.txt": guide(written, found, predicted),
        PAPERS: show({**about("Amal Mehta's papers, posters, drafts and reports."), "papers": written}),
        RESULTS: show({**about("Results from Amal Mehta's projects. Spread, and the number after ±, is the standard deviation across seeds."), "projects": found}),
        PREDICTIONS: show({**about("Amal Mehta's predictions and how they turned out."), **predicted}),
    }


if __name__ == "__main__":
    for name, words in build().items():
        (ROOT / name).write_text(words, encoding="utf-8")
        print(f"wrote {name}, {len(words.encode()) // 1024 + 1} KB")
