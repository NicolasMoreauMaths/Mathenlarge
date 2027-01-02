# La ligne zéro

Thème de `5eme_ch6_exercice1.html` (droite graduée), `5eme_ch6_exercice3.html` (comparer) et `5eme_ch6_exercice2.html` (plan), 5ème, nombres relatifs partie 1.

Le lien avec la notion : une ligne de tram est une droite graduée, avec la gare centrale à 0. Les arrêts négatifs sont à gauche, les positifs à droite.
**Le nombre trouvé est l'endroit où le tram s'arrête.** La distance à la gare est la valeur absolue, l'arrêt opposé est de l'autre côté.
Dans le plan, le tram fait le même geste que l'élève avec ses pointillés : pour lire, il part du point et va jusqu'à chaque axe ; pour placer, il part du nombre de l'axe.

- `ligne.js`, `ligne.css` : communs aux trois fiches. Boutons, indices, mémoire : `../station-polaire/station.js`.
- `rue.webp` se répète ; `plan.webp` va exactement de −5,5 à 5,5.
- **Une seule droite.** La ligne de tram est la droite graduée de l'exercice. Elle reste en haut et se transforme quand l'élève arrive à l'exercice suivant. Le plan de la ville est le repère : à côté des exercices sur grand écran, dans l'exercice sur téléphone.
- Visuels masqués, ou sur le papier : la figure ordinaire (`.fig`) revient dans l'énoncé.

## Changer un exercice

Sur la carte de l'exercice : `data-droite="début fin grandes petites"` (les deux bouts, l'écart entre deux nombres écrits, l'écart entre deux graduations) ou `data-plan="n petites"` (de −n à n).
`data-points="A:-3 B:2"` (dans le plan `A:3,2`) : les points déjà placés dans l'énoncé. `data-ecrits="-1 0 1"` : les seuls nombres écrits. Changer aussi la figure ordinaire.
Chaque nombre trouvé doit tomber sur une graduation.

Sur la question : `data-arrets` (les nombres, dans l'ordre des arrêts ; dans le plan `x,y`), `data-noms` (les lettres) et, pour une fraction, `data-mots` (séparés par `|`). `data-boucle="1"` : relie les points.
Dans le plan, `data-geste` : `lire` (du point vers les axes) ou `placer` (des axes vers le point). Sans lui, le tram part de O et suit les rues, pour un trajet.

## Refaire les images

`atelier/rendu.py` (Blender en module Python), puis passage en WebP.

## Sources

Scènes composées pour Mathenlarge avec les kits City Kit Suburban, City Kit Roads et Train Kit de Kenney (kenney.nl), licence CC0.
