# Summit Σ

Plateforme de précision, difficile et juste : une salle = un écran, on meurt, on repart aussitôt.
Les mathématiques sont dans le mouvement, jamais dans une question. Jeu pour les élèves uniquement :
ni mode enseignant, ni suivi, ni bilan.

**État : étape 1 sur 3 (les données).** Il n'y a encore rien à jouer. Étape 2 : le moteur, la sauvegarde, le son,
les tests. Étape 3 : l'interface, le rendu, le fantôme, les aides, la version installable.

## Commandes

```bash
npm install
npm run validate            # vérifie toutes les données (-- --details pour chaque salle)
npm run robot               # le robot refait les salles qui ont changé (-- --medailles recalcule les médailles)
npm run planches            # une image par chapitre dans .tmp/planches
npm test                    # le validateur attrape-t-il bien les fautes ?
```

## Où sont les choses

| Dossier | Contenu |
|---|---|
| `src/schemas/` | la forme des données (Zod strict) |
| `src/data/` | physique, 4 chapitres, trouvailles, succès, carnet |
| `src/maths/` | multiples, signes, vecteurs, symétries, fractions, et le texte des étiquettes |
| `src/content/` | lecture, application d'un tirage, vérification |
| `atelier/` | le robot qui franchit les salles et les planches. Ce n'est **pas** le moteur du jeu |

## Trois règles de contenu

1. **La géométrie reste, les nombres changent.** Chaque salle a plusieurs tirages ; une mort passe au suivant.
   On apprend le geste par cœur, pas la réponse. Le robot rejoue les touches d'un tirage dans les autres :
   si elles passent partout, le validateur refuse la salle.
2. **Lire est gratuit.** Le temps de la salle démarre au premier geste, et le compteur part toujours du même nombre.
3. **L'étiquette vient des données.** Une salle ne contient jamais le texte « 6 − 2x » : elle contient les coefficients,
   et le texte en est déduit. Il ne peut donc pas contredire ce qui se passe.

## Modifier une salle

Changer le fichier du chapitre, puis `npm run robot` et `npm run validate`. Une salle modifiée sans repasser le robot
est refusée. Le robot n'appuie que 15 fois par seconde : une salle qu'il franchit ne demande jamais un geste à l'image près.
