// Service worker d'Espresso & Équations : garde le jeu et ses images pour jouer sans connexion. Portée limitée à ce dossier.
const CACHE = "espresso-et-equations-__VERSION__";
const FILES = __FILES__;
const MUSIC = "espresso-radio-1";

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
// La radio : la première écoute garde le morceau entier (dans un cache à part, qui survit aux mises à jour), les suivantes n'utilisent plus le réseau.
async function music(req) {
  const cache = await caches.open(MUSIC), url = req.url.split("?")[0]; let res = await cache.match(url);
  if (!res) {
    res = await fetch(url); if (res.status !== 200) return res;
    await cache.put(url, res.clone()).catch(() => {});
  }
  // Le lecteur demande souvent un morceau de fichier (Range) : on le lui découpe.
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get("range") || ""); if (!range) return res;
  const data = await res.arrayBuffer(), start = Number(range[1]), end = range[2] ? Math.min(Number(range[2]), data.byteLength - 1) : data.byteLength - 1;
  if (start >= data.byteLength) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${data.byteLength}` } });
  return new Response(data.slice(start, end + 1), { status: 206, headers: { "Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Content-Length": String(end - start + 1), "Content-Range": `bytes ${start}-${end}/${data.byteLength}` } });
}
// La page : réseau d'abord, pour recevoir les mises à jour. Les images : cache d'abord, elles changent avec la version.
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  if (/\/sons\/radio\//.test(req.url)) return event.respondWith(music(req));
  const image = /\/(images|sons)\//.test(req.url), cached = () => caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true }));
  const network = () => fetch(req).then((res) => {
    if (res.status === 200) { const copy = res.clone(); caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {}); }
    return res;
  });
  event.respondWith(image ? cached().then((hit) => hit || network())
    : network().catch(() => cached().then((hit) => hit || (req.mode === "navigate" ? caches.open(CACHE).then((c) => c.match("./index.html")) : Response.error()))));
});
