# Le jardin partagé

Thème des deux feuilles d'exercices « Fractions » (3ème) : `3eme_ch24_exercice1.html` et `3eme_ch24_exercice2.html`.

Choix de Nicolas : la fiche se fait dans le cahier (indice, correction, « J'ai réussi » ou « À revoir »). Au-dessus de certains énoncés,
une scène 3D montre les fractions, et l'élève peut la partager en parts égales. Ce visuel est facultatif :

- « Masquer les visuels » les enlève tous, et ce choix est retenu (commun à toutes les fiches, voir `fiche-theme.js`) ;
- la page ne défile jamais toute seule, et la correction reste ouverte ;
- la scène est placée avant la consigne, pour que la consigne reste à côté des questions sur téléphone ;
- le bon partage doit sauter aux yeux : part entamée en orange, limite juste en bleu ;
- le résultat n'est montré qu'après « J'ai réussi » (les plantes poussent, le lait se verse, le tissu se découpe).

## Les fichiers

- `jardin.js` : la fiche et la liste des scènes (`SCENES`, en haut du fichier).
- `jardin.css` : la mise en page et l'impression.
- `scenes.js` : les scènes 3D, avec three.js 0.170 dedans. **Fichier construit** : modifier `atelier/scenes.js`, puis le reconstruire.
- `hero.webp`, `pousses.webp` : la bannière et les plantes de la progression. Source Blender : `atelier/scene.py`
  (elle utilise `aire-de-jeux/atelier/outils.py` ; adapter les chemins du début).
- `bois.webp`, `terre.webp`, `tissu.webp` : les textures.

## Changer un exercice

Les scènes suivent les fractions de l'énoncé. Si un énoncé change, changer aussi `SCENES` dans `jardin.js`.
La tablette (1/3 et 1/4, 24 carrés) et le tissu (5/3 m sur 3/4 m, morceaux de 1/8 m²) sont écrits dans `atelier/scenes.js`.
La fiche reste complète sur un appareil sans 3D : la scène se retire toute seule.

## Reconstruire les scènes

Le moteur 3D (chargement par petites étapes, animations légères pour les téléphones) est commun aux probabilités et aux fractions : `theme-commun/atelier/moteur3d.js`. S'il change, reconstruire les deux.

Installer three.js et esbuild dans un dossier à part (`npm i three@0.170.0 esbuild`), puis, depuis la racine du site :

    NODE_PATH=…/node_modules …/node_modules/.bin/esbuild jardin-partage/atelier/scenes.js --bundle --minify --format=iife --outfile=jardin-partage/scenes.js

## Sources (toutes CC0)

- Plantes : « Nature Crops Pack » de Quaternius (OpenGameArt).
- Bois, terre, tissu : Poly Haven (`oak_wood_planks`, `farm_soil`, `quatrefoil_jacquard_fabric`).
- three.js : licence MIT.
