// Construit le jeu : index.html (la page de démarrage, toute petite), le manifeste, le service worker, et styles/ :
//   questions.js          les questions et les règles, communes à tous les styles
//   <style>.js            le programme, les couleurs et les polices d'un style
//   <style>.dessins.js    ses dessins et ses personnages (faits par dessiner.ts, sauf ceux du style d'origine)
// La page ne charge que le style choisi par l'élève. Aucun serveur ni connexion n'est nécessaire pour jouer.
//
//   node src/scripts/build.ts            construit ./index.html et ./styles/
//   node src/scripts/build.ts --serve    construit, puis sert le dossier sur http://localhost:4174

import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import type { Plugin } from "esbuild";
import { missingArt } from "../content/check-art.ts";
import { readRawContent } from "../content/load-node.ts";
import type { Content } from "../content/types.ts";
import { validateContent } from "../content/validate.ts";
import { code, paint, styleSheet } from "../styles/appliquer.ts";
import { LOOKS, STYLES } from "../styles/index.ts";
import type { StyleId } from "../styles/index.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SRC = join(ROOT, "src"), ASSETS = join(SRC, "assets");
const dataUri = (path: string, mime: string) => `data:${mime};base64,${readFileSync(path).toString("base64")}`;

/** Dessins : seulement l'intérieur du <svg>, tous au format 72 × 72. */
export function readDrawings(): Record<string, string> {
  const dir = join(ASSETS, "objets"), out: Record<string, string> = {};
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".svg")).sort()) out[f.slice(0, -4)] = readFileSync(join(dir, f), "utf8").replace(/^<svg[^>]*>|<\/svg>\s*$/g, "");
  return out;
}
export const readFrames = (): Record<string, Record<string, [number, number, number, number]>> => JSON.parse(readFileSync(join(ASSETS, "personnages", "cadres.json"), "utf8"));

/** Le contenu vérifié et complété par les schémas. Une erreur arrête la construction. */
export function readContent(): Content {
  const report = validateContent(readRawContent());
  if (!report.content) throw new Error("Contenu invalide, construction annulée (voir « npm run validate ») :\n" + report.issues.filter((i) => i.level === "error").slice(0, 8).map((i) => `  ${i.file} — ${i.where} : ${i.message}`).join("\n"));
  return report.content;
}

const images = (dir: string) => Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith(".webp")).map((f) => [f.slice(0, -5), dataUri(join(dir, f), "image/webp")]));
type Cast = Record<string, Record<string, { box: number[]; src: string; outfits?: Record<string, string> }>>;
export type Drawings = { art: Record<string, string>; cast: Cast; decor: Record<string, string> };

/** L'empreinte des dessins d'origine : un style redessiné depuis une autre version est refusé. */
export function drawingsPrint(): string {
  const hash = createHash("sha1");
  for (const dir of ["objets", "personnages", "decors"]) for (const f of readdirSync(join(ASSETS, dir)).sort()) hash.update(f).update(readFileSync(join(ASSETS, dir, f)));
  // Les tenues des personnages sont peintes d'avance : leurs couleurs comptent aussi.
  const { characters } = JSON.parse(readFileSync(join(SRC, "data", "characters.json"), "utf8")) as { characters: { id: string; friend: { outfits: unknown } }[] };
  return hash.update(JSON.stringify(characters.map((c) => [c.id, c.friend.outfits]))).digest("hex").slice(0, 12);
}
export const drawingsFile = (id: StyleId) => join(ROOT, "styles", `${id}.dessins.js`);
export const writeDrawings = (d: Drawings): string => `/*${drawingsPrint()}*/PM.dessins=JSON.parse(${JSON.stringify(JSON.stringify(d))});`.replace(/<\/script/gi, "<\\/script");

/** Les dessins d'un style. Ceux d'origine viennent des sources ; les autres sont faits d'avance par « npm run dessins ». */
function drawingsOf(id: StyleId): string {
  if (id === "original") {
    const src = images(join(ASSETS, "personnages"));
    return writeDrawings({ art: readDrawings(), decor: images(join(ASSETS, "decors")), cast: Object.fromEntries(Object.entries(readFrames()).map(([c, layers]) => [c, Object.fromEntries(Object.entries(layers).map(([k, box]) => [k, { box, src: src[`${c}.${k}`]! }]))])) });
  }
  const text = existsSync(drawingsFile(id)) ? readFileSync(drawingsFile(id), "utf8") : "";
  if (!text.startsWith(`/*${drawingsPrint()}*/`)) throw new Error(`Les dessins ont changé depuis que le style « ${id} » a été fait : lancer « npm run dessins », puis reconstruire.`);
  return text;
}

