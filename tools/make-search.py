#!/usr/bin/env python3
"""Builds search.json, what the site search (search.js, ⌘K or /) looks through: every public page, and on each
page its sections, projects, roles, papers, math scenes, books and anything else with an id and a heading.

Run from the repo root after editing a page, before committing: python3 tools/make-search.py
Hidden sections and saved-for-later comments stay out. The tests check that search.json is current.
"""
import html, json, pathlib, re
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent.parent
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}
LABEL = {"h1", "h2", "h3", "h4", "strong"}


class Page(HTMLParser):
    """Collects (id, label, text) for each element with an id that holds a heading or a bold name, and for each
    list item with a bold name (under the nearest id above it)."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.found, self.hidden = [], [], 0
        self.title = ""
        self.in_title = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "title" and not any(n["tag"] == "svg" for n in self.stack):  # the page's own, not a drawing's
            self.in_title = True
        if tag in VOID:
            return
        hide = "hidden" in a or a.get("aria-hidden") == "true" or tag in ("script", "style", "svg", "nav", "footer", "template")
        hide = hide or bool({"try-badge", "book-borrow"} & set((a.get("class") or "").split()))  # a "Try it" button, or a book's library link, isn't part of the name
        node = {"tag": tag, "id": a.get("id"), "label": "", "text": [], "hide": hide, "lab": None}
        self.hidden += hide
        self.stack.append(node)

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if tag in VOID:
            return
        while self.stack:
            node = self.stack.pop()
            self.hidden -= node["hide"]
            text = " ".join("".join(node["text"]).split())
            if self.stack:
                self.stack[-1]["text"].append(" " + text + " ")
                lab = text if node["tag"] in LABEL else node["label"]  # a name deeper down (a book's title) counts too
                if lab and not self.stack[-1]["label"]:
                    self.stack[-1]["label"] = lab
            if node["label"] and not node["hide"] and not self.hidden:
                if node["id"]:
                    self.found.append((node["id"], node["label"], text))
                elif node["tag"] in ("li", "article"):  # a paper, a book, a note: found under the nearest id above it
                    up = next((n["id"] for n in reversed(self.stack) if n["id"]), None)
                    if up:
                        self.found.append((up, node["label"], text))
            if node["tag"] == tag:
                break

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.stack and not self.hidden:
            self.stack[-1]["text"].append(data)


def clip(s, n):
    return s if len(s) <= n else s[: n - 1].rsplit(" ", 1)[0] + "…"


def build():
    items = []
    for page in sorted(ROOT.glob("*.html")):
        src = page.read_text(encoding="utf-8")
        if '<meta name="robots" content="noindex">' in src or page.name == "changes.html":  # the change log would drown real hits
            continue
        src = re.sub(r"<!--.*?-->", "", src, flags=re.S)
        p = Page()
        p.feed(src)
        title = html.unescape(p.title).replace(" · Amal Mehta", "").strip() or "Amal Mehta"
        desc = re.search(r'<meta name="description" content="([^"]*)"', src)
        items.append({"t": title, "u": page.name, "p": "", "x": clip(html.unescape(desc.group(1)) if desc else "", 140)})
        seen = set()
        for id_, label, text in p.found:
            if label in seen or label == title:
                continue
            seen.add(label)
            rest = text[len(label):].strip() if text.startswith(label) else text
            url = page.name if id_ == "top" else f"{page.name}#{id_}"
            items.append({"t": clip(label, 90), "u": url, "p": title, "x": clip(rest, 140)})
    return json.dumps(items, ensure_ascii=False, separators=(",", ":")) + "\n"


if __name__ == "__main__":
    text = build()
    (ROOT / "search.json").write_text(text, encoding="utf-8")
    print(f"wrote {len(json.loads(text))} entries to search.json")
    import subprocess, sys
    subprocess.run([sys.executable, str(ROOT / "tools/make-ask.py")], check=True)  # and what Ask the site answers from
    subprocess.run([sys.executable, str(ROOT / "tools/make-data.py")], check=True)  # and llms.txt and the data for AI agents
