#!/usr/bin/env python3
"""Builds the What changed page (changes.html): the site's latest changes, newest first, grouped by day, written
straight from the commit messages (they're already plain sentences). "Updated <month>" in every header
links here. Above the list, a strip of the last eight weeks: a dot per day, sized by how many changes went live
(activity.js fills it in, left to right); a day's dot links to that day's changes. A change with several parts
(joined by semicolons) gets a line for each part. Also writes changes.xml, an RSS feed of the same changes by day.

Only changes to the published site are listed: a commit that touches tailored resumes (_resumes/companies/),
mentions a cover letter, recruiter or application, is a merge, or only touches tests, tools, docs or other
unpublished files is left out.

Run from the repo root after committing, then fold the page into that commit before pushing:
  python3 tools/make-changes.py && git add -u && git commit --amend --no-edit
It also keeps the site's month labels (the Now chip, "Updated <month>") current; see the end of this file.
"""
import datetime, email.utils, html, pathlib, re, subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = ROOT / "changes.html"
FEED = ROOT / "changes.xml"
SITE = "https://amalmehta.com/"
START, END = "<!-- changes:start (built by tools/make-changes.py; don't edit by hand) -->", "<!-- changes:end -->"
SHOW = 80
DAYS = 56  # the activity strip's window
PRIVATE = re.compile(r"cover (letter|note)|recruiter|application|^Merge ", re.I)
# Pushed commit messages can't be reworded, so a line that should read differently on the page is swapped here
REWORD = {
    "Writings adds How I decide: going independent in 2025, the hardest possible option, and the five rules I keep coming back to":
        "Writings adds How I decide: going independent in 2025, and the five rules I keep coming back to",
}
# The page says what's new, not what was taken out (since 2026-12-23): a part that starts with "Cut " is left off, and
# so is "saved for later" at the end of any other. Parts here read differently, or with "" are left off too.
TAKEN_OUT = re.compile(r"^Cut\b")
SAVED = re.compile(r",? (?:and )?(?:all |old wording |each )?saved for later(?=\.?$)")
REWORD_PART = {
    "Deep dives list their parts in an open line under the title, the Uses cost table stacks into cards on phones, and Writings drops \"Things I've written.\"":
        "Deep dives list their parts in an open line under the title, and the Uses cost table stacks into cards on phones",
    "Outside work names a full Ironman and the Death Ride instead of the whole racing list": "",
    "The full list stays on Interests": "",
    "The Colophon says the evening paper once": "",
    "Uses drops the change counter": "",
    "Keep build notes and prompt logs out of the repo": "",
    "Softer wording for a few lines that could upset readers": "",
    "The profile drops its Open to new roles chip, Post-Training Lab is back in More projects, Edmodo gets its tags, and screen readers skip INFP":
        "Post-Training Lab is back in More projects, Edmodo gets its tags, and screen readers skip INFP",
    "Profile and Interests stop repeating themselves: iPhone cards point to the Mac apps, Independent Research leaves its results to the Featured cards, the Mac requirement and the Thinking link appear once, and the Kalman and Dune blurbs drop what's already shown": "",
    "Profile: PhysicsAI loses a closing line that repeated its opening": "",
    "The MPC Lab entry keeps one paragraph": "",
    "Drone drops the Results notes its steps already give, AlphaGo's setup stops retelling the four changes, and Rewarding stops repeating 35% to 58% a fourth time": "",
    "Colophon's claims match the site again, Uses keeps only the costs it knows, and Interests and the home footer lose their filler":
        "Colophon's claims match the site again, and Uses keeps only the costs it knows",
    "Values adds Make people feel heard and There are no basic questions, and drops its harsher lines":
        "Values adds Make people feel heard and There are no basic questions",
}


def git(*args):
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, check=True).stdout


def parts(subject):
    """A change's parts: one per semicolon-joined clause, each a sentence of its own, without what was only taken out."""
    out = []
    for part in (SAVED.sub("", p.strip()) for p in subject.split(";")):
        part = part[:1].upper() + part[1:]
        part = REWORD_PART.get(part.rstrip("."), part)
        if part and not TAKEN_OUT.search(part):
            out.append(part if part.endswith((".", "!", "?")) else part + ".")
    return out


