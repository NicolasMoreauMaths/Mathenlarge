// Construit ../effets.js (PixiJS, les effets et leurs images) et met à jour son numéro de version dans jeu_cube.html.
// La page de la Cordée est construite dans ../cordee : la reconstruire ensuite (npm run build là-bas).
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SRC = dirname(fileURLToPath(import.meta.url)), DOSSIER = join(SRC, ".."), PAGE = join(DOSSIER, "..", "jeu_cube.html");
const js = (await build({
  entryPoints: [join(SRC, "entree.js")], bundle: true, minify: true, write: false, format: "iife", target: "es2020",
  legalComments: "none", logLevel: "warning", loader: { ".webp": "dataurl" },
})).outputFiles[0].text;
const licence = readFileSync(join(DOSSIER, "node_modules", "pixi.js", "LICENSE"), "utf8").trim();
const sortie = `/*! PixiJS — https://pixijs.com\n${licence}\n*/\n${js}`;
writeFileSync(join(DOSSIER, "effets.js"), sortie);

const version = createHash("sha1").update(sortie).digest("hex").slice(0, 10), page = readFileSync(PAGE, "utf8"), motif = /effets-combos\/effets\.js\?v=[0-9a-f]*/;
if (!motif.test(page)) throw new Error("jeu_cube.html ne charge pas effets-combos/effets.js?v=…");
writeFileSync(PAGE, page.replace(motif, `effets-combos/effets.js?v=${version}`));
console.log(`✓ effets.js construit (${Math.round(sortie.length / 1024)} Ko), version ${version}`);
