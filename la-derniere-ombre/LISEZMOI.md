# La dernière ombre, La chaise vide et Heure de colle

Un même collège, la nuit, et trois histoires : **La dernière ombre** (`index.html`, 3e, jeu d'horreur), **La chaise vide**
(`chaise-vide.html`, 4e et 3e, sur le harcèlement) et **Heure de colle** (`heure-de-colle.html`, 4e et 3e, cache-cache avec un faux prof à la craie).
On passe de l'une à l'autre par les affiches de l'accueil.

## La dernière ombre

Jeu d'horreur et d'évasion en 3D, dans le navigateur, dans un style de jeu en blocs. **3e (14-15 ans).** Environ 30 minutes.
Le collège a fermé sans toi, et quelqu'un d'autre est resté. Pour sortir : sept énigmes de logique et de calcul, un
téléphone qui sert de lampe, les messages de Lina, et l'Ombre, que le bruit attire.

| Énigme | Ce qu'on fait | Ce que ça travaille |
|---|---|---|
| Le cadenas | trois dessins valent trois chiffres, une ligne manque au tableau, l'étiquette donne l'ordre des quatre molettes | déduction, petites équations sans le dire |
| Le casier | trois papiers éliminent des numéros parmi 36, que l'on barre à la craie sur les portes | multiples, parité, tri d'informations |
| Le groupe de secours | choisir ce que l'on allume (12 ampoules de 40 W…) sans dépasser une puissance maximale | produits, comparaison, optimisation |
| L'horloge | trouver la prochaine sonnerie après minuit | durées |
| La colonne d'eau | deux essais d'une pompe : combien de litres pour que la lampe, qui flotte, arrive juste au bord ? | fonction affine (accroissements, piège de la proportionnalité) |
| Le message du mur | chaque lettre est devenue « rang × 4 + absents » : revenir du nombre à la lettre | image et antécédent, programme de calcul à l'envers |
| La grille | quatre dessins cachés, quatre calculs différents, un ordre | équation, carré, puissance, plus grand diviseur commun |

Tout est tiré au hasard à chaque partie, avec une seule solution (vérifiée par les tests). Tout se manipule : molettes,
interrupteurs, aiguilles, molette de la pompe, touches à lettres. Chaque geste existe aussi en boutons ou au clavier. Une calculatrice s'ouvre à côté des énigmes qui en demandent une.

Dès le premier dessin trouvé, l'Ombre suit l'élève pour de vrai, dans ses pas : la lampe violette cherche, la blanche la repousse.
Il y a deux fins : partir par la dernière porte, ou se retourner et répondre. Les fins vues sont gardées (`la-derniere-ombre-fins`).

Une partie commencée avant un changement d'énigme se reprend au même endroit : seules les énigmes remplacées sont tirées à nouveau (`rajeunir`, dans `src/enigmes.ts`).

L'ambiance sonore des trois histoires démarre dès l'accueil si le navigateur le permet (`../son-au-lancement.js`), sinon au premier geste.

La partie est gardée sur l'appareil à chaque étape (bouton « Reprendre » à l'accueil), ainsi que les réglages.

**Sur le site :** les 3e ont la carte « La dernière ombre », et choisissent leur histoire dans le jeu. Les 4e ont les cartes
« La chaise vide » et « Heure de colle » (affiches `la-chaise-vide-1.webp`, `heure-de-colle-1.webp`, et `-2.webp`) et ne voient pas le jeu d'horreur. À l'accueil (`ateliers.js`, affiche animée `ateliers-affiches/la-derniere-ombre-1.webp` à `-3.webp`).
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
devant les yeux et le jeu attend. Messages, papiers photographiés, plan du collège, brouillon où l'on écrit au doigt ou à la souris, aide, réglages, quitter : tout est dedans.
L'écran est un trou dans l'image 3D, à travers lequel on voit une vraie page (`#telephone`), déformée pour suivre le
modèle : le texte reste net, les boutons sont de vrais boutons. Le fond d'écran est une photo prise dans le jeu ; à chaque
étape, l'Ombre s'y rapproche.

## Lina

À la fin, on apprend que le téléphone de Lina était éteint. Avant cela, rien n'est dit, mais tout peut se remarquer : sa photo
de profil s'assombrit à chaque étape, puis ses yeux deviennent blancs, puis ce n'est plus elle ; « est en train d'écrire… »
sans qu'aucun message n'arrive veut dire que l'Ombre est tout près ; elle envoie une photo de l'élève, de dos, prise à
l'instant dans la pièce. Ses indices, eux, sont toujours justes.

## Les effets d'écran

