// Construit le jeu en un seul fichier autonome : index.html (code, styles, questions, dessins,
// personnages et polices compris), plus le manifeste et le service worker de la PWA.
// Aucun serveur ni connexion n'est nécessaire pour jouer.
//
//   node src/scripts/build.ts            construit ./index.html
//   node src/scripts/build.ts --serve    construit, puis sert le dossier sur http://localhost:4174

import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import type { Plugin } from "esbuild";
import { missingArt } from "../content/check-art.ts";
import { readRawContent } from "../content/load-node.ts";
import type { Content } from "../content/types.ts";
import { validateContent } from "../content/validate.ts";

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

const virtual: Plugin = {
  name: "calculware-virtual",
  setup(b) {
    b.onResolve({ filter: /^virtual:/ }, (a) => ({ path: a.path, namespace: "virtual" }));
    b.onLoad({ filter: /.*/, namespace: "virtual" }, (a) => {
      // Le contenu est vérifié ici, une fois pour toutes : le jeu n'a plus à le refaire à chaque lancement (8 s sur un téléphone lent).
      // Lu par JSON.parse, bien plus rapide pour le navigateur qu'un objet écrit dans le programme.
      if (a.path === "virtual:content") return { contents: `export default JSON.parse(${JSON.stringify(JSON.stringify(readContent()))});`, loader: "js" };
      if (a.path === "virtual:art") return { contents: JSON.stringify(readDrawings()), loader: "json" };
      // Images de décor (la foule des menus).
      if (a.path === "virtual:decor") return { contents: JSON.stringify(Object.fromEntries(readdirSync(join(ASSETS, "decors")).filter((f) => f.endsWith(".webp")).map((f) => [f.slice(0, -5), dataUri(join(ASSETS, "decors", f), "image/webp")]))), loader: "json" };
      const cast = Object.fromEntries(Object.entries(readFrames()).map(([id, layers]) => [id, Object.fromEntries(Object.entries(layers).map(([k, box]) => [k, { box, src: dataUri(join(ASSETS, "personnages", `${id}.${k}.webp`), "image/webp") }]))]));
      return { contents: JSON.stringify(cast), loader: "json" };
    });
  },
};

/** La page complète, sans rien écrire. entry : le point de départ, celui du jeu ou celui d'une page d'essai. */
export async function renderGame(entry = join(SRC, "ui", "main.ts")): Promise<{ html: string; title: string; tagline: string }> {
  const content = readContent();
  const missing = missingArt(content, Object.keys(readDrawings()), Object.fromEntries(Object.entries(readFrames()).map(([k, v]) => [k, Object.keys(v)])));
  if (missing.length) throw new Error(`Dessins manquants, construction annulée :\n  ${missing.join("\n  ")}`);

  const options = { bundle: true, minify: true, write: false, legalComments: "none", logLevel: "warning" } as const;
  const [js, css] = await Promise.all([
    build({ ...options, entryPoints: [entry], format: "iife", target: "es2022", plugins: [virtual] }),
    build({ ...options, entryPoints: [join(SRC, "ui", "main.css")], target: ["chrome111", "safari16.4", "firefox115"], external: ["__TITRE__", "__TEXTE__"] }),
  ]);
  const { title, tagline } = content.texts;
  const styles = css.outputFiles[0]!.text
    .replace("__TITRE__", dataUri(join(ASSETS, "polices", "titre.woff2"), "font/woff2"))
    .replace("__TEXTE__", dataUri(join(ASSETS, "polices", "texte.woff2"), "font/woff2"));
  const html = readFileSync(join(SRC, "ui", "index.html"), "utf8")
    .replaceAll("__TITLE__", title).replace("__DESCRIPTION__", tagline.replace(/"/g, "&quot;"))
    .replace("/*__CSS__*/", () => styles)
    .replace("/*__JS__*/", () => js.outputFiles[0]!.text.replace(/<\/script/gi, "<\\/script"));
  return { html, title, tagline };
}

export async function buildGame(): Promise<number> {
  const { html, title, tagline } = await renderGame();
  writeFileSync(join(ROOT, "index.html"), html);
  const version = createHash("sha1").update(html).digest("hex").slice(0, 10);
  writeFileSync(join(ROOT, "sw.js"), readFileSync(join(SRC, "ui", "sw.js"), "utf8").replace("__VERSION__", version));
  writeFileSync(join(ROOT, "manifest.webmanifest"), JSON.stringify({
    name: title, short_name: "Press'Maths", description: tagline, lang: "fr", start_url: "./index.html", scope: "./",
    display: "fullscreen", background_color: "#FFC93C", theme_color: "#14101C",
    icons: [["icon-192.png", "192x192", "any"], ["icon-512.png", "512x512", "any"], ["icon-maskable-512.png", "512x512", "maskable"]].map(([f, sizes, purpose]) => ({ src: `icons/${f}`, sizes, type: "image/png", purpose })),
  }, null, 2) + "\n");
  return Buffer.byteLength(html);
}

const MIME: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".webmanifest": "application/manifest+json", ".png": "image/png" };

if (process.argv[1] && fileURLToPath(import.meta.url) === normalize(process.argv[1])) {
  const serve = process.argv.includes("--serve");
  try { console.log(`✓ index.html construit (${Math.round((await buildGame()) / 1024)} Ko), sw.js, manifest.webmanifest`); }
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
