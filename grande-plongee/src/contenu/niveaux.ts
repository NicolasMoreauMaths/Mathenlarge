// Les niveaux du jeu. Pour en ajouter un : l'extraire (atelier/extraire.ts), écrire ses variantes et ses coups de pouce, puis l'inscrire ici.
import type { Niveau, Starter } from "../moteur/questions.ts";
import troisieme from "./3e.json" with { type: "json" };
import { CHOIX } from "./3e-choix.ts";
import { AIDES } from "./3e-aides.ts";
import { VARIANTES } from "./3e-variantes.ts";
export const NIVEAUX: Record<string, Niveau> = { "3e": { id: "3e", nom: "Troisième", starters: troisieme as Starter[], aides: AIDES, variantes: VARIANTES, choix: CHOIX } };
