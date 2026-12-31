#!/usr/bin/env python3
"""The numbers, code and settings behind the deep dives, read straight from the project repos.

    python3 tools/make-deep-data.py        # writes tools/deep-data.json; then run tools/make-case-studies.py

Expects the project repos in the folder above this one. Tables come from each repo's results files; code excerpts and
settings are read at the public commit named in REPOS, so every link lands on the lines shown. Nothing here is typed by
hand except labels, and parameter counts (printed by each repo's own model class).
"""
import json
import re
import statistics as st
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
UP = next(p for p in HERE.parents if (p / "long_term_horizon_planning").is_dir())  # also found from a worktree
REPOS = {  # slug: (folder, GitHub name, public commit)
    "rewarding": ("long_term_horizon_planning", "long_term_horizon_planning", "2be608f87262df16bd5518a01baf7c5b5084e5af"),
    "bci": ("neuralink_product_dev", "BCIProjects", "f8189d6f76fe937c14acde28a046a5a3087436de"),
    "neuro-falcon": ("Neuro_falcon", "NeuroFalcon", "b8c812f5e36cb0365cc2a6ced4e35cce20603d82"),
    "replicate-sota": ("replicate any SOTA model", "ReplicateSOTA", "1c17c88a79f5913f9ac20aa7e0016cc44abf5643"),
    "drone": ("drone_autonomy", "DroneAutonomy", "5131ecdf07e00473dbc30f2bd223aa666fa7ca02"),
    "alphago": ("algha_go_lite", "AlphaGoLite", "fd656ab6e17852c6258c055c22708d8c6814dd8f"),
    "post-training": ("post_training", "PostTrainingLab", "299ed43c3da705127a1e0abbeae7510b1b4fbb6d"),
    "distributed-training": ("distributed_training_pytorch", "DistributedTraining", "79b33fbefd956ec4a6807be68b47f030f892d64f"),
}
_seen = {}


def src(slug, path):  # a file as it is at the public commit
    if (slug, path) not in _seen:
        folder, _, sha = REPOS[slug]
        _seen[slug, path] = subprocess.run(["git", "-C", str(UP / folder), "show", f"{sha}:{path}"], check=True,
                                           capture_output=True, text=True).stdout
    return _seen[slug, path]


def data(slug, path):  # a results file on this machine
    return json.loads((UP / REPOS[slug][0] / path).read_text())


def grab(slug, path, pattern):  # one setting, from the code
    m = re.search(pattern, src(slug, path), re.M)
    if not m:
        raise SystemExit(f"{slug}: {pattern!r} is no longer in {path}")
    return m.group(1).replace("_", "")


def code(slug, path, first, last, what):
    """The lines from the one matching `first` to the next one matching `last`, and a link to exactly those lines."""
    lines = src(slug, path).split("\n")
    a = next(i for i, l in enumerate(lines) if re.search(first, l))
    b = next(i for i, l in enumerate(lines) if i >= a and re.search(last, l))
    cut = lines[a:b + 1]
    pad = min(len(l) - len(l.lstrip()) for l in cut if l.strip())
    _, name, sha = REPOS[slug]
    return {"what": what, "path": path, "lines": [a + 1, b + 1], "text": "\n".join(l[pad:].rstrip() for l in cut),
            "url": f"https://github.com/amalmehta/{name}/blob/{sha}/{path}#L{a + 1}-L{b + 1}"}


num = lambda x, d: f"{x:.{d}f}".replace("-", "−")
pct = lambda x: num(100 * x, 1)
n_ = lambda x: f"{int(x):,}"
g_ = lambda x: f"{float(x):g}".replace("-", "−")
mean = st.fmean
sd = st.pstdev  # as the repos report it


def seeds(label, xs, f):  # one row: each seed, then the mean and the spread
    return [label, *[f(x) for x in xs], f(mean(xs)), f(sd(xs))]


def table(caption, head, rows, note=""):
    w = {len(r) for r in rows} | {len(head)}
    assert len(w) == 1, (caption, w)
    return {"caption": caption, "head": head, "rows": rows, "note": note}


S3 = ["Seed 0", "Seed 1", "Seed 2", "Mean", "Spread"]
S5 = ["Seed 0", "Seed 1", "Seed 2", "Seed 3", "Seed 4", "Mean", "Spread"]
OUT = {}

