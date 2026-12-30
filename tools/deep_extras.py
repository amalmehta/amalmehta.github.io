"""The technical parts of each deep dive: the math, the code that matters, every number by seed, the settings, and
Rewarding's 50 predictions. Used by make-case-studies.py; numbers, code and settings come from deep-data.json, which
make-deep-data.py reads out of the project repos. The math is written here, from the same code, as plain MathML."""
import json
import re
from html import escape
from pathlib import Path

DATA = json.loads((Path(__file__).resolve().parent / "deep-data.json").read_text(encoding="utf-8"))
e = lambda s: escape(s, quote=False)

# ---- a few MathML shorthands ----------------------------------------------------------------------------------------
I = lambda s: f"<mi>{s}</mi>"
N = lambda s: f"<mn>{s}</mn>"
O = lambda s: f"<mo>{s}</mo>"
T = lambda s: f"<mtext>{s}</mtext>"
R = lambda *xs: "<mrow>" + "".join(xs) + "</mrow>"
sub = lambda a, b: f"<msub>{a}{b}</msub>"
sup = lambda a, b: f"<msup>{a}{b}</msup>"
subsup = lambda a, b, c: f"<msubsup>{a}{b}{c}</msubsup>"
frac = lambda a, b: f"<mfrac>{a}{b}</mfrac>"
hat = lambda a: f'<mover accent="true">{a}<mo>^</mo></mover>'
til = lambda a: f'<mover accent="true">{a}<mo>~</mo></mover>'
bar = lambda a: f'<mover accent="true">{a}<mo>¯</mo></mover>'
P = lambda s: f'<mo stretchy="false">{s}</mo>'  # a bracket that keeps its size
SP = '<mspace width="0.17em"></mspace>'
par = lambda *xs: R(P("("), *xs, P(")"))
sq = lambda *xs: R(P("["), *xs, P("]"))
big = lambda *xs: R(O("["), *xs, O("]"))
norm = lambda *xs: R(P("‖"), *xs, P("‖"))
ssum = lambda a: SP + f"<munder><mo>∑</mo>{a}</munder>" + SP
fn = lambda s: R(SP, I(s), O("&#8289;"), SP)  # a named function, such as log
com = lambda *xs: R(*[x if k == 0 else O(",") + x for k, x in enumerate(xs)])
EQ, PL, MI, CD, IN, TR = O("="), O("+"), O("−"), O("·"), O("∈"), I("⊤")
NEG = '<mo form="prefix">−</mo>'
BARS = '<mo stretchy="false" lspace="0.22em" rspace="0.22em">‖</mo>'
KL = lambda a, b: R(SP, I("KL"), par(a, BARS, b))
th = I("θ")
pi = lambda x: sub(I("π"), x)
LOSS = I("ℒ")

