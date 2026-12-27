# La caserne

Thème des quatre feuilles d'exercices du chapitre « Théorème de Pythagore » (4ème) :
`4eme_ch3_exercice1.html` à `4eme_ch3_exercice4.html`.

| Fiche | Décor | Une question réussie… |
|---|---|---|
| n°1, l'alerte | la caserne en coupe, un étage par exercice | un pompier descend par le mât ; à 6 sur 6, le camion part (`descente.js`) |
| n°2, l'intervention | la rue, la nuit | la figure rejoue le résultat (`intervention.js`) |
| n°3, la manœuvre | le terrain d'entraînement | l'eau avance dans le tuyau ; à la fin, la lance éteint le feu (`tuyau.js`) |
| n°4, la nuit de garde | le ciel étoilé | rien : ce sont des défis, sans correction |

- `caserne.js` : ce qui est commun aux fiches 1 à 3 (boutons, indices, mémoire, bilan). Le mode d'emploi est en haut du fichier.
- `caserne.css` : la mise en page, une partie par fiche.

## Changer, ajouter ou retirer une question

- Fiche n°1 : chaque question a son pompier, l'image `class="pom" data-q="q1-1" data-n="1"` (`data-n` : le visage, de 1 à 6).
- Fiche n°2 : si un nombre de l'énoncé change, changer aussi la figure et l'animation (`JEUX`, dans `intervention.js`).
- Fiche n°3 : rien à faire, le tuyau se recalcule tout seul.

Les figures sont à l'échelle : 200 pixels par mètre pour les murs, la maison et les échelles, 100 pour le mât.

## Refaire les images (dossier `atelier/`, non publié)

Avec Blender en module Python (`pip install bpy pillow`) : `decors.py` (décors et objets), `gens.py` (les six pompiers),
puis `convertit.py` (passage en WebP). La commande est en haut de chaque fichier.

## Sources

Scènes assemblées pour Mathenlarge. Camion, meubles, immeubles et personnages : Car Kit, Furniture Kit, City Kit et Mini Characters
de Kenney (kenney.nl, téléchargés sur opengameart.org), licence CC0 (domaine public). Le reste est fait pour Mathenlarge.
