# Mini-golf

Atelier de collège : quatre parcours (6e le jardin, 5e la neige, 4e la plage, 3e la nuit) de neuf trous, puis un trou final. L'élève règle lui-même son coup (longueur, angle, trou fantôme), en reculant le club sur une jauge graduée, puis frappe au bon moment : des animaux et des barrières traversent la piste. Le calcul dit où et combien, l'œil dit quand. Un réglage faux, même d'un dixième, laisse la balle au bord du trou.

- `jeu/trous.js` : les 36 trous (énoncé, indice, erreurs reconnues, rédaction). Les mesures sont tirées au hasard à chaque partie.
- `jeu/physique.js` : le chemin exact de la balle. `jeu/scene.js` : le décor 3D. `jeu/jeu.js` : le déroulement. `jeu/regle.js` : la jauge du club. `jeu/effets.js` : poussière, éclats, traînée. `jeu/etat.js` : étoiles, XP et parcours du jour.
- Trou final (`FINALS` dans `jeu/trous.js`) : trois coups, trois notions ; une machine géante (moulin, catapulte, canon, grand huit) emporte la balle d'une piste à l'autre. Il compte pour 3 étoiles, à part du « Sans faute » et du parcours du jour, qui restent sur neuf trous.
- `jeu/golfeur.js` : le personnage (élan, joie, déception). `jeu/vestiaire.js` : golfeurs, balles, traînées, drapeaux et ce qui les débloque (étoiles ou succès, jamais le hasard). Les succès sont dans `jeu/etat.js` (`HAUTS`).
- `atelier/bonus.mjs` assemble golfeurs, balles, drapeaux et machines ; `atelier/vignettes.cjs` refait les images du vestiaire.
- `atelier/modeles.mjs` assemble les modèles, `atelier/neige.mjs` ceux de la 5e (et monte le chalet), `atelier/animaux.mjs` les animaux, `photos.cjs` et `affiche.cjs` refont les images.

Vérifier les énoncés (400 tirages par trou) : `node tests/verif.mjs 400`. Jouer les trous dans un navigateur, site servi sur le port 8123 : `node tests/partie.mjs 6e pc` (ou `4e tel 5 7`).

Étoiles : trois si le réglage est juste tout de suite (une balle arrêtée par un obstacle est permise), deux après un calcul repris, une au putter ou après plus de deux réglages faux.

Trous finals : `node tests/finals.mjs 300` (énoncés) et `node tests/partie-finale.mjs 6e pc` (dans le navigateur).

Trou d'essai « duel » (`duel.html`, pas publié) : règles dans `jeu/duel-regles.js`, scène dans `jeu/duel-scene.js`, déroulement dans `jeu/duel.js`. `node tests/duel.mjs 400` vérifie les tirages et compare un joueur qui calcule et un joueur qui devine. Le tremplin vient du Platformer Kit de Kenney (CC0), assemblé par `atelier/duel.mjs`.
