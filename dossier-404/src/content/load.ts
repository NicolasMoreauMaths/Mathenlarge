// Lecture du contenu sur le disque (scripts et tests seulement, jamais dans le navigateur).
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { validateContent } from "./validate.ts";
import type { Sprites } from "../schemas/sprites.ts";
import type { Content, RawContent } from "./validate.ts";

export const DATA = join(dirname(fileURLToPath(import.meta.url)), "..", "data");

function readJson(path: string): unknown {
  try { return JSON.parse(readFileSync(path, "utf8")); } catch (e) { throw new Error(`${path} : fichier JSON illisible (${(e as Error).message})`); }
}
export function loadContent(): RawContent {
  const folder = (name: string) => readdirSync(join(DATA, name)).filter((f) => f.endsWith(".json")).sort().map((f) => ({ file: `${name}/${f}`, data: readJson(join(DATA, name, f)) }));
  const one = (name: string) => readJson(join(DATA, name + ".json"));
  return { cases: folder("cases"), replays: folder("replays"), achievements: one("achievements"), rules: one("rules"), settings: one("settings"), tools: one("tools"), audio: one("audio"), texts: one("texts"), guide: one("guide"), sprites: one("sprites"), lights: one("lights"), moods: one("moods"), lessons: one("lessons"), voices: one("voices"), mystery: one("mystery"), career: one("career") };
}
/** Les images annoncées par sprites.json qui ne sont pas dans le dossier images/ */
export function missingImages({ objects, textures, figures }: Sprites): string[] {
  const all = [...Object.entries(objects).flatMap(([k, sizes]) => Object.keys(sizes).map((s) => `objets/${k}-${s}`)), ...Object.keys(textures).map((t) => `textures/${t}`), ...figures.flatMap((f) => ["", "-calm", "-uneasy", "-caught"].map((m) => `personnages/${f}${m}`))];
  return all.map((f) => `images/${f}.webp`).filter((f) => !existsSync(join(DATA, "..", "..", f)));
}
/** Le contenu vérifié ; une erreur lisible s'il n'est pas valable */
export function validContent(): Content {
  const { content, problems } = validateContent(loadContent());
  if (content) {
    const lost = missingImages(content.sprites);
    if (lost.length) throw new Error(`Images absentes : ${lost.slice(0, 8).join(", ")}`);
    return content;
  }
  throw new Error("Contenu non valable (voir « npm run validate ») :\n" + problems.filter((p) => p.level === "error").slice(0, 8).map((p) => `  ${p.file} — ${p.where} : ${p.message}`).join("\n"));
}
