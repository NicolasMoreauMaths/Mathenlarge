# Press'Maths

Micro-jeux frénétiques de mathématiques, de la 6e à la 3e. Jeu pour les élèves uniquement :
ni mode enseignant, ni suivi, ni bilan.

**État : les 3 étapes sont faites, le jeu est jouable.** Ouvrir `index.html` d'un double-clic suffit :
il charge les questions et le style choisi, rangés dans `styles/`. En ligne, il s'installe et se joue sans connexion (PWA).
Le jeu est dans la partie Ateliers de l'accueil (carte : `ateliers.js` et `ateliers-affiches.*` à la racine).

Contenu : 7 personnages (Basile Minuit à partir de la 4e), 420 micro-jeux dont 7 boss, joués avec 99 gestes différents,
6 047 questions, 14 farces, 3 difficultés, 120 bibelots dont 21 trophées, un jeu libre qui s'ouvre au premier
boss battu, un défi du jour, le même pour toute une classe, et un profil avec 51 avatars et un carnet de tampons,
et l'amitié des personnages, à qui l'on offre ses bibelots en double.

## La règle de contenu : un seul geste mental

C'est un jeu de rapidité. Une question se règle d'un seul geste : un résultat connu (8 × 7, √64),
une lecture, une comparaison, un coup d'œil sur une figure. Pas de calcul posé, pas de Pythagore ni de
Thalès à dérouler, pas d'équation à plusieurs étapes. L'élève manque de temps, jamais de papier.
Une question qui demande deux calculs se coupe en deux ou se simplifie (35/49 plutôt que 60/84).
La correction donne le résultat, puis une phrase courte qui dit pourquoi. En 6e, aucun nombre négatif à comparer.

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

Sur un chapitre, la tranche nette et la rafale servent au moins deux fois avant le boss, quel que soit le tirage
(`picker.ts` › `weave`). Les valeurs se règlent dans les données. La mèche de Basile reste affichée si les effets sont coupés
ou les animations réduites.

## Les gestes

99 gestes : on vise, on pilote, on esquive, on attrape au vol ; on manipule aussi (boulier, cadenas,
manivelle, carte à gratter), on cherche, on trie, on trace. Presque tous les gestes récents partent de `mechanics/arena.ts` :
une zone de jeu où des étiquettes bougent, avec son décor, son clavier et son écran de correction.

- **Un geste ne revient pas tant qu'un autre attend son tour** (`picker.ts`) : l'ordre de la partie vient des 160
  derniers micro-jeux joués (`profile.ts` › `RECENT`), épreuves de boss comprises. Une partie ne commence jamais par le
  geste qui a fini la précédente, et un boss emprunte d'abord les gestes que la partie n'a pas montrés.
- **Téléphone et ordinateur ne se jouent pas toujours pareil.** Sur téléphone : secouer, pencher, écarter deux doigts,
  taper deux réponses à la fois, trier avec les deux pouces, balayer. Sur ordinateur, le même jeu a son geste de souris et
  ses touches, et sa consigne est écrite à part (`texts.json` › `gesture`, `{ "touch", "mouse" }`).
  Tout reste jouable au doigt si le capteur est absent ou refusé. La question « Bouger le téléphone ? » est posée une fois, à la foire ;
  tant que le capteur ne répond pas, aucune consigne ne parle de pencher ou de secouer.
- **La scène joue la suite avant le verdict** (sauvetage, coup de marteau, curling, pont, tour de piste, pivot, vases
  communicants, luge, ascenseur, partage, cadre, miroir, loupe, tableau des unités, mélange, rythme, volet, aviateur,
  colis, tir à la corde) : le pont tient ou tombe, le mélange prend sa couleur. Ceux qui se tiennent sur un axe partent de
  `mechanics/track.ts`.
- **Le hasard sert pour ce qu'il est** (roue, sac, dé en volume, faces à retourner, tableau de deux dés, paris, roue à
  retrouver, pluie de boules, mât de 0 à 1) : on règle une chance, on la compare, on la retrouve dans des résultats.
  Le tirage ne décide jamais du verdict : il le montre. La pluie de boules est tirée au sort, tout près du nombre attendu.
- **Chaque geste a au moins deux micro-jeux dans chaque classe** où il apparaît, et chaque personnage au moins 50 gestes
  de la 5e à la 3e (`tests/questions.test.ts` le vérifie).
