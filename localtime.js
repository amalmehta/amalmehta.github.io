// Every page's footer: under the contact line, what time it is for me ("3:12 pm for me in the Bay Area"), with a
// small ink sun by day or a moon by night. It changes quietly as each minute turns, and the sun gives way to the
// moon at the Bay Area's real sunset (and back at sunrise), without any motion; in the last hour before sunset the
// line says so ("sunset in 20 min"). Until the sunrise and sunset arrive, or if they don't, day is 6 am to 6 pm.
// After the time, the weather there now ("58° and foggy"), from Open-Meteo's free forecast API (no key, no cookies;
// nothing about the visitor is sent). Kept for this tab's session (sessionStorage "bay-weather") for half an hour.
// If it doesn't answer, the line is just the time. When it's cloudy, foggy or wet there, a small cloud drifts in
// once over the sun or moon, and when it's raining (drizzle, rain, showers or a storm) a few drops fall from it
// once, then rest.
// The moon is tonight's real phase, worked out in the browser from the length of a lunar month, and pointing at
// it names it ("Waxing gibbous"). On the two solstices and two equinoxes (by Meeus's formulas, as the Bay Area's
// calendar has them) the line adds a short note, such as "winter solstice, the longest night of the year".
// When the minute turns, the digits that changed roll up into place ("3:12" to "3:13"). On January 1 the line
// says "Happy New Year", and a small ink firework bursts once beside the clock (once a session).
// When the sky there is clear by day, the sun turns its rays once, the first time the line comes into view. If
// you're on a page as the clock reaches the hour, a small ink bell above the time rocks once, then fades.
// For a visitor in another time zone, the line adds their time too ("10:25 pm for you", with "tomorrow" or
// "yesterday" when their date differs), so they can tell whether a note will reach me awake. Visitors whose
// browser region uses Celsius see the temperature both ways ("52°F (11°C)").
// Without JavaScript the footer reads as before.
(() => {
  const first = document.querySelector(".footer p");
  if (!first || !window.Intl) return;
  const zone = "America/Los_Angeles";
  const FAHRENHEIT = ["US", "LR", "MM", "BS", "BZ", "KY", "PW", "FM", "MH", "PR", "GU", "VI", "AS", "MP", "UM"];
  let region = "US";
  try { region = new Intl.Locale(navigator.language || "en-US").maximize().region || "US"; } catch (e) { /* keep US */ }
  const celsius = !FAHRENHEIT.includes(region);
  let theirs = null;
  try { theirs = Intl.DateTimeFormat().resolvedOptions().timeZone || null; } catch (e) { /* none */ }
  const yours = now => {  // "10:25 pm for you", or "" when their clock reads the same as the Bay Area's
    if (!theirs || theirs === zone) return "";
    try {
      const t = z => new Intl.DateTimeFormat("en-US", { timeZone: z, hour: "numeric", minute: "2-digit" }).format(now);
      const d = z => new Intl.DateTimeFormat("en-CA", { timeZone: z }).format(now);
      const mine = t(zone), them = t(theirs);
      if (mine === them) return "";
      const gap = Date.parse(d(theirs)) - Date.parse(d(zone));
      const when = gap > 0 ? " tomorrow" : gap < 0 ? " yesterday" : "";
      return ` · ${them.replace(/\s?([AP]M)$/, (_, m) => " " + m.toLowerCase())}${when} for you`;
    } catch (e) { return ""; }
  };
  const NS = "http://www.w3.org/2000/svg";
  const p = document.createElement("p");
  p.className = "footer-time";
  let shownDay = null, weather = "", cloudy = false, wet = false, sun = null;
  const clock = document.createElement("span"), rest = document.createTextNode("");
  clock.className = "lt-clock";
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const setClock = t => {  // one span per character; those that changed roll up (not on the first draw)
    const old = [...clock.children].map(c => c.textContent).join("");
    if (old === t) return;
    const roll = old !== "" && !still;
    clock.replaceChildren(...[...t].map((ch, i) => {
      const c = document.createElement("span");
      c.textContent = ch;
      if (roll && (old.length !== t.length || old[i] !== ch)) c.className = "lt-roll";
      return c;
    }));
  };  // sun: today's { rise, set }, local "2026-12-20T07:21"
  // The moon's phase: 0 new, 0.5 full, from a known new moon (January 6, 2000, 18:14 UTC)
  const LUNAR = 29.530588853;
  const phase = now => ((((now - Date.UTC(2000, 0, 6, 18, 14)) / 86400000) % LUNAR + LUNAR) % LUNAR) / LUNAR;
  const phaseName = f => {
    const near = (x, c) => Math.abs(x - c) < 0.034;
    if (f < 0.034 || f > 0.966) return "New moon";
    if (near(f, 0.25)) return "First quarter moon";
    if (near(f, 0.5)) return "Full moon";
    if (near(f, 0.75)) return "Last quarter moon";
    return (f < 0.5 ? "Waxing " : "Waning ") + (f < 0.25 || f > 0.75 ? "crescent" : "gibbous");
  };
  const moonPath = f => {  // the lit part: the bright half's rim, then the terminator back as half an ellipse
    const rx = (7 * Math.abs(Math.cos(2 * Math.PI * f))).toFixed(2), wax = f < 0.5, thin = f < 0.25 || f > 0.75;
    return `M10,3 A7,7 0 0 ${wax ? 1 : 0} 10,17 A${rx},7 0 0 ${wax === thin ? 0 : 1} 10,3 Z`;
  };
  // Solstices and equinoxes (Meeus, Astronomical Algorithms, ch. 27: mean values, within minutes this century)
  const SEASONS = ["spring equinox, when day and night are even", "summer solstice, the longest day of the year",
    "autumn equinox, when day and night are even", "winter solstice, the longest night of the year"];
  const seasonDays = year => {
    const Y = (year - 2000) / 1000;
    return [
      2451623.80984 + 365242.37404 * Y + 0.05169 * Y ** 2 - 0.00411 * Y ** 3 - 0.00057 * Y ** 4,
      2451716.56767 + 365241.62603 * Y + 0.00325 * Y ** 2 + 0.00888 * Y ** 3 - 0.00030 * Y ** 4,
      2451810.21715 + 365242.01767 * Y - 0.11575 * Y ** 2 + 0.00337 * Y ** 3 + 0.00078 * Y ** 4,
      2451900.05952 + 365242.74049 * Y - 0.06223 * Y ** 2 - 0.00823 * Y ** 3 + 0.00032 * Y ** 4,
    ].map(j => new Intl.DateTimeFormat("en-CA", { timeZone: zone }).format(new Date((j - 2440587.5) * 86400000)));
  };
  const minutes = s => { const [d, t] = s.split("T"), [y, mo, da] = d.split("-").map(Number), [h, mi] = t.split(":").map(Number); return Date.UTC(y, mo - 1, da, h, mi) / 60000; };
  // January 1: a small ink firework bursts once beside the clock, once a session
  const firework = icon => {
    try { if (sessionStorage.getItem("new-year")) return; sessionStorage.setItem("new-year", "1"); } catch (e) { return; }
    const f = document.createElementNS(NS, "svg");
    f.setAttribute("class", "lt-firework");
    f.setAttribute("viewBox", "0 0 24 24");
    f.setAttribute("aria-hidden", "true");
    f.innerHTML = [0, 45, 90, 135, 180, 225, 270, 315].map(a => {  // eight rays (no inline styles: the CSP allows none)
      const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
      return `<path d="M${(12 + 3 * c).toFixed(1)} ${(12 + 3 * s).toFixed(1)}L${(12 + 9 * c).toFixed(1)} ${(12 + 9 * s).toFixed(1)}"/>`;
    }).join("") + '<circle cx="12" cy="12" r="1.4"/>';
    const box = document.createElement("span");  // takes no room, so the line doesn't shift
    box.className = "lt-fw-box";
    box.append(f);
    f.addEventListener("animationend", e => { if (e.target === f) box.remove(); });
    icon.before(box);
  };
  const render = () => {
    const now = new Date();
    let time, hour;
    try {
      time = new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" }).format(now);
      hour = +new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", hourCycle: "h23" }).format(now);
    } catch { return false; }
    let day = hour >= 6 && hour < 18, soon = "";
    if (sun) {
      const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now).map(x => [x.type, x.value]));
      const here = minutes(`${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`);
      const rise = minutes(sun.rise), set = minutes(sun.set);
      if (set - rise > 0 && Math.abs(here - rise) < 24 * 60) {
        day = here >= rise && here < set;
        const left = set - here;
        if (day && left <= 60) soon = `, sunset in ${left} min`;
      }
    }
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: zone }).format(now);
    const season = seasonDays(+today.slice(0, 4)).indexOf(today);
    const newYear = today.endsWith("-01-01");
    setClock(time.replace(/\s?([AP]M)$/, (_, m) => " " + m.toLowerCase()));
    rest.data = ` for me in the Bay Area${weather}${soon}${yours(now)}${season >= 0 ? ` · ${SEASONS[season]}` : ""}${newYear ? " · Happy New Year" : ""}`;
    const f = phase(now), moonKey = day ? "sun" : moonPath(Math.round(f * 60) / 60);  // redrawn about every 12 hours, not each minute
    if (moonKey !== shownDay) {
      shownDay = moonKey;
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "lt-icon");
      svg.setAttribute("viewBox", "0 0 20 20");
      svg.setAttribute("aria-hidden", "true");
      const add = (name, attrs) => { const n = document.createElementNS(NS, name); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); svg.appendChild(n); };
      if (day) {
        add("circle", { cx: 10, cy: 10, r: 3.6 });
        const rays = [0, 45, 90, 135, 180, 225, 270, 315].map(a => {
          const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
          return `M${(10 + 6 * c).toFixed(1)},${(10 + 6 * s).toFixed(1)} L${(10 + 8.4 * c).toFixed(1)},${(10 + 8.4 * s).toFixed(1)}`;
        }).join(" ");
        add("path", { d: rays, class: "lt-rays" });
      } else {
        add("title", {});
        svg.lastChild.textContent = phaseName(f);
        add("circle", { cx: 10, cy: 10, r: 7, class: "lt-moon-dark" });
        add("path", { d: moonKey });
      }
      if (cloudy) add("path", { class: "lt-cloud", d: "M6.5,18.5 H16 A3,3 0 0 0 16,12.5 A4.2,4.2 0 0 0 8.2,11.6 A3.5,3.5 0 0 0 6.5,18.5 Z" });
      if (cloudy && wet) [[8.5, 0], [12, 0.35], [15, 0.15], [10.3, 0.6], [13.6, 0.8]].forEach(([x, d]) => {
        add("path", { class: "lt-drop", d: `M${x},19.6 l-0.5,1.6` });
        svg.lastChild.style.setProperty("--d", `${1.2 + d}s`);
      });
      const fw = p.querySelector(".lt-fw-box");  // a firework still bursting stays when the weather redraws the icon
      p.replaceChildren(...(fw ? [fw] : []), svg, clock, rest);
      if (newYear && !still) firework(svg);
    }
    return true;
  };
  if (!render()) return;
  // The hour: a small bell above the clock rocks once, then fades (nothing on the first draw)
  const chime = () => {
    if (still || document.hidden || !/:00 [ap]m$/.test(clock.textContent)) return;
    const box = document.createElement("span");
    box.className = "lt-bell-box";
    box.setAttribute("aria-hidden", "true");
    box.innerHTML = '<svg class="lt-bell" viewBox="0 0 16 16"><path d="M8 3.4V2.2M4.2 11.4V7.6a3.8 3.8 0 0 1 7.6 0v3.8l1.3 1.4H2.9Z"/><circle cx="8" cy="14.2" r="1"/></svg>';
    box.firstChild.addEventListener("animationend", e => { if (e.animationName === "lt-bell-out") box.remove(); });
    clock.after(box);
  };
  const tick = () => { render(); chime(); setTimeout(tick, 60000 - (Date.now() % 60000) + 50); };  // just after each minute turns
  setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
  first.after(p);
  const WORDS = [[0, "clear"], [1, "mostly clear"], [2, "partly cloudy"], [3, "cloudy"], [48, "foggy"], [57, "drizzly"],
    [67, "rainy"], [77, "snowy"], [82, "showery"], [86, "snowy"], [99, "stormy"]];  // WMO weather codes, up to each
  const show = w => {
    if (w.rise && w.set) sun = { rise: w.rise, set: w.set };
    const word = WORDS.find(([top]) => w.code <= top)?.[1];
    if (!(typeof w.temp === "number") || !word || w.code < 0) return;
    weather = `, ${Math.round(w.temp)}°F${celsius ? ` (${Math.round((w.temp - 32) * 5 / 9)}°C)` : ""} and ${word}`;
    cloudy = w.code >= 2;
    wet = (w.code >= 51 && w.code <= 67) || (w.code >= 80 && w.code <= 82) || w.code >= 95;
    if (cloudy) shownDay = null;  // redraw the icon with its cloud
    render();
    if (w.code <= 1) turnSun();
  };
  // A clear sky: the sun turns its rays once, the first time the line is seen (the moon at night doesn't)
  let turned = false;
  const turnSun = () => {
    if (turned || still || !("IntersectionObserver" in window)) return;
    turned = true;
    const io = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return;
      io.disconnect();
      p.querySelector(".lt-rays")?.classList.add("lt-turn");
    }, { threshold: 1 });
    io.observe(p);
  };
  try {
    const kept = JSON.parse(sessionStorage.getItem("bay-weather") || "null");
    if (kept && kept.set && Date.now() - kept.t < 30 * 60000) return show(kept);
  } catch (e) { /* private mode: ask */ }
  fetch("https://api.open-meteo.com/v1/forecast?latitude=37.77&longitude=-122.42&current=temperature_2m,weather_code&daily=sunrise,sunset&timezone=America%2FLos_Angeles&forecast_days=1&temperature_unit=fahrenheit")
    .then(r => r.ok ? r.json() : null)
    .then(d => {
      const w = { t: Date.now(), temp: d?.current?.temperature_2m, code: d?.current?.weather_code, rise: d?.daily?.sunrise?.[0], set: d?.daily?.sunset?.[0] };
      if (typeof w.temp !== "number" || typeof w.code !== "number") return;
      try { sessionStorage.setItem("bay-weather", JSON.stringify(w)); } catch (e) { /* none */ }
      show(w);
    })
    .catch(() => {});
})();
