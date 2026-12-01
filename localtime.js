// Every page's footer: under the contact line, what time it is for me ("3:12 pm for me in the Bay Area"), with a
// small ink sun by day (6 am to 6 pm Pacific) or a moon by night. Set once when the page loads; it doesn't tick.
// Without JavaScript the footer reads as before.
(() => {
  const first = document.querySelector(".footer p");
  if (!first || !window.Intl) return;
  const now = new Date();
  const zone = "America/Los_Angeles";
  let time, hour;
  try {
    time = new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" }).format(now);
    hour = +new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", hourCycle: "h23" }).format(now);
  } catch { return; }
  const day = hour >= 6 && hour < 18;
  const NS = "http://www.w3.org/2000/svg";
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
  const p = document.createElement("p");
  p.className = "footer-time";
  p.append(svg, `${time.replace(/\s?([AP]M)$/, (_, m) => " " + m.toLowerCase())} for me in the Bay Area`);
  first.after(p);
})();