- **Le clavier suffit** pour tous ces gestes : chiffres, flèches, Espace, Entrée.
- **Un appui en trop ne compte pas** (`play.ts`) : ce qui est pressé pendant qu'une question arrive ne touche jamais la suivante.
- **La bille** (`roll`) ne bouge que si on appuie ou si on penche : le temps de lire la consigne ne coûte rien.
- **Les fils** (`link`) se nouent quand on relâche, ou d'un clic sur chaque bout.

## Les objets qui ont un vrai poids

Dix gestes utilisent la physique (cannon-es) : fronde, pile, plateau à pencher, chamboule-tout, balance, grue, tour à
démonter, corde à trancher, catapulte, et « attraper », où les objets rebondissent et dévalent des planches.

- **Le geste décide, la physique montre.** C'est ce que l'élève a visé qui part au moteur ; un rebond ne change jamais
  la réponse. La fronde et la catapulte visent large, un lancer dans le vide ne coûte que du temps.
- Le monde est à plat, de la même taille partout, et avance par pas de 1/120 s : même chute sur tous les appareils.
- Les chutes d'« attraper » sont mesurées d'avance (`physics/falls.ts`) : un test vérifie l'heure et l'endroit de chaque arrivée.
- Pour le plaisir seulement (`physics/heap.ts`) : débris de la bombe, boules du distributeur, averse de donuts.
  Avec les animations réduites, ces effets disparaissent ou sont déjà posés.

## Mon profil

Tout reste sur l'appareil de l'élève ; rien n'est envoyé ni montré à quelqu'un d'autre.

- **Avatars** (`avatars.json`) : 8 offerts, les autres se gagnent en jouant. La condition s'écrit comme celle d'un succès.
  Un avatar gagné reste acquis.
- **Carnet de tampons** (`stamps.ts`, `rules.json` › `stamps`) : un tampon par défi du jour réussi, bleu dès 6 réussites, rose
  dès 9, doré pour un sans-faute. Le dessin change chaque jour (`scenes.json` › `stamps`), le même pour toute la classe.
- Les défis terminés avant l'arrivée du carnet comptent chacun pour un tampon simple, sans date.
- « Recommencer en gardant ma collection » garde aussi le carnet, les avatars et l'amitié.

## L'amitié

Au distributeur, un bibelot en double donne toujours ses points, et l'exemplaire en trop peut ensuite s'offrir à un
personnage (`friendship.ts`, écran `screens/friend.ts` : depuis le distributeur, le musée ou l'affiche d'un chapitre).

- **Rien de perdu, aucun avantage** : le premier exemplaire et les trophées ne s'offrent pas ; l'amitié ne donne ni vie, ni
  temps, ni points de partie. Les doubles sortis avant son arrivée peuvent s'offrir aussi.
- **Goûts** (`characters.json` › `friend`) : `likes`, les étagères qu'il aime (×2, le jeu le dit) ; `loves`, trois coups de
  cœur (×3) à découvrir, avec un indice dans chacune des trois premières confidences.
- **Cinq cœurs** (`rules.json` › `friendship`) : une confidence par cœur, une tenue à 2 et à 5 cœurs, un avatar à 3, un
  accueil d'ami à 4. À 5 cœurs, il ne prend plus de cadeau : aucun double n'est gâché.
- **Tenues** : `dyes` remplace un aplat de couleur par un autre dans les images du personnage (`cast.ts`). Le visage
  n'est pas touché. Pour les autres styles que celui d'origine, les images sont faites d'avance par `npm run dessins`.
- Les cadeaux reçus s'entassent à ses pieds, avec un vrai poids.

## Les styles

L'élève choisit le style du jeu dans les Réglages : cahier de brouillon (celui de départ), dessin animé (le style
d'origine), sérigraphie, papier découpé, la foire la nuit, pixels. Questions, règles et progression ne changent pas.

- **Un style** = une ligne dans `src/styles/index.ts`, ses couleurs (`couleurs.mjs`) et un dossier `src/styles/<style>/` (deux
  polices, `style.css`). `appliquer.ts` repeint les couleurs des feuilles de style et du code : on écrit toujours le jeu
  dans les couleurs d'origine. **Le premier de la liste est le style de départ.**
- **Dessins** : `npm run dessins` redessine objets, décors, personnages et tenues dans chaque style (`src/scripts/dessiner.ts`, Chromium
  de Playwright et Python avec Pillow, NumPy et SciPy), vers `styles/<style>.dessins.js` et `styles/tenues/`. **À relancer, puis `npm run build`, dès
  qu'un dessin, un personnage ou une tenue change**, sinon il manque dans les autres styles (un test le signale).
