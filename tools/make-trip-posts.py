#!/usr/bin/env python3
"""Builds the travel posts: one page per trip, trip-<id>.html, written day by day with photos between, and the
"Trip posts" list on Travel (photos.html), newest first. Each post's Trip timeline card on Travel gets a
"Read the post →" link. The words are Amal's own: edit POSTS below, then run from the repo root:
  python3 tools/make-trip-posts.py && python3 tools/make-sitemap.py

A post's parts are (heading, blocks); a block is a paragraph (a plain string), ("photo", src, alt, caption) for a
photo in images/trips/<id>/ (resized, location data stripped: docs/INSTRUCTIONS.md), or ("laps", runs, note) for a
go-kart lap-time chart: runs is [(label, [lap seconds, ...]), ...], drawn as one line per run, and note a line
for under it (or ""). Lap times come from the track's results email; only Amal's own, never other racers'.
"""
import datetime, html, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
TRAVEL = ROOT / "photos.html"
SITE = "https://amalmehta.com/"
START, END = "<!-- trip-posts:start (built by tools/make-trip-posts.py; don't edit by hand) -->", "<!-- trip-posts:end -->"
MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

POSTS = [
    {
        "id": "vegas-death-valley",
        "title": "Las Vegas and Death Valley",
        "place": "death-valley",  # its Trip timeline card on Travel, and the drawing at the top
        "dates": ("2026-11-20", "2026-11-22"),  # or None to leave them off
        "posted": "2026-12-05",
        # The way there, drawn across the sky of the top drawing: (label or None, latitude, longitude), in order
        "route": [("Las Vegas", 36.17, -115.14), (None, 36.21, -115.98), (None, 36.30, -116.41), ("Death Valley", 36.46, -116.87)],
        "parts": [
            (None, ["A long weekend with my friend Mo: Death Valley, the Las Vegas Grand Prix, go-karts and Mystère."]),
            ("Death Valley", ["We started on Friday in Death Valley. We walked the Mesquite Flat dunes and the salt flats at Badwater Basin, 282 feet below sea level."]),
            ("Las Vegas Grand Prix", ["We watched practice, qualifying and the race on the Strip at night."]),
            ("Go-karting", ["On Sunday I raced go-karts myself, two runs. Run 1 was erratic. Run 2:",
                            # K1 Speed Las Vegas, track 1, November 22, 2026 (results email); run 1 left off on purpose
                            ("laps", [("Run 2", [69.898, 32.445, 28.710, 29.079, 62.033, 29.905, 28.080, 28.297, 27.483, 27.589, 27.141])],
                             "Lap 1 is the standing start; lap 5 was under a yellow flag.")]),
            ("Mystère", ["On Sunday night we saw Cirque du Soleil’s Mystère at Treasure Island, where we were staying."]),
        ],
    },
    {
        "id": "thailand",
        "title": "Thailand",
        "place": "thailand",
        "dates": None,  # left off on purpose
        "posted": "2026-12-19",
        "route": [("Bangkok", 13.75, 100.50), ("Chiang Mai", 18.79, 98.98), ("Koh Tao", 10.10, 99.84)],
        "parts": [
            (None, ["My first long solo trip: Bangkok, Chiang Mai and Koh Tao."]),
            ("Bangkok", ["Nights out in Bangkok: rooftop bars and Khao San Road."]),
            ("Chiang Mai", ["In Chiang Mai I learned to party in the jungle."]),
            ("Koh Tao", ["On Koh Tao I went diving, down to 130 feet at most."]),
        ],
    },
]


def day(ymd):
    d = datetime.date.fromisoformat(ymd)
    return f"{MONTHS[d.month - 1]} {d.day}, {d.year}"


