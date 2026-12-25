// Le niveau 3e : ses questions, ses coups de pouce, ses variantes et ses propositions.
import type { Niveau, Starter } from "../moteur/questions.ts";
import starters from "./3e.json" with { type: "json" };
import { AIDES } from "./3e-aides.ts";
import { CHOIX } from "./3e-choix.ts";
import { VARIANTES } from "./3e-variantes.ts";
export const NIVEAU: Niveau = { id: "3e", chapitre: "3eme", starters: starters as Starter[], aides: AIDES, variantes: VARIANTES, choix: CHOIX };
