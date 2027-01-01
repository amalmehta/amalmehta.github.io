# Saved for later: changes.html

Words, sections and old versions cut from `changes.html`, newest run last. Each entry gives the nearest `id` before it,
the text just before it on the page, and the comment as it was. To bring one back, paste it in at that spot and
remove the comment marks. Moved here by `tools/archive-comments.py`.

## Moved 2026-12-20

### Near #day-2026-12-13 (was line 284)

After: “…ive by · Uses · Colophon · How this site is built · RSS Written and directed by Amal Mehta”

```html
<!-- Saved for later, two credits: Drawings / tools/draw-places.py and Tested / on every push -->
```

### Near #day-2026-12-13 (was line 284)

After: “…ive by · Uses · Colophon · How this site is built · RSS Written and directed by Amal Mehta”

```html
<!-- Saved for later, the sign-off before the credits: <p class="signoff">Thanks for stopping by.</p> -->
```

### Near #day-2026-12-13 (was line 286)

After: “…ive by · Uses · Colophon · How this site is built · RSS Written and directed by Amal Mehta”

```html
<!-- Saved for later, the footer notes: <p class="footer-note">No trackers, no cookies.</p> <p class="footer-note">Plain HTML and CSS, tested on every push. <a href="https://github.com/amalmehta/PortfolioWebsite">Source on GitHub</a>.</p> -->
```

## Moved 2026-12-22

### Near #day-2026-12-16 (was line 215)

After: “…he lab · What I try to live by · Uses · Colophon · How this site is built · RSS Take care.”

```html
<!-- Saved for later, cut 2026-12-22: <dl class="credits" aria-label="Credits"><div><dt>Written and directed by</dt><dd>Amal Mehta</dd></div></dl> -->
```

## Moved 2026-12-22

### Near #top (was line 60)

After: “…Dec 2026 Profile Projects Interests Writings The lab Resume PDF What changed Newest first.”

```html
<!-- Saved for later, the old line under the title: This site keeps changing. Here’s what changed lately, newest first, in the words of each change. -->
```

## Cut 2026-12-31: Rewind, at the top of What changed

`rewind.js`, `make-rewind.py` and `rewind.json` are in `../scripts/`, the styles in `styles.css.md`. `make-changes.py` ran `make-rewind.py` near its end.

```html
    <section class="rewind" id="rewind" hidden><!-- rewind.js; the days come from tools/make-rewind.py -->
      <h2>Rewind</h2>
      <p>My beliefs, my predictions and the projects still here, as this site listed them since October 2026.</p>
      <label><output></output><input type="range" min="0" max="1" value="1" step="1" aria-label="Day"></label>
      <p class="rewind-ends" aria-hidden="true"></p>
      <div class="rewind-lists"></div>
    </section>
```

Its test:

```python
    def test_rewind_ends_on_what_the_pages_say_now(self):
        # Its last day must match Values and the Profile; if not, run python3 tools/make-rewind.py. A project that has
        # left the site, or was never public, stays out of it.
        import importlib.util, json
        spec = importlib.util.spec_from_file_location("make_rewind", ROOT / "tools/make-rewind.py")
        tool = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(tool)
        d = json.loads((ROOT / "rewind.json").read_text(encoding="utf-8"))
        now = {(k, t) for k, t, _ in tool.listed(*((ROOT / f).read_text(encoding="utf-8") for f in ("values.html", "index.html")))}
        last = len(d["days"]) - 1
        self.assertEqual({(i["kind"], i["text"]) for i in d["items"] if last in i["on"]}, now)
        self.assertEqual(d["days"], sorted(set(d["days"])))
        for i in d["items"]:
            if i["kind"] == "project":
                self.assertIn((i["kind"], i["text"]), now, "projects are only the ones still here")
            else:
                self.assertEqual(i["now"], (i["kind"], i["text"]) in now, i["text"])
```
