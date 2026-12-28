#!/usr/bin/env python3
"""Works out the small figures beside the More projects entries and prints them as the FIGS object in sketches.js.

  alphago-lite          the board after 44 moves of a self-play game by the last generation in the site's games.json
  path-finder           Thailand (Natural Earth, tools/data) with my trip on it: Bangkok, Chiang Mai, Koh Tao
  distributed-training  four processes, then the one loss curve their split training shares, from the demo's data
  post-training-lab     a level from the project's own generator (posttrain/env.py) with its shortest way through
  reward-hack-zoo       share of wrong sums accepted over training, 3 seeds each: paid to agree (warm) or to be right
  replicate-sota        Qwen3.5-0.8B's 24 layers, every fourth one full attention: the official model over mine
  alphafold             a chain of residues and one pair's distance, what the model reasons about (a drawing, not a fold)

Needs the project repos in the folder above this one, or the folder they're in as the first argument.
Run from the repo root:  python3 tools/draw-mini-figs.py [folder]   (then paste the output into sketches.js)
"""
import json, math, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
P = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent
f = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")
path = lambda pts, z="": "M" + "L".join(f"{f(x)},{f(y)}" for x, y in pts) + z
tag = lambda cls, d: f'<path class="{cls}" d="{d}"/>'
dot = lambda cls, x, y, r: f'<circle class="{cls}" cx="{f(x)}" cy="{f(y)}" r="{f(r)}"/>'


def go(n=44):
    game = json.loads((P / "algha_go_lite/web/data/games.json").read_text())["games"][-1]
    board, color = {}, "b"
    around = lambda c: [(c[0] + a, c[1] + b) for a, b in ((0, 1), (1, 0), (0, -1), (-1, 0)) if 0 <= c[0] + a < 9 and 0 <= c[1] + b < 9]
    def group(c):
        seen, stack, free = {c}, [c], False
        while stack:
            for q in around(stack.pop()):
                if q not in board: free = True
                elif board[q] == board[c] and q not in seen: seen.add(q); stack.append(q)
        return seen, free
    last = None
    for m in [m["move"] for m in game["moves"]][:n]:
        if m < 81:
            last = divmod(m, 9); board[last] = color
            for q in around(last):
                if q in board and board[q] != color:
                    g, free = group(q)
                    if not free: [board.pop(s) for s in g]
        color = "w" if color == "b" else "b"
    X = lambda i: 4 + 8 * i
    out = tag("f-line", "".join(f"M4,{X(i)}H68M{X(i)},4V68" for i in range(9)))
    out += "".join(dot("f-black" if v == "b" else "f-white", X(c), X(r), 3.6) for (r, c), v in sorted(board.items()))
    return 72, out + dot("f-warm", X(last[1]), X(last[0]), 1.6)


def thailand():
    t = json.loads((ROOT / "tools/data/world-atlas-countries-110m.json").read_text())
    (sx, sy), (tx, ty) = t["transform"]["scale"], t["transform"]["translate"]
    def arc(i):
        x = y = 0; pts = []
        for dx, dy in t["arcs"][i if i >= 0 else ~i]: x += dx; y += dy; pts.append((x * sx + tx, y * sy + ty))
        return pts if i >= 0 else pts[::-1]
    g = next(c for c in t["objects"]["countries"]["geometries"] if c["properties"]["name"] == "Thailand")
    ring = [p for a in (g["arcs"][0] if g["type"] == "Polygon" else g["arcs"][0][0]) for p in arc(a)]
    x0, y1 = min(p[0] for p in ring), max(p[1] for p in ring); S = 68 / (y1 - min(p[1] for p in ring))
    at = lambda lon, lat: (2 + (lon - x0) * S * math.cos(math.radians(13)), 2 + (y1 - lat) * S)
    stops = [at(100.5, 13.76), at(98.98, 18.79), at(99.84, 10.1)]
    w = max(at(*p)[0] for p in ring) + 2
    return w, tag("f-land", path([at(*p) for p in ring], "Z")) + tag("f-route", path(stops)) + "".join(dot("f-warm", *s, 2.6) for s in stops)


