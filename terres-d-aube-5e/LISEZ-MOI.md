# Terres d'Aube : Le Dernier Matin (pour les 5e)

Suite de « Terres d'Aube », en construction. **Elle n'est pas publiée sur le site** (dossier exclu dans `scripts/publication.py`).

Chapitre 1, « L'anniversaire » (une demi-heure), chapitre 2, « Même adresse » (quarante minutes), chapitre 3, « Le banc » (trois quarts d'heure), chapitre 4, « Ceux qui dorment » (une heure), et chapitre 5, « La machine de Maman » (une heure), jouables en entier. On passe de l'un à l'autre, ou on ouvre directement les chapitres 2 à 5 par « Plus loin dans l'histoire ».

## Où trouver quoi

- `contenu/` : tout ce qui se lit et se règle.
  - `chapitre1.json` : dialogues, objectifs, énigmes du chapitre 1. Il est fabriqué par `outils/textes_ch1.py`, qui se lit comme une pièce de théâtre : modifier plutôt celui-là, puis le relancer.
  - `chapitre2.json` : le chapitre 2, fabriqué de la même façon par `outils/textes_ch2.py` (avec le duel `repartie_gontran.json`).
  - `chapitre3.json` : le chapitre 3, fabriqué par `outils/textes_ch3.py` (avec le duel `repartie_prosper.json`).
  - `chapitre4.json` : le chapitre 4, fabriqué par `outils/textes_ch4.py` (avec le duel `repartie_zephirin.json`) ; les habitants et les Familiers endormis viennent de `outils/vie_ch4.py`.
  - `chapitre5.json` : le chapitre 5, fabriqué par `outils/textes_ch5.py` (avec le duel `repartie_vesper.json`) ; les habitants viennent de `outils/vie_ch5.py`.
  - `repartie_malo.json`, `repartie.json` : les duels de répartie.
  - `vie/` : les habitants, les animaux, les conversations entendues, les fumées et les lumières de chaque lieu.
  - `lieux/` : cadre, lumière et sol praticable de chaque lieu (fabriqués avec les peintures).
  - `partie.json` : ajouter `"seul": "nael"` donne une version qui ne propose que l'infiltration.
- `moteur/` : le jeu (PixiJS). `chapitre1.js` = le déroulé du chapitre 1 ; `piles.js` (additions de fractions), `radio.js` (ordre des opérations), `tarte.js` (partage en fractions), `serrure.js` (relatifs), `repartie.js` (duels), `veille.js` (rondes et drones), `vie.js` (habitants et animaux) ; `cour.js` = la cour de l'atelier et les archives (duel de Théodule, drones, serrure, code), jouées au chapitre 5.
- Chapitre 2 : `moteur/chapitre2.js` = le déroulé ; `ascenseur.js` (nombres relatifs), `horloge.js` (multiples communs), `purs.js` (nombres premiers, décomposition), `miroir.js` (symétrie axiale), `carte.js` (coordonnées). Contrôles : `outils/verifier_ch2.py` (duel), `outils/essais/e5_tir2.mjs` (tirages des cinq ateliers), `outils/essais/e5_lac.mjs` (trois joueurs automatiques dans le lac à sec).
- Chapitre 3 : `moteur/chapitre3.js` = le déroulé ; `ballon.js` et `vannes.js` (additions et soustractions de relatifs), `gravure.js` (le C du banc, la mousse), `frises.js` (dates avant et après zéro, écarts), `registre.js` (âges). Contrôles : `outils/verifier_ch3.py`, `outils/essais/e5_ep3.mjs` (les épreuves), `outils/essais/e5_jardin.mjs` (joueurs automatiques parmi les drones), `outils/essais/e5_ch3.mjs` (joue le chapitre tout seul), `outils/essais/e5_rep3.mjs` (reprise à chaque étape).
- Chapitre 4 : `moteur/chapitre4.js` = le déroulé ; `barriere.js` (trouver puis inverser une règle 3n + 1), `bataille.js` (remplacer n par un nombre), `foire.js` (probabilité et fréquence), `dormeur.js` (deviner une règle, écritures égales), `flocon.js` (programmer un robot, répéter), `couverture.js` (réduire, développer, factoriser), `rythme.js`, `filature.js`, `porte.js` (tester une égalité), `cachette.js` (nombres de la forme 5n + 2, sur le mur des deux époques). Contrôles : `outils/verifier_ch4.py`, `outils/verifier_flocon.py`, `outils/essais/e5_ep4.mjs` (les épreuves), `outils/essais/e5_ch4.mjs` (l'histoire), `outils/essais/e5_rep4.mjs` (la reprise).
- Chapitre 5 : `moteur/chapitre5.js` = le déroulé ; `reflet.js` (tache de lumière), `melange.js` (ratios), `cuves.js` (volumes), `bascule.js` (proportionnalité, pesées), `graphes.js` (graphiques trompeurs, pourcentages), `moyenne.js` (moyenne et moyenne pondérée), `jauge.js` (tableau de proportionnalité), `rondes.js` (dalles et secondes), `liquide.js` (la lumière dans les verres). Contrôles : `outils/verifier_ch5.py`, `outils/essais/e5_ep5.mjs` (les épreuves), `outils/essais/e5_ch5.mjs` (l'histoire), `outils/essais/e5_rep5.mjs` (la reprise), `outils/essais/e5_dv.mjs` (le duel de Vesper), `outils/essais/e5_v5duel.mjs`, `e5_v5nael.mjs`, `e5_v5arch.mjs` (la cour et les archives).
- `moteur/boussole.js` : la boussole. Son aiguille montre l'objectif, ou la porte à prendre s'il est ailleurs ; la toucher (ou la touche B) éclaire le chemin.
- `outils/paquet.py` : livre le jeu en peu de fichiers (tout le code en un, tous les textes en un, les bruits courts en un, les icônes dans la page). C'est cette version que montre l'essai en ligne, limité à 512 fichiers.
- `peintures/` : les lieux. Les fichiers en `_l` sont pour les téléphones, `donnees` dit ce qui cache les personnages.
- `outils/` : fabrication des images (Blender) et parcours automatiques ; `/atelier` y désigne le dossier de travail. `outils/verifier.py` contrôle les maths des deux scènes, `outils/essais/e5_tirages.mjs` celles du chapitre 1, `outils/essais/e5_fil.mjs` joue les chapitres 1 et 2 tout seul.
- Sources et licences : `CREDITS.md`.
