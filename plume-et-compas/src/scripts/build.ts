// Construit le jeu en un seul fichier autonome : index.html (code, styles,
// données, dessins et police compris), plus le manifeste et le service worker
// de la PWA. Aucun serveur ni connexion n'est nécessaire pour jouer.
//
// Les effets de combat sont à part, dans effets.js, chargé une fois le jeu affiché.
//
//   node src/scripts/build.ts            construit ./index.html et ./effets.js
//   node src/scripts/build.ts --serve    construit, puis sert le dossier sur http://localhost:4173
//                                        (reconstruit à chaque rechargement de la page)

import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import type { Plugin } from "esbuild";
import { checkFiles, drawingNames } from "../content/check-files.ts";
import { DATA_DIR, readJson, readRawContent } from "../content/load-node.ts";
import { MODELS } from "../models/index.ts";
import { validateContent } from "../content/validate.ts";
import { jsxgraph } from "./jsxgraph.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SRC = join(ROOT, "src");
const ASSETS = join(SRC, "assets");

function readSvgs(dir: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!existsSync(dir)) return out;
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".svg")).sort()) {
    out[f.replace(/\.svg$/, "")] = readFileSync(join(dir, f), "utf8").replace(/<\?xml[^>]*\?>/, "").replace(/<!--[\s\S]*?-->/g, "").replace(/>\s+</g, "><").replace(/\s{2,}/g, " ").trim();
  }
  return out;
}

/** Modules virtuels : le contenu du jeu et les dessins sont injectés à la construction. */
export const virtual: Plugin = {
  name: "plume-virtual",
  setup(b) {
    b.onResolve({ filter: /^virtual:/ }, (a) => ({ path: a.path, namespace: "virtual" }));
    b.onLoad({ filter: /.*/, namespace: "virtual" }, (a) => {
      if (a.path === "virtual:content") {
        const raw = readRawContent(DATA_DIR);
        const template = readJson(join(DATA_DIR, "templates", "bank-template.json"));
        return { contents: JSON.stringify({ raw, template }), loader: "json" };
      }
      if (a.path === "virtual:assets") {
        return { contents: JSON.stringify({ ...readSvgs(join(ASSETS, "enemies")), ...readSvgs(join(ASSETS, "icons")) }), loader: "json" };
      }
      // réponses toutes faites de l'essai (build-essai.ts, qui remplace ce module) : rien dans le jeu
      if (a.path === "virtual:essai") return { contents: "export const essai = null;", loader: "js" };
      return null;
    });
  },
};

const licence = (nom: string, url: string, ...fichier: string[]): string => `${nom} — ${url}\n${readFileSync(join(ROOT, "node_modules", ...fichier), "utf8").trim()}\n`;

const FONTS = { __FONT__: "patrick-hand-latin.woff2", __FONT_MATHS__: "katex-main.woff2", __FONT_LETTRES__: "katex-math-italique.woff2" };
/** Range les polices dans la feuille de style : le jeu tient en un seul fichier. */
export const withFonts = (css: string): string =>
  Object.entries(FONTS).reduce((s, [mark, f]) => s.replace(mark, `data:font/woff2;base64,${readFileSync(join(ASSETS, "fonts", f)).toString("base64")}`), css);

/** Les effets de combat (PixiJS et ses images), dans leur propre fichier : le jeu s'ouvre sans les attendre. */
export async function buildEffets(): Promise<string> {
  const js = (await build({
    entryPoints: [join(SRC, "ui", "spectacle", "entree.ts")],
    bundle: true, minify: true, write: false, format: "iife", target: "es2022", legalComments: "none", logLevel: "warning",
    loader: { ".webp": "dataurl", ".css": "text", ".svg": "text" },
  })).outputFiles[0]!.text;
  return `/*! ${licence("PixiJS", "https://pixijs.com", "pixi.js", "LICENSE")}*/\n${js}`;
}

