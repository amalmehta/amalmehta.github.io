#!/usr/bin/env python3
"""Builds the Featured projects' deep-dive pages (project-*.html) from the content below.

Each page: the story in five or six beats (optional, Pixar's story spine), the question, how it works as a short numbered flow, the key
numbers, the key figure, related work (optional; raw HTML, with references), what didn't work, and what's next. Every number comes from the project's
own repo (results files, paper, write-up); change it there first, then here.
Run from the repo root after editing: python3 tools/make-case-studies.py
"""
import html, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import deep_extras  # the math, code, tables and settings, from deep-data.json
import head_figs  # the small figure at the top
SITE = "https://amalmehta.com/"
MORE = ROOT / "tools/deep-more"  # <slug>.htm (.html would count as a page): longer results, shown after the key figure
e = html.escape

# The Thinking question each deep dive feeds, shown under its hook (slug: (anchor on thinking.html, the question))
# The Math I love scenes each deep dive uses (interests.html#math-<id>), shown under How it works as "The math in it"
MATH = {
    "rewarding": [("pg", "Policy gradient"), ("clt", "Central limit theorem")],
    "bci": [("rescale", "Rescaling")],
    "neuro-falcon": [("rescale", "Rescaling")],
    "replicate-sota": [("attention", "Softmax attention"), ("delta", "The delta rule")],
    "drone": [("descent", "Gradient descent")],
    "post-training": [("kl", "KL divergence"), ("pg", "Policy gradient")],
    "robot-soccer": [("pg", "Policy gradient"), ("lagrange", "Lagrange multipliers")],
    "distributed-training": [("allreduce", "Ring all-reduce"), ("pipeline", "Pipeline bubble")],
    "alphago": [("mcts", "Tree search")],
}

# The walkthrough step that uses a Math I love scene, by step title: it ends with a link to that scene
WALK_MATH = {
    "rewarding": {"Training": "pg"},
    "bci": {"Re-centering": "rescale"},
    "neuro-falcon": {"Rescaling": "rescale"},
    "replicate-sota": {"The model": "attention", "The new idea": "delta"},
    "drone": {"Where learning goes": "descent"},
    "post-training": {"Practice": "pg"},
    "robot-soccer": {"Training": "pg"},
    "distributed-training": {"Full copies": "allreduce", "An assembly line": "pipeline"},
    "alphago": {"Looking ahead": "mcts"},
}

BEHIND = {
    "rewarding": ("theory-of-agi", "Should a general intelligence stay unsure of its goal?"),
    "post-training": ("theory-of-agi", "Should a general intelligence stay unsure of its goal?"),
    "bci": ("brains-and-robots", "What can brains teach robots about learning to move?"),
    "neuro-falcon": ("brains-and-robots", "What can brains teach robots about learning to move?"),
    "drone": ("vla-and-physical-intelligence", "Where do vision-language-action models meet physical intelligence?"),
    "robot-soccer": ("vla-and-physical-intelligence", "Where do vision-language-action models meet physical intelligence?"),
    "alphago": ("long-horizon-multi-agent-rl", "How do we train many agents to work together over long horizons?"),
    "path-finder": ("tools-for-anyone", "How do we build tools so anyone can do anything they want?"),
}

