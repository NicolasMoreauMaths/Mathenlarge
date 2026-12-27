// BD Lab ! hors connexion. Le jeu et ses objets sont rangés tout de suite ; décors et personnages suivent en arrière-plan.
const CODE = "labo-bd-code-__VERSION__", PICTURES = "labo-bd-images-__IMAGES__";
const FIRST = ["./", "./index.html", "./manifest.webmanifest", ...__PREMIERES__], REST = __SUITE__;

self.addEventListener("install", (event) => {
  event.waitUntil(Promise.all([caches.open(CODE).then((c) => c.addAll(FIRST.slice(0, 3))), caches.open(PICTURES).then((c) => c.addAll(FIRST.slice(3)))]).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("labo-bd-") && k !== CODE && k !== PICTURES).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Quelques images à la fois, pour laisser la connexion à l'élève.
self.addEventListener("message", (event) => {
  if (event.data !== "tout") return;
  event.waitUntil((async () => {
    const cache = await caches.open(PICTURES), todo = [...REST];
    const work = async () => { for (let f = todo.shift(); f; f = todo.shift()) { try { if (!(await cache.match(f))) await cache.add(f); } catch { /* on réessaiera à la prochaine visite */ } } };
    await Promise.all([work(), work(), work()]);
  })());
});
self.addEventListener("fetch", (event) => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.includes("/images/")) { // Images : le cache d'abord, elles changent de cache quand elles changent.
    event.respondWith(caches.open(PICTURES).then(async (c) => { const hit = await c.match(req, { ignoreSearch: true }); if (hit) return hit; const res = await fetch(req); if (res.status === 200) void c.put(req, res.clone()); return res; }));
    return;
  }
  // Le reste : le réseau d'abord, pour recevoir les mises à jour.
  event.respondWith(fetch(req).then((res) => { if (res.status === 200) { const copy = res.clone(); caches.open(CODE).then((c) => c.put(req, copy)).catch(() => {}); } return res; })
    .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === "navigate" ? caches.match("./index.html") : Response.error()))));
});
