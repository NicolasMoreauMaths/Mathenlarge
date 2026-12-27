# Le planétaire et l'horloge (calcul littéral, 3ème)

Thème des feuilles `3eme_ch25_exercice1.html` (le planétaire) et `3eme_ch25_exercice2.html` (l'horloge).

- L'élève travaille dans son cahier : indice, correction, puis « J'ai réussi » ou « À revoir ». La page ne défile jamais toute seule.
- Un exercice = une planète (fiche 1) ou un organe de l'horloge (fiche 2), posé en quatre pièces au fil des questions réussies. La machine ne bouge que quelques secondes après un exercice réussi, ou si l'élève appuie sur le bouton.
- Sur ordinateur, la machine reste à gauche ; sur téléphone, elle est au-dessus de chaque consigne. À la fin, des étiquettes nomment les planètes ou les pièces.
- « Masquer les visuels » enlève tout le décor. Sans 3D sur l'appareil, la fiche fonctionne de la même façon, sans la machine.

## « Vérifier »

`data-verif="7*x+2*x"` sur une question : l'élève choisit un nombre, la page donne la valeur de l'expression **de départ**, il calcule sa réponse avec ce nombre et compare. **À corriger si l'expression de la question change.** Ne pas en mettre si cette valeur donne la réponse d'une question.

## Les fichiers

- `fiche.js` : la feuille (progression, indices, vérification). Ses réglages sont en bas de chaque page.
- `atelier.js` : la 3D commune ; `planetaire.js` et `horloge.js` : les deux machines ; `etiquettes.js` : les noms à la fin ; `continents.js` : la carte de la Terre.
- three.js est celui de `face-b/lib/` : ne pas le déplacer.

three.js : licence MIT. Contours des continents : Natural Earth (domaine public). Polices Marcellus et Figtree : SIL Open Font License. Les machines sont dessinées dans le code, sans modèle extérieur.