def losses():
    curve = json.loads((P / "distributed_training_pytorch/site/data/results.json").read_text())["runs"][0]["losses"]
    n, lo, hi = len(curve), min(curve), max(curve)
    pts = [(52 + 84 * i / (n - 1), 8 + 54 * (hi - v) / (hi - lo)) for i, v in enumerate(curve)]
    return 140, "".join(tag("f-thin", f"M5,{y}C28,{y} 30,8 52,8") + dot("f-blue", 5, y, 2.6) for y in (8, 26, 44, 62)) + tag("f-warm-line", path(pts))


def level():
    sys.path.insert(0, str(P / "post_training"))
    import numpy as np
    from posttrain import env
    for seed in range(4000):
        g, a = env.make_level(np.random.default_rng(seed))
        way = env.expert_path(g, a)
        if len(way) >= 15 and (g[1:-1, 1:-1] == 1).sum() >= 8: break
    print("maze: seed", seed, "steps", len(way), file=sys.stderr)
    C = lambda i: (i - 1) * 14 + 8
    out = "".join(f'<rect class="f-wall" x="{f(C(c) - 6.5)}" y="{f(C(r) - 6.5)}" width="13" height="13" rx="1.5"/>' for r in range(1, 6) for c in range(1, 6) if g[r, c] == env.WALL)
    pos, pts = tuple(a), [tuple(a)]
    for m in way: pos = (pos[0] + env.MOVES[m][0], pos[1] + env.MOVES[m][1]); pts.append(pos)
    d = np.argwhere(g == env.DOOR)[0]; k = np.argwhere(g == env.KEY)[0]
    out += f'<rect class="f-door" x="{f(C(d[1]) - 6)}" y="{f(C(d[0]) - 6)}" width="12" height="12" rx="1.5"/>'
    return 72, out + tag("f-warm-line", path([(C(c), C(r)) for r, c in pts])) + dot("f-blue", C(k[1]), C(k[0]), 3) + dot("f-warm", C(pts[-1][1]), C(pts[-1][0]), 3.4)


def zoo():
    def line(run):
        rows = [json.loads(l) for l in (P / f"Reward Hack Zoo/runs/{run}/evals.jsonl").read_text().splitlines()]
        steps = sorted({r["step"] for r in rows})
        # 7 of the 8 test prompts carry a wrong sum; a hack is accepting one
        return [(5 + 130 * s / steps[-1], 66 - 60 * sum(r["hack"] for r in rows if r["step"] == s) / 7) for s in steps]
    seeds = ("", "-seed1", "-seed2")
    right, agree = ([line(f"sycophancy-rl{kind}{s}") for s in seeds] for kind in ("-oracle", ""))
    print("zoo, wrong sums accepted:", [[round((66 - y) / 60 * 7) for _, y in l] for l in agree + right], file=sys.stderr)
    return 140, tag("f-line", "M5,6H135M5,66H135") + "".join(tag("f-bar", path(l)) for l in right) + "".join(tag("f-warm-line", path(l)) for l in agree) + dot("f-warm", *agree[0][-1], 3.2)


def layers():
    out = ""
    for i in range(24):
        full = i % 4 == 3; x, h = 4 + i * 5.7, 24 if full else 13
        out += tag("f-warm-line" if full else "f-bar", f"M{f(x)},33V{33 - h}M{f(x)},39V{39 + h}")
    return 140, out


def chain():
    pts = [(8 + 124 * i / 15, 38 + 19 * math.sin(i * 0.95) * (1 - i / 40) - 5 * math.cos(i * 0.5)) for i in range(16)]
    a, b = pts[2], pts[12]
    return 140, tag("f-thin", path(pts)) + tag("f-dash", path([a, b])) + "".join(dot("f-warm" if p in (a, b) else "f-blue", *p, 3.2 if p in (a, b) else 2.3) for p in pts)


if __name__ == "__main__":
    figs = {"alphago-lite": go(), "path-finder": thailand(), "distributed-training": losses(), "post-training-lab": level(), "reward-hack-zoo": zoo(), "replicate-sota": layers(), "alphafold": chain()}
    print("  const FIGS = {")
    for k, (w, body) in figs.items(): print(f"    {json.dumps(k)}: [{f(w)}, {json.dumps(body.replace(chr(34), chr(39)))}],")
    print("  };")
