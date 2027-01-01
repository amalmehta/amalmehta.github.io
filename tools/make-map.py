#!/usr/bin/env python3
"""Builds the Travel page's map (photos.html): every place I'm going, would like to go, or have been,
as a pin on a world map, with the countries I've been to tinted.

Run from the repo root after changing PINS or BEEN_COUNTRIES: python3 tools/make-map.py
The tests fail if the page no longer matches, or if a trip or wishlist card has no pin.

The coastlines are Natural Earth's public-domain 1:110m countries, as packaged by world-atlas
(tools/data/, see its README), in the Equal Earth projection. Colours come from styles.css, so the
map follows the light and dark themes. A "going" or "want" pin links to its card (id="place-…").
Under it, the West Coast again, close up, since its pins sit on top of each other at world scale.
Also writes globe.json, the same coastlines as places on the Earth, for the globe the map folds into (globe.js).
"""
import html, json, math, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = ROOT / "photos.html"
GLOBE = ROOT / "globe.json"
DATA = ROOT / "tools/data/world-atlas-countries-110m.json"
COAST = ROOT / "tools/data/west-coast-50m.json"
START, END = "<!-- map:start (built by tools/make-map.py; don't edit by hand) -->", "<!-- map:end -->"
I = "    "

# kind, label, latitude, longitude, card id. Soonest trips and favourites first.
PINS = [
    ("expedition", "Climbing Cerro Torre, Argentina", -49.29, -73.10, "place-cerro-torre"),
    ("expedition", "Climbing Cotopaxi, Ecuador", -0.68, -78.44, "place-cotopaxi"),  # added 2026-12-29
    ("expedition", "Climbing Aconcagua, Argentina", -32.65, -70.01, "place-aconcagua"),  # added 2026-12-30
    # Saved for later, archived 2026-11-18: ("going", "Lassen Volcanic, California", 40.54, -121.56, "place-lassen"),  # Manzanita Lake
    ("going", "Chamonix, France", 45.92, 6.87, "place-chamonix"),
    # Saved for later, archived 2026-12-15: ("want", "Lofoten, Norway", 67.93, 13.09, "place-lofoten"),
    # Saved for later, archived 2026-12-15: ("want", "Bhutan", 27.49, 89.36, "place-bhutan"),
    # Saved for later, archived 2026-12-15: ("want", "Samarkand, Uzbekistan", 39.65, 66.96, "place-samarkand"),
    # Saved for later, archived 2026-12-15: ("want", "Pamir Highway, Tajikistan", 37.49, 71.55, "place-pamir-highway"),  # Khorog
    # Saved for later, archived 2026-12-15: ("want", "Faroe Islands", 62.11, -7.43, "place-faroe-islands"),
    # Saved for later, archived 2026-12-15: ("want", "Garibaldi, British Columbia", 49.93, -123.03, "place-garibaldi"),
    ("want", "Glacier National Park, Montana", 48.68, -113.60, "place-glacier-national-park"),
    # Saved for later, archived 2026-12-15: ("want", "Moorea, French Polynesia", -17.53, -149.83, "place-moorea"),
    # Saved for later, archived 2026-12-15: ("want", "Mexico City, Mexico", 19.44, -99.14, "place-mexico-city"),
    # Saved for later, archived 2026-12-15: ("want", "Azores (São Miguel), Portugal", 37.86, -25.78, "place-azores"),
    # Saved for later, archived 2026-12-15: ("want", "Swimming with humpback whales, Tonga", -18.65, -173.98, "place-tonga"),  # Vava'u
    ("want", "Dublin, Ireland", 53.35, -6.26, "place-dublin"),
    ("want", "Edinburgh, Scotland", 55.95, -3.19, "place-edinburgh"),
    ("want", "Taipei, Taiwan", 25.03, 121.56, "place-taipei"),
    ("want", "Acatenango, Guatemala", 14.50, -90.88, "place-acatenango"),  # the summit camp facing Fuego
    ("want", "Kyoto, Japan", 34.97, 135.77, "place-kyoto"),  # Fushimi Inari
    ("want", "Austin, Texas", 30.26, -97.77, "place-austin"),  # Barton Springs
    ("want", "Washington, DC", 38.89, -77.02, "place-washington-dc"),  # the National Mall
    ("want", "Iron ore train, Mauritania", 21.30, -13.06, "place-iron-ore-train"),  # Choum, on the line from Zouérat to Nouadhibou
    ("want", "Namibia", -24.76, 15.29, "place-namibia"),  # Deadvlei, added 2026-12-30
    ("want", "Svalbard, Norway", 78.22, 15.65, "place-svalbard"),  # Longyearbyen, added 2027-01-01
    ("want", "Tromsø, Norway", 69.65, 18.96, "place-tromso"),  # added 2027-01-01
    ("want", "Antarctica", -64.82, -62.86, "place-antarctica"),  # the Antarctic Peninsula; sits on the flat map's bottom edge, added 2027-01-01
    # Saved for later, archived 2026-12-15: ("want", "Volcán Chimborazo, Ecuador", -1.47, -78.82, "place-chimborazo"),  # the Whymper refuge side
    # Saved for later, archived 2026-12-15: ("want", "Kathmandu, Nepal", 27.72, 85.36, "place-kathmandu"),  # Boudhanath Stupa
    ("been", "London", 51.51, -0.13, "place-europe"),
    ("been", "Rome", 41.90, 12.50, "place-europe"),
    ("been", "Florence", 43.77, 11.26, "place-florence"),
    ("been", "Budapest", 47.50, 19.04, "place-europe"),  # added 2026-12-26
    ("been", "New York City", 40.71, -74.01, None),
    ("been", "Washington, DC", 38.91, -77.04, "place-seattle-to-dc"),
    ("been", "Boston, Massachusetts", 42.36, -71.06, "place-boston"),
    ("been", "Death Valley, California", 36.61, -117.11, "place-death-valley"),  # Mesquite Flat dunes, November 2026
    ("been", "Philadelphia, Pennsylvania", 39.97, -75.19, "place-philadelphia"),  # Boathouse Row, Thanksgiving 2026
    ("been", "Yosemite", 37.75, -119.53, "place-yosemite"),
    ("been", "Zion, Utah", 37.27, -112.95, "place-zion"),  # Angels Landing and the Narrows, 2023, added 2027-01-01
    ("been", "Mount Shasta, California", 41.41, -122.19, "place-shasta"),  # summited June 2022, added 2026-12-28
    ("been", "Mount Rainier, Washington", 46.85, -121.76, "place-rainier"),  # summited May 2017, added 2026-12-28
    ("been", "Seattle, Washington", 47.61, -122.33, "place-san-jose-to-seattle"),  # the drive up from San Jose, December 2026
    ("been", "Santa Barbara, California", 34.42, -119.70, "place-southern-california"),  # these three: one road trip, December 2024
    ("been", "Los Angeles, California", 34.05, -118.24, "place-southern-california"),
    ("been", "San Diego, California", 32.72, -117.16, "place-southern-california"),
    ("been", "Channel Islands", 34.0, -119.8, None),
    ("been", "Moab, Utah", 38.57, -109.55, None),  # mountain biking
    ("been", "Lake Tahoe", 39.10, -120.03, None),
    ("been", "Japan", 36.2, 138.3, "place-japan"),
    ("been", "Niseko, Japan", 42.86, 140.70, "place-niseko"),
    ("been", "Whistler, British Columbia", 50.12, -122.95, "place-whistler"),
    ("been", "Thailand", 15.5, 101.0, "place-thailand"),
    ("been", "Singapore", 1.35, 103.82, None),
    ("been", "Pakistan", 28.3, 65.0, "place-hunza"),
    ("been", "Baghdad, Iraq", 33.31, 44.37, "place-iraq"),
    ("been", "Basra, Iraq", 30.51, 47.78, None),
    ("been", "Erbil, Iraq", 36.19, 44.01, None),
    ("been", "Casablanca, Morocco", 33.57, -7.59, "place-morocco"),  # these four: one road trip, 2019
    ("been", "Fes, Morocco", 34.03, -5.00, "place-morocco"),
    ("been", "Sahara, Morocco", 31.10, -4.01, "place-morocco"),  # pinned at Merzouga, on the edge of the dunes
    ("been", "Marrakech, Morocco", 31.63, -7.98, "place-morocco"),
    ("been", "Machu Picchu, Peru", -13.16, -72.55, "place-machu-picchu"),
    ("been", "Patagonia, Chile", -50.94, -73.41, "place-patagonia"),  # moved from want 2026-12-28
    ("been", "Kilimanjaro, Tanzania", -3.08, 37.35, "place-kilimanjaro"),
    ("been", "Masai Mara, Kenya", -1.49, 35.14, None),  # safari, added 2026-12-16
    ("been", "Sipadan, Malaysia", 4.11, 118.63, "place-scuba"),
    ("been", "Malapascua and Oslob, Philippines", 10.4, 123.8, "place-philippines"),  # one pin between the two, off either end of Cebu; December 2018
    ("been", "Palau", 7.50, 134.60, None),
    ("been", "Oahu, Hawaii", 21.47, -157.98, None),  # diving with manta rays, 2012
    ("been", "Jaipur, India", 26.92, 75.79, None),
    ("been", "Bagan, Burma", 21.17, 94.86, "place-bagan"),  # the temples by motorbike at sunset; drawing added 2026-12-28
    ("been", "Costa Rica", 9.9, -84.1, None),  # added 2026-12-24
    ("been", "Galápagos, Ecuador", -0.74, -90.31, "place-galapagos"),  # Santa Cruz, 2008; added 2027-01-01
    ("been", "The equator, Ecuador", 0.0, -78.45, None),  # Mitad del Mundo, north of Quito; added 2027-01-01
]
# Countries tinted as visited (names as in the data)
SHORT = {"United States of America": "United States", "Myanmar": "Burma"}  # how a country's name shows on the map
BEEN_COUNTRIES = {"United Kingdom", "Italy", "United States of America", "India", "Japan", "Thailand", "Pakistan", "Peru", "Chile", "Tanzania", "Kenya", "Malaysia", "Canada", "Iraq", "Myanmar", "Costa Rica", "Hungary", "Philippines", "Morocco", "Ecuador"}
def region(lat, lon):
    """Which part of the world a place is in, for grouping the Been list."""
    if lon < -30:
        return "Americas"
    if lon < 40:
        return "Europe" if lat >= 35 else "Africa"
    return "Asia and the Middle East"


