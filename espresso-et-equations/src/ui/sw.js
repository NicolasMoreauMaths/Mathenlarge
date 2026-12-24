// Service worker d'Espresso & Équations : garde le jeu et ses images pour jouer sans connexion. Portée limitée à ce dossier.
const CACHE = "espresso-et-equations-__VERSION__";
const FILES = __FILES__;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("espresso-et-equations-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
// La page : réseau d'abord, pour recevoir les mises à jour. Les images : cache d'abord, elles changent avec la version.
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  const image = /\/images\//.test(req.url), cached = () => caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true }));
  const network = () => fetch(req).then((res) => {
    if (res.status === 200) { const copy = res.clone(); caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {}); }
    return res;
  });
  event.respondWith(image ? cached().then((hit) => hit || network())
    : network().catch(() => cached().then((hit) => hit || (req.mode === "navigate" ? caches.open(CACHE).then((c) => c.match("./index.html")) : Response.error()))));
});
