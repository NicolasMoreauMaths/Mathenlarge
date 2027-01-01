# La ronde (essai, 4e et 3e)

Hors du site. L'élève trace sa courbe distance-temps, et le personnage suit exactement ce tracé, la nuit, au collège.

- Le couloir et l'axe des distances sont à la même hauteur à l'écran : un fil relie chaque personnage à son point.
- Un menu, puis un entraînement de six étapes sans gardien (monter, rester, revenir, tomber, réparer), que l'on peut passer et revoir par « Comment jouer ».
- Au premier passage d'une nuit, on montre dans le décor ce qui est nouveau (`visite` dans `nuits.js`).
- Six nuits de trois passages, une seule nouveauté par nuit : palier et croisement (couloir), vitesse limitée (CDI), une seule droite (gymnase), rendez-vous (cantine), relever une ronde que l'on voit (labo), tout ensemble (dernière nuit). Chaque nuit rapporte un objet sur l'étagère.
- Après les six nuits : des nuits au hasard, toujours vérifiées faisables et jamais d'un seul trait.
- Les erreurs se voient : trop raide, il tombe ; grille fermée, il se cogne ; puis l'explication avec les nombres. Un indice après deux échecs, un début de trajet après quatre.
- Le tracé à main levée est calé sur le demi-carreau ; on peut déplacer un point, toucher pour en ajouter un, annuler.
- `nuits.js` : les passages et les textes. `regles.js` : règles, explications et recherche de solution. `scene.js` : les lieux. `jeu.js` : papier, déroulé, sons. `node essais.mjs` vérifie que chaque passage est faisable. Adresse avec `?tout` : toutes les nuits ouvertes.
