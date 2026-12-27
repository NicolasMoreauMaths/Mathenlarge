# Click'Maths

Jeu de clics et de calcul mental (6e, 5e, 4e, 3e). L'élève écrit dans son cahier pour gagner des points, puis achète des
objets en répondant à des questions de maths. Chaque objet gagné se pose sur son bureau, qu'il peut personnaliser :
crayon, cahier, plateau, tableau, clavier, pièce, jour ou nuit, place des objets.

**Le jeu publié est `../click-maths.html`, avec les images de `images/` et les sons de `sons/`.** La page est construite à partir de ce dossier et
versionnée, car le site n'a pas d'étape de construction. Ne jamais la modifier à la main.
Les sources, les tests et l'atelier 3D ne sont pas publiés (`scripts/publication.py`).

## Modifier le contenu

Tout est dans `src/data/`. Rien de ce que l'élève lit, et aucun réglage du jeu, n'est écrit dans le code.

1. modifier un fichier de `src/data/` ;
2. `npm run validate` : explique ce qui ne va pas, fichier par fichier ;
3. `npm run build` : reconstruit `../click-maths.html` (refusé si le contenu n'est pas valable) ;
4. enregistrer dans git les données **et** la page construite.

| Fichier | Contenu |
|---|---|
| `classes.json` | les classes, dans l'ordre |
| `ameliorations.json` | les objets de la boutique : nom, notion, prix, points par seconde |
| `questions/*.json` | un fichier de questions par objet (même nom que son `id`) |
| `methodes.json` | les méthodes montrées après une erreur, utilisables par plusieurs questions |
| `reglages.json` | équilibrage : hausse des prix, défi du jour, brevet blanc, stylo doré, coffre, étoiles |
| `reponses.json` | unités acceptées, touches du clavier selon la réponse attendue (nombre, fraction, expression…) |
| `competences.json`, `succes.json`, `bulletin.json` | compétences, succès et leur condition (`xpSite` : XP gagnée sur Mathenlarge, une seule fois, par `xp-ateliers.js`), appréciations et mentions |
| `textes.json` | tous les textes de l'interface, rangés par écran |
| `personnalisation.json` | les crayons, cahiers, plateaux, tableaux et claviers à choisir, et ce qu'il faut réussir pour les gagner |
| `images.json` | les petites images qui remplacent les emojis des textes (⭐ devient `images/objets/etoile.webp`) |
| `sons.json` | musiques du jour et de la nuit, bruits et leur volume |
| `listes.json` | listes utilisables dans tous les tirages |
| `scenes.json` | place des objets sur les images : **écrit par l'atelier 3D**, ne pas le modifier |

La forme exacte de chaque fichier est décrite et commentée dans `src/schemas/`.

**Ne jamais changer une `place`, ni supprimer un élément** (objets, compétences, succès) : les sauvegardes des élèves
sont rangées dans cet ordre. Un nouvel élément prend la place suivante. On peut changer librement les noms et les textes.

## Le tableau, le clavier et les sons

Un tableau est accroché au mur de chaque pièce. Pour une question, la caméra s'en approche, un grand tableau prend exactement sa
place, et le clavier monte du bas de l'écran ; à la fin, tout recule (`src/ui/ardoise.ts`, durée `--zoom` dans `style-questions.css`). L'élève répond avec le clavier affiché, qui
change selon la réponse attendue, ou avec son vrai clavier ; celui du téléphone ne s'ouvre jamais. Un test vérifie que chaque réponse
du jeu peut s'écrire avec les touches proposées. Les tableaux et les claviers se choisissent
et sont des images 3D (`atelier/pupitre.py`).

Les sons sont de vrais enregistrements libres (CC0), listés avec leur origine dans `sons/LISEZMOI.txt`. Pour en changer : modifier
`atelier/sons.py`, le lancer (il faut ffmpeg), puis `sons.json`. La musique et les bruits sont mis par défaut ; le navigateur ne les
autorise souvent qu'après le premier clic (dès l'ouverture quand on arrive du site : `son-au-lancement.js`).

## Écrire une question