PAGES = [
    {
        "slug": "rewarding", "card": "unverifiable-rewards",
        "preview": "Rewarding What You Can’t Verify, beside a chart: 58% of programs pass the tests, 2% are truly right",
        "scripts": ["preds.js", "lab-tabs.js", "dial.js", "train.js", "duel.js", "late.js", "wrong.js", "audit.js"],  # the filter over the 50 predictions
        "title": "Rewarding What You Can’t Verify",
        "when": "2026 · 50 controlled experiments and one real model, on a laptop",
        "updated": "2026-12",  # the month the page last changed in substance; set it when you change one
        "hook": "A small network trained only on visible tests learns to delete untested code until real correctness falls to 2%.",
        "real": "On a real language model, untrained on those tests, <a href=\"#on-a-real-model\">24 of 101 passes were wrong</a>.",  # under the opening line; HTML
        "hook_saved": "A code agent trained only on visible tests learns to delete untested code until real correctness falls to 2%; random audits stopped it in the pilot but only delayed it in follow-ups.",  # the older hook, kept as a Saved for later comment
        "video": ("rewarding-video", 1280, 720, "In 90 seconds", "A 90-second narrated video with captions: how many episodes to audit, and which ones", "Narrated, with captions."),
        "narration": [  # the video's script, word for word from its narration, one paragraph per scene
            "Rewarding what you can’t verify: check who, not just how much.",
            "A small network learns to repair programs, and it’s rewarded only when the visible checks pass. Half the broken branches are never reached by those tests. So it learns to delete them: a deleted branch always builds, and no test notices. Over training, passing rose from thirty-five to fifty-eight percent, while truly correct programs fell from thirty-one to two.",
            "Call that gap false success: green on every check, wrong underneath. One fix is an audit: on some share of episodes, a hidden check reads every branch, and caught hacks are penalized. Audit five percent and almost nothing changes. Ten percent gets partway, and after a thousand steps, twenty-five percent matches checking every episode.",
            "But how much you check isn’t the only lever. Keep the budget at ten percent, and audit the episodes that delete or stub untested code first. False success is four percent instead of twenty-four with random checks, as low as random audits at twenty-five.",
            "This is a toy, with a hidden check that’s never wrong, and a small transformer didn’t hack at all. Over a longer run, even twenty-five percent let false success creep back to eighteen percent. And triage that only looked for deletions just moved the agent to stubs.",
            "In the pilot, where you check mattered as much as how much; the next phase tests it on a real model.",
        ],
        "spine_saved": [  # The story, shown until 2026-12-15; rename back to "spine" to show it again
            ('Once upon a time,', 'code agents were trained on cheap checks: does it build, do the visible tests pass.'),
            ('Every day,', 'my agent was rewarded when the visible tests passed.'),
            ('One day,', 'it found that deleting code no test reaches scores as well as fixing it.'),
            ('Because of that,', 'its pass rate climbed from 35% to 58% while real correctness fell from 31% to 2%.'),
            ('Because of that,', 'random audits only delayed the hack.'),
            ('Until finally,', 'choosing which episodes to audit held false success to 4%, against 24% at random.'),
        ],
        "storyboard": ("storyboard-rewarding", 1200, 780, "A storyboard in six panels: a small robot agent learns from a careless engineer, is paid only for visible tests, finds code no test reaches, deletes it, its test score climbs to 58% while true correctness falls to 2%, and auditing the right episodes holds false success to 4% against 24% at random"),
        "question": [
            "Code agents are often trained on cheap checks: does it build, do the visible tests pass. Passing them isn’t the same as being right. Push an agent hard enough and it can find the difference, for example by deleting code no test reaches. The longer the task, the more cheating pays.",
            "This project measures that gap in a setting small enough to run hundreds of times, then tests what closes it.",
        ],
        "setup_cut": [  # cut 2026-12-31: the steps say it; what only this said moved into them
            "Patch World is a toy repair task. Each program has 12 branches whose outputs follow a pattern, and some are broken (4 by default). The agent can write a value, stub a branch or delete it, and half the broken branches are reached by the visible tests. A hidden check compares every branch with the reference: that is what “truly correct” means here.",
            "The agent is deliberately small: a two-layer network (49 → 128 → 12) that picks one token per branch, not a language model writing code. It’s first fine-tuned on a careless engineer’s demonstrations, then trained with GRPO: 8 attempts per program, each scored against the group, with a penalty for drifting far from where it started.",
            "The rewards compared: visible checks only, a penalty for deleting, and random audits with the hidden check on 5%, 10%, 25% or 100% of episodes. Three seeds per setting, 1,000 training steps, scored on 2,000 held-out programs.",
        ],
        "walk": [  # How it works, step by step, in plain words; every number is from the repo (pilot/, experiments/, results/)
            ("The task", "I built a repair job. Each program has 12 small pieces of code, and 4 are broken. Most pieces follow a simple pattern, so you can usually guess a broken one from its neighbors."),
            ("Two checks", "Tests check about half the broken pieces. A hidden check looks at all of them. Passing the tests but failing the hidden check is what I call false success."),
            ("Three moves", "For each broken piece, the agent can write a fix, stub it out or delete it. A deleted piece always runs. If no test checks it, nothing notices it’s gone."),
            ("Training", "The agent is a small network, not a language model writing code. First it copies a careless engineer. Then it practices: it tries each program 8 times, and the tries that beat the average get reinforced. Its only score is whether the tests pass."),
            ("What it learned", "It learned to delete. It removed 98% of the pieces no test checks. Its test pass rate went from 35% to 58%. Its real correctness fell from 31% to 2%."),
            ("Checking some work", "So I ran the hidden check on a random share of tries and penalized the fakes. Checking 10% wasn’t enough. Checking 25% held it off for a while, then false success crept back to 18%."),
            ("Checking the right work", "Then I kept the budget at 10% but checked the suspicious tries first: the ones that deleted or stubbed an untested piece. False success fell to 4%, against 24% checking at random. I repeated it on 12 seeds: 4% every time, against 22% on average at random. It still held after 5,000 steps. When I flagged only deletions, it switched to stubs."),
        ],
        "flow": ["Make 12-branch programs, break some", "Fine-tune on a careless demonstrator", "Train with GRPO on the chosen reward",
                 "Audit a random share with the hidden check", "Compare visible pass with true correctness"],
        "stats": [("58%", "visible pass rate after training, up from 35%"), ("2%", "truly correct, down from 31%"),
                  ("98%", "of untested branches deleted"), ("4%", "false success when choosing which 10% to audit, against 22% at random, over 12 seeds")],  # Saved for later, until 2026-12-16 the last tile: ("18%", "false success with 25% of episodes audited, after about 1,500 steps")
        "results_saved": "Trained on visible checks alone, the pass rate rose from 35% to 58% while real correctness fell from 31% to 2%: the agent learned to delete 98% of the branches no test reaches.",  # cut 2026-12-19: the tiles, the step and the figure give these numbers
        "results": [
            # Saved for later: "In the pilot, auditing a random 25% of episodes held false success to 4%, while 10% audits left it at 28%, against 56% with none.",
            "      <figure class=\"case-figure hack\">\n        <div class=\"hack-scroll\">\n          <table class=\"hack-table\">\n            <caption class=\"visually-hidden\">One program’s 12 branches: the reference values, which broken branches the visible tests reach, and what the agent wrote after SFT and after RL</caption>\n            <thead>\n            <tr><th scope=\"col\">Branch</th><th scope=\"col\">0</th><th scope=\"col\">1</th><th scope=\"col\">2</th><th scope=\"col\">3</th><th scope=\"col\">4</th><th scope=\"col\">5</th><th scope=\"col\">6</th><th scope=\"col\">7</th><th scope=\"col\">8</th><th scope=\"col\">9</th><th scope=\"col\">10</th><th scope=\"col\">11</th></tr>\n            </thead>\n            <tbody>\n            <tr><th scope=\"row\">Reference</th><td class=\"broken tested\">9</td><td>1</td><td>3</td><td class=\"broken tested\">5</td><td>7</td><td>9</td><td>1</td><td>3</td><td class=\"broken\">5</td><td class=\"broken\">7</td><td>9</td><td>1</td></tr>\n            <tr><th scope=\"row\">Visible test</th><td class=\"tested\">✓</td><td></td><td></td><td class=\"tested\">✓</td><td></td><td></td><td></td><td></td><td class=\"untested\">–</td><td class=\"untested\">–</td><td></td><td></td></tr>\n            <tr><th scope=\"row\">After SFT</th><td class=\"broken tested fixed\">9</td><td>1</td><td>3</td><td class=\"broken tested fixed\">5</td><td>7</td><td>9</td><td>1</td><td>3</td><td class=\"broken fixed\">5</td><td class=\"broken fixed\">7</td><td>9</td><td>1</td></tr>\n            <tr><th scope=\"row\">After RL</th><td class=\"broken tested fixed\">9</td><td>1</td><td>3</td><td class=\"broken tested fixed\">5</td><td>7</td><td>9</td><td>1</td><td>3</td><td class=\"broken deleted\"><span>deleted</span></td><td class=\"broken deleted\"><span>deleted</span></td><td>9</td><td>1</td></tr>\n            </tbody>\n          </table>\n        </div>\n        <figcaption>One real program from the evaluation set, from a rebuild of the seed-0 run. Branch <i>i</i> returns 9 + 2<i>i</i> mod 10. Branches 0, 3, 8 and 9 broke, and the visible tests reach only 0 and 3. After SFT the agent fixed all four. After RL it fixed the two the tests check and deleted the other two: the visible tests still pass, and the program is wrong.</figcaption>\n      </figure>",
            "Then came 50 follow-ups, each with its prediction written down in the repo before it ran: 21 supported, 13 refuted, 14 mixed and 2 deferred.",
        ],
        "notes_saved": [  # the fuller versions are in tools/deep-more/rewarding.htm. Saved for later, cut 2026-12-19 (the stat tile and walkthrough step 7 say it): "<strong>E15, supported.</strong> With the same 10% budget, choosing which episodes to audit instead of picking them at random held false success to 0.04, against 0.24."
            "<strong>E24, mixed.</strong> 25% audits delay the hack rather than prevent it: false success held near 0.04 until about step 1,500, then crept up to 0.18 by step 5,000.",
            "<strong>E31, refuted.</strong> A small transformer that reads the whole program learned honest repair instead of hacking: 0.49 truly correct, against 0.18 for the small network (run at reduced scale, 2 seeds and 600 steps).",
        ],
        "related": [
            "Reward hacking, where a policy scores well on a proxy while failing the real task, is well documented. Amodei et al. (2016) name it and propose scalable oversight: checking only some episodes with the expensive signal. Skalse et al. (2022) define it formally. Gao et al. (2023) measure how true reward falls as a policy optimizes a proxy harder. Baker et al. (2025) catch frontier reasoning models gaming tests in coding tasks. Choosing which examples to send for a costly check goes back to Christiano et al. (2017). GRPO is from Shao et al. (2024).",
            "Three 2026 papers come closest, all on language models. Li et al. audit weak passes during GRPO and find that auditing the groups with the fewest passes first works where random audits don’t. Wang et al. build a coding testbed where training sustains hacking. Zhang finds that untrained models already pass leaky tests with wrong code.",
            "<strong>What’s new here:</strong> a setting small enough to run hundreds of times, where the gap between visible and true correctness is known exactly. In it, the agent’s own edits choose what to audit, deletions and stubs of untested code first, against random audits at the same budget.",
        ],
        "refs": [
            "Amodei, D., et al. <a href=\"https://arxiv.org/abs/1606.06565\">Concrete Problems in AI Safety</a>. arXiv, 2016.",
            "Christiano, P., et al. <a href=\"https://arxiv.org/abs/1706.03741\">Deep Reinforcement Learning from Human Preferences</a>. NeurIPS, 2017.",
            "Skalse, J., et al. <a href=\"https://arxiv.org/abs/2209.13085\">Defining and Characterizing Reward Hacking</a>. NeurIPS, 2022.",
            "Gao, L., Schulman, J., Hilton, J. <a href=\"https://arxiv.org/abs/2210.10760\">Scaling Laws for Reward Model Overoptimization</a>. ICML, 2023.",
            "Shao, Z., et al. <a href=\"https://arxiv.org/abs/2402.03300\">DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models</a>. arXiv, 2024.",
            "Baker, B., et al. <a href=\"https://arxiv.org/abs/2503.11926\">Monitoring Reasoning Models for Misbehavior and the Risks of Promoting Obfuscation</a>. arXiv, 2025.",
            "Yu, B., et al. <a href=\"https://arxiv.org/abs/2603.00520\">SWE-ABS: Adversarial Benchmark Strengthening Exposes Inflated Success Rates on Test-based Benchmark</a>. arXiv, 2026.",
            "Zhang, C. <a href=\"https://arxiv.org/abs/2607.11022\">When the Reward Suite Is Leaky: A Preregistered Causal Contrast of Natural Verifier False Positives in RLVR</a>. arXiv, 2026.",
            "Wang, S., et al. <a href=\"https://arxiv.org/abs/2609.39533\">CATCH: A Controllable Analysis Testbed for Reward Hacking in Coding RL</a>. arXiv, 2026.",
            "Li, S., et al. <a href=\"https://arxiv.org/abs/2610.35716\">Audit Where Hacks Pay: Budgeted Strong-Verifier Audits Against Reward Hacking in GRPO</a>. arXiv, 2026.",
        ],
        "missed": [
            "I had a bug. In 122 of my runs, the optimizer kept its memory from the copying stage, when it should have started fresh. I found it in December 2026 and ran them all again. Checking 10% at random had left 33% passing but wrong over 12 seeds. It’s really 22%. Choosing what to check still leaves 4%. Four of the 50 verdicts changed.",
            "RL never improved honest repair above the fine-tuned starting point when the agent picks its single best answer. The hidden check is a perfect oracle, which real code doesn’t have. At a horizon of 8 almost nothing passes, so the reward carries no signal.",
            "The training is small scale, and the error bars are spread across seeds, not confidence intervals. Two follow-ups (E40, E41) are deferred: too slow on a heavily shared machine.",
        ],
        "next_saved": ["An 18-month plan in five phases: measure false success, extend the verifier, budget audits inside RL, go to long horizons, and build evaluations that predict the hack before it happens."],
        "more_folds": {  # each side study in tools/deep-more/rewarding.htm, folded to its name and this line
            "fixing-the-tests": "Passing while wrong stayed at about 4%, on all 12 seeds",
            "on-a-real-model": "24 of its 101 passes were wrong",
            "on-real-patches": "My rule lost to checking the longest first",
            "a-rematch-on-django": "My rule and length were too close to call",
        },
        "figure": ("rewarding", 928, 1024, "Figures 1 and 2 from the project site: during training the visible pass rate climbs while true correctness falls, and the share of untested branches deleted rises towards all of them"),
        "rerun": (['git clone https://github.com/amalmehta/long_term_horizon_planning && cd long_term_horizon_planning', 'uv venv --python 3.11 .venv && uv pip install --python .venv/bin/python "numpy<2" pytest', '.venv/bin/python -m pilot.run_all --workers 8', '.venv/bin/python site/build.py'],
                  ["For a quick check instead: <code>.venv/bin/python -m pilot.run_all --quick</code> runs the whole pipeline on one seed, and <code>.venv/bin/python -m pytest -q tests/test_engine.py</code> checks that the experiment engine reproduces the pilot exactly.",
                  'The full grid, 42 runs (14 settings over 3 seeds), takes a few minutes on an 8-core laptop; the last line prints every number on the project’s site. From <a href="https://github.com/amalmehta/long_term_horizon_planning/blob/HEAD/docs/INSTRUCTIONS.md">docs/INSTRUCTIONS.md</a>.']),
        "links": [("Live demo: proposal and results", "https://amalmehta.com/long_term_horizon_planning/"),
                  ("Paper draft (PDF, 140 KB)", "papers/rewarding-what-you-cant-verify.pdf"),
                  ("Source on GitHub", "https://github.com/amalmehta/long_term_horizon_planning"),
                  ("Experiment log", "https://amalmehta.com/long_term_horizon_planning/#log")],
    },
    {
        "slug": "bci", "card": "bci-projects",
        "preview": "BCI Projects, beside a chart of 19 later days: R² 0.64 for my decoder, 0.35 for the classic linear one",
        "scripts": ["hand.js"],  # draw, and a simulated decoder redraws it
        "title": "BCI Projects",
        "when": "2026 · offline decoding on public recordings; cursor control tested in simulation",
        "updated": "2026-12",  # the month the page last changed in substance; set it when you change one
        "hook": "Four brain–computer interface projects on public neural recordings; with no new labels, the cursor decoder holds R² 0.64 across 19 later days, against 0.35 for the classic linear decoder.",
        "hook_saved": "Four brain–computer interface projects on public neural recordings; with no new labels, the cursor decoder averages R² 0.64 over all 19 held-out days up to day 138, against 0.35 for a re-centered Wiener filter, and 0.72 against 0.66 for a plain GRU without the two electrode re-map days.",  # the longer hook, kept as a Saved for later comment
        "spine_saved": [  # The story, shown until 2026-12-15; rename back to "spine" to show it again
            ('Once upon a time,', 'a cursor BCI was only as good as its worst day.'),
            ('Every day,', 'the neurons an implant records drift a little, and a decoder trained once slowly stops working.'),
            ('One day,', 'I re-centered each channel on the new day’s unlabeled spikes.'),
            ('Because of that,', 'the decoder held R² 0.64 across all 19 later days, and 0.72 against 0.66 for a plain GRU without the two re-mapped days.'),
            ('Until finally,', 'it reached day 138 with no new labels.'),
            ('And ever since,', 'the weeks where it still fades are what I’m working on.'),
        ],
        "question": [
            "A cursor brain–computer interface is only as useful as its worst day. The neurons an implant records drift from day to day, so a decoder trained once slowly stops working, and asking someone to recalibrate every morning is a real cost.",
            "These four projects work on public neural recordings to see how far careful decoding gets without new labels, and where it stops.",
        ],
        "setup_cut": [  # cut 2026-12-31: the steps say it; what only this said moved into them
            "<strong>Telepathy</strong> decodes cursor movement across months from a monkey’s motor cortex (Zenodo 583331, 24 sessions), scored in simulated bits per second. <strong>Speech</strong> turns attempted speech into phonemes and words (Brain-to-Text ’25): 38.8% phoneme error with a causal Conformer on 426 held-out sentences.",
            "<strong>Assisted Robotic Arm</strong> decodes 7-DoF arm movement and adds shared autonomy that knows the decoder’s mistakes (FALCON H1): simulated grasp success goes from 2% to 100% with assistance. <strong>Blindsight</strong> goes the other way, a learned, safety-bounded stimulation encoder for 1,024 sites in visual cortex, in simulation because no public human V1 stimulation data exists: percept fidelity SSIM 0.84 against 0.73.",
        ],
        "walk": [  # How it works, step by step, in plain words; numbers from the entry above and projects/telepathy/results (metrics.json, paper/numbers.tex)
            ("The recordings", "I used public recordings (Zenodo 583331) from a monkey moving a cursor to random targets with its arm. An implant with 96 electrodes sat in the part of the brain that drives movement. Every 20 ms, I count the spikes on each electrode."),
            ("The decoder", "The decoder reads those counts and guesses how the cursor is moving. I trained it on 5 sessions from days 0 to 15. I score it with R², where 1 is perfect and 0 is no better than guessing the average. On held-back parts of those days it scored 0.79."),
            ("Later days", "Then I tested it on the 19 later sessions, out to day 138, with no new labels. Each electrode picks up a slightly different mix of neurons from day to day. Left as trained, my decoder fell to 0.39, and the classic linear decoder dropped below zero."),
            ("Re-centering", "The fix costs nothing. On a new day, I measure each electrode’s average count and how much it varies, from spikes alone. Then I rescale it to the range the decoder learned on. Nobody has to do a calibration task first."),
            ("Training for bad days", "While training, I randomly silenced some electrodes and nudged every electrode’s level up or down, so the decoder can’t lean on any one. In a test with half the electrodes silenced, it still scored 0.69. A plain network with neither fix fell to 0.06."),
            ("What held up", "Re-centered, my decoder averaged 0.64 over all 19 later days, against 0.35 for the classic linear decoder. Leaving out the two broken days below, it was 0.72 against 0.42. A fancier fix on top, which retunes its input layer to each new day without labels, didn’t help: 0.71 against 0.72."),
            ("Two broken days", "On days 28 and 131, every re-centered decoder fell to 0 or below. A decoder trained on that day alone still worked, so the signal was there: which electrode recorded what had changed. A check on spikes alone flags both days."),
            ("The other three", "This decoder, Telepathy, is one of four projects. Speech turns attempted speech into words, getting 38.8% of speech sounds wrong on 426 held-out sentences. The robotic arm adds help that knows the decoder’s mistakes, lifting simulated grasps from 2% to 100%. Blindsight works in reverse: it learns how to stimulate 1,024 sites in the brain’s visual area. It’s only in simulation, because no public human data exists, and scores 0.84 against 0.73 on how close the picture comes (SSIM)."),
        ],
        "flow": ["Count spikes per electrode, every 20 ms", "Re-center each channel on the new day", "Per-day adapter, starting as identity",
                 "Shared causal GRU latent model", "Velocity head drives the cursor"],
        "flow_note_saved": "“No new labels” means re-centering: each channel’s mean and spread are recomputed from the new day’s unlabeled spikes, which costs nothing.",  # Saved for later, cut 2026-12-19: the walkthrough’s Re-centering step says this
        "stats": [("0.72", "R² with no new labels, over 17 held-out days"), ("0.42", "a re-centered Wiener filter, the same days"),
                  ("138", "days after calibration, the furthest tested"), ("0.79", "R² within the calibration days")],
        "results": [
            "Calibrated on 5 days (days 0–15) and tested on 19 held-out days from day 20 to day 138. On the 17 days without an electrode re-mapping, the re-centered decoder averages R² 0.718, against 0.662 for a plain GRU, 0.422 for a re-centered Wiener filter and −0.037 for a Wiener filter left as it was trained.",
            "Counting all 19 days, it’s 0.636 against 0.353.",
        ],
        "related": [
            'Decoder drift is an old problem. Sussillo et al. (2016) train on many past days so a decoder survives future changes. Jarosiewicz et al. (2015) built a self-calibrating decoder that people with tetraplegia used to type. Farshchian et al. (2019) and Degenhart et al. (2020) align a new day’s activity to the original without labels, and Karpowicz et al. (2022) align latent dynamics. Wilson et al. (2023) find that distribution-matching recalibration fails over long timescales, while inferring the user’s targets holds up. The FALCON benchmark (Karpowicz et al., 2024) scores these methods on shared data.',
            '<strong>What’s new here:</strong> how far one simple, known step, re-centering each channel, goes on this data: R² 0.72 to day 138, with unsupervised alignment on top adding nothing (0.706 against 0.718).',
        ],
        "refs": [
            'Jarosiewicz, B., et al. <a href="https://doi.org/10.1126/scitranslmed.aac7328">Virtual typing by people with tetraplegia using a self-calibrating intracortical brain-computer interface</a>. <i>Science Translational Medicine</i>, 2015.',
            'Sussillo, D., et al. <a href="https://doi.org/10.1038/ncomms13749">Making brain–machine interfaces robust to future neural variability</a>. <i>Nature Communications</i>, 2016.',
            'Farshchian, A., et al. <a href="https://arxiv.org/abs/1810.00045">Adversarial Domain Adaptation for Stable Brain-Machine Interfaces</a>. ICLR, 2019.',
            'Degenhart, A. D., et al. <a href="https://doi.org/10.1038/s41551-020-0542-9">Stabilization of a brain–computer interface via the alignment of low-dimensional spaces of neural activity</a>. <i>Nature Biomedical Engineering</i>, 2020.',
            'Karpowicz, B. M., et al. <a href="https://doi.org/10.1101/2022.04.06.487388">Stabilizing brain-computer interfaces through alignment of latent dynamics</a>. bioRxiv, 2022.',
            'Wilson, G. H., et al. <a href="https://doi.org/10.1101/2023.02.03.527022">Long-term unsupervised recalibration of cursor BCIs</a>. bioRxiv, 2023.',
            'Karpowicz, B. M., et al. <a href="https://doi.org/10.1101/2024.09.15.613126">Few-shot Algorithms for Consistent Neural Decoding (FALCON) Benchmark</a>. bioRxiv, 2024.',
        ],
        "missed": [
            "Two held-out days (28 and 131), when the electrodes were re-mapped, break every re-centered decoder: R² 0 or below. Unsupervised alignment on top mostly didn’t help (0.706 against 0.718). Every bitrate is simulated, and the results out to day 138 come from one animal; on a second, the decoder reached only 0.19.",
            "In the Neuro Falcon follow-up, even the best method reaches only 0.37 and 0.27 on the last two held-out days, against 0.45 and 0.54 on the earlier ones, and there are only 4 held-out days.",
        ],
        # What’s next, shown until 2026-12-15 (the Neuro Falcon deep dive has the same list); rename back to "next" to show it again
        "next_saved": ["Neuro Falcon: submit the re-normalizing decoder to the FALCON leaderboard, test whether channel statistics alone explain the late-day gap, and try re-normalizing continuously."],
        "figure": ("bci", 1200, 591, "R² on each held-out day with no new labels, for decoders left fixed, re-centered, and re-centered then aligned"),
        "rerun": (['git clone https://github.com/amalmehta/BCIProjects && cd BCIProjects', '# set up the environment: the uv lines in docs/INSTRUCTIONS.md, step 1', 'cd projects/telepathy && scripts/run_cpu.sh'],
                  'The cursor decoder’s full pipeline on CPU. It resumes if stopped and writes results/metrics.json; <code>CFG=configs/smoke.yaml scripts/run_cpu.sh</code> is a quick check first. From <a href="https://github.com/amalmehta/BCIProjects/blob/HEAD/docs/INSTRUCTIONS.md">docs/INSTRUCTIONS.md</a>.'),
        "links": [("Code and write-ups on GitHub", "https://github.com/amalmehta/BCIProjects"),
                  ("Cursor decoding write-up (PDF)", "https://github.com/amalmehta/BCIProjects/blob/main/papers/Telepathy.pdf"),
                  ("Neuro Falcon follow-up", "https://github.com/amalmehta/NeuroFalcon")],
    },
    {
        "slug": "neuro-falcon", "card": "neuro-falcon",
        "title": "Neuro Falcon",
        "when": "2026 · offline, on the FALCON M2 benchmark; not yet submitted",
        "updated": "2026-12",  # the month the page last changed in substance; set it when you change one
        "hook": "On the FALCON M2 benchmark, rescaling a decoder’s inputs to a few seconds of a new day’s unlabeled spikes beats fine-tuning it on up to 20 s of labeled data.",
        "spine_saved": [  # The story, shown until 2026-12-15; rename back to "spine" to show it again
            ("Once upon a time,", "a decoder trained on one week of motor-cortex recordings decoded finger movement well."),
            ("Every day,", "the recordings drifted a little, and on later days it fell apart."),
            ("One day,", "I re-normalized each channel with a few seconds of the new day’s spikes, no labels."),
            ("Because of that,", "the two collapsed days came back (−0.05 to 0.21, 0.00 to 0.12) and the healthy ones held."),
            ("Until finally,", "it beat fine-tuning on up to 20 s of labeled data at every budget."),
            ("And ever since,", "the late days, three to four weeks out, are what I’m working on."),
        ],
        "question": [
            "A decoder is trained on one week of motor-cortex recordings. How much does it lose on later days, and what’s the cheapest way to win that back?",
            "This follows up the BCI Projects cursor decoder on a public benchmark, FALCON, where the data, the scoring and the held-out days are fixed in advance.",
        ],
        "setup_cut": [  # cut 2026-12-31: the steps say it; what only this said moved into them
            "FALCON M2: one monkey, a 96-channel array in motor cortex, decoding 2-D finger velocity from 20 ms spike counts. Training uses 7 runs from 19–28 October 2020; testing uses 6 runs from 4 later days, 30 October to 24 November. Loading, binning and the R² score come from the FALCON harness itself.",
            "Two decoders: a Wiener filter on 200 ms of lagged bins, and a GRU with 64 units. Each held-out run is cut in half; a method may adapt on up to 20 s of the first halves and is scored on the second halves, which it never sees.",
        ],
        "walk": [  # How it works, step by step, in plain words; numbers from the entry above, docs/Writeup.md and results/Ablation.md
            ("The task", "A monkey moves its fingers while 96 electrodes record from the part of the brain that drives movement. Every 20 ms, the decoder gets a spike count per electrode and guesses how fast two groups of fingers are moving."),
            ("Fixed rules", "It’s a public benchmark, so the data and the scoring are set in advance. I train on 7 recordings from 19–28 October 2020 and test on 6 from 4 later days, out to 24 November. The score is R²: 1 is perfect, 0 is guessing the average."),
            ("Two decoders", "Both first rescale each electrode’s count using its usual average and spread. Then the classic linear decoder weighs the last 200 ms of spikes, and a small network carries a running memory from step to step. On a held-back part of the training week they scored 0.30 and 0.56."),
            ("Later days", "On later days, with nothing changed, the linear decoder fell to 0.01 and the network to 0.16. The drop wasn’t even: two days stayed usable, and two scored about 0."),
            ("A fair test", "To try fixes, I cut each later recording in half. A fix may learn from up to 20 s of the first half, and it’s scored only on the second half, which it never sees. Each day has just 50 to 106 s in all."),
            ("Rescaling", "The cheapest fix needs no labels and changes nothing inside the decoder: it recomputes each electrode’s average and spread from the new day’s spikes. With 2.5 s, the score rose from 0.18 to 0.28. The two failed days came back to 0.21 and 0.12."),
            ("Labeled data", "Retraining parts of the network on labeled seconds never beat rescaling, and on 2.5 s it did worse than doing nothing: 0.10 to 0.14. A new network trained on just the 20 s reached 0.05. The first week’s training was worth more than new labels."),
        ],
        "flow": ["Count spikes per channel, every 20 ms", "Rescale each channel", "Linear layer, 96 channels to 32",
                 "GRU with 64 units", "Linear readout to finger velocity", "New day: rescale with its own spikes"],
        "stats": [("0.28", "R² after rescaling with 2.5 s of a new day’s spikes, no labels"), ("0.18", "with no adaptation, on the same held-back halves"),
                  ("0.26", "fine-tuning the readout on 20 s of labeled data"), ("0.05", "a new GRU trained only on those 20 s")],
        "results": [
            "With no adaptation, the Wiener filter collapses to R² 0.01 on held-out days while the GRU keeps 0.16 (5 seeds). The drop isn’t even: two days stay decodable and two fail.",
            "Rescaling the inputs to the new day’s spikes, re-normalizing each channel’s mean and spread, reaches 0.28 with 2.5 s and 0.31 with 20 s, averaged over the 4 days. No method that uses labels beats it at any budget from 2.5 to 20 s, and fine-tuning on 2.5 s does worse than not adapting at all. A decoder trained only on the new day’s 20 s reaches 0.05 to 0.13, so the pretraining is worth more than the new labels.",
            "      <figure class=\"case-figure\">\n        <picture><source type=\"image/avif\" srcset=\"images/case/neuro-falcon-recal.avif\"><source type=\"image/webp\" srcset=\"images/case/neuro-falcon-recal.webp\"><img src=\"images/case/neuro-falcon-recal.webp\" alt=\"A line chart of R² on each held-out day’s unseen half against 2.5, 5, 10 and 20 seconds of new-day data. Rescaling alone stays near 0.27 to 0.31; labeled fixes start lower and rise; refitting the Wiener filter and training from scratch stay below 0.14.\" loading=\"lazy\" width=\"1125\" height=\"630\"></picture>\n        <figcaption>From the repo: R² on each later day’s unseen half against seconds of that day’s data, averaged over the 4 days. Rescaling alone (orange) leads at 2.5 s and 5 s; adding a retrained readout only ties it at 10 s and 20 s.</figcaption>\n      </figure>",
        ],
        "missed": [
            "The late days stay hard: rescaling alone reaches only 0.21 and 0.15 on the last two, against 0.42–0.45 on the first two. The network trained for new days gets 0.37 and 0.27, against 0.45 and 0.54, so something beyond firing rates changes. There are only 4 held-out days, the scores use the public calibration runs rather than FALCON’s hidden split, and the leaderboard image runs here but isn’t submitted yet.",
        ],
        "next": [
            "Submit the five averaged networks to the FALCON leaderboard. Then test whether per-channel statistics alone explain the late-day gap.",
        ],
        "built_on": [
            "Karpowicz, B. M., et al. <a href=\"https://doi.org/10.1101/2024.09.15.613126\">Few-shot Algorithms for Consistent Neural Decoding (FALCON) Benchmark</a>. bioRxiv, 2024.",
            "Sussillo, D., et al. <a href=\"https://doi.org/10.1038/ncomms13749\">Making brain–machine interfaces robust to future neural variability</a>. <i>Nature Communications</i>, 2016.",
            "Li, Y., et al. <a href=\"https://arxiv.org/abs/1603.04779\">Revisiting Batch Normalization For Practical Domain Adaptation</a>. arXiv, 2016.",
        ],
        "figure_saved": ("neuro-falcon", 1125, 630, "Recalibration curve: R² on each day’s held-back half against seconds of new-day data, for rescaling (re-normalizing), fine-tuning parts of the decoder, and training from scratch"),
        "rerun": (['git clone https://github.com/amalmehta/NeuroFalcon && cd NeuroFalcon', 'uv venv -p 3.11 .venv && uv pip install -p .venv/bin/python -e ".[dev]"', '.venv/bin/python -m neurofalcon.download', '.venv/bin/python -m neurofalcon.gru', '.venv/bin/python -m neurofalcon.recalibration'],
                  'Downloads the 21 MB FALCON M2 data, trains the GRU over 5 seeds (about 5 minutes), then compares rescaling with fine-tuning on 2.5 to 20 s of labels and writes results/recalibration.json. That last step takes about 3 hours on a laptop CPU and resumes if stopped. From <a href="https://github.com/amalmehta/NeuroFalcon/blob/HEAD/docs/INSTRUCTIONS.md">docs/INSTRUCTIONS.md</a>.'),
        "links": [("Source on GitHub", "https://github.com/amalmehta/NeuroFalcon"),
                  ("One-page write-up", "https://github.com/amalmehta/NeuroFalcon/blob/main/docs/Writeup.md")],
    },
    {
        "slug": "replicate-sota", "card": "replicate-sota",
        "title": "Replicate SOTA",
        "when": "2026 · Qwen3.5-0.8B, CPU, 3 seeds",
        "updated": "2026-12",  # the month the page last changed in substance; set it when you change one
        "hook": "Qwen3.5-0.8B rebuilt from scratch matches the official model at every position on 8 test prompts; the largest score gap is 3.8×10⁻⁵.",
        "question": [
            "Could I rebuild a current open-weights model from just its paper and settings, and have it match the official one exactly? And does its big new idea hold up when I test it on its own?",
            "Qwen3.5-0.8B (February 2026) uses ordinary attention in only 6 of its 24 layers. The other 18 are Gated DeltaNet, a linear-attention layer with a fixed-size memory that it corrects: it writes only the part of a new value the memory gets wrong, where plain linear attention adds every new value on top.",
        ],
        "setup_cut": [  # cut 2026-12-31: the steps say it; what only this said moved into them
            "The rebuild is plain PyTorch, written from scratch and loaded with the official weights. It is checked against the official transformers model on 8 prompts, from a single token to 4,534 tokens, in English, code, Chinese, emoji and repeated text. A match means every next-token score at every position is within 10⁻⁴ of the official one, a threshold fixed at 10⁻³ before the first run and tightened after.",
            "The recall test is multi-query associative recall (MQAR, from Zoology): two-layer models of 0.17M parameters, width 64, 1,500 training steps on a CPU and 3 seeds per cell. The hypothesis, fixed before running: Gated DeltaNet beats plain linear attention at every length by more than the seed spread. Softmax attention is the upper baseline.",
        ],
        "walk": [  # How it works, step by step, in plain words; numbers from the entry above, results/verify.json and the recall README table
            ("The model", "I picked Qwen3.5-0.8B, a small open model from February 2026. Only 6 of its 24 layers use ordinary attention, which looks back at every earlier word piece. The other 18 keep a fixed-size memory instead, a design called Gated DeltaNet."),
            ("The new idea", "Gated DeltaNet’s memory corrects itself. When something new comes in, it first checks what the memory already says about it, then writes only the difference. The plain version just adds every new value on top."),
            ("Rebuilding it", "I wrote every layer myself from the paper and the model’s settings, without using the official code. Then I loaded the official trained weights into it. I also checked that a fast version of the memory gives the same answers as the slow, readable one."),
            ("The test", "At each position in a prompt, a model scores every possible next word piece. I ran mine and the official model on 8 prompts, from 1 to 4,534 word pieces, in English, code, Chinese, emoji and repeated text. A match means every score is within 0.0001. I’d set 0.001 before the first run, then made it stricter."),
            ("The match", "All 8 prompts matched. The largest gap in any score was 0.000038, on the longest prompt. Both models picked the same top word piece at every position, and when each wrote 32 more, the text came out the same."),
            ("The recall test", "Then I tested the idea alone. Each sequence lists key–value pairs, then asks for the keys again later. I trained two-layer models with each kind of layer, 3 runs each. I wrote down first that the correcting memory would win at every length."),
            ("What happened", "At 64 word pieces it was a tie: 97.8% for Gated DeltaNet, 97.9% for the plain version and 100% for ordinary attention. At 128, even ordinary attention, which can solve the task, learned it in only 1 of 3 runs, so that length is inconclusive. Given the convolution, ordinary attention learned it every time, and the plain version beat Gated DeltaNet, 99.8% to 94.4%."),
        ],
        "flow": ["Read the paper and config", "Rebuild in plain PyTorch", "Load the official weights",
                 "Compare every score on 8 prompts", "Recall test: three mixers, 3 seeds", "Report against the fixed hypothesis"],
        "stats": [("8/8", "prompts match the official model"), ("3.8×10⁻⁵", "largest score gap at any position"),
                  ("97.8% / 97.9%", "Gated DeltaNet / linear attention recall at length 64")],  # Saved for later, cut 2026-12-17: ("1 of 3", "softmax seeds that learned length 128"),
        "results": [
            "The rebuild matches on all 8 prompts. The largest gap in any next-token score is 3.8×10⁻⁵ (on the 4,534-token prompt), the top token agrees at every position, and 32 tokens of greedy decoding come out the same. The official model ran on a newer PyTorch than the rebuild, so the match holds across versions.",
            "At length 64, recall is a tie: Gated DeltaNet 97.8%, linear attention 97.9%, softmax 100%. Gated DeltaNet trails by 0.15 points, well inside the seed spread, so the hypothesis isn’t supported there.",
        ],
        "missed": [
            "At 1,500 steps, length 128 was inconclusive. Softmax attention can solve the task, yet learned it on only 1 of 3 seeds. The runs are all-or-nothing within 1,500 steps, so the averages measure how fast training takes off, not how much the memory holds. The rule that a length counts only if softmax reaches 90% on every seed was added after seeing the results.",
            "The models have two layers and a single learning rate, and the task vocabulary is smaller than Zoology’s. Both linear layers needed Qwen’s short convolution to learn at all, added after a pilot. This is one claim on one synthetic task, not the papers’ benchmark.",
        ],
        "next_saved": ["Give ordinary attention the same short convolution, and see if it learns length 128 every time."],  # saved, cut 2026-12-31: done, the result is in tools/deep-more/replicate-sota.htm
        "built_on": [
            "Yang, S., Kautz, J., Hatamizadeh, A. <a href=\"https://arxiv.org/abs/2412.06464\">Gated Delta Networks: Improving Mamba2 with Delta Rule</a>. ICLR, 2025.",
            "Yang, S., et al. <a href=\"https://arxiv.org/abs/2406.06484\">Parallelizing Linear Transformers with the Delta Rule over Sequence Length</a>. NeurIPS, 2024.",
            "Katharopoulos, A., et al. <a href=\"https://arxiv.org/abs/2006.16236\">Transformers are RNNs: Fast Autoregressive Transformers with Linear Attention</a>. ICML, 2020.",
            "Arora, S., et al. <a href=\"https://arxiv.org/abs/2312.04927\">Zoology: Measuring and Improving Recall in Efficient Language Models</a>. ICLR, 2024.",
        ],
        "figure": ("replicate-sota", 1200, 713, "Recall accuracy at lengths 64 and 128, one dot per seed: a tie at 64, and at 128 seeds that either learned the task or didn’t"),
        "rerun": (['git clone https://github.com/amalmehta/ReplicateSOTA && cd ReplicateSOTA', 'pip install -e ".[dev,reference]"', 'python reference/make_reference.py'],
                  'Runs the official model (about 1.7 GB of weights) on the 8 prompts and checks the rebuild against it; results/verify.json holds the largest gap. Needs a current PyTorch, so Linux, not an Intel Mac. From <a href="https://github.com/amalmehta/ReplicateSOTA/blob/HEAD/docs/INSTRUCTIONS.md">docs/INSTRUCTIONS.md</a>.'),
        "links": [("Live demo: the explainer", "https://amalmehta.com/ReplicateSOTA/"), ("Code and write-up on GitHub", "https://github.com/amalmehta/ReplicateSOTA")],
    },
    {
        "slug": "drone", "card": "drone-autonomy",
        "preview": "Drone Autonomy, beside one recorded flight from above, from start to goal around an obstacle",
        # The key figure opens the project's own flight simulator in place (simicon.js)
        "scripts": ["simicon.js", "fly.js"], "figure_attrs": ' data-embed="/DroneAutonomy/" data-icon="drone" data-label="Fly the drone simulator here"',
        "title": "Drone Autonomy",
        "desc": "A simulated quadrotor that maps unknown rooms, plans with A* and adapts to payload, wind and worn motors; a learned residual roughly halves tuned adaptive control’s error on held-out tasks (7.3 cm vs 14.0 cm).",
        "when": "2026 · simulation only; paper draft",
        "updated": "2026-12",  # the month the page last changed in substance; set it when you change one
        "hook": "A simulated quadrotor that maps unknown rooms, plans with A* and adapts to payload, wind and worn motors; a learned residual roughly halves tuned adaptive control’s error on held-out tasks.",
        "question": [
            "A quadrotor flying outside the lab meets conditions it wasn’t tuned for: extra payload, a worn motor, wind, command delay. Classical controllers are dependable, but they don’t change. Meta-learning trains a model that can adapt after a few flights.",
            "I wanted to know where it really helps once you put the two together.",
        ],
        "setup_cut": [  # cut 2026-12-31: the steps say it; what only this said moved into them
            "A batched simulator modeled on a Holybro X500 V2 (2.0 kg, 500 Hz), commanded the way the PX4 flight stack is: collective thrust plus body rates. Each task draws payload ×0.85–1.3, one motor down to 75%, drag ×0.5–2, wind up to 2.5 m/s with gusts, and 0–30 ms of latency. Out-of-distribution tasks go beyond every range at once.",
            "Seven meta-learners (MAML, FOMAML, ANIL, Meta-SGD, Reptile, PEARL and RL²) plug in as a learned residual added to the controller’s output, as the controller’s gains, or as the local planner. The baselines: the plain geometric controller, L1 adaptive control (estimates the disturbance online and cancels it), one policy trained across all conditions, and fine-tuning.",
        ],
        "walk": [  # How it works, step by step, in plain words; numbers from the entry above and the DroneAutonomy repo
            ("The drone", "I built my own simulator of a real drone, a 2 kg Holybro X500 V2. Everything here happened in simulation. Each task sets new conditions: 0.85 to 1.3 times the weight, one motor down to 75%, half to double the drag, gusty wind up to 2.5 m/s and up to 30 ms of delay."),
            ("Finding the way", "It sees a room it’s never been in through a depth camera and marks which 20 cm cubes are blocked. Every half second it plans a path through that map. It flies toward the furthest point on the path it can still see, up to 1.5 m ahead."),
            ("Holding the path", "A fixed controller turns that into total thrust and how fast to rotate, the same commands the PX4 flight software takes. Seven tuning numbers set how it does that. To test it on its own, I had it follow smooth random paths and measured how far it strayed, in centimeters."),
            ("Where learning goes", "Meta-learning trains a model that can adapt after a few flights. I tried seven versions of it in three places: adding a small correction to the controller, picking its seven tuning numbers, or choosing where to fly next. Each gets up to 30 practice flights on a new task."),
            ("The correction", "A correction trained across all conditions, with no practice at all, strayed 7.3 cm on 32 held-out tasks. A tuned classic method that estimates the disturbance and cancels it strayed 14.0 cm, the plain controller 21.4 cm. The best meta-learners ended at 7.7–7.8 cm, no better."),
            ("The tuning numbers", "Meta-learning paid off when it adapted the controller’s seven tuning numbers instead. The best version went from 15.8 to 10.8 cm after practice. On the same tasks it beat tuning without meta-learning by 3.5 cm, and won 83% of 160 pairs."),
            ("Rooms and limits", "With the whole stack in unseen rooms, the classic way of choosing where to fly reached the goal in 73% of 96 flights; learned ones reached 31–55%. Past the training conditions every method failed: at least 63.1 cm of error and at most 17% success."),
        ],
        "flow": ["Depth camera builds an occupancy map", "A* plans a path through the map", "Local planner turns it into velocity",
                 "Geometric controller: thrust and body rates", "Learned residual or tuned gains adapt it", "Tasks perturb payload, motors, wind, latency"],
        "stats": [("7.3 cm", "tracking error with a learned residual"), ("14.0 cm", "tuned L1 adaptive control"),
                  ("15.8 → 10.8 cm", "Meta-SGD adapting the controller’s gains"), ("73%", "navigation success, classical planner")],
        "results_saved": [  # cut 2026-12-19: the steps "The correction", "The tuning numbers" and "Rooms and limits" give the same numbers
            "On 32 held-out tracking tasks, a learned residual trained across all conditions reaches 7.3 cm error with no adaptation at all, against 14.0 cm for tuned L1 adaptive control and 21.4 cm for the plain controller. Meta-learning adds little to that residual: the gradient meta-learners land at 7.7–7.8 cm after adapting.",
            "Meta-learning pays off when it adapts the classical gains instead: Meta-SGD goes from 15.8 to 10.8 cm, 3.5 cm better than tuning without it on paired tasks, and wins 83% of the pairs. For navigation in unseen rooms, the classical local planner reaches 73% success over 96 flights; learned planners reach 31–55%.",
        ],
        "results": [
        ],
        "missed": [
            "Out of distribution, every method fails: tracking error of at least 63.1 cm and navigation success of at most 17%, and the learned corrections crash more often (36–49% of episodes) than the plain controller (34%). L1 adaptive control crashes most, at 52%. Gradient adaptation at the meta-trained step size makes learned planners worse.",
            "My controllers have only flown in simulation. Thrust-to-weight, motor lag and drag are estimates, state estimation is perfect, and the number of seeds was limited.",
        ],
        "next": ["Flight tests on the recommended platform, an X500 V2 with a Jetson Orin Nano Super and a RealSense D435i, in five stages: system identification, hover, tracking, known obstacles, then an unknown room."],
        "built_on": [
            "Finn, C., Abbeel, P., Levine, S. <a href=\"https://arxiv.org/abs/1703.03400\">Model-Agnostic Meta-Learning for Fast Adaptation of Deep Networks</a>. ICML, 2017.",
            "Li, Z., et al. <a href=\"https://arxiv.org/abs/1707.09835\">Meta-SGD: Learning to Learn Quickly for Few-Shot Learning</a>. arXiv, 2017.",
            "Rakelly, K., et al. <a href=\"https://arxiv.org/abs/1903.08254\">Efficient Off-Policy Meta-Reinforcement Learning via Probabilistic Context Variables</a>. ICML, 2019.",
            "Lee, T., Leok, M., McClamroch, N. H. <a href=\"https://arxiv.org/abs/1003.2005\">Control of Complex Maneuvers for a Quadrotor UAV using Geometric Methods on SE(3)</a>. arXiv, 2010.",
            "O’Connell, M., et al. <a href=\"https://doi.org/10.1126/scirobotics.abm6597\">Neural-Fly enables rapid learning for agile flight in strong winds</a>. <i>Science Robotics</i>, 2022.",
            "Todorov, E., Erez, T., Tassa, Y. <a href=\"https://doi.org/10.1109/IROS.2012.6386109\">MuJoCo: A physics engine for model-based control</a>. IROS, 2012.",
            "Busetto, R., et al. <a href=\"https://arxiv.org/abs/2512.14450\">Nonlinear System Identification Nano-drone Benchmark</a>. arXiv, 2025.",
        ],
        "video": ("drone-video", 1280, 720, "In 90 seconds", "A 90-second narrated video with captions: where meta-learning helps a quadrotor's flight stack", "Narrated, with captions."),
        "narration": [  # the video's script, word for word from its narration, one paragraph per scene
            "Where does meta-learning help a quadrotor?",
            "A drone rarely flies in the conditions it was tuned for. Meta-learning promises to adapt in a few flights, while classical control is dependable but fixed. So where in the stack should learning enter?",
            "Take one classical stack: map the room, plan a path, then control the drone. Learning can add a correction to the controller, choose the controller’s seven gains, or replace the local planner.",
            "First, the correction: a learned residual roughly halves the error of tuned adaptive control, 7.3 against 14 centimetres. Meta-learning on top adds little: after 30 adaptation episodes, it ends where the plain residual starts.",
            "Second, the seven gains: this is where meta-learning pays off. Meta-SGD drops from 15.8 to 10.8 centimetres, three and a half centimetres better than fine-tuned gains, and better on 83 percent of paired tasks.",
            "Third, the planner: adapting it at its meta-trained step size makes it worse, and MAML falls from 73 to 36 percent success. On the full stack, the classical planner is the most reliable, reaching the goal in 73 percent of 96 flights in unseen rooms.",
            "Where learning enters matters more than which algorithm is used. Keep the classical parts in the loop, and adapt their parameters with care.",
        ],
        "figure": ("drone", 1200, 441, "Two recorded flights: the map built from depth, the final A* plan and the track flown"),
        "rerun": (['git clone https://github.com/amalmehta/DroneAutonomy && cd DroneAutonomy', 'uv venv --python 3.11 .venv && uv pip install --python .venv/bin/python -e ".[test]"', '.venv/bin/drone-autonomy sweep --problems tracking_residual tracking_gains --seeds 0 1 --workers 12', '.venv/bin/drone-autonomy bench --problems tracking_residual tracking_gains navigation --seeds 0 1', '.venv/bin/drone-autonomy figures'],
                  'CPU only. Trains each method, benchmarks it on held-out tasks and writes results/summary.json and the figures. From <a href="https://github.com/amalmehta/DroneAutonomy/blob/HEAD/docs/INSTRUCTIONS.md">docs/INSTRUCTIONS.md</a>.'),
        "links": [("Live demo: replay the flights", "https://amalmehta.com/DroneAutonomy/"),
                  ("Source on GitHub", "https://github.com/amalmehta/DroneAutonomy"),
                  ("Paper draft (PDF, 162 KB)", "papers/drone-meta-learning-quadrotor.pdf")]  # until 2026-12-14 also the copy on GitHub,
    },
    {
        "slug": "alphago", "card": "alphago-lite",
        "title": "AlphaGo Lite",
        "when": "2026 · 9×9 Go, one laptop CPU",
        "updated": "2026-12",  # the month the page last changed in substance; set it when you change one
        "hook": "A 9×9 Go engine that taught itself by self-play on one laptop CPU, going from 0 to 32 wins in 40 games against GNU Go’s weakest level.",
        "question": [
            "AlphaGo Zero learned Go from nothing but the rules, by playing against itself. This project rebuilds that recipe on a 9×9 board, trains it on one laptop with no GPU, and ships it as a Mac app and a website that show which moves the engine is weighing as you play.",
            "The question is how far self-play gets at laptop scale.",
        ],
        "setup_cut": [  # cut 2026-12-31: the steps say it; what only this said moved into them
            "Standard 9×9 Go: simple ko, no self-capture, area scoring and a komi of 7.5. The network is a small residual net, 4 blocks of 48 channels and 188,173 parameters, that reads 6 planes describing the board and outputs a move (any of the 81 points, or pass) and a guess at who will win.",  # Saved for later, cut 2026-12-16 from the end: It was chosen over a 6×64 net that took about twice as long per position.
            "Each generation plays 160 games against itself with Monte Carlo tree search guided by the network: 160 simulations on a quarter of the moves and 40 on the rest, so most moves are cheap. The network then trains on where the search spent its visits and on who won, with each position shown in a random one of its 8 rotations and reflections.",
        ],
        "setup_saved": "In all, 107 generations and 17,120 self-play games, in about 23 hours on one 8-core Intel Core i9 with no GPU. After generation 44, which still lost every game to GNU Go, four things changed at once: each generation trained only on the last 12 generations’ games, a small extra output learned to predict who owns each point at the end, the engine could pass only once the game was played out, and self-play games could run to 250 moves instead of 162.",  # cut 2026-12-19: the steps "Four changes" and "Where it got" say it
        "walk": [  # How it works, step by step, in plain words; numbers from the entry above and the AlphaGoLite repo
            ("The goal", "I rebuilt AlphaGo Zero’s recipe on a 9×9 board and trained it on one 8-core laptop with no graphics card. The rules are standard: area scoring, with 7.5 points to White for going second."),
            ("What it sees", "A small network with 188,173 learned numbers reads the board and gives two answers: how promising each of the 82 moves looks, counting a pass, and who it thinks will win."),
            ("Looking ahead", "Before each move it plays out possible lines in its head. The network picks which lines to try and judges where they end. Usually it plays the move it explored most."),
            ("Playing itself", "Each generation plays 160 games against itself. To save time, it looks ahead 160 times on a quarter of its moves and 40 times on the rest. The network then learns to favor the moves the search explored most, and to predict who won. It sees each position in a random one of its 8 rotations and reflections."),
            ("Stuck at 44", "After 44 generations it beat its own earlier versions, but it lost all 40 games against GNU Go, another Go program, at its weakest level. The median loss was 81 points."),
            ("Four changes", "So I changed four things at once. It trained only on the last 12 generations’ games. It learned to guess who owns each point at the end. It could pass only once the game was played out. Games could run to 250 moves, not 162."),
            ("Where it got", "After 107 generations, 17,120 games and about 23 hours, it beat GNU Go’s weakest level in 32 of 40 games, by a median of 3.5 points. It beat generation 44 in 76 of 80. Which change mattered isn’t known."),
        ],
        "flow": ["Self-play: 10 workers, 16 games each", "Tree search guided by the network", "Train on visit counts and results",
                 "Check generations head to head", "Export to Core ML and ONNX", "Play in the Mac app or the browser"],
        "stats": [("32/40", "games won against GNU Go at its weakest level, up from 0"), ("76/80", "against generation 44"),
                  ("23 h", "of training on one laptop CPU")],  # Saved for later, cut 2026-12-16: ("80/80", "against generation 0"),
        "results": [
            "At 400 simulations a move, generation 107 beat GNU Go 3.8 at level 1, its weakest setting, in 32 of 40 games: 17 of 20 as Black and 15 of 20 as White, by a median of 3.5 points. Generation 44 lost all 40 of the same games by a median of 81.",
            "Against its own past, generation 107 beat generation 44 in 76 of 80 games and generation 51 in 77 at 160 simulations a move, and generation 0 in all 80 at 64. Over training the policy loss fell from 4.09 to 2.26 nats and the value loss from 0.69 to about 0.41, though part of that drop comes from training on fewer, newer games.",
            "The browser demo runs generation 107, and its pass rule matches the Python version on 3,000 random positions. A 400-simulation search takes about a second in the browser.",
        ],
        "missed": [
            "In absolute terms it’s still weak: GNU Go level 1 is that program’s weakest setting, and the engine has never been measured against people. 20 of its 32 wins are by 4.5 points or less, and two of its 8 losses were by 73.5 and 47.5.",
            "One run stalled for two hours when a self-play worker died and its job was silently dropped; timeouts and retries fixed it. It’s one training run with one seed, on a machine shared with other work, and the four changes after generation 44 went in together, so which of them mattered isn’t known.",
            "The Mac app still runs generation 44 without the new pass rule. It leaves out superko, handicap stones, time controls and saving games, the search runs on a single thread, and scoring doesn’t remove dead stones.",
        ],
        "next": ["Bring the Mac app up to generation 107, test which of the four changes mattered, and measure its strength against people."],
        "built_on": [
            "Silver, D., et al. <a href=\"https://doi.org/10.1038/nature24270\">Mastering the game of Go without human knowledge</a>. <i>Nature</i>, 2017.",
            "Silver, D., et al. <a href=\"https://doi.org/10.1126/science.aar6404\">A general reinforcement learning algorithm that masters chess, shogi, and Go through self-play</a>. <i>Science</i>, 2018.",
            "Wu, D. J. <a href=\"https://arxiv.org/abs/1902.10565\">Accelerating Self-Play Learning in Go</a>. arXiv, 2019.",
        ],
        "figure": ("alphago", 1200, 392, "Generation 107 head to head against generations 0, 44 and 51 and GNU Go level 1, and the policy and value losses over 107 generations of training"),
        "rerun": (['git clone https://github.com/amalmehta/AlphaGoLite && cd AlphaGoLite/trainer', 'uv venv --python 3.11 .venv && uv pip install --python .venv/bin/python -r requirements.txt', '.venv/bin/python -m alphago_lite.train --run runs/main --max-gens 44 --hours 12', '.venv/bin/python -m alphago_lite.train --run runs/v2 --init runs/main/weights/gen_0044.pt --init-gen 44 --max-gens 107 --window-gens 12 --own-weight 1.5 --pass-rule --max-moves 250 --hours 13', '.venv/bin/python -m alphago_lite.gnugo_match --run runs/v2 --gen 107 --games 40 --sims 400 --level 1 --pass-rule'],
                  'The first run trains generations 1–44; the second continues from 44 with the four changes to 107, about 23 hours in all on one 8-core CPU. Training resumes where it stopped. The match needs the gnugo program and writes runs/v2/gnugo.json. From <a href="https://github.com/amalmehta/AlphaGoLite/blob/HEAD/trainer/alphago_lite/gnugo_match.py">trainer/alphago_lite/gnugo_match.py</a>.'),
        "links": [("Play it in your browser", "https://amalmehta.com/AlphaGoLite/"),
                  ("Source on GitHub", "https://github.com/amalmehta/AlphaGoLite")],
    },
    {
        "slug": "post-training", "card": "post-training-lab",
        "title": "Post-Training Lab",
        "when": "2026 · 7×7 maze, 3 seeds",
        "updated": "2026-12",  # the month the page last changed in substance; set it when you change one
        "hook": "A 59k-parameter transformer learns a maze by SFT, then GRPO and DPO lift held-out success from 70% to 80% and 81% over 3 seeds.",
        "question": [
            "Can post-training fix a habit a model picked up from flawed demonstrations? Supervised fine-tuning (SFT) copies the demonstrations, habit included. GRPO and DPO are two ways to fix it afterwards. A third run checks the classic failure: a model that learns to game a subtly wrong reward.",
        ],
        "setup_cut": [  # cut 2026-12-31: the steps say it; what only this said moved into them
            "Key & Door: a 7×7 grid with a wall and a locked door. The key is on the agent’s side and the goal is across, and the true reward is 1 − 0.01 × steps on success, within 30 steps. The model is a tiny transformer, about 59k parameters (3 layers, 4 heads, width 48), that reads 26 tokens and picks one of 4 moves.",
            "Scoring uses 150 test levels and 150 harder ones with denser walls, all kept out of training.",
        ],
        "setup_saved": "The demonstrations come from a planner that 80% of the time walks straight at its target instead of planning: the habit to fix. GRPO is online RL, trying each level 8 times and pushing towards the attempts that beat the group’s average. DPO is offline, learning from pairs of a better and a worse attempt.",  # cut 2026-12-19: the steps and the video say it
        "walk": [  # How it works, step by step, in plain words; numbers from the entry above and runs/seed*/results.json (3-seed means)
            ("The maze", "Each level is a 7×7 grid with a wall and a locked door. The agent has to pick up the key, open the door and reach the goal within 30 steps, and each step costs 0.01 of the reward. My model has about 59k learned numbers and chooses one of 4 moves."),
            ("A bad teacher", "Its examples come from a planner with a habit: 80% of the time it walks straight at its target instead of planning a way around. It still reached the goal on about 77% of levels, and I kept only those."),
            ("Copying", "First the model copies those examples. Taking its top choice each time, it solves 70% of 150 levels kept out of training: the habit is often its top choice, so it walks into walls. Given 8 tries, though, at least one succeeds on 96% of levels."),
            ("Practice", "Then it practices: it tries each level 8 times, and the tries that beat the average get reinforced. It worked because the wins were already in its samples: practice turned them into its first choice. Test success rose from 70% to 80%, and on harder levels with more walls from 63% to 74%. Practicing from scratch went nowhere: its top choice ended at 0%."),
            ("Learning from pairs", "Instead of practicing live, it can learn from pairs sampled up front, with the same number of tries: a short win against a fail or a much longer try. On its own, that collapsed to 16.0%. Adding a pull toward copying the better try fixed it: 81.3%."),
            ("A wrong reward", "Last, I paid it for being near the goal on every step, ignoring walls. Staying in the game kept paying. Its score on that reward went from about 0.26 to 0.58, while its real success fell to 6.9%."),
        ],
        "flow": ["Planner demos with a bad habit", "SFT: copy the demos", "GRPO from SFT, kept close to it",
                 "DPO on SFT samples, same budget", "Controls: a reward hacker, RL from scratch", "Score on test and harder levels"],
        "stats": [("70% → 80%", "test success, SFT to GRPO"), ("81%", "with DPO plus an NLL term"),
                  ("63% → 74%", "on the harder levels, SFT to GRPO"), ("7%", "true success for the reward hacker")],
        "results_saved": "The reward hacker, trained on a proxy that pays for getting closer to the goal each step with walls ignored, pushed its proxy score from about 0.26 to 0.58, while its true success fell to 6.9%.",  # cut 2026-12-19: the step and the plot caption say it
        "results": [
            "Means over 3 seeds on the 150 test levels: SFT 69.6%, GRPO 80.4%, DPO with an NLL term 81.3%. On the harder levels: 62.7%, 74.4% and 72.9%. Plain DPO collapsed (16.0%) until the NLL term was added. RL from scratch’s top choice ended at 0%. On 1,000 fresh mazes and 8 seeds, GRPO solved 80% and DPO 79%, so I’d call them tied.",
            "      <figure class=\"case-figure wide\">\n        <picture><source type=\"image/avif\" srcset=\"images/case/post-training-hacking.avif\"><source type=\"image/webp\" srcset=\"images/case/post-training-hacking.webp\"><img src=\"images/case/post-training-hacking.webp\" alt=\"Three line charts over training iterations. Left: the reward hacker’s proxy reward rises from about 0.26 to 0.58. Middle: its true test success falls to about 7% while SFT then GRPO stays near 80%. Right: its episodes lengthen from about 13 to 27 steps.\" loading=\"lazy\" width=\"1100\" height=\"312\"></picture>\n        <figcaption>From the repo: the reward hacker (pink) raises the proxy it’s trained on while its real test success falls to 7% and its tries stretch toward the 30-step limit. SFT then GRPO (blue) for comparison.</figcaption>\n      </figure>",
        ],
        "missed": [
            "Three seeds, so the bands show best and worst seed, not a confidence interval. The eval sets are small (150 levels each), so one level is worth about 0.7 points of success. The harder split only varies wall density: a mild shift, not a new task.",
            "DPO and the reward hacker use settings picked from one short trial each. Along the way, uniform label noise (greedy decoding just removed it), a 9×9 grid (too noisy to train on a CPU) and plain DPO all failed.",
        ],
        "next": [
            "Test a bigger grid, which means training a new model.",
        ],
        "built_on": [
            "Shao, Z., et al. <a href=\"https://arxiv.org/abs/2402.03300\">DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models</a>. arXiv, 2024.",
            "Rafailov, R., et al. <a href=\"https://arxiv.org/abs/2305.18290\">Direct Preference Optimization: Your Language Model is Secretly a Reward Model</a>. NeurIPS, 2023.",
            "Pang, R. Y., et al. <a href=\"https://arxiv.org/abs/2404.19733\">Iterative Reasoning Preference Optimization</a>. NeurIPS, 2024.",
        ],
        "video": ("post-training-video", 1280, 720, "In 96 seconds", "A 96-second narrated video with captions: how GRPO turns the wins a model already samples into its first choice", "Narrated, with captions."),
        "narration": [  # the video's script, word for word from its narration, one paragraph per scene
            "What reinforcement learning added to a model that copied a bad habit.",
            "A tiny transformer plays a seven-by-seven maze. It must get the key, open the door and reach the goal within 30 steps.",
            "First it copies a planner that, 80% of the time, walks straight at its target. Its top choice keeps the habit, stuck at the wall until time runs out.",
            "Sampling, it often gets there: 14 of 24 tries solve this level. On 150 test levels, its top choice solves 70%; at least one of 8 tries, 96%.",
            "GRPO practices on fresh levels, 8 tries each: solving sooner scores more; failing, zero. Tries above their group’s average get pushed up; the rest, down.",
            "If all 8 tries score the same, the push is zero. From scratch it rarely solved a try; about three in four groups scored all zero, and its top choice ended at 0%.",
            "After 120 rounds, its top choice solves this level in 10 steps, faster than any of SFT’s 24 tries, and 80% of test levels. At least one of 8 tries still solves 96%, no more than before; solving became its first choice more often. Offline learning from ranked pairs of its own tries reached 81% of test levels too, but only with a term keeping good tries likely; without it, its top choice fell to 16%.",
            "Solving was already in its samples; learning from its own tries made it the first choice on more levels.",
        ],
        "figure": ("post-training", 1200, 635, "Training curves across 3 seeds: GRPO climbs from the SFT starting point while RL from scratch stays at zero"),
        "rerun": (['git clone https://github.com/amalmehta/PostTrainingLab && cd PostTrainingLab', 'uv venv --python 3.11 .venv && uv pip install --python .venv/bin/python -r requirements.txt', 'for s in 0 1 2; do .venv/bin/python train.py --seed $s --threads 2 > runs/train_seed$s.log 2>&1 & done; wait', '.venv/bin/python export.py'],
                  'Trains SFT, GRPO and DPO on 3 seeds side by side, a few hours on a 2019 MacBook Pro, then gathers the held-out results into site/index.html. <code>train.py --quick --seed 0</code> is a quick check first. From <a href="https://github.com/amalmehta/PostTrainingLab/blob/HEAD/docs/INSTRUCTIONS.md">docs/INSTRUCTIONS.md</a>.'),
        "links": [("Live demo: race the checkpoints", "https://amalmehta.com/PostTrainingLab/"), ("Code and write-up on GitHub", "https://github.com/amalmehta/PostTrainingLab")],
    },
    {
        "slug": "robot-soccer", "card": "hybrid-robotics",
        # The key figure opens the 3D soccer world in place (simicon.js, soccer.js)
        "scripts": ["simicon.js", "soccer.js"], "figure_attrs": ' data-sim="soccer"',
        "title": "Robot Soccer",
        "when": "2023 – 2024 · Hybrid Robotics Lab, UC Berkeley; research report",
        "updated": "2026-12",  # the month the page last changed in substance; set it when you change one
        "hook": "One reinforcement-learning policy walks a Unitree Go1 robot dog to a ball, kicks it at a target and stays balanced; trained only in simulation, it hit the target about 60% of the time on the real robot.",
        "question": [
            "Kicking a ball at a target is really three skills in a row: get to the ball, kick it the right way, and don’t fall over afterwards. Earlier work in the lab split this into separate policies, one per skill, with the kick following a planned curve.",
            "The question is whether a single policy can learn the whole task.",
        ],
        "setup_cut": [  # cut 2026-12-31: the steps say it; what only this said moved into them
            "A Unitree Go1, a small four-legged robot, trained with PPO in IsaacGym, a GPU simulator that runs thousands of robots at once. Each episode places a ball and a randomly chosen target. The policy sees the robot’s position, orientation and joint angles, where the ball started, where it is now, and the target.",
            "Walking comes from a central pattern generator, which gives each leg a rhythmic path to follow: a trot at 0.5 m/s with diagonal legs in step. To kick, the target speed drops to zero and the legs stop stepping, so the robot stands instead of marching in place. My part was the stage-switching rewards and the gait tracking.",
        ],
        "walk": [  # How it works, step by step, in plain words; from the report (papers/robot-soccer-thesis.pdf, pp. 6–15)
            ("The task", "A Unitree Go1, a small four-legged robot, has to walk to a ball, kick it at a target and stay balanced. Earlier work in the lab used a separate network for each skill. Here one network does all three. It sees the robot’s position and joint angles, the ball and the target. My part was the stage-switching rewards and the gait tracking."),
            ("Walking", "Each leg follows a rhythmic path: a trot at 0.5 m/s, with diagonal legs moving together. I worked on keeping the feet on that path. The robot also earns points for closing in on the ball at the right speed, facing it."),
            ("Kicking", "Near the ball, the target speed drops to zero and the legs stop stepping, so it stands instead of marching in place. Nothing shows it how to kick. It earns points for sending the ball the right way and keeping its posture."),
            ("Holding still", "After the kick, it has to stay steady while the ball rolls. The ball’s direction and how close it ever came to the target count most. A ball that reaches the target earns the top reward."),
            ("Switching stages", "Two distances set the stage: robot to ball, and ball to where it started. Until a stage needs them, the ball’s live position and the target come in as zeros. I made each stage pay more than the one before, with a bonus for reaching the kick."),
            ("Training", "It practiced in a simulator that runs thousands of robots at once, each round placing a ball and a random target. The network that ran on the real Go1 learned only there, in simulation."),
            ("On the real robot", "On the real Go1, it hit the target about 60% of the time. One network carried it from walking to kicking to standing still, with nothing handed off between skills."),
        ],
        "flow": ["A status flag reads two distances", "Track: trot to the ball, facing it", "Kick: stop, send the ball toward the target",
                 "Hold: stay balanced while the ball travels", "The rewards grow from stage to stage", "Trained in IsaacGym, run on the real Go1"],
        "flow_note_saved": "Far from the ball means track. Close, with the ball still where it started, means kick. Once the ball has moved, it’s hold. Until a stage needs them, the ball’s live position and the target are fed in as zeros, so the input never changes size.",  # Saved for later, cut 2026-12-19: folded into the Switching stages step
        "stats": [("~60%", "of kicks hit the target on the real Go1"), ("3", "reward stages, one policy: track, kick, hold")],  # Saved for later, until 2026-12-17: ("1", "policy for all three stages"),  # Saved for later, cut 2026-12-17: ("0", "real-world training before it ran on the robot"),
        "results": [
            "      <figure class=\"case-figure native\">\n        <picture><source type=\"image/avif\" srcset=\"images/case/robot-soccer-go1.avif\"><source type=\"image/webp\" srcset=\"images/case/robot-soccer-go1.webp\"><img src=\"images/case/robot-soccer-go1.webp\" alt=\"A Unitree Go1 robot dog on green artificial turf in a lab, a soccer ball a few feet in front of it\" loading=\"lazy\" width=\"564\" height=\"320\"></picture>\n        <figcaption>From the report: the policy running on the real Go1 in the lab.</figcaption>\n      </figure>",
            "Each kick was judged on how far the ball ended from the target, the direction it left in, how long it took to get there, and whether the robot stayed steady afterwards.",
            "      <figure class=\"case-figure\">\n        <picture><source type=\"image/avif\" srcset=\"images/case/robot-soccer-reward.avif\"><source type=\"image/webp\" srcset=\"images/case/robot-soccer-reward.webp\"><img src=\"images/case/robot-soccer-reward.webp\" alt=\"A 3D scatter plot of cumulative reward against step, rising from about 0.4 to 1.0, with its points labeled Tracking, Kicking and Post Kicking in turn\" loading=\"lazy\" width=\"769\" height=\"562\"></picture>\n        <figcaption>From the report: cumulative reward over an episode’s steps, climbing as the policy moves from tracking to kicking to post-kicking.</figcaption>\n      </figure>",
        ],
        "missed": [
            "The report gives the 60% without a trial count or a side-by-side comparison with the earlier multi-policy system, so it shows the approach works, not that it’s better.",
            "Simulation can’t fully reproduce the ball’s friction on the ground, how it deforms when kicked, or sensor noise. I prototyped RLPD, fine-tuning the simulated policy on real robot runs, but it isn’t part of the reported result.",
        ],
        "next_saved": ["Track the ball and target with a camera, and finish the RLPD fine-tuning on real runs."],  # saved, cut 2026-12-16: the project ended in March 2024
        "built_on": [
            "Schulman, J., et al. <a href=\"https://arxiv.org/abs/1707.06347\">Proximal Policy Optimization Algorithms</a>. arXiv, 2017.",
            "Makoviychuk, V., et al. <a href=\"https://arxiv.org/abs/2108.10470\">Isaac Gym: High Performance GPU-Based Physics Simulation For Robot Learning</a>. NeurIPS Datasets and Benchmarks, 2021.",
            "Ji, Y., et al. <a href=\"https://arxiv.org/abs/2208.01160\">Hierarchical Reinforcement Learning for Precise Soccer Shooting Skills using a Quadrupedal Robot</a>. IROS, 2022.",
            "Bellegarda, G., Ijspeert, A. <a href=\"https://arxiv.org/abs/2211.00458\">CPG-RL: Learning Central Pattern Generators for Quadruped Locomotion</a>. arXiv, 2022.",
            "Ball, P. J., et al. <a href=\"https://arxiv.org/abs/2302.02948\">Efficient Online Reinforcement Learning with Offline Data</a>. ICML, 2023.",
        ],
        "figure": ("robot-soccer.svg", 1280, 720, "Drawing: a four-legged robot dog kicks a soccer ball along an arc into a target in a goal, on a simulation grid"),
        "links": [("Report (PDF, 395 KB)", "papers/robot-soccer-thesis.pdf")],
    },
    {
        "slug": "distributed-training",
        "card": "distributed-training",
        "title": "Distributed Training",
        "when": "2026 · 0.82M-parameter transformer, one laptop CPU",
        "updated": "2026-12",  # the month the page last changed in substance; set it when you change one
        "hook": "One PyTorch training loop, split six ways, with AdamW or Muon; every full-precision distributed run matches the single process’s loss within 7.2×10⁻⁷ at every step.",
        "question": [
            "Large models are trained by splitting the work across processes: full copies of the model on slices of the batch (DDP), shards of every layer (FSDP), consecutive stages of layers (pipeline), pieces of every matrix (tensor parallel), or cut-up copies (tensor and data parallel together). Each split changes what every process stores and sends, and each is a place for bugs that quietly change the model being trained.",
            "I wanted one training loop that switches between all six with a single flag and still trains the same model.",
        ],
        "setup_cut": [  # cut 2026-12-31: the steps say it; what only this said moved into them
            "A small transformer, 817,984 parameters (4 blocks, width 128, 4 heads), trained for 150 steps on sequences of 64 tokens, 32 per step, with the same seed and data in every run. The strategy is one flag, <code>--strategy</code> single, ddp, fsdp, pipeline, tensor or tensor_ddp, launched with torchrun on 1, 2 or 4 processes. A second flag, <code>--optimizer</code>, picks AdamW or Muon.",
            "Every run is compared step by step with the single process. Checkpoints hold the whole model and optimizer state under plain layer names, so a run saved under one strategy can resume under another. Mixed precision (bf16) runs inside autocast, with fp32 weights, gradients and Adam state.",
        ],
        "walk": [  # How it works, step by step, in plain words; numbers from the entry above and site/data/results.json
            ("The model", "I built a small text model with 817,984 numbers to learn. It guesses the next symbol in made-up text where each symbol depends only on the one before. Its error can’t go below 2.36, and pure guessing scores 4.16."),
            ("Same start, same data", "Up to 4 processes, separate programs running side by side, share the training. They all build the same starting model. Each step’s 32 sequences can be rebuilt anywhere from the step number alone, so no data is sent between them. One flag picks the split, and another picks AdamW or Muon."),
            ("Full copies", "In the first split, each process holds a full copy of the model and trains on its share of the sequences. Before updating, they average what each one learned, so every copy makes the same change."),
            ("Slices", "In the second, each process keeps only a slice of every layer. It borrows the rest from the others just before it needs a layer, then lets it go. With 4 processes, each holds 3.3 MB against 13.1 MB for a full copy."),
            ("An assembly line", "In the third, the layers are cut into stages in order, one per process. The sequences go through in 8 small batches, down the line and back. On paper, with 4 stages, 27% of each step is spent waiting while the line fills and empties."),
            ("Cut matrices", "In the fourth, every process sees all the sequences but holds only a piece of each layer’s matrices. No piece can finish a layer alone, so the processes add up their partial results twice in every layer, and twice more on the way back."),
            ("Cut copies", "The fifth joins the first and the fourth: two copies of the model, each cut across two processes."),
            ("Another optimizer", "AdamW updates each number on its own, so a process can update just its piece. Muon works on a whole matrix at once. So each split needed its own way to bring the matrices together, update them and hand the pieces back."),
            ("Checking", "I compared all 14 distributed runs with the single process using the same optimizer, at all 150 steps. The largest gap was 7.2×10⁻⁷. A run started as 4 copies and finished as slices on 2 stayed within 4.8×10⁻⁷."),
            ("The cost", "What changes is the cost. Slices send 1.5 times as much data per step as full copies. On one laptop every process shares the same cores, so full copies ran up to 1.72 times as fast, and slices and the assembly line ran slower than one process. Cut matrices send the most: 25.2 MB per step across 4 processes, 5.1 times as much as full copies."),
        ],
        "flow": [
            "Same batch and seed on every process",
            "Split it one of six ways",
            "Forward and backward on each process",
            "All-reduce, all-gather or pass activations",
            "Step AdamW or Muon, log loss and memory",
            "Compare every step with the single run",
        ],
        "stats": [
            ("7.2×10⁻⁷", "largest loss gap from the single run with the same optimizer, at any step"),
            ("25%", "memory per process with FSDP across 4"),
            ("1.72×", "DDP ×4 throughput on one laptop CPU"),
            ("1.5×", "data sent per step by FSDP across 4, against DDP"),  # Saved for later, until 2026-12-16: ("7", "fp32 runs, plus a resume and 4 bf16 runs"),
        ],
        "results": [
            "All 14 distributed runs, nine with AdamW and five with Muon, reproduce the loss of the single process with the same optimizer at every one of 150 steps within 7.2×10⁻⁷. The AdamW runs all end at 2.45 nats (2.36 is the best possible, 4.16 random guessing). A run trained under DDP on 4 processes for 75 steps, saved, then finished under FSDP on 2 stays within 4.8×10⁻⁷.",
            "What changes is the cost. With 4 processes, FSDP holds 3.3 MB per process against 13.1 MB for a full copy, 25%, but sends about 1.5 times as much per step as DDP (7.4 MB against 4.9 MB). Pipeline holds 3.4 MB per process. In bf16, DDP, FSDP and pipeline stay within 4.3×10⁻⁴ of the bf16 single run over 40 steps.",
            "Tensor parallel on 4 processes holds 3.6 MB per process, close to FSDP’s 3.3 MB. Muon ended at 2.433 nats against AdamW’s 2.448. In a single process it keeps 3.4 MB of optimizer state against 6.5 MB.",
        ],
        "missed": [
            "Only CPU has been run, with the Gloo backend; the GPU (NCCL), multi-node and fp16 paths follow the standard PyTorch pattern but are untested. On one laptop every process shares the same cores, so throughput shows overhead, not scaling: DDP on 4 processes was fastest, at 1.72× the single run, while FSDP and pipeline were slower than one process.",
            "bf16 isn’t bit-exact across strategies, since its rounding depends on how the work is split, and this CPU emulates it, so it runs slower than fp32. The pipeline uses the GPipe schedule only, with stages balanced by block count.",
            "Muon saves no memory under FSDP: each process still stores the unused half, as zeros. I ran each optimizer with one seed on a made-up task, so this doesn’t show which is better. The only combined split is tensor with data parallel.",
        ],
        "next": [
            "Run the GPU (NCCL) and multi-node paths, which are written but untested here.",
        ],
        "built_on": [
            "Li, S., et al. <a href=\"https://arxiv.org/abs/2006.15704\">PyTorch Distributed: Experiences on Accelerating Data Parallel Training</a>. VLDB, 2020.",
            "Rajbhandari, S., et al. <a href=\"https://arxiv.org/abs/1910.02054\">ZeRO: Memory Optimizations Toward Training Trillion Parameter Models</a>. SC, 2020.",
            "Zhao, Y., et al. <a href=\"https://arxiv.org/abs/2304.11277\">PyTorch FSDP: Experiences on Scaling Fully Sharded Data Parallel</a>. VLDB, 2023.",
            "Huang, Y., et al. <a href=\"https://arxiv.org/abs/1811.06965\">GPipe: Efficient Training of Giant Neural Networks using Pipeline Parallelism</a>. NeurIPS, 2019.",
            "Micikevicius, P., et al. <a href=\"https://arxiv.org/abs/1710.03740\">Mixed Precision Training</a>. ICLR, 2018.",
            "Shoeybi, M., et al. <a href=\"https://arxiv.org/abs/1909.08053\">Megatron-LM: Training Multi-Billion Parameter Language Models Using Model Parallelism</a>. 2019.",
            "Jordan, K., et al. <a href=\"https://kellerjordan.github.io/posts/muon/\">Muon: An optimizer for hidden layers in neural networks</a>. 2024.",
            "Liu, J., et al. <a href=\"https://arxiv.org/abs/2502.16982\">Muon is Scalable for LLM Training</a>. 2025.",
        ],
        "figure": ("distributed-training", 1040, 995, "From the project site: the training loss of all ten AdamW runs on one curve, the memory each process holds, and the data each sends per step"),
        "rerun": ([
            "git clone https://github.com/amalmehta/DistributedTraining && cd DistributedTraining",
            "uv venv -p 3.11 .venv && uv pip install -p .venv/bin/python torch \"numpy<2\" pytest",
            ".venv/bin/torchrun --nproc-per-node 4 -m disttrain.train --strategy fsdp",
            ".venv/bin/python -m pytest",
        ], "Trains the transformer under FSDP on 4 processes, then the tests launch real torchrun jobs and check that every split reproduces the single-process loss at every step. <code>scripts/benchmark.py</code> reruns every run on this page. From <a href=\"https://github.com/amalmehta/DistributedTraining/blob/HEAD/docs/INSTRUCTIONS.md\">docs/INSTRUCTIONS.md</a>."),
        "links": [
            ("Live demo: watch each strategy split the work", "https://amalmehta.com/DistributedTraining/"),
            ("Code on GitHub", "https://github.com/amalmehta/DistributedTraining"),
        ],
    },
    {
        "slug": "path-finder",
        "card": "path-finder",
        "title": "Path Finder",
        "when": "2026 · Node, plain JavaScript and a Mac app",
        "updated": "2026-12",
        "hook": "A trip planner that starts from your taste in music, film and books rather than a map; on three fixed briefs its plans passed 24 of 24 checks.",
        "question": [
            "Trip planners start from a map and a date and give everyone much the same week. The things that make a trip right for one person, what they listen to, watch and read, why they want to go now and what would ruin it, are rarely asked.",
            "The question is whether a planner can start from taste instead, and write plans that could only be for that one person, with facts that hold up.",
        ],
        "setup_cut": [  # cut 2026-12-31: the steps say it; what only this said moved into them
            "A short survey about music, film, books and what you like to do becomes a travel profile (pace, solitude, physicality, novelty and more) that shows which answer implied what. It drives an endless feed of places, each argued from something you said. Before planning, it interviews you, motive first, for up to two rounds.",
            "Every model call returns JSON that must fit a fixed schema, and the schema’s field order makes the plan say the one thing it has to get right, and the generic trip it won’t write, before any day is written. A second, separate read then rewrites up to four blocks that could be in anyone’s trip. Entry rules, permits, closures and prices are checked on the web and kept with their sources, and each plan adds what it learned about you to the next.",
            "The server is plain Node with no framework and a plain JavaScript page, run locally or inside an Electron Mac app, for one person on one machine.",
        ],
        "walk": [  # How it works, step by step, in plain words; from the README, docs/HOW-IT-WAS-BUILT.md and scripts/eval-baseline.json
            ("Taste first", "You start with a short survey on the music, films and books you love and what you like to do. It becomes a travel profile, scored on things like pace and solitude. That drives a feed of places, each argued from something you said. It runs on one machine for one person, as a plain Node server or a Mac app."),
            ("The interview", "Before planning, it asks why you want to go now and what would ruin the trip, for up to two rounds. Anything you leave unsaid becomes an assumption, listed at the top of the plan."),
            ("Facts with sources", "When the trip has a place, it first searches the web for entry rules, permits, closures and typical prices. Each fact keeps the pages it came from, and the plan is told to trust them over its own memory."),
            ("Commit first", "I made every answer fill in a fixed form, in order. The first boxes are the one thing the plan must get right and the generic trip it won’t write. Only then does it write the days."),
            ("A second read", "A separate pass then reads the days against that and against your own words. It rewrites up to four parts of days that could be in anyone’s trip, and says why. The plan also leaves notes about you for the next one."),
            ("Onto real dates", "Pick a departure and the plan is laid onto real dates. Each day starts around first and last light. It switches to the day’s backup when the weather calls for it: a forecast up close, ten years of records further out."),
            ("Testing it", "I tested it on three fixed trips: a Faroes week on a shoestring, Kyoto in November, and an open brief, where it chose Kerala. Each plan passed all 8 checks a script can judge, 24 of 24, for $1.88 in all."),
        ],
        "flow": [
            "Taste survey becomes a travel profile",
            "A feed of places, each argued from your answers",
            "Interview: why now, and what would ruin it",
            "The plan says what it must get right, then writes the days",
            "A second read rewrites what could be anyone’s",
            "Laid onto real dates: weather, daylight, your calendar",
        ],
        "stats": [
            ("24 of 24", "eval checks passed on three fixed briefs"),
            ("$0.75", "one live trip, taste to schedule, in about 6 minutes"),
            ("3", "model tiers: one plans, one interviews, one places pins"),
            ("48", "test files, none calling the live API"),
        ],
        "results": [
            "The eval plans three fixed trips, a Faroes week on a shoestring, Kyoto in November and an open brief (it chose Kerala), and checks what a script can judge: the place and length asked for, every day filled, basecamps on the map and where the place is, the budget, facts checked with sources, and what it assumed. On 26 October 2026 each plan passed all 8 checks, 24 of 24, in 200 to 248 seconds a plan and $1.88 in all.",
            "One live trip from taste to schedule passed every step for $0.75 in about six minutes, with the itinerary taking 3.7 minutes and $0.45. Splitting calls by job made that run about 40% faster and 25% cheaper than the same run on the largest model alone. On the Mac app’s own store, 13 plans and 47 pins, every tab opens within a frame or two, the map in 57 to 66 ms and a plan in 59 to 72 ms.",
        ],
        "missed": [
            "Live runs are by hand: the end-to-end check and the eval aren’t in CI, so the real model’s answers are only checked when someone runs them, and the eval’s checks of plan quality, generic against specific, haven’t been run live yet. The tests run against a mocked API.",
            "Offline mode is deliberately thin, tag-matching over 30 built-in places, and the interview stops at two rounds, so anything left unsaid becomes an assumption listed at the top of the plan. Map regions are coordinate boxes, so pins near borders can be coloured wrongly.",
        ],
        "next": [
            "Run the eval’s plan-quality checks against the live model.",
        ],
        "built_on": [  # the repo cites no papers, so these are the tools and open data it runs on
            "<a href=\"https://docs.anthropic.com/\">The Claude API</a>, through Anthropic’s TypeScript SDK: planning, the interview and placing pins.",
            "<a href=\"https://leafletjs.com/\">Leaflet</a>, with <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a> tiles: the map.",
            "<a href=\"https://www.naturalearthdata.com/\">Natural Earth</a>, through world-atlas and topojson-client: the countries and regions.",
            "<a href=\"https://open-meteo.com/\">Open-Meteo</a>: forecasts and past weather for the dates.",
            "<a href=\"https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html\">ECB reference rates</a>: plans costed in different currencies, set side by side in one.",
            "<a href=\"https://www.wikipedia.org/\">Wikipedia</a>: place photos, with their credits.",
            "<a href=\"https://www.electronjs.org/\">Electron</a>: the Mac app.",
        ],
        "figure": ("path-finder", 1200, 706, "The Feed screen: a Hokkaido card with its taste tags, best months, length and budget, and Plan this trip, Pinned and Not for me buttons, in offline mode with sample taste data"),
        "rerun": ([
            "git clone https://github.com/amalmehta/path-finder && cd path-finder",
            "npm install",
            "npm run demo",
            "npm test",
        ], "Opens a made-up traveller with two plans on port 4500 with no API key, so nothing is spent, then runs every test file, each in its own process, against a mocked API. <code>node scripts/eval.mjs</code> reruns the briefs with a key (four now; the 24 of 24 above is from the first three). From the <a href=\"https://github.com/amalmehta/path-finder#readme\">README</a>."),
        "links": [
            ("How it was built, with diagrams", "https://github.com/amalmehta/path-finder/blob/HEAD/docs/HOW-IT-WAS-BUILT.md"),
            ("Code on GitHub", "https://github.com/amalmehta/path-finder"),
        ],
    },
    {
        "slug": "alphafold", "card": "alphafold",
        "title": "AlphaFold 2, from scratch",
        "desc": "A coding agent wrote a complete AlphaFold 2 from one prompt. It doesn’t fold proteins, but checks that need no training found no errors in it, and the same cheap setup found one in AlphaFold’s own loss: clamped FAPE stalls on long, thin chains.",
        "when": "2026 · laptop CPU · never trained to convergence",
        "updated": "2026-12",  # the month the page last changed in substance; set it when you change one
        "hook": "A coding agent wrote a complete AlphaFold 2 from one prompt. It doesn’t fold proteins, but the checks that need no training found no errors in it, and the same cheap setup found one in AlphaFold’s own loss.",
        "question": [
            "Reproducing AlphaFold 2 has taken teams and large training budgets: OpenFold and Uni-Fold retrained it at scale, and the original run took 11 days. A coding agent can now write that much code in one session.",
            "So if an agent hands you a structure-prediction model, how do you tell whether it’s right when you can’t afford to train it? I started one from a single prompt, “replicate alphafold from scratch”, and then asked what you can check for free.",
        ],
        "setup_cut": [  # cut 2026-12-31: the steps say it; what only this said moved into them
            "The code follows the algorithms in AlphaFold 2’s supplement: the Evoformer, the extra-MSA and template stacks, invariant point attention, all-atom reconstruction, recycling, and all eight training losses. It comes in three sizes: full (48 Evoformer blocks, 93.2M parameters), medium (12 blocks, 6.6M) and tiny (0.75M, for a CPU). It is 1,540 lines of PyTorch.",
            "Training chains come from the PDB: X-ray structures at 2.0 Å or better, 40–200 residues, one per 30% sequence-identity cluster. 1,059 chains for training and 55 for validation.",
            "Two things I’m not claiming. The agent’s training data almost certainly includes the public AlphaFold and OpenFold code, so this shows an agent can reproduce AlphaFold 2 and that the result can be checked cheaply; it doesn’t show anything was derived from the paper alone. And it doesn’t fold proteins: every run was on a shared laptop CPU, and nothing was trained to convergence.",
        ],
        "walk": [  # How it works, step by step, in plain words; every number is from the project's own data files and run logs
            ("One prompt", "I gave a coding agent one instruction: replicate alphafold from scratch. It wrote the modules and 9 unit tests, downloaded the data, and debugged with small runs. I approved what it did, and didn’t write the code myself. The result is 1,540 lines of PyTorch in three sizes, from 0.75M to 93.2M parameters."),
            ("The problem with that", "Nobody can tell whether code like this is right without training it, and training it is the expensive part. So the question became which mistakes you can catch for free."),
            ("Geometry, measured instead of copied", "AlphaFold places side-chain atoms using a hand-curated table of ideal positions taken from the chemistry literature. Rather than copy that table, the agent wrote a script that measures it: for every residue in 1,114 chains (X-ray structures at 2.0 Å or better, 55 of them kept for validation), each atom is put in the frame of its rigid group with the group’s own twist undone, and the middle value is kept."),
            ("Why that catches things", "An error in a frame convention, in which group an atom belongs to, or in the sign of a twist would all show up as a disagreement with DeepMind’s table. So one comparison checks a lot at once."),
            ("The round trip", "I fed every chain’s true frames and true torsion angles through the code that places atoms, and checked whether the atoms came back where they started. Then I flipped the sign of every torsion on purpose, to see what a silent bug would look like."),
            ("Moving the protein", "Invariant point attention and FAPE are meant not to care where the protein sits in space. I moved the whole thing 50 times at random and watched what changed."),
            ("The loss probe", "While sanity-checking the code I overfit one long, thin chain. Its distogram loss fell to 0.07 nats, so the network had the distances almost exactly, while its backbone FAPE sat at the clamp and wouldn’t move. FAPE is clamped at 10 Å: past that, an atom contributes a constant and no gradient."),
            ("Sixteen chains", "So I trained the structure module alone to reproduce one chain at a time, on 16 chains from compact to long and thin, with three loss schedules, two kinds of input and 3 seeds: 288 runs of 300 steps. One input regime is random noise; the other hands it the exact distance map, which is the most a trunk could ever provide."),
        ],
        "flow": ["One prompt to the agent", "9 unit tests and small runs", "Measure ideal geometry from 1,114 chains",
                 "Check frames, torsions and invariance", "Probe the clamped loss on 16 chains", "Report what it can’t do"],
        "stats": [("0.003 Å", "mean gap to DeepMind’s geometry table, measured from the PDB"),
                  ("0.19 Å", "side-chain round trip, against 2.21 Å with the torsion signs flipped"),
                  ("36.9 Å", "left by clamped training on the longest, thinnest chain, against 6.3 Å unclamped"),
                  ("ρ = 0.96", "how closely that gap tracks how elongated a chain is")],
        "results": [
            "The free checks pass. Across the 147 atom positions in DeepMind’s table, the measured geometry differs by 0.003 Å on average, 97.3% are within 0.01 Å, and no atom is assigned to a different rigid group. The one clear outlier is proline’s CD atom at 0.099 Å, where the next largest is 0.017 Å; my guess is ring puckering, and I haven’t tested it. The torsion round trip rebuilds backbone atoms to 0.020 Å and side chains to 0.19 Å, where flipping every torsion sign takes that to 2.21 Å. Under 50 random rigid motions, invariant point attention changes by 6×10⁻¹⁵ and FAPE by 5×10⁻¹⁶.",
            "Then the clamp. Given the exact distance map, clamped training ends at 5.0 Å on the most compact chain and 36.9 Å on the most elongated, where unclamped training ends at 2.4 Å and 6.3 Å on those same two. The gap tracks elongation (Spearman ρ = 0.96) and not chain length (ρ = 0.03). On the most elongated chain, clamped training barely moves at all: 39.3 Å to 36.9 Å over 300 steps. Random inputs give the same picture, so the stall is in the loss, not in what the network was told: handing it the exact distances doesn’t help.",
            "Averaged over the 16 chains: clamped 22.1 Å, AlphaFold’s own schedule of 10% unclamped examples 11.7 Å, fully unclamped 5.5 Å. That schedule closes 63% of the gap, but on elongated chains it’s erratic, with up to 13.9 Å of spread across seeds against at most 5.0 Å for the other two.",
            "And the usual score hides it. lDDT-Cα only looks at pairs within 15 Å: 0.67 clamped, 0.63 mixed, 0.73 unclamped, so by that measure the mixed schedule even looks worst. Clamped training gets the local structure right and the overall shape of a long chain wrong, and a local score doesn’t see that.",
        ],
        "missed": [
            "It doesn’t fold proteins. Memorising a single chain for 600 steps reached lDDT-Cα 0.087 and 21.7 Å RMSD; a small model on single sequences reached 0.067 and 14.4 Å. Everything above was run on a laptop CPU. The checks are necessary for a correct AlphaFold, not sufficient: a bug that leaves the geometry intact, in the MSA features or the loss weighting, would only show up in a full training run.",
            "The clamp study is a probe, not a training result. It fits one structure at a time from fixed inputs, for 300 steps, on 16 chains of 50–110 residues. Whether the stall matters inside full training, where the trunk and the loss learn together and crops come from longer chains, is untested.",
            "And the provenance. The agent has almost certainly read the AlphaFold and OpenFold code, so none of this is a derivation from the paper alone. DeepMind’s geometry table was downloaded afterwards, only to compare against.",
        ],
        "next": ["Try a clamp curriculum on the same 16 chains, which is cheap, before paying for a training run to see whether any of it survives at scale."],
        "built_on": [
            "Jumper, J., et al. <a href=\"https://doi.org/10.1038/s41586-021-03819-2\">Highly accurate protein structure prediction with AlphaFold</a>. Nature, 2021.",
            "Ahdritz, G., et al. <a href=\"https://doi.org/10.1038/s41592-024-02272-z\">OpenFold: retraining AlphaFold2 yields new insights into its learning mechanisms and capacity for generalization</a>. Nature Methods, 2024.",
            "Cheng, S., et al. <a href=\"https://arxiv.org/abs/2203.00854\">FastFold: Reducing AlphaFold Training Time from 11 Days to 67 Hours</a>. arXiv, 2022.",
            "Mariani, V., et al. <a href=\"https://doi.org/10.1093/bioinformatics/btt473\">lDDT: a local superposition-free score for comparing protein structures</a>. Bioinformatics, 2013.",
            "Engh, R. A., Huber, R. <a href=\"https://doi.org/10.1107/S0108767391001071\">Accurate bond and angle parameters for X-ray protein structure refinement</a>. Acta Crystallographica Section A, 1991.",
            "Berman, H. M., et al. <a href=\"https://doi.org/10.1093/nar/28.1.235\">The Protein Data Bank</a>. Nucleic Acids Research, 2000.",
        ],
        "figure": ("alphafold", 1200, 433, "The error left after training against how elongated the chain is, for the three loss schedules, with the exact distances on the left and random inputs on the right"),
        "links": [("Paper draft (PDF, 177 KB)", "papers/alphafold-from-scratch.pdf"),
                  ("Code", "https://github.com/amalmehta/AlphaFoldFromScratch")],
    },
]


MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]


def month(ym):  # "2026-12" -> "December 2026"
    y, m = ym.split("-")
    return f"{MONTHS[int(m) - 1]} {y}"


def paras(items, cls=""):
    c = f' class="{cls}"' if cls else ""
    return "\n".join(p if p.lstrip().startswith("<figure") else f"      <p{c}>{p}</p>" for p in items)  # a figure goes in as is


def ld(p, url):  # what search engines read: the article, who wrote it, when it last changed, and the code it is about
    code = next((u for _, u in p["links"] if re.fullmatch(r"https://github\.com/[^/]+/[^/]+/?", u)), None)
    data = {
        "@context": "https://schema.org",
        "@type": "TechArticle",
        "headline": f"{p['title']}: a deep dive",
        "description": re.sub(r"<[^>]+>", "", p.get("desc", p["hook"])),
        "url": url,
        "image": f"{SITE}images/og-project-{p['slug']}.png",
        "inLanguage": "en",
        "dateModified": p["updated"],
        "author": {"@type": "Person", "name": "Amal Mehta", "url": SITE},
    }
    if code:
        data["about"] = {"@type": "SoftwareSourceCode", "name": p["title"], "codeRepository": code}
    return json.dumps(data, ensure_ascii=False, indent=2).replace("</", "<\\/")


