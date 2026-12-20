"""Builds the question map at the top of thinking.html: every question in the middle, the work on it to the
left and the reading on it to the right, drawn from each question's own "Work on this" and "Reading on this"
links. Nothing is typed twice: add a question or a link on the page, run this, and the map follows.

    python3 tools/make-question-map.py

Each node is a link to what it names. qmap.js lights up a node's lines when it's pointed at or focused.
The tests rerun this and fail if the page has drifted (test_question_map_is_current).
"""
import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGE = ROOT / "thinking.html"
START, END = "<!-- question-map:start", "<!-- question-map:end -->"
W, TOP, LEFT_X, Q_L, Q_R, RIGHT_X, MID = 760, 56, 186, 246, 514, 574, 380
WRAP, SIDE_WRAP = 34, 23  # characters per line in a question, and in a piece of work or reading


def questions(page_text):
    text = re.sub(r"<!--.*?-->", "", page_text, flags=re.S)
    out = []
    for m in re.finditer(r'<li class="thought" id="([^"]+)">(.*?)</li>', text, re.S):
        title = html.unescape(re.sub(r"<[^>]+>", "", re.search(r"<h2>(.*?)</h2>", m.group(2), re.S).group(1))).strip()
        links = {"Work": [], "Reading": []}
        for kind, body in re.findall(r'<p class="thought-work">(Work|Reading) on this: (.*?)</p>', m.group(2), re.S):
            links[kind] += [(href, html.unescape(label)) for href, label in re.findall(r'<a href="([^"]+)">([^<]+)</a>', body)]
        out.append((m.group(1), title, links["Work"], links["Reading"]))
    return out


def wrap(text, width=WRAP):
    lines, line = [], ""
    for word in text.split():
        if line and len(line) + 1 + len(word) > width:
            lines.append(line)
            line = word
        else:
            line = f"{line} {word}".strip()
    return lines + [line]


def side(qs, which):
    """The nodes in one side column, each placed near the questions it connects to (fewer crossings)."""
    seen = {}
    for i, q in enumerate(qs):
        for href, label in q[which]:
            node = seen.setdefault(href, {"href": href, "label": label, "qs": []})
            node["qs"].append(i)
    return sorted(seen.values(), key=lambda n: (sum(n["qs"]) / len(n["qs"]), n["label"]))


def build(page_text=None):
    qs = questions(page_text if page_text is not None else PAGE.read_text(encoding="utf-8"))
    work, reading = side(qs, 2), side(qs, 3)
    q_step, s_step = 66, 38
    height = TOP + max(len(qs) * q_step, len(work) * s_step, len(reading) * s_step) + 10
    esc = lambda s: html.escape(s, quote=True)

    def spread(n, step):
        used = n * step
        first = TOP + (height - 10 - TOP - used) / 2 + step / 2
        return [round(first + i * step, 1) for i in range(n)]

    qy, wy, ry = spread(len(qs), q_step), spread(len(work), s_step), spread(len(reading), s_step)
    edges, nodes = [], []
    for col, ys, x0, x1, anchor, tag in ((work, wy, LEFT_X + 6, Q_L - 4, "end", "w"), (reading, ry, Q_R + 4, RIGHT_X - 6, "start", "r")):
        for j, (node, y) in enumerate(zip(col, ys)):
            key = f"{tag}{j}"
            for i in node["qs"]:
                y0, y1 = (y, qy[i]) if tag == "w" else (qy[i], y)  # lines run left to right
                mid = (x0 + x1) / 2
                d = f"M{x0} {y0} C{mid} {y0} {mid} {y1} {x1} {y1}"
                edges.append(f'      <path class="qe" data-a="q{i}" data-b="{key}" d="{d}"/>')
            x = LEFT_X if tag == "w" else RIGHT_X
            lines = wrap(node["label"], SIDE_WRAP)
            spans = "".join(f'<tspan x="{x}" y="{round(y - (len(lines) - 1) * 7.5 + k * 15, 1)}">{esc(line)}</tspan>' for k, line in enumerate(lines))
            nodes.append(f'      <a class="qn qn-{tag}" href="{esc(node["href"])}" data-key="{key}"><text text-anchor="{anchor}" dominant-baseline="middle">{spans}</text></a>')
    for i, (qid, title, _, _) in enumerate(qs):
        lines = wrap(title)
        first = qy[i] - (len(lines) - 1) * 9
        spans = "".join(f'<tspan x="{MID}" y="{round(first + k * 18, 1)}">{esc(line)}</tspan>' for k, line in enumerate(lines))
        nodes.append(f'      <a class="qn qn-q" href="#{esc(qid)}" data-key="q{i}"><text text-anchor="middle" dominant-baseline="middle">{spans}</text></a>')
    heads = (f'      <text class="qh" x="{LEFT_X}" y="22" text-anchor="end">Work on it</text>\n'
             f'      <text class="qh" x="{MID}" y="22" text-anchor="middle">Questions</text>\n'
             f'      <text class="qh" x="{RIGHT_X}" y="22" text-anchor="start">Reading on it</text>')
    return (f'    {START} (built by tools/make-question-map.py from the questions below; don\'t edit by hand) -->\n'
            f'    <figure class="qmap-figure" id="map">\n'
            f'      <div class="qmap-scroll">\n'
            f'    <svg class="qmap" viewBox="0 0 {W} {height}" width="{W}" height="{height}" role="group" aria-label="How the questions connect to my work and reading">\n'
            f'{heads}\n' + "\n".join(edges) + "\n" + "\n".join(nodes) + "\n"
            f'    </svg>\n'
            f'      </div>\n'
            f'      <figcaption>Each question, with the work on it and the reading on it. Point at one to trace its lines.</figcaption>\n'
            f'    </figure>\n'
            f'    {END}')


def update(page_text, section):
    start = page_text.index(START)
    end = page_text.index(END) + len(END)
    line_start = page_text.rindex("\n", 0, start) + 1
    return page_text[:line_start] + section + page_text[end:]


if __name__ == "__main__":
    text = PAGE.read_text(encoding="utf-8")
    PAGE.write_text(update(text, build(text)), encoding="utf-8")
    print("updated the question map in thinking.html")
