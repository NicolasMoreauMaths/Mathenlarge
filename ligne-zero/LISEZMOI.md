# La ligne zéro

Thème de `5eme_ch6_exercice1.html` (droite graduée), `5eme_ch6_exercice3.html` (comparer) et `5eme_ch6_exercice2.html` (plan), 5ème, nombres relatifs partie 1.

Le lien avec la notion : une ligne de tram est une droite graduée, avec la gare centrale à 0. Les arrêts négatifs sont à gauche, les positifs à droite.
**Le nombre trouvé est l'endroit où le tram s'arrête.** La distance à la gare est la valeur absolue, l'arrêt opposé est de l'autre côté.
Dans le plan, deux lignes se croisent en O : le tram avance d'abord à l'horizontale (abscisse), puis à la verticale (ordonnée).

- `ligne.js`, `ligne.css` : communs aux trois fiches. Boutons, indices, mémoire : `../station-polaire/station.js`.
- `rue.webp` se répète ; `plan.webp` va exactement de −5,5 à 5,5.
- Visuels masqués : il ne reste que les exercices.

## Changer une question

Changer aussi, sur la question : `data-arrets` (les nombres, dans l'ordre des arrêts ; dans le plan `x,y`), `data-noms` (les lettres) et, pour une fraction, `data-mots` (séparés par `|`).
`data-pas` : valeur d'une graduation écrite (1, 5 ou 10). `data-sub` : nombre de petits intervalles entre deux graduations écrites. `data-boucle="1"` : relie les points.

## Refaire les images

`atelier/rendu.py` (Blender en module Python), puis passage en WebP.

## Sources

Scènes composées pour Mathenlarge avec les kits City Kit Suburban, City Kit Roads et Train Kit de Kenney (kenney.nl), licence CC0.
