# Duel de monstres

Un combat au tour par tour entre deux monstres. Rien n'est écrit en dur : le code ne contient aucun nom
de monstre, d'attaque, de type, ni aucune valeur de dégâts.

| Quoi | D'où ça vient |
|---|---|
| Monstres, attaques, types, états, formules de réglage, français, images, animations, sons, musiques, police | [Tuxemon](https://github.com/Tuxemon/Tuxemon), jeu libre |
| Cadres, boutons, bannière, curseurs des menus | [Tiny RPG GUI](https://opengameart.org/content/tiny-rpg-dragon-regalia-gui) de tiopalada (CC0) |
| Affichage, animations, son | [Phaser](https://phaser.io) 3.90.0 (`phaser.min.js`) |
| Choix du duel, attaques, niveaux, décor, positions, durées, textes manquants | `duel.json` |

## Changer le combat

Modifier `duel.json`, puis, avec une copie de Tuxemon sur la machine :

```bash
git clone --depth 1 https://github.com/Tuxemon/Tuxemon /tmp/tuxemon
python3 importer.py /tmp/tuxemon    # demande PyYAML, Pillow et ffmpeg
node tests/simuler.js               # équilibrage : l'ordinateur joue 20 000 combats
```

`importer.py` récupère tout seul les images et les sons utiles et réécrit `ressources/`, `donnees.json` et
`CREDITS.md` (ne pas les modifier à la main). Il prévient si une attaque n'est pas connue du monstre ou pas traduite.

## Code

- `moteur.js` : les règles. Chaque effet Tuxemon géré est une petite fonction (`damage`, `multiattack`, `give`,
  `appear`, et les états `burnt`, `poisoned`, `recover`). Un effet inconnu est signalé au lancement.
- `scene.js` : l'affichage Phaser. `jeu.js` : le déroulement et les boutons.

Écarts avec Tuxemon : PV multipliés par `facteur_pv` pour que le duel dure environ 7 tours, pas de goûts ni de
points d'entraînement, et un adversaire plus simple (`adversaire` dans `duel.json`).

Le jeu se lance depuis un site (`python3 -m http.server`), pas en ouvrant le fichier directement.
Les fiches Tuxemon sont sous licence GPL 3.0, les images et sons surtout sous CC BY-SA 4.0 : voir `CREDITS.md`.
