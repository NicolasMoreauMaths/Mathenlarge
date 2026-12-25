# Terres d'Aube : Le Dernier Matin (pour les 5e)

Suite de « Terres d'Aube », en construction. **Elle n'est pas publiée sur le site** (dossier exclu dans `scripts/publication.py`).

Chapitre 1, « L'anniversaire », jouable en entier : une demi-heure environ. Deux scènes des chapitres suivants (le duel de Céleste, l'infiltration de Naël) s'ouvrent depuis l'écran titre.

## Où trouver quoi

- `contenu/` : tout ce qui se lit et se règle.
  - `chapitre1.json` : dialogues, objectifs, énigmes du chapitre 1. Il est fabriqué par `outils/textes_ch1.py`, qui se lit comme une pièce de théâtre : modifier plutôt celui-là, puis le relancer.
  - `repartie_malo.json`, `repartie.json` : les duels de répartie.
  - `vie/` : les habitants, les animaux, les conversations entendues, les fumées et les lumières de chaque lieu.
  - `lieux/` : cadre, lumière et sol praticable de chaque lieu (fabriqués avec les peintures).
  - `partie.json` : ajouter `"seul": "nael"` donne une version qui ne propose que l'infiltration.
- `moteur/` : le jeu (PixiJS). `chapitre1.js` = le déroulé du chapitre 1 ; `piles.js` (additions de fractions), `radio.js` (ordre des opérations), `tarte.js` (partage en fractions), `serrure.js` (relatifs), `repartie.js` (duels), `veille.js` (rondes et drones), `vie.js` (habitants et animaux) ; `cour.js` = les deux scènes des chapitres suivants.
- `peintures/` : les lieux. Les fichiers en `_l` sont pour les téléphones, `donnees` dit ce qui cache les personnages.
- `outils/` : fabrication des images (Blender) et parcours automatiques ; `/atelier` y désigne le dossier de travail. `outils/verifier.py` contrôle les maths des deux scènes, `outils/essais/e5_tirages.mjs` celles du chapitre 1, `outils/essais/e5_fil.mjs` joue le chapitre tout seul.
- Sources et licences : `CREDITS.md`.
