// Construit le jeu en une seule page, à la racine du site : ../click-maths.html (code, styles, police et données compris).
// Le site n'a pas d'étape de construction : ce fichier est versionné, il faut donc le reconstruire après chaque changement.
//
//   npm run build     construit la page
//   npm run dev       construit, puis sert le site sur http://localhost:4175/click-maths.html (reconstruit à chaque rechargement)
import { readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import type { Plugin } from "esbuild";
import { chargerContenu } from "../content/load-node.ts";
import type { Contenu } from "../content/types.ts";
import { verifierUsages } from "../content/usages.ts";
import { creerTextes } from "../engine/textes.ts";

const SRC = join(dirname(fileURLToPath(import.meta.url)), ".."), UI = join(SRC, "ui");
export const SITE = join(SRC, "..", "..");
export const PAGE = join(SITE, "click-maths.html");
/** Les styles, dans l'ordre où ils s'appliquent */
const STYLES = ["base", "scene", "boutique", "questions", "bulletin"];

function moduleContenu(contenu: Contenu): Plugin {
  return {
    name: "contenu",
    setup(b) {
      b.onResolve({ filter: /^virtual:content$/ }, (a) => ({ path: a.path, namespace: "contenu" }));
      b.onLoad({ filter: /.*/, namespace: "contenu" }, () => ({ contents: JSON.stringify(contenu), loader: "json" }));
    },
  };
}
/** Fabrique la page ; lève une erreur si le contenu n'est pas valable. */
export async function construirePage(): Promise<string> {
  const contenu = chargerContenu(), manques = verifierUsages(contenu.textes).filter((p) => p.niveau === "erreur"), { t } = creerTextes(contenu);
  if (manques.length) throw new Error("Textes manquants : " + manques.map((p) => p.ou).join(", "));
  // « sert » n'est là que pour s'y retrouver dans les fichiers : inutile dans la page
  const leger = { ...contenu, methodes: contenu.methodes.map((m) => ({ ...m, sert: "" })) };
  const js = (await build({
    entryPoints: [join(UI, "main.ts")], bundle: true, minify: true, write: false, format: "iife", target: "es2020", charset: "utf8", plugins: [moduleContenu(leger)], legalComments: "none", logLevel: "warning",
  })).outputFiles[0]!.text.replace(/<\/script/gi, "<\\/script");
  const lireUi = (f: string) => readFileSync(join(UI, f), "utf8"), police = readFileSync(join(SRC, "assets", "patrick-hand.woff2")).toString("base64");
  const css = STYLES.map((f) => lireUi(`style-${f}.css`)).join("\n").replace("__POLICE__", () => police);
  return lireUi("page.html").replace(/\{\{([a-z0-9_.]+)\}\}/g, (_, cle: string) => t(cle).replace(/"/g, "&quot;"))
    .replace("<!DOCTYPE html>", "<!DOCTYPE html>\n<!-- Page construite : ne pas la modifier ici. Les sources sont dans click-maths/ (voir click-maths/LISEZMOI.md). -->")
    .replace("/*__CSS__*/", () => css).replace("/*__JS__*/", () => js);
}

const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2" };
async function ecrire(): Promise<void> {
  const html = await construirePage();
  writeFileSync(PAGE, html);
  console.log(`✓ click-maths.html construit (${Math.round(Buffer.byteLength(html) / 1024)} Ko)`);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === normalize(process.argv[1])) {
  const servir = process.argv.includes("--serve");
  try { await ecrire(); } catch (e) { console.error("✗ " + (e as Error).message); if (!servir) process.exit(1); }
  if (servir) {
    const port = Number(process.env.PORT ?? 4175);
    createServer(async (req, res) => {
      const fichier = normalize(join(SITE, decodeURIComponent((req.url ?? "/").split("?")[0]!)));
      if (!fichier.startsWith(SITE)) { res.writeHead(403).end(); return; }
      try {
        if (fichier === PAGE) await ecrire();
        res.writeHead(200, { "content-type": TYPES[extname(fichier)] ?? "application/octet-stream", "cache-control": "no-store" }).end(readFileSync(fichier));
      } catch (e) { res.writeHead(fichier === PAGE ? 500 : 404, { "content-type": "text/plain; charset=utf-8" }).end((e as Error).message); }
    }).listen(port, "127.0.0.1", () => console.log(`→ http://localhost:${port}/click-maths.html  (Ctrl+C pour arrêter)`));
  }
}
