// Construit le jeu en une seule page, à la racine du site : ../jeu_cordee.html
// (code, styles et données compris). Le site n'a pas d'étape de construction :
// ce fichier est versionné, il faut donc le reconstruire après chaque changement.
//
//   npm run build     construit la page
//   npm run dev       construit, puis sert le site sur http://localhost:4174/jeu_cordee.html
//                     (reconstruit à chaque rechargement)
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import type { Plugin } from "esbuild";
import { chargerContenu } from "../content/load-node.ts";
import { verifierUsages } from "../content/usages.ts";
import type { Contenu } from "../content/types.ts";
import { creerContexte } from "../engine/contexte.ts";
import { formule } from "../engine/formule.ts";

const UI = join(dirname(fileURLToPath(import.meta.url)), "..", "ui");
export const SITE = join(UI, "..", "..", "..");
export const PAGE = join(SITE, "jeu_cordee.html");

/** Les grands effets des cordées, dessinés à l'encre et à l'aquarelle (D.A. « carnet d'alpiniste »).
 *  Même contrat que effets-combos/effets.js, celui du Cube, que la Cordée n'utilise plus. */
const EFFETS = "cordee/effets-carnet.js";

/** Les styles, dans l'ordre où ils s'appliquent. style-carnet.css, en dernier, pose la D.A. « carnet d'alpiniste » par-dessus les autres. */
const STYLES = ["base", "titre", "jeu", "cartes", "effets", "refuge", "fenetres", "passeport", "telephone", "ordinateur", "carnet"];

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
  const contenu = chargerContenu(), manques = verifierUsages(contenu.textes).filter((p) => p.niveau === "erreur");
  if (manques.length) throw new Error("Textes manquants : " + manques.map((p) => p.ou).join(", "));
  const { T, globales } = creerContexte(contenu);
  const version = createHash("sha1").update(readFileSync(join(SITE, EFFETS))).digest("hex").slice(0, 10);
  const js = (await build({
    define: { __EFFETS__: JSON.stringify(`${EFFETS}?v=${version}`) },
    entryPoints: [join(UI, "main.ts")], bundle: true, minify: true, write: false, format: "iife", target: "es2020", charset: "utf8", plugins: [moduleContenu(contenu)], legalComments: "none", logLevel: "warning",
  })).outputFiles[0]!.text.replace(/<\/script/gi, "<\\/script");
  const lireUi = (f: string) => readFileSync(join(UI, f), "utf8");
  const attribut = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  const html = lireUi("page.html").replace("/*__CSS__*/", () => STYLES.map((f) => lireUi(`style-${f}.css`)).join("\n"))
    .replace(/\{\{= ([^}]+)\}\}/g, (_, f: string) => String(formule(f)(globales))).replace(/\{\{([a-z0-9_.]+)\}\}/g, (_, cle: string) => attribut(T(cle)));
  return html.replace("<!DOCTYPE html>", "<!DOCTYPE html>\n<!-- Page construite : ne pas la modifier ici. Les sources sont dans cordee/ (voir cordee/LISEZMOI.md). -->").replace("/*__JS__*/", () => js);
}

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".ico": "image/x-icon", ".mp3": "audio/mpeg",
};
async function ecrire(): Promise<void> {
  const html = await construirePage();
  writeFileSync(PAGE, html);
  console.log(`✓ jeu_cordee.html construit (${Math.round(Buffer.byteLength(html) / 1024)} Ko)`);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === normalize(process.argv[1])) {
  const servir = process.argv.includes("--serve");
  try { await ecrire(); } catch (e) { console.error("✗ " + (e as Error).message); if (!servir) process.exit(1); }
  if (servir) {
    const port = Number(process.env.PORT ?? 4174);
    createServer(async (req, res) => {
      const fichier = normalize(join(SITE, decodeURIComponent((req.url ?? "/").split("?")[0]!)));
      if (!fichier.startsWith(SITE)) { res.writeHead(403).end(); return; }
      try {
        if (fichier === PAGE) await ecrire();
        res.writeHead(200, { "content-type": TYPES[extname(fichier)] ?? "application/octet-stream", "cache-control": "no-store" }).end(readFileSync(fichier));
      } catch (e) { res.writeHead(fichier === PAGE ? 500 : 404, { "content-type": "text/plain; charset=utf-8" }).end((e as Error).message); }
    }).listen(port, "127.0.0.1", () => console.log(`→ http://localhost:${port}/jeu_cordee.html  (Ctrl+C pour arrêter)`));
  }
}
