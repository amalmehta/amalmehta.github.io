// Profile, Skills: point at, focus or tap a skill and a small card under it lists the work on this page
// that used it, each a link that takes you there and lights the entry up for a moment. A skill is matched
// by its name (or each name in it, like "PPO, SAC, TD3") appearing in a role, project or app, or in that entry's
// USED list below (for what the work used but its text doesn't name; each checked against that project's code
// or the resume). A skill with a scene in Math I love (MATH below) also links to that scene.
(() => {
  const section = document.getElementById("skills");
  if (!section) return;
  const work = [...document.querySelectorAll("article.role[id], article.project[id], li.mini[id], li.app[id]")].filter(el => !el.closest("[hidden]"));
  const titleOf = el => {
    const h = el.querySelector("h3");
    const t = (h?.firstChild?.textContent || h?.textContent || "").trim();
    return t.includes(" · ") ? t.split(" · ").pop() : t;
  };
  const USED = {
    "bci-projects": "Kalman filtering, scikit-learn",
    "physicsai": "GANs, Object detection, Synthetic data generation, CUDA",
    "hybrid-robotics": "CPG gait control",
    "neuro-falcon": "scikit-learn, Docker",
    "alphago-lite": "MCTS self-play, ONNX, Core ML",
    "llm-understander": "Swift, SwiftUI",
    "ai-advances": "Swift, SwiftUI, Claude API",
  };
  // The Math I love scene behind a skill, on the Interests page
  const MATH = {
    "PPO, SAC, TD3": ["pg", "Policy gradient"],
    "SFT, GRPO, DPO": ["kl", "KL divergence"],
    "Meta-RL (MAML, PEARL)": ["bayes", "Bayesian updating"],
    "Hugging Face Transformers": ["attention", "Softmax attention"],
    "Kalman filtering": ["kalman", "Kalman filter"],
  };
  // Words that only make sense as part of a skill's name ("Claude API & agents"), not as a match on their own
  const GENERIC = new Set(["agents"]);
  const seen = new Set();
  const entries = work.filter(el => { const k = titleOf(el); if (!k || seen.has(k)) return false; seen.add(k); return true; })
    .map(el => ({ el, title: titleOf(el), text: `${el.textContent} ${USED[el.id] || ""}` }));
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  section.style.position = "relative";
  const pop = document.createElement("div");
  pop.className = "skill-pop";
  pop.hidden = true;
  section.append(pop);
  let hideTimer = 0, current = null;
  const hide = () => { pop.hidden = true; current?.classList.remove("open"); current = null; };
  const show = chip => {
    clearTimeout(hideTimer);
    if (current === chip && !pop.hidden) return;
    current?.classList.remove("open");
    current = chip; chip.classList.add("open");
    pop.replaceChildren(...(chip._work.length ? [Object.assign(document.createElement("span"), { className: "skill-pop-label", textContent: "Used in" })] : []));
    for (const { el, title } of chip._work) {
      const a = Object.assign(document.createElement("a"), { href: `#${el.id}`, textContent: title });
      a.addEventListener("click", () => { el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); hide(); });
      pop.append(a);
    }
    const m = MATH[chip.textContent.trim()];
    if (m) pop.append(Object.assign(document.createElement("a"), { className: "skill-pop-math", href: `interests.html#math-${m[0]}`, textContent: `The math: ${m[1]} →` }));
    pop.hidden = false;
    const s = section.getBoundingClientRect(), c = chip.getBoundingClientRect();
    pop.style.top = `${c.bottom - s.top + 6}px`;
    pop.style.left = `${Math.max(0, Math.min(c.left - s.left, s.width - pop.offsetWidth))}px`;
  };
  const later = () => { clearTimeout(hideTimer); hideTimer = setTimeout(hide, 250); };
  for (const chip of section.querySelectorAll(".chip")) {
    const names = chip.textContent.split(/[,()/&]/).map(s => s.trim()).filter(s => s.length > 1 && !GENERIC.has(s));
    chip._work = entries.filter(({ text }) => names.some(n => new RegExp(`(^|[^\\w-])${esc(n)}($|[^\\w-])`).test(text)));
    const math = MATH[chip.textContent.trim()];
    if (!chip._work.length && !math) continue;
    chip.classList.add("has-work");
    chip.tabIndex = 0;
    chip.setAttribute("role", "button");
    chip.setAttribute("aria-label", [chip.textContent, chip._work.length && `used in ${chip._work.map(w => w.title).join(", ")}`, math && `the math: ${math[1]}`].filter(Boolean).join(": "));
    chip.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") show(chip); });
    chip.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") later(); });
    chip.addEventListener("click", () => (current === chip && !pop.hidden ? hide() : show(chip)));
    chip.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(chip); pop.querySelector("a")?.focus(); } if (e.key === "Escape") hide(); });
  }
  pop.addEventListener("pointerenter", () => clearTimeout(hideTimer));
  pop.addEventListener("pointerleave", later);
  pop.addEventListener("keydown", e => { if (e.key === "Escape") { const c = current; hide(); c?.focus(); } });
  document.addEventListener("click", e => { if (current && !current.contains(e.target) && !pop.contains(e.target)) hide(); });
})();
