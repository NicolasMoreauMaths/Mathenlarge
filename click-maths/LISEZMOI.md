# Click'Maths

Jeu de clics et de calcul mental (6e, 5e, 4e, 3e). L'élève écrit dans son cahier pour gagner des points, puis achète des
objets en répondant à des questions de maths. Chaque objet gagné se pose sur son bureau.

**Le jeu publié est `../click-maths.html`, avec les images de `images/`.** La page est construite à partir de ce dossier et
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
| `reponses.json` | unités acceptées, touches affichées sous le champ de réponse |
| `competences.json`, `succes.json`, `bulletin.json` | compétences, succès et leur condition, appréciations et mentions |
| `textes.json` | tous les textes de l'interface, rangés par écran |
| `images.json` | les petites images qui remplacent les emojis des textes (⭐ devient `images/objets/etoile.webp`) |
| `sons.json` | les notes jouées par le jeu |
| `listes.json` | listes utilisables dans tous les tirages |
| `scenes.json` | place des objets sur les images : **écrit par l'atelier 3D**, ne pas le modifier |

La forme exacte de chaque fichier est décrite et commentée dans `src/schemas/`.

**Ne jamais changer une `place`, ni supprimer un élément** (objets, compétences, succès) : les sauvegardes des élèves
sont rangées dans cet ordre. Un nouvel élément prend la place suivante. On peut changer librement les noms et les textes.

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

La validation tire 300 fois chaque question à chaque niveau. `npm run exemples -- 4e-fractions` écrit des questions d’un thème avec leur correction, à relire.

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
env/bin/python rendre.py vignettes                 # à la fin : images du choix de classe
```

| Fichier | Contenu |
|---|---|
| `objets.py` | un petit programme par objet, au nom de son `id`, puis les objets des boutons (coffre, calendrier…) |
| `decors.py` | les quatre pièces, le cahier, et `PLACES` : où se pose chaque objet |
| `outils.py` | formes de base, couleurs, lumière |
| `rendre.py` | les prises de vue ; `ESSAIS=16` donne un aperçu rapide |

Pour **un nouvel objet** : l'ajouter dans `ameliorations.json` et `questions/`, le dessiner dans `objets.py`, lui donner une place
dans `decors.py`, puis lancer `icones`, `couches` et `vignettes`. `npm run validate` signale une image qui manque ou qui ne sert pas.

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
| `src/ui/fete.ts` | l'objet gagné en grand, les confettis |
| `tests/` | tests (`node --test`) |

Un appareil réglé sur « moins d'animations » n'a ni confettis ni mouvements.

Sauvegarde, dans le navigateur de l'élève seulement : `clickmaths4e`. Aucun résultat n'est envoyé.
