# Dossier 404 : Contradiction

Jeu d'enquête mathématique vu de dessus pour le collège (6e, 5e, 4e, 3e). Des suspects donnent des nombres,
le joueur les vérifie avec les preuves et démasque les mensonges.

Le jeu contient quatre grandes enquêtes (une par niveau), douze petites affaires de 5 à 10 minutes (trois par niveau),
une enquête de Noël et une enquête finale, qui s'ouvre avec les pages du dossier 404. La carte du jeu est sur la page d'accueil du site.

## Mettre le jeu sur un site

Il faut deux choses, côte à côte : `index.html` (le jeu entier : code, enquêtes, polices, sons) et le dossier `images/`.
Rien d'autre n'est chargé, ni au démarrage ni ensuite. Le jeu marche aussi en ouvrant `index.html` d'un double-clic.
Pour l'insérer dans une page : `<iframe src="/dossier-404/" style="width:100%;height:90vh;border:0" allow="autoplay"></iframe>`.

## Commandes

- `npm install` une première fois ;
- `npm run validate` : vérifie les enquêtes et les succès, et explique ce qui ne va pas ;
- `npm run validate -- --plan` : dessine en plus le plan de chaque enquête ;
- `npm run dev` : ouvre le jeu sur http://localhost:4175 pour l'essayer ;
- `npm run build` : fabrique `index.html`, à refaire après chaque changement dans `src/` ;
- `npm run check` : validation, types et tests.

## Où est quoi

| Chemin | Contenu |
|---|---|
| `src/data/cases/*.json` | une enquête par fichier : pièces, suspects, déclarations, preuves, solution |
| `src/data/replays/*.json` | les autres nombres de chaque enquête, quand on la rejoue |
| `src/data/lessons.json` | la leçon du site à relire pour chaque notion, dans le bilan |
| `src/data/voices.json` | la lecture à voix haute : voix préférées, façon de dire les symboles et les unités |
| `src/data/mystery.json` | les pages du dossier 404 : dans quelle enquête, derrière quel objet, et combien il en faut pour la dernière enquête |
| `src/data/career.json` | les points, les grades, le bureau du joueur, ses décors et ses souvenirs |
| `src/data/achievements.json` | les succès et leurs conditions (`site_xp` : XP gagnée sur Mathenlarge, une seule fois, par `../xp-ateliers.js`) |
| `src/data/rules.json` | l'équilibrage : vitesses, pénalités, limites des rangs, accusation |
| `src/data/audio.json` | les recettes des musiques, ambiances et bruitages (aucun fichier son) |
| `src/data/settings.json` | les réglages de départ du joueur |
| `src/data/tools.json` | le convertisseur, et les écritures d'unités acceptées dans une réponse |
| `src/data/texts.json` | tous les mots de l'interface |
| `src/data/guide.json` | les bulles d'aide de la toute première partie, dans l'ordre |
| `src/data/lights.json` | les meubles qui éclairent, et comment |
| `src/data/moods.json` | les ambiances : lumière du dehors, brouillard, pluie, neige, orage, lune, lucioles, lampe de poche. Chaque enquête en choisit une (`ambience.mood`) |
| `src/data/sprites.json` | la liste des images, écrite par l'atelier : ne pas la modifier à la main |
| `src/schemas/` | la forme exacte de chaque fichier, champ par champ |
| `src/content/` | lecture, calculs et vérifications |
| `src/engine/` | le jeu sans image : plan et déplacements, enquête, score, succès, tableau de liens, sauvegarde |
| `src/audio/` | le son, fabriqué par le navigateur à partir de `audio.json`, et la lecture à voix haute (`reader.ts`) |
| `src/ui/` | l'interface : écrans, plan (`world/view.ts`), déplacements (`world/walk.ts`), styles ; `styles/phone.css` pour la version téléphone |
| `images/` | les images, et leurs crédits dans `licences.txt` |
| `atelier/` | les recettes qui ont servi à fabriquer les images |

## PC et téléphone

Deux mises en page distinctes, une seule limite (`device.ts` et `phone.css`) : jusqu'à 820 px de large ou 480 px de haut, c'est la version téléphone.
Les commandes dépendent de ce que l'on utilise vraiment : souris et clavier, ou doigt. Une tablette a donc la mise en page du PC et les commandes au doigt.

## Les images

Aucun dessin n'est écrit dans le code : le jeu pose des images sur une grille. Elles viennent de modèles 3D libres (CC0),
photographiés une fois pour toutes avec la même caméra et la même lumière.

Dans une enquête, un objet a un `kind` et une taille : `"kind": "sofa", "w": 3, "h": 1`. Les choix possibles sont dans `sprites.json`,
et le validateur les rappelle en cas d'erreur. Un `kind` qui commence par `wall_` s'accroche au mur, sur la première rangée de la pièce.
`look` choisit le sol et le mur d'une pièce, `decor` pose de petits détails au sol, et `reaction` fait bouger ou sonner un objet inspecté.

