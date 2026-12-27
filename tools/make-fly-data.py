#!/usr/bin/env python3
"""The trained network a visitor flies on the Drone Autonomy deep dive ("Fly it yourself"), and the flights that check it.

    ../drone_autonomy/.venv/bin/python3 tools/make-fly-data.py
      writes fly-policy.json          the learned correction, seed 0, every weight exactly as trained
             tools/data/fly-check.json  flights from the project's own simulator, which the tests fly again in fly.js

Reads the DroneAutonomy repo beside this one and changes nothing in it. Needs PyTorch, so it runs with that repo's Python.
"""
import base64
import json
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
REPO = next(p / "drone_autonomy" for p in ROOT.parents if (p / "drone_autonomy" / "runs").is_dir())
sys.path.insert(0, str(REPO))
sys.dont_write_bytecode = True
import torch  # noqa: E402

import drone_autonomy.control as C  # noqa: E402
from drone_autonomy.envs.tracking import TrackingEnv  # noqa: E402
from drone_autonomy.rl.nets import GaussianMLP  # noqa: E402
from drone_autonomy.tasks import fixed_eval_tasks  # noqa: E402

C.L1_AS, C.L1_CUTOFF = 10.0, 40.0  # the tuned L1 of the paper (ideas/experiments/05_l1_tuning)
policy = GaussianMLP(TrackingEnv.obs_dim, TrackingEnv.act_dim)
policy.load_state_dict(torch.load(REPO / "runs/tracking_residual/dr/seed0/checkpoint.pt", map_location="cpu")["policy"])
params = list(policy.params)
flat = np.concatenate([p.detach().numpy().ravel() for p in params[:-1]]).astype("<f4")  # the last is only exploration noise
(ROOT / "fly-policy.json").write_text(json.dumps({"sizes": [29, 64, 64, 4], "weights": base64.b64encode(flat.tobytes()).decode()}) + "\n")


def fly(tasks, learned, seed, gusts=0):
    """Fly every task once; gusts picks other gusts for the same paths. Returns the env, where each drone was every 0.1 s, and its error over the 4 seconds."""
    env = TrackingEnv(len(tasks), mode="residual" if learned else "none", adaptive=not learned)
    obs, where = env.reset(tasks, seed=seed), []
    env.sim.rng = np.random.default_rng(gusts)
    for k in range(env.horizon):
        act = policy.act(params, torch.as_tensor(obs), deterministic=True).numpy() if learned else None
        obs = env.step(act)[0]
        if k % 5 == 4:
            where.append(env.sim.p.copy())
    return env, np.array(where), env.metrics()["rmse"]


tasks = fixed_eval_tasks(32, "test")
rmse = {}
for name, learned in (("learned", True), ("classic", False)):  # the same paths with gusts: what the averages should be
    rmse[name] = round(float(np.mean([fly(tasks, learned, 1000, s)[2].mean() for s in range(20)])), 4)
still = tasks.index(np.arange(32))
still.gust_std = np.zeros(32)  # without gusts nothing is random, so fly.js must land on the same spots
flights = []
runs = {name: fly(still, learned, 1000) for name, learned in (("learned", True), ("classic", False))}
for i in range(32):
    env = runs["learned"][0]
    flights.append({"mass": still.mass_scale[i], "eff": still.motor_eff[i].tolist(), "drag": still.drag_scale[i], "wind": still.wind[i].tolist(),
                    "gust": float(tasks.gust_std[i]), "delay": int(still.latency_steps[i]), "A": env.ref_A[i].tolist(), "w": env.ref_w[i].tolist(),
                    **{n: np.round(r[1][::10, i], 6).tolist() for n, r in runs.items()}})
(ROOT / "tools/data/fly-check.json").write_text(json.dumps({"rmse": rmse, "flights": flights}, separators=(",", ":")) + "\n")
print("average error with gusts, m:", rmse, "| weights:", flat.size)
