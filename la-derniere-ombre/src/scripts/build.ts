// Construit le jeu : la-derniere-ombre/index.html (code et styles compris ; modèles et sons restent à côté).
//   npm run build            construit la page
//   npm run dev              construit, puis sert le site sur http://localhost:4178/la-derniere-ombre/
//   … --autonome           un seul fichier dans .tmp/, modèles, sons et polices compris : s'ouvre d'un double-clic, sans serveur
//   … --essai                version de vérification dans .tmp/, qui expose le jeu dans window.__jeu
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const SRC = join(dirname(fileURLToPath(import.meta.url)), ".."), JEU = join(SRC, ".."), SITE = join(JEU, "..");
const essai = process.argv.includes("--essai"), sert = process.argv.includes("--serve"), autonome = process.argv.includes("--autonome");
const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json", ".ico": "image/x-icon", ".glb": "model/gltf-binary", ".mp3": "audio/mpeg" };
const donnee = (f: string) => `data:${TYPES[extname(f)]!.split(";")[0]};base64,${readFileSync(f).toString("base64")}`;

/** Tout dans un seul fichier : modèles, sons, images, polices, et liens vers le site publié. */
function embarquer(page: string): string {
  const res: Record<string, string> = {}; for (const d of ["modeles", "sons"]) for (const f of readdirSync(join(JEU, d))) res[`${d}/${f}`] = donnee(join(JEU, d, f));
  const dossier = join(SITE, "polices", "google");
  return page.replace(/<link rel="stylesheet" href="\.\.\/polices\/google\/([^"]+)">/, (_, f: string) => `<style>${readFileSync(join(dossier, f), "utf8").replace(/url\((["']?)([^)"']+\.woff2)\1\)/g, (_m, _g, u: string) => `url(${donnee(join(dossier, u))})`)}</style>`)
    .replaceAll(/url\("?images\/([^")]+)"?\)/g, (_, f: string) => `url(${donnee(join(JEU, "images", f))})`).replace("<script>", () => `<script>window.__RES=${JSON.stringify(res)}</script>\n<script>`)
    .replace("</title>", '</title>\n<meta name="claude:search" content="La dernière ombre : jeu à frissons en 3D, dans un style de jeu en blocs, où un élève enfermé dans son collège la nuit cherche la sortie avec une lampe et des ombres. Trois énigmes sur le théorème de Thalès, niveau 3e (triangles emboîtés et configuration papillon), et un parcours de sauts.">')
    .replace(/<link rel="icon"[^>]*>\n/, "").replaceAll('"../', '"https://mathenlarge.fr/');
}
async function construire(): Promise<void> {
  const commun = { bundle: true, minify: true, write: false, legalComments: "none", logLevel: "warning", charset: "utf8" } as const;
  const [js, css] = await Promise.all([
    build({ ...commun, entryPoints: [join(SRC, "jeu.ts")], format: "iife", target: "es2022", define: { __ESSAI__: String(essai), __RES__: JSON.stringify(essai ? "../" : "") } }),
    build({ ...commun, entryPoints: [join(SRC, "styles.css")], external: ["images/*"], target: ["chrome107", "firefox104", "safari16"] }),
  ]);
  const styles = essai ? css.outputFiles[0]!.text.replaceAll("images/", "../images/") : css.outputFiles[0]!.text;
  const page = readFileSync(join(SRC, "page.html"), "utf8")
    .replace("<!DOCTYPE html>", "<!DOCTYPE html>\n<!-- Page construite : ne pas la modifier ici. Les sources sont dans la-derniere-ombre/src (voir LISEZMOI.md). -->")
    .replace("/*__CSS__*/", () => styles).replaceAll("\"../", essai ? "\"../../" : "\"../").replace("/*__JS__*/", () => js.outputFiles[0]!.text.replace(/<\/script/gi, "<\\/script"));
  const ou = autonome ? join(JEU, ".tmp", "la-derniere-ombre.html") : essai ? join(JEU, ".tmp", "index.html") : join(JEU, "index.html");
  mkdirSync(dirname(ou), { recursive: true }); const sortie = autonome ? embarquer(page) : page; writeFileSync(ou, sortie);
  console.log(`✓ ${ou.slice(SITE.length + 1)} construit (${Math.round(Buffer.byteLength(sortie) / 1024)} Ko)`);
}
await construire();
if (sert) {
  const port = Number(process.env.PORT ?? 4178);
  createServer((req, res) => {
    let f = normalize(join(SITE, decodeURIComponent((req.url ?? "/").split("?")[0]!))); if (f.endsWith(sep)) f += "index.html";
    if (!f.startsWith(SITE + sep)) { res.writeHead(403).end(); return; }
    try { const d = readFileSync(f); res.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream", "cache-control": "no-store" }).end(d); } catch { res.writeHead(404).end(); }
  }).listen(port, "127.0.0.1", () => console.log(`→ http://localhost:${port}/la-derniere-ombre/${essai ? ".tmp/" : ""}  (Ctrl+C pour arrêter)`));
}