def span(a, b):
    """November 20 – 22, 2026, with each end as a <time>."""
    x, y = datetime.date.fromisoformat(a), datetime.date.fromisoformat(b)
    first = f"{MONTHS[x.month - 1]} {x.day}" + ("" if x.year == y.year else f", {x.year}")
    last = (f"{y.day}" if (x.year, x.month) == (y.year, y.month) else f"{MONTHS[y.month - 1]} {y.day}") + f", {y.year}"
    return f'<time datetime="{a}">{first}</time> – <time datetime="{b}">{last}</time>'


def plain(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s))


def first_sentence(post):
    for _, blocks in post["parts"]:
        for b in blocks:
            if isinstance(b, str):
                m = re.match(r"[^.!?]+[.!?]", plain(b))
                return m.group(0) if m else plain(b)
    return post["title"]


def laps_chart(runs, extra=""):
    """One line per run, lap by lap, faster laps higher. Each run's best lap is labelled."""
    W, H, L, R, T, B = 640, 260, 52, 96, 18, 40
    times = [t for _, laps in runs for t in laps]
    lo, hi = min(times), max(times)
    pad = max(0.4, (hi - lo) * 0.12)
    lo, hi = lo - pad, hi + pad
    n = max(len(laps) for _, laps in runs)
    x = lambda i: L + (W - L - R) * (i / max(1, n - 1))
    y = lambda t: T + (H - T - B) * ((t - lo) / (hi - lo))  # the fastest time at the top
    out = [f'<svg class="laps" viewBox="0 0 {W} {H}" role="img" aria-labelledby="laps-title"><title id="laps-title">Lap times, '
           + "; ".join(f"{label}: best {min(laps):.3f} s over {len(laps)} laps" for label, laps in runs) + "</title>"]
    for k in range(5):  # a few faint time lines
        t = lo + (hi - lo) * k / 4
        out.append(f'<line class="laps-grid" x1="{L}" x2="{W - R}" y1="{y(t):.1f}" y2="{y(t):.1f}"/><text class="laps-axis" x="{L - 8}" y="{y(t) + 4:.1f}" text-anchor="end">{t:.1f}</text>')
    for i in range(n):
        out.append(f'<text class="laps-axis" x="{x(i):.1f}" y="{H - B + 18}" text-anchor="middle">{i + 1}</text>')
    out.append(f'<text class="laps-axis" x="{(L + W - R) / 2:.1f}" y="{H - 4}" text-anchor="middle">Lap</text>')
    for r, (label, laps) in enumerate(runs):
        pts = " ".join(f"{x(i):.1f},{y(t):.1f}" for i, t in enumerate(laps))
        out.append(f'<polyline class="laps-run laps-run-{r}" points="{pts}"/>')
        for i, t in enumerate(laps):
            out.append(f'<circle class="laps-dot laps-run-{r}" cx="{x(i):.1f}" cy="{y(t):.1f}" r="3.2"/>')
        b = laps.index(min(laps))
        out.append(f'<text class="laps-label laps-run-{r}" x="{W - R + 10}" y="{y(laps[-1]) + 4:.1f}">{html.escape(label)}</text>'
                   f'<text class="laps-best laps-run-{r}" x="{x(b):.1f}" y="{y(laps[b]) - 10:.1f}" text-anchor="middle">{min(laps):.3f}</text>')
    out.append("</svg>")
    best = [min(laps) for _, laps in runs]
    note = (f"Best lap {best[0]:.3f} s on {runs[0][0]}, {best[-1]:.3f} s on {runs[-1][0]}: {best[0] - best[-1]:.3f} s faster."
            if len(runs) > 1 else f"Best lap {best[0]:.3f} s.")
    return f'<figure class="laps-figure">{"".join(out)}<figcaption>Lap times in seconds, faster laps higher. {note}{" " + extra if extra else ""}</figcaption></figure>'


