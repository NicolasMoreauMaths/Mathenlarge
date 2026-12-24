# La cantine des monstres

Exerciseur ludique sur la **proportionnalité en 4e**, à partir de la leçon `4eme_ch2_lecon1.html` (méthode 3, la linéarité, et la rédaction en quatre étapes).
Le chef connaît une recette pour quelques monstres, une table d'une autre taille arrive. Pas assez : ils grognent. Trop : ils gonflent.

**État : complet, cinq services** (3 + 4 tables, 4 étals, 4 livraisons, puis 4 commandes piégées). La page n'est pas encore reliée au site : pas de lien dans `data.js`, une balise `noindex` dans `index.html` et une ligne dans `EXCLUDE_DIRS` de `scripts/generate_sitemap.py`, à retirer le jour où elle le sera.

| Service | Gestes | Ce que ça travaille |
|---|---|---|
| 1. Doubler, partager | grande marmite (×), planche à découper (÷) | multiplier ou diviser les deux grandeurs par le même nombre |
| 2. Assembler, retirer | saladier (+), assiette (−) | additionner ou soustraire deux situations connues |
| 3. Le marché | balance (÷), charrette (×), panier (+), cagette (−) ; **l'élève choisit le nombre**, de 2 à 10 | d'autres grandeurs (masse et prix, volume et prix), prix à virgule, passage à l'unité ou linéarité selon son chemin |
| 4. La livraison | un trajet est un ruban de route, de longueur proportionnelle : roulette (÷), rouleau (×), miel (+), spatule (−) | durée et distance, puis distance sur la carte et distance réelle ; chaque situation est posée dans un sens, puis dans l'autre |
| 5. Les commandes piégées | trois ardoises de quotients, deux tampons | reconnaître une situation de proportionnalité avec les quotients ; ne pas l'appliquer quand elle ne marche pas |

Au marché, l'étape 2 dépend de ce que l'élève a fait : « 1 kg, puis × » est un passage à l'unité, le reste est de la linéarité. L'étape 3 suit la rédaction de la leçon pour chacune.
S'il est passé par 10, 100 ou 1000 (100 g, 10 min), il a choisi une unité plus pratique : **la linéarité et le passage à l'unité sont acceptés tous les deux** (`methodes` dans `commandes.js`), et la rédaction suit son choix.

À la livraison, pas de formule d = v × t : on partage et on multiplie les deux grandeurs. La charrette roule exactement ce que l'élève a annoncé, donc elle s'arrête avant la maison, devant, ou la dépasse. Quand on cherche la distance, c'est le client qui l'attend à l'endroit annoncé.

Aux commandes piégées, l'élève nomme les grandeurs, calcule trois quotients toujours dans le même ordre, puis tamponne « Proportionnelles » ou « Pas proportionnelles ». Un tampon à tort a une conséquence visible (le petit monstre grandit jusqu'à crever le plafond, les citrouilles brûlent).
Il y a une ou deux commandes proportionnelles sur quatre, et leur place change. Une commande non proportionnelle n'est pas toujours impossible : la cuisson et la soupe livrée se calculent autrement. Quand c'est proportionnel, le coefficient et le passage à l'unité sont acceptés tous les deux.

## Une table
1. L'élève nomme les deux grandeurs (étape 1).
2. Il glisse ses plats dans les ustensiles, ou les touche. Le jeu donne le nombre de monstres ; la quantité, c'est lui qui la calcule et l'écrit. Rien n'est corrigé à ce moment-là.
3. Il sert. En cas d'erreur, le chef renvoie au **premier** plat faux, avec une aide qui se précise (question, puis calcul à poser, puis résultat).
4. Il retrouve sa copie, avec ses calculs, et **nomme lui-même la méthode** (étape 2) parmi les quatre de la leçon. Dans les services 1 et 2, c'est toujours la linéarité ; ensuite, cela dépend de son chemin.
5. Il complète la phrase réponse (étape 4) avec la question et les étapes précédentes sous les yeux. La rédaction entière est à recopier dans le cahier.

Les nombres changent à chaque partie. La partie est gardée sur l'appareil, table par table. Aucun suivi pour le professeur.

## Fichiers
- `commandes.js` (services 1 à 4) et `pieges.js` (service 5) : les commandes, les calculs, les phrases. **C'est ici qu'on ajoute ou change une commande.**
- `jeu.js`, `style.css`, `index.html` : l'affichage. Pas d'étape de fabrication.
- `atelier/` : fabrication des images avec Blender (`pip install bpy==5.2.6 pillow numpy`, Python 3.13). Dans l'ordre, avec `dl/` le dossier des kits de `licences.txt` et `rendus/` un dossier vide :
  - `python atelier/decor_blender.py dl/ rendus 0 salle-pc salle-tel plan-salle table-pc …` : un fond, un comptoir et un plan de travail par lieu. `1` à la place de `0` : brouillon en quelques secondes. Compter une à deux minutes par image finale ;
  - `python atelier/monstres_blender.py dl/ rendus 12 Yeti Skull …` : douze images par animation ;
  - `python atelier/objets_blender.py dl/ rendus 0` : plats, ustensiles, tampons, boutons ;
  - `python atelier/assembler.py rendus images dl/` : range tout en `.webp`.

## Vérifier
```bash
node --test tests/*.test.js            # chaque commande est faisable, avec des nombres simples
node tests/glisser.mjs tel             # le geste de glisser, en visant mal exprès
node tests/dialogues.mjs tel           # un dialogue du chef attend toujours que l'élève touche la bulle
node tests/robot.mjs tel /tmp/vues 0-3 # joue dans un navigateur : tel, petit, couche ou pc (tables 0 à 2 : la dernière est exclue)
```
