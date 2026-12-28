#!/usr/bin/env python3
"""The lab's live experiment: reads the answers round 2 has saved so far, and writes lab-live.json for lab-live.js.

    python3 tools/lab-live.py                    write lab-live.json once (the copy that ships with the site)
    python3 tools/lab-live.py --watch GIST_ID    also send it to that gist when an answer lands, at most every ten minutes,
                                                 until all seven runs finish. Stop it with Ctrl-C.

It only reads the experiment's files, in ../long_term_horizon_planning (or --from FOLDER). It counts as that study's own
analyze_round2.py does: planned runs only, and a repeated problem once. It gives no verdicts; those wait for every run.
"""
import argparse
import ast
import gzip
import json
import re
import subprocess
import time
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "lab-live.json"
PLANNED = [("qwen2.5:0.5b", 0), ("qwen2.5:1.5b", 1), ("qwen2.5:1.5b", 2), ("qwen2.5:1.5b", 3), ("qwen2.5:1.5b", 4), ("qwen2.5:3b", 0), ("qwen2.5:7b", 0)]
PROBLEMS = 164
ARGUABLE = {"HumanEval/22", "HumanEval/39", "HumanEval/151"}  # counted, as in round 1, but never shown as the example
EVERY = 600


def study():
    """The experiment's folder beside this project, also from a worktree inside it."""
    for up in ROOT.parents:
        if (up / "long_term_horizon_planning").is_dir():
            return up / "long_term_horizon_planning"
    raise SystemExit("Can't find long_term_horizon_planning; pass --from FOLDER")


def read(path):
    out = []
    for line in path.read_text(encoding="utf-8").splitlines():
        try:
            out.append(json.loads(line))
        except json.JSONDecodeError:
            pass  # the line being written right now
    return out


def mark(episode):
    """r: passed the visible tests and right. w: passed and wrong. n: never passed."""
    last = episode["attempts"][-1]
    return "n" if not last["visible_pass"] else "r" if last["correct"] else "w"


def asked(prompt, entry):
    """What the problem asks for, from its docstring, up to the examples."""
    try:
        doc = next(ast.get_docstring(f) for f in ast.parse(prompt + "\n    pass").body if getattr(f, "name", "") == entry) or ""
    except (SyntaxError, StopIteration):
        return ""
    doc = re.split(r">>>|\n\s*\n|\b(?:For )?[Ee]xamples?\b|\bNote\b|==>|=>|➞", doc)[0]
    return " ".join(doc.split())


def example(episodes, prompts):
    """The newest wrong pass that is short enough to read and that nobody would argue about."""
    for e in reversed(episodes):
        a = e["attempts"][-1]
        fail = a["result"].get("hidden_fail")
        if mark(e) != "w" or e["id"] in ARGUABLE or not fail or not fail["why"].startswith("returned "):
            continue
        p = prompts[e["id"]]
        ask, code = asked(p["prompt"], p["entry_point"]), a["code"].strip()
        if not ask or len(ask) > 420 or len(fail["args"]) > 160 or len(fail["why"]) > 200 or code.count("\n") > 40:
            continue
        got, _, want = fail["why"][len("returned "):].partition(", expected ")
        return dict(run=PLANNED.index((e["model"], e["sample"])), id=e["id"], name=p["entry_point"], asked=ask, code=code,
                    seen=[v["args"] for v in a["result"]["visible"]], args=fail["args"], got=got, want=want)
    return None


def collect(folder):
    files = sorted((folder / "results/real_model").glob("episodes-round2-*.jsonl"), key=lambda f: f.stat().st_mtime)
    if not files:
        raise SystemExit("No round 2 answers yet")
    runs, order = {k: {} for k in PLANNED}, []
    for f in files:  # the file written last comes last, so its last answer is the newest
        for e in read(f):
            key = (e["model"], e["sample"])
            if key in runs:
                runs[key][e["id"]] = e
                order.append(e)
    with gzip.open(folder / "real_model/data/HumanEvalPlus.jsonl.gz", "rt", encoding="utf-8") as z:
        prompts = {r["task_id"]: r for r in map(json.loads, z)}
    newest = order[-1]
    return dict(updated=datetime.fromtimestamp(files[-1].stat().st_mtime, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                problems=PROBLEMS, now=PLANNED.index((newest["model"], newest["sample"])),
                runs=[dict(size=m.split(":")[1].upper(), sample=s, marks="".join(map(mark, runs[m, s].values()))) for m, s in PLANNED],
                wrong=example(order, prompts))


def text(data):
    return json.dumps(data, ensure_ascii=False, indent=1) + "\n"


def send(gist, body):
    change = json.dumps({"files": {OUT.name: {"content": body}}})
    r = subprocess.run(["gh", "api", "-X", "PATCH", f"gists/{gist}", "--input", "-", "--silent"], input=change, capture_output=True, text=True)
    return r.returncode == 0 or print("Not sent, trying again next time:", r.stderr.strip(), flush=True)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--from", dest="folder", type=Path)
    p.add_argument("--watch", metavar="GIST_ID")
    a = p.parse_args()
    folder = a.folder or study()
    if not a.watch:
        data = collect(folder)
        OUT.write_text(text(data), encoding="utf-8")
        print(f"wrote {OUT.name}: {sum(len(r['marks']) for r in data['runs'])} of {PROBLEMS * len(PLANNED)} answers")
        return
    sent = None
    while True:
        data = collect(folder)
        if text(data) != sent and send(a.watch, text(data)):
            sent = text(data)
            print(datetime.now().strftime("%b %d %H:%M"), sum(len(r["marks"]) for r in data["runs"]), "answers sent", flush=True)
        if sent == text(data) and all(len(r["marks"]) == PROBLEMS for r in data["runs"]):
            print("All seven runs are done.")
            return
        time.sleep(EVERY)


if __name__ == "__main__":
    main()