- **Chargement** : `index.html` lit le style choisi et ne charge que celui-là. Changer de style recharge la page et revient
  aux Réglages. Un style qui ne charge pas laisse la place à celui de départ. Le nom des fichiers porte leur empreinte
  (`?v=`) : une mise à jour ne retélécharge que ce qui a changé. Hors connexion, on a le style de départ et ceux déjà choisis.
- **Aperçus** : `styles/apercu-<style>.webp`, captures de l'écran titre (480 × 270), à refaire à la main si l'écran titre change.

## Pour donner envie de rejouer

- **Tirage** (`picker.ts`, `rules.json` › `picker`) : un micro-jeu ne revient qu'une fois les autres passés ; les
  micro-jeux jamais vus, puis ceux absents des dernières parties, sortent en premier.
- **Difficultés** (`rules.json` › `difficulties`) : Normal, puis Corsé et Cauchemar, qui s'ouvrent en battant le boss
  de la difficulté d'avant. Plus de vitesse, plus de farces, moins de vies, plus de points et de jetons.
- **Questions selon la difficulté** (`difficulties` › `questions`, moteur : `question.ts`) : en Normal, 3 étiquettes (4 à partir
  de la manche 7) dont 2 bonnes au plus, des consignes directes et du temps pour juger chaque étiquette ; en Corsé, une
  étiquette de plus ; en Cauchemar, encore plus, avec quelques consignes à l'envers (« tape les intrus » : `reverse` dans
  `microgames.json`). La banque garde ses listes complètes : le jeu en retire au tirage, et la correction ne parle que
  de ce qui était à l'écran.
- **Jamais une question impossible** (`effort.ts`) : le jeu estime le temps qu'il faut pour lire, réfléchir, juger chaque
  étiquette et faire le geste (`rules.json` › `playability`). « 3 × 29 » compte plus que « 5 ». Le chrono raccourcit quand
  la partie accélère, mais ne descend jamais sous ce temps, multiplié par la marge de la difficulté (`time_margin` : 1,3 en
  Normal, 1,15 en Corsé, 1,05 en Cauchemar), plus ce que les farces font perdre. S'il y a trop à calculer
  (`max_effort_sec`), il y a moins d'étiquettes ; ce qui défile ralentit. Ces durées sont estimées, pas mesurées en classe.
- **La question change de place** (`rules.json` › `stagings`) : en haut, en bas, à gauche ou à droite, jamais deux fois de suite
  au même endroit. Elle tombe, glisse, arrive en remorque, ou c'est tout l'écran qui défile jusqu'à elle. Sur un écran
  étroit, gauche et droite deviennent haut et bas. Sans les effets, ou avec les animations réduites, elle change de
  place sans faire de numéro.
- **Bouger le téléphone** (`src/ui/tilt.ts`, au choix du joueur) : pencher dirige le panier, la voiture, les cartes et la bille du plateau ; secouer
  chasse la patte, la peinture, la buée, les pubs et la neige. Le doigt marche toujours. Proposé sur téléphone et tablette
  seulement, jamais sur un ordinateur, même à écran tactile. Rien n'est gardé ni envoyé,
  et le micro n'est jamais utilisé.
- **Farces** (`pranks.json`) : patte de chat, peinture, panne de courant, neige, fausses pubs… Certaines ajoutent un peu
  de temps (`bonus_sec`, `time_mult`). On peut les couper dans les Réglages.
- **Jeu libre** : avec les personnages déjà battus, sans vies et sans fin.
- **Album** : une médaille de bronze, d'argent puis d'or par micro-jeu (`rules.json` › `mastery`).
- **Trophées** : un par personnage et par difficulté, gagnés seulement contre le boss.
- **Couronnes** : battre un boss donne une couronne, de bronze en Normal, d'argent en Corsé, d'or en Cauchemar
  (`scenes.json` › `crowns`). La plus belle se pose sur le stand du personnage.
- **Personnages en or** : chaque micro-jeu réussi une fois et le boss battu dans chaque difficulté. On ne compte que
  les micro-jeux ouverts à la classe du joueur (`progress.ts` › `goldProgress`) ; l'or est gardé pour toujours et la
  tenue peut se ranger. La dorure est calculée à partir du portrait (`cast.ts`) : aucune image à ajouter.
