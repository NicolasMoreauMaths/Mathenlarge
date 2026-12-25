// Le niveau 1ère (tronc commun) : ses questions, ses coups de pouce, ses variantes et ses propositions.
import { adapter, type Niveau, type Starter } from "../moteur/questions.ts";
import starters from "./1ere.json" with { type: "json" };
import { AIDES } from "./1ere-aides.ts";
import { ADAPTATIONS, CHOIX } from "./1ere-choix.ts";
import { CREATURES_1ERE } from "./1ere-creatures.ts";
import { VARIANTES } from "./1ere-variantes.ts";
type Theme = NonNullable<Niveau["themes"]>[string];
/** Chaque thème et les mots de la page qu'il réunit. */
const THEMES: [Theme, string][] = [
  [["fractions", "Fractions"], "Fractions|Comparaison"],
  [["calcul", "Calcul numérique"], "Priorités|Calcul mixte|Décimaux|Racines carrées"],
  [["calcul", "Puissances"], "Puissances"],
  [["mesures", "Ordres de grandeur et conversions"], "Ordre de grandeur|Vraisemblance|Conversions"],
  [["litteral", "Calcul littéral"], "Calcul littéral"],
  [["equations", "Équations et inéquations"], "Équations|Inéquations"],
  [["pourcentages", "Évolutions en pourcentage"], "Évolutions|Proportions"],
  [["reperage", "Droites et tableaux de valeurs"], "Lecture graphique|Équation cartésienne"],
  [["fonctions", "Fonctions affines"], "Fonctions affines|Signe"],
  [["fonctions", "Second degré"], "Second degré"],
  [["fonctions", "Fonctions exponentielles"], "Exponentielle"],
  [["calcul", "Suites arithmétiques"], "Suites arithmétiques"],
  [["calcul", "Suites géométriques"], "Suites géométriques"],
  [["equations", "Seuils"], "Seuil|Seuil (nouveau)|Seuil exponentiel"],
  [["stats", "Statistiques"], "Statistiques|Stats qualitatives"],
  [["stats", "Nuages de points"], "Statistiques bivariées"],
  [["stats", "Probabilités"], "Probabilités|Probabilités conditionnelles|Arbre pondéré|Indépendance|Indépendance (nouveau)|Bernoulli"],
];
export const NIVEAU: Niveau = { id: "1ere", chapitre: "1erestc", starters: adapter(starters as Starter[], ADAPTATIONS), aides: AIDES, variantes: VARIANTES, choix: CHOIX, themes: Object.fromEntries(THEMES.flatMap(([t, l]) => l.split("|").map((x) => [x, t]))), creatures: CREATURES_1ERE };
