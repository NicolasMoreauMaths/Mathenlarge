# Vue 3D de l'atelier Échecs

La 3D **affiche** la partie de `jeu_echecs.html`. Elle ne connaît aucune règle du jeu.

- `pont.js`, `pont.css` : le bouton « À plat / 3D » et le lien avec la page (render, startDrag, endDrag, onSqClick).
- `vue3d.js` : la vue 3D (three.js compris), construite depuis `src/`. Téléchargée seulement si l'élève choisit la 3D.
- `modeles/`, `images/` : pièces, plateau et matières. `*-g` pour ordinateur, `*-p` pour téléphone.
- `licences.txt` : auteurs et licences des modèles.

## Construire
`npm install`, puis `npm run build` (le jeu) ou `npm run essai` (page d'essai dans `.tmp/essai/`, à servir en local).

## Refaire les pièces
Dans l'ordre : `atelier/alleger.mjs`, `atelier/pieces.py` (Blender), `atelier/images.mjs`. L'usage est en tête de chaque fichier.

## Vérifier
Servir `.tmp/essai/` sur le port 4191, puis `node tests/robot.cjs <scénario>` :
special, mat, pat, vue, rotation, noirs, tel, calme, sansgl.
