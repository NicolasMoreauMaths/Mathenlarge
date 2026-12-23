// Lecture du contenu sur le disque (scripts et tests seulement, jamais dans le navigateur).
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Contenu, ContenuBrut } from "./types.ts";
import { verifierContenu } from "./validate.ts";

export const DOSSIER = join(dirname(fileURLToPath(import.meta.url)), "..", "data");

export function lireJson(chemin: string): unknown {
  try { return JSON.parse(readFileSync(chemin, "utf8").replace(/^\uFEFF/, "")); } catch (e) { throw new Error(`${chemin} : fichier JSON illisible (${(e as Error).message})`); }
}
export function lireContenu(dossier = DOSSIER): ContenuBrut {
  const un = (nom: string) => lireJson(join(dossier, nom + ".json"));
  const tous = (sous: string) => readdirSync(join(dossier, sous)).filter((f) => f.endsWith(".json")).sort().map((fichier) => ({ fichier: `${sous}/${fichier}`, donnees: lireJson(join(dossier, sous, fichier)) }));
  return {
    reglages: un("reglages"), nombres: un("nombres"), cordees: un("cordees"), compagnons: un("compagnons"), rivaux: un("rivaux"), meteos: un("meteos"), paquets: un("paquets"),
    refuge: un("refuge"), aide: un("aide"), programme: un("programme"), progression: un("progression"), textes: un("textes"), sons: un("sons"),
    decors: un("decors"), effets: un("effets"), audio: un("audio"), credits: un("credits"),
    questions: tous("questions"), dessins: tous("dessins"),
  };
}
/** Le contenu vérifié ; une erreur lisible s'il n'est pas valable. */
export function chargerContenu(dossier = DOSSIER): Contenu {
  const { contenu, problemes } = verifierContenu(lireContenu(dossier));
  if (contenu) return contenu;
  throw new Error("Contenu non valable (voir « npm run validate ») :\n" + problemes.filter((p) => p.niveau === "erreur").slice(0, 8).map((p) => `  ${p.fichier} — ${p.ou} : ${p.message}`).join("\n"));
}
