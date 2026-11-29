"""Draws the Little joys cards on Interests as 1200x800 SVGs in images/joys/, in the same flat style as the
Travel drawings. Run from the repo root after changing one:
  python3 tools/draw-joys.py
"""
import math, os, random

OUT = "images/joys"
W, H = 1200, 800


def svg(name, body, top, bottom):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'
            f'<defs><linearGradient id="{name}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/>'
            f'<stop offset="1" stop-color="{bottom}"/></linearGradient>'
            f'<radialGradient id="{name}-sun"><stop offset="0" stop-color="#fff6d8" stop-opacity="0.95"/>'
            f'<stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient></defs>'
            f'<rect width="{W}" height="{H}" fill="url(#{name}-sky)"/>{body}</svg>')


def poly(points, fill, opacity=1):
    return f'<polygon points="{" ".join(f"{x:.0f},{y:.0f}" for x, y in points)}" fill="{fill}" opacity="{opacity}"/>'


def ridge(rng, base, height, bumps, x0=-20, x1=W + 20, step=24):
    pts = [(x0, H)]
    phase = [rng.uniform(0, 6.3) for _ in bumps]
    for x in range(x0, x1 + step, step):
        y = base - sum(h * (0.5 + 0.5 * math.sin(x / w + p)) for (w, h), p in zip(bumps, phase)) * height
        pts.append((x, y))
    return pts + [(x1, H)]


def first_run():
    """The first ski run of the day: fresh corduroy, one set of tracks, the lift still empty."""
    rng = random.Random(7)
    b = [f'<circle cx="930" cy="190" r="260" fill="url(#first-run-sun)"/>', '<circle cx="930" cy="190" r="46" fill="#fff1c9"/>']
    b.append(poly([(-20, 470), (180, 250), (300, 330), (470, 170), (640, 320), (760, 260), (1000, 420), (1220, 360), (1220, 800), (-20, 800)], "#c9d4e6"))
    b.append(poly([(400, 230), (470, 170), (540, 232), (505, 226), (470, 250), (440, 236)], "#f7f9fc"))
    b.append(poly([(130, 304), (180, 250), (226, 300), (196, 296), (170, 312)], "#f7f9fc"))
    b.append(poly([(-20, 560), (300, 420), (700, 470), (1220, 430), (1220, 800), (-20, 800)], "#eef3f9"))
    # corduroy lines across the groomed slope
    for k in range(26):
        y = 470 + k * 13
        b.append(f'<path d="M-20,{y + 60} Q600,{y - 20} 1220,{y + 30}" fill="none" stroke="#dbe4ef" stroke-width="2"/>')
    # the lift: towers and empty chairs
    for x, y in ((180, 470), (420, 430), (660, 395), (900, 362)):
        b.append(f'<rect x="{x - 4}" y="{y - 120}" width="8" height="120" fill="#5b6472"/><rect x="{x - 18}" y="{y - 124}" width="36" height="6" fill="#5b6472"/>')
    b.append('<path d="M150,350 L1220,236" stroke="#5b6472" stroke-width="2" fill="none"/>')
    for x in range(230, 1180, 130):
        y = 350 - (x - 150) * 0.1065
        b.append(f'<path d="M{x},{y:.0f} l0,34 m-12,0 h24 m-24,0 l0,-12" stroke="#7a8392" stroke-width="3" fill="none"/>')
    # one set of fresh tracks swooping down, and the skier making them
    d = "M820,470 C760,520 860,560 780,610 C700,660 820,700 720,760"
    b.append(f'<path d="{d}" fill="none" stroke="#c3cfdf" stroke-width="9" stroke-linecap="round"/>')
    b.append(f'<path d="{d}" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" transform="translate(6,2)"/>')
    sx, sy = 822, 452
    b.append(f'<path d="M{sx - 30},{sy + 26} L{sx + 34},{sy + 12}" stroke="#2b2f36" stroke-width="5" stroke-linecap="round"/>')
    b.append(f'<path d="M{sx - 6},{sy + 18} L{sx + 4},{sy - 14} L{sx + 14},{sy + 14}" stroke="#2c5d8f" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/>')
    b.append(f'<rect x="{sx - 10}" y="{sy - 44}" width="26" height="34" rx="8" fill="#c8402f"/>')
    b.append(f'<circle cx="{sx + 4}" cy="{sy - 56}" r="11" fill="#2b2f36"/>')
    b.append(f'<path d="M{sx - 8},{sy - 30} l-26,30 M{sx + 14},{sy - 30} l24,26" stroke="#2b2f36" stroke-width="3"/>')
    for _ in range(40):  # sparkles on the snow
        x, y = rng.uniform(0, W), rng.uniform(480, 790)
        b.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rng.uniform(1, 2.4):.1f}" fill="#ffffff" opacity="0.9"/>')
    return svg("first-run", "".join(b), "#9fc0e6", "#fde3c6")