def route_overlay(route):
    """A thin line from the first place to the last, across the sky of the 1200 × 800 drawing: east on the right,
    north up. trip.js draws it once when the page opens; without JavaScript it's simply there."""
    lats, lons = [p[1] for p in route], [p[2] for p in route]
    x0, x1, y0, y1 = 200, 1000, 70, 160  # the sky band, clear of the ridgeline
    sx = lambda lon: x0 + (x1 - x0) * (lon - min(lons)) / ((max(lons) - min(lons)) or 1)
    sy = lambda lat: y1 - (y1 - y0) * (lat - min(lats)) / ((max(lats) - min(lats)) or 1)
    pts = [(sx(lon), sy(lat)) for _, lat, lon in route]
    d = f"M{pts[0][0]:.1f},{pts[0][1]:.1f}" + "".join(  # a gentle curve through each point
        f" Q{(a[0] + b[0]) / 2:.1f},{min(a[1], b[1]) - 10:.1f} {b[0]:.1f},{b[1]:.1f}" for a, b in zip(pts, pts[1:]))
    out = ['<svg class="trip-route" viewBox="0 0 1200 800" aria-hidden="true">', f'<path class="trip-route-line" d="{d}"/>']
    for (label, _, _), (x, y) in zip(route, pts):
        if label:
            end = "end" if (x, y) == pts[-1] else "start"
            out.append(f'<g class="trip-route-stop trip-route-{end}"><circle cx="{x:.1f}" cy="{y:.1f}" r="7"/>'
                       f'<text x="{x:.1f}" y="{y + 40:.1f}" text-anchor="middle">{html.escape(label)}</text></g>')
    return "".join(out) + "</svg>"


def block(b):
    if isinstance(b, str):
        return f"<p>{b}</p>"
    if b[0] == "photo":
        _, src, alt, caption = b
        return f'<figure class="photo"><img src="{src}" alt="{html.escape(alt, quote=True)}" loading="lazy"><figcaption>{caption}</figcaption></figure>'
    if b[0] == "laps":
        return laps_chart(b[1], b[2] if len(b) > 2 else "")
    raise ValueError(b)


def card(place):
    """The drawing and its alt text from the place's Trip timeline card on Travel."""
    src = TRAVEL.read_text(encoding="utf-8")
    m = re.search(rf'<figure class="photo" id="place-{place}">\s*<img src="([^"]+)" alt="([^"]+)"', src)
    return m.group(1), m.group(2)


def page(post):
    shell = TRAVEL.read_text(encoding="utf-8")
    url, title, about = f"{SITE}trip-{post['id']}.html", f"{post['title']} · Amal Mehta", first_sentence(post)
    img, alt = card(post["place"])
    body = [f'    <article class="writing piece trip-post" id="{post["id"]}">',
            *([f'      <p class="when written">{span(*post["dates"])}</p>'] if post["dates"] else []),
            f'      <p class="when posted">Posted <time datetime="{post["posted"]}">{day(post["posted"])}</time></p>',
            f'      <figure class="photo trip-hero"><img src="{img}" alt="{alt}" width="1200" height="800">'
            + (route_overlay(post["route"]) if post.get("route") else "") + "</figure>"]
    for heading, blocks in post["parts"]:
        if heading:
            body.append(f"      <h2>{heading}</h2>")
        body += ["      " + block(b) for b in blocks]
    body += [f'      <p class="more"><a href="photos.html#trip-posts">← All trip posts</a> · <a href="photos.html#place-{post["place"]}">See it on Travel →</a></p>',
             f'      <p class="reply"><span class="thanks">Thanks for reading.</span><br><a class="email" href="https://reachouts.me/?u=amal" data-u="amal.mehta" data-d="gmail.com" data-subject="Re: {html.escape(post["title"], quote=True)}">Reply by email →</a></p>',
             "    </article>"]
    main = f'<main id="top" class="wrap page">\n    <header class="page-head">\n      <h1>{post["title"]}</h1>\n    </header>\n\n' + "\n".join(body) + "\n  </main>"
    out = re.sub(r"<title>[\s\S]*?</title>", f"<title>{html.escape(title)}</title>", shell)
    for attr, key, value in [("name", "description", about), ("property", "og:url", url), ("property", "og:type", "article"),
                             ("property", "og:title", title), ("property", "og:description", about)]:
        out = re.sub(rf'(<meta {attr}="{key}" content=")[^"]*(">)', lambda m: m.group(1) + html.escape(value, quote=True) + m.group(2), out)
    out = re.sub(r'(<link rel="canonical" href=")[^"]*(">)', rf"\g<1>{url}\g<2>", out)
    own = f"images/og-trip-{post['id']}.png"
    og, og_alt = (f"{SITE}{own}", f"{post['title']}: a trip post by Amal Mehta") if (ROOT / own).is_file() \
        else (f"{SITE}images/og-default.png", "Amal Mehta: research engineer in RL and robotics")
    out = re.sub(r'(<meta property="og:image" content=")[^"]*(">)', rf"\g<1>{og}\g<2>", out)
    for key in ('property="og:image:alt"', 'name="twitter:image:alt"'):
        out = re.sub(rf'(<meta {key} content=")[^"]*(">)', lambda m: m.group(1) + html.escape(og_alt, quote=True) + m.group(2), out)
    # Only the scripts a post uses
    scripts = "".join(f'  <script src="{s}" defer></script>\n' for s in ("email.js", "nav.js", "develop.js", "reading.js", "trip.js", "reply.js", "line-link.js", "zoom.js"))
    out = re.sub(r'(  <script src="email\.js" defer></script>\n)(  <script src="[^"]+" defer></script>\n)*', scripts, out, count=1)
    return re.sub(r'<main id="top" class="wrap page photos-page">[\s\S]*?</main>', lambda m: main, out)


