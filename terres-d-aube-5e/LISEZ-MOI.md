# Terres d'Aube : Le Dernier Matin (essai pour les 5e)

Essai jouable de la suite de « Terres d'Aube ». **Il n'est pas publié sur le site** (dossier exclu dans `scripts/publication.py`).

- `contenu/` : tout ce qui se lit et se règle (textes, phrases du duel, énigmes, rondes, sons).
- `contenu/partie.json` : ajouter `"seul": "nael"` donne une version qui ne propose que l’infiltration.
- `moteur/` : le jeu (PixiJS). `repartie.js` = duel de Céleste ; `montre.js`, `serrure.js`, `drones.js`, `codes.js` = infiltration de Naël ; `jeu.js` = déroulé de l'histoire.
- `peintures/` : les deux époques, au même cadre. `aube_*` = rempart entier, `coupe_*` = rempart coupé quand on est à l'intérieur, `donnees` = ce qui cache les personnages.
- `outils/` : fabrication des images (Blender) et parcours automatiques ; `/atelier` y désigne le dossier de travail. `outils/verifier.py` contrôle toutes les maths.
- Sources et licences : `CREDITS.md`.