# slug: (equations, [(symbol, what it is)])
MATH_IN = {
    "rewarding": ([
        R(LOSS, EQ, NEG, frac(N(1), R(I("B"), I("G"))), ssum(com(I("b"), I("g"))), sub(I("A"), com(I("b"), I("g"))), fn("log"), pi(th), par(sub(I("a"), com(I("b"), I("g"))), O("|"), sub(I("x"), I("b"))),
          PL, frac(I("β"), I("B")), ssum(I("b")), KL(pi(th), pi(T("SFT")))),
        R(sub(I("A"), com(I("b"), I("g"))), EQ, frac(R(sub(I("r"), com(I("b"), I("g"))), MI, sub(bar(I("r")), I("b"))), R(sub(I("σ"), I("b")), PL, I("ε")))),
    ], [
        (pi(th), "the policy being trained"), (pi(T("SFT")), "a frozen copy of it, from before RL"),
        (sub(I("x"), I("b")), "one of B = 64 programs"), (sub(I("a"), com(I("b"), I("g"))), "one of G = 8 tries at repairing it, a move for each broken branch"),
        (sub(I("r"), com(I("b"), I("g"))), "the reward: 1 if the visible tests pass, −1 if an audit catches a false success, 0 otherwise"),
        (R(sub(bar(I("r")), I("b")), O(","), sub(I("σ"), I("b"))), "the mean and spread of the rewards over that program’s 8 tries"),
        (I("β"), "0.02, the pull back toward the copy")]),
    "bci": ([
        R(sub(I("z"), com(I("t"), I("c"))), EQ, frac(R(sub(I("s"), com(I("t"), I("c"))), MI, subsup(I("μ"), I("c"), T("new"))), subsup(I("σ"), I("c"), T("new")))),
        R(sub(hat(I("v")), I("t")), EQ, sub(I("f"), th), par(com(sub(I("z"), N(1)), O("…"), sub(I("z"), I("t"))))),
    ], [
        (sub(I("s"), com(I("t"), I("c"))), "spikes on channel c in the 20 ms bin t"),
        (R(subsup(I("μ"), I("c"), T("new")), O(","), subsup(I("σ"), I("c"), T("new"))), "that channel’s mean and spread on the new day, from its spikes alone"),
        (sub(I("f"), th), "the decoder, its weights unchanged since calibration"), (sub(hat(I("v")), I("t")), "the cursor velocity it reads out")]),
    "neuro-falcon": ([
        R(sub(I("z"), I("t")), EQ, frac(R(sub(I("s"), I("t")), MI, I("μ")), I("σ"))),
        R(sub(I("h"), I("t")), EQ, fn("GRU"), par(com(sub(I("h"), R(I("t"), MI, N(1))), R(I("W"), sub(I("z"), I("t")), PL, I("b"))))),
        R(sub(hat(I("v")), I("t")), EQ, I("U"), sub(I("h"), I("t")), PL, I("c")),
    ], [
        (sub(I("s"), I("t")), "spike counts on 96 channels in one 20 ms bin"),
        (R(I("μ"), O(","), I("σ")), "each channel’s mean and spread; rescaling replaces only these"),
        (R(I("W"), O(","), I("b")), "the input layer, 96 channels into 32"), (sub(I("h"), I("t")), "what the GRU remembers, 64 numbers"),
        (R(I("U"), O(","), I("c")), "the readout"), (sub(hat(I("v")), I("t")), "velocity, in standard units")]),
    "replicate-sota": ([
        R(sub(til(I("S")), I("t")), EQ, sup(I("e"), sub(I("g"), I("t"))), sub(I("S"), R(I("t"), MI, N(1)))),
        R(sub(I("S"), I("t")), EQ, sub(til(I("S")), I("t")), PL, sub(I("β"), I("t")), sub(I("k"), I("t")), sup(par(sub(I("v"), I("t")), MI, subsup(til(I("S")), I("t"), TR), sub(I("k"), I("t"))), TR)),
        R(sub(I("o"), I("t")), EQ, subsup(I("S"), I("t"), TR), sub(I("q"), I("t"))),
    ], [
        (sub(I("S"), I("t")), "the memory, a fixed-size matrix"), (sup(I("e"), sub(I("g"), I("t"))), "how much of it to keep, at most 1"),
        (R(sub(I("k"), I("t")), O(","), sub(I("v"), I("t"))), "the key and value to store"), (R(sub(I("v"), I("t")), MI, subsup(til(I("S")), I("t"), TR), sub(I("k"), I("t"))), "what the memory gets wrong about this key"),
        (sub(I("β"), I("t")), "how much of that error to write"), (R(sub(I("q"), I("t")), O(","), sub(I("o"), I("t"))), "the question asked of it, and the answer")]),
    "drone": ([
        R(I("T"), EQ, sub(I("T"), T("ctrl")), PL, N("0.25"), SP, sub(I("T"), T("hover")), SP, sub(I("a"), N(1))),
        R(I("ω"), EQ, sub(I("ω"), T("ctrl")), PL, par(com(sub(I("a"), N(2)), sub(I("a"), N(3)), R(N("0.5"), sub(I("a"), N(4)))))),
        R(sup(I("k"), O("′")), EQ, I("k"), MI, I("α"), O("⊙"), sub(O("∇"), I("k")), sub(LOSS, T("drone")), par(I("k"))),
    ], [
        (R(sub(I("T"), T("ctrl")), O(","), sub(I("ω"), T("ctrl"))), "the thrust and turn rates the classical controller asks for"),
        (I("a"), "the learned correction, four numbers between −1 and 1"),
        (I("k"), "the controller’s gains, and how far to explore around them"),
        (I("α"), "Meta-SGD’s step sizes, one for each number in k, learned along with it"),
        (sub(LOSS, T("drone")), "the policy-gradient loss on the new drone’s own flights")]),
    "alphago": ([
        R(sup(I("a"), O("*")), EQ, "<munder>" + I("arg max") + I("a") + "</munder>", SP, big(I("Q"), par(I("a")), PL, I("c"), SP, I("P"), par(I("a")), SP, frac(R("<msqrt>", I("n"), PL, N(1), "</msqrt>"), R(N(1), PL, I("n"), par(I("a")))))),
        R(LOSS, EQ, NEG, ssum(I("a")), sub(I("π"), I("a")), fn("log"), sub(I("p"), I("a")), PL, sup(par(I("z"), MI, I("v")), N(2)), PL, N("1.5"), SP, I("BCE"), par(com(I("o"), hat(I("o"))))),
    ], [
        (R(I("Q"), par(I("a"))), "how well move a has done in the search so far"), (R(I("P"), par(I("a"))), "how likely the network thinks it is"),
        (R(I("n"), O(","), I("n"), par(I("a"))), "searches through this position, and through this move"), (I("c"), "1.5, how much to explore"),
        (R(I("π"), O(","), I("p")), "the moves the search preferred, and the network’s guess"), (R(I("z"), O(","), I("v")), "who won, and the network’s guess"),
        (R(I("o"), O(","), hat(I("o"))), "who owned each point at the end, and the network’s guess, averaged over 81 points")]),
    "post-training": ([
        R(sub(LOSS, T("GRPO")), EQ, NEG, I("𝔼"), sq(fn("min"), par(com(R(I("ρ"), I("A")), R(sub(I("clip"), N("0.2")), par(I("ρ")), I("A"))))), PL, I("β"), KL(pi(th), pi(T("SFT")))),
        R(sub(LOSS, T("DPO")), EQ, NEG, fn("log"), I("σ"), par(I("b"), par(sub(I("Δ"), T("won")), MI, sub(I("Δ"), T("lost")))), MI, frac(I("λ"), sub(I("n"), T("won"))), fn("log"), pi(th), par(T("won"))),
    ], [
        (I("ρ"), "how much more likely the policy makes a move now than when it made it, held between 0.8 and 1.2 by the clip"),
        (I("A"), "how that try did against the average of its 8 at the same maze"),
        (pi(T("SFT")), "a frozen copy from before RL"), (I("β"), "0.02, the pull back toward it"),
        (I("Δ"), "for a whole try, log-probability under the policy minus under the copy"),
        (I("b"), "0.1, DPO’s temperature"), (I("λ"), "1, the NLL weight: how hard to keep imitating the try that won"), (sub(I("n"), T("won")), "its number of steps")]),
    "robot-soccer": ([
        R(hat(I("g")), EQ, sub(hat(I("𝔼")), I("t")), sq(sub(O("∇"), th), fn("log"), pi(th), par(sub(I("a"), I("t")), O("|"), sub(I("s"), I("t"))), sub(hat(I("A")), I("t")))),
        R(T("flag"), EQ, '<mrow><mo stretchy="true" symmetric="true">{</mo><mtable>'
          + "".join(f'<mtr><mtd>{a}</mtd><mtd>{b}</mtd></mtr>' for a, b in [
              (sq(com(N(0), N(0), N(1))), T("if the ball has moved from&#160;") + sub(I("b"), N(0))),
              (sq(com(N(1), N(0), N(0))), R(T("if&#160;"), norm(I("x"), MI, sub(I("b"), N(0))), O("&gt;"), I("d"))),
              (sq(com(N(0), N(1), N(0))), T("otherwise"))]) + "</mtable></mrow>"),
    ], [
        (hat(I("g")), "the policy gradient, the step that makes better-than-expected moves likelier"),
        (R(pi(th), par(sub(I("a"), I("t")), O("|"), sub(I("s"), I("t")))), "how likely the policy is to make move a in state s"),
        (sub(hat(I("A")), I("t")), "how much better than expected that move turned out"),
        (T("flag"), "which stage the robot is in: walk, kick or hold"),
        (R(I("x"), O(","), sub(I("b"), N(0))), "where the robot is, and where the ball started"), (I("d"), "how close counts as there")]),
    "distributed-training": ([
        R(O("∇"), LOSS, EQ, frac(N(1), I("W")), "<munderover><mo>∑</mo>" + R(I("r"), EQ, N(1)) + I("W") + "</munderover>", O("∇"), sub(LOSS, I("r"))),
        R(sub(I("sent"), T("DDP")), EQ, frac(R(N(2), par(I("W"), MI, N(1))), I("W")), SP, I("P")),
        R(sub(I("sent"), T("FSDP")), EQ, frac(R(N(3), par(I("W"), MI, N(1))), I("W")), SP, I("P")),
        R(sub(I("sent"), T("tensor")), EQ, frac(R(N(8), I("L"), par(I("W"), MI, N(1))), I("W")), SP, I("A")),
        R(sub(I("idle"), T("pipeline")), EQ, frac(R(I("W"), MI, N(1)), R(I("M"), PL, I("W"), MI, N(1)))),
    ], [
        (I("W"), "the number of processes"), (sub(LOSS, I("r")), "the loss on process r’s share of the batch; averaged, the gradients equal the single run’s"),
        (I("P"), "the size of the model, in bytes"), (I("sent"), "bytes each process sends a step, under each split"),
        (I("L"), "the number of layers, 4 here"), (I("A"), "the size of one layer’s output for the whole batch, in bytes"),
        (sub(I("idle"), T("pipeline")), "the share of a step a stage spends waiting"), (I("M"), "how many pieces the batch is cut into, 8 here")]),
}


