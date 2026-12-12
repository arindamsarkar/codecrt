/* Offline shell for Codecrt: one page, cached on install, network-first so updates land. */
const SHELL = new URL("./", self.registration.scope).href;
const CACHE_PREFIX = "codecrt:" + SHELL + ":";
const CACHE = CACHE_PREFIX + "v1";

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(SHELL, { cache: "reload" });
      if (res && res.ok) {
        await cache.put(SHELL, res.clone());
        await cache.put(new URL("index.html", SHELL).href, res.clone());
      }
    } catch (e) {}
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (req.mode === "navigate") {
      try {
        const res = await fetch(req, { cache: "no-store" });
        if (res && res.ok) {
          await cache.put(SHELL, res.clone());
          await cache.put(new URL("index.html", SHELL).href, res.clone());
          return res;
        }
      } catch (e) {}
      return (await cache.match(SHELL)) || Response.error();
    }
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok) await cache.put(req, res.clone());
      return res;
    } catch (e) {
      return Response.error();
    }
  })());
});
