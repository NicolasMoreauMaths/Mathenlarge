# L'Archipel effacé (4e et 3e)

Un jeu d'exploration en 3D. La carte a été effacée, et le monde est devenu du papier. L'élève navigue d'île en île, mesure avec une corde (et un sextant en 3e), calcule, puis le jeu exécute **exactement** le nombre donné : l'échelle trop courte s'arrête avant la corniche, l'eau déborde, le radeau tape dans la porte. Une île bien mesurée retrouve ses couleurs.

- 9 îles, 3 relevés par île, deux versions (4e et 3e), nombres tirés au hasard.
- Après le premier port, l'ordre est libre. Deux relevés justes suffisent pour une île, le troisième est plus difficile. Le Dernier Phare s'ouvre après 5 îles.
- Aide : une piste, puis un coup de pouce, puis la méthode après 3 erreurs (et ensuite d'autres nombres). Aucune pénalité.
- Une étoile = un relevé juste du premier coup, sans piste.
- La partie est gardée dans `archipel-efface` (localStorage), une progression par classe.

| Île | 4e | 3e |
|---|---|---|
| Port-Juste | Échelles | Échelles |
| Les Deux-Falaises | Pythagore | Pythagore |
| L'île aux Géants | Thalès | Thalès, triangles semblables |
| Le Vieux Phare | Réciproque et contraposée de Pythagore | Trigonométrie |
| L'île aux Citernes | Volumes | Volumes, agrandissement |
| Le Passage des Marées | Vitesse | Vitesse |
| Le Comptoir de la Balance | Équations | Équations, inéquations |
| L'île aux Feux | Repérage, translation, symétrie centrale | Fonctions affines |
| Le Dernier Phare | Tout, sans dire quel outil prendre | Pareil |

## Où changer quoi

| Pour changer… | Fichier |
|---|---|
| les questions, les nombres, les messages d'erreur, les pistes, les rédactions, les liens vers les leçons | `src/maths.js` |
| les dialogues, le journal, les nombres des bouteilles | `src/recit.js` |
| ce qui se passe dans chaque scène | `src/sites.js` |
| la mer, les îles, le ciel, les couleurs | `src/monde.js` |
| les figures du carnet et la grande carte | `src/dessins.js` |
| la navigation, le carnet, les menus | `src/main.js` |
| les sons | `src/son.js` |
| la page et sa mise en forme | `src/page.html`, `src/style.css` |

`index.html`, `jeu.js` et `style.css` (à la racine du dossier) sont fabriqués : ne pas les modifier à la main.

## Commandes

```bash
npm install
npm run build        # refait index.html, jeu.js et style.css
npm test             # les maths : 54 relevés, 400 tirages chacun
```

Le robot joue tous les relevés dans un vrai navigateur (site servi sur le port 4300) :

```bash
node tests/robot.cjs bureau 4      # ou : tel 3
```

## Retirer l'atelier du menu

Supprimer sa ligne dans `ateliers.js` (à la racine du site).
