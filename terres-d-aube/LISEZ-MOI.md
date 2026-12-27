# L'Aube enfouie, en 2D

Le jeu s'appelait « Terres d'Aube » jusqu'au 27 décembre 2026. Seul le nom affiché a changé : le dossier (`terres-d-aube/`), l'adresse, la clé de sauvegarde (`aube2d_partie`) et le nom donné à `xp-ateliers.js` (`terres-d-aube`) gardent l'ancien nom, pour que les parties des élèves restent lisibles.

L'histoire complète (chapitres 1 à 9), en images peintes d'avance, et trois mini-jeux que l'on peut refaire.

1. **Bourg-Aurore et la Route 1** : le premier duel contre Malo, la capture, la Soigneuse, le Brouilleur, puis le lever du soleil.
2. **Halle-Grain** : les 6 potions, les rochers du col, les prix truqués du marché, le marchand pressé, puis Anselme et l'Emblème du Grain.

**Pour y jouer** : ouvrir `terres-d-aube/index.html` depuis le site (pas en double-cliquant sur le fichier). C'est l'atelier « L'Aube enfouie » du site (liste dans `ateliers.js`, affiche dans `ateliers-affiches.js`). Il remplace, depuis le 25 décembre 2026, le premier Terres d'Aube, qui reste dans l'historique du dépôt.

