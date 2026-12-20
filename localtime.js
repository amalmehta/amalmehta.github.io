// Every page's footer: under the contact line, what time it is for me ("3:12 pm for me in the Bay Area"), with a
// small ink sun by day or a moon by night. It changes quietly as each minute turns, and the sun gives way to the
// moon at the Bay Area's real sunset (and back at sunrise), without any motion; in the last hour before sunset the
// line says so ("sunset in 20 min"). Until the sunrise and sunset arrive, or if they don't, day is 6 am to 6 pm.
// After the time, the weather there now ("58° and foggy"), from Open-Meteo's free forecast API (no key, no cookies;
// nothing about the visitor is sent). Kept for this tab's session (sessionStorage "bay-weather") for half an hour.
// If it doesn't answer, the line is just the time. When it's cloudy, foggy or wet there, a small cloud drifts in
// once over the sun or moon.
// Without JavaScript the footer reads as before.
(() => {
  const first = document.querySelector(".footer p");
  if (!first || !window.Intl) return;
  const zone = "America/Los_Angeles";
  const NS = "http://www.w3.org/2000/svg";
  const p = document.createElement("p");
  p.className = "footer-time";
  let shownDay = null, weather = "", cloudy = false, sun = null;  // sun: today's { rise, set }, local "2026-12-20T07:21"
  const minutes = s => { const [d, t] = s.split("T"), [y, mo, da] = d.split("-").map(Number), [h, mi] = t.split(":").map(Number); return Date.UTC(y, mo - 1, da, h, mi) / 60000; };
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
    const label = `${time.replace(/\s?([AP]M)$/, (_, m) => " " + m.toLowerCase())} for me in the Bay Area${weather}${soon}`;
    if (day !== shownDay) {
      shownDay = day;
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
        add("path", { d: "M13.6,3.4 A7,7 0 1 0 16.8,13.2 A5.6,5.6 0 1 1 13.6,3.4 Z" });
      }
      if (cloudy) add("path", { class: "lt-cloud", d: "M6.5,18.5 H16 A3,3 0 0 0 16,12.5 A4.2,4.2 0 0 0 8.2,11.6 A3.5,3.5 0 0 0 6.5,18.5 Z" });
      p.replaceChildren(svg, label);
    } else {
      p.lastChild.textContent = label;
    }
    return true;
  };
  if (!render()) return;
  const tick = () => { render(); setTimeout(tick, 60000 - (Date.now() % 60000) + 50); };  // just after each minute turns
  setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
  first.after(p);
  const WORDS = [[0, "clear"], [1, "mostly clear"], [2, "partly cloudy"], [3, "cloudy"], [48, "foggy"], [57, "drizzly"],
    [67, "rainy"], [77, "snowy"], [82, "showery"], [86, "snowy"], [99, "stormy"]];  // WMO weather codes, up to each
  const show = w => {
    if (w.rise && w.set) sun = { rise: w.rise, set: w.set };
    const word = WORDS.find(([top]) => w.code <= top)?.[1];
    if (!(typeof w.temp === "number") || !word || w.code < 0) return;
    weather = `, ${Math.round(w.temp)}°F and ${word}`;
    cloudy = w.code >= 2;
    if (cloudy) shownDay = null;  // redraw the icon with its cloud
    render();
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