`look.edge` choisit ce qui entoure une pièce en plein air (de l'eau si on ne dit rien).

Pour ajouter une image, il faut Python avec `bpy` (Blender), Pillow et numpy, et les modèles listés dans `images/licences.txt` :

1. décrire l'objet dans `atelier/objets.json` (ou `personnages.json`, `textures.json`) ;
2. lancer `objets.py`, `personnages.py` ou `textures.py` (l'usage est en tête de chaque fichier) ;
3. lancer `manifeste.py`, qui range les images et met `sprites.json` à jour ;
4. si l'objet sert de souvenir, lancer `vignettes.py`, qui le recadre pour l'accueil et le bilan.

## Les lumières

`world/ambience.ts` confie le décor à la carte graphique (WebGL 2), qui y ajoute les lampes et leurs ombres, la météo et la lampe de poche.
Le jeu garde son dessin simple, sans ces effets, dans trois cas : l'appareil n'a pas WebGL 2, il est trop lent (`adapt` dans `world/view.ts`),
ou le joueur a décoché « Lumières, ombres et météo » dans les réglages.
La lampe de poche suit la souris, ou le regard du détective au clavier et au doigt. Touche F ou bouton en haut à droite pour l'éteindre.

Chaque passage entre deux lieux a sa veilleuse et deux flèches dorées (`#arrows` dans `world/view.ts`), plus vives tant que le lieu d'en face n'est pas visité.
De près, ou sous la souris, une étiquette dit où il mène (`ways` dans `world/walk.ts`) ; on peut la toucher pour y aller. Aucun passage n'est jamais verrouillé.

## Les règles

- **Confronter** : présenter une preuve **et** taper la valeur calculée. Une valeur illisible, une mauvaise unité ou un essai
  déjà raté ne coûtent rien. La première valeur fausse de chaque déclaration est pardonnée.
- **Erreurs courantes** : quand la valeur fausse correspond à une erreur prévue, le jeu dit ce qui n'a pas marché, sans donner la réponse.
  Elles sont dans `common_mistakes`, pour chaque déclaration : la valeur trouvée en se trompant (`value`) et le conseil (`tip`).
- **Vérifier** une déclaration vraie avec la bonne preuve et la bonne valeur ne coûte rien non plus.
- **Indices** : le premier est gratuit, les suivants comptent. Une fois tous lus, le joueur peut demander la solution :
  il n'est donc jamais bloqué.
- **Accuser** : possible quand la moitié des contradictions sont levées. Il faut le coupable, la preuve de la méthode et la contradiction clé.
- **Rang** : chaque faute ajoute une pénalité, et le total donne S, A, B ou C (`rules.json`).

- **Bilan par notion** : les points perdus se comptent comme pour le rang. Aucun : « Solide » ; à partir de `notions.review_from` : « À revoir ».

## Rejouer avec d'autres nombres

La première partie utilise les nombres de l'enquête. Chaque nouvelle partie prend le tirage suivant de `src/data/replays/`, puis on revient au premier.
Un tirage est une liste de changements : dans tels éléments (`in`), tel nombre ou tel bout de phrase en devient un autre (`swap`).

```json
{ "in": ["registre_cles"], "swap": { "20 h 50": "20 h 45", "1250": "1245" } }
```

- Tout est remplacé d'un seul coup, le plus long d'abord. « 5 » ne touche ni « 15 », ni « 1,5 », ni « 7 500 ».
- Les heures s'écrivent aussi en minutes dans les données d'une preuve : `1250` pour 20 h 50.
- Un nombre qui revient dans une autre phrase ou une autre preuve se change aux deux endroits.
- `set` remplace une donnée entière, par exemple la position d'un point d'une figure.
- Le validateur vérifie chaque tirage comme une enquête complète, et refait les additions écrites dans les explications.
  Il ne lit pas les nombres écrits en lettres (« Trente-cinq minutes ? ») : relis-les.

## Les petites affaires, les pages et le bureau

- **Format** : chaque enquête a un `format` : `big`, `small`, `special` (hors série) ou `final`. Il décide de sa place à l'accueil, de ses points et du minimum demandé par le validateur (pièces, suspects, déclarations).
- **Pages** : une page par enquête, sauf la dernière. Elle se cache derrière un objet du décor qui ne donne ni preuve ni objet. Une page trouvée reste acquise, même en rejouant. Une fois l'affaire classée, l'objet se met à briller.
- **Bureau** : chaque enquête résolue rapporte ses points une seule fois et pose un souvenir dans le bureau. Un carton vide garde la place des autres. Chaque grade ouvre un décor.

Pour ajouter une enquête, il faut donc aussi une page dans `mystery.json`, un souvenir dans `career.json` et une leçon par notion dans `lessons.json` : le validateur le rappelle.

## La lecture à voix haute

Coupée au départ, elle se choisit dans les réglages. Le jeu utilise les voix du navigateur : aucun fichier son. Il prend d'abord les voix naturelles (`natural` dans `voices.json`), dont certaines demandent une connexion, puis les voix de l'appareil. Le meilleur résultat est avec Edge ou Chrome.
Chaque suspect a sa voix (`voice` : grave ou aiguë, hauteur, vitesse). Sans voix française, rien ne s'affiche et le jeu ne change pas.

## Les bulles des premiers pas

Chaque bulle de `guide.json` a un endroit (`place`), une action qui la fait partir (`until`) et, au besoin, une action à attendre (`after`).
Elle ne se montre qu'une fois. « Masquer les bulles » les enlève toutes ; effacer la progression les fait revenir.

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
Il refuse aussi un calcul que l'on peut éviter : la réponse ne doit être écrite ni dans une déclaration vraie (donner une borne, « plus de 15 »), ni sur la preuve.
Il ne juge pas la qualité d'un texte : relis-le.

Dans un calcul : `+ - * / ^`, parenthèses, `preuve.valeur`, `h(20, 50)` pour 20 h 50, `sqrt`, `cos`, `sin`, `tan` (en degrés), `pi`,
`mean`, `median`, `pgcd` et `plus_petit_diviseur`. Une heure est comptée en minutes depuis minuit.
Si le résultat ne tombe pas juste, `"answer_decimals": 1` demande au joueur un arrondi au dixième.

**Ne pas changer un `id` une fois le jeu en ligne** : il sera enregistré dans les sauvegardes.
