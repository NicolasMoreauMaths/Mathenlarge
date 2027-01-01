// Redessine les objets, les personnages, leurs tenues et la foule dans chaque style : styles/<style>.dessins.js.
// À relancer quand un dessin d'origine, une tenue ou un style change. Le jeu se construit ensuite avec « npm run build ».
//
//   node src/scripts/dessiner.ts            tous les styles
//   node src/scripts/dessiner.ts cahier     un seul
//
// Il faut Playwright et, en Python, numpy, scipy et Pillow.

import { execFile } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { STYLES } from "../styles/index.ts";
import type { StyleId } from "../styles/index.ts";
import { drawingsFile, readFrames, writeDrawings } from "./build.ts";

const run = promisify(execFile), SRC = join(import.meta.dirname, ".."), TOOLS = join(import.meta.dirname, "dessins");
const uri = (path: string) => `data:image/webp;base64,${readFileSync(path).toString("base64")}`;

async function draw(id: StyleId): Promise<void> {
  const dir = mkdtempSync(join(tmpdir(), `pressmaths-${id}-`)), assets = join(dir, "assets"), out = join(dir, "objets.json");
  try {
    cpSync(join(SRC, "assets"), assets, { recursive: true });
    await Promise.all([
      run("node", [join(TOOLS, "objets.cjs"), join(assets, "objets"), out, id], { env: { ...process.env, ROUGH: join(SRC, "..", "node_modules", "roughjs") } }),
      run("python3", [join(TOOLS, "personnages.py"), assets, id, join(SRC, "data", "characters.json")]),
    ]);
    const people = join(assets, "personnages"), files = readdirSync(people);
    const cast = Object.fromEntries(Object.entries(readFrames()).map(([c, layers]) => [c, Object.fromEntries(Object.entries(layers).map(([k, box]) => {
      const worn = files.filter((f) => f.startsWith(`${c}.${k}@`));
      // Une tenue n'est chargée que si l'élève la fait porter : elle reste un fichier à part.
      const outfits = Object.fromEntries(worn.map((f) => { const look = f.slice(`${c}.${k}@`.length, -5), to = `styles/tenues/${id}.${c}.${k}.${look}.webp`; cpSync(join(people, f), join(SRC, "..", to)); return [look, to]; }));
      return [k, { box, src: uri(join(people, `${c}.${k}.webp`)), ...(worn.length && { outfits }) }];
    }))]));
    const text = writeDrawings({ art: JSON.parse(readFileSync(out, "utf8")) as Record<string, string>, cast, decor: { foule: uri(join(assets, "decors", "foule.webp")) } });
    writeFileSync(drawingsFile(id), text);
    console.log(`✓ ${id} (${Math.round(text.length / 1024)} Ko)`);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
const asked = process.argv.slice(2);
await Promise.all(STYLES.filter((id) => id !== "original" && (!asked.length || asked.includes(id))).map(draw));
