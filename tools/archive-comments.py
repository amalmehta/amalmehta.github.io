"""Moves "Saved for later" comments out of the published pages into _archive/saved-for-later/.

Cut words, sections and old versions used to stay in each page as HTML comments. Every visitor downloaded
them, and View Source showed them. This moves each one into _archive/saved-for-later/<page>.md (unpublished,
since GitHub Pages skips folders that start with "_"), with where it sat, so it can come back.

Moved: comments that start with "Saved for later", "once" or "Until ". Kept in place: builder markers
(<!-- books:start … -->), notes for whoever edits the page ("New films go here…", "Back 2026-…"), anything inside
a built region (its builder owns it), and the footer's secret count, which the tests read.

Run it after a cut, then commit the page and its archive file together:
    python3 tools/archive-comments.py
"""
import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "_archive" / "saved-for-later"
COMMENT = re.compile(r"<!--(.*?)-->", re.S)
ARCHIVED = re.compile(r"\s*(Saved for later|once\b|Until )")
REGION = re.compile(r"<!-- ([a-z-]+):start.*?<!-- \1:end -->", re.S)
KEEP = ("secrets here",)  # the footer's count of hidden extras (test_footer_counts_the_secrets)
HEADER = """# Saved for later: {page}

Words, sections and old versions cut from `{page}`, newest run last. Each entry gives the nearest `id` before it,
the text just before it on the page, and the comment as it was. To bring one back, paste it in at that spot and
remove the comment marks. Moved here by `tools/archive-comments.py`.
"""


def pages():
    return sorted(ROOT.glob("*.html")) + sorted((ROOT / "write").glob("*.html"))


def plain(html):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", COMMENT.sub(" ", html))).strip()


def archive(path, today):
    src = path.read_text(encoding="utf-8")
    built = [m.span() for m in REGION.finditer(src)]
    moved, out, last = [], [], 0
    for m in COMMENT.finditer(src):
        body = m.group(1)
        if not ARCHIVED.match(body) or any(k in body for k in KEEP) or any(a < m.start() < b for a, b in built):
            continue
        start, end = m.span()
        line_start = src.rfind("\n", 0, start) + 1
        line_end = src.find("\n", end)
        line_end = len(src) if line_end == -1 else line_end
        if not src[line_start:start].strip() and not src[end:line_end].strip():  # alone on its line: take the line
            start, end = line_start, min(line_end + 1, len(src))
        before = src[:m.start()]
        ids = re.findall(r'\bid="([^"]+)"', before)
        line = before.count("\n") + 1
        moved.append((ids[-1] if ids else "top", line, plain(before)[-90:], m.group(0)))
        out.append(src[last:start])
        last = end
    if not moved:
        return 0
    out.append(src[last:])
    path.write_text("".join(out), encoding="utf-8")
    rel = path.relative_to(ROOT).as_posix()
    dest = OUT / (rel.replace("/", "__") + ".md")
    text = dest.read_text(encoding="utf-8") if dest.exists() else HEADER.format(page=rel)
    text += f"\n## Moved {today}\n"
    for anchor, line, ctx, comment in moved:
        text += f"\n### Near #{anchor} (was line {line})\n\nAfter: “…{ctx}”\n\n```html\n{comment}\n```\n"
    OUT.mkdir(parents=True, exist_ok=True)
    dest.write_text(text, encoding="utf-8")
    return len(moved)


def main():
    today = sys.argv[1] if len(sys.argv) > 1 else date.today().isoformat()
    total = 0
    for p in pages():
        n = archive(p, today)
        if n:
            print(f"{p.relative_to(ROOT)}: moved {n}")
        total += n
    print(f"moved {total} comments to {OUT.relative_to(ROOT)}/")


if __name__ == "__main__":
    main()