export async function buildGame(): Promise<{ bytes: number; effets: number; warnings: number }> {
  const report = validateContent(readRawContent(DATA_DIR), MODELS);
  if (!report.content) {
    const first = report.issues.filter((i) => i.level === "error").slice(0, 8).map((i) => `  ${i.file} — ${i.where} : ${i.message}`).join("\n");
    throw new Error(`Contenu invalide, construction annulée (voir « npm run validate ») :\n${first}`);
  }
  // Sons et dessins cités par les données : un son manquant annule la construction, un dessin manquant est signalé.
  const files = checkFiles(report.content, ROOT, drawingNames(ASSETS));
  for (const i of files.filter((x) => x.level === "warning")) console.warn(`⚠ ${i.file} — ${i.where} : ${i.message}`);
  const broken = files.filter((x) => x.level === "error");
  if (broken.length) throw new Error(`Fichiers manquants, construction annulée :\n${broken.map((i) => `  ${i.file} — ${i.where} : ${i.message}`).join("\n")}`);

  const effets = await buildEffets();
  writeFileSync(join(ROOT, "effets.js"), effets);
  const result = await build({
    entryPoints: [join(SRC, "ui", "main.ts")],
    bundle: true, minify: true, write: false, format: "iife", target: "es2020",
    plugins: [virtual, jsxgraph], define: { __ESSAI__: "false", __EFFETS__: JSON.stringify(`effets.js?v=${createHash("sha1").update(effets).digest("hex").slice(0, 10)}`) }, legalComments: "none", logLevel: "warning",
    // l'analyseur de formules de JSXGraph s'appuie sur eval ; le jeu ne s'en sert pas
    logOverride: { "direct-eval": "silent" },
  });
  // La licence MIT de JSXGraph demande que sa mention accompagne le code livré.
  const notice = `/*! ${licence("JSXGraph", "https://jsxgraph.org", "jsxgraph", "LICENSE.MIT")}\n${readFileSync(join(ASSETS, "fonts", "LICENCE-KATEX.txt"), "utf8").trim()}\n*/\n`;
  const js = notice + result.outputFiles[0]!.text.replace(/<\/script/gi, "<\\/script");
  const css = (await build({
    entryPoints: [join(SRC, "ui", "styles.css")], bundle: true, minify: true, write: false, logLevel: "warning", external: ["__FONT*"],
  })).outputFiles[0]!.text;
  const title = report.content.rules.title;
  const html = readFileSync(join(SRC, "ui", "index.html"), "utf8")
    .replaceAll("__TITLE__", title.replace(/&/g, "&amp;"))
    .replace("__DESCRIPTION__", report.content.texts.tagline.replace(/"/g, "&quot;"))
    .replace("/*__CSS__*/", () => withFonts(css))
    .replace("/*__JS__*/", () => js);
  writeFileSync(join(ROOT, "index.html"), html);

  const version = createHash("sha1").update(html).digest("hex").slice(0, 10);
  // La police seule, avec sa licence, pour les pages qui présentent le jeu (lien depuis un site).
  mkdirSync(join(ROOT, "fonts"), { recursive: true });
  for (const f of ["patrick-hand-latin.woff2", "OFL.txt"]) copyFileSync(join(ASSETS, "fonts", f), join(ROOT, "fonts", f));
  writeFileSync(join(ROOT, "sw.js"), readFileSync(join(SRC, "ui", "sw.js"), "utf8").replace("__VERSION__", version));
  writeFileSync(join(ROOT, "manifest.webmanifest"), JSON.stringify({
    name: title, short_name: title, description: report.content.texts.tagline, lang: "fr",
    start_url: "./index.html", scope: "./", display: "standalone", orientation: "portrait",
    background_color: "#f6efe0", theme_color: "#1f2347",
    icons: [
      { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  }, null, 2) + "\n");
  return { bytes: Buffer.byteLength(html), effets: Buffer.byteLength(effets), warnings: report.issues.filter((i) => i.level === "warning").length };
}

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json",
  ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css", ".mp3": "audio/mpeg", ".woff2": "font/woff2",
};

if (process.argv[1] && fileURLToPath(import.meta.url) === normalize(process.argv[1])) {
  const serve = process.argv.includes("--serve");
  try {
    const { bytes, effets } = await buildGame();
    console.log(`✓ index.html construit (${Math.round(bytes / 1024)} Ko), effets.js (${Math.round(effets / 1024)} Ko), sw.js, manifest.webmanifest`);
  } catch (e) {
    console.error((e as Error).message);
    if (!serve) process.exit(1);
  }
  if (serve) {
    const port = Number(process.env.PORT ?? 4173);
    createServer(async (req, res) => {
      const path = decodeURIComponent((req.url ?? "/").split("?")[0]!);
      const file = normalize(join(ROOT, path === "/" ? "index.html" : path));
      if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
      try {
        if (file.endsWith("index.html")) await buildGame();
        res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" }).end(readFileSync(file));
      } catch (e) {
        res.writeHead(file.endsWith("index.html") ? 500 : 404, { "content-type": "text/plain; charset=utf-8" }).end((e as Error).message);
      }
    }).listen(port, () => console.log(`→ http://localhost:${port}/  (Ctrl+C pour arrêter)`));
  }
}
