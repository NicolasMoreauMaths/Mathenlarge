# Suivez la flèche ! (6e, Programmation)

Page : `6eme_ch20_exerciseur4.html`. Trente niveaux, cinq mondes de six. Aucun bloc, aucun Scratch : les animaux marchent tout seuls, et l'élève programme le terrain en posant des panneaux.

La règle unique : un animal marche tout droit ; s'il se cogne, il fait demi-tour.

| Monde | Panneau ou objet nouveau | Idée de programmation |
|---|---|---|
| La ferme | flèche | une instruction sert à tous ceux qui passent ; prévoir, corriger |
| La rivière | trampoline | enchaîner des instructions différentes, l'ordre d'arrivée |
| La plage | flèche de couleur | « si c'est un poussin » (d'abord trié à la main, en direct) |
| La montagne | flèche qui bascule | un état qui change à chaque passage |
| La nuit | bouton et barrière | répéter jusqu'à ce que |

Ces mots ne sont jamais écrits dans le jeu. Quatre façons de jouer alternent : poser, réparer (un seul panneau à tourner), deviner (trois de suite, terrain au hasard), en direct.

- `moteur.js` : les règles, sans affichage. `niveaux.js` : les niveaux, dessinés avec des lettres (légende en tête).
- `scene.js` : la 3D. `jeu.js` : l'interface. `son.js` : musique, bruitages, cris.
- three.js et les icônes viennent de `guide-robot/`.
- `node suivez-la-fleche/tests/verifier.mjs` : chaque niveau a une solution, pas plus courte que prévu, et la nouveauté annoncée est obligatoire dans toutes les solutions (conditions dans `atelier/solutions.mjs`). À relancer après tout changement de niveau.
- `node suivez-la-fleche/tests/jouer.cjs [adresse] [pc|mobile] [a1,b2…]` : un robot joue dans la vraie page.
- `atelier/inventer.mjs` propose des terrains au hasard ; `atelier/modeles.mjs` refait les fichiers 3D.
- Un élève peut laisser un niveau de côté, pas deux. Progression dans `localStorage`, clé `mathenlarge_suivez_la_fleche`.
