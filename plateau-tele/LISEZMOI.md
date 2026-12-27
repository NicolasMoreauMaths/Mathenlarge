# Le plateau télé

Thème des trois feuilles d'exercices du chapitre « Probabilités » (4ème) : `4eme_ch16_exercice1.html` à `4eme_ch16_exercice3.html`.
Un plateau de jeu télévisé des années 70, en simple habillage.

Choix de Nicolas : la fiche se fait dans le cahier (indice, correction, « J'ai réussi » ou « À revoir »), comme à l'origine. À côté de
chaque énoncé, une petite scène 3D permet de faire des essais, si l'élève en a envie. L'habillage reste petit : les exercices d'abord.

- `plateau.js` : la fiche, les essais (`ESSAIS`, en haut du fichier) et les tableaux à remplir de la fiche n°3.
- `plateau.css` : la mise en page et l'impression.
- `essais.js` : les scènes 3D, avec three.js 0.170 dedans. **Fichier construit** : modifier `atelier/essais.js`, puis le reconstruire.
- `hero.webp` : la bannière. Source Blender : `atelier/scene.py` (elle utilise `aire-de-jeux/atelier/outils.py` et des modèles CC0 de Poly Haven).

## Changer un exercice

- Le tirage suit les quantités de l'énoncé. Si un énoncé change (4 billes rouges, 200 billets…), changer aussi la liste en haut de `plateau.js`.
- La roue de la fiche n°2 est dessinée avec les vraies probabilités (`p:[.5,.2,.3]`).
- La fiche reste complète sur un appareil sans 3D : la scène se cache toute seule.
- Avec le réglage « réduire les animations », le résultat s'affiche directement.

## Reconstruire les scènes

Le moteur 3D (chargement par petites étapes, animations légères pour les téléphones) est commun aux probabilités et aux fractions : `theme-commun/atelier/moteur3d.js`. S'il change, reconstruire les deux.

Installer three.js et esbuild dans un dossier à part (`npm i three@0.170.0 esbuild`), puis, depuis la racine du site :

    NODE_PATH=…/node_modules …/node_modules/.bin/esbuild plateau-tele/atelier/essais.js --bundle --minify --format=iife --outfile=plateau-tele/essais.js
