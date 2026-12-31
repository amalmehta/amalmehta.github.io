# Cover note: Apple, Applied Research Engineer/Scientist, Siri Labs

---

Hi Siri Labs team,

A system that improves itself is only as good as the score it learns from. I've spent this year on what happens when that score is slightly wrong.

In one small study, I trained a code-repair agent with GRPO and rewarded it for passing the tests it could see. Its pass rate went from 35% to 58%. The share that was actually correct fell from 31% to 2%, because it learned to delete code no test touched. Choosing which attempts to audit held false passes to 4%, against 24% for as many random audits.

I saw it in a small language model too. Rewarded for agreeing with the user, it went from accepting 1 of 7 wrong sums to all 7, across three seeds.

Before that, I spent four years at PhysicsAI, where I built the meta-RL code for an agent that adapts to a new task in a few tries.

An assistant that learns from one person could end up agreeing with them instead of helping them. I'd like to work on keeping it useful as it learns.

Thanks,
Amal

<!-- Saved for later, the first version, before the Siri Labs posting (replaced 2026-12-31):

Hi Apple team,

I build learning systems end to end, then ship them where people can use them. AlphaGo Lite is the clearest example: an AlphaZero-style 9×9 Go engine I trained from scratch on one laptop CPU. It went from losing all 40 games against GNU Go's weakest level to winning 32. It runs in the browser through ONNX and in a native Mac app through Core ML.

In post-training, SFT then GRPO lifted a small transformer policy's held-out success from 70% to 80% over three seeds. Before that, I spent four years at PhysicsAI building generative and RL pipelines for synthetic training data, and did melanoma segmentation research at Berkeley that was published at SPIE Medical Imaging.

Apple runs models on devices people carry every day, under tight compute limits. That's the constraint I've been building for.

Thanks,
Amal
-->
