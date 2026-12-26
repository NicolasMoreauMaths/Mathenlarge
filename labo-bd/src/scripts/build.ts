// Construit le jeu : index.html (code, styles, contenu et polices compris), manifest.webmanifest et sw.js. Les images restent dans images/.
// Rien n'est chargé depuis un autre site : le jeu s'ouvre aussi en double-cliquant sur index.html.
//
//   npm run build            construit
//   npm run dev              construit, puis sert le dossier sur http://localhost:4175
import { createHash } from "node:crypto";
import { slipsOf } from "../engine/mistakes.ts";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { build, type Plugin } from "esbuild";
import { readRawContent } from "../content/load-node.ts";
import { neededImages } from "../content/look.ts";
import type { Content } from "../content/types.ts";
import { validateContent } from "../content/validate.ts";
import { CONTENT_ICONS, UI_ICONS } from "../ui/icons.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", ".."), UI = join(ROOT, "src", "ui"), IMAGES = join(ROOT, "images"), MODULES = join(ROOT, "node_modules");
const font = (path: string) => `data:font/woff2;base64,${readFileSync(join(MODULES, "@fontsource", path)).toString("base64")}`;
const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));

/** Le contenu tel qu'il part dans le jeu : sans les solutions. */
export function shipped(c: Content): Content { return { ...c, arcs: c.arcs.map((a) => ({ ...a, scenes: a.scenes.map((s) => ({ ...s, slips: slipsOf(s), solution_ast: { scripts: [] }, sketches: s.sketches.map((x) => ({ ...x, slips: slipsOf(x), solution_ast: { scripts: [] }, ...(x.warmups ? { warmups: x.warmups.map((w) => ({ ...w, solution_ast: { scripts: [] } })) } : {}), game: x.game.type === "piège" ? { ...x.game, x: 0, y: 0 } : x.game.type === "crocheter" ? { ...x.game, answers: [] } : x.game })), challenges: s.challenges.map((x) => ({ ...x, solution_ast: { scripts: [] } })) })) })) }; }
function readIcons(): Record<string, string> {
  return Object.fromEntries([...new Set([...Object.values(CONTENT_ICONS), ...UI_ICONS])].map((n) => [n, [...readFileSync(join(MODULES, "@phosphor-icons/core/assets/fill", `${n}-fill.svg`), "utf8").matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join(" ")]));
}
export async function buildGame(): Promise<{ kb: number; images: number }> {
  const report = validateContent(readRawContent());
  if (!report.ok || !report.content) throw new Error("Contenu invalide (voir « npm run validate ») :\n" + report.issues.filter((i) => i.level === "error").slice(0, 8).map((i) => `  ${i.file} — ${i.where} : ${i.message}`).join("\n"));
  const content = report.content, missing = neededImages(content).filter((f) => !existsSync(join(IMAGES, f)));
  if (missing.length) throw new Error(`${missing.length} image(s) manquante(s) (« npm run images -- --manque ») :\n  ${missing.slice(0, 10).join("\n  ")}`);
  const virtual: Plugin = { name: "labo-bd", setup(b) {
    b.onResolve({ filter: /^virtual:/ }, (a) => ({ path: a.path, namespace: "virtual" }));
    b.onLoad({ filter: /.*/, namespace: "virtual" }, (a) => ({ loader: "json", contents: a.path === "virtual:content" ? JSON.stringify(shipped(content)) : a.path === "virtual:icons" ? JSON.stringify(readIcons()) : readFileSync(join(IMAGES, "index.json"), "utf8") }));
  } };
  // Les gestes d'enquête ont une échelle commune (--g), que le téléphone réduit quand un mécanisme déborde de sa fiche.
  const scaled: Plugin = { name: "echelle-des-gestes", setup(b) { b.onLoad({ filter: /gestures\.css$/ }, (a) => ({ loader: "css", contents: readFileSync(a.path, "utf8").split("\n").map((l) => l.startsWith("@media") ? l : l.replace(/(?<![\w#.-])(-?[\d.]+)rem\b/g, "calc($1rem*var(--g,1))")).join("\n") })); } };
  const options = { bundle: true, minify: true, write: false, legalComments: "none", logLevel: "warning" } as const;
  const [js, css] = await Promise.all([build({ ...options, entryPoints: [join(UI, "main.ts")], format: "iife", target: ["chrome111", "safari16.4", "firefox115"], plugins: [virtual] }), build({ ...options, entryPoints: [join(UI, "styles.css")], plugins: [scaled], target: ["chrome111", "safari16.4", "firefox115"], external: ["__*", "images/*"] })]);
  // 1vw et 1vh passent par une variable : un téléphone dont la page est couchée à la main garde ainsi les bonnes mesures.
  const styles = css.outputFiles[0]!.text.replace(/(?<![\w#-]|--v[wh]:|--v[wh]: )(-?[\d.]+)v([wh])\b/g, "calc($1*var(--v$2))").replace("__TITRE__", font("bangers/files/bangers-latin-400-normal.woff2")).replace("__TEXTE__", font("comic-neue/files/comic-neue-latin-700-normal.woff2"));
  const html = readFileSync(join(UI, "index.html"), "utf8").replace("/*__CSS__*/", () => styles).replace("/*__JS__*/", () => js.outputFiles[0]!.text.replace(/<\/script/gi, "<\\/script"));
  const files = walk(IMAGES).filter((f) => /\.(webp|png)$/.test(f)).sort(), names = files.map((f) => `./images/${f.slice(IMAGES.length + 1).replaceAll("\\", "/")}`), hash = createHash("sha1"); for (const f of files) hash.update(f.slice(IMAGES.length)).update(readFileSync(f));
  // Les tenues gagnées se chargent quand on les porte, puis restent dans le cache.
  const first = names.filter((n) => n.includes("/ui/") || n.endsWith("/toit.webp")), rest = names.filter((n) => !first.includes(n) && !n.includes("/tenues/"));
  writeFileSync(join(ROOT, "index.html"), html);
  writeFileSync(join(ROOT, "sw.js"), readFileSync(join(UI, "sw.js"), "utf8").replace("__VERSION__", createHash("sha1").update(html).digest("hex").slice(0, 10)).replace("__IMAGES__", hash.digest("hex").slice(0, 10)).replace("__PREMIERES__", JSON.stringify(first)).replace("__SUITE__", JSON.stringify(rest)));
  writeFileSync(join(ROOT, "manifest.webmanifest"), JSON.stringify({
    name: "Labo BD : Code-Héros", short_name: "Labo BD", description: "Escape game en bande dessinée : fouille, trouve la règle, programme la suite avec des blocs.", lang: "fr", start_url: "./index.html", scope: "./", display: "fullscreen", orientation: "any", background_color: "#17121f", theme_color: "#17121f",
    icons: [["icone-192", "192x192", "any"], ["icone-512", "512x512", "any"], ["icone-maskable-512", "512x512", "maskable"]].map(([f, sizes, purpose]) => ({ src: `images/ui/${f}.png`, sizes, type: "image/png", purpose })),
  }, null, 2) + "\n");
  return { kb: Math.round(Buffer.byteLength(html) / 1024), images: files.length };
}
const MIME: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp" };
/** Sert le jeu construit, comme le ferait le site. */
export function serveGame(port: number): Promise<{ url: string; close: () => void }> {
  const server = createServer((req, res) => {
    const path = decodeURIComponent((req.url ?? "/").split("?")[0]!), file = normalize(join(ROOT, path === "/" ? "index.html" : path));
    if (!file.startsWith(ROOT) || !existsSync(file)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" }).end(readFileSync(file));
  });
  return new Promise((ok) => server.listen(port, () => { const a = server.address(); ok({ url: `http://localhost:${typeof a === "object" && a ? a.port : port}/`, close: () => { server.closeAllConnections(); server.close(); } }); }));
}
if (process.argv[1] && fileURLToPath(import.meta.url) === normalize(process.argv[1])) {
  try { const r = await buildGame(); console.log(`✓ index.html (${r.kb} Ko), sw.js, manifest.webmanifest ; ${r.images} images`); } catch (e) { console.error((e as Error).message); process.exit(1); }
  if (process.argv.includes("--serve")) console.log(`→ ${(await serveGame(Number(process.env.PORT ?? 4175))).url}  (Ctrl+C pour arrêter)`);
}