def been_by_region():
    """The places I've been, grouped by region (in this order) and listed west to east inside each."""
    groups = {}
    for k, label, lat, lon, *_ in PINS:
        if k == "been":
            groups.setdefault(region(lat, lon), []).append((lon, label))
    order = ("Americas", "Europe", "Africa", "Asia and the Middle East")
    return [(r, [label for _, label in sorted(groups[r])]) for r in order if r in groups]


KINDS = {"expedition": "Expeditions", "going": "Going", "want": "Want to go", "been": "Been"}
# Long trips drawn as lines: class, title, legend key, and the (lat, lon) points it passes through.
# Two points make a gentle arc, more make a smooth curve through them; neither follows the exact roads.
# (The Salkantay trek is a pin: at about 60 km it would be a single pixel at this scale.)
# (Santa Barbara to San Diego is on the close-up only: at this scale its three pins cover a line that short.)
ROUTES = [
    ("ride", "Seattle to Washington, DC, by bike", "Seattle to DC by bike", [(47.61, -122.33), (38.91, -77.04)]),
    ("road", "Road trip across Pakistan, Karachi to Hunza", "Road trip across Pakistan",
     [(24.86, 67.01), (31.55, 74.34), (33.68, 73.05), (36.32, 74.66)]),
    ("road", "Road trip across Iraq, Baghdad to Basra to Erbil", "Road trip across Iraq",
     [(33.31, 44.37), (30.51, 47.78), (36.19, 44.01)]),
    ("road", "Road trip across Morocco, Casablanca to Fes to the Sahara to Marrakech", "Road trip across Morocco",
     [(33.57, -7.59), (34.03, -5.00), (31.10, -4.01), (31.63, -7.98)]),
    ("road", "Road trip up the coast, San Jose to Seattle", "Road trip from San Jose to Seattle",  # Eureka, Grants Pass, Portland
     [(37.32, -121.93), (40.80, -124.16), (42.44, -123.33), (45.52, -122.68), (47.61, -122.33)]),
]