**Le lien avec le site** (`moteur/site.js`, réglages dans `contenu/partie.json` → `mathenlarge`) : chaque réussite (emblème, coffret, poisson, médaille, enclos, album, retour de l'aube) rapporte de l'XP une seule fois, grâce à `../xp-ateliers.js`. La partie est rangée sous `aube2d_partie` ; celle de l'ancien jeu (`terres-aube-proto-v1`) n'est jamais effacée. Ne pas renommer ces clés, ni les emblèmes (`grain`, `rempart`, `givre`, `reflet`, `maree`).

**Images et sons** (`moteur/depot.js`) : `persos/`, `peintures/` et `sons/` ne sont plus dans ce dépôt. Ils sont dans le dépôt public `NicolasMoreauMaths/mathenlarge-aube` (dossier `6e/`, et `5e/` pour Le Dernier Matin), pour que mathenlarge.fr reste sous la limite de GitHub. Les chemins `persos/…`, `peintures/…` et `sons/…` cités plus bas sont donc à lire là-bas, et une image refaite se range là-bas. Tout chargement passe par `depot('persos/…')`. Si ce dépôt ne répond pas, le jeu l'écrit sur l'écran de chargement et réessaie tout seul.

**Publication** : `scripts/publication.py` laisse de côté `outils/` et `contenu/histoire.ink`.

## Ordinateur et téléphone : deux mises en page séparées

Règle : on ne bride jamais l'ordinateur à cause du téléphone. Chacun a ses réglages et sa feuille de style ; on peut changer l'un sans toucher à l'autre.

| | Ordinateur (et tablette) | Téléphone |
|---|---|---|
| Hauteur visible, zoom, finesse | `contenu/appareils.json` → `ordinateur` | `contenu/appareils.json` → `telephone` |
| Places et tailles à l'écran | `ordinateur.css` | `telephone.css` |
| Peinture chargée | normale, ou grande (`_g`) si l'écran peut la montrer | légère (`_l`) |
| Commandes | ZQSD ou flèches, Maj, Espace, I (sac), N (nuit ou aube), M (son), souris (clic : aller là ; bouton maintenu : le héros suit la souris) et molette | doigt posé, glissé, pincé, bouton courir |
| Dialogues | personnage en grand à côté du texte | texte seul |

`style.css` ne contient que l'habillage commun (cadres, couleurs, polices).

**Est un téléphone** : un écran tactile dont un côté fait 600 points ou moins. La même condition est écrite dans `index.html` et dans `moteur/jeu.js` : les changer ensemble.

### Sens de jeu sur téléphone : paysage, imposé

Décision prise le 23 décembre 2026. Le village est plus large que haut, les duels se jouent face à face, la question et le clavier tiennent côte à côte, et les deux pouces servent.

Tout est dans `moteur/ecran.js` :

1. Le titre et le prénom acceptent les deux sens (le prénom se tape mieux téléphone droit).
2. Au moment de « C'est parti », le jeu demande le plein écran couché. Android l'accepte en général, l'iPhone non.
3. Sinon, l'écran « Tourne ton téléphone » s'affiche et le jeu attend. Il revient, avec une pause, si l'élève remet son téléphone droit.
4. Rotation bloquée : le bouton « Coucher l'image » fait pivoter la page elle-même.

**À respecter pour la suite** : lire `Ecran.l`, `Ecran.h` et `Ecran.point(e)`, jamais `innerWidth`, `innerHeight` ou `clientX`, sinon le jeu se dérègle quand la page a pivoté. Dans `telephone.css`, pas de `vh` ni de `vw` pour ce qui sert pendant la partie. Viser 300 points de haut : textes courts, rien d'empilé.

Pour essayer : `?direct` saute l'introduction, `?direct&zone=halle&etape=11&familier=flotin&jour=1&ou=0.4,-6` commence à Halle-Grain, `?direct&zone=route1&etape=4&familier=braisot&avec=flotin,pousselin&sac&vars=demo_vue,soigneuse_vue` commence sur la Route 1 avec trois Familiers, `?finesse=l`, `n` ou `g` force une peinture. `?duel=malo`, `revanche`, `demo`, `sauvage`, `brouilleur`, `marchand`, `revanche2` ou `anselme` lance un duel tout de suite, avec `&familier=braisot`, `flotin` ou `pousselin`, et `&jour=1` pour l'aube.

## Le premier Familier

`moteur/premier.js`, textes et durées dans `contenu/partie.json` → `premier`. Un rideau de quelques secondes qu'on ne peut pas passer, aucun Familier sélectionné d'avance, puis une confirmation dont les boutons ne s'allument qu'après un instant. Ne pas revenir à un panneau posé à la place du dialogue : on choisissait sans le vouloir.

## Les sons

`moteur/sons.js`. L'iPhone ignore le volume d'une balise audio : les bruits passent toujours par Web Audio. Une musique coupée, ou quittée pour un combat, reprend où elle en était. Pas de bruit aigu ou métallique sur ce qui se répète (dialogues, boutons).

## Les duels

Le premier duel contre Malo arrive juste après le choix du Familier. Au village, Malo propose ensuite une revanche chaque fois qu'on lui parle.

**Où sont les maths.** Dégâts = (puissance + attaque) × multiplicateur des types − défense. Le calcul se voit dans la scène : la puissance part du Familier, prend son attaque, traverse l'anneau des types, bute sur le bouclier.

- **Choisir** : la plus grosse puissance n'est pas toujours la meilleure (× ½ contre un type qui résiste).
- **Viser** : après deux attaques, l'étoile est pleine. L'élève pose un repère sur la barre de PV de l'autre, là où elle va tomber. Exact : le Familier frappe deux fois. Faux : le coup part quand même, et le calcul se déroule lentement.
- **Se garder** : quand Malo vise à son tour, l'élève place le repère sur sa propre barre. Exact : le coup est arrêté.

Répondre au hasard ne sert à rien : la barre a 16 à 24 graduations, et on n'a qu'un essai. Quand les types donnent un nombre à virgule, le repère avance de 0,5 en 0,5.

**Le premier duel** montre d'abord (Ysée commente un coup de Malo, nombre par nombre), puis fait choisir, puis fait viser. On peut le perdre : l'histoire continue.

| Pour changer… | Fichier |
|---|---|
| Les textes, les réglages de l'adversaire, après combien d'attaques on vise | `contenu/duels.json` |
| Les nombres des Familiers et la table des types | `contenu/familiers.json` |
| La formule | `moteur/regles.js` |
| La mise en scène | `moteur/duel.js` |
| Places et tailles | `ordinateur.css` et `telephone.css`, partie « duel » |
| Le point de vue du décor | `contenu/zones/<lieu>/carte.json` → `arenes`, puis refaire les images |

Sur ordinateur : 1 et 2 pour attaquer, flèches ou souris pour le repère, ou taper le nombre de PV perdus, puis Entrée. Survoler une attaque montre ses nombres.

Quand la Défense bloque presque tout, un coup enlève quand même 1 PV. Le jeu l'écrit en toutes lettres, pour ne jamais afficher une égalité fausse.

## Les défis : des gestes, pas un pavé de chiffres

Chaque défi se joue dans son décor, avec les objets en main. L'élève construit la réponse, valide, et voit ce qui se passe. Rien ne dit d'avance si c'est juste.

| Défi | Le geste | Les maths |
|---|---|---|
| `oeufs` (Fermière) | sortir le bon nombre de boîtes de 6, puis les regarder se remplir | multiplication, division euclidienne |
| `peche` (Pêcheur) | mettre trois poissons dans le seau, régler le poids sur la balance | somme de décimaux |
| `fleurs` (Habitante) | choisir tonneaux, seaux et verres, puis arroser | multiplication, numération |
| `potion` (Soigneuse) | verser champignons et fleurs dans le chaudron | proportionnalité |
| `pommes` (Fruitière) | poser des pièces sur le plateau | décimal × entier |
| `fromage` (Fromagère), `trop_paye` (Marchand) | rendre la monnaie ; après une erreur, une règle graduée aide à compléter | différence de décimaux |
| `ardoises` (Boulanger) | frotter la fausse ardoise, puis écrire le bon prix à la craie | proportionnalité |

| Pour changer… | Fichier |
|---|---|
| Les nombres, les phrases, les indices, les places des objets | `contenu/gestes.json` |
| Le fonctionnement d'un geste | `moteur/gestes/` (un fichier par geste) |
| Ce qui est commun à tous | `moteur/gestes.js` |
| Les images des objets en main | `outils/manip.json`, puis `outils/manip.py <nom>` |

Sur un écran presque carré (tablette, vieux vidéoprojecteur), la scène garde toute sa largeur, entre deux bandes sombres.

Au clavier : chiffres et flèches selon le geste, Entrée pour valider, Retour arrière pour reprendre, Échap pour partir. Abandonner ne fait rien perdre.

**Un défi de plus** : ajouter une entrée dans `gestes.json` avec un geste qui existe (`jeu`), puis l'appeler dans l'histoire avec `>>> defi <nom>`.

## Halle-Grain et les Défenses à virgule

Il fait toujours jour à Halle-Grain (`"nuit": false` dans `partie.json`) : une seule peinture au lieu de deux.

Les Familiers d'Anselme ont une Défense de 2,5 et de 3,5. Dès qu'un nombre du calcul a une virgule, le repère avance de 0,5 en 0,5. Malo propose un entraînement avant l'arène.

Les rochers du col sont des **obstacles** (`partie.json` → `zones` → `route1` → `obstacles`) : une image posée sur la peinture, infranchissable tant que l'histoire le veut.

## Lier un Familier sauvage

Dans les hautes herbes de la Route 1, on voit les Familiers bouger. Les curieux s'approchent, les autres s'écartent.

- **Malo montre d'abord**, avec un vrai duel : la moitié de 16, c'est 8, donc il attaque jusqu'à passer sous 8, puis il pose son Lien.
- **Ensuite, l'élève** fait glisser le Lien ½ sur la barre, à la moitié de tous les PV.
- Mal posé : le Lien glisse, il est rendu, mais le tour est perdu. Bien posé et assez peu de PV : le Familier devient un ami. Bien posé mais trop tôt : le Lien casse.
- **Le lancer** (`moteur/capture.js`) : un vrai cordon passe devant et derrière le Familier, et se pose à la hauteur choisie (la moitié de la barre = la moitié du corps). Ses PV restants montent ensuite dans son corps comme une lumière : sous le cordon, le Lien tient ; au-dessus, il casse. Pendant que l'élève choisit, un anneau pâle suit déjà le repère.
- Le cordon, le fermoir (moitié rouge, tiers bleu) et les objets du sac viennent de `outils/cordon.py demi|tiers`. Le bord du corps à chaque hauteur est lu dans l'image du Familier : un nouveau Familier n'a rien à régler.
- Les Familiers sauvages apparaissent seulement à des niveaux où leurs PV se partagent en 2 et en 3 (`sauvages.multiple`).
- L'équipe compte 4 Familiers au plus. Les autres attendent au refuge.

**Le Brouilleur** pose lui-même le repère sur la barre de l'élève, et peut mentir. Il faut vérifier son calcul : laisser le repère, ou le déplacer. S'il se laisse avoir, le Brouilleur frappe deux fois. Vérifié par simulation : avec un seul Familier de niveau 5 et deux potions, on gagne toujours si on compte juste, et environ une fois sur quatre au hasard.

**Perdre ne bloque jamais** : on revient se faire soigner, sans rien perdre.

## Évolutions, argent et équilibre

**Évolutions.** Les Familiers du début du voyage sont faibles et évoluent tôt : Piouchon et Chauvolet au niveau 8, Corbillot au 9, Dardabeille au 10, Champouin et Givrot au 11. Le premier Familier de l'élève évolue au niveau 12.

**Argent.** L'élève en gagne aux duels (`duels.json` → `prime`, en centièmes d'écu, une seule fois par duel) et en ramasse sur les chemins (`partie.json` → `tresors`). Il le dépense chez Gaspard, le colporteur, en payant avec de vraies pièces.

