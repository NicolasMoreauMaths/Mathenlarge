# Sur le banc (essai)

Un jeu de manager de basket : on dirige depuis le bord du terrain, de la Départementale au titre national. Page hors du site : aucun lien depuis l'accueil.

Une journée : choix de l'équipe, match, bilan, classement, entraînement, conférence de presse. Six journées par saison, puis recrutement.

| Division | Ce qui est nouveau |
|---|---|
| Départementale | match 1 : les consignes, une question à la fois ; match 2 : banc et fatigue ; match 3 : boosts et victoires prévues |
| Régionale | les adversaires ont peu de tirs connus : entraîner un joueur ou observer un adversaire, il faut choisir |
| Nationale | match court ou long : le hasard pèse plus sur peu de tirs |

Les deux premiers montent ; en Nationale, le premier est champion.

- `match.js` : règles du match, joueurs, clubs, boosts. `saison.js` : divisions, classement, recrutement, entraînement, questions de presse. Sans affichage tous les deux.
- `jeu.js` : la page. `salle.js` : décor et caméra. `joueur.js` : personnages, maillots teintés, animations.
- `atelier/` : fabrication des modèles (`joueurs.py`, `gestes.py`, `public.py`), contrôle visuel (`voir.html`), robots (`essais.mjs` pour un match, `carriere.mjs` pour des carrières entières).

Idée mathématique : un tir vaut sa chance de réussite fois ses points. Après chaque moment chaud, le jeu juge le choix séparément du résultat : on peut bien choisir et rater. Une fiche de 5 tirs ne dit presque rien, une fiche de 60 tirs beaucoup plus. Sur la saison, les points réels se rapprochent des points attendus.

Équilibre mesuré sur 22 carrières par robot : choix calculés, 71 à 78 % de matchs gagnés selon la division et le titre en 3 à 4 saisons ; choix au hasard, 26 à 32 % et aucun titre en 12 saisons.

La partie est gardée dans le navigateur (`club-basket-saison`). Match court pour essayer : `?mi=2`.
