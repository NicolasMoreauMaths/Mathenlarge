# L'enquête (équations et inéquations, 3ème)

Thème de `3eme_ch11_exercice1.html` (équations), `2` (inéquations) et `3` (*x*² = *a* et mélange). Le lien avec le chapitre : *x* est l'inconnue, le nombre à identifier. Une équation donne un suspect, une inéquation toute une bande, *x*² = *a* deux, un seul ou aucun.

- **La correction s'écrit** ligne par ligne avec la méthode des flèches : le terme entouré, les deux flèches ensemble, la ligne suivante (`montre`, dans `fiche.js`).
- **Tampons** : « Identifié » ou « Résolu » sur une question réussie, « Affaire classée » sur l'exercice.
- **« Interroger »** teste la réponse de l'élève. À corriger si le calcul de la question change :
  - équation : `data-g="3*x+5" data-d="20"` (les deux membres), `data-ng` et `data-nd` (leur nom) ;
  - inéquation : en plus `data-rel="<="` et `data-lim="4"` (le nombre limite), et `data-lettre="n"` si l'inconnue n'est pas *x*. Trois nombres sont testés, dans l'inéquation et d'après la réponse de l'élève ;
  - équation avec un carré : en plus `data-sols="-7|7"` (vide s'il n'y a pas de solution).
- Pas d'« Interroger » quand x est une longueur et que l'équation a aussi une solution négative : le test dirait qu'elle convient.

Fichiers : `fiche.js` (la feuille), `enquete.css`, `bureau1` à `bureau3` (images de titre, `-l` ordinateur, `-m` téléphone), `bois.webp`. Commun avec la magie : `theme-commun/`.

Objets et bois du bureau : Poly Haven (CC0). Polices Special Elite et Source Sans 3 : SIL Open Font License.