- **Bombe** : elle explose pour de bon si le temps file, un pétard éclate si la réponse est fausse (`src/ui/boom.ts`).
  L'explosion se joue par-dessus la correction : elle n'allonge pas la partie.

## Commandes

    npm install
    npm run validate                  # vérifie tout le contenu
    npm run validate -- --details     # avec le temps de chaque micro-jeu
    npm run check                     # contenu, types et tests
    npm run build                     # reconstruit index.html, sw.js, manifest.webmanifest et styles/
    npm run dessins                   # redessine tout dans chaque style (une demi-minute), à faire suivre d'un build
    npm run essai                     # construit essai.html : les nouveaux gestes, à part du jeu (jamais publié)
    npm run dev                       # sert le jeu sur http://localhost:4174, reconstruit à chaque rechargement

Après toute modification de `src/`, lancer `npm run build` : ce sont `index.html` et `styles/` qui sont publiés.

## Où est quoi

Tout le contenu est dans `src/data/`. Le code ne contient ni réplique, ni question, ni réglage.

| Fichier | Contenu |
|---|---|
| `characters.json` | personnages, répliques, amitié (goûts, confidences, tenues), effet visuel de chapitre, règle de la maison |
| `microgames.json` | micro-jeux et boss : geste, durée, consigne, paramètres attendus, règle de validation |
| `math-presets/*.json` | les questions : paramètres, réponse, tolérance, correction |
| `modifiers.json` | modificateurs de série |
| `pranks.json` | farces : effet, temps ajouté, gestes et micro-jeux où elles sont interdites |
| `collectibles.json` | bibelots et catégories |
| `achievements.json` | succès (`site_xp` : XP gagnée sur Mathenlarge, une seule fois, par `../xp-ateliers.js`) |
| `avatars.json` | avatars du profil : dessin, couleur, condition |
| `rules.json` | tempo, modes, difficultés, médailles, tampons, vies, score, capsules, paramètres par défaut, seuils de jouabilité |
| `audio.json` | thèmes, jingles et bruitages, écrits en notes |
| `scenes.json` | décor de chaque menu (`places`) et de chaque personnage, couronnes, habillage de chaque micro-jeu, dessins des menus |
| `texts.json` | tous les textes de l'interface, tutoriel |

## Ajouter une question

Copier une ligne dans la bonne banque, changer l'`id` et les `params`, puis lancer
`npm run validate`. Le script recalcule la réponse et relit les égalités de la correction :
il signale toute erreur en français.

- `level` : première classe où la notion est au programme. Un élève de 5e reçoit les lots 6e et 5e.
- `tier` : 1 immédiat, 2 rapide, 3 demande un peu plus d'attention. Toujours un seul geste mental.
- `tolerance` : seulement pour les gestes à viser, dans l'unité de la réponse ; sinon `null`.
- `gesture_hint` (micro-jeux), `description` (farces) et textes de l'interface : une phrase, ou `{ "touch": …, "mouse": … }` si le
  geste ne se dit pas pareil au doigt et à la souris. Un test refuse « doigt », « téléphone » ou « secoue » à la souris.
- Les nombres s'écrivent à la française : « 1 250,5 », « 3/4 », « 7 × 8 », « −3 », « 1 h 30 min ».

## Ce que le vérificateur contrôle

- identifiants uniques et références entre fichiers ;
- chaque réponse, recalculée par la règle du micro-jeu ; aucune division par zéro ;
- réponse qui tient sur l'instrument (molettes, tiges, tours de manivelle, bonds) ;
- une seule bonne réponse quand il en faut une, au moins un piège, jamais déjà rangé au départ ;
- tolérance assez large pour un doigt, sans accepter la graduation voisine ;
- moins d'une chance sur trois environ de réussir au hasard ;
- égalités et comparaisons des corrections, et présence de la bonne valeur ;
- durée suffisante au rythme de départ, et aucune question si lourde qu'il faudrait plus de 12,5 s au tempo maximal ;
- une consigne à l'envers vise exactement les autres étiquettes, et le piège les cite toutes ;
- collection et succès réellement faisables ; au moins une vie avec toute combinaison de modificateurs ;
- longueur des boucles musicales, et un son pour chaque moment du jeu.

## Le moteur (`src/engine/`)

Aucun affichage et aucune horloge dedans : l'interface envoie des évènements et dessine l'état reçu.

