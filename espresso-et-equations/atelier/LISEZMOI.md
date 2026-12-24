# Atelier : les images d'Espresso & Équations

Les images sont des rendus Blender. Ce dossier n'est pas publié et n'est pas nécessaire pour jouer ou pour
construire le jeu.

1. `pip install bpy pillow numpy` (Blender en module Python, version 5.x).
2. Télécharger ces collections CC0 et décompresser chacune dans `<modeles>/<nom>/x/` :
   [food-kit](https://opengameart.org/content/food-kit),
   [tiny-treats-baked-goods-set](https://opengameart.org/content/tiny-treats-baked-goods-set),
   [lowpoly-house-interior-pack](https://opengameart.org/content/lowpoly-house-interior-pack),
   [animated-characters-pack](https://opengameart.org/content/animated-characters-pack),
   [furniture-kit](https://opengameart.org/content/furniture-kit),
   [city-kit-commercial](https://opengameart.org/content/city-kit-commercial).
3. `MODELES=<modeles> python icones.py croissant` refait une seule image (le motif est facultatif).

| Script | Produit |
|---|---|
| `icones.py` | `images/objets/` : articles, ingrédients, améliorations, évènements, rangs, pictos |
| `salle.py` | `images/salle/`, une couche par meuble ; `python salle.py plan` écrit leurs positions dans `src/ui/salle.json` |
| `kiosque.py` | `images/salle/kiosque*.webp` : la place et le kiosque du début ; ajoute leurs positions dans `src/ui/salle.json` |
| `vignettes.py` | `images/deco/` : échantillons du panneau Déco, découpés dans les couches de la salle (à lancer après `salle.py`) |
| `personnages.py` | `images/gens/` : planches de marche, réglées par `personnages.json` |
| `cadres.py` | `images/cadres/` : boutons, papiers, ardoise, planches ; et les portraits |
| `affiche.py` | `../ateliers-affiches/espresso-*.webp` : l'affiche animée des Ateliers, un calque par élément ; il affiche leurs positions, à reporter dans `ateliers-affiches.css` |
| `outils.py`, `vue.py` | matières, formes, lumière et caméra communes |
