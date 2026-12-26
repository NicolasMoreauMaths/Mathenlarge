# Terres d'Aube : Le Dernier Matin (pour les 5e)

Suite de « Terres d'Aube », en construction. **Elle n'est pas publiée sur le site** (dossier exclu dans `scripts/publication.py`).

Chapitre 1, « L'anniversaire » (une demi-heure), chapitre 2, « Même adresse » (quarante minutes), et chapitre 3, « Le banc » (trois quarts d'heure), jouables en entier. On passe de l'un à l'autre, ou on ouvre directement le chapitre 2 ou le 3 par « Plus loin dans l'histoire ». Deux scènes des chapitres suivants (le duel de Céleste, l'infiltration de Naël) s'ouvrent depuis l'écran titre.

## Où trouver quoi

- `contenu/` : tout ce qui se lit et se règle.
  - `chapitre1.json` : dialogues, objectifs, énigmes du chapitre 1. Il est fabriqué par `outils/textes_ch1.py`, qui se lit comme une pièce de théâtre : modifier plutôt celui-là, puis le relancer.
  - `chapitre2.json` : le chapitre 2, fabriqué de la même façon par `outils/textes_ch2.py` (avec le duel `repartie_gontran.json`).
  - `chapitre3.json` : le chapitre 3, fabriqué par `outils/textes_ch3.py` (avec le duel `repartie_prosper.json`).
  - `repartie_malo.json`, `repartie.json` : les duels de répartie.
  - `vie/` : les habitants, les animaux, les conversations entendues, les fumées et les lumières de chaque lieu.
  - `lieux/` : cadre, lumière et sol praticable de chaque lieu (fabriqués avec les peintures).
  - `partie.json` : ajouter `"seul": "nael"` donne une version qui ne propose que l'infiltration.
- `moteur/` : le jeu (PixiJS). `chapitre1.js` = le déroulé du chapitre 1 ; `piles.js` (additions de fractions), `radio.js` (ordre des opérations), `tarte.js` (partage en fractions), `serrure.js` (relatifs), `repartie.js` (duels), `veille.js` (rondes et drones), `vie.js` (habitants et animaux) ; `cour.js` = les deux scènes des chapitres suivants.
- Chapitre 2 : `moteur/chapitre2.js` = le déroulé ; `ascenseur.js` (nombres relatifs), `horloge.js` (multiples communs), `purs.js` (nombres premiers, décomposition), `miroir.js` (symétrie axiale), `carte.js` (coordonnées). Contrôles : `outils/verifier_ch2.py` (duel), `outils/essais/e5_tir2.mjs` (tirages des cinq ateliers), `outils/essais/e5_lac.mjs` (trois joueurs automatiques dans le lac à sec).
- Chapitre 3 : `moteur/chapitre3.js` = le déroulé ; `ballon.js` et `vannes.js` (additions et soustractions de relatifs), `gravure.js` (le C du banc, la mousse), `frises.js` (dates avant et après zéro, écarts), `registre.js` (âges). Contrôles : `outils/verifier_ch3.py`, `outils/essais/e5_ep3.mjs` (les épreuves), `outils/essais/e5_jardin.mjs` (joueurs automatiques parmi les drones), `outils/essais/e5_ch3.mjs` (joue le chapitre tout seul), `outils/essais/e5_rep3.mjs` (reprise à chaque étape).
- `moteur/boussole.js` : la boussole. Son aiguille montre l'objectif, ou la porte à prendre s'il est ailleurs ; la toucher (ou la touche B) éclaire le chemin.
- `peintures/` : les lieux. Les fichiers en `_l` sont pour les téléphones, `donnees` dit ce qui cache les personnages.
- `outils/` : fabrication des images (Blender) et parcours automatiques ; `/atelier` y désigne le dossier de travail. `outils/verifier.py` contrôle les maths des deux scènes, `outils/essais/e5_tirages.mjs` celles du chapitre 1, `outils/essais/e5_fil.mjs` joue le chapitre tout seul.
- Sources et licences : `CREDITS.md`.
