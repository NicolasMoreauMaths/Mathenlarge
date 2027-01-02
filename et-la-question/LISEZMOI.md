# Et la question ?

Activité d'élève, seul ou au tableau : `et-la-question/index.html?niv=6e` (ou `5e`, `4e`, `3e`).
Une photo et une histoire sans nombre ; puis les nombres ; puis des questions à trier ; puis l'élève choisit celle qu'il résout.
Complément de « Décoder un énoncé », qui part d'un énoncé complet avec sa question.

## Les fichiers

- `situations.js` : les 24 histoires (6 par classe). Le format est expliqué en tête du fichier.
- `photos.js`, `photos/` : photos, auteurs, licences, cadrage (`pos`).
- `moteur.js`, `style.css`, `index.html` : le déroulé et la mise en page.
- `tests/calculs.cjs` : refait tous les calculs à partir des nombres du texte.
- `tests/jouer.cjs` : joue toutes les histoires, erreurs comprises, sur trois tailles d'écran (site servi sur le port 8123).

Gardé sur l'appareil seulement (`mel-et-la-question`) : la classe, l'étape atteinte, les questions résolues et la question écrite par l'élève. Aucune note, aucun envoi.
Pour retirer l'activité : supprimer le dossier et ses lignes dans `data.js`.

## D'où viennent les nombres

Vérifiés par recherche en janvier 2027. « À connaitre » : valeur usuelle, sans source précise.

| Histoire | Données | Source |
| --- | --- | --- |
| Pyramide | 146,6 m, 138,5 m, côté de 230 m environ, 4 500 ans | Wikipedia, Great Pyramid of Giza |
| Piano | 88 touches, 52 blanches | Yamaha. La largeur de 23,5 mm est une valeur à connaitre |
| Pizza | pour 1 L d'eau : 1,6 à 1,8 kg de farine, 40 à 60 g de sel, boules de 200 à 280 g | Cahier des charges AVPN. La levure (0,1 à 3 g) n'est pas comptée |
| Station spatiale | 90 min, 16 tours par jour, 8 km/s, 7 astronautes | NASA, Space Station Facts and Figures |
| Grande roue | 120 m, 32 cabines, 25 personnes, 30 min | londoneye.com |
| Mer Morte | 340 g/L, océan 35 g/L | EBSCO Research Starters. Léa et son seau sont inventés |
| Lune | 121 °C, −133 °C, −246 °C | NASA, Weather on the Moon |
| Bourdon Marie | 6 023 kg (arrondi à 6 000), 2,06 m, 22 % d'étain | Wikipedia et campaners.com |
| Mini-Europe | échelle 1/25 | minieurope.com (le parc annonce 13 m). Lina est inventée |
| Bassin olympique | 50 m sur 25 m, 3 m de profondeur | World Aquatics. La profondeur recommandée est à connaitre |
| Cigales | 13 et 17 ans, 2024, puis 2245 | Scientific American, National Park Service |
| Basket | États-Unis 98, France 87 ; 18 paniers à 3 points, 8 lancers francs ; France 10 lancers francs | ESPN, NBC. Les 18 paniers à 2 points sont déduits du score |
| Barge rousse | 13 560 km, 11 jours et 1 heure, 5 mois, octobre 2022 | Guinness World Records |
| Funiculaire | 108 m, 36 m, 90 s, 60 personnes | Structurae, parisjetaime.com ; places : remontees-mecaniques.net |
| Pandas | 1 596, + 16,8 %, 1 864, 66,8 % en réserve | WWF |
| Lumière | 300 000 km/s, 150 millions de km, 384 000 km | À connaitre (valeurs arrondies) |
| Liberté | 92,99 m ; socle 46,94 m ; statue 46,05 m ; 254 t dont 81,3 t de cuivre | National Park Service. Les hauteurs sont arrondies au mètre |
| Scrabble | 102 jetons, 15 E, 9 A, 2 jokers | Fédération française de Scrabble |
| Séquoia | arbre de 83,8 m, tour de 31,1 m | National Park Service (General Sherman). Les ombres sont calculées pour trouver 84 m |
| Plongée | 1 bar de plus tous les 10 m | À connaitre |
| Jupiter | 11 fois le diamètre de la Terre, tour en 10 h | NASA |
| Calendriers mayas | 4 × 91 + 1 marches, 260 et 365 jours, 52 ans | Smithsonian, National Museum of the American Indian |
| 100 m | 9,79 ; 9,79 ; 9,81 ; 9,82 ; 9,85 ; 9,86 ; 9,88 ; 9,91 | World Athletics, Paris 2024 |
| Backgammon | 15 pions, double joué deux fois | Règles du jeu |

