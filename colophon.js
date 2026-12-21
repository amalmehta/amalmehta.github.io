// Colophon, two live touches:
//  1. Type: a slider sets both specimens' weight anywhere from 400 to 600 (the fonts are variable). The first time
//     the specimens come into view they breathe once, up to 600, down to 400 and back, with the slider following,
//     then rest (not with reduced motion, and never once you've touched the slider).
//  2. Colour: each swatch shows its value in the theme you're looking at, and for inks, its contrast on the
//     paper. Both follow the light and dark switch, and the evening paper. Clicking (or pressing Enter on) a
//     swatch's chip copies its value as you see it; the chip ripples once and a small ink tick says it's copied.
//  3. Tested: when the site last went live and whether that push's tests passed, from GitHub's public Actions API
//     ("Last deployed 12 minutes ago, after its tests passed."). If GitHub doesn't answer, nothing is added.
//     The first time the line comes into view, a small ink tick draws after each thing it checks, one after another.
//  4. Thanks to: point at (or tab to) a name in the credits and a small card under it says what it's doing for the
//     site right now: Open-Meteo, today's Bay Area weather (read from the footer clock); GitHub Pages, the last
//     deploy (from 3); OpenAlex and GoatCounter, what they count. Without JavaScript the names are plain text.
//  5. Keys: pressing d, r, ? or g dips the matching key printed on the page, like a real key going down.
// Without JavaScript the specimens rest at their own weights and the swatches show their colours by name.
(() => {
  const slider = document.querySelector("#spec-w");
  if (slider) {
    const out = document.querySelector('output[for="spec-w"]'), specs = document.querySelectorAll(".specimen");
    const set = () => { for (const s of specs) s.style.fontWeight = slider.value; out.textContent = slider.value; };
    slider.closest("[hidden]")?.removeAttribute("hidden");
    slider.addEventListener("input", set);
    set();
    // The specimens breathe once
    const box = document.querySelector(".specimens");
    if (box && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      let touched = false;
      slider.addEventListener("pointerdown", () => { touched = true; });
      slider.addEventListener("keydown", () => { touched = true; });
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = +slider.value, lo = +slider.min || 400, hi = +slider.max || 600, DUR = 2600;
        const at = k => k < 0.3 ? start + (hi - start) * Math.sin(k / 0.3 * Math.PI / 2)  // up to the top
          : k < 0.7 ? hi - (hi - lo) * (1 - Math.cos((k - 0.3) / 0.4 * Math.PI)) / 2     // down to the bottom
          : lo + (start - lo) * (1 - Math.cos((k - 0.7) / 0.3 * Math.PI)) / 2;           // back to where it was
        let t0 = 0;
        const step = now => {
          if (touched) return;
          t0 ||= now;
          const k = Math.min(1, (now - t0) / DUR);
          slider.value = Math.round(at(k));
          set();
          if (k < 1) requestAnimationFrame(step);
        };
        setTimeout(() => requestAnimationFrame(step), 400);
      }, { threshold: 0.6 });
      io.observe(box);
    }
  }
  document.querySelector(".col-d")?.removeAttribute("hidden");

  // 5. Keys press with you
  const keycaps = [...document.querySelectorAll(".colophon kbd")];
  addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const el = document.activeElement;
    if (el && (el.matches("input, textarea, select") || el.isContentEditable)) return;
    const k = e.key.toLowerCase();
    for (const cap of keycaps) if (cap.textContent.trim().toLowerCase() === k) {
      cap.classList.remove("kbd-press");
      void cap.offsetWidth;
      cap.classList.add("kbd-press");
    }
  });
  for (const cap of keycaps) cap.addEventListener("animationend", () => cap.classList.remove("kbd-press"));

  const INKS = new Set(["text", "muted", "faint", "accent", "warm", "been", "redline"]);
  const rgb = c => (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
  const hex = c => "#" + rgb(c).map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
  const lum = c => rgb(c).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  // read each colour from a bare probe, since the paper and the chips fade between themes
  const probe = document.createElement("span");
  probe.hidden = true;
  document.body.append(probe);
  const token = t => { probe.style.color = `var(--${t})`; return getComputedStyle(probe).color; };
  const fill = () => {
    const paper = token("bg");
    for (const sw of document.querySelectorAll(".sw")) {
      const c = token(sw.dataset.t);
      sw.querySelector(".sw-hex").textContent = hex(c) + (INKS.has(sw.dataset.t) ? ` · ${ratio(c, paper).toFixed(1)}:1` : "");
    }
  };
  fill();
  // Copy a colour
  if (navigator.clipboard) for (const sw of document.querySelectorAll(".sw")) {
    const chip = sw.querySelector(".sw-chip"), out = sw.querySelector(".sw-hex");
    chip.setAttribute("role", "button");
    chip.tabIndex = 0;
    chip.setAttribute("aria-label", `Copy ${sw.querySelector("code").textContent}`);
    let timer = 0;
    const copy = () => {
      const value = hex(token(sw.dataset.t));
      navigator.clipboard.writeText(value).then(() => {
        chip.classList.remove("sw-ripple");
        void chip.offsetWidth;
        chip.classList.add("sw-ripple");
        out.innerHTML = '<svg class="copy-tick" viewBox="0 0 12 10" aria-hidden="true"><path pathLength="1" d="M1.5 5.5 L4.6 8.4 L10.5 1.6"/></svg>';
        out.append(`Copied ${value}`);
        clearTimeout(timer);
        timer = setTimeout(fill, 1800);
      }, () => {});
    };
    chip.addEventListener("click", copy);
    chip.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); copy(); } });
  }
  addEventListener("themechange", () => requestAnimationFrame(fill));
  new MutationObserver(() => requestAnimationFrame(fill)).observe(document.documentElement, { attributes: true, attributeFilter: ["data-evening", "data-theme"] });
})();

