# Le quiz en direct

- `quiz-prof.html` : le professeur prépare, lance et projette. Page non référencée, ouverte depuis l'espace professeur.
- `quiz.html` : l'élève. On y entre depuis l'accueil : sa classe, Le Starter, « Le Quiz » (`data.js`, champ `direct` : ne compte pas dans la progression) : il entre tout seul dans la partie ouverte par le professeur, ou attend qu'elle s'ouvre. L'adresse `mathenlarge.fr/quiz` et le QR code marchent aussi.
- `quiz-direct-firestore.rules` : le bloc à coller une fois dans les règles du projet Firebase « mission-cv ».

## Fichiers

| Fichier | Rôle |
|---|---|
| `prof.js`, `prof.css` | préparer une série, régler, lancer ; le style du tableau |
| `tableau.js` | la partie : salon, question, révélation, correction, classement, podium, bilan |
| `eleve.js`, `saisie.js`, `eleve.css` | le téléphone : code, avatar, réponse, rideau entre deux élèves |
| `series.js` | d'où viennent les questions |
| `juger.js` | corriger une réponse, dire pourquoi elle est fausse |
| `liaison.js` | Firebase, ou la même chose dans la page (« Essayer seul », sans Internet) |
| `commun.js`, `commun.css`, `icones.js` | avatars, maths, sons, panneaux de bois |
| `starters/` | les Starters des 7 niveaux, **fabriqués** par `atelier/starters.ts` |
| `atelier/propositions.mjs` | les mauvaises réponses expliquées des questions « développer, factoriser, équation de droite » |

## Quand un Starter change

La source est la page `<niveau>lestarterfinal.html`. Après une correction :

```
node quiz-direct/atelier/starters.ts
node quiz-direct/tests/starters.test.ts
```

Le second compare les 224 Starters aux pages : nombre de questions, réponse juste, mauvaises réponses différentes de la bonne.
(Il faut Node 22.18 ou plus. La façon de répondre vient de `grande-plongee/src`.)

## Essais

```
node quiz-direct/tests/tout.test.cjs 4e            chaque question au tableau (1280) et sur un téléphone (375)
npm i firebase-tools@14 firebase @firebase/rules-unit-testing     dans un dossier à part, FB ; Java est nécessaire
cp quiz-direct/tests/firebase.json $FB ; cd $FB
npx firebase emulators:exec --only firestore,auth --project demo-mission-cv "node <dépôt>/quiz-direct/tests/regles.test.mjs"
npx firebase emulators:exec --only firestore,auth --project demo-mission-cv "node <dépôt>/quiz-direct/tests/partie.test.cjs"
```

À la main : `?emulateur=1` sur les deux pages.

## Ce qui est en ligne, et combien de temps

Le nom du Starter, les numéros d'avatars, des clés tirées au hasard, les réponses (des chiffres). Aucun nom, aucun texte écrit par un élève.
Effacé quand le professeur touche « Terminer ». Une partie oubliée devient illisible après 6 heures et s'efface à l'ouverture suivante.
La bonne réponse reste dans la page du professeur jusqu'à la révélation.

Un élève n'a pas de compte : quelqu'un qui ouvre la page pendant la partie peut y entrer et prendre des avatars.
Une seule partie à la fois : la salle est toujours la même (`SALLE` dans `liaison.js`).
Le professeur touche un avatar pour le retirer, et ferme les arrivées avec le cadenas.

Dépense : environ 2 000 lectures et 370 écritures pour 30 élèves et 10 questions. L'offre gratuite (50 000 et 20 000 par jour,
partagées avec les autres outils de « mission-cv ») permet une vingtaine de parties par jour.

## À deux sur un téléphone

Chacun son avatar et ses points. L'un répond, le rideau se ferme, on passe le téléphone, l'autre répond.
- L'écran n'est pas coupé en deux : le voisin verrait le doigt, et un pavé avec une fraction ne tient pas dans une moitié de téléphone.
- Celui qui commence change à chaque question.
- Le temps du second est compté à partir de la réponse du premier.
- Si le temps finit avant le second, toute la classe reçoit une rallonge, une fois.

## Points

100 par réponse juste, plus 20 au maximum pour la vitesse (réglable : 0, 20 ou 50). Heures du serveur, jamais celles des téléphones.
Le classement ne montre que les cinq premiers.
