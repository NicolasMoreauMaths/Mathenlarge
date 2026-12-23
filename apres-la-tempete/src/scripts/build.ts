// Construit le jeu : apres-la-tempete/index.html (code et styles compris ; les photos restent dans images/, les voix dans sons/).
//   npm run build            construit la page
//   npm run dev              construit, puis sert le site sur http://localhost:4176/apres-la-tempete/
//   … --autonome           un seul fichier dans .tmp/, images et polices comprises : s'ouvre d'un double-clic, sans serveur
//   … --essai                version de vérification dans .tmp/, qui expose le jeu dans window.__jeu
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const SRC = join(dirname(fileURLToPath(import.meta.url)), ".."), JEU = join(SRC, ".."), SITE = join(JEU, "..");
const essai = process.argv.includes("--essai"), sert = process.argv.includes("--serve"), autonome = process.argv.includes("--autonome");
const donnee = (f: string, type: string) => `data:${type};base64,${readFileSync(f).toString("base64")}`;

/** Tout dans un seul fichier : photos, polices, et liens vers le site publié. */
function embarquer(page: string): string {
  const images: Record<string, string> = {}; for (const f of readdirSync(join(JEU, "images"))) images[f.replace(/\.\w+$/, "")] = donnee(join(JEU, "images", f), f.endsWith(".bin") ? "application/octet-stream" : "image/webp");
  images.voix = donnee(join(JEU, "sons", "voix.mp3"), "audio/mpeg");
  const dossier = join(SITE, "polices", "google");
  return page.replace(/<link rel="stylesheet" href="\.\.\/polices\/google\/([^"]+)">/, (_, f: string) => `<style>${readFileSync(join(dossier, f), "utf8").replace(/url\((["']?)([^)"']+\.woff2)\1\)/g, (_m, _g, u: string) => `url(${donnee(join(dossier, u), "font/woff2")})`)}</style>`)
    .replaceAll(/url\("?images\/accueil\.webp"?\)/g, () => `url(${images.accueil})`).replace("<script>", () => `<script>window.__IMG=${JSON.stringify(images)}</script>\n<script>`)
    .replace(/<link rel="icon"[^>]*>\n/, "").replaceAll('"../', '"https://mathenlarge.fr/');
}

async function construire(): Promise<void> {
  const commun = { bundle: true, minify: true, write: false, legalComments: "none", logLevel: "warning", charset: "utf8" } as const;
  const [js, css] = await Promise.all([
    build({ ...commun, entryPoints: [join(SRC, "jeu.ts")], format: "iife", target: "es2022", define: { __ESSAI__: String(essai), __IMAGES__: JSON.stringify(essai ? "../images/" : "images/") } }),
    build({ ...commun, entryPoints: [join(SRC, "styles.css")], external: ["images/*"], target: ["chrome107", "firefox104", "safari16"] }),
  ]);
  const styles = essai ? css.outputFiles[0]!.text.replaceAll("images/accueil", "../images/accueil") : css.outputFiles[0]!.text;
  const page = readFileSync(join(SRC, "page.html"), "utf8")
    .replace("<!DOCTYPE html>", "<!DOCTYPE html>\n<!-- Page construite : ne pas la modifier ici. Les sources sont dans apres-la-tempete/src (voir LISEZMOI.md). -->")
    .replace("/*__CSS__*/", () => styles).replaceAll("\"../", essai ? "\"../../" : "\"../").replace("/*__JS__*/", () => js.outputFiles[0]!.text.replace(/<\/script/gi, "<\\/script"));
  const ou = autonome ? join(JEU, ".tmp", "phare-a-tester.html") : essai ? join(JEU, ".tmp", "index.html") : join(JEU, "index.html");
  mkdirSync(dirname(ou), { recursive: true }); const sortie = autonome ? embarquer(page) : page; writeFileSync(ou, sortie);
  console.log(`✓ ${ou.slice(SITE.length + 1)} construit (${Math.round(Buffer.byteLength(sortie) / 1024)} Ko)`);
}

const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".bin": "application/octet-stream", ".mp3": "audio/mpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json", ".ico": "image/x-icon" };
await construire();
if (sert) {
  const port = Number(process.env.PORT ?? 4176);
  createServer((req, res) => {
    let f = normalize(join(SITE, decodeURIComponent((req.url ?? "/").split("?")[0]!))); if (f.endsWith(sep)) f += "index.html";
    if (!f.startsWith(SITE + sep)) { res.writeHead(403).end(); return; }
    try { const d = readFileSync(f); res.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream", "cache-control": "no-store" }).end(d); } catch { res.writeHead(404).end(); }
  }).listen(port, "127.0.0.1", () => console.log(`→ http://localhost:${port}/apres-la-tempete/${essai ? ".tmp/" : ""}  (Ctrl+C pour arrêter)`));
}
