// Fabrique toutes les images du jeu d'après les données : `LABO_MODELES=dossier npm run images [-- lieux|heros|scene|objets]`.
// Écrit images/*.webp et images/index.json (tailles, pieds, bouches). À relancer quand un décor, un costume ou un indice change.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BUTTON_LOOKS, castKey, drawnZones, neededPoses, outfitFile, outfitPoses, poseFile, slug, STICKERS, SUPPORT_KINDS, TOOLS } from "../content/look.ts";
import { readRawContent } from "../content/load-node.ts";
import { validateContent } from "../content/validate.ts";
import { CONTENT_ICONS } from "../ui/icons.ts";
import { openStudio, saveDataUrl } from "./server.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", ".."), OUT = join(ROOT, "images"), INDEX = join(OUT, "index.json");
const c = validateContent(readRawContent()).content!, only = process.argv.slice(2), want = (k: string) => !only.length || only.includes(k);
type Meta = { cast: Record<string, number[]>; stage: Record<string, number[]>; zones: Record<string, number[]>; props: Record<string, number[]>; clues: Record<string, number[]>; logo: number[] };
const meta: Meta = { cast: {}, stage: {}, zones: {}, props: {}, clues: {}, logo: [], ...(existsSync(INDEX) ? JSON.parse(readFileSync(INDEX, "utf8")) : {}) };
type Page = Awaited<ReturnType<typeof openStudio>>["page"];
const jobs: { kind: string; file: string; run: (p: Page) => Promise<void> }[] = [];
const save = (name: string, url: string) => saveDataUrl(join(OUT, name), url), scenes = c.arcs.flatMap((a) => a.scenes);

for (const b of c.rules.backdrops) jobs.push({ kind: "lieux", file: `lieux/${b.id}.webp`, run: async (p) => save(`lieux/${b.id}.webp`, await p.evaluate(([i]: any) => (window as any).place(i, 1920, 1080), [b.id])) });

const PPM = 350, STAGE_PPM = 220, { panels: big, stage: small } = neededPoses(c);
for (const [set, dir, ppm, into] of [[big, "persos", PPM, meta.cast], [small, "scene", STAGE_PPM, meta.stage]] as const) for (const id of set) {
  const [who, costume, pose] = id.split("|") as [string, string, string], key = castKey(who, costume, pose);
  jobs.push({ kind: dir === "persos" ? "heros" : "scene", file: poseFile(dir, id), run: async (p) => { const r = await p.evaluate((a: any) => (window as any).cast(...a), [who, costume, pose, ppm]), size = await p.evaluate(async (u: string) => { const i = new Image(); i.src = u; await i.decode(); return [i.width, i.height]; }, r.url); save(poseFile(dir, id), r.url); into[key] = [...size, ...r.foot, ...r.mouth]; } });
}
const doll = outfitPoses(c);
for (const o of c.rewards.outfits) for (const [list, dir, ppm, into] of [[doll.panels, "persos", PPM, meta.cast], [doll.stage, "scene", STAGE_PPM, meta.stage]] as const) for (const id of list) {
  const [who, costume, pose] = id.split("|") as [string, string, string], file = outfitFile(dir, o.id, id);
  jobs.push({ kind: "tenues", file, run: async (p) => { const r = await p.evaluate((a: any) => (window as any).cast(...a), [who, costume, pose, ppm, o.dye]), size = await p.evaluate(async (u: string) => { const i = new Image(); i.src = u; await i.decode(); return [i.width, i.height]; }, r.url); save(file, r.url); into[`${o.id}/${castKey(who, costume, pose)}`] = [...size, ...r.foot, ...r.mouth]; } });
}
const prop = (name: string, into: Record<string, number[]> | null, key: string, ...args: unknown[]) => jobs.push({ kind: "objets", file: name, run: async (p) => { const r = await p.evaluate((a: any) => (window as any).prop(...a), args); save(name, r.url); if (into) into[key] = r.box; } });
for (const s of scenes) {
  for (const z of drawnZones(s)) for (const on of [true, false]) prop(`zones/${s.id}-${z.id}-${on ? "on" : "off"}.webp`, meta.zones, `${s.id}/${z.id}/${on ? "on" : "off"}`, "zone", `${s.id}/${z.id}`, z.w, z.h, on);
  for (const k of s.escape_clues) prop(`indices/${s.id}-${k.id}.webp`, meta.clues, `${s.id}/${k.id}`, "clue", `${s.id}/${k.id}`, k.kind, k.hotspot.w, k.hotspot.h);
}
for (const x of c.rules.props) for (const k of x.costumes) prop(`zones/${x.id}-${slug(k)}.webp`, meta.props, `${x.id}/${slug(k)}`, "actorProp", `${x.id}/${k}`);
for (const k of SUPPORT_KINDS) prop(`ui/support-${slug(k)}.webp`, null, "", "support", k);
for (const k of BUTTON_LOOKS) prop(`ui/bouton-${k}.webp`, null, "", "button", k);
for (const t of c.rules.ranking.thresholds) prop(`ui/rang-${t.rank}.webp`, null, "", "rankMedal", t.rank);
for (const k of TOOLS) prop(`outils/${k}.webp`, null, "", "tool", k);
for (const k of STICKERS) prop(`ui/${k}.webp`, null, "", "sticker", k);
const COLORS = ["#E5337A", "#1F9EB5", "#5B2FA8", "#2A9D8F", "#F2542D", "#3A86FF"];
for (const [i, a] of c.achievements.entries()) { const svg = readFileSync(join(ROOT, `node_modules/@phosphor-icons/core/assets/fill/${CONTENT_ICONS[a.icon]}-fill.svg`), "utf8"), d = [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join(" "); for (const won of [true, false]) prop(`ui/succes-${a.id}${won ? "" : "-gris"}.webp`, null, "", "badge", d, 256, COLORS[i % COLORS.length], won); }
jobs.push({ kind: "objets", file: "ui/titre.webp", run: async (p) => { const r = await p.evaluate(() => (window as any).logo()); save("ui/titre.webp", r.url); meta.logo = r.size; for (const [n, size, bleed] of [["icone-192", 192, false], ["icone-512", 512, false], ["icone-maskable-512", 512, true], ["icone-180", 180, true]] as const) save(`ui/${n}.png`, await p.evaluate((a: any) => (window as any).appIcon(...a), [size, bleed])); } });

// « --manque » : seulement les images absentes.
const fresh = only.includes("--manque"), todo = jobs.filter((j) => (fresh ? !existsSync(join(OUT, j.file)) : want(j.kind))), total = todo.length; let failed = 0;
await Promise.all([0, 1, 2, 3].map(async () => { const s = await openStudio(); await s.page.evaluate(() => (window as any).setFormat("image/webp", 0.86)); for (let j = todo.shift(); j; j = todo.shift()) try { await j.run(s.page); } catch (e) { failed++; console.error((e as Error).message.slice(0, 300)); } await s.close(); }));
const sorted = (o: Record<string, number[]>) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
const old = existsSync(INDEX) ? JSON.parse(readFileSync(INDEX, "utf8")) : {};
for (const k of ["cast", "stage", "zones", "props", "clues"] as const) meta[k] = sorted({ ...old[k], ...meta[k] });
writeFileSync(INDEX, JSON.stringify(meta).replace(/\],"/g, '],\n"') + "\n");
console.log(`${total - failed} images sur ${total}`); if (failed) process.exitCode = 1;
