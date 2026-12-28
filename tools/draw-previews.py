#!/usr/bin/env python3
"""Draws the link previews (1200 x 630) for the profile and the three Featured projects: images/og.png and
images/og-project-<slug>.png. The profile's has the name, the intro as index.html has it now, and the portrait; a
project's has its title and the figure from its card (draw-cards.py). Run it again when the intro, the portrait or a
figure changes:
  python3 tools/draw-previews.py [path/to/drone_autonomy/website/data/demo.json]
"""
import concurrent.futures, importlib.util, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("draw_cards", ROOT / "tools/draw-cards.py")
cards = importlib.util.module_from_spec(spec); spec.loader.exec_module(cards)

CSS = """
body { margin: 0; width: 1200px; height: 630px; box-sizing: border-box; padding: 0 70px; display: flex; align-items: center; justify-content: space-between; color: #29241f;
  background: radial-gradient(60% 80% at 0% 35%, rgb(156 86 54 / 0.13), transparent 70%), radial-gradient(55% 85% at 100% 40%, rgb(47 93 138 / 0.14), transparent 70%), #f8f3ea; }
h1 { font: 600 88px/1.02 Newsreader; letter-spacing: -0.025em; margin: 0; }
.lede { font: 400 32px/1.38 Newsreader; margin: 30px 0 0; }
.me { font: 600 25px/1 Newsreader; margin: 0 0 26px; color: #9c5636; }
.project h1 { font-size: 56px; line-height: 1.06; }
.portrait { width: 330px; height: 330px; border-radius: 50%; object-fit: cover; background: #fff; margin-right: 10px; flex: none;
  box-shadow: 0 0 0 4px #f8f3ea, 0 0 0 8px #2f5d8a, 0 0 0 12px #f8f3ea, 0 0 0 15px rgb(156 86 54 / 0.7); }
svg { flex: none; border-radius: 14px; border: 1px solid #e9e0d1; background: #fffcf6; box-shadow: 0 14px 30px -16px rgb(60 40 20 / 0.3); }
"""


def page(body, cls=""):
    return f'<!doctype html><meta charset="utf-8"><style>{cards.fonts()}{CSS}</style><body class="{cls}">{body}'


def profile():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    lede = re.search(r'<p class="lede">(.*?)</p>', html, flags=re.S).group(1)
    lede = re.sub(r"<button.*?</button>|<[^>]+>", "", lede, flags=re.S).strip()
    return page(f'<div style="width:640px"><h1>Amal Mehta</h1><p class="lede">{lede}</p></div><img class="portrait" src="{(ROOT / "images/portrait.jpg").as_uri()}">')


def project(slug, figure):
    title = re.search(r"<h1>(.*?)</h1>", (ROOT / f"project-{slug}.html").read_text(encoding="utf-8")).group(1)
    return page(f'<div style="width:340px"><p class="me">Amal Mehta</p><h1>{title}</h1></div><svg xmlns="http://www.w3.org/2000/svg" width="690" height="431" viewBox="0 0 960 600">{figure}</svg>', "project")


def ship():  # The ship that lies: its own drawing, under its title
    svg = re.search(r'<svg class="ship-scene".*?</svg>', (ROOT / "ship.html").read_text(encoding="utf-8"), flags=re.S).group(0)
    css = "".join(re.findall(r"^\.ship-(?:night|stars|planet|shade|way|hull|light)\b.*$", (ROOT / "styles.css").read_text(encoding="utf-8"), flags=re.M))
    return page(f'<style>{css} body.ship {{ flex-direction: column; align-items: flex-start; justify-content: center; gap: 44px; }} .ship svg {{ width: 1060px; height: 307px; border: 0; background: none; --lit: #8fc49b; }}</style><div><p class="me">Amal Mehta</p><h1>The ship that lies</h1></div>{svg}', "ship")


if __name__ == "__main__":
    demo = sys.argv[1] if len(sys.argv) > 1 else ROOT.parent / "drone_autonomy/website/data/demo.json"
    jobs = {"og": profile(), "og-ship": ship(), "og-project-rewarding": project("rewarding", cards.rewarding()), "og-project-bci": project("bci", cards.bci()), "og-project-drone": project("drone", cards.drone(demo))}
    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        list(pool.map(lambda j: cards.capture(j[1], 1200, 630, 1, f"images/{j[0]}.png", "-crop", "1200x630+0+0", "+repage", "-strip"), jobs.items()))
