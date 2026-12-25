// Le niveau 2nde : ses questions, ses coups de pouce, ses variantes et ses propositions.
import { adapter, type Niveau, type Starter } from "../moteur/questions.ts";
import starters from "./2nde.json" with { type: "json" };
import { AIDES } from "./2nde-aides.ts";
import { ADAPTATIONS, CHOIX } from "./2nde-choix.ts";
import { CREATURES_2NDE } from "./2nde-creatures.ts";
import { VARIANTES } from "./2nde-variantes.ts";
type Theme = NonNullable<Niveau["themes"]>[string];
/** Chaque thème et les mots de la page qu'il réunit. */
const THEMES: [Theme, string][] = [
  [["fractions", "Fractions"], "Fractions"],
  [["calcul", "Calcul numérique"], "Priorités|Décomposition"],
  [["calcul", "Puissances"], "Puissances|Écriture scientifique"],
  [["calcul", "Racines carrées"], "Racines carrées"],
  [["calcul", "Ensembles de nombres"], "Ensembles de nombres|Ensembles"],
  [["reperage", "Intervalles"], "Intervalles"],
  [["litteral", "Développer et factoriser"], "Développer|Factoriser|Identité remarquable|Réduire|Substituer"],
  [["equations", "Équations et inéquations"], "Équation|Équation produit|Équation quotient|Inéquation"],
  [["pourcentages", "Évolutions en pourcentage"], "Proportion|CM|Appliquer un CM|Taux d'évolution|Évolutions successives|CM → taux|Évolution réciproque"],
  [["geometrie", "Points du plan"], "Distance|Milieu"],
  [["geometrie", "Vecteurs"], "Vecteur|Somme de vecteurs|Produit|Relation de Chasles|Colinéarité|Norme"],
  [["reperage", "Droites"], "Coefficient directeur|Équation de droite|Droite verticale|Droites parallèles|Intersection"],
  [["fonctions", "Fonctions"], "Image|Antécédent|Domaine|Lecture graphique|Fonction affine|Déterminer f|Fonction linéaire|Signe|Variations"],
  [["fonctions", "Fonctions de référence"], "Fonction carré|Fonction inverse|Fonction racine carrée|Bilan fonctions de réf."],
  [["stats", "Statistiques"], "Moyenne|Moyenne pondérée|Médiane|Étendue|Quartiles|Boîte à moustaches|Écart-type"],
  [["stats", "Probabilités"], "Univers|Évènement|Probabilité|Complémentaire"],
  [["programme", "Python"], "Python – Variable|Python – Opérations|Python – Condition|Python – Boucle"],
];
export const NIVEAU: Niveau = { id: "2nde", chapitre: "2nde", starters: adapter(starters as Starter[], ADAPTATIONS), aides: AIDES, variantes: VARIANTES, choix: CHOIX, themes: Object.fromEntries(THEMES.flatMap(([t, l]) => l.split("|").map((x) => [x, t]))), creatures: CREATURES_2NDE };
