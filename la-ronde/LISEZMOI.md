# La ronde (essai, 4e et 3e)

Hors du site. L'élève trace sa courbe distance-temps, et le personnage suit exactement ce tracé, la nuit, au collège.

- Dans le couloir et sur le mur, la scène et l'axe des distances sont à la même hauteur à l'écran : un fil relie chaque personnage à son point. Ailleurs, une carte vue de dessus, avec les mètres écrits le long du chemin.
- Un menu, puis un entraînement de six étapes sans gardien (monter, rester, revenir, tomber, réparer), que l'on peut passer et revoir par « Comment jouer ».
- Au premier passage d'une nuit, on montre dans le décor ce qui est nouveau (`visite` dans `nuits.js`).
- Six nuits de trois passages, chacune avec son lieu, ce qui la surveille et sa façon de jouer : le couloir (gardien), la cour (drone au-dessus d'un chemin qui tourne), le mur (la distance devient une hauteur, projecteur, rebords), la cantine (robots, rendez-vous, chariot), la rue (suivre quelqu'un, puis être poursuivi), la dernière nuit (lasers, caméra qui tourne). Chaque nuit rapporte un objet sur l'étagère.
- Les taches rouges du papier sont calculées point par point avec la règle du jeu (`pris` dans `regles.js`) : ce que l'on voit est exactement ce qui compte. En `observe`, elles ne sont pas dessinées : l'élève regarde et note.
- Après les six nuits : des nuits au hasard, toujours vérifiées faisables et jamais d'un seul trait.
- Les erreurs se voient : trop raide, il tombe ; grille fermée, il se cogne ; puis l'explication avec les nombres. Un indice après deux échecs, un début de trajet après quatre.
- Le tracé à main levée est calé sur le demi-carreau ; on peut déplacer un point, toucher pour en ajouter un, annuler.
- `nuits.js` : les passages et les textes. `regles.js` : règles, explications et recherche de solution. `scene.js` : les lieux. `jeu.js` : papier, déroulé, sons. `node essais.mjs` vérifie que chaque passage est faisable. Adresse avec `?tout` : toutes les nuits ouvertes.
