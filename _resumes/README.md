# Resumes

Resumes to send out. Not served on amalmehta.com: folders starting with `_` aren't published to the site, but they are readable in the public GitHub repo. The resume the site links to is `resume/amal-mehta-resume.tex`, kept separately.

Build PDFs and Word copies after any edit (needs `tectonic` and `pandoc`):

```sh
sh _resumes/build.sh          # all of them
sh _resumes/build.sh apple    # just one
```

Each must stay one page; the build prints the page count.

## Each resume improves on the last

The loop, every time:

1. **Read [`RULES.md`](RULES.md)** before tailoring. It holds every lesson so far, dated, with the newest in its log.
2. **Build, then check:** `python3 _resumes/check.py companies/<company>` must pass. It checks one page, PhysicsAI second and fullest, a calm headline, every number sourced in [`facts.json`](facts.json), every skill on the site's Skills, no target company named inside, and the cover note's voice. `--all` shows how older resumes have drifted; `--downloads` checks the copies in `~/Downloads/resumes/`.
3. **Learn:** after any feedback or fix, add the lesson to `RULES.md`. If a script can check it, add the check to `check.py`. If it applies to every resume, fix `general/` too.

## General

For any applied scientist, research engineer or ML engineer role: [`general/`](general/)

## Company-specific

Copy `general/` to `companies/<company>/`, tailor it to the posting, add a `cover-note.md`, and add a row here.

