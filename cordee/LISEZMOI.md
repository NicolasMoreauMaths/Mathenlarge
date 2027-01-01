# Cordée

Jeu de cartes des nombres pour le collège (6e, 5e, 4e, 3e). On forme des « cordées » (multiples, diviseurs,
nombres premiers, carrés…) avec des cartes de 1 à 40 pour gravir douze étapes ; au refuge, le gardien pose
une question de maths et l'on recrute des mathématiciens.

**Le jeu publié est un seul fichier : `../jeu_cordee.html`.** Il est construit à partir de ce dossier et
versionné, car le site n'a pas d'étape de construction. Ne jamais le modifier à la main.
Dans ce dossier, seules les ressources `images/`, `audio/` et `fonts/` sont publiées ; les sources et les tests ne le sont pas
(`scripts/publication.py`).

## Modifier le contenu

Tout est dans `src/data/`. Rien de ce que l'élève lit, et aucun réglage du jeu, n'est écrit dans le code.

1. modifier un fichier de `src/data/` ;
2. `npm run validate` : explique ce qui ne va pas, fichier par fichier ;
3. `npm run build` : reconstruit `../jeu_cordee.html` (refusé si le contenu n'est pas valable) ;
4. enregistrer dans git les données **et** la page construite.

| Fichier | Contenu |
|---|---|
| `programme.json` | classes, notions et leur classe, cordées et leur classe, révisions et compagnons conseillés |
| `questions/*.json` | un modèle de questions par notion : tirage, énoncé, bonne réponse, leurres, correction |
| `cordees.json` | les 17 cordées : règle mathématique, barème, explication, exemple |
| `nombres.json` | familles de nombres (premiers, carrés…), fiche d'identité des nombres |
| `compagnons.json` | les 90 compagnons : rareté, effet, histoire |
| `rivaux.json`, `meteos.json`, `paquets.json`, `refuge.json` | défis, météo, paquets de départ, prix et outils |
| `reglages.json` | équilibrage : objectifs, nombre de cordées et d'échanges, difficultés, durées, raccourcis |
| `progression.json` | altitude, rangs, étoiles, quêtes, succès (`xpSite` : XP gagnée sur Mathenlarge, une seule fois, par `../xp-ateliers.js`), `passeport` : mentions et tampons du défi du jour, `anciens` tampons, tampons spéciaux |
| `textes.json` | tous les textes de l'interface, rangés par écran |
| `aide.json` | tutoriel, règles, astuces |
| `decors.json` | paysages des massifs (plans, sentier, couleurs), table de jeu, familles de cartes, personnages |
| `effets.json` | étincelles, traînées lumineuses, emballement des points, `paliers` des flammes (part de l'objectif que rapporte la cordée) |
| `audio.json` | fichiers des bruitages et des musiques, volumes, et qui joue quand (`moments`, `ambiances`) |
| `sons.json` | petites notes jouées en plus des bruitages : chacune est une liste de notes |
| `credits.json` | auteurs et licences des images, sons, musiques et police (affichés sur `credits.html` : reporter tout ajout dans `credits-sources/cordee.txt`) |
| `dessins/*.json` | visages des mathématiciens et des rivaux, icônes |

La forme exacte de chaque fichier est décrite et commentée dans `src/schemas/`.

**Ne jamais changer un `id`** : il est enregistré dans les sauvegardes des élèves. On peut changer librement les noms et les textes.

## Écrire une question

```json
{
  "id": "critere",
  "notion": "Critères par 3 et 9",
  "massif": 0,
  "tirage": [ { "nom": "t", "vaut": "tirer([3, 9])" } ],
  "enonce": "Lequel de ces nombres est divisible par {t} ?",
  "bonne": "t * entier(plafond(120 / t), plancher(980 / t))",
  "pieges": "leurres(bonne, [x pour x dans [entier(120, 980) pour i dans 1..40] si x % t != 0])",
  "correction": "La somme de ses chiffres est un multiple de {t}."
}
```

`massif` : premier massif (à partir de 0) où le gardien pose la question. Il faut aussi déclarer la notion, avec
sa classe, dans `programme.json`. La validation tire 400 questions de chaque modèle et vérifie qu'il y a toujours
quatre réponses différentes. Elle ne peut pas savoir si un leurre est lui aussi une bonne réponse : relis-le.

## La double cordée

Quand les mêmes cartes forment deux types (3, 17, 31 : Premiers et Progression), le meilleur compte normalement et
le deuxième ajoute une part de son barème : `doubleCordee` dans `reglages.json` (1 = tout, 0 = rien ; ici, tous ses
points et pas de coef). Seul le premier type compte comme « joué » pour les défis des rivaux ; les deux comptent pour les quêtes et les succès.
Les compagnons, eux, regardent **tous** les types que forment les cartes de la cordée (`"si": { "cordee": … }`), même ceux qui vont de soi : 2, 4 et 8 jouées en Puissances font agir Bézout (Diviseurs).

Dans `cordees.json`, `implique` liste les types qui vont de soi (une Chaîne est toujours faite de Diviseurs) : ils ne
donnent pas de double cordée. Un test vérifie que cette liste est exacte. `enBref` est la raison courte affichée pour le deuxième type.

## Le défi du jour

Une ascension complète par jour, la même pour toute une classe : mêmes cartes et mêmes rivaux partout, objectifs multipliés par
`defiDuJour.objectifX` selon la classe, un seul indice par étape (`defiDuJour.indices`, `reglages.json`).
Le tampon ne se gagne qu'au sommet. Un **camp** est gardé après chaque sommet de massif (`camp` dans la partie) : une chute y ramène,
au refuge, avec les mêmes pièces et une autre question ; `retours` compte ces retours.
Au sommet, chaque `mention` gagnée (`progression.json`) donne un plus beau tampon ; le meilleur de la journée est gardé.
Les week-ends sont en bonus : sans tampon, ils ne coupent ni les séries, ni les semaines, ni les mois.
Jusqu'au 27 décembre 2026, une étape suffisait : un résultat enregistré sans `complet` garde son tampon de l'époque (`anciens`).

## Images, musiques et bruitages

- **Changer une musique** : déposer le `.mp3` dans `audio/`, puis remplacer son nom dans `musiques` (`audio.json`).
- **Changer un bruitage** : pareil dans `bruitages`. Avec plusieurs `fichiers`, le jeu en tire un au hasard ; `hauteur` le rend un peu plus grave ou aigu.
- **Changer un paysage** : cinq images par paysage dans `images/decors/<nom>/` (ciel, loin, moyen, mont, avant), passées au style du carnet (voir « La direction artistique »), puis le tracé de l'`approche` et du `chemin` dans `decors.json`. Pour un massif, une sixième image, `vignette`, montre sur la carte du parcours la partie du paysage décrite par `vignettes`.
- **Régler la montée** : chaque point du `chemin` dit comment on y arrive (`"par": "saut"` ou `"escalade"`, sinon en marchant) ; `"camp": true` marque l'arrêt entre deux étapes. Les durées sont dans `reglages.json` (`montee`).
- **Changer un personnage** : une planche par personnage dans `images/personnages/`, une case par pose, dans l'ordre de `poses` (`decors.json`, `personnages`). `animations` dit quelles poses s'enchaînent, et à quel rythme. Les mathématiciens ont un corps `homme` ou `femme`, colorié à leur teinte, sous leur propre visage.
- **Changer un tampon du passeport** : les dessins sont dans `src/scripts/tampons/tampons.html` ; `node src/scripts/tampons/tampons.mjs` refait `images/tampons/` (il faut Playwright, et Python avec Pillow). Un tampon spécial (`paliers`) porte l'`id` du succès qui va avec.
- **Ajouter l'auteur** dans `credits.json`. N'utiliser que des ressources dont la licence permet la publication.

`npm run validate` signale un fichier absent, et un fichier présent que rien n'utilise.

## Les formules

- calculs `+ - * / % ^`, comparaisons `= != < <= > >= dans`, logique `et ou non`, choix `n > 1 ? 's' : ''` ;
- listes : `[2, 3]`, `1..5`, `[x * 2 pour x dans 1..5 si x != 3]`, `ns[0]` ;
- dans un texte, `{formule}` est remplacé par sa valeur : `Table de {n}`.

Les mots `et ou non dans pour si vrai faux` sont réservés : ils ne peuvent pas servir de nom.

| Fonctions | |
|---|---|
| nombres | `premier carre cube racine racine_cubique diviseurs premier_facteur decomposition pgcd exposant exposant_de base_puissance min max plancher plafond` |
| familles de `nombres.json` | `est('triangulaire', n)`, `rang_dans('triangulaire', n)` |
| listes | `somme taille tous croissant decroissant alterne doublon debut joindre` |
| textes | `liste` (« 2, 7 et 14 »), `chiffres`, `fr` (virgule décimale), `s` (pluriel), `minuscules` |
| hasard (questions) | `entier(a, b)`, `tirer(liste)`, `melanger(liste)`, `leurres(bonne, liste)` |

| Où | Noms utilisables |
|---|---|
| cordées | `ns` (les nombres, dans l'ordre croissant), `k` (combien), et les `valeurs` déjà définies |
| effets des compagnons | `cordee nb_cartes ns ordre somme diviseur niveau nb_jouees numero restantes nb_types_joues echanges_faits duel pieces nb_compagnons max_compagnons nb_de_rarete('commun')` ; pour une carte : `n rang amelioree` ; avec un compteur : `x` |
| effets de fin d'étape | `pieces interets echanges_restants x` |
| règles des rivaux et météo | `n cordees_jouees` |
| textes de l'interface et de l'aide | `nb(x)` (espace des milliers), `icone('loupe')`, `piece`, et les nombres du jeu : `nb_etapes nb_cordees nb_echanges taille_main max_cartes nb_compagnons nb_rivaux touches.indice`… |
| `proposeSi` d'un compagnon | `doublons ameliorees` : le nombre de cartes en double et de cartes améliorées du paquet. Le refuge ne propose le compagnon que si la formule est vraie |

Un nom inconnu est signalé par `npm run validate`.

## Commandes

Node 22.18 ou plus récent. La première fois : `npm install`.

```bash
npm run dev        # sert le site sur http://localhost:4174/jeu_cordee.html, reconstruit à chaque rechargement
npm run validate   # vérifie le contenu
npm run build      # reconstruit ../jeu_cordee.html
npm run check      # validation + types + tests
npm run temoin     # après un changement d'équilibrage voulu : refait les parties témoins des tests
```

## Le code

| Dossier | Rôle |
|---|---|
| `src/schemas/` | la forme des données (Zod) |
| `src/content/` | chargement et vérification croisée |
| `src/engine/` | les règles du jeu, sans affichage |
| `src/ui/` | les écrans, `page.html` et les styles `style-*.css` (assemblés dans l'ordre donné par `construire.ts`) |
| `src/ui/montagne.ts`, `chemin.ts`, `personnages.ts` | la montagne, le sentier, les grimpeurs animés |
| `src/engine/passeport.ts`, `src/ui/passeport.ts` | le passeport des refuges : un tampon par jour où le défi du jour est gravi jusqu'au sommet (voir « Le défi du jour »). Tout se recalcule à partir de `jour` (profil) : rien d'autre n'est enregistré |
| `src/ui/particules.ts`, `moments.ts` | les étincelles, les temps forts |
| `src/ui/effets-plus.ts` | demande les grands effets des cordées : `effets-carnet.js` (voir « La direction artistique »). La page contient son numéro de version : après l'avoir modifié, relancer `npm run build` |
| `src/ui/definition.ts` | l'encadré qui explique une cordée quand on touche son nom (option du menu, éteinte au départ) |
| `src/ui/survol.ts` | à la souris, la bulle d'un compagnon, d'une carte améliorée, d'un nom de cordée ou d'un bouton (`data-bulle`, textes dans `survol`) |
| `src/ui/sons.ts`, `synthe.ts` | musiques et bruitages enregistrés, notes fabriquées |
| `src/scripts/` | `valider.ts`, `construire.ts`, `decors_carnet.py` |
| `tests/` | tests (`node --test`), dont un par compagnon (`compagnons.test.ts` : à compléter quand on en ajoute un), 27 parties témoins (`npm run temoin` les refait), 3 vraies sauvegardes anciennes, 1 profil d'avant le passeport |

Téléphone (`style-telephone.css`) : tout tient dans l'écran, la main est sur deux rangées. Ordinateur
(`style-ordinateur.css`) : le défi à gauche, l'équipe à droite, la main en éventail. Un appareil réglé sur
« moins d'animations » n'a ni étincelles ni mouvements.

## La direction artistique : le carnet d'alpiniste

Papier crème, encre bleu nuit, rouge brique, vert sapin et ocre ; titres en Alegreya, textes en Alegreya Sans
(`polices/google/alegreya_alegreya-sans-95548ae2.css`, à la racine du site). Adoptée le 1er janvier 2027.

- **`src/ui/style-carnet.css`** pose la D.A. par-dessus les autres styles : il est assemblé en dernier
  (`construire.ts`). Il ne change aucun texte. Les couleurs sont ses variables, en tête du fichier.
- **`effets-carnet.js`** (dans ce dossier, publié) : les grands effets des cordées, dessinés à l'encre et à
  l'aquarelle (lavis, traits de plume, flammes au trait, éclair au crayon, tampon rouge pour les très grosses
  cordées), sur deux toiles 2D. Même contrat que `../effets-combos/effets.js`, celui du Cube, que la Cordée
  n'utilise plus. Sans carte graphique, avec « moins d'animations », ou si l'appareil rame, le jeu garde ses
  effets simples. `npm run essai` les essaie dans un vrai navigateur (il faut Playwright).
- **Les paysages** de `images/decors/` sont passés à l'aquarelle par `src/scripts/decors_carnet.py`
  (Python avec Pillow) : `python3 src/scripts/decors_carnet.py SOURCE DESTINATION carnet`, où SOURCE est un
  dossier `images` qui contient les dessins d'origine. **Ne pas le relancer sur des images déjà passées** :
  les originaux sont dans l'historique git, avant le commit qui a adopté la D.A.

Sauvegardes, dans le navigateur de l'élève seulement : `cordee-partie-v2` (ascension en cours) et
`cordee-profil-v1` (réglages, records, progrès). Aucun résultat n'est envoyé.
