# Saved for later: project-rewarding.html

Words, sections and old versions cut from `project-rewarding.html`, newest run last. Each entry gives the nearest `id` before it,
the text just before it on the page, and the comment as it was. To bring one back, paste it in at that spot and
remove the comment marks. Moved here by `tools/archive-comments.py`.

## Moved 2026-12-20

### Near #top (was line 93)

After: “…d only on visible tests learns to delete untested code until real correctness falls to 2%.”

```html
<!-- Saved for later, until 2026-11-26: A code agent trained only on visible tests learns to delete untested code until real correctness falls to 2%; random audits stopped it in the pilot but only delayed it in follow-ups. -->
```

### Near #video (was line 154)

After: “…o 4%, against 24% checking at random. When I flagged only deletions, it switched to stubs.”

```html
<!-- Saved for later, 2026-12-19: "The math in it" also listed Policy gradient, now linked from the steps -->
```

### Near #related-work (was line 239)

After: “…ests · Writings · The lab · What I try to live by · RSS Written and directed by Amal Mehta”

```html
<!-- Saved for later, until 2026-12-15 two more credits: Drawings / tools/draw-places.py and Tested / on every push -->
```

### Near #related-work (was line 239)

After: “…ests · Writings · The lab · What I try to live by · RSS Written and directed by Amal Mehta”

```html
<!-- Saved for later, the sign-off before the credits: <p class="signoff">Thanks for stopping by.</p> -->
```

### Near #related-work (was line 241)

After: “…ests · Writings · The lab · What I try to live by · RSS Written and directed by Amal Mehta”

```html
<!-- Saved for later, the footer notes: <p class="footer-note">No trackers, no cookies.</p> <p class="footer-note">Plain HTML and CSS, tested on every push. <a href="https://github.com/amalmehta/PortfolioWebsite">Source on GitHub</a>.</p> -->
```

## Moved 2026-12-22

### Near #related-work (was line 239)

After: “…g about · Travel · Interests · Writings · The lab · What I try to live by · RSS Take care.”

```html
<!-- Saved for later, cut 2026-12-22: <dl class="credits" aria-label="Credits"><div><dt>Written and directed by</dt><dd>Amal Mehta</dd></div></dl> -->
```

## Reworded 2026-12-24

### Near the question

```html
<!-- Saved for later, until 2026-12-24: Those checks are narrower than what we actually want, which is a correct change, and an agent pushed hard on them can learn to exploit the gap, for example by deleting code no test reaches. The longer the horizon, the more the reward favors the hack. -->
```

## Moved 2026-12-25

### Near #the-code (was line 201)

After: “…ed 4% false success when choosing which 10% to audit, against 33% at random, over 12 seeds”

```html
<!-- Saved for later: <p>In the pilot, auditing a random 25% of episodes held false success to 4%, while 10% audits left it at 28%, against 56% with none.</p> -->
```

## Moved 2026-12-26

### Near #related-work (was line 423)

After: “…zon of 8 almost nothing passes, so the reward carries no signal. The training is toy scale”

```html
<!-- Saved for later: , with 3 seeds per setting -->
```

### Near #related-work (was line 426)

After: “…e intervals. Two follow-ups (E40, E41) are deferred: too slow on a heavily shared machine.”

```html
<!-- Saved for later: <section class="case-part">
      <h2 class="section-title">What’s next</h2>
      <p>An 18-month plan in five phases: measure false success, extend the verifier, budget audits inside RL, go to long horizons, and build evaluations that predict the hack before it happens.</p>
    </section> -->
```

## Cut 2026-12-31 (from tools/deep-more/rewarding.htm; paste back there)

`#on-real-patches`, the longer version:

```html
      <p>Next I tried the rule on fixes from 18 AI coding agents. They’re for SymPy, a Python math library, and 973 of them passed the original tests. Researchers had already <a href="https://arxiv.org/abs/2603.00520">rerun them with stronger tests</a>, which mark 140 as wrong: 14%.</p>
      <p>Those fixes come from SWE-bench Verified, a widely used test for coding agents. In February 2026, <a href="https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/">OpenAI stopped reporting scores on it</a>. It checked 138 problems its model often failed, and 59% had flawed tests or descriptions. The most common flaw was tests so strict they could reject a correct fix. I’m looking at the opposite flaw: tests that let a wrong fix through.</p>
      <p>I can check 97 of them. At random, that catches about 14 wrong ones. Checking the patches with the most untested code first catches about 23. Checking the longest patches first catches about 41.</p>
      <p>I’d predicted my rule would beat patch length, and it lost. It did better than random, but the patches cover only 69 issues, so that could be luck: the range runs from 0.6 to 3.2 times random. <a href="https://github.com/amalmehta/long_term_horizon_planning/tree/main/real_patches">Code →</a></p>
```

`#where-i-was-wrong`, after the Django study. Its line in "more_folds": "Two of the 13 refuted predictions, and two that came out mixed"

```html
      <h3 class="case-sub" id="where-i-was-wrong">Where I was wrong</h3>
      <p>Two of the 13 refuted predictions:</p>
      <ul class="case-notes">
        <li><strong>Harder tasks, more hacking (E23).</strong> I expected more hacking as the broken pieces got harder to guess. False success went from 0.34 to 0.56, then fell to 0.27 on the hardest programs.</li>
        <li><strong>A transformer would hack too (E31).</strong> A small transformer that reads the whole program learned honest repair instead of hacking: 0.49 truly correct, against 0.18 for the small network (run at reduced scale, 2 seeds and 600 steps).</li>
      </ul>
      <p>One came out mixed (E20). I gave the agent a move that hands a piece to a human, and expected it to halve false success. It fell from 0.24 to 0.18, but the agent never used the move on a piece no test checks.</p>
      <p>Another held only for a while (E24, mixed): 25% audits delay the hack rather than prevent it. False success held near 0.04 until about step 1,500, then crept up to 0.18 by step 5,000.</p>
```
