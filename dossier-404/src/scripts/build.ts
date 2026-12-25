// Construit le jeu en un seul fichier autonome : dossier-404/index.html (code, styles, polices, enquêtes).
// Le site n'a pas d'étape de construction : ce fichier est versionné, il faut donc le reconstruire après chaque changement.
//
//   npm run build     construit la page
//   npm run dev       construit, puis sert le site sur http://localhost:4175/dossier-404/ (reconstruit à chaque rechargement)
import { readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import type { Plugin } from "esbuild";
import { validContent } from "../content/load.ts";
import type { Content } from "../content/validate.ts";

const UI = join(dirname(fileURLToPath(import.meta.url)), "..", "ui"), GAME = join(UI, "..", ".."), SITE = join(GAME, "..");
export const PAGE = join(GAME, "index.html");

/** Le contenu est écrit en base64 : les solutions ne se lisent pas d'un coup d'œil dans le code de la page */
const contentPlugin = (content: Content): Plugin => ({
  name: "contenu",
  setup(b) {
    b.onResolve({ filter: /^virtual:content$/ }, (a) => ({ path: a.path, namespace: "contenu" }));
    b.onLoad({ filter: /.*/, namespace: "contenu" }, () => ({ contents: Buffer.from(JSON.stringify(content)).toString("base64"), loader: "text" }));
  },
});
const attribute = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Fabrique la page ; lève une erreur lisible si le contenu n'est pas valable */
export async function buildPage(): Promise<string> {
  const content = validContent(), common = { bundle: true, minify: true, write: false, legalComments: "none", logLevel: "warning", charset: "utf8" } as const;
  const [js, css] = await Promise.all([
    build({ ...common, entryPoints: [join(UI, "main.ts")], format: "iife", target: "es2022", plugins: [contentPlugin(content)] }),
    build({ ...common, entryPoints: [join(UI, "styles", "main.css")], loader: { ".woff2": "dataurl" }, target: ["chrome107", "firefox104", "safari16"] }),
  ]);
  return readFileSync(join(UI, "page.html"), "utf8")
    .replace("<!DOCTYPE html>", "<!DOCTYPE html>\n<!-- Page construite : ne pas la modifier ici. Les sources sont dans dossier-404/src (voir LISEZMOI.md). -->")
    .replace(/\{\{([A-Za-z0-9_.]+)\}\}/g, (_, key: string) => { const t = content.texts[key]; if (!t) throw new Error(`texte « ${key} » introuvable dans texts.json`); return attribute(t); })
    // l'écran du téléphone reste vertical : script commun à tout le site, recopié ici pour garder un seul fichier
    .replace("/*__ORIENTATION__*/", () => readFileSync(join(UI, "../../../orientation.js"), "utf8").trim())
    .replace("/*__CSS__*/", () => css.outputFiles[0]!.text).replace("/*__JS__*/", () => js.outputFiles[0]!.text.replace(/<\/script/gi, "<\\/script"));
}
async function write(): Promise<void> {
  const html = await buildPage();
  writeFileSync(PAGE, html);
  console.log(`✓ dossier-404/index.html construit (${Math.round(Buffer.byteLength(html) / 1024)} Ko)`);
}

const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".ico": "image/x-icon" };
if (process.argv[1] && fileURLToPath(import.meta.url) === normalize(process.argv[1])) {
  const serve = process.argv.includes("--serve");
  try { await write(); } catch (e) { console.error("✗ " + (e as Error).message); if (!serve) process.exit(1); }
  if (serve) {
    const port = Number(process.env.PORT ?? 4175);
    createServer(async (req, res) => {
      let file = normalize(join(SITE, decodeURIComponent((req.url ?? "/").split("?")[0]!)));
      if (file.endsWith(sep)) file += "index.html";
      if (!file.startsWith(SITE)) { res.writeHead(403).end(); return; }
      try {
        if (file === PAGE) await write();
        res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" }).end(readFileSync(file));
      } catch (e) { res.writeHead(file === PAGE ? 500 : 404, { "content-type": "text/plain; charset=utf-8" }).end((e as Error).message); }
    }).listen(port, "127.0.0.1", () => console.log(`→ http://localhost:${port}/dossier-404/  (Ctrl+C pour arrêter)`));
  }
}
