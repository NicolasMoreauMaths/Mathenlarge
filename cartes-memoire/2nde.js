MelCartes.ajoute('2nde', String.raw`
# Calcul numérique | nombres
? Comment additionne-t-on deux fractions sans grands nombres ?
! On les met au plus petit dénominateur commun.
* $\frac{5}{6}+\frac{3}{8}=\frac{20}{24}+\frac{9}{24}=\frac{29}{24}$
? Simplifie $\frac{a^m}{a^n}$ et $(a^m)^n$.
! $\frac{a^m}{a^n}=a^{m-n}$
$(a^m)^n=a^{m\times n}$
? Calcule $(-3)^2$, puis $-3^2$.
! $(-3)^2=9$
$-3^2=-9$
? Que désigne $|a|$ ?
! La distance entre $a$ et 0.
* $|-7|=7$ et $|7|=7$
? Que vaut $\sqrt{a^2}$, pour tout réel $a$ ?
! $\sqrt{a^2}=|a|$
* $\sqrt{(-5)^2}=5$, et pas $-5$.
? Transforme $\sqrt{a\times b}$, avec $a$ et $b$ positifs.
! $\sqrt{ab}=\sqrt a\times\sqrt b$
? Où est l'erreur : $\sqrt{9+16}=3+4$ ?
! La racine d'une somme n'est pas la somme des racines.
$\sqrt{9+16}=\sqrt{25}=5$
? Simplifie $\sqrt{72}$.
! $6\sqrt2$
* $\sqrt{72}=\sqrt{36\times2}=6\sqrt2$
? Donne l'ordre des priorités dans un calcul.
! Parenthèses, puissances, multiplications et divisions, puis additions et soustractions.

# Ensembles et intervalles | nombres
? Range les ensembles de nombres du plus petit au plus grand.
! $\mathbb N\subset\mathbb Z\subset\mathbb D\subset\mathbb Q\subset\mathbb R$
? Qu'est-ce qu'un nombre décimal ?
! Un nombre qui s'écrit avec un nombre fini de chiffres après la virgule.
* $0{,}375$ est décimal. $\frac13$ ne l'est pas.
? Donne un nombre rationnel qui n'est pas décimal, et un réel qui n'est pas rationnel.
! $\frac13$ est rationnel, mais pas décimal.
$\sqrt2$ est réel, mais pas rationnel.
? Traduis par un intervalle : $-2<x\leqslant 5$.
! $x\in\,]-2\,;\,5]$
* Le crochet tourné vers l'intérieur garde la borne.
? Traduis par une inégalité : $x\in\,]-\infty\,;\,3[$.
! $x<3$
? Du côté de l'infini, comment est toujours le crochet ?
! Tourné vers l'extérieur : l'infini n'est pas un nombre, il est toujours exclu.
? Que signifient $\cap$ et $\cup$ ?
! $A\cap B$ : dans A et dans B à la fois.
$A\cup B$ : dans A ou dans B.
? Détermine $[1\,;\,6]\cap[4\,;\,9]$ et $[1\,;\,6]\cup[4\,;\,9]$.
! Intersection : $[4\,;\,6]$
Réunion : $[1\,;\,9]$
? Quel intervalle est représenté ?
@ inter -4 5 ; -2 o ; 3 f
! $]-2\,;\,3]$

# Rappels calcul littéral | lettres
? Développe $(a+b)^2$.
! $(a+b)^2=a^2+2ab+b^2$
? Développe $(a-b)^2$.
! $(a-b)^2=a^2-2ab+b^2$
? Développe $(a+b)(a-b)$.
! $(a+b)(a-b)=a^2-b^2$
? Où est l'erreur : $(x+3)^2=x^2+9$ ?
! Il manque le double produit.
$(x+3)^2=x^2+6x+9$
* Avec $x=1$ : $4^2=16$, mais $1+9=10$.
? Factorise $4x^2-25$.
! $(2x+5)(2x-5)$
* $4x^2-25=(2x)^2-5^2$
? Factorise $x^2-10x+25$.
! $(x-5)^2$
? Factorise $(x+1)(x+2)+(x+1)(3x-4)$.
! $(x+1)(4x-2)$
* Facteur commun : $(x+1)$. Il reste $x+2+3x-4=4x-2$.
? Comment choisis-tu entre développer et factoriser ?
! On factorise pour résoudre « $=0$ » ou étudier un signe. On développe pour réduire ou comparer deux expressions.

# Rappels équations et inéquations | lettres
? Quand un produit est-il nul ?
! Quand l'un au moins de ses facteurs est nul.
* $(x-2)(x+5)=0$ : $x=2$ ou $x=-5$.
? Combien de solutions réelles a l'équation $x^2=a$ ?
! $a>0$ : deux, $\sqrt a$ et $-\sqrt a$
$a=0$ : une, 0
$a<0$ : aucune
? Qu'est-ce qu'une valeur interdite ?
! Une valeur de $x$ qui annule un dénominateur.
* Pour $\frac{x+1}{x-3}$, la valeur interdite est 3.
? Quand un quotient est-il nul ?
! Quand son numérateur est nul et son dénominateur non nul.
? Quand change-t-on le sens d'une inégalité ?
! Quand on multiplie ou divise ses deux membres par un nombre strictement négatif.
? Résous $-3x+2>11$. Donne l'intervalle.
! $x<-3$, donc $S=\,]-\infty\,;\,-3[$
* $-3x>9$, puis on divise par $-3$ : le sens change.
? Résous $x^2=5x$.
! $x=0$ ou $x=5$
* $x^2-5x=x(x-5)=0$. En divisant par $x$, on perdrait la solution 0.
? Comment vérifies-tu une solution ?
! On remplace $x$ dans l'équation de départ : le membre de gauche doit être égal au membre de droite.

# Repérage et distance | geometrie
? Quelles sont les coordonnées du milieu de $[AB]$ ?
! $\left(\frac{x_A+x_B}{2}\,;\,\frac{y_A+y_B}{2}\right)$
* C'est la moyenne des coordonnées.
? Quelle est la distance AB dans un repère orthonormé ?
! $AB=\sqrt{(x_B-x_A)^2+(y_B-y_A)^2}$
? Dans quel type de repère la formule de la distance est-elle valable ?
! Dans un repère orthonormé seulement. La formule du milieu, elle, marche dans tous les repères.
? $A(1\,;\,2)$ et $B(4\,;\,6)$. Calcule AB.
! AB = 5
* $\sqrt{3^2+4^2}=\sqrt{25}=5$
? $A(-2\,;\,5)$ et $B(4\,;\,1)$. Quel est le milieu de $[AB]$ ?
! $(1\,;\,3)$
? De quel théorème vient la formule de la distance ?
! Du théorème de Pythagore.
@ axes -1 6 -1 5 ; pt A 1 1 l ; pt B 5 4 ; seg 1 1 5 1 vert ; seg 5 1 5 4 vert ; seg 1 1 5 4 rouge
? Que dit l'inégalité triangulaire ?
! Pour tous points A, B et M : $AB\leqslant AM+MB$. Il y a égalité seulement si M est sur le segment $[AB]$.
? Comment prouves-tu que ABCD est un parallélogramme avec des milieux ?
! On montre que ses diagonales $[AC]$ et $[BD]$ ont le même milieu.

# Fonctions rappels | fonctions
? $f(2)=5$. Traduis avec « image », puis avec « antécédent ».
! 5 est l'image de 2 par $f$.
2 est un antécédent de 5 par $f$.
? Quand un point $A(a\,;\,b)$ est-il sur la courbe de $f$ ?
! Quand $f(a)=b$, et $a$ dans l'ensemble de définition.
? Qu'est-ce que l'ensemble de définition $D_f$ ?
! L'ensemble des nombres qui ont une image par $f$.
? Quelle est l'image de 1 ? Quels sont les antécédents de 0 ?
@ axes -3 4 -5 4 ; f x*x-4 -2.8 2.8
! $f(1)=-3$
Antécédents de 0 : $-2$ et $2$.
? Comment résous-tu graphiquement $f(x)=k$ ?
! On trace la droite horizontale à la hauteur $k$. Les solutions sont les abscisses des points communs avec la courbe.
? Comment résous-tu graphiquement $f(x)<k$ ?
! On cherche la partie de la courbe située en dessous de la droite horizontale $y=k$, et on lit les abscisses.
? $f(x)=x^2-3x$. Calcule $f(-1)$.
! 4
* $(-1)^2-3\times(-1)=1+3=4$
? Comment calcules-tu les antécédents de 7 par $f$ ?
! On résout l'équation $f(x)=7$.

# Proportionnalité et proportion | nombres
? Comment calcules-tu une proportion ?
! $p=\frac{n}{N}$ : l'effectif de la partie divisé par l'effectif total.
? 60 % des élèves sont demi-pensionnaires, et 20 % d'entre eux mangent bio. Quelle proportion du total mange bio ?
! 12 %
* Proportion de proportion : $0{,}6\times0{,}2=0{,}12$.
? Comment calcules-tu un taux d'évolution ?
! $t=\frac{V_f-V_i}{V_i}$
* On divise toujours par la valeur initiale.
? Quel est le coefficient multiplicateur pour un taux $t$ ?
! $CM=1+t$
* +20 % : 1,20. −20 % : 0,80.
? Quel taux correspond à un coefficient multiplicateur de 0,65 ?
! −35 %
* $0{,}65-1=-0{,}35$
? Un prix augmente de 10 %, puis baisse de 5 %. Quel est le taux global ?
! +4,5 %
* $1{,}10\times0{,}95=1{,}045$
? Quel est le coefficient multiplicateur réciproque de $CM$ ?
! $\frac{1}{CM}$
* Après +25 %, il faut $\frac{1}{1{,}25}=0{,}8$, soit −20 %, pour revenir au départ.
? Où est l'erreur : « +20 % puis −20 %, on revient au prix de départ » ?
! $1{,}2\times0{,}8=0{,}96$ : le prix a baissé de 4 %.

# Vecteurs | geometrie
? Qu'est-ce qui caractérise un vecteur non nul ?
! Sa direction, son sens et sa norme (sa longueur).
? $\overrightarrow{AB}=\overrightarrow{DC}$. Quel quadrilatère est un parallélogramme ?
! ABCD
@ geo P A 0,0 l ; P B 4,0.8 r ; P C 5.2,3.2 r ; P D 1.2,2.4 l ; G ABCD ; V A B ; V D C
? Écris la relation de Chasles.
! $\overrightarrow{AB}+\overrightarrow{BC}=\overrightarrow{AC}$
? Quelles sont les coordonnées de $\overrightarrow{AB}$ ?
! $\overrightarrow{AB}\begin{pmatrix}x_B-x_A\\y_B-y_A\end{pmatrix}$
* L'arrivée moins le départ.
? Comment reconnais-tu que $\vec u\begin{pmatrix}x\\y\end{pmatrix}$ et $\vec v\begin{pmatrix}x'\\y'\end{pmatrix}$ sont colinéaires ?
! Leur déterminant est nul : $xy'-x'y=0$.
? À quoi sert la colinéarité de $\overrightarrow{AB}$ et $\overrightarrow{AC}$ ?
! À prouver que A, B et C sont alignés.
? À quoi sert la colinéarité de $\overrightarrow{AB}$ et $\overrightarrow{CD}$ ?
! À prouver que les droites $(AB)$ et $(CD)$ sont parallèles.
? $A(2\,;\,-1)$ et $B(5\,;\,3)$. Donne les coordonnées de $\overrightarrow{AB}$ et sa norme.
! $\overrightarrow{AB}\begin{pmatrix}3\\4\end{pmatrix}$ et $\|\overrightarrow{AB}\|=5$
* $\sqrt{3^2+4^2}=5$
? Complète : $-\overrightarrow{AB}=\,?$
! $\overrightarrow{BA}$ : même direction, même norme, sens contraire.

# Fonctions linéaires et affines | fonctions
? Comment calcules-tu $a$ quand tu connais deux images ?
! $a=\frac{f(x_2)-f(x_1)}{x_2-x_1}$
? Tu connais $a$ et un point de la droite. Comment trouves-tu $b$ ?
! On remplace $x$ et $f(x)$ par les coordonnées du point, puis on résout l'équation d'inconnue $b$.
? $f$ est affine, $f(1)=5$ et $f(3)=11$. Trouve $f(x)$.
! $f(x)=3x+2$
* $a=\frac{11-5}{3-1}=3$, puis $3\times1+b=5$ donne $b=2$.
? Quel est le sens de variation de $f(x)=ax+b$ ?
! $a>0$ : croissante
$a<0$ : décroissante
$a=0$ : constante
? Lis $f(x)$ sur le graphique.
@ axes -2 5 -2 5 ; f -0.5*x+3 -1.8 4.8 ; esc 0 3 2 -1
! $f(x)=-\frac12x+3$
* L'ordonnée à l'origine est 3. On avance de 2, on descend de 1 : $a=\frac{-1}{2}$.
? Que lit-on à la hauteur où la droite coupe l'axe des ordonnées ?
! L'ordonnée à l'origine $b$.
? Quelle différence y a-t-il entre une fonction linéaire et une fonction affine ?
! Linéaire : $f(x)=ax$, la droite passe par l'origine.
Affine : $f(x)=ax+b$, la droite coupe l'axe des ordonnées en $b$.

# Droites | geometrie
? Que représentent $m$ et $p$ dans $y=mx+p$ ?
! $m$ : la pente (ou coefficient directeur).
$p$ : l'ordonnée à l'origine.
? Quelle est l'équation d'une droite verticale ?
! $x=k$
* Elle n'a pas de pente.
? À quelle condition deux droites non verticales sont-elles parallèles ?
! Quand elles ont la même pente $m$.
? Donne un vecteur directeur de la droite $y=mx+p$.
! $\begin{pmatrix}1\\m\end{pmatrix}$
? Donne un vecteur directeur de la droite $ax+by+c=0$.
! $\begin{pmatrix}-b\\a\end{pmatrix}$
? $A(1\,;\,2)$ et $B(3\,;\,8)$. Quelle est la pente de $(AB)$ ?
! 3
* $m=\frac{y_B-y_A}{x_B-x_A}=\frac{6}{2}=3$
? Comment vérifies-tu qu'un point est sur une droite ?
! On remplace $x$ et $y$ par ses coordonnées : l'égalité doit être vraie.
? Lis l'équation réduite de la droite.
@ axes -3 4 -3 4 ; f -2*x+1 -1.4 1.9 ; esc 0 1 1 -2
! $y=-2x+1$
* Elle coupe l'axe des ordonnées en 1. On avance de 1, on descend de 2.
? Transforme $2x-y+3=0$ en équation réduite.
! $y=2x+3$

# Tableaux de signes et de variations | fonctions
? Que veut dire « $f$ est croissante sur $I$ » ?
! Pour tous $a$ et $b$ de $I$ : si $a<b$, alors $f(a)\leqslant f(b)$. L'ordre est conservé.
* Strictement croissante : $f(a)<f(b)$.
? Que veut dire « $f$ est décroissante sur $I$ » ?
! Quand $x$ augmente, $f(x)$ diminue : l'ordre est inversé.
? Quelle différence y a-t-il entre « signe » et « variations » ?
! Signe : la courbe est au-dessus ou en dessous de l'axe des abscisses.
Variations : la courbe monte ou descend.
? Où s'annule $ax+b$ ? Quel est son signe à droite ?
! Il s'annule en $-\frac{b}{a}$. À droite, il est du signe de $a$.
? Énonce la règle des signes d'un produit.
! Deux facteurs de même signe : produit positif.
Deux facteurs de signes contraires : produit négatif.
? Dans un tableau de signes, que signifie la double barre ?
! Une valeur interdite : le quotient n'existe pas.
? Quel est le signe de $(x-1)(4-x)$ entre 1 et 4 ?
! Positif : les deux facteurs sont positifs.
* En dehors de $[1\,;\,4]$, le produit est négatif.
? Où est atteint le maximum de $f$ ? Combien vaut-il ?
@ axes -2 5 -2 4 ; f -0.5*(x-2)*(x-2)+3 -1 5
! Le maximum est 3. Il est atteint en $x=2$.

# Fonctions caractéristiques | fonctions
? Quelles sont les variations de la fonction carré ?
@ axes -3 3 -1 6 ; f x*x -2.4 2.4
! Décroissante sur $]-\infty\,;\,0]$, croissante sur $[0\,;\,+\infty[$.
? Quelles sont les variations de la fonction inverse ?
@ axes -4 4 -4 4 ; f 1/x -4 -0.25 ; f 1/x 0.25 4
! Décroissante sur $]-\infty\,;\,0[$ et décroissante sur $]0\,;\,+\infty[$.
? Quel est l'ensemble de définition de la fonction inverse ? de la fonction racine carrée ?
! Inverse : tous les réels sauf 0.
Racine carrée : $[0\,;\,+\infty[$.
? Comment s'appellent les courbes des fonctions carré et inverse ?
! Carré : une parabole.
Inverse : une hyperbole.
? Quelles sont les variations de la racine carrée et du cube ?
! Racine carrée : croissante sur $[0\,;\,+\infty[$.
Cube : croissante sur $\mathbb R$.
? $0<a<b$. Compare $\frac1a$ et $\frac1b$.
! $\frac1a>\frac1b$ : la fonction inverse est décroissante sur $]0\,;\,+\infty[$.
? Résous $x^2<9$.
! $S=\,]-3\,;\,3[$
* Et non « $x<3$ » : la courbe est sous la droite $y=9$ entre $-3$ et 3.
? $-5<-2$. Compare leurs carrés.
! $(-5)^2>(-2)^2$, car $25>4$ : la fonction carré est décroissante sur $]-\infty\,;\,0]$.

# Statistiques | donnees
? Comment trouves-tu la médiane ?
! On range les valeurs. Effectif impair : la valeur du milieu. Effectif pair : la moyenne des deux valeurs centrales.
? Comment trouves-tu le premier quartile $Q_1$ ?
! On range la série de N valeurs. $Q_1$ est la valeur dont le rang est N/4, arrondi à l'entier au-dessus si besoin.
? Pour $Q_3$, quel rang cherches-tu ?
! Le rang 3N/4, arrondi à l'entier au-dessus si besoin.
? Une série rangée a 10 valeurs. Quels sont les rangs de $Q_1$ et de $Q_3$ ?
! $Q_1$ : la 3ᵉ valeur, car $10\div4=2{,}5$.
$Q_3$ : la 8ᵉ valeur, car $3\times10\div4=7{,}5$.
? Comment calcules-tu l'écart interquartile ? Que mesure-t-il ?
! $Q_3-Q_1$. Il mesure la dispersion autour de la médiane.
? Que mesure l'écart-type ?
! La dispersion des valeurs autour de la moyenne. Plus il est petit, plus les valeurs sont resserrées.
? Lis $Q_1$, la médiane et $Q_3$.
@ boite 2 6 8 12 18
! $Q_1=6$, médiane : 8, $Q_3=12$.
* L'écart interquartile est $12-6=6$.
? Quels couples associes-tu pour résumer une série ?
! (moyenne ; écart-type) ou (médiane ; écart interquartile).
? 30 élèves ont 12 de moyenne, 20 élèves ont 14. Quelle est la moyenne des 50 ?
! 12,8
* $\frac{30\times12+20\times14}{50}=\frac{640}{50}$. Ce n'est pas 13.

# Probabilités | donnees
? Qu'est-ce que l'univers $\Omega$ ?
! L'ensemble de toutes les issues de l'expérience aléatoire.
? Exprime $P(A\cup B)$.
! $P(A)+P(B)-P(A\cap B)$
* On retire l'intersection, comptée deux fois.
? Que devient $P(A\cup B)$ si A et B sont incompatibles ?
! $P(A)+P(B)$, car $P(A\cap B)=0$.
? Exprime $P(\overline A)$.
! $1-P(A)$
? Comment lis-tu $P_A(B)$ ? Comment la calcules-tu ?
! La probabilité de B sachant que A est réalisé.
$P_A(B)=\frac{P(A\cap B)}{P(A)}$
? Calcule $P(A\cap B)$.
@ arbre A 0,4 0,7 0,3 ; Ā 0,6 0,2 0,8
! $0{,}4\times0{,}7=0{,}28$
* On multiplie les probabilités le long du chemin.
? Que dit la loi des grands nombres ?
! Quand on répète l'expérience un grand nombre de fois, la fréquence observée se rapproche de la probabilité.
? Une pièce équilibrée est tombée 5 fois sur pile. Quelle est la probabilité de pile au lancer suivant ?
! $\frac12$ : le hasard n'a pas de mémoire.

# Python | methode
? Quelle différence y a-t-il entre $=$ et $==$ en Python ?
! $=$ range une valeur dans une variable (affectation).
$==$ compare deux valeurs.
? Que renvoie [[input()]] ?
! Du texte.
* Pour un entier : [[n = int(input())]]
? Qu'écris-tu à la fin d'une ligne [[if]], [[for]], [[while]] ou [[def]] ? Et à la ligne suivante ?
! Deux-points « : », puis 4 espaces de décalage (l'indentation).
? Quand choisis-tu [[for]] ? Quand choisis-tu [[while]] ?
! [[for]] : on connaît le nombre de tours.
[[while]] : on répète tant qu'une condition est vraie.
? Quelles valeurs prend [[i]] ?
@ code for i in range(4):|    print(i)
! 0, 1, 2, 3
* 4 tours, mais on commence à 0.
? Quelle différence y a-t-il entre [[return]] et [[print]] ?
! [[return]] donne le résultat, qu'on peut réutiliser.
[[print]] l'affiche seulement.
? Que vaut [[s]] à la fin ?
@ code s = 0|for i in range(1, 5):|    s = s + i
! 10
* $1+2+3+4$ : 5 est exclu.
? Que vaut [[f(3)]] ?
@ code def f(x):|    return x**2 + 1
! 10
* [[**]] est la puissance : $3^2+1=10$.

# Démonstrations | methode
? Comment écris-tu un nombre pair ? un nombre impair ?
! Pair : $2k$. Impair : $2k+1$, avec $k$ entier.
? Pour prouver que la somme de deux pairs est paire, pourquoi écrit-on $2k$ et $2k'$ ?
! Les deux nombres peuvent être différents. Avec la même lettre, on ne traiterait que deux nombres égaux.
* $2k+2k'=2(k+k')$
? Pourquoi le carré d'un impair est-il impair ?
! $(2k+1)^2=4k^2+4k+1=2(2k^2+2k)+1$
? En quoi consiste un raisonnement par l'absurde ?
! On suppose le contraire de ce qu'on veut prouver, et on arrive à une contradiction.
* C'est la méthode pour $\sqrt2$ et pour $\frac13$.
? Comment prouves-tu qu'une affirmation générale est fausse ?
! Avec un seul contre-exemple.
? Pour prouver que la fonction carré est croissante sur $[0\,;\,+\infty[$, que calcules-tu ?
! Le signe de $b^2-a^2=(b-a)(b+a)$, avec $0\leqslant a<b$. Il est positif.
? Que faut-il démontrer pour prouver « A équivaut à B » ?
! Les deux sens : si A alors B, et si B alors A.
? Trois exemples marchent. Pourquoi n'est-ce pas une démonstration ?
! Un exemple ne prouve rien pour tous les autres nombres.
`);