```json
{
  "id": "meme-denominateur",
  "niveaux": ["facile"],
  "tirage": { "d": "entier(3, 12)", "x": "entier(1, d - 1)", "y": "entier(1, d - 1)" },
  "enonce": "{x}/{d} + {y}/{d}",
  "reponse": "frac(x + y, d)",
  "indice": "Réponds par une fraction irréductible, ex : 3/4",
  "methode": [ { "methode": "somme_fractions", "avec": { "n1": "x", "d1": "d", "n2": "y", "d2": "d" } } ]
}
```

- `niveaux` : `facile`, `moyen`, `difficile` ; sans cette ligne, la question est posée aux trois niveaux. Le niveau monte tous les 4 exemplaires achetés.
- `seulementSi` : on recommence le tirage tant que ce n'est pas vrai.
- `variante` : après une erreur, la question de rattrapage est du même type (`id`) et de la même variante.
- `methode` : des phrases, des méthodes de `methodes.json`, ou des cas :
  `{ "cas": [ { "si": "a > 10", "etapes": ["…"] }, { "etapes": ["…"] } ] }`.

- une équation se résout avec **la méthode des flèches** des leçons (terme à supprimer entouré avec son signe entre `[[ ]]`, même opération sur les
  deux membres, écrite de chaque côté) : `{ "fleches": { "eq": ["3x [[+7]] = 22", "[[3]]x = 15", "x = 5"], "ops": ["−7", "÷3"] } }`.
  Le dessin est fait par `src/engine/fleches.ts`. Une opération vide disparaît avec la ligne qui la suit. La validation refuse « des deux côtés ».

Pour que l'élève ne revoie pas toujours la même question, chaque thème a **au moins 4 types de questions par niveau** (la validation le vérifie),
et le jeu évite les deux derniers types posés sur ce thème, sauf pour un rattrapage (`ECART` dans `src/engine/questions.ts`). Les 12 derniers
énoncés d'un thème sont aussi évités. Dans le défi du jour et le brevet, chaque objet passe une fois avant de revenir.

La validation tire 300 fois chaque question à chaque niveau. `npm run exemples -- 4e-fractions` écrit des questions d’un thème avec leur correction, à relire.

## Personnaliser le bureau

Dans `personnalisation.json`, un modèle sans `si` est offert dès le départ. Avec `si`, il se gagne ; `condition` dit la même chose en français :

```json
{ "id": "arc-en-ciel", "nom": "Arc-en-ciel", "si": "meilleure_serie >= 10", "condition": "10 bonnes réponses d'affilée" }
```

Une pièce s'ouvre quand l'élève arrive dans sa classe. La nuit s'affiche quand l'appareil est en mode sombre, ou quand l'élève la choisit.
Un nouveau modèle se dessine dans `atelier/perso.py`, sous le même nom (voir plus bas).

Un tableau ou un clavier se dessine dans `atelier/pupitre.py`. Ses `couleurs` sont celles de l'écriture ; `fond`, `socle`, `chiffre` et
`signe` reprennent celles de l'image (affichées par `rendre.py pupitre`). Un test refuse un texte trop peu lisible.

**Souvenirs.** Pour chaque classe réussie, l'élève garde un objet de son choix, en plus petit et sans points. Rien à remplir : la liste vient des améliorations.

## Refaire ses erreurs

Chaque erreur s'ajoute au post-it collé au bureau (un seul par type de question, `erreursGardees` au plus). L'élève refait une question du même
type, au même niveau ; juste, elle disparaît. Le post-it commence par l'erreur la plus ancienne, la liste « À revoir » permet de choisir.
Cela ne rapporte pas de points, pour que personne n'ait intérêt à se tromper exprès ; la bonne réponse compte dans le bulletin.

## Les formules

- calculs `+ - * / %`, comparaisons `= != < <= > >= dans`, logique `et ou non`, choix `n > 1 ? 's' : ''` ;
- listes : `[2, 3]`, `1..5`, `[x * 2 pour x dans 1..5 si x != 3]`, `l[0]` ;
- dans un texte, `{formule}` est remplacé par sa valeur : `Table de {n}`.

| Fonctions | |
|---|---|
| nombres | `premier premier_facteur facteurs pgcd racine arrondi abs min max plancher plafond` |
| listes | `somme produit taille tous un_seul trier debut apres repeter joindre chiffres` |
| écriture | `nb` (virgule), `rel` (avec son signe), `par` (négatif entre parenthèses), `terme`, `affine`, `puissance`, `rapport`, `cote`, `angle`, `s` (pluriel), `majuscule` |
| réponses attendues | un nombre, ou `frac(n, d)`, `terme_en_x(a)`, `developpee(a, b)`, `factorisee(k, a, b)`, `facteurs_premiers(n)`, `en_puissance(b, e)`, `scientifique(m, e)` |
| hasard (tirages) | `entier(a, b)`, `tirer(liste)`, `melanger(liste)` |

