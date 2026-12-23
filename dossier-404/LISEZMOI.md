# Dossier 404 : Contradiction

Jeu d'enquête mathématique vu de dessus pour le collège (6e, 5e, 4e, 3e). Des suspects donnent des nombres,
le joueur les vérifie avec les preuves et démasque les mensonges.

**État : étape 1 sur 3.** Les enquêtes, les schémas et le validateur sont faits. Le moteur (étape 2) et
l'interface (étape 3) restent à faire. Rien n'est publié sur le site (`scripts/publication.py`).

## Commandes

- `npm install` une première fois ;
- `npm run validate` : vérifie les enquêtes et les succès, et explique ce qui ne va pas ;
- `npm run validate -- --plan` : dessine en plus le plan de chaque enquête ;
- `npm run check` : validation, types et tests.

## Où est quoi

| Chemin | Contenu |
|---|---|
| `src/data/cases/*.json` | une enquête par fichier : pièces, suspects, déclarations, preuves, solution |
| `src/data/achievements.json` | les succès et leurs conditions |
| `src/schemas/` | la forme exacte de chaque fichier, champ par champ |
| `src/content/` | lecture, calculs et vérifications |

## Modifier une enquête

Toutes les positions (`x`, `y`) sont comptées en cases depuis le coin en haut à gauche du plan entier. Il y a une case de mur
entre deux pièces, et une porte occupe une case de ce mur : elle est décrite dans les deux pièces, à la même position.

Une déclaration contient son calcul. Le suspect affirme « `actual` `relation` `claim` » :

```json
"math_check": {
  "notion": "Horaires et durées",
  "quantity": "durée pendant laquelle la clé a été empruntée",
  "unit": "min",
  "claim": "15",
  "relation": "=",
  "actual": "registre_cles.retour - registre_cles.sortie"
}
```

Le validateur refait le calcul et refuse un mensonge qui dit vrai, une vérité fausse, un indice qui donne la réponse,
une donnée absente de la preuve, une figure qui n'est pas à l'échelle ou une preuve inaccessible.
Il ne juge pas la qualité d'un texte : relis-le.

Dans un calcul : `+ - * / ^`, parenthèses, `preuve.valeur`, `h(20, 50)` pour 20 h 50, `sqrt`, `cos`, `sin`, `tan` (en degrés),
`mean` et `median`. Une heure est comptée en minutes depuis minuit.

**Ne pas changer un `id` une fois le jeu en ligne** : il sera enregistré dans les sauvegardes.
