# Tout est vrai (5e à 3e, surtout 4e et 3e)

Atelier de statistiques. L'élève est affichiste : chaque nombre de l'affiche doit être vrai (la presse refuse un nombre faux), et pourtant l'affiche trompe. À la fin de chaque affaire, il répare l'affiche d'un tricheur.

- Boucle : une commande, un dessin que l'on tire, des nombres à calculer et à écrire, l'impression (3 feuilles), puis la rue. Les pressés ne jugent que le dessin, les méfiants jugent l'exagération. Après un raté, toutes les erreurs sont dites d'un coup.
- Aucun rapport n'est affiché en direct pendant que l'on tire : l'élève doit le calculer. Il n'apparaît qu'après une impression.
- Ni hasard ni « tout au maximum » : chaque cible est une fourchette (le réglage extrême échoue), et le ticket « Ton calcul » demande d'écrire l'effet obtenu. `essais.mjs` le vérifie.
- Après un raté : carte « À corriger », nombres faux barrés, et la presse ne reprend pas le même dessin tant qu'il n'a pas changé.
- Neuf affaires, chacune avec son geste : ciseaux (axe coupé), élastique (échelle), fenêtre (période), gros lot (moyenne et médiane), gros canard (surface d'une image), plombs (nombre ou pourcentage), tiroirs (classes, fréquences), micro (échantillon), chat maire (trouver le truc, puis affiche honnête). Les mêmes données servent à deux clients opposés : c'est l'idée centrale.
- La rotative : commandes au hasard, 5 feuilles en tout, record. S'ouvre après trois affaires.
- Étoiles : 3 sans feuille gâchée, 2 jusqu'à deux, 1 au-delà. Chaque affaire donne des encres, et l'affiche de l'élève reste collée sur le mur.
- Succès (`SUCCES` dans `jeu.js`) : XP par `xp-ateliers.js`, une seule fois. Adresse avec `?tout` : tout ouvert, sans XP (pour les essais).

## Fichiers

`affaires.js` : commandes, textes, indices, hasard. `regles.js` : calculs, jugement du public, états possibles. `outils.js` : dessin et prise en main de chaque outil (cadre 400 × 260). `jeu.js` : menu, déroulé, clavier, rue, sons. `node essais.mjs` vérifie que chaque commande est faisable et que 4 000 commandes au hasard le sont aussi.

## Style

Sérigraphie : encres vives, trame de points, léger décalage. Objets : modèles photographiés puis tramés (`nom-f.webp` la forme, teintée en CSS ; `nom-t.webp` l'encre foncée). Personnages : gravures de Grandville (1842), découpées comme aux ciseaux. Ne pas utiliser Open Peeps : Press'Maths s'en sert déjà.

Téléphone debout : commande en haut, affiche dessous sur toute la largeur, réglages et boutons en bas. Téléphone couché : affiche à droite.
