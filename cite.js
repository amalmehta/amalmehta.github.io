// Publications & reports: a small "Cite" beside each paper with a DOI, and beside my thesis, paper draft and reports.
// Pressing it copies the paper's BibTeX and shows it underneath, selectable, in case copying isn't allowed.
// Pressing again hides it.
// Research & work's "Published: …" and "Poster: …" lines link to their entries here, which flash on arrival.
(() => {
  for (const a of document.querySelectorAll("a.pub-link[href^='#']")) {
    a.addEventListener("click", () => {
      const el = document.querySelector(a.getAttribute("href"));
      if (el) { el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); }
    });
  }
})();
(() => {
  const BIB = {
    "rewarding-report-2026": `@misc{mehta2026rewarding,
  title        = {Rewarding What You Can't Verify},
  author       = {Mehta, Amal},
  howpublished = {Independent report: proposal and 50 pre-registered results},
  year         = {2026},
  url          = {https://amalmehta.com/long_term_horizon_planning/}
}`,
    "replicate-sota-writeup-2026": `@misc{mehta2026replicatesota,
  title        = {Replicate {SOTA}: {Qwen3.5-0.8B} Rebuilt from Scratch},
  author       = {Mehta, Amal},
  howpublished = {Independent write-up},
  year         = {2026},
  url          = {https://github.com/amalmehta/ReplicateSOTA}
}`,
    "drone-paper-2026": `@unpublished{mehta2026quadrotor,
  title  = {Where Does Meta-Learning Help a Quadrotor? {A} Simulation Study of Seven Algorithms with Classical Control and Planning},
  author = {Mehta, Amal},
  note   = {Paper draft},
  year   = {2026},
  url    = {https://amalmehta.com/papers/drone-meta-learning-quadrotor.pdf}
}`,
    "robot-soccer-thesis": `@misc{mehta2024robotsoccer,
  title        = {Robot Soccer with Deep {RL}: Training One Policy to Walk a {Unitree Go1} to a Ball and Kick It at a Target},
  author       = {Mehta, Amal},
  howpublished = {Thesis, Hybrid Robotics Lab, UC Berkeley. Advised by Koushil Sreenath},
  year         = {2024},
  url          = {https://amalmehta.com/papers/robot-soccer-thesis.pdf}
}`,
    "spie-2023": `@inproceedings{shah2023melanoma,
  title     = {Deep learning segmentation of invasive melanoma},
  author    = {Shah, Aman and Mehta, Amal and Wang, Michael and Neumann, Neil and Zakhor, Avideh and McCalmont, Timothy},
  booktitle = {Medical Imaging 2023: Digital and Computational Pathology},
  series    = {Proc. SPIE},
  volume    = {12471},
  pages     = {124711P},
  year      = {2023},
  doi       = {10.1117/12.2654672}
}`,
    "wafersat-2016": `@inproceedings{brashears2016wafersat,
  title     = {Building the future of {WaferSat} spacecraft for relativistic spacecraft},
  author    = {Brashears, Travis and Lubin, Philip and Rupert, Nic and Stanton, Eric and Mehta, Amal and Knowles, Patrick and Hughes, Gary B.},
  booktitle = {Planetary Defense and Space Environment Applications},
  series    = {Proc. SPIE},
  volume    = {9981},
  pages     = {998104},
  year      = {2016},
  doi       = {10.1117/12.2238471}
}`,
  };
  for (const [id, bib] of Object.entries(BIB)) {
    const links = document.querySelector(`#writeups #${id} .links`);
    if (!links) continue;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cite-btn";
    btn.textContent = "Cite";
    btn.setAttribute("aria-expanded", "false");
    const box = document.createElement("pre");
    box.className = "cite-box";
    box.id = `cite-${id}`;
    box.hidden = true;
    box.textContent = bib;
    btn.setAttribute("aria-controls", box.id);
    links.append(" ", btn);
    links.after(box);
    let timer = 0;
    btn.addEventListener("click", async () => {
      const open = box.hidden;
      box.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      if (!open) { btn.textContent = "Cite"; return; }
      try {
        await navigator.clipboard.writeText(bib);
        btn.textContent = "Copied BibTeX";
        btn.insertAdjacentHTML("afterbegin", '<svg class="copy-tick" viewBox="0 0 12 10" aria-hidden="true"><path pathLength="1" d="M1.5 5.5 L4.6 8.4 L10.5 1.6"/></svg>');  // an ink tick draws itself, like the email's Copy
      } catch {
        btn.textContent = "BibTeX below";
      }
      clearTimeout(timer);
      timer = setTimeout(() => { if (!box.hidden) btn.textContent = "Hide BibTeX"; }, 1800);
    });
  }
})();