Validés par Nicolas le 24/12/2026 sur une page d'essai (`npm run banc`), qui sert encore à comparer Avant et Après. La chaise vide n'en a aucun.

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
| La cantine | des tables de 4, 6 ou 8 : aucune chaise vide, et toutes les carafes posées | mise en équation, essais organisés |
| Les trois témoins | interroger trois élèves, puis croiser leurs distances au compas sur le plan du gymnase | cercle, ensemble des points à une distance donnée |
| La frise de la soirée | placer cinq messages à la bonne heure | durées, avant et après |
| Le micro | trouver la seconde où trois voyants s'allument ensemble | multiples communs |

**La lumière raconte l'histoire.** Tout est gris au départ (`src/chaise/couleurs.ts`) ; chaque geste envoie une onde de couleur dans une pièce.
Rayon de lune sur la chaise, néons, projecteurs du gymnase, lampe du CDI, puis le soleil : `src/chaise/lumieres.ts` et `src/chaise/matin.ts`.

**Le Silence** remplace l'Ombre : trois sons (la pluie, l'horloge, les pas) s'éteignent un à un quand on se trompe. Au troisième, tout se tait, et on
reprend l'énigme avec les mêmes nombres. « Peur : moins forte » et les mouvements réduits y sont respectés.
Devant une scène où il faut agir, attendre (24 s, puis 40 s) éteint aussi des sons et fait approcher le Silence, sans jamais attraper personne.

**Les gestes se tiennent.** Relever la chaise, arracher la feuille, demander à un témoin, poser la main, tourner la manivelle : on garde la touche ou le
doigt jusqu'au bout. Une flèche près de l'objectif montre la direction après 14 s sans avancer.

**Anciennes parties.** `completer()` (`src/chaise/enigmes.ts`) ajoute les carafes et les témoins à une partie commencée avant leur arrivée.