**L'expérience.** Tous les Familiers de l'équipe reçoivent la même part, même ceux qui n'ont pas combattu et ceux qui sont à terre (`familiers.json` → `regles` → `experience` → `partage` : 1 = la même part, 0.5 = la moitié). L'équipe reste donc homogène, et les dresseurs sont réglés pour cela. Au refuge, un Familier ne gagne rien ; quand il revient dans l'équipe, il gagne 20 % d'expérience en plus par niveau de retard sur la moyenne des autres, 300 % au plus (`experience.retour`). Le bonus fond à mesure qu'il les rattrape, puis s'arrête. À partir du niveau 22, il faut un peu plus d'expérience par niveau (`palier`). Aux niveaux 30 et 42, la meilleure attaque gagne en puissance (`renforts`). Le voyage doit se finir vers le niveau 52.

**Vérifier l'équilibre.** `node outils/equilibre.mjs 300` joue 300 fois toute l'aventure avec les vraies règles. Il compare trois élèves (compte juste, se trompe parfois, répond au hasard), avec 2, 5 ou 10 duels sauvages par chapitre. Résultat attendu : ceux qui comptent juste gagnent presque toujours. Ceux qui se trompent parfois gagnent la plupart des duels, mais les champions leur résistent (environ 60 à 90 % de réussite du premier coup). Ceux qui répondent au hasard perdent souvent contre les champions : ils doivent s'entraîner dans les hautes herbes, ou calculer pour de bon.

| Pour changer… | Fichier |
|---|---|
| Le niveau et la forme d'une évolution | `contenu/familiers.json` → `evolue` |
| L'expérience (vitesse des niveaux, part des autres) | `contenu/familiers.json` → `regles` |
| Les adversaires, leurs niveaux, les primes | `contenu/duels.json` |
| Les prix et les effets des objets | `contenu/partie.json` → `objets` |
| Les objets à ramasser | `contenu/partie.json` → `zones` → `tresors` |
| Les niveaux des Familiers sauvages | `contenu/partie.json` → `zones` → `sauvages` |

## Les tactiques et la stratégie

À partir du niveau 10, chaque Familier apprend une **tactique** : un troisième bouton, deux fois par duel. L'élève ne lit pas un calcul, il fait un geste. Les adversaires s'en servent aussi : il faut alors déjouer leur tactique avec le même geste.

| Type | Geste | Notion | Effet |
|---|---|---|---|
| Flamme | Choisir les braises qui font exactement la somme | sommes, décimaux | brûle à chaque tour |
| Onde | Remplir la source jusqu'à la bonne hauteur | fraction d'une quantité | rend des PV |
| Sève | Cueillir les feuilles qui conviennent | multiples et diviseurs | prend des PV à chaque tour |
| Éclair | Ouvrir l'angle de l'éclair, puis vérifier au rapporteur | estimer un angle | fait perdre un tour |
| Cristal | Remplir le disque avec les bons éclats | fractions, équivalences | renvoie le prochain coup |
| Roche | Bâtir un mur en rangées complètes | division euclidienne, diviseurs | double la Défense |
| Vent | Toucher les plumes de la plus petite à la plus grande | comparer des décimaux et des fractions | double l'Attaque |
| Ombre | Allumer le reflet de chaque étoile | symétrie axiale | enlève la Défense |

La difficulté monte avec le niveau du Familier (`paliers` de `contenu/tactiques.json`). Une erreur montre la bonne réponse. Tous les textes sont dans `contenu/tactiques.json`, les gestes dans `moteur/tactiques.js`.

**Les adversaires réfléchissent** (`moteur/regles.js` → `relais`, `interet`) : ils rappellent un Familier en danger si un autre s'en sort mieux. Ceux qui attendent sont affichés sous leur plaque, avec leur type. Réglages par duel : `changes` (rappels permis, 2 par défaut), `tactiques` (par Familier, 1 par défaut), `sansTactique`.

