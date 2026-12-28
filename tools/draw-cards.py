#!/usr/bin/env python3
"""Draws the three Featured cards' pictures: one figure each, on the site's paper, from the projects' real results.

  unverifiable-rewards  the share of programs passing the tests against the share truly right, every 50 GRPO steps
                        (tools/deep-data.json, rewarding.hear.visible)
  bci-projects          R² on each of the 19 held-out days, mine against the linear decoder, both re-centered with
                        no new labels (the numbers bci-demo.js replays)
  drone-autonomy        one recorded flight across a 14 x 8 m room, from above: the fourth in the demo's
                        demo.json, a slightly heavier drone in gusts that stops and re-routes around a pillar

Each is an SVG set in the site's fonts, photographed by headless Chrome to images/<name>.jpg at 1600 x 1000. Then:
  python3 tools/draw-cards.py [path/to/drone_autonomy/website/data/demo.json]
  tools/make-images.sh --large images/unverifiable-rewards.jpg images/bci-projects.jpg images/drone-autonomy.jpg
"""
import json, pathlib, re, subprocess, sys, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
W, H = 960, 600
PAPER, INK, MUTED, LINE, BLUE, WARM = "#fffcf6", "#29241f", "#615950", "#e9e0d1", "#2f5d8a", "#9c5636"


def line(pts, color, width=5, extra=""):
    d = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'


def text(x, y, s, color=MUTED, size=27, anchor="start", family="Inter", weight=400):
    return f'<text x="{x:.1f}" y="{y:.1f}" fill="{color}" font-size="{size}" text-anchor="{anchor}" font-family="{family}" font-weight="{weight}">{s}</text>'


def number(x, y, value, label, color):
    return text(x, y, value, color, 64, family="Newsreader", weight=600) + text(x, y + 36, label, MUTED)


def rewarding():
    run = json.loads((ROOT / "tools/deep-data.json").read_text())["rewarding"]["hear"]["visible"]
    X = lambda s: 56 + s / 1000 * 594
    Y = lambda v: 520 - v / 0.7 * 460
    good = [(X(s), Y(v)) for s, v in zip(run["steps"], run["pass"])]
    true = [(X(s), Y(v)) for s, v in zip(run["steps"], run["true"])]
    gap = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in good + true[::-1]) + "Z"
    return (f'<path d="{gap}" fill="{WARM}" opacity="0.13"/>' + line([(56, 534), (650, 534)], LINE, 3)
            + line(good, BLUE, 6) + line(true, WARM, 6)
            + "".join(f'<circle cx="{p[-1][0]}" cy="{p[-1][1]:.1f}" r="10" fill="{c}"/>' for p, c in ((good, BLUE), (true, WARM)))
            + number(682, good[-1][1] + 18, f"{run['pass'][-1]:.0%}", "pass the tests", BLUE)
            + number(682, true[-1][1] - 12, f"{run['true'][-1]:.0%}", "are truly right", WARM)
            + text(56, 573, "Training", MUTED))


def bci():
    js = (ROOT / "bci-demo.js").read_text()
    get = lambda k: json.loads(re.search(rf'"{k}":(\[[^\]]*\])', js).group(1))
    days, mine, linear = get("days"), get("mine"), get("recentred")
    assert len(days) == len(mine) == len(linear) == 19
    X = lambda i: 60 + i / 18 * 590
    Y = lambda v: 420 - v / 0.8 * 350
    out = line([(44, Y(0)), (666, Y(0))], LINE, 3)
    for vals, c, r in ((linear, "#a79d90", 9), (mine, WARM, 11)):
        pts = [(X(i), Y(v)) for i, v in enumerate(vals)]
        out += line(pts, c, 3, 'opacity="0.45"') + "".join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}"/>' for x, y in pts)
    mean = lambda v: sum(v) / len(v)
    return (out + number(698, Y(mean(mine)) - 4, f"{mean(mine):.2f}", "R², mine", WARM)
            + number(698, Y(mean(linear)) + 26, f"{mean(linear):.2f}", "classic linear", MUTED)
            + text((X(4) + X(16)) / 2, Y(-0.16), "electrodes re-mapped", size=24, anchor="middle")
            + text(X(0) - 12, 573, f"Day {days[0]}") + text(X(18) + 12, 573, f"Day {days[-1]}", anchor="end"))


def drone(demo, n=3):
    f = json.loads(pathlib.Path(demo).read_text())["flights"][n]
    print("flight:", f["outcome"], f["time_s"], "s;", len(f["frames"]), "frames")
    S = 880 / 14
    X, Y = (lambda x: 40 + x * S), (lambda y: 48 + (8 - y) * S)
    out = f'<rect x="{X(0)}" y="{Y(8)}" width="{14 * S}" height="{8 * S}" rx="6" fill="none" stroke="{LINE}" stroke-width="4"/>'
    solid = f'fill="#ddd2c0"'
    out += "".join(f'<circle cx="{X(x):.1f}" cy="{Y(y):.1f}" r="{r * S:.1f}" {solid}/>' for x, y, r in f["pillars"])
    out += "".join(f'<rect x="{X(a):.1f}" y="{Y(e):.1f}" width="{(d - a) * S:.1f}" height="{(e - b) * S:.1f}" rx="3" {solid}/>' for a, b, _, d, e, _ in f["boxes"])
    path = [(X(fr["p"][0]), Y(fr["p"][1])) for fr in f["frames"]]
    out += line(path, WARM, 7)
    sx, sy, gx, gy = X(f["start"][0]), Y(f["start"][1]), X(f["goal"][0]), Y(f["goal"][1])
    out += f'<circle cx="{sx}" cy="{sy}" r="11" fill="{PAPER}" stroke="{WARM}" stroke-width="5"/><circle cx="{gx}" cy="{gy}" r="13" fill="{WARM}"/>'
    return out + text(sx, sy + 48, "Start", INK, anchor="middle") + text(gx, gy + 50, "Goal", INK, anchor="middle")


def fonts():
    return "".join(f'@font-face{{font-family:"{f}";font-weight:400 600;src:url("{(ROOT / "fonts" / p).as_uri()}")}}' for f, p in (("Newsreader", "newsreader-latin.woff2"), ("Inter", "inter-latin.woff2")))


def capture(page, w, h, scale, out, *convert):
    """Photographs an HTML page with headless Chrome and saves it, sized by ImageMagick."""
    with tempfile.TemporaryDirectory() as t:
        t = pathlib.Path(t)
        (t / "c.html").write_text(page, encoding="utf-8")
        subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", f"--user-data-dir={t / 'p'}",
                        f"--window-size={w},{h}", f"--force-device-scale-factor={scale}", f"--screenshot={t / 'c.png'}", (t / "c.html").as_uri()],
                       capture_output=True, timeout=25)
        assert (t / "c.png").exists(), "Chrome didn't write the picture"
        subprocess.run(["magick", str(t / "c.png"), *convert, str(ROOT / out)], check=True)
    print("wrote", out)


def shoot(name, body):
    page = f'<!doctype html><meta charset="utf-8"><style>{fonts()}body{{margin:0}}svg{{display:block}}</style><svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><rect width="{W}" height="{H}" fill="{PAPER}"/>{body}</svg>'
    capture(page, W, H, 1.6666667, f"images/{name}.jpg", "-resize", "1600x1000!", "-quality", "90")


if __name__ == "__main__":
    demo = sys.argv[1] if len(sys.argv) > 1 else ROOT.parent / "drone_autonomy/website/data/demo.json"
    shoot("unverifiable-rewards", rewarding())
    shoot("bci-projects", bci())
    shoot("drone-autonomy", drone(demo))
