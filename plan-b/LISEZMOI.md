# Plan B

Atelier de la 6e à la 3e : un jeu de tactique au tour par tour sur un plan repéré.
Les robots n'ont pas d'armes : ils **transforment** les machines (et leurs attaques), ou les touchent à distance.

| Robot | Notion | Classe |
| --- | --- | --- |
| Miro | symétrie axiale | 6e |
| Vecto | translation | 4e |
| Pivo | symétrie centrale en 5e, puis rotation (90° dans les deux sens, 180°) | 5e |
| Compa | théorème de Pythagore (√ d'une somme de carrés) | 4e |
| Zoom | homothétie de rapport 2 ou ½ (puis négatif, avec un module) | 3e |
| Rayo | fonction affine y = ax + b | 3e |

On commence par la symétrie axiale (chapitre 1, Miro seule) : une seule transformation à la fois, sans repère affiché.
Vecto (translation) arrive au chapitre 2, puis les deux jouent ensemble.

**Missions calmes** (`calme: true`) : pas d'attaque annoncée, mais une erreur se paie. L'élève pose un piège (objectif
`prevoir`) ou choisit un réglage ; s'il se trompe, la machine frappe l'immeuble, qui perd un étage sur trois. Au
troisième, il s'effondre et la manche est à refaire. Les étages perdus manquent au bâtiment rebâti : il faudra rejouer pour les relever.
**Missions de combat** : l'élève prévoit l'arrivée avant de lancer. Quatre prévisions justes d'affilée donnent un Élan
(un robot rejoue) ; une fausse vide la jauge, et le robot explique l'erreur.

**La ville** (`src/ui/carte.ts` la dessine, `src/ui/cite.ts` la fait jouer, `src/moteur/ville.ts` et `gazette.ts` portent les
règles) est l'accueil. Au début, on n'en voit qu'un bout ; les autres quartiers n'apparaissent qu'une fois la place libérée. Chaque mission relève un bâtiment ; les
missions de l'histoire ont un ordre imposé, les autres se choisissent en touchant un chantier. Les habitants arrivent,
demandent une maison puis un projet (deux petites situations de géométrie) : une erreur coûte des briques et se voit.

**Une quête, une nouveauté à la fois** : la ville n'affiche qu'une carte de quête (`APPEL` dans `gazette.ts`) avec un gros
bouton. Habitants, briques, projets, choix des chantiers, carte, garage, coup du jour et Nuit blanche arrivent dans l'ordre de
`NOUVEAUTES` (`progres.ts`), jamais deux sans une mission gagnée entre elles : on l'annonce, on l'essaie, puis elle reste. Avant,
ni bouton, ni compteur, ni ligne de menu. Un robot ne se voit nulle part avant sa leçon (`ARRIVEE`). Une partie plus ancienne
propose de repartir du début ou de garder la ville.

**Habitants et objets** : `modeles/habitants.glb` est fabriqué par `atelier/habitants.mjs` à partir de kits Kenney. Chaque
sommet y porte son os, et `src/ui/foule.ts` anime toute la foule sur la carte graphique. `atelier/portraits.mjs`
photographie ces personnages pour `images/gens/` ; `ROLES` (`ville.ts`) dit qui est qui.

**Plateaux** : dans un plan, `~` est une case hors du plateau (elle compte comme le bord) et `T` un obstacle. Les formes sont
proposées et vérifiées par `src/scripts/formes.ts` (missions) et `formes-casses.ts` (casse-tête) ; chaque quartier a son sol
dans `src/ui/sols.ts`.

**Chargement** : seuls la ville, Miro et le Rampant sont attendus au départ ; `Monde.completer()` charge la suite en
fond et `Monde.pret()` attend ce qu'il faut avant une scène. Le décor n'est reconstruit que s'il change.

## Travailler dessus

    npm install
    npm run dev        # essai sur http://localhost:4181/plan-b/.tmp/
    npm run check      # types, tests, puis construction de index.html

- `src/moteur/` : règles, missions, casse-tête, progression (sans écran, testé par `tests/`).
- `src/ui/` : scène 3D, partie, écrans, sons. `src/styles.css`, `src/page.html`.
- `src/moteur/missions.ts` : textes et plans des missions. Les casse-tête sont fabriqués par `src/scripts/fabriquer.ts`
  puis triés par `src/scripts/choisir.ts` : chacun est vérifié par un joueur automatique.
- `src/scripts/simuler.ts` et `equilibre.ts` : difficulté des missions et de la Nuit blanche.
- `atelier/` : préparation des modèles 3D (non publiée).

`index.html` est construit : ne pas le modifier à la main. La partie est gardée sous la clé `planb_partie`.

## Classes, plans sans quadrillage, mini-boss

- `PARCOURS` (`progres.ts`) dit quels quartiers forment l'histoire de chaque classe. 6e : Place Blanche puis Verrerie. 5e : Place Blanche,
  Moulin, Verrerie. 4e : Place Blanche, Canal (translation), Moulin (symétrie centrale, en rappel), Docks (Pythagore). 3e : les six quartiers d'origine.
  La rotation, l'homothétie et les fonctions affines sont au programme de 3e : avant les Jardins, Pivo ne fait que des demi-tours (`quarts`).
  Une partie de 4e déjà entrée dans l'ancien parcours (Jardins, Chantier ou Tour A) le garde (`parcoursDe`). Changer de classe ne perd rien : un quartier commencé reste sur la maquette.
  Toutes les classes commencent par la même Place Blanche. Histoire de 6e finie : le niveau 5e est proposé (`superieure`), puis la 4e, puis la 3e. Rien n'est à refaire.
- `triangle.ts` et `mesure.ts` : une longueur à calculer dans un triangle rectangle (missions `c2` et `c3`), l'hypoténuse ou un côté de l'angle droit.
  Les nombres viennent d'une liste et changent à chaque essai. La leçon « Le carré qui manque » est dans `cours.ts` (`Cote`).
- Une manche avec `libre` se joue sans cases (`moteur/libre.ts`, `ui/libre.ts`) : on **pose** des pièges à l'arrivée, ou on **règle** la
  transformation. L'élève construit avec les instruments : règle, équerre, équerre et règle (parallèle), compas, rapporteur.
  - `moteur/outils.ts` : les traits, leurs croisements, la trousse de chaque défi et `prochaine()`, l'étape suivante d'une construction qui marche.
    Elle sert au guide (une seule fois par méthode, gardé dans `cite.vus` sous `o-…`), au second indice et aux tests (`tests/outils.test.ts`
    vérifie que chaque plan se construit vraiment).
  - `ui/instruments.ts` : les outils en 3D, à l'échelle, et leurs vignettes. Un outil ne trace que s'il s'appuie sur de vrais points.
  - Trois leçons se manipulent avant de construire (`ui/lecons.ts`), une seule fois (`o-mediatrice`, `o-translation`, `o-homothetie`) : deux élastiques
    puis deux compas ouverts pareil ; la flèche à recopier puis le bon sens à choisir ; un point à doubler puis un triangle à réduire. L'indice les rouvre.
  - Un tracé qui ne mène à rien rougit et s'efface, avec la raison (`reproche` dans `outils.ts`). Dans le doute, il reste.
  - Tolérance : `TOL_OUTILS`. `oeil: true` : la toute première manche de chaque transformation s'estime à l'œil, avec `TOL`.
  - Après une erreur sur un piège, le plan est retourné (`retourner`) pour qu'on ne recopie pas la correction.
- `ensemble: true` : les machines sont soudées, un seul coup pour toutes. Sinon, `objectif.tours` = une machine par coup, dans n'importe quel
  ordre (vérifié par `tests/calme.test.ts`).
- `boss` : un mini-boss par transformation (`BOSS` dans `regles.ts`), cinq manches qui reprennent ce qui a été vu. `gomme: true` : il efface les
  cases avant la manche.
- `modeles/engins.glb` (mini-boss et Pétard) : `atelier/engins.mjs`, d'après l'Ultimate Space Kit de Quaternius (CC0, OpenGameArt).
- `plan-b/?apercu` : un moment sans quadrillage par transformation, à essayer directement (`MOMENTS` dans `jeu.ts`), sans rien enregistrer ni débloquer.

## Leçons de Compa et de Rayo, services des habitants

- `ui/cours.ts` : Pythagore (verser les deux petits carrés dans le grand) avant `c1`, la droite y = ax + b avant `r1`. Une seule fois
  (`o-pythagore`, `o-droite`) ; le bouton « Revoir » les rouvre avec l'indice, ou après un essai raté dans une mission de découverte.
- Rayo suit la leçon de 3e (`3eme_ch9_lecon1`) : b sur l'axe vertical, on avance de 1 vers la droite, on monte ou on descend de a. Jamais
  « montée ÷ avancée » entre deux points : c'est au programme de 2nde. La droite est tracée en pointillé, l'élève en lit l'équation.
  `illisible` (`regles.ts`) refuse les tirs où a n'est pas entier, ou quand ces deux points sortent du plan : il faut déplacer Rayo.
- Une racine s'écrit « √13 » dans les textes : `dom.ts` (et `imageLongue` dans `monde.ts`) dessine le signe avec sa barre au-dessus du nombre.
- `moteur/memoire.ts` reconnaît les erreurs de maths (sens de rotation, distance comptée depuis la machine, a et b échangés…), jamais un simple
  geste raté. La même deux fois : deux jours plus tard, un habitant demande un service (trois rendez-vous à trouver en ville) qui la remet
  à l'épreuve. Un service par jour. Réussi sans erreur, il revient cinq jours après, puis plus jamais ; sinon dès le lendemain.
  L'élève n'est pas prévenu que c'est une révision, et rien n'est transmis au professeur : tout reste dans sa partie (`fautes`, `service`).
- `?apercu` : les trois nouveaux moments sont en tête de liste. Rien n'est enregistré.
- Plusieurs machines : chacune porte une lettre (A, B, C…). Séparées, l'élève choisit toujours celle qui part (plan ou bouton « Quelle machine ? ») :
  le jeu ne choisit jamais à sa place. Soudées (`ensemble`), elles partent toutes. La machine qui va partir a l'épingle rouge.
- Hors du plan : en mission calme, une machine qui cogne le bord n'est pas abîmée. `solide` fait de même pour tous les chocs (« À deux ») : seul le trou compte.
  Toute mission en un tour avec Vecto ou Miro doit se gagner sans cogner le bord (`tests/ameliorations.test.ts`).
- Modules du garage : ils ne servent que dans les batailles (`avecModules`). Le garage dit lesquelles, et le panneau rappelle ceux qui sont branchés.
- Rejouer après une défaite : le plan monté pour le dialogue (`pose`) ne sert qu'une fois. Ensuite, `jeu.jouer` doit tout réinstaller, sinon les pièces détruites restent invisibles.
- Un robot reste déplaçable tant que rien n'est réglé ni écrit, même quand le jeu a visé la seule machine à portée, brouillard compris.
