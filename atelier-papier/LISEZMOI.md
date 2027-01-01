# L'atelier de papier

Thème des trois feuilles d'exercices du chapitre « Symétries » (4ème) :
`4eme_ch6_exercice1.html` à `4eme_ch6_exercice3.html`.

| Fiche | L'élève… | Vérification |
|---|---|---|
| n°1, symétrie axiale | construit l'image, au quadrillage puis à l'équerre et au compas | la feuille se plie le long de l'axe |
| n°2, symétrie centrale | construit l'image à la règle et au compas | un calque fait un demi-tour autour de O |
| n°3, axes de symétrie | essaie des plis sur chaque figure, puis donne le nombre d'axes | la figure se plie |

- `papier.js` : la géométrie de base, le pli, le demi-tour, et ce qui est commun (indices, corrections, mémoire, bilan).
- `construire.js` : les constructions. `axes.js` : les figures et les lettres. `decoupe.js` : le papier à découper en fin de fiche.
- `papier.css` : la mise en page, écran et impression.

Une construction juste (ou six bonnes réponses) affiche la correction et valide l'exercice. Si l'élève a demandé la correction,
c'est à lui de choisir « J'ai réussi » ou « À revoir ».

Le même décor sert à `3eme_ch6_exercice4.html` (3ème, identité remarquable) : `identite.js` fait le découpage du carré,
les étiquettes à choisir et le programme de calcul.

## Changer un exercice

Le texte est dans la page. La figure est décrite en bas de la page, unités = carreaux :

- `construire({id, fond, W, H, grille, noms, donnes, libres, axe, exemple, invites, controle})`. `W`, `H` : taille de la feuille.
  `donnes` : les points imposés. `libres` : les points que l'élève place lui-même. `axe` : `{a: un point, d: une direction}` ;
  sans `axe`, c'est une symétrie de centre O. `exemple` : les points de la correction. `controle` : renvoie un message si les
  points choisis ne respectent pas la consigne. Les images des points doivent rester sur la feuille.
- `axes({id, fond, figures})`. Les figures sont décrites dans `FIG`, en haut de `axes.js`.

## Refaire les images (dossier `atelier/`, non publié)

`atelier/rendu.py`, avec Blender en module Python. La commande est en haut du fichier.

## Sources

Scènes modélisées pour Mathenlarge. Ciseaux, crayons et fournitures : « Stationery Supplies », de Poly Haven (polyhaven.com),
licence CC0 (domaine public).
