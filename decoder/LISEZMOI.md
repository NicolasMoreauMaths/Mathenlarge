# Décoder un énoncé

Page `decoder-un-enonce.html` (6e, 5e, 4e, 3e) : 48 problèmes, 12 par niveau, en cinq temps (surligner, dessiner, estimer, calculer, répondre).
`?niv=6e`, `?niv=5e`, `?niv=4e` ou `?niv=3e` ouvre directement un niveau.

- `problemes.js` : énoncés, nombres tirés au sort, schémas attendus, calculs acceptés, erreurs classiques, indices (format expliqué en tête).
- `moteur.js` : le déroulé. Sauvegarde locale : clé `mel-decoder` (niveau choisi, problèmes finis).
- `tests/calculs.cjs` : recalcul indépendant, 200 tirages par problème. `tests/jouer.cjs [largeur]` : joue tout avec de vrais clics.
- `atelier/` et `tests/` : non utilisés par la page.

## Licences

- Objets (autocollants) et bois du bureau : modèles et texture Poly Haven, CC0. Rendus avec three.js par `atelier/`. Le nom du fichier est celui du modèle : `croissant.webp` vient de https://polyhaven.com/a/croissant.
- Feutres : ceux du dossier `seance/`, recolorés.
- `rough.js` (tracé à main levée) : Rough.js 4.6.6 de Preet Shihn, licence MIT, texte dans `LICENCE-rough.txt`.
- Polices Caveat Brush et Nunito : licence OFL, déjà sur le site.
