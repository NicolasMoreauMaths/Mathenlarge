# Espresso & Équations

Jeu de gestion d'un café (6e/5e, 4e, 3e). L'élève fixe ses prix, commande ses ingrédients et choisit ses
travaux, engage une équipe et décore son café ; le comptable lui pose des questions sur les comptes de *sa* partie. Pas de mode enseignant.

Le jeu publié est `index.html` (code, styles, polices et données réunis), avec `images/`, `sons/`, `sw.js`, `icons/` et
`manifest.webmanifest`. **`index.html`, `sw.js` et le manifeste sont construits : ne pas les modifier à la main.**
Après un changement dans `src/`, lancer `npm run build` ; un test échoue si on l'oublie.

```bash
npm install                    # une seule fois
npm run dev                    # joue sur http://localhost:4176/espresso-et-equations/ (reconstruit au rechargement)
npm run build                  # construit index.html, sw.js et manifest.webmanifest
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
| `upgrades.json` | améliorations et agrandissements (terrasse, grande salle) |
| `staff.json` | employés : poste, salaire, effets de chaque niveau, tâche qu'ils savent faire seuls |
| `story.json` | rencontres : personnages, fils rouges, scènes, choix, conséquences et fins |
| `decor.json` | nom du café, sols, murs, comptoirs, mobilier (gratuits) et objets : prix (`price`) et bonus permanents (`effect`, `more_effects`) |
| `radio.json` | stations : nom, style, fichier de `sons/radio/`, crédit |
| `events.json` | évènements (météo, pannes, pénurie…) |
| `audits.json` | questions, calculs attendus, erreurs fréquentes, indices et explications. `calculator: false` : calcul mental ou posé, sans calculatrice. `only` : la question n'est posée que pour ces valeurs (10, 20, 25 ou 50 % en 6e/5e) |
| `achievements.json` | succès (`site_xp` : XP gagnée sur Mathenlarge, une seule fois, par `../xp-ateliers.js`) |
| `glossary.json` | lexique : chaque mot de spécialité, avec un exemple |
| `guide.json` | conseils de Tante Odette : le jour (`day`) ou l'étape du chemin (`after`), ce qu'ils montrent et le geste attendu (`until`). `replaces` : conseil propre à un kiosque, à la place du conseil commun. `lock` : le reste de l'écran attend ce geste |
| `rules.json` | réglages communs : limites de prix, hasard, réputation, fréquence des audits |
| `scenarios/` | un fichier par scénario : durée, caisse, coûts fixes, affluence, élasticité, rangs, et le chemin (`path`) qui ouvre la carte et les outils. `scenario-00` et `05` à `07` sont les kiosques, un par histoire |

Chaque champ est expliqué dans `src/schemas/`. Les sommes sont en euros (`2.5` = 2,50 €), les évolutions en
pour cent (`-20` = baisse de 20 %).

## Le kiosque et le chemin

Chaque histoire commence par cinq petites journées dans son kiosque, obligatoires : `prologue.leads_to` dit à quel café il mène, et
`guide_from` quel kiosque lui prête ses conseils. Chacun travaille une notion de la classe : 6e/5e la marge, 4e le taux de marge et une hausse
en pour cent, 3e la fonction affine, grand café le coût fixe et le seuil. Ce que le kiosque a rapporté s'ajoute à la caisse du café.
Il ne donne ni rang ni succès. Un conseil déjà lu dans une autre histoire n'est pas répété. « Recommencer » repasse par le kiosque.

Plusieurs histoires peuvent être en cours : une dans `run`, les autres dans `aside` (`session.ts` les échange). Succès, rencontres lues,
déco et réglages sont communs et rangés une seule fois.

**Anciennes sauvegardes** (avant `format: 2`, voir `storage.ts`) : un café commencé continue ; un kiosque commencé devient celui du café du quartier ;
un kiosque fini vaut pour le premier café choisi, ensuite chaque histoire a le sien. Les objets reçus restent, avec leur bonus.

## La déco

Un objet se paie avec la caisse, une seule fois, et sert dans tous les cafés (`cafe.owned`). Son bonus compte tant qu'il est installé
(`cafe.items`, recopié dans `run.decor`), jamais au kiosque. Le coût est compté comme des travaux dans le bénéfice net.

- **Prix** : `price` est réglé pour le café du quartier ; ailleurs, il est multiplié par `decor_price_percent` (scénario). Acheté tôt, un objet se
  rembourse en 4 à 7 jours environ. Un seul objet livré par matin (`rules.decor.per_day`) : le choix est l'ordre d'achat.
- **À l'écran** : une estimation par jour (`decorEstimate`), jamais le nombre de jours pour se rembourser : c'est la question posée à l'élève.
- **Fiche** : `run.decor_log` note chaque soir ce qu'un objet a coûté et rapporté (ce que la journée aurait rapporté de moins sans lui).
- **Rang** : le gain net de la déco compte jusqu'à `rules.decor.rank_cap_percent` % du bénéfice demandé pour le S. L'argent, lui, reste en caisse.

## Le chemin de chaque café

Chaque café ouvre ensuite sa carte et ses outils par étapes (`path.steps`) : un objectif (`goal`) à atteindre, puis une récompense
(`reward` : articles, outils, clients). Au plus tard à `latest_day`, la tante l'ouvre quand même : personne ne reste bloqué. Outils :
`pantry`, `price`, `news`, `forecast`, `rates`, `break_even`, `reputation`, `promo`, `decor`, `shop`, `ledger`, `team`.

Une partie commencée avant l'arrivée du chemin garde tout ouvert, avec les règles de `before_path`.

## Le modèle économique

- **Affluence** = clients normaux × jour de la semaine × évènements × réputation × effet des prix.
- **Effet des prix** = 1 − e × (prix ÷ prix habituel − 1), où e est l'élasticité : une fonction *affine* du prix,
  pour que la 3e puisse la retrouver. Avec e = 1,6, des prix 10 % plus hauts font perdre 16 % des clients.
- **Choix de l'article** : selon `appeal_weight` et l'élasticité de sa catégorie. Un client achète un article.
- **File** : chaque créneau dure un temps donné ; quand le temps de préparation le dépasse (plus
  `patience_minutes`), les clients suivants repartent.
- **Bénéfice du jour** = ventes − ingrédients utilisés − ingrédients jetés − coûts fixes − salaires + pourboires.
- **Bénéfice net du scénario** = bénéfices des journées + primes d'audit − travaux, formations et déco ± rencontres. Pour le rang, le gain de la déco est plafonné.
- **Article manquant** : le client en choisit un autre une fois sur deux (`switch_percent`), sinon il repart.
- **Remise, prix en ,90** : l'article attire un peu plus, à hauteur de sa popularité.
- **Taux de marge** = marge ÷ prix de **vente** (et non ÷ coût d'achat), pour rester entre 0 et 100 %.

## Écrire un audit

`givens` choisit les données de la partie (liste dans `src/schemas/audits.ts`), les arrondit et leur donne un
nom. Les calculs et les textes utilisent ces noms : `{prix}` affiche la valeur, `{= prix - cout | 2}` affiche un
résultat avec 2 décimales. Tout est calculé à partir des valeurs **affichées** : l'élève peut toujours retrouver
la réponse avec ce qu'il lit.

## Déléguer sans sauter le travail

La gérante peut tenir le café `manager_days` jours, mais `away_customers_percent` des clients ne restent pas sans le
patron. Au retour, l'élève calcule le bénéfice moyen par jour à partir de ses comptes ; elle ne reprend pas les clés
avant. Repère : une partie entièrement déléguée ne doit pas dépasser le rang B. (`rules.json`, `automation.ts`)

## La soirée de fin et le mode libre

Après le dernier jour (sauf faillite), les habitués, l'équipe et Tante Odette font la fête dans le café, puis une photo.
Les textes sont dans `story.json` : `party` (accueil, équipe, un mot par rang, premier matin du mode libre), et `finale`
pour chaque fin d'histoire (ou pour un fil inachevé). `{cafe}`, `{jours}` et `{clients}` sont remplacés.

Le bilan propose ensuite « Continuer mon café » : même caisse, même équipe, sans date de fin. Le rang est déjà compté et ne
bouge plus ; le but devient de battre sa meilleure semaine. Les imprévus, les audits et les changements de prix continuent
(`free_mode` dans `rules.json`). Caisse vide : le café ne ferme pas, il est renfloué et la réputation baisse. Un café par
scénario est gardé à côté des autres parties (`aside` dans la sauvegarde).

## Modifier le jeu quand des parties sont en cours

Au chargement, `fitRun` (`storage.ts`) remet chaque partie commencée d'accord avec les données : un nouvel article s'ajoute à la carte
à son prix conseillé, un article, un évènement ou un employé supprimé disparaît, et la partie continue. Deux changements la
terminent quand même : supprimer un scénario, ou le raccourcir en dessous du jour où en est le joueur. Pour changer la durée
ou les rangs sans toucher aux parties commencées avant le chemin, il y a `before_path` dans le scénario.

## Le moteur (`src/engine/`)

Aucun hasard ni horloge cachés : la même graine et les mêmes décisions redonnent la même partie.

| Fichier | Rôle |
|---|---|
| `economics.ts` | les formules : marge, seuil de rentabilité, élasticité, coûts |
| `engine.ts` | `createEngine(content)` donne `startRun`, `stepDay(state, decisions, rng)`, `quote` (marges et dépenses à afficher), `checkDecisions`, `answerAudit`, `summarize` |
| `audits.ts` | choix de l'audit du soir et correction de la réponse |
| `progress.ts` | succès et records |
| `session.ts` | le fil du jeu pour l'interface : `startGame`, `playDay`, `submitAudit` |
| `automation.ts` | les commandes passées par un employé et les journées confiées à un autre |
| `path.ts` | le chemin : ce qui est ouvert, l'objectif en cours, l'étape franchie ce soir |
| `till.ts` | les pièces du client, pour l'atelier recette |
| `story.ts` | quelle scène raconter ce jour-là, et l'effet des choix |
| `dashboard.ts` | ce que les panneaux affichent : réserve, prévisions, carnet, ventes par article |
| `storage.ts` | sauvegarde dans le navigateur ; une sauvegarde abîmée ne bloque jamais le jeu |

L'interface ne calcule rien : tout ce qu'elle affiche vient de `quote`, `summarize` et de l'historique
(`state.history`, un bilan complet par journée).

Après un changement de prix, de coût ou d'affluence, lancer `npm run simulate`. Repères : le joueur « sage »
doit obtenir A, l'« expert » S, et l'« absent » C.

## L'interface (`src/ui/`)

| Fichier | Rôle |
|---|---|
| `app.ts` | le fil : titre, matin, service, ticket du soir, audit, bilan. La vitesse n'est rangée que dans `settings.pace` ; la pause (`stage.pause`) est distincte de l'arrêt dû à une fenêtre (`stage.hold`) |
| `calculator.ts` | la calculatrice du comptable, posée sur la salle à côté de la fiche |
| `title.ts`, `morning.ts`, `reports.ts`, `dialogs.ts` | les écrans et les fenêtres |
| `team.ts`, `decor.ts` | les panneaux Équipe et Déco |
| `story.ts` | les scènes : portrait, répliques, choix |
| `workshop.ts` | l'atelier recette : préparer la tasse, puis mettre de côté les pièces qui paient les ingrédients |
| `novelty.ts` | la fenêtre « Nouveau ! » du matin |
| `stage.ts` | la salle, ou le kiosque, animés (canvas) : elle raconte le bilan déjà calculé par le moteur |
| `guide.ts` | les bulles de conseil ; les textes sont dans `src/data/guide.json` |
| `charts.ts` | courbes et barres en SVG, chacune avec son tableau de valeurs |
| `audio.ts` | bruitages (`sons/bruits/`), radio (`sons/radio/`) et petits airs fabriqués par le navigateur |
| `styles.css` | PC et tablette couchée d'abord, puis téléphone couché, puis téléphone et tablette debout |

## Les images (`images/`, fabriquées dans `atelier/`)

Un nouvel article, ingrédient, évènement ou une nouvelle amélioration demande une image : `images/objets/<id>.webp`,
avec le préfixe `ing-`, `ev-` ou `am-`. Le plus simple est d'y déposer une image carrée de 256 px à fond
transparent. Pour refaire les rendus 3D, voir `atelier/LISEZMOI.md`. Crédits : `licences.txt`.

## Les sons (`sons/`)

Pour ajouter une station, déposer un mp3 dans `sons/radio/` et ajouter sa ligne dans `radio.json`. Une musique n'est
téléchargée que lorsqu'on l'écoute ; elle reste ensuite disponible hors connexion. N'utiliser que des morceaux libres
de droits et noter leur auteur dans `licences.txt`.
