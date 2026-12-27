# Le skatepark miniature

Thème des trois feuilles d'exercices du chapitre « Périmètres, aires et volumes » (4ème) :
`4eme_ch21_exercice1.html` à `4eme_ch21_exercice3.html`. Le skatepark est posé sur un bureau : tout est en vrais centimètres.

| Fiche | Une question réussie… |
|---|---|
| n°1, périmètres | le skateur roule sur le contour de la figure, et son compteur s'arrête sur le résultat (`tour.js`) |
| n°2, aires | l'élève gagne autant de peinture que l'aire trouvée, pour peindre librement un mur de 27 cm sur 15 cm (`peinture.js`) |
| n°3, volumes | le solide devient un module, à sa taille réelle ; l'élève les range dans l'ordre qu'il veut et lance le skateur (`parcours.js`) |

- `skatepark.js` : ce qui est commun (boutons, indices, corrections, mémoire, bilan, panneau). Le mode d'emploi est en haut du fichier.
- `skatepark.css` : la mise en page.

## Petit écran (moins de 861 px)

- Fiche n°1 : la page monte montrer la figure, puis redescend seule à la question, sauf si l'élève fait défiler lui-même.
- Fiches n°2 et n°3 : la fiche ne défile jamais. Le mur ou le parcours s'ouvre par-dessus, avec le bouton placé au-dessus de la
  calculatrice. Le parcours s'ouvre aussi tout seul après une réussite, et se referme à la fin du passage.

## Changer une question

- Fiche n°1 : la figure est dessinée dans la page, par-dessus une image. Si une mesure change, changer l'étiquette, le tracé et
  `data-l` dans `<g class="trace">`, les phrases `data-mot`, et refaire l'image (`atelier/scene.py`).
- Fiche n°2 : `data-aire` sur la question = les cm² de peinture gagnés (0 pour un total déjà gagné en deux parties). La phrase de
  fin annonce le total de la fiche : 405,49 cm².
- Fiche n°3 : les solides sont décrits dans `MODULES`, en haut de `parcours.js`. Une question en choisit un avec `data-module` et `data-etat`.

## Refaire les images (dossier `atelier/`, non publié)

`atelier/scene.py`, avec Blender en module Python. La commande est en haut du fichier.

## Sources

Scènes modélisées pour Mathenlarge. Skateurs et modules : Mini Skate ; lampe, plante, radio, enceinte : Furniture Kit, de Kenney
(kenney.nl, téléchargés sur opengameart.org), licence CC0 (domaine public).