// 3. Tested: the last deploy, live from GitHub Actions
(() => {
  const li = [...document.querySelectorAll("main .inspo-item")].find(l => l.querySelector("strong")?.textContent.trim() === "Tested");
  if (!li || !("RelativeTimeFormat" in Intl)) return;
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const ago = iso => {
    const s = (Date.now() - Date.parse(iso)) / 1000;
    return s < 60 ? "just now" : s < 3600 ? rtf.format(-Math.round(s / 60), "minute") : s < 86400 ? rtf.format(-Math.round(s / 3600), "hour") : rtf.format(-Math.round(s / 86400), "day");
  };
  fetch("https://api.github.com/repos/amalmehta/amalmehta.github.io/actions/runs?branch=main&per_page=20", { headers: { Accept: "application/vnd.github+json" } })
    .then(r => r.ok ? r.json() : null)
    .then(d => {
      const runs = d?.workflow_runs || [];
      const deploy = runs.find(r => r.name === "pages build and deployment" && r.status === "completed" && r.conclusion === "success");
      if (!deploy) return;
      const tests = runs.find(r => r.name === "Tests" && r.head_sha === deploy.head_sha && r.status === "completed");
      const span = document.createElement("span");
      span.className = "col-deploy";
      span.title = new Date(deploy.updated_at).toLocaleString();
      span.textContent = `Last deployed ${ago(deploy.updated_at)}${tests?.conclusion === "success" ? ", after its tests passed" : ""}.`;
      li.append(" ", span);
      requestAnimationFrame(() => span.classList.add("shown"));
    })
    .catch(() => {});
})();

// 3b. Tested: a tick draws after each thing checked, one after another
(() => {
  const li = [...document.querySelectorAll("main .inspo-item")].find(l => l.querySelector("strong")?.textContent.trim() === "Tested");
  const text = li?.querySelector("strong")?.nextSibling;
  if (!text || text.nodeType !== 3 || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const m = text.data.match(/^(\s*[^:]+:\s*)(.+?)( and more\.\s*)$/);
  if (!m) return;
  const items = m[2].split(", ");
  const frag = document.createDocumentFragment();
  frag.append(m[1]);
  items.forEach((item, i) => {
    frag.append(item);
    const tick = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    tick.setAttribute("class", "test-tick");
    tick.setAttribute("viewBox", "0 0 12 12");
    tick.setAttribute("aria-hidden", "true");
    tick.innerHTML = '<path d="M2 6.6 4.8 9.4 10.4 2.8" pathLength="1"/>';
    tick.style.setProperty("--d", `${(0.2 + i * 0.35).toFixed(2)}s`);
    frag.append(tick);
    if (i < items.length - 1) frag.append(", ");
  });
  frag.append(m[3]);
  text.replaceWith(frag);
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    li.classList.add("ticked");
  }, { threshold: 0.8 });
  io.observe(li);
})();

// 4. Thanks to: what each one is doing right now
(() => {
  const dd = [...document.querySelectorAll(".footer .credits div")].find(d => d.querySelector("dt")?.textContent.trim() === "Thanks to")?.querySelector("dd");
  if (!dd) return;
  const says = {
    "Open-Meteo": () => {
      const w = document.querySelector(".footer-time")?.textContent.match(/(\d+°F and [a-z ]+?)(?=[.,]|\s*$|\s+sunset)/);
      return w ? `Right now: ${w[1]} in the Bay Area, for the footer clock.` : "Brings the Bay Area weather to the footer clock.";
    },
    "OpenAlex": () => "Counts how often the papers on this site are cited, fresh each visit.",
    "GoatCounter": () => "Counts visits, with no cookies and nothing personal.",
    "GitHub Pages": () => {
      const d = document.querySelector(".col-deploy")?.textContent;
      return d ? d.replace(/^Last deployed/, "Put this site live") : "Serves every page of this site.";
    },
  };
  const names = Object.keys(says);
  const text = dd.textContent;
  const parts = text.split(new RegExp(`(${names.join("|")})`));
  if (parts.length < 2) return;
  dd.replaceChildren(...parts.map(part => {
    if (!says[part]) return document.createTextNode(part);
    const n = document.createElement("span");
    n.className = "thank";
    n.tabIndex = 0;
    n.textContent = part;
    const card = document.createElement("span");
    card.className = "thank-card";
    card.setAttribute("role", "tooltip");
    n.appendChild(card);
    const show = () => { card.textContent = says[part](); n.classList.add("open"); };
    const hide = () => n.classList.remove("open");
    n.addEventListener("pointerenter", show);
    n.addEventListener("pointerleave", hide);
    n.addEventListener("focus", show);
    n.addEventListener("blur", hide);
    n.addEventListener("click", () => n.classList.contains("open") ? hide() : show());  // touch screens
    return n;
  }));
})();
