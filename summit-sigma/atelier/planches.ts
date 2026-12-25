// Planches de relecture : toutes les salles d'un chapitre sur une image, avec le trajet du robot et les trouvailles.
//   npm run planches [-- dossier]     (par défaut : .tmp/planches)

import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { readRawContent } from "../src/content/load-node.ts";
import { applyVariant } from "../src/content/resolve.ts";
import { validateContent } from "../src/content/validate.ts";
import { drawRoom } from "./dessin.ts";
import { World } from "./physique.ts";
import { search } from "./recherche.ts";

const out = resolve(process.argv[2] ?? join(import.meta.dirname, "..", ".tmp", "planches")), { content } = validateContent(readRawContent());
if (!content) throw new Error("Contenu invalide : lancer « npm run validate » d'abord.");
mkdirSync(out, { recursive: true });
const { chromium } = createRequire(import.meta.url)("playwright") as { chromium: { launch(): Promise<any> } };
const browser = await chromium.launch();
for (const c of content.chapters) {
  const figures = c.faces.flatMap((f) => f.rooms.map((room, i) => {
    const live = applyVariant(room, room.variants[0]!), s = search(new World(live, content.physics.physics, c.audio.beat_frames));
    const pal = i >= f.rooms.length / 2 ? c.theme.to : c.theme.from, found = content.collectibles.filter((b) => b.room === room.id);
    return `<figure><figcaption><b>${f.id.toUpperCase()}${i + 1}. ${room.name}</b><span>${"●".repeat(Math.ceil(room.difficulty / 2))}${"○".repeat(5 - Math.ceil(room.difficulty / 2))}</span></figcaption>${drawRoom(live, pal, { path: s.path, berries: found })}<p>${room.notions.map((n) => `${n.level} · ${n.label}`).join(" — ") || "Prise en main"}</p></figure>`;
  }));
  const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:28px;background:#0C0A18;color:#EDE9FF;font:15px/1.35 system-ui,sans-serif}h1{font-size:30px;margin:0}h1+p{margin:4px 0 20px;color:#B9B2DA;font-size:17px}main{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}figure{margin:0}figcaption{display:flex;justify-content:space-between;margin-bottom:6px}span{color:#FFC857;letter-spacing:2px}svg{border-radius:6px;display:block}figure p{margin:5px 0 0;color:#B9B2DA;font-size:13px}</style><h1>${c.order}. ${c.name}</h1><p>${c.tagline} — ${c.altitude.from} → ${c.altitude.to} m</p><main>${figures.join("")}</main>`;
  const file = join(out, `chapitre-${c.order}`);
  writeFileSync(`${file}.html`, html);
  const page = await browser.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1.5 });
  await page.goto(pathToFileURL(`${file}.html`).href);
  await page.screenshot({ path: `${file}.png`, fullPage: true });
  await page.close();
  console.log(`${file}.png`);
}
await browser.close();
