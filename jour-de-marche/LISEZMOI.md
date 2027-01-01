# Jour de marché

Thème des quatre feuilles « Proportionnalité » (3ème) : `3eme_ch7_exercice1.html` à `3eme_ch7_exercice4.html`.

## Choix de Nicolas

- Chapitre complexe : **on habille, sans en abuser**. L'élève doit rester concentré sur les exercices. Donc pas d'animation, pas de récompense, pas d'image qui se complète.
- L'énoncé est écrit sur une ardoise de marché, qui reste visible à côté des questions. Sur téléphone, « Relire l'énoncé » la montre par-dessus la page.
- L'élève peut entourer à la craie les données de l'ardoise. Rien n'est vérifié : c'est une aide pour trier (surtout feuille 4).
- « Ce qu'il faut savoir » est replié au départ, « Masquer les visuels » enlève la bannière et les cadres, la page ne défile jamais toute seule.

## Les fichiers

- `marche.js` : la fiche, les données à entourer, le bouton « Relire l'énoncé ».
- `marche.css` : la mise en page et l'impression.
- `etal.webp` : la bannière. `cadre.webp` : le cadre en bois des ardoises.

## Changer un exercice

- Une donnée que l'on peut entourer : `<span class="don">12 cm</span>` dans l'ardoise.
- Plusieurs `<p class="indice">` dans une question : ils s'ouvrent l'un après l'autre.
- Produit en croix, dans une correction : `class="mul"` sur les deux cases qu'on multiplie, `class="div"` sur celle par laquelle on divise, `class="inc"` sur l'inconnue.

## Refaire les images

Dans `atelier/` (adapter le chemin du début) : `python etal.py 1720 400 48` pour la bannière, `python cadre.py` pour le cadre.
Fruits et caisse : Poly Haven (CC0). Polices Caveat Brush et Figtree : SIL Open Font License.
