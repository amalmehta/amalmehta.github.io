#!/usr/bin/env python3
"""Rewind (What changed, rewind.js): the beliefs, predictions and projects as the site listed them on each day it changed.

Reads values.html and index.html as they stood at the end of each day in the git history (Bay Area days), then as they are
now, and writes rewind.json: `days`, the days any of the lists changed, and `items`, each with the days it was listed.
Beliefs and predictions keep the words of the day, including ones since taken down (`now` is false). Projects are only
ones still on the site, and only by name, since older descriptions had claims that were later corrected.
Run by make-changes.py. A test checks that the last day matches the pages.
"""
import json
import os
import subprocess
import time
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "rewind.json"
VOID = set("area base br col embed hr img input link meta source track wbr".split())
LISTS = {"beliefs-current": "belief", "beliefs-predictions": "prediction", "beliefs-outdated": "letgo"}
PROJECTS = {"featured", "more-projects", "apps", "projects", "products"}  # the last two are the sections' names in October 2026
RENAMED = {"Post Training Lab": "Post-Training Lab"}  # the name then: the name now
REWORDED = {"The best robot models will come from teams that build their own hardware, because the body shapes what can be learned."}
MERGED = {"Top-tier raw intelligence is needed to be successful.": "You need top-tier raw intelligence to succeed."}  # one belief, said twice


class Tree(HTMLParser):
    def __init__(self, page):
        super().__init__(convert_charrefs=True)
        self.root = dict(tag="", at={}, kids=[])
        self.open = [self.root]
        self.feed(page)

    def handle_starttag(self, tag, at):
        node = dict(tag=tag, at=dict(at), kids=[])
        self.open[-1]["kids"].append(node)
        if tag not in VOID:
            self.open.append(node)

    def handle_startendtag(self, tag, at):
        self.open[-1]["kids"].append(dict(tag=tag, at=dict(at), kids=[]))

    def handle_endtag(self, tag):
        for i in range(len(self.open) - 1, 0, -1):
            if self.open[i]["tag"] == tag:
                del self.open[i:]
                return

    def handle_data(self, data):
        self.open[-1]["kids"].append(data)


def walk(node):
    """Every element that shows: hidden ones, and what's in them, are left out."""
    for kid in node["kids"]:
        if isinstance(kid, dict) and "hidden" not in kid["at"]:
            yield kid
            yield from walk(kid)


def words(node):
    if isinstance(node, str):
        return node
    if node["tag"] in ("svg", "button", "a") or "hidden" in node["at"]:
        return ""
    return "".join(map(words, node["kids"]))


def clean(node):
    return " ".join(words(node).split())


def listed(values, index):
    """What the two pages list, in order: [(kind, text, link)]."""
    out = []
    section = next((n for n in walk(Tree(values).root) if n["at"].get("id") == "beliefs"), None)
    for panel in section["kids"] if section else []:
        kind = isinstance(panel, dict) and LISTS.get(panel["at"].get("id"))
        for li in walk(panel) if kind else []:
            if li["tag"] == "li" and "inspo-item" in li["at"].get("class", ""):
                text = clean(next((n for n in walk(li) if n["tag"] == "strong"), li))
                out.append((kind, MERGED.get(text, text), None))
    for section in walk(Tree(index).root):
        if section["tag"] == "section" and section["at"].get("id") in PROJECTS:
            for card in walk(section):
                if card["tag"] in ("article", "li"):
                    title = next((n for n in walk(card) if n["tag"] == "h3"), None)
                    if title and clean(title):
                        name = clean(title)
                        out.append(("project", RENAMED.get(name, name), card["at"].get("id")))
    return out


def git(*args):
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, env={**os.environ, "TZ": "America/Los_Angeles"})


def history():
    """[(day, list)], oldest first: each day's last version, then the pages as they are now."""
    last = {}
    log = git("log", "--first-parent", "--reverse", "--date=format-local:%Y-%m-%d", "--format=%H %cd", "--", "values.html", "index.html").stdout
    for line in log.splitlines():
        commit, day = line.split()
        last[day] = commit
    page = lambda commit, name: git("show", f"{commit}:{name}").stdout
    days = [(day, listed(page(c, "values.html"), page(c, "index.html"))) for day, c in sorted(last.items())]
    os.environ["TZ"] = "America/Los_Angeles"
    time.tzset()
    now = (time.strftime("%Y-%m-%d"), listed((ROOT / "values.html").read_text(encoding="utf-8"), (ROOT / "index.html").read_text(encoding="utf-8")))
    if days and (days[-1][1] == now[1] or days[-1][0] >= now[0]):
        return days[:-1] + [(days[-1][0], now[1])]
    return days + [now]


def build(days):
    today = {(kind, text): link for kind, text, link in days[-1][1]}
    stops, items, before = [], {}, None
    for day, all_of_it in days:
        shown = [x for x in dict.fromkeys((k, t) for k, t, _ in all_of_it) if x[0] != "project" or x in today]
        if set(shown) != before:
            stops.append(day)
            before = set(shown)
            for x in shown:
                items.setdefault(x, []).append(len(stops) - 1)
    out = []
    for kind in ("belief", "prediction", "letgo", "project"):
        order = [x for x in dict.fromkeys(list(today) + list(items)) if x[0] == kind and x in items]
        for x in order:
            item = dict(kind=kind, text=x[1], on=items[x])
            if kind == "project":
                item["link"] = f"index.html#{today[x]}"
            else:
                item["now"] = x in today
                if x[1] in REWORDED:
                    item["reworded"] = True
            out.append(item)
    return dict(days=stops, items=out)


def text(data):
    return ('{\n "days": ' + json.dumps(data["days"]) + ',\n "items": [\n  '
            + ",\n  ".join(json.dumps(i, ensure_ascii=False) for i in data["items"]) + "\n ]\n}\n")


def main():
    if git("rev-parse", "--is-shallow-repository").stdout.strip() != "false":
        raise SystemExit("Rewind needs the full git history: git fetch --unshallow")
    data = build(history())
    OUT.write_text(text(data), encoding="utf-8")
    print(f"wrote {len(data['days'])} days and {len(data['items'])} items to {OUT.name}")


if __name__ == "__main__":
    main()
