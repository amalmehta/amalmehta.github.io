"""Draws the Travel page's illustrations (the Trip timeline, Places I'd like to go, Places I've been) as 1200x800 SVGs in images/places/.

Each is an original drawing of one iconic spot, not a photograph. Run from the
repo root after changing a drawing:
  python3 tools/draw-places.py
"""
import math, os, random, sys
from bike import sign  # the Seattle-to-DC bike, signed into the corner of every drawing

OUT = sys.argv[1] if len(sys.argv) > 1 else "images/places"
W, H = 1200, 800
INK = "#1c1b19"


def grad(gid, top, bottom, x2=0, y2=1):
    return (f'<linearGradient id="{gid}" x1="0" y1="0" x2="{x2}" y2="{y2}">'
            f'<stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bottom}"/></linearGradient>')


# Gentle motion inside the drawings (they're shown as images, so this runs on its own): clouds drift,
# light shafts breathe, bubbles rise, a school of fish swirls, animals glide. Off with reduced motion.
MOTION = ("<style>@media (prefers-reduced-motion: no-preference) {"
          ".drift { animation: drift 40s ease-in-out infinite alternate; }"
          ".shafts { animation: shafts 7s ease-in-out infinite alternate; }"
          ".rise { animation: rise 5s linear infinite; }"
          ".swirl { animation: swirl 10s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }"
          ".glide { animation: glide 16s ease-in-out infinite alternate; } }"
          "@keyframes drift { to { transform: translateX(70px); } }"
          "@keyframes shafts { to { opacity: 0.5; } }"
          "@keyframes rise { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translateY(-140px); opacity: 0; } }"
          "@keyframes swirl { to { transform: rotate(7deg) scale(1.05); } }"
          "@keyframes glide { to { transform: translate(46px, -16px); } }</style>")


def svg(name, body, sky, defs=""):
    top, bottom = sky
    style = MOTION if any(f'class="{c}"' in body for c in ("drift", "shafts", "rise", "swirl", "glide")) else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{style}'
            f'<defs>{grad(name + "-sky", top, bottom)}{defs}</defs>'
            f'<rect width="{W}" height="{H}" fill="url(#{name}-sky)"/>{body}</svg>')


def pts(points):
    return " ".join(f"{x:.1f},{y:.1f}" for x, y in points)


def poly(points, fill, **kw):
    extra = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in kw.items())
    return f'<polygon points="{pts(points)}" fill="{fill}"{extra}/>'


def ridge(x0, x1, base, rng, peaks, height, jag=0.0, step=20):
    """A mountain silhouette: smooth bumps plus optional jagged noise, closed at `base`."""
    out = [(x0, base)]
    phases = [rng.uniform(0, 6.28) for _ in peaks]
    x = x0
    while x <= x1:
        t = (x - x0) / (x1 - x0)
        y = 0.0
        for (c, w, a), ph in zip(peaks, phases):
            y = max(y, a * math.exp(-((t - c) / w) ** 2))
        y = height * y + jag * rng.uniform(-1, 1)
        out.append((x, base - y))
        x += step
    out.append((x1, base))
    return out


def clouds(rng, n, y0, y1, colour="#ffffff", opacity=0.55, x0=0, x1=W):
    out = []
    for _ in range(n):
        cx, cy, w = rng.uniform(x0, x1), rng.uniform(y0, y1), rng.uniform(120, 260)
        for k in range(5):
            out.append(f'<ellipse cx="{cx + (k - 2) * w * 0.22 + rng.uniform(-10, 10):.0f}" cy="{cy - rng.uniform(0, 18):.0f}" '
                       f'rx="{w * rng.uniform(0.2, 0.32):.0f}" ry="{w * rng.uniform(0.07, 0.12):.0f}" fill="{colour}" opacity="{opacity}"/>')
    return '<g class="drift">' + "".join(out) + "</g>"


_glows = [0]


def glow(cx, cy, rx, ry, colour, opacity):
    """A soft light that fades to nothing at its edge (no visible rim)."""
    _glows[0] += 1
    gid = f"glow{_glows[0]}"
    return (f'<defs><radialGradient id="{gid}"><stop offset="0" stop-color="{colour}" stop-opacity="{opacity}"/>'
            f'<stop offset="1" stop-color="{colour}" stop-opacity="0"/></radialGradient></defs>'
            f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="url(#{gid})"/>')


# ---------------------------------------------------------------- Hokkaido: Mount Yotei over snowfields
def hokkaido():
    rng = random.Random(1)
    b = []
    # Mount Yotei: a near-perfect cone with a flat crater top.
    b.append(glow(600, 560, 760, 190, "#f6dccd", 0.7))
    b.append(clouds(rng, 4, 90, 200, opacity=0.6))
    cone = [(170, 560), (520, 250), (600, 238), (680, 250), (1030, 560)]
    b.append(poly(cone, "#7f97b2"))
    snow = [(330, 420), (520, 250), (600, 238), (680, 250), (870, 420)]
    edge = [(870, 420)]
    for i in range(1, 16):
        x = 870 - i * 36
        edge.append((x, 420 - 40 * math.sin(i * 1.7) ** 2 - rng.uniform(0, 30)))
    b.append(poly(snow + edge[1:], "#f7f9fb"))
    b.append(poly([(600, 238), (680, 250), (1030, 560), (640, 560)], "#24364d", opacity="0.16"))
    # Rolling snowfields.
    b.append(f'<path d="M0,600 C200,560 380,600 600,580 S1000,550 1200,590 L1200,800 L0,800 Z" fill="#eef2f6"/>')
    b.append(f'<path d="M0,680 C250,640 520,700 760,660 S1080,640 1200,670 L1200,800 L0,800 Z" fill="#fbfcfd"/>')
    b.append(f'<path d="M0,690 C250,650 520,710 760,670" fill="none" stroke="#dbe4ee" stroke-width="4"/>')
    # A line of conifers on the middle ridge, and a lone tree in front.
    for i in range(26):
        x = 40 + i * 44 + rng.uniform(-8, 8)
        y = 585 - 12 * math.sin(x / 180)
        h = rng.uniform(26, 44)
        b.append(poly([(x - h * 0.28, y), (x, y - h), (x + h * 0.28, y)], "#2f4a3c"))
    tx, ty = 840, 668
    b.append(f'<path d="M{tx},{ty} L{tx},{ty - 90}" stroke="#3b3a37" stroke-width="7" stroke-linecap="round"/>')
    for a, l in ((-0.9, 50), (-0.4, 60), (0.3, 55), (0.8, 45), (-0.1, 40)):
        bx, by = tx, ty - 55 - l * 0.2
        b.append(f'<path d="M{bx},{by} L{bx + l * math.sin(a):.0f},{by - l * math.cos(a):.0f}" stroke="#3b3a37" stroke-width="3" stroke-linecap="round"/>')
    b.append(f'<ellipse cx="{tx}" cy="{ty + 4}" rx="60" ry="7" fill="#c8d4e2" opacity="0.7"/>')
    # Falling snow.
    for _ in range(140):
        b.append(f'<circle cx="{rng.uniform(0, W):.0f}" cy="{rng.uniform(0, H):.0f}" r="{rng.uniform(1.5, 3.5):.1f}" fill="#fff" opacity="0.85"/>')
    return svg("hokkaido", "".join(b), ("#c9d8e8", "#eef2f6"))


# ---------------------------------------------------------------- Lofoten: red cabins under Reine's peaks
def lofoten():
    rng = random.Random(2)
    b = []
    b.append(glow(700, 470, 620, 220, "#f7c9a8", 0.55))
    b.append(clouds(rng, 3, 70, 170, colour="#fbe7da", opacity=0.7))
    far = ridge(0, W, 520, rng, [(0.15, 0.08, 0.7), (0.32, 0.06, 1.0), (0.52, 0.1, 0.85), (0.8, 0.07, 0.95), (0.95, 0.06, 0.6)], 330, jag=14, step=16)
    b.append(poly(far, "#6b7d92"))
    b.append(f'<rect x="0" y="400" width="{W}" height="120" fill="url(#lofoten-haze)"/>')
    for x, y in far[1:-1:3]:  # snow streaks in the gullies
        if y < 360 and rng.random() < 0.6:
            b.append(f'<path d="M{x:.0f},{y + 8:.0f} L{x + rng.uniform(-14, 14):.0f},{y + rng.uniform(50, 110):.0f}" stroke="#eef2f6" stroke-width="4" stroke-linecap="round" opacity="0.9"/>')
    near = ridge(0, 520, 540, rng, [(0.2, 0.25, 0.9), (0.7, 0.2, 0.6)], 150, jag=6)
    b.append(poly(near, "#4c5b6c"))
    # Water and the peaks' reflection.
    b.append(f'<rect x="0" y="520" width="{W}" height="{H - 520}" fill="#4f7e9c"/>')
    refl = [(x, 520 + (520 - y) * 0.55) for x, y in far]
    b.append(poly(refl, "#3f6a86", opacity="0.75"))
    for _ in range(40):
        y = rng.uniform(560, 790)
        x = rng.uniform(0, W)
        b.append(f'<path d="M{x:.0f},{y:.0f} l{rng.uniform(30, 90):.0f},0" stroke="#9cc0d6" stroke-width="2.5" opacity="0.6" stroke-linecap="round"/>')
    # Rocky shore and the rorbuer on stilts.
    b.append(f'<path d="M560,540 C700,520 900,528 1200,520 L1200,560 L560,560 Z" fill="#5d5a55"/>')
    for i, x in enumerate((600, 700, 790, 890, 980, 1080)):
        w, h = rng.uniform(70, 86), rng.uniform(46, 58)
        base = 540 - i * 1.5
        for sx in (x + 8, x + w - 8):
            b.append(f'<line x1="{sx:.0f}" y1="{base:.0f}" x2="{sx:.0f}" y2="{base + 34:.0f}" stroke="#2f2d2a" stroke-width="4"/>')
        b.append(f'<rect x="{x:.0f}" y="{base - h:.0f}" width="{w:.0f}" height="{h:.0f}" fill="#b23a2c"/>')
        b.append(poly([(x - 6, base - h), (x + w / 2, base - h - 30), (x + w + 6, base - h)], "#2f2d2a"))
        b.append(f'<rect x="{x + w / 2 - 9:.0f}" y="{base - h + 14:.0f}" width="18" height="16" fill="#f7f3ea"/>')
        b.append(f'<rect x="{x:.0f}" y="{base + 34:.0f}" width="{w:.0f}" height="{h * 0.5:.0f}" fill="#b23a2c" opacity="0.35"/>')
    return svg("lofoten", "".join(b), ("#f2d6c4", "#dfe8f0"),
               defs=grad("lofoten-haze", "#dfe8f0", "#dfe8f0").replace('stop-color="#dfe8f0"/>', 'stop-color="#dfe8f0" stop-opacity="0"/>', 1)
               .replace('<stop offset="1" stop-color="#dfe8f0"/>', '<stop offset="1" stop-color="#dfe8f0" stop-opacity="0.55"/>'))


# ---------------------------------------------------------------- Patagonia: the towers of Torres del Paine
def patagonia():
    rng = random.Random(3)
    b = []
    for cx, cy, rx in ((330, 120, 170), (880, 90, 210), (620, 60, 130)):
        for k in range(3):
            b.append(f'<ellipse cx="{cx}" cy="{cy + k * 9}" rx="{rx - k * 30}" ry="{12 - k * 2}" fill="#ffffff" opacity="{0.75 - k * 0.15:.2f}"/>')
    back = ridge(0, W, 480, rng, [(0.1, 0.12, 0.5), (0.85, 0.15, 0.55)], 200, jag=5)
    b.append(poly(back, "#8d98a6"))
    # Three granite towers, lit on one side.
    for cx, top, w in ((470, 150, 92), (600, 110, 104), (735, 165, 88)):
        left = [(cx - w * 0.75, 470), (cx - w * 0.5, top + 60), (cx - w * 0.3, top + 8), (cx, top), (cx + w * 0.18, top + 14)]
        right = [(cx + w * 0.18, top + 14), (cx + w * 0.42, top + 70), (cx + w * 0.7, 470)]
        b.append(poly(left + right, "#c9bfae"))
        b.append(poly([(cx, top), (cx + w * 0.18, top + 14), (cx + w * 0.42, top + 70), (cx + w * 0.7, 470), (cx + w * 0.05, 470)], "#9c9282"))
        b.append(f'<path d="M{cx - w * 0.6:.0f},{top + 150:.0f} L{cx + w * 0.55:.0f},{top + 150:.0f}" stroke="#7f776a" stroke-width="3" opacity="0.6"/>')
    # Dark moraine with snow patches below the towers.
    mor = ridge(60, 1140, 534, rng, [(0.5, 0.32, 1.0), (0.15, 0.2, 0.45), (0.85, 0.2, 0.5)], 130, jag=4)
    b.append(poly(mor, "#4f5258"))
    for _ in range(9):
        x, y = rng.uniform(340, 860), rng.uniform(430, 480)
        b.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rng.uniform(16, 40):.0f}" ry="5" fill="#eef2f6"/>')
    # Turquoise lake and golden steppe in front.
    b.append(f'<rect x="0" y="530" width="{W}" height="120" fill="#3fa9b5"/>')
    for _ in range(26):
        x, y = rng.uniform(0, W), rng.uniform(545, 640)
        b.append(f'<path d="M{x:.0f},{y:.0f} l{rng.uniform(30, 80):.0f},0" stroke="#a9dde2" stroke-width="2.5" opacity="0.7" stroke-linecap="round"/>')
    b.append(f'<path d="M0,640 C220,610 480,660 760,630 S1080,610 1200,630 L1200,800 L0,800 Z" fill="#c6a457"/>')
    b.append(f'<path d="M0,700 C300,670 600,720 900,690 S1150,680 1200,690 L1200,800 L0,800 Z" fill="#a8873f"/>')
    for _ in range(90):
        x, y = rng.uniform(0, W), rng.uniform(650, 800)
        b.append(f'<path d="M{x:.0f},{y:.0f} l{rng.uniform(-4, 4):.0f},-{rng.uniform(10, 22):.0f}" stroke="#7d6328" stroke-width="2" stroke-linecap="round"/>')
    return svg("patagonia", "".join(b), ("#a9c8e3", "#e8eff5"))


# ---------------------------------------------------------------- Bhutan: Tiger's Nest on its cliff
def bhutan():
    rng = random.Random(4)
    b = []
    for base, col, amp in ((520, "#9db3a2", 210), (620, "#6f8f78", 170)):
        b.append(poly(ridge(0, W, base, rng, [(0.15, 0.2, 0.8), (0.5, 0.25, 0.6), (0.85, 0.2, 0.9)], amp, jag=3), col))
    # The cliff face.
    cliff = [(600, 800), (640, 420), (700, 230), (760, 120), (900, 90), (1200, 80), (1200, 800)]
    b.append(poly(cliff, "#8b7f72"))
    for i in range(14):
        x = 700 + i * 34
        b.append(f'<path d="M{x},{140 + rng.uniform(0, 40):.0f} L{x - 30 + rng.uniform(-10, 10):.0f},{700:.0f}" stroke="#6f655b" stroke-width="3" opacity="0.6"/>')
    # The monastery: white halls with red bands and gold roofs, stepped on a ledge.
    halls = ((700, 330, 120, 70), (790, 290, 110, 80), (860, 340, 140, 64), (750, 390, 110, 52))
    for x, y, w, h in halls:
        b.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#f6f2e8" stroke="#6f655b" stroke-width="1.5"/>')
        b.append(f'<rect x="{x}" y="{y}" width="{w}" height="10" fill="#9b2f23"/>')
        b.append(poly([(x - 12, y), (x + w / 2, y - 26), (x + w + 12, y)], "#c89a2e"))
        for k in range(3):
            b.append(f'<rect x="{x + 16 + k * (w - 40) / 2:.0f}" y="{y + 24}" width="12" height="18" fill="#3b3a37"/>')
    b.append(f'<path d="M690,430 C760,422 860,420 1010,410" stroke="#6f655b" stroke-width="5" fill="none"/>')
    b.append(f'<path d="M0,640 C200,620 420,660 640,640 L640,800 L0,800 Z" fill="#4f6f58"/>')
    # Pines in the foreground.
    for i in range(16):
        x = rng.uniform(0, 620)
        y = rng.uniform(690, 780)
        h = rng.uniform(70, 120)
        b.append(poly([(x - h * 0.22, y), (x, y - h), (x + h * 0.22, y)], "#2f4a3c"))
    # A string of prayer flags across the front.
    b.append(f'<path d="M0,560 Q420,650 820,600" stroke="#5f5c55" stroke-width="2" fill="none"/>')
    colours = ("#2f6db5", "#f7f3ea", "#c0392b", "#2f855a", "#e0b62e")
    for i in range(18):
        t = (i + 0.5) / 18
        x = 820 * t
        y = (1 - t) ** 2 * 560 + 2 * (1 - t) * t * 650 + t * t * 600
        b.append(f'<rect x="{x - 15:.0f}" y="{y:.0f}" width="30" height="38" fill="{colours[i % 5]}" stroke="#5f5c55" stroke-width="1" transform="rotate({rng.uniform(-6, 6):.0f} {x:.0f} {y:.0f})"/>')
    return svg("bhutan", "".join(b), ("#c7dcea", "#f1efe6"))


# ---------------------------------------------------------------- Samarkand: the Registan
def samarkand():
    rng = random.Random(5)
    b = []
    TILE, TURQ, BRICK, DARK = "#2a5f9e", "#2f9bb5", "#d4b483", "#b8955f"

    def minaret(x, top, w=30):
        out = [f'<rect x="{x - w / 2}" y="{top}" width="{w}" height="{620 - top}" fill="{BRICK}"/>']
        for y in range(top + 30, 600, 46):
            out.append(f'<rect x="{x - w / 2}" y="{y}" width="{w}" height="12" fill="{TILE}"/>')
        out.append(f'<rect x="{x - w / 2 - 6}" y="{top - 12}" width="{w + 12}" height="14" fill="{TURQ}"/>')
        return "".join(out)

    def madrasa(cx, w, top, dome=None):
        out = []
        if dome:  # ribbed dome behind the portal
            dx, dy, r = dome
            out.append(f'<rect x="{dx - r * 0.55}" y="{dy}" width="{r * 1.1}" height="40" fill="{BRICK}"/>')
            out.append(f'<path d="M{dx - r},{dy} A{r},{r * 1.05} 0 0 1 {dx + r},{dy} Z" fill="{TURQ}"/>')
            for k in range(-3, 4):
                out.append(f'<path d="M{dx + k * r / 4:.0f},{dy} Q{dx + k * r / 7:.0f},{dy - r * 0.7:.0f} {dx},{dy - r * 1.04:.0f}" stroke="#1f7088" stroke-width="2" fill="none"/>')
        out.append(f'<rect x="{cx - w / 2}" y="{top}" width="{w}" height="{620 - top}" fill="{BRICK}"/>')
        out.append(f'<rect x="{cx - w / 2}" y="{top}" width="{w}" height="18" fill="{TILE}"/>')
        out.append(f'<rect x="{cx - w / 2 + 10}" y="{top + 18}" width="{w - 20}" height="{620 - top - 18}" fill="none" stroke="{TILE}" stroke-width="8"/>')
        # Pointed arch in the portal.
        aw, at = w * 0.5, top + 70
        out.append(f'<path d="M{cx - aw / 2},620 L{cx - aw / 2},{at + 60} Q{cx - aw / 2},{at} {cx},{at - 20} Q{cx + aw / 2},{at} {cx + aw / 2},{at + 60} L{cx + aw / 2},620 Z" fill="{TILE}"/>')
        out.append(f'<path d="M{cx - aw / 2 + 16},620 L{cx - aw / 2 + 16},{at + 70} Q{cx - aw / 2 + 16},{at + 18} {cx},{at + 2} Q{cx + aw / 2 - 16},{at + 18} {cx + aw / 2 - 16},{at + 70} L{cx + aw / 2 - 16},620 Z" fill="{DARK}"/>')
        for k in range(4):  # tile pattern dots on the portal frame
            out.append(f'<circle cx="{cx - w / 2 + 22 + k * (w - 44) / 3:.0f}" cy="{top + 40}" r="6" fill="{TURQ}"/>')
        return "".join(out)

    # Side wings, then the three madrasas (Ulugh Beg, Tilya-Kori with its dome, Sher-Dor).
    b.append(f'<rect x="60" y="430" width="1080" height="190" fill="{DARK}"/>')
    for x in range(80, 1140, 40):
        b.append(f'<path d="M{x},620 L{x},480 Q{x + 15},460 {x + 30},480 L{x + 30},620" fill="#9c7c4c"/>')
    b.append(minaret(70, 250))
    b.append(madrasa(230, 260, 260))
    b.append(minaret(390, 250))
    b.append(madrasa(600, 240, 300, dome=(600, 300, 120)))
    b.append(minaret(810, 250))
    b.append(madrasa(970, 260, 260))
    b.append(minaret(1130, 250))
    # The paved square.
    b.append(f'<rect x="0" y="620" width="{W}" height="{H - 620}" fill="#d9cdb6"/>')
    for k in range(-12, 13):
        b.append(f'<path d="M{600 + k * 30},620 L{600 + k * 140},{H}" stroke="#c7b99e" stroke-width="2"/>')
    for y in (650, 690, 745):
        b.append(f'<path d="M0,{y} L{W},{y}" stroke="#c7b99e" stroke-width="2"/>')
    return svg("samarkand", "".join(b), ("#5b8fc7", "#e7eef6"))


# ---------------------------------------------------------------- Faroe Islands: Mulafossur falling into the sea
def faroe():
    rng = random.Random(6)
    b = []
    b.append(glow(930, 300, 420, 170, "#f7f4ec", 0.55))
    b.append(clouds(rng, 5, 40, 230, colour="#f2f4f5", opacity=0.55))
    # Mykines on the horizon.
    b.append(poly(ridge(760, 1200, 445, rng, [(0.35, 0.22, 1.0), (0.75, 0.12, 0.6)], 95, jag=2), "#a3afb6"))
    # Sea.
    b.append(f'<rect x="0" y="444" width="{W}" height="{H - 444}" fill="url(#faroe-sea)"/>')
    for _ in range(70):
        x, y = rng.uniform(0, W), rng.uniform(460, 790)
        b.append(f'<path d="M{x:.0f},{y:.0f} l{rng.uniform(25, 70) * (0.5 + (y - 440) / 360):.0f},0" stroke="#a9c3cf" '
                 f'stroke-width="{1.5 + (y - 440) / 200:.1f}" opacity="0.5" stroke-linecap="round"/>')
    # Steep green mountains behind the village, with gullies.
    mtn = "M0,410 L0,60 C60,40 120,30 190,52 C260,74 300,110 360,160 C420,212 470,262 540,318 C580,350 610,372 640,392 L640,410 Z"
    b.append(f'<path d="{mtn}" fill="url(#faroe-grass)"/>')
    for x0 in (60, 130, 200, 270, 340, 410):
        y0 = 60 + (x0 / 640) ** 1.4 * 320
        b.append(f'<path d="M{x0},{y0:.0f} C{x0 + 12},{y0 + 80:.0f} {x0 - 8},{y0 + 160:.0f} {x0 + 18},{min(y0 + 250, 390):.0f}" '
                 f'stroke="#3f6634" stroke-width="3" fill="none" opacity="0.55"/>')
    # The cliff: layered basalt with grass ledges, under the village.
    edge = [(612, 392), (640, 420), (662, 500), (676, 560), (690, 612)]
    cliff = [(0, 398), (300, 392)] + edge + [(0, 612)]
    b.append(f'<polygon points="{pts(cliff)}" fill="url(#faroe-rock)"/>')
    for y in range(414, 606, 22):
        ex = next(x for x, yy in reversed(edge) if yy <= y + 30) if y > 392 else 612
        wob = rng.uniform(-3, 3)
        b.append(f'<path d="M0,{y + wob:.0f} C200,{y - 4:.0f} 420,{y + 4:.0f} {ex - 6},{y:.0f}" stroke="#34332f" stroke-width="3" fill="none" opacity="0.7"/>')
        if rng.random() < 0.7:
            gx = rng.uniform(20, ex - 160)
            b.append(f'<path d="M{gx:.0f},{y - 3} l{rng.uniform(60, 160):.0f},{rng.uniform(-2, 2):.0f}" stroke="#5f8a4c" stroke-width="4" stroke-linecap="round"/>')
    b.append(poly([(612, 392), (640, 420), (662, 500), (676, 560), (690, 612), (650, 612), (640, 520), (620, 430)], "#2c2b28", opacity="0.45"))
    # Grass lip along the cliff top.
    b.append(f'<path d="M0,398 L300,392 L612,392 L604,384 L0,386 Z" fill="#5d8b4b"/>')
    # The stream and the waterfall.
    b.append(f'<path d="M330,300 C380,330 420,340 470,352 S560,372 604,390" stroke="#a8cfdd" stroke-width="6" fill="none" stroke-linecap="round"/>')
    b.append(f'<path d="M600,390 C606,430 612,520 620,612 L652,612 C640,520 628,440 616,392 Z" fill="#f6f9fa"/>')
    for k in range(4):
        b.append(f'<path d="M{604 + k * 3},{400 + k * 12} C{610 + k * 3},{470} {616 + k * 4},{540} {624 + k * 6},{606}" stroke="#cddde3" stroke-width="2" fill="none"/>')
    b.append(glow(636, 614, 60, 16, "#ffffff", 0.8))
    for _ in range(24):
        b.append(f'<circle cx="{rng.uniform(604, 676):.0f}" cy="{rng.uniform(596, 630):.0f}" r="{rng.uniform(5, 13):.0f}" fill="#fff" opacity="0.5"/>')
    b.append(f'<path d="M0,614 C120,606 300,620 460,612 S640,606 700,616" stroke="#dbe7ec" stroke-width="4" fill="none" opacity="0.8"/>')
    # Gasadalur: tarred houses with turf roofs, one red, and a small white church.
    for x, y, col in ((380, 350, "#2a2927"), (432, 356, "#9f3426"), (486, 362, "#2a2927"), (330, 344, "#2a2927")):
        b.append(f'<rect x="{x}" y="{y}" width="40" height="22" fill="{col}"/>')
        b.append(f'<rect x="{x + 15}" y="{y + 8}" width="8" height="8" fill="#f0e9d8"/>')
        b.append(poly([(x - 5, y), (x + 20, y - 15), (x + 45, y)], "#557f43"))
    cx, cy = 530, 368
    b.append(f'<rect x="{cx}" y="{cy}" width="36" height="20" fill="#f4f1ea"/>')
    b.append(poly([(cx - 4, cy), (cx + 18, cy - 14), (cx + 40, cy)], "#2a2927"))
    b.append(f'<rect x="{cx + 26}" y="{cy - 20}" width="8" height="12" fill="#f4f1ea"/>')
    b.append(poly([(cx + 24, cy - 20), (cx + 30, cy - 30), (cx + 36, cy - 20)], "#2a2927"))
    # Seabirds.
    for _ in range(7):
        x, y, w = rng.uniform(680, 1000), rng.uniform(200, 380), rng.uniform(8, 14)
        b.append(f'<path d="M{x - w:.0f},{y:.0f} q{w / 2:.0f},-{w / 2:.0f} {w:.0f},0 q{w / 2:.0f},-{w / 2:.0f} {w:.0f},0" stroke="#3b3a37" stroke-width="2" fill="none"/>')
    # Foreground: the grassy slope we're standing on, with a path and fence posts.
    b.append(f'<path d="M700,800 C780,720 940,650 1200,610 L1200,800 Z" fill="#5d8b4b"/>')
    b.append(f'<path d="M820,800 C900,740 1040,690 1200,668 L1200,800 Z" fill="#4c7a3d"/>')
    b.append(f'<path d="M1000,800 C1040,760 1110,720 1200,700" stroke="#a89a7c" stroke-width="10" fill="none" stroke-linecap="round"/>')
    for i in range(6):
        x = 780 + i * 80
        y = 800 - (x - 700) * 0.36 - 8
        b.append(f'<line x1="{x}" y1="{y:.0f}" x2="{x}" y2="{y - 34:.0f}" stroke="#4a3b2a" stroke-width="5" stroke-linecap="round"/>')
    for i in range(5):
        x1, x2 = 780 + i * 80, 860 + i * 80
        b.append(f'<line x1="{x1}" y1="{800 - (x1 - 700) * 0.36 - 30:.0f}" x2="{x2}" y2="{800 - (x2 - 700) * 0.36 - 30:.0f}" stroke="#6b5a45" stroke-width="2"/>')
    for _ in range(110):
        x = rng.uniform(720, 1200)
        ytop = 800 - (x - 700) * 0.38
        y = rng.uniform(max(ytop, 600), 800)
        b.append(f'<path d="M{x:.0f},{y:.0f} l{rng.uniform(-3, 3):.0f},-{rng.uniform(8, 16):.0f}" stroke="#3f6a32" stroke-width="2" stroke-linecap="round"/>')
    defs = (grad("faroe-sea", "#6f94a3", "#36596a") + grad("faroe-grass", "#7aa465", "#4d7a40")
            + grad("faroe-rock", "#55544f", "#3a3935"))
    return svg("faroe", "".join(b), ("#b4c0c8", "#e4e8ea"), defs=defs)


# ---------------------------------------------------------------- Chamonix: Mont Blanc and the Aiguille du Midi
def chamonix():
    rng = random.Random(7)
    b = []
    b.append(glow(820, 300, 620, 260, "#fbe7d6", 0.55))
    b.append(clouds(rng, 3, 70, 170, opacity=0.5))
    # Far ridge, then the Mont Blanc massif: a broad snow dome on the right.
    b.append(poly(ridge(0, W, 580, rng, [(0.15, 0.12, 0.6), (0.45, 0.1, 0.5), (0.8, 0.2, 0.7)], 150, jag=6), "#a9b8c9"))
    dome = [(380, 580), (560, 330), (700, 250), (790, 205), (860, 190), (930, 200), (1030, 250), (1130, 320), (1200, 360), (1200, 580)]
    b.append(poly(dome, "#f4f7fa"))
    b.append(poly([(860, 190), (930, 200), (1030, 250), (1130, 320), (1200, 360), (1200, 580), (900, 580)], "#24364d", opacity="0.10"))
    for x0, y0 in ((640, 300), (760, 250), (980, 260), (1090, 320)):  # rock bands showing through the snow
        b.append(f'<path d="M{x0},{y0} q{rng.uniform(10, 30):.0f},{rng.uniform(40, 70):.0f} {rng.uniform(-10, 20):.0f},{rng.uniform(110, 150):.0f}" '
                 f'fill="none" stroke="#7b8796" stroke-width="{rng.uniform(5, 9):.0f}" stroke-linecap="round" opacity="0.35"/>')
    # The Bossons glacier, tumbling from the dome toward the valley.
    b.append(f'<path d="M840,215 C820,300 760,400 730,560 L810,560 C830,400 860,300 870,215 Z" fill="#e3edf6"/>')
    b.append(f'<path d="M760,420 l20,-6 M772,380 l22,-6 M790,330 l20,-5" stroke="#b9cde0" stroke-width="4" stroke-linecap="round"/>')
    # The Aiguille du Midi: granite needles on the left, the summit station on the tallest.
    needles = [(100, 580), (170, 360), (200, 300), (215, 210), (232, 150), (250, 214), (272, 260), (300, 230), (330, 320), (380, 300), (430, 400), (500, 580)]
    b.append(poly(needles, "#5f6670"))
    b.append(poly([(232, 150), (250, 214), (272, 260), (300, 230), (330, 320), (380, 300), (430, 400), (500, 580), (300, 580)], "#24364d", opacity="0.22"))
    b.append(poly([(200, 300), (215, 210), (232, 150), (240, 190), (222, 240)], "#f4f7fa", opacity="0.85"))
    b.append(f'<rect x="222" y="128" width="22" height="24" rx="2" fill="#3b3a37"/><path d="M233,128 L233,104" stroke="#3b3a37" stroke-width="3"/>')
    # The cable car line down to the valley, with one cabin on it.
    b.append(f'<path d="M244,146 Q520,420 780,520" fill="none" stroke="#3b3a37" stroke-width="1.6" opacity="0.7"/>')
    b.append(f'<rect x="520" y="372" width="18" height="14" rx="3" fill="#c8402f"/><path d="M529,366 L529,372" stroke="#3b3a37" stroke-width="2"/>')
    b.append(f'<rect x="768" y="512" width="26" height="18" rx="2" fill="#3b3a37"/>')  # the valley station
    # Snowfields and dark pine forest on the lower slopes.
    b.append(f'<path d="M0,560 C240,500 520,540 760,520 S1060,500 1200,530 L1200,800 L0,800 Z" fill="#e9eff5"/>')
    for i in range(46):
        x = rng.uniform(0, W)
        y = 545 - 18 * math.sin(x / 210) + rng.uniform(-6, 26)
        h = rng.uniform(30, 58)
        b.append(poly([(x - h * 0.26, y), (x, y - h), (x + h * 0.26, y)], rng.choice(("#2f4a3c", "#294235", "#365443"))))
    # The valley floor, ski tracks and a few snow-roofed chalets.
    b.append(f'<path d="M0,650 C260,610 560,670 820,630 S1100,610 1200,640 L1200,800 L0,800 Z" fill="#fbfcfd"/>')
    for d in ("M90,800 C200,720 240,690 330,660", "M140,800 C250,720 300,690 380,662"):
        b.append(f'<path d="{d}" fill="none" stroke="#d3deea" stroke-width="3" stroke-linecap="round"/>')
    for cx, cy, w in ((560, 690, 70), (650, 678, 56), (930, 668, 64), (1030, 690, 74)):
        h = w * 0.55
        b.append(f'<rect x="{cx - w / 2:.0f}" y="{cy - h:.0f}" width="{w}" height="{h:.0f}" fill="#8a5a3b"/>')
        b.append(f'<rect x="{cx - w * 0.18:.0f}" y="{cy - h * 0.62:.0f}" width="{w * 0.14:.0f}" height="{h * 0.3:.0f}" fill="#f1c76b"/>')
        b.append(poly([(cx - w * 0.66, cy - h + 2), (cx, cy - h - w * 0.42), (cx + w * 0.66, cy - h + 2)], "#f7f9fb"))
        b.append(f'<path d="M{cx - w * 0.66:.0f},{cy - h + 2:.0f} L{cx + w * 0.66:.0f},{cy - h + 2:.0f}" stroke="#c8d4e2" stroke-width="3"/>')
    b.append(f'<ellipse cx="800" cy="702" rx="380" ry="10" fill="#c8d4e2" opacity="0.45"/>')
    return svg("chamonix", "".join(b), ("#9fc0de", "#e8f0f7"))


# ---------------------------------------------------------------- Garibaldi: the lake below the Black Tusk
def garibaldi():
    rng = random.Random(8)
    b = []
    b.append(clouds(rng, 4, 70, 190, opacity=0.7))
    # Snow peaks and glaciers across the lake (the Guard, Sphinx and Garibaldi massif)
    back = ridge(0, W, 470, rng, [(0.18, 0.1, 0.75), (0.42, 0.09, 1.0), (0.62, 0.1, 0.85), (0.86, 0.12, 0.7)], 260, jag=10, step=16)
    b.append(poly(back, "#7f8ea1"))
    # Snowcaps: white above a ragged snowline, cut to the peaks' own shape
    line = [(x, 330 + 26 * math.sin(x / 37) + rng.uniform(-14, 14)) for x in range(0, W + 1, 24)]
    b.append(f'<defs><clipPath id="garibaldi-peaks">{poly(back, "#000")}</clipPath></defs>'
             f'<g clip-path="url(#garibaldi-peaks)">{poly([(0, 0), (W, 0)] + line[::-1], "#f3f6f9")}'
             f'{poly([(600, 0), (W, 0)] + [p for p in line[::-1] if p[0] >= 600], "#d5dde6")}</g>')
    b.append(poly([(260, 470), (420, 400), (560, 430), (700, 380), (860, 420), (960, 470)], "#e8eef4", opacity="0.85"))  # the Sphinx Glacier tongue
    # The Black Tusk: a dark volcanic spire on its ridge, at the left
    tusk_ridge = ridge(0, 420, 500, rng, [(0.35, 0.3, 0.8)], 120, jag=4)
    b.append(poly(tusk_ridge, "#5b5048"))
    b.append(poly([(150, 400), (166, 300), (172, 252), (186, 236), (198, 248), (206, 236), (214, 254), (222, 306), (240, 400)], "#2f2a28"))
    b.append(poly([(198, 248), (206, 236), (214, 254), (222, 306), (240, 400), (210, 400)], "#4a423d"))
    # Garibaldi Lake: milky turquoise glacial water
    b.append(f'<rect x="0" y="470" width="{W}" height="200" fill="#36b2b5"/>')
    b.append(f'<rect x="0" y="470" width="{W}" height="30" fill="#5cc6c4" opacity="0.7"/>')
    refl = [(x, 470 + (470 - y) * 0.35) for x, y in back]
    b.append(poly(refl, "#2f9ea3", opacity="0.5"))
    for _ in range(34):
        x, y = rng.uniform(0, W), rng.uniform(500, 660)
        b.append(f'<path d="M{x:.0f},{y:.0f} l{rng.uniform(30, 80):.0f},0" stroke="#a8e3e0" stroke-width="2.5" opacity="0.6" stroke-linecap="round"/>')
    # The near shore: a meadow and subalpine firs
    b.append(f'<path d="M0,660 C220,630 520,680 780,650 S1080,630 1200,650 L1200,800 L0,800 Z" fill="#6f9a58"/>')
    b.append(f'<path d="M0,720 C300,690 640,740 940,705 S1150,700 1200,710 L1200,800 L0,800 Z" fill="#55804a"/>')
    for x, base, h in ((70, 700, 170), (150, 690, 120), (1040, 690, 190), (1130, 700, 150), (980, 700, 110)):
        for k in range(5):
            w = h * (0.36 - k * 0.06)
            y = base - k * h * 0.2
            b.append(poly([(x - w, y), (x, y - h * 0.32), (x + w, y)], "#2b4a37"))
    for _ in range(40):  # wildflowers in the meadow
        x, y = rng.uniform(0, W), rng.uniform(690, 790)
        b.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rng.uniform(2.5, 4.5):.1f}" fill="{rng.choice(("#e8d35a", "#d65f7a", "#f4f1ea", "#8e6fc4"))}"/>')
    return svg("garibaldi", "".join(b), ("#9fc4e0", "#e9f1f7"))


# ---------------------------------------------------------------- Glacier: Wild Goose Island in St. Mary Lake
def glacier():
    rng = random.Random(9)
    b = []
    b.append(glow(820, 300, 520, 200, "#ffe2b8", 0.55))
    b.append(clouds(rng, 3, 80, 180, colour="#fff4e6", opacity=0.7))
    # Layered peaks around the lake: far, middle, near
    far = ridge(0, W, 470, rng, [(0.2, 0.08, 0.8), (0.4, 0.07, 1.0), (0.62, 0.09, 0.9), (0.85, 0.08, 0.75)], 290, jag=9, step=14)
    b.append(poly(far, "#8a92a8"))
    for x, y in far[1:-1:3]:
        if y < 300 and rng.random() < 0.7:  # lingering snow in the couloirs
            b.append(f'<path d="M{x:.0f},{y + 6:.0f} L{x + rng.uniform(-12, 12):.0f},{y + rng.uniform(40, 90):.0f}" stroke="#f3f5f8" stroke-width="5" stroke-linecap="round" opacity="0.9"/>')
    mid = ridge(0, W, 490, rng, [(0.1, 0.12, 0.8), (0.75, 0.14, 0.7), (0.95, 0.08, 0.9)], 170, jag=5)
    b.append(poly(mid, "#5f6a7c"))
    b.append(poly([(0, 490), (0, 330), (110, 300), (230, 360), (330, 430), (420, 490)], "#3f4a3c"))  # forested slope at the left
    for _ in range(70):
        x = rng.uniform(0, 400); y = rng.uniform(340 + x * 0.3, 490)
        h = rng.uniform(16, 30)
        b.append(poly([(x - h * 0.28, y), (x, y - h), (x + h * 0.28, y)], "#2a3a2c"))
    # St. Mary Lake, deep blue, mirroring the peaks
    b.append(f'<rect x="0" y="488" width="{W}" height="{H - 488}" fill="#3f6f95"/>')
    refl = [(x, 488 + (488 - y) * 0.5) for x, y in far]
    b.append(poly(refl, "#5a7f9e", opacity="0.55"))
    for _ in range(46):
        x, y = rng.uniform(0, W), rng.uniform(520, 790)
        b.append(f'<path d="M{x:.0f},{y:.0f} l{rng.uniform(30, 90):.0f},0" stroke="#a9c8de" stroke-width="2.5" opacity="0.55" stroke-linecap="round"/>')
    # Wild Goose Island: a small rocky island with a handful of conifers
    ix, iy = 640, 600
    b.append(f'<ellipse cx="{ix}" cy="{iy}" rx="70" ry="16" fill="#5b4a3a"/>')
    b.append(f'<ellipse cx="{ix}" cy="{iy + 8}" rx="84" ry="10" fill="#2f5470" opacity="0.6"/>')
    for dx, h in ((-44, 54), (-26, 78), (-8, 96), (10, 84), (28, 66), (44, 48)):
        x = ix + dx
        for k in range(4):
            w = h * (0.3 - k * 0.06)
            y = iy - 6 - k * h * 0.22
            b.append(poly([(x - w, y), (x, y - h * 0.34), (x + w, y)], "#23402e"))
        b.append(poly([(x - h * 0.2, iy + 10), (x, iy + 10 + h * 0.5), (x + h * 0.2, iy + 10)], "#23402e", opacity="0.35"))
    return svg("glacier", "".join(b), ("#f6d7b4", "#dfe9f2"))


# ---------------------------------------------------------------- Moorea: Opunohu Bay's peaks over the lagoon
def moorea():
    rng = random.Random(10)
    b = []
    b.append(clouds(rng, 4, 60, 170, opacity=0.75))
    # The jagged volcanic peaks, with Mouaroa's shark-tooth spire in the middle
    back = ridge(0, W, 470, rng, [(0.12, 0.1, 0.6), (0.3, 0.07, 0.8), (0.72, 0.08, 0.85), (0.9, 0.09, 0.65)], 240, jag=10, step=14)
    b.append(poly(back, "#3f7a52"))
    b.append(poly([(458, 506), (540, 300), (566, 180), (580, 150), (592, 172), (612, 240), (650, 340), (734, 506)], "#2f6544"))
    b.append(poly([(580, 150), (592, 172), (612, 240), (650, 340), (734, 506), (624, 506)], "#285a3c"))
    front = ridge(0, W, 500, rng, [(0.22, 0.16, 0.7), (0.78, 0.18, 0.75)], 120, jag=4)
    b.append(poly(front, "#4f9461"))
    for x, y in front[1:-1:2]:  # trees on the lower slopes
        if rng.random() < 0.7:
            b.append(f'<circle cx="{x:.0f}" cy="{y + rng.uniform(6, 30):.0f}" r="{rng.uniform(8, 16):.0f}" fill="#3d8152" opacity="0.8"/>')
    # The lagoon: turquoise in the shallows, deep blue past the reef
    b.append(f'<rect x="0" y="500" width="{W}" height="{H - 500}" fill="#3ec8c4"/>')
    b.append(f'<path d="M0,500 C300,530 700,515 1200,505 L1200,560 C800,575 400,560 0,575 Z" fill="#6fdad2" opacity="0.8"/>')
    b.append(f'<path d="M0,700 C320,680 760,700 1200,684 L1200,800 L0,800 Z" fill="#2a8fb0"/>')
    for _ in range(40):
        x, y = rng.uniform(0, W), rng.uniform(560, 690)
        b.append(f'<path d="M{x:.0f},{y:.0f} l{rng.uniform(30, 80):.0f},0" stroke="#b6eee8" stroke-width="2.5" opacity="0.6" stroke-linecap="round"/>')
    # Overwater bungalows on a curving jetty
    jetty = [(140 + i * 74, 612 - 6 * math.sin(i / 2.2)) for i in range(9)]
    b.append(f'<polyline points="{pts(jetty)}" fill="none" stroke="#8a6a45" stroke-width="7"/>')
    for x, y in jetty[1:]:
        for sx in (x - 22, x + 22):
            b.append(f'<line x1="{sx:.0f}" y1="{y - 4:.0f}" x2="{sx:.0f}" y2="{y + 30:.0f}" stroke="#6b4f33" stroke-width="4"/>')
        b.append(f'<rect x="{x - 28:.0f}" y="{y - 30:.0f}" width="56" height="28" fill="#c9a26b"/>')
        b.append(poly([(x - 36, y - 30), (x, y - 58), (x + 36, y - 30)], "#a5793f"))
        b.append(f'<rect x="{x - 8:.0f}" y="{y - 22:.0f}" width="16" height="14" fill="#5a4630"/>')
    # A leaning palm on the beach in front
    b.append(f'<path d="M1080,800 C1070,720 1040,660 990,610" fill="none" stroke="#7a5a3a" stroke-width="14" stroke-linecap="round"/>')
    for a, l in ((-2.6, 120), (-2.1, 140), (-1.5, 130), (-0.9, 120), (-0.3, 100), (2.9, 110)):
        x2, y2 = 990 + l * math.cos(a), 610 + l * math.sin(a) * 0.6
        b.append(f'<path d="M990,610 Q{(990 + x2) / 2:.0f},{min(610, y2) - 30:.0f} {x2:.0f},{y2 + 20:.0f}" fill="none" stroke="#2f7a44" stroke-width="12" stroke-linecap="round"/>')
    b.append(f'<path d="M900,800 C980,780 1100,770 1200,775 L1200,800 Z" fill="#efe0b9"/>')
    return svg("moorea", "".join(b), ("#7fc0e6", "#e6f4fa"))


# ---------------------------------------------------------------- Mexico City: Palacio de Bellas Artes in jacaranda season
def mexico_city():
    rng = random.Random(11)
    b = []
    b.append(glow(600, 420, 700, 260, "#ffe9c7", 0.6))
    b.append(clouds(rng, 3, 70, 160, opacity=0.6))
    # Popocatépetl, faint on the horizon, and the Torre Latinoamericana to the right
    b.append(poly([(-40, 470), (160, 330), (200, 318), (240, 330), (470, 470)], "#b9c3d6", opacity="0.7"))
    b.append(poly([(160, 330), (200, 318), (240, 330), (222, 352), (200, 342), (178, 352)], "#f4f6fa", opacity="0.8"))
    b.append(f'<rect x="958" y="200" width="70" height="300" fill="#8e9bb0"/><rect x="972" y="170" width="42" height="34" fill="#8e9bb0"/>'
             f'<rect x="988" y="120" width="10" height="52" fill="#8e9bb0"/>')
    for y in range(214, 500, 16):
        b.append(f'<line x1="962" y1="{y}" x2="1024" y2="{y}" stroke="#a9b5c8" stroke-width="3"/>')
    # The palace: white marble, a wide base with arched bays and columns
    b.append(f'<rect x="150" y="420" width="900" height="200" fill="#f1ece2"/>')
    b.append(f'<rect x="150" y="410" width="900" height="16" fill="#e2dacb"/>')
    b.append(f'<rect x="420" y="360" width="360" height="62" fill="#f6f2ea"/>')
    b.append(f'<rect x="410" y="352" width="380" height="12" fill="#e2dacb"/>')
    for x in range(180, 1030, 60):
        if 430 < x < 770:
            continue
        b.append(f'<rect x="{x}" y="450" width="14" height="150" fill="#ddd4c3"/>')
    for x in range(450, 760, 52):  # the central arches
        b.append(f'<path d="M{x},600 V500 a22,22 0 0 1 44,0 V600 Z" fill="#c7b9a2"/>')
        b.append(f'<path d="M{x + 6},600 V504 a16,16 0 0 1 32,0 V600 Z" fill="#7d6a52"/>')
    # The domes: orange and gold tiles in bands, the big one in the middle
    def dome(cx, base, rx, ry, top):
        b.append(f'<path d="M{cx - rx},{base} A{rx},{ry} 0 0 1 {cx + rx},{base} Z" fill="#e0912f"/>')
        for k in range(1, 4):  # bands of yellow tiles
            r = rx * (1 - k * 0.22)
            b.append(f'<path d="M{cx - r:.0f},{base} A{r:.0f},{ry * (1 - k * 0.18):.0f} 0 0 1 {cx + r:.0f},{base}" fill="none" stroke="#f5c542" stroke-width="5" opacity="0.9"/>')
        for k in range(-3, 4):  # ribs
            b.append(f'<path d="M{cx + k * rx / 3.6:.0f},{base} Q{cx + k * rx / 6:.0f},{base - ry * 0.8:.0f} {cx},{base - ry}" fill="none" stroke="#b5641d" stroke-width="3"/>')
        b.append(f'<rect x="{cx - 8}" y="{base - ry - top}" width="16" height="{top}" fill="#d9a441"/>')
        b.append(f'<circle cx="{cx}" cy="{base - ry - top}" r="9" fill="#d9a441"/>')
    b.append(f'<rect x="490" y="300" width="220" height="56" fill="#f1ece2"/>')  # the drum under the big dome
    for x in range(500, 710, 26):
        b.append(f'<rect x="{x}" y="308" width="10" height="40" fill="#ddd4c3"/>')
    dome(600, 302, 130, 120, 40)
    dome(250, 412, 62, 50, 22)
    dome(950, 412, 62, 50, 22)
    # The plaza, and jacarandas in bloom framing it
    b.append(f'<rect x="0" y="618" width="{W}" height="{H - 618}" fill="#d8cdbb"/>')
    for i in range(0, W, 80):
        b.append(f'<line x1="{i}" y1="618" x2="{i - 140}" y2="800" stroke="#c9bca6" stroke-width="2"/>')
    for cx, cy, sc in ((50, 560, 1.0), (1150, 570, 1.0), (380, 660, 0.45), (820, 660, 0.45)):
        b.append(f'<path d="M{cx},{cy + 200 * sc:.0f} C{cx - 6},{cy + 120 * sc:.0f} {cx + 8},{cy + 60 * sc:.0f} {cx},{cy:.0f}" fill="none" stroke="#5b4636" stroke-width="{14 * sc:.0f}" stroke-linecap="round"/>')
        for _ in range(int(26 * sc)):
            x, y = cx + rng.gauss(0, 70 * sc), cy - 30 * sc + rng.gauss(0, 42 * sc)
            col = rng.choice(("#8b6fc9", "#9d82d6", "#a98fe0", "#7a5fb8"))
            b.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rng.uniform(26, 46) * sc:.0f}" fill="{col}" opacity="0.92"/>')
    for _ in range(120):  # fallen petals on the plaza
        x, y = rng.uniform(0, W), rng.uniform(630, 790)
        b.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rng.uniform(3, 7):.0f}" ry="2.5" fill="#9d82d6" opacity="0.8"/>')
    return svg("mexico-city", "".join(b), ("#7fb1e0", "#f3e9d8"))


# ---------------------------------------------------------------- Azores: the twin lakes of Sete Cidades
def azores():
    rng = random.Random(27)
    b = []
    b.append(clouds(rng, 5, 60, 220, opacity=0.75))
    b.append(f'<rect x="0" y="300" width="{W}" height="40" fill="#5d8fb8" opacity="0.5"/>')  # the Atlantic on the horizon
    # The far crater rim, then the crater floor
    b.append(poly(ridge(0, W, 420, rng, [(0.1, 0.2, 0.8), (0.5, 0.35, 0.55), (0.9, 0.2, 0.9)], 120, jag=3), "#4f7d4a"))
    b.append(f'<path d="M0,420 C300,400 900,400 1200,420 L1200,640 L0,640 Z" fill="#6a9a52"/>')
    # The two lakes, blue and green, joined by a narrow bridge
    b.append(f'<path d="M150,500 C170,450 330,430 470,446 C540,454 560,480 548,510 C530,550 400,566 280,556 C190,548 140,530 150,500 Z" fill="#3f78a8"/>')
    b.append(f'<path d="M560,500 C580,456 760,440 900,452 C1000,462 1040,486 1020,520 C990,560 840,574 700,562 C610,554 548,534 560,500 Z" fill="#3f8a63"/>')
    for x0, x1, col in ((180, 520, "#7aa9cf"), (600, 990, "#78b58f")):
        for _ in range(8):
            x, y = rng.uniform(x0, x1 - 60), rng.uniform(470, 540)
            b.append(f'<path d="M{x:.0f},{y:.0f} l{rng.uniform(20, 60):.0f},0" stroke="{col}" stroke-width="2.5" opacity="0.6" stroke-linecap="round"/>')
    b.append(f'<path d="M540,502 L570,500" stroke="#d9d2c4" stroke-width="6"/>')
    # The village on the shore: white houses with red roofs, and the church spire
    for x in (380, 410, 440, 466, 500, 900, 930):
        y = 560 + rng.uniform(-4, 8)
        b.append(f'<rect x="{x}" y="{y - 14:.0f}" width="22" height="14" fill="#f4f1ea"/>{poly([(x - 2, y - 14), (x + 11, y - 22), (x + 24, y - 14)], "#b8513a")}')
    b.append(f'<rect x="520" y="540" width="12" height="26" fill="#f4f1ea"/>{poly([(518, 540), (526, 524), (534, 540)], "#3b3a37")}')
    # The near slope of the rim, and hydrangeas along the road
    b.append(f'<path d="M0,620 C300,590 800,610 1200,590 L1200,800 L0,800 Z" fill="#3e6d3d"/>')
    b.append(f'<path d="M0,690 C300,670 800,690 1200,680 L1200,800 L0,800 Z" fill="#335d34"/>')
    for _ in range(70):
        x, y = rng.uniform(-20, W + 20), rng.uniform(640, 800)
        r = rng.uniform(16, 30)
        b.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.0f}" fill="{rng.choice(("#6f8fd8", "#8a7fd0", "#a9b8ef", "#5a7cc9", "#b49ad9"))}" opacity="0.95"/>')
        b.append(f'<circle cx="{x - r * 0.3:.0f}" cy="{y - r * 0.3:.0f}" r="{r * 0.35:.0f}" fill="#ffffff" opacity="0.18"/>')
    return svg("azores", "".join(b), ("#8fb4d6", "#e6eef4"))


# ================================================================ Places I've been

def firs(b, rng, n, x0, x1, base, wave, h0, h1, colours):
    for _ in range(n):
        x = rng.uniform(x0, x1)
        y = base + wave(x) + rng.uniform(-6, 18)
        h = rng.uniform(h0, h1)
        b.append(poly([(x - h * 0.24, y), (x, y - h), (x + h * 0.24, y)], rng.choice(colours)))


# ---------------------------------------------------------------- Machu Picchu: the ruins below Huayna Picchu
def machu_picchu():
    rng = random.Random(21)
    b = []
    b.append(glow(300, 220, 520, 240, "#fde2bf", 0.6))
    b.append(clouds(rng, 3, 60, 160, opacity=0.55))
    # Ranges fading into the distance, cloud-forest green up close
    b.append(poly(ridge(0, W, 470, rng, [(0.1, 0.12, 0.7), (0.35, 0.1, 0.9), (0.62, 0.12, 0.8), (0.9, 0.1, 1.0)], 230, jag=8), "#9fb3b8"))
    b.append(poly(ridge(0, W, 520, rng, [(0.05, 0.1, 0.8), (0.3, 0.14, 0.6), (0.85, 0.15, 0.9)], 200, jag=6), "#6f8f84"))
    # Huayna Picchu: the steep sugarloaf behind the city, with its smaller neighbour
    b.append(poly([(560, 560), (640, 420), (700, 300), (735, 215), (760, 196), (790, 212), (830, 300), (880, 420), (960, 520), (1020, 560)], "#3f6b4c"))
    b.append(poly([(760, 196), (790, 212), (830, 300), (880, 420), (960, 520), (1020, 560), (800, 560)], "#24364d", opacity="0.2"))
    b.append(poly([(940, 560), (1010, 470), (1060, 440), (1110, 470), (1200, 540), (1200, 560)], "#4d7a58"))
    # Cloud lying in the valley below
    for cx, cy, rx in ((260, 560, 300), (1000, 575, 260), (620, 590, 220)):
        b.append(glow(cx, cy, rx, 46, "#ffffff", 0.85))
    # The saddle: green terraces stepping down, grey stone walls and roofless houses
    b.append(f'<path d="M0,590 C200,540 420,515 640,518 S1000,555 1200,585 L1200,800 L0,800 Z" fill="#7fa35e"/>')
    for k in range(7):
        y = 610 + k * 28
        b.append(f'<path d="M{-20 + k * 6},{y} C300,{y - 30} 700,{y - 24} {1220 - k * 4},{y + 6}" fill="none" stroke="#5c7f45" stroke-width="5" opacity="0.8"/>')
        b.append(f'<path d="M{-20 + k * 6},{y + 6} C300,{y - 24} 700,{y - 18} {1220 - k * 4},{y + 12}" fill="none" stroke="#9cbc76" stroke-width="3" opacity="0.6"/>')
    for x, y, w, h in ((300, 560, 70, 34), (380, 552, 56, 40), (450, 548, 80, 30), (545, 544, 60, 38), (620, 550, 90, 32),
                       (720, 556, 64, 36), (800, 562, 70, 30), (420, 600, 90, 26), (560, 596, 70, 30), (690, 604, 80, 26)):
        b.append(f'<rect x="{x}" y="{y - h}" width="{w}" height="{h}" fill="#b9b2a4"/>')
        b.append(f'<rect x="{x}" y="{y - h}" width="{w}" height="5" fill="#d8d2c4"/>')
        b.append(poly([(x + w * 0.2, y - h), (x + w * 0.5, y - h - w * 0.35), (x + w * 0.8, y - h)], "#b9b2a4"))  # a gable end
        b.append(f'<rect x="{x + w * 0.42:.0f}" y="{y - h * 0.7:.0f}" width="{w * 0.14:.0f}" height="{h * 0.5:.0f}" fill="#6e675b"/>')
    b.append(f'<path d="M300,575 C420,566 620,560 860,578" fill="none" stroke="#9a9384" stroke-width="3"/>')
    # A llama on the near terrace
    b.append('<g fill="#f3ece0"><ellipse cx="180" cy="712" rx="34" ry="16"/><rect x="200" y="672" width="11" height="40" rx="5"/>'
             '<ellipse cx="212" cy="670" rx="13" ry="8"/><path d="M204,664 l2,-10 l4,9 M214,663 l3,-10 l3,9"/>'
             '<rect x="156" y="722" width="6" height="26"/><rect x="170" y="724" width="6" height="26"/><rect x="190" y="722" width="6" height="26"/><rect x="202" y="720" width="6" height="26"/></g>')
    return svg("machu-picchu", "".join(b), ("#a8c6dc", "#f4e6d2"))


# ---------------------------------------------------------------- Seattle to DC: the open road across the plains
def seattle_to_dc():
    rng = random.Random(22)
    b = []
    b.append(glow(860, 470, 640, 260, "#ffd9a3", 0.75))
    b.append(clouds(rng, 4, 80, 230, colour="#fff3e4", opacity=0.6))
    # Rainier, faint behind us on the left; the plains ahead
    b.append(poly([(-40, 470), (120, 360), (190, 318), (230, 310), (270, 322), (360, 380), (480, 470)], "#b7bfd0", opacity="0.85"))
    b.append(poly([(150, 340), (190, 318), (230, 310), (270, 322), (300, 342), (262, 352), (230, 336), (200, 352)], "#f6f4f1"))
    b.append(poly(ridge(0, W, 480, rng, [(0.3, 0.3, 0.5), (0.75, 0.3, 0.4)], 40, jag=2), "#c9a56b"))
    # The Capitol dome, tiny where the road meets the sky
    b.append(f'<g fill="#e9e1d4"><rect x="836" y="452" width="48" height="12"/><rect x="848" y="440" width="24" height="12"/>'
             f'<path d="M846,440 a14,14 0 0 1 28,0 Z"/><rect x="858" y="418" width="4" height="10"/></g>')
    # Fields, golden near the horizon, greener close by, with a red barn
    b.append(f'<path d="M0,480 L{W},480 L{W},800 L0,800 Z" fill="#d6b56d"/>')
    for k, col in enumerate(("#c7a75f", "#b8a052", "#9fa04c", "#869a48")):
        y = 500 + k * 55
        b.append(f'<path d="M0,{y} C300,{y - 10} 900,{y + 14} {W},{y} L{W},800 L0,800 Z" fill="{col}"/>')
    for _ in range(60):
        y = rng.uniform(560, 790); x = rng.uniform(0, W)
        b.append(f'<path d="M{x:.0f},{y:.0f} l{rng.uniform(-4, 4):.0f},-{rng.uniform(8, 18):.0f}" stroke="#6f7a3a" stroke-width="2" opacity="0.5"/>')
    b.append(f'<rect x="150" y="500" width="54" height="36" fill="#a83b2c"/><path d="M144,502 L177,478 L210,502 Z" fill="#7b2a20"/>'
             f'<rect x="170" y="514" width="14" height="22" fill="#f2e6d3"/><rect x="214" y="488" width="14" height="48" rx="7" fill="#c9c2b6"/>')
    # The road, straight to the horizon, with its centre line
    b.append(poly([(840, 480), (880, 480), (1060, 800), (520, 800)], "#4b4a48"))
    for k in range(9):
        t0, t1 = (k / 9) ** 1.8, ((k + 0.5) / 9) ** 1.8
        y0, y1 = 480 + 320 * t0, 480 + 320 * t1
        x0, x1 = 860 - 70 * t0, 860 - 70 * t1
        b.append(f'<path d="M{x0:.1f},{y0:.1f} L{x1:.1f},{y1:.1f}" stroke="#f1c76b" stroke-width="{1 + 7 * t1:.1f}"/>')
    # A cyclist, heading east
    cx, cy = 900, 650
    b.append(f'<g fill="none" stroke="#1f2a36" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">'
             f'<circle cx="{cx - 46}" cy="{cy + 40}" r="30"/><circle cx="{cx + 46}" cy="{cy + 40}" r="30"/>'
             f'<path d="M{cx - 46},{cy + 40} L{cx - 8},{cy + 40} L{cx + 30},{cy + 2} L{cx - 20},{cy + 2} Z M{cx - 8},{cy + 40} L{cx - 26},{cy - 8} M{cx + 30},{cy + 2} L{cx + 46},{cy + 40} M{cx + 30},{cy + 2} L{cx + 34},{cy - 12} L{cx + 46},{cy - 12}"/></g>')
    b.append(f'<g stroke-linecap="round" stroke-linejoin="round" fill="none">'
             f'<path d="M{cx - 24},{cy - 14} L{cx + 20},{cy - 40} L{cx + 36},{cy - 14}" stroke="#c8402f" stroke-width="13"/>'
             f'<path d="M{cx - 24},{cy - 12} L{cx - 4},{cy + 18} L{cx - 8},{cy + 40}" stroke="#24364d" stroke-width="11"/></g>')
    b.append(f'<circle cx="{cx + 30}" cy="{cy - 58}" r="13" fill="#24364d"/><path d="M{cx + 16},{cy - 62} q14,-18 30,-2" fill="#f1c76b"/>')
    return svg("seattle-to-dc", "".join(b), ("#8fb6db", "#fbe2c2"))


# ---------------------------------------------------------------- Pakistan: the Karakoram Highway through Hunza
def hunza():
    rng = random.Random(23)
    b = []
    b.append(clouds(rng, 3, 60, 150, opacity=0.6))
    # Rakaposhi: a huge snow face filling the sky
    face = [(120, 520), (230, 420), (300, 380), (340, 330), (390, 300), (430, 250), (470, 236), (510, 170), (548, 150), (580, 110), (610, 96), (640, 118), (676, 112), (720, 160), (770, 190), (820, 250), (870, 262), (930, 320), (1000, 352), (1080, 420), (1200, 480), (1200, 560), (120, 560)]
    b.append(poly(face, "#f2f5f8"))
    b.append(poly([(610, 96), (640, 118), (676, 112), (720, 160), (770, 190), (820, 250), (870, 262), (930, 320), (1000, 352), (1080, 420), (1200, 480), (1200, 560), (700, 560)], "#7d93ad", opacity="0.28"))
    for d in ("M560,130 C540,220 500,300 470,420", "M640,120 C660,220 700,300 760,420", "M420,260 C430,330 400,400 380,470"):
        b.append(f'<path d="{d}" fill="none" stroke="#a4b4c6" stroke-width="5" stroke-linecap="round" opacity="0.6"/>')
    # Bare brown valley walls either side
    b.append(poly([(0, 260), (90, 300), (200, 380), (320, 460), (420, 540), (520, 620), (0, 640)], "#8d7258"))
    b.append(poly([(1200, 330), (1120, 380), (1000, 450), (880, 530), (760, 620), (1200, 640)], "#9b7f62"))
    b.append(poly([(0, 400), (160, 450), (300, 520), (420, 600), (0, 640)], "#735c47", opacity="0.6"))
    # The valley floor: orchards and terraced fields
    b.append(f'<path d="M0,600 C260,580 520,610 760,590 S1080,580 1200,600 L1200,800 L0,800 Z" fill="#8aa356"/>')
    for k in range(4):
        y = 640 + k * 38
        b.append(f'<path d="M0,{y} C300,{y - 16} 800,{y + 12} {W},{y - 4}" fill="none" stroke="#6f8a43" stroke-width="4" opacity="0.7"/>')
    # Tall poplars, turning gold, and apricot trees
    for x in (70, 100, 128, 250, 276, 960, 990, 1016, 1100, 1130):
        h = rng.uniform(140, 210); base = 640 + rng.uniform(-8, 10)
        b.append(f'<ellipse cx="{x}" cy="{base - h / 2:.0f}" rx="{h * 0.08:.0f}" ry="{h / 2:.0f}" fill="{rng.choice(("#e0a93a", "#d18f2b", "#e9bd52"))}"/>')
        b.append(f'<path d="M{x},{base:.0f} L{x},{base - h * 0.3:.0f}" stroke="#5a4632" stroke-width="3"/>')
    for _ in range(14):
        x, y = rng.uniform(320, 900), rng.uniform(610, 660)
        b.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rng.uniform(14, 22):.0f}" fill="{rng.choice(("#6f9a45", "#e7a36a", "#7fa84d"))}"/>')
    # The highway, curving up the valley, and a painted truck on it
    b.append('<path d="M-40,780 C260,740 520,720 640,680 S860,630 1000,610" fill="none" stroke="#5a5652" stroke-width="44" stroke-linecap="round"/>')
    b.append('<path d="M-40,780 C260,740 520,720 640,680 S860,630 1000,610" fill="none" stroke="#e8e2d6" stroke-width="3" stroke-dasharray="26 22"/>')
    tx, ty = 470, 700
    b.append(f'<g transform="rotate(-7 {tx} {ty})">'
             f'<rect x="{tx - 80}" y="{ty - 76}" width="110" height="64" rx="6" fill="#e4572e"/>'
             f'<rect x="{tx - 80}" y="{ty - 76}" width="110" height="12" fill="#2a9d8f"/><rect x="{tx - 80}" y="{ty - 40}" width="110" height="8" fill="#f2c14e"/>'
             f'<circle cx="{tx - 50}" cy="{ty - 56}" r="7" fill="#f2c14e"/><circle cx="{tx - 26}" cy="{ty - 56}" r="7" fill="#3d5a80"/><circle cx="{tx - 2}" cy="{ty - 56}" r="7" fill="#f2c14e"/>'
             f'<path d="M{tx + 30},{ty - 12} L{tx + 30},{ty - 66} L{tx + 52},{ty - 66} Q{tx + 70},{ty - 66} {tx + 72},{ty - 40} L{tx + 72},{ty - 12} Z" fill="#2a9d8f"/>'
             f'<rect x="{tx + 40}" y="{ty - 60}" width="22" height="18" rx="2" fill="#cfe6f2"/>'
             f'<path d="M{tx - 84},{ty - 80} Q{tx - 25},{ty - 104} {tx + 34},{ty - 80}" fill="#f2c14e"/>'
             f'<circle cx="{tx - 52}" cy="{ty - 8}" r="13" fill="#1f1d1b"/><circle cx="{tx + 50}" cy="{ty - 8}" r="13" fill="#1f1d1b"/></g>')
    return svg("hunza", "".join(b), ("#5e9bd6", "#d7e8f5"))


# ---------------------------------------------------------------- Yosemite: Tunnel View
def yosemite():
    rng = random.Random(24)
    b = []
    b.append(glow(620, 300, 560, 220, "#fff1dc", 0.5))
    b.append(clouds(rng, 3, 70, 170, opacity=0.6))
    # Half Dome, far up the valley, in haze
    b.append('<path d="M556,470 L560,300 C562,276 590,262 622,268 C668,278 700,330 724,400 L748,470 Z" fill="#a8b4c4"/>')
    b.append('<path d="M556,470 L560,300 C562,286 568,280 576,276 L572,470 Z" fill="#24364d" opacity="0.12"/>')
    b.append(poly(ridge(380, 860, 480, rng, [(0.2, 0.2, 0.5), (0.8, 0.2, 0.6)], 90, jag=4), "#9aa9bb"))
    # El Capitan: the sheer grey wall on the left
    b.append(poly([(0, 640), (0, 190), (120, 168), (230, 172), (300, 190), (340, 260), (370, 400), (420, 560), (460, 640)], "#9a9a94"))
    b.append(poly([(300, 190), (340, 260), (370, 400), (420, 560), (460, 640), (330, 640), (300, 400)], "#24364d", opacity="0.18"))
    for x in (60, 120, 190, 250):
        b.append(f'<path d="M{x},{180 + rng.uniform(0, 10):.0f} C{x + 10},300 {x - 6},420 {x + 14},620" fill="none" stroke="#7d7d78" stroke-width="3" opacity="0.45"/>')
    # Cathedral Rocks on the right, with Bridalveil Fall
    b.append(poly([(1200, 640), (1200, 220), (1120, 230), (1040, 270), (960, 330), (900, 420), (860, 520), (820, 640)], "#8f8c85"))
    b.append(poly([(1040, 270), (1000, 300), (960, 330), (900, 420), (860, 520), (820, 640), (960, 640)], "#24364d", opacity="0.15"))
    b.append(f'<path d="M940,372 C936,440 944,520 940,600" fill="none" stroke="#f4f8fb" stroke-width="9" stroke-linecap="round" opacity="0.9"/>')
    b.append(glow(940, 600, 60, 26, "#ffffff", 0.8))
    # The valley: pines all the way to the walls
    b.append(f'<path d="M0,600 C300,570 900,570 1200,600 L1200,800 L0,800 Z" fill="#3d5a44"/>')
    firs(b, rng, 120, -20, W + 20, 610, lambda x: 0, 40, 90, ("#2f4a3c", "#294235", "#365443", "#3e5e47"))
    b.append(f'<path d="M0,700 C300,680 900,690 1200,700 L1200,800 L0,800 Z" fill="#263d30"/>')
    firs(b, rng, 50, -20, W + 20, 720, lambda x: 0, 70, 140, ("#1f3328", "#233a2d"))
    return svg("yosemite", "".join(b), ("#86b2dc", "#e8f1f8"))


# ---------------------------------------------------------------- Japan: Mount Fuji behind the Chureito Pagoda
def japan():
    rng = random.Random(25)
    b = []
    b.append(glow(500, 360, 600, 240, "#ffe6e6", 0.55))
    b.append(clouds(rng, 3, 70, 160, opacity=0.55))
    # Fuji: a wide cone with its snowcap
    cone = [(40, 580), (300, 400), (440, 240), (480, 206), (560, 206), (600, 240), (740, 400), (1000, 580)]
    b.append(poly(cone, "#6f84a8"))
    b.append(poly([(480, 206), (560, 206), (600, 240), (650, 300), (610, 292), (580, 316), (548, 288), (520, 320), (494, 290), (460, 312), (430, 296), (390, 300), (440, 240)], "#f6f8fb"))
    b.append(poly([(520, 206), (560, 206), (600, 240), (740, 400), (1000, 580), (700, 580)], "#24364d", opacity="0.15"))
    b.append(f'<ellipse cx="520" cy="470" rx="420" ry="24" fill="#ffffff" opacity="0.35"/>')
    # Forested hills, then the pagoda on its slope at the right
    b.append(poly(ridge(0, W, 620, rng, [(0.15, 0.2, 0.5), (0.85, 0.25, 1.0)], 200, jag=3), "#4f6b4c"))
    b.append(f'<path d="M0,600 C300,580 900,590 1200,575 L1200,800 L0,800 Z" fill="#5f7d55"/>')
    px, base = 900, 560
    for k in range(5):
        w = 130 - k * 16; y = base - k * 46
        b.append(f'<rect x="{px - w * 0.36:.0f}" y="{y - 40:.0f}" width="{w * 0.72:.0f}" height="44" fill="#c8402f"/>')
        b.append(f'<rect x="{px - w * 0.2:.0f}" y="{y - 32:.0f}" width="{w * 0.4:.0f}" height="20" fill="#f1e4cf" opacity="0.8"/>')
        b.append(f'<path d="M{px - w * 0.72:.0f},{y - 36:.0f} Q{px},{y - 56:.0f} {px + w * 0.72:.0f},{y - 36:.0f} L{px + w * 0.5:.0f},{y - 48:.0f} L{px - w * 0.5:.0f},{y - 48:.0f} Z" fill="#3b3a37"/>')
    b.append(f'<path d="M{px},{base - 5 * 46 - 40} L{px},{base - 5 * 46 - 84}" stroke="#3b3a37" stroke-width="5"/>')
    for k in range(3):
        b.append(f'<circle cx="{px}" cy="{base - 5 * 46 - 52 - k * 10}" r="4" fill="#3b3a37"/>')
    # Cherry blossom in the foreground
    for _ in range(80):
        x = rng.choice((rng.uniform(-40, 380), rng.uniform(980, 1240)))
        y = rng.uniform(560, 820)
        b.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rng.uniform(26, 50):.0f}" fill="{rng.choice(("#f6c6d0", "#f2b3c2", "#fbdde3", "#eea7b8"))}" opacity="0.92"/>')
    b.append(f'<path d="M0,700 C60,680 120,690 200,650 M1200,720 C1140,700 1080,710 1020,670" fill="none" stroke="#5a3e33" stroke-width="10" stroke-linecap="round"/>')
    for _ in range(40):
        x, y = rng.uniform(0, W), rng.uniform(300, 760)
        b.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="4" ry="2.5" fill="#f6c6d0" transform="rotate({rng.uniform(0, 180):.0f} {x:.0f} {y:.0f})"/>')
    return svg("japan", "".join(b), ("#9cbbe0", "#f7e5e2"))


# ---------------------------------------------------------------- Florence: the Duomo over the rooftops
def florence():
    rng = random.Random(26)
    b = []
    b.append(glow(700, 420, 640, 260, "#ffd8a8", 0.7))
    b.append(clouds(rng, 3, 70, 170, colour="#fff3e6", opacity=0.55))
    # Tuscan hills, with cypresses
    b.append(poly(ridge(0, W, 500, rng, [(0.15, 0.25, 0.7), (0.6, 0.3, 0.9), (0.95, 0.2, 0.6)], 130, jag=2), "#8f9f78"))
    for x in (90, 110, 1040, 1064, 1150):
        y = 500 - 130 * 0.6 + rng.uniform(-10, 20)
        b.append(f'<ellipse cx="{x}" cy="{y:.0f}" rx="8" ry="34" fill="#3f5a3c"/>')
    # Giotto's campanile
    cx, top = 340, 230
    b.append(f'<rect x="{cx - 34}" y="{top}" width="68" height="360" fill="#efe6d6"/>')
    for k in range(5):
        y = top + 30 + k * 66
        b.append(f'<rect x="{cx - 34}" y="{y}" width="68" height="6" fill="#4f7a5c"/><rect x="{cx - 34}" y="{y + 10}" width="68" height="4" fill="#d88c8c"/>')
    for y in (top + 40, top + 108):
        b.append(f'<rect x="{cx - 16}" y="{y}" width="32" height="52" rx="16" fill="#5b5148"/>')
    b.append(f'<rect x="{cx - 40}" y="{top - 10}" width="80" height="12" fill="#e2d6c2"/>')
    # The cathedral and Brunelleschi's dome
    b.append(f'<rect x="420" y="420" width="560" height="170" fill="#efe6d6"/>')
    for x in range(430, 980, 46):
        b.append(f'<rect x="{x}" y="430" width="6" height="160" fill="#4f7a5c" opacity="0.8"/>')
    b.append(f'<rect x="420" y="452" width="560" height="6" fill="#d88c8c"/>')
    b.append(f'<rect x="590" y="330" width="240" height="96" fill="#e7dcc8"/>')
    for x in range(604, 830, 36):
        b.append(f'<circle cx="{x + 8}" cy="372" r="9" fill="#5b5148"/>')
    b.append(f'<path d="M580,334 C580,200 640,140 710,128 C780,140 840,200 840,334 Z" fill="#c96a3c"/>')
    for d in ("M710,128 L710,334", "M710,128 C660,170 630,250 628,334", "M710,128 C760,170 790,250 792,334"):
        b.append(f'<path d="{d}" fill="none" stroke="#f3ece0" stroke-width="7"/>')
    b.append(f'<rect x="576" y="326" width="268" height="10" fill="#f3ece0"/>')
    b.append(f'<rect x="694" y="96" width="32" height="34" fill="#f3ece0"/><path d="M690,96 Q710,76 730,96 Z" fill="#f3ece0"/>'
             f'<path d="M710,80 L710,58" stroke="#d1a645" stroke-width="5"/><circle cx="710" cy="56" r="7" fill="#d1a645"/>')
    # Terracotta rooftops crowding the foreground
    for row, y0 in enumerate((560, 620, 690)):
        x = -30 + row * 20
        while x < W + 40:
            w = rng.uniform(70, 140); h = rng.uniform(40, 80); y = y0 + rng.uniform(-10, 14)
            wall = rng.choice(("#ecd9b8", "#e6c79a", "#f0e2c8", "#dcb98a"))
            b.append(f'<rect x="{x:.0f}" y="{y:.0f}" width="{w:.0f}" height="{H - y:.0f}" fill="{wall}"/>')
            b.append(poly([(x - 6, y + 2), (x + w * 0.5, y - h * 0.4), (x + w + 6, y + 2)], rng.choice(("#b85a36", "#c4683f", "#a94f30"))))
            for k in range(int(w // 34)):
                b.append(f'<rect x="{x + 12 + k * 34:.0f}" y="{y + 18:.0f}" width="12" height="20" fill="#6b5446" opacity="0.8"/>')
            x += w + rng.uniform(-6, 4)
    return svg("florence", "".join(b), ("#86b0d8", "#f6e2c8"))


# ---------------------------------------------------------------- Kilimanjaro: Kibo above the clouds and the savanna
def kilimanjaro():
    rng = random.Random(28)
    b = []
    b.append(glow(620, 380, 700, 260, "#ffd6a0", 0.7))
    # Kibo: the broad, flat-topped cone, with Mawenzi's ragged peak to its left
    b.append(poly([(60, 470), (180, 380), (230, 330), (250, 300), (270, 316), (290, 296), (310, 330), (340, 360), (420, 420), (480, 470)], "#6b6f86"))
    kibo = [(160, 500), (380, 380), (520, 300), (600, 262), (640, 250), (820, 248), (880, 262), (960, 300), (1100, 380), (1260, 500)]
    b.append(poly(kibo, "#5d6480"))
    b.append(poly([(820, 248), (880, 262), (960, 300), (1100, 380), (1260, 500), (900, 500)], "#24364d", opacity="0.2"))
    # The summit snowcap: white along the crater rim, its lower edge broken into the remaining icefields
    edge = [(960, 300), (930, 318), (912, 300), (890, 336), (860, 300), (836, 322), (810, 290), (780, 312), (752, 286), (724, 300), (700, 280), (672, 298), (640, 284), (612, 310), (590, 292), (560, 318), (548, 306)]
    b.append(poly([(548, 306), (600, 262), (640, 250), (820, 248), (880, 262), (960, 300)] + edge, "#f4f7fa"))
    b.append(poly([(820, 248), (880, 262), (960, 300), (930, 318), (912, 300), (890, 336), (860, 300), (836, 322), (820, 280)], "#c9d4e2", opacity="0.6"))
    # A sea of cloud around the mountain's waist
    for _ in range(26):
        x, y = rng.uniform(-60, W + 60), rng.uniform(420, 500)
        b.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rng.uniform(80, 160):.0f}" ry="{rng.uniform(20, 36):.0f}" fill="#fbf3ea" opacity="0.92"/>')
    # The savanna, golden, and flat-topped acacias
    b.append(f'<path d="M0,520 C300,505 900,515 1200,505 L1200,800 L0,800 Z" fill="#c9a45c"/>')
    b.append(f'<path d="M0,610 C300,590 900,620 1200,600 L1200,800 L0,800 Z" fill="#b48f4a"/>')
    for _ in range(90):
        x, y = rng.uniform(0, W), rng.uniform(530, 790)
        b.append(f'<path d="M{x:.0f},{y:.0f} l{rng.uniform(-4, 4):.0f},-{rng.uniform(8, 16):.0f}" stroke="#8a6b32" stroke-width="2" opacity="0.45"/>')
    for x, base, s in ((140, 640, 1.0), (1010, 620, 1.25), (640, 560, 0.5), (420, 580, 0.6)):
        b.append(f'<path d="M{x},{base} L{x + 4 * s:.0f},{base - 90 * s:.0f} M{x + 2 * s:.0f},{base - 60 * s:.0f} L{x - 30 * s:.0f},{base - 96 * s:.0f} M{x + 3 * s:.0f},{base - 70 * s:.0f} L{x + 40 * s:.0f},{base - 100 * s:.0f}" stroke="#3b2f25" stroke-width="{6 * s:.1f}" stroke-linecap="round"/>')
        b.append(f'<ellipse cx="{x + 4 * s:.0f}" cy="{base - 104 * s:.0f}" rx="{110 * s:.0f}" ry="{16 * s:.0f}" fill="#4a5a32"/>')
        b.append(f'<ellipse cx="{x + 4 * s:.0f}" cy="{base - 110 * s:.0f}" rx="{86 * s:.0f}" ry="{10 * s:.0f}" fill="#5d6e3c"/>')
    # Two elephants crossing below the mountain
    for ex, ey, s in ((560, 690, 1.0), (790, 700, 0.75)):
        b.append(f'<g fill="#6c6660"><ellipse cx="{ex}" cy="{ey}" rx="{56 * s:.0f}" ry="{34 * s:.0f}"/>'
                 f'<circle cx="{ex + 54 * s:.0f}" cy="{ey - 14 * s:.0f}" r="{22 * s:.0f}"/>'
                 f'<path d="M{ex + 70 * s:.0f},{ey - 6 * s:.0f} q{12 * s:.0f},{26 * s:.0f} {2 * s:.0f},{46 * s:.0f}" stroke="#6c6660" stroke-width="{9 * s:.0f}" fill="none" stroke-linecap="round"/>'
                 + "".join(f'<rect x="{ex + dx * s:.0f}" y="{ey + 20 * s:.0f}" width="{14 * s:.0f}" height="{30 * s:.0f}"/>' for dx in (-44, -24, 18, 34)) + '</g>'
                 f'<ellipse cx="{ex + 44 * s:.0f}" cy="{ey - 12 * s:.0f}" rx="{14 * s:.0f}" ry="{18 * s:.0f}" fill="#5a544f"/>')
    return svg("kilimanjaro", "".join(b), ("#7fa9d6", "#f6dcc0"))


# ---------------------------------------------------------------- Acatenango: Fuego erupting across the saddle at dusk
def acatenango():
    rng = random.Random(41)
    b = []
    # Stars coming out over the dusk
    for _ in range(70):
        x, y = rng.uniform(0, W), rng.uniform(0, 300)
        b.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rng.uniform(0.8, 2.2):.1f}" fill="#fff6e8" opacity="{rng.uniform(0.35, 0.9):.2f}"/>')
    b.append(glow(760, 560, 820, 220, "#f3a06a", 0.55))
    # Volcán de Fuego: a steep dark cone across the saddle, glowing at the top
    fuego = [(250, 600), (520, 400), (650, 290), (700, 250), (735, 248), (780, 286), (900, 390), (1200, 590)]
    b.append(poly(fuego, "#2c2633"))
    b.append(poly([(735, 248), (780, 286), (900, 390), (1200, 590), (860, 600)], "#160f1c", opacity="0.35"))
    # Its ash plume, billowing up and drifting
    plume = []
    for k in range(14):
        cx, cy = 718 + k * 9 + rng.uniform(-14, 14), 230 - k * 15 + rng.uniform(-6, 6)
        plume.append(f'<ellipse cx="{cx:.0f}" cy="{cy:.0f}" rx="{30 + k * 5 + rng.uniform(0, 10):.0f}" ry="{20 + k * 3:.0f}" fill="#6d6470" opacity="{0.75 - k * 0.04:.2f}"/>')
    b.append('<g class="drift">' + "".join(plume) + "</g>")
    # The eruption: a glow at the crater, lava running down the flanks, sparks thrown out
    b.append(glow(718, 252, 120, 70, "#ff8a2a", 0.95))
    for d, w in (("M712,256 C700,300 668,340 640,392 S600,450 586,470", 5), ("M728,258 C744,302 770,336 800,374", 4), ("M720,258 C716,296 708,330 700,360", 3)):
        b.append(f'<path d="{d}" fill="none" stroke="#ff7a1f" stroke-width="{w}" stroke-linecap="round" opacity="0.9"/>')
        b.append(f'<path d="{d}" fill="none" stroke="#ffd27a" stroke-width="{max(1, w - 3)}" stroke-linecap="round" opacity="0.8"/>')
    for _ in range(40):
        a, r = rng.uniform(-2.6, -0.5), rng.uniform(20, 110)
        x, y = 718 + r * math.cos(a), 248 + r * math.sin(a) * 1.1
        b.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rng.uniform(1.4, 3.6):.1f}" fill="{rng.choice(("#ffb347", "#ff7a1f", "#ffe08a"))}"/>')
    # A sea of cloud filling the saddle and the valleys below
    for _ in range(30):
        x, y = rng.uniform(-60, W + 60), rng.uniform(560, 630)
        b.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rng.uniform(80, 170):.0f}" ry="{rng.uniform(18, 34):.0f}" fill="#d9c3c8" opacity="0.85"/>')
    b.append(f'<rect x="0" y="610" width="{W}" height="40" fill="#cfb6bd" opacity="0.6"/>')
    # Acatenango's own slope in front, where the tents are pitched
    b.append(f'<path d="M0,640 C220,600 460,650 700,680 S1000,700 1200,720 L1200,800 L0,800 Z" fill="#1f1a24"/>')
    b.append(f'<path d="M0,700 C260,668 520,720 820,740 S1100,760 1200,770 L1200,800 L0,800 Z" fill="#141118"/>')
    for x, base, s in ((170, 668, 1.0), (300, 676, 0.8), (1040, 748, 0.9)):
        b.append(glow(x, base - 22 * s, 70 * s, 40 * s, "#ffb85c", 0.55))
        b.append(poly([(x - 46 * s, base), (x, base - 58 * s), (x + 46 * s, base)], "#d98b3c"))
        b.append(poly([(x - 10 * s, base), (x, base - 34 * s), (x + 10 * s, base)], "#ffd38a"))
    # A small fire between the tents
    b.append(glow(470, 690, 90, 46, "#ff9a3c", 0.8))
    for k in range(3):
        b.append(f'<path d="M{462 + k * 8},{700} q{-6 + k * 4},-18 {2},-{30 - k * 6}" stroke="#ffb347" stroke-width="4" fill="none" stroke-linecap="round"/>')
    return svg("acatenango", "".join(b), ("#1c2547", "#e58a62"))


# ---------------------------------------------------------------- Kathmandu: Boudhanath Stupa, its painted eyes above the prayer flags
def kathmandu():
    rng = random.Random(61)
    b = []
    b.append(glow(600, 260, 640, 260, "#fff3d6", 0.55))
    b.append('<g class="drift">' + clouds(rng, 3, 90, 200, colour="#ffffff", opacity=0.6) + "</g>")
    # Faint Himalaya far behind
    b.append(f'<path d="M0,470 L120,400 L200,430 L300,350 L380,410 L470,380 L560,420 L700,400 L820,330 L900,390 L1000,360 L1100,410 L1200,380 L1200,520 L0,520 Z" fill="#c7d4e6" opacity="0.8"/>')
    b.append(f'<path d="M300,350 L330,372 L316,374 L346,392 L270,372 Z M820,330 L852,356 L836,358 L866,380 L790,356 Z" fill="#f4f7fb" opacity="0.9"/>')
    # The ring of old houses round the stupa
    x = -10
    while x < W:
        w, h = rng.uniform(70, 120), rng.uniform(70, 120)
        col = rng.choice(("#b8613f", "#c9875a", "#a5523a", "#d9b28a", "#8f4a35"))
        b.append(f'<rect x="{x:.0f}" y="{560 - h:.0f}" width="{w:.0f}" height="{h + 40:.0f}" fill="{col}"/>')
        b.append(poly([(x - 6, 562 - h), (x + w / 2, 540 - h), (x + w + 6, 562 - h)], "#6b3b2c"))
        for wx in range(int(x + 12), int(x + w - 16), 26):
            for wy in (575 - h, 610 - h):
                if wy < 560:
                    b.append(f'<rect x="{wx}" y="{wy:.0f}" width="12" height="18" fill="#4a2c22"/>')
        x += w + rng.uniform(0, 8)
    # Plaza
    b.append(f'<rect x="0" y="600" width="{W}" height="200" fill="#d8c8ad"/>')
    b.append(f'<path d="M0,640 L1200,640 M0,700 L1200,700 M0,760 L1200,760" stroke="#c4b393" stroke-width="2"/>')
    # The mandala terraces: three white steps
    for i, (w, y) in enumerate(((1000, 612), (860, 586), (720, 562))):
        b.append(f'<rect x="{600 - w / 2}" y="{y}" width="{w}" height="{36 if i == 0 else 30}" fill="#f6f2ea"/>')
        b.append(f'<rect x="{600 - w / 2}" y="{y}" width="{w}" height="6" fill="#e3dccf"/>')
    # The dome, with its saffron lotus arcs
    b.append(f'<path d="M330,566 A270,230 0 0 1 870,566 Z" fill="#fbf8f2"/>')
    b.append(f'<path d="M360,566 A240,200 0 0 1 840,566 Z" fill="none" stroke="#eeb04a" stroke-width="6" opacity="0.55"/>')
    for k in range(9):
        a = math.pi * (k + 0.5) / 9
        cx, cy = 600 - 230 * math.cos(a), 566 - 190 * math.sin(a)
        b.append(f'<path d="M{cx:.0f},{cy:.0f} q-14,26 0,52 q14,-26 0,-52 Z" fill="#e89a3c" opacity="0.6"/>')
    b.append(f'<path d="M330,566 A270,230 0 0 1 470,370" fill="none" stroke="#e5ddd0" stroke-width="18" opacity="0.6"/>')  # shade on the left
    # The gilded harmika with the eyes
    b.append(f'<rect x="530" y="268" width="140" height="80" fill="#e2b33f"/>')
    b.append(f'<rect x="522" y="340" width="156" height="12" fill="#c9952c"/>')
    for ex in (568, 632):
        b.append(f'<path d="M{ex - 22},300 Q{ex},286 {ex + 22},300 Q{ex},310 {ex - 22},300 Z" fill="#fdfbf6"/>')
        b.append(f'<circle cx="{ex}" cy="299" r="7" fill="#1d3f7a"/>')
        b.append(f'<path d="M{ex - 24},290 Q{ex},276 {ex + 24},288" fill="none" stroke="#1c1b19" stroke-width="4" stroke-linecap="round"/>')
    b.append(f'<path d="M600,306 q-10,10 -2,18 q8,6 2,14" fill="none" stroke="#b4342b" stroke-width="4" stroke-linecap="round"/>')  # the nose, the number one
    b.append(f'<circle cx="600" cy="284" r="4" fill="#b4342b"/>')  # third eye
    # The 13 gilded steps of the spire, then the parasol
    for k in range(13):
        w = 120 - k * 6.5
        b.append(f'<rect x="{600 - w / 2:.1f}" y="{256 - k * 11}" width="{w:.1f}" height="10" fill="{"#e9bd4b" if k % 2 else "#d6a63a"}"/>')
    b.append(poly([(560, 112), (600, 86), (640, 112)], "#e9bd4b"))
    b.append(f'<rect x="566" y="112" width="68" height="10" fill="#b4342b"/>')
    b.append(f'<path d="M600,86 L600,58" stroke="#d6a63a" stroke-width="6" stroke-linecap="round"/><circle cx="600" cy="56" r="7" fill="#e9bd4b"/>')
    # Prayer flags from the spire's top down to the terraces
    colours = ("#2f6fc0", "#f7f4ee", "#c8372d", "#3e9a4c", "#f2c230")
    for tx, ty in ((120, 600), (300, 566), (900, 566), (1080, 600)):
        sx, sy = 600, 70
        n = 22
        mx, my = (sx + tx) / 2, (sy + ty) / 2 + 60
        b.append(f'<path d="M{sx},{sy} Q{mx:.0f},{my:.0f} {tx},{ty}" fill="none" stroke="#7a6a58" stroke-width="1.5"/>')
        for i in range(1, n):
            t = i / n
            px = (1 - t) ** 2 * sx + 2 * (1 - t) * t * mx + t ** 2 * tx
            py = (1 - t) ** 2 * sy + 2 * (1 - t) * t * my + t ** 2 * ty
            b.append(f'<rect x="{px - 6:.1f}" y="{py:.1f}" width="12" height="16" fill="{colours[i % 5]}" opacity="0.92"/>')
    # Pigeons over the plaza
    b.append('<g class="glide">')
    for _ in range(9):
        px, py = rng.uniform(150, 1050), rng.uniform(150, 330)
        if 480 < px < 720:
            continue
        b.append(f'<path d="M{px - 12:.0f},{py:.0f} q6,-8 12,0 q6,-8 12,0" fill="none" stroke="#4a4a52" stroke-width="2.5" stroke-linecap="round"/>')
    b.append("</g>")
    for _ in range(14):  # pigeons on the plaza
        px, py = rng.uniform(40, 1160), rng.uniform(665, 780)
        b.append(f'<ellipse cx="{px:.0f}" cy="{py:.0f}" rx="9" ry="5.5" fill="#7d7f8a"/><circle cx="{px + 8:.0f}" cy="{py - 5:.0f}" r="3.5" fill="#5d606b"/>')
    return svg("kathmandu", "".join(b), ("#7fb2e5", "#f4e7cf"))


# ---------------------------------------------------------------- Chimborazo: the glaciated dome above the páramo at sunrise
def chimborazo():
    rng = random.Random(53)
    b = []
    # Dawn light behind the mountain, a few high clouds catching it
    b.append(glow(640, 300, 760, 300, "#ffd9a8", 0.6))
    b.append(clouds(rng, 3, 80, 170, colour="#fff1e0", opacity=0.55))
    # Chimborazo: a broad, heavy dome with its summits (Veintimilla and Whymper) on top, not a sharp cone
    dome = [(80, 600), (260, 470), (400, 330), (500, 250), (560, 214), (610, 200), (660, 206), (700, 198),
            (750, 212), (820, 262), (930, 360), (1060, 480), (1200, 560), (1200, 620), (80, 620)]
    b.append(poly(dome, "#8c7f86"))
    # Its glaciers: a thick ice cap with tongues running down the gullies
    ice = [(330, 400), (400, 330), (500, 250), (560, 214), (610, 200), (660, 206), (700, 198), (750, 212),
           (820, 262), (930, 360), (980, 410), (930, 420), (880, 380), (850, 430), (800, 390), (760, 440),
           (720, 380), (670, 430), (630, 370), (580, 420), (540, 360), (490, 410), (450, 360), (400, 420), (370, 390)]
    b.append(poly(ice, "#f7f3f1"))
    # Sunlit right faces of the ice, cool shadow on the left
    b.append(poly([(700, 198), (750, 212), (820, 262), (930, 360), (980, 410), (930, 420), (880, 380), (820, 330), (760, 260)], "#ffe6cc", opacity="0.85"))
    b.append(poly([(330, 400), (400, 330), (500, 250), (560, 214), (520, 300), (470, 360), (400, 420), (370, 390)], "#c9d3e3", opacity="0.7"))
    # Crevasse lines across the cap
    for d in ("M520,262 q40,-8 80,4", "M600,240 q50,-10 96,2", "M470,320 q60,-12 120,0", "M690,250 q50,4 90,26", "M760,300 q60,8 110,40"):
        b.append(f'<path d="{d}" fill="none" stroke="#b9c4d6" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>')
    # Dark scree and moraine below the ice
    b.append(poly([(180, 560), (330, 440), (420, 470), (520, 440), (640, 470), (760, 450), (900, 480), (1060, 520), (1200, 570), (1200, 620), (180, 620)], "#6e5f5f", opacity="0.6"))
    # The páramo: rolling golden grassland in front
    b.append(f'<path d="M0,600 C200,560 420,610 640,596 S1000,560 1200,590 L1200,800 L0,800 Z" fill="#c9a45a"/>')
    b.append(f'<path d="M0,670 C240,640 520,690 780,676 S1080,650 1200,670 L1200,800 L0,800 Z" fill="#b08a43"/>')
    b.append(f'<path d="M0,730 C300,712 640,748 900,736 S1120,724 1200,732 L1200,800 L0,800 Z" fill="#8f6d33"/>')
    # Tufts of ichu grass
    for _ in range(90):
        x, y = rng.uniform(0, W), rng.uniform(640, 790)
        h = rng.uniform(10, 22) * (0.6 + (y - 640) / 300)
        b.append(f'<path d="M{x:.0f},{y:.0f} l{-h * 0.35:.1f},{-h:.1f} M{x:.0f},{y:.0f} l0,{-h * 1.1:.1f} M{x:.0f},{y:.0f} l{h * 0.35:.1f},{-h:.1f}" '
                 f'stroke="#e2c07a" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>')
    # The Whymper refuge, a small stone hut on the moraine
    b.append(poly([(872, 560), (872, 540), (886, 528), (900, 540), (900, 560)], "#e9ddd0"))
    b.append(poly([(866, 542), (886, 524), (906, 542)], "#9b3b2e"))
    b.append(f'<rect x="882" y="546" width="7" height="14" fill="#5a4636"/>')
    # Vicuñas grazing: slender bodies, long necks, pale bellies
    def vicuna(x, y, s, flip=1):
        out = []
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="{26 * s:.1f}" ry="{11 * s:.1f}" fill="#b5763a"/>')
        out.append(f'<ellipse cx="{x}" cy="{y + 5 * s:.1f}" rx="{20 * s:.1f}" ry="{5 * s:.1f}" fill="#f3e6d2"/>')
        nx = x + flip * 20 * s
        out.append(f'<path d="M{nx:.1f},{y - 4 * s:.1f} L{nx + flip * 10 * s:.1f},{y - 30 * s:.1f}" stroke="#b5763a" stroke-width="{7 * s:.1f}" stroke-linecap="round"/>')
        out.append(f'<ellipse cx="{nx + flip * 14 * s:.1f}" cy="{y - 32 * s:.1f}" rx="{8 * s:.1f}" ry="{4.5 * s:.1f}" fill="#b5763a"/>')
        out.append(f'<path d="M{nx + flip * 8 * s:.1f},{y - 34 * s:.1f} l{flip * 1 * s:.1f},{-7 * s:.1f}" stroke="#8a5528" stroke-width="{2.4 * s:.1f}" stroke-linecap="round"/>')
        for lx in (-18, -10, 12, 20):
            out.append(f'<path d="M{x + lx * s:.1f},{y + 7 * s:.1f} l0,{22 * s:.1f}" stroke="#9c6230" stroke-width="{3.2 * s:.1f}" stroke-linecap="round"/>')
        return "".join(out)
    b.append('<g class="glide">' + vicuna(300, 690, 1.3) + "</g>")
    b.append(vicuna(420, 706, 1.1, -1))
    b.append(vicuna(1000, 650, 0.8))
    return svg("chimborazo", "".join(b), ("#6f8fc4", "#f7c9a0"))


# ---------------------------------------------------------------- Cerro Torre: the needle and its ice mushroom
def cerro_torre():
    rng = random.Random(31)
    b = []
    # Patagonian wind: stacked lenticular clouds over the range
    for cx, cy, rx in ((300, 120, 210), (900, 150, 240)):
        for k in range(4):
            b.append(f'<ellipse cx="{cx + k * 6}" cy="{cy + k * 11}" rx="{rx - k * 34}" ry="{14 - k * 2}" fill="#ffffff" opacity="{0.8 - k * 0.15:.2f}"/>')
    back = ridge(0, W, 600, rng, [(0.12, 0.14, 0.6), (0.9, 0.12, 0.55), (0.5, 0.3, 0.3)], 310, jag=6)
    b.append(poly(back, "#93a0b2"))
    # Standhardt and Torre Egger, smaller towers to the right of the needle
    for cx, top, w, lit in ((860, 250, 120, "#a99f92"), (735, 175, 110, "#b3a99a")):
        b.append(poly([(cx - w, 520), (cx - w * 0.35, top + 60), (cx - w * 0.12, top), (cx + w * 0.15, top + 20), (cx + w * 0.4, top + 90), (cx + w, 520)], lit))
        b.append(poly([(cx - w * 0.12, top), (cx + w * 0.15, top + 20), (cx + w * 0.4, top + 90), (cx + w, 520), (cx + w * 0.05, 520)], "#7e766c"))
        b.append(f'<ellipse cx="{cx:.0f}" cy="{top + 4}" rx="{w * 0.2:.0f}" ry="9" fill="#f4f7fa"/>')
    # Cerro Torre: a sheer granite needle, lit on its left face, shaded on its right
    lit = [(470, 520), (540, 330), (566, 210), (582, 128), (596, 104), (612, 112), (622, 150)]
    shade = [(622, 150), (640, 250), (668, 380), (720, 520)]
    b.append(poly(lit + shade, "#cbc1b0"))
    b.append(poly([(596, 104), (612, 112), (622, 150)] + shade + [(610, 520)], "#8f8577"))
    for y in range(170, 500, 46):  # cracks and ledges on the face
        b.append(f'<path d="M{560 - (y - 170) * 0.22:.0f},{y} l{rng.uniform(20, 44):.0f},{rng.uniform(4, 10):.0f}" stroke="#8a8072" stroke-width="2.5" opacity="0.6"/>')
    # The rime-ice mushroom on the summit, and ice smeared down the headwall
    b.append('<path d="M570,112 C566,86 588,70 606,74 C628,70 644,90 636,112 C626,120 584,122 570,112 Z" fill="#f6f9fc"/>')
    b.append('<path d="M612,112 C628,110 640,102 636,112 C626,120 614,120 612,112 Z" fill="#d3dce8"/>')
    for x, y, h in ((586, 128, 40), (600, 140, 54), (612, 150, 30)):
        b.append(f'<path d="M{x},{y} l-3,{h}" stroke="#eef3f8" stroke-width="5" stroke-linecap="round" opacity="0.85"/>')
    # One small climber on the face, alone
    b.append('<g transform="translate(556,262)"><circle cx="0" cy="-9" r="3.2" fill="#2a2522"/>'
             '<path d="M0,-6 l1,10" stroke="#c0392b" stroke-width="5" stroke-linecap="round"/>'
             '<path d="M0,-4 l-7,-7 M1,-3 l6,-8 M1,4 l-5,8 M1,4 l5,7" stroke="#2a2522" stroke-width="2" stroke-linecap="round"/></g>')
    # The glacier pouring down to Laguna Torre, with icebergs on the grey water
    b.append('<path d="M330,520 C430,505 560,512 700,505 C820,500 940,512 1040,520 L1100,600 L250,600 Z" fill="#e8eef4"/>')
    for _ in range(14):
        x = rng.uniform(320, 1020)
        b.append(f'<path d="M{x:.0f},{rng.uniform(515, 590):.0f} l{rng.uniform(-30, 30):.0f},{rng.uniform(8, 18):.0f}" stroke="#b9c8d8" stroke-width="2.5" opacity="0.8"/>')
    b.append(f'<rect x="0" y="590" width="{W}" height="90" fill="#7d99a6"/>')
    for _ in range(7):
        x, y, s = rng.uniform(150, 1050), rng.uniform(605, 660), rng.uniform(0.6, 1.3)
        b.append(poly([(x, y + 12 * s), (x + 10 * s, y), (x + 34 * s, y + 2 * s), (x + 44 * s, y + 12 * s)], "#eef4f8"))
    for _ in range(22):
        x, y = rng.uniform(0, W), rng.uniform(600, 675)
        b.append(f'<path d="M{x:.0f},{y:.0f} l{rng.uniform(30, 70):.0f},0" stroke="#a8bfca" stroke-width="2" opacity="0.6" stroke-linecap="round"/>')
    # Dark moraine in front, and wind-bent lenga trees
    b.append(f'<path d="M0,680 C260,650 520,700 800,670 S1100,660 1200,675 L1200,800 L0,800 Z" fill="#4c4a46"/>')
    b.append(f'<path d="M0,740 C300,715 650,760 1000,730 S1160,725 1200,735 L1200,800 L0,800 Z" fill="#3a3835"/>')
    for x, base, s in ((90, 720, 1.0), (1090, 715, 1.2), (220, 745, 0.7)):
        b.append(f'<path d="M{x},{base} q{8 * s:.0f},-{40 * s:.0f} {34 * s:.0f},-{70 * s:.0f}" stroke="#3b2d22" stroke-width="{6 * s:.1f}" fill="none" stroke-linecap="round"/>')
        b.append(f'<ellipse cx="{x + 46 * s:.0f}" cy="{base - 76 * s:.0f}" rx="{48 * s:.0f}" ry="{18 * s:.0f}" fill="#55613a"/>')
    return svg("cerro-torre", "".join(b), ("#6f8fb3", "#dfe7ef"))


# ---------------------------------------------------------------- Cotopaxi: the snow cone at dawn, a rope team on its way up
def cotopaxi():
    rng = random.Random(67)
    b = []
    # The last stars, then first light behind the mountain
    for _ in range(46):
        b.append(f'<circle cx="{rng.uniform(0, W):.0f}" cy="{rng.uniform(10, 190):.0f}" r="{rng.uniform(0.8, 1.9):.1f}" fill="#fff6e6" opacity="{rng.uniform(0.3, 0.8):.2f}"/>')
    b.append(glow(760, 520, 780, 330, "#ffc98f", 0.75))
    b.append(clouds(rng, 3, 300, 390, colour="#ffe3cd", opacity=0.45))
    b.append(poly(ridge(0, W, 590, rng, [(0.06, 0.14, 0.7), (0.95, 0.16, 0.8)], 120, jag=4), "#6d6286"))

    # The cone: steep near the top, easing out at the foot, cut flat by the crater
    def left(y):
        return 545 - 455 * ((y - 150) / 450) ** 1.22

    def right(y):
        return 665 + 455 * ((y - 150) / 450) ** 1.22
    ys = list(range(150, 601, 30))
    rim = [(560, 144), (582, 152), (606, 156), (632, 151), (652, 144)]
    b.append(poly([(left(y), y) for y in reversed(ys)] + rim + [(right(y), y) for y in ys], "#7c5a55"))
    b.append(poly([(632, 151), (652, 144)] + [(right(y), y) for y in ys] + [(742, 600), (700, 500), (712, 430), (664, 360)], "#a8725a", opacity="0.75"))  # the side facing the sun
    # Red-brown scree, in streaks down the slope
    for _ in range(70):
        y = rng.uniform(420, 575)
        x = rng.uniform(left(y) + 30, right(y) - 30)
        k = (x - 605) / 455
        b.append(f'<path d="M{x:.0f},{y:.0f} l{k * 26:.0f},{rng.uniform(16, 30):.0f}" stroke="{rng.choice(("#5f423f", "#94645a", "#b07a62"))}" stroke-width="3" stroke-linecap="round" opacity="0.5"/>')
    # The glaciers: a full cap, with tongues of ice running down into the rock
    x0, x1 = left(385), right(385)
    edge = [(x0 + (x1 - x0) * k, 385 + d) for k, d in (
        (0, 0), (0.05, 14), (0.09, -14), (0.15, 40), (0.18, 46), (0.22, -4), (0.26, -30), (0.31, 6), (0.35, 12), (0.39, -20), (0.45, 58),
        (0.48, 66), (0.52, 10), (0.56, -24), (0.61, 22), (0.64, 26), (0.68, -12), (0.74, 44), (0.77, 50), (0.82, -2), (0.86, -26), (0.92, 18), (0.96, -4), (1, 0))]
    top = [(left(y), y) for y in range(360, 149, -30)] + rim + [(right(y), y) for y in range(150, 361, 30)]
    b.append(poly(top + edge[::-1], "#e4e6f2"))
    b.append(poly([(632, 151), (652, 144)] + [(right(y), y) for y in range(150, 361, 30)] + edge[:13:-1] + [(676, 330), (644, 262), (654, 210)], "#fff0de"))
    # The crater's lip, and Yanasacha, the bare black wall under the summit
    b.append('<path d="M560,144 C584,160 628,160 652,144 C630,150 584,151 560,144 Z" fill="#8b90ad"/>')
    b.append(poly([(556, 206), (572, 190), (598, 186), (622, 191), (640, 204), (634, 214), (642, 232), (622, 228), (612, 240), (594, 231), (578, 236), (566, 222)], "#3f3540"))
    for x, y, h in ((574, 198, 20), (590, 194, 30), (607, 194, 34), (624, 200, 20)):
        b.append(f'<path d="M{x},{y} l-2,{h}" stroke="#75687a" stroke-width="2.6" stroke-linecap="round"/>')
    for d in ("M500,262 q34,12 74,2", "M640,268 q44,12 88,-2", "M452,322 q50,14 104,0", "M590,312 q56,14 116,2", "M724,330 q40,8 74,-6"):  # crevasses
        b.append(f'<path d="{d}" fill="none" stroke="#a7afca" stroke-width="3" stroke-linecap="round" opacity="0.85"/>')
    # Three climbers on one rope, headlamps still on
    team = ((520, 352), (546, 330), (570, 306))
    b.append(f'<path d="M{team[0][0]},{team[0][1] - 9} Q534,340 {team[1][0]},{team[1][1] - 9} Q560,316 {team[2][0]},{team[2][1] - 9}" fill="none" stroke="#c0392b" stroke-width="1.8"/>')
    for (x, y), coat in zip(team, ("#2f6f8f", "#d98324", "#c0392b")):
        b.append(glow(x + 13, y - 18, 24, 14, "#fff3c4", 0.95))
        b.append(f'<g transform="translate({x},{y})"><path d="M0,-5 l-4,8 M0,-5 l5,6" stroke="#2a2522" stroke-width="2.6" stroke-linecap="round"/>'
                 f'<path d="M0,-6 l2,-9" stroke="{coat}" stroke-width="6" stroke-linecap="round"/><path d="M2,-12 l9,5 l1,9" fill="none" stroke="#2a2522" stroke-width="1.8" stroke-linecap="round"/>'
                 f'<circle cx="3.5" cy="-20" r="3.6" fill="#2a2522"/></g>')
    # The refuge below the ice, its windows lit
    b.append(glow(742, 512, 60, 26, "#ffd98a", 0.6))
    b.append('<rect x="716" y="498" width="54" height="22" fill="#e6cf9f"/><path d="M708,500 L724,482 L762,482 L778,500 Z" fill="#b5432f"/>'
             + "".join(f'<rect x="{x}" y="505" width="8" height="8" fill="#fff0b8"/>' for x in (722, 738, 754)))
    # The páramo, and Limpiopungo's shallow water holding the mountain upside down
    b.append('<path d="M0,588 C220,566 420,604 640,590 S1010,566 1200,584 L1200,800 L0,800 Z" fill="#8c7a4a"/>')
    b.append('<path d="M0,640 C240,622 520,650 780,636 S1090,622 1200,634 L1200,800 L0,800 Z" fill="#a38a4c"/>')
    lake = "M250,690 C330,656 520,650 660,654 C830,656 960,672 960,696 C960,724 800,738 600,738 C400,738 220,722 250,690 Z"
    b.append(f'<path d="{lake}" fill="#8f86ab"/>')
    b.append(f'<g clip-path="url(#cotopaxi-lake)">{poly([(330, 652), (880, 652), (640, 728), (570, 728)], "#8a6664", opacity="0.8")}'
             f'{poly([(462, 688), (748, 688), (640, 728), (570, 728)], "#f3ebec", opacity="0.85")}'
             + "".join(f'<path d="M{rng.uniform(270, 880):.0f},{rng.uniform(662, 732):.0f} l{rng.uniform(30, 80):.0f},0" stroke="#e8d9d8" stroke-width="2" stroke-linecap="round" opacity="0.45"/>' for _ in range(26)) + "</g>")
    b.append('<path d="M0,752 C300,734 640,768 900,756 S1120,744 1200,752 L1200,800 L0,800 Z" fill="#6f5c31"/>')
    for _ in range(110):  # ichu grass, leaving the water clear
        x, y = rng.uniform(0, W), rng.uniform(640, 794)
        if 230 < x < 980 and y < 752:
            continue
        h = rng.uniform(10, 20) * (0.6 + (y - 640) / 300)
        b.append(f'<path d="M{x:.0f},{y:.0f} l{-h * 0.35:.1f},{-h:.1f} M{x:.0f},{y:.0f} l0,{-h * 1.1:.1f} M{x:.0f},{y:.0f} l{h * 0.35:.1f},{-h:.1f}" '
                 f'stroke="#d8bd77" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>')
    return svg("cotopaxi", "".join(b), ("#39416f", "#f4b48f"), f'<clipPath id="cotopaxi-lake"><path d="{lake}"/></clipPath>')


# ---------------------------------------------------------------- Aconcagua: the banded south face, seen up the Horcones valley
def aconcagua():
    rng = random.Random(71)
    b = []
    b.append(glow(620, 420, 760, 260, "#fff3dc", 0.55))
    # The cap cloud that forms over the summit when the wind is up
    b.append('<g class="drift">' + "".join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#ffffff" opacity="{o}"/>' for x, y, rx, ry, o in (
        (690, 92, 210, 17, 0.75), (650, 74, 150, 13, 0.85), (740, 110, 160, 10, 0.5))) + "</g>")
    b.append(poly(ridge(0, W, 560, rng, [(0.04, 0.12, 0.8), (0.2, 0.1, 0.55), (0.86, 0.1, 0.7), (1.0, 0.1, 0.95)], 230, jag=7), "#9a8fa3"))

    # The massif: a wide wall with the south summit on the left, the higher north summit on the right, a sagging ridge between
    sky = [(190, 580), (262, 500), (300, 452), (352, 404), (388, 350), (430, 312), (462, 262), (498, 226), (522, 190), (546, 182), (572, 200), (602, 212), (636, 204),
           (664, 176), (690, 150), (712, 146), (738, 166), (768, 212), (806, 250), (838, 306), (884, 348), (926, 410), (980, 452), (1030, 520), (1090, 580)]
    wall = pts(sky)
    b.append(f'<polygon points="{wall}" fill="#8d6f66"/>')
    face = ['<g clip-path="url(#aconcagua-face)">']
    # Bands of rock, tilted a little, ochre over grey over rust
    for k, colour in enumerate(("#a5877a", "#7b6260", "#b08a70", "#6f5a5c", "#9c7462", "#80625c", "#b3876a", "#8a6358")):
        y = 196 + k * 48
        edge = [(x, y + 16 * math.sin(x / 130 + k) + (x - 640) * 0.05 + rng.uniform(-5, 5)) for x in range(160, 1121, 40)]
        face.append(poly(edge + [(x, yy + 27) for x, yy in reversed(edge)], colour, opacity="0.8"))
    # Buttresses: shade on one side of each rib
    for x, y, w, h in ((470, 290, 50, 300), (560, 222, 46, 370), (650, 226, 54, 370), (748, 240, 50, 350), (850, 350, 48, 240), (380, 390, 44, 200)):
        face.append(poly([(x, y), (x + w * 0.3, y + h * 0.4), (x + w, y + h), (x - w * 0.5, y + h), (x - w * 0.15, y + h * 0.5)], "#4c3d47", opacity="0.38"))
    # Snow lying in the gullies: long thin streaks, widening as they fall
    for x, y0, y1, lean, w in ((548, 250, 330, -6, 9), (588, 244, 326, 5, 7), (630, 250, 322, -3, 11), (676, 236, 318, 6, 9), (724, 226, 326, 12, 10), (772, 240, 350, 26, 7), (470, 296, 420, -30, 8), (520, 340, 424, -12, 11),
                               (574, 356, 420, -4, 8), (640, 354, 580, -6, 15), (700, 352, 440, 10, 9), (752, 352, 440, 16, 12), (812, 330, 440, 30, 7), (430, 440, 560, -34, 12), (500, 450, 580, -20, 14), (560, 446, 540, -6, 8),
                               (722, 466, 580, 8, 11), (786, 464, 580, 24, 15), (850, 456, 560, 36, 9), (900, 430, 530, 40, 7), (372, 440, 540, -34, 7)):
        mid = (y0 + y1) / 2
        face.append(poly([(x - 1.5, y0), (x + 1.5, y0), (x + lean * 0.4 + w * 0.45, mid), (x + lean + w * 0.7, y1), (x + lean - w * 0.7, y1), (x + lean * 0.4 - w * 0.3, mid)], "#f1f1ef", opacity="0.88"))
    # Hanging glaciers: ragged shelves along the bands, thinning at both ends, each breaking off in a low blue cliff
    for x0, x1, y, thick, slope in ((490, 800, 318, 30, 0.02), (396, 610, 416, 26, -0.05), (668, 892, 432, 28, 0.08), (560, 640, 500, 12, 0.02)):
        n = max(8, int((x1 - x0) / 13))
        upper, lower = [], []
        for i in range(n + 1):
            t = i / n
            x = x0 + (x1 - x0) * t
            swell = math.sin(math.pi * t) ** 0.6
            base = y + (x - x0) * slope + 7 * math.sin(x / 34)
            upper.append((x, base - thick * 0.45 * swell + rng.uniform(-6, 4) * swell))
            lower.append((x, base + thick * 0.5 * swell + rng.uniform(-7, 9) * swell))
        face.append(poly(upper + [(x, yy + 7) for x, yy in reversed(lower)], "#8fb0c9") + poly(upper + lower[::-1], "#f8f8f6"))
    # The summit ice, running along the ridge between the two tops
    cap = [(470, 256), (498, 226), (522, 190), (546, 182), (572, 200), (602, 212), (636, 204), (664, 176), (690, 150), (712, 146), (738, 166), (768, 212), (790, 236)]
    hem = [(790, 236), (766, 226), (750, 238), (734, 214), (716, 228), (700, 252), (684, 230), (664, 240), (648, 258), (632, 238), (612, 246), (596, 264), (578, 240), (560, 248), (546, 262), (530, 236), (512, 244), (494, 250), (470, 256)]
    face.append(poly(cap + [(x, yy + 6) for x, yy in hem], "#8fb0c9") + poly(cap + hem, "#f8f8f6"))
    face.append(poly([(712, 146), (738, 166), (768, 212), (806, 250), (838, 306), (884, 348), (926, 410), (980, 452), (1030, 520), (1090, 580), (930, 580), (850, 430), (770, 300)], "#ffe2b8", opacity="0.28"))
    b.append("".join(face) + "</g>")
    b.append('<rect x="300" y="578" width="620" height="60" fill="#8f7a66"/>')
    # The lower Horcones glacier, grey with rubble
    b.append('<path d="M330,590 C430,548 560,556 640,552 S860,552 960,592 Z" fill="#dfe2e2"/><path d="M400,592 C500,566 600,572 680,568 S820,574 890,594 Z" fill="#a99c94"/>')

    # The valley: scree slopes closing in from both sides, rust on the left and ochre on the right
    b.append(poly([(0, 372), (70, 404), (150, 470), (250, 536), (380, 588), (560, 628), (0, 690)], "#a65f45"))
    b.append(poly([(0, 440), (90, 490), (190, 556), (320, 606), (0, 660)], "#8b4a38"))
    b.append(poly([(1200, 352), (1130, 398), (1060, 470), (960, 540), (830, 590), (640, 630), (1200, 690)], "#c58e58"))
    b.append(poly([(1200, 440), (1110, 500), (1010, 566), (880, 610), (1200, 670)], "#a87242"))
    for _ in range(70):
        side = rng.random() < 0.5
        x = rng.uniform(0, 240) if side else rng.uniform(980, 1200)
        y = 500 + (x * 0.45 if side else (1200 - x) * 0.45) + rng.uniform(0, 50)
        b.append(f'<path d="M{x:.0f},{y:.0f} l{16 if side else -16},{rng.uniform(10, 20):.0f}" stroke="{"#c47c5e" if side else "#dcae76"}" stroke-width="3" stroke-linecap="round" opacity="0.5"/>')
    b.append('<path d="M0,622 C220,598 420,624 620,612 S1000,600 1200,620 L1200,800 L0,800 Z" fill="#b79257"/>')
    # Laguna de Horcones, with the face upside down in it
    lake = "M330,668 C420,642 640,638 770,646 C900,652 960,668 930,686 C890,708 700,714 560,710 C420,706 290,692 330,668 Z"
    b.append(f'<path d="{lake}" fill="#5f93a8"/><g clip-path="url(#aconcagua-lake)">'
             + poly([(430, 640), (850, 640), (724, 700), (690, 704), (640, 690), (556, 696)], "#8d7570", opacity="0.7")
             + poly([(556, 696), (640, 690), (690, 704), (724, 700), (752, 684), (680, 680), (600, 678), (530, 684)], "#f2f3f1", opacity="0.85")
             + "".join(f'<path d="M{rng.uniform(330, 880):.0f},{rng.uniform(652, 704):.0f} l{rng.uniform(26, 70):.0f},0" stroke="#d5e6ea" stroke-width="2" stroke-linecap="round" opacity="0.5"/>' for _ in range(22)) + "</g>")
    b.append('<path d="M0,716 C260,700 560,734 820,722 S1110,708 1200,716 L1200,800 L0,800 Z" fill="#94703f"/>')
    b.append('<path d="M0,770 C300,748 640,776 1200,748" fill="none" stroke="#d3ae74" stroke-width="13" opacity="0.7"/>')  # the trail to base camp
    for _ in range(80):  # cushion plants and dry grass
        x, y = rng.uniform(0, W), rng.uniform(722, 796)
        if abs(y - 762) < 16:
            continue
        b.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rng.uniform(5, 12):.0f}" ry="{rng.uniform(2.5, 5):.1f}" fill="{rng.choice(("#6f7440", "#858548", "#c9a65f"))}" opacity="0.75"/>')

    # The walk in: two climbers with big packs, then the mules that carry the rest
    def walker(x, y, coat, pack):
        return (f'<g transform="translate({x},{y})"><path d="M0,-18 l-8,18 M0,-18 l8,17" stroke="#2f2a2b" stroke-width="5" stroke-linecap="round"/><path d="M0,-20 l3,-19" stroke="{coat}" stroke-width="12" stroke-linecap="round"/>'
                f'<rect x="-17" y="-47" width="13" height="27" rx="5" fill="{pack}"/><path d="M4,-36 l12,9 l3,26" fill="none" stroke="#2f2a2b" stroke-width="2.4" stroke-linecap="round"/><circle cx="6" cy="-52" r="6.5" fill="#c98f6b"/><path d="M-1,-54 a7,7 0 0 1 14,0 Z" fill="{pack}"/></g>')

    def mule(x, y, coat, load):
        legs = "".join(f'<path d="M{lx},-22 l{dx},22" stroke="{coat}" stroke-width="5" stroke-linecap="round"/>' for lx, dx in ((-21, -3), (-14, 3), (15, -2), (21, 4)))
        return (f'<g transform="translate({x},{y})">{legs}<ellipse cx="0" cy="-30" rx="28" ry="12" fill="{coat}"/><path d="M22,-34 L38,-55" stroke="{coat}" stroke-width="11" stroke-linecap="round"/>'
                f'<path d="M38,-56 l13,7" stroke="{coat}" stroke-width="9" stroke-linecap="round"/><path d="M35,-60 l-3,-12 M40,-61 l1,-12" stroke="{coat}" stroke-width="3.6" stroke-linecap="round"/>'
                f'<path d="M-27,-33 q-8,10 -5,20" fill="none" stroke="#2f2522" stroke-width="3" stroke-linecap="round"/><rect x="-15" y="-49" width="27" height="24" rx="6" fill="{load}"/><path d="M-15,-38 h27 M-2,-49 v24" stroke="#f0e2c4" stroke-width="1.8"/></g>')
    b.append(mule(300, 766, "#5b4335", "#d98324") + mule(392, 768, "#7a5a45", "#2f6f8f") + mule(484, 770, "#463630", "#c0392b"))
    b.append(walker(586, 770, "#c0392b", "#2f6f8f") + walker(640, 770, "#e0a02e", "#7d2f3a"))
    return svg("aconcagua", "".join(b), ("#3f78b5", "#cfe0ea"), f'<clipPath id="aconcagua-face"><polygon points="{wall}"/></clipPath><clipPath id="aconcagua-lake"><path d="{lake}"/></clipPath>')


# ---------------------------------------------------------------- Tonga: swimming with a humpback mother and calf
def humpback(x, y, s, tilt=0, flip=False):
    """A humpback in side view, facing left, nose at (x, y), scaled by s; a negative tilt dips the nose to dive."""
    body = ("M0,0 C30,-40 120,-60 220,-60 C340,-60 460,-40 560,0 C600,15 640,25 670,25 "
            "L710,-20 C722,0 716,20 690,35 C716,50 722,70 710,90 L670,45 "
            "C630,50 580,60 520,65 C400,80 260,90 150,75 C80,65 20,35 0,0 Z")
    belly = "M20,20 C90,62 230,82 380,72 C460,66 520,60 560,52 C470,74 300,96 150,85 C80,78 40,52 20,20 Z"
    grooves = '<path d="M40,34 C130,66 260,78 380,70 M70,46 C150,72 260,82 360,78" fill="none" stroke="#9fb6c4" stroke-width="3" stroke-linecap="round"/>'
    far_fin = '<path d="M190,60 C170,120 130,170 80,200 C120,190 190,140 230,70 Z" fill="#9fb3c2"/>'
    near_fin = ('<path d="M150,60 C120,130 70,180 20,210 C60,205 150,150 190,70 Z" fill="#e4edf2" stroke="#2a3d4f" stroke-width="2"/>'
                + "".join(f'<circle cx="{150 - k * 26:.0f}" cy="{80 + k * 24:.0f}" r="5" fill="#c3d2dc"/>' for k in range(5)))
    knobs = "".join(f'<circle cx="{18 + k * 22}" cy="{-20 - k * 5 + (k % 2) * 4}" r="5" fill="#3c5266"/>' for k in range(5))
    hump = '<path d="M440,-48 C460,-62 480,-58 495,-38 Z" fill="#2a3d4f"/>'
    eye = '<circle cx="125" cy="12" r="5" fill="#0d1620"/>'
    flip_t = " scale(-1,1)" if flip else ""
    return (f'<g transform="translate({x},{y}) rotate({tilt}) scale({s}){flip_t}">{far_fin}'
            f'<path d="{body}" fill="#2f4558"/><path d="{belly}" fill="#c9d6de"/>{grooves}{hump}{knobs}{eye}{near_fin}</g>')


def tonga():
    rng = random.Random(21)
    b = []
    # Water from the bright surface down to deep blue
    b.append(f'<rect y="120" width="{W}" height="{H - 120}" fill="url(#tonga-water)"/>')
    b.append(clouds(rng, 3, 30, 90, opacity=0.8))
    # The surface seen from just below, and light shafts reaching down
    b.append('<g class="shafts">')
    for _ in range(9):
        x, w = rng.uniform(-100, W), rng.uniform(30, 90)
        b.append(poly([(x, 120), (x + w, 120), (x + w * 2.6 + 160, H), (x + 140, H)], "#ffffff", opacity="0.07"))
    b.append("</g>")
    b.append(f'<path d="M0,120 C150,108 300,132 450,120 S750,108 900,122 S1100,130 1200,118 L1200,134 C1050,146 900,130 750,140 S450,132 300,140 S100,130 0,138 Z" fill="#bfe7f6" opacity="0.8"/>')
    # A snorkeler at the surface, looking down
    b.append('<g transform="translate(830,150)">'
             '<path d="M-90,6 L-130,-6 L-128,14 Z M-90,14 L-126,24 L-118,36 Z" fill="#f2c94c"/>'
             '<rect x="-92" y="0" width="70" height="18" rx="9" fill="#1d2a36"/>'
             '<rect x="-30" y="-4" width="64" height="26" rx="13" fill="#23506e"/>'
             '<path d="M0,20 C-10,40 -20,50 -36,56 M10,20 C14,42 4,56 -6,64" stroke="#d9a07a" stroke-width="7" fill="none" stroke-linecap="round"/>'
             '<circle cx="46" cy="10" r="13" fill="#d9a07a"/>'
             '<rect x="44" y="6" width="18" height="12" rx="4" fill="#7fd0f0" stroke="#1d2a36" stroke-width="3"/>'
             '<path d="M40,0 L40,-26" stroke="#f2c94c" stroke-width="4" stroke-linecap="round"/></g>')
    # Mother diving, calf following just above her
    b.append('<g class="glide">' + humpback(250, 650, 0.95, tilt=-24) + humpback(400, 360, 0.42, tilt=-20) + "</g>")
    # Bubbles rising from the calf's blowhole and drifting motes
    b.append('<g class="rise">')
    for k in range(8):
        b.append(f'<circle cx="{455 + rng.uniform(-8, 8):.0f}" cy="{300 - k * 20:.0f}" r="{3 + k * 0.6:.1f}" fill="none" stroke="#d6f1fb" stroke-width="2" opacity="0.7"/>')
    b.append("</g>")
    for _ in range(70):
        b.append(f'<circle cx="{rng.uniform(0, W):.0f}" cy="{rng.uniform(150, H):.0f}" r="{rng.uniform(1, 2.6):.1f}" fill="#e6f6fb" opacity="{rng.uniform(0.15, 0.45):.2f}"/>')
    return svg("tonga", "".join(b), ("#7fc0e6", "#e6f4fa"), grad("tonga-water", "#3aa3d2", "#0a2c52"))


# ---------------------------------------------------------------- Lassen: Lassen Peak in alpenglow over Manzanita Lake
def lassen():
    rng = random.Random(41)
    b = []
    b.append(glow(600, 470, 700, 260, "#ffd2a8", 0.6))
    for _ in range(3):  # long thin sunset clouds
        y, x = rng.uniform(90, 200), rng.uniform(80, 900)
        b.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rng.uniform(160, 260):.0f}" ry="{rng.uniform(6, 10):.0f}" fill="#f4a98f" opacity="0.55"/>')
    # Far ridges, then Lassen Peak: a broad, lumpy lava dome with snow in its gullies, lit pink.
    b.append(poly(ridge(0, W, 470, rng, [(0.1, 0.15, 0.4), (0.9, 0.18, 0.5)], 110, jag=4), "#a58fa0"))
    peak = [(260, 470), (380, 360), (470, 280), (540, 214), (590, 196), (640, 186), (690, 198), (740, 230), (820, 300), (900, 360), (1000, 420), (1080, 470)]
    b.append(poly(peak, "#e9a99c"))
    b.append(poly([(640, 186), (690, 198), (740, 230), (820, 300), (900, 360), (1000, 420), (1080, 470), (700, 470)], "#5a4660", opacity="0.28"))
    for x0, y0, dx, dy in ((560, 214, -30, 70), (612, 194, -12, 90), (668, 194, 18, 80), (718, 222, 34, 66), (500, 262, -34, 52)):
        b.append(f'<path d="M{x0},{y0} q{dx * 0.9:.0f},{dy * 0.35:.0f} {dx},{dy}" fill="none" stroke="#fdf1ec" stroke-width="{rng.uniform(3, 6):.0f}" stroke-linecap="round" opacity="0.6"/>')
    b.append(poly([(540, 214), (590, 196), (640, 186), (690, 198), (720, 214), (680, 222), (640, 212), (600, 222), (560, 226)], "#fbeee9", opacity="0.85"))  # snow on the summit
    # Chaos Crags on the left, darker.
    b.append(poly([(0, 470), (0, 380), (90, 350), (150, 318), (210, 340), (300, 400), (360, 470)], "#7d6676"))
    # Shore pines, then the still lake with the peak mirrored in it.
    b.append(f'<rect x="0" y="470" width="{W}" height="330" fill="#6f7f9e"/>')
    mirror = [(x, 940 - y) for x, y in peak]
    b.append(poly(mirror, "#d99a95", opacity="0.55"))
    b.append(poly([(x, 940 - y) for x, y in [(0, 470), (0, 380), (90, 350), (150, 318), (210, 340), (300, 400), (360, 470)]], "#5e5068", opacity="0.5"))
    firs(b, rng, 70, -20, W + 20, 478, lambda x: 0, 36, 92, ("#1f3328", "#233a2d", "#2a4234"))
    b.append(f'<rect x="0" y="474" width="{W}" height="8" fill="#26372e"/>')
    for i in range(14):  # ripples
        y = rng.uniform(520, 780)
        x = rng.uniform(0, W)
        b.append(f'<path d="M{x:.0f},{y:.0f} h{rng.uniform(60, 180):.0f}" stroke="#f3d6cf" stroke-width="2" opacity="0.35" stroke-linecap="round"/>')
    # The first stars coming out, high up.
    for _ in range(26):
        x, y, r = rng.uniform(0, W), rng.uniform(10, 120), rng.uniform(0.8, 2)
        b.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}" fill="#ffffff" opacity="{rng.uniform(0.5, 0.9):.2f}"/>')
    # Near shore: a dark bank of pines on the right.
    b.append(f'<path d="M820,800 C900,720 1060,690 1200,700 L1200,800 Z" fill="#17261d"/>')
    firs(b, rng, 12, 900, W + 20, 712, lambda x: 0, 110, 190, ("#14231a", "#18291f"))
    return svg("lassen", "".join(b), ("#3f4f7a", "#f2b893"))


# ---------------------------------------------------------------- Whistler: Whistler and Blackcomb, with the Peak 2 Peak gondola between them
def whistler():
    rng = random.Random(53)
    b = []
    b.append(glow(600, 260, 640, 220, "#ffffff", 0.5))
    b.append(clouds(rng, 3, 60, 160, opacity=0.6))
    # The far Coast Mountains, then the two peaks: Whistler on the left, Blackcomb on the right.
    b.append(poly(ridge(0, W, 500, rng, [(0.5, 0.25, 0.6)], 160, jag=8), "#b4c3d4"))
    whis = [(-20, 600), (120, 360), (240, 250), (330, 200), (380, 214), (470, 300), (560, 420), (640, 600)]
    black = [(520, 600), (640, 420), (760, 260), (850, 170), (900, 180), (980, 240), (1100, 340), (1220, 470), (1220, 600)]
    for pk, shade in ((whis, [(330, 200), (380, 214), (470, 300), (560, 420), (640, 600), (420, 600)]),
                      (black, [(850, 170), (900, 180), (980, 240), (1100, 340), (1220, 470), (1220, 600), (900, 600)])):
        b.append(poly(pk, "#f3f6f9"))
        b.append(poly(shade, "#24364d", opacity="0.10"))
    b.append(poly([(840, 178), (850, 170), (900, 180), (870, 230), (846, 210)], "#6b737d"))  # Blackcomb's rocky summit
    b.append(poly([(320, 206), (330, 200), (380, 214), (360, 250), (334, 236)], "#6b737d"))  # Whistler's
    # Ski runs: groomed lines down through the trees.
    for x0, y0, x1, y1 in ((300, 260, 200, 560), (360, 270, 420, 560), (820, 240, 720, 560), (900, 230, 960, 560), (880, 260, 860, 560)):
        b.append(f'<path d="M{x0},{y0} Q{(x0 + x1) / 2 + rng.uniform(-30, 30):.0f},{(y0 + y1) / 2:.0f} {x1},{y1}" fill="none" stroke="#ffffff" stroke-width="16" stroke-linecap="round" opacity="0.9"/>')
    # Forest on the lower slopes, leaving the runs open.
    for i in range(140):
        x = rng.uniform(0, W)
        y = rng.uniform(430, 600)
        if any(abs(x - (x0 + (x1 - x0) * (y - y0) / (y1 - y0))) < 18 for x0, y0, x1, y1 in ((300, 260, 200, 560), (360, 270, 420, 560), (820, 240, 720, 560), (900, 230, 960, 560), (880, 260, 860, 560)) if y0 < y < y1):
            continue
        h = rng.uniform(26, 50)
        b.append(poly([(x - h * 0.25, y), (x, y - h), (x + h * 0.25, y)], rng.choice(("#2f4a3c", "#294235", "#365443"))))
    # The Peak 2 Peak gondola, spanning the valley, one red cabin on it.
    b.append('<path d="M410,290 Q610,360 790,280" fill="none" stroke="#3b3a37" stroke-width="1.8" opacity="0.75"/>')
    b.append('<rect x="586" y="330" width="22" height="16" rx="3" fill="#c8402f"/><path d="M597,322 L597,330" stroke="#3b3a37" stroke-width="2"/>')
    b.append('<rect x="400" y="278" width="20" height="14" fill="#3b3a37"/><rect x="782" y="268" width="20" height="14" fill="#3b3a37"/>')
    # The village at the bottom: snow and lit chalets.
    b.append('<path d="M0,620 C300,590 900,600 1200,620 L1200,800 L0,800 Z" fill="#fbfcfd"/>')
    for cx, cy, w in ((420, 676, 70), (510, 664, 58), (640, 680, 80), (760, 666, 60), (860, 682, 72)):
        h = w * 0.6
        b.append(f'<rect x="{cx - w / 2:.0f}" y="{cy - h:.0f}" width="{w}" height="{h:.0f}" fill="#7a5038"/>')
        b.append(f'<rect x="{cx - w * 0.2:.0f}" y="{cy - h * 0.6:.0f}" width="{w * 0.14:.0f}" height="{h * 0.28:.0f}" fill="#f1c76b"/>')
        b.append(f'<rect x="{cx + w * 0.08:.0f}" y="{cy - h * 0.6:.0f}" width="{w * 0.14:.0f}" height="{h * 0.28:.0f}" fill="#f1c76b"/>')
        b.append(poly([(cx - w * 0.66, cy - h + 2), (cx, cy - h - w * 0.4), (cx + w * 0.66, cy - h + 2)], "#f7f9fb"))
    firs(b, rng, 30, -20, 330, 740, lambda x: 0, 70, 130, ("#1f3328", "#233a2d"))
    firs(b, rng, 30, 930, W + 20, 740, lambda x: 0, 70, 130, ("#1f3328", "#233a2d"))
    return svg("whistler", "".join(b), ("#7fb0dc", "#e9f2fa"))


# ---------------------------------------------------------------- Dublin: the Ha'penny Bridge over the Liffey at dusk
def dublin():
    rng = random.Random(53)
    b = []
    b.append(glow(600, 400, 800, 260, "#ffd7a8", 0.7))
    b.append(clouds(rng, 4, 60, 190, colour="#f6d2c4", opacity=0.45))
    quay = 500
    # The north quays: Georgian terraces in brick and painted plaster, windows lit for the evening
    town = []
    town.append(poly(ridge(-20, W + 20, quay, rng, [(0.2, 0.2, 0.7), (0.65, 0.25, 0.9)], 300, step=30), "#7c8aa6", opacity="0.5"))
    x = -30
    colours = ("#8f4a3a", "#a65a42", "#c9a35f", "#e7dcc6", "#3f6f73", "#7f3f39", "#b98a56", "#51627f")
    while x < W + 10:
        w, h = rng.randint(92, 138), rng.randint(190, 285)
        top = quay - h
        town.append(f'<rect x="{x}" y="{top}" width="{w}" height="{h}" fill="{rng.choice(colours)}"/>')
        town.append(poly([(x - 3, top), (x + 10, top - 20), (x + w - 10, top - 20), (x + w + 3, top)], "#39414f"))
        town.append(f'<rect x="{x + w * 0.72:.0f}" y="{top - 36}" width="16" height="22" fill="#4c4640"/>')
        cols, rows = max(2, w // 38), max(3, (h - 50) // 54)
        for r in range(rows):
            for c in range(cols):
                wx = x + (w / cols) * (c + 0.5) - 8
                wy = top + 20 + r * 52
                lit = rng.random() < 0.55
                town.append(f'<rect x="{wx:.0f}" y="{wy}" width="16" height="30" fill="{"#ffd98e" if lit else "#2f3a4c"}"/>')
                town.append(f'<line x1="{wx + 8:.0f}" y1="{wy}" x2="{wx + 8:.0f}" y2="{wy + 30}" stroke="#f3ecdc" stroke-width="1.5" opacity="0.7"/>')
        town.append(f'<rect x="{x}" y="{quay - 46}" width="{w}" height="46" fill="#2e2a2c" opacity="0.72"/>')  # shopfronts
        town.append(f'<rect x="{x + 8}" y="{quay - 36}" width="{w - 16}" height="24" fill="#f5c67a" opacity="0.85"/>')
        x += w
    town.append(f'<rect x="0" y="{quay}" width="{W}" height="26" fill="#5f6062"/>')  # the granite quay wall
    b.extend(town)
    # The Liffey, holding the terraces' colour upside down
    b.append(f'<defs>{grad("dublin-river", "#6c6f88", "#26344f")}</defs>')
    b.append(f'<rect x="0" y="{quay + 26}" width="{W}" height="{H - quay - 26}" fill="url(#dublin-river)"/>')
    b.append(f'<g transform="translate(0,{2 * quay + 52}) scale(1,-1)" opacity="0.32">{"".join(town)}</g>')

    # The bridge: one low elliptical span of white cast iron, with three lamp arches
    left, right, spring, rise = 150, 1050, 545, 112
    def deck(x, lift=0):
        t = (x - 600) / ((right - left) / 2)
        return spring - rise * (1 - t * t) - lift
    def curve(lift, width, colour="#f4f0e7"):
        points = " ".join(f"{x},{deck(x, lift):.1f}" for x in range(left, right + 1, 15))
        return f'<polyline points="{points}" fill="none" stroke="{colour}" stroke-width="{width}" stroke-linecap="round"/>'
    bridge = []
    bridge.append(curve(-32, 7))  # the arch's lower rib
    for x in range(left + 20, right, 30):  # ironwork between the ribs
        bridge.append(f'<circle cx="{x}" cy="{deck(x, -16):.1f}" r="11" fill="none" stroke="#f4f0e7" stroke-width="3"/>')
    bridge.append(curve(0, 9))
    bridge.append(curve(44, 5))  # the handrail
    for x in range(left + 10, right, 18):
        bridge.append(f'<line x1="{x}" y1="{deck(x):.1f}" x2="{x}" y2="{deck(x, 44):.1f}" stroke="#f4f0e7" stroke-width="2.5"/>')
    for x in (375, 600, 825):  # the lamp arches
        y = deck(x, 44)
        bridge.append(f'<path d="M{x - 42},{y:.0f} Q{x},{y - 74:.0f} {x + 42},{y:.0f}" fill="none" stroke="#f4f0e7" stroke-width="5"/>')
        bridge.append(f'<line x1="{x}" y1="{y - 37:.0f}" x2="{x}" y2="{y - 66:.0f}" stroke="#f4f0e7" stroke-width="4"/>')
        bridge.append(f'<rect x="{x - 8}" y="{y - 84:.0f}" width="16" height="20" rx="3" fill="#ffe6a6" stroke="#f4f0e7" stroke-width="2"/>')
    water_glow = "".join(glow(x, deck(x, 118), 70, 70, "#ffe6a6", 0.75) for x in (375, 600, 825))
    b.append(f'<g transform="translate(0,{2 * spring}) scale(1,-1)" opacity="0.28">{"".join(bridge)}</g>')
    b.append(water_glow)
    b.extend(bridge)
    # The stone abutments, and two people crossing
    b.append(poly([(60, spring + 38), (left + 34, spring + 38), (left + 14, spring - 22), (60, spring - 22)], "#5f6062"))
    b.append(poly([(W - 60, spring + 38), (right - 34, spring + 38), (right - 14, spring - 22), (W - 60, spring - 22)], "#5f6062"))
    for x, tall in ((535, 42), (558, 38)):
        y = deck(x)
        b.append(f'<rect x="{x - 6}" y="{y - tall + 8:.0f}" width="12" height="{tall - 8}" rx="5" fill="#27303f"/><circle cx="{x}" cy="{y - tall + 2:.0f}" r="6" fill="#27303f"/>')
    # Ripples, and lamplight breaking up on the water
    for _ in range(110):
        x, y, w = rng.uniform(0, W), rng.uniform(quay + 40, H), rng.uniform(40, 170)
        b.append(f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{x + w:.0f}" y2="{y:.0f}" stroke="#dfe6f2" stroke-width="2" opacity="{rng.uniform(0.08, 0.26):.2f}"/>')
    for lamp in (375, 600, 825):
        for k in range(18):
            y = 625 + k * 9
            w = rng.uniform(16, 58)
            b.append(f'<line x1="{lamp - w / 2:.0f}" y1="{y}" x2="{lamp + w / 2:.0f}" y2="{y}" stroke="#ffd98e" stroke-width="3" opacity="{0.62 - k * 0.028:.2f}"/>')
    return svg("dublin", "".join(b), ("#3d5a8a", "#f4c9a4"))


# ---------------------------------------------------------------- Boston: Back Bay over the Charles in autumn
def boston():
    rng = random.Random(1630)
    b = []
    b.append(glow(600, 440, 760, 220, "#fff0d8", 0.6))
    b.append(clouds(rng, 4, 70, 210, opacity=0.7))
    shore = 470
    city = []
    # Far towers, then the Prudential and the Hancock's blue glass slab
    for x, w, h, col in ((70, 78, 150, "#a9b7c9"), (170, 60, 205, "#9dacc0"), (262, 90, 130, "#b4c0cf"), (850, 70, 180, "#a4b2c5"),
                         (946, 88, 225, "#98a8bd"), (1060, 76, 140, "#b0bccc")):
        city.append(f'<rect x="{x}" y="{shore - h}" width="{w}" height="{h}" fill="{col}"/>')
    city.append(f'<rect x="478" y="{shore - 330}" width="118" height="330" fill="#7f8c9e"/>')  # the Prudential
    city.append(f'<rect x="498" y="{shore - 352}" width="78" height="24" fill="#6f7c8e"/>')
    city.append(f'<rect x="534" y="{shore - 412}" width="6" height="62" fill="#5f6b7c"/>')
    for y in range(shore - 322, shore - 40, 14):
        city.append(f'<line x1="484" y1="{y}" x2="590" y2="{y}" stroke="#9ba7b6" stroke-width="3"/>')
    city.append(poly([(640, shore), (640, shore - 410), (736, shore - 390), (736, shore)], "#5f93bd"))  # the Hancock
    city.append(poly([(640, shore), (640, shore - 410), (668, shore - 404), (668, shore)], "#8cb9d9"))
    for y in range(shore - 370, shore - 30, 26):
        city.append(f'<line x1="670" y1="{y}" x2="736" y2="{y}" stroke="#7aa8cc" stroke-width="2"/>')
    # Brownstones along the river, the State House's gold dome on Beacon Hill to the left
    city.append(f'<rect x="150" y="{shore - 98}" width="130" height="98" fill="#b6805d"/>')
    city.append(f'<rect x="196" y="{shore - 134}" width="38" height="38" fill="#e8e0d0"/>')
    city.append(f'<path d="M186,{shore - 134} A29,34 0 0 1 244,{shore - 134} Z" fill="#e0ac3a"/>')
    city.append(f'<rect x="213" y="{shore - 184}" width="4" height="20" fill="#c8982f"/>')
    x = 0
    while x < W:
        w, h = rng.randint(50, 84), rng.randint(58, 96)
        if not 150 < x + w / 2 < 280:
            city.append(f'<rect x="{x}" y="{shore - h}" width="{w}" height="{h}" fill="{rng.choice(("#a35f47", "#8e4f3d", "#b6805d", "#c49a7a"))}"/>')
            city.append(f'<rect x="{x}" y="{shore - h - 5}" width="{w}" height="6" fill="#4d4a4b"/>')
            for wy in range(shore - h + 10, shore - 16, 22):
                for wx in range(x + 8, x + w - 10, 16):
                    city.append(f'<rect x="{wx}" y="{wy}" width="8" height="13" fill="#f3e6c8" opacity="0.85"/>')
        x += w
    # A line of autumn trees on the far bank
    for x in range(-10, W + 20, 26):
        city.append(f'<circle cx="{x}" cy="{shore - rng.randint(6, 22)}" r="{rng.randint(18, 28)}" fill="{rng.choice(("#c9682b", "#d98a2e", "#b5472d", "#a9772f", "#6f7a3a"))}"/>')
    b.extend(city)
    # The Charles, holding the skyline
    b.append(f'<defs>{grad("boston-river", "#7ea6c4", "#2f5f86")}</defs>')
    b.append(f'<rect x="0" y="{shore}" width="{W}" height="{H - shore}" fill="url(#boston-river)"/>')
    b.append(f'<g transform="translate(0,{2 * shore}) scale(1,-1)" opacity="0.28">{"".join(city)}</g>')
    for _ in range(130):
        x, y, w = rng.uniform(0, W), rng.uniform(shore + 8, H), rng.uniform(30, 150)
        b.append(f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{x + w:.0f}" y2="{y:.0f}" stroke="#eaf3f9" stroke-width="2" opacity="{rng.uniform(0.1, 0.3):.2f}"/>')
    # Sailboats out from the Esplanade
    for x, y, s, sail in ((300, 560, 1.0, "#fbf8f0"), (470, 525, 0.62, "#fbf8f0"), (860, 590, 1.2, "#f6e7d2"), (1040, 535, 0.7, "#fbf8f0")):
        b.append(poly([(x, y - 104 * s), (x, y - 8 * s), (x + 58 * s, y - 8 * s)], sail))
        b.append(poly([(x - 4 * s, y - 92 * s), (x - 4 * s, y - 8 * s), (x - 38 * s, y - 8 * s)], "#e9e3d5"))
        b.append(poly([(x - 44 * s, y - 2 * s), (x + 64 * s, y - 2 * s), (x + 48 * s, y + 13 * s), (x - 30 * s, y + 13 * s)], "#27415c"))
    # Maple boughs on the near bank frame it
    for cx, cy, r, n in ((-20, 90, 210, 60), (1230, 120, 230, 66), (40, 700, 170, 34), (1170, 720, 160, 32)):
        for _ in range(n):
            a, d = rng.uniform(0, 6.28), rng.uniform(0, r)
            b.append(f'<circle cx="{cx + d * math.cos(a):.0f}" cy="{cy + d * 0.7 * math.sin(a):.0f}" r="{rng.randint(20, 40)}" fill="{rng.choice(("#d9622b", "#e8932e", "#c2402a", "#f0b13c"))}" opacity="0.93"/>')
    return svg("boston", "".join(b), ("#6ba3d6", "#f1eadc"))


# ---------------------------------------------------------------- Edinburgh: the castle on its rock above the Old Town at dusk
def edinburgh():
    rng = random.Random(1124)
    b = []
    b.append(glow(820, 470, 700, 240, "#ffd3a1", 0.65))
    b.append(clouds(rng, 4, 60, 200, colour="#f3d6cf", opacity=0.5))
    # Arthur's Seat, low and far off to the right
    b.append(poly(ridge(560, W + 40, 520, rng, [(0.45, 0.28, 1.0), (0.8, 0.18, 0.6)], 170, step=20), "#7d6f8c", opacity="0.75"))
    # Castle Rock: a sheer volcanic crag, darker toward the gardens
    rock = [(-40, 640), (-40, 430), (60, 395), (150, 372), (250, 360), (360, 352), (470, 356), (560, 372), (640, 412), (700, 470), (760, 560), (800, 640)]
    b.append(poly(rock, "#4b4351"))
    for _ in range(26):  # cracks and ledges in the basalt
        x, y = rng.uniform(40, 700), rng.uniform(420, 620)
        b.append(f'<path d="M{x:.0f} {y:.0f} l{rng.uniform(-30, 30):.0f} {rng.uniform(18, 50):.0f}" stroke="#3a3440" stroke-width="3" opacity="0.7"/>')
    # The castle along the top: curtain walls, the Half Moon Battery, the palace and a few towers, windows lit
    stone, shade = "#a99f93", "#857b70"
    b.append('<rect x="70" y="300" width="560" height="74" fill="#a99f93"/>')
    for x in range(70, 630, 20):
        b.append(f'<rect x="{x}" y="290" width="12" height="12" fill="{stone}"/>')
    b.append(f'<path d="M500 374 V286 A70 26 0 0 1 640 286 V374 Z" fill="{shade}"/>')  # the Half Moon Battery
    b.append(f'<rect x="160" y="222" width="200" height="80" fill="{stone}"/><path d="M152 224 L260 180 L368 224 Z" fill="#5f5a5e"/>')
    b.append(f'<rect x="380" y="200" width="96" height="100" fill="{shade}"/><path d="M372 202 L428 162 L484 202 Z" fill="#5f5a5e"/>')
    for x, w, h in ((110, 40, 120), (300, 34, 150), (440, 30, 176)):
        b.append(f'<rect x="{x}" y="{300 - h}" width="{w}" height="{h}" fill="{stone}"/>')
        for k in range(0, w, 10):
            b.append(f'<rect x="{x + k}" y="{300 - h - 9}" width="6" height="10" fill="{stone}"/>')
    b.append('<rect x="456" y="96" width="3" height="40" fill="#3b3438"/><path d="M459 98 h30 l-6 9 6 9 h-30 Z" fill="#2f5d8a"/>')
    for x, y in ((180, 250), (220, 250), (260, 250), (300, 250), (400, 230), (430, 230), (190, 330), (260, 330), (330, 330), (400, 330), (540, 320), (590, 320), (310, 190), (450, 150)):
        b.append(f'<rect x="{x}" y="{y}" width="11" height="18" rx="5" fill="#ffd98e"/>')
    # The Old Town ridge running down to the right: tall tenements and a spire
    x = 760
    while x < W + 10:
        w, h = rng.randint(46, 74), rng.randint(130, 210)
        top = 560 - h
        b.append(f'<rect x="{x}" y="{top}" width="{w}" height="{h + 80}" fill="{rng.choice(("#5a4f55", "#665a5e", "#4f4750"))}"/>')
        b.append(poly([(x - 2, top), (x + w / 2, top - 22), (x + w + 2, top)], "#3f383d"))
        for wy in range(top + 16, 600, 30):
            for wx in range(x + 8, x + w - 10, 16):
                if rng.random() < 0.45:
                    b.append(f'<rect x="{wx}" y="{wy}" width="8" height="13" fill="#ffd98e"/>')
        x += w
    b.append('<rect x="930" y="300" width="34" height="140" fill="#5a4f55"/><path d="M924 302 L947 170 L970 302 Z" fill="#4a4248"/>')
    # Princes Street Gardens below: dark trees, a path, and the gardens' lamps
    b.append(f'<rect y="640" width="{W}" height="160" fill="#26302a"/>')
    for _ in range(46):
        cx, cy = rng.uniform(-20, W + 20), rng.uniform(612, 690)
        b.append(f'<circle cx="{cx:.0f}" cy="{cy:.0f}" r="{rng.uniform(26, 44):.0f}" fill="{rng.choice(("#2f3d33", "#35473a", "#3b4f3f"))}"/>')
    b.append(f'<path d="M0 770 C300 730 700 760 {W} 720" fill="none" stroke="#c9bfa8" stroke-width="10" opacity="0.6"/>')
    for x in range(80, W, 160):
        y = 770 - 50 * x / W
        b.append(glow(x, y - 30, 30, 30, "#ffe0a3", 0.8))
        b.append(f'<rect x="{x - 2}" y="{y - 30:.0f}" width="4" height="30" fill="#1e2420"/>')
    return svg("edinburgh", "".join(b), ("#46557f", "#f0b991"))


# ---------------------------------------------------------------- Taipei: Taipei 101 at dusk, from Elephant Mountain
def taipei():
    rng = random.Random(101)
    b = []
    b.append(glow(640, 560, 760, 260, "#ffc59a", 0.6))
    b.append(clouds(rng, 4, 70, 220, colour="#f2cfd2", opacity=0.45))
    # Yangmingshan, low and blue across the basin
    b.append(poly(ridge(-40, W + 40, 560, rng, [(0.2, 0.25, 0.8), (0.55, 0.3, 1.0), (0.9, 0.2, 0.7)], 150, step=20), "#7a7f9e", opacity="0.8"))
    # The city: rows of blocks, nearer rows darker, windows lit
    for base, hmin, hmax, cols, p in ((600, 30, 90, ("#6a6a86", "#73718c"), 0.25), (650, 40, 120, ("#4f4f69", "#57556f", "#4a4a62"), 0.35)):
        x = -20
        while x < W + 20:
            w, h = rng.randint(30, 64), rng.randint(hmin, hmax)
            b.append(f'<rect x="{x}" y="{base - h}" width="{w}" height="{h + 160}" fill="{rng.choice(cols)}"/>')
            for wy in range(base - h + 8, base + 120, 14):
                for wx in range(x + 5, x + w - 6, 10):
                    if rng.random() < p:
                        b.append(f'<rect x="{wx}" y="{wy}" width="5" height="7" fill="#ffd98e" opacity="0.85"/>')
            x += w + rng.randint(0, 6)
    # Taipei 101: a podium, eight flaring segments, the crown and its spire
    cx, glass, edge, lit = 700, "#4f7f88", "#7fb0b4", "#ffe2a6"
    b.append(glow(cx, 330, 170, 330, "#ffe8bf", 0.35))
    b.append(poly([(cx - 70, 660), (cx - 56, 540), (cx + 56, 540), (cx + 70, 660)], "#466f78"))
    for k in range(4):
        b.append(f'<rect x="{cx - 52 + k * 28}" y="552" width="18" height="96" fill="#3d6169"/>')
    top = 540
    for k in range(8):
        y0, y1 = top - k * 40, top - (k + 1) * 40
        b.append(poly([(cx - 40, y0), (cx - 49, y1), (cx + 49, y1), (cx + 40, y0)], glass, stroke=edge, stroke_width="2"))
        b.append(f'<path d="M{cx - 49} {y1} H{cx + 49}" stroke="{lit}" stroke-width="3"/>')
        for wy in range(y1 + 8, y0 - 2, 8):
            b.append(f'<path d="M{cx - 42} {wy} H{cx + 42}" stroke="#3e6a72" stroke-width="1.5"/>')
        b.append(f'<path d="M{cx} {y1 + 2} V{y0}" stroke="#3e6a72" stroke-width="2"/>')
    crown = top - 8 * 40
    b.append(poly([(cx - 34, crown), (cx - 26, crown - 34), (cx + 26, crown - 34), (cx + 34, crown)], glass, stroke=edge, stroke_width="2"))
    b.append(poly([(cx - 20, crown - 34), (cx - 14, crown - 62), (cx + 14, crown - 62), (cx + 20, crown - 34)], glass, stroke=edge, stroke_width="2"))
    b.append(f'<rect x="{cx - 4}" y="{crown - 150}" width="8" height="90" fill="#9fb9bd"/>')
    b.append(f'<circle cx="{cx}" cy="{crown - 152}" r="4" fill="#ff8a6b"/>')
    # Elephant Mountain in front: a dark wooded ridge, boulders on its crest
    hill = [(-40, H), (-40, 600), (120, 610), (260, 640), (380, 690), (470, 740), (540, H)]
    b.append(poly(hill, "#25332b"))
    for _ in range(26):
        x, y = rng.uniform(-20, 420), rng.uniform(600, 700)
        if y > 600 + (x + 40) * 0.2:
            b.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rng.uniform(16, 30):.0f}" fill="{rng.choice(("#2b3c31", "#30443a", "#223028"))}"/>')
    b.append('<path d="M60 640 q40 -40 90 -18 q20 18 -10 32 q-50 12 -80 -14 Z" fill="#3a3f3c"/>')
    b.append(glow(1050, H, 520, 70, "#ffd8a8", 0.25))
    return svg("taipei", "".join(b), ("#3f4a7a", "#f2b28f"))


# ---------------------------------------------------------------- Philadelphia: Boathouse Row at dusk on the Schuylkill
def philadelphia():
    rng = random.Random(1776)
    b = []
    b.append(glow(600, 470, 820, 230, "#ffc59a", 0.55))
    b.append(clouds(rng, 3, 80, 200, colour="#f7c9b8", opacity=0.45))
    shore = 520
    city = []
    # Center City behind the trees: Liberty Place's spire, the Comcast towers, a dusk haze of others
    for x, w, h, col in ((150, 70, 170, "#5d6584"), (240, 56, 120, "#646c8a"), (330, 64, 210, "#58607f"), (820, 72, 190, "#5a6281"),
                         (910, 60, 140, "#646c8a"), (1000, 84, 230, "#545c7b"), (1100, 58, 150, "#5f6786")):
        city.append(f'<rect x="{x}" y="{shore - 60 - h}" width="{w}" height="{h + 60}" fill="{col}"/>')
    city.append(poly([(560, shore), (560, shore - 330), (600, shore - 420), (640, shore - 330), (640, shore)], "#4c5474"))  # One Liberty Place
    city.append(f'<rect x="598" y="{shore - 470}" width="4" height="54" fill="#4c5474"/>')
    city.append(f'<rect x="680" y="{shore - 400}" width="96" height="400" fill="#47506f"/>')  # Comcast Center
    city.append(poly([(680, shore - 400), (776, shore - 400), (776, shore - 418)], "#47506f"))
    city.append(f'<rect x="420" y="{shore - 450}" width="88" height="450" fill="#424a69"/>')  # Comcast Technology Center
    city.append(f'<rect x="430" y="{shore - 470}" width="68" height="22" fill="#3d4563"/>')
    for x0, x1, top in ((420, 508, shore - 440), (680, 776, shore - 390), (560, 640, shore - 320)):
        for y in range(top, shore - 80, 18):
            for x in range(x0 + 8, x1 - 8, 14):
                if rng.random() < 0.35:
                    city.append(f'<rect x="{x}" y="{y}" width="6" height="8" fill="#ffd98e" opacity="0.8"/>')
    # Dark trees on the bank in front of the city
    for x in range(-10, W + 20, 30):
        city.append(f'<circle cx="{x}" cy="{shore - 70 - rng.randint(0, 20)}" r="{rng.randint(26, 40)}" fill="{rng.choice(("#2a3240", "#2f3746", "#262d3a"))}"/>')
    # Boathouse Row: gabled Victorian boathouses, every edge traced in white lights
    lights = []
    x = 40
    for k in range(9):
        w = rng.randint(96, 128)
        h = rng.randint(70, 96)
        roof = rng.randint(44, 70)
        base = shore
        col = rng.choice(("#3a2f36", "#43343a", "#35303c"))
        city.append(f'<rect x="{x}" y="{base - h}" width="{w}" height="{h}" fill="{col}"/>')
        peak = [(x - 6, base - h), (x + w / 2, base - h - roof), (x + w + 6, base - h)]
        city.append(poly(peak + [(x + w + 6, base - h + 4), (x - 6, base - h + 4)], "#2b2329"))
        if k % 3 == 1:  # a tower on some of them
            tx = x + w * 0.72
            city.append(f'<rect x="{tx - 12:.0f}" y="{base - h - roof - 26}" width="24" height="{roof + 26}" fill="{col}"/>')
            city.append(poly([(tx - 16, base - h - roof - 26), (tx, base - h - roof - 58), (tx + 16, base - h - roof - 26)], "#2b2329"))
            lights.append([(tx - 16, base - h - roof - 26), (tx, base - h - roof - 58), (tx + 16, base - h - roof - 26)])
        lights.append(peak)
        lights.append([(x, base - h), (x, base)])
        lights.append([(x + w, base - h), (x + w, base)])
        for wy in (base - h + 16, base - h + 44):
            for wx in range(x + 12, x + w - 16, 22):
                city.append(f'<rect x="{wx}" y="{wy}" width="10" height="16" fill="#ffcf7a" opacity="0.85"/>')
        if k == 0:
            first_door = x + w / 2 - 13
        x += w + rng.randint(8, 18)
    for line in lights:
        for (x0, y0), (x1, y1) in zip(line, line[1:]):
            n = max(2, int(math.hypot(x1 - x0, y1 - y0) / 9))
            for i in range(n + 1):
                t = i / n
                city.append(f'<circle cx="{x0 + (x1 - x0) * t:.1f}" cy="{y0 + (y1 - y0) * t:.1f}" r="2.4" fill="#fff8e6"/>')
    b.extend(city)
    # A113 on the first boathouse's door: the classroom number Pixar hides in its films
    b.append(f'<rect x="{first_door:.0f}" y="{shore - 34}" width="26" height="34" fill="#5a4048" stroke="#fff8e6" stroke-width="1.5"/>'
             f'<text x="{first_door + 13:.0f}" y="{shore - 20}" font-family="Inter, Helvetica, Arial, sans-serif" font-size="8.5" font-weight="700" fill="#fff8e6" text-anchor="middle">A113</text>')
    # The Schuylkill, holding the lights
    b.append(f'<defs>{grad("philadelphia-river", "#4a5577", "#1e2438")}</defs>')
    b.append(f'<rect x="0" y="{shore}" width="{W}" height="{H - shore}" fill="url(#philadelphia-river)"/>')
    b.append(f'<g transform="translate(0,{2 * shore}) scale(1,-1)" opacity="0.32">{"".join(city)}</g>')
    for _ in range(140):
        x, y, w = rng.uniform(0, W), rng.uniform(shore + 6, H), rng.uniform(30, 140)
        b.append(f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{x + w:.0f}" y2="{y:.0f}" stroke="#ffe7c2" stroke-width="2" opacity="{rng.uniform(0.08, 0.25):.2f}"/>')
    # A single rowing shell gliding past
    b.append(poly([(700, 640), (980, 640), (968, 648), (712, 648)], "#d9d2c4"))
    for k in range(4):
        ox = 750 + k * 56
        b.append(f'<line x1="{ox}" y1="640" x2="{ox - 40}" y2="664" stroke="#d9d2c4" stroke-width="3"/>')
        b.append(f'<circle cx="{ox}" cy="630" r="7" fill="#1c1b22"/>')
    return svg("philadelphia", "".join(b), ("#2f3a66", "#f0a982"))


# ---------------------------------------------------------------- Pamir Highway, Tajikistan: the dirt road along the Panj, Afghanistan across the river
def pamir_highway():
    rng = random.Random(41)
    b = []
    b.append(clouds(rng, 3, 50, 140, opacity=0.5))
    # The Hindu Kush across the river: high, uneven snow peaks in Afghanistan
    far = ridge(-20, 1220, 430, rng, [(0.06, 0.05, 0.7), (0.2, 0.06, 0.95), (0.33, 0.04, 0.78), (0.47, 0.07, 1.0), (0.6, 0.04, 0.72),
                                      (0.73, 0.06, 0.9), (0.86, 0.05, 0.8), (0.97, 0.05, 0.66)], 290, jag=12, step=14)
    b.append(poly(far, "#9fb0c4"))
    b.append(poly([(x, y) for x, y in far], "#7f93ab", opacity="0.35", transform="translate(18,0)"))
    # Snow above a ragged snowline, with grey rock ribs showing through
    line = [(x, 300 + 38 * math.sin(x / 47) + rng.uniform(-18, 18)) for x in range(-20, 1240, 30)]
    b.append(f'<defs><clipPath id="pamir-snow"><polygon points="-20,0 {pts(line)} 1240,0"/></clipPath></defs>')
    b.append(f'<g clip-path="url(#pamir-snow)">{poly(far, "#f4f7fa")}</g>')
    for x, y in far[2:-2:5]:
        if y < 290:
            b.append(f'<path d="M{x:.0f},{y + 10:.0f} l{rng.uniform(-30, 30):.0f},{rng.uniform(50, 110):.0f}" stroke="#9fb0c4" stroke-width="{rng.uniform(4, 8):.0f}" stroke-linecap="round" opacity="0.7"/>')
    b.append(f'<rect x="0" y="420" width="{W}" height="400" fill="#8f7357"/>')  # the valley behind everything nearer
    # Bare, dusty valley walls on both banks
    b.append(poly(ridge(-20, 700, 560, rng, [(0.15, 0.25, 1.0), (0.6, 0.2, 0.7)], 220, jag=6), "#a88b6c"))
    b.append(poly(ridge(500, 1220, 560, rng, [(0.5, 0.25, 0.9), (0.9, 0.2, 1.0)], 200, jag=6), "#9a7d60"))
    b.append(poly(ridge(-20, 1220, 600, rng, [(0.1, 0.2, 0.8), (0.85, 0.2, 0.6)], 120, jag=4), "#8a6e53", opacity="0.85"))
    # The Panj river, grey-turquoise, winding down the valley
    b.append('<path d="M1220,560 C1000,575 860,585 760,600 S520,640 380,650 S120,660 -20,690 L-20,720 C140,700 360,690 520,676 S900,622 1220,590 Z" fill="#7fb0b3"/>')
    b.append('<path d="M1200,572 C1000,586 820,604 640,630 S300,668 0,700" fill="none" stroke="#c9e2df" stroke-width="3" stroke-dasharray="40 30" opacity="0.7"/>')
    # A village on the far bank: poplars and green fields
    b.append(f'<path d="M600,612 C680,598 780,592 880,590 L880,600 C780,604 690,612 600,622 Z" fill="#8aa356"/>')
    for x in (640, 662, 690, 760, 782, 840, 862):
        h = rng.uniform(60, 90)
        b.append(f'<ellipse cx="{x}" cy="{604 - h / 2:.0f}" rx="{h * 0.09:.0f}" ry="{h / 2:.0f}" fill="{rng.choice(("#6f9a45", "#86ad52", "#d9a93f"))}"/>')
    for x in (710, 730, 810):
        b.append(f'<rect x="{x}" y="590" width="16" height="11" fill="#e6dccb"/><rect x="{x - 2}" y="587" width="20" height="4" fill="#b59c7c"/>')
    # The near bank and the dirt highway along it
    b.append('<path d="M-20,700 C200,690 420,690 620,670 S980,620 1220,600 L1220,820 L-20,820 Z" fill="#b89a74"/>')
    road = "M-40,800 C200,770 420,740 600,712 S960,650 1240,628"
    b.append(f'<path d="{road}" fill="none" stroke="#d8c3a0" stroke-width="70" stroke-linecap="round"/>')
    b.append(f'<path d="{road}" fill="none" stroke="#c4ab86" stroke-width="3" stroke-dasharray="6 16" transform="translate(0,-14)"/>')
    b.append(f'<path d="{road}" fill="none" stroke="#c4ab86" stroke-width="3" stroke-dasharray="6 16" transform="translate(0,14)"/>')
    # Rocks along the river, and a white kilometre stone
    for _ in range(18):
        x, y = rng.uniform(0, 1200), rng.uniform(690, 790)
        b.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rng.uniform(5, 14):.0f}" ry="{rng.uniform(3, 7):.0f}" fill="{rng.choice(("#8a7258", "#9c8569", "#7a634c"))}"/>')
    b.append('<path d="M330,742 L330,712 Q338,702 346,712 L346,742 Z" fill="#f1ede4"/><rect x="330" y="724" width="16" height="7" fill="#c0392b"/>')
    return svg("pamir-highway", "".join(b), ("#4f86c6", "#dce9f4"))


# ---------------------------------------------------------------- Death Valley: Zabriskie's badlands, Badwater's salt flat and the Mesquite dunes at sunset
def death_valley():
    rng = random.Random(53)
    b = []
    b.append(glow(820, 330, 520, 140, "#ffd7a1", 0.6))
    # The Panamint Range far behind, Telescope Peak dusted with snow
    pan = ridge(-20, 1220, 400, rng, [(0.2, 0.15, 0.6), (0.45, 0.08, 1.0), (0.7, 0.18, 0.7), (0.95, 0.12, 0.5)], 180, jag=5, step=16)
    b.append(poly(pan, "#8d7ba3"))
    top = min(y for _, y in pan)
    tp = [(x, y) for x, y in pan if y < top + 22]
    b.append(f'<polyline points="{pts(tp)}" fill="none" stroke="#f3eef5" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" opacity="0.85"/>')
    b.append(f'<rect x="0" y="395" width="{W}" height="420" fill="#cfa77a"/>')  # the valley floor behind everything nearer
    # Zabriskie's golden badlands on the left, with Manly Beacon's peak
    bad = [(-20, 520), (-20, 330), (60, 350), (110, 300), (150, 330), (205, 250), (232, 236), (250, 262), (300, 340), (360, 330), (420, 380), (500, 400), (560, 450), (600, 520)]
    b.append(poly(bad, "#d9a456"))
    for k in range(4):  # banded layers in the eroded rock
        y = 330 + k * 28
        b.append(f'<path d="M-20,{y + 10} C80,{y - 10} 160,{y + 16} 260,{y} S420,{y + 30} {520 + k * 20},{y + 46}" fill="none" stroke="#b8803e" stroke-width="5" opacity="0.5"/>')
    b.append(poly([(205, 250), (232, 236), (250, 262), (300, 340), (230, 380), (180, 360)], "#8a5a2e", opacity="0.6"))
    b.append(poly([(-20, 420), (80, 400), (200, 430), (320, 440), (460, 470), (600, 520), (-20, 520)], "#c47f3c", opacity="0.75"))
    # Badwater: the white salt flat, its crust cracked into hexagons
    b.append('<path d="M-20,500 C300,470 700,440 1220,450 L1220,700 L-20,700 Z" fill="#efe9de"/>')
    for row in range(5):
        y = 470 + row * 26
        sz = 10 + row * 8
        x = -20 + (row % 2) * sz
        while x < 1220:
            b.append(f'<path d="M{x:.0f},{y:.0f} l{sz:.0f},{-sz * 0.25:.0f} l{sz:.0f},{sz * 0.25:.0f} l{-sz * 0.2:.0f},{sz * 0.4:.0f} l{-sz * 1.6:.0f},0 Z" fill="none" stroke="#cfc5b3" stroke-width="{1 + row * 0.5:.1f}"/>')
            x += sz * 2.2
    b.append('<ellipse cx="760" cy="520" rx="200" ry="10" fill="#b9d3e6" opacity="0.55"/>')  # a thin sheet of water
    # The Mesquite Flat dunes in front: a gentle sunlit side, a sharp crest and a shadowed slip face
    b.append('<path d="M-20,660 C300,630 800,640 1220,620 L1220,820 L-20,820 Z" fill="#dcaa66"/>')
    for x0, x1, base, h, cf in ((-80, 640, 800, 220, 0.62), (420, 1280, 800, 270, 0.55), (180, 760, 820, 130, 0.6)):
        w = x1 - x0; cx, cy = x0 + w * cf, base - h
        b.append(f'<path d="M{x0},{base} C{x0 + w * 0.3:.0f},{base - h * 0.35:.0f} {cx - w * 0.2:.0f},{cy:.0f} {cx:.0f},{cy:.0f} '
                 f'C{cx + w * 0.12:.0f},{cy + h * 0.25:.0f} {x1 - w * 0.12:.0f},{base - h * 0.15:.0f} {x1},{base} Z" fill="#e8b66f"/>')
        b.append(f'<path d="M{cx:.0f},{cy:.0f} C{cx + w * 0.12:.0f},{cy + h * 0.25:.0f} {x1 - w * 0.12:.0f},{base - h * 0.15:.0f} {x1},{base} '
                 f'L{cx + w * 0.06:.0f},{base} C{cx + w * 0.02:.0f},{cy + h * 0.6:.0f} {cx + w * 0.03:.0f},{cy + h * 0.3:.0f} {cx:.0f},{cy:.0f} Z" fill="#b5713b" opacity="0.85"/>')
        for r in range(4):
            yy = cy + h * (0.25 + r * 0.17)
            b.append(f'<path d="M{x0 + w * (0.12 + r * 0.05):.0f},{yy + 24:.0f} Q{cx - w * 0.22:.0f},{yy - 8:.0f} {cx - 4:.0f},{yy:.0f}" fill="none" stroke="#cf9450" stroke-width="2.5" opacity="0.7"/>')
    return svg("death-valley", "".join(b), ("#5e6ba8", "#f6c48f"))


# ---------------------------------------------------------------- Iraq: the road north to the Erbil Citadel, past date palms
def iraq():
    rng = random.Random(762)
    b = []
    b.append(glow(820, 380, 640, 220, "#ffe2b0", 0.7))
    b.append(clouds(rng, 2, 70, 150, colour="#fff3e0", opacity=0.55))
    # The Erbil Citadel: a walled town on a high round mound, the city low around it
    b.append(poly(ridge(-20, W + 20, 470, rng, [(0.3, 0.35, 0.25), (0.8, 0.3, 0.2)], 140, step=30), "#d7b98f", opacity="0.6"))
    b.append('<path d="M560 470 C590 400 620 352 700 340 H900 C980 352 1010 400 1040 470 Z" fill="#c79a66"/>')
    b.append('<path d="M612 352 H988 V336 H612 Z" fill="#b68657"/>')
    x = 612
    while x < 988:
        w, h = rng.randint(26, 46), rng.randint(26, 52)
        b.append(f'<rect x="{x}" y="{336 - h}" width="{w}" height="{h}" fill="{rng.choice(("#e6c79a", "#dcb98a", "#efd5ab"))}"/>')
        if rng.random() < 0.5:
            b.append(f'<rect x="{x + w / 2 - 4:.0f}" y="{336 - h + 10}" width="8" height="10" fill="#8a6440"/>')
        x += w
    b.append('<rect x="770" y="250" width="56" height="40" fill="#efd5ab"/><path d="M770 250 A28 26 0 0 1 826 250 Z" fill="#7aa6b8"/>')  # a dome
    b.append('<rect x="790" y="300" width="18" height="36" rx="9" fill="#8a6440"/>')  # the gate
    # Low town around the mound
    x = -10
    while x < W:
        w, h = rng.randint(40, 80), rng.randint(16, 46)
        if not 560 < x + w / 2 < 1040:
            b.append(f'<rect x="{x}" y="{470 - h}" width="{w}" height="{h}" fill="{rng.choice(("#d9bd93", "#ccad82", "#e2c8a0"))}"/>')
        x += w + rng.randint(2, 10)
    # The desert floor and the highway running into the distance
    b.append(f'<rect y="470" width="{W}" height="{H - 470}" fill="#e3c38f"/>')
    for _ in range(60):
        x, y = rng.uniform(0, W), rng.uniform(490, 790)
        b.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rng.uniform(20, 70):.0f}" ry="{rng.uniform(2, 5):.0f}" fill="#d2ad76" opacity="0.6"/>')
    b.append(poly([(560, 470), (640, 470), (900, 800), (230, 800)], "#4d4a48"))
    for k in range(8):
        y0 = 480 + k * 40 + k * k * 2.2
        h = 12 + k * 3.5
        x0 = 600 + (y0 - 470) * 0.02
        b.append(poly([(x0 - 2 - k * 0.6, y0), (x0 + 2 + k * 0.6, y0), (x0 + 3 + k, y0 + h), (x0 - 3 - k, y0 + h)], "#f2d98f"))
    # Date palms along the road, nearer ones larger
    def palm(x, base, sc):
        out = [f'<path d="M{x} {base} C{x - 6 * sc:.0f} {base - 90 * sc:.0f} {x + 8 * sc:.0f} {base - 170 * sc:.0f} {x + 2 * sc:.0f} {base - 230 * sc:.0f}" fill="none" stroke="#7a5a36" stroke-width="{10 * sc:.1f}"/>']
        top = (x + 2 * sc, base - 230 * sc)
        for a in range(-80, 260, 34):
            ang = math.radians(a)
            ex, ey = top[0] + math.cos(ang) * 95 * sc, top[1] + math.sin(ang) * 52 * sc + 22 * sc
            mx, my = top[0] + math.cos(ang) * 50 * sc, top[1] - 18 * sc
            out.append(f'<path d="M{top[0]:.0f} {top[1]:.0f} Q{mx:.0f} {my:.0f} {ex:.0f} {ey:.0f}" fill="none" stroke="{rng.choice(("#4f6b3a", "#5d7a43", "#46602f"))}" stroke-width="{7 * sc:.1f}" stroke-linecap="round"/>')
        out.append(f'<circle cx="{top[0]:.0f}" cy="{top[1] + 14 * sc:.0f}" r="{9 * sc:.1f}" fill="#b5652c"/>')
        return "".join(out)
    for x, base, sc in ((120, 600, 0.75), (40, 720, 1.1), (420, 520, 0.4), (470, 505, 0.3), (1020, 610, 0.8), (1120, 740, 1.15), (760, 520, 0.38)):
        b.append(palm(x, base, sc))
    # A car heading north on the road
    b.append('<rect x="566" y="560" width="46" height="26" rx="6" fill="#f4efe2"/><rect x="572" y="548" width="34" height="16" rx="5" fill="#9fb6c4"/>')
    b.append('<circle cx="576" cy="588" r="6" fill="#222"/><circle cx="602" cy="588" r="6" fill="#222"/>')
    return svg("iraq", "".join(b), ("#f6c48e", "#fbe7c8"))


# ---------------------------------------------------------------- Scuba diving (Sipadan, Palau): a reef wall, a sea turtle, a swirling school of fish
def scuba():
    rng = random.Random(116)
    b = []
    # Light from the surface: a bright band at the top and shafts fanning down
    b.append(glow(520, 0, 760, 260, "#e8fbff", 0.55))
    b.append('<g class="shafts">')
    for _ in range(10):
        x, w = rng.uniform(-150, W - 100), rng.uniform(30, 90)
        b.append(poly([(x, 0), (x + w, 0), (x + w * 2.4 + 220, H), (x + 180, H)], "#ffffff", opacity="0.06"))
    b.append("</g>")
    b.append(f'<path d="M0,26 C160,14 320,38 480,24 S800,12 960,28 S1120,36 1200,22 L1200,0 L0,0 Z" fill="#c9f0fb" opacity="0.6"/>')
    # The reef wall dropping away on the right, with corals and sea fans on its ledges
    wall = [(W, 0), (930, 0)] + [(900 + 40 * math.sin(y / 70) + rng.uniform(-14, 14), y) for y in range(40, H + 1, 40)] + [(W, H)]
    b.append(poly(wall, "#173a4f"))
    b.append(poly([(x + 60, y) for x, y in wall[2:-1]] + [(W, H), (W, 0)], "#12304a"))
    for _ in range(46):
        y = rng.uniform(60, H - 10)
        x = 900 + 40 * math.sin(y / 70) + rng.uniform(-6, 120)
        col = rng.choice(("#f28b6b", "#f6b26b", "#e86a92", "#b28be0", "#f2d36b", "#ff9f80"))
        kind = rng.random()
        if kind < 0.4:  # a sea fan
            r = rng.uniform(26, 56)
            b.append(f'<path d="M{x:.0f},{y:.0f} q{-r * 0.6:.0f},{-r * 0.5:.0f} {-r * 0.2:.0f},{-r:.0f} M{x:.0f},{y:.0f} q{-r * 0.1:.0f},{-r * 0.7:.0f} {r * 0.3:.0f},{-r * 0.95:.0f} M{x:.0f},{y:.0f} q{-r * 0.9:.0f},{-r * 0.2:.0f} {-r * 0.8:.0f},{-r * 0.7:.0f}" stroke="{col}" stroke-width="3" fill="none" opacity="0.85" stroke-linecap="round"/>')
        elif kind < 0.75:  # a round coral head
            b.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rng.uniform(14, 30):.0f}" ry="{rng.uniform(9, 18):.0f}" fill="{col}" opacity="0.85"/>')
        else:  # branching coral
            for k in range(4):
                a = math.radians(-150 + k * 35 + rng.uniform(-8, 8)); L = rng.uniform(18, 34)
                b.append(f'<path d="M{x:.0f},{y:.0f} l{L * math.cos(a):.0f},{L * math.sin(a):.0f}" stroke="{col}" stroke-width="6" stroke-linecap="round" opacity="0.85"/>')
    # Sand far below on the left
    b.append(f'<path d="M0,720 C200,690 420,730 640,708 S860,700 960,720 L960,800 L0,800 Z" fill="#c9b58a" opacity="0.55"/>')
    # A swirling school of fish, a tornado turning above the reef
    b.append('<g class="swirl">')
    for k in range(170):
        t = k / 170
        ang = t * 9 * math.pi + rng.uniform(-0.3, 0.3)
        r = 50 + 120 * t + rng.uniform(-12, 12)
        x, y = 640 + r * math.cos(ang) * 1.1, 180 + t * 280 + r * math.sin(ang) * 0.32
        d = 1 if math.sin(ang) > 0 else -1
        sz = rng.uniform(7, 11)
        b.append(f'<path d="M{x:.0f},{y:.0f} q{d * sz:.1f},{-sz * 0.45:.1f} {d * sz * 2:.1f},0 q{-d * sz:.1f},{sz * 0.45:.1f} {-d * sz * 2:.1f},0 l{-d * sz * 0.7:.1f},{-sz * 0.4:.1f} l0,{sz * 0.8:.1f} Z" fill="{rng.choice(("#d8e6ee", "#b8ccd8", "#eef6fa"))}" opacity="0.85"/>')
    b.append("</g>")
    # A green sea turtle gliding past
    b.append('<g class="glide"><g transform="translate(330,470) rotate(-14)">'
             '<path d="M-40,-30 C-90,-80 -150,-90 -170,-70 C-130,-60 -90,-40 -60,-14 Z" fill="#5f7d4f"/>'
             '<path d="M-40,30 C-80,70 -130,84 -150,70 C-110,58 -80,40 -56,18 Z" fill="#5f7d4f"/>'
             '<path d="M60,-26 C90,-60 120,-66 136,-56 C110,-44 90,-30 74,-12 Z" fill="#5f7d4f"/>'
             '<path d="M60,26 C84,52 104,58 118,52 C100,42 86,30 74,14 Z" fill="#5f7d4f"/>'
             '<ellipse cx="0" cy="0" rx="92" ry="58" fill="#6b5a36"/>'
             '<ellipse cx="0" cy="0" rx="80" ry="48" fill="#8a7444"/>'
             '<path d="M-40,-30 L0,-44 L40,-30 L48,0 L40,30 L0,44 L-40,30 L-48,0 Z M0,-44 L0,44 M-48,0 L48,0 M-40,-30 L40,30 M40,-30 L-40,30" stroke="#5a4a2a" stroke-width="3" fill="none" opacity="0.7"/>'
             '<ellipse cx="118" cy="-2" rx="30" ry="20" fill="#7b9662"/>'
             '<circle cx="132" cy="-8" r="3.5" fill="#1b2a22"/>'
             '<path d="M-90,6 L-118,12 L-92,18 Z" fill="#5f7d4f"/></g></g>')
    # A diver on the wall, small and far off, with bubbles rising
    b.append('<g transform="translate(820,520) rotate(8) scale(0.7)">'
             '<rect x="-14" y="-12" width="44" height="16" rx="8" fill="#e7c34a"/>'
             '<path d="M-50,0 C-20,-6 20,-6 46,0 C20,10 -20,10 -50,0 Z" fill="#1d2633"/>'
             '<circle cx="54" cy="-2" r="11" fill="#1d2633"/><rect x="56" y="-8" width="12" height="9" rx="3" fill="#7fd0f0"/>'
             '<path d="M-50,-2 L-88,-16 L-84,4 Z M-50,4 L-86,18 L-76,26 Z" fill="#2c7fb8"/></g>')
    b.append('<g class="rise">')
    for k in range(9):
        b.append(f'<circle cx="{866 + rng.uniform(-10, 10):.0f}" cy="{500 - k * 34:.0f}" r="{2.5 + k * 0.7:.1f}" fill="none" stroke="#e6f8fd" stroke-width="2" opacity="0.7"/>')
    b.append("</g>")
    for _ in range(80):  # drifting motes
        b.append(f'<circle cx="{rng.uniform(0, W):.0f}" cy="{rng.uniform(40, H):.0f}" r="{rng.uniform(1, 2.6):.1f}" fill="#e6f6fb" opacity="{rng.uniform(0.15, 0.45):.2f}"/>')
    return svg("scuba", "".join(b), ("#3fb1d8", "#06233f"))


# ---------------------------------------------------------------- Thailand: a Koh Tao bay at dusk, lanterns in the jungle
def thailand():
    rng = random.Random(71)
    b = []
    b.append(glow(860, 360, 520, 150, "#ffc98a", 0.7))
    b.append(clouds(rng, 4, 90, 220, "#ffe2c4", 0.35))
    # Jungle hills on the far headland, layered and hazy
    far = ridge(-20, 1220, 500, rng, [(0.15, 0.14, 0.7), (0.4, 0.12, 1.0), (0.72, 0.16, 0.8), (0.95, 0.1, 0.5)], 260, jag=4, step=14)
    b.append(poly(far, "#5f7a6c", opacity="0.8"))
    near = ridge(-20, 760, 500, rng, [(0.1, 0.18, 0.9), (0.45, 0.2, 1.0), (0.85, 0.15, 0.55)], 260, jag=6, step=12)
    b.append(poly(near, "#2f5a3e"))
    for x, y in near[1:-1:3]:  # treetops bumping along the ridge
        b.append(f'<circle cx="{x:.0f}" cy="{y + 14:.0f}" r="{rng.uniform(14, 24):.0f}" fill="#2a5238"/>')
    # Lanterns strung through the jungle on the hillside
    for k in range(3):
        x0, y0 = 80 + k * 190, 330 + k * 22
        d = f"M{x0},{y0} Q{x0 + 90},{y0 + 40} {x0 + 180},{y0 + 6}"
        b.append(f'<path d="{d}" fill="none" stroke="#1d3626" stroke-width="2"/>')
        for i in range(1, 7):
            t = i / 7
            lx = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * (x0 + 90) + t ** 2 * (x0 + 180)
            ly = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * (y0 + 40) + t ** 2 * (y0 + 6)
            col = rng.choice(("#ffb347", "#ff7a59", "#ffd86b", "#f05f8c"))
            b.append(glow(round(lx), round(ly + 8), 22, 22, col, 0.55))
            b.append(f'<ellipse cx="{lx:.0f}" cy="{ly + 8:.0f}" rx="6" ry="8" fill="{col}"/>')
    # Granite boulders at the water's edge, Koh Tao style
    for cx, cy, rx, ry in ((700, 492, 70, 40), (770, 500, 46, 28), (640, 505, 40, 22)):
        b.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#9c8f86"/>')
        b.append(f'<ellipse cx="{cx - rx * 0.25:.0f}" cy="{cy - ry * 0.35:.0f}" rx="{rx * 0.5:.0f}" ry="{ry * 0.35:.0f}" fill="#c3b6aa" opacity="0.7"/>')
    # The bay: turquoise shallows fading to deep blue, with the sunset on the water
    b.append(f'<rect x="0" y="490" width="{W}" height="200" fill="url(#thailand-sea)"/>')
    b.append(glow(860, 520, 260, 18, "#ffd7a1", 0.7))
    for k in range(10):
        y = 515 + k * 16
        b.append(f'<path d="M{rng.uniform(40, 900):.0f},{y} q30,-5 60,0 t60,0" fill="none" stroke="#e8fbff" stroke-width="2" opacity="0.35"/>')
    # A longtail boat with its prow ribbons
    bx, by = 900, 585
    b.append(f'<path d="M{bx - 120},{by} Q{bx},{by + 30} {bx + 130},{by - 4} L{bx + 170},{by - 46} Q{bx + 150},{by - 10} {bx + 120},{by - 14} L{bx - 110},{by - 14} Z" fill="#7a4a2a"/>')
    b.append(f'<path d="M{bx - 110},{by - 14} L{bx + 120},{by - 14}" stroke="#c99a5b" stroke-width="5"/>')
    b.append(f'<rect x="{bx - 70}" y="{by - 52}" width="110" height="38" fill="#3d6f8c" rx="4"/>')
    for i, col in enumerate(("#e8434b", "#f2c53d", "#2f9e6e")):
        b.append(f'<path d="M{bx + 168},{by - 44} q-6,{14 + i * 6} {2 - i * 4},{30 + i * 6}" fill="none" stroke="{col}" stroke-width="4" stroke-linecap="round"/>')
    b.append(f'<line x1="{bx - 120}" y1="{by - 6}" x2="{bx - 175}" y2="{by + 22}" stroke="#2b2b2b" stroke-width="5"/>')
    # The beach and its leaning palms
    b.append('<path d="M-20,690 C300,660 800,670 1220,650 L1220,820 L-20,820 Z" fill="#f1dcb3"/>')
    b.append('<path d="M-20,700 C300,672 800,682 1220,662" fill="none" stroke="#ffffff" stroke-width="5" opacity="0.7"/>')
    for x, lean, h in ((90, 80, 330), (210, 40, 260), (1110, -70, 300)):
        tx, ty = x + lean, 720 - h
        b.append(f'<path d="M{x},{730} Q{x + lean * 0.2:.0f},{720 - h * 0.5:.0f} {tx},{ty}" fill="none" stroke="#6b4a2f" stroke-width="16" stroke-linecap="round"/>')
        for a in range(7):
            ang = math.radians(-160 + a * 50 + rng.uniform(-8, 8))
            ex, ey = tx + math.cos(ang) * 110, ty + math.sin(ang) * 60 + 30
            b.append(f'<path d="M{tx},{ty} Q{(tx + ex) / 2:.0f},{min(ty, ey) - 30:.0f} {ex:.0f},{ey:.0f}" fill="none" stroke="#2c6b3f" stroke-width="12" stroke-linecap="round"/>')
        b.append(f'<circle cx="{tx}" cy="{ty + 6}" r="9" fill="#5b3a1e"/>')
    return svg("thailand", "".join(b), ("#5a5fa8", "#ffb98a"), defs=grad("thailand-sea", "#5fd3d0", "#1c5f8f"))


# ---------------------------------------------------------------- Kyoto: the torii tunnel at Fushimi Inari
def kyoto():
    rng = random.Random(794)
    b = []
    vx, vy = 600, 430  # where the tunnel vanishes up the hill
    # The cedar wood on Mount Inari, dark and close on both sides
    b.append(glow(vx, vy, 360, 260, "#ffe2b0", 0.75))
    for _ in range(60):
        x = rng.choice((rng.uniform(-40, 420), rng.uniform(780, W + 40)))
        w = rng.uniform(14, 34)
        b.append(f'<rect x="{x - w / 2:.0f}" y="-10" width="{w:.0f}" height="{H}" fill="{rng.choice(("#2c3a2e", "#34453a", "#26332a"))}"/>')
    for _ in range(70):
        x = rng.choice((rng.uniform(-60, 460), rng.uniform(740, W + 60)))
        y = rng.uniform(-40, 380)
        b.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rng.uniform(40, 90):.0f}" fill="{rng.choice(("#2f4434", "#3a5240", "#27382c"))}" opacity="0.92"/>')
    # Light through the gaps, then the stone path climbing into the gates
    b.append('<g class="shafts">' + poly([(520, -10), (600, -10), (640, 430), (590, 430)], "#fff1cf", opacity="0.18")
             + poly([(700, -10), (760, -10), (650, 430), (620, 430)], "#fff1cf", opacity="0.14") + "</g>")
    b.append(poly([(vx - 14, vy + 40), (vx + 14, vy + 40), (900, H), (300, H)], "#a99b84"))
    for k in range(14):
        t = (k / 14) ** 1.6
        y = vy + 40 + (H - vy - 40) * t
        half = 14 + (300 - 14) * t
        b.append(f'<path d="M{vx - half:.0f} {y:.0f} H{vx + half:.0f}" stroke="#8d806b" stroke-width="{1 + 3 * t:.1f}"/>')
    # The gates, far to near: each a pair of posts, a tie beam and the curved top beam with black caps
    for k in range(26, -1, -1):
        t = 1 / (1.05 + 0.5 * k)  # perspective: each gate a step further up the path
        half = 440 * t
        base = vy + 40 + (H - 30 - vy - 40) * t
        top = vy - 30 - (vy - 110) * t
        post = 30 * t + 1.5
        shade = 1 - 0.5 * (1 - t) ** 3
        red = f"#{int(0xd0 * shade):02x}{int(0x45 * shade):02x}{int(0x24 * shade):02x}"
        for side in (-1, 1):
            x = vx + side * half
            b.append(f'<rect x="{x - post / 2:.1f}" y="{top:.1f}" width="{post:.1f}" height="{base - top:.1f}" fill="{red}"/>')
            b.append(f'<rect x="{x - post / 2 - 1:.1f}" y="{base - post * 1.1:.1f}" width="{post + 2:.1f}" height="{post * 1.1:.1f}" fill="#1f1d1b"/>')
        beam = 3 + 22 * t
        b.append(f'<rect x="{vx - half - post:.1f}" y="{top + beam * 2.2:.1f}" width="{2 * (half + post):.1f}" height="{beam * 0.8:.1f}" fill="{red}"/>')
        over = post * 1.6
        b.append(f'<path d="M{vx - half - over:.1f} {top + beam * 0.4:.1f} Q{vx:.1f} {top - beam * 0.6:.1f} {vx + half + over:.1f} {top + beam * 0.4:.1f} '
                 f'L{vx + half + over:.1f} {top + beam * 1.2:.1f} Q{vx:.1f} {top + beam * 0.2:.1f} {vx - half - over:.1f} {top + beam * 1.2:.1f} Z" fill="{red}"/>')
        b.append(f'<path d="M{vx - half - over:.1f} {top + beam * 0.4:.1f} Q{vx:.1f} {top - beam * 0.6:.1f} {vx + half + over:.1f} {top + beam * 0.4:.1f} '
                 f'L{vx + half + over:.1f} {top - beam * 0.1:.1f} Q{vx:.1f} {top - beam * 1.1:.1f} {vx - half - over:.1f} {top - beam * 0.1:.1f} Z" fill="#1f1d1b"/>')
        if t > 0.35:  # the donor's name in ink down the near posts
            for side in (-1, 1):
                x = vx + side * half
                for j in range(5):
                    b.append(f'<rect x="{x - post * 0.12:.1f}" y="{top + beam * 4 + j * post * 0.7:.1f}" width="{post * 0.24:.1f}" height="{post * 0.4:.1f}" fill="#1f1d1b" opacity="0.7"/>')
    # A stone fox on its plinth by the path, and a stone lantern on the other side
    b.append('<rect x="150" y="660" width="90" height="140" fill="#7c776c"/><path d="M168 660 q6 -60 28 -84 l6 -34 l10 26 l10 -26 l4 38 q20 30 12 80 Z" fill="#9b958a"/>')
    b.append('<path d="M232 650 q40 -10 30 -60 q-10 30 -30 40 Z" fill="#9b958a"/><rect x="186" y="610" width="22" height="12" fill="#c8402f"/>')
    b.append('<rect x="1000" y="600" width="70" height="200" fill="#7c776c"/><rect x="980" y="560" width="110" height="44" fill="#8d887d"/>')
    b.append('<rect x="1004" y="514" width="62" height="46" fill="#8d887d"/><rect x="1016" y="524" width="38" height="26" fill="#ffd98e"/>')
    b.append('<path d="M970 516 L1035 470 L1100 516 Z" fill="#6f6a60"/>')
    b.append(glow(1035, 537, 70, 50, "#ffd98e", 0.6))
    return svg("kyoto", "".join(b), ("#e9c58f", "#f6e2bf"))


# ---------------------------------------------------------------- Austin: swimming in Barton Springs
def austin():
    rng = random.Random(512)
    b = []
    b.append(glow(820, 250, 520, 180, "#fff1c8", 0.7))
    b.append(clouds(rng, 3, 70, 170, colour="#ffffff", opacity=0.6))
    # The far bank: a line of live oaks and pecans across the end of the pool
    far = ridge(-20, 1220, 440, rng, [(0.1, 0.12, 0.8), (0.35, 0.1, 1.0), (0.6, 0.14, 0.85), (0.88, 0.1, 0.95)], 120, jag=6, step=16)
    b.append(poly(far, "#5d7f4c"))
    for x, y in far[1:-1:2]:
        b.append(f'<circle cx="{x:.0f}" cy="{y + 10:.0f}" r="{rng.uniform(16, 28):.0f}" fill="{rng.choice(("#557a45", "#4c6f3e", "#62874f"))}"/>')
    # The grassy hill on the left, where people lie out on towels
    b.append('<path d="M-20,400 C160,390 360,420 560,450 L300,820 L-20,820 Z" fill="#86b257"/>')
    b.append('<path d="M-20,520 C120,500 260,520 420,560 L300,820 L-20,820 Z" fill="#7aa64c"/>')
    for _ in range(40):  # dappled shade under the trees
        x, y = rng.uniform(0, 380), rng.uniform(440, 780)
        b.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rng.uniform(18, 46):.0f}" ry="{rng.uniform(6, 14):.0f}" fill="#5f8a3c" opacity="0.45"/>')
    for x, y, col, ang in ((110, 520, "#e8434b", -8), (230, 560, "#f2c53d", -4), (70, 640, "#3d8fd0", -10), (320, 610, "#f08a5b", -2)):
        b.append(f'<rect x="{x - 34}" y="{y - 10}" width="68" height="20" rx="3" fill="{col}" transform="rotate({ang} {x} {y})"/>')
        b.append(f'<circle cx="{x - 24}" cy="{y - 4}" r="6" fill="#7a4e33" transform="rotate({ang} {x} {y})"/>')
        b.append(f'<rect x="{x - 18}" y="{y - 8}" width="40" height="9" rx="4" fill="#3c4a5e" transform="rotate({ang} {x} {y})"/>')
    # The limestone walk along the right side, and the pool between: clear spring water over a pale rock bed
    b.append(poly([(900, 440), (1220, 440), (1220, 820), (1060, 820)], "#e7ddc6"))
    b.append(poly([(900, 440), (930, 440), (1120, 820), (1060, 820)], "#cfc3a8"))
    pool = [(560, 440), (900, 440), (1080, 820), (280, 820)]
    b.append(poly(pool, "url(#austin-water)"))
    for _ in range(26):
        t = rng.uniform(0.05, 1)
        y = 440 + 380 * t
        x = rng.uniform(560 - 280 * t + 30, 900 + 180 * t - 30)
        b.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{(20 + 60 * t) * rng.uniform(0.6, 1.2):.0f}" ry="{(4 + 14 * t):.0f}" fill="#d9f2e4" opacity="0.22"/>')
    for _ in range(10):  # waving eelgrass on the bottom
        t = rng.uniform(0.3, 1)
        x, y = rng.uniform(560 - 280 * t + 40, 900 + 180 * t - 40), 440 + 380 * t
        b.append(f'<path d="M{x:.0f},{y:.0f} q{rng.uniform(-14, 14):.0f},{-18 * t:.0f} {rng.uniform(-6, 6):.0f},{-36 * t:.0f}" fill="none" stroke="#3f8a6e" stroke-width="{2 + 2 * t:.1f}" opacity="0.6"/>')
    # Sun glints breathing on the water
    glints = []
    for _ in range(40):
        t = rng.uniform(0, 1)
        x, y = rng.uniform(560 - 280 * t + 20, 900 + 180 * t - 20), 440 + 380 * t
        glints.append(f'<path d="M{x:.0f},{y:.0f} l{8 + 24 * t:.0f},0" stroke="#ffffff" stroke-width="{1.5 + 2 * t:.1f}" stroke-linecap="round"/>')
    b.append('<g class="shafts" opacity="0.8">' + "".join(glints) + "</g>")
    # Swimmers, each with a ring of ripples
    for x, y, s, cap in ((690, 520, 0.6, "#2b2b2b"), (780, 600, 0.8, "#c8402f"), (600, 680, 1.0, "#4a3426"), (860, 720, 1.1, "#f2c53d")):
        b.append(f'<ellipse cx="{x}" cy="{y + 6 * s:.0f}" rx="{30 * s:.0f}" ry="{8 * s:.0f}" fill="none" stroke="#e8fbff" stroke-width="2" opacity="0.7"/>')
        b.append(f'<ellipse cx="{x}" cy="{y + 6 * s:.0f}" rx="{48 * s:.0f}" ry="{13 * s:.0f}" fill="none" stroke="#e8fbff" stroke-width="1.5" opacity="0.4"/>')
        b.append(f'<circle cx="{x}" cy="{y:.0f}" r="{10 * s:.1f}" fill="#b98463"/>')
        b.append(f'<path d="M{x - 10 * s:.1f},{y - 1:.0f} a{10 * s:.1f},{10 * s:.1f} 0 0 1 {20 * s:.1f},0 Z" fill="{cap}"/>')
    # The diving board, off the limestone walk
    b.append('<rect x="990" y="596" width="34" height="34" fill="#9aa4ab"/>')
    b.append(poly([(1024, 596), (880, 604), (880, 614), (1024, 610)], "#f4f6f7"))
    b.append(poly([(880, 614), (1024, 610), (1024, 614), (880, 618)], "#b9c3c9"))
    b.append(f'<ellipse cx="930" cy="640" rx="70" ry="10" fill="#1d6f78" opacity="0.35"/>')
    # Big pecans framing the scene: trunks on both sides, canopy across the top
    for x0, lean, w in ((60, 50, 34), (1150, -40, 30)):
        b.append(f'<path d="M{x0 - w},{H + 10} Q{x0 + lean * 0.3:.0f},{H - 300} {x0 + lean},{120} L{x0 + lean + w * 0.6:.0f},{120} Q{x0 + lean * 0.3 + w:.0f},{H - 300} {x0 + w},{H + 10} Z" fill="#4a3a2c"/>')
        b.append(f'<path d="M{x0 + lean * 0.6:.0f},{360} Q{x0 + lean * 2:.0f},{260} {x0 + lean * 4:.0f},{230}" fill="none" stroke="#4a3a2c" stroke-width="14" stroke-linecap="round"/>')
    for _ in range(90):
        side = rng.random()
        x = rng.uniform(-60, 420) if side < 0.55 else rng.uniform(900, W + 60)
        y = rng.uniform(-50, 260 - abs(x - (180 if side < 0.55 else 1100)) * 0.35)
        b.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rng.uniform(36, 80):.0f}" fill="{rng.choice(("#3f6b34", "#4b7a3c", "#36602e", "#5a8a45"))}" opacity="0.95"/>')
    for _ in range(40):  # sunlit leaves on the canopy's edge
        x = rng.choice((rng.uniform(0, 340), rng.uniform(900, W)))
        y = rng.uniform(40, 220)
        b.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rng.uniform(6, 16):.0f}" fill="#9cc46a" opacity="0.6"/>')
    return svg("austin", "".join(b), ("#7fbfe6", "#eef6ea"), defs=grad("austin-water", "#79d6c6", "#1f8a96"))


# ---------------------------------------------------------------- Washington, DC: cherry blossoms on the Mall, the Capitol at its end
def washington_dc():
    rng = random.Random(1791)
    b = []
    b.append(glow(600, 330, 640, 230, "#fff3e6", 0.7))
    b.append(clouds(rng, 3, 70, 170, colour="#ffffff", opacity=0.6))
    hz = 470
    # Elms lining the Mall on both sides, far off
    for x0, x1 in ((-20, 330), (870, 1220)):
        x = x0
        while x < x1:
            r = rng.uniform(22, 36)
            b.append(f'<circle cx="{x:.0f}" cy="{hz - r * 0.7:.0f}" r="{r:.0f}" fill="{rng.choice(("#6f8f62", "#78986a", "#67875b"))}"/>')
            x += r * 1.2
    # The Capitol: wings, the portico and its pediment, the drum with its ring of columns, the dome, the lantern
    stone, shade, line = "#f3eee4", "#d8d0c1", "#c3b9a7"
    b.append(f'<rect x="330" y="{hz - 62}" width="540" height="62" fill="{stone}"/>')
    b.append(f'<rect x="330" y="{hz - 68}" width="540" height="8" fill="{shade}"/>')
    for x in range(342, 862, 16):
        if not 512 < x < 688:
            b.append(f'<rect x="{x}" y="{hz - 52}" width="7" height="14" fill="{line}"/><rect x="{x}" y="{hz - 30}" width="7" height="14" fill="{line}"/>')
    b.append(f'<rect x="512" y="{hz - 92}" width="176" height="92" fill="{stone}"/>')
    b.append(poly([(504, hz - 92), (600, hz - 124), (696, hz - 92)], shade))
    for x in range(522, 684, 14):
        b.append(f'<rect x="{x}" y="{hz - 86}" width="5" height="70" fill="{line}"/>')
    b.append(f'<rect x="530" y="{hz - 188}" width="140" height="66" fill="{stone}"/>')
    b.append(f'<rect x="524" y="{hz - 196}" width="152" height="10" fill="{shade}"/>')
    for x in range(536, 668, 9):
        b.append(f'<rect x="{x}" y="{hz - 184}" width="4" height="58" fill="{line}"/>')
    b.append(f'<rect x="544" y="{hz - 214}" width="112" height="20" fill="{stone}"/>')
    b.append(f'<path d="M548,{hz - 212} C548,{hz - 272} 576,{hz - 300} 600,{hz - 300} C624,{hz - 300} 652,{hz - 272} 652,{hz - 212} Z" fill="{stone}"/>')
    b.append(f'<path d="M600,{hz - 300} C624,{hz - 300} 652,{hz - 272} 652,{hz - 212} L620,{hz - 212} C620,{hz - 262} 612,{hz - 292} 600,{hz - 300} Z" fill="{shade}"/>')
    for x in (566, 583, 617, 634):
        b.append(f'<path d="M{x},{hz - 214} Q{(x + 600) / 2:.0f},{hz - 280} 600,{hz - 298}" fill="none" stroke="{line}" stroke-width="2"/>')
    b.append(f'<rect x="590" y="{hz - 326}" width="20" height="28" fill="{stone}"/>')
    b.append(f'<path d="M588,{hz - 326} Q600,{hz - 344} 612,{hz - 326} Z" fill="{shade}"/>')
    b.append(f'<path d="M600,{hz - 344} L600,{hz - 366}" stroke="#8a8478" stroke-width="4" stroke-linecap="round"/>')
    # The lawn running up to it, and the reflecting pool with the dome upside down in it
    b.append(f'<rect x="0" y="{hz}" width="{W}" height="{H - hz}" fill="#8fbf68"/>')
    b.append(poly([(0, hz + 40), (420, hz), (780, hz), (1200, hz + 40), (1200, H), (0, H)], "#86b75f"))
    b.append(poly([(470, hz + 18), (730, hz + 18), (880, hz + 170), (320, hz + 170)], "#e6dccb"))
    b.append(poly([(486, hz + 26), (714, hz + 26), (852, hz + 160), (348, hz + 160)], "url(#washington-dc-water)"))
    b.append(f'<path d="M560,{hz + 30} C560,{hz + 70} 580,{hz + 92} 600,{hz + 92} C620,{hz + 92} 640,{hz + 70} 640,{hz + 30} Z" fill="#f3eee4" opacity="0.35"/>')
    b.append(f'<rect x="420" y="{hz + 28}" width="360" height="10" fill="#f3eee4" opacity="0.25"/>')
    glints = "".join(f'<path d="M{rng.uniform(380, 820):.0f},{rng.uniform(hz + 40, hz + 155):.0f} l{rng.uniform(10, 26):.0f},0" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>' for _ in range(24))
    b.append('<g class="shafts" opacity="0.7">' + glints + "</g>")
    # Gravel paths along the pool, and a few people out walking
    b.append(poly([(440, hz + 4), (470, hz + 4), (300, H), (180, H)], "#e8dfcd"))
    b.append(poly([(730, hz + 4), (760, hz + 4), (1020, H), (900, H)], "#e8dfcd"))
    for x, y, s, col in ((420, 540, 0.6, "#3f5f8a"), (438, 546, 0.6, "#c8574a"), (800, 560, 0.7, "#2f2f2f"), (330, 700, 1.1, "#e0a23a"), (950, 690, 1.0, "#5a7d4c")):
        b.append(f'<rect x="{x - 5 * s:.1f}" y="{y - 30 * s:.1f}" width="{10 * s:.1f}" height="{22 * s:.1f}" rx="{3 * s:.1f}" fill="{col}"/>')
        b.append(f'<circle cx="{x}" cy="{y - 35 * s:.1f}" r="{5 * s:.1f}" fill="#8a5c42"/>')
        b.append(f'<path d="M{x - 3 * s:.1f},{y - 8 * s:.1f} l0,{8 * s:.1f} M{x + 3 * s:.1f},{y - 8 * s:.1f} l0,{8 * s:.1f}" stroke="#3a3a3a" stroke-width="{2.5 * s:.1f}"/>')
    # Cherry trees in bloom framing the view: dark trunks, then clouds of pink
    pinks = ("#f7cdd9", "#f2b2c4", "#fbe3ea", "#eb9ab2", "#f5c0cf")
    for x0, lean in ((70, 60), (1130, -60)):
        b.append(f'<path d="M{x0 - 26},{H + 10} Q{x0 + lean * 0.2:.0f},{H - 200} {x0 + lean},{300} L{x0 + lean + 16},{304} Q{x0 + lean * 0.3 + 26:.0f},{H - 200} {x0 + 26},{H + 10} Z" fill="#4a3532"/>')
        for dx, dy, l in ((1, -1, 120), (1, -0.4, 150), (-1, -0.8, 90)):
            sx, sy = x0 + lean * 0.7, 420
            b.append(f'<path d="M{sx:.0f},{sy} Q{sx + dx * l * 0.5:.0f},{sy + dy * l * 0.7:.0f} {sx + dx * l * (1 if lean > 0 else -1) * (1 if dx > 0 else 1):.0f},{sy + dy * l:.0f}" fill="none" stroke="#4a3532" stroke-width="10" stroke-linecap="round"/>')
    for _ in range(170):
        left = rng.random() < 0.5
        cx = rng.uniform(-60, 400) if left else rng.uniform(800, W + 60)
        edge = 400 if left else 800
        cy = rng.uniform(-40, 330 - abs(cx - (120 if left else 1080)) * 0.25)
        if (left and cx > edge - 40 and cy > 260) or (not left and cx < edge + 40 and cy > 260):
            continue
        b.append(f'<circle cx="{cx:.0f}" cy="{cy:.0f}" r="{rng.uniform(26, 58):.0f}" fill="{rng.choice(pinks)}" opacity="0.95"/>')
    for _ in range(60):  # bright blossom clusters on the canopy's edge
        x = rng.choice((rng.uniform(0, 380), rng.uniform(820, W)))
        b.append(f'<circle cx="{x:.0f}" cy="{rng.uniform(20, 300):.0f}" r="{rng.uniform(5, 12):.0f}" fill="#fff2f6" opacity="0.8"/>')
    # Petals drifting across, and a scatter of them on the grass
    petals = "".join(f'<ellipse cx="{rng.uniform(80, 1120):.0f}" cy="{rng.uniform(120, 620):.0f}" rx="4" ry="2.5" fill="{rng.choice(pinks)}" transform="rotate({rng.uniform(0, 180):.0f})" transform-origin="center" opacity="0.9"/>' for _ in range(50))
    b.append('<g class="drift">' + petals + "</g>")
    for _ in range(90):
        x = rng.choice((rng.uniform(0, 300), rng.uniform(900, W)))
        b.append(f'<ellipse cx="{x:.0f}" cy="{rng.uniform(640, 790):.0f}" rx="4" ry="2" fill="{rng.choice(pinks)}"/>')
    return svg("washington-dc", "".join(b), ("#a9cdea", "#f6eee8"), defs=grad("washington-dc-water", "#9fc3dc", "#5d8fb0"))


# ---------------------------------------------------------------- Budapest: Parliament on the Danube (the Europe extravaganza card)
def budapest():
    rng = random.Random(43)
    b = []
    b.append(glow(600, 470, 700, 260, "#ffd9a0", 0.75))
    b.append(clouds(rng, 3, 70, 170, colour="#ffe9dc", opacity=0.45))
    # Pest's rooftops, low behind
    x = -20
    while x < W + 20:
        w = rng.uniform(50, 100); h = rng.uniform(50, 95)
        b.append(f'<rect x="{x:.0f}" y="{560 - h:.0f}" width="{w:.0f}" height="{h:.0f}" fill="{rng.choice(("#b08f8a", "#a5857f", "#ba9a90"))}"/>')
        x += w - 2
    stone, shade, roof = "#f3e4c8", "#dcc6a2", "#8a4a3c"

    def spire(x, y, w, h):
        """A slim Gothic turret with its pointed cap; y is the foot of the cap."""
        b.append(f'<rect x="{x - w / 2:.1f}" y="{y}" width="{w}" height="{562 - y}" fill="{stone}"/>')
        b.append(poly([(x - w / 2 - 2, y), (x, y - h), (x + w / 2 + 2, y)], roof))

    def windows(x0, x1, y, h, step, w=8):
        n = int((x1 - x0) // step)
        for k in range(n + 1):
            wx = x0 + k * (x1 - x0) / n
            b.append(f'<rect x="{wx - w / 2:.1f}" y="{y}" width="{w}" height="{h}" rx="{w / 2}" fill="#ffcf73"/><rect x="{wx + w / 2 + 3:.1f}" y="{y - 6}" width="3" height="{h + 12}" fill="{shade}"/>')

    # The two long wings, their steep roofs, and a row of pinnacles
    for x0, x1 in ((150, 510), (690, 1050)):
        b.append(poly([(x0, 446), (x0 + 16, 398), (x1 - 16, 398), (x1, 446)], roof))
        b.append(f'<rect x="{x0}" y="444" width="{x1 - x0}" height="118" fill="{stone}"/>')
        b.append(f'<rect x="{x0}" y="444" width="{x1 - x0}" height="5" fill="{shade}"/><rect x="{x0}" y="502" width="{x1 - x0}" height="4" fill="{shade}"/>')
        windows(x0 + 16, x1 - 16, 462, 30, 22)
        windows(x0 + 16, x1 - 16, 518, 36, 22, 10)
        for k in range(13):
            sx = x0 + k * (x1 - x0) / 12
            b.append(poly([(sx - 4, 446), (sx, 416), (sx + 4, 446)], stone))
    # Corner pavilions, each with a pair of towers
    for c in (170, 1030, 400, 800):
        b.append(f'<rect x="{c - 40}" y="410" width="80" height="152" fill="{stone}"/>')
        b.append(poly([(c - 42, 412), (c - 24, 350), (c + 24, 350), (c + 42, 412)], roof))
        windows(c - 22, c + 22, 430, 40, 22)
        windows(c - 22, c + 22, 500, 48, 22, 10)
        spire(c - 40, 380, 14, 62); spire(c + 40, 380, 14, 62)
    # The middle: tall towers either side of the great dome
    b.append(f'<rect x="490" y="396" width="220" height="166" fill="{stone}"/>')
    windows(512, 688, 500, 50, 25, 12)
    windows(512, 688, 424, 50, 25, 12)
    b.append(f'<rect x="522" y="318" width="156" height="90" fill="{stone}"/><rect x="516" y="402" width="168" height="6" fill="{shade}"/>')
    windows(536, 664, 336, 52, 21, 10)
    b.append(f'<path d="M524,320 C524,246 560,204 600,188 C640,204 676,246 676,320 Z" fill="{roof}"/>')
    for d in ("M600,188 L600,320", "M600,188 C574,214 560,262 560,320", "M600,188 C626,214 640,262 640,320"):
        b.append(f'<path d="{d}" fill="none" stroke="{stone}" stroke-width="4"/>')
    b.append(f'<rect x="518" y="315" width="164" height="7" fill="{stone}"/>')
    for k in range(9):
        sx = 520 + k * 20
        b.append(poly([(sx - 4, 318), (sx, 292), (sx + 4, 318)], stone))
    b.append(f'<rect x="591" y="164" width="18" height="28" fill="{stone}"/>' + poly([(588, 166), (600, 100), (612, 166)], roof)
             + '<path d="M600,102 L600,84" stroke="#d1a645" stroke-width="4"/><circle cx="600" cy="82" r="5" fill="#d1a645"/>')
    for sx in (492, 708):
        spire(sx, 330, 24, 104)
        b.append(f'<rect x="{sx - 4}" y="350" width="8" height="40" rx="4" fill="#ffcf73"/>')
    # The embankment, then the Danube holding the lights
    b.append('<rect x="0" y="558" width="1200" height="26" fill="#8d7a72"/><rect x="0" y="558" width="1200" height="4" fill="#b9a596"/>')
    b.append('<rect x="0" y="584" width="1200" height="216" fill="url(#budapest-water)"/>')
    for x0, x1, h in ((150, 1050, 60), (490, 710, 120), (560, 640, 180)):
        b.append(f'<path d="M{x0},584 L{x1},584 L{x1 - 14},{584 + h} L{x0 + 14},{584 + h} Z" fill="#ffd690" opacity="0.12"/>')
    for _ in range(120):
        y = rng.uniform(592, 780); w = rng.uniform(20, 80)
        b.append(f'<rect x="{rng.uniform(130, 1000):.0f}" y="{y:.0f}" width="{w:.0f}" height="3" rx="1.5" fill="{rng.choice(("#ffdf9e", "#ffd07a", "#f7e8d6"))}" opacity="{rng.uniform(0.25, 0.65):.2f}"/>')
    for _ in range(50):
        b.append(f'<rect x="{rng.uniform(-20, W):.0f}" y="{rng.uniform(600, 795):.0f}" width="{rng.uniform(40, 130):.0f}" height="3" rx="1.5" fill="#33476b" opacity="0.3"/>')
    # A river boat gliding past
    b.append('<g class="glide"><path d="M250,704 L470,704 L452,732 L272,732 Z" fill="#f6f1e8"/><rect x="284" y="680" width="146" height="25" fill="#fffaf0"/>'
             '<rect x="276" y="674" width="162" height="7" rx="3" fill="#8a4a3c"/>'
             + "".join(f'<rect x="{294 + k * 22}" y="686" width="14" height="12" fill="#ffcf73"/>' for k in range(6))
             + '<rect x="258" y="712" width="204" height="4" fill="#8a4a3c"/><rect x="262" y="734" width="196" height="4" rx="2" fill="#f7e8d6" opacity="0.5"/></g>')
    return svg("budapest", "".join(b), ("#6f86b8", "#f8d3b0"), defs=grad("budapest-water", "#8d8aa6", "#3b4f78"))


# ---------------------------------------------------------------- Mauritania: the iron ore train across the Sahara, a rider on top of the ore
def iron_ore_train():
    rng = random.Random(704)
    b = []
    HX, HY = 790, 392  # where the straight stretch of track would vanish

    def at(side, up, z):
        """The train in perspective. side: 0 its near face, 1 its far face; up: 0 the rails, 1 the wagon's rim; z: how far along.
        Past z = 3 the track bends to the right, so the front of the train swings into view."""
        bend = 30 * max(0.0, z - 3) ** 1.9 / z
        return HX - (720 + 330 * side) / z + bend, HY + (450 - 310 * up) / z

    b.append(glow(930, 372, 560, 250, "#fff0c4", 0.95))
    b.append('<circle cx="930" cy="300" r="40" fill="#fff6dc"/>')
    b.append(clouds(rng, 2, 70, 140, colour="#fff1dd", opacity=0.4))
    # Far dunes, then the flat desert floor
    b.append(poly(ridge(-20, W + 20, 396, rng, [(0.12, 0.16, 0.8), (0.42, 0.13, 0.5), (0.7, 0.18, 0.75), (0.97, 0.12, 0.9)], 74, step=14), "#dba873"))
    b.append(poly(ridge(-20, W + 20, 402, rng, [(0.02, 0.12, 0.7), (0.3, 0.16, 0.8), (0.58, 0.1, 0.4), (0.86, 0.16, 0.9)], 40, step=14), "#cd9560"))
    b.append(f'<rect y="394" width="{W}" height="{H - 394}" fill="url(#iron-ore-train-sand)"/>')
    for _ in range(90):  # wind ripples, wider and further apart toward the front
        y = 404 + 390 * rng.random() ** 1.6
        k = (y - 392) / 400
        x, w = rng.uniform(-40, W), 30 + 190 * k
        b.append(f'<path d="M{x:.0f} {y:.0f} q{w / 2:.0f} {-3 - 12 * k:.0f} {w:.0f} 0" fill="none" stroke="{rng.choice(("#c68a52", "#f3cf98"))}" stroke-width="{1 + 3 * k:.1f}" stroke-linecap="round" opacity="0.5"/>')
    # The track bed and the train's shadow on the sand beside it
    zs = [0.5 + 0.1 * i for i in range(154)]
    b.append(poly([at(-0.55, -0.03, z) for z in zs] + [at(1.2, -0.03, z) for z in reversed(zs)], "#a9764a"))
    b.append(poly([at(-0.38, -0.02, z) for z in zs] + [at(1, 0, z) for z in reversed(zs)], "#6d4a35", opacity="0.75"))

    def quad(z0, z1, u0, u1, fill, side=0, **kw):
        return poly([at(side, u0, z0), at(side, u0, z1), at(side, u1, z1), at(side, u1, z0)], fill, **kw)

    def haze(z):  # dust between here and there
        return min(0.62, max(0.0, (z - 2.5) * 0.06))

    def mix(c, z, dust=(226, 178, 124)):
        k = haze(z)
        return "#" + "".join(f"{round(int(c[i:i + 2], 16) * (1 - k) + d * k):02x}" for i, d in zip((1, 3, 5), dust))

    def wagon(z0, z1, body):
        out = []
        for zw in (z0 + 0.13 * (z1 - z0), z0 + 0.27 * (z1 - z0), z0 + 0.73 * (z1 - z0), z0 + 0.87 * (z1 - z0)):  # wheels
            x, y = at(0, 0.085, zw)
            r = 27 / zw
            out.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r * 0.8:.1f}" ry="{r:.1f}" fill="{mix("#2b2422", zw)}"/>'
                       f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r * 0.3:.1f}" ry="{r * 0.4:.1f}" fill="{mix("#7d6a5c", zw)}"/>')
        out.append(poly([at(0, 0.2, z0), at(0, 1, z0), at(1, 1, z0), at(1, 0.2, z0)], mix("#4a2f27", z0)))  # the end facing us
        # The ore, heaped above the rim: a dark mound with a lit and a shaded side
        n = 16
        top = []
        for i in range(n + 1):
            t = i / n
            z = z0 + (z1 - z0) * (0.03 + 0.94 * t)
            heap = 0.2 * math.sin(math.pi * t) ** 0.55 + rng.uniform(-0.014, 0.014)
            top.append(at(0.5, 1 + heap, z))
        out.append(poly([at(1, 1, z0), *top, at(1, 1, z1)], mix("#54443f", z0)))
        out.append(poly([at(0, 0.99, z0), *top, at(0, 0.99, z1)], mix("#3a302f", z0)))
        if z0 < 5:
            for _ in range(int(150 / z0)):
                t, d = rng.uniform(0.06, 0.94), rng.random()
                x, y = at(0.5 * d, 1 + 0.17 * d * math.sin(math.pi * t) ** 0.55, z0 + (z1 - z0) * t)
                out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rng.uniform(1.6, 4.6) / z0:.1f}" fill="{rng.choice(("#6b5a54", "#241d1d", "#83685a", "#4d403d"))}"/>')
        out.append(quad(z0, z1, 0.2, 1, mix(body, z0)))
        out.append(quad(z0, z1, 0.2, 0.42, mix("#4f2f25", z0), opacity="0.45"))
        for i in range(9):  # the ribs down its side
            z = z0 + (z1 - z0) * (0.02 + 0.115 * i)
            out.append(quad(z, z + (z1 - z0) * 0.03, 0.2, 0.96, mix("#5b372b", z0)))
        out.append(quad(z0, z1, 0.94, 1.02, mix("#c07a55", z0)))
        out.append(quad(z0, z1, 0.17, 0.23, mix("#33231f", z0)))
        return "".join(out)

    # Far to near, so each wagon covers the one ahead of it
    L, GAP = 0.86, 0.09
    starts = [0.5 + i * (L + GAP) for i in range(14)]
    # The engines at the front, out where the track has swung round
    zf = starts[-1] + L + GAP
    for i in (1, 0):
        z0 = zf + i * 0.95
        z1 = z0 + 0.88
        b.append(poly([at(0, 0.1, z0), at(0, 1.25, z0), at(1, 1.25, z0), at(1, 0.1, z0)], "#8a6a4c"))
        b.append(quad(z0, z1, 0.1, 1.25, "#c99a52") + quad(z0, z1, 0.5, 0.72, "#efdcb4") + quad(z0, z1, 0.02, 0.2, "#6d5541"))
        b.append(quad(z0 + 0.64, z0 + 0.8, 0.8, 1.1, "#5f5a55"))
    x, y = at(0.5, 1.2, zf + 1.7)
    b.append('<g class="drift">' + "".join(f'<ellipse cx="{x - 34 * k:.0f}" cy="{y - 9 - 5 * k:.0f}" rx="{20 + 9 * k}" ry="{6 + 2.4 * k:.0f}" fill="#8d7564" opacity="{0.34 - 0.05 * k:.2f}"/>' for k in range(6)) + "</g>")
    for i in reversed(range(len(starts))):
        z0 = starts[i]
        b.append(wagon(z0, z0 + L, ("#8f543c", "#85503d", "#96593d")[i % 3]))
        if i == 1:  # the rider, sitting on the ore in a red jacket and a blue headscarf, looking up the line
            rx, ry = at(0.42, 1.16, z0 + 0.4)
            b.append(f'<g transform="translate({rx:.0f} {ry + 6:.0f}) scale(1.4)">'
                     '<ellipse cx="4" cy="2" rx="46" ry="7" fill="#1f1918" opacity="0.6"/>'
                     '<path d="M-48 2 q-6 -34 14 -40 q20 -2 20 40 Z" fill="#6f7b54"/><path d="M-46 -14 h31" stroke="#4f5a3c" stroke-width="4"/>'  # a pack
                     '<path d="M-4 -4 L28 -30 L46 0" fill="none" stroke="#3d4a5c" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>'
                     '<path d="M40 1 h16" stroke="#2a211d" stroke-width="10" stroke-linecap="round"/>'
                     '<path d="M-17 2 C-20 -30 -14 -56 2 -58 C16 -56 18 -30 13 2 Z" fill="#c8402f"/>'
                     '<path d="M2 -46 Q10 -26 28 -28" fill="none" stroke="#a93325" stroke-width="10" stroke-linecap="round"/><circle cx="30" cy="-29" r="5" fill="#a9714c"/>'
                     '<circle cx="5" cy="-70" r="12" fill="#a9714c"/>'
                     '<path d="M-10 -66 C-12 -88 14 -92 18 -76 C10 -78 6 -74 4 -64 C12 -62 16 -60 15 -56 C4 -48 -8 -52 -10 -66 Z" fill="#2f6f9f"/>'
                     '<path d="M-7 -60 C-24 -62 -36 -54 -54 -62 C-42 -48 -24 -46 -6 -52 Z" fill="#3b82b5"/></g>')
    # Dust lifting off the wheels
    for z in (1.0, 1.5, 2.2, 3.2, 4.6, 6.5):
        x, y = at(-0.3, 0.02, z)
        b.append(glow(round(x), round(y), round(230 / z ** 0.6), round(50 / z ** 0.7), "#f3d3a0", 0.6))
    return svg("iron-ore-train", "".join(b), ("#e59a63", "#fbe3b6"), defs=grad("iron-ore-train-sand", "#e2b178", "#d79c5f"))


# ---------------------------------------------------------------- Philippines: a whale shark above, a thresher shark below, a diver between
def philippines():
    rng = random.Random(58)
    b = []
    b.append(glow(420, 0, 820, 300, "#e8fbff", 0.6))
    b.append('<g class="shafts">')
    for _ in range(10):
        x, w = rng.uniform(-150, W - 100), rng.uniform(30, 90)
        b.append(poly([(x, 0), (x + w, 0), (x + w * 2.4 + 200, H), (x + 160, H)], "#ffffff", opacity="0.06"))
    b.append("</g>")
    b.append('<path d="M0,24 C160,12 320,36 480,22 S800,10 960,26 S1120,34 1200,20 L1200,0 L0,0 Z" fill="#c9f0fb" opacity="0.6"/>')
    # A seamount falling away at the bottom left
    b.append('<path d="M0,640 C90,628 150,664 230,672 S360,722 450,734 S600,782 660,800 L0,800 Z" fill="#12364e"/>')
    b.append('<path d="M0,700 C100,690 170,724 260,734 S400,780 450,800 L0,800 Z" fill="#0d2a40"/>')
    for x, y, r, col in ((40, 640, 20, "#e86a92"), (96, 644, 14, "#f6b26b"), (150, 660, 22, "#b28be0"), (214, 672, 13, "#f28b6b"), (292, 694, 18, "#f2d36b"), (372, 722, 13, "#e86a92")):
        b.append(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r * 0.6:.0f}" fill="{col}" opacity="0.7"/>')
    # The whale shark, nose to the left: a wide blunt head, ridged back, pale belly, rows of spots
    back = "M100,268 C104,226 150,204 230,196 C340,182 470,184 580,212 C660,232 730,250 800,262"
    b.append('<g class="glide">')
    b.append('<path d="M786,258 C820,232 850,180 884,140 C882,196 868,240 852,268 C864,300 872,330 868,362 C836,336 812,302 786,284 Z" fill="#3f6780"/>')  # tail
    b.append('<path d="M510,196 C536,160 566,138 596,134 C590,164 596,196 612,222 Z" fill="#3f6780"/>')  # dorsal fin
    b.append('<path d="M672,238 C686,220 700,212 716,210 C712,224 714,240 722,250 Z" fill="#3f6780"/>')
    b.append(f'<path d="{back} L800,282 C720,300 640,322 540,336 C410,354 250,352 160,326 C118,314 98,294 100,268 Z" fill="#4d7a94"/>')
    b.append('<path d="M104,286 C190,312 330,318 470,306 C600,296 710,284 800,276 L800,282 C720,300 640,322 540,336 C410,354 250,352 160,326 C124,316 108,302 104,286 Z" fill="#dcebf0"/>')
    for d in ("M210,218 C350,202 480,206 600,232 S740,258 796,266", "M220,244 C360,230 490,232 610,250 S740,268 796,271"):
        b.append(f'<path d="{d}" fill="none" stroke="#3a6078" stroke-width="3" opacity="0.7"/>')
    for k in range(27):  # pale spots, in columns that follow the body and shrink toward the tail
        x = 128 + k * 24.5
        t = (x - 100) / 700
        top = 206 + 50 * t ** 2 + (34 * (1 - (x - 100) / 90) if x < 190 else 0)
        bottom = 284 - 10 * t
        n = 5 if t < 0.55 else 4 if t < 0.8 else 2
        for j in range(n):
            y = top + 6 + (bottom - top - 12) * (j + (0.5 if k % 2 else 0.15)) / n
            b.append(f'<circle cx="{x + rng.uniform(-3, 3):.1f}" cy="{y:.1f}" r="{(4.6 - 2 * t) * rng.uniform(0.8, 1.1):.1f}" fill="#eaf6f9" opacity="0.85"/>')
    for k in range(5):  # gills
        b.append(f'<path d="M{268 + k * 13},252 q7,22 0,42" fill="none" stroke="#2f5268" stroke-width="3" stroke-linecap="round"/>')
    b.append('<path d="M330,304 C352,350 392,396 446,420 C446,380 430,336 408,304 Z" fill="#3f6780"/>')  # pectoral fin
    for x, y in ((352, 324), (374, 344), (396, 366), (386, 322), (408, 342), (420, 384)):
        b.append(f'<circle cx="{x}" cy="{y}" r="3" fill="#eaf6f9" opacity="0.8"/>')
    b.append('<path d="M101,274 C124,284 150,288 178,287" fill="none" stroke="#2f5268" stroke-width="5" stroke-linecap="round"/>')  # mouth
    b.append('<circle cx="176" cy="266" r="5" fill="#14222c"/><circle cx="174.5" cy="264.5" r="1.5" fill="#ffffff"/>')
    for x, y in ((250, 372), (300, 384), (346, 432)):  # remoras keeping pace below
        b.append(f'<path d="M{x},{y} q18,-7 42,0 l9,-5 l0,10 l-9,-5 q-24,7 -42,0 Z" fill="#a9c4d0" opacity="0.9"/>')
    b.append("</g>")
    # The thresher, nose to the right: big eye, long pectorals, and a tail as long as its body
    b.append('<g transform="translate(770,610) rotate(-7)">'
             '<path d="M-150,-4 C-210,-22 -290,-84 -392,-190 C-346,-86 -262,-4 -160,16 Z" fill="#6f84a6"/>'
             '<path d="M-168,2 C-182,18 -190,34 -190,52 C-172,42 -158,28 -148,12 Z" fill="#6f84a6"/>'
             '<path d="M4,-46 C-4,-78 -18,-98 -38,-110 C-40,-84 -46,-60 -58,-40 Z" fill="#6f84a6"/>'
             '<path d="M-160,-6 C-100,-34 -30,-52 50,-46 C100,-42 142,-22 166,2 C140,22 100,38 40,40 C-30,42 -100,26 -160,14 Z" fill="#8297b8"/>'
             '<path d="M160,6 C138,24 100,38 40,40 C-30,42 -100,26 -160,14 C-90,16 -10,18 60,14 C100,12 134,10 160,6 Z" fill="#e6eef4"/>'
             '<path d="M62,18 C44,62 8,104 -44,126 C-36,86 -16,46 14,18 Z" fill="#6f84a6"/>'
             '<path d="M-92,22 C-102,38 -116,48 -132,52 C-130,38 -124,26 -116,16 Z" fill="#6f84a6"/>'
             '<path d="M70,-14 q-7,14 0,28 M82,-14 q-7,14 0,28 M94,-13 q-7,13 0,26" fill="none" stroke="#54688a" stroke-width="3" stroke-linecap="round"/>'
             '<circle cx="128" cy="-9" r="9" fill="#101a26"/><circle cx="131" cy="-12" r="2.5" fill="#ffffff"/>'
             '<path d="M152,13 q-12,4 -22,3" fill="none" stroke="#54688a" stroke-width="3" stroke-linecap="round"/></g>')
    # A diver between them, small, with bubbles rising
    b.append('<g transform="translate(1040,420) rotate(6) scale(-0.8,0.8)">'
             '<rect x="-14" y="-12" width="44" height="16" rx="8" fill="#e7c34a"/>'
             '<path d="M-50,0 C-20,-6 20,-6 46,0 C20,10 -20,10 -50,0 Z" fill="#1d2633"/>'
             '<circle cx="54" cy="-2" r="11" fill="#1d2633"/><rect x="56" y="-8" width="12" height="9" rx="3" fill="#7fd0f0"/>'
             '<path d="M-50,-2 L-88,-16 L-84,4 Z M-50,4 L-86,18 L-76,26 Z" fill="#2c7fb8"/></g>')
    b.append('<g class="rise">')
    for k in range(9):
        b.append(f'<circle cx="{988 + rng.uniform(-10, 10):.0f}" cy="{394 - k * 32:.0f}" r="{2.5 + k * 0.7:.1f}" fill="none" stroke="#e6f8fd" stroke-width="2" opacity="0.7"/>')
    b.append("</g>")
    for _ in range(80):  # drifting motes
        b.append(f'<circle cx="{rng.uniform(0, W):.0f}" cy="{rng.uniform(40, H):.0f}" r="{rng.uniform(1, 2.6):.1f}" fill="#e6f6fb" opacity="{rng.uniform(0.15, 0.45):.2f}"/>')
    return svg("philippines", "".join(b), ("#46b4da", "#062341"))


# ---------------------------------------------------------------- Mount Shasta: Shastina and the summit above Lake Siskiyou, June
def shasta():
    rng = random.Random(61)
    b = []
    b.append(glow(720, 420, 760, 240, "#ffd9b8", 0.7))
    # The lenticular cloud the mountain is known for, stacked over the summit
    for cx, cy, rx, ry, c in ((730, 104, 210, 22, "#ffffff"), (716, 82, 160, 17, "#fbeee6"), (736, 63, 104, 12, "#ffffff")):
        b.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{c}" opacity="0.85"/>')
    b.append(poly(ridge(0, W, 520, rng, [(0.08, 0.12, 0.5), (0.95, 0.14, 0.6)], 130, jag=5), "#a9b4cc"))
    # The volcano in bare rock: Shastina's lower cone on the left, the summit on the right
    left = [(-40, 540), (120, 470), (250, 390), (330, 320), (376, 282), (410, 276), (440, 290), (500, 330)]
    right = [(560, 290), (620, 224), (668, 176), (700, 158), (722, 150), (744, 162), (790, 206), (860, 280), (950, 364), (1070, 446), (1240, 530)]
    b.append(poly(left + right + [(1240, 604), (-40, 604)], "#7a6a72"))
    # June snow, thinning into gullies lower down
    b.append(poly([(330, 320), (376, 282), (410, 276), (440, 290), (500, 330), (478, 372), (462, 344), (440, 402), (420, 342), (398, 416), (380, 340), (352, 384), (346, 336), (318, 360)], "#f4f7fa"))
    snow = [(500, 330), (560, 290), (620, 224), (668, 176), (700, 158), (722, 150), (744, 162), (790, 206), (860, 280), (950, 364),
            (904, 356), (916, 408), (862, 350), (850, 446), (808, 356), (790, 420), (764, 366), (742, 486), (690, 492), (668, 392), (640, 452), (620, 366), (584, 440), (572, 348), (536, 404), (532, 338)]
    b.append(poly(snow, "#f7f9fb"))
    # Shade on the side away from the sun, and the rock that shows through: the Red Banks, Casaval Ridge
    b.append(poly([(722, 150), (744, 162), (790, 206), (860, 280), (950, 364), (904, 356), (916, 408), (862, 350), (850, 446), (808, 356), (772, 268), (740, 204)], "#24364d", opacity="0.16"))
    b.append(poly([(410, 276), (440, 290), (500, 330), (478, 372), (462, 344), (440, 402), (424, 330)], "#24364d", opacity="0.14"))
    for band in ([(690, 214), (700, 206), (704, 218), (698, 236), (690, 230)], [(708, 232), (716, 226), (722, 240), (714, 250)],
                 [(742, 226), (750, 222), (762, 246), (758, 262), (748, 246)], [(676, 246), (684, 240), (682, 262), (674, 266)]):
        b.append(poly(band, "#8d6260"))
    b.append(poly([(620, 262), (634, 256), (622, 308), (606, 346), (592, 392), (584, 384), (600, 326)], "#7a6a72"))
    b.append(poly([(778, 292), (788, 290), (800, 330), (812, 372), (802, 376), (788, 336)], "#6b5d66"))
    # A rope team of three on the snow of Avalanche Gulch, with their boot track below
    b.append('<path d="M716,480 C706,440 724,410 712,376 C704,350 716,330 712,306" fill="none" stroke="#9fb0c6" stroke-width="3" stroke-dasharray="5 6"/>')
    b.append('<path d="M712,304 L715,328 L708,352" fill="none" stroke="#c8402f" stroke-width="1.4"/>')
    for x, y, c in ((712, 304, "#c8402f"), (715, 328, "#24364d"), (708, 352, "#e0a030")):
        b.append(f'<path d="M{x},{y} v-6" stroke="{c}" stroke-width="3.6" stroke-linecap="round"/><circle cx="{x}" cy="{y - 10.5:.1f}" r="2.1" fill="{INK}"/>')
    # Forested foothills, the lake and the mountain's reflection in it
    b.append(poly(ridge(-20, W + 20, 610, rng, [(0.1, 0.2, 0.9), (0.5, 0.3, 0.6), (0.9, 0.2, 1.0)], 96, jag=3), "#4c6a5c"))
    firs(b, rng, 170, -10, W + 10, 588, lambda x: 0, 26, 54, ("#2f4a3c", "#294235", "#3a5a48"))
    b.append(f'<rect x="0" y="600" width="{W}" height="200" fill="#7fa0bd"/>')
    b.append(poly([(-40, 604), (200, 624), (410, 688), (520, 660), (722, 752), (860, 676), (1240, 604)], "#e9edf3", opacity="0.5"))
    b.append(f'<rect x="0" y="600" width="{W}" height="14" fill="#2f4a3c" opacity="0.55"/>')
    for _ in range(46):
        x, y = rng.uniform(0, W), rng.uniform(622, 780)
        b.append(f'<path d="M{x:.0f},{y:.0f} h{rng.uniform(40, 150):.0f}" stroke="#ffffff" stroke-width="2" opacity="{rng.uniform(0.15, 0.4):.2f}"/>')
    # Tall firs framing the near shore, with lupine at their feet
    b.append('<path d="M0,740 C160,716 300,752 420,800 L0,800 Z M1200,724 C1060,716 920,756 820,800 L1200,800 Z" fill="#3f5a3c"/>')
    firs(b, rng, 9, -10, 210, 768, lambda x: 0, 170, 290, ("#1f3328", "#233a2d"))
    firs(b, rng, 9, 1010, W + 10, 768, lambda x: 0, 170, 290, ("#1f3328", "#233a2d"))
    for _ in range(60):
        x = rng.choice((rng.uniform(0, 330), rng.uniform(900, W)))
        y = rng.uniform(768, 796)
        b.append(f'<path d="M{x:.0f},{y:.0f} v-{rng.uniform(10, 20):.0f}" stroke="{rng.choice(("#7a62b8", "#9680cf", "#6a54a6"))}" stroke-width="5" stroke-linecap="round"/>')
    return svg("shasta", "".join(b), ("#6f9fd0", "#f8dcc4"))


# ---------------------------------------------------------------- Mount Rainier: a rope team on the glacier at first light, May
def rainier():
    rng = random.Random(67)
    b = []
    for _ in range(40):  # the last stars
        b.append(f'<circle cx="{rng.uniform(0, W):.0f}" cy="{rng.uniform(0, 170):.0f}" r="{rng.uniform(0.8, 1.9):.1f}" fill="#ffffff" opacity="{rng.uniform(0.25, 0.7):.2f}"/>')
    b.append(glow(1040, 470, 620, 260, "#ffb98a", 0.85))
    b.append(poly(ridge(0, W, 560, rng, [(0.06, 0.1, 0.6), (0.93, 0.1, 0.5)], 120, jag=9), "#7f86ac"))
    # Little Tahoma, the sharp rock tooth on the right shoulder
    b.append(poly([(850, 540), (910, 400), (946, 330), (962, 316), (980, 344), (1016, 420), (1080, 540)], "#5a5570"))
    b.append(poly([(962, 316), (980, 344), (1016, 420), (1080, 540), (1010, 540), (976, 420)], "#f0a987", opacity="0.6"))
    # The mountain: a broad, glaciated dome
    dome = [(60, 580), (170, 470), (270, 366), (340, 286), (400, 226), (452, 190), (500, 172), (556, 160), (612, 160), (660, 176), (706, 206), (764, 266), (830, 350), (900, 440), (990, 580)]
    b.append(poly(dome, "#dfe6f2"))
    b.append(poly([(556, 160), (612, 160), (660, 176), (706, 206), (764, 266), (830, 350), (900, 440), (990, 580), (770, 580), (720, 440), (668, 320), (620, 230)], "#ffd3b8", opacity="0.85"))
    b.append(poly([(60, 580), (170, 470), (270, 366), (340, 286), (400, 226), (440, 250), (400, 330), (340, 430), (290, 580)], "#4e6088", opacity="0.28"))
    # Icefalls: broken blue lines across the glaciers
    for x0, x1, y0, y1 in ((478, 566, 260, 540), (640, 720, 330, 550), (330, 390, 400, 560)):
        for _ in range(17):
            x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
            w = rng.uniform(16, 38)
            b.append(f'<path d="M{x:.0f},{y:.0f} q{w / 2:.0f},{rng.uniform(4, 10):.0f} {w:.0f},0" fill="none" stroke="#7f9cc6" stroke-width="{rng.uniform(2, 4):.1f}" stroke-linecap="round" opacity="0.8"/>')
    # Rock ribs between the glaciers
    for rib in ([(452, 236), (474, 226), (470, 290), (446, 352), (420, 430), (380, 520), (352, 560), (366, 490), (400, 404), (432, 316)],
                [(566, 300), (582, 292), (600, 356), (612, 430), (640, 520), (650, 580), (606, 580), (592, 500), (580, 420), (570, 356)],
                [(716, 316), (732, 320), (770, 398), (812, 476), (850, 580), (806, 580), (776, 490), (740, 404)],
                [(300, 372), (314, 366), (286, 440), (240, 520), (206, 570), (232, 500), (270, 430)]):
        rough = []  # break each straight edge into rock
        for (x0, y0), (x1, y1) in zip(rib, rib[1:] + rib[:1]):
            rough += [(x0, y0)] + [(x0 + (x1 - x0) * t + rng.uniform(-9, 9), y0 + (y1 - y0) * t) for t in (0.25, 0.5, 0.75) if abs(y1 - y0) > 30]
        b.append(poly(rough, "#57526c"))
    # A sea of cloud below, filling the valleys
    b.append(f'<rect x="0" y="580" width="{W}" height="220" fill="#f3dcd4"/>')
    for _ in range(34):
        x, y = rng.uniform(-60, W + 60), rng.uniform(548, 610)
        b.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rng.uniform(80, 170):.0f}" ry="{rng.uniform(18, 34):.0f}" fill="{rng.choice(("#f7e3da", "#efd8d8", "#fbeee6"))}" opacity="0.92"/>')
    # The near glacier, climbing to the right, and two crevasses across it
    slope = lambda x: 742 - 0.135 * x - 14 * math.sin(x / 190)
    edge = [(x, slope(x)) for x in range(0, W + 1, 20)]
    b.append(poly(edge + [(W, H), (0, H)], "#eef2f8"))
    b.append(poly([(x, y + 46 + 16 * math.sin(x / 120)) for x, y in edge] + [(W, H), (0, H)], "#c9d5e8", opacity="0.75"))
    b.append('<path d="M90,776 Q230,742 400,752 Q250,764 90,776 Z M700,722 Q860,682 1050,690 Q880,708 700,722 Z" fill="#5f80b4"/>')
    # The rope team: four climbers with packs, axes and headlamps, roped and leaning into the slope
    team = ((330, "#24364d"), (490, "#e0a030"), (650, "#3d7a6a"), (810, "#c8402f"))
    line = "M" + " Q".join(f"{x + 4},{slope(x) - 26:.0f}" if i == 0 else f"{x - 76},{slope(x - 80) - 4:.0f} {x + 4},{slope(x) - 26:.0f}" for i, (x, _) in enumerate(team))
    b.append(f'<path d="{line}" fill="none" stroke="#c8402f" stroke-width="2.2"/>')
    for x, c in team:
        y = slope(x) + 2
        b.append(f'<g transform="translate({x},{y:.0f})" stroke-linecap="round" stroke-linejoin="round" fill="none">'
                 f'<path d="M-10,0 L0,-22 L12,-3" stroke="{INK}" stroke-width="7"/>'
                 f'<path d="M0,-24 L8,-48" stroke="{c}" stroke-width="14"/>'
                 f'<path d="M-9,-31 L-2,-49" stroke="#4a4458" stroke-width="12"/>'
                 f'<path d="M8,-44 L22,-32" stroke="{c}" stroke-width="6"/>'
                 f'<path d="M23,-38 L27,-2 M17,-38 L30,-37" stroke="#6b6a66" stroke-width="2.6"/>'
                 f'<circle cx="13" cy="-62" r="8" fill="{c}"/><circle cx="21" cy="-63" r="2.8" fill="#fff3c4"/></g>')
        b.append(glow(x + 30, y - 60, 24, 14, "#fff3c4", 0.7))
    return svg("rainier", "".join(b), ("#33477f", "#f7b795"))


# ---------------------------------------------------------------- San Jose to Seattle: US-101 through the redwoods, morning fog
def san_jose_to_seattle():
    rng = random.Random(101)
    b = []
    b.append(glow(640, 330, 520, 380, "#fff6dc", 0.95))
    # Trunks fading into the fog, far to near
    for n, col, w0, w1, base in ((30, "#b9c4b4", 12, 24, 500), (20, "#93a291", 22, 40, 525), (13, "#6f7d6c", 36, 58, 555)):
        for i in range(n):
            x = (i + rng.uniform(0.15, 0.85)) * W / n
            w = rng.uniform(w0, w1)
            if abs(x - 640) < 60 + w:
                continue
            b.append(poly([(x - w * 0.42, 0), (x + w * 0.42, 0), (x + w * 0.5, base - 40), (x + w * 0.72, base + 10), (x - w * 0.72, base + 10), (x - w * 0.5, base - 40)], col))
            for _ in range(5):  # high boughs
                y, l, side = rng.uniform(0, 250), rng.uniform(26, 64), rng.choice((-1, 1))
                b.append(f'<path d="M{x:.0f},{y:.0f} q{side * l * 0.6:.0f},{-4} {side * l:.0f},{l * 0.34:.0f} q{-side * l * 0.5:.0f},{l * 0.05:.0f} {-side * l:.0f},{-l * 0.1:.0f} Z" fill="{col}"/>')
        b.append(f'<rect x="0" y="{base - 230}" width="{W}" height="250" fill="url(#redwood-fog)"/>')
    # Light coming down through the fog
    b.append('<g class="shafts">' + "".join(poly([(x, 0), (x + w, 0), (x + w - 190, 600), (x - 250 - w, 600)], "#fff8df", opacity="0.2") for x, w in ((560, 40), (690, 62), (850, 36), (1000, 54))) + "</g>")
    # The forest floor, and the road curving away into it
    b.append(f'<path d="M0,520 C240,500 460,512 640,506 S1010,500 {W},522 L{W},{H} L0,{H} Z" fill="#6d7a4c"/>')
    b.append(f'<path d="M0,585 C200,560 440,592 690,548 C900,588 1040,560 {W},580 L{W},{H} L0,{H} Z" fill="#54653e"/>')
    b.append(f'<path d="M628,507 C690,520 705,536 676,560 C610,612 420,690 330,{H} L980,{H} C930,690 800,610 742,560 C722,538 712,518 652,507 Z" fill="#55565a"/>')
    b.append(f'<path d="M632,508 C692,521 706,537 678,561 C612,613 428,690 340,{H} M650,508 C710,519 720,539 739,561 C797,611 920,690 968,{H}" fill="none" stroke="#eee9da" stroke-width="4" opacity="0.8"/>')
    for (x0, y0), (x1, y1), w in (((707, 540), (704, 552), 2.5), ((700, 564), (694, 584), 3.5), ((689, 600), (681, 630), 5), ((676, 650), (668, 692), 7), ((663, 718), (654, 790), 10)):
        b.append(f'<path d="M{x0},{y0} L{x1},{y1}" stroke="#e8b84a" stroke-width="{w}" stroke-linecap="round"/>')
    # Two giants in front, with fluted bark and a burn scar
    for x, w, lit in ((150, 220, 1), (1075, 250, -1)):
        flare = [(x - w * 0.44, -10), (x + w * 0.44, -10), (x + w * 0.5, 480), (x + w * 0.62, 610), (x + w * 0.86, 690), (x + w * 0.4, 676), (x, 704), (x - w * 0.4, 676), (x - w * 0.86, 690), (x - w * 0.62, 610), (x - w * 0.5, 480)]
        b.append(poly(flare, "#8a4b32"))
        for k in range(17):
            t = -0.42 + k * 0.84 / 16
            shade = "#5d2f22" if (t * lit) < 0.06 else "#b06a48"
            xs = x + w * t
            b.append(f'<path d="M{xs:.0f},-10 C{xs + rng.uniform(-9, 9):.0f},160 {xs + rng.uniform(-9, 9):.0f},330 {x + w * t * 1.14:.0f},480 S{x + w * t * 1.4:.0f},620 {x + w * t * 1.75:.0f},676" fill="none" stroke="{shade}" stroke-width="{rng.uniform(3, 9):.1f}" stroke-linecap="round" opacity="{rng.uniform(0.45, 0.8):.2f}"/>')
    b.append('<path d="M118,684 C124,600 136,540 154,508 C172,552 182,620 186,690 Q150,702 118,684 Z" fill="#2c1a16"/>')
    # Sword ferns along the verge
    for x, y, r in ((40, 748, 74), (250, 742, 66), (352, 700, 40), (150, 792, 84), (930, 716, 46), (1010, 772, 74), (1150, 752, 80), (870, 660, 28), (430, 660, 26)):
        for k in range(13):
            a = math.radians(-165 + k * 12.5 + rng.uniform(-4, 4))
            l = r * rng.uniform(0.8, 1.15)
            ex, ey = x + l * math.cos(a), y + l * math.sin(a) * 0.8 + l * 0.18
            mx, my = x + l * 0.5 * math.cos(a), y + l * 0.72 * math.sin(a)
            g = rng.choice(("#3f6a38", "#4f7d42", "#2f5531", "#6a9450"))
            n = r * 0.09
            b.append(f'<path d="M{x},{y} Q{mx - n:.0f},{my - n:.0f} {ex:.0f},{ey:.0f} Q{mx + n:.0f},{my + n:.0f} {x},{y} Z" fill="{g}"/>')
    # The Corolla, seen from behind, heading north
    cx, cy = 752, 668
    b.append(f'<g transform="translate({cx},{cy})"><ellipse cx="0" cy="33" rx="66" ry="8" fill="#26272a" opacity="0.45"/>'
             '<rect x="-48" y="14" width="17" height="22" rx="4" fill="#1b1c1f"/><rect x="31" y="14" width="17" height="22" rx="4" fill="#1b1c1f"/>'
             '<path d="M-36,-14 C-32,-38 -26,-43 -14,-44 L14,-44 C26,-43 32,-38 36,-14 Z" fill="#aab4bd"/>'
             '<path d="M-29,-15 C-26,-33 -22,-37 -12,-38 L12,-38 C22,-37 26,-33 29,-15 Z" fill="#33424d"/>'
             '<path d="M-54,24 C-56,2 -54,-10 -42,-15 L42,-15 C54,-10 56,2 54,24 Q0,31 -54,24 Z" fill="#c3ccd3"/>'
             '<path d="M-54,12 Q0,20 54,12 L54,24 Q0,31 -54,24 Z" fill="#97a2ab"/>'
             '<path d="M-53,-5 L-31,-3 L-33,6 L-54,5 Z M53,-5 L31,-3 L33,6 L54,5 Z" fill="#c9302a"/>'
             '<rect x="-14" y="-1" width="28" height="11" rx="2" fill="#f5f3ea"/></g>')
    b.append(glow(cx - 43, cy + 1, 30, 20, "#ff6a50", 0.55) + glow(cx + 43, cy + 1, 30, 20, "#ff6a50", 0.55))
    return svg("san-jose-to-seattle", "".join(b), ("#dfe6d8", "#f4efdc"),
               '<linearGradient id="redwood-fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9ecdc" stop-opacity="0"/><stop offset="1" stop-color="#e9ecdc" stop-opacity="0.5"/></linearGradient>')


# ---------------------------------------------------------------- Bagan: a motorbike on a dirt track among the temples, sunset
def bagan_temple(x, base, s, brick, lit, dark, detail=True):
    """A brick temple: three stepped terraces with corner stupas, and a tall curved spire. x is its centre, s its scale."""
    b = []
    P = lambda points: [(x + px * s, base - py * s) for px, py in points]
    tiers = ((100, 0, 62), (78, 62, 92), (56, 92, 118))
    for half, lo, hi in tiers:
        b.append(poly(P([(-half, lo), (-half, hi), (half, hi), (half, lo)]), brick))
        b.append(poly(P([(half * 0.35, lo), (half * 0.35, hi), (half, hi), (half, lo)]), lit, opacity="0.75"))
        b.append(poly(P([(-half - 4, hi - 5), (-half - 4, hi), (half + 4, hi), (half + 4, hi - 5)]), dark, opacity="0.55"))
        for side in (-1, 1):  # a small stupa on each corner
            cx = side * (half - 8)
            b.append(poly(P([(cx - 8, hi), (cx - 7, hi + 9), (cx - 3, hi + 16), (cx, hi + 32), (cx + 3, hi + 16), (cx + 7, hi + 9), (cx + 8, hi)]), lit if side > 0 else brick))
    spire = [(30, 118), (31, 146), (28, 172), (21, 196), (12, 214), (6, 222), (3, 240), (0, 262)]
    b.append(poly(P([(-a, c) for a, c in spire] + spire[::-1]), brick))
    b.append(poly(P([(8, 118), (9, 146), (8, 172), (6, 196), (3, 214), (0, 262)] + spire[::-1]), lit, opacity="0.8"))
    if detail:
        for y in (134, 150, 166, 182, 198):
            w = 31 if y < 150 else 31 - (y - 146) * 0.26
            b.append(f'<path d="M{x - w * s:.1f},{base - y * s:.1f} h{2 * w * s:.1f}" stroke="{dark}" stroke-width="{2 * s:.1f}" opacity="0.45"/>')
        # The porch and its arch, with a lamp inside, and a window on either side
        b.append(poly(P([(-26, 0), (-26, 54), (0, 80), (26, 54), (26, 0)]), brick))
        b.append(poly(P([(-26, 54), (0, 80), (26, 54), (20, 54), (0, 73), (-20, 54)]), dark, opacity="0.6"))
        for cx, w, h in ((0, 13, 32), (-62, 7, 20), (62, 7, 20)):
            lo = 0 if cx == 0 else 16
            x0, x1, y0, y1 = x + (cx - w) * s, x + (cx + w) * s, base - lo * s, base - (lo + h) * s
            b.append(f'<path d="M{x0:.1f},{y0:.1f} V{y1:.1f} Q{x + cx * s:.1f},{y1 - 20 * s:.1f} {x1:.1f},{y1:.1f} V{y0:.1f} Z" fill="{dark}"/>')
        b.append(glow(round(x), round(base - 14 * s), round(15 * s), round(24 * s), "#ffc46b", 0.8))
    return "".join(b)


def bagan_stupa(x, base, s, fill, lit):
    """A bell-shaped stupa on a stepped base, with its ringed finial."""
    half = [(46, 0), (46, 12), (38, 12), (38, 24), (30, 24), (29, 40), (24, 56), (14, 68), (8, 76), (4, 92), (0, 116)]
    P = lambda points: [(x + px * s, base - py * s) for px, py in points]
    return poly(P([(-a, c) for a, c in half] + half[::-1]), fill) + poly(P([(12, 0), (11, 40), (7, 60), (0, 116)] + half[::-1]), lit, opacity="0.7")


def bagan():
    rng = random.Random(83)
    b = []
    b.append(glow(800, 400, 760, 330, "#ffd58a", 0.85))
    b.append(clouds(rng, 4, 90, 230, "#ffb489", 0.3))
    b.append('<circle cx="800" cy="372" r="62" fill="#fff0c2"/>')
    # The hills across the Irrawaddy, and the river catching the sun
    b.append(poly(ridge(-20, W + 20, 470, rng, [(0.12, 0.16, 0.7), (0.45, 0.2, 0.5), (0.86, 0.18, 0.9)], 84, jag=2), "#b0688a", opacity="0.75"))
    b.append(f'<rect x="0" y="462" width="{W}" height="16" fill="#ffd9a0" opacity="0.85"/>')
    # The plain in layers, each nearer one darker, with stupas rising out of the trees and mist between
    for base, n, lo, hi, fill, lit, tree in ((506, 15, 0.32, 0.62, "#a85f78", "#d98a78", "#96587a"), (556, 9, 0.6, 0.95, "#8c4a5e", "#d67f5f", "#6d4460")):
        b.append(f'<rect x="0" y="{base - 12}" width="{W}" height="{H - base + 12}" fill="{tree}"/>')
        for i in range(n):
            x, s = (i + rng.uniform(0.2, 0.8)) * W / n, rng.uniform(lo, hi)
            b.append(bagan_temple(round(x), base, s * 0.62, fill, lit, "#5a2f48", False) if i % 4 == 1 else bagan_stupa(round(x), base, s, fill, lit))
        for _ in range(70):
            x, r = rng.uniform(-10, W + 10), rng.uniform(9, 20)
            b.append(f'<ellipse cx="{x:.0f}" cy="{base + rng.uniform(-6, 8):.0f}" rx="{r * 1.5:.0f}" ry="{r:.0f}" fill="{tree}"/>')
        b.append(glow(rng.uniform(300, 900), base + 14, 760, 26, "#ffcf9e", 0.5))
    # The near ground, and the two temples the track runs between
    b.append(f'<path d="M0,618 Q600,590 {W},616 V{H} H0 Z" fill="#8a4a36"/>')
    b.append(bagan_temple(250, 640, 1.62, "#8f4632", "#e08a4c", "#43202a"))
    b.append(bagan_temple(1050, 628, 1.0, "#8f4632", "#e08a4c", "#43202a"))
    for cx, base, r in ((40, 640, 32), (86, 646, 24), (440, 640, 24), (478, 644, 17), (920, 630, 19), (1164, 632, 30)):
        for _ in range(9):
            b.append(f'<circle cx="{cx + rng.uniform(-r, r):.0f}" cy="{base - rng.uniform(0, r):.0f}" r="{r * rng.uniform(0.4, 0.7):.0f}" fill="{rng.choice(("#4a4a34", "#3d4030", "#5a5638"))}"/>')
    # The dirt track, curving in from the plain and across the front
    b.append('<path d="M724,606 C700,640 560,650 420,676 C250,708 90,716 0,716 L0,786 C260,790 700,790 1200,764 L1200,700 C980,706 760,700 740,664 C732,646 748,626 752,606 Z" fill="#d08a58"/>')
    b.append('<path d="M0,742 C330,748 800,744 1200,722 M0,766 C330,770 800,766 1200,744" fill="none" stroke="#a9623f" stroke-width="5" opacity="0.6"/>')
    # Dry grass along the edges
    for _ in range(120):
        x, y = rng.uniform(0, W), rng.uniform(780, 802)
        b.append(f'<path d="M{x:.0f},{y:.0f} q{rng.uniform(-6, 6):.0f},-14 {rng.uniform(-12, 12):.0f},-{rng.uniform(18, 38):.0f}" fill="none" stroke="{rng.choice(("#c98f4a", "#6a4630", "#e0a85c"))}" stroke-width="2.6" stroke-linecap="round"/>')
    # Dust behind the bike, then the bike and rider, heading right toward the sun
    for i in range(9):
        b.append(glow(500 - i * 34, 736 - i * 3, 34 + i * 7, 16 + i * 4, "#ffdcae", round(0.6 - i * 0.05, 2)))
    b.append('<ellipse cx="612" cy="752" rx="112" ry="8" fill="#6e3a2a" opacity="0.5"/>')
    b.append('<g transform="translate(612,750)" fill="none" stroke-linecap="round" stroke-linejoin="round">')
    for wx in (-64, 68):
        b.append(f'<circle cx="{wx}" cy="-27" r="24" stroke="{INK}" stroke-width="8"/><circle cx="{wx}" cy="-27" r="18" stroke="#b9b2a6" stroke-width="1.6"/><circle cx="{wx}" cy="-27" r="5" fill="#b9b2a6"/>')
        for a in range(0, 180, 30):
            dx, dy = 18 * math.cos(math.radians(a)), 18 * math.sin(math.radians(a))
            b.append(f'<path d="M{wx - dx:.1f},{-27 - dy:.1f} L{wx + dx:.1f},{-27 + dy:.1f}" stroke="#b9b2a6" stroke-width="1"/>')
    b.append(f'<path d="M-64,-27 L-14,-34 L-44,-62 Z M-14,-34 L22,-34 L42,-72" stroke="{INK}" stroke-width="6"/>'
             f'<path d="M68,-27 L44,-88" stroke="#8d877c" stroke-width="6"/>'  # fork
             f'<path d="M-18,-32 h34 v-22 h-30 z" fill="#5d5a57" stroke="{INK}" stroke-width="3"/>'  # engine
             f'<path d="M4,-26 C-20,-16 -50,-20 -88,-24" stroke="#c9c2b4" stroke-width="6"/>'  # exhaust
             f'<path d="M-90,-56 Q-64,-66 -38,-58" stroke="#b83a2c" stroke-width="7"/><path d="M46,-52 Q70,-62 92,-44" stroke="#b83a2c" stroke-width="6"/>'  # mudguards
             f'<path d="M-6,-62 Q8,-84 36,-78 L40,-64 Q18,-54 -6,-62 Z" fill="#b83a2c"/>'  # tank
             f'<path d="M-72,-70 Q-38,-62 -6,-66" stroke="#2c2422" stroke-width="11"/>'  # seat
             f'<path d="M44,-88 L30,-96" stroke="{INK}" stroke-width="5"/><circle cx="54" cy="-80" r="8" fill="#fff3c4" stroke="{INK}" stroke-width="3"/>')
    # The rider: jeans, a white shirt catching the light, a small pack and a helmet
    b.append('<path d="M-32,-74 L6,-62 L-6,-30 L8,-28" stroke="#2f4560" stroke-width="14"/>'
             '<path d="M-34,-80 Q-34,-106 -18,-126" stroke="#f3e6d2" stroke-width="25"/>'
             '<path d="M-50,-92 L-42,-120" stroke="#4f6a4a" stroke-width="17"/>'
             '<path d="M-16,-122 L4,-100 L29,-97" stroke="#e8d6bc" stroke-width="9"/><circle cx="30" cy="-97" r="4.5" fill="#b87a55"/>'
             '<path d="M-10,-136 L-7,-144" stroke="#b87a55" stroke-width="10"/>'
             f'<circle cx="-4" cy="-154" r="16" fill="#24364d"/><path d="M4,-160 L12,-156 L10,-146 L3,-147 Z" fill="#ffcf8f"/></g>')
    b.append(glow(684, 672, 46, 22, "#fff3c4", 0.75))
    # Birds going home
    for x, y, r in ((560, 236, 11), (592, 222, 9), (618, 244, 8), (530, 254, 8)):
        b.append(f'<path d="M{x - r},{y - 3} Q{x - r / 2},{y - 8} {x},{y} Q{x + r / 2},{y - 8} {x + r},{y - 3}" fill="none" stroke="#5a2f48" stroke-width="2.4" stroke-linecap="round"/>')
    return svg("bagan", "".join(b), ("#5b4a86", "#ff9d5c"))


# ---------------------------------------------------------------- Namibia: Deadvlei's dead camel thorns on white clay, under the red dunes
def namibia():
    rng = random.Random(24)
    b = []
    # Far dunes, softened by the morning air
    b.append('<path d="M0,430 C120,380 210,350 300,372 C420,400 520,420 640,412 C800,400 930,330 1040,318 C1110,312 1160,330 1200,344 L1200,600 L0,600 Z" fill="#dd9a6c"/>')
    b.append('<path d="M1040,318 C1080,372 1050,430 1090,600 L1200,600 L1200,344 C1160,330 1110,312 1040,318 Z" fill="#c67c55"/>')
    # The big dune: one knife-edge crest winding down from the top, sunlit on the left, in shade on the right
    crest = "C560,214 604,262 590,316 C576,372 660,412 648,470 C640,512 700,540 742,580"
    b.append(f'<path d="M0,560 C130,500 300,330 420,226 C462,190 496,176 520,178 {crest} L0,590 Z" fill="#e0713a"/>')
    b.append(f'<path d="M520,178 {crest} L1200,580 C1080,520 960,440 850,350 C740,262 620,190 520,178 Z" fill="#8f3b26"/>')
    b.append('<path d="M520,178 C620,190 740,262 850,350 C960,440 1080,520 1200,580 L1080,580 C940,500 800,380 700,290 C640,238 580,200 520,178 Z" fill="#a84a2c" opacity="0.7"/>')
    for k in range(9):  # wind ripples on the sunny side
        y = 330 + k * 27
        x = 330 - k * 34
        b.append(f'<path d="M{x},{y} q{70 + k * 8},{-20 + k} {130 + k * 16},{-2 + k} t{90 + k * 12},{4 + k}" fill="none" stroke="#f0935a" stroke-width="3" stroke-linecap="round" opacity="0.5"/>')
    b.append(f'<path d="M520,178 {crest}" fill="none" stroke="#ffb27a" stroke-width="3.5" stroke-linecap="round"/>')
    # Three people walking up the crest, for scale
    for x, y, c in ((588, 268, "#f4efe4"), (592, 298, "#2f6f8f"), (588, 330, "#f1c75b")):
        b.append(f'<path d="M{x},{y} l-2,8 M{x},{y} l3,8" stroke="#2a1b18" stroke-width="2" stroke-linecap="round"/><path d="M{x},{y} v-7" stroke="{c}" stroke-width="4.5" stroke-linecap="round"/><circle cx="{x}" cy="{y - 12}" r="2.6" fill="#2a1b18"/>')
    # The low dune that closes off the pan
    b.append('<path d="M0,540 C180,508 380,552 600,562 S1010,520 1200,536 L1200,620 L0,620 Z" fill="#c95f33"/>')
    # The pan: white clay, cracked into plates that widen toward us
    b.append('<path d="M0,590 C260,572 520,584 760,580 S1080,574 1200,584 L1200,800 L0,800 Z" fill="url(#namibia-clay)"/>')
    rows = [592, 602, 615, 632, 654, 682, 716, 756, 804]
    for y0, y1 in zip(rows, rows[1:]):
        w = (y1 - y0) * 3.6
        x = -rng.uniform(0, w)
        d = f"M0,{y1}"
        while x < W:
            x += w * rng.uniform(0.45, 1.4)
            jy = y1 + rng.uniform(-0.42, 0.42) * (y1 - y0)
            d += f" L{x:.0f},{jy:.0f}"
            lean = (x - 600) / 600 * (y1 - y0) * 0.9
            b.append(f'<path d="M{x:.0f},{jy:.0f} L{x - lean + rng.uniform(-0.5, 0.5) * (y1 - y0):.0f},{(y0 + jy) / 2:.0f} L{x - lean * 1.2 + rng.uniform(-0.6, 0.6) * (y1 - y0):.0f},{y0:.0f}" fill="none" stroke="#c9ad8f" stroke-width="{0.8 + (y1 - 592) / 110:.1f}" opacity="0.7"/>')
        b.append(f'<path d="{d}" fill="none" stroke="#c9ad8f" stroke-width="{0.8 + (y1 - 592) / 110:.1f}" stroke-linejoin="round" opacity="0.7"/>')

    # The trees: dead for centuries, too dry to rot. Each throws its own shape as a shadow on the clay
    def tree(x, y, size, lean, seed):
        r = random.Random(seed)
        segs = []

        def grow(x0, y0, a, n, w, depth):
            bend = a + r.uniform(-0.28, 0.28)
            mx, my = x0 + math.sin(a) * n * 0.5, y0 - math.cos(a) * n * 0.5
            x1, y1 = mx + math.sin(bend) * n * 0.5, my - math.cos(bend) * n * 0.5
            segs.append((x0, y0, mx, my, x1, y1, w))
            if depth == 0:
                return
            for side in ((-1, 1) if r.random() < 0.8 else (-1, 0.1, 1)):
                grow(x1, y1, bend + side * r.uniform(0.35, 0.8), n * r.uniform(0.6, 0.82), w * 0.62, depth - 1)
        grow(0, 0, lean, size * 0.34, size * 0.075, 4)

        def draw(colour, f, k=1):
            out = []
            for x0, y0, mx, my, x1, y1, w in segs:
                (a, c), (e, g), (h, i) = f(x0, y0), f(mx, my), f(x1, y1)
                out.append(f'<path d="M{a:.1f},{c:.1f} Q{e:.1f},{g:.1f} {h:.1f},{i:.1f}" stroke-width="{max(1.2, w * k):.1f}"/>')
            return f'<g fill="none" stroke="{colour}" stroke-linecap="round">' + "".join(out) + "</g>"
        shade = draw("#b08f78", lambda u, v: (x + u - v * 0.95, y - v * 0.16 + u * 0.05), 0.7)
        foot = (f'<path d="M{x - size * 0.1:.0f},{y + size * 0.035:.0f} Q{x - size * 0.035:.0f},{y - size * 0.01:.0f} {x - size * 0.034:.0f},{y - size * 0.1:.0f} '
                f'L{x + size * 0.03:.0f},{y - size * 0.1:.0f} Q{x + size * 0.04:.0f},{y - size * 0.01:.0f} {x + size * 0.1:.0f},{y + size * 0.035:.0f} Q{x},{y + size * 0.055:.0f} {x - size * 0.1:.0f},{y + size * 0.035:.0f} Z" fill="#2b1d1a"/>')
        lit = draw("#7a5140", lambda u, v: (x + u - size * 0.014, y + v), 0.16)
        return f'<g opacity="0.7">{shade}</g>' + draw("#2b1d1a", lambda u, v: (x + u, y + v)) + foot + lit
    for x, y, size, lean, seed in ((430, 604, 80, 0.1, 3), (690, 606, 92, -0.12, 8), (1110, 610, 104, -0.1, 5), (70, 618, 120, 0.12, 11),
                                   (860, 640, 210, 0.14, 21), (250, 706, 390, -0.1, 14)):
        b.append(tree(x, y, size, lean, seed))
    return svg("namibia", "".join(b), ("#2f6fae", "#bfdcea"), defs=grad("namibia-clay", "#f6e6d0", "#e9d3b6"))


# ---------------------------------------------------------------- Svalbard: a polar bear and her cub crossing the sea ice, pointed mountains behind
def svalbard():
    rng = random.Random(78)
    b = []
    # A low sun that never gets far off the horizon
    b.append('<circle cx="250" cy="392" r="230" fill="url(#svalbard-glow)"/><circle cx="250" cy="392" r="36" fill="#fffaf0"/>')
    b.append(clouds(rng, 4, 90, 250, "#ffffff", 0.5))
    # Spitsbergen's pointed mountains, snow down to the water
    far = ridge(0, W, 440, rng, [(0.12, 0.07, 0.6), (0.3, 0.05, 0.85), (0.47, 0.06, 0.55), (0.62, 0.05, 1.0), (0.8, 0.07, 0.7), (0.95, 0.05, 0.9)], 150, jag=7)
    b.append(poly(far, "#c9d6e6"))
    near = ridge(0, W, 440, rng, [(0.04, 0.06, 0.9), (0.22, 0.05, 0.5), (0.4, 0.06, 0.8), (0.56, 0.04, 0.45), (0.72, 0.06, 0.95), (0.9, 0.06, 0.6)], 110, jag=6)
    b.append(poly(near, "#f4f7fb"))
    for (x0, y0), (x1, y1) in zip(near[1:-1], near[2:-1]):  # rock showing through on the steep sides
        if y1 > y0 + 5:
            b.append(poly([(x0, y0), (x1, y1), (x1 - 6, min(440, y1 + 34)), (x0 - 10, min(440, y0 + 46))], "#5d6b80", opacity=0.55))
    # The sea, dark and cold, with the sun laid across it
    b.append('<rect x="0" y="440" width="1200" height="200" fill="url(#svalbard-sea)"/>')
    for k in range(16):
        y = 446 + k * 9
        w = 40 + k * 14 + rng.uniform(-10, 10)
        b.append(f'<rect x="{250 - w / 2 + rng.uniform(-14, 14):.0f}" y="{y}" width="{w:.0f}" height="3" rx="1.5" fill="#fff3d6" opacity="{0.55 - k * 0.025:.2f}"/>')
    # Floes drifting in the open water, small far off and wide close up
    for _ in range(26):
        y = rng.uniform(450, 580)
        k = (y - 440) / 140
        w, x = 30 + 150 * k * rng.uniform(0.5, 1.2), rng.uniform(-40, 1220)
        top = [(x, y), (x + w * 0.3, y - 5 * k - 2), (x + w * 0.75, y - 4 * k - 1), (x + w, y + 2), (x + w * 0.7, y + 7 * k + 2), (x + w * 0.2, y + 6 * k + 2)]
        b.append(poly([(px, py + 5 * k + 2) for px, py in top], "#7fb3cf"))
        b.append(poly(top, "#f7fafc"))
    # The floe they're walking on: a broken edge, blue where it drops into the water
    edge = [(0, 596)]
    x = 0
    while x < W:
        x += rng.uniform(50, 130)
        edge.append((min(x, W), 590 + rng.uniform(-12, 12)))
    b.append(poly([(px, py + 16) for px, py in edge] + [(W, 800), (0, 800)], "#6fa8c8"))
    b.append(poly(edge + [(W, 800), (0, 800)], "url(#svalbard-ice)"))
    for _ in range(9):  # drifted snow and a few pressure cracks
        x, y = rng.uniform(0, W), rng.uniform(630, 780)
        b.append(f'<path d="M{x:.0f},{y:.0f} q{rng.uniform(60, 140):.0f},{rng.uniform(-10, 10):.0f} {rng.uniform(160, 300):.0f},{rng.uniform(-6, 6):.0f}" fill="none" stroke="#c4dcea" stroke-width="3" stroke-linecap="round" opacity="0.7"/>')

    def bear(x, y, s):
        """A polar bear in profile, walking left, feet on the line y."""
        fur, far_fur, shade = "#f8f1dd", "#dccfb2", "#e6dbc0"
        p = lambda u, v: f"{x + u * s:.1f},{y + v * s:.1f}"
        leg = lambda u0, v0, u1, v1, w, c: f'<path d="M{p(u0, v0)} L{p(u1, v1)}" stroke="{c}" stroke-width="{w * s:.1f}" stroke-linecap="round"/>'
        el = lambda u, v, rx, ry, c, rot=0: f'<ellipse cx="{x + u * s:.1f}" cy="{y + v * s:.1f}" rx="{rx * s:.1f}" ry="{ry * s:.1f}" fill="{c}"' + (f' transform="rotate({rot} {p(u, v)})"' if rot else "") + "/>"
        out = [el(10, 3, 170, 9, "#c9dfec"),  # its shadow on the ice
               leg(88, -70, 66, -14, 36, far_fur), el(54, -8, 24, 9, far_fur), leg(-44, -76, -70, -14, 32, far_fur), el(-82, -8, 24, 9, far_fur),
               el(40, -94, 106, 52, fur), el(108, -90, 58, 56, fur), el(-30, -94, 52, 48, fur), el(164, -104, 10, 9, fur),
               f'<polygon points="{p(-48, -134)} {p(-122, -112)} {p(-130, -70)} {p(-52, -54)}" fill="{fur}"/>',
               el(-112, -116, 8, 8, fur), el(-112, -115, 4, 4, shade),
               el(-130, -93, 34, 24, fur, -12), el(-161, -85, 22, 13, fur, -6),
               leg(118, -70, 134, -14, 42, fur), el(122, -8, 27, 10, fur), leg(-16, -70, -6, -14, 38, fur), el(-18, -8, 27, 10, fur),
               f'<circle cx="{x - 181 * s:.1f}" cy="{y - 87 * s:.1f}" r="{5 * s:.1f}" fill="{INK}"/><circle cx="{x - 141 * s:.1f}" cy="{y - 99 * s:.1f}" r="{2.6 * s:.1f}" fill="{INK}"/>',
               f'<path d="M{p(-176, -79)} q{10 * s:.1f},{5 * s:.1f} {22 * s:.1f},{2 * s:.1f}" fill="none" stroke="{INK}" stroke-width="{1.6 * s:.1f}" stroke-linecap="round"/>']
        return "".join(out)
    for k in range(7):  # the tracks they've left
        b.append(f'<ellipse cx="{1010 + k * 34}" cy="{668 + (k % 2) * 16 + k * 2}" rx="13" ry="5" fill="#b9d3e3"/>')
    b.append(bear(930, 640, 0.62))
    b.append(bear(520, 700, 1.45))
    return svg("svalbard", "".join(b), ("#7fa9d6", "#fbe3cf"),
               defs=grad("svalbard-sea", "#2c5876", "#173a55") + grad("svalbard-ice", "#ffffff", "#dcebf4")
               + '<radialGradient id="svalbard-glow"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.9"/><stop offset="1" stop-color="#fff3d6" stop-opacity="0"/></radialGradient>')


# ---------------------------------------------------------------- Tromsø: the northern lights over the fjord, the bridge and the Arctic Cathedral below
def tromso():
    rng = random.Random(69)
    b = []
    for _ in range(150):
        b.append(f'<circle cx="{rng.uniform(0, W):.0f}" cy="{rng.uniform(0, 430):.0f}" r="{rng.uniform(0.6, 1.9):.1f}" fill="#ffffff" opacity="{rng.uniform(0.35, 0.95):.2f}"/>')

    def curtain(x0, x1, base, sway, height, phase, step=6):
        """One band of aurora: rays rising off a wavy lower edge."""
        out, x = [], x0
        while x < x1:
            t = (x - x0) / (x1 - x0)
            y = base + sway * math.sin(t * 7 + phase) + 10 * math.sin(t * 17 + phase * 2)
            h = height * (0.65 + 0.35 * math.sin(t * 11 + phase * 3)) * (0.35 + 0.65 * math.sin(t * math.pi) ** 0.6)
            out.append(f'<rect x="{x}" y="{y - h:.0f}" width="{step + 1}" height="{h:.0f}" fill="url(#tromso-ray)" opacity="{0.55 + 0.4 * rng.random():.1f}"/>')
            x += step
        return '<g class="shafts">' + "".join(out) + "</g>"
    b.append(curtain(40, 1010, 250, 46, 230, 0.4))
    b.append(curtain(330, 1200, 372, 34, 200, 2.1))
    # Mountains across the sound, snow holding the green light
    far = ridge(0, W, 560, rng, [(0.1, 0.09, 0.8), (0.33, 0.07, 0.55), (0.55, 0.08, 1.0), (0.78, 0.07, 0.7), (0.96, 0.06, 0.9)], 170, jag=6)
    b.append(poly(far, "#27496b"))
    b.append(poly([(x, y + (560 - y) * 0.45) for x, y in far], "#16304d"))
    near = ridge(0, W, 560, rng, [(0.0, 0.1, 0.8), (0.24, 0.06, 0.45), (0.7, 0.1, 0.5), (1.0, 0.1, 0.95)], 96, jag=4)
    b.append(poly(near, "#0f2238"))
    # The fjord, with the lights in it
    b.append('<rect x="0" y="560" width="1200" height="240" fill="url(#tromso-fjord)"/>')
    for _ in range(90):
        y = rng.uniform(566, 790)
        x = rng.uniform(120, 1100)
        w = rng.uniform(30, 130) * (0.5 + (y - 560) / 300)
        b.append(f'<rect x="{x:.0f}" y="{y:.0f}" width="{w:.0f}" height="{2 + (y - 560) / 90:.1f}" rx="2" fill="#6df0a4" opacity="{rng.uniform(0.08, 0.3):.2f}"/>')
    # The bridge, one long rise over the sound
    deck = lambda x: 556 - 46 * math.exp(-((x - 560) / 230) ** 2)
    b.append('<path d="M' + " L".join(f"{x},{deck(x):.1f}" for x in range(120, 1010, 10)) + '" fill="none" stroke="#dfe7ee" stroke-width="5" stroke-linecap="round"/>')
    for x in range(160, 1000, 52):
        b.append(f'<path d="M{x},{deck(x) + 2:.1f} V566" stroke="#b7c3cf" stroke-width="4"/>')
        b.append(f'<circle cx="{x}" cy="{deck(x) - 6:.1f}" r="2.6" fill="#ffd98a"/>')
    # The far shore, its windows lit, and the Arctic Cathedral: a stack of white gables with one tall lit window
    b.append('<path d="M0,566 C200,548 380,560 600,556 S1000,548 1200,562 L1200,574 L0,574 Z" fill="#0b1a2b"/>')
    for _ in range(70):
        x = rng.uniform(0, W)
        b.append(f'<rect x="{x:.0f}" y="{rng.uniform(550, 566):.0f}" width="3" height="3" fill="#ffd98a" opacity="{rng.uniform(0.5, 1):.2f}"/>')
        b.append(f'<rect x="{x:.0f}" y="{rng.uniform(576, 600):.0f}" width="2.5" height="{rng.uniform(6, 16):.0f}" fill="#ffd98a" opacity="0.22"/>')
    cx, base = 1060, 566
    for k in range(6):
        h, w, x = 92 - k * 11, 58 - k * 6, cx - k * 15
        b.append(poly([(x - w / 2, base), (x, base - h), (x + w / 2, base)], "#f3f6fa" if k % 2 == 0 else "#cfd9e4"))
    b.append(poly([(cx - 12, base), (cx, base - 70), (cx + 12, base)], "#ffe7a8"))
    b.append(f'<path d="M{cx},{base - 64} V{base}" stroke="#c89a3e" stroke-width="2"/>')
    # The near shore, under snow
    b.append('<path d="M0,742 C180,712 360,736 560,756 S980,770 1200,730 L1200,800 L0,800 Z" fill="#dfe9f2"/>')
    b.append('<path d="M0,760 C200,738 420,762 640,774 S1020,784 1200,752 L1200,800 L0,800 Z" fill="#f6f9fc"/>')
    ray = ('<linearGradient id="tromso-ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a63ff" stop-opacity="0"/>'
           '<stop offset="0.45" stop-color="#3fd98a" stop-opacity="0.38"/><stop offset="1" stop-color="#c3ffb8" stop-opacity="0.95"/></linearGradient>')
    return svg("tromso", "".join(b), ("#050b1c", "#14365a"), defs=ray + grad("tromso-fjord", "#123a4c", "#07121f"))


# ---------------------------------------------------------------- Antarctica: penguins on the shore, the ice shelf's cliff across the water
def antarctica():
    rng = random.Random(90)
    b = []
    b.append(clouds(rng, 5, 60, 200, "#ffffff", 0.6))
    # The ice sheet rising inland, behind the shelf
    b.append('<path d="M0,300 C220,250 420,236 640,246 S1020,222 1200,240 L1200,340 L0,340 Z" fill="#eef5fa"/>')
    # The shelf: flat on top, a blue cliff where it meets the sea
    top = [(0, 318)]
    x = 0
    while x < W:
        x += rng.uniform(40, 110)
        top.append((min(x, W), 316 + rng.uniform(-9, 9)))
    b.append(poly(top + [(W, 486), (0, 486)], "url(#antarctica-cliff)"))
    for (x0, y0), (x1, y1) in zip(top, top[1:]):  # every other face turned a little from the light
        if rng.random() < 0.5:
            b.append(poly([(x0, y0), (x1, y1), (x1, 486), (x0, 486)], "#5d9cc4", opacity=0.22))
        b.append(f'<path d="M{x1:.0f},{y1:.0f} L{x1 + rng.uniform(-6, 6):.0f},{rng.uniform(400, 486):.0f}" stroke="#3f7fa8" stroke-width="2" opacity="0.5"/>')
    b.append('<path d="M' + " L".join(f"{px:.0f},{py:.0f}" for px, py in top) + '" fill="none" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/>')
    # The sea, with the cliff in it, and brash ice
    b.append('<rect x="0" y="486" width="1200" height="150" fill="url(#antarctica-sea)"/>')
    for k in range(14):
        y = 492 + k * 8
        for _ in range(5):
            x = rng.uniform(0, W)
            b.append(f'<rect x="{x:.0f}" y="{y}" width="{rng.uniform(60, 200):.0f}" height="3" rx="1.5" fill="#cfe6f3" opacity="{0.42 - k * 0.025:.2f}"/>')
    for _ in range(18):
        y = rng.uniform(510, 600)
        k = (y - 486) / 120
        w, x = 20 + 90 * k * rng.uniform(0.5, 1.2), rng.uniform(-20, 1200)
        chunk = [(x, y), (x + w * 0.35, y - 9 * k - 3), (x + w * 0.8, y - 5 * k - 2), (x + w, y + 2), (x + w * 0.5, y + 6 * k + 2)]
        b.append(poly([(px, py + 4 * k + 2) for px, py in chunk], "#6fa8c8"))
        b.append(poly(chunk, "#f7fbfd"))
    # The shore they stand on
    b.append('<path d="M0,628 C160,596 340,612 520,604 S900,586 1200,616 L1200,800 L0,800 Z" fill="#c9deec"/>')
    b.append('<path d="M0,640 C180,610 360,626 540,616 S920,600 1200,628 L1200,800 L0,800 Z" fill="url(#antarctica-snow)"/>')

    def penguin(x, y, s, look=1, flap=0):
        """An Adélie, feet on the line y; look is 1 facing right, -1 left; flap lifts the flippers."""
        p = lambda u, v: f"{x + look * u * s:.1f},{y + v * s:.1f}"
        el = lambda u, v, rx, ry, c, rot=0: f'<ellipse cx="{x + look * u * s:.1f}" cy="{y + v * s:.1f}" rx="{rx * s:.1f}" ry="{ry * s:.1f}" fill="{c}"' + (f' transform="rotate({look * rot} {p(u, v)})"' if rot else "") + "/>"
        black, white, pink = "#1b2330", "#fbfaf4", "#e79a84"
        return "".join([
            el(4, 2, 46, 7, "#a9c6da"),
            el(-9, -2, 13, 5, pink), el(11, -2, 13, 5, pink),
            f'<polygon points="{p(-22, -16)} {p(-36, 2)} {p(-12, -6)}" fill="{black}"/>',  # tail
            el(0, -52, 27, 52, black), el(5, -46, 19, 43, white),
            el(-24, -58, 7, 30, black, 14 + flap), el(25, -58, 6, 28, black, -(10 + flap)),
            el(2, -106, 19, 18, black),
            f'<polygon points="{p(16, -110)} {p(34, -104)} {p(16, -99)}" fill="{black}"/><polygon points="{p(24, -107)} {p(34, -104)} {p(24, -101.5)}" fill="#c9573a"/>',
            f'<circle cx="{x + look * 9 * s:.1f}" cy="{y - 109 * s:.1f}" r="{3.6 * s:.1f}" fill="{white}"/><circle cx="{x + look * 9.6 * s:.1f}" cy="{y - 109 * s:.1f}" r="{1.7 * s:.1f}" fill="{black}"/>'])
    crowd = [(rng.uniform(40, 1160), rng.uniform(636, 660), rng.uniform(0.3, 0.42)) for _ in range(16)]
    for x, y, s in sorted(crowd, key=lambda c: c[1]):  # the colony, farther along the shore
        b.append(penguin(x, y, s, rng.choice((1, -1)), rng.choice((0, 0, 30))))
    for x, y, s, look, flap in ((210, 716, 1.0, 1, 0), (330, 726, 1.1, -1, 0), (840, 712, 0.95, -1, 34), (960, 730, 1.15, 1, 0), (610, 768, 1.5, 1, 0)):
        b.append(penguin(x, y, s, look, flap))
    return svg("antarctica", "".join(b), ("#5e9bd1", "#e4f1f8"),
               defs=grad("antarctica-cliff", "#f4fafd", "#6fb0d6") + grad("antarctica-sea", "#215f8a", "#123d5e") + grad("antarctica-snow", "#ffffff", "#e3eef6"))


# ---------------------------------------------------------------- Southern California: the coast highway at sunset, Santa Monica Pier across the bay
def southern_california():
    rng = random.Random(405)
    b = []
    b.append(glow(560, 400, 640, 330, "#ffe2a0", 0.95))
    b.append(clouds(rng, 4, 70, 210, colour="#ffd9c2", opacity=0.45))
    b.append('<circle cx="560" cy="372" r="54" fill="#fff1c4"/>')
    # The Santa Monica Mountains, running out into the haze
    b.append(poly(ridge(0, 560, 432, rng, [(0.1, 0.2, 1.0), (0.42, 0.2, 0.62), (0.72, 0.18, 0.3)], 108, jag=3), "#a77d94", opacity="0.75"))
    b.append(poly(ridge(0, 330, 436, rng, [(0.05, 0.3, 1.0), (0.5, 0.25, 0.55)], 72, jag=3), "#7f5f80", opacity="0.85"))
    # The ocean, with the sun laid across it
    b.append(f'<rect x="0" y="430" width="{W}" height="370" fill="url(#socal-sea)"/>')
    for k in range(46):
        t = k / 46
        y = 436 + 250 * t
        w = 26 + 90 * t
        b.append(f'<rect x="{560 - w / 2 + rng.uniform(-34, 34) * (0.4 + t):.0f}" y="{y:.0f}" width="{w * rng.uniform(0.5, 1.1):.0f}" height="{2 + 3 * t:.1f}" rx="2" fill="#ffe3ab" opacity="{0.85 - 0.5 * t:.2f}"/>')
    # The pier: deck, piles, the Ferris wheel and the coaster
    pier = "#3a2f45"
    b.append(f'<rect x="60" y="446" width="372" height="9" fill="{pier}"/>')
    b.append("".join(f'<path d="M{x},455 V{478 + (x % 3)}" stroke="{pier}" stroke-width="4"/>' for x in range(68, 432, 18)))
    wx, wy, r = 196, 372, 62
    spokes = "".join(f"M{wx},{wy} L{wx + r * math.cos(k * math.pi / 8):.1f},{wy + r * math.sin(k * math.pi / 8):.1f} " for k in range(16))
    b.append(f'<g fill="none" stroke="{pier}"><circle cx="{wx}" cy="{wy}" r="{r}" stroke-width="4"/><circle cx="{wx}" cy="{wy}" r="{r - 12}" stroke-width="1.6"/><path d="{spokes}" stroke-width="1.6"/>'
             f'<path d="M{wx},{wy} L{wx - 32},446 M{wx},{wy} L{wx + 32},446" stroke-width="5"/>'
             '<path d="M270,446 C282,392 304,392 316,424 S346,440 358,408 S386,410 394,446" stroke-width="4"/>'
             '<path d="M284,412 V446 M298,398 V446 M312,414 V446 M330,436 V446 M352,420 V446 M368,402 V446 M384,418 V446" stroke-width="1.8"/></g>')
    for k in range(16):
        a = k * math.pi / 8
        b.append(f'<circle cx="{wx + r * math.cos(a):.1f}" cy="{wy + r * math.sin(a):.1f}" r="4.6" fill="{("#ffd27a", "#f2785c", "#f7efe0", "#7fc4c9")[k % 4]}"/>')
    b.append(f'<path d="M92,446 V424 L110,412 L128,424 V446 Z M136,446 V430 H156 V446 Z M402,446 V426 L414,416 L426,426 V446 Z" fill="{pier}"/>')
    # Gulls
    b.append('<path d="M680,232 q10,-11 20,0 q10,-11 20,0 M742,262 q8,-9 16,0 q8,-9 16,0 M650,280 q7,-8 14,0 q7,-8 14,0" fill="none" stroke="#5a4660" stroke-width="3.4" stroke-linecap="round"/>')
    # Surf and sand
    b.append(f'<path d="M0,640 C160,622 330,650 480,690 S640,760 690,{H} L0,{H} Z" fill="#f4e9dc"/>')
    b.append(f'<path d="M0,656 C160,640 320,668 462,706 S610,770 652,{H} L0,{H} Z" fill="#e2bd8d"/>')
    b.append('<path d="M0,612 C150,598 330,622 500,664 M30,584 C190,574 360,600 520,632" fill="none" stroke="#f8eee2" stroke-width="5" stroke-linecap="round" opacity="0.7"/>')
    # A surfer walking up with a board
    b.append('<g transform="translate(248,726)" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-9,0 L0,-26 L11,-1" stroke="#2a2738" stroke-width="8"/><path d="M0,-28 L3,-54" stroke="#2a2738" stroke-width="14"/>'
             '<path d="M-36,-30 Q6,-52 50,-38 Q8,-26 -36,-30 Z" fill="#f2785c" stroke="#f7efe0" stroke-width="2"/><path d="M5,-50 L12,-36" stroke="#2a2738" stroke-width="6"/><circle cx="5" cy="-68" r="8.5" fill="#2a2738" stroke="none"/></g>')
    # The bluff on the right, and the highway along it
    b.append(f'<path d="M{W},372 C1120,380 1060,402 1000,432 C940,462 884,500 838,560 C790,622 742,700 690,{H} L{W},{H} Z" fill="#a8683f"/>')
    b.append(f'<path d="M{W},372 C1120,380 1060,402 1000,432 C960,452 926,476 896,504 C960,490 1080,440 {W},430 Z" fill="#7d7a45"/>')
    for _ in range(26):
        t = rng.random()
        x, y = 1000 - 290 * t + rng.uniform(-6, 26), 452 + 330 * t
        b.append(f'<path d="M{x:.0f},{y:.0f} l{rng.uniform(-12, -4):.0f},{rng.uniform(16, 34):.0f}" stroke="#824a2c" stroke-width="{rng.uniform(3, 6):.1f}" stroke-linecap="round" opacity="0.55"/>')
    b.append(f'<path d="M1010,446 C964,470 926,506 900,556 C866,624 834,706 800,{H} L1130,{H} C1090,706 1046,626 1020,566 C1000,520 1010,480 1030,447 Z" fill="#4c4a52"/>')
    b.append(f'<path d="M1012,448 C968,472 932,508 907,558 C874,626 843,708 811,{H} M1026,449 C1004,482 994,521 1013,567 C1039,628 1081,708 1119,{H}" fill="none" stroke="#f3e6d2" stroke-width="4" opacity="0.8"/>')
    for (x0, y0), (x1, y1), w in (((985, 492), (976, 508), 2.5), ((968, 528), (964, 548), 3.5), ((961, 572), (960, 600), 5), ((960, 630), (960, 668), 7), ((961, 706), (962, 760), 9)):
        b.append(f'<path d="M{x0},{y0} L{x1},{y1}" stroke="#f1c04f" stroke-width="{w}" stroke-linecap="round"/>')
    b.append(f'<path d="M{W},430 C1120,440 1060,452 1030,447 C1010,480 1000,520 1020,566 C1046,626 1090,706 1130,{H} L{W},{H} Z" fill="#8a7c44"/>')
    # The car, heading south
    cx, cy = 1012, 676
    b.append(f'<g transform="translate({cx},{cy}) scale(0.82)"><ellipse cx="0" cy="33" rx="66" ry="8" fill="#26272a" opacity="0.45"/>'
             '<rect x="-48" y="14" width="17" height="22" rx="4" fill="#1b1c1f"/><rect x="31" y="14" width="17" height="22" rx="4" fill="#1b1c1f"/>'
             '<path d="M-36,-14 C-32,-38 -26,-43 -14,-44 L14,-44 C26,-43 32,-38 36,-14 Z" fill="#b9b2b4"/>'
             '<path d="M-29,-15 C-26,-33 -22,-37 -12,-38 L12,-38 C22,-37 26,-33 29,-15 Z" fill="#4a4354"/>'
             '<path d="M-54,24 C-56,2 -54,-10 -42,-15 L42,-15 C54,-10 56,2 54,24 Q0,31 -54,24 Z" fill="#d8cfcb"/>'
             '<path d="M-54,12 Q0,20 54,12 L54,24 Q0,31 -54,24 Z" fill="#a79da0"/>'
             '<path d="M-53,-5 L-31,-3 L-33,6 L-54,5 Z M53,-5 L31,-3 L33,6 L54,5 Z" fill="#c9302a"/>'
             '<rect x="-14" y="-1" width="28" height="11" rx="2" fill="#f5f3ea"/></g>')
    # Palms, dark against the light
    palm = "#33293d"
    for x, y, h, lean, s in ((1092, 640, 420, -34, 1.0), (1150, 700, 560, -20, 1.2), (1056, 540, 250, 14, 0.62)):
        tx, ty = x + lean, y - h
        b.append(f'<path d="M{x - 8 * s:.0f},{y} Q{x + lean * 0.1 - 5 * s:.0f},{y - h * 0.5:.0f} {tx - 4 * s:.0f},{ty} L{tx + 4 * s:.0f},{ty} Q{x + lean * 0.1 + 6 * s:.0f},{y - h * 0.5:.0f} {x + 9 * s:.0f},{y} Z" fill="{palm}"/>')
        for k in range(13):
            a = math.radians(-200 + k * 18.5 + rng.uniform(-5, 5))
            l = 92 * s * rng.uniform(0.85, 1.1)
            ex, ey = tx + l * math.cos(a), ty + l * math.sin(a) * 0.62 + l * 0.42
            mx, my = tx + l * 0.58 * math.cos(a), ty + l * 0.86 * math.sin(a) - 6 * s
            b.append(f'<path d="M{tx},{ty} Q{mx:.0f},{my - 8 * s:.0f} {ex:.0f},{ey:.0f} Q{mx:.0f},{my + 11 * s:.0f} {tx},{ty} Z" fill="{palm}"/>')
        b.append(f'<ellipse cx="{tx}" cy="{ty + 12 * s:.0f}" rx="{9 * s:.0f}" ry="{15 * s:.0f}" fill="#4a3a48"/>')
    return svg("southern-california", "".join(b), ("#6d78ae", "#ffb27e"),
               '<linearGradient id="socal-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a08c"/><stop offset="0.18" stop-color="#8f8496"/><stop offset="0.5" stop-color="#3f6f8f"/><stop offset="1" stop-color="#34617f"/></linearGradient>')


# ---------------------------------------------------------------- Galápagos: Leonardo on the black lava, sketching a hovering hummingbird, a marine iguana beside him
def galapagos():
    rng = random.Random(2008)
    b = []
    b.append(clouds(rng, 4, 60, 230, opacity=0.6))
    # An island on the horizon: a low volcanic cone
    b.append('<path d="M640,442 C740,432 820,386 884,352 L922,352 C980,392 1070,430 1200,438 L1200,446 L640,446 Z" fill="#6c8496" opacity="0.85"/>')
    b.append('<path d="M0,442 C60,430 120,426 190,440 L190,446 L0,446 Z" fill="#7d94a4" opacity="0.7"/>')
    # The sea
    b.append(f'<rect x="0" y="442" width="{W}" height="358" fill="url(#galapagos-sea)"/>')
    for _ in range(40):
        t = rng.random()
        y = 452 + 130 * t
        w = 20 + 70 * t
        b.append(f'<rect x="{rng.uniform(0, W):.0f}" y="{y:.0f}" width="{w:.0f}" height="{1.5 + 2 * t:.1f}" rx="1.5" fill="#dff5f3" opacity="{0.55 - 0.25 * t:.2f}"/>')
    # The lava shore, with surf along its edge
    shore = "M0,566 C120,536 260,552 380,574 C520,600 640,604 760,626 C900,652 1050,644 1200,612"
    b.append(f'<path d="{shore}" fill="none" stroke="#f4fbf8" stroke-width="16" stroke-linecap="round" opacity="0.85"/>')
    b.append(f'<path d="{shore} L1200,800 L0,800 Z" fill="#26221f"/>')
    for _ in range(34):  # ropes of cooled lava
        x, y = rng.uniform(-40, W), rng.uniform(600, 790)
        if y < 580 + 0.06 * x:
            continue
        l = rng.uniform(60, 170)
        b.append(f'<path d="M{x:.0f},{y:.0f} q{l * 0.3:.0f},{rng.uniform(-14, -4):.0f} {l * 0.6:.0f},{rng.uniform(-4, 6):.0f} t{l * 0.4:.0f},{rng.uniform(-2, 8):.0f}" fill="none" stroke="#453d37" stroke-width="{rng.uniform(3, 7):.1f}" stroke-linecap="round" opacity="0.8"/>')

    # Leonardo, sitting on a lava block, looking up from his notebook
    skin, robe, shade, hair = "#e0b394", "#b8566c", "#94405a", "#e9e5dc"
    m = ['<path d="M-110,84 C-104,26 -60,-2 6,2 C60,6 92,36 96,84 Z" fill="#3b342f"/>',
         '<path d="M-96,40 C-70,16 -30,8 10,10" fill="none" stroke="#574c44" stroke-width="5" stroke-linecap="round"/>',
         # the far leg and shoes
         '<path d="M96,-26 L92,70" stroke="#5b3a4a" stroke-width="20" stroke-linecap="round"/>',
         '<path d="M80,76 h44 q12,8 2,16 h-46 Z" fill="#2a1b18"/><path d="M100,80 h44 q12,8 2,16 h-46 Z" fill="#2a1b18"/>',
         # the robe: back and chest, then the lap falling to the shin
         f'<path d="M-44,6 C-58,-60 -50,-128 -12,-158 C22,-172 54,-152 58,-112 C62,-62 54,-22 46,6 Z" fill="{robe}"/>',
         f'<path d="M-44,6 C-24,-34 60,-48 120,-34 C136,-26 138,-6 130,10 L122,74 L66,74 C60,44 40,28 -12,30 C-34,30 -48,20 -44,6 Z" fill="{shade}"/>',
         '<path d="M-20,-150 C-36,-100 -34,-40 -22,2 M76,-30 L72,70 M100,-30 L98,72" fill="none" stroke="#7d3249" stroke-width="3" stroke-linecap="round" opacity="0.8"/>',
         # the notebook on his knee, with the start of a hummingbird on the page
         '<path d="M92,-58 L176,-82 L188,-44 L104,-20 Z" fill="#efe2c4" stroke="#8a6b45" stroke-width="3" stroke-linejoin="round"/>',
         '<path d="M118,-46 l18,-5 M136,-51 c6,-12 18,-14 24,-6 c-6,2 -10,6 -12,12 M148,-45 l12,8 M136,-51 c-2,8 4,12 12,6 M112,-32 l40,-11 M116,-24 l26,-7" fill="none" stroke="#8c4a2f" stroke-width="2" stroke-linecap="round"/>',
         f'<circle cx="104" cy="-26" r="9" fill="{skin}"/>',
         # the drawing arm, and a quill
         f'<path d="M26,-128 L62,-74 L118,-66" fill="none" stroke="{robe}" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/>',
         '<path d="M26,-128 L62,-74 L118,-66" fill="none" stroke="#d27a8d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity="0.5" transform="translate(-4,-9)"/>',
         '<path d="M136,-52 L118,-76" stroke="#3a2a22" stroke-width="3" stroke-linecap="round"/><path d="M120,-74 C104,-96 100,-122 108,-140 C122,-124 128,-98 124,-76 Z" fill="#f7f3ea" stroke="#b9b1a2" stroke-width="1.5"/>',
         f'<circle cx="122" cy="-68" r="10" fill="{skin}"/>',
         # head: long hair, face turned up to the bird, beard, cap
         f'<path d="M14,-218 C-14,-204 -22,-160 -12,-124 C6,-134 24,-154 32,-186 Z" fill="{hair}"/>',
         f'<path d="M20,-218 C22,-236 62,-240 72,-222 L80,-202 L90,-192 L78,-186 C78,-172 66,-162 48,-162 C28,-164 18,-190 20,-218 Z" fill="{skin}"/>',
         '<circle cx="66" cy="-206" r="2.8" fill="#2a1b18"/><path d="M56,-214 q9,-6 17,-2" fill="none" stroke="#f3efe6" stroke-width="4" stroke-linecap="round"/>',
         f'<path d="M26,-196 C30,-150 44,-112 82,-92 C94,-122 92,-160 80,-184 C70,-176 56,-174 44,-182 C38,-186 32,-190 26,-196 Z" fill="{hair}"/>',
         '<path d="M44,-166 C50,-138 62,-116 78,-104 M60,-170 C66,-146 74,-128 84,-116" fill="none" stroke="#c4beb2" stroke-width="2.5" stroke-linecap="round"/>',
         '<path d="M8,-212 C8,-246 66,-256 82,-222 C62,-230 30,-226 8,-212 Z" fill="#2a2738"/>']
    b.append('<g transform="translate(300,612)">' + "".join(m) + "</g>")

    # The hummingbird, hovering in front of him, wings a blur
    h = []
    for a, o in ((-118, 0.28), (-96, 0.5), (-74, 0.34), (-52, 0.2)):
        h.append(f'<path d="M6,-14 C30,-70 70,-120 128,-150 C112,-92 70,-40 22,-4 Z" fill="#eaf7ff" opacity="{o}" transform="rotate({a + 50} 6 -10)"/>')
    h += ['<path d="M70,34 L128,62 L104,66 L120,86 L92,76 L60,50 Z" fill="#14523d"/>',
          '<path d="M-44,-8 C-32,-30 12,-34 44,-12 C64,2 74,26 80,50 C52,42 10,32 -22,18 C-38,12 -48,2 -44,-8 Z" fill="#1f9d6b"/>',
          '<path d="M-40,2 C-20,16 24,32 66,44 C40,22 0,6 -30,0 Z" fill="#d6efdc"/>',
          '<path d="M-30,-20 C-6,-26 22,-20 42,-8 M-12,-12 C10,-12 30,-4 48,8" fill="none" stroke="#55c993" stroke-width="3" stroke-linecap="round" opacity="0.8"/>',
          '<circle cx="-46" cy="-14" r="19" fill="#188a5e"/>',
          '<path d="M-62,-6 C-54,10 -34,14 -24,2 C-36,2 -50,-2 -62,-6 Z" fill="#c2357a"/>',
          '<path d="M-63,-16 L-136,-6" stroke="#1c1b19" stroke-width="3.5" stroke-linecap="round"/>',
          '<circle cx="-52" cy="-19" r="3.6" fill="#1c1b19"/><circle cx="-53" cy="-20" r="1.2" fill="#ffffff"/>',
          '<path d="M34,30 l4,12 M46,34 l4,12" stroke="#1c1b19" stroke-width="2.5" stroke-linecap="round"/>']
    b.append('<g transform="translate(700,330) rotate(-14)">' + "".join(h) + "</g>")

    # A marine iguana basking on the lava, salt-grey, spines along its back
    g = ['<ellipse cx="20" cy="26" rx="230" ry="14" fill="#14110f" opacity="0.6"/>',
         '<path d="M120,-12 C220,-8 300,14 356,24 C300,32 214,26 124,14 Z" fill="#5d625e"/>',
         '<path d="M-84,10 L-108,36 M-108,36 l-16,4 M-108,36 l-12,10 M-108,36 l-2,14 M74,12 L100,38 M100,38 l16,2 M100,38 l12,10 M100,38 l2,14" fill="none" stroke="#4e534f" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>',
         '<path d="M-156,-2 C-150,-46 -40,-50 40,-34 C92,-26 132,-10 152,6 C100,16 0,22 -100,18 C-124,16 -142,10 -150,0 Z" fill="#666b66"/>',
         '<path d="M-130,6 C-60,16 40,16 130,6 C80,18 -40,22 -130,6 Z" fill="#8b8f86" opacity="0.7"/>',
         '<path d="M-152,2 C-188,-4 -206,-26 -194,-44 C-176,-60 -144,-52 -124,-32 Z" fill="#666b66"/>',
         '<path d="M-198,-26 C-190,-22 -180,-22 -170,-24" fill="none" stroke="#3b3f3c" stroke-width="2.5" stroke-linecap="round"/>',
         '<circle cx="-172" cy="-38" r="4.2" fill="#1c1b19"/><circle cx="-173" cy="-39" r="1.3" fill="#ffffff"/>']
    for k in range(20):
        t = k / 19
        x = -168 + 300 * t
        y = -48 + 10 * t + 30 * (t - 0.3) ** 2 + (16 * (t - 0.7) if t > 0.7 else 0)
        g.append(f'<path d="M{x - 6:.0f},{y + 10:.0f} L{x + 1:.0f},{y - 10 + 8 * t:.0f} L{x + 7:.0f},{y + 10:.0f} Z" fill="#d8d2c0"/>')
    for _ in range(26):
        x, y = rng.uniform(-120, 120), rng.uniform(-24, 8)
        g.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rng.uniform(1.5, 3):.1f}" fill="#9da197" opacity="0.7"/>')
    b.append('<g transform="translate(860,716)">' + "".join(g) + "</g>")
    return svg("galapagos", "".join(b), ("#3f86c4", "#d3e9ee"), defs=grad("galapagos-sea", "#37adb8", "#1d6b8c"))


# ---------------------------------------------------------------- Morocco: a blue-washed street, steps and painted doors, flower pots on the walls
def morocco():
    rng = random.Random(2019)
    b = []
    b.append(poly(ridge(300, 900, 270, rng, [(0.35, 0.3, 1.0), (0.75, 0.25, 0.7)], 110, jag=3), "#93a98a"))

    def wy(x, f):  # a point on a side wall: x from the near edge (0) to the far end (500), f from the wall's top (0) to its foot (1)
        t = x / 500
        top, bot = 150 * t, 800 - 260 * t
        return top + f * (bot - top)

    def quad(side, x1, x2, f1, f2, fill, **kw):
        p = [(x1, wy(x1, f1)), (x2, wy(x2, f1)), (x2, wy(x2, f2)), (x1, wy(x1, f2))]
        if side == "r":
            p = [(W - x, y) for x, y in p]
        return poly(p, fill, **kw)

    def pot(cx, cy, s):
        out = [poly([(cx - 15 * s, cy), (cx + 15 * s, cy), (cx + 10 * s, cy + 24 * s), (cx - 10 * s, cy + 24 * s)], "#c8643a"),
               f'<rect x="{cx - 17 * s:.1f}" y="{cy - 4 * s:.1f}" width="{34 * s:.1f}" height="{6 * s:.1f}" fill="#b35730"/>']
        for k in range(7):
            a = math.radians(200 + k * 23 + rng.uniform(-8, 8))
            lx, ly = cx + math.cos(a) * 22 * s, cy - 6 * s + math.sin(a) * 26 * s
            out.append(f'<path d="M{cx:.1f} {cy - 3 * s:.1f} Q{(cx + lx) / 2:.1f} {ly - 8 * s:.1f} {lx:.1f} {ly:.1f}" fill="none" stroke="{rng.choice(("#4c8a4a", "#3f7a44", "#5d9a52"))}" stroke-width="{5 * s:.1f}" stroke-linecap="round"/>')
            if k % 2 == 0:
                out.append(f'<circle cx="{lx:.1f}" cy="{ly:.1f}" r="{4.5 * s:.1f}" fill="{rng.choice(("#e8577a", "#f2804f", "#f4c04e"))}"/>')
        return "".join(out)

    # The house at the top of the street
    b.append('<rect x="500" y="215" width="200" height="330" fill="#6fa8e2"/><rect x="500" y="215" width="200" height="70" fill="#e4eef8"/>')
    b.append('<rect x="500" y="283" width="200" height="5" fill="#3f7fc9"/>')
    b.append('<path d="M562 545 V440 A38 38 0 0 1 638 440 V545 Z" fill="#1f4f99"/><path d="M554 545 V440 A46 46 0 0 1 646 440 V545" fill="none" stroke="#e4eef8" stroke-width="5"/>')
    b.append('<rect x="588" y="236" width="24" height="32" rx="12" fill="#2a4f7d"/>')
    # The two walls: whitewash above, blue below; the left in shade, the right in the sun
    for side, blue, white, band in (("l", "#3b74bd", "#cfdff0", "#2f64ab"), ("r", "#5596dc", "#eef4fb", "#3f7fc9")):
        b.append(quad(side, 0, 500, 0, 1, blue))
        b.append(quad(side, 0, 500, 0, 0.36, white))
        b.append(quad(side, 0, 500, 0.36, 0.375, band))
        for _ in range(16):
            x1, f1 = rng.uniform(0, 430), rng.uniform(0.4, 0.9)
            b.append(quad(side, x1, x1 + rng.uniform(30, 70), f1, f1 + rng.uniform(0.03, 0.07), rng.choice(("#ffffff", "#1f4f99")), opacity="0.07"))
    # Windows in the whitewash, painted doors below
    for side, x1, x2 in (("l", 215, 275), ("r", 40, 90), ("r", 255, 310)):
        b.append(quad(side, x1 - 6, x2 + 6, 0.15, 0.30, "#3f7fc9"))
        b.append(quad(side, x1, x2, 0.165, 0.285, "#24466f"))
        b.append(quad(side, (x1 + x2) / 2 - 1.5, (x1 + x2) / 2 + 1.5, 0.165, 0.285, "#3f7fc9"))
    for side, x1, x2 in (("l", 60, 190), ("l", 310, 372), ("r", 120, 235), ("r", 345, 398)):
        b.append(quad(side, x1 - 9, x2 + 9, 0.49, 1, "#e4eef8"))
        b.append(quad(side, x1, x2, 0.52, 1, "#1d4c96"))
        for k in range(1, 4):
            xk = x1 + (x2 - x1) * k / 4
            b.append(quad(side, xk - 1, xk + 1, 0.52, 1, "#163c7a"))
        xm = (x1 + x2) / 2
        sx = xm if side == "l" else W - xm
        b.append(f'<circle cx="{sx:.1f}" cy="{wy(xm, 0.77):.1f}" r="{5 - xm / 160:.1f}" fill="#d9b25a"/>')
    # A striped rug over the right wall
    for k, c in enumerate(("#c8412f", "#f2b34c", "#c8412f", "#2f5d8a", "#f4ead6", "#c8412f", "#f2b34c", "#c8412f")):
        b.append(quad("r", 250, 320, 0.40 + k * 0.034, 0.434 + k * 0.034, c))
    # The steps, blue risers and pale treads
    n = 9
    ys = [545 + 255 * (k / n) ** 1.5 for k in range(n + 1)]
    xl = lambda y: 500 - (y - 540) / 260 * 500
    for k in range(n):
        y0, y1 = ys[k], ys[k + 1]
        ym = y0 + (y1 - y0) * 0.42
        b.append(poly([(xl(y0), y0), (W - xl(y0), y0), (W - xl(ym), ym), (xl(ym), ym)], "#a9cbee"))
        b.append(poly([(xl(ym), ym), (W - xl(ym), ym), (W - xl(y1), y1), (xl(y1), y1)], "#4a86cf"))
    # Sun down the right wall and across the steps
    b.append(poly([(W, 0), (W - 330, 99), (W - 440, wy(440, 0.86)), (W, 560)], "#ffffff", opacity="0.13"))
    b.append(poly([(705, 550), (1130, 770), (760, 800), (585, 640)], "#ffffff", opacity="0.14"))
    # Pots of flowers on the walls and the steps
    for side, x, f in (("l", 28, 0.44), ("l", 230, 0.45), ("l", 280, 0.62), ("l", 415, 0.46), ("r", 70, 0.47), ("r", 185, 0.43), ("r", 430, 0.46), ("l", 455, 0.47)):
        b.append(pot(x if side == "l" else W - x, wy(x, f), 1.55 - x / 420))
    for k, side in ((2, "l"), (4, "r"), (5, "l"), (7, "r"), (8, "l")):
        ym = ys[k] + (ys[k + 1] - ys[k]) * 0.42
        s = 0.55 + (ym - 545) / 210
        x = xl(ym) + 34 * s + 12
        b.append(pot(x if side == "l" else W - x, ym - 24 * s, s))
    # A ginger cat on the steps
    cx, cy = 660, ys[5] + (ys[6] - ys[5]) * 0.42
    b.append(f'<path d="M{cx + 22} {cy - 6} q26 -4 22 -30" fill="none" stroke="#d98a3e" stroke-width="7" stroke-linecap="round"/>')
    b.append(f'<ellipse cx="{cx}" cy="{cy - 20:.1f}" rx="24" ry="21" fill="#e9a15b"/><circle cx="{cx - 8}" cy="{cy - 48:.1f}" r="14" fill="#e9a15b"/>')
    b.append(poly([(cx - 20, cy - 54), (cx - 17, cy - 70), (cx - 8, cy - 60)], "#e9a15b") + poly([(cx - 6, cy - 60), (cx + 3, cy - 70), (cx + 5, cy - 53)], "#e9a15b"))
    return svg("morocco", "".join(b), ("#7fb6e6", "#e6f2fb"))


# ---------------------------------------------------------------- Zion: Angels Landing above the Virgin River, 2023
def zion():
    rng = random.Random(73)
    b = []
    red, cream, dusk = "#b95a3c", "#ecd0ae", "#5a2418"
    b.append(glow(610, 400, 620, 260, "#ffe9cf", 0.65))
    b.append(clouds(rng, 3, 50, 130, opacity=0.6))
    # Down the canyon: temples in haze, pale caps over red
    far = [(330, 620), (352, 338), (398, 304), (468, 298), (502, 336), (544, 352), (578, 300), (642, 284), (694, 302), (724, 352),
           (772, 362), (802, 312), (862, 300), (902, 342), (924, 620)]
    b.append(poly(far, "#d6a898"))
    for cap in ([(352, 338), (398, 304), (468, 298), (502, 336), (500, 362), (351, 364)],
                [(544, 352), (578, 300), (642, 284), (694, 302), (724, 352), (722, 340), (548, 372)],
                [(772, 362), (802, 312), (862, 300), (902, 342), (904, 372), (772, 380)]):
        b.append(poly(cap, "#f0dfd0"))
    b.append(glow(620, 560, 420, 150, "#fff1e2", 0.7))
    # The west wall, left: cream Navajo sandstone over red, streaked with desert varnish
    left = [(0, 660), (0, 118), (72, 94), (150, 104), (202, 140), (236, 150), (262, 212), (300, 238), (332, 332), (374, 424), (422, 524), (476, 660)]
    b.append(poly(left, red))
    b.append(poly([(0, 118), (72, 94), (150, 104), (202, 140), (236, 150), (262, 212), (252, 268), (204, 252), (142, 274), (80, 258), (0, 280)], cream))
    b.append(poly([(236, 150), (262, 212), (300, 238), (332, 332), (374, 424), (422, 524), (476, 660), (352, 660), (302, 424), (252, 268)], dusk, opacity="0.2"))
    # The east wall, right
    right = [(1200, 660), (1200, 150), (1130, 128), (1062, 150), (1012, 200), (962, 222), (932, 302), (882, 384), (842, 484), (792, 566), (744, 660)]
    b.append(poly(right, "#b4573a"))
    b.append(poly([(1200, 150), (1130, 128), (1062, 150), (1012, 200), (962, 222), (948, 274), (1010, 264), (1080, 286), (1140, 270), (1200, 292)], "#e8caa6"))
    b.append(poly([(962, 222), (932, 302), (882, 384), (842, 484), (792, 566), (744, 660), (884, 660), (930, 436), (948, 274)], dusk, opacity="0.18"))
    for x0, x1, top in ((14, 236, 286), (968, 1190, 300)):
        for _ in range(11):
            x = rng.uniform(x0, x1)
            y = top + rng.uniform(0, 50)
            b.append(f'<path d="M{x:.0f},{y:.0f} C{x + 8:.0f},{y + 110:.0f} {x - 8:.0f},{y + 210:.0f} {x + rng.uniform(-6, 12):.0f},{y + rng.uniform(250, 330):.0f}" '
                     f'fill="none" stroke="#7c3322" stroke-width="{rng.uniform(3, 7):.1f}" stroke-linecap="round" opacity="0.38"/>')
        for y in (336, 410, 492, 570):  # bedding planes
            b.append(f'<path d="M{x0},{y + rng.uniform(-8, 8):.0f} Q{(x0 + x1) / 2:.0f},{y + rng.uniform(-14, 14):.0f} {x1},{y + rng.uniform(-8, 8):.0f}" '
                     f'fill="none" stroke="#8f3f2a" stroke-width="2" opacity="0.3"/>')
    # Angels Landing: the fin in the middle of the canyon, its spine climbing from the left
    fin = [(468, 660), (500, 566), (528, 474), (548, 404), (566, 354), (590, 328), (612, 322), (634, 334), (652, 374), (676, 442), (706, 522), (740, 602), (764, 660)]
    b.append(poly(fin, "#c8694a"))
    b.append(poly([(566, 354), (590, 328), (612, 322), (634, 334), (652, 374), (632, 384), (606, 368), (584, 388)], "#ebcda8"))
    b.append(poly([(612, 322), (634, 334), (652, 374), (676, 442), (706, 522), (740, 602), (764, 660), (644, 660), (624, 470)], dusk, opacity="0.22"))
    for x, y in ((540, 500), (560, 560), (598, 470), (586, 600)):
        b.append(f'<path d="M{x},{y} C{x + 6},{y + 40} {x - 4},{y + 70} {x + 6},{y + 100}" fill="none" stroke="#8f3f2a" stroke-width="3" opacity="0.35"/>')
    # The chain along the spine, and three hikers on it
    b.append('<path d="M514,520 L528,474 L548,404 L566,354 L590,328" fill="none" stroke="#3b3a37" stroke-width="1.4" stroke-dasharray="3 3"/>')
    for x, y, c in ((531, 466, "#c8402f"), (545, 414, "#24364d"), (561, 366, "#e0a030")):
        b.append(f'<path d="M{x},{y} v-7" stroke="{c}" stroke-width="3.8" stroke-linecap="round"/><circle cx="{x}" cy="{y - 11.5:.1f}" r="2.2" fill="{INK}"/>')
    # The canyon floor: cottonwoods along the Virgin River
    b.append('<path d="M0,640 C300,612 900,612 1200,640 L1200,800 L0,800 Z" fill="#7d9455"/>')
    for _ in range(150):
        y = rng.uniform(626, 760)
        r = 7 + (y - 620) * 0.16
        x = rng.uniform(-10, W + 10)
        b.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{r * rng.uniform(1.0, 1.5):.0f}" ry="{r:.0f}" fill="{rng.choice(("#5f8a44", "#6f9a4c", "#527a3e", "#88a85a"))}"/>')
    b.append('<path d="M600,622 C650,640 520,656 566,680 C640,716 380,730 430,800 L660,800 C610,744 780,716 660,676 C600,656 690,640 616,622 Z" fill="#7fc3be"/>')
    b.append('<path d="M592,648 C560,664 600,684 560,704 M620,700 C560,726 520,752 520,790" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.5"/>')
    # Red ledges in front, with a pinyon on the left one
    b.append('<path d="M0,704 C130,690 250,728 340,800 L0,800 Z M1200,690 C1080,690 960,736 880,800 L1200,800 Z" fill="#8a3b28"/>')
    b.append('<path d="M0,704 C130,690 250,728 340,800 L300,800 C230,744 120,716 0,724 Z M1200,690 C1080,690 960,736 880,800 L920,800 C990,748 1090,712 1200,710 Z" fill="#c8694a"/>')
    b.append('<path d="M150,720 C146,690 158,668 152,640" fill="none" stroke="#3b2a22" stroke-width="7" stroke-linecap="round"/>')
    for dx, dy, rx, ry in ((-26, -70, 34, 18), (20, -82, 38, 20), (-4, -104, 32, 18), (30, -60, 24, 13)):
        b.append(f'<ellipse cx="{150 + dx}" cy="{720 + dy}" rx="{rx}" ry="{ry}" fill="{rng.choice(("#2f4a3c", "#294235", "#365443"))}"/>')
    return svg("zion", "".join(b), ("#6fa3d8", "#f3e3d0"))


PLACES = (("cerro-torre", cerro_torre),("hokkaido", hokkaido), ("lofoten", lofoten), ("patagonia", patagonia),
          ("bhutan", bhutan), ("samarkand", samarkand), ("pamir-highway", pamir_highway), ("faroe-islands", faroe),
          ("chamonix", chamonix), ("garibaldi", garibaldi), ("glacier-national-park", glacier), ("moorea", moorea),
          ("mexico-city", mexico_city), ("azores", azores), ("tonga", tonga),
          ("machu-picchu", machu_picchu), ("seattle-to-dc", seattle_to_dc), ("hunza", hunza),
          ("yosemite", yosemite), ("japan", japan), ("florence", florence),
          ("kilimanjaro", kilimanjaro), ("lassen", lassen), ("whistler", whistler), ("dublin", dublin), ("boston", boston), ("edinburgh", edinburgh), ("taipei", taipei), ("philadelphia", philadelphia), ("death-valley", death_valley), ("iraq", iraq), ("morocco", morocco), ("scuba", scuba), ("acatenango", acatenango), ("chimborazo", chimborazo), ("kathmandu", kathmandu), ("thailand", thailand), ("kyoto", kyoto), ("austin", austin), ("washington-dc", washington_dc), ("budapest", budapest), ("iron-ore-train", iron_ore_train), ("philippines", philippines), ("shasta", shasta), ("rainier", rainier), ("bagan", bagan), ("san-jose-to-seattle", san_jose_to_seattle), ("cotopaxi", cotopaxi), ("aconcagua", aconcagua), ("namibia", namibia), ("svalbard", svalbard), ("tromso", tromso), ("antarctica", antarctica), ("southern-california", southern_california), ("zion", zion), ("galapagos", galapagos))
os.makedirs(OUT, exist_ok=True)
for name, fn in PLACES:
    with open(os.path.join(OUT, f"{name}.svg"), "w") as f:
        f.write(sign(fn(), W, H))
print("wrote", ", ".join(n + ".svg" for n, _ in PLACES), "to", OUT)
