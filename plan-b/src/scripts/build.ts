// Construit plan-b/index.html (code et styles compris ; modèles, sons, images et polices restent à côté).
//   npm run build     construit la page
//   npm run dev       construit, puis sert le site sur http://localhost:4181/plan-b/
//   … --essai         version de vérification dans .tmp/, qui expose le jeu dans window.__jeu
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
const SRC = join(dirname(fileURLToPath(import.meta.url)), ".."), JEU = join(SRC, ".."), SITE = join(JEU, ".."), essai = process.argv.includes("--essai"), sert = process.argv.includes("--serve");
const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json", ".webmanifest": "application/manifest+json", ".ico": "image/x-icon", ".glb": "model/gltf-binary", ".mp3": "audio/mpeg" };
const commun = { bundle: true, minify: true, write: false, legalComments: "none", logLevel: "warning", charset: "utf8" } as const;
const [js, css] = await Promise.all([build({ ...commun, entryPoints: [join(SRC, "jeu.ts")], format: "iife", target: "es2022", define: { __ESSAI__: String(essai), __RES__: JSON.stringify(essai ? "../" : "") } }), build({ ...commun, entryPoints: [join(SRC, "styles.css")], external: ["polices/*", "images/*"], target: ["chrome107", "firefox104", "safari16"] })]);
let page = readFileSync(join(SRC, "page.html"), "utf8").replace("<!DOCTYPE html>", "<!DOCTYPE html>\n<!-- Page construite : ne pas la modifier ici. Les sources sont dans plan-b/src (voir LISEZMOI.md). -->").replace("/*__CSS__*/", () => css.outputFiles[0]!.text);
if (essai) page = page.replaceAll('"../', '"../../').replaceAll('"polices/', '"../polices/').replaceAll('"images/', '"../images/').replaceAll('"modeles/', '"../modeles/').replaceAll("url(polices/", "url(../polices/").replaceAll("url(images/", "url(../images/").replaceAll('"manifest', '"../manifest');
page = page.replace("/*__JS__*/", () => js.outputFiles[0]!.text.replace(/<\/script/gi, "<\\/script"));
const ou = essai ? join(JEU, ".tmp", "index.html") : join(JEU, "index.html"); mkdirSync(dirname(ou), { recursive: true }); writeFileSync(ou, page); console.log(`✓ ${ou.slice(SITE.length + 1)} construit (${Math.round(Buffer.byteLength(page) / 1024)} Ko)`);
if (sert) {
  const port = Number(process.env["PORT"] ?? 4181);
  createServer((req, res) => {
    let f = normalize(join(SITE, decodeURIComponent((req.url ?? "/").split("?")[0]!))); if (f.endsWith(sep)) f += "index.html"; if (!f.startsWith(SITE + sep)) { res.writeHead(403).end(); return; }
    try { const d = readFileSync(f), m = /bytes=(\d+)-(\d*)/.exec(req.headers.range ?? ""); if (m) { const a = Number(m[1]), b = m[2] ? Number(m[2]) : d.length - 1; res.writeHead(206, { "content-type": TYPES[extname(f)] ?? "application/octet-stream", "content-range": `bytes ${a}-${b}/${d.length}`, "accept-ranges": "bytes" }).end(d.subarray(a, b + 1)); return; } res.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream", "cache-control": "no-store" }).end(d); } catch { res.writeHead(404).end(); }
  }).listen(port, "127.0.0.1", () => console.log(`→ http://localhost:${port}/plan-b/${essai ? ".tmp/" : ""}  (Ctrl+C pour arrêter)`));
}
