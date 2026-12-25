# Les effets de combo du Cube

`../jeu_cube.html` est un fichier unique, écrit à la main. Ce dossier ne contient que ses grands effets : flammes, éclairs,
ondes de choc, vitre brisée, feu d'artifice final. Ils sont chargés après la page, dans un fichier à part.

**`effets.js` est construit : ne jamais le modifier à la main.** Seuls `effets.js` et `licences.txt` sont publiés.

```bash
npm install          # la première fois
npm run build        # reconstruit effets.js et met à jour son numéro de version dans ../jeu_cube.html
npm run essai        # essaie les effets dans un vrai navigateur (Playwright)
```

| Combo | Effets |
|---|---|
| 8 (×2) | bleu électrique : petits arcs, traînée derrière la tranche qui tourne |
| 16 (×3) | flammes orange derrière le cube, air qui tremble, bas de la piste en feu (mode rythme) |
| 24 (×4) | flammes roses et rouges, éclairs qui tombent |
| 50 | flammes violettes, comètes qui tournent autour du cube (les points restent à ×4) |
| 100 | flammes dorées, une troisième comète |
| brisé (dès 8) | le cube se fend comme une vitre |

| Fichier | Rôle |
|---|---|
| `src/entree.js` | tous les effets ; en haut, les seuils, les couleurs et les quantités |
| `src/verre.js` | la déformation de l'image (ondes, chaleur, éclats de verre) |
| `src/scene.js` | la toile PixiJS, les particules, la mesure de vitesse |
| `src/planche.py` | fabrique la planche d'images à partir des originaux (voir `licences.txt`) |

Dans `jeu_cube.html`, tout passe par l'objet `Plus`. Quand il n'a pas d'effets à montrer (réglage « Effets calmes », appareil
sans carte graphique ou trop lent, fichier absent), le jeu garde ses effets simples : ne pas les supprimer.
