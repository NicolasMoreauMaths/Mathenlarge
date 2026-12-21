# Avancement D1 (vague 4)

| Fichier | Statut | Univers | Notes |
|---|---|---|---|
| 4eme_ch10_exerciseur3 | FINI et testé (non commité) | Fresque de cubes (faces de casse-tête 3×3, autocollants) | Moteur v1.2 recopié à l’identique. Poussin, couleurs, 25 calculs gardés (copie exacte du script de 4eme_ch10_ex1 dans l’ancien site). Case 9 −(4 + x) : les 2 mauvaises réponses de l’ancien (−4 + x et x − 4) étaient égales → corrigé. Générateur : moteur_pixelart/D1/gen_4ch10c.py |
| 3eme_ch22_exerciseur10 | FINI et testé (non commité) | Open d’échecs (salle de tournoi : table n° 1, pendule, feuille de partie manuscrite) | Stockfish (cdnjs dans un Worker) et repli « coups au hasard » gardés ; message clair + bouton Réessayer si Stockfish ne charge pas. Pièces en glyphes Unicode (l’ancien chargeait des images sur lichess1.org). Règles vérifiées par perft (position initiale 20/400/8902, Kiwipete 48/2039, position 3 14/191/2812). Bugs de l’ancien corrigés : voir HESITATIONS. Copies 4eme_ch23_ex10 et 5eme_ch21_ex10 À RECOPIER. Tests : moteur_pixelart/D1/chess.js, chess2.js |