W = 1200
NORTH, SOUTH = 84.0, -62.0  # Antarctica and the far Arctic are left off
PAD = 28  # room around the map so it sits inside its frame and edge pins aren't clipped

# Equal Earth projection (Šavrič, Patterson and Jenny, 2018)
A1, A2, A3, A4 = 1.340264, -0.081106, 0.000893, 0.003796
M = math.sqrt(3) / 2


def equal_earth(lon, lat):
    lam, phi = math.radians(lon), math.radians(lat)
    t = math.asin(M * math.sin(phi))
    t2, t6 = t * t, t ** 6
    x = lam * math.cos(t) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)))
    y = t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))
    return x, y


SCALE = (W / 2) / equal_earth(180, 0)[0]
TOP = equal_earth(0, NORTH)[1]
H = round((TOP - equal_earth(0, SOUTH)[1]) * SCALE)


def project(lon, lat):
    x, y = equal_earth(lon, max(SOUTH, min(NORTH, lat)))
    return W / 2 + x * SCALE, (TOP - y) * SCALE


def decode(topo):
    """The data's arcs as lists of (lon, lat): delta-encoded and quantized in TopoJSON."""
    (sx, sy), (tx, ty) = topo["transform"]["scale"], topo["transform"]["translate"]
    arcs = []
    for arc in topo["arcs"]:
        x = y = 0
        pts = []
        for dx, dy in arc:
            x += dx; y += dy
            pts.append((x * sx + tx, y * sy + ty))
        arcs.append(pts)
    return arcs