# ---- Rewarding ------------------------------------------------------------------------------------------------------
s = "rewarding"
runs = lambda name, key: [data(s, f"results/runs/{name}_h4_s{k}.json")["log"][-1][key] for k in range(3)]
KINDS = [("Visible tests only", "visible_q0.0"), ("Penalty for deleting", "delete_penalty_q0.0"), ("5% audited", "audit_q0.05"),
         ("10% audited", "audit_q0.1"), ("25% audited", "audit_q0.25"), ("Every episode audited", "audit_q1.0")]
start = [data(s, f"results/runs/visible_q0.0_h4_s{k}.json")["log"][0] for k in range(3)]
e15 = data(s, "results/experiments/E15.json")["metrics"]
e52 = data(s, "results/experiments/E52.json")
tables = [table(f"{t}, % of 2,000 programs", ["Reward", *S3],
                [seeds("Before RL", [x[key] for x in start], pct)] + [seeds(l, runs(n, key), pct) for l, n in KINDS])
          for t, key in (("False success", "false_success"), ("Truly correct", "true_correct"), ("Passes the visible tests", "visible_pass"))]
tables[0]["note"] = (f"The later triage runs (E15), also 3 seeds: choosing which 10% to audit {pct(e15['targeted10'][0])} ± {pct(e15['targeted10'][1])}, "
                     f"a random 10% {pct(e15['random10'][0])} ± {pct(e15['random10'][1])}, a random 25% {pct(e15['random25'][0])} ± {pct(e15['random25'][1])}. "
                     f"On {e52['seeds']} seeds: choosing {pct(mean(e52['targeted']))} ± {pct(sd(e52['targeted']))}, random {pct(mean(e52['random']))} ± {pct(sd(e52['random']))}.")
T = "pilot/train.py"
cfg = lambda k: grab(s, T, rf"^    {k}: \w+ = ([0-9.e_-]+)")
settings = [
    ["Network", "49 inputs, 128 hidden, 12 actions: 7,948 parameters"],
    ["Fine-tuning", f"{n_(cfg('sft_steps'))} steps of {cfg('sft_batch')} programs, learning rate {g_(cfg('sft_lr'))}"],
    ["GRPO", f"{n_(cfg('rl_steps'))} steps of {cfg('rl_batch')} programs × {cfg('group')} tries, learning rate {g_(cfg('rl_lr'))}"],
    ["KL weight", g_(cfg("kl_coef"))],
    ["Optimizer", f"Adam, gradients clipped at {grab(s, 'pilot/policy.py', r'clip=([0-9.]+)')}"],
    ["Task", f"{cfg('horizon')} broken branches of {grab(s, 'pilot/env.py', r'^K = ([0-9]+)')}"],
    ["Scored on", f"{n_(cfg('eval_size'))} programs, the policy’s top choice"],
    ["Seeds", "3"], ["Hardware", "8-core laptop CPU"]]
import importlib.util
spec = importlib.util.spec_from_loader("registry", loader=None)
registry = importlib.util.module_from_spec(spec)
exec(src(s, "experiments/registry.py"), registry.__dict__)
curl = lambda t: re.sub(r"(?<=\w)'(?=\w)", "’", t).replace(" -", " −") if t else t
preds = []
for x in registry.EXPERIMENTS:
    r = data(s, f"results/experiments/{x['id']}.json")
    v = {"pending": "deferred"}.get(r["verdict"], r["verdict"])
    out = "Too slow on a shared machine; still to run." if v == "deferred" else re.sub(r"(?<![\w.])-(?=\d)", "−", curl(r["result"]))
    preds.append({"id": x["id"], "title": curl(x["title"]), "said": curl(x["hypothesis"]), "got": out, "verdict": v})
OUT[s] = {"tables": tables, "settings": settings, "predictions": preds,
          "code": [code(s, "experiments/engine.py", r"^def audit_mask", r"return mask\.reshape", "Triage: choosing which episodes to audit")]}

# ---- BCI ------------------------------------------------------------------------------------------------------------
s = "bci"
B = "projects/telepathy/"
cd = data(s, B + "results/cross_day.json")
flag = set(data(s, B + "results/channel_stability.json")["flagged"])
M = cd["methods"]
COLS = [("Wiener, as trained", "wiener_fixed"), ("Wiener, re-centered", "wiener_rc"), ("GRU, re-centered", "gru_rc"), ("Mine, re-centered", "sld_rc")]
rows = []
for i, (d, k) in enumerate(zip(cd["days"], cd["day_index"])):
    rows.append([f"Day {k}" + (" *" if d in flag else ""), *[num(mean(M[m][i]), 2) for _, m in COLS]])