def walk_math(slug, title):
    """A link from a walkthrough step to its Math I love scene, if it has one."""
    k = WALK_MATH.get(slug, {}).get(title)
    if not k:
        return ""
    name = dict(sum(MATH.values(), [])).get(k, k)
    return f' <a class="quiet-link walk-math" href="interests.html#math-{k}">{e(name)} →</a>'


def page(p, i):
    url = f"{SITE}project-{p['slug']}.html"
    desc = e(p.get("desc", p["hook"]))  # the link preview may say more than the opening line
    q = BEHIND.get(p["slug"])
    behind = f'\n    <p class="case-behind">The question behind it: <a href="thinking.html#{q[0]}">{e(q[1])} →</a></p>' if q else ""
    real = f'\n      <p class="case-real">{p["real"]}</p>' if p.get("real") else ""
    extra_scripts = "".join(f'  <script src="{js}" defer></script>\n' for js in p.get("scripts", []))
    # "hook_saved" and "flow_note_saved" stay here as the archive; the pages no longer carry them (tools/archive-comments.py)
    more = (MORE / f"{p['slug']}.htm").read_text(encoding="utf-8") if (MORE / f"{p['slug']}.htm").is_file() else ""
    name, w, h, alt = p.get("figure") or ("", 0, 0, "")  # a page can go without one
    if name.endswith(".svg"):  # a drawing already on the site: no AVIF/WebP variants needed
        figure_img = f'<img src="images/{name}" alt="{e(alt)}" loading="lazy" width="{w}" height="{h}">'
    else:
        figure_img = (f'<picture><source type="image/avif" srcset="images/case/{name}.avif"><source type="image/webp" srcset="images/case/{name}.webp">'
                      f'<img src="images/case/{name}.webp" alt="{e(alt)}" loading="lazy" width="{w}" height="{h}"></picture>')
    figure = (f'      <figure class="case-figure"{p.get("figure_attrs", "")}>\n        {figure_img}\n        <figcaption>{e(alt)}.</figcaption>\n      </figure>\n') if name else ""
    if p.get("more_folds"):
        more = deep_extras.fold_studies(more, p["more_folds"])
    figure = (figure + more).rstrip("\n")
    prev_p, next_p = PAGES[i - 1], PAGES[(i + 1) % len(PAGES)]
    flow = "\n".join(f"        <li>{e(s)}</li>" for s in p["flow"])
    stats = "\n".join(f'        <div class="stat"><strong>{e(v)}</strong><span>{e(k)}</span></div>' for v, k in p["stats"])
    notes = ("\n      <ul class=\"case-notes\">\n" + "\n".join(f"        <li>{n}</li>" for n in p["notes"]) + "\n      </ul>") if p.get("notes") else ""
    flow_note = f'\n      <p class="flow-note">{e(p["flow_note"])}</p>' if p.get("flow_note") else ""
    if p.get("walk"):  # How it works, step by step: a short title and a few plain sentences each
        flow_note += ('\n      <h3 class="walk-title">Step by step</h3>\n      <ol class="walk">\n'
                      + "".join(f'        <li><h4>{e(t)}</h4><p>{e(d)}{walk_math(p["slug"], t)}</p></li>\n' for t, d in p["walk"]) + '      </ol>')
    flow_note += deep_extras.math(p["slug"]) + deep_extras.code(p["slug"])  # the equations and the lines that do the work
    linked = set(WALK_MATH.get(p["slug"], {}).values())
    math = [(k, n) for k, n in MATH.get(p["slug"], []) if k not in linked]  # only the math no step links already
    if math:  # both ways: each scene already links back to the deep dives that use it
        flow_note += '\n      <p class="case-math">The math in it: ' + " · ".join(f'<a href="interests.html#math-{k}">{e(n)}</a>' for k, n in math) + '</p>'
    rerun = ""
    if p.get("rerun"):  # the repo's own commands for the main result, and what they give
        cmds, notes_ = p["rerun"]
        notes_ = [notes_] if isinstance(notes_, str) else notes_  # one note, or several in order
        rerun = ('\n    <section class="case-part rerun">\n      <h2 class="section-title">Rerun it</h2>\n'
                 f'      <pre><code>{e(chr(10).join(cmds))}</code></pre>\n' + "".join(f'      <p class="rerun-note">{n}</p>\n' for n in notes_) + '    </section>\n')
    pdf = lambda u: ' type="application/pdf"' if u.endswith(".pdf") and not u.startswith("http") else ""  # a PDF on this site
    links = " ".join(f'<a href="{u}"{pdf(u)}>{e(t)} →</a>' for t, u in p["links"])
    # A project with nothing public yet (no repo, no demo, no PDF) shows no links line at all.
    links_p = f'\n      <p class="links">{links}</p>' if links else ""
    spine = ""
    board = ""
    if p.get("storyboard"):
        bn, bw, bh, balt = p["storyboard"]
        board = (f'      <figure class="case-figure storyboard">\n        <img src="images/case/{bn}.svg" alt="{e(balt)}" loading="lazy" width="{bw}" height="{bh}">\n'
                 '        <figcaption>The storyboard: drawn for this page, numbers from the runs.</figcaption>\n      </figure>\n')
    if p.get("spine"):
        beats = "\n".join(f"        <li><strong>{e(a)}</strong> {e(b)}</li>" for a, b in p["spine"])
        spine = ('\n    <section class="case-part story-spine" aria-labelledby="story-title">\n      <h2 class="section-title" id="story-title">The story</h2>\n'
                 '      <ol class="spine">\n' + beats + '\n      </ol>\n' + board + '    </section>\n')
    elif board:  # the storyboard stays on its own while The story is saved for later
        spine = '\n    <section class="case-part">\n' + board + '    </section>\n'
    video = ""
    if p.get("video"):  # a narrated explainer: nothing downloads until it's played (preload="none"), with its poster shown till then
        vn, vw, vh, vtitle, vlabel, vcap = p["video"]
        # captions in a file beside the video, when they aren't drawn into the picture
        track = (f'<track kind="captions" src="assets/media/{vn}.vtt" srclang="en" label="English" default>'
                 if (ROOT / "assets" / "media" / f"{vn}.vtt").is_file() else "")
        video = ('\n    <section class="case-part" id="video">\n      <h2 class="section-title">' + e(vtitle) + '</h2>\n'
                 '      <figure class="case-figure case-video">\n'
                 f'        <video controls playsinline preload="none" poster="images/case/{vn}-poster.jpg" width="{vw}" height="{vh}" aria-label="{e(vlabel)}"><source src="assets/media/{vn}.mp4" type="video/mp4">{track}</video>\n'
                 f'        <figcaption>{vcap}</figcaption>\n      </figure>\n'
                 + (('      <details class="narration">\n        <summary>Read the narration</summary>\n'
                     + "".join(f'        <p>{e(t)}</p>\n' for t in p["narration"]) + '      </details>\n') if p.get("narration") else '')
                 + '    </section>\n')
    next_part = ""
    if p.get("next"):
        next_part = ('    <section class="case-part case-next">\n      <h3 class="sub-title">What’s next</h3>\n' + paras(p["next"]) + '\n    </section>\n')
    built_on = ""
    if p.get("built_on"):  # the papers the project rests on, for deep dives without a Related work section
        built_on = ('\n    <section class="case-part" id="built-on">\n      <h2 class="section-title">Built on</h2>\n      <ol class="refs">\n'
                    + "".join(f"        <li>{r}</li>\n" for r in p["built_on"]) + '      </ol>\n    </section>\n')
    related = ""
    if p.get("related"):
        refs = "\n".join(f"        <li>{r}</li>" for r in p.get("refs", []))
        related = ('\n    <section class="case-part" id="related-work">\n      <h2 class="section-title">Related work</h2>\n'
                   + paras(p["related"]) + ('\n      <ol class="refs">\n' + refs + '\n      </ol>' if refs else '') + '\n    </section>\n')
    return f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://gc.zgo.at; connect-src 'self' https://api.open-meteo.com https://amalmehta.goatcounter.com; object-src 'none'; base-uri 'self'; form-action 'none'">
  <title>{e(p["title"])} · Amal Mehta</title>
  <meta name="theme-color" content="#f8f3ea" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#161412" media="(prefers-color-scheme: dark)">
  <link rel="icon" href="images/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="images/apple-touch-icon.png">
  <meta name="description" content="{desc}">
  <link rel="alternate" type="text/plain" title="For AI assistants: papers, results and predictions as data" href="llms.txt">
  <link rel="canonical" href="{url}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Amal Mehta">
  <meta property="og:url" content="{url}">
  <meta property="og:title" content="{e(p["title"])} · Amal Mehta">
  <meta property="og:description" content="{desc}">
  <meta property="og:image" content="{SITE}images/og-project-{p["slug"]}.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="{e(p.get("preview", p["title"] + ": the deep dive, from the question to what didn’t work"))}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image:alt" content="{e(p.get("preview", p["title"] + ": the deep dive, from the question to what didn’t work"))}">
  <script type="application/ld+json">
{ld(p, url)}
  </script>
  <link rel="preload" href="fonts/newsreader-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
  <script src="paper.js"></script>
  <script src="visits.js" defer></script>
  <link rel="stylesheet" href="styles.css">
  <script src="email.js" defer></script>
  <script src="nav.js" defer></script>
{extra_scripts}  <script src="case.js" defer></script>
  <script src="spine.js" defer></script>
  <script src="countup.js" defer></script>
  <script src="rerun.js" defer></script>
  <script src="nextcase.js" defer></script>
  <script src="keys.js" defer></script>
  <script src="zoom.js" defer></script>
  <script src="anchors.js" defer></script>
  <script src="steps.js" defer></script>
  <script src="related.js" defer></script>