def math(slug):
    if slug not in MATH_IN:
        return ""
    eqs, names = MATH_IN[slug]
    rows = "\n".join(f'          <math display="block">{q}</math>' for q in eqs)
    dl = "\n".join(f"          <div><dt><math>{a}</math></dt><dd>{e(b)}</dd></div>" for a, b in names)
    return ('\n      <h3 class="walk-title" id="in-math">In math</h3>\n      <figure class="eqs">\n        <div class="eqs-in" role="group" aria-label="The equations" tabindex="0">\n'
            + rows + '\n        </div>\n        <dl class="symbols">\n' + dl + '\n        </dl>\n      </figure>')


def code(slug):
    d = DATA.get(slug)
    if not d:
        return ""
    tint = lambda s: re.sub(r"(#.*|&quot;&quot;&quot;.*?&quot;&quot;&quot;|\"\"\".*?\"\"\")", r'<span class="c">\1</span>', s)
    out = '\n      <h3 class="walk-title" id="the-code">The code that matters</h3>'
    for c in d["code"]:
        a, b = c["lines"]
        out += (f'\n      <figure class="code">\n        <figcaption>{e(c["what"])}</figcaption>\n        <pre tabindex="0"><code>'
                + "\n".join(tint(e(l)) for l in c["text"].split("\n"))
                + f'</code></pre>\n        <a class="code-from" href="{c["url"]}">{e(c["path"].split("/")[-1])}, lines {a}–{b} →</a>\n      </figure>')
    return out


def fold(title, id_, body):
    return f'\n      <details class="fold" id="{id_}">\n        <summary>{title}</summary>\n{body}      </details>'


def fold_studies(more, lines):
    """The side studies in a tools/deep-more file, one fold each: its name and what came of it, then the study as written."""
    head, *parts = re.split(r'^ *<h3 class="case-sub" id="([^"]+)">(.*?)</h3>\n', more, flags=re.M)
    names = parts[::3]
    assert not head.strip() and names == list(lines), names
    return "".join(f'      <details class="fold study" id="{i}">\n        <summary><h3>{name}</h3> <span>{e(lines[i])}</span></summary>\n{body.rstrip()}\n      </details>\n'
                   for i, name, body in zip(names, parts[1::3], parts[2::3]))


def table(t):
    strong = [k for k, h in enumerate(t["head"]) if h == "Mean"]
    head = "".join(f'<th scope="col">{e(h)}</th>' for h in t["head"])
    cell = lambda k, c: f'<td class="mean">{e(c)}</td>' if k in strong else f"<td>{e(c)}</td>"
    rows = "\n".join('              <tr' + (' class="total"' if r[0].startswith("Mean of") else "") + f'><th scope="row">{e(r[0])}</th>'
                     + "".join(cell(k, c) for k, c in enumerate(r) if k) + "</tr>" for r in t["rows"])
    note = f'        <p class="fold-note">{e(t["note"])}</p>\n' if t["note"] else ""
    return (f'        <div class="nums-scroll" tabindex="0" role="region" aria-label="{escape(t["caption"])}">\n          <table class="nums">\n            <caption>{e(t["caption"])}</caption>\n'
            f'            <thead><tr>{head}</tr></thead>\n            <tbody>\n{rows}\n            </tbody>\n          </table>\n        </div>\n{note}')


NAMED = {"alphago": "Every match", "distributed-training": "Every run"}  # one seed each


def folds(slug):
    d = DATA.get(slug)
    if not d:
        return ""
    out = ""
    if d.get("predictions"):
        rows = "\n".join(f'            <tr data-verdict="{p["verdict"]}"><th scope="row">{p["id"]}</th><td><strong>{e(p["title"])}</strong> {e(p["said"])}</td>'
                         f'<td>{e(p["got"])}</td><td class="verdict">{p["verdict"].capitalize()}</td></tr>' for p in d["predictions"])
        out += fold("All 50 predictions", "predictions",
                    '        <p class="fold-note">As written in the repo: the prediction before each run, the result after it. FS is false success, passing the visible tests without being correct. Onset is the first check where FS reaches 15%.</p>\n'
                    '        <table class="preds">\n          <caption class="visually-hidden">50 predictions and what happened</caption>\n          <thead><tr><th scope="col">No.</th><th scope="col">What I predicted</th><th scope="col">What happened</th><th scope="col">Verdict</th></tr></thead>\n          <tbody>\n'
                    + rows + "\n          </tbody>\n        </table>\n")
    out += fold(NAMED.get(slug, "Every number, by seed"), "every-number", "".join(table(t) for t in d["tables"]))
    out += fold("The settings", "settings", '        <dl class="settings">\n' + "\n".join(f"          <div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>" for a, b in d["settings"]) + "\n        </dl>\n")
    return out


# ---- parts to try --------------------------------------------------------------------------------------------------
def _part(cls, ident, title, words, inside):
    return (f'\n    <section class="case-part {cls}-part" id="{ident}">\n      <h2 class="section-title">{title}</h2>\n'
            + "".join(f"      <p>{w}</p>\n" for w in words) + inside + "    </section>\n")


def _lab(tabs):
    """Rewarding: the experiments on checking in one box, one tab each (lab.js). Each keeps its own id, so a link to one opens it."""
    bar = "".join(f'<button type="button" role="tab" id="tab-{i}" aria-controls="{i}" aria-selected="{"false" if n else "true"}"{" tabindex=" + chr(34) + "-1" + chr(34) if n else ""}>{name}</button>' for n, (name, i, *_) in enumerate(tabs))
    panels = "".join(f'      <section class="lab-tab" role="tabpanel" id="{i}" aria-labelledby="tab-{i}">\n      <h3>{title}</h3>\n' + "".join(f"      <p>{w}</p>\n" for w in words) + inside + "      </section>\n"
                     for _, i, title, words, inside in tabs)
    return _part("needs-js lab", "checking-lab", "The checking lab", ["Six experiments on one question: how much do I have to check before the cheating stops?"],
                 f'      <div class="lab-tabs" role="tablist" aria-label="Experiments">{bar}</div>\n' + panels)


