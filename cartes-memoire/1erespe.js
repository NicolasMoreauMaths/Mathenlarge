MelCartes.ajoute('1erespe', String.raw`
# Second degré : racines et signe | fonctions
? $x^2-7x+10$ a pour racine évidente 2. Trouve l'autre.
! 5
* Produit des racines : $\frac{c}{a}=10$, et $10\div2=5$.
? $f(x)=-2(x+1)(x-3)$. Sur quel intervalle $f(x)>0$ ?
! $]-1\,;\,3[$
* $a=-2$ est négatif : $f$ est positive entre les racines.
? Lis les racines et le signe de $a$.
@ axes -2 5 -3 5 ; f -1*(x+1)*(x-3) -1.5 3.5
! Racines : $-1$ et 3.
$a<0$ : la parabole est tournée vers le bas.
? Où est l'erreur : $x^2=4x$, donc $x=4$ ?
! On a divisé par $x$, qui peut être nul. $x(x-4)=0$ donne $x=0$ ou $x=4$.
? Trouve deux nombres de somme 8 et de produit 15.
! 3 et 5
* Ce sont les racines de $x^2-8x+15$.
? Factorise $x^2-6x+9$ sans calcul.
! $(x-3)^2$ : c'est une identité remarquable. 3 est la seule racine.
? $x^2-5x+4$ : quelle est la racine évidente ?
! 1, car $1-5+4=0$. L'autre est 4.
? $a$ et $c$ sont de signes contraires dans $ax^2+bx+c$. Que sais-tu des racines, sans calcul ?
! Il y en a deux, de signes contraires : leur produit $\frac ca$ est négatif.

# Second degré : forme canonique et discriminant | fonctions
? Complète : $x^2+6x=(\dots)^2-\dots$
! $(x+3)^2-9$
? $f(x)=2(x-1)^2+5$. Quel est le minimum de $f$ ? Où est-il atteint ?
! 5, atteint en $x=1$.
? Que sais-tu de $\Delta$ et de $a$ sur ce graphique ?
@ axes -2 5 -1 5 ; f 0.7*(x-1.5)*(x-1.5)+1 -1 4
! $\Delta<0$ : la courbe ne coupe pas l'axe des abscisses.
$a>0$ : la parabole est tournée vers le haut.
? $x^2+x+3$ : quel est son discriminant ? Combien de racines ?
! $\Delta=1-12=-11$ : aucune racine réelle.
? Quelle forme choisis-tu pour lire $f(0)$ : développée, factorisée ou canonique ?
! La forme développée : $f(0)=c$.
? $\Delta<0$ et $a=-3$. Quel est le signe du trinôme ?
! Négatif pour tout réel $x$ : il garde le signe de $a$.
? $f(x)=x^2-8x+3$. Quelle est l'abscisse du sommet ?
! 4
* $-\frac{b}{2a}=\frac82$
? Où est l'erreur : pour $x^2-5x+2$, $\Delta=-5^2-8$ ?
! $b=-5$, et $b^2=(-5)^2=25$ : $\Delta=25-8=17$.

# Suites : comment les fabriquer | fonctions
? $u_0=2$ et $u_{n+1}=3u_n-1$. Calcule $u_1$, puis $u_2$.
! $u_1=5$ et $u_2=14$
? $u_n=n^2$. Combien vaut $u_{n+1}$ : $n^2+1$ ou $(n+1)^2$ ?
! $(n+1)^2$ : on remplace $n$ par $n+1$.
* $n^2+1$, c'est $u_n+1$.
? Tu veux $u_{50}$ d'un seul calcul. Quelle définition préfères-tu : $u_n=3n+2$ ou $u_{n+1}=u_n+3$ ?
! $u_n=3n+2$, la forme explicite. Avec la récurrence, il faut passer par tous les termes.
? $u_{n+1}-u_n=-4$ pour tout $n$. La suite est-elle croissante ou décroissante ?
! Décroissante : on enlève 4 à chaque étape.
? Que renvoie [[L[0]]] ?
@ code L = [8, 3, 5]|L.append(1)
! 8 : le premier élément porte le numéro 0.
* Après [[append]], la liste contient 8, 3, 5 et 1.
? Les termes d'une suite sont 1 ; 4 ; 9 ; 16 ; 5 ; … Est-elle croissante ?
! Non : 5 vient après 16. Un seul contre-exemple suffit.
? Donne $u_n$ en fonction de $n$ pour 5 ; 10 ; 15 ; 20 ; … avec $u_0=5$.
! $u_n=5(n+1)$
* Attention au départ : $5n$ donnerait $u_0=0$.
? La suite $u_n=\frac1{n+1}$ est-elle croissante ou décroissante ?
! Décroissante : le dénominateur augmente. 1 ; $\frac12$ ; $\frac13$ ; …

# Suites arithmétiques et géométriques | fonctions
? 3 ; 6 ; 12 ; 24 : arithmétique ou géométrique ? Quelle raison ?
! Géométrique, de raison 2.
? $u_1=10$ et $r=4$. Combien de fois ajoutes-tu 4 pour arriver à $u_{20}$ ?
! 19 fois, pas 20.
* $u_{20}=10+19\times4=86$
? Combien y a-t-il de termes de $u_3$ à $u_{10}$ ?
! 8
* $10-3+1$ : on compte aussi le premier.
? $u_0=5$ et $q=2$. Calcule $u_3$.
! 40
* $5\times2^3=5\times8$
? Une grandeur baisse de 10 % par an. Quelle est la raison de la suite ?
! $q=0{,}9$
* On multiplie par $1-0{,}10$.
? Vers quoi tend $0{,}8^n$ quand $n$ devient très grand ?
! Vers 0, car $0<0{,}8<1$.
? Calcule de tête $1+2+3+\dots+10$.
! 55
* $\frac{10\times11}{2}$
? $u_n=7-2n$. Nature de la suite ? Raison ?
! Arithmétique, de raison $-2$, avec $u_0=7$.
? Quelle boucle Python prends-tu pour chercher le premier rang où $u_n>1\,000$ ?
! Une boucle [[while]] : on répète tant que $u_n\leqslant1\,000$.

# Dérivation : nombre dérivé et tangente | fonctions
? Lis $f'(1)$ sur le graphique. T est la tangente au point A.
@ axes -2 5 -2 6 ; f 0.5*x*x+0.5 -2 3.2 ; f x -1.8 4.8 rouge ; pt A 1 1 br ; T 4 4.8 T
! $f'(1)=1$
* On avance de 1, on monte de 1 le long de la tangente.
? La tangente en 2 a pour équation $y=3x-1$. Combien valent $f'(2)$ et $f(2)$ ?
! $f'(2)=3$, la pente.
$f(2)=3\times2-1=5$, l'ordonnée du point de contact.
? Donne l'équation de la tangente au point d'abscisse $a$.
! $y=f'(a)(x-a)+f(a)$
? Le taux de variation de $f$ entre 3 et $3+h$ est $6+h$. Combien vaut $f'(3)$ ?
! 6 : on fait tendre $h$ vers 0.
? Quel est le signe de $f'(-1)$ ? Combien vaut $f'(1)$ ?
@ axes -2 4 -2 5 ; f (x-1)*(x-1)-1 -1.4 3.4 ; pt _ -1 3 ; pt _ 1 -1
! $f'(-1)<0$ : la courbe descend.
$f'(1)=0$ : la tangente est horizontale.
? Où est l'erreur : « $f'(2)=0$, donc $f(2)=0$ » ?
! $f'(2)=0$ dit que la tangente est horizontale en 2, pas que la courbe coupe l'axe.
? $f(1)=4$ et $f'(1)=2$. Estime $f(1{,}1)$.
! Environ 4,2
* $4+2\times0{,}1$ : on suit la tangente.

# Probabilités conditionnelles et indépendance | donnees
? Calcule $P(B)$.
@ arbre A 0,2 0,9 0,1 ; Ā 0,8 0,5 0,5
! $0{,}18+0{,}4=0{,}58$
* On multiplie le long de chaque chemin, on additionne les deux chemins.
? 3 malades sur 100 personnes, et 2 malades ont un test positif. « Positif sachant malade » : $\frac2{100}$ ou $\frac23$ ?
! $\frac23$ : on regarde seulement parmi les malades.
? $P(A)=0{,}5$, $P(B)=0{,}4$ et $P(A\cap B)=0{,}2$. A et B sont-ils indépendants ?
! Oui : $0{,}5\times0{,}4=0{,}2$.
? On lance 3 fois un dé. Quel est le plus court chemin pour « au moins un six » ?
! Passer par le contraire, « aucun six » : $1-\left(\frac56\right)^3$.
? Que se passe-t-il dans cet arbre : A change-t-il la probabilité de B ?
@ arbre A 0,3 0,6 0,4 ; Ā 0,7 0,6 0,4
! Non : $P_A(B)=P_{\overline A}(B)=0{,}6$. A et B sont indépendants.
? $P(A)=0{,}5$ et $P(A\cap B)=0{,}1$. Calcule $P_A(B)$.
! $0{,}2$
* $\frac{0{,}1}{0{,}5}$
? Vrai ou faux : deux évènements incompatibles, de probabilités non nulles, sont indépendants ?
! Faux : si A se réalise, B devient impossible. A change donc la probabilité de B.
? Quelle probabilité lis-tu à la place du nombre 0,9 ?
@ arbre A 0,2 0,9 0,1 ; Ā 0,8 0,4 0,6
! $P_A(B)$ : la probabilité de B sachant A.

# Préparer l'épreuve anticipée | methode
? Calcule de tête 15 % de 80.
! 12
* 10 % : 8. 5 % : 4. Total : 12.
? Un prix baisse de 20 %, puis augmente de 20 %. Quel est le taux global ?
! −4 %
* $0{,}8\times1{,}2=0{,}96$
? $\frac{1}{4}$ de $\frac{2}{3}$ : calcule de tête.
! $\frac{1}{6}$
* $\frac{2}{12}$
? Tu n'as pas réussi la question 1, mais son résultat est donné. Que fais-tu à la question 2 ?
! Je l'utilise, en écrivant « d'après la question 1 ».
? Sans calculatrice, laisses-tu $\frac{\sqrt3}{2}$ ou cherches-tu une valeur approchée ?
! Je laisse $\frac{\sqrt3}{2}$ : c'est la valeur exacte.
? « Le trinôme est positif entre $-1$ et 3. » Que manque-t-il pour justifier ?
! Les racines, $-1$ et 3, et le signe de $a$.
? Une voiture fait 45 km en 30 min. Quelle est sa vitesse moyenne ?
! 90 km/h
* En 1 h, deux fois plus de temps, elle fait deux fois plus de kilomètres.
? $1\,\text{m}^3$ : combien de litres ?
! 1 000 L

# Fonctions dérivées | fonctions
? Dérive $f(x)=x^3-4x^2+5x-7$.
! $f'(x)=3x^2-8x+5$
? Donne les dérivées de $\frac1x$ et de $\sqrt x$.
! $-\frac{1}{x^2}$ et $\frac{1}{2\sqrt x}$
? Où est l'erreur : la dérivée de $x^2\times\mathrm e^x$ est $2x\times\mathrm e^x$ ?
! La dérivée de $uv$ est $u'v+uv'$ : on obtient $2x\,\mathrm e^x+x^2\,\mathrm e^x$.
? Dérive $x^5$.
! $5x^4$
? $f(x)=x^2$. Pour trouver $f'(3)$, dérives-tu d'abord, ou remplaces-tu $x$ par 3 d'abord ?
! On dérive d'abord : $f'(x)=2x$, puis $f'(3)=6$.
* En remplaçant d'abord, on aurait un nombre, de dérivée 0.
? Dans $\frac{2x+1}{x-3}$, qui est $u$, qui est $v$ ? Donne $u'$ et $v'$.
! $u=2x+1$, $u'=2$
$v=x-3$, $v'=1$
? Donne la dérivée de $\frac uv$.
! $\frac{u'v-uv'}{v^2}$
? $f(x)=7$ et $g(x)=7x$. Donne les deux dérivées.
! $f'(x)=0$ et $g'(x)=7$
? Dérive $f(x)=\frac{1}{3x+1}$.
! $f'(x)=-\frac{3}{(3x+1)^2}$
* La dérivée de $\frac1v$ est $-\frac{v'}{v^2}$.

# Variations, extremums et optimisation | fonctions
? Où $f'$ s'annule-t-elle ? Quel est son signe entre ces deux valeurs ?
@ axes -3 3 -3 3 ; f x*x*x-3*x -2.1 2.1
! En $-1$ et en 1. Entre les deux, $f'$ est négative : la courbe descend.
? $f'(x)=2x-6$. Sur quel intervalle $f$ est-elle croissante ?
! Sur $[3\,;\,+\infty[$, là où $f'$ est positive.
? $f'(0)=0$ pour $f(x)=x^3$. Y a-t-il un extremum en 0 ?
@ axes -3 3 -3 3 ; f x*x*x -1.45 1.45
! Non : $f'$ ne change pas de signe, la courbe monte avant et après 0.
? $f(x)=x^2+4$ est-elle paire, impaire ou ni l'un ni l'autre ?
! Paire : $f(-x)=f(x)$.
? Cette courbe est celle de $f'$. Sur quel intervalle $f$ est-elle décroissante ?
@ axes -2 5 -3 4 ; f 0.7*(x-0)*(x-3) -0.9 3.9
! Sur $[0\,;\,3]$, là où $f'$ est négative.
* On regarde le signe de $f'$, pas ses variations.
? $f'$ est positive, puis nulle en 2, puis négative. Que se passe-t-il en 2 ?
! $f$ a un maximum local en 2 : elle monte, puis elle descend.
? Un rectangle a un périmètre de 20 cm et une largeur $x$. Exprime son aire en fonction de $x$.
! $x(10-x)$
* Largeur et longueur font 10 cm à elles deux.

# Variables aléatoires | donnees
? Quelle probabilité manque-t-il ?
@ tab $x$ | 0 | 1 | 5 // P(X_=_x) | 0,5 | 0,3 | ?
! $0{,}2$
* La somme des probabilités est égale à 1.
? Traduis « au moins 3 » avec $X$.
! $X\geqslant3$
* « Au plus 3 » se traduit par $X\leqslant3$.
? On gagne 10 € avec la probabilité 0,1, sinon 0 €. La partie coûte 2 €. Le jeu est-il favorable au joueur ?
! Non : il gagne 1 € en moyenne et il paie 2 €. L'espérance du gain est $-1$ €.
? $E(X)=5$. Combien vaut $E(2X+3)$ ?
! 13
* $2\times5+3$
? $E(X)=0$. Le jeu est-il équitable ?
! Oui : en moyenne, on ne gagne rien et on ne perd rien.
? X vaut 9 ou 11, Y vaut 0 ou 20, une chance sur deux à chaque fois. Même espérance ? Même écart-type ?
! Même espérance, 10. L'écart-type de Y est plus grand : ses valeurs sont plus dispersées.
? $V(X)=9$. Combien vaut $\sigma(X)$ ?
! 3, car $\sigma(X)=\sqrt{V(X)}$.
? Un dé équilibré : X est le numéro obtenu. L'espérance est-elle 3, 3,5 ou 6 ?
! 3,5
* C'est la moyenne de 1, 2, 3, 4, 5 et 6. L'espérance n'est pas forcément une valeur de X.

# Modéliser une évolution | fonctions
? Un forfait augmente de 2 € chaque année. Suite arithmétique ou géométrique ?
! Arithmétique : on ajoute toujours la même quantité.
? Une population augmente de 2 % chaque année. Suite arithmétique ou géométrique ?
! Géométrique, de raison 1,02 : on multiplie toujours par le même nombre.
? $f(t)=80\,\mathrm e^{-0{,}2t}$. Quelle est la valeur au départ ? La grandeur augmente-t-elle ?
! 80 au départ. Elle diminue, car $-0{,}2<0$.
? Un café refroidit en continu. Prends-tu une suite ou une fonction ?
! Une fonction : le temps est continu, on peut choisir n'importe quel instant.
? $f(t)=C\,\mathrm e^{0{,}3t}$. Vrai ou faux : la hausse est de 30 % par unité de temps ?
! Faux : on multiplie par $\mathrm e^{0{,}3}\approx1{,}35$, soit +35 %.
? Quelle courbe correspond à une évolution exponentielle ?
@ axes -1 6 -1 6 ; f 0.8*x+1 0 5.8 ; f Math.exp(0.35*x) 0 5.1 rouge ; T 2.6 4 A ; T 5.3 4.5 B
! La courbe B : elle monte de plus en plus vite. A est une évolution affine.
? Un modèle prévoit qu'un enfant grandit de 6 cm par an. Est-il valable jusqu'à 40 ans ?
! Non : il reste réaliste seulement pendant l'enfance. C'est son domaine de validité.

# Trigonométrie : cercle et radian | geometrie
? Convertis 60° en radians.
! $\frac\pi3$
* 180° correspond à $\pi$, et 60° est 3 fois plus petit.
? M est le point du cercle trigonométrique associé à $x$. Quelle est son abscisse ? Son ordonnée ?
@ cercle 50 M
! $\cos x$ en abscisse, $\sin x$ en ordonnée.
? Lis le signe de $\cos$ et de $\sin$ pour ce point.
@ cercle 130 N
! $\cos$ est négatif, le point est à gauche.
$\sin$ est positif, le point est en haut.
? Donne $\cos\frac\pi3$ et $\sin\frac\pi3$.
@ cercle 60 π/3
! $\cos\frac\pi3=\frac12$ et $\sin\frac\pi3=\frac{\sqrt3}{2}$
? $\sin x=0{,}2$. Combien vaut $\sin(-x)$ ?
! $-0{,}2$ : les deux points sont symétriques par rapport à l'axe des abscisses.
? Combien valent $\cos\pi$ et $\sin\pi$ ?
! $-1$ et 0 : le point est tout à gauche du cercle.
? Existe-t-il un réel $x$ tel que $\cos x=1{,}2$ ?
! Non : $\cos x$ est toujours compris entre $-1$ et 1.
? $\frac{\pi}{2}$ et $\frac{5\pi}{2}$ repèrent-ils le même point du cercle ?
! Oui : l'écart est $2\pi$, un tour complet.
? Un arc a un angle de 2 radians, sur un cercle de rayon 3 cm. Quelle est sa longueur ?
! 6 cm
* $R\times\alpha=3\times2$ : c'est tout l'intérêt du radian.

# Produit scalaire : quatre façons de le calculer | geometrie
? H est le projeté orthogonal de C sur $(AB)$. AB = 6 et AH = 4. Combien vaut $\overrightarrow{AB}\cdot\overrightarrow{AC}$ ?
@ geo P A 0,0 l ; P B 6,0 r ; P C 4,2.8 t ; P H 4,0 b ; V A B ; V A C ; S C H rouge ; R B H C
! $6\times4=24$
* $\overrightarrow{AB}$ et $\overrightarrow{AH}$ ont le même sens : le résultat est positif.
? $\vec u\begin{pmatrix}2\\3\end{pmatrix}$ et $\vec v\begin{pmatrix}4\\1\end{pmatrix}$. Calcule $\vec u\cdot\vec v$.
! 11
* $2\times4+3\times1$
? $\vec u\begin{pmatrix}3\\-2\end{pmatrix}$ et $\vec v\begin{pmatrix}4\\6\end{pmatrix}$ sont-ils orthogonaux ?
! Oui : $12-12=0$.
? Quel est le signe de $\overrightarrow{AB}\cdot\overrightarrow{AC}$ ?
@ geo P A 0,0 b ; P B 4,0 r ; P C -2.4,2.4 l ; V A B ; V A C ; A B A C
! Négatif : l'angle est obtus.
? ABCD est un carré de côté 5. Combien vaut $\overrightarrow{AB}\cdot\overrightarrow{AD}$ ?
@ geo P A 0,0 l ; P B 3,0 r ; P C 3,3 r ; P D 0,3 l ; G ABCD ; V A B ; V A D
! 0 : les deux vecteurs sont orthogonaux.
? Tu connais AB, AC et l'angle $\widehat{BAC}$. Quelle formule choisis-tu pour $\overrightarrow{AB}\cdot\overrightarrow{AC}$ ?
! Celle avec le cosinus : $AB\times AC\times\cos(\widehat{BAC})$.
? Donne un vecteur orthogonal à $\begin{pmatrix}2\\5\end{pmatrix}$.
! $\begin{pmatrix}-5\\2\end{pmatrix}$
* On échange les coordonnées et on change un signe : $-10+10=0$.
? $\|\vec u\|=3$. Combien vaut $\vec u\cdot\vec u$ ?
! 9
* C'est le carré de la norme.

# Fonction exponentielle | fonctions
? Résous $\mathrm e^{2x-6}=1$.
! $x=3$
* $1=\mathrm e^0$, donc $2x-6=0$.
? Écris avec une seule exponentielle : $\mathrm e^3\times\mathrm e^x$, puis $\frac{\mathrm e^5}{\mathrm e^2}$.
! $\mathrm e^{3+x}$ et $\mathrm e^3$
? Vrai ou faux : $\mathrm e^{-2}$ est négatif ?
! Faux : $\mathrm e^{-2}=\frac1{\mathrm e^2}$. Une exponentielle est toujours strictement positive.
? Dérive $t\mapsto\mathrm e^{-3t}$.
! $-3\,\mathrm e^{-3t}$
? Quelle courbe est celle de $\mathrm e^x$ ?
@ axes -3 3 -1 6 ; f Math.exp(x) -3 1.8 ; f Math.exp(-x) -1.8 3 vert ; T 2.2 5 A ; T -2.2 5 B
! La courbe A : la fonction exponentielle est croissante.
* B représente $\mathrm e^{-x}$.
? $f'(x)=(2-x)\,\mathrm e^x$. De quoi dépend le signe de $f'(x)$ ?
! De $2-x$ seulement, car $\mathrm e^x>0$.
? Où est l'erreur : $\mathrm e^2+\mathrm e^3=\mathrm e^5$ ?
! C'est le produit qui additionne les exposants : $\mathrm e^2\times\mathrm e^3=\mathrm e^5$.
? $\mathrm e^a<\mathrm e^b$. Que sais-tu de $a$ et $b$ ?
! $a<b$ : la fonction exponentielle est strictement croissante.

# Géométrie repérée et applications du produit scalaire | geometrie
? Donne le centre et le rayon du cercle $(x-2)^2+(y+3)^2=16$.
! Centre $(2\,;\,-3)$, rayon 4.
* Attention aux signes, et le rayon est $\sqrt{16}$.
? Donne un vecteur normal à la droite $3x-5y+1=0$.
! $\begin{pmatrix}3\\-5\end{pmatrix}$
? Pythagore ou Al-Kashi : quelle formule prends-tu pour calculer $a$ ?
@ geo P A 0,0 l ; P B 5,0 r ; P C 1.8,3 t ; G ABC ; A B A C 59° ; L A B 7 ; L B C a ; L C A 5
! Al-Kashi : le triangle n'est pas rectangle, et on connaît deux côtés et l'angle entre eux.
? $\overrightarrow{MA}\cdot\overrightarrow{MB}=0$. Sur quelle figure se trouve M ?
@ geo P A -3,0 l ; P B 3,0 r ; P M 1.2,2.75 t ; Q 0,0 ; C q1 3 ; S A B ; S A M rouge ; S B M rouge ; R A M B
! Sur le cercle de diamètre $[AB]$ : l'angle en M est droit.
? Écris l'équation du cercle de centre $(0\,;\,0)$ et de rayon 5.
! $x^2+y^2=25$
? $2x+y-4=0$ et $x-2y+3=0$ : ces droites sont-elles perpendiculaires ?
! Oui : leurs vecteurs normaux sont orthogonaux, car $2\times1+1\times(-2)=0$.
? Où est l'erreur : $\|\vec u+\vec v\|^2=\|\vec u\|^2+\|\vec v\|^2$ ?
! Il manque $2\,\vec u\cdot\vec v$. L'égalité est vraie seulement si $\vec u$ et $\vec v$ sont orthogonaux.
? Le point $(3\,;\,4)$ est-il sur le cercle $x^2+y^2=25$ ?
! Oui : $9+16=25$.
`);