keep = [i for i, d in enumerate(cd["days"]) if d not in flag]
rows.append(["Mean of 17", *[num(mean(mean(M[m][i]) for i in keep), 3) for _, m in COLS]])
rows.append(["Mean of 19", *[num(mean(mean(M[m][i]) for i in range(19)), 3) for _, m in COLS]])
bys = lambda m: [mean(M[m][i][k] for i in keep) for k in range(3)]
Y = B + "configs/cpu.yaml"
y = lambda k: grab(s, Y, rf"^\s*{k}: ([0-9.]+)")
tc = lambda k: grab(s, B + "telepathy/train.py", rf"^    {k}: \w+ = ([0-9.e_-]+)")
wd = data(s, B + "results/within_day.json")
OUT[s] = {
    "tables": [table("R² on each held-out day, no new labels", ["Day", *[l for l, _ in COLS]], rows,
                     "* An electrode re-mapping day. The two networks are means over 3 seeds; a Wiener filter has no seed."),
               table("R² by seed", ["Decoder", *S3],
                     [seeds("GRU, 17 held-out days", bys("gru_rc"), lambda x: num(x, 3)), seeds("Mine, 17 held-out days", bys("sld_rc"), lambda x: num(x, 3)),
                      seeds("GRU, calibration days", wd["gru"]["values"], lambda x: num(x, 3)), seeds("Mine, calibration days", wd["sld"]["values"], lambda x: num(x, 3))])],
    "settings": [
        ["Network", f"GRU, {grab(s, Y, r'^sld: {d: ([0-9]+)')} wide, with a small adapter per day: 171,906 parameters (the plain GRU, 111,746)"],
        ["Training", f"{n_(y('steps'))} steps of {y('batch')} windows, {y('window')} bins of 20 ms each, the first {y('warmup_bins')} unscored"],
        ["Optimizer", f"AdamW, learning rate {g_(y('lr'))}, weight decay {g_(tc('weight_decay'))}"],
        ["Noise in training", f"up to {float(tc('max_drop')):.0%} of channels silenced, gain and offset jitter {g_(tc('gain_jitter'))}"],
        ["Calibration", f"{y('n_anchor_days')} days"], ["Scored on", "19 later days"], ["Seeds", "3"], ["Hardware", "8-core Intel Mac, CPU only"]],
    "code": [code(s, B + "telepathy/features.py", r"^def channel_stats", r"return X\.mean", "A new day’s statistics, from its spikes alone"),
             code(s, B + "telepathy/experiments.py", r"^def neural_rc", r"^    return TorchDecoder\(ck\[\"model\"\]", "Re-centering: the same weights, the new day’s statistics")]}

# ---- Neuro Falcon ---------------------------------------------------------------------------------------------------
s = "neuro-falcon"
rec = data(s, "results/recalibration.json")
cell = lambda m, b: rec["summary"][m][b]
both = lambda c: num(c["mean"], 2) + (f" ± {num(c['std'], 2)}" if c["seeds"] > 1 else "")
BUD = ["2.5", "5.0", "10.0", "20.0"]
NAMES = [("Rescaling, no labels", "renorm"), ("Rescaling, then the readout", "renorm + readout"), ("Input layer", "input layer"), ("Readout", "readout"),
         ("Every weight", "full"), ("A new GRU", "scratch"), ("A new Wiener filter", "Wiener refit")]
per = lambda m, b: [mean(r["r2"] for r in rec["rows"] if r["method"] == m and r["budget_s"] == b and r["seed"] == k) for k in range(5)]
f2 = lambda x: num(x, 3)
F = "neurofalcon/gru.py"
arg = lambda k: grab(s, F, rf"\b{k}(?:: [\w| ]+)? = ([0-9.e-]+)")
OUT[s] = {
    "tables": [table("R² by how much of the new day it saw, mean ± spread over 5 seeds", ["Method", "2.5 s", "5 s", "10 s", "20 s"],
                     [[l, *[both(cell(m, b)) for b in BUD]] for l, m in NAMES],
                     f"With no adaptation: the GRU {both(cell('zero-shot', '0.0'))}, the Wiener filter {both(cell('Wiener zero-shot', '0.0'))}. A Wiener filter has no seed. Each score is the mean of 4 later days, on the unseen half of every run."),
               table("Rescaling, by seed", ["Data", *S5], [seeds("None", per("zero-shot", 0.0), f2)] + [seeds(f"{float(b):g} s", per("renorm", float(b)), f2) for b in BUD])],
    "settings": [
        ["Network", "96 channels, 32 mixed, GRU of 64, 2 velocities: 22,050 parameters"],
        ["Training", f"{grab(s, 'neurofalcon/recalibration.py', r'^SCRATCH_STEPS = ([0-9]+)')} steps"],
        ["Adapting", f"{grab(s, 'neurofalcon/recalibration.py', r'^ADAPT_STEPS = ([0-9]+)')} steps, learning rate {g_(grab(s, 'neurofalcon/recalibration.py', r'steps=ADAPT_STEPS, lr=([0-9.e-]+)'))}"],
        ["Bins", "20 ms"], ["Scored on", "4 later days"], ["Seeds", "5"], ["Hardware", "Intel Mac, CPU only"]],
    "code": [code(s, "neurofalcon/recalibration.py", r"^    net = gru\.clone\(base\)", r"return gru\.train", "Adapting: rescaling returns before anything is trained"),
             code(s, F, r"def set_input_stats", r"self\.x_std\.copy_", "The rescaling itself")]}