**Trois règles spéciales** (`duels.json` → `regle`, `moteur/speciaux.js`) :

- `pile` : il faut tomber exactement à 0 PV. L'élève dose la puissance de son attaque. Un coup trop fort rebondit.
- `roue` : avant chaque coup, choisir la roue qui a le plus de chances de s'arrêter sur l'or.
- `compte` : `coups` attaques pour gagner. La même attaque deux fois de suite perd la moitié de sa puissance, et le coup visé compte double : il faut faire un plan.

**Quatorze dresseurs facultatifs** attendent au bord des chemins, un ou deux par lieu. Ils ne bloquent jamais l'histoire. Ceux à règle spéciale acceptent de rejouer. Les perdre soigne quand même l'équipe.

## La Route 2

- **Le pont** (`gestes.json` → `pont`) : trouver quelles planches bouchent juste un trou de 3,60 m, et combien il en faut. Rien n'est dit avant la pose : c'est le pont qui répond.
- **Le péage** (`gestes.json` → `quart`) : partager 6 écus en 4 parts égales, pour voir si un quart, c'est bien ce que le péagiste réclame.
- **Un morceau de décor qui change** (`partie.json` → `calques`) : le pont cassé est une image posée sur la peinture tant que l'histoire le veut. Elle a ses propres données, pour que l'eau y bouge aussi. Fabriquée par `outils/calque.py`.

## Montrempart

- **Les soldats en rangs** (`gestes.json` → `rangs`) : tendre une corde autour d'un rectangle, puis regarder les soldats s'y ranger. Les places vides rougissent, ceux qui n'ont pas de place restent dans la neige. 12 soldats, puis 28, puis 36 de trois façons différentes (3 × 12, 4 × 9, 6 × 6). Le même rectangle tourné ne compte pas deux fois.
- **Les armures** (`duels.json` → `reglages` → `armure`) : une Armure 5 ne laisse passer les dégâts que par paquets de 5, le reste est arrêté. Pas de reste : l'armure se brise. Sinon elle baisse de 1. Le plus gros coup n'est donc plus toujours le meilleur. Certains Familiers sauvages en portent aussi (`partie.json` → `sauvages` → `armures`).
- **La porte aux boucliers** (`gestes.json` → `boucliers`) : allumer à la torche les nombres qui se partagent par 3, puis par 9. Après une erreur, les nombres changent, et la porte ne dit pas lequel était faux : une réponse au hasard a une chance sur 64. Les pièges finissent par 3, 6 ou 9 (premier verrou), ou se partagent par 3 mais pas par 9 (deuxième verrou).
- **La neige qui tombe** : `partie.json` → `lueurs` → `neige` (nombre de flocons autour du regard).

## Givrepic

- **Le partage du bois** (`gestes.json` → `buches`) : tirer une flèche pour partager toutes les bûches en tas égaux, puis poser des tas sur la luge. 1/4 de 24, 2/3 de 30, 3/5 de 40, 5/6 de 36. S'il reste des bûches dans la neige, les tas ne sont pas un vrai partage. Une fraction égale (2 tas sur 8 au lieu de 1 sur 4) est acceptée, et Siku le fait remarquer. Après une erreur, un autre chargement arrive.
- **L'escalier de glace** (`gestes.json` → `marches`) : planter des graines gravées d'une fraction, de la plus petite à la plus grande. Chaque marche pousse à sa vraie hauteur (le mur entier = 1), et des lignes montrent en combien de parts le mur est coupé. Le Familier grimpe, ou se cogne et glisse. Après une erreur, les fractions changent.
- **Le givre** (`duels.json` → `reglages` → `givre`) : il garde 1 dégât sur 2 au premier coup, puis 1 sur 3, puis 1 sur 4, puis il a fondu. Une attaque Flamme le fait fondre d'un coup. Il vaut donc mieux garder le gros coup pour la fin. Certains Familiers sauvages en ont aussi (`partie.json` → `sauvages` → `givres`).
- **Les feux et les fumées** (`partie.json` → `feux`, `fumees`) : allumés ou éteints selon l'histoire (`si`).
- **Petit écran** (`gestes.json` → `telephone`) : ce qu'un défi range autrement sur un téléphone.

## Mirelac

- **Le billet** (`gestes.json` → `billet`) : un message écrit à l'envers se lit dans son reflet, en faisant pivoter le papier au bord de l'eau.
- **Les dalles** (`partie.json` → `mirelac` → `dalles`, `histoire.ink` → `dalle`) : marcher jusqu'à la dalle donnée par ses deux nombres, puis la soulever. Si les nombres sont inversés, le jeu le dit.
- **Le vitrail** (`gestes.json` → `vitrail`) : détacher les coins d'un triangle et remplir une demi-lune (180°). Puis tailler le coin qui manque : triangle quelconque, angle droit, triangle isocèle. Trop grand, il dépasse ; trop petit, la lumière passe. Après une erreur, un autre triangle arrive.
- **Le mirage** (`duels.json` → `reglages` → `mirage`, `moteur/mirage.js`) : le Familier ne montre que son reflet. Il faut frapper de l'autre côté du miroir, à la même distance. Neuf places : une réponse au hasard ne sert à rien. Au bout de deux erreurs de suite, les pas du reflet sont comptés à l'écran.
- **Les lanternes du lac** (`gestes.json` → `lanternes`) : poser des lanternes à la même distance de deux barques. Deux cordes disent leur longueur, la flamme prend à égalité. Puis les deux tours, sans cordes : on compte les ronds dans l'eau. Un rai de lumière traverse toutes les lanternes : la médiatrice.
- **Le bassin** (`gestes.json` → `bassin`) : poser le reflet de chaque fleur, de l'autre côté d'une corde debout, couchée, puis en biais. À la vérification, chaque fleur se retourne par-dessus la corde.

## Port-Sablier

