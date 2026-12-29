MelCartes.ajoute('3eme', String.raw`
# Théorème de Thalès | geometrie
? Quand utilise-t-on le théorème de Thalès ?
! Pour calculer une longueur, quand deux droites parallèles coupent deux droites sécantes.
? Énonce le théorème de Thalès dans un triangle ABC.
! Si M est un point de $(AB)$, N un point de $(AC)$ et si $(MN)$ et $(BC)$ sont parallèles, alors
$\frac{AB}{AM}=\frac{AC}{AN}=\frac{BC}{MN}$
? $(MN)$ est parallèle à $(BC)$. Écris les trois quotients égaux.
@ geo P A 1.5,4 t ; P B 0,0 l ; P C 5,0 r ; P M 0.7,1.867 l ; P N 3.367,1.867 r ; G ABC grand ; G AMN petit
! $\frac{AB}{AM}=\frac{AC}{AN}=\frac{BC}{MN}$
* Le grand triangle ABC est en rouge, le petit AMN est en vert : grand sur petit, partout.
? $(AB)$ est parallèle à $(DE)$. Écris les trois quotients égaux.
@ geo P A -3,2.4 l ; P B 3.6,2.4 r ; P C 0,0 rr ; P D -2.1,-1.4 l ; P E 1.75,-1.4 r ; S A B ; G CAB grand ; G CDE petit ; S A E ; S B D
! $\frac{CA}{CE}=\frac{CB}{CD}=\frac{AB}{ED}$
* Le point commun est C. A et E sont alignés avec C, B et D aussi.
? Que faut-il dire avant d'écrire les quotients ?
! Que les points sont alignés et que les droites sont parallèles.
* On a : A, M, B alignés ; A, N, C alignés ; $(MN)$ parallèle à $(BC)$.
? Dans la leçon, de quelle couleur colorie-t-on chaque triangle ?
! Le petit triangle en vert, le grand triangle en rouge.
* Chaque quotient compare alors un côté rouge et un côté vert.
? $\frac{6}{4}=\frac{9}{AN}$. Calcule AN.
! AN = 6
* Produit en croix : $\frac{4\times 9}{6}=6$

# Rappels calcul littéral | lettres
? Que veut dire « développer » ? « factoriser » ?
! Développer : transformer un produit en somme ou en différence.
Factoriser : transformer une somme ou une différence en produit.
? Développe $k(a+b)$ et $k(a-b)$.
! $k(a+b)=ka+kb$
$k(a-b)=ka-kb$
? Développe $-2(x-3)$.
! $-2x+6$
* $-2\times(-3)=+6$
? Quel est l'opposé de $a-b$ ?
! $-(a-b)=-a+b$
* On change le signe de chaque terme.
? Factorise $7x-21$.
! $7(x-3)$
? Factorise $x^2+5x$.
! $x(x+5)$
* $x^2+5x=x\times x+5\times x$
? Réduis $4x^2+3x-x^2+2x$.
! $3x^2+5x$
* On ne regroupe pas les $x^2$ avec les $x$.
? Calcule $3x^2$ pour $x=-2$.
! 12
* $3\times(-2)^2=3\times 4=12$

# Proportionnalité | nombres
? Comment vérifie-t-on qu'un tableau est de proportionnalité ?
! On calcule le quotient de chaque colonne. Ils doivent tous être égaux.
? Quelles sont les 4 étapes de la rédaction ?
! 1. Nommer les deux grandeurs proportionnelles.
2. Citer la méthode utilisée.
3. Écrire les calculs.
4. Conclure par une phrase réponse.
? Qu'a-t-on le droit de faire avec les colonnes ?
! Les additionner ou les soustraire, et les multiplier ou les diviser par un nombre non nul. C'est la linéarité.
? Calcule $x$.
@ tab Volume (L) | 4 | 7 // Prix (€) | 10 | $x$
! $x=\frac{7\times 10}{4}=17{,}5$
? Comment se traduit la proportionnalité sur un graphique ?
! Les points sont alignés avec l'origine du repère.
? À vitesse constante, quelles grandeurs sont proportionnelles ?
! La distance parcourue et la durée du trajet.
? Convertis 20 m/s en km/h.
! 72 km/h
* En 1 h, il y a 3 600 s : $20\times 3\,600=72\,000$ m, soit 72 km.
? Que veut dire « échelle 1/25 000 » ?
! 1 cm sur la carte représente 25 000 cm en réalité, c'est-à-dire 250 m.

# Notion de fonction partie 1 | fonctions
? Qu'est-ce qu'une fonction ?
! Un procédé qui, à un nombre $x$, fait correspondre un autre nombre unique, noté $f(x)$.
? $f(3)=7$. Traduis avec les mots « image » et « antécédent ».
! 7 est l'image de 3 par $f$.
3 est un antécédent de 7 par $f$.
? Comment lit-on $f : x \mapsto x^2$ ?
! La fonction $f$ qui, à $x$, fait correspondre $x^2$.
? Combien d'images un nombre peut-il avoir ? Combien d'antécédents ?
! Une seule image.
Zéro, un ou plusieurs antécédents.
? Dans un tableau de valeurs, où sont les images ?
! Sur la ligne du bas : ce sont les nombres $f(x)$.
? Quelle est l'image de 2 par $f$ ?
@ axes -1 5 -1 4 ; f 0.5*(x-1)*(x-1)+1-0.5 -0.9 3.6 ; pt _ 2 1 ; vh 2 1
! $f(2)=1$
* On part de 2 sur l'axe des abscisses, on rejoint la courbe, et on lit l'ordonnée.
? Sur un graphique, comment trouves-tu les antécédents de 3 ?
! On part de 3 sur l'axe des ordonnées, on trace la droite horizontale, et on lit les abscisses des points de la courbe.
? $f(x)=5x-2$. Quelle est l'image de 4 ?
! 18
* $f(4)=5\times 4-2=18$

# Notion de fonction partie 2 | fonctions
? Comment calcule-t-on l'image d'un nombre ?
! On remplace $x$ par ce nombre dans l'expression de la fonction.
? Comment calcule-t-on un antécédent de 10 par $f$ ?
! On résout l'équation $f(x)=10$.
? $f(x)=3x+1$. Quel est l'antécédent de 13 ?
! 4
* $3x+1=13$, donc $3x=12$ et $x=4$.
? Qu'est-ce que la fonction carré ?
! La fonction qui, à un nombre $x$, fait correspondre son carré : $f : x\mapsto x^2$.
? Quels sont les antécédents de 9 par la fonction carré ?
! 3 et $-3$
* $3^2=9$ et $(-3)^2=9$
? Pourquoi $-4$ n'a-t-il pas d'antécédent par la fonction carré ?
! Un carré n'est jamais négatif.
? Quelle est l'image de $-5$ par la fonction carré ?
! $(-5)^2=25$
* Avec la calculatrice, il faut taper les parenthèses.

# Réciproque et contraposée du théorème de Thalès | geometrie
? Quand utilise-t-on la réciproque du théorème de Thalès ?
! Pour prouver que deux droites sont parallèles.
? Quand utilise-t-on la contraposée du théorème de Thalès ?
! Pour prouver que deux droites ne sont pas parallèles.
? Combien de quotients calcule-t-on ? Lesquels ?
! Deux seulement, grand côté sur petit côté : $\frac{AB}{AM}$ et $\frac{AC}{AN}$.
* On n'utilise pas $\frac{BC}{MN}$.
? Quelle condition sur les points faut-il vérifier ?
! Les points A, B, M d'une part et A, C, N d'autre part sont alignés dans le même ordre.
? AM = 4, AB = 6, AN = 5 et AC = 7,5. Compare les quotients et conclus.
! Gauche : $\frac{AB}{AM}=\frac{6}{4}=1{,}5$
Droite : $\frac{AC}{AN}=\frac{7{,}5}{5}=1{,}5$
D'après la réciproque, $(MN)$ et $(BC)$ sont parallèles.
? $\frac{AB}{AM}=\frac{4}{3}$ et $\frac{AC}{AN}=1{,}33$. Que conclus-tu ?
! Les quotients ne sont pas égaux : $\frac{4}{3}\neq 1{,}33$. D'après la contraposée, les droites ne sont pas parallèles.
* On compare des valeurs exactes, jamais des arrondis.
? Quels sont les trois temps de la rédaction ?
! On a : les points alignés dans le même ordre, les longueurs, puis les deux quotients (Gauche et Droite).
Or : les quotients sont égaux, ou différents.
Donc : d'après la réciproque, ou la contraposée, la conclusion.

# Puissances | nombres
? Que vaut $a^{-n}$ ?
! $a^{-n}=\frac{1}{a^n}$
* $2^{-3}=\frac{1}{2^3}=\frac{1}{8}$
? Quel est le signe de $5^{-2}$ ?
! Positif : $5^{-2}=\frac{1}{25}$.
* Un exposant négatif ne donne pas un résultat négatif.
? Que vaut $a^0$, pour $a\neq0$ ?
! $a^0=1$
? Que vaut $(-1)^n$ ?
! 1 si $n$ est pair, $-1$ si $n$ est impair.
* $(-1)^{250}=1$ et $(-1)^{51}=-1$
? Dans quel ordre calcules-tu $4-4\times2^3$ ?
! La puissance, puis la multiplication, puis la soustraction.
* $4-4\times 8=4-32=-28$
? Calcule $(-3)^2$, puis $-3^2$.
! $(-3)^2=9$
$-3^2=-9$
? Écris $0{,}000\,45$ en écriture scientifique.
! $4{,}5\times 10^{-4}$
? Écris $36\times10^5$ en écriture scientifique.
! $3{,}6\times10^6$
* $36=3{,}6\times10$

# Multiples, diviseurs et nombres premiers | nombres
? Que veut dire « $a$ est un multiple de $b$ » ?
! Il existe un entier $k$ tel que $a=b\times k$.
* On dit aussi que $b$ est un diviseur de $a$.
? Qu'est-ce qu'un nombre premier ?
! Un entier qui a exactement deux diviseurs distincts : 1 et lui-même.
? Pourquoi 1 n'est-il pas premier ?
! Il n'a qu'un seul diviseur : lui-même.
? Donne les critères de divisibilité par 3 et par 9.
! Par 3 : la somme des chiffres est un multiple de 3.
Par 9 : la somme des chiffres est un multiple de 9.
? Décompose 60 en produit de facteurs premiers.
! $60=2^2\times 3\times 5$
? Comment décompose-t-on un nombre en facteurs premiers ?
! On le divise par le plus petit nombre premier possible, puis on recommence avec le quotient, jusqu'à obtenir 1.
? Quand dit-on qu'une fraction est irréductible ?
! Quand le seul diviseur commun au numérateur et au dénominateur est 1.
? Rends $\frac{42}{70}$ irréductible.
! $\frac{3}{5}$
* $\frac{2\times3\times7}{2\times5\times7}$
? Énonce une phrase vraie avec 7, 91 et « diviseur ».
! 7 est un diviseur de 91.
* $91=7\times 13$ : 91 n'est pas premier.

# Théorème | geometrie
? Tu connais deux côtés d'un triangle rectangle. Quel théorème donne le troisième ?
! Le théorème de Pythagore.
? Tu connais les trois côtés d'un triangle. Comment savoir s'il est rectangle ?
! On compare le carré du plus long côté et la somme des carrés des deux autres.
Égaux : réciproque de Pythagore.
Différents : contraposée.
? Des droites sont parallèles et tu cherches une longueur. Quel théorème utilises-tu ?
! Le théorème de Thalès.
? Tu veux prouver que deux droites sont parallèles, avec des longueurs. Quel théorème utilises-tu ?
! La réciproque du théorème de Thalès.
? Dans une copie, que mets-tu après « On a », « Or » et « Donc » ?
! On a : les données de l'énoncé.
Or : le théorème et les calculs.
Donc : la conclusion.
? DF = 7, ED = 6, EF = 4. Que calcules-tu à gauche ? à droite ?
! Gauche : DF² = 7² = 49
Droite : ED² + EF² = 36 + 16 = 52
* Gauche ≠ Droite : d'après la contraposée, DEF n'est pas rectangle.
? EFG est rectangle en F, EG = 5 cm et FG = 3 cm. Calcule EF.
! EF = 4 cm
* 5² = EF² + 3², donc EF² = 25 − 9 = 16 et EF = $\sqrt{16}$ = 4.

# Calcul littéral | lettres
? Écris la formule de la double distributivité.
! $(a+b)(c+d)=ac+ad+bc+bd$
? Combien de produits obtiens-tu en développant $(x+3)(x+5)$ ? Développe.
! Quatre produits :
$x^2+5x+3x+15=x^2+8x+15$
? Factorise $a^2-b^2$.
! $a^2-b^2=(a+b)(a-b)$
? Factorise $x^2-9$.
! $(x+3)(x-3)$
* $x^2-9=x^2-3^2$
? Développe $(x-4)(x+2)$.
! $x^2-2x-8$
* $x^2+2x-4x-8$
? Quelle différence y a-t-il entre $x^2$ et $2x$ ?
! $x^2=x\times x$
$2x=x+x$
* Pour $x=5$ : 25 et 10.
? Comment écrit-on un nombre pair ? un nombre impair ?
! Pair : $2n$. Impair : $2n+1$, avec $n$ entier.
? Comment calcules-tu $102\times 98$ de tête ?
! $(100+2)(100-2)=100^2-2^2=9\,996$
? Comment prouve-t-on qu'une égalité n'est pas toujours vraie ?
! Avec un contre-exemple : un seul nombre pour lequel elle est fausse suffit.

# Transformations rappels | geometrie
? À quel geste correspond chaque transformation : symétrie axiale, symétrie centrale, translation ?
! Axiale : un pliage.
Centrale : un demi-tour.
Translation : un glissement.
? De quoi as-tu besoin pour définir chacune des trois ?
! Symétrie axiale : un axe.
Symétrie centrale : un centre.
Translation : une direction, un sens et une longueur.
? A' est le symétrique de A par rapport à O. Que représente O ?
! Le milieu de $[AA']$.
? A' est le symétrique de A par rapport à $(d)$. Que représente $(d)$ ?
! La médiatrice de $[AA']$.
? Que conservent les symétries et les translations ?
! Les longueurs, les angles, les périmètres, les aires et l'alignement.
? Quelle transformation fait passer de la figure 1 à la figure 2 ?
@ geo Q -4.6,-1.4 ; Q -1.6,-1.4 ; Q -4.6,0.6 ; Q 0.6,-0.4 ; Q 3.6,-0.4 ; Q 0.6,1.6 ; G q1q2q3 ; G q4q5q6 vert ; T -3.8,-0.8 1 ; T 1.4,0.2 2
! Une translation : la figure a glissé sans tourner.
? Quelle transformation fait passer de la figure 1 à la figure 2 ?
@ geo Q -4,-1.4 ; Q -1,-1.4 ; Q -1,1 ; Q 4,-1.4 ; Q 1,-1.4 ; Q 1,1 ; Q 0,-2.1 ; Q 0,1.8 ; G q1q2q3 ; G q4q5q6 vert ; S q7 q8 rouge ; T -1.7,-0.8 1 ; T 1.7,-0.8 2
! Une symétrie axiale : l'axe est la droite rouge.

# Fonctions affines et linéaires | fonctions
? Quelle est la forme d'une fonction affine ?
! $f(x)=ax+b$, où $a$ et $b$ sont deux nombres fixés.
? Comment s'appellent $a$ et $b$ dans $f(x)=ax+b$ ?
! $a$ : le coefficient directeur.
$b$ : l'ordonnée à l'origine.
? Quelle est la forme d'une fonction linéaire ?
! $f(x)=ax$, avec $a\neq0$.
* Elle représente une situation de proportionnalité.
? Que sais-tu de la droite qui représente une fonction linéaire ?
! Elle passe par l'origine du repère.
? Lis $a$ et $b$ sur le graphique.
@ axes -2 4 -2 5 ; f 2*x+1 -1.4 1.9 ; esc 0 1 1 2
! $b=1$ et $a=2$, donc $f(x)=2x+1$.
* La droite coupe l'axe des ordonnées en 1. On avance de 1, on monte de 2.
? $f(x)=-3x+5$. Que fait la droite quand on avance de 1 ?
! Elle descend de 3.
? Comment traces-tu la droite de $f(x)=2x-1$ ?
! On place le point $(0\,;\,-1)$. On avance de 1, on monte de 2 : on obtient $(1\,;\,1)$. On trace la droite.
? Que vaut $f(0)$ pour $f(x)=ax+b$ ?
! $f(0)=b$
? $f(x)=7$ pour tout $x$. Comment s'appelle cette fonction ? Quelle est sa courbe ?
! Une fonction constante. Sa courbe est une droite horizontale.

# Trigonométrie | geometrie
? Que signifie CAH ?
! $\cos(a)=\frac{\text{adjacent}}{\text{hypoténuse}}$
? Que signifie SOH ?
! $\sin(a)=\frac{\text{opposé}}{\text{hypoténuse}}$
? Que signifie TOA ?
! $\tan(a)=\frac{\text{opposé}}{\text{adjacent}}$
? Pour l'angle marqué, nomme l'hypoténuse, l'opposé et l'adjacent.
@ geo P A 0,0 l ; P B 5,0 r ; P C 5,3 r ; G ABC ; R A B C ; A B A C
! Hypoténuse : $[AC]$
Opposé : $[BC]$
Adjacent : $[AB]$
? Dans quels triangles peut-on utiliser la trigonométrie de 3e ?
! Seulement dans les triangles rectangles.
? Tu connais deux côtés et tu cherches un angle. Quelles touches utilises-tu ?
! arccos, arcsin ou arctan.
* $\cos(a)=0{,}5$, donc $a=\arccos(0{,}5)=60°$.
? Tu connais l'hypoténuse et tu cherches l'opposé. Quelle formule choisis-tu ?
! SOH : le sinus relie l'opposé et l'hypoténuse.
? Calcule AB.
@ geo P A 0,0 l ; P B 4.33,0 r ; P C 4.33,2.5 r ; G ABC ; R A B C ; A B A C 30° ; L A C 8_cm ; L A B ?
! AB = $8\times\cos(30°)\approx 6{,}9$ cm
* $\cos(30°)=\frac{AB}{AC}=\frac{AB}{8}$
? Entre quels nombres se trouvent le cosinus et le sinus d'un angle aigu ?
! Entre 0 et 1.
* Si tu trouves $\cos(a)=1{,}3$, tu as inversé la fraction.

# Equations et Inequations | lettres
? Avec la méthode des flèches, quelle est la première étape pour $7x-3=2x+12$ ?
! $-2x$ des deux côtés : $5x-3=12$.
* Puis $5x=15$ et $x=3$.
? $\frac{a}{b}=\frac{c}{d}$. Quelle égalité obtiens-tu ?
! $a\times d=b\times c$
* C'est l'égalité des produits en croix.
? Quelles sont les 4 étapes pour résoudre un problème avec une équation ?
! 1. Choisir l'inconnue : « Soit $x$ le nombre de… »
2. Traduire l'énoncé par une équation.
3. Résoudre l'équation.
4. Répondre à la question.
? Quand change-t-on le sens d'une inéquation ?
! Quand on multiplie ou divise les deux membres par un nombre négatif.
? Résous $-2x\geqslant 8$.
! $x\leqslant -4$
* On divise par $-2$, qui est négatif : le sens change.
? Quelles sont les solutions de $x^2=49$ ?
! 7 et $-7$
? Combien de solutions a l'équation $x^2=a$ ?
! $a>0$ : deux, $\sqrt a$ et $-\sqrt a$
$a=0$ : une, 0
$a<0$ : aucune
? Résous $5-x<3$.
! $x>2$
* $-x<-2$, puis on divise par $-1$ : le sens change.
? Que veut dire « résoudre une inéquation » ?
! Trouver tous les nombres $x$ qui rendent l'inégalité vraie.

# Transformations : Rotations et homothétie | geometrie
? Quelles informations définissent une rotation ?
! Un centre, un angle et un sens (horaire ou anti-horaire).
? Quelles informations définissent une homothétie ?
! Un centre et un rapport non nul.
? A' est l'image de A par la rotation de centre O et d'angle 60°. Que sais-tu ?
@ geo P O 0,0 l ; P A 4,0 b ; P A' 2,3.464 l ; HS O A ; HS O A' ; A A O A' 60° ; M O A 1 ; M O A' 1
! OA = OA' et $\widehat{AOA'}=60°$
? Que fait une homothétie de rapport 3 à une figure ?
! Elle l'agrandit : toutes les longueurs sont multipliées par 3.
? Rapport $k>0$ : par combien sont multipliées les longueurs ? les aires ? les volumes ?
! Longueurs : $k$. Aires : $k^2$. Volumes : $k^3$.
? On agrandit une figure avec le rapport 2. Que devient une aire de 5 cm² ?
! 20 cm²
* $5\times 2^2=20$
? Le rapport d'une homothétie est négatif. Où se trouve l'image ?
! De l'autre côté du centre.
? Que conserve une rotation, mais pas une homothétie de rapport 2 ?
! Les longueurs, les périmètres et les aires.
* Les deux conservent les angles et l'alignement.

# Repérage | geometrie
? Que mesurent la latitude et la longitude ?
! Latitude : l'angle depuis l'équateur, vers le nord ou le sud.
Longitude : l'angle depuis le méridien de Greenwich, vers l'est ou l'ouest.
? Dans quel ordre donne-t-on les coordonnées d'un lieu sur la Terre ?
! La latitude, puis la longitude.
* Paris : environ (49° N ; 2° E)
? Quelle est la latitude de l'équateur ? du pôle Nord ?
! Équateur : 0°. Pôle Nord : 90° N.
? Comment s'appellent les lignes de même latitude ? de même longitude ?
! Même latitude : des parallèles.
Même longitude : des méridiens.
? Quelles sont les coordonnées de A et de B ?
@ axes -4 4 -3 3 ; pt A -2 -1 ; pt B 3 2
! $A(-2\,;\,-1)$ et $B(3\,;\,2)$
? Dans un pavé droit, que désigne la troisième coordonnée ?
! La cote (ou altitude) : la hauteur du point.
? Où sont les points d'abscisse 0, dans un repère du plan ?
! Sur l'axe des ordonnées.

# Conversions | nombres
? Convertis 1 m³ en litres.
! 1 000 L
* 1 L = 1 dm³ et 1 m³ = 1 000 dm³.
? Convertis 5 cm³ en mL.
! 5 mL
* 1 cm³ = 1 mL
? Combien de colonnes par unité dans un tableau de longueurs ? d'aires ? de volumes ?
! Longueurs : 1. Aires : 2. Volumes : 3.
? Convertis 0,4 m² en cm².
! 4 000 cm²
* 1 m² = 10 000 cm²
? Convertis 90 km/h en m/s.
! 25 m/s
* 90 000 m en 3 600 s : $90\,000\div 3\,600=25$
? Convertis 2,4 kg en grammes.
! 2 400 g
? Convertis 3 500 m en kilomètres.
! 3,5 km

# Probabilités | donnees
? Les issues sont équiprobables. Comment calcules-tu $P(A)$ ?
! $P(A)=\frac{\text{nombre d'issues qui le réalisent}}{\text{nombre total d'issues}}$
? A et B sont incompatibles. Que vaut la probabilité que l'un ou l'autre se réalise ?
! $P(A)+P(B)$
? Quel est l'évènement contraire de A ? Quelle est sa probabilité ?
! C'est $\overline A$ : il se réalise quand A ne se réalise pas.
$P(\overline A)=1-P(A)$
? Quel est le contraire de « obtenir au moins un six » ?
! « N'obtenir aucun six ».
? Une urne contient 3 boules rouges et 5 bleues. Quelle est la probabilité de tirer une rouge ?
! $\frac{3}{8}$
* Le total est $3+5=8$, pas 5.
? On lance deux pièces. Quelles sont les issues ?
! PP, PF, FP, FF : 4 issues équiprobables.
* La probabilité d'obtenir un pile et un face est donc $\frac{2}{4}=\frac{1}{2}$.
? Que vaut la probabilité d'un évènement impossible ? d'un évènement certain ?
! Impossible : 0. Certain : 1.

# Statistiques | donnees
? Comment calcule-t-on une fréquence ?
! $\frac{\text{effectif de la valeur}}{\text{effectif total}}$
? Comment calcule-t-on une moyenne pondérée ?
! On multiplie chaque valeur par son effectif, on additionne, puis on divise par l'effectif total.
? Quelle est la première chose à faire pour trouver une médiane ?
! Ranger les valeurs dans l'ordre croissant.
? Quelle est la médiane quand l'effectif est pair ?
! La moyenne des deux valeurs centrales.
? Qu'est-ce que l'étendue ?
! La plus grande valeur moins la plus petite.
* Elle mesure la dispersion.
? Une valeur extrême s'ajoute à la série. Que devient la moyenne ? la médiane ?
! La moyenne est tirée vers cette valeur. La médiane ne bouge presque pas.
? Trouve la médiane et l'étendue de 3 ; 5 ; 6 ; 10 ; 12 ; 15.
! Médiane : $\frac{6+10}{2}=8$
Étendue : $15-3=12$
? Que veut dire « la médiane des salaires est 2 000 € » ?
! Au moins la moitié des salariés gagnent 2 000 € ou moins, et au moins la moitié gagnent 2 000 € ou plus.

# Périmètre, aire, volume et angle | geometrie
? Quelle est la longueur d'un cercle ? l'aire d'un disque ?
! Longueur : $2\pi r$
Aire : $\pi r^2$
? Quel est le volume d'une boule de rayon $r$ ?
! $\mathcal V=\frac{4}{3}\pi r^3$
? Quel est le volume d'un cylindre ? d'un cône ?
! Cylindre : $\pi r^2h$
Cône : $\frac{\pi r^2h}{3}$
? Quel est le volume d'une pyramide ?
! $\mathcal V=\frac{\mathcal A_b\times h}{3}$
* $\mathcal A_b$ est l'aire de la base.
? Calcule le volume d'une pyramide de base carrée de côté 3 cm et de hauteur 4 cm.
! 12 cm³
* $\frac{3\times 3\times 4}{3}=12$
? Le rayon d'un disque double. Que devient son aire ?
! Elle est multipliée par 4.
* $\pi(2r)^2=4\pi r^2$
? Quelle erreur fait-on souvent avec le diamètre ?
! L'utiliser à la place du rayon. On le divise d'abord par 2.
? Quelle est l'aire d'un triangle ? d'un trapèze ?
! Triangle : $\frac{b\times h}{2}$
Trapèze : $\frac{(B+b)\times h}{2}$

# Triangles semblables | geometrie
? Que veut dire « triangles semblables » ?
! Leurs angles sont égaux deux à deux.
? Que peut-on dire des côtés de deux triangles semblables ?
! Ils sont proportionnels deux à deux.
? Combien d'angles suffit-il de comparer pour prouver que deux triangles sont semblables ?
! Deux. Le troisième est forcément égal, car la somme des angles d'un triangle vaut 180°.
? ABC et A'B'C' sont semblables. Écris les trois quotients égaux.
! $\frac{AB}{A'B'}=\frac{AC}{A'C'}=\frac{BC}{B'C'}$
? Quel côté correspond à un côté donné, dans le triangle semblable ?
! Celui qui est en face du même angle.
? Les deux triangles sont semblables. Calcule $x$.
@ geo Q 0,0 ; Q 2.4,0 ; Q 0.8,1.8 ; Q 3.6,0 ; Q 7.2,0 ; Q 4.8,2.7 ; G q1q2q3 petit ; G q4q5q6 grand ; L q1 q2 4 ; L q4 q5 6 ; L q3 q1 3 ; L q6 q4 x
! $x=4{,}5$
* $\frac{x}{3}=\frac{6}{4}$, donc $x=\frac{3\times 6}{4}=4{,}5$.
? Quelle différence y a-t-il entre triangles égaux et triangles semblables ?
! Égaux : même forme et mêmes longueurs.
Semblables : même forme, à une autre échelle.

# Fractions | nombres
? Calcule $\frac{5}{6}-\frac{3}{4}$.
! $\frac{1}{12}$
* $\frac{10}{12}-\frac{9}{12}$
? Calcule $\frac{2}{3}\times\frac{9}{4}$.
! $\frac{3}{2}$
* $\frac{18}{12}=\frac{3}{2}$
? Comment divise-t-on par une fraction ?
! On multiplie par son inverse.
* $\frac{3}{5}\div\frac{2}{7}=\frac{3}{5}\times\frac{7}{2}=\frac{21}{10}$
? Comment vérifies-tu que $\frac{a}{b}=\frac{c}{d}$ sans calculatrice ?
! On compare les produits en croix $a\times d$ et $b\times c$. S'ils sont égaux, les fractions sont égales.
? Que calcules-tu en premier dans $\frac{3}{4}-\frac{1}{4}\times\frac{2}{3}$ ?
! La multiplication.
* $\frac{3}{4}-\frac{1}{6}=\frac{9}{12}-\frac{2}{12}=\frac{7}{12}$
? Comment prends-tu une fraction d'une fraction ?
! On les multiplie.
* La moitié des $\frac{2}{3}$ : $\frac{1}{2}\times\frac{2}{3}=\frac{1}{3}$
? Il reste $\frac{3}{5}$ d'un gâteau. Tu en manges le tiers. Quelle part du gâteau entier as-tu mangée ?
! $\frac{1}{5}$
* $\frac{1}{3}\times\frac{3}{5}=\frac{1}{5}$

# Brevet | methode
? Que fais-tu en premier quand tu reçois le sujet ?
! Je lis le sujet en entier, et je repère les questions les plus simples pour moi.
? Comment répartis-tu ton temps ?
! Selon le barème de chaque partie. Je garde 10 à 15 minutes pour la relecture finale.
? Tu bloques sur une question. Que fais-tu ?
! Je passe à la suite et j'y reviendrai plus tard.
? Tu n'as qu'une partie de la réponse. Que fais-tu ?
! J'écris ce que je sais : répondre partiellement vaut mieux que laisser blanc.
? À quoi sert le brouillon ?
! À écrire ses premières idées et à poser tous les calculs, sans risque : il n'est pas noté.
? Que prépares-tu la veille ?
! La convocation, une pièce d'identité, les stylos, la règle, le compas, le rapporteur et la calculatrice chargée.
`);