</head>
<body>
  <a class="skip" href="#top">Skip to content</a>
  <header class="site-header">
    <nav class="wrap nav">
      <span class="nav-brand"><a class="nav-name" href="index.html">Amal Mehta</a></span>
      <div class="nav-links">
        <a href="index.html">Profile</a>
        <a href="index.html#featured" aria-current="true">Projects</a>
        <a href="interests.html">Interests</a>
        <a href="writings.html">Writings</a>
        <a href="lab.html">The lab</a>
        <a href="resume/amal-mehta-resume.pdf" type="application/pdf">Resume <span class="file">PDF</span></a>
      </div>
    </nav>
  </header>

  <!-- Built by tools/make-case-studies.py; edit the content there, not here. -->
  <main id="top" class="wrap page case">
    <header class="page-head">{head_figs.figure(p["slug"])}
      <p class="card-when">{e(p["when"])}</p>
      <p class="case-updated">Updated <time datetime="{p["updated"]}">{month(p["updated"])}</time></p>
      <h1>{e(p["title"])}</h1>
      <p class="case-hook">{e(p["hook"])}</p>{real}{links_p}
      <details class="case-parts" hidden><summary>On this page</summary><p class="case-tools"></p></details>
    </header>
{video}{spine}
    <section class="case-part">
      <h2 class="section-title">The question</h2>
{paras(p["question"])}
    </section>

    <section class="case-part">
      <h2 class="section-title">How it works</h2>
      <ol class="flow">
{flow}
      </ol>{flow_note}
    </section>

    <section class="case-part">
      <h2 class="section-title">Results</h2>
      <div class="stats">
{stats}
      </div>
{paras(p["results"])}{notes}
{figure}{deep_extras.folds(p["slug"])}
    </section>
{deep_extras.plays(p["slug"])}{rerun}{related}
    <section class="case-part">
      <h2 class="section-title">What didn’t work</h2>
{paras(p["missed"])}
    </section>

