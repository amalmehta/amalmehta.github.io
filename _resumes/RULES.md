# Resume rules

The living rulebook for every resume and cover note in `_resumes/` and `resume/`. It's how each resume gets better than the last:

1. **Before** tailoring, read this file.
2. **After** building, run `python3 _resumes/check.py <folder>`. It must pass.
3. **After** any feedback or fix, add the lesson here, dated. If a script can check it, add the check to `check.py` too. If it applies to every resume, fix `general/` as well.

`check.py --all` runs every check on every resume, so older ones show where they've drifted. Rules marked **[checked]** are enforced by `check.py`; the rest are for judgment.

## Shape

- **One page.** [checked] Trim in this order: the least relevant bullet, small publications folded into a bullet, then shorter wording. Never shrink the type below the readability pass (10.2 pt on 12.2 pt). *(2026-11-25, "this is tough to read")*
- **PhysicsAI is the second role and the fullest.** [checked] Independent research comes first, PhysicsAI right after with 4 bullets, every other role 3 or fewer. It also takes at least as many lines as any other role. Never move another role above it to tailor; reword and choose bullets instead. *(2026-11-24, Embo feedback)*
- **A calm headline of one or two sentences.** [checked] No intense pitch. If the second line holds only a word or two, either cut words or use the line for something true and useful (e.g. the honest scale of the work). *(2026-11-24; widow fix 2026-11-30)*
- **Short bullets.** About two lines at most, a few numbers each.

## Truth

