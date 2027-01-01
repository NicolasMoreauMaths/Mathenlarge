# Le train du jour

Un voyage par jour et par classe (6e, 5e, 4e, 3e), différent selon le jour de la semaine :

| Jour | Voyage | Ce que fait l'élève |
| --- | --- | --- |
| lundi | Tracer la voie | dessine le trajet pour arriver avec le nombre exact |
| mardi | Le croisement | choisit l'heure de départ (3e : place la voie d'évitement) |
| mercredi | Le pont | choisit les poutres qui font la largeur de la rivière |
| jeudi | Le triage | manœuvre les wagons pour les ranger dans l'ordre |
| vendredi | Le tunnel | découvre le calcul caché et le fait à l'envers |
| samedi | Le train bondé | cherche le trajet qui rapporte le plus |
| dimanche | À toi de choisir | un des six |

Trois départs par jour ; le résultat n'est jamais affiché avant de partir. Le décor suit la saison.

- `moteur.js` : gares et plateau de « Tracer la voie ». `voyages.js` : les autres énigmes, la semaine (`SEMAINE_TYPES`) et les notions (`NOTIONS`). Tout vient de la date et de la classe, rien n'est stocké en ligne. **Attention : toute modification change aussi les énigmes des jours passés.**
- `modes.js` : ce que l'élève fait et lit dans chaque voyage.
- `scene.js` : la maquette en 3D. `TRAINS` : les trains du dépôt et le nombre de jours pour les obtenir. `SAISONS` : les décors.
- `jeu.js` : le déroulement commun. Mémoire de l'élève : `mel-train`.
- `accueil/` : le train sur le titre de l'accueil du site (6e à 3e). Images refaites par `atelier/profils.cjs` si `TRAINS` change.
- three.js est partagé avec `guide-robot/lib/`.

Essais : `node tests/enigmes.mjs` vérifie une année d'énigmes pour chaque classe. Modèles et images : `atelier/`.
