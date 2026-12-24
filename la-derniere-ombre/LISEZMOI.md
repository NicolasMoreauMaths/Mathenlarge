# La dernière ombre, et La chaise vide

Un même collège, la nuit, et deux histoires : **La dernière ombre** (`index.html`, 3e, jeu d'horreur) et **La chaise vide**
(`chaise-vide.html`, 4e et 3e, sur le harcèlement ; voir plus bas). On passe de l'une à l'autre par les deux affiches de l'accueil.

## La dernière ombre

Jeu d'horreur et d'évasion en 3D, dans le navigateur, dans un style de jeu en blocs. **3e (14-15 ans).** Environ 30 minutes.
Le collège a fermé sans toi, et quelqu'un d'autre est resté. Pour sortir : sept énigmes de logique et de calcul, un
téléphone qui sert de lampe, les messages de Lina, et l'Ombre, que le bruit attire.

| Énigme | Ce qu'on fait | Ce que ça travaille |
|---|---|---|
| Le cadenas | trois dessins valent trois chiffres, une ligne manque au tableau, l'étiquette donne l'ordre des quatre molettes | déduction, petites équations sans le dire |
| Le casier | trois papiers éliminent des numéros parmi 36, que l'on barre à la craie sur les portes | multiples, parité, tri d'informations |
| Les disjoncteurs | lever 4 interrupteurs sur 8 pour un total exact | calcul mental, ajustement |
| L'horloge | trouver la prochaine sonnerie après minuit | durées |
| Les bidons | obtenir la bonne quantité d'eau avec deux bidons sans traits | recherche, soustractions répétées |
| Le message du mur | compter les absents, puis reculer chaque lettre | codage par décalage |
| La grille | quatre dessins cachés, quatre calculs, un ordre | système de déductions |

Tout est tiré au hasard à chaque partie, avec une seule solution (vérifiée par les tests). Tout se manipule : molettes,
interrupteurs, aiguilles, bidons à faire glisser, disque à tourner. Chaque geste existe aussi en boutons ou au clavier.

La partie est gardée sur l'appareil à chaque étape (bouton « Reprendre » à l'accueil), ainsi que les réglages.

**Sur le site :** les 3e ont la carte « La dernière ombre », et choisissent leur histoire dans le jeu. Les 4e ont la carte
« La chaise vide » (affiche `la-chaise-vide-1.webp` et `-2.webp`) et ne voient pas le jeu d'horreur. À l'accueil (`ateliers.js`, affiche animée `ateliers-affiches/la-derniere-ombre-1.webp` à `-3.webp`).
Il n'apparaît qu'une fois la classe de 3e choisie (`apresChoix`). Le jeu ne passe pas par le cache du site (`sw.js`).
Aucun suivi pour le professeur : le jeu est fait pour les élèves.

## La peur, avec quelles limites

- Sursauts, poursuite, silhouette qui avance quand on ne la regarde pas. Ni sang, ni arme, ni blessure.
- Un avertissement à l'accueil, et un réglage **« Peur : moins forte »** : ni sursaut, ni cri, et l'Ombre n'attrape jamais.
- Se tromper fait du bruit. À trois erreurs, l'Ombre arrive : on reprend au début de l'énigme, avec les mêmes nombres.
  Répondre au hasard coûte donc quelque chose, sans jamais faire perdre la partie.
- Pas de flash rapide : les lampes baissent lentement. « Mouvements réduits » suit le réglage de l'appareil.
- L'application « Aide » du téléphone donne trois indices par énigme. Les solutions sont expliquées à la fin.

## Le téléphone

C'est lui qui remplace tous les menus. L'élève le tient en main ; à l'ouverture (`T`, `Échap` ou le bouton), il monte
devant les yeux et le jeu attend. Messages, papiers photographiés, brouillon où l'on écrit au doigt ou à la souris, aide, réglages, quitter : tout est dedans.
L'écran est un trou dans l'image 3D, à travers lequel on voit une vraie page (`#telephone`), déformée pour suivre le
modèle : le texte reste net, les boutons sont de vrais boutons. Le fond d'écran est une photo prise dans le jeu ; à chaque
étape, l'Ombre s'y rapproche.

## Lina

