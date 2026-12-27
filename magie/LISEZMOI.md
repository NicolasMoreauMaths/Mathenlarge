# Le tour de magie (calcul littéral, 3ème)

Thème de `3eme_ch25_exercice1.html` et `3eme_ch25_exercice2.html`. Le lien avec le chapitre : *x* est le nombre caché derrière une carte, et le magicien trouve le résultat sans le connaître.

- **Les corrections apparaissent avec un sort**, un par exercice : `cartes`, `etoiles`, `fumee`, `foulard`, `baguette`, `cercle` (liste `sorts` en bas de chaque page).
- **Un exercice terminé peut disparaître** : le bouton arrive quand toutes les questions sont marquées « J'ai réussi » ou « À revoir ». Il ne reste que le titre, et l'exercice suivant vient aussitôt en haut de l'écran (`replie`, dans `fiche.js`). « Faire réapparaître » le rouvre. Le choix est retenu.
- **« Tirer une carte pour vérifier »** : `data-verif="7*x+2*x"` sur une question. La page donne la valeur de l'expression **de départ** ; l'élève calcule sa réponse avec ce nombre et compare. À corriger si l'expression de la question change.
- Sans animation (réglage de l'appareil, ou « Masquer les visuels ») : tout s'affiche tout de suite.

Fichiers : `fiche.js` (la feuille), `sorts.js` (les effets), `magie.css`, `img/` (la scène et les particules). Commun avec l'enquête : `theme-commun/`.

Particules : Kenney (CC0). Satin et bois : Poly Haven (CC0). Polices Abril Fatface et Karla : SIL Open Font License. La scène est une image calculée en 3D pour le site.
