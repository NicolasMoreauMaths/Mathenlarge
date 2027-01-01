// Service worker de Press'Maths : met le jeu en cache pour jouer hors
// connexion. Portée limitée au dossier du jeu (chemins relatifs).
const CACHE = "calculware-6ef296c23e";
const PAGES = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./styles/apercu-cahier.webp", "./styles/apercu-original.webp", "./styles/apercu-serigraphie.webp", "./styles/apercu-papier.webp", "./styles/apercu-neon.webp", "./styles/apercu-pixel.webp"];
// Les gros fichiers : leur adresse porte leur empreinte, ils ne changent donc jamais. Le style de départ est gardé d'office,
// les autres le sont quand l'élève les choisit. Ce cache traverse les mises à jour : seul ce qui a changé se retélécharge.
const GARDE = "calculware-styles";
const DEPART = ["./styles/questions.js?v=f5dda32b5f","./styles/cahier.dessins.js?v=2310c435b1","./styles/cahier.js?v=fec0fb9a32"];
const FICHIERS = ["./styles/questions.js?v=f5dda32b5f","./styles/cahier.dessins.js?v=2310c435b1","./styles/cahier.js?v=fec0fb9a32","./styles/original.dessins.js?v=838416ff59","./styles/original.js?v=8764280285","./styles/serigraphie.dessins.js?v=172ff94ca4","./styles/serigraphie.js?v=16507a452e","./styles/papier.dessins.js?v=c18d3ced4c","./styles/papier.js?v=85989b02ea","./styles/neon.dessins.js?v=678f6d26cb","./styles/neon.js?v=64db45757f","./styles/pixel.dessins.js?v=1a9782ba46","./styles/pixel.js?v=e991c04eac"];
const adresses = new Set(FICHIERS.map((f) => new URL(f, self.location.href).href));

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const garde = await caches.open(GARDE);
    await Promise.all([
      caches.open(CACHE).then((cache) => cache.addAll(PAGES)),
      ...DEPART.map(async (f) => { if (!(await garde.match(f))) await garde.add(f); }),
    ]);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("calculware-") && k !== CACHE && k !== GARDE) await caches.delete(k);
    const garde = await caches.open(GARDE);
    for (const req of await garde.keys()) if (!adresses.has(req.url)) await garde.delete(req);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.searchParams.has("v") && url.pathname.includes("/styles/")) {
    event.respondWith((async () => {
      const garde = await caches.open(GARDE), deja = await garde.match(req);
      if (deja) return deja;
      const res = await fetch(req);
      if (res.status === 200) event.waitUntil(garde.put(req, res.clone()).catch(() => {}));
      return res;
    })());
    return;
  }
  // Réseau d'abord (pour recevoir les mises à jour), cache en secours hors connexion.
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