À la fin, on apprend que le téléphone de Lina était éteint. Avant cela, rien n'est dit, mais tout peut se remarquer : sa photo
de profil s'assombrit à chaque étape, puis ses yeux deviennent blancs, puis ce n'est plus elle ; « est en train d'écrire… »
sans qu'aucun message n'arrive veut dire que l'Ombre est tout près ; elle envoie une photo de l'élève, de dos, prise à
l'instant dans la pièce. Ses indices, eux, sont toujours justes.

## Les effets d'écran (à l'essai)

**Pas encore dans le jeu en ligne** : on les essaie sur une page à part (`npm run banc`). Une fois validés, mettre `EFFETS` à `true` pour
La dernière ombre dans `src/scripts/build.ts`, puis `npm run build`. La chaise vide n'en a aucun, et son fichier ne change pas.

- **La lampe** : motif de vraie ampoule, brume et poussière dans le faisceau ; les yeux et les néons débordent. La lampe violette a sa couleur et sa poussière.
- **L'Ombre approche** (`src/presence.ts`) : à partir de 12 m, l'image grisaille, tremble, décale ses couleurs, et le noir se referme *du côté où elle est*.
  Tout bat avec le cœur que l'on entend. Tout près, on voit son propre souffle.
- **Quand tout s'éteint**, ce qui brillait (ses yeux, un néon) reste imprimé un instant sur la rétine. L'œil se réhabitue ensuite lentement.
- **Alarme, poursuite, capture, cour** : rouge, bords qui filent, visage déformé puis noir, éblouissement du matin puis couleurs chaudes.
- **En gros plan** sur une énigme, l'image d'avant revient telle quelle. La main et le téléphone sont dessinés après les effets : écran net, trou intact.
  Les photos (fond d'écran, Lina) se prennent sans effet.
- « Peur : moins forte » et « Mouvements réduits » : ni déformation, ni battement, ni secousse.

| Niveau | Quand | Ce qu'il fait |
|---|---|---|
| 3, complet | « Image : fine », ou auto sur ordinateur | tout |
| 2, moyen | auto sur écran tactile | halo et brume allégés |
| 1, rapide | « Image : rapide » | l'image qui se dégrade, sans halo ni brume |
| 0 | appareil trop lent, ou qui ne sait pas faire | l'image d'avant les effets |

En automatique, le niveau baisse tout seul si l'image ralentit. Au démarrage, un petit carré gris traverse la chaîne : s'il n'en sort pas bien, le jeu garde son image d'avant.

## La chaise vide

Un élève, Noé, n'est plus venu en classe, et personne n'en parle. Le collège est en gris. Cinq gestes simples lui rendent ses couleurs,
pièce par pièce ; à la fin il fait jour, tout le monde se retourne, et Noé n'est plus seul. Environ 30 minutes, six énigmes :

| Énigme | Ce qu'on fait | Ce que ça travaille |
|---|---|---|
| Le plan de classe | remettre cinq prénoms à leur table | déduction |
| Le casier de Noé | suivre sur un cadran de 0 à 39 | nombres relatifs, tour complet |
| La cantine | des tables de 4 ou de 6, aucune chaise vide | mise en équation, essais organisés |
| Le tableau d'affichage | retrouver les chiffres dont des traits sont éteints | déduction, divisibilité par 3 |
| La frise de la soirée | placer cinq messages à la bonne heure | durées, avant et après |
| Le micro | trouver la seconde où trois voyants s'allument ensemble | multiples communs |

**La lumière raconte l'histoire.** Tout est gris au départ (`src/chaise/couleurs.ts`) ; chaque geste envoie une onde de couleur dans une pièce.
Rayon de lune sur la chaise, néons, projecteurs du gymnase, lampe du CDI, puis le soleil : `src/chaise/lumieres.ts` et `src/chaise/matin.ts`.

**Le Silence** remplace l'Ombre : trois sons (la pluie, l'horloge, les pas) s'éteignent un à un quand on se trompe. Au troisième, tout se tait, et on
reprend l'énigme avec les mêmes nombres. « Peur : moins forte » et les mouvements réduits y sont respectés.

