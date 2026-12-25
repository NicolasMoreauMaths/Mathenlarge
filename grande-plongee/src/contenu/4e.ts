// Le niveau 4e : ses questions, ses coups de pouce, ses variantes et ses propositions.
import { adapter, type Niveau, type Starter } from "../moteur/questions.ts";
import starters from "./4e.json" with { type: "json" };
import { AIDES } from "./4e-aides.ts";
import { ADAPTATIONS, CHOIX } from "./4e-choix.ts";
import { VARIANTES } from "./4e-variantes.ts";
export const NIVEAU: Niveau = { id: "4e", chapitre: "4eme", starters: adapter(starters as Starter[], ADAPTATIONS), aides: AIDES, variantes: VARIANTES, choix: CHOIX };
