# Pile poil

On coupe un gâteau d'un point de crème à un autre pour que chaque client reçoive exactement sa part. Seule l'aire reçue compte : toutes les coupes justes sont acceptées, pas seulement celle prévue.

- `jeu/coupe.js` : la géométrie (couper, retrouver les parts, distribuer). `jeu/commandes.js` : les 18 sortes de commandes, leur classe, indice et explication. Rien d'affiché dans ces deux fichiers.
- `jeu/progres.js` : la sauvegarde, le programme d'un service, la vitrine, l'XP. `jeu/duel.js` : « Je coupe, tu choisis ».
- `jeu/scene.js` : la 3D. `jeu/jeu.js` : les parties et les écrans.

Ajouter une commande : une entrée dans `COMMANDES` avec une solution (`sol`) ; elle entre toute seule dans les services de sa classe et des classes au-dessus.

Tests (serveur local sur le port 8123, à la racine du site) :
- `node tests/commandes.mjs 150` : chaque commande se réussit, et couper au hasard n'est pas rentable.
- `node tests/jouer.mjs 390 844 5 6 faux` : un service entier avec de vrais gestes (5e, service 6, avec une erreur).
- `node tests/duel.mjs 1280 720 2` : l'accueil, la vitrine et un duel entier.