**Ce que l'histoire s'interdit**, à garder si on la modifie : Noé n'est jamais un fantôme, un monstre ou un vengeur ; aucune allusion au suicide ;
aucune insulte lisible, aucune image humiliante ; aucun sursaut pendant une scène de harcèlement ; aucun calcul sur la souffrance ; pas de coupable à
trouver ; pas de solution miracle (c'est un adulte prévenu qui prend le relais) ; l'élève qui joue n'est jamais accordé au masculin ou au féminin.
Le 3018 et « Quitter » sont toujours dans le téléphone, et un avertissement est affiché avant d'entrer. Rien n'est envoyé au professeur.

## Commandes

```bash
npm install       # une seule fois
npm run dev       # construit et sert le site : http://localhost:4178/la-derniere-ombre/
npm run build     # reconstruit index.html et chaise-vide.html : à lancer après toute modification de src/
npm run check     # typage et tests
npm run banc      # page d'essai des effets, .tmp/index.html : Avant / Après, accès direct aux scènes (touches B et N)
node src/scripts/build.ts --banc --autonome   # la même en un seul fichier, .tmp/la-derniere-ombre-essai.html
node src/scripts/build.ts --autonome   # .tmp/la-derniere-ombre.html et .tmp/la-chaise-vide.html, qui s'ouvrent d'un double-clic
```

`index.html` et `chaise-vide.html` sont **fabriqués** : ne pas les modifier à la main. Ils ont besoin d'un serveur ; la version `--autonome`, non.

## Où est quoi

| Fichier | Contenu |
|---|---|
| `src/enigmes.ts` | tirages, solutions et vérifications des sept énigmes |
| `src/textes.ts` | tous les mots : objectifs, messages, papiers, indices, retours, bilan |
| `src/dessins.ts` | les dessins du code (lune, étoile, œil, main, clé, bougie, crâne) |
| `src/plan.ts` | cotes du collège, portes, reprises, casiers, chemin de la fuite |
| `src/reglages.ts` | réglages et partie gardés sur l'appareil |
| `src/site.ts` | XP gagnée sur Mathenlarge par énigme résolue et pour la fin de l'histoire, une seule fois (`../xp-ateliers.js`) |
| `src/jeu.ts` | déroulement, commandes, scènes |
| `src/joueur.ts` | marche, course, regard |
| `src/son.ts` | ambiances et bruitages |
| `src/page.html`, `src/styles.css` | page du téléphone, papiers, boutons au pinceau, accueil |
| `src/brouillon.ts` | la feuille de brouillon du téléphone |
| `src/monde/craie.ts` | les croix à la craie sur les casiers |
| `src/monde/main.ts` | la main et son téléphone, objets ramassés |
| `src/monde/` | décor (`lieu.ts`), énigmes à manipuler (`epreuves.ts`), encre violette (`encre.ts`), l'Ombre (`ombre.ts`), la cour (`cour.ts`), lumières (`monde.ts`), avatars (`modeles.ts`), blocs (`outils.ts`) |
| `src/monde/effets.ts`, `src/effets.css` | les effets d'écran, et ce qu'ils remplacent dans la page |
| `src/presence.ts` | où est l'Ombre, de quel côté, le battement du cœur : ce que l'histoire demande à l'image |
| `src/banc.ts` | la page d'essai des effets, jamais dans le jeu |
| `src/monde/pieces.ts` | les meubles et objets communs aux deux collèges |
| `src/histoires.ts` | le choix de l'histoire, à l'accueil |
| `src/chaise/` | La chaise vide : énigmes (`enigmes.ts`), tous les mots (`textes.ts`), cotes (`plan.ts`), décor (`lieu.ts`), énigmes à manipuler (`epreuves.ts`), élèves (`gens.ts`), couleurs, lumières, matin, déroulement (`jeu.ts`), page et styles |
| `habillage/` | papiers, coups de pinceau, matières du décor, touches, polices |
| `atelier/objets.py`, `atelier/main.py`, `atelier/textures.py`, `atelier/alleger.ts` | fabriquent `modeles/objets.glb`, `modeles/main.glb`, `habillage/` et `src/icones.ts` à partir de ressources libres (voir `licences.txt`) |
| `atelier/chaise.py`, `atelier/gestes.ts` | fabriquent `modeles/objets2.glb`, `modeles/gestes2.glb` et les avatars de La chaise vide |
| `atelier/modeles.ts` | fabrique `modeles/` à partir des kits libres de Kenney (voir `licences.txt`) |
