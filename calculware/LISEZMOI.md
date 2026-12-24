# CalculWare !

Micro-jeux frénétiques de mathématiques, de la 6e à la 3e. Jeu pour les élèves uniquement :
ni mode enseignant, ni suivi, ni bilan.

**État : les 3 étapes sont faites, le jeu est jouable.** Ouvrir `index.html` d'un double-clic suffit :
tout est dans ce seul fichier. En ligne, il s'installe et se joue sans connexion (PWA).
Le jeu est dans la partie Ateliers de l'accueil (carte : `ateliers.js` et `ateliers-affiches.*` à la racine).

Contenu : 7 personnages (Basile Minuit à partir de la 4e), 38 micro-jeux dont 7 boss, 786 questions,
et un défi du jour, le même pour toute une classe.

## La règle de contenu : un seul geste mental

C'est un jeu de rapidité. Une question se règle d'un seul geste : un résultat connu (8 × 7, √64),
une lecture, une comparaison, un coup d'œil sur une figure. Pas de calcul posé, pas de Pythagore ni de
Thalès à dérouler, pas d'équation à plusieurs étapes. L'élève manque de temps, jamais de papier.

## Les règles de la maison

En mode Histoire, chaque personnage change la façon de jouer (`house_rule` dans `characters.json`) :

| Personnage | Règle | Effet |
|---|---|---|
| Tata Tartine | La tranche nette | coupe presque pile sur la réponse : points en plus |
| Lou Boussole | Le détour | la première erreur ne coûte aucune vie |
| Sacha Grenadine | La tournée d'or | toutes les 4 manches, les points comptent double |
| Mamie Nitro | La rafale | ses calculs arrivent par trois, sans pause |
| Ondine Nimbus | La météo d'hier | une question ratée revient plus tard et peut rendre la vie |
| Hector Litre | Le temps en carton | le temps gagné est gardé pour le boss |
| Basile Minuit | Pas d'horloge | pas de mèche : les yeux dans le noir disent le temps, points × 1,5 |

Les valeurs se règlent dans les données. La mèche de Basile reste affichée si les effets sont coupés
ou les animations réduites.

## Commandes

    npm install
    npm run validate                  # vérifie tout le contenu
    npm run validate -- --details     # avec le temps de chaque micro-jeu
    npm run check                     # contenu, types et tests
    npm run build                     # reconstruit index.html, sw.js et manifest.webmanifest
    npm run dev                       # sert le jeu sur http://localhost:4174, reconstruit à chaque rechargement

Après toute modification de `src/`, lancer `npm run build` : c'est `index.html` qui est publié.

## Où est quoi

Tout le contenu est dans `src/data/`. Le code ne contient ni réplique, ni question, ni réglage.

| Fichier | Contenu |
|---|---|
| `characters.json` | personnages, répliques, effet visuel de chapitre, règle de la maison |
| `microgames.json` | micro-jeux et boss : geste, durée, consigne, paramètres attendus, règle de validation |
| `math-presets/*.json` | les questions : paramètres, réponse, tolérance, correction |
| `modifiers.json` | modificateurs de série |
| `collectibles.json` | bibelots et catégories |
| `achievements.json` | succès |
| `rules.json` | tempo, modes, vies, score, capsules, paramètres par défaut, seuils de jouabilité |
| `audio.json` | thèmes, jingles et bruitages, écrits en notes |
| `scenes.json` | décor de chaque personnage, habillage de chaque micro-jeu, dessins des menus |
| `texts.json` | tous les textes de l'interface, tutoriel, crédits |

## Ajouter une question

Copier une ligne dans la bonne banque, changer l'`id` et les `params`, puis lancer
`npm run validate`. Le script recalcule la réponse et relit les égalités de la correction :
il signale toute erreur en français.

- `level` : première classe où la notion est au programme. Un élève de 5e reçoit les lots 6e et 5e.
- `tier` : 1 immédiat, 2 rapide, 3 demande un peu plus d'attention. Toujours un seul geste mental.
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

Défi du jour : la graine vient de la date, tout le monde reçoit donc la même série ; un seul essai compte (écran : `src/ui/screens/daily.ts`).
Une rafale (`phases` de 2 ou 3 hors boss) enchaîne plusieurs questions sous la même mèche.

## L'interface (`src/ui/`)

TypeScript et DOM, sans bibliothèque. Elle envoie des évènements au moteur et dessine l'état reçu.

| Fichier | Rôle |
|---|---|
| `main.ts`, `app.ts` | démarrage ; écran affiché, textes, profil, fenêtres, transitions |
| `screens/` | titre et tutoriel, foire (menu), préparation, partie, fin, capsules, musée, jukebox, réglages |
| `mechanics/` | les six gestes ; tous passent par `base.ts` (`draft` pendant le geste, `answer` à la fin) |
| `scene.ts`, `cast.ts`, `trinket.ts`, `art.ts` | décors, personnages animés, bibelots, dessins |
| `styles.css` | mise en page PC, tablette, téléphone debout et couché |

Dessins : `src/assets/objets/` (SVG 72 × 72, le nom du fichier est celui cité dans les données).
Personnages : `src/assets/personnages/` (corps, tête et six visages). Sources et licences : `licences.txt`.

Version PC (`@media (min-width: 1000px) and (min-height: 600px) and (pointer: fine)`) : tout grandit
avec la fenêtre, le défi du jour devient une affiche, la fiche d'un stand s'ouvre au survol, et chez
Basile la bougie et les yeux suivent la souris.

Raccourcis clavier : chiffres pour choisir ou taper, flèches pour viser, Entrée pour valider, P ou Échap pour la pause.
