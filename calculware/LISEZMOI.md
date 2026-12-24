# CalculWare !

Micro-jeux frénétiques de mathématiques, de la 6e à la 3e. Jeu pour les élèves uniquement :
ni mode enseignant, ni suivi, ni bilan.

**État : étape 2 sur 3** (données, moteur, son, sauvegarde). Pas encore de jeu à l'écran.

1. Données, schémas Zod, `validate-ware.ts` ← fait
2. Moteur de rythme, sauvegarde, capsules, son (Web Audio), tests ← fait
3. Interface

## Commandes

    npm install
    npm run validate                  # vérifie tout le contenu
    npm run validate -- --details     # avec le temps de chaque micro-jeu
    npm run check                     # contenu, types et tests

## Où est quoi

Tout le contenu est dans `src/data/`. Le code ne contient ni réplique, ni question, ni réglage.

| Fichier | Contenu |
|---|---|
| `characters.json` | personnages, répliques, effet visuel de chapitre |
| `microgames.json` | micro-jeux et boss : geste, durée, consigne, paramètres attendus, règle de validation |
| `math-presets/*.json` | les questions : paramètres, réponse, tolérance, correction |
| `modifiers.json` | modificateurs de série |
| `collectibles.json` | bibelots et catégories |
| `achievements.json` | succès |
| `rules.json` | tempo, modes, vies, score, capsules, paramètres par défaut, seuils de jouabilité |
| `audio.json` | thèmes, jingles et bruitages, écrits en notes |

## Ajouter une question

Copier une ligne dans la bonne banque, changer l'`id` et les `params`, puis lancer
`npm run validate`. Le script recalcule la réponse et relit les égalités de la correction :
il signale toute erreur en français.

- `level` : première classe où la notion est au programme. Un élève de 5e reçoit les lots 6e et 5e.
- `tier` : 1 immédiat, 2 une étape, 3 deux étapes.
- `tolerance` : seulement pour les gestes à viser, dans l'unité de la réponse ; sinon `null`.
- Les nombres s'écrivent à la française : « 1 250,5 », « 3/4 », « 7 × 8 », « −3 », « 1 h 30 min ».

## Ce que le vérificateur contrôle

- identifiants uniques et références entre fichiers ;
- chaque réponse, recalculée par la règle du micro-jeu ; aucune division par zéro ;
- une seule bonne réponse quand il en faut une, au moins un piège, jamais déjà rangé au départ ;
- tolérance assez large pour un doigt, sans accepter la graduation voisine ;
- moins d'une chance sur trois environ de réussir au hasard ;
- égalités et comparaisons des corrections, et présence de la bonne valeur ;
- temps suffisant au tempo maximal (lecture, réflexion, geste), sauf plafond posé par un modificateur ;
- collection et succès réellement faisables ; au moins une vie avec toute combinaison de modificateurs ;
- longueur des boucles musicales, et un son pour chaque moment du jeu.

## Le moteur (`src/engine/`)

Aucun affichage et aucune horloge dedans : l'interface envoie des évènements et dessine l'état reçu.

| Fichier | Rôle |
|---|---|
| `run.ts` | la partie : `startRun(content, config)` puis `step(content, state, event)` → nouvel état + effets |
| `round-view.ts` | ce qu'il faut afficher pour la question : consigne, axe, étiquettes, figure, repères |
| `tempo.ts` | vitesse, paliers et plafonds |
| `picker.ts`, `rng.ts` | tirage des micro-jeux et des questions, hasard à graine |
| `judge.ts` | juste, faux ou incomplet |
| `modifiers.ts` | combinaisons permises et effets cumulés |
| `profile.ts`, `achievements.ts`, `capsules.ts` | progression, records, succès, distributeur, échange |
| `storage.ts` | sauvegarde localStorage (clé `calculware:profil`) |
| `audio/` | lecture des partitions et synthèse Web Audio |

Déroulé d'une manche : `announce` → `playing` → `success` ou `correction` → (`speed_up`) → manche suivante.
Un boss passe par `boss_intro` et pardonne une erreur (`boss_slip` : correction, chrono arrêté, nouvelle question).

Côté interface (étape 3) :

- `step(…, { type: "tick", dt })` à chaque image ; `draft` pendant un geste, `answer` quand il est validé ;
- effets `cue` → `audio.cue()`, `pace` → `audio.setPace()`, `reaction` → réplique à afficher,
  `round` → `applyRound()` et `end` → `applyEnd()`, puis `storage.save()` ;
- `audio.unlock()` à chaque appui, `followFocus(audio)` une fois au démarrage.
