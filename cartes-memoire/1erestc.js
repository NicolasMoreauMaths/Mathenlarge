MelCartes.ajoute('1erestc', String.raw`
# Fonctions affines et linéaires | fonctions
? Lis $f(x)$ sur le graphique.
@ axes -2 5 -3 4 ; f 1.5*x-2 -0.6 3.9 ; esc 0 -2 2 3
! $f(x)=\frac32x-2$
* J'avance de 2, je monte de 3.
? Quel est le signe de $2x-6$ quand $x$ est plus grand que 3 ?
! Positif : $2x-6$ s'annule en 3, et $a=2$ est positif.
? $f(2)=1$ et $f(6)=9$, avec $f$ affine. Combien vaut $a$ ?
! 2
* On avance de 4, on monte de 8.
? Laquelle est linéaire : $x\mapsto 4x$ ou $x\mapsto 4x-1$ ?
! $x\mapsto 4x$ : sa droite passe par l'origine.
? Où est l'erreur : « $f(x)=8-x$ est croissante, car 8 est positif » ?
! On regarde le nombre devant $x$ : $a=-1$, donc $f$ est décroissante.
? Un abonnement coûte 20 €, puis 5 € par séance. Écris le prix pour $x$ séances.
! $f(x)=5x+20$
? $a=\frac23$. Tu pars d'un point de la droite et tu avances de 3. De combien montes-tu ?
! De 2.

# Suites arithmétiques | fonctions
? 7 ; 10 ; 13 ; 16 : quelle est la raison ? Quel est le terme suivant ?
! $r=3$, et le terme suivant est 19.
? Une citerne perd 40 L par jour. Quelle est la raison de la suite ?
! $r=-40$ : la suite est décroissante.
? $u_0=5$ et $r=3$. Calcule $u_{10}$.
! 35
* $5+10\times3$
? Combien d'étapes y a-t-il entre $u_3$ et $u_7$ ?
! 4 : on ajoute 4 fois la raison.
* Si $u_3=10$ et $u_7=22$, alors $r=12\div4=3$.
? Ces points peuvent-ils représenter une suite arithmétique ?
@ axes -1 6 -1 7 ; pt _ 0 1 ; pt _ 1 2 ; pt _ 2 3 ; pt _ 3 4 ; pt _ 4 5 ; pt _ 5 6
! Oui : ils sont alignés. Ici, $u_0=1$ et $r=1$.
? $u_n=4$. Lequel vaut 5 à coup sûr : $u_{n+1}$ ou $u_n+1$ ?
! $u_n+1$
* $u_{n+1}$ est le terme suivant : il dépend de la suite.
? $u_n=50+4n$. Donne le premier terme $u_0$ et la raison.
! $u_0=50$ et $r=4$.
? Tu trouves $n\geqslant12{,}5$, et $n$ est un nombre d'années. Quel est le premier rang qui convient ?
! 13 : $n$ est un entier.

# Statistiques | donnees
? Taille, couleur des yeux, durée de trajet : quel caractère est qualitatif ?
! La couleur des yeux : c'est une catégorie, pas un nombre.
? Quelle fréquence calcules-tu avec $\frac{40}{160}$ ?
@ tab Clients | Thé | Café | Total // Matin | 40 | 120 | 160 // Soir | 60 | 40 | 100
! La fréquence du thé parmi les clients du matin : 25 %.
* On divise par le total de la ligne « Matin », pas par le total général.
? Une droite d'ajustement est faite avec des mesures de 2010 à 2020. Prévoir 2050 : interpoler ou extrapoler ?
! Extrapoler : on sort des valeurs observées, c'est risqué.
? Quand on vend plus de glaces, il y a plus de coups de soleil. Les glaces en sont-elles la cause ?
! Non : une troisième grandeur, le beau temps, agit sur les deux.
? Donne le point moyen de (1 ; 4), (2 ; 6) et (3 ; 8).
! $G(2\,;\,6)$
* La moyenne des $x$ est 2, la moyenne des $y$ est 6.
? Le nuage a pour point moyen $G(5\,;\,12)$. La droite $y=2x+3$ peut-elle être sa droite d'ajustement affine ?
! Non : elle devrait passer par G, et $2\times5+3=13$.
? Quel nuage appelle un ajustement affine : des points presque alignés, ou des points en forme de U ?
! Des points presque alignés.

# Second degré | fonctions
? Lis les racines et le signe de $a$.
@ axes -2 5 -3 5 ; f -1*(x+1)*(x-3) -1.5 3.5
! Racines : $-1$ et 3.
$a<0$ : la parabole est tournée vers le bas.
? $f(x)=2(x-1)(x-5)$. Donne les racines et l'abscisse du sommet.
! Racines : 1 et 5. Sommet en $x=3$, au milieu.
? $f(x)=3(x-2)(x-7)$. Quel est le signe de $f(4)$ ?
! Négatif : 4 est entre les racines, et $a=3$ est positif.
? Où est l'erreur : les racines de $(x+2)(x-6)$ sont 2 et $-6$ ?
! Les signes sont inversés : $x+2=0$ donne $-2$, et $x-6=0$ donne 6.
? Combien de racines a cette fonction ?
@ axes -1 5 -1 5 ; f (x-2)*(x-2) -0.2 4.2
! Une seule, 2 : c'est une racine double.
* $f(x)=(x-2)^2$
? $f(x)=(x-4)^2+1$. Quel est le sommet de la parabole ?
! $S(4\,;\,1)$
? Laquelle est du second degré : $5x-2$ ; $x^2+1$ ; $\frac1x$ ?
! $x^2+1$
? $f(x)=-x^2+9$. $f$ a-t-elle un maximum ou un minimum ? Combien vaut-il ?
! Un maximum, 9, atteint en 0.

# Fonction exponentielle | fonctions
? Quelle courbe représente $x\mapsto 2^x$ ?
@ axes -3 3 -1 6 ; f Math.pow(2,x) -3 2.5 ; f Math.pow(0.5,x) -2.5 3 vert ; T 1.5 5 A ; T -1.5 5 B
! La courbe A : la base 2 est plus grande que 1, la fonction est croissante.
* B représente $0{,}5^x$.
? $2^x$ peut-il être négatif ?
! Non : $a^x$ est strictement positif, même quand $x$ est négatif. $2^{-1}=\frac12$.
? Écris avec une seule puissance : $3^x\times3^2$.
! $3^{x+2}$
? Combien vaut $9^{\frac12}$ ?
! 3, car $9^{\frac12}=\sqrt9$.
? $f(x)=0{,}7^x$ est-elle croissante ou décroissante ?
! Décroissante : $0<0{,}7<1$.
? Une population double en 10 ans. Quelle équation donne le coefficient multiplicateur annuel $CM$ ?
! $CM^{10}=2$, donc $CM=2^{\frac1{10}}$.
? Où est l'erreur : « $x^2$ et $2^x$, c'est pareil » ?
! Pour $x=3$ : $3^2=9$, mais $2^3=8$. Dans $2^x$, c'est l'exposant qui varie.
? Par quel point passent toutes les courbes de $x\mapsto a^x$ ?
! Par $(0\,;\,1)$, car $a^0=1$.

# Suites géométriques | fonctions
? 2 ; 6 ; 18 ; 54 : quelle est la nature de la suite ? Sa raison ?
! Géométrique, de raison 3.
? Un capital augmente de 3 % par an. Quelle est la raison ?
! $q=1{,}03$
? $u_0=5$ et $q=2$. Calcule $u_4$.
! 80
* $5\times2^4=5\times16$
? Où est l'erreur : « une baisse de 15 % par an, donc $q=0{,}15$ » ?
! Il reste 85 % chaque année : $q=0{,}85$.
? $u_2=12$ et $u_3=36$. Combien vaut $q$ ?
! 3
* On divise : $\frac{36}{12}$.
? $u_0=100$ et $q=0{,}5$. La suite est-elle croissante ou décroissante ?
! Décroissante : on prend la moitié à chaque étape.
? 1 000 € placés : +50 € chaque année, ou +5 % chaque année. Lequel est géométrique ?
! +5 % chaque année : on multiplie toujours par 1,05.

# Probabilités | donnees
? Calcule $P(B)$.
@ arbre A 0,5 0,4 0,6 ; Ā 0,5 0,2 0,8
! $0{,}2+0{,}1=0{,}3$
* On multiplie le long de chaque chemin, puis on additionne les deux chemins.
? $P(A)=0{,}5$, $P(B)=0{,}6$ et $P(A\cap B)=0{,}3$. A et B sont-ils indépendants ?
! Oui : $0{,}5\times0{,}6=0{,}3$.
? Quelles probabilités manquent ?
@ arbre A 0,3 0,5 0,5 ; Ā ? 0,2 ?
! $0{,}7$ au départ, puis $0{,}8$.
* La somme des branches qui partent d'un même nœud est égale à 1.
? Lancer un dé et regarder « six » ou « pas six » : est-ce une épreuve de Bernoulli ?
! Oui : il y a deux issues, le succès avec $p=\frac16$ et l'échec avec $\frac56$.
? « Il est joueur de basket » et « il est grand ». Quelle probabilité est la plus forte : grand sachant basketteur, ou basketteur sachant grand ?
! Grand sachant basketteur. Parmi les grands, beaucoup ne jouent pas au basket.
* On ne divise pas par la même probabilité : il ne faut pas confondre $P_A(B)$ et $P_B(A)$.
? $P(A\cap B)=0{,}1$ et $P(A)=0{,}4$. Calcule $P_A(B)$.
! $0{,}25$
* $\frac{0{,}1}{0{,}4}=\frac14$
? On tire une carte. « Rouge » et « pique » : indépendants ou incompatibles ?
! Incompatibles : une carte ne peut pas être rouge et pique à la fois.
`);
