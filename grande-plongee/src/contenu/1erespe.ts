// Le niveau 1re spécialité : ses questions, ses coups de pouce, ses variantes et ses propositions.
import { adapter, type Niveau, type Starter } from "../moteur/questions.ts";
import starters from "./1erespe.json" with { type: "json" };
import { AIDES } from "./1erespe-aides.ts";
import { ADAPTATIONS, CHOIX } from "./1erespe-choix.ts";
import { CREATURES_1ERESPE } from "./1erespe-creatures.ts";
import { VARIANTES } from "./1erespe-variantes.ts";
type Theme = NonNullable<Niveau["themes"]>[string];
/** Chaque thème et les mots de la page qu'il réunit. */
const THEMES: [Theme, string][] = [
  [["fractions", "Fractions"], "Fractions"],
  [["calcul", "Puissances et racines carrées"], "Puissances|Racines carrées"],
  [["litteral", "Calcul littéral"], "Calcul littéral|Modéliser"],
  [["equations", "Équations et inéquations"], "Équations|Inéquations"],
  [["pourcentages", "Évolutions et pourcentages"], "Évolutions|Proportions et pourcentages"],
  [["mesures", "Ordres de grandeur et conversions"], "Conversions et ordres de grandeur"],
  [["reperage", "Droites et géométrie repérée"], "Droites et fonctions affines|Géométrie repérée"],
  [["fonctions", "Fonctions et signe"], "Fonctions|Signe"],
  [["fonctions", "Second degré"], "Second degré"],
  [["calcul", "Suites"], "Suites|Sommes"],
  [["calcul", "Suites arithmétiques"], "Suites arithmétiques"],
  [["calcul", "Suites géométriques"], "Suites géométriques"],
  [["fonctions", "Dérivation"], "Dérivation|Tangente"],
  [["fonctions", "Variations et extremums"], "Variations et extremums"],
  [["fonctions", "Fonction exponentielle"], "Exponentielle"],
  [["geometrie", "Trigonométrie"], "Trigonométrie"],
  [["geometrie", "Produit scalaire"], "Produit scalaire"],
  [["stats", "Statistiques"], "Statistiques"],
  [["stats", "Probabilités"], "Probabilités|Probabilités conditionnelles"],
  [["stats", "Variable aléatoire"], "Variable aléatoire"],
  [["programme", "Python"], "Python"],
];
export const NIVEAU: Niveau = { id: "1erespe", chapitre: "1erespe", starters: adapter(starters as Starter[], ADAPTATIONS), aides: AIDES, variantes: VARIANTES, choix: CHOIX, themes: Object.fromEntries(THEMES.flatMap(([t, l]) => l.split("|").map((x) => [x, t]))), creatures: CREATURES_1ERESPE };