**Des mots clairs.** Les dialogues disent ce qui arrive à Noé (moqueries, insultes affichées, sac caché, mise à l'écart), que les autres l'ont vu sans rien dire, et le mot
« harcèlement » est prononcé : pas de sous-entendu qu'un élève de 4e ne comprendrait pas. Aucune insulte n'est montrée ni citée.

**Ce que l'histoire s'interdit**, à garder si on la modifie : Noé n'est jamais un fantôme, un monstre ou un vengeur ; aucune allusion au suicide ;
aucune insulte lisible, aucune image humiliante ; aucun sursaut pendant une scène de harcèlement ; aucun calcul sur la souffrance ; pas de coupable à
trouver ; pas de solution miracle (c'est un adulte prévenu qui prend le relais) ; l'élève qui joue n'est jamais accordé au masculin ou au féminin.
Le 3018 et « Quitter » sont toujours dans le téléphone, et un avertissement est affiché avant d'entrer. Rien n'est envoyé au professeur.

## Heure de colle

Une heure de colle pour un bonhomme dessiné au tableau : le billet, lu dès le début, dit le motif. À 17 h 59, l'heure s'arrête, et un prof à la craie,
M. Malice, veut jouer à cache-cache. À la fin, on comprend qui il est : le dessin lui-même, qui ne voulait pas être effacé. Environ 35 minutes.

| Énigme | Ce qu'on fait | Ce que ça travaille |
|---|---|---|
| La punition | additionner de 1 à 16, 18 ou 20 en assemblant des aimants | somme de Gauss |
| Les trois cache-cache | trouver la règle de ses nombres, écrire les suivants jusqu'à ce qu'il arrive, puis choisir une cachette | suites : double, retrait constant jusqu'aux négatifs, écart qui grandit |
| Les neuf trousses | en salle de sciences, le battant de la cloche est caché dans une trousse d'élève : trouver la plus lourde en deux pesées | stratégie, partage en trois |
| 1, 2, 3, soleil | traverser le hall vers la cantine ; il compte de deux en deux (nombres impairs) et se retourne quand son nombre est premier | nombres premiers |
| Le sac dans le noir | assez de jetons pour en avoir deux pareils à coup sûr ; après « trop », le nombre de couleurs change | principe des tiroirs |
| Le nombre secret | de 1 à 100 en sept essais ; il garde toujours le plus grand côté | dichotomie |
| La dernière craie | jouer contre lui, une, deux ou trois craies ; trois manches, à 6, 11 et 21 craies | multiples de 4, stratégie gagnante |
| Compter à son tour | choisir ce qu'on ajoute à chaque coup pour tomber pile sur 100 au quatrième | équation : départ + 4 × pas = 100 |
| Les trois mots | un seul est faux | logique |

**Se cacher.** On apprend d'abord sans danger, sous le bureau de la B12 (étape `cache1`, fait `essai`) : rond au sol et signe à la craie, bouton « Se cacher »,
fente, « ne bouge plus », sortie. Ensuite, sa suite de nombres reste affichée en haut de l'écran (`#suite`), et la ligne de craie au sol ne se passe
qu'une fois la cachette préparée dans le carnet, page Plan : l'élève écrit les nombres suivants (pavé ou clavier) jusqu'à dépasser la limite, puis choisit une
cachette. Le temps n'avance que si l'on marche ou si l'on attend trop : un trajet coûte un nombre connu de « coups de craie » (même page). Il fouille les
cachettes les plus proches ; il faut la plus éloignée que l'on peut atteindre. Si ses nombres
sont faux, rien ne le dit : l'élève le découvre quand il arrive trop tôt ou fouille sa cachette (« Game over », avec l'erreur). S'il est quand même
dans la bonne cachette, il avance, et une page montre l'erreur et la règle (`erreurCalcul`). Dans la cachette, le premier bruit est pardonné, pas le second.

**Les trousses.** Neuf trousses sur les trois paillasses, à ramasser puis à peser. Une trousse n'est la bonne que si les pesées ne laissent plus qu'elle :
en ouvrir une au hasard fait toujours remettre le battant ailleurs.

**Les réflexes** (`reflexes.ts`, `piles.ts`), que l'on peut couper dans les réglages :
- « Ne bouge plus » : il écoute à la porte. Au clavier et à la souris, ne toucher à rien ; sur téléphone, l'appareil doit rester immobile (capteur de
  mouvement ; il s'adapte dans un bus, et les iPhone demandent l'autorisation au moment d'entrer). Sans capteur, il suffit de ne pas toucher l'écran.
- « Retiens la porte », « Rattrape » : des touches du clavier, ou des ronds sur l'écran.
- Des piles de livres, d'assiettes, de cartons sur le chemin : les frôler les fait vaciller, les renverser coûte un coup de craie.

**Quand il attrape**, un zoom lent sur son sourire, sans cri, puis un « Game over » au tableau noir qui dit pourquoi. On recommence le cache-cache quand on veut ;
si les nombres et la cachette étaient bons et que l'on a seulement bougé, les nombres restent les mêmes. Sinon il en change, et l'erreur est expliquée.
« Peur : moins forte » : ni sursaut, il se tient plus loin et compte deux fois moins vite. « Mouvements réduits » : pas de zoom.

M. Malice est un vrai dessin à la craie, trait par trait (`dessin.ts`), dans trois versions qui alternent pour qu'il tremble. Ne pas accorder l'élève au masculin ou au féminin.

## Commandes

```bash
npm install       # une seule fois
npm run dev       # construit et sert le site : http://localhost:4178/la-derniere-ombre/
npm run build     # reconstruit index.html, chaise-vide.html et heure-de-colle.html : à lancer après toute modification de src/
npm run check     # typage et tests
npm run banc      # page d'essai des effets, .tmp/index.html : Avant / Après, accès direct aux scènes (touches B et N)
node src/scripts/build.ts --banc --autonome   # la même en un seul fichier, .tmp/la-derniere-ombre-essai.html
node src/scripts/build.ts --autonome   # .tmp/la-derniere-ombre.html, .tmp/la-chaise-vide.html et .tmp/heure-de-colle.html, qui s'ouvrent d'un double-clic
```

`index.html`, `chaise-vide.html` et `heure-de-colle.html` sont **fabriqués** : ne pas les modifier à la main. Ils ont besoin d'un serveur ; la version `--autonome`, non.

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
| `src/colle/` | Heure de colle : énigmes, tous les mots (`textes.ts`), cotes et cachettes (`plan.ts`), M. Malice (`dessin.ts`, `malice.ts`), réflexes et capteur (`reflexes.ts`), piles à ne pas renverser (`piles.ts`), décor, énigmes à manipuler, déroulement (`jeu.ts`), page et styles |
| `habillage/` | papiers, coups de pinceau, matières du décor, touches, polices |
| `atelier/objets.py`, `atelier/main.py`, `atelier/textures.py`, `atelier/alleger.ts` | fabriquent `modeles/objets.glb`, `modeles/main.glb`, `habillage/` et `src/icones.ts` à partir de ressources libres (voir `licences.txt`) |
| `atelier/chaise.py`, `atelier/gestes.ts` | fabriquent `modeles/objets2.glb`, `modeles/gestes2.glb` et les avatars de La chaise vide |
| `atelier/colle.py` | fabrique `modeles/objets3.glb`, les objets de Heure de colle |
| `atelier/modeles.ts` | fabrique `modeles/` à partir des kits libres de Kenney (voir `licences.txt`) |