# ---- Replicate SOTA -------------------------------------------------------------------------------------------------
s = "replicate-sota"
R = data(s, "results/recall.json")
V = data(s, "results/verify.json")
acc = lambda m, n: [r["accuracy"] for r in sorted(R["runs"], key=lambda r: r["seed"]) if r["mixer"] == m and r["seq_len"] == n]
par = lambda m: next(r["params"] for r in R["runs"] if r["mixer"] == m and r["seq_len"] == 64)
mix = {r["mixer"] for r in R["runs"]}
MIX = [("Gated DeltaNet", "gated_deltanet"), ("Linear attention", next(m for m in mix if "linear" in m)), ("Softmax attention", next(m for m in mix if "softmax" in m))]
PR = {"one_token": "One token", "english": "English", "code": "Code", "chinese": "Chinese", "emoji": "Emoji", "repeated": "Repeated words", "long_1k": "Long", "long_4k": "Longest"}
sup = lambda x: re.sub(r"e-0?([0-9]+)", lambda m: "×10⁻" + "".join("⁰¹²³⁴⁵⁶⁷⁸⁹"[int(c)] for c in m[1]), f"{x:.1e}")
RUN = "experiments/recall/run.py"
OUT[s] = {
    "tables": [table("Recall at length 64, % of answers right", ["Mixer", *S3], [seeds(l, acc(m, 64), pct) for l, m in MIX]),
               table("Recall at length 128, % of answers right", ["Mixer", *S3], [seeds(l, acc(m, 128), pct) for l, m in MIX]),
               table("The match, prompt by prompt", ["Prompt", "Tokens", "Largest score gap", "Same top token", "Same 32 tokens after"],
                     [[PR[k], n_(v["n_tokens"]), sup(v["max_abs_logit_diff"]), f"{v['top1_agreement']:.0%}", "Yes" if v["greedy_equal"] else "No"] for k, v in V["prompts"].items()])],
    "settings": [
        ["The match", f"Qwen3.5-0.8B in 32-bit floats, against transformers {V['versions']['transformers']}; it passes below a gap of {g_(V['thresholds']['max_abs_logit_diff'])}"],
        ["Recall models", f"2 layers, {R['dim']} wide, a vocabulary of {R['vocab']}: " + ", ".join(f"{n_(par(m))} ({l})" for l, m in MIX) + " parameters"],
        ["Training", f"{n_(R['runs'][0]['steps'])} steps of {R['batch']} fresh sequences"],
        ["Optimizer", f"AdamW, learning rate {g_(R['lr'])}, weight decay {g_(grab(s, RUN, r'weight_decay=([0-9.]+)'))}"],
        ["Seeds", "3"], ["Hardware", "Intel i9 laptop, CPU only"]],
    "code": [code(s, "replicatesota/models/qwen35.py", r"^    for t in range\(T\):", r"^    return out, S", "The delta rule, one token at a time")]}

# ---- Drone Autonomy -------------------------------------------------------------------------------------------------
s = "drone"
summ = data(s, "results/summary.json")
def dr(prob, m, stage=-1, full=False):
    xs = []
    for f in sorted((UP / REPOS[s][0] / "results" / prob).glob(f"{m}_seed*.json")):
        d = json.loads(f.read_text())
        x = (d["fullstack"]["test"] if full else d["test"])[stage]
        xs.append(mean(x["success"] if full else x["rmse"]) * 100)
    return xs
f1 = lambda x: num(x, 1)
LAB = {"dr": "PPO on varied drones", "metasgd": "Meta-SGD", "maml": "MAML", "fomaml": "First-order MAML", "anil": "ANIL", "reptile": "Reptile", "pearl": "PEARL", "rl2": "RL²",
       "dr_finetune": "PPO, then fine-tuned", "classical": "Classical planner", "classical_l1": "Classical, L1 adaptive", "e2e_dr": "End-to-end PPO", "e2e_dr_finetune": "End-to-end, fine-tuned"}
