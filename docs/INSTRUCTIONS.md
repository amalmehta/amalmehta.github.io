# Instructions

Back to the [README](../README.md) · [System design](SYSTEM-DESIGN.md) · [File structure](FILE-STRUCTURE.md)

## Preview locally

No build step. Serve the folder and open it:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>. Opening `index.html` directly also works.

## Run the tests

From the repo root, with no installs:

```bash
python3 -m unittest discover tests
```

Nothing is skipped; the resume's page count is read with the standard library. Run the tests before pushing. GitHub also runs them on every pull request and push to `main` (`.github/workflows/tests.yml`), and shows the result on the PR; `main` only accepts a merge once they pass. A second workflow checks every external link each Monday, and that the Skills list's and Live interests' "updated" dates, and the newest thought on Things I'm thinking about, are under six months old (or run them yourself: `python3 tools/check-links.py`, `python3 tools/check-staleness.py`; it also flags a past trip under Travel's Places I'm going), and Dependabot opens a PR when a workflow's actions need updating.

## Edit content

The profile lives in `index.html`; the other pages each have their own file:

- **Intro**: the `<section class="hero">` block at the top.
- **Featured projects**: the `<section id="featured">` block right after the North star: three or four `<article class="project" id="short-name">` cards for the most vetted research, work with real evaluation (seeds, baselines, held-out data), a written-up result and public code. Each card has a large AVIF image (960 px plus a `--large` copy, see Screenshots), a heading, a one-sentence hook, a line of tags for its stack, and its links: the code on GitHub (`… on GitHub →`), and a `Live demo …` on amalmehta.com where one exists. The image links to the demo, or to the code without one. Every project, role and writeup has an `id`, so it can be linked to as `index.html#short-name`. The structured data in the page's head lists the Featured cards; when a card changes, update it to match (the tests check both).
- **Apps you can use**: the `<section id="apps">` block right after Featured, one `<li class="app" id="short-name">` per Mac app: a 128 px WebP icon in `images/apps/` (shown at 64 px), its name, one line, the macOS it needs, and either `Coming soon · free` or a `Download for Mac · free` link to `https://github.com/amalmehta/<repo>/releases/latest/download/<App>.zip` beside a `Code →` link to the public repo. One first-open note under the list covers every app (they aren't notarized yet, so macOS needs a right-click → Open, or Open Anyway in Privacy & Security, the first time). The apps are free; each keeps its licence code switched off (RamClean: `ProductConfig.isFree`; Messaging Graph: `FREE` in `app/product.py`) for a paid Pro version later. To ship a new version: build the app, zip it with `ditto -c -k --sequesterRsrc --keepParent <App>.app <App>.zip`, and attach the zip to a new GitHub release in its repo; the site's link always points at the latest. The tests check every download link has its code link, that the note is there, and that no price shows.
- **More projects**: the `<section id="more-projects">` block after Research & work, one `<li class="mini" id="short-name">` per supporting build with public code: a heading, one sentence and its links (Demo, Code). Only vetted, checkable work goes on the profile: the tests fail if a Featured card or a More projects line has no public GitHub link, or is marked private. Projects taken off the profile stay on GitHub, and git history keeps their old entries if one should come back.
- **Research & work**: one `<article class="role">` per role, shown in full with no More toggle; so is every other profile section (Earlier research and education, Publications & reports, Apps you can use, Outside work).
- **Selected writeups**: the `<section id="writeups">` block after More projects, laid out like Research & work. Each entry links its report in `papers/`; the link text gives the file's size (e.g. "Report (PDF, 445 KB)"; the tests check it matches the file). Give each PDF a real title, since browsers show it in the tab; the tests check every one has one. To set it (and the authors) while shrinking: put `[ /Title (The title) /Author (Names) /DOCINFO pdfmark` in `info.ps` and add it after the input in the command below. To shrink a large PDF without visible loss: `gs -q -dNOPAUSE -dBATCH -dSAFER -sDEVICE=pdfwrite -dPDFSETTINGS=/ebook -sOutputFile=small.pdf big.pdf`.
- **Folded reports**: in that section, Reports and drafts and Class reports are `<details class="pub-group fold">`, each with one line that counts what's inside. Update the line when you add one. A link to an entry opens its group.
- **Skills**: the `<section id="skills">` block after Selected writeups, the most current list of skills, one row per group. Add a skill as a `<span class="chip">` in its row and update the date in the "updated" line. The resume's Technical Skills must stay a subset: the tests fail if a resume skill is missing here.
- **Musings**: the `<section id="musings">` block after Skills, hidden until its first note: when you add one, delete `hidden` from the section and put `<a href="#musings">Musings</a>` back in the header (`index.html#musings` on the other pages). It has three groups: Adventure, Life and Discovery. To add a note, copy the commented-out `<article class="musing">` template inside its group, fill in the date, title and a few sentences, and put it above older notes. Delete the "First notes coming soon." line under the heading once the first note is in.
- **Things I'm thinking about**: its own page, `thinking.html`, linked from the Interests page and the footer. To add a thought, copy the commented-out `<li class="thought">` template, give it a short `id`, fill in the question, a few sentences and the date, and put it above older ones (they number themselves). Entry dates stay in the code; the page shows one "Updated" month under the intro, which the tests check matches the newest thought. Then run `python3 tools/make-feed.py` to rebuild `feed.xml`, the page's RSS feed (the tests fail if it's out of date). Delete "First thought coming soon." once the first one is in.
- **Writings**: `writings.html` lists the pieces, newest first: each entry has the title, its dates, the piece's first sentence and "Read →". Each piece has its own page, `writing-<id>.html`, with its own title, description and link preview (`images/og-writing-<id>.png`, captured like the others; a piece without one shows `og-default.png`), and it ends with a "Reply by email →" link whose subject is "Re: <the piece>" (`email.js` fills in the address). The profile's third chip, "Latest writing: …", names the newest piece. `write/pieces.js` builds the piece pages, the list entries and the chip, and the private editor (`/write/`) uses it to publish all of them plus `feed.xml` in one commit; the tests check every page, entry and the chip are exactly what it builds, so to change how a piece looks, change `write/pieces.js` and rebuild the pages with it (`node` and `readPiece`/`piecePage`). To add a piece by hand, write its page from an existing one, add its entry with `listEntry`, update the chip, then run `python3 tools/make-feed.py` and `python3 tools/make-sitemap.py`. Feed items link to the piece pages; their `guid` stays `writings.html#<id>` so readers don't see them twice.
- **New work in the feed**: a new Featured card, More projects entry or paper in Publications & reports goes into `feed.xml` when its tag carries `data-added="YYYY-MM-DD"` (the day it went up), e.g. `<li class="mini" id="x" data-added="2026-12-14">`. Then run `python3 tools/make-feed.py`. `write/feed.js` builds the same feed in the editor; change both together.
- **Travel**: its own page, `photos.html`, linked from the Interests page and the footer ("Travel"). A world map comes first, with a pin for every place I'm going, would like to go or have been, and the countries I've been to tinted: edit `PINS` (and `BEEN_COUNTRIES`) in `tools/make-map.py`, then run `python3 tools/make-map.py`, which rewrites the map in `photos.html` (the tests fail if it's out of date, or if a trip or wishlist card has no pin; each card's `id` is `place-` plus its drawing's file name). Places I'm going comes next (upcoming trips, soonest first: copy its commented-out template with the place, what for and the first and last day), then Places I'd like to go, then a Photos section. The weekly staleness check flags a trip once its last day has passed, so it can move to Photos. The "Planning trips" tile on Live interests names the next one (`<span class="next-trip">Next: Chamonix in January.</span>`); the tests check it matches a trip in Places I'm going. See [Add a photo](#add-a-photo). A skier on the Hokkaido drawing in Places I'd like to go is a hidden button that opens Pong (`pong.js`).
- **What I try to live by**: its own page, `values.html`, linked as a muted "What I try to live by" at the end of the profile footer. Each section (Values, Beliefs, Ways I want to lead my life, Inspiration, Things I care about) has a commented-out template to copy. Beliefs has two tabs (`beliefs.js`): What I believe currently, and Let go, an archive of what you used to believe and what changed your mind. When you stop believing something, move its line from the first list to the second. Each tab has its own link: `values.html#beliefs-current` and `values.html#beliefs-outdated`. Beliefs saved for later sit in a comment under the current list; move a line out of the comment to show it. Ways I want to lead my life, Inspiration and Things I care about say "Coming soon." until their first entry: delete that line once you add one (the tests check the two stay in step). Empty sections stay hidden (the Let go beliefs tab, Things I care about, Media I love, and Travel's Photos): when you add the first entry, delete its "Coming soon." line and the section's `hidden` (a comment above each says what else to switch back); the tests check each is hidden exactly while it's empty.
- **Live interests**: **Papers that shaped me** folds by group: each group is a `<details class="paper-fold fold">` whose line counts its papers, so update the count when you add one. its own page, `interests.html`, linked in the header of every page as "Interests". Only current interests belong here: remove an entry when it stops being one, and bump the "Updated" date under the intro when you review it. A **Books** section sits below Hobbies, with three lists: Reading now, Read and Want to read. Edit `books.json` (newest first in each list; only `title` and `author` are required), then run `python3 tools/make-books.py`, which rewrites the section in `interests.html`. Reading books take `started` (`YYYY-MM`) and an optional `note`; read books take `finished`, `stars` (0–5, halves allowed, e.g. `4.5`) and a `review`; want-to-read books take an optional `why`. To take a book off the page, move it to `saved_for_later` in `books.json` with `"was"` (its old list) and `"saved"` (the date); that list is never shown. Any book can take `cover` (0–7) to change its drawn cover's colour. To move a book from Reading to Read, move its entry to the other list and swap `started`/`note` for `finished`/`stars`/`review`. Empty lists aren't shown, and the section stays hidden until the first book is in. The script refuses a bad date, rating or field, and the tests fail if the page no longer matches `books.json`. A **Media I love** section sits below Curious about: copy its commented-out `<li class="inspo-item">` line for each film, show, book, game, album or podcast (title, kind, one line on why), and delete "Coming soon." once the first one is in (the tests check the two stay in step). A **My art** section waits hidden below Curious about: put images in `images/art/` as WebP, copy the commented-out `<figure class="photo">` template, and delete `hidden` from the section once the first piece is in (the tests check the two stay in step). It ends with links to Things I'm thinking about (Ideas) and the Travel page. Hobbies and Curious about are tiles: copy the commented-out `<li class="tile">` template (the icon is any 24×24 line drawing, optional). To make a tile link somewhere, wrap its title as `<a class="tile-link" href="…">`; the whole tile becomes clickable and gets an arrow. `tiles.js` plays each icon's motion once on scroll-in and on tap.

The tab icon is `favicon.svg`, with `images/favicon-32.png` as a fallback for browsers that don't show SVG icons; redraw both if the colours change. Colours, fonts and spacing are in `styles.css`. The fonts are self-hosted: the `@font-face` rules at the top of `styles.css` point at `fonts/`, and each page preloads the two Latin files. The colour values at the top (`:root`) have a second set under `prefers-color-scheme: dark` for dark mode. If you change `--bg` in either set, change the matching `theme-color` tag at the top of each page too (phones colour their browser bar from it; the tests check they match).

After editing a page, and before committing, run `python3 tools/make-search.py` (it rebuilds `search.json`, what the site search looks through; the tests check it's current) and `python3 tools/make-sitemap.py`: it rewrites `sitemap.xml` with the date each public page last changed, so search engines know what to recrawl. Adding or removing a page, or a page's `noindex`, needs it too (the tests check the list).

## Screenshots

Project screenshots live in `images/` as JPEG about 1400 px wide. The cards show a 960 px WebP copy, built from the JPEG:

```bash
sips -s format jpeg -s formatOptions 80 --resampleWidth 1400 shot.png --out images/name.jpg
tools/make-images.sh images/name.jpg
```

Then point the card's `<img>` at `images/name-960.webp` and set its `width`/`height` to that file's size (the tests check they match). For a Featured card, run `tools/make-images.sh --large images/name.jpg` too: it also writes `name-1600.avif`/`.webp` (or the JPEG's own width, if narrower; it never upscales), which goes in the card's `srcset` beside the 960 px copy. `make-images.sh` needs `brew install libavif webp`.

## Link previews

The profile and the three Featured deep dives are drawn by `python3 tools/draw-previews.py` (the intro as the page has it, the portrait, and each project’s card figure from `tools/draw-cards.py`): run it when any of those change. The rest are captured by hand, as below.

Each public page has its own 1200×630 preview image: `images/og.png` (profile), `og-interests.png`, `og-travel.png`, `og-thinking.png`, `og-values.png`, `og-uses.png` and `og-trip-vegas-death-valley.png`. Pages without their own (`writings.html`, `404.html`) use `og-default.png`: the name in Newsreader, a one-line tagline, the light background with the intro's blue and terracotta wash; to change it, rebuild that card as a 1200×630 HTML page with the site fonts and capture it the same way. Every published page needs a description, canonical link, `og:title`, `og:description`, `og:image`, `og:url`, `og:type` and `twitter:card`; the tests check them. When the top of a page changes, recapture its image: serve a copy of the site whose `styles.css` has its dark-mode block switched off and whose page hides `.site-header` (and `.footer` on a short page, so the email address isn't in the image), then screenshot it with headless Chrome (`--headless=new --blink-settings=preferredColorScheme=1 --window-size=1200,630 --screenshot=…`; the `preferredColorScheme=1` forces light mode, since headless Chrome otherwise follows the Mac's appearance). The simplest way: copy the site to a scratch folder, add a stylesheet after `styles.css` on each page with `.site-header, .skip, .footer, .anchor { display: none !important; } .contact li:has(.email) { display: none !important; } *, *::before, *::after { animation: none !important; transition: none !important; }`, serve the copy with `python3 -m http.server` (so the fonts load) and capture each page in light mode. What I try to live by's preview shows its title and intro above the Inspiration cards rather than the Values list, so its copy also hides every other section (`main > *:not(.page-head):not(.inspo-group), main > .inspo-group:not(:has(.inspo-card)) { display: none !important; }`). Then update each page's `og:image:alt` and `twitter:image:alt` (the tests check they match). With animations off, three things would capture blank, so the copy also needs them: strip the pages' `<script>` tags (the site shows everything plainly without JavaScript, including the Now chip and the portrait), and add `.page-head h1 { -webkit-mask: none !important; mask: none !important; }` (the deep-dive titles ink in through a mask). Headless Chrome also needs `--virtual-time-budget=8000` so the fonts load first.

## Deep dives

Each Featured project has its own page, `project-<slug>.html` (rewarding, bci, post-training, drone), linked as "Deep dive →" first on its card. They're built by `tools/make-case-studies.py` from the content in that file: the question, setup, a numbered "How it works" flow, four headline numbers, the key figure (`images/case/<slug>.avif`/`.webp`, made from the project repo's own figure), what didn't work and what's next. Every number comes from the project's repo (results files, paper, write-up); change it there first, then in the script, and run `python3 tools/make-case-studies.py`. Each page has its own link preview, `images/og-project-<slug>.png`, captured like the others.

Longer results, such as an extra experiment with its own heading, go in `tools/deep-more/<slug>.htm` as plain HTML; the script puts them after the key figure (before it for Rewarding). Don't edit a `project-*.html` page directly: the tests fail when a page isn't exactly what the script builds.

The technical parts of a deep dive (In math, The code that matters, and the folds under Results: every number by seed, the settings, Rewarding’s 50 predictions) come from `tools/deep_extras.py`. The math is written there; the numbers, code lines and settings are in `tools/deep-data.json`, which `python3 tools/make-deep-data.py` reads out of the project repos in the folder above this one. After new runs, or new code pushed to a repo, update that repo’s commit in `REPOS`, run it, then run `tools/make-case-studies.py`.

Every deep dive shows "Updated <month year>" under its year line, from its `"updated": "YYYY-MM"` in `tools/make-case-studies.py`: set it when you change a page in substance. A deep dive without a Related work section can list the papers it rests on under `"built_on"`; it shows as Built on, after What's next. Distributed Training (`project-distributed-training.html`) and Path Finder (`project-path-finder.html`, written from the public repo only) have one too, each linked from its More projects entry. Each deep dive's head carries structured data for search engines (`ld()` in the generator: a TechArticle with the author, the `updated` month and the GitHub repo it is about); each Writings piece carries a BlogPosting with its posted and updated dates, built by `piecePage` in `write/pieces.js`.

Reduce motion: every effect has its own `prefers-reduced-motion` rule, and the last rule in `styles.css` is a backstop that makes anything still moving jump to its end. The canvas worlds and Pong start only on a click and have Pause.

## Ask the site

A question in the search box (⌘K) gets an **Ask the site** row, which shows the passages most likely to answer it, word for word. The passages are in `ask.json`, built by `tools/make-ask.py` (`tools/make-search.py` runs it too). `ask-engine.js` does the matching, with a small model in `ask-model.bin`; nothing a visitor types is sent anywhere. If people call a section by a word the page doesn't use ("music" for Favorite artists), add it to `ALSO` in `tools/make-ask.py`. The tests ask the questions in `tools/data/ask-check.txt` and fail if it gets worse; add to them freely. To change the model, see `tools/make-ask-model.py`. Its license is in `ask-model-license.txt`.

## Parts to try

- **Fly it yourself** (Drone Autonomy, `fly.js`): the project's simulator, its tuned classic controller and its learned correction, running in the browser. The network is in `fly-policy.json`; `tools/data/fly-check.json` holds flights from the Python simulator, and the tests fly them again in `fly.js`. To remake both, run `../drone_autonomy/.venv/bin/python3 tools/make-fly-data.py`; to check by hand, `node tools/check-fly.js`. The Mars button changes the gravity, thins the air and slows the dot; `node tools/check-mars.js` flies the 32 test drones there and prints the numbers in the note.
- **The ship that lies** (`ship.html`, `ship.js`): a short story you play, linked from Your turn to audit. The repairs in `ship-data.json` come from three real runs; to remake them, run `../long_term_horizon_planning/.venv/bin/python3 tools/make-ship-data.py`. All the story's words are in `ship.html` and `ship.js`. `node tools/check-ship.js` plays it 4,000 times and shows how each way of checking ends.
- **Your turn to audit** (Rewarding, `audit.js`): 120 real repairs from step 500 of the pilot, in `audit-data.json`. To remake them, run `../long_term_horizon_planning/.venv/bin/python3 tools/make-audit-data.py`; it stops if the run differs from that study's own results file.
- **The globe** (Travel, `globe.js`): the map folds into a globe when it's pressed, using the same pins and routes, so a new pin needs nothing more. `tools/make-map.py` also writes `globe.json`, the coastlines it uses. `START` in `globe.js` is where it faces first (longitude, latitude).
- **Data for AI agents** (`llms.txt`, `data/papers.json`, `data/results.json`, `data/predictions.json`): built by `tools/make-data.py` from the profile, the deep dives and Values, so there is nothing to edit by hand. `tools/make-search.py` runs it. The guide's own words are in `guide()` in that file.
- **Rewind** (What changed, `rewind.js`): the beliefs, predictions and projects on each day they changed. `tools/make-rewind.py` reads them from the git history into `rewind.json`; `make-changes.py` runs it. Beliefs and predictions since taken down come back marked as such; projects show only if they're still on the site, by name. To keep a belief or prediction out of it for good, leave its text out in `build()`. If one is only reworded, add the old words to `REWORDED`.
- **Round 2, as it runs** (The lab, `lab-live.js`): the real-model experiment's answers so far. `python3 tools/lab-live.py` reads them from `../long_term_horizon_planning` and writes `lab-live.json`, the copy that ships with the site. To keep the page live, put a gist's ID in `data-gist` in `lab.html` and leave `python3 tools/lab-live.py --watch GIST_ID` running; it sends new counts at most every ten minutes and stops when all seven runs finish. With no gist, or if it can't be reached, the page shows the shipped copy and how old it is.
- **Train it yourself** (Rewarding, `train.js`): the study's own training, run from scratch in a visitor's browser, in a worker. `node tools/check-train.js` repeats three steps of the Python, saved in `tools/data/train-check.json`, and the tests run it; add `--full` to train a network under every kind of checking. To remake the saved steps, run `../long_term_horizon_planning/.venv/bin/python3 tools/make-train-check.py`. It starts the second stage with a fresh optimizer, as the study does since its correction (see that repo's docs/INSTRUCTIONS.md).
- **The cheater and the checker** (Rewarding, `duel.js`): a second network picks which repairs get checked and learns from the ones it picked, live in the browser. The training is in `train.js`; `tools/check-train.js` holds the checker to the study's `experiments/checker.py` too. The faint lines are the study's E54, 12 runs of each setup, from `tools/make-deep-data.py`.
- **How late is too late?** (Rewarding, `late.js`): the study's E55 as a map, 12 runs a square, from `tools/make-deep-data.py`. Pressing a square runs it in `train.js`'s worker. The blue line is where checking stops the cheating in at least 10 of 12 runs.
- **Side studies in Results** (Rewarding): written in `tools/deep-more/rewarding.htm`, one `<h3>` each. The page folds each to its name and one line, from `more_folds` in `tools/make-case-studies.py`. A new study needs a line there too.
- **The checking lab** (Rewarding, `lab-tabs.js`): the six experiments on checking, one tab each, listed in `plays()` in `tools/deep_extras.py`. Each keeps its own id, so old links open the right tab. Add a new one there as another tab, not as a new part of the page.
- **When the checks are wrong** (Rewarding, `wrong.js`): the study's E56, 12 runs a setting, from `tools/make-deep-data.py`. Every slider stop is a setting that was run. Run this one trains it in `train.js`'s worker, where `mistakes` makes the hidden check miss, accuse or never see one trick.
- **Two checkers, two blind spots** (Rewarding, the second half of `wrong.js`): the study's E57, 12 runs a setting. Both parts share one `bench` in `wrong.js`. In `train.js`, `pair` gives each checker its own network, blind spot and share of the checks, and `shared` lets both learn from everyone's.
- **How much checking is enough?** (Rewarding, `dial.js`): the logged runs at each audit rate, and at 10% chosen, from `tools/make-deep-data.py`; the page builder puts them in the page. Every stop is a real setting and a real check, with nothing filled in between.
- **Hear it learn to cheat** (Rewarding, `hear.js`): the two curves come from `tools/make-deep-data.py`, and the page builder draws them.
- **Your hand, decoded** (BCI Projects, `hand.js`): a simulation, run in the browser. It can be drawn with a mouse, a finger or the arrow keys, or a line picked ready-made.
- **The ice, sand and honey** (Thinking, `feel.js`).
- **Agree or Disagree** (Values, `sidebets.js`): a visitor's answers stay in their own browser. To mark a prediction in October 2027, add `data-result="right"` or `data-result="wrong"` to its line in `values.html`, next to `data-bet`. Anyone who took a side then sees both calls. Never change a `data-bet` name, or their answer is lost.

## For everyone

- **Describe** (`describe.js`): a deep dive figure's words are in `WORDS` in `tools/deep_extras.py`, by image name. When a figure changes, look at the new one and rewrite its words, then run `tools/make-case-studies.py`.
- **Footer switches** (`ease.js`, put on early by `paper.js`): Still the page, Larger text, Easier reading, Stronger contrast, Describe buttons.
- **Listen** (`listen.js`): deep dives, writings, trip posts, Thinking and Values. It uses the best voice kept on the visitor's device.
- **Read in your language** (`tongue.js`): offered only where the browser has its own translator (Chrome on a computer) and isn't set to English. The page is translated on the visitor's device. To see it, set Chrome's first language to another one.
- **Touch** (`swipe.js`, `give.js`): swipe trip photos, pull the photo viewer or search down to close; buttons give a little under a press.

## The living hero

`hero.js` draws a faint five-pass ridge along the bottom of the profile's intro, with a few dots learning to cross it by the cross-entropy method: each dot is a plan of how hard to push on each stretch, and each round the best plans seed the next. The physics was tuned offline so crossing takes about 40–70 rounds; once most dots cross three rounds running, they rest across the ridge and it stops for good. It pauses off screen, and reduced motion shows only the ridge.

## Visits

Every public page counts its visits with GoatCounter, cookieless, through `visits.js`; see them over time at https://amalmehta.goatcounter.com (sign in with your GoatCounter account). Visits from localhost and private networks aren't counted, and neither are browsers that send Do Not Track. To stop counting your own visits, open https://amalmehta.com/#toggle-goatcounter once in each browser you use (it asks to confirm), or add your IP under Settings › Tracking › Ignore IPs. A new page needs `<script src="visits.js" defer></script>` after `paper.js` and the same policy as the others (the tests check every page).

## Arrivals (off)

Since 2026-12-24 nothing draws, writes or counts itself in as a page opens or scrolls: pages show their finished drawings, lines and numbers, and those move only when someone points at or presses them. One line in `paper.js` decides it, `window.arrivals = false`; set it to `true` and every arrival comes back. A new script that wants to play on arrival should check `window.arrivals` first. The portrait and the stroke under the name still draw once as the profile opens. Small pieces taken off the same day are in `_archive/scripts/`, with how to bring each back.

The footer keeps contact, the main pages and "Reading settings" (`ease.js`). Uses, RSS, What changed and Somewhere new are under More on Colophon, with the Bay Area time and weather.

## Security policy

Every page has a content security policy (`<meta http-equiv="Content-Security-Policy">`) that lets it load and run only the site's own files, plus GoatCounter's visit counter (its script from `gc.zgo.at`, and sending to `amalmehta.goatcounter.com`): no other outside scripts, no inline scripts or styles, no `onclick` attributes. Keep scripts in their own `.js` files and styles in `styles.css`; the tests check every page. When capturing a link-preview image from a copy of a page, delete the policy from the copy first, since the capture adds an inline style.

## Email address

The address is never written into a page in full, so bots can't harvest it: each link is `<a class="email" href="https://reachouts.me/?u=amal" data-u="amal.mehta" data-d="gmail.com">amal.mehta [at] gmail.com</a>`, and `email.js` (loaded on every page) turns it into a real mailto link. The tests fail if the full address appears in any page.

## Hidden extras

Eight easter eggs, all wired up by the tests, and the footer's "There are eight secrets here." counts them (a test checks the number matches `eggs.js`):

- the skier on the Travel page's Hokkaido drawing opens Pong (`pong.js`);
- "soccer tournaments" in the profile's Outside work opens a replay inspired by Messi's 2011 solo goal at the Bernabéu (`messi.js`);
- "reinforcement learning" in the profile's intro opens two agents learning a maze, one linear and one with a ReLU (`maze.js`);
- "Building worlds" on Interests opens a generated island (`world.js`);
- "many agents" in the first question on Things I'm thinking about opens a swarm reaching a shared goal (`swarm.js`);
- the first-principles line on What I try to live by opens a branching tree (`tree.js`);
- the star icon by "North star" on the profile opens a supernova (`nova.js`);
- the ring on The Lord of the Rings tile (Interests, Movies and shows) opens a dragon breathing fire over the mountains (`dragon.js`).

`eggs.js` shows each button, swaps out the plain words, and fetches the egg's script on its first click. Without JavaScript they all stay invisible: the skier is hidden and the words are plain text. To add one, put its words in a `<span class="name-plain">` followed by a hidden `<button class="name-egg" data-script="name.js">`, add it to the list in `eggs.js`, and update the footer's count on every page.

Cards crop images to a 16:10 frame from the top left. For a wide chart that shouldn't be cropped, add `contain` to its figure: `<figure class="shot contain">`. For a wide screenshot whose useful part is on the right, add `crop-right` instead.

## Clips

Project cards show their screenshot until a real clip is recorded. To add one, save it in `assets/media/`, then swap the card's `<img>` for a clip that uses the same image as its poster:

```html
<video autoplay muted loop playsinline preload="none" poster="images/name-960.webp" width="960" height="600" aria-label="What the clip shows"><source data-src="assets/media/name.mp4" type="video/mp4"></video>
```

Also add `<script src="media.js" defer></script>` to the `<head>` (it's left off while there are no clips; the tests check the two go together). `media.js` loads each clip when it scrolls near and plays it; the poster shows instead with no JavaScript or reduced motion on. `assets/media/README.md` lists every file and what it should show. To replace one, save the new clip under the same name.

Keep each clip under 2 MB: about 5–8 seconds, 960 px wide, no audio. With [ffmpeg](https://ffmpeg.org) (`brew install ffmpeg`):

```bash
ffmpeg -i input.mov -t 8 -an -vf "scale=960:-2,fps=24" -c:v libx264 -crf 28 -preset slow -pix_fmt yuv420p -movflags +faststart assets/media/name.mp4
```

Raise `-crf` (30–32) or shorten `-t` if it's still over 2 MB. To turn a GIF into a clip, use the same command with the `.gif` as input.

The tests fail if a clip or poster is over 2 MB or a poster's size doesn't match the `width`/`height` on its `<video>`.

## Research drawings

PhysicsAI, Hybrid Robotics Lab, the Video & Image Processing Lab, the Abbasi-Asl Lab, the Berkeley Institute for Data Science and the Perlmutter Cosmology Group each show a drawing (`images/physicsai.svg`, `robot-soccer.svg`, `vip-lab.svg`, `brain-emd.svg`, `particles.svg`, `supernova.svg`), not a photo or clip. They're illustrations, not real results: the detection scores, settings, tumour outline, decomposition layers, sky and detector hits in them are made up. `tools/draw-research-art.py` draws all six; edit it and run `python3 tools/draw-research-art.py` to redraw them.

## Cuts (saved for later)

Nothing cut from a page is deleted. Wrap it in a `<!-- Saved for later, cut <date>: … -->` comment where it was, then run `python3 tools/archive-comments.py`: it moves every "Saved for later" (and "once", "Until …") comment out of the published pages into `_archive/saved-for-later/<page>.md`, with the nearest `id` and the text just before it, so visitors don't download it and View Source doesn't show it. To bring one back, paste it in at that spot and remove the comment marks. Comments inside built regions, notes for editors ("New films go here…") and the footer's secret count stay in place.

## Writing (archived)

The blog is archived in `_archive/` and not published. Follow `_archive/README.md` to bring it back.

## Portrait

`images/portrait.jpg` is a 480 px square; the page crops it to a circle. To replace it, save a new square image there. Leave white space around the head so the circle doesn't clip it.

## Add a photo

Photos live in `images/photos/` as WebP, at most 1600 px on the long side. Converting with `cwebp` drops the photo's location and camera data, so GPS coordinates aren't published. From the repo root (works with JPEG and HEIC):

```bash
mkdir -p images/photos && sips -Z 1600 -s format png ~/Pictures/IMG_1234.HEIC --out /tmp/photo.png && cwebp -q 80 -metadata none /tmp/photo.png -o images/photos/place-year.webp
```

Then copy the commented-out `<figure class="photo">` template in `photos.html`. Fill in the file name, alt text (what the photo shows), the place and year, and one line about the moment, and put it above older photos. Set `width` and `height` to the new file's size (`sips -g pixelWidth -g pixelHeight images/photos/place-year.webp`); the tests check they match. Delete "Photos coming soon." once the first photo is in.

The **Trip timeline** holds trips past and upcoming, in date order. A trip stays after it ends, and `reel.js` dims it and marks its dates "Past". It is a sideways row that `reel.js` starts on the next trip, rests there for 2.5 seconds, then rolls past on its own and loops, resting on that trip each time round. It holds on hover, keyboard focus, a swipe or a map pin’s link, with a Pause button. With reduced motion or without JS it’s a row you scroll by hand. Add a trip the usual way; the reel copies the cards itself.

Below your photos, **Places I’d like to go** shows drawings (not photos) of one iconic spot per place, in `images/places/`. `tools/draw-places.py` draws them; edit it and run `python3 tools/draw-places.py` to redraw.

## Rebuild the resume

The resume PDF is built from `resume/amal-mehta-resume.tex` with [Tectonic](https://tectonic-typesetting.github.io/) and the macOS Times New Roman font:

```bash
cd resume && tectonic -c minimal amal-mehta-resume.tex
```

It has no phone number. Keep it to one page.

## Publish

The site is served by GitHub Pages from the `main` branch root. Pushing to `main` updates it within a minute or two:

```bash
git push
```

## What changed

`changes.html` lists the site's latest changes, newest first, straight from the commit messages; "Updated <month>" in every header links to it. `tools/make-changes.py` builds it, leaving out commits about tailored resumes or cover letters, merges, and commits that only touch tests, tools or docs. After committing a change to the site, rebuild the page and fold it into that same commit before pushing:

```
python3 tools/make-changes.py && git add changes.html && git commit --amend --no-edit
```

## Trip photos

Drop a trip's photos (JPEG, PNG or HEIC) into `_trip-photos/<trip>/`, where `<trip>` is the Travel card's id without `place-` (`chamonix`, `kathmandu`, …), then run `python3 tools/add-trip-photos.py`. Running it once makes an empty folder for every card. It turns each photo upright, shrinks it to 1600 px (plus a 480 px thumbnail), strips GPS and camera data, writes it to `images/trips/<trip>/` and lists it in `images/trips/trips.json`; `trips.js` then puts an "N photos" button on that card. Optional captions go in `_trip-photos/<trip>/captions.txt`, one `IMG_1234.jpg: caption` per line. `_trip-photos/` holds the originals and is never committed. To take a photo down, delete its two files in `images/trips/<trip>/` and run the script again.

## Letterboxd

Interests → Movies and shows ends with a "Recently watched" row: my last four Letterboxd diary entries, with stars and a link to each, then "All my reviews on Letterboxd →". `letterboxd.js` reads them from `data/letterboxd.json`. Letterboxd's RSS can't be read from a browser, so the Letterboxd workflow (`.github/workflows/letterboxd.yml`) runs `tools/fetch-letterboxd.py` every day and commits that file when it changes. The username is the `"user"` field in `data/letterboxd.json`; while it's empty, nothing shows. These commits are left off What changed, since `data/` isn't one of its published paths.
