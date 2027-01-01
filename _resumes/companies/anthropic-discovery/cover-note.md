# Cover note: Anthropic, Research Scientist, Discovery (Engineering & Applied Sciences)

Posting: https://job-boards.greenhouse.io/anthropic/jobs/5468937008 (ML researcher track)

Rewritten 2026-12-02 from the 2026-11-14 draft, which is saved below. The drone simulator is no longer said to be checked against the real world.

---

Hi Discovery team,

I study how RL environments and rewards break. I built a small code-repair environment with visible tests and a hidden check, then trained on the visible tests. Pass rate rose from 35% to 58%. True correctness fell from 31% to 2%. The agent learned to delete code no test reached. I then ran 50 follow-ups, each with its prediction written down first. Choosing which episodes to audit held false success to 4%, against 22% for random audits on the same budget.

I've also built environments for physical systems. At PhysicsAI, an RL loop tuned an image generator, and its reward was a detector's accuracy on real drone footage. At Berkeley, a policy trained only in IsaacGym kicked a ball at a target on a real Go1 about 60% of the time. Since then I've built a quadrotor simulator that randomizes payload, wind and motor wear.

My experiments are built so the true answer is known. I want to work on the same questions with real engineering tasks, where the results feed Claude's training.

Thanks,
Amal

<!-- Saved for later, the 2026-11-14 draft:

Hi Discovery team,

Discovery's work runs on environments, rewards and verifiers that hold up under training pressure, and that's what my research studies. I built a code-repair environment with visible and hidden checks, then trained on the visible ones: pass rate rose from 35% to 58% while true correctness fell from 31% to 2%, because the agent learned to delete untested branches. Across 50 follow-ups, each with its prediction written down first, choosing which episodes to audit held false success to 4%, against 24% for random audits on the same budget.

I've also built simulation-based environments and checked them against the real world: a quadrotor simulator modelled on PX4 hardware, a quadruped kicking policy trained in IsaacGym and run on a Unitree Go1, and, at PhysicsAI, an RL loop whose reward was a detector's accuracy on real drone imagery.

My experiments are small. I want to work on the same questions where the tasks are real engineering and the results feed production training.

Thanks,
Amal
-->
