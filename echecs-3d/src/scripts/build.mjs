// npm run build            construit echecs-3d/vue3d.js (three.js compris), chargé seulement quand l'élève choisit la 3D
// npm run essai            … puis fabrique .tmp/essai/ : la page d'essai à part (une partie contre l'ordinateur), avec tout ce qu'il lui faut
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const JEU = join(dirname(fileURLToPath(import.meta.url)), "../.."), SITE = join(JEU, "..");
await build({ entryPoints: [join(JEU, "src/vue3d.js")], bundle: true, minify: true, format: "iife", target: "es2020", charset: "utf8", legalComments: "none", outfile: join(JEU, "vue3d.js"), banner: { js: "/* Fichier construit (npm run build) : sources dans echecs-3d/src. three.js, licence MIT, voir licences.txt. */" } });
console.log("✓ echecs-3d/vue3d.js", Math.round(readFileSync(join(JEU, "vue3d.js")).length / 1024), "Ko");
if (process.argv.includes("--essai")) {
  const T = join(JEU, ".tmp/essai"); rmSync(T, { recursive: true, force: true }); mkdirSync(join(T, "polices/google"), { recursive: true });
  let h = readFileSync(join(SITE, "jeu_echecs.html"), "utf8");
  const css = h.match(/polices\/google\/[^"]+\.css/)[0], texte = readFileSync(join(SITE, css), "utf8"); writeFileSync(join(T, css), texte);
  for (const u of new Set([...texte.matchAll(/url\((["']?)([^)"']+)\1\)/g)].map(m => m[2]))) { const f = join(dirname(css), u); if (existsSync(join(SITE, f))) { mkdirSync(dirname(join(T, f)), { recursive: true }); cpSync(join(SITE, f), join(T, f)); } }
  h = h.replace(/<script src="(curseur|xp-ateliers|largeur-mobile)\.js"[^>]*><\/script>\n/g, "").replace(/<script src="https:\/\/www\.gstatic[^\n]+\n/g, "").replace(/<link rel="(manifest|icon)"[^>]*>\n/g, "")
    .replace(/<title>.*?<\/title>/, '<title>Échecs en 3D, page d\'essai</title>\n<meta name="claude:search" content="Page d\'essai d\'un échiquier en 3D : une partie contre l\'ordinateur (Stockfish), avec un bouton À plat / 3D et deux styles de pièces, marbre et bois. On touche ou on glisse une pièce pour jouer, on tourne la vue et on zoome.">')
    .replace("</style>\n</head>", '</style>\n<link rel="stylesheet" href="echecs-3d/pont.css">\n<style>#jeu-retour,#btn-menu,.btn-retour-flottant{visibility:hidden}@media(min-width:901px){#btn-menu{display:none}}</style>\n</head>')
    .replace("</body>", `<script>/* Page d'essai : tout de suite une partie contre l'ordinateur, en 3D. Une question du navigateur ne s'affiche pas dans ce cadre : « Abandonner » agit donc directement. */
window.confirm=()=>true; goMenu=()=>{}; try{ if(!localStorage.getItem('echecs-vue'))localStorage.setItem('echecs-vue','3d'); }catch(e){ }
</script>
<script src="echecs-3d/pont.js"></script>
<script>if(!reprendsPartie())startSolo();</script>
</body>`);
  writeFileSync(join(T, "index.html"), h);
  cpSync(join(SITE, "echecs-puzzles.js"), join(T, "echecs-puzzles.js"));
  for (const f of ["stockfish.js", "stockfish.wasm", "stockfish.wasm.js"]) cpSync(join(SITE, "stockfish", f), join(T, "stockfish", f));
  for (const f of ["pont.js", "pont.css", "vue3d.js", "modeles", "images", "licences.txt"]) if (existsSync(join(JEU, f))) cpSync(join(JEU, f), join(T, "echecs-3d", f), { recursive: true });
  console.log("✓ .tmp/essai/");
}
