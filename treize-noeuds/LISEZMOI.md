# Treize nœuds

Une aventure à la corde. Milo traverse la montagne pour rejoindre Nour, un ami d'enfance à qui il n'a pas répondu
depuis deux ans. Une seule traversée, du premier au dernier pas : ni carte, ni sélecteur de niveau, ni chrono.
Jeu pour les élèves uniquement : ni mode enseignant, ni suivi, ni bilan.

**État : complet et jouable, pas encore publié.** `scripts/publication.py` l'exclut ; retirer la ligne le jour de la sortie.

**L'idée : on réfléchit à l'arrêt, on s'amuse en mouvement.** Devant un grand vide, une pierre gravée donne la position de
l'anneau (4 m à droite, 3 m plus haut). On choisit la longueur de la corde, puis on saute. Trop court : elle retombe. Trop
long : on frôle les ronces de trop près. C'est le théorème de Pythagore, sans son nom.

## Commandes

```bash
npm install
npm run validate     # vérifie toutes les données
npm run robot        # prouve que tout se franchit, et que seule la bonne longueur passe
npm run build        # le jeu : index.html, sw.js, manifest.webmanifest
npm run essai        # un seul fichier, avec sa propre partie : .tmp/treize-noeuds-essai.html
npm test
```

## Où sont les choses

| Dossier | Contenu |
|---|---|
| `src/data/sections/` | le chemin, morceau par morceau : sol, pitons, anneaux, lucioles, feux, scènes |
| `src/data/histoire.json` | scènes, lettres de Nour, pages du carnet, choix, répliques de l'Ombre, tous les mots de l'interface |
| `src/data/physics.json`, `zones.json`, `musique.json`, `audio.json`, `controls.json` | mouvement, décors, son, touches |
| `src/engine/` | mouvement et corde (pur, déterministe), lecture des données, sauvegarde (elle n'expire jamais), son |
| `src/app/` | `game.ts` (la partie), `scene.ts` (le dessin), `ui.ts` (dialogues, lettres, menus), `main.ts` |
| `atelier/` | le robot, les images, la fabrication : rien de cela n'est dans le jeu |

## Quatre règles de contenu

1. **La corde ne ment pas.** Le jeu ne corrige jamais une réponse : la corde atteint l'anneau, ou non.
   Le robot essaie toutes les longueurs à chaque grand lancer ; une seule doit passer.
2. **Additionner ne marche jamais.** L'Ombre, le doute de Milo, propose toujours la somme. Un test le vérifie.
3. **Une erreur déplace l'anneau.** Dans l'histoire, l'Ombre recouvre tout et le brouillard change les mesures.
4. **Pas de mauvais choix** dans la réponse de Milo : les phrases choisies aux feux sont relues à Nour à la fin.

Les aides s'effacent en chemin : le cercle dessiné, puis les carreaux, puis les nombres seuls dans le brouillard.
