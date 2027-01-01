# Archived: scripts

Small moving things taken off the site on 2026-12-24, when it was made calmer. GitHub Pages doesn't publish folders
that start with `_`. To bring one back, move its file to the site root, put its `<script src="…" defer></script>`
back in the page's head, and copy its rules from `retired-2026-12-24.css` into `styles.css`.

- `chaos.js`, `chaos-scenes.js`: the profile's opening ink drawing (index.html, in the head, without `defer`)
- `enso.js`: the closing ink circle above "Take care." (index.html)
- `labsign.js`, `beaker.js`: the lab's CLOSED/OPEN sign and bubbling beaker (lab.html)
- `boat.js`: paper boats on Ideas I won't get to (thinking.html)
- `stamps.js`: the passport stamps on Places I've been (photos.html)
- `eq.js`: the dancing equalizer bars on Favorite artists (interests.html)
- `opento.js`: the Open to icons playing (index.html; the old cards are in `../saved-for-later/index.html.md`)
- `updated.js`: "updated 5 min. ago" and the news dot in the header (every page)
- `header-sky.js`: the sun or moon on the header's line and the shooting star (was part of nav.js)
- `late-note.js`: "Have a good morning." under "Take care." (was part of oasis.js)

Everything that used to draw, write or count itself in on arrival is still on the site, switched off by one line in
`paper.js`: `window.arrivals = false`.

`math.js` (moved the same day): the first Math I love animations, replaced by `math3d.js`; no page loaded it anymore.

`media.js` (moved 2026-12-31): looping clips that loaded only near the screen; no page had loaded it for weeks.

Moved 2026-12-31:
- `rotate.js`: the Belief card in North star turning through current beliefs (index.html)
- `nova.js`: the supernova behind the star by North star (index.html, listed in eggs.js as `[".nova-egg", "nova"]`)
- `reply.js`: the paper plane beside "Reply by email →", and "Thanks for reading." writing itself in (pieces and trip posts)

Their tests, and My art's:

```python
    def test_supernova_is_wired(self):
        # The star by North star is a hidden button until eggs.js shows it; nova.js loads on the first click.
        html = INDEX.read_text(encoding="utf-8")
        self.assertRegex(html, r'<h2 class="section-title"><button type="button" class="nova-egg" data-script="nova.js" aria-label="[^"]+" hidden></button>North star</h2>')
        self.assertNotIn('<script src="nova.js"', html)
        self.assertIn('[".nova-egg", "nova"]', (ROOT / "eggs.js").read_text(encoding="utf-8"))
        self.assertIn("openEgg ||= {}).nova =", (ROOT / "nova.js").read_text(encoding="utf-8"))

class ArtSectionTest(unittest.TestCase):
    def test_hidden_until_first_piece(self):
        # Live interests' "My art" shows only once it has a piece.
        html = re.sub(r"<!--.*?-->", "", (ROOT / "interests.html").read_text(encoding="utf-8"), flags=re.S)
        section = html[html.index('<section class="art"'):]
        section = section[:section.index("</section>")]
        has_pieces = 'class="photo"' in section
        hidden = re.match(r'<section class="art"[^>]*\bhidden\b', section) is not None
        self.assertEqual(hidden, not has_pieces)

    def test_rotating_belief_lines_are_current_beliefs(self):
        from html import unescape
        import json
        # The North star's Belief card (rotate.js) only says what Values says I believe now.
        html = INDEX.read_text(encoding="utf-8")
        self.assertIn('<script src="rotate.js" defer></script>', html)
        lines = json.loads(unescape(re.search(r'<p class="ns-text" data-lines="([^"]+)">', html).group(1)))
        self.assertGreater(len(lines), 1)
        values = re.sub(r"<!--.*?-->", "", (ROOT / "values.html").read_text(encoding="utf-8"), flags=re.S)
        values = values[values.index("What I believe currently"):]
        values = values[:values.index("</ul>")]
        for line in lines:
            self.assertIn(line, unescape(values))
```

Also moved 2026-12-31:
- `rewind.js`, `rewind.json`, `make-rewind.py`: Rewind, the slider over past beliefs, predictions and projects (changes.html)
- `sidebets.js`: Agree and Disagree beside each of My predictions (values.html; listen.js skipped `.side-bet`)
- `countup.js`, `develop.js`, `fadein.js`, `joys.js`, `rail.js`, `sketch.js`, `spine.js`, `steps.js`, `thread.js`, `timeline.js`, `trip.js`: arrival animations, off since 2026-12-24 (`window.arrivals` in paper.js). Their styles are in `_archive/saved-for-later/styles.css.md`. To bring one back, load it again; `window.arrivals` left paper.js on 2027-01-01, so also take out its check.

Also moved 2027-01-01:
- `readlater.js`: Read later, saving a page to a list in the footer. Saved pages were also kept whole for offline reading by `kindly.js` and `sw.js`; that part is in the git history before this date.
- `tongue.js`: Read in your language, translating a page in place where the browser has a translator
- `uses.js`: wrote in the Paid column of What each project cost (colophon.html)
- `somewhere.js`: Somewhere new, a link on the Colophon to a deep dive or piece picked at random (nav.js loaded it where `.col-more` exists)
- `redline.js`: Redline, a page's own layout marked up in red (craft.js loaded it on the R key)
- `localtime-full.js`: the Colophon clock with its sun, moon phase, cloud, rain, sunset, solstice and New Year notes, bell and firework. `localtime.js` is now the plain line.
- `related.js`: the line of years above Related work in the deep dives, a dot for each cited paper
- `fork.js`, `someday.js`, `care.js`: small drawings beside one line each: the forking path in How I decide (its `<li>` had `data-fork`), the peak after "Climbing it, someday." on Travel, and the heart after "Lead with love." on What I live by
- `arrivals-2027-01-01.patch`: everything else the arrival animations left in 24 scripts and styles.css, off since 2026-12-24, with the styles for the four scripts above and for class names no page used. Read the lines starting with `-`.
- `years.js`: the years strip above Research & work on the profile, a bar for each role and a dot for each paper or report
- `papers.js`: the line of years above Papers that shaped me on Interests, a dot for each paper
- `gentle-full.js`: `gentle.js` with the season's branch beside each page's title and the constellation over the footer's ridge after sunset. `gentle.js` now only covers pictures still loading.
- `year-charts-2027-01-01.patch`: the styles those three used. Read the lines starting with `-`.
- `globe.js`, `globe.json`: "Fold into a globe" on Travel, which bent the map round a sphere you could spin. `make-globe.py` is the part of tools/make-map.py that wrote `globe.json`.
- `ink.js`: the pen line down the profile's left margin on wide screens, looping past each section title
- `globe-and-pen-line-2027-01-01.patch`: the styles and the test those used. Read the lines starting with `-`.
- `ticking.js`: "open 43 days" under each question on Things I'm thinking about, and "new since your last visit" beside a newer one
- `give.js`: buttons, chips and cards shrank a little under a press and eased back
- `day-counts-and-press-2027-01-01.patch`: the styles and lines those two used. Read the lines starting with `-`.
