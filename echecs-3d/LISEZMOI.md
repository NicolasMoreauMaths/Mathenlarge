# Vue 3D de l'atelier Échecs

La 3D **affiche** la partie, la leçon ou le puzzle de `jeu_echecs.html`. Elle ne connaît aucune règle du jeu.

- `pont.js`, `pont.css` : les boutons « À plat / 3D » et le lien avec la page. Chaque écran (partie, leçon, puzzle) a sa « source » : ce qu'il montre, et la fonction de la page qui reçoit chaque geste.
- `vue3d.js` : la vue 3D (three.js compris), construite depuis `src/`. Téléchargée seulement si l'élève choisit la 3D.
- `modeles/`, `images/` : pièces, plateau et matières. `*-g` pour ordinateur, `*-p` pour téléphone.
- `licences.txt` : auteurs et licences des modèles.

Choix retenus dans le navigateur : `echecs-vue` (parties), `echecs-vue-ecole`, `echecs-vue-puzzle` (à plat au départ), `echecs-pieces` (marbre au départ).

## Construire
`npm install`, puis `npm run build`.

## Refaire les pièces
Dans l'ordre : `atelier/alleger.mjs`, `atelier/pieces.py` (Blender), `atelier/images.mjs`. L'usage est en tête de chaque fichier.

## Refaire les médailles
`atelier/formes.mjs`, puis `atelier/medailles.py` (Blender et scipy), puis `atelier/planche.mjs`, qui écrit `deco/echecs-medailles.webp` dans l'ordre de `MEDAILLES` (`jeu_echecs.html`).

## Vérifier
Servir la racine du dépôt sur le port 4190, puis `node tests/robot.cjs <scénario> [option]` :
- parties : special, mat, pat, alerte, deux, vue, rotation, noirs, tel, calme, sansgl ;
- `entiere 1` : partie entière au hasard (le nombre change la partie, `1m` change aussi de vue en route, `DUREE=290` laisse le temps de finir) ;
- `ecole 0-4` : tous les défis des chemins 1 à 5, `faute`, `puzzles 10` ;
- `leger` : poids à plat, hors connexion, sauvegardes.

`PLAT=1` devant la commande joue la même chose à plat. `node tests/enligne.cjs` : partie en ligne à deux, base imitée.
