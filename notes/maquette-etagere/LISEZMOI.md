# Maquette : l'étagère de « Réviser » (4e)

Maquette seulement, non publiée sur le site (dossier `notes/`). Chaque chapitre est un livre :
pâle (jamais révisé), en couleur (révisé), poussiéreux (date de reprise dépassée).
Les données sont inventées, rien n'est enregistré, la séance est simulée.

- `index.html` : la page. `places.js` : où poser chaque livre, produit par `atelier/pages.py`.
- `atelier/` : `prendre.py <ressources>` télécharge les modèles, `etagere.py <ressources> <rendu> <quoi> 150`
  fait chaque image (Blender en Python, paquet `bpy`), `pages.py <rendu> <maquette>` les met en WebP.
- Images : livres et meuble créés pour le site ; tissu, chêne, réveil et plante de Poly Haven (CC0) ;
  le reste vient de `reviser/` (voir `reviser/LICENCE.txt`).
