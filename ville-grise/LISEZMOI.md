# La ville grise

Scènes des quatre feuilles d'exercices de Proportionnalité (4ème) : `4eme_ch2_exercice1.html` à `4eme_ch2_exercice4.html`.
La ville est toute grise. Chaque question réussie peint un élément lié à l'exercice, et une bande du caméléon.
L'ordre des réponses n'a pas d'importance : chaque élément est une image à part, posée sur l'image grise.

- `q1-gris.webp` : le quartier de la feuille 1, tout gris.
- `q1-objet-01.webp`, `q1-bande-01.webp` : ce que peint la première question de la feuille 1.
- `q1-mini-gris.webp`, `q1-mini-couleur.webp` : les vignettes de la partie « La ville », en bas des feuilles.
- `scenes.js` : la place de chaque image (fabriqué par `atelier/assemble.py`).
- `cameleon-gris.webp` : le caméléon détouré de la barre du haut (fabriqué par `atelier/petit_cameleon.py`, à lancer après `assemble.py`).
- `ville.js` : le fonctionnement, et le nom de chaque élément (liste `noms`, dans l'ordre des questions).
- `ville.css` : la mise en page.

## Ajouter ou retirer une question

Le nombre d'éléments doit rester égal au nombre de questions : il faut donc refaire les images du quartier.
Dans `atelier/` (non publié sur le site) :

- `quartier1.py` à `quartier4.py` : le décor. `element(3)` commence ce qui sera peint par la question 3.
- `bandes.json` : les couleurs du caméléon, une par question.
- `peau.py` : donne du volume à la silhouette du caméléon (`corps.png`).
- `rendu.py` (Blender) puis `assemble.py` : fabriquent les images.

Les scripts travaillent dans un dossier à part, donné en premier argument : `ville/` y contient les fichiers de `atelier/`
et `dl/` les kits téléchargés, un dossier par kit (noms dans `outils.py`). `corps.png` va dans `av/`.

## Sources

Le caméléon est celui dessiné pour ces feuilles, mis en volume. Le décor est assemblé pour Mathenlarge avec des modèles
en licence CC0 (domaine public), téléchargés sur opengameart.org :

- Kenney (kenney.nl) : City Kit Suburban, Commercial et Roads, Fantasy Town Kit, Car Kit, Watercraft Kit, Food Kit,
  Pirate Kit, Nature Kit, Survival Kit, Train Kit, Coaster Kit ;
- Quaternius : Public Transport (bus scolaire et vélos), Animated Fish Pack (poissons).

La grande roue, le manège, le musée, le phare, la station-service, l'aquarium, la montagne, le ressort et le robinet
sont faits pour Mathenlarge.
