// Colophon, under More: what time it is for me ("3:12 pm for me in the Bay Area"), kept to the minute. After it, the
// weather there now ("58°F and foggy"), from Open-Meteo's free forecast API (no key, no cookies; nothing about the
// visitor is sent), kept for this tab's session (sessionStorage "bay-weather") for half an hour. If it doesn't
// answer, the line is just the time. Visitors whose browser region uses Celsius see both ("52°F (11°C)"), and a
// visitor in another time zone sees their own time too ("10:25 pm for you", with "tomorrow" or "yesterday" when
// their date differs). Without JavaScript the page reads as before.
(() => {
  const first = document.querySelector(".col-more");
  if (!first || !window.Intl) return;
  const zone = "America/Los_Angeles";
  const FAHRENHEIT = ["US", "LR", "MM", "BS", "BZ", "KY", "PW", "FM", "MH", "PR", "GU", "VI", "AS", "MP", "UM"];
  let region = "US", theirs = zone, weather = "";
  try { region = new Intl.Locale(navigator.language || "en-US").maximize().region || "US"; } catch (e) { /* keep US */ }
  try { theirs = Intl.DateTimeFormat().resolvedOptions().timeZone || zone; } catch (e) { /* same as mine */ }
  const clock = (z, now) => new Intl.DateTimeFormat("en-US", { timeZone: z, hour: "numeric", minute: "2-digit" }).format(now)
    .replace(/\s?([AP]M)$/, (_, m) => " " + m.toLowerCase());
  const date = (z, now) => Date.parse(new Intl.DateTimeFormat("en-CA", { timeZone: z }).format(now));
  const p = document.createElement("p");
  p.className = "footer-time";
  const render = () => {
    const now = new Date(), mine = clock(zone, now), them = clock(theirs, now), gap = date(theirs, now) - date(zone, now);
    const yours = mine === them ? "" : ` · ${them}${gap > 0 ? " tomorrow" : gap < 0 ? " yesterday" : ""} for you`;
    p.textContent = `${mine} for me in the Bay Area${weather}${yours}`;
  };
  try { render(); } catch (e) { return; }
  const next = () => setTimeout(() => { render(); next(); }, 60000 - (Date.now() % 60000) + 50);  // just after each minute turns
  next();
  first.after(p);

  const WORDS = [[0, "clear"], [1, "mostly clear"], [2, "partly cloudy"], [3, "cloudy"], [48, "foggy"], [57, "drizzly"],
    [67, "rainy"], [77, "snowy"], [82, "showery"], [86, "snowy"], [99, "stormy"]];  // WMO weather codes, up to each
  const show = w => {
    const word = w.code >= 0 && WORDS.find(([top]) => w.code <= top)?.[1];
    if (typeof w.temp !== "number" || !word) return;
    const c = FAHRENHEIT.includes(region) ? "" : ` (${Math.round((w.temp - 32) * 5 / 9)}°C)`;
    weather = `, ${Math.round(w.temp)}°F${c} and ${word}`;
    render();
  };
  try {
    const kept = JSON.parse(sessionStorage.getItem("bay-weather") || "null");
    if (kept && Date.now() - kept.t < 30 * 60000) return show(kept);
  } catch (e) { /* private mode: ask */ }
  fetch("https://api.open-meteo.com/v1/forecast?latitude=37.77&longitude=-122.42&current=temperature_2m,weather_code&temperature_unit=fahrenheit")
    .then(r => r.ok ? r.json() : null)
    .then(d => {
      const w = { t: Date.now(), temp: d?.current?.temperature_2m, code: d?.current?.weather_code };
      if (typeof w.temp !== "number" || typeof w.code !== "number") return;
      try { sessionStorage.setItem("bay-weather", JSON.stringify(w)); } catch (e) { /* none */ }
      show(w);
    })
    .catch(() => {});
})();