def published(path):
    if path.startswith(("_", ".", "tests/", "tools/", "docs/")):
        return False
    return "/" not in path or path.startswith(("images/", "papers/", "fonts/", "assets/", "resume/"))


today = datetime.date.today()
first = today - datetime.timedelta(days=DAYS - 1)
changes, per_day = [], {}
# The commit date, not the author date: a rebased commit keeps its old author date, which split a day in two
# One git call for every commit and the files it touched (a call per commit took minutes)
log = git("log", "--format=\x1e%H\x1f%cd\x1f%ct\x1f%s", "--date=short", "--name-only", "--no-renames")
for record in log.split("\x1e")[1:]:
    head, _, names = record.partition("\n")
    sha, day, stamp, subject = head.split("\x1f")
    if len(changes) >= SHOW and datetime.date.fromisoformat(day) < first:
        break
    if PRIVATE.search(subject):
        continue
    files = names.split()
    if any(f.startswith("_resumes/companies/") for f in files) or not any(published(f) for f in files):
        continue
    if not parts(REWORD.get(subject.strip(), subject.strip())):
        continue  # only took things out
    if len(changes) < SHOW:
        changes.append((day, int(stamp), REWORD.get(subject.strip(), subject.strip())))
    per_day[day] = per_day.get(day, 0) + 1

# The activity strip: one dot per day, its area growing with the number of changes
dots = []
busiest = max([per_day.get((first + datetime.timedelta(days=i)).isoformat(), 0) for i in range(DAYS)] + [1])
for i in range(DAYS):
    d = first + datetime.timedelta(days=i)
    n = per_day.get(d.isoformat(), 0)
    r = 1.4 if n == 0 else 2 + 3.6 * (n / busiest) ** 0.5  # area grows with the count, relative to the busiest day
    label = f'{d.strftime("%b")} {d.day}: {n} change{"" if n == 1 else "s"}'
    dot = f'<circle class="{"a-none" if n == 0 else "a-day"}" cx="{8 + i * 12}" cy="16" r="{r:.1f}"><title>{label}</title></circle>'
    shown = any(day == d.isoformat() for day, _, _ in changes)
    dots.append(f'<a href="#day-{d.isoformat()}">{dot}</a>' if shown else dot)
strip = (f'    <figure class="activity">\n      <svg viewBox="0 0 {16 + (DAYS - 1) * 12} 40" role="img" aria-label="Changes per day over the last {DAYS // 7} weeks: '
         f'{sum(per_day.get((first + datetime.timedelta(days=i)).isoformat(), 0) for i in range(DAYS))} in all">'
         + "".join(dots)
         + f'<text class="a-label" x="8" y="37">{first.strftime("%b")} {first.day}</text>'
         + f'<text class="a-label" x="{8 + (DAYS - 1) * 12}" y="37" text-anchor="end">today</text></svg>\n'
         f'      <figcaption>Changes per day, the last {DAYS // 7} weeks</figcaption>\n    </figure>\n')

# One group per day, newest first; each change carries when it went in (data-t, Unix seconds) so changes.js can
# mark the ones that are new since a visitor last came
out, by_day, rows = [], {}, {}
for day, stamp, subject in changes:
    for part in parts(subject):
        rows.setdefault(day, []).append(f'          <li data-t="{stamp}">{html.escape(part, quote=False)}</li>')
        by_day.setdefault(day, []).append(part)
for day in sorted(rows, reverse=True):
    d = datetime.date.fromisoformat(day)
    out.append(f'      <li class="change-day" id="day-{day}">\n        <h2><time datetime="{day}">{d.strftime("%B")} {d.day}, {d.year}</time></h2>\n        <ul>')
    out += rows[day]
    out.append("        </ul>\n      </li>")
by_day = {day: by_day[day] for day in sorted(by_day, reverse=True)}