def ring(arcs, indexes):
    out = []
    for i in indexes:
        pts = arcs[i] if i >= 0 else arcs[~i][::-1]
        out.extend(pts[1:] if out else pts)
    return out


def path(rings):
    """An SVG path for some rings, in whole pixels (a tenth of a pixel is invisible and was a third
    of the page's weight), dropping points that round onto the last one, split where a ring jumps
    across the map's edge."""
    d = []
    for r in rings:
        last = None
        for lon, lat in r:
            x, y = (round(v) for v in project(lon, lat))
            if last is None or abs(x - last[0]) > W / 2:
                d.append(f"M{x} {y}")
            elif (x, y) == last:
                continue
            else:
                d.append(f"L{x} {y}")
            last = (x, y)
        d.append("Z")
    return "".join(d).replace("ZM", "Z M")


def country_paths():
    topo = json.loads(DATA.read_text(encoding="utf-8"))
    arcs = decode(topo)
    out = []
    for g in topo["objects"]["countries"]["geometries"]:
        name = g.get("properties", {}).get("name", "")
        if name in ("Antarctica", "Fr. S. Antarctic Lands") or not g.get("arcs"):
            continue
        polys = g["arcs"] if g["type"] == "MultiPolygon" else [g["arcs"]]
        rings = [ring(arcs, r) for poly in polys for r in poly]
        out.append((name, path(rings)))
    missing = BEEN_COUNTRIES - {n for n, _ in out}
    if missing:
        raise SystemExit(f"make-map.py: no country named {sorted(missing)} in the data")
    return out


def graticule():
    d = []
    for lon in range(-180, 181, 30):
        pts = [project(lon, lat) for lat in range(int(SOUTH), int(NORTH) + 1, 2)]
        d.append("M" + "L".join(f"{x:.0f} {y:.0f}" for x, y in pts))
    for lat in range(-30, 61, 30):
        pts = [project(lon, lat) for lon in range(-180, 181, 3)]
        d.append("M" + "L".join(f"{x:.0f} {y:.0f}" for x, y in pts))
    return "".join(d)


