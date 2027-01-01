// Case studies, Rerun it: a small "Copy" in the corner of the box copies its commands and says "Copied" for a moment,
// with a small ink tick that draws itself (the same tick as the email's Copy). Without JavaScript the commands are
// simply there.
(() => {
  const pre = document.querySelector(".rerun pre");
  const code = pre && pre.querySelector("code");
  if (!code) return;
  const text = code.textContent;

  // Copy, in a frame around the box so it stays put when a long line scrolls sideways
  const box = document.createElement("div");
  box.className = "rerun-box";
  pre.before(box);
  box.appendChild(pre);
  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "rerun-copy";
  copy.textContent = "Copy";
  copy.setAttribute("aria-label", "Copy the commands");
  box.appendChild(copy);
  let reset = 0;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(text);
      copy.textContent = "Copied";
      copy.insertAdjacentHTML("afterbegin", '<svg class="copy-tick" viewBox="0 0 12 10" aria-hidden="true"><path pathLength="1" d="M1.5 5.5 L4.6 8.4 L10.5 1.6"/></svg>');
    }
    catch { getSelection().selectAllChildren(code); copy.textContent = "Selected"; }
    clearTimeout(reset);
    reset = setTimeout(() => { copy.textContent = "Copy"; }, 1800);
  });

})();
