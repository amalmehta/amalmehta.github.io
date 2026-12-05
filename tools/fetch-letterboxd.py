#!/usr/bin/env python3
"""Copies my latest Letterboxd diary entries into data/letterboxd.json, for the "Recently watched" row under
Interests → Movies and shows (letterboxd.js). Letterboxd's public RSS feed can't be read from the browser, so the
Letterboxd workflow runs this once a day and commits the file when it changes. Standard library only.

The username lives in data/letterboxd.json ("user"); with none set it does nothing.
Run from the repo root: python3 tools/fetch-letterboxd.py
"""
import json, pathlib, re, sys, urllib.request
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "data/letterboxd.json"
KEEP = 4
NS = {"lb": "https://letterboxd.com"}


def main():
    data = json.loads(DATA.read_text(encoding="utf-8")) if DATA.exists() else {"user": "", "films": []}
    user = data.get("user", "").strip()
    if not user:
        print("no Letterboxd username in data/letterboxd.json; nothing to do")
        return
    req = urllib.request.Request(f"https://letterboxd.com/{user}/rss/", headers={"User-Agent": "amalmehta.com letterboxd sync"})
    with urllib.request.urlopen(req, timeout=30) as r:
        root = ET.fromstring(r.read())
    films = []
    for item in root.iter("item"):
        title = item.findtext("lb:filmTitle", namespaces=NS)
        if not title:  # lists and other non-diary items
            continue
        rating = item.findtext("lb:memberRating", namespaces=NS)
        text = re.sub(r"<[^>]+>", " ", item.findtext("description") or "")
        has_review = len(re.sub(r"\s+", " ", text).replace("Watched on", "").strip()) > 40
        films.append({
            "title": title,
            "year": item.findtext("lb:filmYear", namespaces=NS) or "",
            "rating": float(rating) if rating else None,
            "watched": item.findtext("lb:watchedDate", namespaces=NS) or "",
            "url": item.findtext("link") or f"https://letterboxd.com/{user}/",
            "review": has_review,
        })
        if len(films) == KEEP:
            break
    new = {"user": user, "films": films}
    if new != data:
        DATA.write_text(json.dumps(new, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"wrote {len(films)} films to data/letterboxd.json")
    else:
        print("no change")


if __name__ == "__main__":
    sys.exit(main())