def outline():
    left = [project(-180, lat) for lat in range(int(NORTH), int(SOUTH) - 1, -2)]
    right = [project(180, lat) for lat in range(int(SOUTH), int(NORTH) + 1, 2)]
    return "M" + "L".join(f"{x:.0f} {y:.0f}" for x, y in left + right) + "Z"


def routes():
    """Each route as a line that draws itself in, one arc per leg through every stop in order.
    Returns the lines and, separately, the stop dots (drawn under the pins)."""
    out, ends = [], []
    for i, (kind, title, _, points) in enumerate(ROUTES):
        xy = [project(lon, lat) for lat, lon in points]
        (x0, y0), (x1, y1) = xy[0], xy[-1]
        # One gentle arc per leg, so the line passes through every stop in order
        d = f"M{x0:.1f} {y0:.1f}"
        for (ax, ay), (bx, by) in zip(xy, xy[1:]):
            if len(xy) == 2:  # a single leg bows a little north
                cx, cy = (ax + bx) / 2, (ay + by) / 2 - abs(bx - ax) * 0.12
            else:  # each leg bows to its left
                cx, cy = (ax + bx) / 2 + (by - ay) * 0.25, (ay + by) / 2 - (bx - ax) * 0.25
            d += f"Q{cx:.1f} {cy:.1f} {bx:.1f} {by:.1f}"
        ends.append(f'    <g class="map-route map-{kind}">' + "".join(f'<circle class="map-route-end" cx="{x:.1f}" cy="{y:.1f}" r="{4 if j in (0, len(xy) - 1) else 3}"/>' for j, (x, y) in enumerate(xy)) + "</g>")
        out += [f'    <g class="map-route map-{kind}"><title>{html.escape(title)}</title>',
                f'      <mask id="route-{i}-reveal"><path class="map-route-reveal" pathLength="1" d="{d}"/></mask>',
                f'      <path class="map-route-glow" mask="url(#route-{i}-reveal)" d="{d}"/>',
                f'      <path class="map-route-line" mask="url(#route-{i}-reveal)" d="{d}"/>',
                '    </g>']
    return out, ends


# The West Coast, close up: the same pins, with their names, and both road trips as lines
WEST, EAST, COAST_SOUTH, COAST_NORTH, DEGREE = -130.5, -112.4, 31.9, 50.7, 25  # DEGREE: pixels per degree of latitude
# Every pin inside that box needs a line here: its name, the side its name goes on, and how far to nudge it down
COAST_NAMES = {
    "Whistler, British Columbia": ("Whistler", "right", 0), "Glacier National Park, Montana": ("Glacier", "left", 0),
    "Seattle, Washington": ("Seattle", "left", 0), "Mount Rainier, Washington": ("Mount Rainier", "right", 2),
    "Mount Shasta, California": ("Mount Shasta", "right", 0), "Lake Tahoe": ("Lake Tahoe", "right", 0),
    "Yosemite": ("Yosemite", "right", 0), "Death Valley, California": ("Death Valley", "right", 0),
    "Zion, Utah": ("Zion", "left", -3),
    "Santa Barbara, California": ("Santa Barbara", "left", -4), "Channel Islands": ("Channel Islands", "left", 7),
    "Los Angeles, California": ("Los Angeles", "right", 0), "San Diego, California": ("San Diego", "left", 0),
}
COAST_ROUTES = [ROUTES[3][3], [(34.42, -119.70), (34.05, -118.24), (32.72, -117.16)]]
COAST_STOPS = [("San Jose", 37.32, -121.93)]  # where a trip starts, with no pin of its own


def coast_xy(lon, lat):
    return (lon - WEST) * DEGREE * math.cos(math.radians(41)), (COAST_NORTH - lat) * DEGREE


def smooth(xy):
    """A curve through every point (Catmull-Rom)."""
    d = f"M{xy[0][0]:.1f} {xy[0][1]:.1f}"
    ends = [xy[0]] + xy + [xy[-1]]
    for a, b, c, e in zip(ends, ends[1:], ends[2:], ends[3:]):
        d += (f"C{b[0] + (c[0] - a[0]) / 6:.1f} {b[1] + (c[1] - a[1]) / 6:.1f} "
              f"{c[0] - (e[0] - b[0]) / 6:.1f} {c[1] - (e[1] - b[1]) / 6:.1f} {c[0]:.1f} {c[1]:.1f}")
    return d


