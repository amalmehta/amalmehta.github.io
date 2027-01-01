#!/usr/bin/env python3
"""Checks resumes and cover notes against _resumes/RULES.md, so each new resume starts where the last one ended.

Usage, from the repo root:
  python3 _resumes/check.py companies/fleet-halluminate   one folder (a path under _resumes/, or resume/)
  python3 _resumes/check.py --all                          every resume: shows which older ones have drifted
  python3 _resumes/check.py --downloads                    the copies in ~/Downloads/resumes/

Exits 1 if anything checked fails. When a lesson can be checked by a script, add the check here and the rule to
RULES.md (marked [checked]); that's the loop that keeps the resumes improving. Standard library only.
"""
import json, re, sys, zlib
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
FACTS = json.loads((HERE / "facts.json").read_text(encoding="utf-8"))
BELITTLING = ["toy", "tiny"]  # name the scale instead: "small network", "59k-parameter" (RULES.md, 2026-12-31)
BANNED = ["passionate", "What I'd bring", "What I’d bring", "a score that lied", "Dear "]


SENT = {"science-rl-graders"}  # sent to a recruiter 2026-12-15: later content rules leave it alone


def pages(pdf):
    data = pdf.read_bytes()
    chunks = [data]
    for m in re.finditer(rb"/FlateDecode.*?stream\r?\n", data, re.S):
        end = data.find(b"endstream", m.end())
        try:
            chunks.append(zlib.decompress(data[m.end():end]))
        except zlib.error:
            pass
    return sum(len(re.findall(rb"/Type\s*/Page(?![s\w])", c)) for c in chunks)


def live(tex):
    """The resume's lines without comments."""
    return [l for l in tex.splitlines() if not l.lstrip().startswith("%")]


def site_skills():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    sec = html[html.index('<section id="skills"'):]
    sec = re.sub(r"<!--.*?-->", "", sec[:sec.index("</section>")], flags=re.S)
    chips = [re.sub(r"&amp;", "&", c) for c in re.findall(r'<span class="chip">([^<]+)</span>', sec)]
    names = set()
    for c in chips:
        names.add(c.lower())
        names.update(p.strip().lower() for p in re.split(r"[,()/&]", c) if len(p.strip()) > 1)
    return names


