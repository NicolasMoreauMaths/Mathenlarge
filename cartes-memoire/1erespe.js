MelCartes.ajoute('1erespe', String.raw`
# Second degré : racines et signe | fonctions
? Qu'est-ce qu'une racine d'un trinôme $f$ ?
! Un réel $x_0$ tel que $f(x_0)=0$ : l'abscisse d'un point où la courbe rencontre l'axe des abscisses.
? $ax^2+bx+c$ a deux racines. Donne leur somme et leur produit.
! Somme : $-\frac ba$. Produit : $\frac ca$.
? $x^2-7x+10$ a pour racine évidente 2. Trouve l'autre.
! 5
* Produit des racines : $\frac{c}{a}=10$, et $10\div2=5$.
? Quel est le signe de $a(x-x_1)(x-x_2)$ ?
! Du signe de $a$, sauf entre les racines.
? Résous $x^2=4x$. Quelle erreur faut-il éviter ?
! $x(x-4)=0$, donc $x=0$ ou $x=4$.
On ne divise pas par $x$ : on perdrait la solution 0.
? Trouve deux nombres de somme 8 et de produit 15.
! 3 et 5
* Ce sont les racines de $x^2-8x+15$.
? Quelles quatre idées as-tu pour factoriser un trinôme sans autre outil ?
! Un facteur commun, une identité remarquable, une racine évidente, la somme et le produit des racines.
? $f(x)=-2(x+1)(x-3)$. Sur quel intervalle $f(x)>0$ ?
! $]-1\,;\,3[$
* $a=-2$ est négatif : $f$ est positive entre les racines.

# Second degré : forme canonique et discriminant | fonctions
? Donne la forme canonique d'un trinôme, et le sommet de sa parabole.
! $a(x-\alpha)^2+\beta$, de sommet $S(\alpha\,;\,\beta)$
avec $\alpha=-\frac{b}{2a}$ et $\beta=f(\alpha)$
? Complète : $x^2+2mx=(\dots)^2-\dots$
! $(x+m)^2-m^2$
* $x^2+6x=(x+3)^2-9$
? Donne le discriminant de $ax^2+bx+c$.
! $\Delta=b^2-4ac$
? $\Delta>0$. Donne les racines.
! $x_1=\frac{-b-\sqrt\Delta}{2a}$ et $x_2=\frac{-b+\sqrt\Delta}{2a}$
? $\Delta=0$, puis $\Delta<0$ : combien de racines réelles ?
! $\Delta=0$ : une seule, $-\frac{b}{2a}$
$\Delta<0$ : aucune
? $\Delta<0$. Quel est le signe du trinôme ?
! Le signe de $a$, pour tout réel $x$.
? Mets $x^2-4x+7$ sous forme canonique.
! $(x-2)^2+3$
* $(x-2)^2-4+7$. Le minimum est 3, atteint en 2.
? Résous $2x^2-3x-2=0$.
! $x=-\frac12$ ou $x=2$
* $\Delta=9+16=25$, puis $\frac{3\pm5}{4}$.
? Quelle forme choisis-tu pour un extremum ? pour un signe ? pour $f(0)$ ?
! Extremum : canonique. Signe : factorisée. $f(0)$ : développée.

# Suites : comment les fabriquer | fonctions
? Quelle différence y a-t-il entre une définition explicite et une définition par récurrence ?
! Explicite : on calcule $u_n$ directement avec $n$.
Récurrence : on calcule un terme avec le précédent.
? Que faut-il donner pour définir une suite par récurrence ?
! Le premier terme et la relation qui donne $u_{n+1}$ en fonction de $u_n$.
? Comment étudies-tu les variations d'une suite ?
! On étudie le signe de $u_{n+1}-u_n$.
? $u_n=n^2$. Montre que la suite est croissante.
! $u_{n+1}-u_n=(n+1)^2-n^2=2n+1>0$ pour tout entier naturel $n$.
? $u_0=2$ et $u_{n+1}=3u_n-1$. Calcule $u_2$.
! 14
* $u_1=5$, puis $u_2=14$.
? Comment prouves-tu qu'une suite n'est pas croissante ?
! Avec un contre-exemple : un rang $n$ où $u_{n+1}<u_n$.
? En Python, que donne [[L[0]]] ? Que fait [[L.append(5)]] ?
! [[L[0]]] : le premier élément de la liste.
[[L.append(5)]] : ajoute 5 à la fin.
? Quelle différence y a-t-il entre $u_{n+1}$ et $u_n+1$ ?
! $u_{n+1}$ : le terme suivant.
$u_n+1$ : le terme $u_n$, augmenté de 1.

# Suites arithmétiques et géométriques | fonctions
? Comment prouves-tu qu'une suite est arithmétique ?
! On montre que $u_{n+1}-u_n$ est constant.
? Comment prouves-tu qu'une suite est géométrique ?
! On écrit $u_{n+1}$ sous la forme $q\times u_n$, avec $q$ constant.
? Donne $u_n$ en fonction de $u_p$ dans les deux cas.
! Arithmétique : $u_n=u_p+(n-p)r$
Géométrique : $u_n=u_p\times q^{n-p}$
? $u_1=10$ et $r=4$. Calcule $u_{20}$.
! $u_{20}=10+19\times4=86$
* De 1 à 20, il y a 19 marches, pas 20.
? Calcule $1+2+\dots+n$.
! $\frac{n(n+1)}{2}$
* $1+2+\dots+100=5\,050$
? Calcule $1+q+q^2+\dots+q^n$, avec $q\neq1$.
! $\frac{1-q^{n+1}}{1-q}$
* $n+1$ termes, donc l'exposant est $n+1$.
? Combien y a-t-il de termes de $u_p$ à $u_n$ ?
! $n-p+1$
? $0<q<1$. Vers quoi tend $q^n$ ?
! Vers 0.
? Quel type de boucle Python utilises-tu pour chercher un seuil ?
! Une boucle [[while]] : on répète tant que le seuil n'est pas atteint.

# Dérivation : nombre dérivé et tangente | fonctions
? Donne le taux de variation de $f$ entre $a$ et $a+h$.
! $\frac{f(a+h)-f(a)}{h}$
? Qu'est-ce que le nombre dérivé $f'(a)$ ?
! La limite du taux de variation entre $a$ et $a+h$ quand $h$ tend vers 0, si c'est un nombre réel.
? Que représente $f'(a)$ sur la courbe de $f$ ?
! La pente (coefficient directeur) de la tangente au point d'abscisse $a$.
? Donne l'équation de la tangente au point d'abscisse $a$.
! $y=f'(a)(x-a)+f(a)$
? $f(2)=5$ et $f'(2)=3$. Donne l'équation de la tangente en 2.
! $y=3x-1$
* $y=3(x-2)+5$
? Lis $f'(1)$ sur le graphique. T est la tangente au point A.
@ axes -2 5 -2 6 ; f 0.5*x*x+0.5 -2 3.2 ; f x -1.8 4.8 rouge ; pt A 1 1 br ; T 4 4.8 T
! $f'(1)=1$
* On avance de 1, on monte de 1 le long de la tangente.
? Avec $h$ proche de 0, donne une valeur approchée de $f(a+h)$.
! $f(a+h)\approx f(a)+f'(a)\times h$
? $f(x)=x^2$. Que vaut le taux entre 3 et $3+h$ ? Et $f'(3)$ ?
! Taux : $\frac{9+6h+h^2-9}{h}=6+h$. Donc $f'(3)=6$.

# Probabilités conditionnelles et indépendance | donnees
? Donne la formule de $P_A(B)$.
! $P_A(B)=\frac{P(A\cap B)}{P(A)}$, avec $P(A)\neq0$
? Donne deux écritures de $P(A\cap B)$ comme produit.
! $P(A)\times P_A(B)=P(B)\times P_B(A)$
? Énonce la formule des probabilités totales avec $A$ et $\overline A$.
! $P(B)=P(A)\times P_A(B)+P(\overline A)\times P_{\overline A}(B)$
? Calcule $P(B)$, puis $P_B(A)$.
@ arbre A 0,2 0,9 0,1 ; Ā 0,8 0,4 0,6
! $P(B)=0{,}18+0{,}32=0{,}5$
$P_B(A)=\frac{0{,}18}{0{,}5}=0{,}36$
? Quand A et B sont-ils indépendants ?
! Quand $P(A\cap B)=P(A)\times P(B)$. Si $P(A)\neq0$, cela revient à $P_A(B)=P(B)$.
? Comment calcules-tu la probabilité d'obtenir « au moins un succès » ?
! $1-P(\text{aucun succès})$
? On lance 3 fois un dé équilibré. Quelle est la probabilité d'obtenir au moins un six ?
! $1-\left(\frac56\right)^3=\frac{91}{216}$
? Qu'est-ce qu'une partition de l'univers ?
! Des évènements de probabilités non nulles, incompatibles deux à deux, dont la réunion est tout l'univers.

# Préparer l'épreuve anticipée | methode
? Quelle est la durée de l'épreuve ? Son coefficient ?
! 2 heures, coefficient 2.
? Quel matériel est interdit ?
! La calculatrice.
? Comment se répartissent les points ?
! 6 points d'automatismes et 14 points d'exercices.
? Dans une copie, que faut-il écrire pour justifier le signe d'un trinôme ?
! Les racines, le signe de $a$, puis la règle : « le trinôme est du signe de $a$, sauf entre ses racines ».
? Calcule de tête 15 % de 80.
! 12
* 10 % : 8. 5 % : 4. Total : 12.
? Un prix baisse de 20 %, puis augmente de 20 %. Quel est le taux global ?
! −4 %
* $0{,}8\times1{,}2=0{,}96$
? Tu as admis un résultat à la question 1. Que peux-tu faire à la question 2 ?
! L'utiliser, en écrivant « d'après la question 1 ».

# Fonctions dérivées | fonctions
? Donne les dérivées de $x^2$, de $x^3$ et de $x^n$.
! $2x$ ; $3x^2$ ; $nx^{n-1}$
? Donne les dérivées de $\frac1x$ et de $\sqrt x$.
! $-\frac{1}{x^2}$ et $\frac{1}{2\sqrt x}$
? Donne la dérivée de $uv$.
! $u'v+uv'$
* Ce n'est pas $u'v'$.
? Donne la dérivée de $\frac uv$.
! $\frac{u'v-uv'}{v^2}$
? Donne la dérivée de $\frac1v$.
! $-\frac{v'}{v^2}$
? Dérive $f(x)=x^3-4x^2+5x-7$.
! $f'(x)=3x^2-8x+5$
? Dérive $f(x)=\frac{1}{3x+1}$.
! $f'(x)=-\frac{3}{(3x+1)^2}$
? En quelle valeur $\sqrt x$ et $|x|$ ne sont-elles pas dérivables ?
! En 0.
? Pour calculer $f'(2)$, que fais-tu d'abord : dériver, ou remplacer $x$ par 2 ?
! D'abord dériver, ensuite remplacer.

# Variations, extremums et optimisation | fonctions
? $f'(x)>0$ sur un intervalle $I$. Que sais-tu de $f$ ?
! $f$ est strictement croissante sur $I$.
? $f'(x)=0$ sur tout un intervalle. Que sais-tu de $f$ ?
! $f$ est constante sur cet intervalle.
? Quand $f$ a-t-elle un extremum local en $a$, à coup sûr ?
! Quand $f'$ s'annule en $a$ en changeant de signe.
? $f'(a)=0$ ne suffit pas pour un extremum. Donne le contre-exemple du cours.
! $f(x)=x^3$ : $f'(0)=0$, mais $f$ est croissante sur $\mathbb R$.
? Que veut dire « $f$ est paire » ? « impaire » ?
! Paire : $f(-x)=f(x)$, symétrie par rapport à l'axe des ordonnées.
Impaire : $f(-x)=-f(x)$, symétrie par rapport à l'origine.
? $f(x)=x^3-3x$. Où $f$ est-elle décroissante ?
! Sur $[-1\,;\,1]$.
* $f'(x)=3x^2-3=3(x-1)(x+1)$, négatif entre $-1$ et 1.
? Dans un problème d'optimisation, que fais-tu avant de dériver ?
! Je choisis la variable et son intervalle, puis j'exprime la grandeur à optimiser en fonction de cette variable.
? Où $f'$ s'annule-t-elle ? Quel est son signe entre ces deux valeurs ?
@ axes -3 3 -3 3 ; f x*x*x-3*x -2.1 2.1
! En $-1$ et en 1. Entre les deux, $f'$ est négative : la courbe descend.

# Variables aléatoires | donnees
? Qu'est-ce qu'une variable aléatoire ?
! Une fonction qui associe un nombre à chaque issue de l'expérience.
? Que contient la loi de probabilité de $X$ ?
! Toutes les valeurs prises par $X$, avec leurs probabilités. La somme fait 1.
? Donne la formule de $E(X)$.
! $E(X)=p_1x_1+p_2x_2+\dots+p_nx_n$
? Que mesurent $V(X)$ et $\sigma(X)$ ?
! La dispersion des valeurs autour de l'espérance.
$\sigma(X)=\sqrt{V(X)}$
? Donne la variance de $X$, avec $\mu=E(X)$.
! $V(X)=p_1(x_1-\mu)^2+\dots+p_n(x_n-\mu)^2$
? Que vaut $E(aX+b)$ ?
! $aE(X)+b$
? Traduis « au plus 3 », puis « au moins 3 ».
! $X\leqslant3$, puis $X\geqslant3$.
? $X$ vaut $-2$, 0 ou 8, avec les probabilités 0,6 ; 0,3 ; 0,1. Calcule $E(X)$.
! $-0{,}4$
* $-1{,}2+0+0{,}8$ : en moyenne, on perd 0,40 € par partie.
? Quand dit-on qu'un jeu est équitable ?
! Quand l'espérance du gain est égale à 0.

# Modéliser une évolution | fonctions
? On ajoute toujours la même quantité, à des instants entiers. Quel modèle choisis-tu ?
! Une suite arithmétique.
? On multiplie toujours par le même nombre, à des instants entiers. Quel modèle choisis-tu ?
! Une suite géométrique.
? Le temps est continu. Quels modèles remplacent les suites arithmétique et géométrique ?
! Une fonction affine et une fonction exponentielle.
? Dans $f(t)=C\,\mathrm e^{kt}$, que représente $C$ ?
! La valeur au départ : $f(0)=C$.
? Dans $f(t)=C\,\mathrm e^{kt}$, par combien multiplie-t-on en une unité de temps ?
! Par $\mathrm e^k$.
* $k$ n'est pas le pourcentage : pour $k=0{,}3$, on multiplie par $\mathrm e^{0{,}3}\approx1{,}35$, soit +35 %.
? Dans $f(t)=C\,\mathrm e^{kt}$ avec $C>0$, comment lis-tu le sens de variation ?
! $k>0$ : croissante. $k<0$ : décroissante.
? Qu'est-ce que le domaine de validité d'un modèle ?
! La durée ou l'intervalle sur lequel le modèle reste réaliste.

# Trigonométrie : cercle et radian | geometrie
? Que vaut 180° en radians ?
! $\pi$ rad
* $60°=\frac\pi3$ et $45°=\frac\pi4$
? Donne la longueur d'un arc d'angle $\alpha$ (en radians) sur un cercle de rayon $R$.
! $\ell=R\alpha$
? M est le point du cercle trigonométrique associé à $x$. Que sont ses coordonnées ?
@ cercle 50 M
! $M(\cos x\,;\,\sin x)$
? Donne une relation entre $\cos x$ et $\sin x$.
! $\cos^2x+\sin^2x=1$
? Donne $\cos\frac\pi3$ et $\sin\frac\pi3$.
@ cercle 60 π/3
! $\cos\frac\pi3=\frac12$ et $\sin\frac\pi3=\frac{\sqrt3}{2}$
? Donne $\cos\frac\pi4$, $\sin\frac\pi4$, $\cos\frac\pi6$ et $\sin\frac\pi6$.
! $\cos\frac\pi4=\sin\frac\pi4=\frac{\sqrt2}{2}$
$\cos\frac\pi6=\frac{\sqrt3}{2}$ et $\sin\frac\pi6=\frac12$
? Que valent $\cos(-x)$ et $\sin(-x)$ ?
! $\cos(-x)=\cos x$ et $\sin(-x)=-\sin x$
? Que valent $\cos(\pi-x)$ et $\sin(\pi-x)$ ?
! $\cos(\pi-x)=-\cos x$ et $\sin(\pi-x)=\sin x$
? Quels réels repèrent le même point que $x$ sur le cercle ?
! Les réels $x+2k\pi$, avec $k$ entier relatif.

# Produit scalaire : quatre façons de le calculer | geometrie
? Donne $\vec u\cdot\vec v$ avec les normes et l'angle.
! $\|\vec u\|\times\|\vec v\|\times\cos(\vec u,\vec v)$
? Donne $\vec u\cdot\vec v$ avec les coordonnées, dans un repère orthonormé.
! $xx'+yy'$
? H est le projeté orthogonal de C sur $(AB)$. Que vaut $\overrightarrow{AB}\cdot\overrightarrow{AC}$ ?
@ geo P A 0,0 l ; P B 6,0 r ; P C 3.6,2.8 t ; P H 3.6,0 b ; V A B ; V A C ; S C H rouge ; R B H C
! $AB\times AH$
* Même sens ici. En sens contraires, ce serait $-AB\times AH$.
? Donne $\vec u\cdot\vec v$ avec seulement des normes.
! $\frac12\left(\|\vec u+\vec v\|^2-\|\vec u\|^2-\|\vec v\|^2\right)$
? Comment reconnais-tu deux vecteurs orthogonaux ?
! $\vec u\cdot\vec v=0$
? Donne un vecteur orthogonal à $\begin{pmatrix}x\\y\end{pmatrix}$.
! $\begin{pmatrix}-y\\x\end{pmatrix}$
? $\vec u\cdot\vec v<0$. Que sais-tu de l'angle ?
! Il est obtus ou plat : son cosinus est négatif.
? $\vec u\begin{pmatrix}3\\-2\end{pmatrix}$ et $\vec v\begin{pmatrix}4\\6\end{pmatrix}$. Calcule $\vec u\cdot\vec v$ et conclus.
! $3\times4+(-2)\times6=0$ : ils sont orthogonaux.

# Fonction exponentielle | fonctions
? Comment définit-on la fonction exponentielle ?
! C'est l'unique fonction $f$ dérivable sur $\mathbb R$ telle que $f'=f$ et $f(0)=1$.
? Quelle est la valeur approchée de $\mathrm e$ ?
! $\mathrm e\approx2{,}718$
? Transforme $\mathrm e^{a+b}$, $\mathrm e^{a-b}$ et $(\mathrm e^a)^n$.
! $\mathrm e^a\times\mathrm e^b$ ; $\frac{\mathrm e^a}{\mathrm e^b}$ ; $\mathrm e^{na}$
? Quel est le signe de $\mathrm e^x$ ? Quelles sont ses variations ?
! $\mathrm e^x>0$ pour tout réel $x$. La fonction est strictement croissante sur $\mathbb R$.
? Donne la dérivée de $t\mapsto\mathrm e^{at}$.
! $a\,\mathrm e^{at}$
* Dérivée de $\mathrm e^{-3t}$ : $-3\,\mathrm e^{-3t}$.
? Résous $\mathrm e^{2x-6}=1$.
! $x=3$
* $1=\mathrm e^0$, donc $2x-6=0$.
? Résous $\mathrm e^{1-2x}<1$.
! $x>\frac12$
* $1-2x<0$
? Dérive $f(x)=(3-x)\,\mathrm e^x$.
! $f'(x)=(2-x)\,\mathrm e^x$
* $-\mathrm e^x+(3-x)\,\mathrm e^x$. Son signe est celui de $2-x$.
? Quelle est la nature de la suite $\mathrm e^{na}$ ?
! Géométrique, de raison $\mathrm e^a$ et de premier terme 1.

# Géométrie repérée et applications du produit scalaire | geometrie
? Énonce la formule d'Al-Kashi pour calculer $a=BC$.
! $a^2=b^2+c^2-2bc\cos\widehat A$
@ geo P A 0,0 l ; P B 5,0 r ; P C 1.8,3 t ; G ABC ; A B A C ; L A B c ; L B C a ; L C A b
? Que devient la formule d'Al-Kashi si $\widehat A=90°$ ?
! Le théorème de Pythagore, car $\cos90°=0$.
? Donne un vecteur normal à la droite $ax+by+c=0$.
! $\begin{pmatrix}a\\b\end{pmatrix}$
? La droite $(d)$ passe par $A(1\,;\,2)$ et $\vec n\begin{pmatrix}3\\-1\end{pmatrix}$ lui est normal. Donne son équation.
! $3x-y-1=0$
* $3x-y+c=0$ et $3\times1-2+c=0$ donnent $c=-1$.
? Donne l'équation du cercle de centre $\Omega(x_0\,;\,y_0)$ et de rayon $R$.
! $(x-x_0)^2+(y-y_0)^2=R^2$
? Donne le centre et le rayon du cercle $(x-2)^2+(y+3)^2=16$.
! Centre $(2\,;\,-3)$, rayon 4.
* Attention aux signes, et le rayon est $\sqrt{16}$.
? Quel est l'ensemble des points M tels que $\overrightarrow{MA}\cdot\overrightarrow{MB}=0$ ?
! Le cercle de diamètre $[AB]$.
? Développe $\|\vec u+\vec v\|^2$.
! $\|\vec u\|^2+2\,\vec u\cdot\vec v+\|\vec v\|^2$
`);