const plugin = (id: StyleId, content: Content): Plugin => ({
  name: "calculware-style",
  setup(b) {
    b.onResolve({ filter: /^virtual:/ }, (a) => ({ path: a.path, namespace: "virtual" }));
    b.onLoad({ filter: /.*/, namespace: "virtual" }, (a) => {
      // Le contenu est vérifié ici, une fois pour toutes : le jeu n'a plus à le refaire à chaque lancement (8 s sur un téléphone lent).
      // Lu par JSON.parse, bien plus rapide pour le navigateur qu'un objet écrit dans le programme.
      if (a.path === "virtual:content") return { contents: `export default Object.assign(PM.questions, JSON.parse(${JSON.stringify(JSON.stringify(paint(id, content)))}));`, loader: "js" };
      if (a.path === "virtual:style") return { contents: `export default ${JSON.stringify({ id, ink: LOOKS[id].ink })};`, loader: "js" };
      return { contents: `export default PM.dessins.${a.path.slice(8)};`, loader: "js" };
    });
    b.onLoad({ filter: /[\\/]ui[\\/].*\.(ts|css)$/ }, (a) => {
      const text = readFileSync(a.path, "utf8");
      if (a.path.endsWith(".ts")) return { contents: code(id, a.path, text), loader: "ts" };
      return { contents: styleSheet(id, text) + (id !== "original" && a.path.endsWith("main.css") ? `\n@import "../styles/${id}/style.css";\n` : ""), loader: "css" };
    });
  },
});

/** Le programme et les feuilles d'un style. entry : le point de départ, celui du jeu ou celui d'une page d'essai. */
async function programOf(id: StyleId, content: Content, entry: string): Promise<string> {
  const options = { bundle: true, minify: true, write: false, legalComments: "none", logLevel: "warning" } as const, plugins = [plugin(id, content)];
  const [js, css] = await Promise.all([
    build({ ...options, plugins, entryPoints: [entry], format: "iife", target: "es2022" }),
    build({ ...options, plugins, entryPoints: [join(SRC, "ui", "main.css")], target: ["chrome111", "safari16.4", "firefox115"], external: ["__TITRE__", "__TEXTE__", "__GRAIN__"] }),
  ]);
  const font = (k: string) => dataUri(id === "original" ? join(ASSETS, "polices", `${k}.woff2`) : join(SRC, "styles", id, `${k}.woff2`), "font/woff2");
  const sheet = css.outputFiles[0]!.text.replace("__TITRE__", font("titre")).replace("__TEXTE__", font("texte")).replaceAll("__GRAIN__", () => dataUri(join(SRC, "styles", "grain.webp"), "image/webp"));
  // La trame d'imprimerie est un motif partagé par les dessins de la sérigraphie.
  const weave = id === "serigraphie" ? `document.body.insertAdjacentHTML("afterbegin",'<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="pm-trame" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="1.5" cy="1.5" r=".85" fill="#1E2C7A"/></pattern></defs></svg>');` : "";
  return (`{const s=document.createElement("style");s.textContent=${JSON.stringify(sheet)};document.head.append(s)}${weave}${js.outputFiles[0]!.text}`).replace(/<\/script/gi, "<\\/script");
}

