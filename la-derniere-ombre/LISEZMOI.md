# La dernière ombre

Jeu à frissons en 3D, dans le navigateur, dans un style de jeu en blocs. Le collège a fermé sans toi : il faut
trouver la sortie avec une lampe, des ombres et Lina au talkie-walkie. **Théorème de Thalès, 3e.** Environ 15 minutes.

Rien ne se tape dans une case. **La réponse est un geste** (placer le lapin, rouler le squelette, lever la grille),
et c'est la lumière qui corrige : les ombres et la photo affichées sont les vraies, calculées dans le décor.

1. **Le lapin** : on mesure AB, MN et BC, puis on place la peluche à la bonne distance AM de la lampe pour que son
   ombre remplisse la silhouette sur la porte.
2. **La photo d'Oscar** : un appareil photo géant, avec un petit trou devant et une vitre derrière. On roule le
   squelette du labo à la bonne distance AB du trou pour que son image, à l'envers, remplisse la silhouette.
   C'est la configuration papillon.
3. **La créature** : une ombre de 2 à 3 m derrière une vitre. L'écran de surveillance donne les distances en
   carreaux, la règle donne la hauteur de l'ombre. On cherche la vraie hauteur MN pour ouvrir la grille juste assez.

Entre les énigmes : un couloir effondré à traverser en sautant, et six étoiles à ramasser.

L'ardoise garde les mesures et le dessin. Son outil « Égalité » fait ranger AB, AM, BC et MN dans deux quotients, en
glissant ou en touchant les cartes : le jeu dit si l'égalité est juste, puis la réécrit avec les mesures. L'outil est
facultatif. La calculatrice, les indices et la leçon sont à côté.

La partie est gardée sur l'appareil à chaque étape (bouton « Reprendre » à l'accueil), ainsi que les réglages :
volumes, lumière, durée des textes, mouvements, regard, finesse de l'image.

**État : jouable en entier, pas encore relié au site.** La page porte `noindex`, n'est reliée à aucune autre page du site et n'est pas dans le plan du site.

## La peur, avec quelles limites

- Aucun sursaut, aucun bruit soudain, ni sang ni violence ; un avertissement avant d'entrer ; un mode « Moins sombre ».
- Se tromper ne fait jamais perdre : la lampe baisse, on entend des pas au loin, et on recommence.
- Au bout de trois essais ratés, la correction s'affiche et les mesures changent : on ne trouve pas en tâtonnant, et
  personne ne reste bloqué. Au bout de trois chutes, des planches apparaissent au-dessus du trou.
- Les lampes fatiguées varient lentement, sans clignoter. « Réduire les animations » de l'appareil est respecté.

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
| `src/maths.ts` | tirages, Thalès, verdicts, reconnaissance des erreurs classiques, calculatrice |
| `src/textes.ts` | tous les mots : objectifs, Lina, indices, retours, correction, dessin de l'ardoise |
| `src/plan.ts` | cotes du collège, blocs à sauter, étoiles |
| `src/ardoise.ts` | ardoise : dessin, égalité, calculatrice, indices |
| `src/reglages.ts` | réglages et partie gardés sur l'appareil |
| `src/jeu.ts` | déroulement, commandes, scènes |
| `src/joueur.ts` | marche, saut, caméra |
| `src/monde/` | salles (`lieu.ts`), lumières et énigmes (`monde.ts`), labo photo (`labo.ts`), ombres (`ombres.ts`), avatars (`modeles.ts`), blocs (`outils.ts`) |
| `atelier/modeles.ts` | fabrique `modeles/` à partir des kits libres de Kenney (voir `licences.txt`) |

## Règles du calcul

- Ombres : A est la lampe au sol, M le pied et N le sommet de l'objet, B le bas et C le haut de l'ombre.
- Labo : A est le trou, B les pieds et C le haut du crâne d'Oscar, M et N leurs images sur la vitre. A est entre M et B.
  (MN) et (BC) sont verticales, donc parallèles : AB/AM = AC/AN = BC/MN.
- Tous les tirages tombent juste, au cran de réglage près. Un cran à côté est refusé.
- Les objets ont une épaisseur. `decalage()` les avance de quelques centimètres pour que le haut de leur ombre soit
  exactement celui de la figure ; `mesurerOmbre()` et `mesurerImage()` permettent de le vérifier.
- La correction suit la leçon `3eme_ch5_lecon1.html` : « On a / Or / Donc », grand triangle en haut.