- **Le riz des marins** (`gestes.json` → `rations`) : une recette pour 4 marins, trois équipages à nourrir. On tient le sac et la cruche au-dessus de la marmite. Si le riz et l'eau ne vont pas ensemble, c'est de la soupe ou de la colle ; si la recette est juste mais la quantité non, il reste des bols vides ou un fond de marmite.
- **Les caisses** (`caisses`) : peser des caisses de Pierres toutes pareilles. L'ardoise se remplit, et une seule caisse ne suit pas la règle. Ouvrir la mauvaise fait du bruit : les caisses sont mélangées et les nombres changent.
- **La cale** (`cale`) : commander le bon nombre de caisses d'un mètre de côté. D'abord on les voit tomber une par une (rangée, étage, étages), puis on commande d'un seul coup, puis il y a un coffre au fond.
- **La marée** (`maree`) : lire sur une courbe l'heure où il y a assez d'eau, puis faire couler juste assez de sabliers. L'eau est animée par `moteur/eau.js` (surface en perspective, reflets, fond déformé).
- **La carte** (`carte`) : mesurer la route avec une règle, trouver les kilomètres, puis la durée. Uniquement par proportionnalité, sans formule de vitesse.
- **Le duel de Coralie** (`duels.json` → `reglages` → `maree`) : à chaque attaque, la marée ajoute 0, puis 1, 2, 3 fois le nombre choisi, puis elle redescend. La perche montre la dernière vague ; pour se garder, il faut trouver la suivante.

Après une erreur, les nombres changent toujours. `moteur/gestes/sabliers.js` est la base commune de la marée et de la carte.

## L'île de l'Aube

Le dernier chapitre (étapes 49 à 61). De jour, le Tournoi ; le soir, le banquet ; la nuit, le Rite au Sanctuaire ; puis le lever du soleil et le générique.

- **Le concours de saut** (`gestes.json` → `saut`) : planter chaque drapeau au bon endroit du ruban, au dixième puis au centième. À la vérification, les Familiers sautent et se posent.
- **L'urne** (`urne`) : ajouter des boules pour que le tirage soit juste, ou pour qu'une couleur ait le nombre de chances demandé. On tire ensuite vingt fois, pour voir.
- **Les gradins** (`gradins`) : asseoir trois villages, chacun avec sa part de places en pourcentage. Le public arrive vraiment.
- **Les tartes** (`tartes`) : couper et partager des tartes à parts égales. Le résultat est une fraction : 3 tartes pour 4, c'est 3/4.
- **La pesée** (`pesee`) : prouver la masse d'une Pierre avec très peu de poids, posés des deux côtés de la balance.
- **Les socles** (`socles`) : ranger les huit Pierres, écrites en fractions, en décimaux et en pourcentages. Chaque Pierre bien posée allume un peu l'aube.
- **Le public** (`duels.json` → `public`, `moteur/public.js`) : les spectateurs des gradins, dans le monde et pendant les duels du Tournoi. Leur planche est fabriquée par `outils/public.py` ; la relancer quand on ajoute des habitants.
- **Le ciel** : de l'étape 0 à l'étape 60, l'heure de l'île suit l'histoire (`partie.json` → `ciel_fige`, `soir`). Ensuite, le bouton nuit ou aube revient.
- **Le générique** : `partie.json` → `generique`.

## L'Aubélion et la nuit revenue

L'histoire tient dans une variable de `histoire.ink`, `aubelion` : 0 rien, 1 aperçu au bord du lac de Mirelac, 2 il suit l'élève, 3 capturé par Vesper, 4 libre.

