// Deep dives, the Profile's projects and work, and Things I'm thinking about: the first time a technical term comes up (RL, GRPO, TD3, R²...), it gets
// a dotted underline, and pointing at it, tabbing to it or tapping it shows its meaning in plain words in a small
// card under it. Escape, or pointing or tapping away, puts the card away. Screen readers hear the meaning as the
// term's description. Headings, links, buttons and code are left alone. Without JavaScript the words read as written.
// Loaded by nav.js.
(() => {
  const main = document.querySelector("main.case");
  const roots = main ? [main] : [...document.querySelectorAll("#featured, #research, ol.thoughts, #ideas")];
  if (!roots.length) return;
  const TERMS = [
    [/\bRL\b/, "Learning by trial and error: try something, get a score, do more of what scored well."],
    [/\bpolic(?:y|ies)\b/i, "The part that decides what to do next, given what it sees."],
    [/\bGRPO\b/, "A way to train a language model with RL: it writes several answers to one question, and the better-than-average ones get pushed up."],
    [/\bSFT\b/, "Training a model on examples of the answers you want, so it learns to give them."],
    [/\bDPO\b/, "Training a model on pairs of answers, one preferred, so it leans toward the preferred kind."],
    [/\bPPO\b/, "A common RL method that improves the policy in small, careful steps."],
    [/\breward[- ]hack(?:ing|ed|s)?\b/i, "When a model learns to score well without doing the task, like passing tests without being right."],
    [/\bself-play\b/i, "A program gets better by playing against copies of itself."],
    [/\bfine-tun(?:ing|ed|e)\b/i, "Training an already-trained model a bit more for one job."],
    [/\btransformers?\b/i, "The kind of neural network behind most language models today."],
    [/\battention\b/i, "How a transformer decides which earlier words matter most for the next one."],
    [/\btokens?\b/i, "A chunk of text, often part of a word, that a language model reads and writes one at a time."],
    [/\bsoftmax\b/i, "Turns a list of scores into chances that add up to one."],
    [/\bKL\b/, "A measure of how far the new model has drifted from the old one."],
    [/\bFSDP\b/, "A way to train a model too big for one GPU by splitting it across many."],
    [/\ball-reduce\b/i, "Every GPU shares its numbers, and they all end up with the same total."],
    [/\bgradients?\b(?!-)/i, "The direction to nudge each number in a model so it does a little better."],
    [/\bBCIs?\b/, "A brain-computer interface: it reads signals from the brain and turns them into actions, like moving a cursor."],
    [/\bspikes?\b/i, "The brief electrical pulses neurons fire to talk to each other."],
    [/\bdecoders?\b/i, "The model that turns brain signals into what the person meant to do."],
    [/\bSOTA\b/, "State of the art: the best published result so far."],
    [/\bTD3\b/, "An RL method for smooth controls, like how far to turn: it learns how good each action is, and is careful not to fool itself about that."],
    [/\bDDPG\b/, "An earlier RL method for smooth controls, like how far to turn; TD3 is its steadier successor."],
    [/\bmeta-RL\b/i, "RL that learns how to learn, so a new task takes a few tries instead of starting from scratch."],
    [/\boff-policy\b/i, "Learning from experience gathered earlier, not only from what the agent just did."],
    [/\bembedding\b/i, "A short list of numbers that stands for something, so similar things get similar numbers."],
    [/\bdomain adaptation\b/i, "Getting a model trained on one kind of data, like synthetic images, to work on another, like real footage."],
    [/\bR²/, "How much of the movement a decoder explains: 1 is perfect, 0 is no better than always guessing the average."],
    [/\bsimulation\b/i, "A virtual world where a robot or aircraft can practise thousands of times, safely and fast, before the real one."],
    [/\bF1\b/, "One score that balances finding everything against flagging things wrongly; 1 is perfect."],
    [/\bGANs?\b/, "Two networks trained against each other: one makes fake data, the other learns to spot it."],
    [/\bA\*/, "A classic way to find the shortest path on a map, trying the most promising routes first."],
    [/\bcredit assignment\b/i, "Working out which of many earlier choices deserves the credit, or the blame, for how things turned out."],
    [/\bworld model\b/i, "An agent's inner picture of how the world works, which it can use to imagine what would happen before it acts."],
    [/\bproxy reward\b/i, "A score that stands in for what you really want, because the real thing can't be measured directly."],
    [/\bcalibrated\b/i, "When how sure an agent is matches how often it's right."],
    [/\bteleoperation\b/i, "Steering a robot by hand from a distance, as if you were inside it."],
    [/\bhaptic\b/i, "To do with touch: feeling force, texture or vibration."],
    [/\bgenomics\b/i, "Reading a tumour's DNA to see which genes have changed."],
    [/\bpretraining\b/i, "The first, broad stage of training, on huge amounts of data, before a model is taught any one job."],
    [/\bobject detectors?\b|\bdetectors?(?= that spot)/i, "A model that finds things in an image, like cars, and draws a box around each."],
  ];
  const SKIP = "a, button, h1, h2, h3, h4, h5, h6, code, pre, kbd, svg, math, table, .fold, .audit, .hear, .hand, .feel, script, style, label, summary, .page-head, .stat, .plain-term, .tags, .chip, .when, .where, .card-when, strong, [aria-hidden='true']";
  const nodes = [];
  for (const root of roots) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.nodeValue.trim() && !n.parentElement.closest(SKIP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
    });
    while (walker.nextNode()) nodes.push(walker.currentNode);
  }

  const left = new Set(TERMS.keys());
  const notes = document.createElement("div");
  notes.hidden = true;
  const terms = [];
  for (let node of nodes) {
    while (left.size) {
      let best = null;
      for (const i of left) {
        const m = TERMS[i][0].exec(node.nodeValue);
        if (m && (!best || m.index < best.m.index)) best = { i, m };
      }
      if (!best) break;
      left.delete(best.i);
      const word = node.splitText(best.m.index);
      node = word.splitText(best.m[0].length);
      const span = document.createElement("span");
      span.className = "plain-term";
      span.tabIndex = 0;
      const note = document.createElement("span");
      note.id = `plain-${best.i}`;
      note.textContent = TERMS[best.i][1];
      notes.append(note);
      span.setAttribute("aria-describedby", note.id);
      word.replaceWith(span);
      span.append(word);
      terms.push(span);
    }
    if (!left.size) break;
  }
  if (!terms.length) return;
  (main || roots[0]).append(notes);

  const tip = document.createElement("div");
  tip.className = "plain-tip";
  tip.setAttribute("aria-hidden", "true");  // the term's own description carries the words for screen readers
  document.body.append(tip);
  let shown = null;
  const show = span => {
    shown = span;
    tip.textContent = document.getElementById(span.getAttribute("aria-describedby")).textContent;
    tip.classList.add("on");
    const r = span.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    const x = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 8));
    const below = r.bottom + 8 + h < innerHeight;
    tip.style.setProperty("left", `${x.toFixed(1)}px`);
    tip.style.setProperty("top", `${(below ? r.bottom + 8 : r.top - 8 - h).toFixed(1)}px`);
  };
  const hide = span => { if (span && span !== shown) return; shown = null; tip.classList.remove("on"); };
  for (const span of terms) {
    span.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") show(span); });
    span.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && document.activeElement !== span) hide(span); });
    span.addEventListener("focus", () => show(span));
    span.addEventListener("blur", () => hide(span));
  }
  addEventListener("keydown", e => { if (e.key === "Escape" && shown) { const s = shown; hide(); s.blur(); } });
  addEventListener("scroll", () => { if (shown) show(shown); }, { passive: true });
  addEventListener("resize", () => hide());
})();