def coast():
    w, h = (round(v) for v in coast_xy(EAST, COAST_SOUTH))
    data = json.loads(COAST.read_text(encoding="utf-8"))
    land = {k: "".join("M" + "L".join("{:.1f} {:.1f}".format(*coast_xy(*p)) for p in r) + "Z" for r in rings) for k, rings in data.items()}

    def name(x, y, text, side, down):
        return f'<text x="{x + (9 if side == "right" else -9):.1f}" y="{y + 4 + down:.1f}"' + (' text-anchor="end"' if side == "left" else "") + f">{html.escape(text)}</text>"

    lines = ['  <div class="map-near">', '  <figure class="coast-map">',
             f'    <svg viewBox="0 0 {w} {h}" role="img" aria-labelledby="coast-title">',
             '      <title id="coast-title">The West Coast, closer: the places I’ve been, and my road trips from San Jose to Seattle and from Santa Barbara to San Diego</title>',
             f'      <rect class="coast-sea" width="{w}" height="{h}"/>',
             f'      <path class="coast-land" d="{land["rest"]}"/>', f'      <path class="coast-land coast-been" d="{land["been"]}"/>']
    for points in COAST_ROUTES:
        d = smooth([coast_xy(lon, lat) for lat, lon in points])
        lines += [f'      <path class="coast-route-glow" d="{d}"/>', f'      <path class="coast-route" d="{d}"/>']
    for text, lat, lon in COAST_STOPS:
        x, y = coast_xy(lon, lat)
        lines.append(f'      <circle class="map-route-end" cx="{x:.1f}" cy="{y:.1f}" r="4"/>{name(x, y, text, "left", 0)}')
    for k, label, lat, lon, card in PINS:
        if not (WEST < lon < EAST and COAST_SOUTH < lat < COAST_NORTH):
            continue
        if label not in COAST_NAMES:
            raise SystemExit(f"make-map.py: {label} is on the West Coast close-up, so give it a line in COAST_NAMES")
        x, y = coast_xy(lon, lat)
        pin = f'<g class="coast-pin pin-{k}"><circle class="pin-dot" cx="{x:.1f}" cy="{y:.1f}" r="5"/>{name(x, y, *COAST_NAMES[label])}</g>'
        lines.append(f'      <a href="#{card}" aria-label="{html.escape(label)}">{pin}</a>' if card else f"      {pin}")
    return lines + ["    </svg>", "    <figcaption>The West Coast, closer</figcaption>", "  </figure>"]