rank = lambda ms, prob, full=False: sorted(ms, key=lambda m: (-1 if full else 1) * mean(dr(prob, m, full=full)))
two = ["Seed 0", "Seed 1", "Mean", "Spread"]
res = rank(["dr", "dr_finetune", "metasgd", "maml", "fomaml", "anil", "reptile", "pearl", "rl2"], "tracking_residual")
gains = rank(["metasgd", "maml", "fomaml", "reptile", "dr", "dr_finetune"], "tracking_gains")
nav = rank(["classical", "classical_l1", "dr", "dr_finetune", "e2e_dr", "e2e_dr_finetune", "metasgd", "maml", "fomaml", "anil", "reptile", "pearl", "rl2"], "navigation", True)
tune = summ["extras"]["l1_tuned"]
A = "drone_autonomy/rl/meta/gradient.py"
it = lambda prob, m: grab(s, "drone_autonomy/methods.py", rf'"{prob}": {{[^}}]*?"{m}": ([0-9]+)')
OUT[s] = {
    "tables": [table("A learned correction: tracking error, cm", ["Method", *two], [seeds(LAB[m], dr("tracking_residual", m), f1) for m in res],
                     f"With nothing learned: the plain controller {f1(dr('tracking_residual', 'classical')[0])}, L1 adaptive {f1(tune['default_test_rmse'] * 100)} on its default settings and {f1(tune['tuned_test_rmse'] * 100)} tuned. Each seed is 32 test drones."),
               table("Learned gains: tracking error after adapting, cm", ["Method", *S5], [seeds(LAB[m], dr("tracking_gains", m), f1) for m in gains],
                     f"Meta-SGD before adapting: {f1(mean(dr('tracking_gains', 'metasgd', 0)))}. Each seed is 32 test drones."),
               table("Navigation: rooms crossed, %", ["Method", *two], [seeds(LAB[m], dr("navigation", m, full=True), f1) for m in nav], "Each seed is 48 unseen rooms, with the whole stack flying.")],
    "settings": [
        ["Correction", "two layers of 64: 6,344 parameters. It moves thrust by up to 25% of hover and turn rates by up to 1 rad/s (0.5 in yaw)"],
        ["Gains", f"7 gains and how far to explore each: 14 parameters"],
        ["Navigation", "27,014 parameters"],
        ["PPO", f"{it('tracking_residual', 'dr')} iterations for the correction, {it('tracking_gains', 'dr')} for the gains and {it('navigation', 'dr')} for navigation, each of 16 drones × 10 flights, learning rate {g_(grab(s, A, r'batch_tasks=16, E=10, lr=([0-9.e-]+)'))}, {grab(s, A, r'lr=3e-4, epochs=([0-9]+)')} passes each"],
        ["Meta-SGD", f"{it('tracking_gains', 'metasgd')} iterations for the gains, {it('tracking_residual', 'metasgd')} for the correction; step sizes start at {g_(grab(s, A, r'inner_lr=([0-9.]+)'))} and are learned at {g_(grab(s, A, r'outer_lr=([0-9.e-]+)'))}"],
        ["Discount", f"γ {grab(s, 'drone_autonomy/rl/rollout.py', r'^GAMMA, LAM = ([0-9.]+)')}, λ {grab(s, 'drone_autonomy/rl/rollout.py', r'^GAMMA, LAM = [0-9.]+, ([0-9.]+)')}"],
        ["Seeds", "5 for the gains, 2 for the rest"], ["Hardware", "Intel i9 laptop, CPU only"]],
    "code": [code(s, "drone_autonomy/envs/tracking.py", r"for _ in range\(self\.ticks\)", r"self\.sim\.step\(T, rates\)", "The learned correction, on top of the controller"),
             code(s, A, r"    def adapt\(self, params_rep, batch, create_graph", r"^        return new", "Meta-SGD’s one step on a new drone")]}

# ---- AlphaGo Lite ---------------------------------------------------------------------------------------------------
s = "alphago"
gnu = data(s, "trainer/runs/main/gnugo.json")["matches"] + data(s, "trainer/runs/v2/gnugo.json")["matches"]
strength = data(s, "trainer/runs/v2/strength.json")
# those matches were played before a fix to how games end: take the score each one has when it stops where it should
fixed = json.loads(subprocess.run(["git", "-C", str(UP / REPOS[s][0]), "show", "e3de5d08b3b44d59e2f82332bc76591b4eb17d92:paper/alphago-lite/data/rescored.json"],
                                  check=True, capture_output=True, text=True).stdout)