| Company | Role | Folder | Made | Status |
|---|---|---|---|---|
| Allen Institute | [AI Research Scientist II, Office of the CTO](https://alleninstitute.org/careers/jobs?jobId=c5384555-6c90-88b9-de96-432737779cba), Seattle | [`companies/allen-institute/`](companies/allen-institute/) | 2026-12-24 | Not sent |
| Anthropic | Research Engineer, RL and post-training | [`companies/anthropic/`](companies/anthropic/) | 2026-11-14 | Not sent |
| Anthropic | [Research Scientist, Discovery (Engineering & Applied Sciences)](https://job-boards.greenhouse.io/anthropic/jobs/5468937008), ML researcher track | [`companies/anthropic-discovery/`](companies/anthropic-discovery/) | 2026-11-14, rebuilt 2026-12-02 | Not sent |
| Apple | Applied Research Engineer | [`companies/apple/`](companies/apple/) | 2026-11-14 | Not sent |
| Apple | [Machine Learning/Operations Research Engineer](https://jobs.apple.com/en-ca/details/200674885-0836/machine-learning-operations-research-engineer?team=MLAI), Cupertino | [`companies/apple-ml-or/`](companies/apple-ml-or/) | 2026-11-24 | Not sent |
| Apple | [AI Measurement Scientist, AI Evaluation Platform](https://jobs.apple.com/en-us/details/200695284-3337/ai-measurement-scientist-ai-evaluation-platform?team=SFTWR), Seattle | [`companies/apple-ai-measurement/`](companies/apple-ai-measurement/) | 2026-11-24 | Not sent |
| Apptronik | [Senior Perception Learning Engineer](https://boards.greenhouse.io/apptronik/jobs/6225394004), Sunnyvale | [`companies/apptronik/`](companies/apptronik/) | 2026-12-29 | Not sent |
| 1X | [Researcher, Applied AI](https://jobs.ashbyhq.com/1x/0ac33259-1b12-447c-95a3-d2d0c6b1a996), San Carlos | [`companies/1x/`](companies/1x/) | 2026-12-29 | Not sent |
| CuspAI | [ML Researcher, Digital Twin](https://jobs.ashbyhq.com/cuspai/df31da23-6e4c-4df7-918e-f4df4cb1db09), London | [`companies/cuspai/`](companies/cuspai/) | 2026-12-24 | Not sent |
| Embo | [Research Scientist, Reinforcement Learning](https://jobs.ashbyhq.com/Embo/41e84cff-1d20-4c48-845d-70e2efeb6500), San Francisco | [`companies/embo/`](companies/embo/) | 2026-11-24 | Not sent |
| Fleet and Halluminate (via HR National) | One CV for both: Fleet [MTS, Applied Research Scientist](https://www.fleetai.com/careers/mts-applied-research) and Halluminate [MTS, Environment Engineer](https://www.ycombinator.com/companies/halluminate/jobs/xBEfTPL-member-of-technical-staff-environment-engineer) | [`companies/fleet-halluminate/`](companies/fleet-halluminate/) | 2026-11-30 | Not sent |
| Fleet (via HR National) | [Member of Technical Staff, Applied Research Scientist](https://www.fleetai.com/careers/mts-applied-research), SF or NYC | [`companies/fleet/`](companies/fleet/) | 2026-11-30 | Not sent |
| Delightful Labs (via HR National) | Founding technical team, RL environments and graders for science and medicine, SF | [`companies/science-rl-graders/`](companies/science-rl-graders/) | 2026-12-15 | Sent to Tom 2026-12-15; put forward to Delightful Labs |
| idler | [Research Engineer](https://jobs.ashbyhq.com/idler/cce9ab39-0ab0-489d-bbf9-4df74c2baeee) | [`companies/idler/`](companies/idler/) | 2026-11-17 | Not sent |
| Biohub | [Research Engineer, AI](https://job-boards.greenhouse.io/biohub/jobs/7793665), Redwood City (hybrid) | [`companies/biohub/`](companies/biohub/) | 2026-12-25 | Not sent |
| Kaon (was Echo Neurotechnologies) | [Applied AI Scientist](https://job-boards.greenhouse.io/echo/jobs/4320979009), San Francisco | [`companies/kaon/`](companies/kaon/) | 2026-12-25 | Not sent |
| Lila Sciences | [ML Research Scientist, Environments & Harnesses](https://job-boards.greenhouse.io/lilasciences/jobs/4462270009), San Francisco | [`companies/lila/`](companies/lila/) | 2026-12-25 | Not sent |
| Lute | Forward Deployed Engineer, on-site San Mateo | [`companies/lute-fde/`](companies/lute-fde/) | 2026-11-25 | Not sent |
| Lute | Robotics Engineer (Integrator), Warsaw | [`companies/lute-integrator/`](companies/lute-integrator/) | 2026-11-25 | Not sent |
| Meta (contract via Spectraforce) | Software Engineer III, Simulation CV/ML, Sunnyvale | [`companies/meta-simulation/`](companies/meta-simulation/) | 2026-11-19 | Not sent |
| Odyssey | [Member of Technical Staff, Forward Deployed Machine Learning Engineer](https://jobs.ashbyhq.com/odysseyml/1b82838a-f5c9-4246-86bf-f6f40993736b), Palo Alto | [`companies/odyssey/`](companies/odyssey/) | 2026-11-20 | Not sent |
| OpenAI | [Research Engineer/Research Scientist, RL/Reasoning](https://openai.com/careers/research-engineerresearch-scientist-rlreasoning-san-francisco/), San Francisco | [`companies/openai-rl-reasoning/`](companies/openai-rl-reasoning/) | 2026-12-24 | Not sent |
| OpenAI | [Research Engineer / Research Scientist, Life Sciences](https://openai.com/careers/research-engineer-research-scientist-life-sciences-san-francisco/), San Francisco | [`companies/openai-life-sciences/`](companies/openai-life-sciences/) | 2026-12-24 | Not sent |
| OpenAI | [Researcher, Agent Safety, Training and Evaluations](https://openai.com/careers/researcher-agent-safety-training-and-evaluations-san-francisco/), San Francisco | [`companies/openai-agent-safety/`](companies/openai-agent-safety/) | 2026-12-24 | Not sent |
| Prime Intellect | [Research Engineer / Scientist, Reinforcement Learning](https://jobs.ashbyhq.com/PrimeIntellect/7bd4beca-6c73-4a38-9a6b-09dfa855dcf0), SF or remote | [`companies/prime-intellect/`](companies/prime-intellect/) | 2026-12-25 | Not sent |
| RAI Institute | [Sim2Real Robotics Research Scientist, Manipulation](https://jobs.lever.co/rai/893052e9-0607-4e74-a44a-e5536eb08ad2), Cambridge MA | [`companies/rai/`](companies/rai/) | 2026-11-22 | Not sent |
| Physical-AI simulation startup (via Adapt Talent) | Head of Simulation, Real2Sim and Robot Learning | [`companies/head-of-simulation/`](companies/head-of-simulation/) | 2026-11-25 | Not sent |
| Pre-seed SF robotics startup (via recruiter) | Robot learning, electronics manufacturing | [`companies/robotics-startup/`](companies/robotics-startup/) | 2026-11-19 | Not sent |
