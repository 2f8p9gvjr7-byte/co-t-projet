// Coût Projet — service worker
// À chaque modification de l'appli, augmenter VERSION (et APP_VERSION dans index.html)
const VERSION = "1.2.1";
const CACHE = "cout-projet-v" + VERSION;
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("cout-projet-v") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", e => { if (e.data === "SKIP_WAITING") self.skipWaiting(); });

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // Cache d'abord : l'appli s'ouvre instantanément, même sans réseau.
  // Les nouvelles versions arrivent par la mise à jour du service worker (bannière « Mettre à jour »).
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit =>
      hit || fetch(req).catch(() => req.mode === "navigate" ? caches.match("./index.html") : Response.error())
    )
  );
});