const questionsOf = ({ characters: _c, scenes: _s, avatars: _a, ...rest }: Content): string => `self.PM=self.PM||{};PM.questions=JSON.parse(${JSON.stringify(JSON.stringify(rest))});`.replace(/<\/script/gi, "<\\/script");
const page = (content: Content): string => readFileSync(join(SRC, "ui", "index.html"), "utf8").replaceAll("__TITLE__", content.texts.title).replace("__DESCRIPTION__", content.texts.tagline.replace(/"/g, "&quot;"));
function checkedContent(): Content {
  const content = readContent();
  const missing = missingArt(content, Object.keys(readDrawings()), Object.fromEntries(Object.entries(readFrames()).map(([k, v]) => [k, Object.keys(v)])));
  if (missing.length) throw new Error(`Dessins manquants, construction annulée :\n  ${missing.join("\n  ")}`);
  return content;
}

/** Une page en un seul fichier, dans un seul style : pour les essais. */
export async function renderSingle(entry: string, id: StyleId = STYLES[0]): Promise<string> {
  const content = checkedContent(), scripts = [questionsOf(content), drawingsOf(id), await programOf(id, content, entry)];
  return page(content).replace(/<script id="depart">[\s\S]*?<\/script>/, () => scripts.map((s) => `<script>${s}</script>`).join("\n"));
}

/** Tous les fichiers du jeu, sans rien écrire : chemin → texte. */
export async function renderGame(): Promise<Record<string, string>> {
  const content = checkedContent(), { title, tagline } = content.texts, out: Record<string, string> = { "styles/questions.js": questionsOf(content) };
  await Promise.all(STYLES.map(async (id) => { out[`styles/${id}.dessins.js`] = drawingsOf(id); out[`styles/${id}.js`] = await programOf(id, content, join(SRC, "ui", "main.ts")); }));
  // Chaque adresse porte l'empreinte de son fichier : jamais deux versions mélangées, et rien n'est retéléchargé pour rien.
  const url = (f: string) => `${f}?v=${createHash("sha1").update(out[f]!).digest("hex").slice(0, 10)}`;
  const start = Object.fromEntries(STYLES.map((id) => [id, { fichiers: [url(`styles/${id}.dessins.js`), url(`styles/${id}.js`)], fond: LOOKS[id].page, texte: LOOKS[id].text }]));
  out["index.html"] = page(content).replace("__QUESTIONS__", url("styles/questions.js")).replace("__STYLES__", () => JSON.stringify(start)).replaceAll("__DEPART__", STYLES[0]);
  const first = [url("styles/questions.js"), ...start[STYLES[0]]!.fichiers], all = [...new Set([...first, ...Object.values(start).flatMap((s) => s.fichiers)])];
  const version = createHash("sha1").update(out["index.html"]).digest("hex").slice(0, 10);
  out["sw.js"] = readFileSync(join(SRC, "ui", "sw.js"), "utf8").replace("__VERSION__", version)
    .replace('"__APERCUS__"', STYLES.map((id) => `"./styles/apercu-${id}.webp"`).join(", ")).replace('"__DEPART__"', JSON.stringify(first.map((f) => "./" + f))).replace('"__FICHIERS__"', JSON.stringify(all.map((f) => "./" + f)));
  out["manifest.webmanifest"] = JSON.stringify({
    name: title, short_name: "Press'Maths", description: tagline, lang: "fr", start_url: "./index.html", scope: "./",
    display: "fullscreen", background_color: LOOKS[STYLES[0]].page, theme_color: "#14101C",
    icons: [["icon-192.png", "192x192", "any"], ["icon-512.png", "512x512", "any"], ["icon-maskable-512.png", "512x512", "maskable"]].map(([f, sizes, purpose]) => ({ src: `icons/${f}`, sizes, type: "image/png", purpose })),
  }, null, 2) + "\n";
  return out;
}

export async function buildGame(): Promise<Record<string, number>> {
  const files = await renderGame();
  for (const [f, text] of Object.entries(files)) writeFileSync(join(ROOT, f), text);
  return Object.fromEntries(Object.entries(files).map(([f, text]) => [f, Buffer.byteLength(text)]));
}

const MIME: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp" };

if (process.argv[1] && fileURLToPath(import.meta.url) === normalize(process.argv[1])) {
  const serve = process.argv.includes("--serve");
  try { console.log("✓ " + Object.entries(await buildGame()).map(([f, n]) => `${f} (${Math.round(n / 1024)} Ko)`).join("\n✓ ")); }
  catch (e) { console.error((e as Error).message); if (!serve) process.exit(1); }
  if (serve) {
    const port = Number(process.env.PORT ?? 4174);
    createServer(async (req, res) => {
      const path = decodeURIComponent((req.url ?? "/").split("?")[0]!);
      const file = normalize(join(ROOT, path === "/" ? "index.html" : path));
      if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
      try {
        if (file.endsWith("index.html")) await buildGame();
        res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" }).end(readFileSync(file));
      } catch (e) { res.writeHead(500, { "content-type": "text/plain; charset=utf-8" }).end((e as Error).message); }
    }).listen(port, () => console.log(`→ http://localhost:${port}/  (Ctrl+C pour arrêter)`));
  }
}
