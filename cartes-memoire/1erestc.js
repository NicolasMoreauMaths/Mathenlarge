MelCartes.ajoute('1erestc', String.raw`
# Fonctions affines et linéaires | fonctions
? Quelle est la forme d'une fonction affine ? d'une fonction linéaire ?
! Affine : $f(x)=ax+b$
Linéaire : $f(x)=ax$, avec $a\neq0$
? Comment calcules-tu le taux d'accroissement entre $x_1$ et $x_2$ ?
! $a=\frac{f(x_2)-f(x_1)}{x_2-x_1}$
* Pour une fonction affine, c'est toujours le même nombre : $a$.
? $a=\frac{p}{q}$. Comment avances-tu sur la droite ?
! On avance de $q$, on monte de $p$ (on descend si $p$ est négatif).
* $a=\frac23$ : j'avance de 3, je monte de 2.
? Quel est le sens de variation de $f(x)=ax+b$ ?
! $a>0$ : croissante. $a<0$ : décroissante. $a=0$ : constante.
? $f(2)=1$ et $f(6)=9$. Trouve $a$, puis $b$.
! $a=\frac{9-1}{6-2}=2$ et $b=-3$
* $2\times2+b=1$ donne $b=-3$.
? Lis $f(x)$ sur le graphique.
@ axes -2 5 -3 4 ; f 1.5*x-2 -0.6 3.9 ; esc 0 -2 2 3
! $f(x)=\frac32x-2$
* J'avance de 2, je monte de 3.
? Quel est le signe de $2x-6$ ?
! Négatif avant 3, nul en 3, positif après 3.

# Suites arithmétiques | fonctions
? Quand une suite est-elle arithmétique ?
! Quand on passe d'un terme au suivant en ajoutant toujours le même nombre $r$, la raison : $u_{n+1}=u_n+r$.
? Donne le terme général à partir de $u_0$.
! $u_n=u_0+n\times r$
? Donne le terme général à partir de $u_p$.
! $u_n=u_p+(n-p)\times r$
? Tu connais $u_p$ et $u_q$. Comment trouves-tu la raison ?
! $r=\frac{u_q-u_p}{q-p}$
? $u_3=10$ et $u_7=22$. Trouve $r$ et $u_0$.
! $r=\frac{22-10}{7-3}=3$ et $u_0=10-3\times3=1$
? Comment varie une suite arithmétique ?
! $r>0$ : croissante. $r<0$ : décroissante. $r=0$ : constante.
? À quoi ressemble le graphique d'une suite arithmétique ?
@ axes -1 6 -1 7 ; pt _ 0 1 ; pt _ 1 2 ; pt _ 2 3 ; pt _ 3 4 ; pt _ 4 5 ; pt _ 5 6
! Des points isolés et alignés. On ne les relie pas : $n$ est entier.
? $u_n=50+4n$. À partir de quel rang $u_n\geqslant100$ ?
! À partir de $n=13$.
* $4n\geqslant50$, donc $n\geqslant12{,}5$, et $n$ est entier.
? Quelle différence y a-t-il entre $u_{n+1}$ et $u_n+1$ ?
! $u_{n+1}$ : le terme suivant.
$u_n+1$ : le terme $u_n$, auquel on ajoute 1.

# Statistiques | donnees
? Quelles sont les coordonnées du point moyen G ?
! $G(\bar x\,;\,\bar y)$ : la moyenne des $x$ et la moyenne des $y$.
? Par quel point passe la droite d'ajustement affine ?
! Par le point moyen G.
? Calcule le point moyen de (1 ; 8), (2 ; 11), (3 ; 13), (4 ; 16).
! $G(2{,}5\,;\,12)$
* $\frac{1+2+3+4}{4}=2{,}5$ et $\frac{8+11+13+16}{4}=12$
? Quelle différence y a-t-il entre interpoler et extrapoler ?
! Interpoler : estimer à l'intérieur des valeurs observées.
Extrapoler : estimer en dehors. C'est plus risqué.
? Deux grandeurs évoluent ensemble. Pourquoi n'est-ce pas une preuve de cause ?
! Une troisième grandeur peut agir sur les deux : une variable confondante.
? Quelle différence y a-t-il entre un caractère quantitatif et un caractère qualitatif ?
! Quantitatif : un nombre (taille, durée).
Qualitatif : une catégorie (couleur, parfum préféré).
? Dans un tableau croisé, comment calcules-tu une fréquence « parmi les clients d'été » ?
! On divise par le total des clients d'été, et pas par le total général.
* 40 préfèrent le chocolat sur 160 clients d'été : $\frac{40}{160}=25\,\%$.
? Que dessine-t-on pour étudier deux grandeurs quantitatives ensemble ?
! Un nuage de points.

# Second degré | fonctions
? Quelle est la forme développée d'une fonction du second degré ?
! $f(x)=ax^2+bx+c$, avec $a\neq0$.
? Quelle est la forme factorisée, avec deux racines ?
! $f(x)=a(x-x_1)(x-x_2)$
? Comment s'appelle la courbe ? Quand est-elle tournée vers le haut ?
! Une parabole. Elle est tournée vers le haut quand $a>0$, vers le bas quand $a<0$.
? Tu connais les deux racines. Où est l'axe de symétrie ?
! À leur milieu : $x=\frac{x_1+x_2}{2}$.
? Lis les racines et le signe de $a$.
@ axes -2 5 -3 5 ; f -1*(x+1)*(x-3) -1.5 3.5
! Racines : $-1$ et 3.
$a<0$ : la parabole est tournée vers le bas.
? Quel est le signe de $a(x-x_1)(x-x_2)$ ?
! Du signe de $a$ à l'extérieur des racines, du signe contraire entre les racines.
? $f(x)=2(x-1)(x-5)$. Donne les racines et l'abscisse du sommet.
! Racines : 1 et 5. Sommet en $x=3$.
* $f(3)=2\times2\times(-2)=-8$
? Comment s'appelle la racine de $f(x)=a(x-x_1)^2$ ?
! Une racine double : la parabole touche l'axe des abscisses en un seul point.
? Que donne la forme canonique $a(x-\alpha)^2+\beta$ ?
! Le sommet de la parabole : $S(\alpha\,;\,\beta)$.

# Fonction exponentielle | fonctions
? Quelle est la fonction exponentielle de base $a$ ?
! $f(x)=a^x$, définie sur $\mathbb R$, avec $a>0$.
? Que valent $a^0$ et $a^{-x}$ ?
! $a^0=1$ et $a^{-x}=\frac{1}{a^x}$
? Transforme $a^{x+y}$.
! $a^x\times a^y$
? Quel est le signe de $a^x$ ?
! Strictement positif, pour tout réel $x$.
? Quel est le sens de variation de $x\mapsto a^x$ ?
! $a>1$ : croissante
$0<a<1$ : décroissante
$a=1$ : constante
? Que vaut $a^{\frac12}$ ? Et $a^{\frac1n}$ ?
! $a^{\frac12}=\sqrt a$
$a^{\frac1n}$ : le nombre positif dont la puissance $n$ vaut $a$ (racine $n$-ième).
* $8^{\frac13}=2$
? Une population double en 10 ans. Comment trouves-tu le taux annuel moyen ?
! $CM^{10}=2$, donc $CM=2^{\frac{1}{10}}\approx1{,}0718$, soit environ +7,18 % par an.
? Quelle courbe représente $x\mapsto 2^x$ ?
@ axes -3 3 -1 6 ; f Math.pow(2,x) -3 2.5 ; f Math.pow(0.5,x) -2.5 3 vert ; T 1.5 5 A ; T -1.5 5 B
! La courbe A : la base 2 est plus grande que 1, la fonction est croissante.
* B représente $0{,}5^x$.

# Suites géométriques | fonctions
? Quand une suite est-elle géométrique ?
! Quand on passe d'un terme au suivant en multipliant toujours par le même nombre $q$, la raison : $u_{n+1}=u_n\times q$.
? Donne le terme général à partir de $u_0$, puis de $u_p$.
! $u_n=u_0\times q^n$
$u_n=u_p\times q^{n-p}$
? Un capital augmente de 3 % par an. Quelle est la raison ?
! $q=1{,}03$
? Une grandeur baisse de 15 % par an. Quelle est la raison ?
! $q=0{,}85$
? $u_0>0$. Comment varie la suite selon $q$ ?
! $q>1$ : croissante
$0<q<1$ : décroissante
$q=1$ : constante
? $u_0=5$ et $q=2$. Calcule $u_4$.
! 80
* $5\times2^4=5\times16$
? $u_2=12$ et $u_4=108$, avec $q>0$. Trouve $q$.
! $q=3$
* $q^{4-2}=\frac{108}{12}=9$
? Comment distingues-tu une suite arithmétique d'une suite géométrique ?
! Arithmétique : la différence entre deux termes successifs est constante.
Géométrique : le quotient est constant.

# Probabilités | donnees
? Comment calcules-tu $P_A(B)$ ?
! $P_A(B)=\frac{P(A\cap B)}{P(A)}$
? Dans un arbre, que fais-tu le long d'un chemin ? Et entre plusieurs chemins ?
! Le long d'un chemin, on multiplie.
Entre plusieurs chemins, on additionne.
? Que vaut la somme des branches qui partent d'un même nœud ?
! 1
? Calcule $P(B)$.
@ arbre A 0,3 0,5 0,5 ; Ā 0,7 0,2 0,8
! $P(B)=0{,}3\times0{,}5+0{,}7\times0{,}2=0{,}29$
? Quand dit-on que A et B sont indépendants ?
! Quand $P(A\cap B)=P(A)\times P(B)$.
? Quelle différence y a-t-il entre indépendants et incompatibles ?
! Indépendants : l'un ne change pas la probabilité de l'autre.
Incompatibles : ils ne peuvent pas se réaliser en même temps.
? Qu'est-ce qu'une épreuve de Bernoulli ?
! Une expérience à deux issues : succès, de probabilité $p$, et échec, de probabilité $1-p$.
? Pourquoi ne faut-il pas confondre $P_A(B)$ et $P_B(A)$ ?
! On ne divise pas par la même probabilité : $P(A)$ dans un cas, $P(B)$ dans l'autre.
`);
