// Read offline: pages someone has opened, and everything on their Read later list, still open with no signal.
// Online, every request goes to the network first, so the site is always fresh; a copy of each answer is kept in
// this browser, and used only when the network can't be reached. Registered by kindly.js. Videos are left out;
// a page on the Read later list also keeps its pictures.
const PAGES = "pages-v1", FILES = "files-v1", KEPT = "kept-v1", MAX_PAGES = 60;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (![PAGES, FILES, KEPT].includes(name)) await caches.delete(name);
  await self.clients.claim();
})()));

const trim = async () => {  // keep the most recent pages; Read later ones live in their own cache and stay
  const cache = await caches.open(PAGES), keys = await cache.keys();
  for (const req of keys.slice(0, Math.max(0, keys.length - MAX_PAGES))) await cache.delete(req);
};

const OFFLINE = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Offline · Amal Mehta</title><body style="font: 18px/1.6 Georgia, serif; max-width: 34rem; margin: 18vh auto; padding: 0 1.2rem; color: #2b2520; background: #f8f3ea">
<p>You’re offline, and this page wasn’t opened here before, so there’s no copy of it yet.</p>
<p>Pages you’ve already read, and anything saved to read later, still open. <a href="./" style="color: #8a4b2c">Back to the profile</a></p>`;

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || req.headers.has("range") || /\.(mp4|webm)$/i.test(url.pathname)) return;
  const page = req.mode === "navigate";
  e.respondWith((async () => {
    try {
      const res = await fetch(req);
      if (res.ok && res.type === "basic") {
        const copy = res.clone(), key = page ? url.origin + url.pathname : req;
        e.waitUntil(caches.open(page ? PAGES : FILES).then(c => c.put(key, copy)).then(() => page && trim()));
      }
      return res;
    } catch (err) {
      const key = page ? url.origin + url.pathname : req;
      const hit = (await caches.match(key, { ignoreSearch: page })) || (page && url.pathname.endsWith("/") && await caches.match(url.origin + url.pathname + "index.html"));
      if (hit) return hit;
      if (page) return new Response(OFFLINE, { headers: { "Content-Type": "text/html; charset=utf-8" } });
      throw err;
    }
  })());
});

// kindly.js sends the Read later list; those pages are kept until they're removed from it.
self.addEventListener("message", e => {
  const urls = e.data && Array.isArray(e.data.keep) ? e.data.keep.map(u => new URL(u, location.href)).filter(u => u.origin === location.origin) : null;
  if (!urls) return;
  e.waitUntil((async () => {
    const kept = await caches.open(KEPT), want = new Set(urls.map(u => u.origin + u.pathname));
    for (const req of await kept.keys()) if (!want.has(req.url)) await kept.delete(req);
    const pages = await caches.open(PAGES);
    for (const u of want) {
      if (await kept.match(u)) continue;
      const res = (await pages.match(u)) || await fetch(u).catch(() => null);
      if (!res || !res.ok) continue;
      await kept.put(u, res.clone());
      // and its pictures, so a saved page reads whole offline, not only the ones scrolled past before
      const html = await res.text(), files = await caches.open(FILES), seen = new Set();
      for (const m of html.matchAll(/\s(?:src|srcset|poster)="([^"]+)"/g)) {
        for (const part of m[1].split(",")) {
          const f = new URL(part.trim().split(/\s+/)[0], u);
          if (f.origin !== location.origin || /\.(mp4|webm|pdf)$/i.test(f.pathname) || !/\.(avif|webp|jpe?g|png|svg|gif)$/i.test(f.pathname)) continue;
          seen.add(f.href);
        }
      }
      for (const f of [...seen].slice(0, 40)) if (!(await files.match(f))) await files.add(f).catch(() => {});
    }
    for (const c of await self.clients.matchAll()) c.postMessage({ kept: true });  // the footer list can say "ready offline"
  })());
});
