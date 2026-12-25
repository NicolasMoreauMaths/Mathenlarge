# Le parc d'attractions

Scènes des deux feuilles d'exercices de Calcul littéral, partie 2 (4ème) :

- `4eme_ch10_exercice1.html` (jour) : chaque question réussie pose une ou deux pièces du parc. À la fin, des mannequins essaient le train.
- `4eme_ch10_exercice2.html` (nuit) : chaque question réussie allume une ou deux lumières, et deux ou quatre
  personnes quittent la file pour monter dans le train. Dès qu'il est plein (6 personnes), le train fait un tour. À la fin, la file est vide,
  tout tourne et il y a un feu d'artifice.

Les fichiers :

- `jour-00.webp` à `jour-18.webp`, `nuit-00.webp` à `nuit-18.webp` : le parc avec 0, 1, 2… pièces posées ou lumières allumées.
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

Le parc a 18 pièces à poser (ou 18 lumières à allumer), mais une feuille peut avoir moins de 18 questions. En bas de chaque feuille :

- `PAS[n]` : le nombre de pièces posées après n questions réussies. La liste commence par 0 et finit par 18.
- `PIECES[n]` : le nom de ce que pose la question n.

Pour la feuille 2, chaque lumière correspond à deux personnes qui montent dans le train : il part quand `PAS[n]` est un multiple de 3.
Une question ne doit donc jamais sauter un multiple de 3.

Dans `atelier/` (non publié sur le site), les scripts Blender : `parc.py` (le décor, dans l'ordre des pièces), `nuit.py` (les lumières),
`gens.py` (les visiteurs), `trace.py` (le circuit), `images.py` et `calques.py` (les rendus), puis `assemble.py`.
`lance.sh A` fait les images de jour, `lance.sh B` celles de nuit (plusieurs heures de calcul). Les scripts travaillent dans un dossier à part :
`parc/` y contient les fichiers de `atelier/`, `ville/` contient `outils.py`, et `dl/` les kits téléchargés, un dossier par kit.

## Sources

Décor et personnages assemblés pour Mathenlarge avec des modèles de Kenney (kenney.nl) en licence CC0 (domaine public) :
Coaster Kit, Nature Kit, City Kit Roads, City Kit Suburban et Blocky Characters (visiteurs et mannequins).
Le circuit du Grand 8, la grande roue et le manège sont faits pour Mathenlarge.