def entry(post, lazy=""):  # the first two drawings load right away, the rest as you reach them
    href = f"trip-{post['id']}.html"
    img, alt = card(post["place"])
    return "\n".join([f'        <article class="trip-entry">',
                      f'          <img class="trip-draw" src="{img}" alt="{alt}"{lazy} width="1200" height="800">',
                      "          <div>",
                      f'          <h3><a href="{href}">{post["title"]}</a></h3>',
                      *([f'          <p class="when written">{span(*post["dates"])}</p>'] if post["dates"] else []),
                      f"          <p>{html.escape(first_sentence(post))}</p>",
                      f'          <p class="more"><a href="{href}">Read →</a></p>',
                      "          </div>",
                      "        </article>"])


def main():
    posts = sorted(POSTS, key=lambda p: p["dates"][0] if p["dates"] else "", reverse=True)  # undated trips last
    for post in posts:
        (ROOT / f"trip-{post['id']}.html").write_text(page(post), encoding="utf-8")
        print(f"wrote trip-{post['id']}.html")
    src = TRAVEL.read_text(encoding="utf-8")
    section = (f'    {START}\n    <section class="trip-posts" id="trip-posts">\n      <h2 class="section-title">Trip posts</h2>\n'
               f'      <div class="trip-list">\n' + "\n".join(entry(p, ' loading="lazy"' if i > 1 else "") for i, p in enumerate(posts)) + f"\n      </div>\n    </section>\n    {END}")
    if START in src:
        src = re.sub(re.escape(START) + r"[\s\S]*?" + re.escape(END), lambda m: section.strip(), src)
    else:  # first run: right under the map
        src = src.replace("    <!-- map:end -->\n", "    <!-- map:end -->\n\n" + section + "\n", 1)
    for post in posts:  # each post's timeline card links to it
        link = f' <a class="trip-read" href="trip-{post["id"]}.html">Read the post →</a>'
        pat = re.compile(rf'(<figure class="photo" id="place-{post["place"]}">[\s\S]*?<figcaption>[\s\S]*?)( <a class="trip-read" href="[^"]*">Read the post →</a>)?(</figcaption>)')
        src = pat.sub(lambda m: m.group(1) + link + m.group(3), src, count=1)
    TRAVEL.write_text(src, encoding="utf-8")
    print("updated photos.html")


if __name__ == "__main__":
    main()
