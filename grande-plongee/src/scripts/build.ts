// Construit une page par niveau : index.html (3e), 4e.html, 5e.html, 6e.html, 2nde.html, 1ere.html et 1erespe.html (code et styles compris ; modèles, images et sons restent à côté).
// Chaque page n'embarque que les questions de son niveau : « #niveau » et « #figures » désignent ses fichiers.
//   npm run build            construit la page
//   npm run dev              construit, puis sert le site sur http://localhost:4179/grande-plongee/
//   … --essai                version de vérification dans .tmp/, qui expose le jeu dans window.__jeu
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { build, type Plugin } from "esbuild";
import { icone } from "../ui/icones.ts";
const SRC = join(dirname(fileURLToPath(import.meta.url)), ".."), JEU = join(SRC, ".."), SITE = join(JEU, ".."), essai = process.argv.includes("--essai");
const PAGES: [string, string][] = [["3e", "index.html"], ["4e", "4e.html"], ["5e", "5e.html"], ["6e", "6e.html"], ["2nde", "2nde.html"], ["1ere", "1ere.html"], ["1erespe", "1erespe.html"]];
/** Le nom d'un niveau, quand ce n'est pas son identifiant : dans le titre de la page, puis à l'accueil du jeu. */
const NOMS: Record<string, [page: string, accueil: string]> = { "1erespe": ["1re spécialité", "1<sup>re</sup> spécialité"] };
const commun = { bundle: true, minify: true, write: false, legalComments: "none", logLevel: "warning", charset: "utf8" } as const;
async function construire(niveau: string, fichier: string): Promise<void> {
const choix: Plugin = { name: "niveau", setup(b) { b.onResolve({ filter: /^#(niveau|figures)$/ }, (a) => ({ path: join(SRC, "contenu", a.path === "#niveau" ? `${niveau}.ts` : `${niveau}-figures.css`) }));
  // L'accueil écrit « 3 » + « e ». Pour la spécialité, on y met le nom entier.
  const nom = NOMS[niveau]?.[1]; if (nom) b.onLoad({ filter: /[\\/]src[\\/]jeu\.ts$/ }, (a) => { const t = readFileSync(a.path, "utf8"), ici = "${NIVEAU.id.slice(0, -1)}<sup>e</sup>"; if (t.split(ici).length !== 2) throw new Error("nom du niveau introuvable dans jeu.ts"); return { contents: t.replace(ici, nom), loader: "ts" }; }); } };
const [js, css] = await Promise.all([
  build({ ...commun, entryPoints: [join(SRC, "jeu.ts")], format: "iife", plugins: [choix], target: "es2022", define: { __ESSAI__: String(essai), __RES__: JSON.stringify(essai ? "../" : "") } }),
  build({ ...commun, entryPoints: [join(SRC, "ui/styles.css")], external: ["images/*"], plugins: [choix], target: ["chrome107", "firefox104", "safari16"] }),
]);
let page = readFileSync(join(SRC, "page.html"), "utf8").replaceAll("{{NIVEAU}}", NOMS[niveau]?.[0] ?? niveau).replace(/\{\{(\w+)\}\}/g, (_, n: string) => icone(n)).replace("<!DOCTYPE html>", "<!DOCTYPE html>\n<!-- Page construite : ne pas la modifier ici. Les sources sont dans grande-plongee/src (voir LISEZMOI.md). -->").replace("/*__CSS__*/", () => css.outputFiles[0]!.text);
let code = js.outputFiles[0]!.text.replace(/<\/script/gi, "<\\/script");
if (essai) { page = page.replaceAll('"../', '"../../').replaceAll("images/", "../images/"); code = code.replaceAll('src="images/', 'src="../images/'); }
page = page.replace("/*__JS__*/", () => code); const ou = essai ? join(JEU, ".tmp", fichier) : join(JEU, fichier); mkdirSync(dirname(ou), { recursive: true }); writeFileSync(ou, page); console.log(`✓ ${ou.slice(SITE.length + 1)} construit (${Math.round(Buffer.byteLength(page) / 1024)} Ko)`);
}
for (const [niveau, fichier] of PAGES) await construire(niveau, fichier);
if (process.argv.includes("--serve")) {
  const T: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".glb": "model/gltf-binary", ".mp3": "audio/mpeg", ".ico": "image/x-icon" }, port = Number(process.env.PORT ?? 4179);
  createServer((q, r) => { let f = normalize(join(SITE, decodeURIComponent((q.url ?? "/").split("?")[0]!))); if (f.endsWith(sep)) f += "index.html"; if (!f.startsWith(SITE + sep)) { r.writeHead(403).end(); return; } try { const d = readFileSync(f); r.writeHead(200, { "content-type": T[extname(f)] ?? "application/octet-stream", "cache-control": "no-store" }).end(d); } catch { r.writeHead(404).end(); } }).listen(port, "127.0.0.1", () => console.log(`→ http://localhost:${port}/grande-plongee/${essai ? ".tmp/" : ""}  (Ctrl+C pour arrêter)`));
}
