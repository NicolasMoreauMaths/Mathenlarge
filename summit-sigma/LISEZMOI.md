# Summit Σ

Plateforme de précision, difficile et juste : une salle = un écran, on meurt, on repart aussitôt.
Les mathématiques sont dans le mouvement, jamais dans une question. Jeu pour les élèves uniquement :
ni mode enseignant, ni suivi, ni bilan.

**État : les trois étapes sont faites.** Le jeu est complet et jouable, au clavier, à la manette et au doigt.
Il n'est pas encore publié : `scripts/publication.py` l'exclut en une ligne, à retirer le jour de la sortie.

**L'idée : on réfléchit à l'arrêt, on s'amuse en mouvement.** Rien ne change avec le temps. Le nombre du renard gagne 1
à chaque dash, et c'est lui qui fait apparaître les blocs et allume les rayons. On calcule avant de partir, puis on s'élance.

## Commandes

```bash
npm install
npm run validate            # vérifie toutes les données (-- --details pour chaque salle)
npm run robot               # le robot refait les salles qui ont changé (-- --medailles recalcule les médailles)
npm run build               # le jeu : index.html, sw.js, manifest.webmanifest
npm run essai               # un seul fichier, toutes les salles ouvertes, partie à part : .tmp/summit-sigma-essai.html
npm run tolerance           # quelles salles pardonnent le moins ?
npm run planches            # une image par chapitre dans .tmp/planches
npm test                    # moteur, maths, partie, son, validateur, dessin
```

## Où sont les choses

| Dossier | Contenu |
|---|---|
| `src/schemas/` | la forme des données (Zod strict) |
| `src/data/` | physique, 4 chapitres, trouvailles, succès, carnet, son |
| `src/maths/` | multiples, signes, vecteurs, symétries, fractions, et le texte des étiquettes |
| `src/content/` | lecture, application d'un tirage, vérification |
| `src/engine/stepPhysics.ts` | le mouvement, une image à la fois ; pur et déterministe |
| `src/engine/maths/` | compteur de dashs, signe, reflet, élan, nombre porté |
| `src/engine/climb.ts` | une montée : morts, tirages, trouvailles, médailles |
| `src/engine/profile.ts`, `storage.ts`, `achievements.ts` | la partie, sa sauvegarde (elle n'expire jamais), les succès |
| `src/engine/audio/` | musique et bruitages fabriqués en direct, sans fichier son |
| `src/app/` | l'interface : `play.ts` (une montée), `room-view.ts` (le dessin d'une salle), `map.ts`, `title.ts`, `menus.ts`, `controls.ts` |
| `src/data/decors.json`, `controls.json`, `art.json` | décor de chaque chapitre, touches, place des images dans la planche |
| `public/` | images, police, icônes, licences |
| `atelier/` | le robot, les planches, la fabrication des images et du jeu : rien de cela n'est dans le jeu |

## Trois règles de contenu

1. **La géométrie reste, les nombres changent.** Chaque salle a plusieurs tirages ; une mort passe au suivant.
   On apprend le geste par cœur, pas la réponse. Le robot rejoue les touches d'un tirage dans les autres :
   si elles passent partout, le validateur refuse la salle.
2. **Lire est gratuit.** Le temps de la salle démarre au premier geste, et le nombre du renard ne bouge pas tant qu'on ne dashe pas.
3. **L'étiquette vient des données.** Une salle ne contient jamais le texte « 6 − 2x » : elle contient les coefficients,
   et le texte en est déduit. Il ne peut donc pas contredire ce qui se passe.

## Modifier une salle

Changer le fichier du chapitre, puis `npm run robot -- --medailles` et `npm run validate`. Une salle modifiée sans
repasser le robot est refusée : le validateur rejoue ses touches, une à une, sur le moteur du jeu. Si le mouvement
lui-même change, augmenter `ENGINE_VERSION` : le robot refait tout, et les anciens fantômes sont oubliés. Le robot n'appuie que 15 fois par seconde : une salle qu'il franchit ne demande jamais un geste à l'image près.

## Élan et tremplin

Sur la piste, le tremplin prend le dash : sans cela, on rattraperait un mauvais calcul en vol. Il revient au sol.

## Le son

Tout est fabriqué en direct, sans fichier son. En découvrant une salle, avant le premier geste, la musique est voilée ;
jamais après une mort. Un bloc qui apparaît se fait entendre d'un ton plus haut.

## Est-ce trop dur ?

`npm run tolerance` compte environ deux minutes. Le robot cherche un passage dans une version sévère de chaque salle
(pics épaissis, dalles plus fragiles), puis le rejoue avec des mains tremblantes. « serré » veut dire qu'il n'a pas trouvé
de passage confortable : à regarder de près, surtout au début d'un chapitre.