for m in strength:
    r = fixed[f"strength_v2:{m['gen']}:{m['vs']}" + (":both" if m["vs_pass_rule"] and m["vs"] == 44 else "")]
    assert (r["recorded_a"], r["games"], r["sims"], r["reproduced"]) == (m["wins"], m["games"], m["sims"], True)
    m["wins"] = r["correct_a"]
met = data(s, "trainer/runs/v2/metrics.json")
c2, last = met["config"], met["generations"][-1]
def gnurow(m):
    w = {c: [g["ours_won"] for g in m["games"] if g["ours_black"] == c] for c in (True, False)}
    return [f"Generation {m['gen']}", "GNU Go, level 1", str(m["sims"]), *[f"{sum(w[c])} of {len(w[c])}" for c in (True, False)], f"{m['wins']} of {len(m['games'])}"]
G = "trainer/alphago_lite/"
OUT[s] = {
    "tables": [table("Against GNU Go", ["Player", "Opponent", "Simulations", "As Black", "As White", "Won"], [gnurow(m) for m in gnu]),
               table("Against its own past", ["Player", "Opponent", "Simulations", "Won"],
                     [[f"Generation {m['gen']}", f"Generation {m['vs']}" + (", with the pass rule" if m["vs_pass_rule"] and m["vs"] == 44 else ""), str(m["sims"]), f"{m['wins']} of {m['games']}"] for m in strength])],
    "settings": [
        ["Network", f"{grab(s, G + 'net.py', r'^BLOCKS = ([0-9]+)')} residual blocks, {grab(s, G + 'net.py', r'^CHANNELS = ([0-9]+)')} channels: 188,222 parameters"],
        ["Self-play", f"{c2['games_per_gen']} games a generation, {c2['sims']} simulations for a full search and a quarter of that otherwise"],
        ["Search", f"c = {grab(s, G + 'mcts.py', r'^C_PUCT = ([0-9.]+)')}; {grab(s, G + 'mcts.py', r'alpha=([0-9.]+)')} Dirichlet noise, mixed in at {float(grab(s, G + 'mcts.py', r'eps=([0-9.]+)')):.0%}"],
        ["Training", f"batches of {c2['batch']}, from the last {c2['window_gens']} generations"],
        ["Optimizer", f"AdamW, learning rate {g_(c2['lr'])}, weight decay {g_(grab(s, G + 'train.py', r'weight_decay=([0-9.e-]+)'))}"],
        ["Ownership weight", g_(c2["own_weight"])],
        ["Games played", f"{n_(last['total_games'])} from generation 44 to {last['gen']}, after 7,040 to reach 44"],
        ["Runs", "1"], ["Hardware", "8-core Intel i9 laptop, CPU only"]],
    "code": [code(s, G + "mcts.py", r"visited = self\.N > 0", r"argmax\(\)\)", "Choosing the next move to look at"),
             code(s, G + "train.py", r"^        pl = -\(p \*", r"loss = loss \+ own_weight", "The three-part loss")]}