def summit_sunrise():
    """Sunrise from a summit: layers of ridges in the valley haze, the sun just clearing the far range."""
    rng = random.Random(11)
    b = [f'<circle cx="600" cy="380" r="420" fill="url(#summit-sun)"/>', '<circle cx="600" cy="380" r="58" fill="#ffe3a3"/>']
    layers = (("#e7a98d", 390, 60), ("#c98a86", 440, 80), ("#9c6f80", 500, 90), ("#6f566f", 570, 100))
    for colour, base, h in layers:
        b.append(poly(ridge(rng, base, h, ((90, 0.6), (37, 0.3), (180, 0.4))), colour))
    for y in (420, 470, 530):  # haze between the ridges
        b.append(f'<rect x="0" y="{y}" width="{W}" height="26" fill="#ffd9b8" opacity="0.08"/>')
    # the summit rock in front, and someone standing on it
    b.append(poly([(-20, 800), (-20, 640), (160, 600), (330, 540), (420, 520), (470, 530), (560, 600), (720, 660), (900, 700), (1220, 720), (1220, 800)], "#3b2f3a"))
    b.append(poly([(330, 540), (420, 520), (470, 530), (430, 560), (360, 566)], "#52424f"))
    x, y = 430, 520
    b.append(f'<path d="M{x - 8},{y} l4,-36 M{x + 8},{y} l-4,-36" stroke="#1f1a20" stroke-width="7" stroke-linecap="round"/>')
    b.append(f'<path d="M{x - 10},{y - 34} L{x - 8},{y - 78} L{x + 10},{y - 78} L{x + 10},{y - 34} Z" fill="#1f1a20"/>')
    b.append(f'<circle cx="{x + 1}" cy="{y - 90}" r="10" fill="#1f1a20"/>')
    b.append(f'<path d="M{x + 8},{y - 74} l28,-30 M{x - 8},{y - 72} l-14,30" stroke="#1f1a20" stroke-width="6" stroke-linecap="round"/>')  # one arm up
    b.append(f'<rect x="{x - 22}" y="{y - 76}" width="14" height="30" rx="4" fill="#2a2329"/>')  # pack
    for _ in range(5):  # a few birds
        bx, by = rng.uniform(700, 1100), rng.uniform(150, 300)
        b.append(f'<path d="M{bx - 9:.0f},{by:.0f} q4,-6 9,0 q5,-6 9,0" fill="none" stroke="#6f566f" stroke-width="2"/>')
    return svg("summit", "".join(b), "#7d8fc4", "#ffc9a0")


def long_ride():
    """A long ride with no plan: an empty road rolling over green hills toward the horizon, one cyclist on it."""
    rng = random.Random(23)
    b = [f'<circle cx="250" cy="170" r="240" fill="url(#ride-sun)"/>', '<circle cx="250" cy="170" r="40" fill="#fff3cf"/>']
    for _ in range(4):
        cx, cy, w = rng.uniform(400, 1150), rng.uniform(90, 230), rng.uniform(140, 240)
        for k in range(4):
            b.append(f'<ellipse cx="{cx + (k - 1.5) * w * 0.24:.0f}" cy="{cy - rng.uniform(0, 14):.0f}" rx="{w * 0.26:.0f}" ry="{w * 0.09:.0f}" fill="#ffffff" opacity="0.75"/>')
    b.append(poly(ridge(rng, 430, 50, ((140, 0.7), (60, 0.3))), "#a9c7a0"))
    b.append(poly(ridge(rng, 500, 60, ((180, 0.8), (70, 0.3))), "#86b07c"))
    b.append(poly(ridge(rng, 600, 50, ((240, 0.8), (90, 0.2))), "#6c9a62"))
    # the road, wide in front and thinning into the hills
    # the road, wide in front and thinning as it rolls away into the hills
    for d, w in (("M780,480 C760,460 820,445 850,432", 10), ("M700,600 C650,550 820,520 780,480", 26), ("M560,800 C600,700 760,660 700,600", 64)):
        b.append(f'<path d="{d}" fill="none" stroke="#4f4c4a" stroke-width="{w}" stroke-linecap="round"/>')
    b.append('<path d="M560,800 C600,700 760,660 700,600 C650,550 820,520 780,480" fill="none" stroke="#f1e7c9" stroke-width="3" stroke-dasharray="18 16"/>')
    # fence posts along the road
    for k in range(10):
        x, y = 440 + k * 26, 790 - k * 30
        b.append(f'<rect x="{x}" y="{y - 26}" width="5" height="26" fill="#7a5a3b"/>')
    # the cyclist
    cx, cy = 690, 640
    for wx in (cx - 30, cx + 32):
        b.append(f'<circle cx="{wx}" cy="{cy}" r="22" fill="none" stroke="#1f2228" stroke-width="5"/>')
    b.append(f'<path d="M{cx - 30},{cy} L{cx - 4},{cy - 30} L{cx + 32},{cy} M{cx - 4},{cy - 30} L{cx + 20},{cy - 30} L{cx + 32},{cy} M{cx - 4},{cy - 30} L{cx},{cy}" stroke="#c8402f" stroke-width="5" fill="none" stroke-linejoin="round"/>')
    b.append(f'<path d="M{cx - 6},{cy - 34} L{cx + 8},{cy - 66} L{cx + 28},{cy - 46}" stroke="#2c5d8f" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="none"/>')
    b.append(f'<path d="M{cx - 6},{cy - 34} L{cx + 2},{cy - 4}" stroke="#1f2228" stroke-width="7" stroke-linecap="round"/>')
    b.append(f'<circle cx="{cx + 16}" cy="{cy - 80}" r="10" fill="#e9b84a"/>')
    for _ in range(60):  # wildflowers
        x, y = rng.uniform(0, W), rng.uniform(640, 790)
        if 480 < x < 860:
            continue
        b.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rng.uniform(2, 4):.1f}" fill="{rng.choice(("#f3d36b", "#ffffff", "#e98aa0"))}"/>')
    return svg("ride", "".join(b), "#8ec3ee", "#f6efd8")


JOYS = (("first-run", first_run), ("summit-sunrise", summit_sunrise), ("long-ride", long_ride))
os.makedirs(OUT, exist_ok=True)
for name, fn in JOYS:
    with open(os.path.join(OUT, f"{name}.svg"), "w") as f:
        f.write(fn())
print("wrote", ", ".join(n + ".svg" for n, _ in JOYS), "to", OUT)
