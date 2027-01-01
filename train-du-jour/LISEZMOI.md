# Le train du jour

Une énigme de calcul par jour et par classe (6e, 5e, 4e, 3e). L'élève trace la voie du train de la gare de départ à l'arrivée. Chaque gare traversée change le nombre de voyageurs ; il faut arriver avec le nombre exact. Trois départs par jour, le résultat n'est jamais affiché avant de partir : calculer est plus rapide que deviner.

- `moteur.js` : les règles et la fabrication des énigmes. Tout vient de la date et de la classe, rien n'est stocké en ligne. Changer les gares d'une classe : `DESC`. Changer la difficulté de la semaine : `SEMAINE`. **Attention : toute modification change aussi les énigmes des jours passés.**
- `scene.js` : la maquette en 3D. `TRAINS` : les trains du dépôt et le nombre de jours pour les obtenir.
- `jeu.js` : le déroulement. Mémoire de l'élève : `mel-train`.
- three.js est partagé avec `guide-robot/lib/`.

Essais : `node tests/enigmes.mjs` vérifie une année d'énigmes pour chaque classe. Modèles et images : `atelier/`.
