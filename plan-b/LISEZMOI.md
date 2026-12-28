# Plan B

Atelier 4e et 3e : un jeu de tactique au tour par tour sur un plan repéré.
Les robots n'ont pas d'armes : ils **transforment** les machines (et leurs attaques), ou les touchent à distance.

| Robot | Notion | Niveau |
| --- | --- | --- |
| Miro | symétrie axiale | 4e |
| Vecto | translation | 4e |
| Pivo | rotation (90° dans les deux sens, 180°) | 4e |
| Compa | théorème de Pythagore (√ d'une somme de carrés) | 4e |
| Zoom | homothétie de rapport 2 ou ½ (puis négatif, avec un module) | 3e |
| Rayo | fonction affine y = ax + b | 3e |

On commence par la symétrie axiale (chapitre 1, Miro seule) : une seule transformation à la fois, sans repère affiché.
Vecto (translation) arrive au chapitre 2, puis les deux jouent ensemble.

**Missions calmes** (`calme: true`) : pas d'attaque annoncée, mais une erreur se paie. L'élève pose un piège (objectif
`prevoir`) ou choisit un réglage ; s'il se trompe, la machine frappe l'immeuble, qui perd un étage sur trois. Au
troisième, il s'effondre et la manche est à refaire. Les étages perdus coûtent des étoiles, donc des briques.
**Missions de combat** : l'élève prévoit l'arrivée avant de lancer. Quatre prévisions justes d'affilée donnent un Élan
(un robot rejoue) ; une fausse vide la jauge, et le robot explique l'erreur.

**Ma ville** (`src/moteur/ville.ts`, `src/ui/cite.ts`) est l'accueil : les briques servent à construire, et chaque
habitant demande une adresse qu'on trouve par la géométrie. Mauvaise adresse : la maison s'écroule, l'étoile est perdue.

**Plateaux** : dans un plan, `~` est une case hors du plateau (elle compte comme le bord) et `T` un obstacle. Les formes sont
proposées et vérifiées par `src/scripts/formes.ts` (missions) et `formes-casses.ts` (casse-tête) ; chaque quartier a son sol
dans `src/ui/sols.ts`.

**Chargement** : seuls la ville, Miro et le Rampant sont attendus au départ ; `Monde.completer()` charge la suite en
fond et `Monde.pret()` attend ce qu'il faut avant une scène. Le décor n'est reconstruit que s'il change.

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