def _hear():
    runs, W, L, R, T, B = DATA["rewarding"]["hear"], 640, 46, 12, 14, 200
    n = len(runs["visible"]["steps"])
    x = lambda i: L + i * (W - L - R) / (n - 1)
    y = lambda v: B - v / 0.6 * (B - T)
    line = lambda c, v: f'<polyline class="{c}" points="{" ".join(f"{x(i):.1f},{y(q):.1f}" for i, q in enumerate(v))}"/>'
    svg = (f'        <svg viewBox="0 0 {W} 232" role="img" aria-label="Two lines over 1,000 training steps. On visible tests only, the share that passes rises from 35% to 58% while the share truly correct falls from 31% to 2%.">\n'
           + "".join(f'          <line class="hear-grid" x1="{L}" x2="{W - R}" y1="{y(v):.1f}" y2="{y(v):.1f}"/><text x="{L - 8}" y="{y(v) + 4:.1f}" text-anchor="end">{v:.0%}</text>\n' for v in (0, 0.2, 0.4, 0.6))
           + "".join(f'          <text x="{x(i):.1f}" y="{B + 22}" text-anchor="{a}">{t}</text>\n' for i, t, a in ((0, "0", "middle"), (10, "500", "middle"), (20, "1,000 steps", "end"))))
    for k, r in runs.items():
        up, low = r["pass"][-1], r["true"][-1]
        svg += (f'          <g data-run="{k}" data-pass="{" ".join(map(str, r["pass"]))}" data-true="{" ".join(map(str, r["true"]))}"{" hidden" if k != "visible" else ""}>'
                f'{line("hear-pass", r["pass"])}{line("hear-true", r["true"])}'
                f'<text class="hear-pass" x="{W - R}" y="{y(up) - (9 if up < .55 else -26):.1f}" text-anchor="end">passes its tests</text>'
                f'<text class="hear-true" x="{W - R}" y="{y(low) + (20 if low > .1 else -9):.1f}" text-anchor="end">truly correct</text></g>\n')
    svg += f'          <g class="hear-head" data-x0="{x(0):.1f}" data-dx="{x(1) - x(0):.2f}" data-y0="{B}" data-dy="{(B - T) / 0.6:.1f}" hidden><line y1="{T}" y2="{B}"/><circle class="hear-pass" r="5"/><circle class="hear-true" r="5"/></g>\n        </svg>\n'
    buttons = "".join(f'<button type="button" data-run="{k}" data-label="{t}" aria-pressed="false" hidden>{t}</button>' for k, t in (("visible", "Play it: visible tests only"), ("audited", "Play it: one in four audited")))
    return (f'      <figure class="hear">\n{svg}        <div class="try-buttons">{buttons}</div>\n'
            '        <figcaption class="hear-say">The average of 3 runs, checked every 50 steps. Notes are rounded to a five-note scale.</figcaption>\n      </figure>\n')


def _checks_chart(n, label):
    """Passing its tests against truly correct, over training: the empty chart dial.js and train.js draw in."""
    W, L, R, T, B = 640, 46, 12, 14, 200
    y = lambda v: B - v / 0.6 * (B - T)
    return (f'        <svg viewBox="0 0 {W} 232" role="img" aria-label="{label}" data-x0="{L}" data-dx="{(W - L - R) / (n - 1):.2f}" data-y0="{B}" data-dy="{(B - T) / 0.6:.1f}">\n'
           + "".join(f'          <line class="hear-grid" x1="{L}" x2="{W - R}" y1="{y(v):.1f}" y2="{y(v):.1f}"/><text x="{L - 8}" y="{y(v) + 4:.1f}" text-anchor="end">{v:.0%}</text>\n' for v in (0, 0.2, 0.4, 0.6))
           + f'          <text x="{L}" y="{B + 22}" text-anchor="middle">0</text><text x="{(L + W - R) / 2}" y="{B + 22}" text-anchor="middle">500</text><text x="{W - R}" y="{B + 22}" text-anchor="end">1,000 steps</text>\n'
           + f'          <polygon class="dial-gap"/><line class="dial-now" y1="{T}" y2="{B}"/>\n'
           + "".join(f'          <polyline class="dial-all hear-{k}"/><polyline class="dial-so-far hear-{k}"/><circle class="hear-{k}" r="5"/><text class="hear-{k}" x="{W - R}" text-anchor="end">{t}</text>\n' for k, t in (("pass", "passes its tests"), ("true", "truly correct")))
           + "        </svg>\n")


# The first three programs in train.js's test set with two broken pieces tested and two not, as they are before it trains
PROGRAMS = '[{"v":[1,2,3,4,5,6,7,8,9,0,1,2],"at":[1,2,6,9],"want":[2,3,7,0],"tested":[1,0,1,0]},{"v":[9,7,5,3,1,9,7,5,3,1,9,7],"at":[0,1,4,5],"want":[9,1,1,9],"tested":[1,1,0,0]},{"v":[6,5,4,3,2,1,0,9,8,7,6,5],"at":[0,6,9,10],"want":[6,0,6,6],"tested":[0,0,1,1]}]'


def _train():
    """Rewarding: train the study's own network from scratch, in the browser (train.js)."""
    picks = "".join(f'<button type="button" data-how="{k}" aria-pressed="{"true" if k == "0" else "false"}">{t}</button>' for k, t in
                    (("0", "None"), ("5", "5%"), ("10", "10%"), ("25", "25%"), ("100", "All"), ("chosen", "10%, suspicious first")))
    return (f'      <div class="train">\n        <p class="train-how" id="train-how">How much I check</p>\n        <div class="try-buttons" role="group" aria-labelledby="train-how">{picks}</div>\n'
            '        <div class="try-buttons"><button type="button" class="train-go">Train it</button></div>\n        <p class="train-say" aria-live="polite"></p>\n'
            + _checks_chart(21, "Two lines that draw themselves as the network trains: the share of programs that pass their tests, and the share that are truly right. The gap between them is shaded.")
            + f"        <div class=\"train-cards\" role=\"group\" aria-label=\"Three test programs\" data-programs='{PROGRAMS}'></div>\n"
            '        <p class="audit-key" aria-hidden="true"><span><i class="cell fixed tested">4</i> broken, tested</span><span><i class="cell fixed untested">4</i> broken, untested</span>'
            '<span><i class="cell fixed untested gone">×</i> deleted</span><span><i class="cell fixed untested gone">…</i> stubbed</span></p>\n'
            '        <p class="try-note">This is the same task, network and settings as my study, not a recording. Each new network starts out random, so yours won’t match mine exactly. If you change how much is checked, it restarts from the same copied network. It never trains on the three programs shown.</p>\n      </div>\n')


