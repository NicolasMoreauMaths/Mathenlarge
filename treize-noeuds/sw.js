// Service worker de Treize nœuds : met le jeu en cache pour jouer hors
// connexion. Portée limitée au dossier du jeu (chemins relatifs).
const CACHE = "treize-noeuds-0518f3a308";
const FILES = ["./","./index.html","./manifest.webmanifest","./public/images/cadre-or.png","./public/images/cadre.png","./public/images/crete-arche.png","./public/images/crete-ciel.png","./public/images/crete-monts.png","./public/images/grotte-fond.png","./public/images/grotte-piliers.png","./public/images/neige-ciel.png","./public/images/neige-foret.png","./public/images/neige-monts.png","./public/images/neige-pic.png","./public/images/planche-bois.png","./public/images/planche.png","./public/images/titre-bg.png","./public/images/titre-foreground-trees.png","./public/images/titre-montain-far.png","./public/images/titre-mountains.png","./public/images/titre-trees.png","./public/images/val-ciel.png","./public/images/val-foret.png","./public/images/val-monts.png","./public/polices/sigma-pixel.woff2","./public/icones/icon-192.png","./public/icones/icon-512.png","./public/icones/maskable-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("treize-noeuds-") && k !== CACHE).map((k) => caches.delete(k))))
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
        if (res.status === 200) { const copy = res.clone(); caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {}); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === "navigate" ? caches.match("./index.html") : Response.error()))),
  );
});
