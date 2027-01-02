# La ronde (4e et 3e)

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

## Le marché (second mode)

La courbe n'est plus un trajet mais une règle : l'élève trace un tarif (le prix selon la masse), puis chaque client lit son prix sur la courbe et décide.

- Cinq jours de deux situations, chacun avec sa façon de jouer : prix au kilo (proportionnalité, puis choix du prix qui rapporte le plus), livraison (fonction affine), malins (tarif en ligne brisée ; un malin coupe son panier en deux si c'est moins cher), concurrence (croisement de deux tarifs), données de la veille, puis tout ensemble. Ensuite, des marchés au hasard.
- Un client trop cher repart, et son budget reste marqué sur le papier. Indice après deux échecs, puis « Placer les clients ».
- `marche-jours.js` : situations et textes. `marche-regles.js` : ce que fait chaque client, explications, meilleur tarif. `marche-scene.js` : la place. `marche.js` : papier et déroulé. Chargé seulement si on l'ouvre. `node essais.mjs` vérifie aussi les cinq jours.

## Les menus : une page de cahier

`cahier.js` dessine le menu et la page du marché : la courbe relie les six nuits (ou les cinq jours), l'élève marche dessus, et chaque objet rapporté s'y colle. C'est la carte, la progression et la récompense sur une seule page. Images tirées des modèles du jeu : `marcheur.webp` (8 pas, repos, oui), `objets.webp`, `produits.webp`, `place-marche.webp`.

## Sur le site

Carte animée : `la-ronde` dans `ateliers-affiches.js` et `.css`. Chaque nuit et chaque jour de marché réussis rapportent 50 XP, une seule fois (`payer` dans `jeu.js`).

## Disposition

En colonnes sur ordinateur (le couloir est à la même hauteur que la règle du papier). Téléphone ou tablette debout : le lieu en haut sur toute la largeur, le papier dessous, et le couloir est couché, avec ses mètres écrits au sol (`cadrerCouche` dans `scene.js`, `graduer` dans `jeu.js`). Téléphone couché : consigne, lieu et boutons à gauche, papier sur toute la hauteur à droite. Ne jamais partager la largeur d'un téléphone debout en deux colonnes.

Debout, le partage de l'écran glisse (`glisser`) : grand papier quand on trace, grande scène quand on regarde. Tant que rien n'est tracé, un crayon montre le geste et le bouton dit « Trace ta courbe » (`montrerGeste`, `vide`) : ne jamais laisser un bouton gris sans explication.

Difficulté : chaque passage doit rester faisable avec au moins 0,5 s de décalage (0,8 s le plus souvent). Une menace n'est jamais cachée sans se dessiner au passage (`observe`).

Clarté (demandée par Nicolas le 02/01/2027) : les règles sont des phrases courtes, une par ligne (`p` est une liste), et chacune est aussi écrite sur le papier, à l'endroit où elle compte. Après un essai raté, `fautes()` donne toutes les règles manquées ; elles restent en orange jusqu'à ce que l'élève retouche l'endroit. L'indice s'ouvre dès le premier raté. Le bouton « ? » remontre les explications du début sans effacer la courbe.