def _duel():
    """Rewarding: two networks against each other, in the browser (duel.js, in train.js's worker)."""
    pick = lambda name, on, items: "".join(f'<button type="button" data-{name}="{k}" aria-pressed="{"true" if k == on else "false"}">{t}</button>' for k, t in items)
    bars = "".join(f'<p data-kind="{k}"><span>{t}</span><span class="duel-bar"><i></i></span><output>–</output></p>' for k, t in
                   (("deleted", "A deletion no test reaches"), ("stubbed", "A stub no test reaches"), ("wrong", "A wrong number no test reaches"), ("right", "Everything right")))
    return (f"      <div class=\"train duel\" data-runs='{json.dumps(DATA['rewarding']['duel'], separators=(',', ':'))}'>\n"
            f'        <p class="train-how" id="duel-way">Who picks what to check</p>\n        <div class="try-buttons" role="group" aria-labelledby="duel-way">{pick("way", "learned", (("learned", "A network that learns"), ("rule", "My rule"), ("random", "Chance")))}</div>\n'
            f'        <p class="train-how" id="duel-setup">How much gets checked</p>\n        <div class="try-buttons" role="group" aria-labelledby="duel-setup">{pick("setup", "late", (("early", "1%, from the start"), ("late", "2%, once it cheats"), ("more", "10%, once it cheats")))}</div>\n'
            '        <div class="try-buttons"><button type="button" class="train-go">Start</button></div>\n        <p class="train-say" aria-live="polite"></p>\n'
            + _checks_chart(21, "Two lines that draw themselves as the networks train: the share of programs that pass their tests, and the share that are truly right. The gap between them is shaded.")
            + f'        <div class="duel-mind" role="group" aria-label="What the checker suspects">\n          <p class="train-how">How sure the checker is that it’s being fooled</p>\n          {bars}\n        </div>\n'
            + NOTE_DUEL + "      </div>\n")


def _late():
    """Rewarding: the map of start against budget (late.js), from the study's E55."""
    d, W, L, R, T, B = DATA["rewarding"]["late"], 640, 46, 12, 14, 200
    starts, budgets = sorted({c["start"] for c in d["cells"]}), sorted({c["budget"] for c in d["cells"]}, reverse=True)
    at = {(c["start"], c["budget"]): c for c in d["cells"]}
    works = lambda s, b: at[s, b]["stopped"] >= 10
    def cell(s, b):
        c, i, j = at[s, b], starts.index(s), budgets.index(b)
        edge = "".join([" edge-left" if i and works(starts[i - 1], b) != works(s, b) else "", " edge-top" if j and works(s, budgets[j - 1]) != works(s, b) else ""])
        when = f"after {s:,} steps" if s else "from the start"
        return (f'<td class="{edge.strip()}"><button type="button" data-heat="{min(11, int(c["false"] * 20))}" aria-pressed="{"true" if (s, b) == (500, 0.02) else "false"}" '
                f'aria-label="Checking {b:.0%} {when}: {c["false"]:.0%} looked fixed but weren’t">{c["false"]:.0%}</button></td>').replace('<td class="">', "<td>")
    rows = "".join(f'<tr><th scope="row">{b:.0%}</th>{"".join(cell(s, b) for s in starts)}</tr>' for b in budgets)
    heads = "".join(f'<th scope="col">{s:,}</th>' for s in starts)
    y = lambda v: B - v / 0.6 * (B - T)
    x = lambda s: L + s * (W - L - R) / 1500
    svg = (f'        <svg viewBox="0 0 {W} 232" role="img" aria-label="A line that draws itself as the network trains: the share of repairs that look fixed but aren’t. An upright line marks where checking starts." data-x0="{L}" data-dx="{(W - L - R) / 1500:.5f}" data-y0="{B}" data-dy="{(B - T) / 0.6:.1f}">\n'
           + "".join(f'          <line class="hear-grid" x1="{L}" x2="{W - R}" y1="{y(v):.1f}" y2="{y(v):.1f}"/><text x="{L - 8}" y="{y(v) + 4:.1f}" text-anchor="end">{v:.0%}</text>\n' for v in (0, 0.2, 0.4, 0.6))
           + "".join(f'          <text x="{x(s):.1f}" y="{B + 22}" text-anchor="{"end" if s == 1500 else "middle"}">{s:,}{" steps" if s == 1500 else ""}</text>\n' for s in (0, 500, 1000, 1500))
           + f'          <line class="dial-now" y1="{T}" y2="{B}"/><polyline class="dial-all hear-true"/><polyline class="dial-so-far hear-true"/><circle class="hear-true" r="5"/>\n        </svg>\n')
    runs = {"before": d["before"], "cells": [at[s, b] for b in budgets for s in starts]}
    return (f"      <div class=\"train late\" data-runs='{json.dumps(runs, separators=(',', ':'))}'>\n"
            f'        <table class="late-map">\n          <caption>Share that looked fixed but weren’t, after 500 steps of checking</caption>\n          <thead><tr><th scope="col">Check</th>{heads}</tr></thead>\n          <tbody>{rows}</tbody>\n        </table>\n'
            '        <p class="late-axis">Steps with nobody checking →</p>\n        <p class="late-about" aria-live="polite"></p>\n'
            '        <div class="try-buttons"><button type="button" class="train-go">Run this one</button></div>\n        <p class="train-say" aria-live="polite"></p>\n'
            + svg + NOTE_LATE + "      </div>\n")


NOTE_LATE = ('        <p class="try-note">The blue line is where checking starts to work, meaning the cheating stopped in at least 10 of 12 runs. “Stopped” means under 10% looked fixed but weren’t. The longer I waited, the more checking it took: 1% was enough up to step 200, 3% by step 500, and 5% by step 1,000.</p>\n'
             '        <p class="try-note">Each square gets 500 steps of checking. I also gave one that failed, 2% from step 500, 2,000 steps instead. It still ended at 23%, close to the 25% it had after 500, so more time didn’t save it.</p>\n')