- **Avant** : des mèches dorées (`meche_or`) sont posées sur les routes (`partie.json` → `tresors`), Ysée en parle, et un premier rêve arrive dans la diligence de Givrepic (`partie.json` → `reves`, ordre `>>> reve nom`).
- **La confiance** (`gestes.json` → `pattes`) : la symétrie du bassin de Lise, jouée avec lui. C'est le même jeu, seules les données changent (`"jeu": "bassin"`).
- **La nuit** (`partie.json` → `nuit_noire`, `moteur/nuit.js`) : tant que `aubelion` vaut 3, il fait nuit dans tout le pays, le bouton du ciel disparaît, les sauvages gagnent `sauvages` niveaux (sauf sous terre : `dedans`), et chaque habitant dit une phrase inquiète, une seule fois (`mots`, rangés par passage de l'histoire). Un lieu sans peinture de nuit est assombri par le moteur ; pour les duels, `duels.json` → `nuits` dit quelles arènes ont leur propre nuit.
- **Les chaînes** (`tactiques.json` → `regles` → `chaines`, `moteur/chaines.js`) : le dernier duel. On ne frappe pas l'Aubélion, on défait cinq chaînes, une par Emblème, avec les défis de maths des tactiques. Moins il en reste, moins il frappe fort. Une chaîne défaite le reste après une défaite, et les défis deviennent plus faciles au deuxième essai.
- **Son image** : `outils/renard.py` et `outils/aubelion.sh` (un renard libre, remis aux proportions des Familiers).
- **Pour essayer** : `?direct&zone=mirelac&etape=41&vars=aubelion:1&ou=-3,28.6&niveau=38&familier=flotin&jour=1`, ou `?duel=aubelion&etape=59&familier=flotin&niveau=54` pour le duel.
- Une partie déjà plus loin que Mirelac n'est pas replongée dans la nuit : le Faussaire sort l'Aubélion au Sanctuaire, et le texte s'adapte.

## La halte, le refuge, les réglages

- **La halte** (`moteur/halte.js`, `partie.json` → `halte`) : poser le camp n'importe où dehors et soigner l'équipe, avec des braises que l'on regagne.
- **Le refuge** (`moteur/refuge.js`, `partie.json` → `refuge`) : les Familiers qui ne sont pas dans l'équipe y vivent. Quand l'équipe est complète, une capture demande tout de suite qui prend la place de qui.
- **Les réglages** (`moteur/reglages.js`, `partie.json` → `reglages`) : vitesse des dialogues, vitesse des combats, couleur du cadre des dialogues. Ils sont gardés sur l'appareil.

## La loupe des PV

Quand un Familier a plus de 50 PV, la barre visée ne montre que 40 PV à la fois, en grand. Une petite barre entière, au-dessus, entoure l'endroit montré. Tirer le repère au bord fait avancer la loupe ; toucher la petite barre saute plus loin ; maintenir − ou + fait défiler. Réglage : `contenu/duels.json` → `loupe`.

## Le sac : le bivouac et le carnet

Le bouton du sac (touche I) ouvre un bivouac peint. Il n'y a pas de liste : les Familiers sont là, les objets sont posés sur la couverture.

- Toucher un Familier : sa fiche. Le faire glisser sur un autre : ils échangent leur place. Le premier entre en duel.
- Toucher ou faire glisser une potion : la donner.
- Toucher le carnet : le chemin et ce qui s'est passé, l'album des Familiers, les types, le son.

| Pour changer… | Fichier |
|---|---|
| Les places des objets et des Familiers | `contenu/partie.json` → `bivouac` |
| Les pages et les phrases du carnet | `contenu/partie.json` → `carnet` |
| Le fonctionnement | `moteur/bivouac.js`, `moteur/carnet.js` |
| Les images des objets | `outils/objets.py`, `outils/livre.py` |

**La partie s'enregistre toute seule** dans le navigateur de l'appareil. Rien n'est envoyé ailleurs.

## Ajouter un lieu

Halle-Grain sert d'exemple : `modeles` ajoute des modèles d'autres paquets, `plans_maisons` décrit des maisons sur mesure, `percees` (Route 1) ouvre un chemin dans un décor déjà peint sans changer le reste.

1. `contenu/zones/<lieu>/carte.json` : la carte (chemins, arbres, objets, lumières, hautes herbes, décors de duel).
2. `ZONE=<lieu>` devant les commandes de « Refaire les images ».
3. `contenu/partie.json` → `zones` : les habitants, les passages, les Familiers sauvages, les mouvements de caméra.


## Comment c'est fait

1. Chaque lieu est composé dans Blender avec des modèles libres, puis photographié deux fois : la nuit et à l'aube (une seule fois quand il y fait toujours jour).
2. Les personnages et les Familiers sont photographiés sous 8 angles, geste par geste.
3. Le navigateur n'affiche que ces images. Il ajoute le vent, les vagues, la lanterne, les lucioles et la fumée.

## Où changer quoi

| Pour changer… | Fichier |
|---|---|
| Les dialogues et la suite des événements | `contenu/histoire.ink`, puis `node outils/histoire.mjs` |
| Où sont les gens, les défis, la vitesse | `contenu/partie.json` |
| La caméra, selon l'appareil | `contenu/appareils.json` |
| L'aspect des cadres et des boutons | `style.css` et `images/menus/` |
| Les textes des Familiers | `contenu/familiers.json` |
| Les sons | `contenu/sons.json` et `sons/` |
| La carte (maisons, arbres, objets, lumières) | `contenu/zones/<lieu>/carte.json`, puis refaire les peintures |

## Refaire les images

Il faut Python avec `bpy` (Blender 5.1), `numpy`, `scipy`, `pillow`, `OpenEXR`, et les paquets de modèles cités dans `CREDITS.md`, rangés dans un dossier de travail indiqué par la variable `ATELIER` : `src/` (paquets), `ref/` (copie de la version 3D), `jeu/` (copie de ce dossier). Sans carte graphique, compter plus d'une heure.

- `outils/decor.py nuit 80 16`, `outils/decor.py aube 80 16` : les deux peintures (et `120 12` pour les grandes)
- `outils/decor.py donnees 40 1` : ce qui cache les personnages, le vent, l'eau
- `outils/decor.py plan 80 1` : où l'on peut marcher
- `outils/route.sh`, puis `outils/arenes.sh` : toute la Route 1, ses décors de duel et le bivouac
- `outils/persos.sh`, `outils/persos2.sh` et `outils/halle.sh` : les personnages
- `outils/manip.py` : les objets que l'élève prend en main
- `ARENE=atelier outils/decor.py nuit 2560 40` (puis `aube`), `outils/duellistes.sh` et `duellistes2.sh` : décor et personnages des duels, rangés par `outils/emballer_duel.py decor atelier 2560` et `persos`
- `outils/emballer.py decor 80`, `decor 120`, `donnees 40`, `persos`, puis `outils/portraits.py` : range le tout pour le jeu

**Images gardées en réserve** (`outils/en_reserve/`, non publié) : 99 images que le jeu ne charge jamais, rangées sous le même chemin que dans le jeu. Ce sont les planches de duel de sept habitants qui ne se battent pas (`aput`, `bertin`, `ivalu`, `line`, `lou`, `nanouk`, `tim`), le décor de duel `atelier_fanchon`, les petits portraits des habitants (les dialogues prennent ceux de `portraits/grand/`) et cinq objets. Si l'un d'eux doit servir (un duel ou un défi de plus), remettre son fichier à sa place : `outils/en_reserve/persos/duel/tim.webp` → `persos/duel/tim.webp`, et sa version téléphone `_l`.

## La Grotte des Échos

- **Les wagonnets** (`gestes.json` → `wagons`) : une division avec un reste. On accroche des wagonnets et on met de côté les cristaux qui n'en rempliront pas un entier. Rien n'est dit avant le départ : c'est le chargement qui répond. Pour changer les nombres : `trains` (`total` cristaux, `par` wagonnet).
- **Le rayon** (`gestes.json` → `rayon`) : mesurer un angle avec un vrai rapporteur, puis régler la lampe. Le cristal d'ombre change de place à chaque erreur : il faut mesurer encore. Pour changer les angles : `niveaux` (`base` : direction du rayon de départ ; `sens` : le côté où tourne la lampe ; `angles` : des multiples de 5).
- **Creuser la grotte** (`outils/carte_grotte.py`, qui écrit `contenu/zones/grotte/carte.json`) : tout est rocher, sauf les salles et les couloirs de `cavites`. `cristaux` : les cristaux qui éclairent. `fermetures` : ce qui bouche un passage, peint à part (`AVEC=ombre`) puis posé par le jeu en calque.
- **Les décors de duel de la grotte** (`arenes`) : `salles` creuse la place de la caméra, `plafond` ajoute la voûte et ses pointes de pierre.
- **La lumière** (`partie.json` → zone `grotte` → `lueurs`) : `halos` garde les lampes et les cristaux allumés, même de jour.

## Les trois routes

On les parcourt à pied la première fois ; ensuite la diligence, la luge et la barque font le trajet. Toutes les trois sont dessinées par `outils/carte_routes.py`.

| Route | Entre | Défi (`gestes.json`) | Notion | Duel facultatif |
|---|---|---|---|---|
| Le Col des Brumes (`route3`) | Montrempart et Givrepic | `cercles` : des cordes qui tournent | un cercle, ce sont tous les points à une même distance | Zélie |
| La Forêt des Lucioles (`route4`) | Givrepic et Mirelac | `lucioles` : lampions de 10 et de 1 | multiples et diviseurs | Fantine |
| La Côte des Dunes (`route5`) | Mirelac et Port-Sablier | `sable` : un diagramme en barres de sable | lire et construire un diagramme | Rosa, Zaki |

- La brume qui passe au-dessus du sol : `partie.json` → zone → `brumes`.
- Refaire les images : `outils/routes.sh`, puis `routes_calques.sh` (la barrière du pont, la caravane) et `gens12.sh` (les personnages).

## Les intérieurs

`outils/interieur.py` compose une pièce comme une maison de poupée : le mur du fond de face, les côtés vus par la tranche, le devant ouvert. La pièce est décrite dans `contenu/zones/<lieu>/carte.json` : `sols`, `murs`, `cotes`, `objets`, `lampes` (torches et bougies), `jours` (la lumière des fenêtres), `marche` (les rectangles où l'on peut marcher).

### Les maisons, les coffrets de Fanchon, la chambre

On entre librement dans douze maisons (l'étiquette avec une petite porte), plus la chambre de l'élève, au fond de chez lui, et le salon d'Ondine à Halle-Grain. Trois maisons ont un étage : on y monte par l'escalier. Rien n'y est obligatoire, et l'histoire n'en dépend pas.

- **Un coffret par maison, et un autre à chaque étage** (quinze en tout). Son code se trouve dans la pièce : on s'approche de ce qui porte un œil, on lit un papier ou on regarde un objet de près, puis on règle les anneaux de la serrure. Les indices trouvés restent affichés à côté du coffret ; ceux qui manquent y sont marqués « ? ». L'énigme est toujours une chose à observer avant d'être un calcul :

| Maison | Ce que l'on fait |
|---|---|
| Chez toi | compter chaises, tonneaux et vases, puis deux petits calculs |
| Jeanne | lire l'horloge arrêtée, ajouter les durées de la recette |
| Ysée | réunir les fioles rouges, en convertissant L, dL, cL et mL |
| Fanchon | compter des caisses dont certaines sont cachées, puis multiplier |
| Le fournil | additionner des prix à virgule, rendre la monnaie |
| L'auberge | quatre énigmes sur les nombres (pair, tables, double) pour quatre chambres |
| La forge | le nombre qui est dans la table de 9, dans celle de 5, pair ou impair, entre deux bornes |
| Le refuge | refaire un chemin à l'envers |
| Aput | la part de deux couleurs dans une couverture, en fractions les plus simples |
| Firmin | la couleur du 43e lampion d'une guirlande qui se répète |
| Tim | finir des chiffres par symétrie |
| La capitainerie | mesurer un trajet sur une carte, avec une échelle |
| L'auberge, à l'étage | l'aire d'une chambre qui n'est pas un rectangle (le tapis), puis son périmètre (la frise) |
| Le grenier du fournil | ranger cinq nombres à virgule, du plus petit au plus grand (les sacs grignotés) |
| La vigie de la capitainerie | deux angles lus sur un rapporteur, sans partir de zéro |

- **Trois variantes par coffret**, tirées à la première visite et gardées dans la partie : deux voisins n'ont pas forcément le même code. Quelques erreurs courantes ont leur propre phrase (`pieges`).
- **Un meuble dans chaque coffret**, envoyé dans la chambre. Fanchon, l'ébéniste (la grange de Bourg-Aurore), dit où chercher le suivant, vend d'autres meubles, et garde une surprise pour ceux qui ouvrent les quinze.
- **La chambre** : bouton « Aménager » (touche C). On glisse un meuble du plateau vers la pièce, on le tourne (R), on le range (Suppr). Les petits objets se posent sur les tables. Les Familiers du refuge s'y promènent, les Emblèmes gagnés sont sur l'étagère, et le lit soigne l'équipe.
- Contenu : `contenu/maisons.json`, à modifier directement, puis `node outils/coffrets.mjs` (il vérifie les serrures et refait les calculs des étages). Dialogues : `contenu/histoire.ink`. Moteur : `moteur/maisons.js`, `moteur/gestes/coffre.js`, `moteur/chambre.js`, `moteur/dessins.js` (aiguilles, demi-chiffres, carte).
- Images : `outils/carte_maisons.py` (les pièces), `toutes_maisons.sh` (peintures et gros plans), `meubles_chambre.py` (les meubles sous leurs quatre côtés), `coffret.py`, `anneau.py`, `gens13.sh`.
- **Ajouter un étage** : dans `outils/carte_maisons.py`, `monte(x,y)` pose l'escalier en bas, `etage=True` et `trou(x,y0,y1)` préparent la pièce du haut ; la zone s'appelle `m_<maison>_haut` ; dans `partie.json`, les deux `passages` portent `"escalier":true`. `planchers` avec une `pente` fait monter le sol sous les pieds. `outils/etages.sh` refait les images.
- Une maison n'a qu'une peinture, celle du jour : la nuit, le moteur l'assombrit et laisse briller les lampes.

### Le salon d'Ondine : coiffures, tenues, teintures

- **Le miroir** (`moteur/miroir.js`) : on essaie tout librement ; on ne paie que ce que l'on garde. Chaque achat se fabrique par un geste de maths :

| Achat | Geste | Notions |
|---|---|---|
| une coupe | payer avec les pièces (`addition`) | nombres à virgule, monnaie |
| une tenue, un chapeau | plier le tissu, choisir le patron (`patron`) | symétrie axiale |
| une cape | couper une part du ruban (`ruban`) | fraction d'une longueur |
| une teinture | doser les pigments (`cuve`) | proportionnalité, par la recette répétée |

- **Contenu** : `contenu/tenues.json` (pièces, prix, couleurs, recettes) et `contenu/gestes.json` (`patron`, `ruban`, `cuve`, `addition`). Une pièce sans image n'est pas proposée.
- **Le personnage est assemblé par couches** (`moteur/tenue.js`) : corps, cape, tête, chapeau. Chaque pièce est une planche en gris neutre et une planche de zones (rouge : la couleur choisie, vert : la peau), ce qui permet toutes les couleurs sans nouvelle image.
- **Images** : `outils/tenues.sh tete:raie corps:Mage …` calcule les pièces, `suite_tenues.sh` les range dans `persos/tenues`. Coiffures : `coiffures.json`. Objets des gestes : `objets_salon.py`.
- Le miroir sur pied offert par Ondine se pose dans la chambre : on s'y change avec ce que l'on possède déjà.

### La salle des poids, l'arène d'Anselme

- **La machine à grain** (`gestes.json` → `roues`) : trois roues versent des kilos, des dixièmes et des centièmes. Dix mesures se changent en une plus grande. Les nombres sont en centièmes (305 = 3,05 kg). Après une erreur, l'ardoise change : `choix` contient les nombres suivants. `crans` limite le nombre de crans.
- **La grande balance du duel** (`duels.json` → `balance`) : les plateaux et le fléau sont trois images mobiles. La balance penche du côté du Familier à qui il reste la plus grande part de ses PV.
- **Les poids** (`duels.json` → `anselme` → `reglages` → `poids`) : à chaque coup reçu, la Défense de son Familier monte d'autant, quatre fois au plus. Un coup visé juste fait tomber tous les poids.

### Le navire de Coralie, son arène

- **Le navire** (`contenu/zones/navire/carte.json` → `navire`) est construit par `outils/navire.py` : coque, pont, dunette, mât, barre. `outils/navire.sh objets | arenes | carte` refait toutes ses images.
- **À la barre** (`gestes.json` → `barre`) : un ordre de route donne un angle et une distance. `a` est l'angle en degrés (positif = tribord, négatif = bâbord), `km` la distance, `sablier` les kilomètres faits pendant un sablier. À la dernière traversée, `recifs` et `but` remplacent les ordres : l'élève choisit sa route.
- **Après un changement**, lancer `node outils/barre.mjs` : il vérifie que chaque ordre reste dans la mer, et que la traversée libre a des solutions (mais jamais en ligne droite).

## Le lien de démonstration

Le lien n'accepte que 512 fichiers. `outils/lien.py <copie du jeu>` range les petites images sur quelques planches WebP, et `lien.js` les découpe au démarrage. Sur le site, rien de tout cela n'est utile : on dépose le dossier tel quel.

## Les mini-jeux que l'on peut refaire

Un habitant les propose une fois son premier défi réussi. Les records et les étoiles sont gardés dans la partie (`J.jeux`). Tous les textes, niveaux, questions et gains sont dans `contenu/gestes.json`.

| Jeu | Où | Notions | Données | Code |
|---|---|---|---|---|
| Les enclos de la Fermière (12 prés, 36 étoiles) | Bourg-Aurore | aire, périmètre | `enclos` | `moteur/gestes/enclos.js` |
| La pêche (3 lieux, 12 poissons, records) | le Pêcheur, à Bourg-Aurore | lire une graduation, décimaux, fractions, écarts | `poissons` | `moteur/gestes/peche.js` |
| La descente en luge (4 pistes et l'avalanche) | Tenzin, à Givrepic | comparer des décimaux, × et ÷ par 10 ou 100, fractions et décimaux, durées | `luge` | `moteur/gestes/luge.js` |

- `moteur/minis.js` : le tableau de choix, les étoiles et la paie, communs aux trois.
- Après avoir changé un pré : `node outils/enclos.mjs` cherche le meilleur enclos possible et signale par `!!` une étoile impossible.
- Après une erreur, les nombres changent : répondre au hasard ne sert à rien. On gagne surtout en progressant ; refaire un pré ou une piste déjà réussis rapporte très peu.
- Pour essayer : `?direct&zone=village&etape=30&jour=1&familier=flotin&vars=defi_peche:1,defi_oeufs:1`.

**Le décor du titre avant le chargement** : `images/titre.webp`, une photo du titre prise dans le jeu à 1890 × 810, sans les personnages. Elle s'affiche dès l'ouverture puis se fond dans le vrai décor. Si le lieu ou le cadrage du titre change, il faut la refaire.