def build():
    counts = {k: sum(1 for p in PINS if p[0] == k) for k in KINDS}
    summary = (f"World map of my travels: {counts['expedition']} expeditions I’m working toward, {counts['going']} place I’m going, {counts['want']} places I’d like to go "
               f"and {counts['been']} places I’ve been")
    lines = [START,
             '<figure class="travel-map">',
             f'  <svg viewBox="{-PAD} {-PAD} {W + 2 * PAD} {H + 2 * PAD}" role="img" aria-labelledby="map-title">',
             f'    <title id="map-title">{html.escape(summary)}</title>',
             # A sea that deepens toward the edges, and a soft shadow under each pin, so the map has some depth
             '    <defs><radialGradient id="map-sea" cx="50%" cy="45%" r="65%"><stop class="sea-in" offset="0"/><stop class="sea-out" offset="1"/></radialGradient>'
             '<filter id="pin-shadow" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.6" flood-opacity="0.35"/></filter></defs>',
             f'    <path class="map-ocean" d="{outline()}"/>',
             f'    <path class="map-grid" d="{graticule()}"/>']
    for name, d in country_paths():
        if name in BEEN_COUNTRIES:  # its name, for map.js to show when you point at it
            lines.append(f'    <path class="map-land map-been" data-name="{html.escape(SHORT.get(name, name))}" d="{d}"/>')
        else:
            lines.append(f'    <path class="map-land" d="{d}"/>')
    # Been first, then the routes (short ones like Iraq would hide under pins), then want, going and expeditions on top
    # Route stops sit under the pins, so a pin keeps its own colour; the lines go above the been pins
    route_lines, route_ends = routes()
    lines += route_ends
    for kind in ("been", "routes", "want", "going", "expedition"):
        if kind == "routes":
            lines += route_lines
            continue
        for k, label, lat, lon, card in PINS:
            if k != kind:
                continue
            x, y = project(lon, lat)
            tip = html.escape(f"{label}: {'expedition' if k == 'expedition' else KINDS[k].lower()}")
            r = {"expedition": 11, "going": 11, "want": 9, "been": 7}[k]  # big enough to see and tap at phone width
            ll = f' data-ll="{lat},{lon}"' if card else ""  # where it is, for map.js and globe.js
            pin = (f'<g class="pin pin-{k}"{ll}><title>{tip}</title><circle class="pin-halo" cx="{x:.1f}" cy="{y:.1f}" r="{r * 1.9:.0f}"/>'
                   + (f'<circle class="pin-pulse" cx="{x:.1f}" cy="{y:.1f}" r="{r}"/>' if k in ("going", "expedition") else "")
                   + f'<circle class="pin-dot" cx="{x:.1f}" cy="{y:.1f}" r="{r}"/></g>')
            lines.append(f'    <a href="#{card}">{pin}</a>' if card else f"    {pin}")
    lines += ["  </svg>",
              '  <figcaption class="map-legend">' + " ".join(
                  f'<span class="key key-{k}">{KINDS[k]} <span class="key-count">{counts[k]}</span></span>' for k in KINDS)
              + "".join(f' <span class="key key-{kind}">{html.escape(key)}</span>' for kind, _, key, _ in ROUTES) + "</figcaption>",
              *coast(),
              # Pin names show on hover, which phones don't have, so the places I've been are listed too
              # (the trip and wishlist places have their cards just below)
              '  <div class="map-been"><p class="key key-been">Been</p>'
              + "".join(f'<div class="been-region"><p class="been-region-name">{region}</p><ul class="map-been-list">'
                        + "".join(f"<li>{html.escape(label)}</li>" for label in labels) + "</ul></div>"
                        for region, labels in been_by_region()) + "</div>",
              "  </div>",
              "</figure>", END]
    return "\n".join(I + line for line in lines)


def globe():
    """Each country's rings in the map's order, then Antarctica, which only the globe shows. A ring is longitude, latitude,
    then the steps to each next point, in tenths of a degree."""
    topo = json.loads(DATA.read_text(encoding="utf-8"))
    arcs, lands, last = decode(topo), [], None
    for g in topo["objects"]["countries"]["geometries"]:
        name = g.get("properties", {}).get("name", "")
        if name == "Fr. S. Antarctic Lands" or not g.get("arcs"):
            continue
        rings = []
        for poly in (g["arcs"] if g["type"] == "MultiPolygon" else [g["arcs"]]):
            for r in poly:
                x = y = 0
                steps = []
                for lon, lat in ring(arcs, r):
                    dx, dy = round(lon * 10) - x, round(lat * 10) - y
                    if dx or dy or not steps:
                        steps += [dx, dy]
                    x, y = x + dx, y + dy
                rings.append(steps)
        if name == "Antarctica":
            last = rings
        else:
            lands.append(rings)
    return json.dumps(lands + [last], separators=(",", ":")) + "\n"


def update(page_text, section):
    start = page_text.index(START)
    end = page_text.index(END) + len(END)
    line_start = page_text.rindex("\n", 0, start) + 1
    return page_text[:line_start] + section + page_text[end:]


if __name__ == "__main__":
    PAGE.write_text(update(PAGE.read_text(encoding="utf-8"), build()), encoding="utf-8")
    GLOBE.write_text(globe(), encoding="utf-8")
    print("updated the map in photos.html, and globe.json")
