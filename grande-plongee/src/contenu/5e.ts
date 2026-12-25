// Le niveau 5e : ses questions, ses coups de pouce, ses variantes et ses propositions.
import { adapter, type Niveau, type Starter } from "../moteur/questions.ts";
import starters from "./5e.json" with { type: "json" };
import { AIDES } from "./5e-aides.ts";
import { ADAPTATIONS, CHOIX } from "./5e-choix.ts";
import { VARIANTES } from "./5e-variantes.ts";
export const NIVEAU: Niveau = { id: "5e", chapitre: "5eme", starters: adapter(starters as Starter[], ADAPTATIONS), aides: AIDES, variantes: VARIANTES, choix: CHOIX };
