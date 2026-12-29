# Mini-golf

Atelier de 6e, 4e et 3e : trois parcours de neuf trous. L'élève règle lui-même son coup (longueur, angle, trou fantôme), puis frappe. La balle suit exactement ce qu'il a réglé.

- `jeu/trous.js` : les 27 trous (énoncé, indice, erreurs reconnues, rédaction). Les mesures sont tirées au hasard à chaque partie.
- `jeu/physique.js` : le chemin exact de la balle. `jeu/scene.js` : le décor 3D. `jeu/jeu.js` : le déroulement. `jeu/etat.js` : étoiles, XP et parcours du jour.
- `atelier/modeles.mjs` assemble les modèles, `photos.cjs` et `affiche.cjs` refont les images.

Vérifier les énoncés (400 tirages par trou) : `node tests/verif.mjs 400`. Jouer les trous dans un navigateur, site servi sur le port 8123 : `node tests/partie.mjs 6e pc` (ou `4e tel 5 7`).

Étoiles : trois du premier coup, deux après un calcul repris, une si l'on finit au putter.
