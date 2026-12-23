# Bureau de Contrôle des Maths

Jeu de contrôle de copies (5e, 4e, 3e), dans l'esprit de *Papers, Please* : l'élève lit une copie
ligne par ligne, repère l'éventuelle erreur, puis tamponne VALIDÉ ou REFUSÉ.

**État : étape 1 sur 3** (données, schémas, vérification). Pas encore jouable.

## Commandes

```bash
npm install          # une seule fois
npm run validate     # vérifie tout le contenu (à lancer après chaque modification)
npm run check        # validation + typage + tests
```

`npm run validate -- --strict` échoue aussi sur les avertissements ; `--json` donne un rapport
lisible par un programme ; `--data <dossier>` vérifie un autre dossier de données.

## Principe : zéro contenu dans le code

Ni calcul, ni erreur type, ni règle du jour, ni explication dans le code : tout est dans `src/data/`.
Seul mot réservé : le code `VALID_COPY` (copie sans erreur).

| Fichier | Contenu |
|---|---|
| `src/data/fault-codes.json` | codes d'erreur : nom, famille, mémo d'une ligne, niveaux |
| `src/data/directives.json` | jours : règles actives, quota, chrono, barème ; part de copies valides (`mix`) |
| `src/data/dossiers/*.json` | banques de copies, un fichier par thème et par niveau |

## Écrire un dossier

```json
{
  "id": "nombres-5e-001", "theme": "nombres", "level": "5e", "difficulty": 1,
  "student_alias": "Copie #A-14",
  "directive_tags": ["PRIORITY_ERROR"],
  "prompt": "Calcule A = 7 + 3 × (10 − 6).",
  "lines": [
    { "id": "l1", "text": "A = 7 + 3 × 4", "math_latex": "A = 7 + 3 \\times 4" },
    { "id": "l2", "text": "A = 10 × 4" }
  ],
  "is_valid": false, "fault_line_id": "l2", "fault_code": "PRIORITY_ERROR",
  "explanation": "La multiplication est prioritaire : A = 7 + 12 = 19."
}
```

- **Une seule erreur par copie.** `fault_line_id` désigne la *première* ligne fausse ; les lignes
  suivantes continuent le calcul à partir de cette erreur.
- **`directive_tags`** : les codes que la copie permet de contrôler, même si elle est juste. Une copie
  juste sort dès qu'une de ses étiquettes est active ; une copie fausse, seulement si son erreur l'est.
- **`text`** doit se lire seul. **`math_latex`** (facultatif, sans `$`) est affiché à sa place.
- **`student_alias`** : toujours anonyme, au format `Copie #A-14`. Un vrai nom est refusé.
- Si l'erreur porte sur la forme du résultat (fraction irréductible, arrondi), l'énoncé doit
  demander cette forme.
- Le vérificateur contrôle la structure, pas les maths : refaire le calcul à la main.

## Organisation du code

| Dossier | Rôle |
|---|---|
| `src/schemas/` | schémas Zod de toutes les données |
| `src/content/` | lecture, vérification croisée, stock de copies par jour |
| `src/scripts/` | `validate-banks.ts` |
| `tests/` | tests (`node --test`) |
