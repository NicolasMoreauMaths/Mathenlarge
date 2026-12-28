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
import { COINS } from "../engine/till.ts";
import { build } from "esbuild";
import type { Plugin } from "esbuild";
import { loadContent } from "../content/load.ts";
import { validateContent } from "../content/validate.ts";
import type { Content } from "../content/validate.ts";
import { SOUND_FILES } from "../ui/audio.ts";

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
/** Toutes les images et tous les sons que le jeu peut demander, déduits des données */
export function neededFiles(content: Content): string[] {
  const { decor, staff, story } = content, moods = new Map(story.characters.map((c) => [c.id, c.moods as readonly string[]]));
  const layers = [...decor.floors.filter((x) => x.id !== "parquet").flatMap((x) => [`sol-${x.id}`, `aile-sol-${x.id}`]), ...decor.walls.filter((x) => x.id !== "sauge").flatMap((x) => [`mur-${x.id}`, `aile-mur-${x.id}`]), ...decor.counters.map((x) => `comptoir-${x.id}`), ...decor.furniture.flatMap((x) => [`table-${x.id}`, `chaise-${x.id}-n`, `chaise-${x.id}-o`]), ...decor.items.map((x) => `d-${x.id}`)];
  if (content.scenarios.some((x) => x.place === "kiosque")) layers.push("kiosque-fond", "kiosque");
  const samples = [...decor.floors.map((x) => `floor-${x.id}`), ...decor.walls.map((x) => `walls-${x.id}`), ...decor.counters.map((x) => `counter-${x.id}`), ...decor.furniture.map((x) => `furniture-${x.id}`), ...decor.items.map((x) => `item-${x.id}`)];
  const people = [...staff.flatMap((x) => [x.id, `visage-${x.id}-calme`, `visage-${x.id}-joie`]), ...[...moods].flatMap(([id, list]) => [id, ...list.map((m) => `visage-${id}-${m}`)])];
  return [...images(content), ...layers.map((n) => `images/salle/${n}.webp`), ...samples.map((n) => `images/deco/${n}.webp`), ...people.map((n) => `images/gens/${n}.webp`), ...SOUND_FILES, ...content.radio.map((x) => `sons/radio/${x.file}`)];
}
function images(content: Content): string[] {
  return [...content.recipes.map((x) => x.id), ...content.ingredients.map((x) => `ing-${x.id}`), ...content.upgrades.map((x) => `am-${x.id}`), ...content.events.map((x) => `ev-${x.id}`), ...["S", "A", "B", "C"].map((r) => `rang-${r}`), ...COINS.map((c) => `piece_${c}`), "main", ...content.scenarios.flatMap((s) => (s.path ? s.path.steps.map((x) => x.reward.icon) : []))].map((n) => `images/objets/${n}.webp`).concat(`images/gens/${content.guide.host.image}.webp`);
}
/** Gardés dès la première visite. La musique (lourde) l'est à la première écoute, station par station. */
const kept = () => ["images/objets", "images/salle", "images/deco", "images/gens", "images/cadres", "sons/bruits"].flatMap((d) => readdirSync(join(GAME, d)).filter((f) => /\.(webp|mp3)$/.test(f)).sort().map((f) => `${d}/${f}`));

/** Les cadres du menu, mis dans la page : sans cela, le texte s'affiche un instant sans ses cartes ni ses boutons. Écrits une seule fois, relus par des variables. */
const FRAMES = ["carte", "vert", "cuivre", "creme", "bois"];
function withFrames(css: string): string {
  const vars = FRAMES.map((n) => `--cadre-${n}:url(data:image/webp;base64,${readFileSync(join(GAME, "images", "cadres", `${n}.webp`)).toString("base64")})`).join(";");
  return `:root{${vars}}` + css.replace(/url\("?images\/cadres\/(\w+)\.webp"?\)/g, (all, n: string) => (FRAMES.includes(n) ? `var(--cadre-${n})` : all));
}
/** Les dessins du menu et le fond de la salle : demandés dès le début de la page, avant que le jeu soit lu */
const FIRST = ["objets/logo", "objets/espresso", "objets/ev-cafe_plus_cher", "objets/attente", "objets/am-grande_salle", "salle/fond", "salle/quartier"];
const preload = () => FIRST.map((n) => `<link rel="preload" as="image" href="images/${n}.webp">`).join("\n");

/** Fabrique les trois fichiers, sans les écrire ; lève une erreur lisible si une donnée ou une image manque */
export async function buildGame(): Promise<Record<string, string>> {
  const { content, problems } = validateContent(loadContent());
  if (!content) throw new Error("Contenu non valable (voir « npm run validate ») :\n" + problems.filter((p) => p.level === "error").slice(0, 8).map((p) => `  ${p.file} — ${p.where} : ${p.message}`).join("\n"));
  const lost = neededFiles(content).filter((f) => !existsSync(join(GAME, f))); if (lost.length) throw new Error(`Images ou sons manquants (voir atelier/LISEZMOI.md) : ${lost.join(", ")}`);
  const common = { bundle: true, minify: true, write: false as const, legalComments: "none" as const, logLevel: "warning" as const, charset: "utf8" as const, target: ["chrome107", "firefox104", "safari16"] };
  const [js, css] = await Promise.all([
    build({ ...common, entryPoints: [join(UI, "main.ts")], format: "iife", plugins: [contentPlugin(content), noLocales] }),
    build({ ...common, entryPoints: [join(UI, "styles.css")], loader: { ".woff2": "dataurl" }, external: ["images/*"] }),
  ]);
  const html = readFileSync(join(UI, "page.html"), "utf8")
    .replace("<!DOCTYPE html>", "<!DOCTYPE html>\n<!-- Page construite : ne pas la modifier ici. Les sources sont dans espresso-et-equations/src (voir LISEZMOI.md). -->")
    .replace("/*__ORIENTATION__*/", () => readFileSync(join(SITE, "orientation.js"), "utf8").trim())
    .replace("/*__CSS__*/", () => withFrames(css.outputFiles![0]!.text)).replace("<!--__PRELOAD__-->", preload).replace("/*__JS__*/", () => js.outputFiles![0]!.text.replace(/<\/script/gi, "<\\/script"));
  const files = kept(), hash = createHash("sha1").update(html); for (const f of files) hash.update(f).update(readFileSync(join(GAME, f)));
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

const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".txt": "text/plain; charset=utf-8" };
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
