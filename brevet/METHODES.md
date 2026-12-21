# Rédiger une correction de brevet « à la Mathenlarge »

Ce sont les méthodes des leçons du site. Une correction de brevet doit les
reprendre telles quelles : l'élève doit y retrouver exactement ce qu'il a vu
en classe. Les classes CSS citées sont définies dans `scripts/brevet_methodes.css`
(format 2027) et dans les sujets 2025 (`3eme_ch20_exercice3.html` à `9`).

## Règle générale (page « La rédaction », `laredaction.html`)

- **Justifier → Calculer → Conclure.** La conclusion est une phrase, avec l'unité.
- **« On a : … / Or : … / Donc : … »** sert à citer une propriété ou un théorème
  (`methode-box`, `methode-row`, `methode-label`, `methode-indent`).
  Pour un simple calcul, « On calcule : » suffit.
- Formule **en lettres**, puis on remplace par les nombres, puis on calcule
  (une étape par `calc-line`).
- Réponse finale dans `solution-text`, valeur en `\boldsymbol{}`.
- Vérification éventuelle en petit gris : « Vérification : … ✓ ».

## Par notion

| Notion | Méthode à reprendre |
|---|---|
| **Pythagore** | `methode-box` « On a : triangle … rectangle en … / longueurs connues / Hypoténuse : … » ; « Or : d'après le théorème de Pythagore » ; égalité en lettres, puis nombres, on isole le carré, puis √ ; « Donc : … mesure … ». |
| **Réciproque / contraposée** | « Le plus grand côté est … » ; Gauche (grand côté²) / Droite (somme des carrés) ; « Or Gauche = Droite » ; « Donc d'après la réciproque… ». |
| **Thalès** | « Colorier le **grand** triangle en **rouge** et le **petit** en **vert** » ; trois quotients avec le grand triangle **en haut** (rouge) et le petit **en bas** (vert) : macro `<!--THALES …-->` ; on garde l'égalité utile ; produit en croix écrit `? = a × b ÷ c`. |
| **Trigonométrie** | C·A·H, S·O·H, T·O·A (dans cet ordre). Nommer hypoténuse / adjacent / opposé. Écrire `cos(35°)/1 = OH/5`, puis `OH = 5 × cos(35°) ÷ 1` (`trigo-box`, `trigo-calc`, `q-block violet`). Angle : arccos / arcsin / arctan. |
| **Équations** | Méthode des **deux flèches violettes** : le terme à supprimer est entouré en rouge (`circled`), l'opération inverse est écrite des deux côtés (macro `<!--ARROW …-->`), « La solution est x = … » (`solution-arrow-box`). Boîte des lettres / boîte des nombres. |
| **Équation produit** | « Un produit est nul si l'un de ses facteurs est nul : » Cas 1 / Cas 2 / Donc. |
| **Développer** | Facteur en rouge, termes de la parenthèse en bleu / vert ; double distributivité : 1er facteur rouge (#dc2626), 2e bleu (#2563eb). « − ( ) → on change tous les signes ». |
| **Identités remarquables** | Écrire d'abord sous forme de carrés (`4x² − 9 = (2x)² − 3²`), nommer a et b, puis vérifier en redéveloppant. |
| **Fractions** | « On met au même dénominateur » ; simplification : facteurs communs **entourés en rouge**. |
| **Arithmétique** | Décomposition en facteurs premiers en « potence » (quotients en bleu à gauche, premiers en rouge à droite) ; facteurs communs en rouge (`hl-red`), non communs en vert (`hl-green`). |
| **Puissances de 10** | 10ⁿ = 1 suivi de n zéros ; « un exposant négatif ne donne pas un résultat négatif ». |
| **Proportionnalité, pourcentages** | Tableau de proportionnalité (`cross-table`) + produit en croix `? = a × b ÷ c` (`cross-formula`). Pourcentages : **deux méthodes** côte à côte (`methods-duo`, `meth-card teal` / `gold`) : calculer l'augmentation puis l'ajouter / passer directement à 120 %. **Jamais** de « coefficient multiplicateur ». |
| **Vitesse** | **Jamais** v = d/t : tableau distance / durée + produit en croix, durées dans la même unité. |
| **Statistiques** | Moyenne : formule avec la somme ÷ effectif, puis « Or … » pour comparer ; médiane : ranger d'abord, valeur centrale (ou moyenne des deux centrales) ; étendue = max − min. |
| **Probabilités** | P = issues favorables ÷ issues possibles (équiprobabilité), simplification « (on simplifie par 10) » ; P(contraire) = 1 − P. |
| **Fonctions** | « On calcule l'image de … par f : » ; « On cherche x tel que f(x) = … » puis équation à flèches ; lecture graphique avec pointillés + vérification par le calcul. Linéaire = kx, droite par l'origine. |
| **Programme de calcul** | Liste des étapes « On multiplie par 2 : … », en x avec « (ne pas oublier les parenthèses !) ». |
| **Scratch** | Suivre le lutin pendant un passage de boucle ; vérifier (ex. 4 × 90° = 360°). |

## Les indices (`indices.js`)

Deux paliers par question, en tutoyant l'élève :
1. **Piste** : où chercher, quelle propriété, souvent sous forme de question,
   avec un renvoi à la leçon (« Comme dans la leçon sur les équations… »,
   « Relis la méthode de la moyenne dans la leçon de statistiques »).
2. **Coup de pouce** : la première étape appliquée aux données, **jamais** la réponse.

Lien en fin de question : `<a href="#" class="mi-goto" data-goto-hint="ixN-k">Indice</a>`.

## Format 2027 : ce qui est nouveau

- Questions **en gras** : la maîtrise de la langue y est évaluée. On les garde
  en gras (`<span class="langue">`) avec le badge `<span class="langue-note">✍️ Rédaction</span>`,
  et la correction est entièrement rédigée en phrases.
- **Question de cours** (définition à restituer) : badge
  `<span class="cours-tag">Question de cours</span>`, réponse dans un `def-box`.
- Partie 2 : 3 exercices de 4 points (+ 2 points de rédaction).
