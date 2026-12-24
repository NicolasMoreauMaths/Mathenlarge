// npm run build            construit echecs-3d/vue3d.js (three.js compris), chargé seulement quand l'élève choisit la 3D
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const JEU = join(dirname(fileURLToPath(import.meta.url)), "../..");
await build({ entryPoints: [join(JEU, "src/vue3d.js")], bundle: true, minify: true, format: "iife", target: "es2020", charset: "utf8", legalComments: "none", outfile: join(JEU, "vue3d.js"), banner: { js: "/* Fichier construit (npm run build) : sources dans echecs-3d/src. three.js, licence MIT, voir licences.txt. */" } });
console.log("✓ echecs-3d/vue3d.js", Math.round(readFileSync(join(JEU, "vue3d.js")).length / 1024), "Ko");
