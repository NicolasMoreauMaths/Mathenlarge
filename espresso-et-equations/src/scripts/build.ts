// Construit le jeu : index.html (code, styles, polices et données dans un seul fichier), sw.js et manifest.webmanifest.
// Le site n'a pas d'étape de construction : ces fichiers sont versionnés, il faut donc les reconstruire après chaque changement.
//
//   npm run build     construit
//   npm run dev       construit, puis sert le site sur http://localhost:4176/espresso-et-equations/ (reconstruit à chaque rechargement)
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import type { Plugin } from "esbuild";
import { loadContent } from "../content/load.ts";
import { validateContent } from "../content/validate.ts";
import type { Content } from "../content/validate.ts";

const UI = join(dirname(fileURLToPath(import.meta.url)), "..", "ui"), GAME = join(UI, "..", ".."), SITE = join(GAME, "..");
const NAME = "Espresso & Équations", TEXT = "Tiens ton café : fixe tes prix, remplis ta réserve, et fais parler les chiffres.";

/** En base64 : les réponses des audits ne se lisent pas d'un coup d'œil dans le code de la page */
const contentPlugin = (content: Content): Plugin => ({
  name: "contenu",
  setup(b) {
    b.onResolve({ filter: /^virtual:content$/ }, (a) => ({ path: a.path, namespace: "contenu" }));
    b.onLoad({ filter: /.*/, namespace: "contenu" }, () => ({ contents: Buffer.from(JSON.stringify(content)).toString("base64"), loader: "text" }));
  },
});
/** Zod embarque ses messages dans une cinquantaine de langues : aucun ne sert ici. */
const noLocales: Plugin = {
  name: "zod-sans-langues",
  setup(b) {
    b.onResolve({ filter: /locales\/index\.js$/ }, (a) => ({ path: a.path, namespace: "vide" }));
    b.onLoad({ filter: /.*/, namespace: "vide" }, () => ({ contents: "export {}", loader: "js" }));
  },
};
/** Toutes les images que le jeu peut demander, déduites des données */
export function neededImages(content: Content): string[] {
  return [...content.recipes.map((x) => x.id), ...content.ingredients.map((x) => `ing-${x.id}`), ...content.upgrades.map((x) => `am-${x.id}`), ...content.events.map((x) => `ev-${x.id}`), ...["S", "A", "B", "C"].map((r) => `rang-${r}`)].map((n) => `images/objets/${n}.webp`).concat(`images/gens/${content.guide.host.image}.webp`);
}
const images = () => ["objets", "salle", "gens", "cadres"].flatMap((d) => readdirSync(join(GAME, "images", d)).filter((f) => f.endsWith(".webp")).sort().map((f) => `images/${d}/${f}`));

/** Fabrique les trois fichiers, sans les écrire ; lève une erreur lisible si une donnée ou une image manque */
export async function buildGame(): Promise<Record<string, string>> {
  const { content, problems } = validateContent(loadContent());
  if (!content) throw new Error("Contenu non valable (voir « npm run validate ») :\n" + problems.filter((p) => p.level === "error").slice(0, 8).map((p) => `  ${p.file} — ${p.where} : ${p.message}`).join("\n"));
  const lost = neededImages(content).filter((f) => !existsSync(join(GAME, f))); if (lost.length) throw new Error(`Images manquantes (voir atelier/LISEZMOI.md) : ${lost.join(", ")}`);
  const common = { bundle: true, minify: true, write: false as const, legalComments: "none" as const, logLevel: "warning" as const, charset: "utf8" as const, target: ["chrome107", "firefox104", "safari16"] };
  const [js, css] = await Promise.all([
    build({ ...common, entryPoints: [join(UI, "main.ts")], format: "iife", plugins: [contentPlugin(content), noLocales] }),
    build({ ...common, entryPoints: [join(UI, "styles.css")], loader: { ".woff2": "dataurl" }, external: ["images/*"] }),
  ]);
  const html = readFileSync(join(UI, "page.html"), "utf8")
    .replace("<!DOCTYPE html>", "<!DOCTYPE html>\n<!-- Page construite : ne pas la modifier ici. Les sources sont dans espresso-et-equations/src (voir LISEZMOI.md). -->")
    .replace("/*__ORIENTATION__*/", () => readFileSync(join(SITE, "orientation.js"), "utf8").trim())
    .replace("/*__CSS__*/", () => css.outputFiles![0]!.text).replace("/*__JS__*/", () => js.outputFiles![0]!.text.replace(/<\/script/gi, "<\\/script"));
  const files = images(), hash = createHash("sha1").update(html); for (const f of files) hash.update(f).update(readFileSync(join(GAME, f)));
  return {
    "index.html": html,
    "sw.js": readFileSync(join(UI, "sw.js"), "utf8").replace("__VERSION__", hash.digest("hex").slice(0, 10)).replace("__FILES__", JSON.stringify(["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", ...files.map((f) => "./" + f)])),
    "manifest.webmanifest": JSON.stringify({
      name: NAME, short_name: "Espresso", description: TEXT, lang: "fr", start_url: "./index.html", scope: "./", display: "standalone", background_color: "#2b211a", theme_color: "#2b211a",
      icons: [{ src: "icons/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" }, { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }],
    }, null, 2) + "\n",
  };
}
async function write(): Promise<void> {
  const out = await buildGame(); for (const [name, text] of Object.entries(out)) writeFileSync(join(GAME, name), text);
  console.log(`✓ espresso-et-equations/index.html construit (${Math.round(Buffer.byteLength(out["index.html"]!) / 1024)} Ko)`);
}

const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8" };
if (process.argv[1] && fileURLToPath(import.meta.url) === normalize(process.argv[1])) {
  const serve = process.argv.includes("--serve");
  try { await write(); } catch (e) { console.error("✗ " + (e as Error).message); if (!serve) process.exit(1); }
  if (serve) {
    const port = Number(process.env.PORT ?? 4176);
    createServer(async (req, res) => {
      let file = normalize(join(SITE, decodeURIComponent((req.url ?? "/").split("?")[0]!))); if (file.endsWith(sep)) file += "index.html";
      if (!file.startsWith(SITE)) { res.writeHead(403).end(); return; }
      const page = file === join(GAME, "index.html");
      try { if (page) await write(); res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" }).end(readFileSync(file)); }
      catch (e) { res.writeHead(page ? 500 : 404, { "content-type": "text/plain; charset=utf-8" }).end((e as Error).message); }
    }).listen(port, "127.0.0.1", () => console.log(`→ http://localhost:${port}/espresso-et-equations/  (Ctrl+C pour arrêter)`));
  }
}
