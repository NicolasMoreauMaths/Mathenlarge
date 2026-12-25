// Construit le jeu en un seul fichier autonome : index.html (code, styles,
// données et polices compris), plus le manifeste et le service worker de la
// PWA. Aucun serveur ni connexion n'est nécessaire pour jouer.
//
//   npm run build    construit ./index.html, ./sw.js et ./manifest.webmanifest
//   npm run dev      idem, puis sert le dossier sur http://localhost:4174
//                    (reconstruit à chaque rechargement de la page)

import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import type { Plugin } from "esbuild";
import { DATA_DIR, readRawContent } from "../content/load-node.ts";
import { validateContent } from "../content/validate.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const UI = join(ROOT, "src", "ui");

/** Le contenu du jeu est injecté à la construction. */
const content: Plugin = {
  name: "contenu",
  setup(b) {
    b.onResolve({ filter: /^virtual:content$/ }, (a) => ({ path: a.path, namespace: "virtual" }));
    b.onLoad({ filter: /.*/, namespace: "virtual" }, () => ({ contents: JSON.stringify(readRawContent(DATA_DIR)), loader: "json" }));
  },
};

/** KaTeX : seulement le format woff2 et les familles utiles au collège (pas de gothique ni de calligraphie). */
const lightKatex: Plugin = {
  name: "katex-leger",
  setup(b) {
    b.onLoad({ filter: /katex\.min\.css$/ }, (a) => ({
      loader: "css",
      contents: readFileSync(a.path, "utf8")
        .replace(/,url\([^)]*\.(?:woff|ttf)\) format\("(?:woff|truetype)"\)/g, "")
        .replace(/@font-face\{[^}]*KaTeX_(?:Caligraphic|Fraktur|SansSerif|Script|Typewriter)[^}]*\}/g, ""),
    }));
  },
};

/** Zod réexporte ses messages dans une cinquantaine de langues : seul le français, importé à part, est gardé. */
const frenchOnly: Plugin = {
  name: "zod-francais",
  setup(b) {
    b.onResolve({ filter: /locales\/index\.js$/ }, (a) => ({ path: a.path, namespace: "vide" }));
    b.onLoad({ filter: /.*/, namespace: "vide" }, () => ({ contents: "export {}", loader: "js" }));
  },
};

const attribute = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export async function buildGame(): Promise<number> {
  const report = validateContent(readRawContent(DATA_DIR));
  if (!report.content) {
    const first = report.issues.filter((i) => i.level === "error").slice(0, 8).map((i) => `  ${i.file} — ${i.where} : ${i.message}`).join("\n");
    throw new Error(`Contenu invalide, construction annulée (voir « npm run validate ») :\n${first}`);
  }
  const common = { bundle: true, minify: true, write: false, logLevel: "warning", legalComments: "none" } as const;
  const [js, css] = await Promise.all([
    build({ ...common, entryPoints: [join(UI, "main.ts")], format: "iife", target: "es2020", plugins: [content, frenchOnly] }),
    build({ ...common, entryPoints: [join(UI, "styles.css")], loader: { ".woff2": "dataurl" }, external: ["images/*"], plugins: [lightKatex] }),
  ]);
  const { title, short_title, tagline } = report.content.texts;
  const html = readFileSync(join(UI, "index.html"), "utf8")
    .replaceAll("__SHORT_TITLE__", attribute(short_title)).replaceAll("__TITLE__", attribute(title)).replace("__DESCRIPTION__", attribute(tagline))
    .replace("/*__CSS__*/", () => css.outputFiles[0]!.text)
    .replace("/*__JS__*/", () => js.outputFiles[0]!.text.replace(/<\/script/gi, "<\\/script"));
  writeFileSync(join(ROOT, "index.html"), html);
  writeFileSync(join(ROOT, "sw.js"), readFileSync(join(UI, "sw.js"), "utf8").replace("__VERSION__", createHash("sha1").update(html).digest("hex").slice(0, 10)));
  writeFileSync(join(ROOT, "manifest.webmanifest"), JSON.stringify({
    name: title, short_name: short_title, description: tagline, lang: "fr",
    start_url: "./index.html", scope: "./", display: "standalone", orientation: "portrait", background_color: "#3d2a1c", theme_color: "#3d2a1c",
    icons: [
      { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  }, null, 2) + "\n");
  return Buffer.byteLength(html);
}

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp", ".mp3": "audio/mpeg", ".txt": "text/plain; charset=utf-8",
};

if (process.argv[1] && fileURLToPath(import.meta.url) === normalize(process.argv[1])) {
  const serve = process.argv.includes("--serve");
  try {
    console.log(`✓ index.html construit (${Math.round(await buildGame() / 1024)} Ko), sw.js, manifest.webmanifest`);
  } catch (e) {
    console.error((e as Error).message);
    if (!serve) process.exit(1);
  }
  if (serve) {
    const port = Number(process.env.PORT ?? 4174);
    createServer(async (req, res) => {
      const path = decodeURIComponent((req.url ?? "/").split("?")[0]!);
      const file = normalize(join(ROOT, path === "/" ? "index.html" : path));
      if (!file.startsWith(ROOT + sep)) { res.writeHead(403).end(); return; }
      try {
        if (file === join(ROOT, "index.html")) await buildGame();
        res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" }).end(readFileSync(file));
      } catch (e) {
        res.writeHead(404, { "content-type": "text/plain; charset=utf-8" }).end((e as Error).message);
      }
    }).listen(port, "127.0.0.1", () => console.log(`→ http://localhost:${port}/  (Ctrl+C pour arrêter)`));
  }
}
