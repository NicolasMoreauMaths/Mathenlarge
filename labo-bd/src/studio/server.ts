// Ouvre l'atelier d'images dans Chromium. Les modèles téléchargés restent hors du dépôt : LABO_MODELES donne leur dossier.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const HERE = dirname(fileURLToPath(import.meta.url)), RES = process.env.LABO_MODELES ?? "";
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => f.isDirectory() ? files(join(dir, f.name)) : [join(dir, f.name)]);
/** Pour chaque paquet : nom du modèle → adresse, en préférant le format le plus fidèle. */
function index() {
  const packs: Record<string, Record<string, string>> = {};
  for (const pack of readdirSync(RES)) {
    // Les personnages ont besoin du squelette (fbx) ; ailleurs, les couleurs sont plus justes en obj.
    const found: Record<string, string> = {}, order = pack.startsWith("animated") ? [".glb", ".fbx"] : [".glb", ".obj"];
    if (!statSync(join(RES, pack)).isDirectory()) continue;
    for (const f of files(join(RES, pack))) {
      const ext = extname(f).toLowerCase(), name = f.slice(f.lastIndexOf("/") + 1, -ext.length || undefined);
      if (!order.includes(ext)) continue;
      const old = found[name]; if (old && order.indexOf(extname(old).toLowerCase()) <= order.indexOf(ext)) continue;
      found[name] = "/res/" + relative(RES, f).split("/").map(encodeURIComponent).join("/");
    }
    packs[pack] = found;
  }
  return packs;
}
export async function openStudio(entry = "studio.ts") {
  if (!existsSync(RES)) throw new Error("LABO_MODELES doit donner le dossier des modèles téléchargés (voir src/studio/SOURCES.md).");
  const js = (await build({ entryPoints: [join(HERE, entry)], bundle: true, write: false, format: "iife", target: "es2022", logLevel: "warning" })).outputFiles[0]!.text, packs = index();
  const server = createServer((req, res) => {
    const url = decodeURIComponent((req.url ?? "/").split("?")[0]!);
    if (url === "/") { res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(`<!doctype html><style>@font-face{font-family:Bangers;src:url(/bangers.woff2)}</style><body><script>window.PACKS=${JSON.stringify(packs)}</script><script src="/studio.js"></script>`); return; }
    if (url === "/studio.js") { res.writeHead(200, { "content-type": "text/javascript; charset=utf-8" }).end(js); return; }
    const file = url.startsWith("/res/") ? join(RES, url.slice(5)) : url === "/bangers.woff2" ? join(HERE, "..", "..", "node_modules/@fontsource/bangers/files/bangers-latin-400-normal.woff2") : "";
    if (!file || !existsSync(file)) { res.writeHead(404).end(); return; }
    res.writeHead(200).end(readFileSync(file));
  });
  await new Promise<void>((ok) => server.listen(0, ok));
  const { chromium } = createRequire(import.meta.url)("playwright"), browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), page = await browser.newPage();
  page.on("pageerror", (e: Error) => console.error("page :", e.message)); page.on("console", (m: any) => { if (m.type() === "error" && !/404|GPU stall/.test(m.text())) console.error("console :", m.text().slice(0, 300)); });
  await page.goto(`http://localhost:${(server.address() as { port: number }).port}/`);
  await page.waitForFunction("window.studioReady"); await page.evaluate(() => document.fonts.load("40px Bangers"));
  return { page, close: async () => { await browser.close(); server.close(); } };
}
export const saveDataUrl = (path: string, url: string) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, Buffer.from(url.slice(url.indexOf(",") + 1), "base64")); };
