# Le chantier de l'aire de jeux

Thème des deux feuilles d'exercices du chapitre « Réciproque et contraposée du théorème de Thalès » (3ème) :
`4eme_ch14_exercice1.html` et `4eme_ch14_exercice2.html`.

Chaque question réussie pose une pièce, dans l'ordre des énoncés : le soudeur et le jardinier (fiche n°1),
puis le toboggan, le géomètre, le menuisier et les routes des quatre villages (fiche n°2).

- `etape-00.webp` à `etape-17.webp` : le terrain avec 0, 1, 2… pièces. La fiche n°1 va de 00 à 06, la fiche n°2 de 06 à 17.
- `etape-18.webp` : l'inauguration. `balancoires.webp` et `toboggan.webp` : les images animées posées dessus.
- `plan.js` : la place de chaque pièce (fabriqué par `atelier/assemble.py`).
- `aire.js`, `aire.css` : le fonctionnement et la mise en page. Le mode d'emploi est en haut de `aire.js`.
- `plaque.webp`, `cloture.webp` : le fond des titres et la clôture du bandeau.

## Ajouter ou retirer une question

Une image par question réussie : le nombre de pièces doit suivre. En bas de chaque fiche, `debut` est l'étape de départ
et `pieces` la liste des noms. Dans `atelier/scene.py`, `O.a_l_etape(n)` range un objet à l'étape n.

## Refaire les images (dossier `atelier/`, non publié)

`outils.py` et `scene.py` décrivent la scène. Avec Blender en module Python (`pip install bpy pillow`) :
`rendu.py` (étapes puis `anim`), `assemble.py` (images du site et `plan.js`), `decors.py` (plaque et clôture).

## Sources

Scène assemblée pour Mathenlarge. Arbres, plantes, barrières et personnages : Nature Kit, City Kit Roads et Mini Characters
de Kenney (kenney.nl, téléchargés sur opengameart.org), licence CC0 (domaine public). Le reste est fait pour Mathenlarge.
