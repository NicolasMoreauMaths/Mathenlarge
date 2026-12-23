# Terres d'Aube — le village en 2D (essai)

Le même village que dans la version 3D (`terres-d-aube-nouvelle/`), avec la même histoire et les mêmes défis, mais en images peintes d'avance. Sert à comparer les deux.

**Pour y jouer** : ouvrir `terres-d-aube-2d/index.html` depuis le site (pas en double-cliquant sur le fichier). La page n'est liée nulle part et n'est pas proposée aux moteurs de recherche.

## Comment c'est fait

1. Le village est composé dans Blender avec des modèles libres, puis photographié deux fois : la nuit et à l'aube.
2. Les personnages et les Familiers sont photographiés sous 8 angles, geste par geste.
3. Le navigateur n'affiche que ces images. Il ajoute le vent, les vagues, la lanterne, les lucioles et la fumée.

## Où changer quoi

| Pour changer… | Fichier |
|---|---|
| Les dialogues et la suite des événements | `contenu/histoire.ink`, puis `node outils/histoire.mjs` |
| Où sont les gens, les défis, la caméra, la vitesse | `contenu/partie.json` |
| Les textes des Familiers | `contenu/familiers.json` |
| Les sons | `contenu/sons.json` et `sons/` |
| La carte (maisons, arbres, objets, lumières) | `contenu/village.json`, puis refaire les peintures |

## Refaire les images

Il faut Python avec `bpy` (Blender 5.1), `numpy`, `scipy`, `pillow`, `OpenEXR`, et les paquets de modèles cités dans `CREDITS.md`, rangés dans un dossier de travail indiqué par la variable `ATELIER` : `src/` (paquets), `ref/` (copie de la version 3D), `jeu/` (copie de ce dossier). Sans carte graphique, compter plus d'une heure.

- `outils/decor.py nuit 80 16`, `outils/decor.py aube 80 16` : les deux peintures
- `outils/decor.py donnees 40 1` : ce qui cache les personnages, le vent, l'eau
- `outils/decor.py plan 80 1` : où l'on peut marcher
- `outils/persos.sh` : les personnages
- `outils/emballer.py decor 80`, `donnees 40`, `persos` : range le tout pour le jeu
