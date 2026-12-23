# La dernière ombre

Jeu d'horreur et d'évasion en 3D, dans le navigateur, dans un style de jeu en blocs. **3e (14-15 ans).** Environ 30 minutes.
Le collège a fermé sans toi, et quelqu'un d'autre est resté. Pour sortir : sept énigmes de logique et de calcul, un
téléphone qui sert de lampe, les messages de Lina, et l'Ombre, que le bruit attire.

| Énigme | Ce qu'on fait | Ce que ça travaille |
|---|---|---|
| Le cadenas | trois dessins valent trois chiffres, une ligne manque au tableau | déduction, petites équations sans le dire |
| Le casier | trois papiers éliminent des numéros parmi 36 | multiples, parité, tri d'informations |
| Les disjoncteurs | lever 4 interrupteurs sur 8 pour un total exact | calcul mental, ajustement |
| L'horloge | trouver la prochaine sonnerie après minuit | durées |
| Les bidons | obtenir la bonne quantité d'eau avec deux bidons sans traits | recherche, soustractions répétées |
| Le message du mur | compter les absents, puis reculer chaque lettre | codage par décalage |
| La grille | quatre dessins cachés, quatre calculs, un ordre | système de déductions |

Tout est tiré au hasard à chaque partie, avec une seule solution (vérifiée par les tests). Tout se manipule : molettes,
interrupteurs, aiguilles, bidons à faire glisser, disque à tourner. Chaque geste existe aussi en boutons ou au clavier.

La partie est gardée sur l'appareil à chaque étape (bouton « Reprendre » à l'accueil), ainsi que les réglages.

**État : jouable en entier, pas encore relié au site.** La page porte `noindex`, n'est reliée à aucune autre page du site et n'est pas dans le plan du site.

## La peur, avec quelles limites

- Sursauts, poursuite, silhouette qui avance quand on ne la regarde pas. Ni sang, ni arme, ni blessure.
- Un avertissement à l'accueil, et un réglage **« Peur : moins forte »** : ni sursaut, ni cri, et l'Ombre n'attrape jamais.
- Se tromper fait du bruit. À trois erreurs, l'Ombre arrive : on reprend au début de l'énigme, avec les mêmes nombres.
  Répondre au hasard coûte donc quelque chose, sans jamais faire perdre la partie.
- Pas de flash rapide : les lampes baissent lentement. « Mouvements réduits » suit le réglage de l'appareil.
- L'onglet « Aide » du téléphone donne trois indices par énigme. Les solutions sont expliquées à la fin.

## Commandes

```bash
npm install       # une seule fois
npm run dev       # construit et sert le site : http://localhost:4178/la-derniere-ombre/
npm run build     # reconstruit index.html : à lancer après toute modification de src/
npm run check     # typage et tests
node src/scripts/build.ts --autonome   # un seul fichier, .tmp/la-derniere-ombre.html, qui s'ouvre d'un double-clic
```

`index.html` est **fabriqué** : ne pas le modifier à la main. Il a besoin d'un serveur ; la version `--autonome`, non.

## Où est quoi

| Fichier | Contenu |
|---|---|
| `src/enigmes.ts` | tirages, solutions et vérifications des sept énigmes |
| `src/textes.ts` | tous les mots : objectifs, messages, papiers, indices, retours, bilan |
| `src/dessins.ts` | les dessins du code (lune, étoile, œil, main, clé, bougie, crâne) |
| `src/plan.ts` | cotes du collège, portes, reprises, casiers, chemin de la fuite |
| `src/reglages.ts` | réglages et partie gardés sur l'appareil |
| `src/jeu.ts` | déroulement, commandes, scènes |
| `src/joueur.ts` | marche, course, regard |
| `src/son.ts` | ambiances et bruitages |
| `src/monde/` | décor (`lieu.ts`), énigmes à manipuler (`epreuves.ts`), encre violette (`encre.ts`), l'Ombre (`ombre.ts`), la cour (`cour.ts`), lumières (`monde.ts`), avatars (`modeles.ts`), blocs (`outils.ts`) |
| `atelier/modeles.ts` | fabrique `modeles/` à partir des kits libres de Kenney (voir `licences.txt`) |
