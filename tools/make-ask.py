#!/usr/bin/env python3
"""Builds ask.json, the passages Ask the site (ask.js) answers from: every paragraph, list item and caption on every
public page, word for word, with the page, the heading above it and the nearest id to land on.

Run from the repo root after editing a page, before committing: python3 tools/make-ask.py
Hidden sections and saved-for-later comments stay out. The tests check that ask.json is current.
"""
import html
import json
import pathlib
import re
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent.parent
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}
BLOCK = {"p", "li", "figcaption", "blockquote"}
HEAD = {"h1", "h2", "h3", "h4"}
AWAY = {"script", "style", "svg", "nav", "footer", "template", "button", "form", "dialog", "table", "canvas", "math", "select", "noscript", "dl"}
CONTROLS = {"needs-js", "try-buttons", "try-badge", "book-borrow", "skip-link", "fly-key", "audit-key",  # parts to press, not to read
            "flow", "refs", "links", "tags", "when", "card-when", "page-updated", "trip-nav", "nums", "book-group"}  # labels, links and citations
POINTERS = re.compile(r"^(Reading on this|Work on this|Work behind it|The question behind it|Related|Read the|The math in it|Replay|←|All )")
SHORT = 6  # words; anything shorter is a label, or one of a list, which is kept whole
# What people call a section when they ask about it, where the page itself uses another word. Never shown.
ALSO = {
    ("index.html", ""): "contact email reach message touch phone",
    ("index.html", "Research & work"): "job career employer company experience worked",
    ("index.html", "Publications & reports"): "published papers",
    ("index.html", "Earlier research"): "study studied college university degree education teach taught",
    ("index.html", "Skills"): "programming languages tools knows",
    ("index.html", "Outside work"): "fun sports hobbies free time athlete",
    ("index.html", "Open to"): "hire hiring job available relocate looking",
    ("interests.html", "Now"): "currently working right now these days lately",
    ("interests.html", "Hobbies"): "fun free time weekend enjoy",
    ("interests.html", "Books"): "read reading author novel favorite",
    ("interests.html", "Films I love"): "movies favorite cinema",
    ("interests.html", "Shows I’ve loved"): "tv series television favorite",
    ("interests.html", "Favorite artists"): "music songs singer band listen",
    ("values.html", "Inspiration"): "admire heroes role models",
    ("values.html", "Values"): "principles character",
    ("colophon.html", "Machine"): "computer laptop hardware",
    ("colophon.html", "Code"): "software editor tools programs",
    ("colophon.html", "Type"): "fonts typeface",
    ("photos.html", "Places I’ve been"): "travelled traveled visited countries trips",
    ("photos.html", "Places I’d like to go"): "travel next bucket list wish",
}


class Passages(HTMLParser):
    """Collects [id to land on, section, heading, text]. A list of short items becomes one passage, joined with dots."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.out, self.head, self.lists = [], [], {}, {}
        self.away, self.block, self.main, self.named = 0, None, False, False

    def handle_starttag(self, tag, attrs):
        if tag == "br" and self.block:
            self.block["text"] += " "
        if tag in VOID:
            return
        a = dict(attrs)
        away = "hidden" in a or a.get("aria-hidden") == "true" or tag in AWAY or bool(set((a.get("class") or "").split()) & CONTROLS)
        node = {"tag": tag, "id": a.get("id"), "away": away, "opens": None, "said": ""}
        self.main = self.main or tag == "main"
        self.away += away
        if tag in HEAD and not self.away:
            for k in [k for k in self.head if k >= tag]:
                del self.head[k]
            self.head[tag] = ["", a.get("id")]
        if tag in BLOCK and self.main and not self.away:
            if self.block:  # a paragraph in a list item ends the item's own words
                self.keep(self.block)
            node["opens"] = self.block = {"tag": tag, "text": "", "id": a.get("id") or self.near()}
        self.stack.append(node)

    def near(self):
        inner = next((self.head[k][1] for k in ("h4", "h3") if k in self.head and self.head[k][1]), None)
        around = next((n["id"] for n in reversed(self.stack) if n["id"] and n["id"] != "top"), None)
        return inner or around or (self.head.get("h2") or ["", ""])[1] or ""

    def keep(self, b):
        text = " ".join(b["text"].split())
        while (cut := re.sub(r"((?<=[.!?])\s+[^.!?]{1,60}(→|↗)|\s*(→|↗|↑)|\s*Read the post|\s*Reply by email)$", "", text)) != text:
            text = cut  # the links it ends with
        b["text"] = ""
        name = lambda k: " ".join(self.head[k][0].split()) if k in self.head else ""
        section, heading = name("h2"), name("h4") or name("h3")
        if not text or text == section or POINTERS.match(text):
            return
        if len(text.split()) >= SHORT:
            self.out.append([b["id"], section, heading if heading != text else "", text])
        elif b["tag"] == "li":
            if section not in self.lists:
                self.lists[section] = [b["id"], section, "", ""]
                self.out.append(self.lists[section])
            row = self.lists[section]
            row[3] += (" · " if row[3] else "") + text

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        while self.stack:
            node = self.stack.pop()
            if node["opens"]:
                self.block = node["opens"]
                self.keep(self.block)
                self.named = False
                self.block = next((n["opens"] for n in reversed(self.stack) if n["opens"]), None)
            if node["tag"] == "strong" and self.block and not self.away:
                self.named = self.block["text"].strip() == node["said"].strip() and node["said"].strip()[-1:].isalnum()
            self.away -= node["away"]
            if node["tag"] == "main":
                self.main = False
            if node["tag"] == tag:
                break

    def handle_data(self, data):
        if self.away:
            return
        for n in self.stack:
            if n["tag"] == "strong":
                n["said"] += data
        level = next((n["tag"] for n in reversed(self.stack) if n["tag"] in HEAD), None)
        if level and level in self.head:
            self.head[level][0] += data
        if self.block is not None:
            if self.named and data.strip():  # "Iraq" in bold, then "A road trip": a colon between them
                self.block["text"] += ": " if data.strip()[0].isupper() else ""
                self.named = False
            self.block["text"] += data


def build():
    pages, seen = [], set()
    for page in sorted(ROOT.glob("*.html")):
        src = page.read_text(encoding="utf-8")
        if '<meta name="robots" content="noindex">' in src or page.name in ("changes.html", "404.html"):
            continue
        title = html.unescape(re.search(r"<title>([^<]*)</title>", src)[1]).replace(" · Amal Mehta", "").strip()
        p = Passages()
        p.feed(re.sub(r"<!--.*?-->", "", src, flags=re.S))
        rows = []
        for id_, section, heading, text in p.out:
            if text in seen or len(text.split()) < 2 or (page.name.startswith("project-") and len(text.split(" · ")) > 3 and not heading):  # said on two pages (the first one has it), or a list of steps
                continue
            seen.add(text)
            also = (heading and ALSO.get((page.name, heading))) or ALSO.get((page.name, section), "")
            if heading == "Earlier research" and "B.A." not in text:  # those words are for the degrees line, not the labs listed above it
                also = ""
            rows.append([id_, section, heading, text] + ([also] if also else []))
        if rows:
            pages.append({"u": page.name, "t": title, "p": rows})
    return json.dumps(pages, ensure_ascii=False, separators=(",", ":")) + "\n"


if __name__ == "__main__":
    text = build()
    (ROOT / "ask.json").write_text(text, encoding="utf-8")
    print(f"wrote {sum(len(p['p']) for p in json.loads(text))} passages to ask.json")
