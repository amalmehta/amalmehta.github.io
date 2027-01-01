// Read offline: pages someone has opened still open with no signal.
// Online, every request goes to the network first, so the site is always fresh; a copy of each answer is kept in
// this browser, and used only when the network can't be reached. Registered by kindly.js. Videos are left out.
const PAGES = "pages-v1", FILES = "files-v1", MAX_PAGES = 60;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (![PAGES, FILES].includes(name)) await caches.delete(name);
  await self.clients.claim();
})()));

const trim = async () => {  // keep the most recent pages
  const cache = await caches.open(PAGES), keys = await cache.keys();
  for (const req of keys.slice(0, Math.max(0, keys.length - MAX_PAGES))) await cache.delete(req);
};

const OFFLINE = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Offline · Amal Mehta</title><body style="font: 18px/1.6 Georgia, serif; max-width: 34rem; margin: 18vh auto; padding: 0 1.2rem; color: #2b2520; background: #f8f3ea">
<p>You’re offline, and this page wasn’t opened here before, so there’s no copy of it yet.</p>
<p>Pages you’ve already read still open. <a href="./" style="color: #8a4b2c">Back to the profile</a></p>`;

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
