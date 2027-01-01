/* À la maison : le contenu de la page des parents (a-la-maison.html).
   Clé : le nom du chapitre dans data.js. i : l'idée en une phrase ; q : trois questions [question, réponse] ; e : l'erreur classique.
   Un parent qui n'a plus fait de maths depuis longtemps doit pouvoir vérifier la réponse tout de suite. Formules : \( … \). */
const R = String.raw;
window.A_LA_MAISON = {
'6eme': {
 'Fraction et partage': { i: R`Une fraction dit en combien de parts égales on partage, et combien de parts on prend.`, q: [
  [R`Dans la fraction \(\dfrac{3}{4}\), que disent le 4 et le 3 ?`, R`Le 4 (dénominateur) : on partage en 4 parts égales. Le 3 (numérateur) : on en prend 3.`],
  [R`Combien font les \(\dfrac{2}{5}\) de 20 € ?`, R`8 €. Un cinquième de 20, c'est 4 ; deux cinquièmes, c'est 8.`],
  [R`Qu'est-ce qui est le plus grand : \(\dfrac{1}{3}\) ou \(\dfrac{1}{5}\) ?`, R`\(\dfrac{1}{3}\) : plus on fait de parts, plus elles sont petites.`]], e: R`Croire que \(\dfrac{1}{5}\) est plus grand que \(\dfrac{1}{3}\) parce que 5 est plus grand que 3.` },
 'Eléments de géométrie': { i: R`On apprend à nommer et à écrire les objets de base : point, droite, demi-droite, segment.`, q: [
  [R`Quelle différence entre (AB), [AB] et [AB) ?`, R`(AB) est une droite, sans fin. [AB] est un segment, arrêté en A et en B. [AB) est une demi-droite : elle part de A et continue après B.`],
  [R`Que signifie \(A \in [BC]\) ?`, R`Le point A appartient au segment [BC] : il est posé dessus.`],
  [R`Le milieu d'un segment, c'est quoi ?`, R`Le point du segment qui est à la même distance des deux extrémités.`]], e: R`Oublier que AB, sans crochets ni parenthèses, désigne une longueur : un nombre.` },
 'Fraction nombre': { i: R`Une fraction est un nombre : on peut la placer sur une droite graduée et l'encadrer.`, q: [
  [R`Entre quels nombres entiers se trouve \(\dfrac{7}{3}\) ?`, R`Entre 2 et 3, car \(\dfrac{6}{3} = 2\) et \(\dfrac{9}{3} = 3\).`],
  [R`\(\dfrac{5}{4}\) est-il plus grand ou plus petit que 1 ?`, R`Plus grand : 1, c'est \(\dfrac{4}{4}\).`],
  [R`Donne une fraction égale à \(\dfrac{1}{2}\).`, R`Par exemple \(\dfrac{2}{4}\), \(\dfrac{5}{10}\) ou \(\dfrac{50}{100}\).`]], e: R`Penser qu'une fraction est toujours plus petite que 1.` },
 'Distance, Cercle et Disque': { i: R`Le cercle, ce sont tous les points à la même distance d'un centre ; le disque, c'est le cercle et tout l'intérieur.`, q: [
  [R`Un cercle a un rayon de 6 cm. Quel est son diamètre ?`, R`12 cm : le diamètre est le double du rayon.`],
  [R`Le centre d'un cercle est-il sur le cercle ?`, R`Non. Il est sur le disque, mais pas sur le cercle.`],
  [R`Un point est à 4 cm du centre. Le rayon vaut 5 cm. Où est ce point ?`, R`À l'intérieur : il est sur le disque, mais pas sur le cercle.`]], e: R`Confondre le rayon et le diamètre, surtout au moment d'ouvrir le compas.` },
 'Les nombres décimaux': { i: R`Après la virgule, chaque chiffre a une place : dixièmes, centièmes, millièmes.`, q: [
  [R`Dans 12,47, quel est le chiffre des centièmes ?`, R`7. Le 4 est le chiffre des dixièmes.`],
  [R`3,5 et 3,50 sont-ils égaux ?`, R`Oui : un zéro tout à droite, après la virgule, ne change rien.`],
  [R`Écris en chiffres : sept unités et trois centièmes.`, R`7,03. Il n'y a pas de dixième, donc on écrit un zéro.`]], e: R`Écrire 7,3 au lieu de 7,03 : le zéro des dixièmes est oublié.` },
 "Médiatrice d'un segment": { i: R`La médiatrice coupe un segment en son milieu, à angle droit ; tous ses points sont à égale distance des extrémités.`, q: [
  [R`Quelles sont les deux conditions pour être la médiatrice de [AB] ?`, R`Passer par le milieu de [AB] et être perpendiculaire à (AB).`],
  [R`M est sur la médiatrice de [AB] et MA = 5 cm. Combien mesure MB ?`, R`5 cm aussi.`],
  [R`Avec quels instruments la trace-t-on ?`, R`Avec le compas et la règle, ou avec la règle graduée et l'équerre.`]], e: R`Vérifier seulement le milieu, et oublier l'angle droit.` },
 'Divisibilité': { i: R`La division euclidienne partage en parts entières et donne un reste, toujours plus petit que le diviseur.`, q: [
  [R`On range 50 livres par paquets de 8. Combien de paquets pleins, et combien de livres restent ?`, R`6 paquets, et il reste 2 livres : \(50 = 8 \times 6 + 2\).`],
  [R`Comment savoir, sans poser l'opération, si 234 est divisible par 3 ?`, R`On additionne les chiffres : \(2 + 3 + 4 = 9\). 9 est dans la table de 3, donc oui.`],
  [R`Le reste d'une division par 5 peut-il être 7 ?`, R`Non : il doit être plus petit que 5.`]], e: R`Dire qu'un nombre est divisible par 3 parce qu'il finit par 3. Exemple : 13 ne l'est pas.` },
 'Angles': { i: R`Un angle se mesure en degrés avec le rapporteur ; on reconnaît d'abord s'il est aigu, droit ou obtus.`, q: [
  [R`Un angle de 120° est-il aigu ou obtus ?`, R`Obtus : il est plus grand que l'angle droit (90°).`],
  [R`Dans l'angle \(\widehat{ABC}\), quel est le sommet ?`, R`B : c'est toujours la lettre du milieu.`],
  [R`Combien mesure un angle plat ?`, R`180°.`]], e: R`Lire la mauvaise graduation du rapporteur : 60° au lieu de 120°. Aigu ou obtus ? La question permet de se corriger.` },
 'Droite graduée': { i: R`Pour comparer deux nombres décimaux, on regarde la partie entière, puis les dixièmes, puis les centièmes.`, q: [
  [R`Qui est le plus grand : 4,7 ou 4,15 ?`, R`4,7 : il a 7 dixièmes, l'autre n'en a qu'un.`],
  [R`Donne un nombre compris entre 2,3 et 2,4.`, R`Par exemple 2,35. Il y en a beaucoup d'autres.`],
  [R`Range du plus petit au plus grand : 0,8 ; 0,08 ; 0,75.`, R`0,08 ; 0,75 ; 0,8.`]], e: R`Croire que 4,15 est plus grand que 4,7 « parce que 15 est plus grand que 7 ».` },
 'Symétrie axiale': { i: R`Deux figures sont symétriques par rapport à une droite si elles se superposent quand on plie le long de cette droite.`, q: [
  [R`Un point est à 3 cm de l'axe. À quelle distance de l'axe est son symétrique ?`, R`3 cm aussi, de l'autre côté.`],
  [R`Où est le symétrique d'un point qui est sur l'axe ?`, R`C'est le point lui-même : il ne bouge pas.`],
  [R`Une figure et son symétrique ont-elles la même aire ?`, R`Oui. Les longueurs et les angles sont conservés aussi.`]], e: R`Glisser la figure de l'autre côté au lieu de la retourner comme dans un miroir.` },
 'Division décimale': { i: R`On continue la division après la virgule pour obtenir un partage exact ou une valeur approchée.`, q: [
  [R`On partage 15 € entre 4 personnes. Combien chacune reçoit-elle ?`, R`3,75 €.`],
  [R`Combien font 34,5 ÷ 10 ?`, R`3,45 : chaque chiffre prend une valeur dix fois plus petite.`],
  [R`Combien font 7 × 0,1 ?`, R`0,7. Multiplier par 0,1, c'est diviser par 10.`]], e: R`Penser que multiplier donne toujours un résultat plus grand.` },
 'Triangles': { i: R`Les trois angles d'un triangle font toujours 180° en tout.`, q: [
  [R`Un triangle a un angle de 50° et un de 60°. Combien mesure le troisième ?`, R`70°, car \(50 + 60 + 70 = 180\).`],
  [R`Combien mesure chaque angle d'un triangle équilatéral ?`, R`60°.`],
  [R`Dans un triangle isocèle, que sait-on des angles à la base ?`, R`Ils sont égaux.`]], e: R`Pour construire, tracer les côtés à la règle « au jugé » : le compas est nécessaire.` },
 'Fraction quotient': { i: R`\(\dfrac{3}{4}\), c'est aussi le résultat de 3 divisé par 4 : c'est 0,75.`, q: [
  [R`Écris \(\dfrac{1}{4}\) avec une virgule.`, R`0,25.`],
  [R`Combien font \(\dfrac{2}{7} + \dfrac{3}{7}\) ?`, R`\(\dfrac{5}{7}\) : on ajoute les numérateurs, le dénominateur ne change pas.`],
  [R`\(\dfrac{6}{8}\) et \(\dfrac{3}{4}\) sont-elles égales ?`, R`Oui : on passe de la première à la seconde en divisant le haut et le bas par 2.`]], e: R`Additionner aussi les dénominateurs : écrire \(\dfrac{5}{14}\) au lieu de \(\dfrac{5}{7}\).` },
 'Gestion de donnée': { i: R`On range des informations dans un tableau ou un diagramme pour pouvoir les lire vite.`, q: [
  [R`Que faut-il lire en premier sur un graphique ?`, R`Le titre et ce que représente chaque axe, avec son unité.`],
  [R`Dans un tableau à double entrée, comment trouve-t-on une case ?`, R`On croise une ligne et une colonne.`],
  [R`Dans une classe de 25 élèves, 11 sont externes. Combien ne le sont pas ?`, R`14.`]], e: R`Lire une graduation sans vérifier combien vaut un carreau.` },
 'Proportionnalité': { i: R`Deux grandeurs sont proportionnelles si l'on passe de l'une à l'autre en multipliant toujours par le même nombre.`, q: [
  [R`3 cahiers coûtent 6 €. Combien coûtent 5 cahiers ?`, R`10 € : un cahier coûte 2 €.`],
  [R`La taille d'un enfant est-elle proportionnelle à son âge ?`, R`Non : à 20 ans, on ne mesure pas le double de sa taille à 10 ans.`],
  [R`4 stylos coûtent 5 €. Combien coûtent 8 stylos ?`, R`10 € : deux fois plus de stylos, deux fois plus cher.`]], e: R`Ajouter au lieu de multiplier : « 2 cahiers de plus, donc 2 € de plus ».` },
 'Pourcentage et proportion': { i: R`« 30 % » veut dire « 30 pour 100 ».`, q: [
  [R`Combien font 50 % de 80 ?`, R`40 : c'est la moitié.`],
  [R`Combien font 10 % de 250 ?`, R`25 : on divise par 10.`],
  [R`Dans un groupe de 20 personnes, 5 portent des lunettes. Quel pourcentage ?`, R`25 % : 5 sur 20, c'est un quart.`]], e: R`Oublier « de quoi » : 20 % d'un petit nombre peut être plus petit que 5 % d'un grand.` },
 'Périmètres et aires': { i: R`Le périmètre est la longueur du tour ; l'aire est la surface à l'intérieur.`, q: [
  [R`Un rectangle mesure 8 cm sur 3 cm. Quel est son périmètre ? Son aire ?`, R`Périmètre : 22 cm. Aire : 24 cm².`],
  [R`Pour poser une clôture autour d'un jardin, calcule-t-on un périmètre ou une aire ?`, R`Un périmètre.`],
  [R`Quelle est la formule de la longueur d'un cercle ?`, R`\(2 \times \pi \times\) rayon, ou \(\pi \times\) diamètre.`]], e: R`Confondre cm et cm² : le périmètre est en cm, l'aire en cm².` },
 'Angles partie 2': { i: R`Des angles côte à côte s'additionnent ; des angles opposés par le sommet sont égaux.`, q: [
  [R`Deux angles forment un angle plat. L'un mesure 130°. Et l'autre ?`, R`50°, car \(130 + 50 = 180\).`],
  [R`Deux droites se coupent. Un angle mesure 40°. Que vaut celui d'en face ?`, R`40° : ils sont opposés par le sommet.`],
  [R`Que fait la bissectrice d'un angle ?`, R`Elle le partage en deux angles égaux.`]], e: R`Croire que deux angles sont égaux « parce que ça se voit », sans donner de raison.` }
},
'4eme': {
 'Fractions partie 1': { i: R`Pour additionner des fractions, il faut d'abord qu'elles aient le même dénominateur.`, q: [
  [R`Combien font \(\dfrac{1}{2} + \dfrac{1}{4}\) ?`, R`\(\dfrac{3}{4}\), car \(\dfrac{1}{2} = \dfrac{2}{4}\).`],
  [R`Simplifie \(\dfrac{12}{18}\).`, R`\(\dfrac{2}{3}\) : on divise le haut et le bas par 6.`],
  [R`Laquelle est la plus grande : \(\dfrac{2}{3}\) ou \(\dfrac{3}{4}\) ?`, R`\(\dfrac{3}{4}\) : \(\dfrac{9}{12}\) contre \(\dfrac{8}{12}\).`]], e: R`Additionner les hauts et les bas : \(\dfrac{1}{2} + \dfrac{1}{4}\) ne fait pas \(\dfrac{2}{6}\).` },
 'Rappels calcul littéral': { i: R`Une lettre remplace un nombre : cela permet d'écrire un calcul valable pour tous les nombres.`, q: [
  [R`Réduis \(5x + 2x\).`, R`\(7x\).`],
  [R`Développe \(3(x + 4)\).`, R`\(3x + 12\) : le 3 multiplie les deux termes.`],
  [R`Combien vaut \(2x + 1\) quand \(x = 5\) ?`, R`11 : \(2 \times 5 + 1\).`]], e: R`Écrire \(3(x + 4) = 3x + 4\) : le 3 n'a multiplié que le premier terme.` },
 'Nombres relatifs': { i: R`Ce sont les nombres avec un signe, comme les températures ; les règles ne sont pas les mêmes pour + et pour ×.`, q: [
  [R`Combien font \((-5) + 3\) ?`, R`−2 : il fait −5 °C, la température monte de 3 °C.`],
  [R`Combien font \((-4) \times (-6)\) ?`, R`24 : deux nombres de même signe donnent un produit positif.`],
  [R`Combien font \(2 - 7\) ?`, R`−5.`]], e: R`Dire « moins et moins font plus » pour une addition : \((-3) + (-2) = -5\).` },
 'Théorème de Pythagore': { i: R`Dans un triangle rectangle, connaître deux côtés suffit pour calculer le troisième.`, q: [
  [R`Comment appelle-t-on le plus grand côté d'un triangle rectangle, et où est-il ?`, R`L'hypoténuse : c'est le côté en face de l'angle droit.`],
  [R`Les côtés de l'angle droit mesurent 3 cm et 4 cm. Combien mesure l'hypoténuse ?`, R`5 cm : \(3^2 + 4^2 = 9 + 16 = 25\) et \(\sqrt{25} = 5\).`],
  [R`Peut-on utiliser ce théorème dans n'importe quel triangle ?`, R`Non, seulement dans un triangle rectangle.`]], e: R`Oublier la racine carrée à la fin, ou calculer \(3^2\) en faisant \(3 \times 2\).` },
 'Proportionnalité': { i: R`Quand deux grandeurs sont proportionnelles, trois valeurs suffisent pour trouver la quatrième.`, q: [
  [R`6 livres pèsent 1,8 kg. Combien pèsent 10 livres identiques ?`, R`3 kg : \(10 \times 1{,}8 \div 6\).`],
  [R`À quoi reconnaît-on la proportionnalité sur un graphique ?`, R`Les points sont alignés sur une droite qui passe par l'origine.`],
  [R`Un abonnement coûte 10 € plus 2 € par séance. Le prix est-il proportionnel au nombre de séances ?`, R`Non, à cause des 10 € fixes.`]], e: R`Faire un produit en croix sans vérifier que la situation est proportionnelle.` },
 'Symétrie axiale et centrale': { i: R`La symétrie axiale est un pliage ; la symétrie centrale est un demi-tour autour d'un point.`, q: [
  [R`O est le centre et A' le symétrique de A. Où est O sur le segment [AA'] ?`, R`Au milieu.`],
  [R`Par symétrie centrale, une droite devient…`, R`… une droite parallèle à la première.`],
  [R`Combien d'axes de symétrie possède un carré ?`, R`4 : les deux diagonales et les deux médianes.`]], e: R`Confondre les deux : faire un pliage quand on demande un demi-tour.` },
 'Statistiques': { i: R`La moyenne et la médiane résument une série de nombres, chacune à sa façon.`, q: [
  [R`Quelle est la moyenne de 8, 12 et 16 ?`, R`12 : \((8 + 12 + 16) \div 3\).`],
  [R`Quelle est la médiane de 3, 15, 7, 9, 4 ?`, R`7 : on range (3, 4, 7, 9, 15), puis on prend la valeur du milieu.`],
  [R`La moitié des élèves a au moins 11. Est-ce la moyenne ou la médiane ?`, R`La médiane : elle coupe le groupe en deux.`]], e: R`Chercher la médiane sans avoir rangé les nombres dans l'ordre.` },
 'Calcul littéral nouveautés': { i: R`On peut supprimer des parenthèses, mais un signe « − » devant change tous les signes à l'intérieur.`, q: [
  [R`Supprime les parenthèses : \(8 - (x + 3)\).`, R`\(8 - x - 3\), c'est-à-dire \(5 - x\).`],
  [R`Supprime les parenthèses : \(4 + (x - 2)\).`, R`\(4 + x - 2\), c'est-à-dire \(x + 2\).`],
  [R`Un rectangle a pour largeur \(x\) et pour longueur \(x + 3\). Quel est son périmètre ?`, R`\(4x + 6\).`]], e: R`Ne changer que le premier signe : \(8 - (x + 3)\) ne fait pas \(8 - x + 3\).` },
 'Réciproque et contraposée du théorème de Pythagore': { i: R`En comparant des carrés, on peut prouver qu'un triangle est rectangle, ou qu'il ne l'est pas.`, q: [
  [R`Un triangle a pour côtés 6, 8 et 10. Est-il rectangle ?`, R`Oui : \(10^2 = 100\) et \(6^2 + 8^2 = 36 + 64 = 100\).`],
  [R`Et avec 4, 5 et 6 ?`, R`Non : \(6^2 = 36\) mais \(4^2 + 5^2 = 41\).`],
  [R`Quel côté faut-il mettre tout seul dans la comparaison ?`, R`Le plus long.`]], e: R`Écrire dès le début que les deux calculs sont égaux. Il faut les faire séparément, puis comparer.` },
 'Translations': { i: R`Une translation fait glisser une figure, sans la tourner ni la retourner.`, q: [
  [R`De quoi a-t-on besoin pour décrire un glissement ?`, R`D'une direction, d'un sens et d'une longueur : souvent une flèche.`],
  [R`La figure change-t-elle de taille ?`, R`Non : les longueurs, les angles et les aires sont conservés.`],
  [R`La translation qui amène A sur B amène C sur D. Que peut-on dire de ABDC ?`, R`C'est un parallélogramme.`]], e: R`Aller dans le mauvais sens : de B vers A au lieu de A vers B.` },
 'Equations': { i: R`Résoudre une équation, c'est trouver le nombre caché qui rend l'égalité vraie.`, q: [
  [R`Résous \(x + 7 = 12\).`, R`\(x = 5\).`],
  [R`Résous \(3x + 1 = 13\).`, R`\(x = 4\) : on enlève 1, puis on divise par 3.`],
  [R`Comment vérifier une solution ?`, R`On remplace \(x\) par le nombre trouvé : les deux côtés doivent être égaux.`]], e: R`Faire l'opération d'un seul côté. Ce qu'on fait à gauche, on le fait aussi à droite.` },
 'Fractions partie 2': { i: R`Pour multiplier, on multiplie les hauts entre eux et les bas entre eux ; diviser, c'est multiplier par l'inverse.`, q: [
  [R`Combien font \(\dfrac{2}{3} \times \dfrac{4}{5}\) ?`, R`\(\dfrac{8}{15}\).`],
  [R`Quel est l'inverse de \(\dfrac{3}{4}\) ?`, R`\(\dfrac{4}{3}\).`],
  [R`Combien font \(\dfrac{1}{2} \div \dfrac{1}{4}\) ?`, R`2 : il y a deux quarts dans une moitié.`]], e: R`Mettre au même dénominateur avant de multiplier : ce n'est utile que pour + et −.` },
 'Probabilités': { i: R`Une probabilité mesure une chance, entre 0 (impossible) et 1 (certain).`, q: [
  [R`On lance un dé. Quelle est la probabilité d'obtenir un nombre pair ?`, R`\(\dfrac{3}{6}\), soit \(\dfrac{1}{2}\) : il y a trois nombres pairs sur six.`],
  [R`La probabilité de gagner est 0,3. Quelle est celle de ne pas gagner ?`, R`0,7.`],
  [R`Une probabilité peut-elle valoir 1,2 ?`, R`Non : elle ne dépasse jamais 1.`]], e: R`Après trois « pile » de suite, croire que « face » a plus de chances. La pièce n'a pas de mémoire.` },
 'Pourcentages et vitesse': { i: R`Un pourcentage et une vitesse se calculent avec un tableau de proportionnalité.`, q: [
  [R`Une voiture roule à 80 km/h pendant 1 h 30 min. Quelle distance parcourt-elle ?`, R`120 km : 80 km en une heure, plus 40 km en une demi-heure.`],
  [R`Un jeu à 40 € est à −25 %. Combien le paie-t-on ?`, R`30 € : la réduction est de 10 €.`],
  [R`Combien de minutes y a-t-il dans 0,25 heure ?`, R`15 minutes : un quart d'heure.`]], e: R`Écrire que 1 h 30 min vaut 1,3 h. C'est 1,5 h.` },
 'Puissances': { i: R`Une puissance est une écriture courte pour une multiplication répétée.`, q: [
  [R`Combien vaut \(2^3\) ?`, R`8 : \(2 \times 2 \times 2\).`],
  [R`Combien vaut \(10^4\) ?`, R`10 000 : un 1 suivi de quatre zéros.`],
  [R`Écris 45 000 en écriture scientifique.`, R`\(4{,}5 \times 10^4\).`]], e: R`Calculer \(2^3\) en faisant \(2 \times 3\).` },
 'Repérage': { i: R`Deux nombres suffisent pour repérer un point dans un plan, trois dans l'espace.`, q: [
  [R`Dans A(3 ; −2), quel nombre se lit à l'horizontale ?`, R`3 : c'est l'abscisse. −2 est l'ordonnée.`],
  [R`Quelles sont les coordonnées de l'origine ?`, R`(0 ; 0).`],
  [R`Dans un pavé droit, comment s'appelle la troisième coordonnée ?`, R`La cote, ou altitude.`]], e: R`Inverser les deux nombres : on lit d'abord à l'horizontale, puis à la verticale.` },
 'Conversions': { i: R`Changer d'unité ne change pas la grandeur, seulement le nombre qui la mesure.`, q: [
  [R`Combien de mètres y a-t-il dans 2,5 km ?`, R`2 500 m.`],
  [R`Combien de cm² y a-t-il dans 1 m² ?`, R`10 000 : \(100 \times 100\).`],
  [R`Combien de litres y a-t-il dans 1 m³ ?`, R`1 000 L. Et 1 dm³, c'est 1 L.`]], e: R`Croire que 1 m² vaut 100 cm² : pour les aires, chaque unité occupe deux colonnes du tableau.` },
 'Périmètres, aires et volumes': { i: R`Le périmètre mesure un tour, l'aire une surface, le volume la place occupée.`, q: [
  [R`Un triangle a une base de 10 cm et une hauteur de 6 cm. Quelle est son aire ?`, R`30 cm² : \(10 \times 6 \div 2\).`],
  [R`Une boîte mesure 5 cm, 4 cm et 3 cm. Quel est son volume ?`, R`60 cm³.`],
  [R`Comment calcule-t-on le volume d'un cylindre ?`, R`Aire du disque de base × hauteur : \(\pi \times r^2 \times h\).`]], e: R`Oublier de diviser par 2 pour l'aire du triangle.` }
},
'3eme': {
 'Fractions': { i: R`Même dénominateur pour + et − ; on multiplie en ligne pour × ; on multiplie par l'inverse pour ÷.`, q: [
  [R`Combien font \(\dfrac{2}{3} + \dfrac{1}{6}\) ?`, R`\(\dfrac{5}{6}\).`],
  [R`Combien font \(\dfrac{3}{4} \div \dfrac{3}{8}\) ?`, R`2 : \(\dfrac{3}{4} \times \dfrac{8}{3} = \dfrac{24}{12}\).`],
  [R`Dans \(1 + \dfrac{1}{2} \times 4\), par quoi commence-t-on ?`, R`Par la multiplication. Résultat : 3.`]], e: R`Oublier les priorités et calculer de gauche à droite.` },
 'Théorème de Thalès': { i: R`Quand deux droites sont parallèles, le petit et le grand triangle ont des longueurs proportionnelles.`, q: [
  [R`Que doit-on avoir pour utiliser Thalès ?`, R`Deux droites sécantes, coupées par deux droites parallèles.`],
  [R`Le grand triangle est 3 fois plus grand que le petit. Un côté du petit mesure 4 cm. Et dans le grand ?`, R`12 cm.`],
  [R`\(\dfrac{x}{5} = \dfrac{6}{10}\). Combien vaut \(x\) ?`, R`3 : \(5 \times 6 \div 10\).`]], e: R`Mélanger les deux triangles dans une fraction : il faut toujours grand sur petit, avec des côtés qui se correspondent.` },
 'Rappels calcul littéral': { i: R`On transforme une expression sans changer sa valeur : réduire, développer, factoriser.`, q: [
  [R`Développe \(5(x - 2)\).`, R`\(5x - 10\).`],
  [R`Factorise \(6x + 9\).`, R`\(3(2x + 3)\).`],
  [R`\(x + x\) et \(x \times x\), est-ce la même chose ?`, R`Non : \(x + x = 2x\) et \(x \times x = x^2\).`]], e: R`Écrire \(2x + 3 = 5x\) : on n'additionne pas des \(x\) avec des nombres seuls.` },
 'Proportionnalité': { i: R`Une vitesse, une échelle ou une évolution en pourcentage, c'est toujours de la proportionnalité.`, q: [
  [R`Par quel nombre multiplie-t-on un prix qui augmente de 20 % ?`, R`Par 1,2.`],
  [R`Un cycliste fait 15 km en 45 min. Quelle est sa vitesse en km/h ?`, R`20 km/h : 5 km tous les quarts d'heure.`],
  [R`Sur un plan, 1 cm représente 2 m. Que représentent 7 cm ?`, R`14 m.`]], e: R`Croire qu'une hausse de 20 % puis une baisse de 20 % ramènent au prix de départ.` },
 'Equations et Inequations': { i: R`On fait la même opération des deux côtés pour isoler le nombre cherché.`, q: [
  [R`Résous \(5x - 3 = 2x + 9\).`, R`\(x = 4\) : \(3x = 12\).`],
  [R`Quelles sont les solutions de \(x^2 = 49\) ?`, R`7 et −7.`],
  [R`Résous \(2x < 10\).`, R`Tous les nombres plus petits que 5.`]], e: R`Oublier la solution négative de \(x^2 = 49\).` },
 'Statistiques': { i: R`Moyenne, médiane, étendue et fréquence résument une série de données.`, q: [
  [R`Une série va de 4 à 19. Quelle est son étendue ?`, R`15 : la plus grande valeur moins la plus petite.`],
  [R`Quelle est la médiane de 2, 5, 8 et 20 ?`, R`6,5 : la moyenne des deux valeurs du milieu, 5 et 8.`],
  [R`12 élèves sur 30 viennent à vélo. Quelle est la fréquence, en pourcentage ?`, R`40 %.`]], e: R`Dans une moyenne avec des effectifs, diviser par le nombre de colonnes au lieu de l'effectif total.` },
 'Notion de fonction partie 1': { i: R`Une fonction est une machine : on entre un nombre, il en sort un autre, son image.`, q: [
  [R`\(f(3) = 7\). Quelle est l'image, quel est l'antécédent ?`, R`7 est l'image de 3. 3 est un antécédent de 7.`],
  [R`Sur un graphique, où lit-on les antécédents ?`, R`Sur l'axe horizontal. Les images se lisent sur l'axe vertical.`],
  [R`Un nombre peut-il avoir deux images ?`, R`Non, une seule. Mais il peut avoir plusieurs antécédents.`]], e: R`Inverser image et antécédent dans \(f(3) = 7\).` },
 'Notion de fonction partie 2': { i: R`Avec la formule d'une fonction, on calcule une image en remplaçant, un antécédent en résolvant une équation.`, q: [
  [R`\(f(x) = 2x + 3\). Combien vaut \(f(4)\) ?`, R`11.`],
  [R`\(f(x) = 2x + 3\). Quel est l'antécédent de 13 ?`, R`5 : on résout \(2x + 3 = 13\).`],
  [R`\(g(x) = x^2\). Combien vaut \(g(-3)\) ?`, R`9 : \((-3) \times (-3)\).`]], e: R`Trouver −9 pour \(g(-3)\) : il faut des parenthèses autour de −3.` },
 'Réciproque et contraposée du théorème de Thalès': { i: R`En comparant deux quotients, on prouve que deux droites sont parallèles, ou qu'elles ne le sont pas.`, q: [
  [R`Que compare-t-on pour savoir si deux droites sont parallèles ?`, R`Deux quotients de longueurs, calculés séparément.`],
  [R`\(\dfrac{9}{6}\) et \(\dfrac{12}{8}\) sont-ils égaux ?`, R`Oui : ils valent tous les deux 1,5.`],
  [R`Si les quotients sont différents, que conclut-on ?`, R`Les droites ne sont pas parallèles.`]], e: R`Comparer des valeurs arrondies : avec des fractions, on vérifie l'égalité exacte.` },
 'Puissances': { i: R`Les puissances servent à écrire les nombres immenses et les nombres minuscules.`, q: [
  [R`Combien vaut \(10^{-3}\) ?`, R`0,001.`],
  [R`Combien font \(10^5 \times 10^2\) ?`, R`\(10^7\) : on ajoute les exposants.`],
  [R`Écris 0,0042 en écriture scientifique.`, R`\(4{,}2 \times 10^{-3}\).`]], e: R`Croire que \(10^{-3}\) est un nombre négatif.` },
 'Multiples, diviseurs et nombres premiers': { i: R`Tout nombre entier se décompose en un produit de nombres premiers : cela aide à faire des groupes égaux.`, q: [
  [R`Qu'est-ce qu'un nombre premier ?`, R`Un nombre qui a exactement deux diviseurs : 1 et lui-même.`],
  [R`Décompose 60 en produit de nombres premiers.`, R`\(2^2 \times 3 \times 5\).`],
  [R`On a 24 billes et 36 cartes. Combien de lots identiques au maximum ?`, R`12 lots, avec 2 billes et 3 cartes chacun.`]], e: R`Dire que 1 est premier (il n'a qu'un diviseur), ou que 51 l'est (\(3 \times 17\)).` },
 'Théorème': { i: R`Choisir le bon théorème : Pythagore s'il y a un angle droit, Thalès s'il y a des droites parallèles.`, q: [
  [R`On connaît deux côtés d'un triangle rectangle et on cherche le troisième. Quel théorème ?`, R`Pythagore.`],
  [R`On veut prouver que deux droites sont parallèles. Quel outil ?`, R`La réciproque du théorème de Thalès.`],
  [R`On veut prouver qu'un triangle est rectangle. Quel outil ?`, R`La réciproque du théorème de Pythagore.`]], e: R`Commencer les calculs sans écrire les conditions du théorème : au brevet, des points se gagnent là.` },
 'Calcul littéral': { i: R`Pour multiplier deux parenthèses, chaque terme de la première multiplie chaque terme de la seconde.`, q: [
  [R`Développe \((x + 2)(x + 3)\).`, R`\(x^2 + 5x + 6\).`],
  [R`Développe \((x + 4)(x - 4)\).`, R`\(x^2 - 16\) : c'est l'identité remarquable.`],
  [R`Combien y a-t-il de produits à calculer dans \((a + b)(c + d)\) ?`, R`Quatre.`]], e: R`Ne faire que deux produits : \((x + 2)(x + 3)\) ne fait pas \(x^2 + 6\).` },
 'Transformations rappels': { i: R`Plier, faire un demi-tour ou glisser : la figure bouge, mais garde sa forme et sa taille.`, q: [
  [R`Quelle transformation correspond à un pliage ?`, R`La symétrie axiale.`],
  [R`Et à un demi-tour ?`, R`La symétrie centrale.`],
  [R`Et à un glissement ?`, R`La translation.`]], e: R`Placer l'image au bon endroit, mais dans le mauvais sens.` },
 'Fonctions affines et linéaires': { i: R`\(f(x) = ax + b\) se dessine toujours avec une droite.`, q: [
  [R`Dans \(f(x) = 3x - 2\), qui sont \(a\) et \(b\) ?`, R`\(a = 3\) et \(b = -2\).`],
  [R`Quand la droite passe-t-elle par l'origine ?`, R`Quand \(b = 0\) : la fonction est linéaire, c'est une situation de proportionnalité.`],
  [R`Un abonnement coûte 15 €, plus 4 € par séance. Écris le prix pour \(x\) séances.`, R`\(4x + 15\).`]], e: R`Inverser \(a\) et \(b\) quand la fonction est écrite \(f(x) = 5 - 2x\) : ici \(a = -2\).` },
 'Trigonométrie': { i: R`Dans un triangle rectangle, cosinus, sinus et tangente relient un angle aux longueurs.`, q: [
  [R`Quel est le moyen de retenir les trois formules ?`, R`CAH SOH TOA : cosinus = adjacent sur hypoténuse, sinus = opposé sur hypoténuse, tangente = opposé sur adjacent.`],
  [R`On connaît un angle et l'hypoténuse, on cherche le côté opposé. Quelle formule ?`, R`Le sinus.`],
  [R`Un cosinus peut-il valoir 1,4 ?`, R`Non : pour un angle aigu, il est entre 0 et 1.`]], e: R`Laisser la calculatrice en radians : elle doit être en degrés.` },
 'Transformations : Rotations et homothétie': { i: R`La rotation fait tourner sans déformer ; l'homothétie agrandit ou réduit.`, q: [
  [R`De quoi a-t-on besoin pour décrire une rotation ?`, R`D'un centre, d'un angle et d'un sens.`],
  [R`Homothétie de rapport 3 : par combien l'aire est-elle multipliée ?`, R`Par 9 : \(3^2\).`],
  [R`Et le volume ?`, R`Par 27 : \(3^3\).`]], e: R`Multiplier l'aire par 3 au lieu de 9.` },
 'Repérage': { i: R`On repère un point par des nombres, sur une droite, dans un plan, dans un pavé ou sur la Terre.`, q: [
  [R`Dans B(−4 ; 1), quelle est l'ordonnée ?`, R`1 : le second nombre, lu à la verticale.`],
  [R`Que mesure la latitude ?`, R`L'écart avec l'équateur, vers le nord ou vers le sud.`],
  [R`Que mesure la longitude ?`, R`L'écart avec le méridien de Greenwich, vers l'est ou vers l'ouest.`]], e: R`Inverser latitude et longitude : la latitude se donne en premier.` },
 'Conversions': { i: R`Changer d'unité ne change pas la grandeur, seulement le nombre qui la mesure.`, q: [
  [R`Combien de cm³ y a-t-il dans 1 L ?`, R`1 000 cm³, car 1 L = 1 dm³.`],
  [R`Convertis 72 km/h en m/s.`, R`20 m/s : 72 000 m en 3 600 s.`],
  [R`Combien de m² y a-t-il dans 3 dm² ?`, R`0,03 m².`]], e: R`Traiter les aires et les volumes comme des longueurs : 1 m³ vaut 1 000 dm³, pas 10.` },
 'Probabilités': { i: R`On compte les cas favorables et on les divise par tous les cas possibles.`, q: [
  [R`Un sac contient 3 billes rouges et 7 bleues. Quelle est la probabilité de tirer une rouge ?`, R`\(\dfrac{3}{10}\).`],
  [R`La probabilité qu'il pleuve est 0,4. Et qu'il ne pleuve pas ?`, R`0,6.`],
  [R`On lance deux pièces. Quelle est la probabilité d'avoir deux fois « pile » ?`, R`\(\dfrac{1}{4}\) : PP, PF, FP, FF.`]], e: R`Oublier des cas : avec deux pièces, PF et FP comptent pour deux.` },
 'Périmètre, aire, volume et angle': { i: R`Chaque grandeur a sa formule et son unité : cm pour un tour, cm² pour une surface, cm³ pour un volume.`, q: [
  [R`Un disque a un rayon de 10 cm. Quelle est son aire, environ ?`, R`314 cm² : \(\pi \times 10^2\).`],
  [R`Un cylindre a une base de 20 cm² et une hauteur de 7 cm. Quel est son volume ?`, R`140 cm³.`],
  [R`Dans un triangle, deux angles mesurent 35° et 75°. Et le troisième ?`, R`70°.`]], e: R`Utiliser le diamètre à la place du rayon dans \(\pi r^2\).` },
 'Triangles semblables': { i: R`Deux triangles sont semblables s'ils ont les mêmes angles : l'un est un agrandissement de l'autre.`, q: [
  [R`Combien d'angles égaux faut-il vérifier ?`, R`Deux suffisent : le troisième est alors égal aussi.`],
  [R`Que sait-on de leurs côtés ?`, R`Ils sont proportionnels.`],
  [R`Deux triangles équilatéraux sont-ils toujours semblables ?`, R`Oui : tous leurs angles mesurent 60°.`]], e: R`Associer des côtés qui ne se correspondent pas : ce sont ceux qui sont en face d'angles égaux.` }
}
};
