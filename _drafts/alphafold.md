# Draft: AlphaFold 2, from scratch

Draft for a new project page (`project-alphafold.html`) and a More projects card. Nothing here is on
the site. GitHub Pages skips folders starting with `_`, so this file is not published.

Everything below is from `2026_projects/alphafold`: the paper's `sources.md` (every number traced to a
file) and the run logs in `runs/`. Numbers I could not trace are marked.

---

## The card, on the profile

**AlphaFold 2, from scratch**

A coding agent wrote a full AlphaFold 2 in one session, from the prompt "replicate alphafold from
scratch". It doesn't fold proteins. Checks that need no training found no errors in it, and the same
cheap setup found one in AlphaFold's own loss.

Deep dive → · Code →

---

## The page

### Heading

**AlphaFold 2, from scratch**

2026 · laptop CPU · never trained to convergence

A coding agent wrote a full AlphaFold 2 in one session, from a single prompt. It doesn't fold
proteins. What I could check without training, I checked, and the same setup turned up a property of
AlphaFold's own loss.

### The question

Reproducing AlphaFold 2 has taken teams and large training budgets. OpenFold and Uni-Fold retrained
it at scale; the original run took 11 days. A coding agent can now write that much code in one
session. So if an agent hands you a structure-prediction model, how do you know it's right when you
can't afford to train it?

I started one from a single prompt: "replicate alphafold from scratch". The agent wrote 1,540 lines
of PyTorch, 93.2M parameters in the paper's configuration. Then I asked what you can check for free.

### What I'm not claiming

The agent's training data almost certainly includes the public AlphaFold and OpenFold code. So this
shows an agent can reproduce AlphaFold 2 and that the result can be checked cheaply. It does not
show anything was derived from the paper alone.

And it does not fold proteins. Every run was on a shared laptop CPU, and nothing was trained to
convergence. Memorising one protein for 600 steps got lDDT-Cα 0.087 and 21.7 Å RMSD; a tiny model
on single sequences got 0.067 and 14.4 Å. Those are failures, and the passing checks below are
necessary for a correct AlphaFold, not sufficient.

### Setup

The code follows the algorithms in AlphaFold 2's supplement: the Evoformer, the extra-MSA and
template stacks, invariant point attention, all-atom reconstruction, recycling, and all eight
training losses. Three sizes: full (48 Evoformer blocks, 93.2M parameters), medium (12 blocks, 6.6M)
and tiny (0.75M, for CPU).

Training chains come from the PDB: X-ray structures at 2.0 Å or better, 40–200 residues, one per
30% sequence-identity cluster. 1,059 training chains and 55 validation.

### How it works

Steps: one prompt to the agent → the agent writes the modules and 9 unit tests → measure ideal
geometry from the PDB instead of copying it → check frames, torsions and invariance → probe the
clamped loss → report against what was fixed first.

**The one deliberate departure.** AlphaFold places side-chain atoms using a hand-curated table of
ideal positions, from the stereochemical literature. Instead of copying that table, the agent wrote
a script that measures it: for every residue in 1,114 high-resolution chains, each atom is put in
the frame of its rigid group with the group's own torsion undone, and the median is stored. Any
error in a frame convention, a group assignment or a torsion sign shows up as a disagreement with
DeepMind's table. That makes it a strong test, and it's the most informative check here.

**Torsion round trip.** Feed in every chain's true backbone frames and true torsions, run them
through the torsion-to-atom pipeline, and see whether the atoms come back where they started.

**Invariance.** Move the whole protein in space. Invariant point attention and FAPE should not
change at all.

**The loss probe.** AlphaFold's main structural loss, FAPE, is clamped at 10 Å: past that, an atom
contributes a constant and no gradient. AlphaFold leaves 10% of training examples unclamped. While
sanity-checking the code I overfit one elongated chain and saw its distogram loss fall to 0.07 nats,
so the pair representation had the distances almost exactly, while its backbone FAPE stayed at 1.01
(in units of the 10 Å scale), right at the clamp. So I ran the structure module alone on 16 chains
of 50–110 residues, spread evenly by elongation (radius of gyration against a globular chain of the
same length) from 0.90 to 2.91, with three loss schedules, two kinds of input, 3 seeds each: 288
runs of 300 steps. One input regime gives it random noise, the other hands it the exact distance map.

