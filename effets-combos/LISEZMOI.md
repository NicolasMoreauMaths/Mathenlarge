# Les grands effets de combo du Cube

> **La Cordée n'utilise plus ce fichier** depuis le 1er janvier 2027 : ses effets sont dessinés à l'encre, dans
> `../cordee/effets-carnet.js` (voir `../cordee/LISEZMOI.md`). `src/cordee.js` et le tableau « La Cordée » ci-dessous
> restent pour mémoire.

Flammes, éclairs, ondes de choc, feux d'artifice, vitre brisée. Le Cube charge `effets.js` une fois sa page affichée.
S'il manque, si l'appareil est trop lent ou n'a pas de carte graphique, ou si l'élève a choisi les effets calmes, le jeu
garde ses effets simples : ne pas les supprimer.

**`effets.js` est construit : ne jamais le modifier à la main.** Seuls `effets.js` et `licences.txt` sont publiés.

```bash
npm install                        # la première fois
npm run build                      # reconstruit effets.js et met à jour son numéro de version dans ../jeu_cube.html
npm run essai                      # essaie le Cube dans un vrai navigateur (Playwright)
```

## Le Cube : selon la longueur du combo

| Combo | Effets |
|---|---|
| 8 (×2) | bleu électrique : petits arcs, traînée derrière la tranche qui tourne |
| 16 (×3) | flammes orange derrière le cube, air qui tremble, bas de la piste en feu (mode rythme) |
| 24 (×4) | flammes roses et rouges, éclairs qui tombent |
| 50 | flammes violettes, comètes qui tournent autour du cube (les points restent à ×4) |
| 100 | flammes dorées, une troisième comète |
| brisé (dès 8) | le cube se fend comme une vitre |

## La Cordée : selon ce que rapporte la cordée

Les niveaux montent pendant le calcul, carte après carte. Ils sont réglés par `paliers` dans `../cordee/src/data/effets.json`.

| Part de l'objectif | Effets |
|---|---|
| 12 % | braises et lueur dorées |
| 30 % | flammes orange derrière les cartes |
| 60 % | flammes rouges, éclairs |
| 100 % (l'étape gagnée d'un coup) | flammes violettes, feux d'artifice |
| 200 % | flammes dorées, plus de feux d'artifice |

## Les fichiers

| Fichier | Rôle |
|---|---|
| `src/cube.js`, `src/cordee.js` | les effets de chaque jeu ; en haut, les couleurs et les quantités |
| `src/verre.js` | la déformation de l'image du cube (ondes, chaleur, éclats de verre) |
| `src/scene.js` | la toile PixiJS, les particules, la mesure de vitesse |
| `src/planche.py` | fabrique la planche d'images à partir des originaux (voir `licences.txt`) |

Dans les jeux, tout passe par l'objet `Plus` (`jeu_cube.html`) et par `cordee/src/ui/effets-plus.ts`.
