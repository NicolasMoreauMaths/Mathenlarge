// Lecture du contenu sur disque (scripts et tests uniquement — jamais dans le navigateur).

import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MODELS } from "../models/index.ts";
import type { Content, RawContent } from "./types.ts";
import { validateContent } from "./validate.ts";

export const DATA_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "data");

export function readJson(path: string): unknown {
  const text = readFileSync(path, "utf8").replace(/^\uFEFF/, "");
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`${path} : JSON illisible (${(e as Error).message})`);
  }
}

export function readRawContent(dataDir = DATA_DIR): RawContent {
  const bankDir = join(dataDir, "math-bank");
  const files = readdirSync(bankDir).filter((f) => f.endsWith(".json")).sort();
  return {
    rules: readJson(join(dataDir, "rules.json")),
    decks: readJson(join(dataDir, "decks.json")),
    cards: readJson(join(dataDir, "cards.json")),
    relics: readJson(join(dataDir, "relics.json")),
    statuses: readJson(join(dataDir, "statuses.json")),
    enemies: readJson(join(dataDir, "enemies.json")),
    events: readJson(join(dataDir, "events.json")),
    texts: readJson(join(dataDir, "texts.json")),
    interface: readJson(join(dataDir, "interface.json")),
    audio: readJson(join(dataDir, "audio.json")),
    achievements: readJson(join(dataDir, "achievements.json")),
    daily: readJson(join(dataDir, "daily.json")),
    guide: readJson(join(dataDir, "guide.json")),
    rereads: readJson(join(dataDir, "rereads.json")),
    supplies: readJson(join(dataDir, "supplies.json")),
    banks: files.map((file) => ({ file, data: readJson(join(bankDir, file)) })),
  };
}

/** Charge le contenu vérifié ; lève une erreur lisible s'il est invalide. */
export function loadContent(dataDir = DATA_DIR): Content {
  const report = validateContent(readRawContent(dataDir), dataDir === DATA_DIR ? MODELS : []); // un dossier d'essai n'a pas de modèles
  if (!report.content) {
    const first = report.issues.filter((i) => i.level === "error").slice(0, 5)
      .map((i) => `  ${i.file} — ${i.where} : ${i.message}`).join("\n");
    throw new Error(`Contenu invalide (lancer « npm run validate ») :\n${first}`);
  }
  return report.content;
}
