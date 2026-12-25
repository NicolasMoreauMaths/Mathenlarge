// Fabrique le jeu. Aucune dépendance réseau : images, police et code sont dans le dossier.
//   npm run build     écrit index.html, sw.js et manifest.webmanifest dans summit-sigma/ (le jeu à publier)
//   npm run essai     écrit .tmp/summit-sigma-essai.html : un seul fichier, toutes les salles ouvertes, partie à part
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { readRawContent } from "../src/content/load-node.ts";
import { validateContent } from "../src/content/validate.ts";

const root = join(import.meta.dirname, ".."), pub = join(root, "public"), essai = process.argv.includes("--essai");
const { content } = validateContent(readRawContent());
if (!content) throw new Error("Contenu invalide : lancer « npm run validate » d'abord.");
const files = ["images", "polices"].flatMap((d) => readdirSync(join(pub, d)).sort().map((f) => `${d}/${f}`)), mime = (f: string) => (f.endsWith(".png") ? "image/png" : "font/woff2");
const inline = (f: string) => `data:${mime(f)};base64,${readFileSync(join(pub, f)).toString("base64")}`;
const js = await build({
  entryPoints: [join(root, "src/app/main.ts")], bundle: true, minify: !process.argv.includes("--clair"), write: false, format: "esm", target: "es2022", legalComments: "none", logLevel: "warning",
  define: { ESSAI: String(essai), FILES: essai ? JSON.stringify(Object.fromEntries(files.map((f) => [f, inline(f)]))) : "null" },
  plugins: [{ name: "contenu", setup(b) { b.onResolve({ filter: /^virtual:content$/ }, (a) => ({ path: a.path, namespace: "contenu" })); b.onLoad({ filter: /.*/, namespace: "contenu" }, () => ({ contents: JSON.stringify(content), loader: "json" })); } }],
});
const code = js.outputFiles[0]!.text.replace(/<\/script/g, "<\\/script"), css = readFileSync(join(root, "src/app/style.css"), "utf8").replace(/@(images|polices)\/([\w.-]+)/g, (_, d, f) => (essai ? inline(`${d}/${f}`) : `public/${d}/${f}`));
const head = essai ? "" : `<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="public/icones/icon-192.png">\n<link rel="apple-touch-icon" href="public/icones/icon-192.png">\n<!-- XP du site Mathenlarge ; le jeu marche aussi sans. -->\n<script src="../xp-ateliers.js"></script>`;
const page = readFileSync(join(root, "src/app/page.html"), "utf8").replace("<!--TETE-->", head).replace("/*STYLE*/", () => css).replace("/*JEU*/", () => code);
if (essai) {
  mkdirSync(join(root, ".tmp"), { recursive: true }); const out = join(root, ".tmp/summit-sigma-essai.html"); writeFileSync(out, page); console.log(`${out}  (${Math.round(page.length / 1024)} Ko)`);
} else {
  const icons = existsSync(join(pub, "icones")) ? readdirSync(join(pub, "icones")).sort() : [], all = ["./", "./index.html", "./manifest.webmanifest", ...files.map((f) => `./public/${f}`), ...icons.map((f) => `./public/icones/${f}`)];
  const print = createHash("sha256").update(page); for (const f of files) print.update(readFileSync(join(pub, f)));
  writeFileSync(join(root, "index.html"), page);
  writeFileSync(join(root, "sw.js"), readFileSync(join(root, "src/app/sw.js"), "utf8").replace("@VERSION", print.digest("hex").slice(0, 10)).replace("@FILES", JSON.stringify(all)));
  writeFileSync(join(root, "manifest.webmanifest"), JSON.stringify({ name: "Summit Σ", short_name: "Summit Σ", description: "Un jeu de plateforme de précision où les maths sont dans le mouvement.", lang: "fr", start_url: "./index.html", scope: "./", display: "fullscreen", orientation: "landscape", background_color: "#120B26", theme_color: "#120B26", icons: icons.map((f) => ({ src: `public/icones/${f}`, sizes: `${f.match(/\d+/)![0]}x${f.match(/\d+/)![0]}`, type: "image/png", purpose: f.includes("maskable") ? "maskable" : "any" })) }, null, 2) + "\n");
  console.log(`index.html ${Math.round(page.length / 1024)} Ko, ${all.length} fichiers hors connexion`);
}
