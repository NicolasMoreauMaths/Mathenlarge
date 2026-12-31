MelCartes.ajoute('3eme', String.raw`
# Théorème de Thalès | geometrie
? $(MN)$ est parallèle à $(BC)$. Écris les trois quotients égaux.
@ geo P A 1.5,4 t ; P B 0,0 l ; P C 5,0 r ; P M 0.7,1.867 l ; P N 3.367,1.867 r ; G ABC grand ; G AMN petit
! $\frac{AB}{AM}=\frac{AC}{AN}=\frac{BC}{MN}$
* Le grand triangle ABC est en rouge, le petit AMN est en vert : grand sur petit, partout.
? Peux-tu utiliser le théorème de Thalès sur cette figure ?
@ geo P A 1.5,4 t ; P B 0,0 l ; P C 5,0 r ; P M 0.6,1.6 l ; P N 2.9,2.4 r ; G ABC ; S M N rouge
! Non : rien ne dit que $(MN)$ et $(BC)$ sont parallèles, et ça se voit même à l'œil.
? $(AB)$ est parallèle à $(DE)$. Écris les trois quotients égaux.
@ geo P A -3,2.4 l ; P B 3.6,2.4 r ; P C 0,0 rr ; P D -2.1,-1.4 l ; P E 1.75,-1.4 r ; S A B ; G CAB grand ; G CDE petit ; S A E ; S B D
! $\frac{CA}{CE}=\frac{CB}{CD}=\frac{AB}{ED}$
* Le point commun est C. A et E sont alignés avec C, B et D aussi.
? $(MN)$ est parallèle à $(BC)$. AB = 6 et AM = 3. Combien de fois BC est-il plus grand que MN ?
! 2 fois, car $\frac{AB}{AM}=\frac{6}{3}=2$.
? Où est l'erreur ? AM = 2, MB = 4, et Tom écrit $\frac{AB}{AM}=\frac{4}{2}$.
@ geo P A 1.5,4 t ; P B 0,0 l ; P C 5,0 r ; P M 1,2.667 l ; P N 2.667,2.667 r ; G ABC grand ; G AMN petit ; L A M 2 ; L M B 4
! Il a pris MB au lieu de AB. Le grand côté est AB = 2 + 4 = 6 : le quotient vaut $\frac{6}{2}=3$.
? $\frac{AC}{AN}=3$ et AN = 5 cm. Combien vaut AC ?
! 15 cm : AC est 3 fois plus grand que AN.
? Quel est le grand triangle : AMN, ABC ou le quadrilatère MNCB ?
@ geo P A 0,2 l ; P B 5,4 t ; P C 5,0.4 b ; P M 3,3.2 t ; P N 3,1.04 b ; S A B ; S A C ; S B C ; S M N
! ABC. Le petit est AMN, et ils ont le sommet A en commun.
* MNCB est un trapèze, pas un triangle : on ne l'utilise pas dans les quotients.

# Rappels calcul littéral | lettres
? Développe $-2(x-3)$.
! $-2x+6$
* $-2\times(-3)=+6$
? Factorise $x^2+5x$.
! $x(x+5)$
* $x^2+5x=x\times x+5\times x$
? Où est l'erreur : $2x+3x^2=5x^3$ ?
! On ne regroupe pas les $x$ avec les $x^2$ : $2x+3x^2$ est déjà réduit.
? Calcule $3x^2$ pour $x=-2$.
! 12
* $3\times(-2)^2=3\times 4=12$
? Quel est l'opposé de $a-b$ ?
! $-a+b$
* On change le signe de chaque terme.
? $(x+2)(x-5)$ : forme développée ou forme factorisée ?
! Forme factorisée : c'est un produit.
? Réduis $4x^2+3x-x^2+2x$.
! $3x^2+5x$
? Factorise $7x-21$.
! $7(x-3)$

# Proportionnalité | nombres
? Ce tableau est-il un tableau de proportionnalité ?
@ tab Volume (L) | 2 | 5 | 10 // Prix (€) | 3 | 7,5 | 15
! Oui : chaque prix est égal au volume multiplié par 1,5.
? Quel calcul donne $x$ ?
@ tab Volume (L) | 4 | 7 // Prix (€) | 10 | $x$
! $x=\frac{7\times 10}{4}$
* On multiplie la diagonale connue, on divise par le troisième nombre.
? Laquelle des deux courbes représente une situation de proportionnalité ?
@ axes -1 5 -1 5 ; f 0.8*x 0 4.8 ; f 0.2*x*x 0 4.8 rouge ; T 3 3.3 A ; T 3.6 1.7 B
! A : ses points sont alignés avec l'origine du repère.
? Un train roule à 120 km/h. Quelle distance parcourt-il en 15 min ?
@ tab Distance (km) | 120 | ? // Durée (min) | 60 | 15
! 30 km
* 15 min, c'est 4 fois moins que 60 min.
? Sur une carte au 1/25 000, combien représente 1 cm en réalité ?
! 25 000 cm, c'est-à-dire 250 m.
? Un prix baisse de 15 %. Par quel nombre le multiplies-tu ?
! Par 0,85
* On paie $100-15=85$ % du prix de départ.
? Un ticket coûte 2 €, dix tickets coûtent 15 €. Le prix est-il proportionnel au nombre de tickets ?
! Non : dix tickets devraient coûter 20 €.
? Un coureur fait 3 km en 12 min. À la même allure, combien en 1 h ?
! 15 km
* 60 min, c'est 5 fois plus que 12 min.

# Notion de fonction partie 1 | fonctions
? Quelle est l'image de 2 par $f$ ?
@ axes -1 5 -1 4 ; f 0.5*(x-1)*(x-1)+1-0.5 -0.9 3.6 ; pt _ 2 1 ; vh 2 1
! $f(2)=1$
* On part de 2 sur l'axe des abscisses, on rejoint la courbe, et on lit l'ordonnée.
? $f(3)=7$. Quel nombre est l'image ? Quel nombre est l'antécédent ?
! 7 est l'image de 3.
3 est un antécédent de 7.
? Combien d'antécédents de 2 lis-tu ?
@ axes -4 4 -1 5 ; f x*x/2 -3.1 3.1 ; f 2 -4 4 rouge
! Deux : $-2$ et 2.
* La droite horizontale à la hauteur 2 coupe la courbe en deux points.
? $f(x)=5x-2$. Quelle est l'image de 4 ?
! 18
* $f(4)=5\times 4-2=18$
? Quel est un antécédent de 9 par $f$ ?
@ tab $x$ | 0 | 2 | 4 // $f(x)$ | 5 | 9 | 1
! 2, car $f(2)=9$.
* Les images sont sur la ligne du bas.
? Cette courbe peut-elle être celle d'une fonction ?
@ axes -3 3 -3 3 ; f Math.sqrt(4-x*x) -2 2 ; f -Math.sqrt(4-x*x) -2 2
! Non : 0 aurait deux images, 2 et $-2$. Un nombre a une seule image.
? $f(5)=0$. La courbe de $f$ passe par quel point : $(5\,;\,0)$ ou $(0\,;\,5)$ ?
! $(5\,;\,0)$ : l'abscisse est l'antécédent, l'ordonnée est l'image.

# Notion de fonction partie 2 | fonctions
? $f(x)=3x+1$. Quel est l'antécédent de 13 ?
! 4
* $3x+1=13$, donc $3x=12$ et $x=4$.
? Quels sont les antécédents de 9 par la fonction carré ?
! 3 et $-3$
* $3^2=9$ et $(-3)^2=9$
? $f(x)=x^2$. Où est l'erreur : $f(-5)=-25$ ?
! $f(-5)=(-5)^2=25$.
* Avec la calculatrice, il faut taper les parenthèses.
? $-4$ a-t-il un antécédent par la fonction carré ?
! Non : un carré n'est jamais négatif.
? « Trouve l'antécédent de 10 par $f$. » Calcules-tu $f(10)$, ou résous-tu $f(x)=10$ ?
! On résout $f(x)=10$.
* $f(10)$ est l'image de 10.
? Quelle courbe est celle de la fonction carré ?
@ axes -3 3 -1 5 ; f x*x -2.2 2.2 ; f x+2 -2.8 2.9 rouge ; T -2.5 4 A ; T 1.2 4 B
! La courbe A : elle est symétrique par rapport à l'axe des ordonnées, et ce n'est pas une droite.
? Quel programme de calcul correspond à $f(x)=(x+3)^2$ : ajouter 3 puis mettre au carré, ou l'inverse ?
! Ajouter 3, puis mettre au carré.
* L'inverse donnerait $x^2+3$.

# Réciproque et contraposée du théorème de Thalès | geometrie
? Quels deux quotients compares-tu pour savoir si $(MN)$ et $(BC)$ sont parallèles ?
@ geo P A 1.5,4 t ; P B 0,0 l ; P C 5,0 r ; P M 0.7,1.867 l ; P N 3.367,1.867 r ; G ABC grand ; G AMN petit
! $\frac{AB}{AM}$ et $\frac{AC}{AN}$ : grand côté sur petit côté.
? $\frac{AB}{AM}=1{,}5$ et $\frac{AC}{AN}=1{,}5$. Les points sont alignés dans le même ordre. Que conclus-tu ?
! $(MN)$ et $(BC)$ sont parallèles, d'après la réciproque du théorème de Thalès.
? $\frac{AB}{AM}=\frac{4}{3}$ et $\frac{AC}{AN}=1{,}33$. Les quotients sont-ils égaux ?
! Non : $\frac{4}{3}\neq 1{,}33$. Les droites ne sont pas parallèles, d'après la contraposée.
* On compare des valeurs exactes, jamais des arrondis.
? Les points A, M, B et A, N, C sont-ils placés dans le même ordre ?
@ geo P A 0,0 b ; P B 4.4,2.2 r ; P C 4,-1.6 r ; P M 2,1 t ; P N -2,0.8 l ; S A B ; S N C ; S M N rouge
! Non : M est entre A et B, mais N est de l'autre côté de A. On ne peut pas utiliser la réciproque.
? AB = 6, AM = 3, AC = 10, AN = 5. Les droites $(MN)$ et $(BC)$ sont-elles parallèles, si M est sur $[AB]$ et N sur $[AC]$ ?
! Oui : les deux quotients valent 2.
? Tu veux prouver que deux droites sont parallèles, et tu connais quatre longueurs. Théorème de Thalès ou réciproque ?
! La réciproque : le parallélisme est la conclusion, pas une donnée.
? $\frac{AB}{AM}=2$ et $\frac{AC}{AN}=2{,}1$. Réciproque ou contraposée ?
! La contraposée : les quotients sont différents, donc les droites ne sont pas parallèles.

# Puissances | nombres
? Écris $2^{-3}$ sous forme de fraction.
! $\frac{1}{8}$
* $2^{-3}=\frac{1}{2^3}$
? Vrai ou faux : $5^{-2}$ est un nombre négatif ?
! Faux : $5^{-2}=\frac{1}{25}$.
* Un exposant négatif ne donne pas un résultat négatif.
? Calcule $(-3)^2$, puis $-3^2$.
! $(-3)^2=9$
$-3^2=-9$
? Écris $36\times10^5$ en écriture scientifique.
! $3{,}6\times10^6$
* $36=3{,}6\times10$
? Combien vaut $(-1)^{250}$ ? et $(-1)^{51}$ ?
! 1, car 250 est pair.
$-1$, car 51 est impair.
? Écris $0{,}000\,45$ en écriture scientifique.
! $4{,}5\times 10^{-4}$
? Combien vaut $7^0$ : 0, 1 ou 7 ?
! 1
? Un cheveu mesure environ $7\times10^{-5}$ m de large. Est-ce plus ou moins qu'un millimètre ?
! Moins : un millimètre, c'est $10^{-3}$ m.

# Multiples, diviseurs et nombres premiers | nombres
? 91 est-il un nombre premier ?
! Non : $91=7\times 13$.
? Rends $\frac{42}{70}$ irréductible.
! $\frac{3}{5}$
* On divise en haut et en bas par 14.
? $12=2\times 6$ : est-ce la décomposition en facteurs premiers de 12 ?
! Non : 6 n'est pas premier. $12=2\times 2\times 3=2^2\times 3$
? $60=2^2\times 3\times 5$. Sans poser de division, dis si 15 est un diviseur de 60.
! Oui : $15=3\times 5$, et ces deux facteurs sont dans la décomposition.
? 1 est-il un nombre premier ?
! Non : il n'a qu'un seul diviseur, et un nombre premier en a exactement deux.
? 4 581 est-il divisible par 9 ?
! Oui : $4+5+8+1=18$, et 18 est un multiple de 9.
? 12 bonbons et 18 gâteaux : peut-on faire 6 sachets identiques, sans reste ?
! Oui : 2 bonbons et 3 gâteaux par sachet.
* 6 est un diviseur commun à 12 et à 18.
? Trouve l'intrus parmi ces nombres premiers : 17 ; 29 ; 39 ; 41
! 39, car $39=3\times 13$.

# Théorème | geometrie
? Tu cherches BC. Quel outil prends-tu ?
@ geo P A 0,0 l ; P B 5,0 r ; P C 0,3 l ; G ABC ; R B A C ; L A B 5_cm ; L C A 3_cm ; L B C ?
! Le théorème de Pythagore : le triangle est rectangle, et on connaît deux côtés.
? EFG est rectangle en F. Quelle égalité écris-tu ?
@ geo P E 0,1.6 l ; P F 2.6,3.6 t ; P G 4.97,0.52 r ; G EFG ; R E F G
! EG² = EF² + FG²
* L'hypoténuse $[EG]$ est en face de l'angle droit.
? $(MN)$ est parallèle à $(BC)$. Tu cherches BC. Quel outil prends-tu ?
@ geo P A 1.5,4 t ; P B 0,0 l ; P C 5,0 r ; P M 0.7,1.867 l ; P N 3.367,1.867 r ; G ABC ; S M N ; L M N 4 ; L B C ? ; L A M 3 ; L M B 3
! Le théorème de Thalès : deux droites parallèles, et des longueurs.
? Tu connais deux angles d'un triangle, 40° et 60°. Quel outil donne le troisième ?
! La somme des angles d'un triangle, égale à 180° : le troisième mesure 80°.
* Pas besoin de trigonométrie.
? Tu cherches AC. Quel outil prends-tu ?
@ geo P A 0,0 l ; P B 4.6,0 r ; P C 4.6,2.9 r ; G ABC ; R A B C ; A B A C 32° ; L A B 7_cm ; L C A ?
! La trigonométrie : le triangle est rectangle, avec un angle et un seul côté connus.
? Une échelle est posée contre un mur. Tu connais sa longueur et la distance entre son pied et le mur. Quel outil donne la hauteur atteinte ?
! Le théorème de Pythagore : le mur et le sol forment un angle droit.
? Ce triangle est-il rectangle ? Quel outil prends-tu pour le savoir ?
@ geo P A 0,0 l ; P B 5,0 r ; P C 1.8,2.4 t ; G ABC ; L A B 10_cm ; L C A 6_cm ; L B C 8_cm
! La réciproque du théorème de Pythagore : on connaît les trois côtés, et $100=36+64$.
? Tu veux savoir si deux étagères sont parallèles, avec un mètre ruban. Quel outil prends-tu ?
! La réciproque du théorème de Thalès, ou sa contraposée.

# Calcul littéral | lettres
? Factorise $x^2-9$.
! $(x+3)(x-3)$
* $x^2-9=x^2-3^2$
? Dans $(x-4)(x+2)$, quel est le terme sans $x$ ?
! $-8$, car $-4\times 2=-8$.
? Où est l'erreur : $(x+3)(x+5)=x^2+15$ ?
! Il manque deux produits, $5x$ et $3x$ : le résultat est $x^2+8x+15$.
? Combien vaut $x^2$ pour $x=5$ ? et $2x$ ?
! $x^2=25$ et $2x=10$.
? Calcule $102\times 98$ de tête.
! $9\,996$
* $(100+2)(100-2)=100^2-2^2$
? $n$ est un nombre entier. $2n+1$ est-il pair ou impair ?
! Impair : c'est un nombre pair plus 1.
? Vrai ou faux : pour tout nombre $x$, $(x+1)^2=x^2+1$ ?
! Faux. Pour $x=1$ : $2^2=4$, mais $1+1=2$.
* Un seul contre-exemple suffit.
? L'aire du grand carré est $(a+3)^2$. Quelle est l'aire de chaque rectangle blanc ?
@ geo Q 0,0 ; Q 2.6,0 ; Q 4,0 ; Q 4,2.6 ; Q 4,4 ; Q 2.6,4 ; Q 0,4 ; Q 0,2.6 ; Q 2.6,2.6 ; S q1 q3 ; S q3 q5 ; S q5 q7 ; S q7 q1 ; S q2 q6 ; S q8 q4 ; G q1q2q9q8 rouge ; G q9q4q5q6 vert ; L q1 q2 a ; L q2 q3 3 ; L q8 q1 a ; L q7 q8 3
! $3a$. Il y en a deux, donc $(a+3)^2=a^2+6a+9$.

# Transformations rappels | geometrie
? Quelle transformation fait passer de la figure 1 à la figure 2 ?
@ geo Q -4.6,-1.4 ; Q -1.6,-1.4 ; Q -4.6,0.6 ; Q 0.6,-0.4 ; Q 3.6,-0.4 ; Q 0.6,1.6 ; G q1q2q3 ; G q4q5q6 vert ; T -3.8,-0.8 1 ; T 1.4,0.2 2
! Une translation : la figure a glissé sans tourner.
? Un segment mesure 6 cm. Combien mesure son image par une symétrie ou une translation ?
! 6 cm : ces transformations conservent les longueurs.
? Quelle transformation fait passer de la figure 1 à la figure 2 ?
@ geo Q -4,-1.4 ; Q -1,-1.4 ; Q -1,1 ; Q 4,-1.4 ; Q 1,-1.4 ; Q 1,1 ; Q 0,-2.1 ; Q 0,1.8 ; G q1q2q3 ; G q4q5q6 vert ; S q7 q8 rouge ; T -1.7,-0.8 1 ; T 1.7,-0.8 2
! Une symétrie axiale : l'axe est la droite rouge.
? O est le milieu de $[AA']$. Quelle transformation envoie A sur A' ?
@ geo P A -3,-1 l + ; P O 0,0 b + ; P A' 3,1 r + ; S A A' ; M A O 1 ; M O A' 1
! La symétrie centrale de centre O.
? Un ascenseur monte de 3 étages. Quelle transformation subit-il ?
! Une translation, vers le haut.
? Une carte à jouer se lit pareil dans les deux sens. Quelle transformation la laisse inchangée ?
! La symétrie centrale : un demi-tour autour de son centre.
? Quelle transformation fait passer de la figure 1 à la figure 2 ?
@ geo Q -4.4,-2 ; Q -1.2,-2 ; Q -1.2,-0.5 ; Q 4.4,2 ; Q 1.2,2 ; Q 1.2,0.5 ; P O 0,0 b + ; G q1q2q3 ; G q4q5q6 vert ; T -2.2,-1.6 1 ; T 2.2,1.6 2
! La symétrie centrale de centre O : un demi-tour.

# Fonctions affines et linéaires | fonctions
? Lis $a$ et $b$ sur le graphique, pour $f(x)=ax+b$.
@ axes -2 4 -2 5 ; f 2*x+1 -1.4 1.9 ; esc 0 1 1 2
! $b=1$ et $a=2$, donc $f(x)=2x+1$.
* La droite coupe l'axe des ordonnées en 1. On avance de 1, on monte de 2.
? $f(x)=-3x+5$. Que fait la droite quand on avance de 1 ?
! Elle descend de 3.
? Parmi ces fonctions, laquelle est linéaire : $x+4$ ; $5x$ ; $x^2$ ?
! $x\mapsto 5x$
* Elle est de la forme $ax$ : sa droite passe par l'origine.
? Quelle droite représente $f(x)=x-2$ ?
@ axes -3 5 -3 4 ; f x-2 -1 5 ; f x+2 -3 2 rouge ; T 4.6 1.7 A ; T 0.6 3.6 B
! La droite A : elle coupe l'axe des ordonnées en $-2$.
? Location de vélo : 5 € de départ, puis 2 € par heure. Quelle fonction donne le prix pour $x$ heures ?
! $f(x)=2x+5$
? Combien vaut $f(0)$ pour $f(x)=7x-4$ ?
! $-4$ : c'est l'ordonnée à l'origine.
? Une droite descend de gauche à droite. Que sais-tu du coefficient directeur $a$ ?
! Il est négatif.
? $f(x)=7$ pour tout $x$. À quoi ressemble sa courbe ?
! À une droite horizontale, à la hauteur 7.

# Trigonométrie | geometrie
? Pour l'angle marqué, nomme l'hypoténuse, l'opposé et l'adjacent.
@ geo P A 0,0 l ; P B 5,0 r ; P C 5,3 r ; G ABC ; R A B C ; A B A C
! Hypoténuse : $[AC]$
Opposé : $[BC]$
Adjacent : $[AB]$
? CAH, SOH ou TOA : lequel relie les deux côtés marqués ?
@ geo P A 0,0 l ; P B 4.33,0 r ; P C 4.33,2.5 r ; G ABC ; R A B C ; A B A C 30° ; L A C 8_cm ; L A B ?
! CAH : on a l'hypoténuse, on cherche l'adjacent.
$\cos(30°)=\frac{AB}{8}$
? Peux-tu utiliser la trigonométrie dans ce triangle ?
@ geo P A 0,0 l ; P B 5,0 r ; P C 1.6,2.8 t ; G ABC ; A B A C 60° ; L A B 6_cm ; L B C ?
! Non : ce triangle n'est pas rectangle.
? Tu connais l'hypoténuse et tu cherches le côté opposé. Cosinus, sinus ou tangente ?
! Sinus, avec SOH : il relie l'opposé et l'hypoténuse.
? Tu trouves $\cos(a)=1{,}3$. Que s'est-il passé ?
! La fraction est à l'envers : l'adjacent est plus petit que l'hypoténuse, donc le cosinus est plus petit que 1.
? Écris $\sin(\widehat{C})$ avec les lettres de la figure.
@ geo P A 0,0 l ; P B 5,0 r ; P C 5,3 r ; G ABC ; R A B C ; A A C B
! $\sin(\widehat{C})=\frac{AB}{AC}$
* Pour l'angle $\widehat{C}$, le côté opposé est $[AB]$.
? $\cos(a)=0{,}5$. Quelle touche te donne l'angle $a$ ?
! La touche arccos : $a=60°$.
? L'hypoténuse mesure 10 cm et $\sin(a)=0{,}6$. Combien mesure le côté opposé ?
! 6 cm
* $10\times 0{,}6=6$

# Equations et Inequations | lettres
? Avec la méthode des flèches, quelle est la première étape pour $7x-3=2x+12$ ?
! $-2x$ des deux côtés : $5x-3=12$.
? Quelles sont les solutions de $x^2=49$ ?
! 7 et $-7$
? Résous $-2x\geqslant 8$.
! $x\leqslant -4$
* On divise par $-2$, qui est négatif : le sens change.
? L'équation $x^2=-9$ a-t-elle une solution ?
! Non : un carré n'est jamais négatif.
? 2 est-il solution de l'inéquation $3x+1>7$ ?
! Non : $3\times 2+1=7$, et 7 n'est pas strictement plus grand que 7.
? Où est l'erreur : $x+6=10$, donc $x=16$ ?
! Il faut enlever 6 des deux côtés, pas l'ajouter : $x=4$.
? Lequel de ces nombres vérifie $x\leqslant -2$ : $-5$, $-1$ ou 0 ?
! $-5$ : il est à gauche de $-2$ sur la droite graduée.
? Un taxi prend 4 € de départ, puis 2 € par km. Tu paies 14 €. Quelle équation écris-tu ?
! Soit $x$ le nombre de km : $2x+4=14$.
* On trouve $x=5$.

# Transformations : Rotations et homothétie | geometrie
? Par quelle rotation passe-t-on de A à A' ?
@ geo P O 0,0 l ; P A 4,0 b ; P A' 2,3.464 l ; HS O A ; HS O A' ; A A O A' 60° ; M O A 1 ; M O A' 1
! La rotation de centre O, d'angle 60°, dans le sens anti-horaire.
? On agrandit une figure avec le rapport 2. Que devient une aire de 5 cm² ?
! 20 cm²
* L'aire est multipliée par $2^2=4$, pas par 2.
? Quel est le rapport de cette homothétie de centre O, qui envoie A sur A' ?
@ geo P O 0,0 l + ; P A 2,0.8 t + ; P A' 6,2.4 t + ; S O A' ; L O A 2_cm ; L A A' 4_cm
! 3
* OA' = 2 + 4 = 6 cm, et 6 est 3 fois plus grand que 2.
? L'aiguille des minutes avance de 15 min. De quel angle a-t-elle tourné ?
! De 90°, un quart de tour.
? L'homothétie de centre O a pour rapport $-1{,}5$. L'image de A est-elle B ou C ?
@ geo P O 0,0 b + ; P A 2,0.8 t + ; P B 3,1.2 r + ; P C -3,-1.2 l + ; S B C
! C : le rapport est négatif, donc l'image est de l'autre côté du centre.
? Un angle mesure 40°. On agrandit la figure avec le rapport 3. Combien mesure l'angle ?
! Toujours 40° : une homothétie conserve les angles.
? Une homothétie de rapport 0,5 : agrandissement ou réduction ?
! Une réduction : toutes les longueurs sont divisées par 2.
? On double les longueurs d'un aquarium. Combien de fois plus d'eau contient-il ?
! 8 fois plus, car $2^3=8$.

# Repérage | geometrie
? Paris est à (49° N ; 2° E). Quel nombre est la latitude ?
! 49° N
* La latitude se donne en premier. Elle se compte à partir de l'équateur.
? Quelles sont les coordonnées de A et de B ?
@ axes -4 4 -3 3 ; pt A -2 -1 ; pt B 3 2
! $A(-2\,;\,-1)$ et $B(3\,;\,2)$
? Quelle est la latitude du pôle Nord ? et celle de l'équateur ?
! Pôle Nord : 90° N. Équateur : 0°.
? Une ville est à (34° S ; 58° O). Dans quel hémisphère se trouve-t-elle ?
! Dans l'hémisphère Sud.
* C'est Buenos Aires, en Argentine.
? L'origine est un coin du pavé. Quelle est la cote du point placé juste au-dessus d'elle ?
@ pave 5 4 3
! 3 : la cote est la hauteur du point.
? Deux villes ont la même longitude. Sont-elles sur le même méridien ou sur le même parallèle ?
! Sur le même méridien : une ligne qui va d'un pôle à l'autre.
? Le point $(0\,;\,-3)$ est-il sur l'axe des abscisses ou des ordonnées ?
! Sur l'axe des ordonnées, car son abscisse est 0.

# Conversions | nombres
? Convertis 90 km/h en m/s.
! 25 m/s
* 90 000 m en 3 600 s. On peut diviser par 3,6.
? Convertis 1 m³ en litres.
! 1 000 L
* 1 L = 1 dm³ et 1 m³ = 1 000 dm³.
? Où est l'erreur : 0,4 m² = 40 cm² ?
! Pour les aires, il y a deux colonnes par unité : 1 m² = 10 000 cm², donc 0,4 m² = 4 000 cm².
? Convertis 5 cm³ en mL.
! 5 mL
* 1 cm³ = 1 mL
? Lequel est le plus rapide : un sprinteur à 10 m/s ou un vélo à 30 km/h ?
! Le sprinteur : 10 m/s, c'est 36 km/h.
? Une piscine contient 50 m³ d'eau. Est-ce 500 L, 5 000 L ou 50 000 L ?
! 50 000 L
? Convertis 2,4 kg en grammes.
! 2 400 g
? 1 h 15 min : est-ce 1,15 h ou 1,25 h ?
! 1,25 h : 15 min, c'est un quart d'heure.

# Probabilités | donnees
? Une urne contient 3 boules rouges et 5 bleues. Quelle est la probabilité de tirer une rouge ?
! $\frac{3}{8}$
* Le total est $3+5=8$, pas 5.
? Quel est le contraire de « obtenir au moins un six » ?
! « N'obtenir aucun six ».
? Vrai ou faux : en lançant deux pièces, on a une chance sur trois d'obtenir un pile et un face ?
@ tab 1er_\_2e | P | F // P | PP | PF // F | FP | FF
! Faux : 2 issues sur 4 conviennent, PF et FP. La probabilité est $\frac{1}{2}$.
? $P(A)=0{,}35$. Combien vaut $P(\overline A)$ ?
! $0{,}65$
* $1-0{,}35=0{,}65$
? Avec un dé, « obtenir un nombre pair » et « obtenir 3 » sont-ils incompatibles ?
! Oui : ils ne peuvent pas se réaliser en même temps. La probabilité que l'un ou l'autre se réalise est $\frac{3}{6}+\frac{1}{6}=\frac{2}{3}$.
? Le dé est tombé trois fois de suite sur 6. A-t-on moins de chances d'obtenir 6 au lancer suivant ?
! Non : la probabilité est toujours $\frac{1}{6}$. Le dé n'a pas de mémoire.
? Quelle roue choisis-tu pour gagner : 3 parts gagnantes sur 8, ou 1 part sur 2 ?
! 1 part sur 2, car $\frac{1}{2}=\frac{4}{8}$.

# Statistiques | donnees
? Trouve la médiane et l'étendue de 3 ; 5 ; 6 ; 10 ; 12 ; 15.
! Médiane : 8, entre 6 et 10.
Étendue : $15-3=12$
? Dans une équipe, le plus riche gagne soudain 10 fois plus. Qu'est-ce qui change le plus : la moyenne ou la médiane ?
! La moyenne. La médiane ne bouge pas.
? Où est l'erreur : la médiane de 7 ; 2 ; 9 est 2, car il est au milieu ?
! Il faut d'abord ranger : 2 ; 7 ; 9. La médiane est 7.
? 12 élèves sur 30 sont gauchers dans un club. Quelle est la fréquence, en pourcentage ?
! 40 %
* $\frac{12}{30}=\frac{4}{10}$
? Quelle est la moyenne de ces notes ?
@ tab Note | 10 | 20 // Effectif | 3 | 1
! 12,5
* $(10+10+10+20)\div 4=50\div 4$. Ce n'est pas 15.
? La médiane des salaires est 2 000 €. Vrai ou faux : la moitié des salariés gagnent au moins 2 000 € ?
! Vrai : la médiane coupe la série en deux.
? Quel archer est le plus régulier : A (6 ; 7 ; 7 ; 8) ou B (2 ; 7 ; 9 ; 10) ?
! A : son étendue est 2, celle de B est 8. Leur moyenne est pourtant la même, 7.

# Périmètre, aire, volume et angle | geometrie
? Le rayon d'un disque double. Que devient son aire ?
! Elle est multipliée par 4.
* $\pi(2r)^2=4\pi r^2$
? Quel est le volume de cette pyramide ? L'aire de sa base est 9 cm², sa hauteur est 4 cm.
! 12 cm³
* $\frac{9\times 4}{3}=12$. On n'oublie pas de diviser par 3.
? Où est l'erreur ? Un disque a un diamètre de 6 cm, et Lina écrit $\pi\times 6^2$.
! Elle a pris le diamètre. Le rayon est 3 cm : l'aire est $\pi\times 3^2=9\pi$ cm².
? $\frac{4}{3}\pi r^3$ et $4\pi r^2$ : laquelle donne le volume d'une boule ?
! $\frac{4}{3}\pi r^3$
* Un volume vient d'un produit de trois longueurs.
? Le cylindre et le cône ont la même base et la même hauteur. Combien de cônes d'eau faut-il pour remplir le cylindre ?
! 3
? L'aire de ce triangle est-elle 24 cm² ou 12 cm² ?
@ geo P A 0,0 ; P B 6,0 ; P C 2.2,3.4 ; P H 2.2,0 ; G ABC ; S C H rouge ; R B H C ; L A B 6_cm ; T 3,1.2 4_cm
! 12 cm² : on divise $6\times 4$ par 2.
? Un ballon de basket a un rayon de 12 cm. Quelle est l'unité de son volume : cm, cm² ou cm³ ?
! Le cm³
? Quelle est la longueur d'un tour de piste circulaire de rayon 50 m, environ ?
! Environ 314 m
* $2\times\pi\times 50=100\pi$

# Triangles semblables | geometrie
? Ces deux triangles sont-ils semblables ?
@ geo Q 0,0 ; Q 2.4,0 ; Q 0.8,1.8 ; Q 3.6,0 ; Q 7.2,0 ; Q 4.8,2.7 ; G q1q2q3 ; G q4q5q6 vert ; A q2 q1 q3 ; A q1 q2 q3 ; A q5 q4 q6 ; A q4 q5 q6 ; T 0.2,-0.4 66° ; T 2.2,-0.4 48° ; T 3.8,-0.4 66° ; T 7,-0.4 48°
! Oui : deux angles sont égaux, donc le troisième aussi.
? Les deux triangles sont semblables. Par combien multiplie-t-on pour passer du petit au grand ?
@ geo Q 0,0 ; Q 2.4,0 ; Q 0.8,1.8 ; Q 3.6,0 ; Q 7.2,0 ; Q 4.8,2.7 ; G q1q2q3 petit ; G q4q5q6 grand ; L q1 q2 4 ; L q4 q5 6 ; L q3 q1 3 ; L q6 q4 x
! Par 1,5, car $4\times 1{,}5=6$. Donc $x=3\times 1{,}5=4{,}5$.
? ABC et A'B'C' sont semblables, et ABC est le grand. Complète : $\frac{AB}{A'B'}=\frac{AC}{?}=\frac{BC}{?}$
! $\frac{AB}{A'B'}=\frac{AC}{A'C'}=\frac{BC}{B'C'}$
? Un triangle a pour côtés 3, 4, 5. Un autre a pour côtés 6, 8, 10. Sont-ils semblables ?
! Oui : tous les côtés sont multipliés par 2.
? Deux triangles ont les mêmes angles. Sont-ils forcément égaux ?
! Non : ils sont semblables, mais l'un peut être plus grand que l'autre.
? Un triangle a deux angles de 50° et 60°. Un autre a deux angles de 60° et 70°. Sont-ils semblables ?
! Oui : dans les deux, les trois angles sont 50°, 60° et 70°.
? Deux triangles rectangles sont-ils toujours semblables ?
! Non : il faut encore un angle aigu égal dans les deux triangles.

# Fractions | nombres
? Calcule $\frac{2}{3}\times\frac{9}{4}$.
! $\frac{3}{2}$
* On simplifie par 3 et par 2 avant de multiplier.
? Il reste $\frac{3}{5}$ d'un gâteau. Tu en manges le tiers. Quelle part du gâteau entier as-tu mangée ?
! $\frac{1}{5}$
* $\frac{1}{3}\times\frac{3}{5}=\frac{1}{5}$
? Transforme en multiplication : $\frac{3}{5}\div\frac{2}{7}$
! $\frac{3}{5}\times\frac{7}{2}$
* Diviser par une fraction, c'est multiplier par son inverse.
? Que calcules-tu en premier dans $\frac{3}{4}-\frac{1}{4}\times\frac{2}{3}$ ?
! La multiplication, qui est prioritaire : $\frac{1}{6}$.
? $\frac{4}{6}$ et $\frac{10}{15}$ sont-elles égales ?
! Oui : les produits en croix sont égaux, $4\times 15=6\times 10=60$.
? Calcule $\frac{5}{6}-\frac{1}{3}$.
! $\frac{1}{2}$
* $\frac{5}{6}-\frac{2}{6}=\frac{3}{6}$
? $\frac{7}{8}+\frac{11}{12}$ : le résultat est-il proche de 1, de 2 ou de 18 ?
! De 2 : chaque fraction est un peu plus petite que 1.
? Où est l'erreur : $3\times\frac{2}{5}=\frac{6}{15}$ ?
! On multiplie seulement le numérateur : $3\times\frac{2}{5}=\frac{6}{5}$.

# Brevet | methode
? « Donne la valeur exacte. » Tu écris $\sqrt{50}$ ou $7{,}07$ ?
! $\sqrt{50}$
* $7{,}07$ est une valeur approchée.
? La question 2 commence par « En déduire que… ». Où cherches-tu ton point de départ ?
! Dans le résultat de la question 1.
? Tu trouves qu'un arbre mesure 250 m de haut. Que fais-tu ?
! Je relis mon calcul : ce n'est pas possible. Souvent, l'erreur vient d'une unité ou d'une fraction à l'envers.
? Arrondis 6,284 au dixième.
! 6,3
* Le chiffre des centièmes est 8 : on ajoute 1 dixième.
? Tu n'as pas réussi la question 1, qui dit « Montre que AB = 5 cm ». Peux-tu faire la question 2, qui utilise AB ?
! Oui : le résultat est donné. J'utilise AB = 5 cm.
? L'énoncé donne la vitesse en km/h et la durée en minutes. Que fais-tu avant de calculer ?
! Je mets les durées dans la même unité.
? Tu réponds « Oui » à la question « Le triangle est-il rectangle ? ». Est-ce suffisant ?
! Non : il faut justifier, avec les calculs et le nom du théorème.
? Tu bloques depuis 5 minutes sur une question. Tu insistes, ou tu passes à la suite ?
! Je passe à la suite, et j'y reviendrai à la fin.
`);
