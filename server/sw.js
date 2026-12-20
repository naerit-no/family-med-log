// Cache only the static offline fallback. Authenticated pages, photos and API responses never enter Cache Storage.
const cache = "family-fallback-2";
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const r = await fetch("/offline.html", {
        cache: "no-store",
        redirect: "error",
      });
      if (!r.ok || !(await r.clone().text()).includes("family-offline-v2"))
        throw new Error("Unavailable");
      await (await caches.open(cache)).put("/offline.html", r);
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (
    event.request.mode === "navigate" &&
    url.origin === location.origin &&
    url.pathname === "/"
  ) {
    event.respondWith(
      fetch(event.request).catch(
        async () => (await caches.match("/offline.html")) || Response.error(),
      ),
    );
  }
});