| Fichier | Rôle |
|---|---|
| `run.ts` | la partie : `startRun(content, config)` puis `step(content, state, event)` → nouvel état + effets |
| `round-view.ts` | ce qu'il faut afficher pour la question : consigne, axe, étiquettes, figure, repères |
| `tempo.ts` | vitesse, paliers et plafonds, durée du chrono |
| `effort.ts` | temps qu'il faut à un élève pour une question |
| `picker.ts`, `rng.ts` | tirage des micro-jeux et des questions, hasard à graine |
| `judge.ts` | juste, faux ou incomplet |
| `question.ts` | la question telle qu'elle est posée : étiquettes retirées, consigne à l'envers, correction accordée |
| `pranks.ts` | tirage des farces et de la place de la question |
| `modifiers.ts` | combinaisons permises et effets cumulés |
| `friendship.ts` | cadeaux, niveaux d'amitié, tenues |
| `profile.ts`, `achievements.ts`, `capsules.ts` | progression, records, succès, distributeur, échange |
| `stamps.ts` | carnet du défi du jour : tampons, mois, dessin du jour |
| `storage.ts` | sauvegarde localStorage (clé `calculware:profil`) |
| `audio/` | lecture des partitions et synthèse Web Audio |

Déroulé d'une manche : `announce` → `playing` → `success` ou `correction` → (`speed_up`) → manche suivante.
Un boss passe par `boss_intro`, enchaîne 3 épreuves surprises empruntées aux mini-jeux de son personnage (gestes tous différents,
`rules.json` › `boss`), puis sa propre question. Il pardonne une erreur (`boss_slip` : correction, chrono arrêté, nouvelle question).

Défi du jour : la graine vient de la date, tout le monde reçoit donc la même série ; un seul essai compte (écran : `src/ui/screens/daily.ts`).
Les gestes y font la ronde de jour en jour (`picker.ts` › `dailyPool`) : aucun ne revient avant six jours, hors boss.
Une rafale (`phases` de 2 ou 3 hors boss) enchaîne plusieurs questions sous la même mèche.

## L'interface (`src/ui/`)

TypeScript et DOM, sans bibliothèque. Elle envoie des évènements au moteur et dessine l'état reçu.

| Fichier | Rôle |
|---|---|
| `main.ts`, `app.ts` | démarrage ; écran affiché, textes, profil, fenêtres, transitions |
| `screens/` | titre et tutoriel, foire (menu), préparation, partie, fin, défi du jour, profil, capsules, musée, jukebox, réglages |
| `mechanics/` | les 86 gestes ; tous passent par `base.ts` (`draft` pendant le geste, `answer` à la fin), ceux qui ont un poids par `physical.ts`, les étiquettes en mouvement par `arena.ts` |
| `scene.ts`, `cast.ts`, `trinket.ts`, `art.ts` | décors, personnages animés, bibelots, dessins |
| `avatar.ts` | l'avatar du joueur et le tampon du jour |
| `prank-show.ts`, `boom.ts` | les farces à l'écran, l'explosion |
| `main.css` | rassemble `styles.css` (écrans, mise en page), `gestes.css` (gestes récents, farces, album, fin de partie), `lieux.css` (décors des menus, couronnes, or), `places.css` (la question qui change de place), `physique.css` (gestes physiques), `aventure.css` (gestes partis de `arena.ts`) et `profil.css` |
| `physics/` | le poids des objets (cannon-es) : un monde à plat de 13 × 8 unités, le même partout, à pas de temps fixe ; il montre, le moteur juge |
| `tilt.ts` | pencher et secouer l'appareil |

Dessins : `src/assets/objets/` (SVG 72 × 72, le nom du fichier est celui cité dans les données).
Un décor de menu (`scenes.json` › `places`) empile un fond, des collines, des objets en l'air (`y` en % de l'écran), un
sol et des objets posés dessus (`y` en vmin au-dessus du sol), une guirlande et une foule (`src/assets/decors/`).
Personnages : `src/assets/personnages/` (corps, tête et six visages). Sources et licences : `licences.txt`.

Version PC (`@media (min-width: 1000px) and (min-height: 600px) and (pointer: fine)`) : tout grandit
avec la fenêtre, le défi du jour devient une affiche, la fiche d'un stand s'ouvre au survol, et chez
Basile la bougie et les yeux suivent la souris.

Raccourcis clavier : chiffres pour choisir ou taper, flèches pour viser, Entrée pour valider, P ou Échap pour la pause.
