const version = "family-device-__BUILD__";
const assets = [
  "/",
  "/index.html",
  "/style.css",
  "/journal.js",
  "/favicon.svg",
  "/icon-192.png",
  "/icon-512.png",
  "/manifest.webmanifest",
];
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches
      .open(version)
      .then((c) => c.addAll(assets))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith("family-device-") && name !== version)
          await caches.delete(name);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (
    event.request.method === "GET" &&
    url.origin === location.origin &&
    assets.includes(url.pathname)
  )
    event.respondWith(
      caches
        .open(version)
        .then((c) => c.match(url.pathname))
        .then((r) => r || fetch(event.request)),
    );
});
