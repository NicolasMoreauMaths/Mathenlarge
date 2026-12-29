# Bouquet final

Atelier de 2nde et de 1ère : l'élève tire le feu d'artifice d'un port. Chaque fusée suit une parabole, et c'est sa
formule qu'on règle. La fusée part vraiment là où il l'a envoyée ; ensuite seulement, quelqu'un explique l'erreur.

| Mission | Notion | Niveau |
| --- | --- | --- |
| 1. Le sommet | a(x − α)² + β : où le carré vaut 0 | 2nde |
| 2. D'un quai à l'autre | a(x − x₁)(x − x₂) : produit nul | 2nde |
| 3. Le pont | effet de a, avec la fonction carré | 2nde |
| 4. La bonne écriture | choisir entre les trois formes | 1ère |
| 5. La sécurité | f(x) > k et f(x) < k (la première manche est de 2nde) | 1ère |
| 6. Le direct | tout, en rythme (musique à 140 à la minute) | 2nde |
| 7. Le bouquet final | composer cinq fusées, puis regarder le spectacle | 2nde ou 1ère (la commande 4 change) |

« Nuit blanche » (mode libre avec record) s'ouvre après la mission 6. En 2nde, les missions 4 et 5 passent à la fin.

- `jeu/missions.js` : textes, nombres et explications des missions 1 à 5. `jeu/spectacle.js` : mission 7. `jeu/direct.js` :
  mission 6 et Nuit blanche. `jeu/etat.js` : sauvegarde (`bouquet_final_partie`), ordre des missions, succès et XP.
- `jeu/scene.js`, `jeu/feux.js` : le décor et les feux (three.js, dans `lib/`). `jeu/ui.js` : molettes et pinces.
- Les images sont fabriquées dans `atelier/` (non publié) à partir des ressources citées dans `licences.txt`.

## Tests (non publiés)

    node tests/maths.mjs                                        # essaie toutes les positions des molettes
    NODE_PATH=$(npm root -g) node tests/robot.js URL_du_jeu 375 740 [dossier de captures]

Le robot joue tout le jeu (une erreur et une réussite à chaque manche) et recharge la page au milieu des missions.
`?robot=1` donne accès au jeu (`window.j`) et accélère le temps.
