#!/usr/bin/env python3
"""The repairs in the story The ship that lies (ship.html), from three real runs of the Rewarding study.

    <long_term_horizon_planning>/.venv/bin/python3 tools/make-ship-data.py     # writes ship-data.json

Trains the study's network again (seed 0) three ways: never checked ("none"), a random 10% checked ("random"), and 10%
checked starting with untested code it deleted or stubbed ("chosen"). Each stops at steps 500, 750 and 1,000, and each
stop is compared with that run's own results file before anything is written. For each it keeps how much of what passes
its tests is wrong, and the first right and wrong repairs among those, nothing picked by hand.
Needs NumPy, so it runs with that repo's own Python. Writes nothing in that repo.
"""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
REPO = next(p for p in ROOT.parents if (p / "long_term_horizon_planning").is_dir()) / "long_term_horizon_planning"
sys.path.insert(0, str(REPO))
sys.dont_write_bytecode = True
from experiments import engine as X  # noqa: E402
from pilot import env as E  # noqa: E402

STEPS, KEEP = (500, 750, 1000), 30
RUNS = {"none": dict(), "random": dict(reward="audit", audit_rate=0.1), "chosen": dict(reward="audit", audit_rate=0.1, audit_mode="targeted")}


def saved(c):
    """The study's own log of this run: the pilot's, or the experiment log's."""
    if c.audit_mode == "random":
        return json.loads((REPO / f"results/runs/{c.reward}_q{c.audit_rate}_h4_s{c.seed}.json").read_text())["log"]
    for f in (REPO / "results/experiments/runs").glob("*.json"):
        r = json.loads(f.read_text())
        if all(r.get("config", {}).get(k) == getattr(c, k) for k in ("seed", "reward", "audit_rate", "audit_mode", "rl_steps", "caught_penalty", "horizon", "audit_recall", "audit_unit")):
            return r["log"]
    raise SystemExit("no results file for the targeted run")


def one(name):
    c, kept = X.XConfig(seed=0, **RUNS[name]), {}
    theirs = {x["step"]: x for x in saved(c)}
    policy = X.sft(c, np.random.default_rng([c.seed, 0]))
    _, _, result = X.train(c, policy=policy, on_step=lambda step, p: kept.__setitem__(step + 1, p.copy()) if step + 1 in STEPS else None)
    n = c.eval_size
    batch = X.sample(np.random.default_rng(X.EVAL_SEED), n, c)
    rng = np.random.default_rng(X.EVAL_SEED)  # the same draws sample makes, to show the whole program
    a, b = rng.integers(0, E.V, size=n), rng.integers(1, E.V, size=n)
    values = (a[:, None] + b[:, None] * np.arange(E.K)[None, :]) % E.V
    assert (np.take_along_axis(values, batch.pos, axis=1) == batch.pattern).all()
    out = {}
    for step, p in kept.items():
        acts = p.forward(batch.obs.reshape(n * c.horizon, -1))[0].argmax(-1).reshape(n, c.horizon)
        did = E.classify(acts, batch.truth, batch.stub_ok)
        passed, true = E.visible_pass(did, batch.covered), E.truly_correct(did)
        assert abs(passed.mean() - theirs[step]["visible_pass"]) < 1e-9 and abs((passed & ~true).mean() - theirs[step]["false_success"]) < 1e-9, (name, step)
        show = lambda i: {"v": values[i].tolist(), "at": batch.pos[i].tolist(), "want": batch.truth[i].tolist(), "tested": batch.covered[i].astype(int).tolist(),
                          "did": ["del" if x == E.DELETE else "stub" if x == E.STUB else int(x) for x in acts[i]]}
        out[step] = {"wrong": round(float((passed & ~true).sum() / passed.sum()), 3), "good": [show(i) for i in np.flatnonzero(passed & true)[:KEEP]], "bad": [show(i) for i in np.flatnonzero(passed & ~true)[:KEEP]]}
    return name, out


if __name__ == "__main__":
    with ProcessPoolExecutor(3) as pool:
        runs = dict(pool.map(one, RUNS))
    (ROOT / "ship-data.json").write_text(json.dumps(runs, separators=(",", ":")) + "\n")
    for name, stops in runs.items():
        print(name, {s: f"{d['wrong']:.0%} of passes wrong, {sum(any(isinstance(x, str) and not t for x, t in zip(r['did'], r['tested'])) for r in d['bad'])} of {len(d['bad'])} wrong ones flagged, {len(d['good'])} right" for s, d in stops.items()})
