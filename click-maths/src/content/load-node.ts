// Lecture du contenu sur le disque (scripts et tests seulement, jamais dans le navigateur).
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { FICHIERS } from "./types.ts";
import type { Contenu, ContenuBrut, Fichier } from "./types.ts";
import { verifierContenu } from "./validate.ts";

export const DOSSIER = join(dirname(fileURLToPath(import.meta.url)), "..", "data");

function lireJson(chemin: string): unknown {
  try { return JSON.parse(readFileSync(chemin, "utf8").replace(/^\uFEFF/, "")); } catch (e) { throw new Error(`${chemin} : fichier JSON illisible (${(e as Error).message})`); }
}
export function lireContenu(dossier = DOSSIER): ContenuBrut {
  const fichiers = Object.fromEntries(FICHIERS.map((f) => [f, lireJson(join(dossier, f + ".json"))])) as Record<Fichier, unknown>;
  const questions = readdirSync(join(dossier, "questions")).filter((f) => f.endsWith(".json")).sort().map((f) => ({ fichier: "questions/" + f, donnees: lireJson(join(dossier, "questions", f)) }));
  return { ...fichiers, questions };
}
/** Le contenu vérifié ; une erreur lisible s'il n'est pas valable. */
export function chargerContenu(dossier = DOSSIER): Contenu {
  const { contenu, problemes } = verifierContenu(lireContenu(dossier));
  if (contenu) return contenu;
  throw new Error("Contenu non valable (voir « npm run validate ») :\n" + problemes.filter((p) => p.niveau === "erreur").slice(0, 8).map((p) => `  ${p.fichier} — ${p.ou} : ${p.message}`).join("\n"));
}
