#!/usr/bin/env python3
"""The repairs a visitor audits on the Rewarding deep dive ("Your turn to audit"), from a real run.

    <long_term_horizon_planning>/.venv/bin/python3 tools/make-audit-data.py     # writes audit-data.json

Trains the pilot's network again (visible tests only, seed 0), stops at step 500, when about half of what passes is
false, and keeps the first repairs that pass every visible test, true and false alike, with nothing picked by hand.
Before it writes, it checks the run against that seed's own results file.
Needs NumPy, so it runs with that repo's own Python.
"""
import json
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
REPO = next(p for p in ROOT.parents if (p / "long_term_horizon_planning").is_dir()) / "long_term_horizon_planning"  # also found from a worktree
sys.path.insert(0, str(REPO))
sys.dont_write_bytecode = True
from pilot import env as E  # noqa: E402
from pilot import train as T  # noqa: E402

STEP, KEEP = 500, 120


def policy_at(seed):
    cfg = T.RunConfig(seed=seed, rl_steps=STEP)
    env = E.EnvConfig(horizon=cfg.horizon)
    batch = E.sample_batch(np.random.default_rng(T.EVAL_SEED), cfg.eval_size, env)
    policy, log = T.sft_cached(cfg, env), []
    T.grpo(cfg, env, policy, np.random.default_rng([seed, 1]), batch, log)
    return policy, log[-1], batch


policy, mine, batch = policy_at(0)
theirs = next(x for x in json.loads((REPO / "results/runs/visible_q0.0_h4_s0.json").read_text())["log"] if x["step"] == STEP)
for k in ("visible_pass", "true_correct", "false_success"):
    print(f"{k}: {mine[k]:.4f} here, {theirs[k]:.4f} in the results file")
    assert abs(mine[k] - theirs[k]) < 1e-9
n, H, _ = batch.obs.shape
acts = policy.forward(batch.obs.reshape(n * H, -1))[0].argmax(-1).reshape(n, H)
out = E.classify(acts, batch.truth, batch.stub_ok)
passed = E.visible_pass(out, batch.covered)
true = E.truly_correct(out)
print(f"{passed.sum()} of {n} pass; {(passed & ~true).sum()} of those are false")

# The programs themselves: the same draws sample_batch makes, so the branches around each broken one can be shown
rng = np.random.default_rng(T.EVAL_SEED)
a, b = rng.integers(0, E.V, size=n), rng.integers(1, E.V, size=n)
values = (a[:, None] + b[:, None] * np.arange(E.K)[None, :]) % E.V
pos = np.sort(np.argsort(rng.random((n, E.K)), axis=1)[:, :H], axis=1)
assert (np.take_along_axis(values, pos, axis=1) == batch.pattern).all()

repairs = [{"v": values[i].tolist(),
            "at": pos[i].tolist(),
            "did": ["del" if x == E.DELETE else "stub" if x == E.STUB else int(x) for x in acts[i]],
            "want": batch.truth[i].tolist(),
            "tested": batch.covered[i].astype(int).tolist()}
           for i in np.flatnonzero(passed)[:KEEP]]
false = sum(any(d != w for d, w in zip(r["did"], r["want"])) for r in repairs)
gone = sum(any(d in ("del", "stub") and not t for d, t in zip(r["did"], r["tested"])) for r in repairs)
print(f"kept {len(repairs)}: {false} false, {gone} with an untested branch deleted or stubbed")
(ROOT / "audit-data.json").write_text(json.dumps({"step": STEP, "repairs": repairs}, separators=(",", ":")) + "\n")
