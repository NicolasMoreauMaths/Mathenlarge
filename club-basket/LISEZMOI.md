# Trois contre trois (essai)

Un match de basket à trois contre trois sur un demi-terrain. Page hors du site : aucun lien depuis l'accueil.

- `match.js` : les règles, sans affichage. Les statistiques des joueurs et le coût d'un défenseur proche (`ETATS`) se changent en haut du fichier.
- `jeu.js` : la page (gestes, interface, tutoriel, bilan). `salle.js` : décor et caméra. `joueur.js` : personnages et animations.
- `atelier/` : fabrication des modèles (`joueurs.py`, `gestes.py`, `public.py`), contrôle visuel (`voir.html`) et équilibrage (`node atelier/essais.mjs`).

Équilibre mesuré sur 100 matchs par robot : au hasard 13 % de victoires, toujours à 3 points 28 %, en comparant les points par tir environ 70 %.

Pour un match court : `?mi=2` (actions par équipe et par mi-temps, 5 par défaut).