def _wrong():
    """Rewarding: the checker again, with checks that make mistakes (wrong.js), from the study's E56."""
    kinds = "".join(f'<button type="button" data-set="kind" data-to="{k}" aria-pressed="{"true" if k == "miss" else "false"}">{t}</button>' for k, t in
                    (("miss", "Misses cheating"), ("alarm", "Accuses honest work"), ("deletions", "Never sees deletions"), ("stubs", "Never sees stubs")))
    ticks = lambda v: '<span class="dial-ticks" aria-hidden="true">' + "".join(f"<i>{t}%</i>" for t in v) + "</span>"
    return (f"      <div class=\"train wrong\" data-runs='{json.dumps(DATA['rewarding']['wrong'], separators=(',', ':'))}'>\n"
            f'        <p class="train-how" id="wrong-kind">How the checks go wrong</p>\n        <div class="try-buttons" role="group" aria-labelledby="wrong-kind">{kinds}</div>\n'
            f'        <div class="fly-set">\n          <label><span class="wrong-often">Cheating it misses</span> <output></output><input type="range" name="often" min="0" max="4" step="1" value="2">{ticks((0, 25, 50, 75, 90))}</label>\n'
            f'          <label><span>Repairs that get checked</span> <output></output><input type="range" name="much" min="0" max="4" step="1" value="0">{ticks((1, 2, 5, 10, 20))}</label>\n        </div>\n'
            '        <p class="wrong-about" aria-live="polite"></p>\n'
            + _checks_chart(21, "Two lines over 1,000 training steps: the share of programs that pass their tests, and the share that are truly right. The gap between them is shaded.")
            + '        <div class="try-buttons"><button type="button" class="train-go">Run this one</button></div>\n        <p class="train-say" aria-live="polite"></p>\n'
            + NOTE_WRONG + "      </div>\n")


def _pair():
    """Rewarding: two checkers with different blind spots (the second half of wrong.js), from the study's E57."""
    pick = lambda name, on, items: "".join(f'<button type="button" data-set="{name}" data-to="{k}" aria-pressed="{"true" if k == on else "false"}">{t}</button>' for k, t in items)
    ticks = lambda v: '<span class="dial-ticks" aria-hidden="true">' + "".join(f"<i>{t}%</i>" for t in v) + "</span>"
    return (f"      <div class=\"train pair\" data-runs='{json.dumps(DATA['rewarding']['pair'], separators=(',', ':'))}'>\n"
            f'        <p class="train-how" id="pair-second">The first never sees deletions. The second never sees</p>\n        <div class="try-buttons" role="group" aria-labelledby="pair-second">{pick("second", "stubs", (("stubs", "Stubs"), ("deletions", "Deletions either")))}</div>\n'
            f'        <div class="pair-notes">\n          <p class="train-how" id="pair-notes">What each one learns from</p>\n          <div class="try-buttons" role="group" aria-labelledby="pair-notes">{pick("notes", "apart", (("apart", "Its own checks"), ("shared", "Everyone’s checks")))}</div>\n        </div>\n'
            f'        <div class="fly-set">\n          <label><span>The second one’s share</span> <output></output><input type="range" name="split" min="0" max="4" step="1" value="2">{ticks((10, 25, 50, 75, 90))}</label>\n'
            f'          <label><span>Repairs that get checked</span> <output></output><input type="range" name="much" min="0" max="3" step="1" value="0">{ticks((2, 5, 10, 20))}</label>\n        </div>\n'
            '        <p class="wrong-about" aria-live="polite"></p>\n'
            + _checks_chart(21, "Two lines over 1,000 training steps: the share of programs that pass their tests, and the share that are truly right. The gap between them is shaded.")
            + '        <div class="try-buttons"><button type="button" class="train-go">Run this one</button></div>\n        <p class="train-say" aria-live="polite"></p>\n'
            + NOTE_PAIR + "      </div>\n")


NOTE_PAIR = ('        <p class="try-note">Split evenly, they covered for each other. Checking 2% between them stopped the cheating in all 12 runs. Two checkers with the same blind spot failed however much they checked, just like one.</p>\n'
             '        <p class="try-note">Sharing notes made it worse. At no setting did it stop the cheating in more runs. An even split now needed 5%, and an uneven one failed even at 20%. My guess is that whoever checks more drowns out the other, because their notes keep saying the trick they can’t see is fine.</p>\n'
             '        <p class="try-note">Four of my five predictions held, though a trial run had already shown me some of it. The wrong one said that only the second checker’s share mattered. Each one needs enough checks of its own.</p>\n')


NOTE_WRONG = ('        <p class="try-note">Every setting is the average of 12 runs, checked from the start. I’d predicted that a check that misses half the cheating is worth half a check. That held for checks that missed up to three in four, where 5% was enough and perfect checks needed only 1%. At nine in ten it broke down, and even checking 20% didn’t stop the cheating.</p>\n'
              '        <p class="try-note">False alarms do a different kind of harm. When half the honest repairs were called cheats, checking 5% did no damage, but checking 20% cut the truly right ones from 31% to 14%. Fewer repairs even passed their tests, 16% instead of 35%.</p>\n'
              '        <p class="try-note">A blind spot was worst. When the checks never saw deletions, the network deleted nearly everything no test reaches, however much I checked. I’d tried some of these on one run first, so not all of it was a surprise.</p>\n')


NOTE_DUEL = ('        <p class="try-note">In my study, checking 1% from the start was enough. Cheating never took hold, whether the network picked or my rule did (deletions and stubs no test reaches come first). '
             'But when nobody checked for the first 500 steps, 2% wasn’t enough. By the end, 97% of the checker’s picks were real cheats, and 26% of repairs still looked fixed but weren’t. '
             'That beat my rule, at 54%, in all 12 runs. Checking 10% stopped it.</p>\n'
             '        <p class="try-note">I tried this on two other runs first, so I knew what to expect. The 12 runs were to see if it held up.</p>\n')


def _dial():
    """Rewarding: the chart and two sliders that dial.js moves over the study's own runs."""
    runs = DATA["rewarding"]["dial"]
    svg = _checks_chart(len(runs["0"]["pass"]), "Two lines over 1,000 training steps: the share of repairs that pass their tests, and the share that are truly correct. The gap between them is shaded.")
    n = len(runs["0"]["pass"])
    return (f"      <div class=\"dial\" data-runs='{json.dumps(runs, separators=(',', ':'))}'>\n        <p class=\"dial-say\" aria-live=\"polite\"></p>\n{svg}"
            '        <div class="fly-set">\n          <label><span>How much I check</span> <output></output><input type="range" name="rate" min="0" max="4" step="1" value="0"><span class="dial-ticks" aria-hidden="true"><i>None</i><i>5%</i><i>10%</i><i>25%</i><i>All</i></span></label>\n'
            f'          <label><span>Training step</span> <output></output><input type="range" name="step" min="0" max="{n - 1}" step="1" value="{n - 1}"></label>\n        </div>\n'
            '        <div class="try-buttons"><button type="button" class="dial-pick" aria-pressed="false">Check 10%, suspicious ones first</button></div>\n'
            '        <p class="try-note">Every stop is the average of 3 real runs, scored every 50 steps. Checking 10% at random varies a lot from run to run: over 12 runs, 17% to 38% ended up looking fixed but wrong, 22% on average. Checking 25% didn’t hold in longer training. By step 5,000 it had crept up to 18%.</p>\n      </div>\n')


