# Pile poil

Exerciseur de 6e du chapitre « Fraction et partage » (relié dans `data.js`). On coupe un gâteau d'un point de crème à un autre pour que chaque client reçoive exactement sa part. Seule l'aire reçue compte : toutes les coupes justes sont acceptées, pas seulement celle prévue.

Six étapes de cinq gâteaux (parts égales, fraction du gâteau, tarte, tablette, cerises, banquet), toutes ouvertes, et le coup de feu (45 secondes de baguettes).

- `jeu/coupe.js` : la géométrie (couper, retrouver les parts, distribuer).
- `jeu/commandes.js` : les six étapes, avec leurs nombres, leur indice et leur explication. L'ordre de `COMMANDES` est l'ordre de l'accueil.
- `jeu/scene.js` : la 3D. `jeu/jeu.js` : le déroulement et les écrans.

Tests (serveur local sur le port 8123, à la racine du site) :
- `node tests/commandes.mjs 150` : chaque commande se réussit, et couper au hasard n'est pas rentable.
- `node tests/jouer.mjs 390 844 fractions faux` : une étape entière avec de vrais gestes, une erreur comprise (`feu` pour le coup de feu).
