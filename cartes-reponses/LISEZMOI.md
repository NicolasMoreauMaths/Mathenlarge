# Cartes-réponses

Page : `cartes-reponses.html` (professeur, non référencée). L'élève lève une carte en papier, la lettre choisie en haut ; la caméra lit toute la classe.

| Fichier | Rôle |
|---|---|
| `cartes-reponses.js`, `.css` | la page : série, impression, projection, téléphone, bilan |
| `motifs.js` | les 40 motifs. **Ne jamais les changer** : les cartes déjà imprimées ne seraient plus lues |
| `lecteur.js`, `lecteur-worker.js` | trouve les cartes dans une image (aucune bibliothèque) |
| `camera.js` | caméra en continu ; une réponse compte après deux lectures identiques |
| `liaison.js` | relie ordinateur et téléphone (Firebase « mission-cv ») |
| `../cartes-reponses-firestore.rules` | bloc à ajouter aux règles Firebase |

## Données
Un numéro de carte et une lettre, rien d'autre. La séance est dans `sessionStorage` et dans `/seances/{code}`, effacée à la fin (illisible sans connexion après 6 h). Les images ne quittent pas l'appareil. Seules les questions préparées restent, dans `localStorage` (`mel-cartes-series`).

## Sans Internet
« Cet appareil seul » marche hors ligne une fois la page chargée. Pour l'ouvrir sans aucun réseau, ses fichiers doivent être ajoutés au cache de `sw.js`.

## Essais
`?emulateur=1` utilise les émulateurs Firebase (auth 9099, firestore 8080, projet `demo-mission-cv`).
Images de synthèse, 30 cartes de 2 à 8 m, 1920 × 1080, une seule image : 89 à 96 % lues en moitié de feuille, 94 à 98 % en grande carte, aucune réponse fausse.
