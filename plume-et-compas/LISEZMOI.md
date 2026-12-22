# Plume & Compas

Deckbuilder roguelike au tour par tour pour réviser les maths du collège (5e, 4e, 3e).
Le joueur traverse « le Grand Cahier » : chaque carte d'attaque ou de compétence jouée pose
une question tirée d'une banque d'exercices. Bonne réponse : **Combo Précision** (la carte
est renforcée). Erreur : **Contre-coup** (la carte agit quand même, affaiblie) et la
correction s'affiche. Jamais de blocage.

## Principe : zéro contenu dans le code

Le moteur (`src/engine/`) et l'interface ne contiennent ni question, ni carte, ni ennemi,
ni événement. Tout vit dans `src/data/`, vérifié par des schémas (`src/schemas/`) :

| Fichier | Contenu |
|---|---|
| `src/data/rules.json` | réglages : PV, énergie, Combo Précision, carte d'acte, récompenses, boutique |
| `src/data/cards.json` | cartes (coût, rareté, effets, étiquettes pédagogiques) |
| `src/data/statuses.json` | états (Élan, Déstabilisé, Embrouillé…) |
| `src/data/relics.json` | reliques (effets passifs) |
| `src/data/enemies.json` | ennemis, schémas d'intentions, affinités notionnelles, rencontres |
| `src/data/events.json` | événements à choix (risques / récompenses) |
| `src/data/math-bank/*.json` | banques d'exercices, par thème et par niveau |

## Commandes

```bash
npm install          # une seule fois
npm run validate     # vérifie tout le contenu (à lancer après chaque modification)
npm test             # tests du moteur
npm run check        # validation + typage + tests
```

## Écrire des exercices

Un exercice :

```json
{
  "id": "fractions-4e-012", "theme": "fractions", "level": "4e", "difficulty": 3,
  "type": "numeric",
  "prompt": "Calcule : $3/4 + 5/6$",
  "answer": "19/12", "answer_form": "irreducible",
  "hint": "Cherche un dénominateur commun à 4 et 6.",
  "solution_steps": ["$3/4 = 9/12$ et $5/6 = 10/12$.", "$9/12 + 10/12 = 19/12$."],
  "tags": ["addition"]
}
```

- `type` : `qcm` (avec `choices`, `answer` = le texte exact de la bonne proposition),
  `numeric` (nombre ou fraction ; `tolerance` facultative) ou `expression` (écriture littérale,
  comparée à la réponse quelle que soit sa présentation : `2 + 3x` vaut `3x + 2`).
- `answer_form` (facultatif) : `irreducible`, `decimal`, `integer`, `fraction` pour `numeric` ;
  `expanded` (développée et réduite) ou `factored` pour `expression`. Si la valeur est juste mais
  pas la forme, le jeu propose à l'élève de terminer.
- Les maths s'écrivent entre `$…$` : `$3/4$` (fraction), `$x^2$`, `$sqrt(49)$`, `$2 * 10^3$`,
  `$24 : 6$`. La virgule décimale est acceptée (`$2,5$`).
- `difficulty` de 1 à 5. `hint` est consultable avant de répondre ; `solution_steps` s'affiche après.

### Depuis un tableur

```bash
npm run bank -- template --format csv -o modele.csv     # modèle à compléter
npm run bank -- import mes-exercices.csv --into fractions-4e
npm run bank -- export fractions-4e -o fractions-4e.csv # retoucher une banque existante
npm run bank -- list
```

Dans le CSV, les colonnes à valeurs multiples (`choices`, `solution_steps`, `tags`) se séparent
par `|`. Les en-têtes français sont acceptés (`énoncé`, `réponse`, `indice`, `étapes`…).
L'import vérifie tout avant d'écrire : en cas d'erreur, rien n'est modifié.
