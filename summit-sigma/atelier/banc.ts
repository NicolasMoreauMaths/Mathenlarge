// Construit le banc d'essai : une seule page, sans connexion, pour juger les sensations avant la vraie interface.
//   npm run banc     écrit .tmp/banc-essai.html
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { readRawContent } from "../src/content/load-node.ts";
import { validateContent } from "../src/content/validate.ts";

const { content } = validateContent(readRawContent());
if (!content) throw new Error("Contenu invalide : lancer « npm run validate » d'abord.");
const js = await build({
  entryPoints: [join(import.meta.dirname, "banc", "jeu.ts")], bundle: true, minify: true, write: false, format: "iife", target: "es2022", legalComments: "none", logLevel: "warning",
  plugins: [{ name: "contenu", setup(b) { b.onResolve({ filter: /^virtual:content$/ }, (a) => ({ path: a.path, namespace: "contenu" })); b.onLoad({ filter: /.*/, namespace: "contenu" }, () => ({ contents: JSON.stringify(content), loader: "json" })); } }],
});
const out = join(import.meta.dirname, "..", ".tmp");
mkdirSync(out, { recursive: true });
const page = readFileSync(join(import.meta.dirname, "banc", "page.html"), "utf8").replace("/*JEU*/", () => js.outputFiles[0]!.text.replace(/<\/script/g, "<\\/script"));
writeFileSync(join(out, "banc-essai.html"), page);
console.log(`${join(out, "banc-essai.html")}  (${Math.round(page.length / 1024)} Ko)`);
