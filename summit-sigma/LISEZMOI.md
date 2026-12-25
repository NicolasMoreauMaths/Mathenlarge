# Summit Σ

Plateforme de précision, difficile et juste : une salle = un écran, on meurt, on repart aussitôt.
Les mathématiques sont dans le mouvement, jamais dans une question. Jeu pour les élèves uniquement :
ni mode enseignant, ni suivi, ni bilan.

**État : étape 2 sur 3 (le moteur).** Le mouvement, les six mécaniques, la partie, la sauvegarde et le son
fonctionnent et sont testés. Étape 3 : l'interface, le vrai dessin, le tactile, la version installable. En attendant,
`npm run banc` fabrique une page d'essai au dessin provisoire.

## Commandes

```bash
npm install
npm run validate            # vérifie toutes les données (-- --details pour chaque salle)
npm run robot               # le robot refait les salles qui ont changé (-- --medailles recalcule les médailles)
npm run banc                # la page d'essai jouable, dans .tmp/banc-essai.html
npm run planches            # une image par chapitre dans .tmp/planches
npm test                    # moteur, maths, partie, son, validateur
```

## Où sont les choses

| Dossier | Contenu |
|---|---|
| `src/schemas/` | la forme des données (Zod strict) |
| `src/data/` | physique, 4 chapitres, trouvailles, succès, carnet, son |
| `src/maths/` | multiples, signes, vecteurs, symétries, fractions, et le texte des étiquettes |
| `src/content/` | lecture, application d'un tirage, vérification |
| `src/engine/stepPhysics.ts` | le mouvement, une image à la fois ; pur et déterministe |
| `src/engine/maths/` | compteur, signe, reflet, élan, nombre porté |
| `src/engine/climb.ts` | une montée : morts, tirages, trouvailles, médailles |
| `src/engine/profile.ts`, `storage.ts`, `achievements.ts` | la partie, sa sauvegarde (elle n'expire jamais), les succès |
| `src/engine/audio/` | musique et bruitages fabriqués en direct, sans fichier son |
| `atelier/` | le robot, les planches et le banc d'essai : rien de cela n'est dans le jeu |

## Trois règles de contenu

1. **La géométrie reste, les nombres changent.** Chaque salle a plusieurs tirages ; une mort passe au suivant.
   On apprend le geste par cœur, pas la réponse. Le robot rejoue les touches d'un tirage dans les autres :
   si elles passent partout, le validateur refuse la salle.
2. **Lire est gratuit.** Le temps de la salle démarre au premier geste, et le compteur part toujours du même nombre.
3. **L'étiquette vient des données.** Une salle ne contient jamais le texte « 6 − 2x » : elle contient les coefficients,
   et le texte en est déduit. Il ne peut donc pas contredire ce qui se passe.

## Modifier une salle

Changer le fichier du chapitre, puis `npm run robot -- --medailles` et `npm run validate`. Une salle modifiée sans
repasser le robot est refusée : le validateur rejoue ses touches, une à une, sur le moteur du jeu. Si le mouvement
lui-même change, augmenter `ENGINE_VERSION` : le robot refait tout, et les anciens fantômes sont oubliés. Le robot n'appuie que 15 fois par seconde : une salle qu'il franchit ne demande jamais un geste à l'image près.

## Le son et le compteur

Un battement du compteur dure exactement quatre pas de musique, et la musique se recale dessus au premier geste. Avant
ce geste elle est étouffée : on entend que le temps est arrêté. Le battement monte d'un ton quand un bloc va apparaître.
