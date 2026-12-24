# Le parc d'attractions

Scènes des deux feuilles d'exercices de Calcul littéral, partie 2 (4ème) :

- `4eme_ch10_exercice1.html` (jour) : chaque question réussie pose une pièce du parc. À la fin, des mannequins essaient le train.
- `4eme_ch10_exercice2.html` (nuit) : chaque question réussie allume une lumière, et deux personnes quittent la file pour
  monter dans le train. Toutes les 3 questions, le train est plein et fait un tour. À la fin, la file est vide,
  tout tourne et il y a un feu d'artifice.

Les fichiers :

- `jour-00.webp` à `jour-18.webp`, `nuit-00.webp` à `nuit-18.webp` : le parc après 0, 1, 2… questions réussies.
- `jour-tour-1.webp` à `3` (et `nuit-…`) : le train, image par image, sur tout le circuit.
- `…-quai.webp` : le train à la gare, avec 0, 2, 4 ou 6 passagers.
- `…-file.webp` : la file d'attente, quand elle avance.
- `…-rondes.webp` : la grande roue et le manège qui tournent.
- `plan.js` : la place de chaque image, et la hauteur du train à chaque instant (fabriqué par `atelier/assemble.py`).
- `parc.js` : le fonctionnement. Le mode d'emploi est en haut du fichier.
- `wagon.webp` : le wagon détouré de la barre du haut (fabriqué par `atelier/wagon.py`).

## Le graphique de la course (feuille 2, exercice 4)

Le train suit exactement la courbe du graphique : la hauteur est définie une seule fois, dans `atelier/trace.py`.
Si on change la courbe, il faut refaire les images du train et la correction de l'exercice.

## Ajouter ou retirer une question

Il faut toujours 18 questions par feuille : il y a 18 pièces à poser et 18 lumières à allumer. On peut changer l'ordre ou le texte
des questions sans toucher aux images. Les noms des pièces sont dans la liste `PIECES`, en bas de chaque feuille.

Dans `atelier/` (non publié sur le site), les scripts Blender : `parc.py` (le décor, dans l'ordre des pièces), `nuit.py` (les lumières),
`gens.py` (les visiteurs), `trace.py` (le circuit), `images.py` et `calques.py` (les rendus), puis `assemble.py`.
`lance.sh A` fait les images de jour, `lance.sh B` celles de nuit (plusieurs heures de calcul). Les scripts travaillent dans un dossier à part :
`parc/` y contient les fichiers de `atelier/`, `ville/` contient `outils.py`, et `dl/` les kits téléchargés, un dossier par kit.

## Sources

Décor et personnages assemblés pour Mathenlarge avec des modèles de Kenney (kenney.nl) en licence CC0 (domaine public) :
Coaster Kit, Nature Kit, City Kit Roads, City Kit Suburban et Blocky Characters (visiteurs et mannequins).
Le circuit du Grand 8, la grande roue et le manège sont faits pour Mathenlarge.
