# Plan B

Atelier 4e et 3e : un jeu de tactique au tour par tour sur un plan repéré.
Les robots n'ont pas d'armes : ils **transforment** les machines (et leurs attaques), ou les touchent à distance.

| Robot | Notion | Niveau |
| --- | --- | --- |
| Vecto | translation | 4e |
| Miro | symétrie axiale | 4e |
| Pivo | rotation (90° dans les deux sens, 180°) | 4e |
| Compa | théorème de Pythagore (√ d'une somme de carrés) | 4e |
| Zoom | homothétie de rapport 2 ou ½ (puis négatif, avec un module) | 3e |
| Rayo | fonction affine y = ax + b | 3e |

L'élève prévoit l'arrivée avant de lancer. L'action s'exécute toujours vraiment ;
une prévision juste remplit la jauge d'Élan (un robot rejoue), une fausse est expliquée par le robot.

## Travailler dessus

    npm install
    npm run dev        # essai sur http://localhost:4181/plan-b/.tmp/
    npm run check      # types, tests, puis construction de index.html

- `src/moteur/` : règles, missions, casse-tête, progression (sans écran, testé par `tests/`).
- `src/ui/` : scène 3D, partie, écrans, sons. `src/styles.css`, `src/page.html`.
- `src/moteur/missions.ts` : textes et plans des missions. Les casse-tête sont fabriqués par `src/scripts/fabriquer.ts`
  puis triés par `src/scripts/choisir.ts` : chacun est vérifié par un joueur automatique.
- `src/scripts/simuler.ts` et `equilibre.ts` : difficulté des missions et de la Nuit blanche.
- `atelier/` : préparation des modèles 3D (non publiée).

`index.html` est construit : ne pas le modifier à la main. La partie est gardée sous la clé `planb_partie`.