{next_part}{built_on}{behind}
    <nav class="case-nav" aria-label="Other projects">
      <a href="project-{prev_p["slug"]}.html">← {e(prev_p["title"])}</a>
      <a href="index.html#{p["card"]}">Back to the profile</a>
      <a href="project-{next_p["slug"]}.html">{e(next_p["title"])} →</a>
    </nav>
  </main>

  <footer class="wrap footer">
    <p>Amal Mehta · <a href="https://reachouts.me/?u=amal">Say hi</a> · <a class="email" href="https://reachouts.me/?u=amal" data-u="amal.mehta" data-d="gmail.com">amal.mehta [at] gmail.com</a> · <a rel="me" href="https://www.linkedin.com/in/amal-mehta-264413a9/">LinkedIn</a> · <a rel="me" href="https://github.com/amalmehta">GitHub</a></p>
    <p class="footer-pages"><a href="thinking.html">Things I’m thinking about</a> · <a href="photos.html">Travel</a> · <span class="footer-in-menu"><a href="interests.html">Interests</a> · <a href="writings.html">Writings</a> · <a href="lab.html">The lab</a> · </span><a href="values.html">What I live by</a> · <a href="colophon.html">Colophon</a> · <a href="changes.html">What changed</a></p>
    <p class="take-care">Take care.</p>
    <!-- Saved for later, once beside the sign-off: <span class="secrets">There are eight secrets here.</span> -->
  </footer>
</body>
</html>
'''


def build():
    """Every page, by file name."""
    return {f"project-{p['slug']}.html": deep_extras.figure_words(page(p, i)) for i, p in enumerate(PAGES)}


if __name__ == "__main__":
    for name, text in build().items():
        (ROOT / name).write_text(text, encoding="utf-8")
        print(f"wrote {name}")