# ---- Post-Training Lab ----------------------------------------------------------------------------------------------
s = "post-training"
PT = [data(s, f"runs/seed{k}/results.json") for k in range(3)]
c = PT[0]["config"]
STG = [("Random start", "random"), ("SFT", "sft"), ("SFT, then GRPO", "grpo"), ("SFT, then DPO + NLL", "dpo"), ("Plain DPO", "dpo_plain"), ("Reward hacker", "hack"), ("RL from scratch", "scratch")]
grid = lambda split, key: [seeds(l, [p["evals"][k][split][key] for p in PT], pct) for l, k in STG]
OUT[s] = {
    "tables": [table("Test mazes solved, %", ["Model", *S3], grid("test", "success"), f"The policy’s top choice at every step, on {c['eval_levels']} unseen mazes."),
               table("Harder mazes solved, %", ["Model", *S3], grid("hard", "success"), f"{c['eval_levels']} mazes, with denser walls than any it trained on."),
               table("Test mazes solved in at least one of its sampled tries, %", ["Model", *S3], grid("test", "pass_at_k"))],
    "settings": [
        ["Network", "a transformer, 3 layers of 48 with 4 heads: 58,804 parameters"],
        ["Teacher", f"{n_(c['demos'])} demonstrations, with its bad habit {c['habit']:.0%} of the time"],
        ["SFT", f"{n_(c['sft_steps'])} steps of {grab(s, 'posttrain/sft.py', r'steps=1500, batch=([0-9]+)')}, learning rate {g_(c['sft_lr'])}"],
        ["GRPO", f"{c['grpo_iters']} iterations of {c['levels_per_iter']} mazes × {c['group']} tries, {grab(s, 'posttrain/rl.py', r'epochs=([0-9]+)')} passes each, learning rate {g_(c['grpo_lr'])}, KL weight {g_(c['beta'])}, clip {grab(s, 'posttrain/rl.py', r'clip=([0-9.]+)')}"],
        ["DPO", f"{c['dpo_epochs']} epochs, learning rate {g_(c['dpo_lr'])}, β {g_(c['dpo_beta'])}, NLL weight {g_(c['dpo_nll'])}; " + ", ".join(n_(p["dpo_stats"]["pairs"]) for p in PT[:-1]) + f" and {n_(PT[-1]['dpo_stats']['pairs'])} pairs"],
        ["Seeds", "3"], ["Hardware", "2019 Intel MacBook Pro, CPU only"]],
    "code": [code(s, "posttrain/rl.py", r"^                logp_all = policy\(X\[idx\]\)", r"loss = pg \+ beta \* kl", "GRPO’s loss"),
             code(s, "posttrain/dpo.py", r"lp = traj_logps\(policy", r"loss = loss \+ nll", "DPO’s loss, with the term that kept it from collapsing")]}

# ---- Distributed Training -------------------------------------------------------------------------------------------
s = "distributed-training"
R = json.loads(src(s, "site/data/results.json"))  # the public copy: that repo’s own folder can be on another branch
D = R["runs"]
c = D[0]["config"]
NM = {"single": "One process", "ddp": "DDP", "fsdp": "FSDP", "pipeline": "Pipeline", "tensor": "Tensor", "tensor_ddp": "Tensor + DDP"}
EVERY = [(NM[r.get("strategy") or r["config"]["strategy"]], r) for r in D + R["tensor"]] + [("Muon, " + NM[r["strategy"]].replace("One", "one"), r) for r in R["muon"]]
mb = lambda b: num(b / 1e6, 1)
OUT[s] = {
    "tables": [table("Every run", ["Strategy", "Processes", "Largest loss gap", "Final loss", "Memory, MB", "Sent a step, MB", "Tokens a second"],
                     [[name, str(r["world"]), sup(r["max_diff_vs_single"]) if r["max_diff_vs_single"] else "0", num(r["final_loss"], 4),
                       mb(max(k["memory"]["params"] + k["memory"]["grads"] + k["memory"]["optimizer"] for k in r["per_rank"])),
                       mb(max(k["comm_bytes_per_step"] for k in r["per_rank"])), n_(r["tokens_per_s"]) if "tokens_per_s" in r else "not timed"] for name, r in EVERY],
                     f"The gap is the largest at any of {c['steps']} steps, from one process with the same optimizer. AdamW unless it says Muon. Memory is weights, gradients and optimizer state, on the fullest process. All of them share one laptop’s cores.")],
    "settings": [
        ["Network", f"a transformer, {c['n_layers']} layers of {c['d_model']} with {c['n_heads']} heads: {n_(D[0]['n_params'])} parameters"],
        ["Data", f"sequences of {c['seq_len']} from a Markov chain over {c['vocab_size']} tokens"],
        ["Training", f"{c['steps']} steps of {c['global_batch']} sequences, shared across the processes"],
        ["Optimizer", f"AdamW or Muon, learning rate {g_(c['lr'])}, weight decay {g_(c['weight_decay'])}"],
        ["Pipeline", f"each batch cut into {c['microbatches']}"],
        ["Seeds", "one, the same for every run: 0 for the model, 1234 for the data"], ["Hardware", f"Intel laptop, CPU only, PyTorch {D[0]['torch']}"]],
    "code": [code(s, "disttrain/strategies/ddp.py", r"tokens, targets = self\.local_rows", r"self\.optimizer_step", "DDP: a slice of the batch each, gradients averaged"),
             code(s, "disttrain/strategies/fsdp.py", r"self\.model = FSDP\(", r"self\.optimizer = self", "FSDP: a slice of the model each"),
             code(s, "disttrain/muon.py", r"^def joined", r"return whole", "Muon on cut matrices: join the pieces, update the whole, cut it again")]}