## Les photos

Recadrées et converties en WebP. Le crédit est affiché sous chaque histoire, avec le lien.
Les photos CC BY-SA modifiées restent sous la même licence.

| Fichier | Auteur | Licence | Page d'origine |
| --- | --- | --- | --- |
| iss.webp | NASA | domaine public | <https://images.nasa.gov/details/iss072e316172> |
| lune.webp | NASA, Eugene Cernan | domaine public | <https://images.nasa.gov/details/as17-140-21496> |
| soleil.webp | NASA, SDO | domaine public | <https://images.nasa.gov/details/brief-outburst_16760026566_o> |
| jupiter.webp | NASA, JPL-Caltech, SwRI, MSSS, Kevin M. Gill | [CC BY](https://creativecommons.org/licenses/by/4.0/) | <https://images.nasa.gov/details/PIA22946> |
| cloche.webp | Lionel Allorge | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | <https://commons.wikimedia.org/wiki/File:Pr%C3%A9sentation_des_nouvelles_cloches_de_Notre-Dame_de_Paris_en_2013_53.jpg> |
| pyramide.webp | Jorge Láscar | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | <https://commons.wikimedia.org/wiki/File:The_Great_Pyramid_of_Giza_(Pyramid_of_Cheops_or_Khufu)_(14823042753).jpg> |
| piano.webp | Puikstekend | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | <https://commons.wikimedia.org/wiki/File:Piano_keys_close_up.jpg> |
| pizza.webp | Stu Spivack | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | <https://commons.wikimedia.org/wiki/File:Pizza_Margherita_stu_spivack.jpg> |
| roue.webp | Khamtran | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | <https://commons.wikimedia.org/wiki/File:London-Eye-2009.JPG> |
| mermorte.webp | David Shankbone | [CC BY-SA 3.0](http://creativecommons.org/licenses/by-sa/3.0/) | <https://commons.wikimedia.org/wiki/File:Dead_Sea_by_David_Shankbone.jpg> |
| minieurope.webp | Netha Hussain | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | <https://commons.wikimedia.org/wiki/File:Eiffel_Tower_in_Mini_Europe.jpg> |
| piscine.webp | Pittigrilli | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | <https://commons.wikimedia.org/wiki/File:Large_50_m_public_swimming_pool_%27Westbad%27_in_Munich_without_people_n.2.jpg> |
| cigales.webp | Bruce Marlin | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) | <https://commons.wikimedia.org/wiki/File:Magicicada_species.jpg> |
| basket.webp | Kerelin Molina | domaine public | <https://commons.wikimedia.org/wiki/File:Basketball_through_hoop.jpg> |
| barge.webp | Andreas Trepte | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5) | <https://commons.wikimedia.org/wiki/File:Bar-tailed_Godwit.jpg> |
| funiculaire.webp | HJ Mitchell | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | <https://commons.wikimedia.org/wiki/File:Montmatre_Funicular_from_the_bottom_06.jpg> |
| panda.webp | J. Patrick Fischer | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | <https://commons.wikimedia.org/wiki/File:Grosser_Panda.JPG> |
| liberte.webp | AskALotl | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | <https://commons.wikimedia.org/wiki/File:Front_view_of_Statue_of_Liberty_with_pedestal_and_base_2024.jpg> |
| scrabble.webp | thebarrowboy | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | <https://commons.wikimedia.org/wiki/File:Scrabble_game_in_progress.jpg> |
| sequoia.webp | Jim Bahn | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | <https://commons.wikimedia.org/wiki/File:General_Sherman_tree_looking_up.jpg> |
| plongee.webp | Ondřej Havelka | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | <https://commons.wikimedia.org/wiki/File:Scuba_Diver.jpg> |
| maya.webp | Daniel Schwen | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | <https://commons.wikimedia.org/wiki/File:Chichen_Itza_3.jpg> |
| finale.webp | Marica Massaro | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | <https://commons.wikimedia.org/wiki/File:Blocchi_di_partenza.jpg> |
| backgammon.webp | Ptkfgs | domaine public | <https://commons.wikimedia.org/wiki/File:Backgammon_lg.jpg> |