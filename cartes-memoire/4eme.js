MelCartes.ajoute('4eme', String.raw`
# Proportionnalité | nombres
? « 3 kg de pommes coûtent 6 € ». Quelles sont les deux grandeurs ?
! La masse de pommes et le prix.
* On n'écrit pas « pommes et euros » : on nomme ce qui se mesure.
? Quel calcul donne $x$ avec un produit en croix ?
@ tab Masse (kg) | 5 | 8 // Prix (€) | 12 | $x$
! $x=\frac{8\times 12}{5}$
* On multiplie les deux nombres de la diagonale connue, puis on divise par le troisième.
? Quelles colonnes additionnes-tu pour trouver le prix de 7 kg ?
@ tab Masse (kg) | 2 | 5 | 7 // Prix (€) | 3 | 7,5 | ?
! Celles de 2 kg et de 5 kg : $3+7{,}5=10{,}5$ €.
* C'est la linéarité.
? Laquelle des deux droites représente une situation de proportionnalité ?
@ axes -1 5 -1 5 ; f x 0 4.6 ; f 0.3*x+2 0 4.8 rouge ; T 3.6 4.4 A ; T 4.5 2.8 B
! La droite A : elle passe par l'origine du repère.
? 4 personnes : 300 g de farine. Combien pour 2 personnes ? pour 8 personnes ?
! 150 g pour 2 personnes, 600 g pour 8 personnes.
* On divise par 2, ou on multiplie par 2 : c'est la linéarité.
? Ce tableau est-il un tableau de proportionnalité ?
@ tab Durée (h) | 1 | 2 | 4 // Prix (€) | 5 | 10 | 18
! Non : 4 h devraient coûter 20 €.
? Un pull met 2 h à sécher au soleil. Combien de temps mettent 3 pulls étendus côte à côte ?
! 2 h aussi : le nombre de pulls et la durée de séchage ne sont pas proportionnels.

# Théorème de Pythagore | geometrie
? Écris l'égalité de Pythagore pour ce triangle.
@ geo P A 0,0 l ; P B 5,0 r ; P C 0,3 l ; G ABC ; R B A C
! BC² = AB² + AC²
* Le triangle est rectangle en A : l'hypoténuse est $[BC]$.
? Quel côté est l'hypoténuse ?
@ geo P E 0,1.6 l ; P F 2.6,3.6 t ; P G 4.97,0.52 r ; G EFG ; R E F G
! $[EG]$ : le côté en face de l'angle droit.
? BC² = 100. Combien vaut la longueur BC ?
! BC = $\sqrt{100}$ = 10
? Peux-tu utiliser le théorème de Pythagore ici ?
@ geo P A 0,0 l ; P B 5,0 r ; P C 2,3 t ; G ABC ; L A B 6_cm ; L C A 4_cm ; L B C ?
! Non : rien ne dit que ce triangle est rectangle.
? Tu cherches AC. Faut-il additionner ou soustraire les carrés ?
@ geo P A 0,0 l ; P B 6,0 r ; P C 0,2.5 l ; G ABC ; R B A C ; L A B 12_cm ; L B C 13_cm ; L C A ?
! Soustraire : AC² = 13² − 12².
* On connaît l'hypoténuse, et on cherche un côté plus petit.
? Où est l'erreur : 7² = 14 ?
! 7² = 7 × 7 = 49. Le carré n'est pas le double.
? $\sqrt{50}$ est compris entre quels entiers qui se suivent ?
! Entre 7 et 8, car $7^2=49$ et $8^2=64$.
? Les côtés de l'angle droit mesurent 6 cm et 8 cm. L'hypoténuse peut-elle mesurer 7 cm ?
! Non : l'hypoténuse est toujours le plus grand côté. Elle dépasse 8 cm.

# Nombres relatifs | nombres
? Calcule $-7+3$, puis $-7-3$.
! $-7+3=-4$
$-7-3=-10$
? Quel est le signe de $(-2)\times 5\times(-1)\times(-4)$ ?
! Négatif : il y a 3 signes −.
* Un nombre impair de signes − donne un produit négatif.
? Où est l'erreur : « $-5-2=+7$, car moins et moins font plus » ?
! La règle des signes est celle des multiplications. Ici, on ajoute deux nombres négatifs : $-5-2=-7$.
? Calcule $5-(-3)$.
! 8
* Soustraire un nombre, c'est ajouter son opposé : $5+3=8$.
? Il fait −4 °C le matin et 6 °C à midi. De combien la température a-t-elle augmenté ?
! De 10 °C
* $6-(-4)=6+4=10$
? Calcule $(-24)\div(-6)$.
! 4
* Deux signes −, donc le résultat est positif.
? Le produit de deux nombres est négatif. Que sais-tu de leurs signes ?
! L'un est positif, l'autre est négatif.
? Quel calcul donne le plus petit résultat : $-3+(-5)$ ou $(-3)\times(-5)$ ?
! $-3+(-5)=-8$
* $(-3)\times(-5)=15$

# Rappels calcul littéral | lettres
? Développe $3(x-4)$.
! $3x-12$
? Réduis $x+x$, puis $x\times x$.
! $x+x=2x$
$x\times x=x^2$
? Où est l'erreur : $3x+5=8x$ ?
! $3x$ et 5 ne sont pas des termes semblables : on ne peut pas réduire.
* Pour $x=2$ : $3\times 2+5=11$, mais $8\times 2=16$.
? Factorise $5x+15$.
! $5(x+3)$
* $5x+15=5\times x+5\times 3$
? Quelle expression donne l'aire du grand rectangle : $4(a+3)$ ou $4a+3$ ?
@ geo Q 0,0 ; Q 3,0 ; Q 5,0 ; Q 5,2.4 ; Q 3,2.4 ; Q 0,2.4 ; G q1q3q4q6 ; S q2 q5 ; L q1 q2 a ; L q2 q3 3 ; L q3 q4 4
! $4(a+3)$, qui est aussi égal à $4a+12$.
? Réduis $7a-2a+a$.
! $6a$
* $a$ tout seul, c'est $1a$ : $7-2+1=6$.
? $5(x+2)$ : est-ce une somme ou un produit ?
! Un produit : on multiplie 5 par la parenthèse.
* La développer donne une somme : $5x+10$.
? Calcule de tête $7\times 102$ avec la distributivité.
! $7\times 100+7\times 2=714$

# Symétrie axiale et centrale | geometrie
? Quelle symétrie transforme la figure 1 en la figure 2 ?
@ geo Q -4.4,-2 ; Q -1.2,-2 ; Q -1.2,-0.5 ; Q 4.4,2 ; Q 1.2,2 ; Q 1.2,0.5 ; P O 0,0 b + ; G q1q2q3 ; G q4q5q6 vert ; T -2.2,-1.6 1 ; T 2.2,1.6 2
! La symétrie centrale de centre O : la figure a fait un demi-tour.
? A' est le symétrique de A par rapport à O. Que représente O pour $[AA']$ ?
@ geo P A -3,-1 l + ; P O 0,0 b + ; P A' 3,1 r + ; S A A' ; M A O 1 ; M O A' 1
! Le milieu du segment $[AA']$.
? Un angle mesure 47°. Combien mesure son image par une symétrie ?
! 47° : les symétries conservent les angles.
? Quelle symétrie transforme la figure 1 en la figure 2 ?
@ geo Q -4,-1.4 ; Q -1,-1.4 ; Q -1,1 ; Q 4,-1.4 ; Q 1,-1.4 ; Q 1,1 ; Q 0,-2.1 ; Q 0,1.8 ; G q1q2q3 ; G q4q5q6 vert ; S q7 q8 rouge ; T -1.7,-0.8 1 ; T 1.7,-0.8 2
! La symétrie axiale dont l'axe est la droite rouge : on peut plier.
? Quel est le symétrique de A par rapport à O dans ce parallélogramme ?
@ geo P A 0,0 l ; P B 5,0 r ; P C 6.6,3 r ; P D 1.6,3 l ; P O 3.3,1.5 t ; G ABCD ; S A C rouge ; S B D rouge
! Le point C : O est le milieu de la diagonale $[AC]$.
? La lettre N a-t-elle un axe de symétrie ? un centre de symétrie ?
! Un centre de symétrie, mais pas d'axe.
* On retrouve la lettre N après un demi-tour.
? $[A'B']$ est le symétrique de $[AB]$ par rapport à O, et AB = 5 cm. Que sais-tu de $[A'B']$ ?
! Il mesure 5 cm, et il est parallèle à $[AB]$.

# Fractions partie 1 | nombres
? Calcule $2-\frac{3}{5}$.
! $\frac{7}{5}$
* $2=\frac{10}{5}$, et $\frac{10}{5}-\frac{3}{5}=\frac{7}{5}$.
? 51 est-il un nombre premier ?
! Non : $51=3\times 17$.
* $5+1=6$, donc 51 est divisible par 3.
? Simplifie $\frac{18}{24}$.
! $\frac{3}{4}$
* $\frac{3\times 6}{4\times 6}$
? Où est l'erreur : $\frac{1}{2}+\frac{1}{3}=\frac{2}{5}$ ?
! On n'additionne ni les dénominateurs, ni des parts de tailles différentes.
* $\frac{3}{6}+\frac{2}{6}=\frac{5}{6}$
? Quel dénominateur commun choisis-tu pour $\frac{2}{3}+\frac{1}{4}$ ?
! 12
* $\frac{8}{12}+\frac{3}{12}=\frac{11}{12}$
? Laquelle est la plus proche de 1 : $\frac{3}{4}$ ou $\frac{9}{10}$ ?
! $\frac{9}{10}$ : il ne manque qu'un dixième. À $\frac{3}{4}$, il manque un quart.
? Trouve l'intrus parmi ces nombres premiers : 2 ; 7 ; 9 ; 13 ; 23
! 9, car $9=3\times 3$.
? Calcule $\frac{5}{8}+\frac{1}{4}$.
! $\frac{7}{8}$
* $\frac{1}{4}=\frac{2}{8}$

# Statistiques | donnees
? Quelle est la médiane de 9 ; 4 ; 12 ; 7 ; 10 ?
! 9
* On range d'abord : 4 ; 7 ; 9 ; 10 ; 12. La valeur du milieu est la 3ᵉ.
? Quelle est la moyenne de 8, 12 et 13 ?
! 11
* $(8+12+13)\div 3=33\div 3=11$
? 5 élèves sur 25 portent des lunettes. Quelle est la fréquence, en pourcentage ?
! 20 %
* $\frac{5}{25}=\frac{1}{5}=0{,}20$
? Tu as 10 et 14 de moyenne sur deux trimestres. Ta moyenne peut-elle être 15 ?
! Non : une moyenne est toujours entre la plus petite et la plus grande valeur.
? Quelle fréquence manque-t-il ?
@ tab Sport | Foot | Judo | Yoga // Fréquence | 45_% | 25_% | ?
! 30 %
* La somme des fréquences est égale à 100 %.
? Une note de 10 (coefficient 1) et une note de 16 (coefficient 2). La moyenne est-elle plus proche de 10 ou de 16 ?
! De 16, qui compte double : la moyenne est 14.
* $(10+16+16)\div 3=42\div 3=14$
? La médiane de cette série rangée est-elle 8, 9 ou 10 : 3 ; 5 ; 8 ; 10 ; 11 ; 15 ?
! 9
* L'effectif est pair : on prend la moyenne de 8 et de 10.

# Calcul littéral nouveautés | lettres
? Enlève les parenthèses : $a-(b-c)$
! $a-b+c$
* Un − devant une parenthèse change tous les signes à l'intérieur.
? Exprime le périmètre de ce rectangle en fonction de $x$.
@ geo Q 0,0 ; Q 6,0 ; Q 6,2.6 ; Q 0,2.6 ; G q1q2q3q4 ; L q1 q2 x_+_3 ; L q2 q3 x
! $4x+6$
* Deux largeurs font $2x$, deux longueurs font $2x+6$.
? « Je choisis un nombre $x$, j'ajoute 5, puis je multiplie par 2. » Quelle expression obtiens-tu ?
! $2(x+5)$
* Les parenthèses sont obligatoires : on multiplie tout le résultat.
? Où est l'erreur : $8x-(3x-5)=8x-3x-5$ ?
! Le signe de $-5$ doit changer aussi : $8x-3x+5=5x+5$.
? Réduis $4-(x+1)$.
! $3-x$
* $4-x-1=3-x$
? Lucas a $x$ euros. Emma a 3 € de moins que lui. Combien ont-ils à eux deux ?
! $x+(x-3)=2x-3$
? Vrai ou faux : $6x+(2x-1)=8x-1$ ?
! Vrai : un + devant une parenthèse ne change aucun signe.

# Réciproque et contraposée du théorème de Pythagore | geometrie
? AB = 5 cm, AC = 12 cm, BC = 13 cm. Quel carré calcules-tu tout seul, à gauche ?
! BC² = 13² : c'est le carré du plus long côté.
? Tu trouves Gauche = 169 et Droite = 169. Que peux-tu conclure ?
! Le triangle est rectangle, d'après la réciproque du théorème de Pythagore.
? Le triangle ABC vérifie BC² = AB² + AC². En quel sommet est-il rectangle ?
! En A : c'est le sommet en face du plus long côté, $[BC]$.
? Tu connais les trois longueurs d'un triangle. Peux-tu savoir s'il est rectangle ?
! Oui : on compare le carré du plus long côté et la somme des carrés des deux autres.
? EF² = 49, mais DE² + DF² = 41. Le triangle DEF est-il rectangle ?
! Non, d'après la contraposée du théorème de Pythagore.
? « La figure a un angle qui a l'air droit. » Cela suffit-il pour dire que le triangle est rectangle ?
! Non : un dessin ne prouve rien. Il faut comparer les carrés des longueurs.
? Théorème direct ou réciproque ?
@ geo P A 0,0 l ; P B 4,0 r ; P C 0,3 l ; G ABC ; L A B 4_cm ; L C A 3_cm ; L B C 5_cm
! La réciproque : on connaît les trois longueurs, et on veut savoir s'il y a un angle droit.
? Un maçon mesure 3 m sur un mur, 4 m sur l'autre. Quelle diagonale prouve que le coin est droit ?
! 5 m, car $3^2+4^2=9+16=25=5^2$.

# Translations | geometrie
? Quelle est l'image du point A par la translation qui transforme D en E ?
@ geo P D 0,3 t ; P E 3,4 t ; P A 0,0 b + ; P M 3,1 r + ; P N -3,-1 l + ; P R 3,-1 r + ; V D E
! Le point M.
* On avance de 3 et on monte de 1, comme de D à E.
? Tu montes un escalier roulant sans bouger. Est-ce une translation ?
! Oui : tu glisses sans tourner.
? La figure 2 est-elle l'image de la figure 1 par une translation ?
@ geo Q -4.4,-1 ; Q -1.4,-1 ; Q -4.4,1 ; Q 4.4,-1 ; Q 1.4,-1 ; Q 4.4,1 ; G q1q2q3 ; G q4q5q6 vert ; T -3.6,-0.4 1 ; T 3.6,-0.4 2
! Non : elle a été retournée. C'est une symétrie axiale.
? A' est l'image de A par la translation qui transforme D en E. Quel quadrilatère est un parallélogramme ?
@ geo P D 0,2.4 t ; P E 3.4,3.2 t ; P A 0.8,0 b ; P A' 4.2,0.8 b ; V D E ; V A A'
! DEA'A, dans cet ordre.
? Un triangle a une aire de 12 cm². Quelle est l'aire de son image par une translation ?
! 12 cm² : une translation conserve les aires.
? Un carrelage recouvre tout le sol avec un seul motif. Est-ce une frise ou un pavage ?
! Un pavage : le motif se répète dans deux directions.
* Une frise ne se répète que dans une direction, comme un ruban.
? Une translation envoie A sur B. Où envoie-t-elle B : sur A, ou plus loin ?
@ geo P A 0,0 b + ; P B 2.6,0.8 b + ; V A B
! Plus loin, dans le même sens et à la même distance. Elle ne revient jamais en arrière.

# Equations | lettres
? Résous $x-7=-2$.
! $x=5$
* On ajoute 7 des deux côtés.
? 3 est-il solution de $2x+1=10-x$ ?
! Oui. Gauche : $2\times 3+1=7$.
Droite : $10-3=7$.
? Dans $-4x=12$, par quel nombre divises-tu ?
! Par $-4$, avec son signe : $x=-3$.
? Quelle est la première flèche pour $3x+5=17$ ?
! $-5$ des deux côtés : $3x=12$.
* La deuxième est $\div 3$ : $x=4$.
? Où est l'erreur : $5x=20$, donc $x=20-5=15$ ?
! $5x$ veut dire $5\times x$ : on divise par 5, donc $x=4$.
? Quelle est la première étape pour $5x+2=3x+10$ ?
! $-3x$ des deux côtés, pour regrouper les $x$ : $2x+2=10$.
? La balance est en équilibre : 2 boîtes identiques d'un côté, 10 kg de l'autre. Quelle équation écris-tu ?
! Soit $x$ la masse d'une boîte, en kg : $2x=10$, donc $x=5$.
? Je pense à un nombre. Je le double, j'ajoute 1, et je trouve 9. Quel est ce nombre ?
! 4
* $2x+1=9$, donc $2x=8$.

# Fractions partie 2 | nombres
? Calcule $\frac{2}{3}\times\frac{5}{7}$.
! $\frac{10}{21}$
? Quel est l'inverse de $\frac{3}{4}$ ? de 5 ?
! $\frac{4}{3}$ et $\frac{1}{5}$
* Un nombre multiplié par son inverse donne 1.
? Transforme en multiplication : $\frac{2}{5}\div\frac{3}{4}$
! $\frac{2}{5}\times\frac{4}{3}$
* Diviser par une fraction, c'est multiplier par son inverse.
? Calcule les $\frac{2}{3}$ de 33.
! 22
* Le tiers de 33 est 11.
? Dans $\frac{1}{2}+\frac{1}{2}\times\frac{1}{3}$, que calcules-tu en premier ?
! La multiplication, qui est prioritaire : $\frac{1}{6}$.
? Où est l'erreur : l'inverse de 4 est $-4$ ?
! $-4$ est l'opposé de 4. L'inverse de 4 est $\frac{1}{4}$.
? Combien de verres de $\frac{1}{4}$ de litre remplis-tu avec 2 litres ?
! 8 verres
* $2\div\frac{1}{4}=2\times 4=8$
? Calcule de tête $\frac{7}{9}\times\frac{9}{5}$.
! $\frac{7}{5}$ : on simplifie par 9 avant de multiplier.

# Probabilités | donnees
? On lance un dé à 6 faces. Quelle est la probabilité d'obtenir un nombre plus grand que 4 ?
! $\frac{2}{6}=\frac{1}{3}$
* Les issues qui conviennent : 5 et 6.
? Un élève trouve une probabilité égale à $1{,}3$. Que lui dis-tu ?
! Il y a une erreur : une probabilité est toujours entre 0 et 1.
? La probabilité qu'il pleuve est 0,3. Quelle est la probabilité qu'il ne pleuve pas ?
! 0,7
* $1-0{,}3=0{,}7$
? Un sac contient 1 boule rouge et 3 boules bleues. Vrai ou faux : on a une chance sur deux de tirer la rouge ?
! Faux : il y a 4 boules, donc la probabilité est $\frac{1}{4}$.
* Il y a deux couleurs, mais elles n'ont pas la même probabilité.
? On lance deux fois une pièce. Quelle est la probabilité d'obtenir deux fois pile ?
@ tab 1er_\_2e | P | F // P | PP | PF // F | FP | FF
! $\frac{1}{4}$
* Une seule issue sur les 4 du tableau : PP.
? Avec un dé, cite un évènement impossible et un évènement certain.
! Impossible : obtenir 7. Certain : obtenir moins de 7.
? Quel sac choisis-tu pour tirer une rouge : 2 rouges sur 5 boules, ou 3 rouges sur 10 boules ?
! Le premier : $\frac{2}{5}=\frac{4}{10}$, et c'est plus que $\frac{3}{10}$.

# Pourcentages et vitesse | nombres
? Un prix augmente de 30 %. Quel pourcentage du prix initial paies-tu ?
! 130 %
* $100+30=130$
? Convertis 1,5 h en heures et minutes.
! 1 h 30 min
* 0,5 h, c'est la moitié de 60 min. Ce n'est pas 50 min.
? On roule à 60 km/h. Quelle distance parcourt-on en 20 min ? Aide-toi du tableau.
@ tab Distance (km) | 60 | ? // Durée (min) | 60 | 20
! 20 km
* 20 min, c'est 3 fois moins que 60 min.
? Combien font 30 % de 40 € ?
! 12 €
* 10 % de 40 €, c'est 4 €. Trois fois plus : 12 €.
? Une voiture fait 150 km en 2 h. Quelle est sa vitesse moyenne ?
@ tab Distance (km) | 150 | ? // Durée (h) | 2 | 1
! 75 km/h
* En 1 h, elle parcourt 2 fois moins de kilomètres qu'en 2 h.
? Un vélo à 50 € est soldé à −20 %. Combien coûte-t-il ?
! 40 €
* 20 % de 50 €, c'est 10 €.
? 45 min : est-ce 0,45 h ou 0,75 h ?
! 0,75 h : 45 min, c'est trois quarts d'heure.
? Un piéton marche 2 km en 30 min. Quelle est sa vitesse moyenne en km/h ?
! 4 km/h
* En 1 h, deux fois plus de temps, il fait deux fois plus de kilomètres.

# Puissances | nombres
? Où est l'erreur : $5^3=15$ ?
! $5^3$ n'est pas $5\times 3$. C'est $5\times5\times5=125$.
? Calcule $(-2)^4$, puis $-2^4$.
! $(-2)^4=16$
$-2^4=-16$
* Sans parenthèses, l'exposant ne s'applique qu'au 2.
? Écris $10^5$ et $10^{-3}$ en écriture décimale.
! $10^5=100\,000$
$10^{-3}=0{,}001$
? Écris $0{,}0072$ en écriture scientifique.
! $7{,}2\times 10^{-3}$
? Quel est le signe de $(-3)^{21}$ ?
! Négatif : l'exposant est impair.
? Laquelle est une écriture scientifique : $45\times 10^3$ ou $4{,}5\times 10^4$ ?
! $4{,}5\times 10^4$ : il y a un seul chiffre, non nul, avant la virgule.
? Calcule $5\times 2^3$.
! 40
* On calcule la puissance d'abord : $5\times 8=40$, et pas $10^3$.
? Lequel est le plus grand : $3\times 10^5$ ou $9\times 10^4$ ?
! $3\times 10^5$
* $300\,000$ est plus grand que $90\,000$.

# Repérage | geometrie
? Quelles sont les coordonnées de A et de B ?
@ axes -4 4 -3 3 ; pt A -3 2 ; pt B 2 -1
! $A(-3\,;\,2)$ et $B(2\,;\,-1)$
* L'abscisse en premier, l'ordonnée en second.
? Le point $C(0\,;\,4)$ est-il sur l'axe des abscisses ou sur l'axe des ordonnées ?
! Sur l'axe des ordonnées, car son abscisse est 0.
? Quelle est l'abscisse du point M ?
@ grad -2 2 4 | M -3/4
! $-\frac{3}{4}$
* Chaque unité est partagée en 4, et le point est à gauche de 0.
? Quel point a pour coordonnées $(1\,;\,-2)$ ?
@ axes -4 4 -3 3 ; pt R -2 1 ; pt S 1 -2 ; pt T -1 2
! Le point S.
* On avance de 1, puis on descend de 2.
? Un point est posé sur le sol du repère d'un pavé droit. Laquelle de ses trois coordonnées connais-tu ?
! La dernière : sa cote est égale à 0.
* Par exemple $G(4\,;\,0\,;\,0)$.
? $P(3\,;\,2)$ et $R(3\,;\,-5)$. La droite $(PR)$ est-elle horizontale ou verticale ?
! Verticale : les deux points ont la même abscisse.
? Où est l'erreur ? Zoé a lu $A(1\,;\,3)$.
@ axes -1 5 -1 4 ; pt A 3 1
! Elle a inversé les deux nombres : $A(3\,;\,1)$. L'abscisse vient en premier.

# Conversions | nombres
? Convertis 2,5 km en mètres.
! 2 500 m
? Où est l'erreur : « 1 m² = 100 cm² » ?
! 1 m = 100 cm, mais un carré de 1 m de côté contient $100\times100=10\,000$ cm².
? Combien de bouteilles de 1 L remplis-tu avec 1 m³ d'eau ?
! 1 000 bouteilles
* 1 L = 1 dm³, et 1 m³ = 1 000 dm³.
? Quelle est l'unité la plus adaptée pour l'aire d'une chambre : cm², m² ou km² ?
! Le m² : une chambre a une aire de 10 m² environ.
? Convertis 3 dm² en cm².
! 300 cm²
* 1 dm² = $10\times 10$ cm² : il y a deux colonnes par unité.
? Une canette contient 33 cL. Est-ce 330 mL ou 3 300 mL ?
! 330 mL : 1 cL = 10 mL.
? Range du plus petit au plus grand : 50 cm ; 3 m ; 0,2 km ; 900 mm
! 50 cm ; 900 mm ; 3 m ; 0,2 km
* 900 mm = 90 cm et 0,2 km = 200 m.
? Un dé a un volume de 1 cm³. Combien de millilitres d'eau contiendrait-il ?
! 1 mL

# Périmètres, aires et volumes | geometrie
? Calcule le volume de ce pavé droit.
@ pave 5_cm 3_cm 2_cm
! 30 cm³
* $5\times 3\times 2=30$
? $2\pi r$ et $\pi r^2$ : laquelle donne l'aire du disque ?
! $\pi r^2$
* Une aire s'obtient en multipliant deux longueurs. $2\pi r$ est la longueur du cercle.
? Calcule l'aire de ce parallélogramme.
@ geo P A 0,0 ; P B 5,0 ; P C 6.6,3 ; P D 1.6,3 ; P H 1.6,0 ; G ABCD ; S D H rouge ; R B H D ; L A B 6_cm ; L B C 4_cm ; T 2.6,1.4 3_cm
! 18 cm²
* Base × hauteur : $6\times 3$. Le côté oblique de 4 cm ne sert pas.
? Un cylindre a pour volume 30 cm³. Quel est le volume du cône de même base et de même hauteur ?
! 10 cm³ : le cône est 3 fois plus petit.
? Une boîte de conserve : quelle formule donne son volume ?
! aire de la base × hauteur
* C'est un cylindre : $\mathcal V=\pi r^2\times h$.
? Un disque a un rayon de 10 cm. Son aire est-elle proche de 31 cm², de 63 cm² ou de 314 cm² ?
! De 314 cm² : $\pi\times 10^2=100\pi$.
? Un cube a une arête de 1 cm. On double l'arête. Par combien le volume est-il multiplié ?
! Par 8
* $2\times 2\times 2=8$ cm³
? Quel calcul donne l'aire de ce trapèze ?
@ geo P A 0,0 ; P B 6,0 ; P C 4.6,2.6 ; P D 1.6,2.6 ; P H 1.6,0 ; G ABCD ; S D H rouge ; R B H D ; L A B 8_cm ; L C D 4_cm ; T 2.6,1.2 3_cm
! $\frac{(8+4)\times 3}{2}=18$ cm²
`);
