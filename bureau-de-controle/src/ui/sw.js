// Service worker de Bureau de Contrôle des Maths : met le jeu en cache pour jouer hors
// connexion. Portée limitée au dossier du jeu (chemins relatifs).
const CACHE = "bureau-de-controle-__VERSION__";
// Images et sons : gardés d'une version à l'autre, au fil de la partie.
const ASSETS = "bureau-de-controle-images";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("bureau-de-controle-") && k !== CACHE && k !== ASSETS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Réseau d'abord (pour recevoir les mises à jour), cache en secours hors connexion.
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        // 200 seulement : une réponse partielle ne se met pas en cache
        if (res.status === 200) { const copy = res.clone(); caches.open(/\/(images|sons)\//.test(req.url) ? ASSETS : CACHE).then((cache) => cache.put(req, copy)).catch(() => {}); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === "navigate" ? caches.match("./index.html") : Response.error()))),
  );
});
