# Direction artistique : bureau administratif rétro-moderne

Demandée par Nicolas le 23/12/2026, refaite en 3D à sa demande les jours suivants.

## Palette

| Rôle | Couleur |
|---|---|
| Bureau (tapis gris-vert / bois sombre) | `#2c332e` / `#3d352e` |
| Copies (papier jauni / carton kraft) | `#f4edd8` / `#e8dcc0` |
| Encre | `#1f2421` |
| Tampon REFUSÉ | `#b3261e` |
| Tampon VALIDÉ | `#1f6f43` |
| Alertes et directives | `#c58b1a` |

Contrastes mesurés (il faut au moins 4,5 pour du texte courant, 3 pour du grand texte) :

| | papier `#f4edd8` | kraft `#e8dcc0` | tapis `#2c332e` | bois `#3d352e` |
|---|---|---|---|---|
| encre | 13,5 | 11,6 | 1,2 | 1,3 |
| rouge | 5,6 | 4,8 | 2,0 | 1,8 |
| vert | 5,3 | 4,5 | 2,1 | 2,0 |
| ambre | **2,5** | **2,2** | 4,4 | 4,1 |
| papier | – | – | 11,1 | 10,3 |

À en retenir :
- **l'ambre ne sert jamais de couleur de texte sur le papier** : c'est un fond (onglet, étiquette) avec
  du texte à l'encre (5,3) ;
- le rouge et le vert ne s'écrivent que sur papier ou kraft, jamais directement sur le bureau ;
- sur le bureau, le texte est couleur papier ;
- jamais la couleur seule : les tampons portent leur mot, la ligne fautive a aussi une marque.

## Typographie

- **Machine à écrire** (JetBrains Mono ou Courier Prime, sinon monospace) : numéros de dossier,
  tampons, règles, ticket. Les deux polices sont déjà hébergées dans `polices/google/`.
- **Serif lisible ou sans-serif nette** : énoncés, lignes de calcul, explications.

## Un seul monde, en trois dimensions

Depuis décembre 2026, tous les écrans partagent le même décor : images de synthèse faites avec des modèles libres
(CC0, auteurs dans `licences.txt` et `sons/credits.txt`), rangées dans `images/` et `sons/`.

- **Le guichet** (`src/scene/decor.ts`, `src/scene/office.ts`, `src/ui/desk.ts`) : le visiteur entre, se présente à la vitre, pose sa
  copie ; la caméra descend sur le bureau. Tout se fait sur la copie : surligner la ligne, cocher le motif sur la
  fiche agrafée, tamponner. Une faute donne un ticket d'avertissement imprimé, à signer, puis épinglé au tableau.
- **La radio** (`src/ui/radio.ts`) est un objet du bureau : on la prend en main pour changer de station (touche T) ou de volume.
  Chaque visiteur a sa station préférée : quand elle passe, il danse en mesure, dans la file comme au guichet.
- **Le tableau de souvenirs** (`src/ui/memories.ts`) : chaque rencontre laisse une photo, différente selon le choix fait. Elle se
  punaise au mur ; un clic sur le liège (ou « Tes souvenirs » à l'accueil et dans le menu du téléphone) l'ouvre en grand.
- **Le fleuve** (`src/scene/river.ts`) : matin, chantier du soir et nuit. Les grues posent les pièces gagnées **en fin de
  journée**, jamais pendant les copies. En face, la maison est le but du voyage :
  elle s'allume et se décore en cinq étapes, à mesure que le pont avance (`houseStage`).
- **Le salon** (`src/scene/room.ts`) : les dépenses cochées changent l'image tout de suite.
- **Les objets achetés** le soir sont sur le guichet le lendemain, de face comme de dessus.
- **Les menus** sont des objets du même monde (`src/ui/skin.css`) : cadre vert à coins de laiton, boutons en relief, cases en bois.
  Jamais d'emoji ni de symbole de police : toutes les icônes sont des rendus 3D réunis sur `images/icones.webp`.
- **Un calcul tient toujours sur une ligne** : l'écriture rétrécit avant de couper (`oneLine` dans `src/ui/copy.ts`).
- Sans carte graphique, le même décor s'affiche en images fixes.

## Bulles

- la pointe vise la personne qui parle ; la bulle se place à côté du visage sur ordinateur, dessous sur téléphone ;
- jamais hors de l'écran, sous un papier ou sur les boutons, et rien ne se pose par-dessus une bulle.

## Mouvement

- tout est coupé si l'appareil demande moins d'animations (`prefers-reduced-motion`) ou si le réglage « Animations »
  est décoché ;
- rien ne bouge près des calculs pendant qu'on les lit.

## Contrainte prioritaire

Lisibilité des calculs et des fractions sur tablette et PC de collège : le grain et les ombres ne
passent jamais sous un calcul au point de gêner. Ni flou, ni effet d'écran cathodique, ni police fantaisie.
Sur ordinateur, aucun écran ne défile.

## Le ton

- le soir reste tendre : rien de grave n'arrive à personne, tout se répare, et chaque effet est aussi écrit en toutes lettres ;
- les faux documents portent un faux tampon violet, pointillé et de travers : jamais confondu avec les vrais ;
- l'absurde est gentil, sans politique ; la société secrète aime les ronds, pas le mal ;
- bruitages courts et mats (bois, papier, sonnette, imprimante, crayon) ; musique entraînante, jamais endormante.