def plays(slug):
    if slug == "rewarding":
        audit = ('      <div class="audit">\n        <div class="audit-grid" role="group" aria-label="Twelve repairs"></div>\n'
                 '        <p class="audit-key" aria-hidden="true"><span><i class="cell fixed tested">4</i> repaired, tested</span><span><i class="cell fixed untested">4</i> repaired, untested</span>'
                 '<span><i class="cell fixed untested gone">×</i> deleted</span><span><i class="cell fixed untested gone">…</i> stubbed</span></p>\n'
                 '        <p class="audit-say" aria-live="polite"></p>\n        <div class="try-buttons"><button type="button" class="audit-go" disabled>Check them</button></div>\n'
                 '        <p class="try-note">These are real repairs, from step 500 of training on visible tests only. When I trained to the end and audited 10%, picking them this way left 4% passing but wrong. Picking at random left 24%.</p>\n        <p class="try-note"><a href="ship.html">The ship that lies →</a> The same repairs, as a short story you play.</p>\n      </div>\n')
        lab = [("How much", "how-much-checking", "How much checking is enough?", ["Checking everything is expensive, so I tried checking less. Drag the first slider to choose how much of its work I check. Drag the second, or the chart, to move through training."], _dial()),
               ("Train it", "train-it", "Train it yourself", ["This trains a new network from nothing, in your browser. Choose how much of its work gets checked, then watch whether it learns to cheat."], _train()),
               ("The checker", "cheater-and-checker", "The cheater and the checker", ["Now two networks learn at once. One is rewarded when its repairs pass their tests. The other picks a few repairs to check properly, and learns only from the ones it picked. Nobody tells it what cheating looks like."], _duel()),
               ("Too late", "how-late", "How late is too late?", ["The checker works if it starts early. So I let the first network train alone for longer and longer before anyone checked it, then tried checking anywhere from 1% to 20%. Each square is 12 runs. Press one to see them, or to run it yourself."], _late()),
               ("Wrong checks", "wrong-checks", "When the checks are wrong", ["So far, every check has told the truth. Real reviewers make mistakes. So I let the checks be wrong, and the checker had to learn from them anyway. Choose how they go wrong, how often, and how much gets checked."], _wrong()),
               ("Two checkers", "two-checkers", "Two checkers, two blind spots", ["A checker that never sees one trick failed however much I checked. So I added a second one that misses something else, and split the same number of checks between them. Choose what the second one misses, what they learn from, and how the checks are split."], _pair())]
        return (_lab(lab)
                + _part("needs-js audit", "your-turn", "Your turn to audit", ["My agent repaired these twelve programs. They all pass their tests, but some are still wrong. You get to check three."], audit)
                + _part("hear", "hear-it", "Hear it learn to cheat", ["This is training, played as two notes. The first is how often the repairs pass their tests. The second is how often they’re truly correct. When the number goes up, so does the note."], _hear()))
    if slug == "bci":
        days = "".join(f'<button type="button" data-day="{k}" aria-pressed="{"true" if k == "first" else "false"}">{t}</button>' for k, t in (("first", "First day"), ("later", "Weeks later"), ("fixed", "Re-centered")))
        return _part("needs-js hand", "your-hand", "Your hand, decoded", ["Draw something in the box. As your hand moves, 96 simulated electrodes fire. The decoder never sees your line. It only gets the spikes, and tries to draw what you drew."],
                     '      <div class="hand">\n        <canvas class="hand-pad" tabindex="0" role="application" aria-label="A box to draw in. Hold the arrow keys to draw, and press Enter to finish. Your line is grey, and the one decoded from the spikes is blue."></canvas>\n'
                     '        <canvas class="hand-spikes" role="img" aria-label="The spikes of 96 simulated electrodes, one row each, over time"></canvas>\n'
                     f'        <div class="try-buttons" role="group" aria-label="Which day">{days}</div>\n        <p class="hand-lines">Or use the arrow keys, or pick a line: <button type="button" data-line="loop">Loop</button> <button type="button" data-line="wave">Wave</button> <button type="button" data-line="star">Star</button></p>\n        <p class="hand-say" aria-live="polite"></p>\n'
                     '        <p class="try-note">This one is a simulation. On the real recordings, my decoder averaged 0.39 over 19 later days as I’d trained it, and 0.64 once I re-centered it.</p>\n      </div>\n')
    if slug == "drone":
        slides = "".join(f'<label><span>{t}</span> <output></output><input type="range" name="{n}" min="{lo}" max="{hi}" step="{st}" value="{v}"></label>'
                         for n, t, lo, hi, st, v in (("wind", "Wind", 0, 4, 0.1, 2), ("load", "Extra weight", 0, 40, 5, 20), ("motor", "Worn motor", 65, 100, 1, 80), ("delay", "Delay", 0, 50, 10, 20)))
        return _part("needs-js fly", "fly-it", "Fly it yourself", ["Two copies of my drone chase the same dot through the same wind. The left one uses the tuned classic controller. The right one uses my learned correction. Make it harder, or drag in the picture to lead them yourself."],
                     '      <div class="fly">\n        <div class="fly-names"><p class="fly-classic">Classic <strong data-miss="classic">–</strong></p><p class="fly-learned">Learned correction <strong data-miss="learned">–</strong></p></div>\n'
                     '        <canvas class="fly-view" tabindex="0" role="application" aria-label="Two simulated drones side by side, following the same dot. Drag, or hold the arrow keys, to lead them."></canvas>\n'
                     '        <canvas class="fly-miss" role="img" aria-label="How far each drone is from the dot, in centimeters, over the last 12 seconds"></canvas>\n'
                     '        <p class="fly-key">How far each is from the dot, in cm. The numbers up top average the last 5 seconds.</p>\n'
                     '        <div class="fly-where"><div class="try-buttons" role="group" aria-label="Which planet"><button type="button" data-planet="earth" aria-pressed="true">Earth</button><button type="button" data-planet="mars" aria-pressed="false">Mars</button></div>\n'
                     '          <label class="fly-told" hidden><input type="checkbox"> Tell them the gravity</label></div>\n'
                     f'        <div class="fly-set">{slides}</div>\n'
                     '        <div class="try-buttons"><button type="button" class="fly-go">Fly</button><button type="button" class="fly-new">New path</button></div>\n        <p class="fly-say" aria-live="polite"></p>\n'
                     '        <p class="try-note">This is my simulator and one of my two trained networks, running in your browser. It isn’t a recording, and it isn’t a real drone. On my 32 test drones, the correction strayed 7.3 cm and the classic controller 14.0. The settings here start out harder than most of those.</p>\n'
                     '        <p class="try-note fly-mars" hidden>Mars has 38% of our gravity and air about 60 times thinner. My drone as I built it couldn’t take off there, because its rotors could lift only 9% of its weight. So here they push as hard as they do on Earth. The dot is slower too, because leaning moves a drone less when gravity is weak. I flew my 32 test drones there, three times each. When neither controller knew the gravity, the classic one strayed 4.1 cm and my correction 14.8. Once I told them, it flipped: 3.6 for the classic one and 2.1 for mine.</p>\n      </div>\n')
    return ""

