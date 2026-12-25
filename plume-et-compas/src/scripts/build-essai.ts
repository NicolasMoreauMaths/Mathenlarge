// Construit l'essai des effets de combat (un seul fichier, à part du jeu publié).
//
//   node src/scripts/build-essai.ts [fichier]     par défaut : .tmp/essai-combat.html

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { virtual } from "./build.ts";
import { jsxgraph } from "./jsxgraph.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", ".."), SRC = join(ROOT, "src");
const sortie = resolve(process.argv[2] ?? join(ROOT, ".tmp", "essai-combat.html"));
const lire = (...p: string[]): string => readFileSync(join(ROOT, ...p), "utf8");

const js = (await build({
  entryPoints: [join(SRC, "essai", "essai.ts")],
  bundle: true, minify: true, write: false, format: "iife", target: "es2022", legalComments: "none", logLevel: "warning",
  define: { __ESSAI__: "true", __EFFETS__: '""' }, loader: { ".webp": "dataurl", ".css": "text", ".svg": "text" }, logOverride: { "direct-eval": "silent" },
  plugins: [{ name: "essai", setup(b) { b.onResolve({ filter: /^virtual:essai$/ }, () => ({ path: join(SRC, "essai", "pont.ts") })); } }, virtual, jsxgraph],
})).outputFiles[0]!.text.replace(/<\/script/gi, "<\\/script");
const feuilles = [["ui", "styles.css"], ["essai", "essai.css"]];
const css = (await Promise.all(feuilles.map((f) => build({ entryPoints: [join(SRC, ...f)], bundle: true, minify: true, write: false, external: ["__FONT__"], logLevel: "warning" }))))
  // la barre de comparaison prend le haut de l'écran : le jeu se règle sur la hauteur qui reste
  .map((r, i) => (i ? r.outputFiles[0]!.text : r.outputFiles[0]!.text.replace(/\b100d?vh\b/g, "calc(100dvh - var(--barre))"))).join("").replace("__FONT__", `data:font/woff2;base64,${readFileSync(join(SRC, "assets", "fonts", "patrick-hand-latin.woff2")).toString("base64")}`);
const mentions = `/*! JSXGraph — https://jsxgraph.org\n${lire("node_modules", "jsxgraph", "LICENSE.MIT").trim()}\n\nPixiJS — https://pixijs.com\n${lire("node_modules", "pixi.js", "LICENSE").trim()}\n*/\n`;

const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Plume &amp; Compas : essai des effets</title>
<meta name="claude:search" content="Essai jouable d'un combat du jeu de cartes de maths Plume &amp; Compas, avec deux versions des effets : avant et après. On joue des cartes contre deux monstres ou l'un des douze boss, dessinés sur un cahier d'écolier ; la bonne réponse se voit dans le coup : fraction, angle ou pourcentage.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>${css}</style>
</head>
<body>
<div id="app" aria-live="off"></div>
<div id="overlay"></div>
<div id="fx" aria-hidden="true"></div>
<div id="toasts" aria-live="polite"></div>
<script>${mentions}${js}</script>
</body>
</html>
`;
mkdirSync(dirname(sortie), { recursive: true });
writeFileSync(sortie, html);
console.log(`✓ ${sortie} (${Math.round(Buffer.byteLength(html) / 1024)} Ko)`);