- **Every number has a source.** [checked] Each number in a bullet must be in `facts.json` with where it comes from (a site page or the project's repo). A new number goes into `facts.json` before it goes into a resume. *(2026-11-30)*
- **Every skill is real.** [checked] Each skill in Technical Skills must appear in the site's Skills (`index.html`), which was checked against the project code on 2026-11-26, or in `facts.json`'s `extra_skills` with a reason. *(2026-11-26: stable-baselines3 cut, no recent use)*
- **The Berkeley entry names the graduate TA role.** [checked] "Graduate TA, Digital Image Processing" sits in the B.A. entry, with no date until Amal gives the semester. *(2026-12-31)*
- **Education ends with "Eagle Scout, Silver Palm, 2015".** [checked] One line after the Stanford coursework. *(2027-01-01)*
- **The degree is "B.A. Mathematics and Computer Science".** [checked] The same on the site and LinkedIn. *(2026-12-31)*
- **No claims past the evidence.** Don't claim post-training, fine-tuning, agent systems or eval harnesses beyond what the projects show. Stanford is graduate coursework, with no degree or certificate implied. Name the work's scale honestly (small, controlled runs) instead of hiding it.

## Fitting the role

- **Read the posting on the company's own site.** Recruiters' titles map loosely (Tom's "Research / RL Environments" was Fleet's *Applied Research Scientist* and Halluminate's *Environment Engineer*). If a company has several matching roles, pick the one that fits the work, and flag a weak fit (Halluminate's *Applied AI Researcher* wanted 4+ years in finance). *(2026-11-30)*
- **Flag what the posting says that you can't meet**, such as years required ("8+ years"), in the chat. Don't hide it, and don't apologize for it on the page. *(2026-11-30)*
- **Don't open recruiters' file-sharing links** (SharePoint, Drive folders from outreach); use the company's public posting. *(2026-11-30)*
- **When the recruiter hasn't named the company,** tailor to the email's own description, ask for the name and JDs in the reply, and keep any guess at the company out of the resume (a note in `cover-note.md` is fine). *(2026-12-15)*
- **Use the posting's words only where the work truly matches**: e.g. "graders" for Halluminate's grading, "supervision, preference and RL data" for Fleet. *(2026-11-30)*

## One resume for several companies

- **Name it plainly.** The downloaded file is `Amal_Mehta_Resume.pdf`, never a name with company names, so one company doesn't see the other in the attachment. [checked] *(2026-11-19 naming rule; 2026-11-30 two-company case)*
- **No company names inside it** except where you worked. [checked: no target company names in the resume]

## Cover notes and letters

- **Your voice.** [checked] Short, plain sentences; numbers stated outright; events in order. Open with "Hi <team or name>,", never "Dear". End with "Thanks," and "Amal". No disclaimers about gaps, no polished phrases ("passionate", "What I'd bring", "a score that lied"). *(2026-11-25)*
- **120–180 words** for a cover note to a company. [checked] A reply to a recruiter can be shorter.
- **When a PDF is wanted,** build `cover-letter.tex` with tectonic and copy it as `Cover_Letter.pdf`.

## Files

- **Downloads:** `~/Downloads/resumes/<Company>_<Role_Title>/` holding `Amal_Mehta_Resume.pdf`, `Amal_Mehta_Resume.docx`, `Cover_Note.md` (and `Cover_Letter.pdf` if made). Underscores, no hyphens. [checked] *(2026-11-19)*
- **Repo:** `_resumes/companies/<company>/` holding `amal-mehta-resume.tex/.pdf/.docx` and `cover-note.md`, plus a row in `README.md`.
- **Cuts** go into `% Saved for later` comments, never deleted.

## Lessons log

Newest first. Each run that teaches something adds a line here.

- 2027-01-01 · Every resume: "Eagle Scout, Silver Palm, 2015" joined Education on all 27 company resumes ("add it to the company resumes too"); `science-rl-graders/` was left as sent. 22 fit with no cut. Meta took the same cut as `general/` (the "Published at…" bullet); Apple ML/OR, CuspAI, Embo and OpenAI RL reasoning lost their last publication, Amal's pick. Test-build every resume in a temp folder first to learn which ones overflow, then ask once about those. On the older two-line layout the line is written without `\role` (which would take two lines), and needs `\hfill{}` before the year or pandoc drops it from the Word copy: read the .docx text. [checked]
- 2027-01-01 · Site resume: "Eagle Scout, Silver Palm, 2015" is one line at the end of Education ("2015 with silver palm"), and the page stayed at one. The same line pushed `general/` to two pages; Amal picked the cut the same day: the Image Processing Lab bullet "Published at SPIE … and USCAP …, and mentored master's students", since both papers are under Publications. Build before keeping a new line: one line is enough to spill a full page.
- 2026-12-31 · Every resume: the degree is "B.A. Mathematics and Computer Science" ("make the resume and site say mathematics and cs too"). The longer name wrapped the general resume onto a second page, so its Berkeley line and the site resume's say "UC Berkeley". `science-rl-graders/` was left as sent. [checked]
- 2026-12-31 · Every resume: the graduate TA role for Digital Image Processing joined the Berkeley entry ("add graduate TA for digital image processing somewhere during berkeley"). It fit inside the existing line on all 29, so no page grew. A fact that belongs on every resume goes into all of them in one pass with a script, then `check.py --all`; `science-rl-graders/` was left as sent. Look at a rendered page of each layout (site, general, an older company one) to see the longer line still fits. [checked]
- 2026-12-31 · Every resume and five cover notes ("find anything that looks like hedging or imposter's syndrome and remove"): say the scale as a plain fact ("small network", "59k-parameter"), never "toy" or "tiny". [checked] A cover note doesn't end on what you haven't done; say what you want to build next. Limits on a result (simulation only, seeds, sample size) stay.
- 2026-12-31 · General resume, second readability pass ("easier to parse for a recruiter/technical person"): one line per role (title, place, dates), a bold topic at the start of each project and PhysicsAI bullet, a verb before the number, course names before course codes, and the baseline named ("linear decoder: 0.35", not "Wiener filter"). `\role` prints three of its four arguments now, so put "remote" with the company. Start new resumes from this version; the site resume got the same layout the same day (its two summer 2020 labs are one line each, short enough to leave room for the dates); the company resumes still have the older one.
- 2026-12-31 · Site resume: random audits went from 24% (3 seeds) to the corrected 22% (12 seeds). When a study is corrected, search the resumes for its old number as well as the site and paper. `general/`, the company resumes and their notes were fixed the same day, except `science-rl-graders/`, already sent. `check.py` still accepts 24%, since the real-model share uses it, so search for it by hand.
- 2026-12-31 · No resume lists the master's; it's on the website only. It was added to the site and general resumes for a few hours and taken off the same day at Amal's word ("no resume should have the masters"). Don't add it, or offer to, when tailoring. [checked]
- 2026-12-29 · 1X (Researcher, Applied AI): the robot arm project has a simulator, 50 demonstrations and an evaluation script but no trained policy, so the bullet says fine-tuning is the next step. When a project is set up but not run, say so on the page. RLPD on the Go1 was a prototype outside the reported result; say that too.
- 2026-12-29 · Apptronik (Senior Perception Learning Engineer): the best match, the MPC Lab lidar work, was in the site resume and `_archive/saved-for-later` but not in `general/`. Search the archive for the posting's own words (lidar, YOLO, RealSense) before tailoring. Say "in simulation" on every simulated perception project, and "helped" where the work was a grad student's.
- 2026-12-28 · General and site resumes: Reward Hack Zoo joined the reward-hacking bullet instead of taking its own, since independent research stays at 3 bullets. A new project on a topic already there can share its bullet. On the site resume the longer bullet outgrew PhysicsAI, so the follow-up counts and the audit budget were cut. When the site resume's size changes, update the KB in `index.html` and run `tools/make-pdf-peeks.sh`.
- 2026-12-27 · Nineteen older resumes brought up to the rules; `check.py --all` passes 28 of 28. When PhysicsAI is a line short, shorten the project bullets above it before lengthening PhysicsAI: the longer line pushed three resumes to two pages. A clause saying the Go browser port matched all the Python rules was cut, because the check behind it covered one rule. Rebuild before trusting a pass, since the page count comes from the last PDF.
- 2026-12-26 · Site and general resumes: the melanoma paper's title and author order didn't match the published record. Copy citations from the DOI's record (Crossref), not from an older resume. [checked]
- 2026-12-26 · OpenAI: added the real language model result (24 of 101 passes wrong) next to the toy ones. Say "hidden tests marked", and never that training caused it: the model wasn't trained on those tests. The audit rule (4% vs. 24%) holds in the toy only; on real patches it lost to patch length. Check the lab for newer results before tailoring.
- 2026-12-25 · Kaon (Applied AI Scientist, brain decoding): for a team of experts in the exact field, give the weak number with its limits (one run, on a CPU) and say in the note that it's far from clinical systems; they'll know. The sibling speech role fit the topic better but required a PhD and a year of speech BCI work.
- 2026-12-25 · Biohub (Research Engineer, AI): check for a sibling posting before building. The Scientist and Engineer roles had the same duties and pay, but the Scientist one asked for a PhD or equivalent and required a Google Scholar link; the Engineer one asked for neither.
- 2026-12-25 · Lila Sciences (Environments & Harnesses): read the application form too, not just the posting (Greenhouse: add `?questions=true` to the job's API address). This one requires "Why Lila, why this role, and why at this moment in your life?", which needs Amal's own words.
- 2026-12-25 · Prime Intellect (RL Research Engineer / Scientist): pull `main` first; the lab's real-model result (24 of 101 passes wrong) had landed the day before and was the best new evidence. Other public repos filled a skills row the site doesn't show (DDP, FSDP). The line-count check caught the Allen Institute resume with PhysicsAI a line short, and a reread caught it calling the toy network "a code model": say "small" or "toy" wherever the reward-hacking numbers appear.
- 2026-12-24 · OpenAI, three roles from one careers page: kept one base and changed only the headline, the independent bullets and the skills rows. For a frontier lab, state the scale inside the bullet ("toy", "small network", "59k-parameter transformer") so "code agents" and "post-training" don't read as LLM work. Look at the rendered page for bullets that spill a word or two onto a second line; `check.py` doesn't catch them.
- 2026-12-24 · CuspAI (ML Researcher, Digital Twin): the best match, the fluid solver, wasn't on the site or in any resume. Look through the other public repos before tailoring, not just the site. PhysicsAI had the most bullets but fewer lines than Independent research, so `check.py` now compares lines too. State a check's miss outright ("8% off the published rate") rather than calling it validated.
- 2026-12-24 · Allen Institute (AI Research Scientist II): the link was the general careers page, so the role was picked from all 39 openings. Turning IBM and UCSF into one-liners fixed the page length. The Word copies were leaking commented-out `\role` lines (a second Stanford line); `build.sh` now strips comments first, so read the .docx text as well as the PDF. Skills row labels must be true of everything in the row ("Biology data" became "Methods").
- 2026-12-15 · Site resume (`resume/`): the MPC Lab role (summer 2020) as a full role with a bullet pushed it to two pages; one bold line (role, lab, what was done, dates) fit without cutting anything. For a short, older role, try the one-liner before trimming elsewhere.
- 2026-12-15 · Science and medicine founding team (Tom, unnamed company): built from `fleet-halluminate/`. A "Science data" skills row pushed the last publication to page two; cutting the least relevant row (Apps & agents) fixed it in one pass, without touching type size. Moving the Berkeley medical-imaging role above IBM (it ended later) put the science work higher at no cost. Amal picked the recommended option on all three drafts.
- 2026-11-30 · The loop's first run: the Downloads copies for Lute and Fleet had drifted to long, company-named files; renamed to `Amal_Mehta_Resume`, and `check.py --downloads` now catches it. `--all` showed older resumes still listing stable-baselines3 and invented skill phrases, older cover notes without the "Hi … Thanks, Amal" form, and four three-sentence headlines.
- 2026-11-30 · Fleet + Halluminate: a recruiter's two roles needed one CV. The first version used a company-specific file name; switched to the plain name. The headline left a one-word second line; filled it with the honest scale of the work instead of squeezing.
- 2026-11-30 · Fleet: trimming to one page took three passes. Cutting whole low-relevance bullets first (BCI, a publications line) was faster than rewording.
- 2026-11-26 · Skills audited against the project code: stable-baselines3 removed everywhere; skills must stay a subset of the site's.
- 2026-11-25 · Cover letters: "Hi", never "Dear"; no over-explaining.
- 2026-11-25 · Readability pass on the general resume (10.2 pt type, shorter bullets).
- 2026-11-24 · PhysicsAI always second and fullest; calm headline.
- 2026-11-19 · Downloads naming: plain `Amal_Mehta_Resume` files in a folder per role.
