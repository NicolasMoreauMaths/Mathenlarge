# Mini-golf

Atelier de collège : quatre parcours (6e le jardin, 5e la neige, 4e la plage, 3e la nuit) de neuf trous. L'élève règle lui-même son coup (longueur, angle, trou fantôme), en reculant le club sur une jauge graduée, puis frappe au bon moment : des animaux et des barrières traversent la piste. Le calcul dit où et combien, l'œil dit quand. Un réglage faux, même d'un dixième, laisse la balle au bord du trou.

- `jeu/trous.js` : les 36 trous (énoncé, indice, erreurs reconnues, rédaction). Les mesures sont tirées au hasard à chaque partie.
- `jeu/physique.js` : le chemin exact de la balle. `jeu/scene.js` : le décor 3D. `jeu/jeu.js` : le déroulement. `jeu/regle.js` : la jauge du club. `jeu/effets.js` : poussière, éclats, traînée. `jeu/etat.js` : étoiles, XP et parcours du jour.
- `atelier/modeles.mjs` assemble les modèles, `atelier/neige.mjs` ceux de la 5e (et monte le chalet), `atelier/animaux.mjs` les animaux, `photos.cjs` et `affiche.cjs` refont les images.

Vérifier les énoncés (400 tirages par trou) : `node tests/verif.mjs 400`. Jouer les trous dans un navigateur, site servi sur le port 8123 : `node tests/partie.mjs 6e pc` (ou `4e tel 5 7`).

Étoiles : trois si le réglage est juste tout de suite (une balle arrêtée par un obstacle est permise), deux après un calcul repris, une au putter ou après plus de deux réglages faux.