Dans un tirage, `niveau` vaut 0, 1 ou 2. Les conditions des succès utilisent les noms rendus par `faits()` (`src/engine/partie.ts`).
Un nom inconnu est signalé par `npm run validate`.

## Les images

Toutes les images sont modélisées et photographiées en 3D par les programmes Python de `atelier/`, avec Blender.
Aucune ne vient d'ailleurs : pas de licence à citer.

```bash
python3.13 -m venv atelier/env && atelier/env/bin/pip install -r atelier/requirements.txt    # une seule fois
cd atelier
env/bin/python rendre.py icones 6e-angles          # l'image de la boutique
env/bin/python rendre.py couches 6e:6e-angles      # le même objet, posé sur le bureau
env/bin/python rendre.py decors 6e                 # la pièce vide
env/bin/python rendre.py bureaux 6e:noyer          # un autre plateau
env/bin/python rendre.py couches 6e:crayon-or      # un crayon ou un cahier, dans cette pièce
env/bin/python rendre.py couches 6e:tableau-vert   # un tableau, accroché au mur de cette pièce
env/bin/python rendre.py pupitre tableau-vert      # le même, en grand ; pour un clavier : clavier-bois-socle, -chiffre, -signe
env/bin/python rendre.py icones tableau-vert       # son image dans le panneau de choix
env/bin/python rendre.py vignettes                 # à la fin : images du choix de classe
NUIT=1 env/bin/python rendre.py couches 6e:6e-angles   # NUIT=1 : la même image, la nuit (faire d'abord celle du jour)
```

| Fichier | Contenu |
|---|---|
| `objets.py` | un petit programme par objet, au nom de son `id`, puis les objets des boutons (coffre, calendrier…) |
| `decors.py` | les quatre pièces, le cahier, `PLACES` : où se pose chaque objet, `TABLEAU` : où est accroché le tableau |
| `perso.py` | les crayons, cahiers et plateaux à choisir |
| `pupitre.py` | les tableaux et les claviers à choisir, les dessins à la craie de chaque classe |
| `outils.py` | formes de base, couleurs, lumière |
| `rendre.py` | les prises de vue ; `ESSAIS=16` donne un aperçu rapide |

Pour **un nouvel objet** : l'ajouter dans `ameliorations.json` et `questions/`, le dessiner dans `objets.py`, lui donner une place
dans `decors.py`, puis lancer `icones`, `couches` et `vignettes`, de jour et de nuit. `npm run validate` signale une image qui manque ou qui ne sert pas.
Une image très différente de l'ancienne doit changer de nom : sinon un élève qui a déjà joué revoit l'ancienne à sa première visite.

## Commandes

Node 22.18 ou plus récent. La première fois : `npm install`.

```bash
npm run dev        # sert le site sur http://localhost:4175/click-maths.html, reconstruit à chaque rechargement
npm run validate   # vérifie le contenu
npm run build      # reconstruit ../click-maths.html
npm run check      # validation + types + tests
npm run exemples -- 4e-fractions   # des questions d’un thème, avec leur correction, à relire
```

## Le code

| Dossier | Rôle |
|---|---|
| `src/schemas/` | la forme des données (Zod) |
| `src/content/` | chargement et vérification croisée |
| `src/engine/` | les règles du jeu, sans affichage |
| `src/ui/` | les écrans, `page.html` et les styles `style-*.css` (assemblés dans l'ordre donné par `construire.ts`) |
| `src/ui/scene.ts` | la pièce, les objets posés, le crayon qui écrit des calculs de la classe dans le cahier |
| `src/ui/perso.ts` | le panneau « Mon bureau » et le déplacement des objets |
| `src/ui/fete.ts` | l'objet gagné en grand, les confettis |
| `tests/` | tests (`node --test`) |

Un appareil réglé sur « moins d'animations » n'a ni confettis ni mouvements.

Sauvegarde, dans le navigateur de l'élève seulement : `clickmaths4e`. Aucun résultat n'est envoyé.
