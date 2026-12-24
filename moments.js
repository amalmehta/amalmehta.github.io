// What I try to live by, two more Inspiration drawings play their moment when you point at or
// tap them (like Kobe's shot, gym.js):
//   Eliud Kipchoge: the finish clock ticks up its last ten seconds, 1:59:30 to 1:59:40, as he breaks the tape.
//   Lionel Messi: the gold confetti falls into place over the trophy lift.
// Each plays on a copy of the drawing laid over the picture, which is then taken away, leaving the picture exactly
// as it was. Without JavaScript, or with reduced motion, the drawings are simply there. Decoration only.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  const overlay = (img, play) => {
    let ready = null, playing = false;
    const load = () => ready ||= fetch(img.getAttribute("src")).then(r => r.ok ? r.text() : Promise.reject()).then(text => {
      const svg = new DOMParser().parseFromString(text, "image/svg+xml").documentElement;
      return svg.nodeName === "svg" ? svg : Promise.reject();
    });
    const fig = img.closest("figure");
    const start = () => {
      if (playing) return;
      playing = true;
      load().then(async svg => {
        const s = document.importNode(svg, true);
        s.removeAttribute("width");
        s.removeAttribute("height");
        s.setAttribute("class", "gym-play");  // laid over the picture, tilting with it (styles shared with gym.js)
        s.setAttribute("aria-hidden", "true");
        Object.assign(s.style, { top: img.offsetTop + "px", left: img.offsetLeft + "px", width: img.offsetWidth + "px", height: img.offsetHeight + "px", borderRadius: getComputedStyle(img).borderRadius });
        if (await play(s, () => { fig.classList.add("gym-host"); img.after(s); }) === false) return;
        s.remove();
        fig.classList.remove("gym-host");
      }).catch(() => {}).finally(() => { playing = false; });
    };
    fig.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") start(); });
    fig.addEventListener("click", start);
  };

  // Kipchoge: the clock's last ten seconds
  const kip = document.querySelector('.inspo-card img[src$="kipchoge-vienna.svg"]');
  if (kip) overlay(kip, async (s, show) => {
    const clock = [...s.querySelectorAll("text")].find(t => t.textContent.trim() === "1:59:40");
    if (!clock) return false;
    clock.textContent = "1:59:30";
    show();
    await wait(400);
    for (let k = 31; k <= 40; k++) {
      await wait(k < 38 ? 170 : 170 + (k - 37) * 90);  // slowing into the finish
      clock.textContent = `1:59:${k}`;
    }
    await wait(1400);
  });

  // Messi: the confetti falls into place
  const messi = document.querySelector('.inspo-card img[src$="messi-world-cup.svg"]');
  if (messi) overlay(messi, async (s, show) => {
    const bits = [...s.querySelectorAll('rect[opacity="0.9"][transform^="rotate"]')];
    if (bits.length < 20) return false;
    for (const b of bits) {
      const y = +b.getAttribute("y");
      b.style.translate = `0 ${-(y + 40 + Math.random() * 160).toFixed(0)}px`;
      b.style.transition = `translate ${(1.6 + Math.random() * 1.4).toFixed(2)}s cubic-bezier(0.25, 0.4, 0.4, 1) ${(Math.random() * 0.9).toFixed(2)}s`;
    }
    show();
    void s.getBoundingClientRect();
    await wait(30);
    for (const b of bits) b.style.translate = "0 0";
    await wait(4600);  // the slowest piece lands by about 3.9 s
  });
})();
