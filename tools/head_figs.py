"""The small still figure at the top of each deep dive (make-case-studies.py puts it in the page). Projects under More
projects use the figure they have there (FIGS in sketches.js); the three Featured ones and Neuro Falcon are drawn here
from the same numbers as on the Profile, and Robot Soccer from its page's drawing. figure(slug) is "" for a project without one.
"""
import json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
CARD = {"alphago": "alphago-lite", "path-finder": "path-finder", "distributed-training": "distributed-training", "post-training": "post-training-lab", "replicate-sota": "replicate-sota", "alphafold": "alphafold"}


def path(pts, cls):
    return f'<path class="{cls}" d="M' + "L".join(f"{x:.1f},{y:.1f}" for x, y in pts) + '"/>'


def dot(x, y, cls, r=2.4):
    return f'<circle class="{cls}" cx="{x:.1f}" cy="{y:.1f}" r="{r}"/>'


def rewarding():  # what passes the tests rises while what is truly right falls
    run = json.loads((ROOT / "tools/deep-data.json").read_text())["rewarding"]["hear"]["visible"]
    line = lambda k: [(5 + s / 1000 * 129, 67 - v / 0.62 * 62) for s, v in zip(run["steps"], run[k])]
    good, true = line("pass"), line("true")
    return 140, path(good + true[::-1], "f-gap") + path(good, "f-blue-line") + path(true, "f-warm-line") + dot(*good[-1], "f-blue", 3.2) + dot(*true[-1], "f-warm", 3.2)


def bci():  # 19 later days, this decoder over the classic linear one
    js = (ROOT / "bci-demo.js").read_text()
    out = ""
    for key, line, fill in (("recentred", "f-thin", "f-grey"), ("mine", "f-warm-thin", "f-warm")):
        pts = [(5 + i / 18 * 130, 54 - v / 0.8 * 48) for i, v in enumerate(json.loads(re.search(rf'"{key}":(\[[^\]]*\])', js).group(1)))]
        out += path(pts, line) + "".join(dot(x, y, fill, 2.3) for x, y in pts)
    return 140, out


def neuro_falcon():  # the score sinks day by day, then re-normalising lifts it back (sketches.js)
    y = lambda v: 63 - v * 146
    days = [(6, 0.33), (32, 0.27), (58, 0.22), (84, 0.18), (110, 0.16)]
    return 140, f'<path class="f-thin" stroke-dasharray="2 3" d="M4,{y(0.33):.1f}H136"/>' + path([(x, y(v)) for x, v in days], "f-thin") + "".join(dot(x, y(v), "f-grey") for x, v in days) + f'<path class="f-blue-line" d="M110,{y(0.16):.1f}C120,{y(0.16):.1f} 122,{y(0.31):.1f} 133,{y(0.31):.1f}"/>' + dot(133, y(0.31), "f-blue", 3.2)


def drone():  # one recorded flight from above; tools/head-flight.json is that flight, saved by save_flight()
    f = json.loads((ROOT / "tools/head-flight.json").read_text())
    s = 8.6
    X, Y = (lambda x: 2 + x * s), (lambda y: 2 + (8 - y) * s)
    out = f'<rect class="f-room" x="2" y="2" width="{14 * s:.1f}" height="{8 * s:.1f}" rx="2"/>'
    out += "".join(dot(X(x), Y(y), "f-wall", round(r * s, 1)) for x, y, r in f["pillars"])
    out += "".join(f'<rect class="f-wall" x="{X(a):.1f}" y="{Y(e):.1f}" width="{(d - a) * s:.1f}" height="{(e - b) * s:.1f}"/>' for a, b, _, d, e, _ in f["boxes"])
    return 124.4, out + path([(X(x), Y(y)) for x, y in f["path"]], "f-warm-line") + dot(X(f["start"][0]), Y(f["start"][1]), "f-white", 2.8) + dot(X(f["goal"][0]), Y(f["goal"][1]), "f-warm", 3)


def save_flight(demo, n=3):  # python3 -c "import head_figs; head_figs.save_flight('…/drone_autonomy/website/data/demo.json')"
    f = json.loads(pathlib.Path(demo).read_text())["flights"][n]
    keep = {k: f[k] for k in ("pillars", "boxes", "start", "goal")}
    keep["path"] = [[round(v, 2) for v in fr["p"][:2]] for fr in f["frames"][::3] + f["frames"][-1:]]
    (ROOT / "tools/head-flight.json").write_text(json.dumps(keep) + "\n")


def robot_soccer():  # the page's drawing in a few lines: the robot dog, its kick's arc, and the target in the goal
    legs = "".join(f'<path class="f-bar" d="M{x},41L{x - 5},51L{x + 1},63"/>' for x in (15, 21, 37, 43))
    dog = f'{legs}<rect class="f-dog" x="10" y="32" width="36" height="11" rx="3.5"/><path class="f-dog" d="M46,33L54,34.5V42L46,43Z"/>'
    net = "".join(f"M{x},22V63" for x in (112, 118, 124, 130)) + "".join(f"M106,{y}H136" for y in (30, 38, 46, 54))
    goal = f'<path class="f-line" d="{net}"/><path class="f-bar" d="M106,63V22H136V63"/><circle class="f-target" cx="121" cy="38" r="6.5"/>' + dot(121, 38, "f-warm", 2.6)
    return 140, f'<path class="f-line" d="M2,63.5H138"/>{goal}{dog}<path class="f-dash" d="M62,56C74,14 98,10 114,32"/>' + dot(60, 59.5, "f-white", 3.4)


def figure(slug):
    own = {"rewarding": rewarding, "bci": bci, "neuro-falcon": neuro_falcon, "drone": drone, "robot-soccer": robot_soccer}
    if slug in own:
        w, body = own[slug]()
    elif slug in CARD:
        m = re.search(rf'"{CARD[slug]}": \[([\d.]+), "(.*?)"\]', (ROOT / "sketches.js").read_text(encoding="utf-8"))
        w, body = m[1], m[2].replace("'", '"')
    else:
        return ""
    return f'\n      <svg class="mini-fig head-fig" viewBox="0 0 {w} 72" aria-hidden="true">{body}</svg>'
