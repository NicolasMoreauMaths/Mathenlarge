# Bouquet final

Atelier de 1ère (tronc commun et spécialité) : l'élève tire le feu d'artifice d'un port. Chaque fusée suit une parabole, et c'est
sa formule qu'on règle. Il prévoit d'abord ses nombres (sans courbe à l'écran, sauf pour découvrir), la fusée part vraiment là où il
l'a envoyée ; ensuite seulement, quelqu'un explique l'erreur.

Pourquoi plus de 2nde : dans les programmes (BO n° 14 du 2 avril 2026), la forme canonique, les racines et le nom « fonction du
second degré » sont de 1ère. En 2nde, il n'y a que la fonction carré, le produit nul et f(x) = k. Une ancienne partie commencée en
2nde garde ses missions et ses succès ; on redemande seulement la classe, qui choisit la leçon proposée.

| Mission | Notion | Leçons (tronc commun ; spécialité) |
| --- | --- | --- |
| 1. Le sommet | forme canonique a(x − α)² + β : lire le sommet | 1ere_ch4 ; 1erespe_ch3 leçon 1 |
| 2. D'un quai à l'autre | forme factorisée : racines, puis axe de symétrie | 1ere_ch4 ; 1erespe_ch1 |
| 3. Le pont | rôle de a, et calcul d'une image (hauteur annoncée avant le tir) | 1ere_ch4 ; 1erespe_ch1 |
| 4. La bonne écriture | choisir entre les trois formes | 1ere_ch4 ; 1erespe_ch3 leçon 2 |
| 5. La sécurité | f(x) > k et f(x) < k : sur la courbe, par symétrie, puis par le calcul | 1ere_ch4 ; 1erespe_ch3 leçon 2 |
| 6. Le direct | lire vite sommet et racines, en rythme (musique à 140 à la minute) | 1ere_ch4 ; 1erespe_ch3 leçon 1 |
| 7. Le bouquet final | retrouver la fonction qui convient, cinq fois, puis regarder le spectacle | 1ere_ch4 ; 1erespe_ch3 leçon 2 |

Chaque mission se termine par « Dans ton cahier » : la rédaction du cours, à compléter, ce qu'il faut retenir et la leçon. « Mon
cahier » (au port) les rassemble. « Nuit blanche » (mode libre avec record) s'ouvre après la mission 6.

Mêmes couleurs partout : bleu pour une position x, ambre pour une hauteur f(x), rose pour le nombre a.

- `jeu/securite.js` : mission 5 (le voilier, les bougies, le drone). `jeu/cahier.js` : les notions, les pages de cahier, les leçons.
- `jeu/missions.js` : textes, nombres et explications des missions 1 à 4, liste des sept. `jeu/spectacle.js` : mission 7. `jeu/direct.js` :
  mission 6 et Nuit blanche. `jeu/etat.js` : sauvegarde (`bouquet_final_partie`), ordre des missions, succès et XP.
- `jeu/scene.js`, `jeu/feux.js` : le décor et les feux (three.js, dans `lib/`). `jeu/ui.js` : molettes et pinces.
- Les images sont fabriquées dans `atelier/` (non publié) à partir des ressources citées dans `licences.txt`.

## Tests (non publiés)

    node tests/maths.mjs                                        # essaie toutes les positions des molettes
    NODE_PATH=$(npm root -g) node tests/robot.js URL_du_jeu 375 740 [dossier de captures]

`CLASSE=1erespe` pour la spécialité, `MISSIONS=5` ou `MISSIONS=3,4` (des missions qui se suivent) pour découper les essais.

Le robot joue tout le jeu (une erreur et une réussite à chaque manche) et recharge la page au milieu des missions.
`?robot=1` donne accès au jeu (`window.j`) et accélère le temps.