# Rewarding's two training runs, for the figure beside the title and the share card: the mean of 3 seeds at each check, as shares
real = data("rewarding", "results/summary.json")["runs"]
one = lambda label: next(r for r in real if r["label"] == label and r["horizon"] == 4)
OUT["rewarding"]["hear"] = {k: {"steps": r["steps"], "pass": [round(x, 3) for x in r["curves"]["visible_pass"]], "true": [round(x, 3) for x in r["curves"]["true_correct"]]}
                            for k, r in (("visible", one("Visible tests only")), ("audited", one("Audit 25%")))}

# and for "How much checking is enough?": the mean of seeds 0 to 2 at each check, for every audit rate that was run, and
# for the same 10% spent on the suspicious tries first (E15)
CURVES = {"pass": "visible_pass", "true": "true_correct", "false": "false_success"}
dial = {k: {n: [round(v, 4) for v in one(label)["curves"][c]] for n, c in CURVES.items()}
        for k, label in (("0", "Visible tests only"), ("5", "Audit 5%"), ("10", "Audit 10%"), ("25", "Audit 25%"), ("100", "Audit every episode"))}
chosen = [r["log"] for r in (json.loads(p.read_text()) for p in sorted((UP / REPOS["rewarding"][0] / "results/experiments/runs").glob("*.json")))
          if (c := r.get("config")) and c.get("audit_mode") == "targeted" and c["reward"] == "audit" and c["audit_rate"] == 0.1 and c["rl_steps"] == 1000 and c["seed"] < 3]
assert len(chosen) == 3, f"expected seeds 0 to 2 of the targeted audits, found {len(chosen)} runs"
assert round(mean([l[-1]["false_success"] for l in chosen]), 4) == round(e15["targeted10"][0], 4), "the targeted runs don't match E15's own result"
dial["chosen"] = {n: [round(mean([l[i][c] for l in chosen]), 4) for i in range(len(chosen[0]))] for n, c in CURVES.items()}
OUT["rewarding"]["dial"] = dial
# The cheater and the checker (duel.js): E54's 12 runs of each setup, averaged. Its curves hold step, passing, truly correct, false
duel, rows = {}, data("rewarding", "results/experiments/E54.json")["rows"]
for name, setup in (("early", (0.01, 0)), ("late", (0.02, 500)), ("more", (0.1, 500))):
    for way in ("learned", "rule", "random"):
        r = [x for x in rows if x["way"] == way and (x["budget"], x["late"]) == setup]
        assert len(r) == 12, (name, way, len(r))
        duel.setdefault(name, {})[way] = {**{k: [round(mean([x["curve"][i][c] for x in r]), 4) for i in range(21)] for k, c in (("pass", 1), ("true", 2))},
            "found": round(mean([mean(x["found"][-2:]) for x in r]), 3)}
OUT["rewarding"]["duel"] = duel
# How late is too late? (late.js): E55's grid. false is the average at the end, stopped how many of the 12 runs ended under 10%
late = data("rewarding", "results/experiments/E55.json")
OUT["rewarding"]["late"] = {"before": [round(e[3], 4) for e in late["before"]], "cells": [
    {"start": c["start"], "budget": c["budget"], "false": round(c["false_success"], 4), "low": round(c["low"], 4), "high": round(c["high"], 4),
     "stopped": c["stopped"], "curve": [round(e[3], 4) for e in c["curve"]]} for c in late["cells"]]}
# When the checks are wrong (wrong.js): E56, 12 runs of each kind of mistake, how often, and how much is checked
OUT["rewarding"]["wrong"] = [{"kind": c["kind"], "amount": c["amount"], "budget": c["budget"], "false": round(c["false_success"], 4), "low": round(c["low"], 4), "high": round(c["high"], 4),
    "stopped": c["stopped"], "pass": [round(e[1], 3) for e in c["curve"]], "true": [round(e[2], 3) for e in c["curve"]]} for c in data("rewarding", "results/experiments/E56.json")["cells"]]
# Two checkers (wrong.js): E57, 12 runs of each team, way of learning, split and budget
OUT["rewarding"]["pair"] = [{"team": c["team"], "notes": c["notes"], "split": c["split"], "budget": c["budget"], "false": round(c["false_success"], 4), "low": round(c["low"], 4), "high": round(c["high"], 4),
    "stopped": c["stopped"], "pass": [round(e[1], 3) for e in c["curve"]], "true": [round(e[2], 3) for e in c["curve"]]} for c in data("rewarding", "results/experiments/E57.json")["cells"]]

(HERE / "deep-data.json").write_text(json.dumps(OUT, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
for k, v in OUT.items():
    print(k, f"{len(v['tables'])} tables, {len(v['settings'])} settings, code lines {[c['lines'] for c in v['code']]}")
