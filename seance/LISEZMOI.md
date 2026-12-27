# La séance

Thème des trois feuilles « Théorème de Thalès » (3ème) : `4eme_ch8_exercice1.html`, `4eme_ch8_exercice2.html` et `4eme_ch8_exercice3.html`.

L'idée : dans un projecteur, le faisceau qui s'élargit jusqu'à l'écran dessine la figure de Thalès. Chaque exercice réussi donne
un plan d'un film muet, « Le monstre de minuit » (un épisode par feuille). Le monstre n'est que l'ombre d'un jouet placé près d'une lampe.

## Choix de Nicolas

- **Petit triangle en vert, grand triangle en rouge**, sur la figure comme dans les corrections. Ne jamais remplir le grand triangle de vert.
- C'est l'élève qui repère les deux triangles : dans son cahier, ou avec les feutres sous la figure. L'énoncé ne les nomme donc pas.
- Une erreur classique est expliquée (le trapèze pris pour le grand triangle, les deux ailes du papillon tracées d'un coup, le mauvais feutre…).
- **Toute longueur du texte peut être placée sur la figure** : on la touche, puis on touche les deux extrémités du segment. La toucher encore l'enlève.
  Les longueurs trouvées dans les conclusions des corrections se placent aussi.
- « Masquer les visuels » enlève le film et le curseur. Les figures et les feutres restent : ils servent à répondre.
- La page ne défile jamais toute seule. Les rappels (feuille 2) sont repliés au départ.

Le repérage n'est pas numéroté, pour garder les numéros des questions, et ne compte pas dans la progression.

## Les fichiers

- `seance.js` : la fiche, les feutres (messages d'erreur dans `ferme()`), le curseur et le film.
- `seance.css` : la mise en page et l'impression.
- `plan1-3.mp4` : épisode 1, plan 3 (et son image `.webp`). `film1.mp4` : l'épisode entier. `images1.webp` : la pellicule de la barre du haut, une image par question.
- `hero.webp`, `feutre-vert.webp`, `feutre-rouge.webp`, `camion.webp` : la bannière, les feutres, la camionnette de la feuille 2.

## Changer une figure

Une figure est un dessin SVG dans la page. Le script lit, sur `<div class="salle">` :

- `data-centre="x,y,k"` : le sommet commun, puis le rapport d'agrandissement (négatif pour un papillon) ;
- `data-points="S:46.0,242.0 …"` : les points que l'on peut toucher ;
- `data-droites="SJT SIR TR JI"` : les points alignés, dans l'ordre. Un trait de feutre n'est possible que sur ces droites ;
- `data-deja="AC BC"` (facultatif) : les longueurs déjà écrites sur la figure, qu'on n'a pas à placer ;
- `data-petit="SJI"` et `data-grand="STR"` : les deux triangles.

Les longueurs sont repérées toutes seules dans le texte (« AB = 5 cm », « AB mesure 5 cm ») et leur place est calculée. Rien à écrire de plus.

Si l'on ajoute une question, refaire `images1.webp` avec une image de plus.

## Refaire le film

Dans `atelier/` (adapter les chemins du début ; `film.py` utilise `aire-de-jeux/atelier/outils.py`) :

1. `python film.py <plan> 0 36 1 640 14` calcule un plan image par image (1 à 5, puis 21 à 24, puis 31 à 34) ;
2. `node cartons.js` écrit les cartons ;
3. `bash montage.sh 2 21 22 23 24` monte l'épisode 2 ;
4. `python pellicule.py` refait les images de la barre du haut.

`banniere.py` et `feutre.py` font la bannière et les feutres.

## Sources (toutes CC0)

- Le jouet : « Albertosaurus » (OpenGameArt).
- Le projecteur : Poly Haven (`filmstrip_projector_8mm`).
- La ville, les personnages et les véhicules : Kenney (City Kit Commercial, Mini Characters, Car Kit).
- Polices Limelight et Figtree : SIL Open Font License.
