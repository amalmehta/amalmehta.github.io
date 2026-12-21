#!/usr/bin/env python3
"""Builds feed.xml, an RSS feed of Things I'm thinking about (thinking.html), the pieces on Writings (writings.html),
each linking to its own page (writing-<id>.html), and new work on the profile: a Featured card, a More projects
entry or a paper in Publications & reports becomes an item once it carries data-added="YYYY-MM-DD" (the day it
went up on the site). Entries without one, the ones from before the feed carried new work, stay out. Each entry
in The lab (lab.html) is an item too, titled "From the lab: ...", linking to its spot on the lab page.

Run from the repo root after adding or editing a thought or a piece: python3 tools/make-feed.py
The tests fail if feed.xml no longer matches the page.
"""
import datetime, email.utils, html, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://amalmehta.com/"


def text(fragment):
    fragment = re.sub(r"<button[^>]*\bhidden\b[^>]*>.*?</button>", "", fragment, flags=re.S)  # a hidden extra repeats its words
    return html.unescape(re.sub(r"<[^>]+>", "", fragment)).strip()


def item(page, id_, body, link=None):
    title = text(re.search(r"<h2>(.*?)</h2>", body, flags=re.S).group(1))
    para = re.search(r"<p>(.*?)</p>", body, flags=re.S)
    summary = text(para.group(1)) if para else title  # a question added before its paragraph is written
    day = datetime.date.fromisoformat(re.findall(r'<time datetime="(\d{4}-\d{2}-\d{2})">', body)[-1])  # a piece's posted day
    when = email.utils.format_datetime(datetime.datetime(day.year, day.month, day.day, 12, tzinfo=datetime.timezone.utc))
    guid = f"{SITE}{page}#{id_}"  # a piece keeps the address it first had in readers, even with its own page now
    return (f"    <item>\n      <title>{html.escape(title)}</title>\n      <link>{link or guid}</link>\n"
            f"      <guid>{guid}</guid>\n      <pubDate>{when}</pubDate>\n"
            f"      <description>{html.escape(summary)}</description>\n    </item>\n")


NEW_WORK = re.compile(r'<(article|li) class="(project|mini|role)" id="([^"]+)" data-added="(\d{4}-\d{2}-\d{2})"[^>]*>(.*?)</\1>', re.S)


def work_item(kind, id_, added, body):
    """A new project or paper on the profile."""
    title = text(re.sub(r'<a class="try-badge[^"]*"[^>]*>.*?</a>', "", re.search(r"<h3>(.*?)</h3>", body, flags=re.S).group(1)))
    title = ("New paper: " if kind == "role" else "New project: ") + title
    para = re.search(r"<p>(.*?)</p>", body, flags=re.S) or re.search(r'<p class="where">(.*?)</p>', body, flags=re.S)
    summary = text(para.group(1)) if para else title
    day = datetime.date.fromisoformat(added)
    when = email.utils.format_datetime(datetime.datetime(day.year, day.month, day.day, 12, tzinfo=datetime.timezone.utc))
    link = f"{SITE}#{id_}"
    return (f"    <item>\n      <title>{html.escape(title)}</title>\n      <link>{link}</link>\n"
            f"      <guid>{link}</guid>\n      <pubDate>{when}</pubDate>\n"
            f"      <description>{html.escape(summary)}</description>\n    </item>\n")


def lab_item(id_, body):
    """An entry in The lab."""
    title = "From the lab: " + text(re.search(r"<h3>(.*?)</h3>", body, flags=re.S).group(1))
    para = re.search(r"<p>(.*?)</p>", body, flags=re.S)
    summary = text(para.group(1)) if para else title
    day = datetime.date.fromisoformat(re.search(r'<time datetime="(\d{4}-\d{2}-\d{2})">', body).group(1))
    when = email.utils.format_datetime(datetime.datetime(day.year, day.month, day.day, 12, tzinfo=datetime.timezone.utc))
    link = f"{SITE}lab.html#{id_}"
    return (f"    <item>\n      <title>{html.escape(title)}</title>\n      <link>{link}</link>\n"
            f"      <guid>{link}</guid>\n      <pubDate>{when}</pubDate>\n"
            f"      <description>{html.escape(summary)}</description>\n    </item>\n")


def build():
    thinking = re.sub(r"<!--.*?-->", "", (ROOT / "thinking.html").read_text(encoding="utf-8"), flags=re.S)
    writings = re.sub(r"<!--.*?-->", "", (ROOT / "writings.html").read_text(encoding="utf-8"), flags=re.S)
    items = [item("thinking.html", id_, body)
             for id_, body in re.findall(r'<li class="thought" id="([^"]+)">(.*?)</li>', thinking, flags=re.S)]
    # A piece's summary is the line under its dates on the list, and its link is its own page
    for id_, body in re.findall(r'<article class="writing" id="([^"]+)">(.*?)</article>', writings, flags=re.S):
        own = re.search(r'<h2><a href="([^":]+)">', body)
        items.append(item("writings.html", id_, re.sub(r'<p class="when[^"]*">.*?</p>', "", body, flags=re.S) + body,
                          SITE + own.group(1) if own else None))
    index = re.sub(r"<!--.*?-->", "", (ROOT / "index.html").read_text(encoding="utf-8"), flags=re.S)
    items += [work_item(kind, id_, added, body) for _, kind, id_, added, body in NEW_WORK.findall(index)]
    lab = re.sub(r"<!--.*?-->", "", (ROOT / "lab.html").read_text(encoding="utf-8"), flags=re.S)
    items += [lab_item(id_, body) for id_, body in re.findall(r'<article class="lab-entry" id="([^"]+)">(.*?)</article>', lab, flags=re.S)]
    return ('<?xml version="1.0" encoding="utf-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n  <channel>\n'
            f'    <atom:link href="{SITE}feed.xml" rel="self" type="application/rss+xml"/>\n'
            "    <title>Thinking, writing and new work · Amal Mehta</title>\n"
            f"    <link>{SITE}thinking.html</link>\n"
            "    <description>Open questions, writing and new work by Amal Mehta.</description>\n"
            "    <language>en</language>\n" + "".join(items) + "  </channel>\n</rss>\n")


if __name__ == "__main__":
    (ROOT / "feed.xml").write_text(build(), encoding="utf-8")
    print("wrote feed.xml")
