// Lecture du contenu sur le disque (scripts et tests seulement, jamais dans le navigateur).
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { validateContent } from "./validate.ts";
import type { Content, RawContent } from "./validate.ts";

export const DATA = join(dirname(fileURLToPath(import.meta.url)), "..", "data");

function readJson(path: string): unknown {
  try { return JSON.parse(readFileSync(path, "utf8")); } catch (e) { throw new Error(`${path} : fichier JSON illisible (${(e as Error).message})`); }
}
export function loadContent(): RawContent {
  const files = readdirSync(join(DATA, "cases")).filter((f) => f.endsWith(".json")).sort();
  const one = (name: string) => readJson(join(DATA, name + ".json"));
  return { cases: files.map((f) => ({ file: `cases/${f}`, data: readJson(join(DATA, "cases", f)) })), achievements: one("achievements"), rules: one("rules"), settings: one("settings"), tools: one("tools"), audio: one("audio") };
}
/** Le contenu vérifié ; une erreur lisible s'il n'est pas valable */
export function validContent(): Content {
  const { content, problems } = validateContent(loadContent());
  if (content) return content;
  throw new Error("Contenu non valable (voir « npm run validate ») :\n" + problems.filter((p) => p.level === "error").slice(0, 8).map((p) => `  ${p.file} — ${p.where} : ${p.message}`).join("\n"));
}
