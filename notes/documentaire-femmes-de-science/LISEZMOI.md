# Documentaire « Femmes de science »

Réunit les quatre films (Ada Lovelace, Marie Curie, Henrietta Leavitt, Katherine Johnson), avec une ouverture et une fin dans une galerie (`galerie/`). Les images clés des films doivent déjà être calculées. La version web (49 Mo) est dans `documentaire-femmes-de-science/` ; l'originale (141 Mo) n'est pas dans le dépôt.

- `suite.py` : liste des 33 plans, avec la transition qui suit chacun.
- `moteur.py` : lecture des images clés et transitions (fondu, zoom, lumière, éclat, négatif, panoramique, grains, globe).
- `essai_tr.py p.jpg 0 1 2` : planche de contrôle d'une transition.
- `doc.py 0 1 … 32` : un morceau de film par plan, dans `m/` ; ce qui existe déjà n'est pas refait.
- `son.py` puis `fin.py sortie.mp4` : bande-son, générique et assemblage.

Les chemins pointent vers un dossier temporaire : à adapter. Sources des textes : dans le `LISEZMOI.md` de chaque film.