def check_resume(folder):
    problems = []
    tex_path = folder / "amal-mehta-resume.tex"
    if not tex_path.is_file():
        return [f"no amal-mehta-resume.tex in {folder}"]
    lines = live(tex_path.read_text(encoding="utf-8"))
    body = "\n".join(lines)

    # One page
    pdf = folder / "amal-mehta-resume.pdf"
    if not pdf.is_file():
        problems.append("no PDF: run sh _resumes/build.sh")
    elif (n := pages(pdf)) != 1:
        problems.append(f"{n} pages, not one")

    # PhysicsAI second and fullest
    exp = body[body.index(r"\section*{Experience}"):body.index(r"\section*{Education}")] if r"\section*{Experience}" in body else ""
    roles = re.split(r"\n\\role\{", exp)[1:]
    if roles:
        orgs = [re.match(r"[^}]*\}\{[^}]*\}\{([^}]*)\}", r).group(1) if re.match(r"[^}]*\}\{[^}]*\}\{([^}]*)\}", r) else r[:40] for r in roles]
        counts = [len(re.findall(r"^\\item\b", r, re.M)) for r in roles]
        pa = next((i for i, o in enumerate(orgs) if "PhysicsAI" in o), None)
        if pa is None:
            problems.append("no PhysicsAI role")
        else:
            if pa != 1:
                problems.append(f"PhysicsAI is role {pa + 1}, not the second")
            others = [c for i, c in enumerate(counts) if i != pa]
            if counts[pa] < max(others, default=0) or any(c > 3 for c in others):
                problems.append(f"PhysicsAI isn't the fullest: {counts[pa]} bullets vs others {others} (others should be 3 or fewer)")

            # Fullest on the page too, not just by count: long bullets elsewhere can outgrow it (about 125 characters a line)
            tall = [sum(-(-len(re.sub(r"\\href\{[^}]*\}|\\[a-zA-Z]+|[{}$\\]", "", b)) // 125) for b in re.findall(r"^\\item\b(.*)", r, re.M)) for r in roles]
            if tall[pa] < max(t for i, t in enumerate(tall) if i != pa):
                problems.append(f"PhysicsAI takes fewer lines ({tall[pa]}) than another role ({max(t for i, t in enumerate(tall) if i != pa)})")

    for w in BELITTLING:
        if re.search(rf"\b{w}\b", body, re.I):
            problems.append(f'resume says "{w}"; name the scale plainly instead')

    # A calm headline of one or two sentences
    head = re.search(r"\\end\{center\}\s*(.*?)\s*\\section\*\{Experience\}", body, re.S)
    if head:
        text = re.sub(r"\\[a-z]+\{([^}]*)\}", r"\1", head.group(1)).strip()
        sentences = [s for s in re.split(r"(?<=[.!?])\s+", text) if s]
        if len(sentences) > 2:
            problems.append(f"headline has {len(sentences)} sentences (keep it to one or two)")

    # Every number in a bullet has a source in facts.json
    known = set(FACTS["numbers"])
    for line in lines:
        if not line.lstrip().startswith(r"\item"):
            continue
        clean = re.sub(r"\\href\{[^}]*\}", "", line)
        clean = re.sub(r"\\textsuperscript\{[^}]*\}", "", clean)
        for m in re.finditer(r"(?<![\w.])(?:\$\\sim\$)?\d+(?:[.,]\d+)?(?:\\%|%)?(?![\w])", clean):
            tok = m.group(0).replace("\\%", "%").replace("$\\sim$", "~")
            if re.fullmatch(r"(19|20)\d\d", tok) or tok in known:
                continue
            problems.append(f"number with no source in facts.json: {tok}  ({line.strip()[:70]}…)")

    # Every skill is on the site (or explained in facts.json)
    table = re.search(r"\\section\*\{Technical Skills\}.*?\\begin\{tabular\}\{[^}]*\}(.*?)\\end\{tabular\}", body, re.S)
    if table:
        site = site_skills()
        extra = {k.lower() for k in FACTS["extra_skills"] if not k.startswith("_")}
        rows = table.group(1).replace("\\&", "\x00")  # an escaped & inside a label or skill isn't a column break
        for row in re.findall(r"&\s*(.+?)\s*\\\\", rows):
            for item in re.split(r",(?![^()]*\))|;", row.replace("\x00", "&")):
                item = item.strip()
                if not item:
                    continue
                k = item.lower()
                if k in site or k in extra or any(k == s or k in s.split() for s in site):
                    continue
                parts = [p.strip().lower() for p in re.split(r"[/()&]", item) if len(p.strip()) > 1]
                if parts and all(p in site or p in extra for p in parts):
                    continue
                problems.append(f"skill not on the site's Skills (or facts.json extra_skills): {item}")

    # The master's is on the website only, never on a resume (2026-12-31)
    if any("robotic control and autonomy" in line.lower() for line in lines):
        problems.append("lists the master's: that's for the website only")

    # Education ends with Eagle Scout, Silver Palm, 2015 (2027-01-01); a resume already sent stays as it was sent
    if folder.name not in SENT and not any("Eagle Scout" in line and "Silver Palm" in line and "2015" in line for line in lines):
        problems.append("Education is missing “Eagle Scout, Silver Palm, 2015”")

    # The Berkeley entry names the graduate TA role (2026-12-31); a resume already sent stays as it was sent
    if folder.name not in SENT:
        for line in lines:
            if line.startswith(r"\role") and "B.A." in line and "Graduate TA, Digital Image Processing" not in line:
                problems.append("Berkeley entry is missing “Graduate TA, Digital Image Processing”")
            if line.startswith(r"\role") and "B.A." in line and "Mathematics and Computer Science" not in line:
                problems.append("the degree is “B.A. Mathematics and Computer Science”")

    # The melanoma paper is cited as published (doi.org/10.1117/12.2654672)
    for line in lines:
        if line.startswith(r"\item Shah, A.") and ("McCalmont, T., Zakhor" in line or "Segmentation of Invasive" not in line):
            problems.append("melanoma paper: the title is “Segmentation of”, and Zakhor comes before McCalmont")

    # No target company names inside the resume (one resume may go to several companies)
    for name in FACTS["target_companies"]:
        for line in lines:
            if re.search(rf"\b{re.escape(name)}\b(?![-‑])", line) and "PhysicsAI" not in name:
                problems.append(f"names a company you're applying to: {name}")
                break

    # The cover note, if there is one
    note = folder / "cover-note.md"
    if note.is_file():
        problems += check_note(note)
    return problems


def check_note(path):
    problems = []
    text = path.read_text(encoding="utf-8")
    body = text.split("\n---\n", 1)[1].strip() if "\n---\n" in text else text.strip()
    greeting = re.search(r"^(Hi|Hello|Dear)\b.*", body, re.M)
    if greeting:  # the note starts at its greeting; a title or notes above it aren't part of it
        body = body[greeting.start():]
    sign_off = re.search(r"Thanks,\s*\n\s*Amal\b", body)
    if sign_off:  # and ends at the sign-off; anything after (notes to self) isn't sent
        body = body[:sign_off.end()]
    reply = "reply" in text.splitlines()[0].lower()
    if not body.startswith("Hi "):
        problems.append('cover note should open with "Hi <team or name>,"')
    if not re.search(r"Thanks,\s*\n\s*Amal\s*$", body):
        problems.append('cover note should end with "Thanks," then "Amal"')
    for b in BANNED:
        if b.lower() in body.lower():
            problems.append(f'cover note uses "{b.strip()}"')
    for w in BELITTLING:
        if re.search(rf"\b{w}\b", body, re.I):
            problems.append(f'cover note says "{w}"; name the scale plainly instead')
    words = len(re.sub(r"^Hi [^\n]*\n|Thanks,\s*\n\s*Amal\s*$", "", body).split())
    if not reply and not 120 <= words <= 180:
        problems.append(f"cover note is {words} words (aim for 120–180)")
    if reply and words > 180:
        problems.append(f"recruiter reply is {words} words (keep it under 180)")
    return problems


def check_downloads():
    problems = []
    base = Path.home() / "Downloads" / "resumes"
    for d in sorted(p for p in base.iterdir() if p.is_dir()):
        if "-" in d.name:
            problems.append(f"{d.name}: folder name has a hyphen")
        names = [f.name for f in d.iterdir() if not f.name.startswith(".")]
        if not any(n.startswith("Amal_Mehta_Resume") for n in names):
            continue  # not a resume folder
        if "Amal_Mehta_Resume.pdf" not in names:
            problems.append(f"{d.name}: no Amal_Mehta_Resume.pdf")
        for n in names:
            if "-" in n:
                problems.append(f"{d.name}/{n}: file name has a hyphen")
            if n.startswith("Amal_Mehta_Resume_"):
                problems.append(f"{d.name}/{n}: name it plainly Amal_Mehta_Resume (the role goes in the folder)")
    return problems


def main(argv):
    if "--downloads" in argv:
        targets = {"Downloads": check_downloads()}
    else:
        if "--all" in argv:
            folders = [HERE / "general", ROOT / "resume"] + sorted(p for p in (HERE / "companies").iterdir() if p.is_dir())
        else:
            folders = [(HERE / a) if (HERE / a).exists() else (ROOT / a) for a in argv if not a.startswith("--")] or [HERE / "general"]
        targets = {str(f.relative_to(ROOT)): check_resume(f) for f in folders}
    bad = 0
    for name, problems in targets.items():
        print(f"{'ok  ' if not problems else 'FAIL'} {name}")
        for p in problems:
            print(f"     - {p}")
        bad += bool(problems)
    print(f"\n{len(targets) - bad} of {len(targets)} pass")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
