# Plume & Compas

Deckbuilder roguelike au tour par tour pour réviser les maths du collège (5e, 4e, 3e).
Le joueur traverse « le Grand Cahier » : chaque carte d'attaque ou de compétence jouée pose
une question tirée d'une banque d'exercices. Bonne réponse : **Combo Précision** (la carte
est renforcée). Erreur : **Contre-coup** (la carte agit quand même, affaiblie ; les taches
de L'Encrier aussi : `backlash.statuses` dans `rules.json`) et la
correction s'affiche. Jamais de blocage.

## Jouer

Ouvrir `index.html` : le fichier se suffit à lui-même (jeu, données, dessins et polices compris),
il fonctionne sans serveur et sans connexion.

Deux dispositions, choisies d'après la taille de la fenêtre :

- **Téléphone** (et toute fenêtre étroite) : tout tient dans une colonne, au pouce ; les détails
  s'ouvrent en touchant un ennemi, un état ou un objet.
- **Grand écran** (au moins 1150 × 590 px : ordinateur, tablette à l'horizontale) : le jeu occupe
  toute la fenêtre. Le héros fait face aux ennemis ; à gauche, la série de bonnes réponses, les
  états et les objets ; à droite, ce que préparent les ennemis et leurs points faibles ; le plan du
  chapitre se lit de gauche à droite, à côté du deck. Les infobulles apparaissent au survol.
  Raccourcis en combat : `1`…`9` choisir une carte (puis l'ennemi visé), `Entrée` jouer,
  `E` finir le tour, `Échap` annuler ; dans une question à choix, `1`…`4` puis `Entrée`.

- **En classe ou dans un ENT** : déposer le dossier `plume-et-compas/` (au minimum `index.html`,
  plus `manifest.webmanifest`, `sw.js` et `icons/` pour l'installation, `effets.js` pour les effets de combat, `audio/` pour le son) sur n'importe quel
  hébergement statique, ou intégrer la page par un lien ou un cadre :
  `<iframe src="…/plume-et-compas/index.html" style="width:100%;height:100vh;border:0"></iframe>`.
  `index.html` seul peut aussi être déposé comme ressource dans un espace de cours.
- **Application installable (PWA)** : servi en HTTPS, le jeu propose « Ajouter à l'écran d'accueil »
  et se relance ensuite hors connexion.
- **Sauvegarde** : la partie en cours, les préférences et les banques ajoutées restent dans le
  navigateur de l'appareil (`localStorage`). Rien n'est envoyé nulle part ; le bilan de fin de
  partie n'est visible que par l'élève.
- **Quatre decks, trois façons de jouer chacun** (« Nouvelle partie ») : La Plume (garder sa série,
  écrire en rafale, un seul grand trait), Le Compas (renvoyer les coups, bâtir un rempart, relier
  des points), L'Encrier (tacher, verser à grands flots, brouiller les pistes), La Gomme (rebondir
  après une erreur, lancer des boulettes, faire le vide). On ne choisit pas la façon de jouer au
  départ : elle se construit avec les cartes gagnées. Dès que deux cartes d'une même façon sont dans
  le deck, les récompenses en proposent plus souvent d'autres (`style_weight` dans `rules.json`).
  Les façons de jouer sont décrites dans `decks.json` (`styles`), et chaque carte réservée à un deck
  dit à laquelle elle appartient (`style`). Un deck est une façon de jouer, jamais un thème de maths : `npm run validate` signale un
  deck dont les cartes n'interrogent pas sur tous les thèmes. Tous sont ouverts dès le début ; le
  défi du jour impose le sien, le même pour tout le monde. Après un changement de cartes, vérifier
  avec `npm run simulate -- --deck gomme` que le taux de victoire monte avec les bonnes réponses.
  Équilibre voulu : taper avec les cartes communes suffit au chapitre 1, puis s'essouffle ; les cartes propres au
  personnage, elles, montent en puissance jusqu'aux boss du chapitre 3 (245 à 250 PV).
- **Cartes légendaires** : une par deck, unique dans la partie, que seuls les boss peuvent proposer (à peu près
  une fois sur trois : poids `legendary` dans `rules.json`). Chacune change une règle du jeu : la Licorne (La Plume)
  fait agir la carte deux fois quand la série atteint 2, 4, 6… ; le Dragon (Le Compas) garde le blocage d'un tour à
  l'autre ; le Kraken (L'Encrier) empêche les taches de diminuer ; le Phénix (La Gomme) rend la carte et son encre à
  la première erreur du tour. Leur effet est un état (`statuses.json` : `replay`, `keep_block`, `freeze`, `take_back`).
- **Premier combat guidé** : proposé à la première partie, à refaire depuis « Comment jouer ».
  Un petit monstre, une main choisie, des bulles qui montrent quoi toucher et pourquoi. Ensuite,
  une bulle explique chaque nouveauté la première fois qu'elle se présente (plan, boutique,
  poches…). Tout est écrit dans `guide.json`.
- **Relectures** : une victoire avec un deck ouvre pour ce deck la relecture 1, puis 2, etc. : la même
  aventure, avec une règle de plus à chaque fois, jusqu'à la relecture 12 (`rereads.json`). À partir de la
  cinquième, les questions des élites et des boss montent d'un cran. `npm run simulate -- --deck plume
  --relecture 4` mesure l'effet sur les victoires.
- **Coup de pouce** : un interrupteur sur l'écran « Nouvelle partie », pour une aventure plus douce : monstres à
  −25 % de points de vie, questions un cran plus faciles, repos plus long (`gentle` dans `rereads.json`). La victoire
  compte comme les autres. `npm run simulate -- --doux` mesure l'effet.
- **Tes poches** : trois places pour des objets à usage unique, gagnés après un combat, trouvés dans
  une rencontre ou achetés, et utilisés en combat à n'importe quel moment de son tour. Elles
  restent visibles hors combat, en haut de l'écran. Il y a 30 objets ; les six derniers trouvés ne
  reviennent pas tout de suite (`no_repeat` dans `rules.json`).
- **Reliques** : 61 objets à garder toute la partie. Battre une élite ou un boss en donne toujours
  une ; la boutique et certaines rencontres aussi.
- **Lire un graphique** : passer la souris (ou poser le doigt) sur un graphique trace des
  pointillés jusqu'aux axes. Sur téléphone, « Agrandir le dessin » le montre en plein écran.
- **Calculatrice** : un bouton l'ouvre à côté des questions qui en demandent une (théorèmes,
  trigonométrie, moyennes…). Le jeu le décide d'après les nombres de la question (`quiz.calculator`
  dans `rules.json`) ; un exercice peut l'imposer ou l'interdire.
- **Énigmes à code** : certaines rencontres cachent un cadenas. L'élève croise plusieurs indices,
  tourne les roues et a trois essais ; après un essai raté, le jeu dit combien de roues sont bonnes.
- **Carnet des monstres** (accueil) : une page par monstre, remplie quand on le croise (portrait,
  histoire, point faible) et complétée quand on le bat (ses attaques). Il reste sur l'appareil.
- **Code de partie** : à la création d'une partie, saisir le même code sur plusieurs appareils
  donne la même carte et les mêmes ennemis (les questions restent tirées dans les banques).
- **Défi du jour** (accueil → « Défi du jour ») : chaque jour, une partie identique pour tout le
  monde (code `JOUR-AAAAMMJJ`, d'après la date de l'appareil), avec un coup de pouce et une
  contrainte tirés dans `daily.json`, et un score à la fin. Le meilleur score du jour reste sur l'appareil.
- **Carnet de tampons** (accueil → bouton à côté du défi du jour, ou depuis le défi et son bilan) : un tampon par
  jour où le défi a été relevé (`stamp.min_good` bonnes réponses, 10 aujourd'hui), un cachet de cire si la partie est
  gagnée. Les tampons sont gardés pour toujours, rangés par mois, avec le total, la série en cours, la meilleure série
  et le mois. Seul le défi du jour même en donne un : une partie finie un autre jour ne compte plus. Les tampons
  spéciaux (`milestones` dans `daily.json`) sont ceux de succès ordinaires : un palier de plus = un succès dans
  `achievements.json`, un dessin `tampon-palier-….svg` et une ligne dans `milestones`. Une sauvegarde d'avant le
  carnet est reprise (`migrateDaily` dans `src/engine/daily.ts`). Rien n'en sort : c'est l'élève qui le montre.
- **Succès** (accueil → « Succès ») : 51 objectifs (bronze, argent, or, dont deux secrets), avec
  jauge d'avancement. Ils ne sont visibles que par l'élève, sur son appareil. Sur Mathenlarge, chaque
  succès rapporte de l'XP pour le grade de l'élève, une seule fois (`site_xp` dans `interface.json`,
  `../xp-ateliers.js`) ; hors du site, le jeu n'en parle pas.
- **Paramètres** (accueil ou menu Pause → « Paramètres ») : musique et bruitages (activés par
  défaut, bouton haut-parleur sur l'accueil), volumes, animations réduites, enchaînement
  automatique après une bonne réponse, effacement de la progression.
- **Effets** : réglage « Complets / Légers / Aucun » (Paramètres et menu Pause). Ils sont
  dans un fichier à part, `effets.js`, chargé après le jeu ; sans lui, sans WebGL ou avec les
  animations réduites, le jeu garde ses animations simples. Si l'appareil peine, le nombre de
  particules baisse tout seul. Les grandes scènes (entrée, grand coup et fin d'un boss,
  entrée et coup d'une élite, carte légendaire, carte améliorée, copiée ou jetée, cadenas, victoire,
  défaite) se jouent en entier la première fois, puis plus vite ; un toucher les passe.
- **Ce qui est animé** : les cartes jouées, chaque attaque de monstre (`attaques.json` dit laquelle),
  le Combo Précision (à 3 puis 6 bonnes réponses), les objets à usage unique et les reliques quand
  elles agissent, les récompenses (cartes retournées une à une), le chemin sur la carte du chapitre,
  la boutique, la salle d'étude, les cadenas, la fin de l'aventure, le tampon du jour (`tampon` dans `moments.ts`).
- **Les maths dans l'effet** : quand la bonne réponse est une fraction (jusqu'à 12 parts), un angle
  ou un pourcentage entier, le coup la montre : parts égales, angle gradué, cases sur 100.
- **Son** : les fichiers du dossier `audio/` ne sont téléchargés que si le son est activé (il l'est au départ) ;
  sans ce dossier (ou hors connexion), le jeu reste jouable, en silence.
- **Retour au site** : l'étiquette « Mathenlarge » de l'accueil (et le bas du menu Pause) ramène
  à la page d'accueil du site. Pour une installation hors du site (ENT, clé USB), mettre
  `"home": null` dans `src/data/interface.json` ou y changer l'adresse, puis reconstruire.
- **Lexique des états** : « Comment jouer » liste tous les états ; chaque carte, objet ou action
  d'ennemi qui donne un état l'explique avant qu'il soit actif.
- **Banques d'exercices** (accueil → « Banques d'exercices ») : voir la couverture des banques
  livrées, importer un fichier CSV ou JSON, écrire un exercice avec aperçu et essai, exporter.
  Les exercices ajoutés sont posés sur les cartes du même thème et du même niveau.

## Principe : zéro contenu dans le code

Le moteur (`src/engine/`) et l'interface ne contiennent ni question, ni carte, ni ennemi,
ni événement. Tout vit dans `src/data/`, vérifié par des schémas (`src/schemas/`) :

| Fichier | Contenu |
|---|---|
| `src/data/rules.json` | réglages : PV, énergie, Combo Précision, carte d'acte, récompenses, boutique |
| `src/data/decks.json` | decks de départ : façon de jouer, premières cartes, objet, personnage |
| `src/data/cards.json` | cartes (coût, rareté, effets, étiquettes pédagogiques, `deck` si la carte est réservée à un deck, obligatoire pour une légendaire, et `style`, sa façon de jouer) |
| `src/data/statuses.json` | états (Élan, Déstabilisé, Embrouillé…) |
| `src/data/relics.json` | reliques (effets passifs) |
| `src/data/enemies.json` | ennemis, schémas d'intentions, affinités notionnelles, rencontres ; `signature` : le grand coup d'un boss |
| `src/data/events.json` | rencontres à choix (risques / récompenses) ; `code` sur un choix pose une énigme |
| `src/data/supplies.json` | objets à usage unique (réglages : `supplies` dans `rules.json`) |
| `src/data/rereads.json` | relectures : une règle de plus par niveau |
| `src/data/guide.json` | premier combat guidé et bulles de première fois |
| `src/data/math-bank/*.json` | banques d'exercices, par thème et par niveau |
| `src/data/texts.json` | vocabulaire du jeu : phrases des effets, mots-clés, aide, messages de correction, bilan |
| `src/data/audio.json` | sons : quel bruitage à quel moment du jeu, quelle musique dans quelle ambiance, sons propres à un personnage (`decks`), à un monstre (`enemies`) ou à un objet (`items`), volumes, auteurs et licences |
| `src/ui/spectacle/*.json` | effets : geste de chaque carte, attaque de chaque monstre (`attaques.json`), couleurs des personnages, ce que le décor écrit derrière les combats |
| `src/data/achievements.json` | succès : nom, rang, condition (statistique + seuil, combinables avec `all` / `any`) |
| `src/data/daily.json` | défi du jour : modificateurs (coups de pouce, contraintes), nombre tiré par jour, barème du score |
| `src/data/interface.json` | lien de retour vers le site, page des paramètres (réglages, valeurs par défaut), textes des succès, du carnet et du défi |

Quelques briques pour écrire une carte (`src/schemas/effects.ts`) : `bonus` la fait grandir avec la
série, le blocage, un état, les cartes déjà jouées ce tour (`played`), l'encre qui reste (`energy`)
ou les cartes effacées (`exhausted`) ; `exhaust_hand` efface les cartes les plus à gauche de la main ;
`spend_energy` et `spend_status` dépensent tout d'un coup (à écrire avant l'effet qu'ils nourrissent) ;
`add_card` ajoute une carte. Côté effets visuels : le geste de la carte dans
`src/ui/spectacle/gestes.json`, l'effet d'un objet dans `objets.ts` ou `reliques.ts`, celui d'un
nouvel état dans `styles.ts`, et le son d'un objet dans `audio.json` (`items`).

Une exception, voulue : les **modèles de questions** (`src/models/`), des énoncés dont les nombres
changent à chaque tirage. Il faut des calculs pour fabriquer la réponse et la correction : ils sont
donc écrits en TypeScript, à part du moteur, qui n'en connaît aucun.

L'interface (`src/ui/`) ne fait qu'afficher ces données ; les dessins sont des fichiers SVG dans
`src/assets/` (personnages dans `enemies/`, pictogrammes dans `icons/`), désignés par leur nom
dans les données (`art`, `icon`). Pour ajouter une carte, un ennemi ou une rencontre : modifier le
JSON, lancer `npm run validate`, puis `npm run build`.

## Commandes

```bash
npm install          # une seule fois
npm run validate     # vérifie tout le contenu (à lancer après chaque modification)
npm test             # tests du moteur
npm run check        # validation + typage + tests
npm run build        # reconstruit index.html, effets.js, sw.js et manifest.webmanifest
npm run dev          # idem, puis sert le jeu sur http://localhost:4173 (reconstruit à chaque rechargement)
npm run simulate     # fait jouer des centaines de parties à un robot : équilibrage (--games, --level, --deck, --relecture)
```

Après toute modification des données ou du code, relancer `npm run build` et publier les nouveaux
`index.html`, `effets.js` et `sw.js` (ils sont versionnés dans le dépôt, car le site est publié sans étape de construction).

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
- Deux autres types : `figure` (on répond sur le dessin : poser un point, tourner une demi-droite,
  toucher le bon élément, colorier des parts) et `code` (énigme : `clues`, de 2 à 5 indices, et
  `answer`, les 2 à 4 chiffres du cadenas ; en JSON seulement, pas depuis un tableur).
- `table` et `solution_table` (facultatifs) : un petit tableau avec l'énoncé ou dans la correction
  (proportionnalité, produit en croix…). `?` marque la case à trouver.
- `figure` (facultatif) : un dessin décrit par des nombres, tracé par JSXGraph. Six sortes : `axis`
  (droite graduée), `plane` (repère), `angle` (avec rapporteur à deux graduations), `shape`,
  `bars`, `parts`. Avec `ask`, c'est sur le dessin que l'élève répond (`src/schemas/figure.ts`).
- `answer_form` (facultatif) : `irreducible`, `decimal`, `integer`, `fraction` pour `numeric` ;
  `expanded` (développée et réduite) ou `factored` pour `expression`. Si la valeur est juste mais
  pas la forme, le jeu propose à l'élève de terminer.
- Les maths s'écrivent entre `$…$` : `$3/4$` (fraction), `$x^2$`, `$sqrt(49)$`, `$2 * 10^3$`,
  `$24 : 6$`. La virgule décimale est acceptée (`$2,5$`).
- `calculator` (facultatif) : `true` propose la calculatrice, `false` l'interdit ; sans rien, le jeu
  décide. Dans un tableur : colonne `calculatrice`, « oui » ou « non ».
- `difficulty` de 1 à 5. `hint` est consultable avant de répondre ; `solution_steps` s'affiche après.

### Modèles : des questions à nombres variables

574 modèles dans `src/models/` (un fichier par thème, `figures.ts` pour les dessins, `enigmes.ts`
pour les cadenas) s'ajoutent aux banques. Un modèle s'écrit ainsi :

```ts
add("double", ["calcul-mental"], { "5e": 1 }, (d) => {
  const a = d.int(12, 48);
  return {
    type: "numeric", prompt: `Calcule le double de $${a}$.`, answer: 2 * a,
    hint: "Prendre le double, c'est ajouter le nombre à lui-même.",
    solution_steps: [`$${a} + ${a} = ${2 * a}$.`],
  };
});
```

`{ "5e": 1 }` donne les niveaux et la difficulté ; `d` tire les nombres. Renvoyer `null` si le
tirage ne convient pas : le jeu retire. `npm run validate` fabrique plusieurs exemples de chaque
modèle et vérifie énoncé, réponse, indice et correction.

### Depuis un tableur

```bash
npm run bank -- template --format csv -o modele.csv     # modèle à compléter
npm run bank -- import mes-exercices.csv --into fractions-4e
npm run bank -- export fractions-4e -o fractions-4e.csv # retoucher une banque existante
npm run bank -- list
```

Dans le CSV, les colonnes à valeurs multiples (`choices`, `solution_steps`, `tags`) se séparent
par `|` ; dans un tableau (`table`), `|` sépare les cases et `//` les lignes. Les en-têtes français sont acceptés (`énoncé`, `réponse`, `indice`, `étapes`…).
L'import vérifie tout avant d'écrire : en cas d'erreur, rien n'est modifié.

### Depuis le jeu

L'écran « Banques d'exercices » fait la même chose sans ligne de commande : import d'un CSV ou
d'un JSON (avec le détail des erreurs, exercice par exercice), saisie d'un exercice, export.
Ces banques restent sur l'appareil ; pour les livrer à tous, déposer le fichier JSON exporté dans
`src/data/math-bank/` puis reconstruire.

## Organisation du code

| Dossier | Rôle |
|---|---|
| `src/schemas/` | schémas Zod de toutes les données |
| `src/content/` | chargement et validation croisée (identifiants, réponses, couverture) |
| `src/engine/` | moteur sans affichage : hasard à graine, pioche/défausse/épuisement, états, tour, carte d'acte, partie, tirage des exercices sans répétition récente |
| `src/models/` | modèles de questions à nombres variables, énigmes à code |
| `src/engine/math/` | lecture des écritures mathématiques et comparaison des réponses |
| `src/ui/` | interface (plateau, main, intentions, carte d'acte, tiroir de question et de correction, éditeur de banques) |
| `src/ui/spectacle/` | effets (PixiJS) : un fichier par personnage (`persos/`), les scènes des boss (`boss/`) et des élites (`elites.ts`), les attaques des monstres (`attaques.ts`), le combo (`combo.ts`), les objets (`objets.ts`, `reliques.ts`), les façons de jouer (`styles.ts`), tout ce qui se passe hors des coups (`moments.ts`), les réponses dessinées (`maths.ts`), le décor (`decor.ts`) |
| `src/essai/` | page d'essai des effets, à part du jeu publié (`node src/scripts/build-essai.ts`) |
| `src/scripts/` | `validate-banks.ts`, `import-bank.ts`, `simulate.ts`, `build.ts` |
| `tests/` | tests du moteur (`node --test`), sur un jeu de données figé dans `tests/fixtures/` |

À la racine du dossier, les fichiers construits par `npm run build`, les seuls à publier :
`index.html`, `effets.js`, `sw.js`, `manifest.webmanifest`, `icons/`, `audio/` et `fonts/` (la police seule, avec sa
licence, pour la carte de présentation de l'accueil de mathenlarge.fr). Sur ce site,
`scripts/publication.py` laisse de côté `src/`, `tests/` et les fichiers de fabrication.

## Crédits

Police d'écriture « Patrick Hand » (Patrick Wagesreiter), sous licence SIL Open Font License 1.1.
Écritures mathématiques : polices de KaTeX (licence MIT, `src/assets/fonts/LICENCE-KATEX.txt`, mention dans `index.html`).
Textes et dessins créés pour ce jeu, sauf 42 monstres, 3 personnages et une partie des pictogrammes, listés dans
`src/assets/enemies/LICENCES.md` : ils sont assemblés à partir de dessins d'OpenMoji (CC BY-SA 4.0,
à créditer, et à partager sous la même licence) et du « Monster Builder Pack » de Kenney (CC0),
aux couleurs du jeu. Les figures des questions sont tracées par JSXGraph 1.14.4 (licence MIT ou LGPL 3.0), inclus dans
`index.html` avec sa mention de licence. Ces crédits s'affichent en bas de la page « Paramètres »
(`drawing_credits` dans `src/data/interface.json`).

Effets : images de Kenney et d'autres auteurs (CC0) et quelques dessins d'OpenMoji (CC BY-SA 4.0), liste
dans `src/assets/effets/LICENCES.md`,
affichées par PixiJS (licence MIT, mention dans `effets.js`).

Musiques et bruitages : fichiers placés dans le domaine public (CC0 1.0) par leurs auteurs,
récupérés sur opengameart.org puis convertis en MP3. La liste (titre, auteur, licence, adresse)
est dans `src/data/audio.json` et s'affiche dans le jeu, en bas de la page « Paramètres » :

- musiques et jingles de fin : « Cozy Puzzle » de MintoDog ;
- cartes, interface, livre, pièces, petits jingles : packs « Casino Audio », « Interface Sounds »,
  « RPG Audio » et « Music Jingles » de Kenney (kenney.nl) ;
- crayon et gomme : « Pencil Sounds » d'AntumDeluge (d'après damsur et NachtmahrTV) ;
- personnages, monstres, objets, lieux, légendaires et boss : mélanges fabriqués par `src/assets/sons/sons.py` à partir de
  packs CC0, tous cités dans `audio.json`.

### Ajouter ou changer un son

1. Déposer le fichier `.mp3` dans `audio/` (nom en minuscules, chiffres et tirets).
2. Le déclarer dans `src/data/audio.json` : sa `source` (auteur, licence, adresse) dans
   `sources`, puis une entrée dans `sounds` (bruitage, plusieurs fichiers = variantes) ou `music`.
3. L'associer à un moment du jeu dans `cues` (`null` = silence) ou à une ambiance dans `scenes` ;
   dans `decks`, `enemies` ou `items`, il remplace ce son pour un personnage, un monstre ou un objet.
4. `npm run validate` vérifie que chaque fichier existe, a une source, et qu'aucun ne traîne.

Aucun son n'est nommé dans le code : l'interface signale des *moments* (carte jouée, bonne
réponse, coup reçu…) et des *ambiances* (accueil, carte, combat du chapitre 2…), les données
décident de ce qu'on entend.