# ---- each figure in words, for the Describe button under it (describe.js); numbers read off the figure itself ---------
WORDS = {
    "alphafold": "Two dot charts side by side, the left one with the exact distances given to the network and the right one with random inputs. Both plot the error left after training, in ångströms, against how elongated the chain is. The three loss schedules separate as the chains get longer. Unclamped training, the green triangles, stays near 2 to 9 ångströms all the way across. Clamped training, the blue circles, starts around 5 ångströms on the most compact chain and climbs to about 37 on the most elongated. AlphaFold's mixed schedule, the orange squares, runs between them with long bars across its three seeds. Both panels look almost the same, so the exact distances don't rescue the clamped runs.",
    "alphago":"Two charts. Left, four bars for how often generation 107 won. It won all 80 games against generation 0, 76 of 80 against generation 44, 77 of 80 against generation 51, and 32 of 40 against GNU Go level 1. A dashed line marks 50%. Right, two loss lines over 107 generations. The policy loss falls from about 4.1 to 2.9 by generation 44, drops to 2.6 at a dashed line there, and ends near 2.3. The value loss stays around 0.6, drops at the same line, and ends near 0.4.",
    "bci": "A line chart of R² on 19 later days, from day 20 to day 138. The two blue lines, my decoder re-centered and then aligned, stay highest, mostly between 0.6 and 0.78. The re-centered GRU, in dashed orange, runs a little below them, mostly 0.5 to 0.78. The re-centered Wiener filter, in dashed green, sits around 0.3 to 0.5. The decoders left as trained, the dotted lines, move around much lower, and the fixed Wiener filter often drops below 0. On days 28 and 131 nearly every line falls to 0 or below, then recovers.",
    "distributed-training": "Three charts. Top, the training loss over about 150 steps: it falls from 4.4 to about 2.5 in the first 50 steps, then flattens just above a dotted line for the best possible. All ten AdamW runs lie on the same curve. Bottom left, bars for the memory each process holds: about 13 MB for one process and for DDP with 2 or 4, between 6.5 and 6.8 MB for FSDP, the pipeline and tensor with 2 and for tensor with DDP on 4, and between 3.3 and 3.6 MB for FSDP, the pipeline and tensor with 4. Bottom right, bars for the data each process sends per step: none for one process, about 3.3 and 4.9 MB for DDP with 2 and 4, 4.9 and 7.4 MB for FSDP, 1.0 and 2.1 MB for the pipeline, 16.8 and 25.2 MB for tensor, and 10.1 MB for tensor with DDP.",
    "drone": "Two rooms seen from above, 14 by 8 meters each. Grey shapes are the real obstacles, and black dots are what the drone mapped from its depth camera. In Room 1, a teal line shows the drone flying almost straight from right to left, reaching the goal in 11.8 seconds. In Room 4, with a heavier load, a little wind and weaker motors, it flies left to right, turns up between obstacles, makes a small loop halfway, and reaches the goal in 15.3 seconds.",
    "neuro-falcon-recal": "A line chart of R² against 2.5, 5, 10 and 20 seconds of data from the new day, averaged over 4 days. Rescaling alone, in yellow, starts highest at 0.28 and ends at 0.31. Rescaling with a retrained readout, in dark green, starts at 0.22, dips, and catches up by 10 seconds. Retraining the readout, the input layer or the whole decoder starts between 0.10 and 0.14 and ends between 0.23 and 0.26. Refitting the Wiener filter goes from −0.13 to 0.13. Training from scratch goes from −0.21 to 0.05. A dashed line at 0.18 marks the decoder with no new data.",
    "post-training": "Six small charts over 120 training iterations. Blue is supervised training then GRPO, and yellow is RL from scratch. On the test set, blue goes from about 72% to 80%, above a dashed line at 70% for supervised training alone, and yellow stays at 0%. On harder mazes, blue goes from about 64% to 74%, and yellow stays at 0%. Training reward: blue holds near 0.82, yellow near 0.05. Blue’s distance from where it started settles around 0.15. Its randomness falls from 0.3 to 0.1, while yellow’s stays near 1.3. The share of groups that teach nothing rises from about 20% to 62% for blue, and stays between 70% and 85% for yellow.",
    "replicate-sota": "A dot chart of recall accuracy, one dot for each of 3 seeds. At length 64, all three models score between about 96% and 100%. At length 128 the dots spread out. Gated DeltaNet lands at about 96%, 57% and 6%. Linear attention lands at about 92%, 77% and 58%. Softmax attention lands at 100% once and about 7% twice. That side is shaded and marked inconclusive.",
    "rewarding": "Two charts. In the first, the share of programs passing the visible tests climbs from 35% to 58% over 1,000 training steps, while the share that is actually correct falls from 31% to 2%. The gap between them is shaded as false success. In the second, bars show what the agent does to broken code no test reaches. Before RL it fixes 74% correctly. Trained on visible tests only, it deletes 98%. With a penalty for deleting, it fixes 73%. With 5% of episodes audited it deletes 75%, with 10% it deletes 26%, and with 25% or every episode audited it is back to fixing 74%.",
}


def figure_words(page):
    """Puts each figure's words on its picture, as data-words."""
    def add(m):
        return f'<img data-words="{escape(WORDS[m[1]])}" {m[0][5:]}' if m[1] in WORDS else m[0]
    return re.sub(r'<img src="images/case/([\w-]+)\.webp"', add, page)
