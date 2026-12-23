# Direction artistique : bureau administratif rétro-moderne

Demandée par Nicolas le 23/12/2026. À appliquer à l'étape 3 (interface).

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

## Textures et détails (CSS seul, aucun fichier lourd)

- léger grain de papier sur les copies ;
- bordures franches, très peu d'arrondi, esprit formulaire ;
- trombones ou onglets colorés pour les directives ;
- ticket de fin de journée en reçu de caisse, bord dentelé.

## Micro-interactions

- tampon : légère inclinaison et impact quand il frappe la copie ;
- ligne choisie : surlignage fluo discret ;
- dossier suivant : glissement rapide sur le bureau ;
- tout est coupé si l'appareil demande moins d'animations (`prefers-reduced-motion`) ou si le
  réglage « Animations » est décoché.

## Le guichet et ses visiteurs

Ajoutés à la demande de Nicolas : on doit voir son bureau et les gens qui passent, pas seulement des copies.

- une bande en haut de l'écran : fenêtre du guichet (visiteur en buste, bulle), hall avec la file
  d'attente, comptoir avec les objets achetés ; dessous, le bureau en bois et la copie ;
- personnages dessinés au trait, aplats de couleur, un seul dessin pour le buste et le personnage en pied ;
- le hall suit la journée : horloge murale, couleur du ciel ; on revoit partir ceux qui ont été servis ;
- la bande prend environ un quart de l'écran, et rien ne bouge près des calculs.

## Contrainte prioritaire

Lisibilité des calculs et des fractions sur tablette et PC de collège : le grain et les ombres ne
passent jamais sous un calcul au point de gêner. Ni flou, ni effet d'écran cathodique, ni police fantaisie.

## Le soir à la maison

Même trait et mêmes aplats que le guichet : un salon en bande, une table, la famille, la nuit par la fenêtre.
Le décor suit les choix du joueur (soupe fumante, radiateur allumé, givre, couverture), mais tout est aussi
écrit en toutes lettres dessous. Le ton reste tendre : rien de grave n'arrive à personne, et tout se répare.

## Le pont, la gazette et les fins

- un seul paysage pour toute l'histoire : le fleuve, les deux rives et le pont, qui se construit des deux côtés ; ce
  qui manque est en pointillé. Jour, aube ou nuit selon le moment ;
- la gazette du matin et le courrier sont des papiers posés sur le tapis ;
- les faux documents portent un faux tampon violet, pointillé et de travers : jamais confondu avec les vrais ;
- le ton est absurde et gentil, sans politique ; la société secrète aime les ronds, pas le mal ;
- sons courts et mats (bois, papier, sonnette) ; pas de mélodie pendant les calculs, seulement la rumeur du hall.