### Results

**The checks pass.**

| Check | Result | Scope |
|---|---|---|
| Measured geometry vs. DeepMind's table | 0.003 Å mean, 0.099 Å max | 147 atoms |
| Rigid-group assignment differences | 0 | 167 atoms |
| Torsion round trip, backbone | 0.020 Å | 1,114 chains |
| Torsion round trip, side chains | 0.19 Å | 1,114 chains |
| Same round trip, torsion signs flipped | 2.21 Å | negative control |
| IPA under a rigid motion | 6×10⁻¹⁵ | 50 motions, float64 |
| FAPE under a rigid motion | 5×10⁻¹⁶ | 50 motions, float64 |

97.3% of atom positions are within 0.01 Å of DeepMind's. The one clear outlier is proline CD at
0.099 Å; the next largest is 0.017 Å. My guess is ring puckering: crystal structures mix two
puckers and a median lands between them, while the literature table holds one. I haven't tested that.

The flipped-sign row is the control. Flipping every torsion's sign is a typical silent bug, and it
takes side chains from 0.19 Å to 2.21 Å. So the 0.19 Å is the gap between ideal and observed bond
geometry, not a convention error.

**The clamp stalls on elongated chains.** With the exact distance map as input, clamped training
ends at 5.0 Å on the most compact chain and 36.9 Å on the most elongated; unclamped ends at 2.4 Å
and 6.3 Å on the same two. The gap tracks elongation (Spearman ρ = 0.96) and not chain length
(ρ = 0.03). On the most elongated chain, clamped training barely moves: 39.3 Å to 36.9 Å over 300
steps. Random inputs give the same picture, so the stall comes from the loss, not from missing
information. Handing it the exact distances does not help.

Averaged over the 16 chains, with the exact distance map: clamped 22.1 Å, AlphaFold's mixed
schedule 11.7 Å, unclamped 5.5 Å. The mixed schedule closes 63% of the gap, but on elongated chains
it's erratic: up to 13.9 Å of spread across seeds, against at most 5.0 Å for the other two.

**And the usual metric hides it.** lDDT-Cα only scores pairs within 15 Å. By it, the three schedules
are 0.67 clamped, 0.63 mixed, 0.73 unclamped, so the mixed schedule even looks worst. Clamped
training gets local structure right and the global arrangement of long chains wrong, and a local
score doesn't see that.

### What I'd do next

Whether this matters inside full AlphaFold training, where the trunk and the loss learn together and
crops come from longer chains, is untested. It's a probe: one structure at a time, fixed inputs, 300
steps. But it's a cheap way to try something like a clamp curriculum before paying for a training run.

### Rerun it

[the usual Rerun it block: clone, uv venv, fetch the PDB chains, derive geometry, pytest, then the
clamp study]

---

## Open questions for you

1. **Where does it go?** More projects (with AlphaGo Lite and Replicate SOTA), or Featured projects?
   I'd put it in More projects: the featured three all have results, and this one's result is that
   it doesn't work yet.
2. **Publications & reports:** add the paper draft as a "Reports and drafts" entry, like Rewarding
   and Drone Autonomy? It would need the two TODOs resolved first (the code link, and your
   confirmation of the LLM-use paragraph).
3. **The repo isn't ready to publish.** The paper says the code is released, but
   `2026_projects/alphafold` isn't a git repo at all. Making it public means a new repo without
   `paper/`, `data/`, `runs/` and the logs, and the README points to a `RESULTS.md` that doesn't
   exist. Want me to prepare that, private for you to flip?
4. **The agent was Claude.** The paper's implementation section says so plainly. Say it on the page
   too, or just "a coding agent"?
5. **Voice.** Anything here that doesn't sound like you, tell me and I'll change it.
