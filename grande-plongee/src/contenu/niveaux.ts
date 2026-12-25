// Tous les niveaux du jeu, pour les tests. Chaque page n'embarque que le sien : voir src/scripts/build.ts.
import type { Niveau } from "../moteur/questions.ts";
import { NIVEAU as seconde } from "./2nde.ts";
import { NIVEAU as troisieme } from "./3e.ts";
import { NIVEAU as quatrieme } from "./4e.ts";
import { NIVEAU as cinquieme } from "./5e.ts";
import { NIVEAU as sixieme } from "./6e.ts";
export const NIVEAUX: Record<string, Niveau> = { "2nde": seconde, "3e": troisieme, "4e": quatrieme, "5e": cinquieme, "6e": sixieme };
