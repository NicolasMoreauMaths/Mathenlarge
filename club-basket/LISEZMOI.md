# Sur le banc (essai)

Un jeu de manager de basket : on dirige depuis le bord du terrain, pendant une saison de six matchs. Page hors du site : aucun lien depuis l'accueil.

Une journée : choix de l'équipe, match, bilan, classement, entraînement, conférence de presse.

- `match.js` : règles du match, effectifs, boosts. `saison.js` : calendrier, classement, entraînement, questions de presse. Sans affichage tous les deux.
- `jeu.js` : la page. `salle.js` : décor et caméra. `joueur.js` : personnages et animations.
- `atelier/` : fabrication des modèles (`joueurs.py`, `gestes.py`, `public.py`), contrôle visuel (`voir.html`), équilibrage (`node atelier/essais.mjs 120 cobras`).

Idée mathématique : un tir vaut sa chance de réussite fois ses points. Sur un match le hasard peut tout changer ; sur la saison, les points réels se rapprochent des points attendus.

Équilibre mesuré sur 120 matchs par robot : consignes au hasard, 28 à 39 % de victoires selon l'adversaire ; choix calculés, 64 à 79 %.

La partie est gardée dans le navigateur (`club-basket-saison`). Match court : `?mi=2`.