page = PAGE.read_text(encoding="utf-8")
a, b = page.index(START) + len(START), page.index(END)
page = page[:a] + "\n" + strip + '    <ol class="changes">\n' + "\n".join(out) + "\n    </ol>\n    " + page[b:]
PAGE.write_text(page, encoding="utf-8")

# changes.xml: the same changes, one item per day, newest first
items = []
for day, lines in by_day.items():
    d = datetime.date.fromisoformat(day)
    when = email.utils.format_datetime(datetime.datetime(d.year, d.month, d.day, 12, tzinfo=datetime.timezone.utc))
    link = f"{SITE}changes.html#day-{day}"
    items.append(f"    <item>\n      <title>Site changes, {d.strftime('%B')} {d.day}, {d.year}</title>\n      <link>{link}</link>\n"
                 f"      <guid>{link}</guid>\n      <pubDate>{when}</pubDate>\n"
                 f"      <description>{html.escape(' '.join(lines))}</description>\n    </item>\n")
FEED.write_text('<?xml version="1.0" encoding="utf-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n  <channel>\n'
                f'    <atom:link href="{SITE}changes.xml" rel="self" type="application/rss+xml"/>\n'
                "    <title>What changed · Amal Mehta</title>\n"
                f"    <link>{SITE}changes.html</link>\n"
                "    <description>What changed on amalmehta.com, day by day.</description>\n"
                "    <language>en</language>\n" + "".join(items) + "  </channel>\n</rss>\n", encoding="utf-8")
print(f"wrote {len(changes)} changes across {sum(1 for l in out if 'change-day' in l)} days to changes.html")


# Month labels that say how current the site is, kept true by this script (it runs after every commit): the
# Now chip and every header's "Updated <Month YYYY>" take the month of the latest change to the site; the
# "Updated <Month YYYY>" lines under Skills and on Live interests take the month that page last changed.
def last_month(*path):
    day = subprocess.run(["git", "log", "-1", "--format=%cs", "--", *path], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    return datetime.date.fromisoformat(day) if day else datetime.date.today()


def set_month(text, before, when):
    label = when.strftime("%B %Y")
    return re.sub(rf'({re.escape(before)}<time datetime=")\d{{4}}-\d{{2}}(">)[^<]*(</time>)',
                  lambda m: f"{m.group(1)}{when:%Y-%m}{m.group(2)}{label}{m.group(3)}", text)


latest = last_month()
for path in sorted(ROOT.glob("*.html")):
    text = path.read_text(encoding="utf-8")
    new = set_month(text, 'title="What changed lately">Updated ', latest)
    if path.name == "index.html":
        new = set_month(new, "Now, ", latest)
        new = set_month(new, 'class="skills-updated">Updated ', last_month("index.html"))
    if path.name == "interests.html":
        new = set_month(new, 'class="page-updated">Updated ', last_month("interests.html"))
    if new != text:
        path.write_text(new, encoding="utf-8")
        print(f"updated the month labels in {path.name}")


# Uses: "Everything on this site was built on it: <N> changes so far", where N is every commit to the site
# (uses.js counts up to it). Kept true here, since this runs after every commit.
built = int(git("rev-list", "--count", "HEAD").strip())
uses = ROOT / "uses.html"
text = uses.read_text(encoding="utf-8")
new = re.sub(r'(<span class="built-count" data-n=")\d+(">)<span class="built-n">[\d,]+</span>',
             lambda m: f'{m.group(1)}{built}{m.group(2)}<span class="built-n">{built:,}</span>', text)
if new != text:
    uses.write_text(new, encoding="utf-8")
    print(f"updated the change count in uses.html to {built:,}")

# Rewind, at the top of the page: the beliefs, predictions and projects on each day they changed
subprocess.run(["python3", str(ROOT / "tools" / "make-rewind.py")], cwd=ROOT, check=True)

# The site search reads the pages' text, the count above included, so rebuild it to match
subprocess.run(["python3", str(ROOT / "tools" / "make-search.py")], cwd=ROOT, check=True)
