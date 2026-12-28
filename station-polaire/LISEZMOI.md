# La station polaire

Thème des quatre feuilles d'exercices du chapitre « Nombres relatifs » (4ème) :
`4eme_ch4_exercice1.html` à `4eme_ch4_exercice4.html`.

| Fiche | Décor | Une question réussie… |
|---|---|---|
| n°1, le bilan | la station et son thermomètre | le résultat devient la température : la météo change dans la scène (en haut, elle défile avec la page) et toute la page refroidit ou se réchauffe autour du thermomètre, toujours visible (`meteo.js`) |
| n°2, multiplier et diviser | le ciel au-dessus de la station | chaque « − » fait tourner le ciel d'un demi-tour : jour = positif, nuit = négatif ; la scène défile avec la page, le petit cadran reste visible et toute la page passe du jour à la nuit (`ciel.js`) |
| n°3, les décimaux | le microscope du laboratoire | un flocon tiré au hasard pousse sur la lame ; à la fin, la collection s'enregistre en image (`flocons.js`) |
| n°4, priorités et problèmes | la plongée sous la banquise | la mer s'éclaire ; un exercice entier réussi ajoute un manchot à l'escorte ; sur téléphone, le sous-marin reste en haut et une bande garde l'altitude et l'escorte visibles (`plongee.js`) |

- `station.js` : ce qui est commun (boutons, indices, corrections, mémoire, bilan). Le mode d'emploi est en haut du fichier.
- `station.css` : la mise en page, une partie par fiche.

## Changer une question

- Fiche n°1 : si le résultat change, changer aussi `data-t` sur la question (entre −12 et +10, les limites du thermomètre).
- Fiche n°2 : `data-moins` est le nombre de « − » du calcul. Au-delà de 4, le ciel ne tourne qu'une ou deux fois.
- Fiches n°3 et n°4 : rien à faire. Pour une question en plus dans la fiche n°3, agrandir l'image `#collection` (5 flocons par ligne).
- Les phrases de fin (« quinze calculs », « treize questions ») sont dans le script de chaque fiche.

Un indice placé sous la consigne vaut pour tout l'exercice ; placé dans une question, il ne vaut que pour elle.

## Refaire les images (dossier `atelier/`, non publié)

Avec Blender en module Python (`pip install bpy pillow`) : `scene.py` (la station : froid, doux, nuit) et `objets.py`
(sous-marin, manchot nageur, fond marin). `givre.py` dessine le givre des coins de l'écran. La commande est en haut de chaque fichier. Les images sont ensuite passées en WebP (qualité 86).

## Sources

Scènes modélisées pour Mathenlarge. Personnage, bonhomme de neige et conteneurs : Mini Characters, Holiday Kit et Watercraft Kit
de Kenney (kenney.nl, téléchargés sur opengameart.org), licence CC0 (domaine public).

## Après une modification de `station.css` ou d'un script

Augmenter le numéro `?v=` de ces fichiers dans les quatre fiches. Sinon, pendant dix minutes, un téléphone qui avait déjà
ouvert une fiche peut afficher la nouvelle page avec l'ancien style (thermomètre géant, le 28/12/2026).
