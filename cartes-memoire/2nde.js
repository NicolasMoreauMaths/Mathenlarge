MelCartes.ajoute('2nde', String.raw`
# Calcul numérique | nombres
? Calcule $(-3)^2$, puis $-3^2$.
! $(-3)^2=9$
$-3^2=-9$
? Où est l'erreur : $\sqrt{9+16}=3+4$ ?
! La racine d'une somme n'est pas la somme des racines.
$\sqrt{9+16}=\sqrt{25}=5$
? Écris sous la forme d'une seule puissance : $\frac{2^7}{2^3}$, puis $(2^3)^2$.
! $2^4$ et $2^6$
* On soustrait les exposants dans un quotient, on les multiplie dans $(a^m)^n$.
? Combien vaut $\sqrt{(-5)^2}$ ?
! 5, et pas $-5$ : $\sqrt{25}=5$.
? Quel carré parfait vois-tu dans 72 pour simplifier $\sqrt{72}$ ?
! 36 : $\sqrt{72}=\sqrt{36\times2}=6\sqrt2$
? Calcule $|3-8|$.
! 5
* C'est la distance entre 3 et 8.
? Calcule de tête $\sqrt2\times\sqrt8$.
! 4
* $\sqrt{2\times8}=\sqrt{16}$
? Quel est le plus petit dénominateur commun pour $\frac56+\frac38$ ?
! 24
* $\frac{20}{24}+\frac{9}{24}=\frac{29}{24}$

# Ensembles et intervalles | nombres
? Quel intervalle est représenté ?
@ inter -4 5 ; -2 o ; 3 f
! $]-2\,;\,3]$
? Quel est le plus petit ensemble qui contient $\frac13$ : $\mathbb D$, $\mathbb Q$ ou $\mathbb R$ ?
! $\mathbb Q$ : $\frac13$ est un quotient d'entiers, mais il n'est pas décimal.
? Traduis par un intervalle : $x<3$.
! $x\in\,]-\infty\,;\,3[$
* Du côté de l'infini, le crochet est toujours tourné vers l'extérieur.
? 5 appartient-il à $]-2\,;\,5]$ ? et $-2$ ?
! 5 : oui, le crochet le garde.
$-2$ : non, le crochet l'exclut.
? Détermine $[1\,;\,6]\cap[4\,;\,9]$ et $[1\,;\,6]\cup[4\,;\,9]$.
! Intersection : $[4\,;\,6]$
Réunion : $[1\,;\,9]$
? Vrai ou faux : $\sqrt{16}$ est un nombre irrationnel ?
! Faux : $\sqrt{16}=4$, c'est même un entier naturel.
? Traduis par une inégalité ce qui est représenté.
@ inter -3 6 ; -1 f ; 4 o
! $-1\leqslant x<4$
? Combien d'entiers y a-t-il dans $]2\,;\,5]$ ?
! Trois : 3, 4 et 5.

# Rappels calcul littéral | lettres
? Où est l'erreur : $(x+3)^2=x^2+9$ ?
! Il manque le double produit.
$(x+3)^2=x^2+6x+9$
? Factorise $4x^2-25$.
! $(2x+5)(2x-5)$
* $4x^2-25=(2x)^2-5^2$
? $x^2-10x+25$ : quelle identité remarquable reconnais-tu ?
! $(a-b)^2$ : c'est $(x-5)^2$.
? Quel est le facteur commun de $(x+1)(x+2)+(x+1)(3x-4)$ ?
! $(x+1)$
* Il reste $(x+1)(4x-2)$.
? Développe $(x+7)(x-7)$.
! $x^2-49$
? Tu veux résoudre $x^2-6x=0$. Tu développes ou tu factorises ?
! On factorise : $x(x-6)=0$, pour utiliser le produit nul.
? Complète : $x^2+8x+\dots=(x+\dots)^2$
! $x^2+8x+16=(x+4)^2$
* 8 est le double de 4.
? Calcule de tête $51^2$.
! $2\,601$
* $(50+1)^2=2\,500+100+1$

# Rappels équations et inéquations | lettres
? Donne les solutions de $(x-2)(x+5)=0$.
! 2 et $-5$
? Quelle est la valeur interdite pour $\frac{x+1}{x-3}$ ?
! 3 : elle annule le dénominateur.
? Où est l'erreur : $x^2=5x$, donc $x=5$ ?
! On a divisé par $x$, qui peut être nul : la solution 0 est perdue.
* $x(x-5)=0$ donne $x=0$ ou $x=5$.
? Combien de solutions : $x^2=7$ ? $x^2=0$ ? $x^2=-3$ ?
! Deux, une, aucune.
? Résous $-3x>9$. Donne l'intervalle.
! $S=\,]-\infty\,;\,-3[$
* On divise par $-3$ : le sens change.
? En quelle valeur s'annule $\frac{x-4}{x+1}$ ?
! En 4 : le numérateur est nul, et le dénominateur vaut 5.
? 2 est-il solution de $x^3-3x=2$ ?
! Oui : $2^3-3\times2=8-6=2$.
? Où est l'erreur : $-x<4$, donc $x<-4$ ?
! On multiplie par $-1$, qui est négatif : le sens change, donc $x>-4$.

# Repérage et distance | geometrie
? $A(-2\,;\,5)$ et $B(4\,;\,1)$. Quel est le milieu de $[AB]$ ?
! $(1\,;\,3)$
* On prend la moyenne des coordonnées.
? Quels sont les deux carrés à additionner pour trouver AB² ?
@ axes -1 6 -1 5 ; pt A 1 1 l ; pt B 5 4 ; seg 1 1 5 1 vert ; seg 5 1 5 4 vert ; seg 1 1 5 4 rouge
! $4^2$ et $3^2$ : $AB^2=16+9=25$, donc AB = 5.
* C'est le théorème de Pythagore.
? Le repère n'est pas orthonormé. Peux-tu calculer un milieu ? une distance ?
! Un milieu : oui. Une distance avec la formule : non.
? AM = 3, MB = 4 et AB = 7. Où est le point M ?
! Sur le segment $[AB]$ : il n'y a aucun détour, car $3+4=7$.
? $[AC]$ et $[BD]$ ont le même milieu. Quelle est la nature de ABCD ?
@ geo P A 0,0 l ; P B 5,0 r ; P C 6.6,3 r ; P D 1.6,3 l ; P O 3.3,1.5 t ; S A C rouge ; S B D bleu ; M A O 1 ; M O C 1 ; M B O 2 ; M O D 2
! ABCD est un parallélogramme.
? $A(2\,;\,5)$ et $B(2\,;\,-1)$. Combien vaut AB ?
! 6
* Même abscisse : le segment est vertical, on compte de $-1$ à 5.
? $I(0\,;\,0)$ est le milieu de $[AB]$, et $A(3\,;\,-7)$. Quelles sont les coordonnées de B ?
! $B(-3\,;\,7)$

# Fonctions rappels | fonctions
? Quelle est l'image de 1 ? Quels sont les antécédents de 0 ?
@ axes -3 4 -5 4 ; f x*x-4 -2.8 2.8
! $f(1)=-3$
Antécédents de 0 : $-2$ et $2$.
? $f(2)=5$. Quel point est sur la courbe : $(2\,;\,5)$ ou $(5\,;\,2)$ ?
! $(2\,;\,5)$ : l'antécédent en abscisse, l'image en ordonnée.
? $f(x)=x^2-3x$. Calcule $f(-1)$.
! 4
* $(-1)^2-3\times(-1)=1+3$
? Résous graphiquement $f(x)<2$.
@ axes -4 4 -1 5 ; f x*x/2 -3.1 3.1 ; f 2 -4 4 rouge
! $S=\,]-2\,;\,2[$
* C'est là que la courbe est sous la droite rouge.
? $f(x)=\sqrt{x-3}$. Peut-on calculer $f(1)$ ?
! Non : $1-3=-2$, et la racine carrée d'un nombre négatif n'existe pas.
? « Trouve les antécédents de 7 par $f$ » : tu calcules $f(7)$ ou tu résous $f(x)=7$ ?
! On résout $f(x)=7$.
? Combien de solutions a l'équation $f(x)=g(x)$ ?
@ axes -3 4 -2 5 ; f x*x-1 -2.4 2.4 ; f x+1 -3 4 rouge
! Deux : $-1$ et 2, les abscisses des points communs aux deux courbes.

# Proportionnalité et proportion | nombres
? Quel est le coefficient multiplicateur pour +20 % ? pour −20 % ?
! 1,20 et 0,80
? Où est l'erreur : « +20 % puis −20 %, on revient au prix de départ » ?
! $1{,}2\times0{,}8=0{,}96$ : le prix a baissé de 4 %.
? 60 % des élèves mangent à la cantine, et la moitié d'entre eux prennent un dessert. Quelle proportion de tous les élèves prend un dessert à la cantine ?
! 30 %
* Proportion de proportion : $0{,}6\times0{,}5=0{,}3$.
? Quel taux correspond à un coefficient multiplicateur de 0,65 ?
! −35 %
* $0{,}65-1=-0{,}35$
? Un prix passe de 50 € à 60 €. Quel est le taux d'évolution ?
! +20 %
* On divise l'augmentation par la valeur de départ : $\frac{10}{50}$.
? Un prix a doublé. De quel pourcentage a-t-il augmenté : 100 % ou 200 % ?
! De 100 % : le coefficient multiplicateur est 2, et $2-1=1$.
? Un prix baisse de moitié. Quelle hausse faut-il pour revenir au départ ?
! +100 % : il faut multiplier par 2.
? Un prix augmente deux fois de suite de 10 %. Le total est-il +20 % ?
! Non : $1{,}1\times1{,}1=1{,}21$, donc +21 %.

# Vecteurs | geometrie
? $\overrightarrow{AB}=\overrightarrow{DC}$. Quel quadrilatère est un parallélogramme ?
@ geo P A 0,0 l ; P B 4,0.8 r ; P C 5.2,3.2 r ; P D 1.2,2.4 l ; V A B ; V D C
! ABCD
* L'ordre des lettres compte : ce n'est pas ABDC.
? Simplifie $\overrightarrow{AM}+\overrightarrow{MB}$.
! $\overrightarrow{AB}$
* C'est la relation de Chasles : on part de A, on arrive en B.
? $A(2\,;\,-1)$ et $B(5\,;\,3)$. Donne les coordonnées de $\overrightarrow{AB}$.
! $\overrightarrow{AB}\begin{pmatrix}3\\4\end{pmatrix}$
* L'arrivée moins le départ.
? $\vec u\begin{pmatrix}2\\3\end{pmatrix}$ et $\vec v\begin{pmatrix}4\\6\end{pmatrix}$ sont-ils colinéaires ?
! Oui : $\vec v=2\vec u$.
? $\overrightarrow{AB}$ et $\overrightarrow{AC}$ sont colinéaires. Que sais-tu des points A, B et C ?
! Ils sont alignés.
? Lis les coordonnées de $\vec u$.
@ geo Q 0,0 ; Q 3,0 ; Q 3,2 ; V q1 q3 ; S q1 q2 vert ; S q2 q3 rouge ; L q1 q2 3 ; L q2 q3 2
! $\vec u\begin{pmatrix}3\\2\end{pmatrix}$ : 3 vers la droite, 2 vers le haut.
? Quelle est la norme de $\vec u\begin{pmatrix}3\\4\end{pmatrix}$ dans un repère orthonormé ?
! 5, car $\sqrt{9+16}=\sqrt{25}$.
? Vrai ou faux : si AB = CD, alors $\overrightarrow{AB}=\overrightarrow{CD}$ ?
! Faux : il faut aussi la même direction et le même sens.

# Fonctions linéaires et affines | fonctions
? Lis $f(x)$ sur le graphique.
@ axes -2 5 -2 5 ; f -0.5*x+3 -1.8 4.8 ; esc 0 3 2 -1
! $f(x)=-\frac12x+3$
* L'ordonnée à l'origine est 3. On avance de 2, on descend de 1 : $a=\frac{-1}{2}$.
? $f$ est affine, $f(1)=5$ et $f(3)=11$. Combien vaut $a$ ?
! 3
* Quand on avance de 2, on monte de 6.
? $f(x)=4-3x$. $f$ est-elle croissante ou décroissante ?
! Décroissante : $a=-3$.
* Le piège : $a$ est le nombre devant $x$, pas le premier nombre écrit.
? $f(x)=2x+b$ et $f(1)=7$. Combien vaut $b$ ?
! 5, car $2\times1+5=7$.
? Quelle fonction est linéaire : $x\mapsto 3x$, $x\mapsto 3x+1$ ou $x\mapsto\frac3x$ ?
! $x\mapsto 3x$ : sa droite passe par l'origine.
? En quelle valeur s'annule $f(x)=2x-8$ ?
! En 4.
? Quelle droite a le plus grand coefficient directeur ?
@ axes -1 5 -1 5 ; f 2*x 0 2.5 ; f 0.5*x+1 0 5 rouge ; T 1.3 4.1 A ; T 4 3.6 B
! La droite A : elle monte plus vite. Le point de départ ne compte pas.

# Droites | geometrie
? Lis l'équation réduite de la droite.
@ axes -3 4 -3 4 ; f -2*x+1 -1.4 1.9 ; esc 0 1 1 -2
! $y=-2x+1$
* Elle coupe l'axe des ordonnées en 1. On avance de 1, on descend de 2.
? $y=3x+1$ et $y=3x-5$ : ces deux droites sont-elles parallèles ?
! Oui : elles ont la même pente, 3.
? $A(1\,;\,2)$ et $B(3\,;\,8)$. Quelle est la pente de $(AB)$ ?
! 3
* On avance de 2, on monte de 6 : $\frac62=3$.
? Le point $(2\,;\,5)$ est-il sur la droite $y=2x+1$ ?
! Oui : $2\times2+1=5$.
? Quelle est l'équation de la droite rouge ?
@ axes -2 5 -2 4 ; seg 3 -2 3 4 rouge
! $x=3$
* Une droite verticale n'a pas de pente.
? Donne un vecteur directeur de la droite $y=4x-7$.
! $\begin{pmatrix}1\\4\end{pmatrix}$ : on avance de 1, on monte de 4.
? Transforme $2x-y+3=0$ en équation réduite.
! $y=2x+3$
? Combien de points communs ont $y=2x+1$ et $y=-x+4$ ?
! Un seul : les pentes sont différentes, donc les droites sont sécantes.

# Tableaux de signes et de variations | fonctions
? Où est atteint le maximum de $f$ ? Combien vaut-il ?
@ axes -2 5 -2 4 ; f -0.5*(x-2)*(x-2)+3 -1 5
! Le maximum est 3. Il est atteint en $x=2$.
? Quel est le signe de $(x-1)(4-x)$ pour $x=2$ ?
! Positif : les deux facteurs sont positifs.
? $f$ est croissante sur $[0\,;\,10]$. Compare $f(3)$ et $f(7)$.
! $f(3)\leqslant f(7)$ : une fonction croissante conserve l'ordre.
? Sur quel intervalle $f$ est-elle positive ou nulle ?
@ axes -2 5 -3 3 ; f -0.6*(x-0)*(x-4) -0.8 4.8
! Sur $[0\,;\,4]$ : la courbe est au-dessus de l'axe des abscisses.
? $-2x+6$ : est-il positif ou négatif quand $x$ est plus grand que 3 ?
! Négatif. Il s'annule en 3, puis il devient du signe de $-2$.
? Vrai ou faux : une fonction décroissante est toujours négative ?
! Faux : $f(x)=5-x$ est décroissante, et $f(0)=5$.
* Le signe dit où est la courbe, les variations disent si elle monte.
? Pour étudier le signe de $\frac{x-1}{x+2}$, où mets-tu une double barre ?
! Sous $-2$ : le quotient n'existe pas en $-2$.

# Fonctions caractéristiques | fonctions
? Quelle fonction est représentée : carré, inverse ou racine carrée ?
@ axes -4 4 -4 4 ; f 1/x -4 -0.25 ; f 1/x 0.25 4
! La fonction inverse : sa courbe est une hyperbole, et 0 n'a pas d'image.
? $-5<-2$. Compare leurs carrés.
! $(-5)^2>(-2)^2$, car $25>4$.
* La fonction carré est décroissante sur $]-\infty\,;\,0]$.
? Résous $x^2<9$.
! $S=\,]-3\,;\,3[$
* Et pas seulement « $x<3$ » : $-4$ est plus petit que 3, mais $(-4)^2=16$.
? Quelle fonction est représentée : carré, cube ou racine carrée ?
@ axes -1 6 -1 4 ; f Math.sqrt(x) 0 5.8
! La racine carrée : elle n'existe que pour $x\geqslant0$.
? $a$ et $b$ sont positifs, et $a<b$. Lequel est le plus grand : $\frac1a$ ou $\frac1b$ ?
! $\frac1a$
* Partager en moins de parts donne des parts plus grandes : $\frac12>\frac13$.
? Combien vaut $(-2)^3$ ? et $(-2)^2$ ?
! $-8$ et $4$
* Le cube garde le signe, le carré est toujours positif ou nul.
? Range dans l'ordre croissant, pour $x=0{,}5$ : $x$, $x^2$ et $\sqrt x$.
! $x^2<x<\sqrt x$
* $x^2=0{,}25$ et $\sqrt x\approx0{,}71$.

# Statistiques | donnees
? Lis $Q_1$, la médiane et $Q_3$.
@ boite 2 6 8 12 18
! $Q_1=6$, médiane : 8, $Q_3=12$.
? Dans cette boîte à moustaches, quelle part des valeurs se trouve entre 6 et 12 ?
@ boite 2 6 8 12 18
! Environ la moitié : c'est l'intervalle entre $Q_1$ et $Q_3$.
? Une série rangée a 12 valeurs. Quel est le rang de $Q_1$ ? et de $Q_3$ ?
! La 3ᵉ valeur, puis la 9ᵉ.
* Le quart de 12 est 3, les trois quarts sont 9.
? Deux classes ont 12 de moyenne. Écart-type : 1,5 pour la A, 4 pour la B. Laquelle est la plus homogène ?
! La classe A : les notes sont plus resserrées autour de 12.
? 30 élèves ont 12 de moyenne, 10 élèves ont 16. La moyenne des 40 est-elle 14 ?
! Non : elle est plus proche de 12, car le premier groupe est plus nombreux. Elle vaut 13.
? On ajoute 2 points à toutes les notes. Que devient la moyenne ? l'écart-type ?
! La moyenne augmente de 2. L'écart-type ne change pas.
? Une valeur est notée 200 au lieu de 20. Qu'est-ce qui change le plus : la moyenne ou la médiane ?
! La moyenne : la médiane dépend seulement de l'ordre des valeurs.

# Probabilités | donnees
? Calcule $P(A\cap B)$.
@ arbre A 0,4 0,7 0,3 ; Ā 0,6 0,2 0,8
! $0{,}4\times0{,}7=0{,}28$
* On multiplie les probabilités le long du chemin.
? $P(A)=0{,}5$, $P(B)=0{,}4$ et $P(A\cap B)=0{,}1$. Combien vaut $P(A\cup B)$ ?
! $0{,}8$
* On retire l'intersection, comptée deux fois : $0{,}5+0{,}4-0{,}1$.
? Une pièce équilibrée est tombée 5 fois sur pile. Quelle est la probabilité de pile au lancer suivant ?
! $\frac12$ : le hasard n'a pas de mémoire.
? Parmi 20 filles, 5 font du judo. A : « c'est une fille », B : « fait du judo ». Quelle probabilité vaut $\frac{5}{20}$ : $P(A\cap B)$ ou $P_A(B)$ ?
! $P_A(B)$ : on regarde seulement parmi les filles.
? Quelle probabilité manque-t-il au départ de l'arbre ?
@ arbre A 0,35 0,6 0,4 ; Ā ? 0,1 0,9
! $0{,}65$
* La somme des branches qui partent d'un même nœud est égale à 1.
? On tire une carte dans un jeu de 32. « Tirer un roi » et « tirer un cœur » sont-ils incompatibles ?
! Non : le roi de cœur réalise les deux.
? On lance 1 000 fois un dé équilibré. Combien de 6 attends-tu, à peu près : 100, 170 ou 500 ?
! Environ 170, car $1\,000\div6\approx167$.

# Python | methode
? Quelles valeurs prend [[i]] ?
@ code for i in range(4):|    print(i)
! 0, 1, 2, 3
* 4 tours, mais on commence à 0.
? Où est l'erreur ?
@ code if x = 5:|    print("Gagné")
! Il faut [[==]] pour comparer. Un seul [[=]] range une valeur dans une variable.
? Que vaut [[f(3)]] ?
@ code def f(x):|    return x**2 + 1
! 10
* [[**]] est la puissance : $3^2+1=10$.
? Tu veux répéter tant que le mot de passe est faux. [[for]] ou [[while]] ?
! [[while]] : on ne sait pas à l'avance combien de tours il faudra.
? Que vaut [[a]] à la fin ?
@ code a = 5|a = a + 3|a = a * 2
! 16
* 5, puis 8, puis 16.
? Que manque-t-il ?
@ code def double(x)|    return 2*x
! Les deux-points à la fin de la première ligne.
? Combien de fois « Bonjour » est-il affiché ?
@ code for i in range(1, 5):|    print("Bonjour")
! 4 fois : [[i]] prend les valeurs 1, 2, 3 et 4. Le 5 est exclu.
? Qu'affiche ce programme ?
@ code x = 7|if x > 10:|    print("A")|else:|    print("B")
! B, car 7 n'est pas plus grand que 10.

# Démonstrations | methode
? Vrai ou faux : le carré d'un nombre est toujours plus grand que ce nombre ?
! Faux : $0{,}5^2=0{,}25$.
* Un seul contre-exemple suffit.
? $k$ est un entier. $2k+1$ est-il pair ou impair ? Et $6k$ ?
! $2k+1$ est impair.
$6k=2\times3k$ est pair.
? « Le carré de 2 est pair, le carré de 4 est pair, le carré de 6 aussi. » Est-ce une démonstration pour tous les nombres pairs ?
! Non : trois exemples ne prouvent rien pour les autres nombres.
? Pour additionner deux nombres pairs quelconques, écris-tu $2k+2k$ ou $2k+2k'$ ?
! $2k+2k'$ : les deux nombres peuvent être différents.
? « Si ABCD est un carré, alors ses diagonales sont perpendiculaires. » La réciproque est-elle vraie ?
! Non : un losange a aussi des diagonales perpendiculaires, et ce n'est pas toujours un carré.
? $n^2+n=n(n+1)$. Pourquoi ce nombre est-il toujours pair, pour $n$ entier ?
! $n$ et $n+1$ se suivent : l'un des deux est pair.
? Pour prouver que $\sqrt2$ est irrationnel, on suppose d'abord qu'il est rationnel. Comment s'appelle ce raisonnement ?
! Un raisonnement par l'absurde : on arrive à une contradiction.
? Pour comparer $a^2$ et $b^2$, on étudie $b^2-a^2$. Quelle écriture donne son signe ?
! La forme factorisée : $(b-a)(b+a)$.
`);
