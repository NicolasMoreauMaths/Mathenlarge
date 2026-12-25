// Le niveau 6e : ses questions, ses coups de pouce, ses variantes et ses propositions.
import { adapter, type Niveau, type Starter } from "../moteur/questions.ts";
import starters from "./6e.json" with { type: "json" };
import { AIDES } from "./6e-aides.ts";
import { ADAPTATIONS, CHOIX } from "./6e-choix.ts";
import { CREATURES_6E } from "./6e-creatures.ts";
import { VARIANTES } from "./6e-variantes.ts";
/** Les thèmes, avec les mots de 6e : on n'y parle pas encore de nombres premiers ni de statistiques. */
const THEMES: Niveau["themes"] = {
  "Nombres décimaux": ["calcul", "Nombres décimaux"], "Division décimale": ["calcul", "Nombres décimaux"], "Divisibilité": ["calcul", "Divisibilité"], "Problème": ["calcul", "Problèmes"], "Droite graduée": ["reperage", "Droite graduée"],
  "Cercle": ["geometrie", "Cercle"], "Angles": ["geometrie", "Angles"], "Triangles": ["geometrie", "Triangles"], "Médiatrice": ["geometrie", "Médiatrice"], "Symétrie axiale": ["geometrie", "Symétrie"], "Périmètres et aires": ["mesures", "Périmètres et aires"], "Gestion de données": ["stats", "Tableaux et graphiques"],
};
export const NIVEAU: Niveau = { id: "6e", chapitre: "6eme", starters: adapter(starters as Starter[], ADAPTATIONS), aides: AIDES, variantes: VARIANTES, choix: CHOIX, themes: THEMES, creatures: CREATURES_6E };
