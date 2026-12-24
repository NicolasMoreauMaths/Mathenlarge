# Espresso & Équations

Jeu de gestion d'un café (6e/5e, 4e, 3e). L'élève fixe ses prix, commande ses ingrédients et choisit ses
améliorations ; les audits lui posent des questions sur les comptes de *sa* partie. Pas de mode enseignant.

**État : étape 2 sur 3.** Les données et le moteur sont terminés et testés. L'interface (étape 3) reste à
faire : il n'y a encore rien à voir à l'écran.

```bash
npm install                    # une seule fois
npm run validate               # vérifie les banques et résume l'équilibre des scénarios
npm run validate -- --audits   # montre en plus chaque audit rempli avec une journée type
npm run simulate               # fait jouer des joueurs automatiques, pour régler la difficulté
npm run simulate -- rush 60    # idem, un seul scénario, 60 parties par joueur
npm run check                  # validation + typage + tests
```

## Où changer quoi (`src/data/`)

| Fichier | Contenu |
|---|---|
| `ingredients.json` | lots du fournisseur : taille, prix, conservation (1 jour = à vendre le jour même) |
| `recipes.json` | articles vendus. `base_cost` doit être égal au coût des ingrédients : le validateur le recalcule |
| `upgrades.json` | améliorations du café |
| `events.json` | évènements (météo, pannes, pénurie…) |
| `audits.json` | questions, calculs attendus, erreurs fréquentes, indices et explications |
| `achievements.json` | succès |
| `glossary.json` | lexique : chaque mot de spécialité, avec un exemple |
| `rules.json` | réglages communs : limites de prix, hasard, réputation, fréquence des audits |
| `scenarios/` | un fichier par scénario : durée, caisse, coûts fixes, affluence, élasticité, rangs… |

Chaque champ est expliqué dans `src/schemas/`. Les sommes sont en euros (`2.5` = 2,50 €), les évolutions en
pour cent (`-20` = baisse de 20 %).

## Le modèle économique

- **Affluence** = clients normaux × jour de la semaine × évènements × réputation × effet des prix.
- **Effet des prix** = 1 − e × (prix ÷ prix habituel − 1), où e est l'élasticité : une fonction *affine* du prix,
  pour que la 3e puisse la retrouver. Avec e = 1,6, des prix 10 % plus hauts font perdre 16 % des clients.
- **Choix de l'article** : selon `appeal_weight` et l'élasticité de sa catégorie. Un client achète un article.
- **File** : chaque créneau dure un temps donné ; quand le temps de préparation le dépasse (plus
  `patience_minutes`), les clients suivants repartent.
- **Bénéfice du jour** = ventes − ingrédients utilisés − ingrédients jetés − coûts fixes.
- **Bénéfice net du scénario** (celui du rang) = bénéfices des journées + primes d'audit − améliorations.
- **Article manquant** : le client en choisit un autre une fois sur deux (`switch_percent`), sinon il repart.
- **Remise, prix en ,90** : l'article attire un peu plus, à hauteur de sa popularité.
- **Taux de marge** = marge ÷ prix de **vente** (et non ÷ coût d'achat), pour rester entre 0 et 100 %.

## Écrire un audit

`givens` choisit les données de la partie (liste dans `src/schemas/audits.ts`), les arrondit et leur donne un
nom. Les calculs et les textes utilisent ces noms : `{prix}` affiche la valeur, `{= prix - cout | 2}` affiche un
résultat avec 2 décimales. Tout est calculé à partir des valeurs **affichées** : l'élève peut toujours retrouver
la réponse avec ce qu'il lit.

## Le moteur (`src/engine/`)

Aucun hasard ni horloge cachés : la même graine et les mêmes décisions redonnent la même partie.

| Fichier | Rôle |
|---|---|
| `economics.ts` | les formules : marge, seuil de rentabilité, élasticité, coûts |
| `engine.ts` | `createEngine(content)` donne `startRun`, `stepDay(state, decisions, rng)`, `quote` (marges et dépenses à afficher), `checkDecisions`, `answerAudit`, `summarize` |
| `audits.ts` | choix de l'audit du soir et correction de la réponse |
| `progress.ts` | succès et records |
| `session.ts` | le fil du jeu pour l'interface : `startGame`, `playDay`, `submitAudit` |
| `storage.ts` | sauvegarde dans le navigateur ; une sauvegarde abîmée ne bloque jamais le jeu |

L'interface ne calcule rien : tout ce qu'elle affiche vient de `quote`, `summarize` et de l'historique
(`state.history`, un bilan complet par journée).

Après un changement de prix, de coût ou d'affluence, lancer `npm run simulate`. Repères : le joueur « sage »
doit obtenir A, l'« expert » S, et l'« absent » C.
