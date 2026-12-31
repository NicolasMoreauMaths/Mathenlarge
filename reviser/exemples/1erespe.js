/* Ma fiche, 1re spécialité : des exemples à faire qui couvrent la leçon. Écriture expliquée en haut de reviser/guides.js. */
MelExemples(String.raw`
# 1erespe_ch1_lecon1.html
= Passer d'une forme à l'autre
Développe $f(x) = 3(x - 1)(x + 2)$. Lis ses racines. Comment vérifier avec $f(0)$ ?
? Que lis-tu tout de suite sur la forme factorisée ? Et sur la forme développée ?
> $f(x) = 3(x^2 + 2x - x - 2)$
$f(x) = 3x^2 + 3x - 6$
> Les racines sont 1 et −2.
> Forme factorisée : $f(0) = 3 \times (-1) \times 2 = -6$. C'est bien $c$.
= Retrouver la fonction
Une fonction du second degré a pour racines −1 et 4. Sa courbe passe par $A(0 ; -8)$. Trouve $f(x)$.
? Combien d'informations faut-il pour la trouver ? Pourquoi les racines ne suffisent-elles pas ?
> $f(x) = a(x + 1)(x - 4)$
> $f(0) = -8$ donne $a \times 1 \times (-4) = -8$, donc $a = 2$.
> $f(x) = 2(x + 1)(x - 4)$
= Le signe
Résous $x^2 > 5x$.
? Pourquoi n'a-t-on pas le droit de diviser par $x$ ?
> On met tout du même côté : $x^2 - 5x > 0$, soit $x(x - 5) > 0$.
> Les racines sont 0 et 5. $a = 1$ est positif : positif à l'extérieur des racines.
@signes -∞ 0 5 +∞ ; x^2-5x : + 0 - 0 +
> $S = \,]-\infty ; 0[ \,\cup\, ]5 ; +\infty[$
= Une racine évidente
Soit $g(x) = 2x^2 - 7x + 5$. Calcule $g(1)$, puis trouve l'autre racine et factorise.
? Quel est le lien entre $a$, $b$, $c$ et les deux racines ?
> $g(1) = 2 - 7 + 5 = 0$ : 1 est une racine.
> Le produit des racines est $\frac{c}{a} = \frac{5}{2}$, donc l'autre racine est $\frac{5}{2}$.
Vérification avec la somme : $1 + \frac{5}{2} = \frac{7}{2} = -\frac{b}{a}$.
> $g(x) = 2(x - 1)\left(x - \frac{5}{2}\right)$

# 1erespe_ch2_lecon1.html
= Lire les notations
|$n$|0|1|2|3|4||$u_n$|5|8|7|3|3
Combien vaut $u_2$ ? Pour $n = 2$, combien vaut $u_{n+1}$ ? Et $u_n + 1$ ? Pour quels rangs a-t-on $u_n = 3$ ?
? Le petit nombre en bas, c'est un rang ou une valeur ?
> $u_2 = 7$
> $u_{n+1} = u_3 = 3$ : c'est le terme suivant. $u_n + 1 = 7 + 1 = 8$ : on ajoute 1 à la valeur.
> $u_n = 3$ pour $n = 3$ et $n = 4$.
= Une formule directe
Soit $u_n = 3n^2 - 2$. Calcule $u_0$ et $u_5$. Le nombre 145 est-il un terme de la suite ? Et 60 ?
? Que doit être $n$ pour que la réponse soit « oui » ?
> $u_0 = -2$ et $u_5 = 3 \times 25 - 2 = 73$.
> $3n^2 - 2 = 145$ donne $n^2 = 49$, donc $n = 7$ : oui, $u_7 = 145$.
> $3n^2 - 2 = 60$ donne $n^2 = \frac{62}{3}$. Ce n'est pas le carré d'un entier : non.
= De proche en proche
$u_0 = 2$ et, pour tout entier naturel $n$, $u_{n+1} = 3u_n - 1$. Calcule $u_1$, $u_2$ et $u_3$.
? Peux-tu calculer $u_{50}$ directement ? Pourquoi ?
> $u_1 = 3 \times 2 - 1 = 5$
> $u_2 = 3 \times 5 - 1 = 14$
> $u_3 = 3 \times 14 - 1 = 41$. Pour $u_{50}$, il faudrait tous les termes d'avant.
= Une situation
Un club a 200 membres. Chaque année, 10 % des membres partent et 30 nouveaux arrivent. Écris $u_0$ et $u_{n+1}$, puis calcule $u_2$.
? Quelle phrase de l'énoncé devient une multiplication ?
> Perdre 10 %, c'est multiplier par 0,9.
> $u_0 = 200$ et $u_{n+1} = 0,9u_n + 30$
> $u_1 = 180 + 30 = 210$ et $u_2 = 189 + 30 = 219$.

# 1erespe_ch2_lecon2.html
= Un motif qui grandit
Une frise a 6 carreaux à l'étape 1, puis 4 carreaux de plus à chaque étape. Écris la relation entre $u_{n+1}$ et $u_n$, puis $u_n$ directement.
? Pourquoi écrit-on $n - 1$ et pas $n$ ?
> $u_1 = 6$ et $u_{n+1} = u_n + 4$.
> Pour aller de l'étape 1 à l'étape $n$, on ajoute 4 exactement $n - 1$ fois.
> $u_n = 6 + 4(n - 1) = 4n + 2$. Vérification : $u_1 = 6$ et $u_2 = 10$.
= Croissante ou décroissante ?
Soit $u_n = n^2 + 5n$ pour $n \geq 0$. Étudie le sens de variation de la suite.
? Quelle différence calcules-tu ? Que regardes-tu ensuite ?
> $u_{n+1} - u_n = (n + 1)^2 + 5(n + 1) - n^2 - 5n$
> $= n^2 + 2n + 1 + 5n + 5 - n^2 - 5n$
$= 2n + 6$
> $n \geq 0$, donc $2n + 6 > 0$ : $u_{n+1} > u_n$. La suite est croissante.
= Le piège des premiers termes
Soit $v_n = n^2 - 8n$. Calcule $v_0$, $v_1$, $v_2$, puis $v_4$ et $v_5$. La suite est-elle décroissante ?
? À quoi servent les premiers termes, alors ? À quoi ne servent-ils pas ?
> $v_0 = 0$, $v_1 = -7$ et $v_2 = -12$ : on dirait qu'elle est décroissante.
> $v_4 = -16$ et $v_5 = -15$ : elle remonte !
> Elle n'est ni croissante, ni décroissante. Des exemples ne prouvent rien pour tous les rangs.
= Avec Python
Que contient la liste L à la fin ?
@ code u = 1|L = [u]|for i in range(3):|    u = 2 * u + 3|    L.append(u)|print(L)
? Que fait append, en quelques mots à toi ?
> u vaut 1, puis 2 × 1 + 3 = 5, puis 2 × 5 + 3 = 13, puis 2 × 13 + 3 = 29.
> append ajoute la nouvelle valeur au bout de la liste.
> L = [1, 5, 13, 29] : 4 termes, car le premier était déjà dans la liste.

# 1erespe_ch3_lecon1.html
= Compléter le carré
Écris $f(x) = x^2 + 8x + 3$ sous forme canonique.
? D'où vient le nombre que tu ajoutes puis que tu enlèves ?
> La moitié de 8 est 4 : $x^2 + 8x = (x + 4)^2 - 16$
> $f(x) = (x + 4)^2 - 16 + 3$
$f(x) = (x + 4)^2 - 13$
> $f$ a pour minimum −13, atteint pour $x = -4$.
= Quand a n'est pas 1
Écris $g(x) = 2x^2 - 8x + 1$ sous forme canonique. Donne le sommet de la parabole.
? Que mets-tu en facteur ? De quels termes seulement ?
> $g(x) = 2(x^2 - 4x) + 1$
> $g(x) = 2\left((x - 2)^2 - 4\right) + 1$
$g(x) = 2(x - 2)^2 - 7$
> Le sommet est $S(2 ; -7)$. Vérification : $g(2) = 8 - 16 + 1 = -7$.
= Le discriminant
Résous $2x^2 + 5x - 3 = 0$, puis $x^2 - 2x + 5 = 0$.
? Pourquoi $\Delta$ décide-t-il du nombre de solutions ?
> $\Delta = b^2 - 4ac = 5^2 - 4 \times 2 \times (-3) = 49$. $\Delta > 0$ : deux solutions.
> $x_1 = \frac{-5 - 7}{4} = -3$ et $x_2 = \frac{-5 + 7}{4} = \frac{1}{2}$
> $\Delta = (-2)^2 - 4 \times 1 \times 5 = -16$. $\Delta < 0$ : aucune solution réelle.
! $\Delta = b^2 - 4ac$ ; si $\Delta > 0$ : $x = \frac{-b \pm \sqrt{\Delta}}{2a}$
= Sans discriminant
Résous $5x^2 - 10x = 0$ ; $(x - 3)^2 = 16$ et $9x^2 - 6x + 1 = 0$ sans calculer $\Delta$.
? À quoi reconnais-tu qu'un chemin plus court existe ?
> $5x(x - 2) = 0$ : les solutions sont 0 et 2.
> $x - 3 = -4$ ou $x - 3 = 4$ : les solutions sont −1 et 7.
> $9x^2 - 6x + 1 = (3x - 1)^2$ : une seule solution, $\frac{1}{3}$.

# 1erespe_ch3_lecon2.html
= Signe avec deux racines
Résous $-x^2 + 2x + 8 \geq 0$.
? Dessine la parabole en tout petit. Est-elle tournée vers le haut ou vers le bas ?
> $\Delta = 2^2 - 4 \times (-1) \times 8 = 36$. Les racines sont $\frac{-2 - 6}{-2} = 4$ et $\frac{-2 + 6}{-2} = -2$.
> $a = -1$ est négatif : négatif à l'extérieur des racines, positif entre les racines.
@signes -∞ -2 4 +∞ ; -x^2+2x+8 : - 0 + 0 -
> $S = [-2 ; 4]$
= Signe sans racine
Résous $x^2 + 2x + 6 > 0$, puis $x^2 + 2x + 6 < 0$.
? Que peut-on dire quand la parabole ne touche jamais l'axe ?
> $\Delta = 4 - 24 = -20$ : aucune racine. $a = 1$ est positif : toujours positif.
> $x^2 + 2x + 6 > 0$ : $S = \mathbb{R}$.
> $x^2 + 2x + 6 < 0$ : $S = \varnothing$.
= Laquelle est au-dessus ?
On compare $f(x) = x^2 - 2x$ et la droite d'équation $y = x + 4$. Quand la courbe est-elle sous la droite ?
@ axes -2 5 -2 9 ; f x*x-2*x -1.9 3.95 ; f x+4 -2 4.9 rouge
? Pourquoi étudie-t-on une différence ?
> $f(x) - (x + 4) = x^2 - 3x - 4$
> $\Delta = 9 + 16 = 25$. Les racines sont −1 et 4. $a > 0$ : négatif entre les racines.
> La courbe est sous la droite pour $x \in \,]-1 ; 4[$.
= Avec un paramètre
Pour quelles valeurs de $m$ l'équation $x^2 - 6x + m = 0$ a-t-elle deux solutions ? Une seule ? Aucune ?
? Quelle lettre est l'inconnue de la question ?
> $\Delta = 36 - 4m$
> Deux solutions si $36 - 4m > 0$, soit $m < 9$.
> Une seule si $m = 9$. Aucune si $m > 9$.

# 1erespe_ch4_lecon1.html
= Une vitesse moyenne
Une bille roule de $d(t) = 2t^2$ mètres en $t$ secondes. Quelle est sa vitesse moyenne entre 1 s et 3 s ?
? Quel rapport avec la pente d'une droite ?
> $\frac{d(3) - d(1)}{3 - 1} = \frac{18 - 2}{2}$
> $= 8$. La vitesse moyenne est de 8 m/s.
= Un taux avec h
Soit $f(x) = x^2 + 1$. Calcule le taux de variation entre 4 et $4 + h$, avec $h \neq 0$.
? À quelle ligne peux-tu simplifier par $h$ ? Pourquoi pas avant ?
> $f(4 + h) = (4 + h)^2 + 1 = 17 + 8h + h^2$ et $f(4) = 17$.
> $\frac{f(4 + h) - f(4)}{h} = \frac{8h + h^2}{h}$
> $= \frac{h(8 + h)}{h} = 8 + h$
= Le nombre dérivé
Déduis-en $f'(4)$. Puis calcule $g'(2)$ avec $g(x) = x^2 - 3x$, en partant du taux.
? Que fait-on faire à $h$ ? Et avant, que doit-on avoir simplifié ?
> Quand $h$ se rapproche de 0, $8 + h$ se rapproche de 8. Donc $f'(4) = 8$.
> $g(2 + h) = 4 + 4h + h^2 - 6 - 3h = -2 + h + h^2$ et $g(2) = -2$.
> Le taux est $\frac{h + h^2}{h} = 1 + h$. Donc $g'(2) = 1$.
= Que veut dire f′ ?
$T(t)$ est la température d'un four, en °C, après $t$ minutes. On sait que $T(5) = 120$ et $T'(5) = 15$. Explique chaque nombre.
? Quelle est l'unité de chacun ?
> $T(5) = 120$ : après 5 minutes, il fait 120 °C dans le four.
> $T'(5) = 15$ : à cet instant, la température monte à la vitesse de 15 °C par minute.

# 1erespe_ch4_lecon2.html
= Lire sur un graphique
La droite rouge est la tangente à la courbe de $f$ au point d'abscisse 1. Lis $f(1)$ et $f'(1)$.
@ axes -1 5 -2 5 ; f 0.5*(x-3)*(x-3)-1 -0.3 5 ; f -2*x+3 -0.9 2.4 rouge ; pt A 1 1
? Lequel est une hauteur ? Lequel est une pente ?
> $f(1)$ est la hauteur du point : $f(1) = 1$.
> $f'(1)$ est la pente de la tangente. On avance de 1, on descend de 2 : $f'(1) = -2$.
= Tracer une tangente
On sait que $g(2) = 1$ et $g'(2) = \frac{3}{4}$. Dessine le point et la tangente.
? Que fais-tu avec le 3 ? Avec le 4 ?
> On place $B(2 ; 1)$.
> Depuis $B$, on avance de 4 et on monte de 3. On trace la droite.
@ axes -1 7 -2 5 ; f 0.75*x-0.5 -1 7 rouge ; esc 2 1 4 3 ; pt B 2 1
= Écrire son équation
Soit $h(x) = x^2$. On sait que $h'(3) = 6$. Écris l'équation de la tangente au point d'abscisse 3.
? Quels sont les trois nombres à trouver avant d'écrire ?
> $a = 3$, $h(3) = 9$ et $h'(3) = 6$.
> $y = 6(x - 3) + 9$
> $y = 6x - 9$. Vérification : pour $x = 3$, $18 - 9 = 9$.
! $y = f'(a)(x - a) + f(a)$
= Un calcul presque de tête
Avec cette tangente, donne une valeur approchée de $3,01^2$.
? Pourquoi est-ce que ça marche près de 3, et pas loin de 3 ?
> Près de 3, la courbe et sa tangente sont presque confondues.
> $3,01^2 \approx 6 \times 3,01 - 9 = 9,06$. La vraie valeur est 9,0601.

# 1erespe_ch5_lecon1.html
= Prouver
Soit $u_n = 5n - 2$ et $v_n = n^2 + 1$. Prouve que la première suite est arithmétique et que la deuxième ne l'est pas.
? Pourquoi faut-il une lettre dans un cas et des nombres dans l'autre ?
> $u_{n+1} - u_n = 5(n + 1) - 2 - (5n - 2) = 5$. C'est toujours 5 : elle est arithmétique, de raison 5.
> $v_0 = 1$, $v_1 = 2$ et $v_2 = 5$.
> $v_1 - v_0 = 1$ mais $v_2 - v_1 = 3$ : elle n'est pas arithmétique.
= Avec deux termes
$(a_n)$ est arithmétique avec $a_5 = 8$ et $a_{12} = 29$. Trouve $a_n$.
? As-tu besoin de $a_0$ pour écrire la formule ?
> 7 pas séparent les deux termes : $7r = 29 - 8 = 21$, donc $r = 3$.
> $a_n = a_5 + (n - 5) \times 3$
> $a_n = 8 + 3n - 15 = 3n - 7$. Vérification : $3 \times 12 - 7 = 29$.
= Géométrique
Soit $w_n = 3 \times 2^{n+1}$. Prouve qu'elle est géométrique. Donne $w_0$ et la raison. Est-elle croissante ?
? Quel mot cherches-tu à la fin : « ajoute » ou « multiplie » ?
> $w_{n+1} = 3 \times 2^{n+2} = 2 \times 3 \times 2^{n+1}$
> $w_{n+1} = 2w_n$ : elle est géométrique, de raison 2. $w_0 = 3 \times 2 = 6$.
> $w_0 > 0$ et $2 > 1$ : elle est croissante.
= Deux raisons possibles
$(g_n)$ est géométrique avec $g_1 = 5$ et $g_3 = 45$. Quelles sont les raisons possibles ?
? Quand y a-t-il deux réponses ?
> $g_3 = g_1 \times q^2$, donc $q^2 = 9$.
> $q = 3$ ou $q = -3$. Avec $-3$, les termes changent de signe à chaque fois : 5 ; −15 ; 45.
= Un pourcentage
Une machine de 8 000 € perd 25 % de sa valeur par an. Écris $u_n$. Quelle est sa valeur après 3 ans ?
? Quel nombre écris-tu à la place de « −25 % » ?
> $u_n = 8\,000 \times 0,75^n$
> $u_3 = 8\,000 \times 0,421\,875 = 3\,375$. Elle vaut 3 375 €.

# 1erespe_ch5_lecon2.html
= La somme des entiers
Calcule $1 + 2 + … + 60$, puis $21 + 22 + … + 60$.
? Explique avec un dessin ou une phrase pourquoi la formule marche.
> $\frac{60 \times 61}{2} = 1\,830$
> $21 + … + 60 = (1 + … + 60) - (1 + … + 20)$
> $= 1\,830 - \frac{20 \times 21}{2} = 1\,830 - 210 = 1\,620$
= Une suite arithmétique
$(u_n)$ est arithmétique avec $u_3 = 10$ et $u_{12} = 46$. Calcule $u_3 + u_4 + … + u_{12}$.
? Combien y a-t-il de termes : 9 ou 10 ? Comment en être sûr ?
> Nombre de termes : $12 - 3 + 1 = 10$.
> Somme = nombre de termes × moyenne du premier et du dernier : $10 \times \frac{10 + 46}{2}$
> $= 10 \times 28 = 280$
= Une suite géométrique
Calcule $1 + 3 + 3^2 + … + 3^6$, puis $5 + 5 \times 3 + … + 5 \times 3^6$.
? Pourquoi l'exposant du haut est-il plus grand de 1 ?
> $\frac{1 - 3^7}{1 - 3} = \frac{1 - 2\,187}{-2}$
> $= 1\,093$
> On met 5 en facteur : $5 \times 1\,093 = 5\,465$
! $1 + q + q^2 + … + q^n = \frac{1 - q^{n+1}}{1 - q}$ avec $q \neq 1$
= Loin, très loin
Vers quoi semblent aller $0,5^n$ ; $3 + 0,5^n$ ; $2^n$ et $(-1)^n$ quand $n$ devient très grand ?
? Quelle suite ne va nulle part ? Pourquoi ?
> $0,5^n$ se rapproche de 0, donc $3 + 0,5^n$ se rapproche de 3.
> $2^n$ devient aussi grand qu'on veut : elle tend vers $+\infty$.
> $(-1)^n$ vaut 1, puis −1, puis 1… Elle n'a pas de limite.
= Un seuil avec Python
Que cherche ce programme ? Qu'affiche-t-il ?
@ code n = 0|u = 100|while u < 150:|    u = u * 1.2|    n = n + 1|print(n)
? Que faut-il écrire après while : la condition pour continuer ou pour s'arrêter ?
> Le premier rang où la suite atteint 150 : on continue **tant que** u < 150.
> u vaut 100, puis 120, puis 144, puis 172,8.
> Il affiche 3.

# 1erespe_ch6_lecon1.html
= Traduire l'énoncé
Dans un cinéma, 60 % des spectateurs sont adultes. 25 % des adultes achètent du pop-corn. Parmi les enfants, c'est 70 %.
$A$ : « c'est un adulte ». $B$ : « il achète du pop-corn ». Écris chaque nombre avec la bonne notation.
? À quel mot reconnais-tu une probabilité « sachant que » ?
> $P(A) = 0,6$
> $P_A(B) = 0,25$ : le 25 % porte seulement sur les adultes.
> $P_{\overline{A}}(B) = 0,7$
= L'arbre et le total
Avec ces données, calcule $P(A \cap B)$, puis $P(B)$.
? Pourquoi a-t-on le droit d'ajouter les deux chemins ?
> @ arbre A 0,6 0,25 0,75 ; Ā 0,4 0,7 0,3
> $P(A \cap B) = 0,6 \times 0,25 = 0,15$
> $P(B) = 0,15 + 0,4 \times 0,7 = 0,15 + 0,28 = 0,43$
= Remonter
Une personne a du pop-corn. Quelle est la probabilité que ce soit un adulte ? Arrondis au centième.
? Quel est le « nouveau total » ?
> $P_B(A) = \frac{P(A \cap B)}{P(B)}$
> $P_B(A) = \frac{0,15}{0,43} \approx 0,35$
> Ce n'est pas $P_A(B)$, qui vaut 0,25.
= Le test qui se trompe
Un défaut touche 1 pièce sur 100. Le contrôle repère 98 % des pièces défectueuses, mais il rejette aussi 5 % des bonnes pièces. Prends 10 000 pièces. Parmi les pièces rejetées, quelle part a vraiment un défaut ?
? Pourquoi le résultat est-il si bas ?
> 100 pièces défectueuses : 98 rejetées. 9 900 bonnes pièces : 495 rejetées.
> 98 + 495 = 593 pièces rejetées
> $\frac{98}{593} \approx 0,17$. Seulement 17 % environ.

# 1erespe_ch6_lecon2.html
= Indépendants ?
$P(A) = 0,4$ ; $P(B) = 0,5$ et $P(A \cap B) = 0,2$. $A$ et $B$ sont-ils indépendants ? Et si $P(A \cap B) = 0,3$ ?
? Dis avec tes mots ce que veut dire « indépendants ».
> $P(A) \times P(B) = 0,4 \times 0,5 = 0,2$
> Premier cas : c'est égal à $P(A \cap B)$. Ils sont indépendants.
> Deuxième cas : $0,3 \neq 0,2$. Ils ne sont pas indépendants.
= Ne pas confondre
On lance un dé équilibré. $C$ : « obtenir un nombre pair ». $D$ : « obtenir 5 ». Sont-ils incompatibles ? Indépendants ?
? Pourquoi « incompatibles » est presque le contraire d'« indépendants » ?
> Ils ne peuvent pas arriver en même temps : $C \cap D = \varnothing$. Ils sont incompatibles.
> $P(C) \times P(D) = \frac{1}{2} \times \frac{1}{6} = \frac{1}{12}$, mais $P(C \cap D) = 0$ : ils ne sont pas indépendants.
= Avec ou sans remise
Un sac contient 3 jetons gagnants et 2 perdants. On tire 2 jetons. Quelle est la probabilité de gagner deux fois avec remise ? Sans remise ?
? Qu'est-ce qui change dans l'arbre au deuxième tirage ?
> Avec remise, le sac redevient pareil : $\frac{3}{5} \times \frac{3}{5} = \frac{9}{25}$
> Sans remise, il reste 2 gagnants sur 4 jetons : $\frac{3}{5} \times \frac{2}{4} = \frac{3}{10}$
= Trois essais
Un archer touche la cible avec une probabilité de 0,6. Il tire 3 fois, de façon indépendante. Quelle est la probabilité qu'il la touche exactement 2 fois ? Au moins une fois ?
? Pourquoi multiplie-t-on par 3 ? Que fais-tu quand tu lis « au moins un » ?
> Trois chemins donnent 2 réussites : $RRE$, $RER$ et $ERR$ ($R$ : réussite, $E$ : échec).
> $3 \times 0,6^2 \times 0,4 = 0,432$
> Au moins une : $1 - P(\text{aucune}) = 1 - 0,4^3 = 1 - 0,064 = 0,936$

# 1erespe_ch7_lecon1.html
= Un polynôme
Dérive $f(x) = 4x^3 - x^2 + 6x - 9$.
? Que devient un nombre tout seul ? Et $6x$ ? Pourquoi ?
> $x^3$ devient $3x^2$, $x^2$ devient $2x$, $x$ devient 1, et −9 devient 0.
> $f'(x) = 12x^2 - 2x + 6$
= Des fractions et des racines
Dérive $g(x) = \frac{3}{x} + 4\sqrt{x}$ pour $x > 0$, puis $h(x) = \frac{1}{x^4}$.
? Comment écris-tu $\frac{1}{x^4}$ pour retrouver une règle que tu connais ?
> $\left(\frac{1}{x}\right)' = -\frac{1}{x^2}$ et $(\sqrt{x})' = \frac{1}{2\sqrt{x}}$
> $g'(x) = -\frac{3}{x^2} + \frac{2}{\sqrt{x}}$
> $h(x) = x^{-4}$, donc $h'(x) = -4x^{-5} = -\frac{4}{x^5}$.
= Un produit
Dérive $k(x) = (2x + 1)(x^2 - 3)$. Jade trouve $2 \times 2x$. Quelle est son erreur ?
? Raconte la règle du produit avec une phrase, sans lettres.
> $u(x) = 2x + 1$, $u'(x) = 2$ et $v(x) = x^2 - 3$, $v'(x) = 2x$.
> Jade a multiplié les deux dérivées. La règle est $u'v + uv'$.
> $k'(x) = 2(x^2 - 3) + (2x + 1) \times 2x$
$k'(x) = 6x^2 + 2x - 6$
= Pas de dérivée !
Soit $f(x) = |x|$. A-t-on un nombre dérivé en 0 ? Regarde le taux pour $h = 0,1$, puis pour $h = -0,1$.
@ axes -3 3 -1 3 ; f Math.abs(x) -3 3
? Que vois-tu sur la courbe au point d'abscisse 0 ?
> $\frac{|0,1| - 0}{0,1} = 1$, mais $\frac{|-0,1| - 0}{-0,1} = -1$
> C'est toujours 1 à droite et −1 à gauche : le taux ne se rapproche pas d'un seul nombre.
> $f$ n'est pas dérivable en 0. La courbe a une pointe.

# 1erespe_ch7_lecon2.html
= Un inverse
Dérive $f(x) = \frac{1}{x^2 + 5}$.
? D'où vient le signe − ? Quel oubli te guette ?
> $v(x) = x^2 + 5$ n'est jamais nul, et $v'(x) = 2x$.
> $\left(\frac{1}{v}\right)' = -\frac{v'}{v^2}$
> $f'(x) = -\frac{2x}{(x^2 + 5)^2}$
= Un quotient
Dérive $g(x) = \frac{3x + 2}{x - 4}$ pour $x \neq 4$.
? Dans quel ordre écris-tu la soustraction du haut ?
> $u(x) = 3x + 2$, $u'(x) = 3$ et $v(x) = x - 4$, $v'(x) = 1$.
> $g'(x) = \frac{3(x - 4) - (3x + 2) \times 1}{(x - 4)^2}$
> $g'(x) = \frac{-14}{(x - 4)^2}$
! $\left(\frac{u}{v}\right)' = \frac{u'v - uv'}{v^2}$
= Le chemin le plus court
Dérive $h(x) = \frac{x^2 + 6x}{x}$ pour $x > 0$ et $k(x) = \frac{x^2 + 1}{4}$ sans la règle du quotient.
? Que fais-tu AVANT de choisir une règle ?
> $h(x) = x + 6$, donc $h'(x) = 1$.
> $k(x) = \frac{1}{4}x^2 + \frac{1}{4}$, donc $k'(x) = \frac{1}{2}x$.
= Trouver des tangentes
Soit $f(x) = x^3 - 12x$. En quels points la tangente est-elle horizontale ? Écris l'équation de la tangente en 1.
? « Horizontale » : quelle équation cela te donne-t-il ?
> $f'(x) = 3x^2 - 12$. Horizontale : $f'(x) = 0$, soit $x^2 = 4$. Donc $x = -2$ ou $x = 2$.
> $f(-2) = 16$ et $f(2) = -16$ : les points sont $(-2 ; 16)$ et $(2 ; -16)$.
> En 1 : $f(1) = -11$ et $f'(1) = -9$. $y = -9(x - 1) - 11 = -9x - 2$

# 1erespe_ch8_lecon1.html
= Changer d'unité
Convertis 40° en radians, puis $\frac{5\pi}{12}$ radians en degrés.
? Quelle est la seule égalité à connaître ?
> |Degrés|180|40|?||Radians|$\pi$|?|$\frac{5\pi}{12}$
> 40 × π ÷ 180 : $\frac{40\pi}{180} = \frac{2\pi}{9}$
> $\frac{5 \times 180}{12} = 75$ : c'est 75°.
= La longueur d'un arc
Une part de tarte a un rayon de 12 cm et un angle de $\frac{\pi}{6}$. Quelle est la longueur du bord arrondi ?
? Que se passe-t-il si l'angle est en degrés ?
> $\ell = R \times \alpha$, avec $\alpha$ en radians.
> $\ell = 12 \times \frac{\pi}{6} = 2\pi$
> Environ 6,3 cm.
= Placer des points
Trace un cercle trigonométrique. Place $\frac{\pi}{4}$ ; $\frac{5\pi}{6}$ et $-\frac{\pi}{2}$.
? Dans quel sens tournes-tu ? D'où pars-tu ?
> $\frac{\pi}{4}$ : la moitié du premier quart de tour.
@ cercle 45 M
> $\frac{5\pi}{6} = \pi - \frac{\pi}{6}$ : on s'arrête juste avant le demi-tour.
@ cercle 150 N
> $-\frac{\pi}{2}$ : un quart de tour dans l'autre sens, tout en bas.
= Enlever des tours
Trouve la mesure principale (celle qui est dans $]-\pi ; \pi]$) de $\frac{19\pi}{4}$ et de $-\frac{11\pi}{6}$.
? Pourquoi enlève-t-on $2\pi$ et jamais $\pi$ ?
> $\frac{19\pi}{4} - 2 \times 2\pi = \frac{19\pi}{4} - \frac{16\pi}{4} = \frac{3\pi}{4}$
> $-\frac{11\pi}{6} + 2\pi = -\frac{11\pi}{6} + \frac{12\pi}{6} = \frac{\pi}{6}$

# 1erespe_ch8_lecon2.html
= Trouver l'un avec l'autre
$\sin(x) = \frac{4}{5}$ et $x \in \left[\frac{\pi}{2} ; \pi\right]$. Trouve $\cos(x)$.
? Comment choisis-tu entre + et − à la fin ?
> $\cos^2(x) + \sin^2(x) = 1$, donc $\cos^2(x) = 1 - \frac{16}{25} = \frac{9}{25}$.
> $\cos(x) = \frac{3}{5}$ ou $\cos(x) = -\frac{3}{5}$
> $x$ est dans le quart en haut à gauche, donc $\cos(x) = -\frac{3}{5}$.
= Les valeurs à retrouver
Donne le cosinus et le sinus de $\frac{\pi}{6}$, puis ceux de $\frac{\pi}{4}$. Aide-toi d'un croquis.
? Sur ton croquis, lequel est le plus grand : le cosinus ou le sinus ?
> $\frac{\pi}{6}$ est un petit angle : le point est loin à droite et assez bas.
@ cercle 30 M
> $\cos\left(\frac{\pi}{6}\right) = \frac{\sqrt{3}}{2}$ et $\sin\left(\frac{\pi}{6}\right) = \frac{1}{2}$
> $\frac{\pi}{4}$ est au milieu : les deux sont égaux à $\frac{\sqrt{2}}{2}$.
= Avec un miroir
Déduis-en $\cos\left(\frac{7\pi}{6}\right)$ et $\sin\left(-\frac{\pi}{6}\right)$.
? Dessine le point et son symétrique. Lequel des deux nombres change de signe ?
> $\frac{7\pi}{6} = \pi + \frac{\pi}{6}$ : le point est à l'opposé sur le cercle. Les deux signes changent.
> $\cos\left(\frac{7\pi}{6}\right) = -\frac{\sqrt{3}}{2}$
> $-\frac{\pi}{6}$ est le symétrique par rapport à l'axe horizontal : le sinus change de signe. $\sin\left(-\frac{\pi}{6}\right) = -\frac{1}{2}$
= À l'envers
Résous $\sin(x) = \frac{1}{2}$ dans $]-\pi ; \pi]$.
? Pourquoi y a-t-il deux réponses ?
> On cherche les points du cercle à la hauteur $\frac{1}{2}$. Il y en a deux.
> $x = \frac{\pi}{6}$ ou $x = \pi - \frac{\pi}{6} = \frac{5\pi}{6}$

# 1erespe_ch9_lecon1.html
= Projeter
$ABCD$ est un rectangle avec $AB = 5$ et $AD = 3$. Calcule $\overrightarrow{AB} \cdot \overrightarrow{AC}$.
@ geo P A 0,3 bl ; P B 5,3 br ; P C 5,0 r ; P D 0,0 l ; G ABCD ; S A C
? Où tombe $C$ quand tu le projettes ? Pourquoi 3 ne sert-il pas ?
> $C$ se projette en $B$ sur la droite $(AB)$.
> $\overrightarrow{AB} \cdot \overrightarrow{AC} = \overrightarrow{AB} \cdot \overrightarrow{AB} = AB^2$
> $= 25$
= Avec un angle
$\overrightarrow{u}$ et $\overrightarrow{v}$ ont pour normes 6 et 4. L'angle entre eux est de 60°, puis de 120°. Calcule $\overrightarrow{u} \cdot \overrightarrow{v}$ dans les deux cas.
? Que te dit le signe du résultat sur l'angle ?
> $\overrightarrow{u} \cdot \overrightarrow{v} = 6 \times 4 \times \cos(60°) = 24 \times 0,5 = 12$
> $6 \times 4 \times \cos(120°) = 24 \times (-0,5) = -12$
> L'angle est aigu : positif. L'angle est obtus : négatif. L'angle est droit : 0.
= Le piège de l'angle
$ABC$ est un triangle équilatéral de côté 6. Calcule $\overrightarrow{AB} \cdot \overrightarrow{AC}$, puis $\overrightarrow{AB} \cdot \overrightarrow{BC}$.
? Que vérifies-tu avant de prendre l'angle sur la figure ?
> $\overrightarrow{AB}$ et $\overrightarrow{AC}$ partent du même point : $6 \times 6 \times \cos(60°) = 18$.
> $\overrightarrow{AB}$ et $\overrightarrow{BC}$ ne partent pas du même point. On écrit $\overrightarrow{AB} = -\overrightarrow{BA}$.
> $\overrightarrow{AB} \cdot \overrightarrow{BC} = -\overrightarrow{BA} \cdot \overrightarrow{BC} = -18$
= Points alignés
$A$, $B$ et $C$ sont alignés dans cet ordre, avec $AB = 3$ et $BC = 5$. Calcule $\overrightarrow{AB} \cdot \overrightarrow{BC}$, puis $\overrightarrow{BA} \cdot \overrightarrow{BC}$.
? « Même sens » ou « sens contraires » : qu'est-ce que ça change ?
> Même sens : $\overrightarrow{AB} \cdot \overrightarrow{BC} = 3 \times 5 = 15$
> Sens contraires : $\overrightarrow{BA} \cdot \overrightarrow{BC} = -3 \times 5 = -15$

# 1erespe_ch9_lecon2.html
= Avec les coordonnées
Dans un repère orthonormé, $\overrightarrow{u}(3 ; -2)$ et $\overrightarrow{v}(4 ; 5)$. Calcule $\overrightarrow{u} \cdot \overrightarrow{v}$. L'angle est-il aigu ou obtus ?
? Le résultat est-il un vecteur ou un nombre ?
> $\overrightarrow{u} \cdot \overrightarrow{v} = xx' + yy' = 3 \times 4 + (-2) \times 5$
> $= 2$. C'est positif : l'angle est aigu.
= Orthogonaux
Trouve $m$ pour que $\overrightarrow{a}(m ; 6)$ et $\overrightarrow{b}(4 ; -2)$ soient orthogonaux.
? Quelle équation traduit « angle droit » ?
> Orthogonaux : $\overrightarrow{a} \cdot \overrightarrow{b} = 0$
> $4m - 12 = 0$
> ~ 4m \boxed{-12} = 0 | +12 | 4m = 12 | \div 4 | m = 3
= Développer
$\|\overrightarrow{u}\| = 3$, $\|\overrightarrow{v}\| = 2$ et $\overrightarrow{u} \cdot \overrightarrow{v} = 1$. Calcule $\overrightarrow{u} \cdot (2\overrightarrow{u} - \overrightarrow{v})$, puis $\|\overrightarrow{u} + \overrightarrow{v}\|^2$.
? À quelle identité cela te fait-il penser ?
> $\overrightarrow{u} \cdot (2\overrightarrow{u} - \overrightarrow{v}) = 2\|\overrightarrow{u}\|^2 - \overrightarrow{u} \cdot \overrightarrow{v} = 2 \times 9 - 1 = 17$
> $\|\overrightarrow{u} + \overrightarrow{v}\|^2 = \|\overrightarrow{u}\|^2 + 2\overrightarrow{u} \cdot \overrightarrow{v} + \|\overrightarrow{v}\|^2$
> $= 9 + 2 + 4 = 15$
= Trouver un angle
$A(1 ; 1)$, $B(4 ; 1)$ et $C(3 ; 3)$. Calcule l'angle $\widehat{BAC}$.
? Pourquoi calcule-t-on deux fois le même produit scalaire ?
> $\overrightarrow{AB}(3 ; 0)$ et $\overrightarrow{AC}(2 ; 2)$, donc $\overrightarrow{AB} \cdot \overrightarrow{AC} = 6$.
> $AB = 3$ et $AC = \sqrt{8} = 2\sqrt{2}$
> $\cos(\widehat{BAC}) = \frac{6}{3 \times 2\sqrt{2}} = \frac{1}{\sqrt{2}} = \frac{\sqrt{2}}{2}$, donc $\widehat{BAC} = 45°$.

# 1erespe_ch10_lecon1.html
= Une étude complète
Soit $f(x) = x^3 - 3x^2 + 1$. Dérive $f$, étudie le signe de $f'(x)$, puis dresse le tableau de variations.
? Quelle est la différence entre le signe de $f'$ et le signe de $f$ ?
> $f'(x) = 3x^2 - 6x = 3x(x - 2)$. Les racines sont 0 et 2.
> $a = 3$ est positif : $f'$ est positive à l'extérieur des racines.
> @signes -∞ 0 2 +∞ ; f'(x) : + 0 - 0 + ; f(x) : ↗ 1 ↘ -3 ↗
> $f(0) = 1$ et $f(2) = 8 - 12 + 1 = -3$.
= Un quotient
Soit $g(x) = \frac{x + 5}{x - 2}$ pour $x \neq 2$. Étudie ses variations.
? Pourquoi le dénominateur de $g'$ ne change-t-il rien au signe ?
> $g'(x) = \frac{(x - 2) - (x + 5)}{(x - 2)^2} = \frac{-7}{(x - 2)^2}$
> Un carré est positif, −7 est négatif : $g'(x) < 0$.
> $g$ est décroissante sur $]-\infty ; 2[$ et sur $]2 ; +\infty[$. On ne réunit pas les deux intervalles.
= Dérivée nulle : maximum ou pas ?
Soit $h(x) = (x - 1)^3 + 2$, avec $h'(x) = 3(x - 1)^2$. On a $h'(1) = 0$. $h$ a-t-elle un maximum ou un minimum en 1 ?
@ axes -1 3 -2 5 ; f (x-1)*(x-1)*(x-1)+2 -0.58 2.44 ; pt _ 1 2
? Que doit faire $f'$ pour qu'il y ait un maximum ou un minimum ?
> $h'(x) \geq 0$ avant 1 et après 1 : la dérivée s'annule, mais elle ne change pas de signe.
> $h$ est toujours croissante : ni maximum, ni minimum.
= Ne pas oublier les bords
Avec la fonction $f$ du premier exemple, quel est le maximum sur $[-1 ; 4]$ ? Et le minimum ?
? Quels nombres compares-tu à la fin ?
> $f(-1) = -1 - 3 + 1 = -3$ et $f(4) = 64 - 48 + 1 = 17$
> On compare −3 ; 1 ; −3 et 17.
> Le maximum est 17, atteint pour $x = 4$. Le minimum est −3, atteint pour $x = -1$ et pour $x = 2$.

# 1erespe_ch10_lecon2.html
= Le mieux possible
On plie une feuille de 12 cm de large pour faire une gouttière. Les deux bords mesurent $x$ cm, le fond mesure $12 - 2x$ cm. Pour quel $x$ l'aire $A(x) = x(12 - 2x)$ est-elle la plus grande ?
@grille 9 4 ; L 2,3 2,1 6,1 6,3 bleu ; N 1.5,2 x ; N 6.5,2 x ; N 4,0.5 12_−_2x
? Quelles sont les étapes, du dessin jusqu'à la phrase finale ?
> $x$ est entre 0 et 6. $A(x) = 12x - 2x^2$ et $A'(x) = 12 - 4x$.
> $A'(x) = 0$ pour $x = 3$. $A'$ est positive avant, négative après : $A$ a un maximum en 3.
> $A(3) = 3 \times 6 = 18$. L'aire la plus grande est 18 cm², avec des bords de 3 cm.
= Prouver une inégalité
Prouve que $x^3 + 2 \geq 3x$ pour tout $x \geq 0$.
? Quelle fonction inventes-tu pour prouver une inégalité ?
> On pose $f(x) = x^3 + 2 - 3x$. On veut $f(x) \geq 0$.
> $f'(x) = 3x^2 - 3 = 3(x - 1)(x + 1)$. Pour $x \geq 0$ : négative avant 1, positive après 1.
> Le minimum est $f(1) = 1 + 2 - 3 = 0$. Donc $f(x) \geq 0$ : c'est prouvé.
= Paire ou impaire ?
$f(x) = x^2 + 3$ ; $g(x) = x^3 + 2x$ ; $h(x) = x^2 - x$. Calcule à chaque fois l'image de $-x$.
? Que vois-tu sur la courbe quand la fonction est paire ? Impaire ?
> $f(-x) = x^2 + 3 = f(x)$ : $f$ est paire. L'axe vertical est un axe de symétrie.
> $g(-x) = -x^3 - 2x = -g(x)$ : $g$ est impaire. L'origine est un centre de symétrie.
> $h(1) = 0$ et $h(-1) = 2$ : ni égaux, ni opposés. $h$ n'est ni paire, ni impaire.

# 1erespe_ch11_lecon1.html
= Une loi
Un jeu coûte 2 €. On tire une boule parmi 10 : 1 boule rapporte 10 €, 3 boules rapportent 3 €, les autres rien. $X$ est le gain, une fois le prix du jeu enlevé. Donne la loi de $X$.
? Quel oubli te guette quand le jeu est payant ?
> 10 − 2 = 8 ; 3 − 2 = 1 ; 0 − 2 = −2
> |$x_i$|−2|1|8||$P(X = x_i)$|0,6|0,3|0,1
> Vérification : 0,6 + 0,3 + 0,1 = 1.
= Au moins, au plus
Avec ce jeu, calcule $P(X \geq 1)$ et $P(X < 8)$. Traduis-les par une phrase.
? « Au moins 1 » : le 1 compte-t-il ?
> $P(X \geq 1) = 0,3 + 0,1 = 0,4$ : c'est la probabilité de gagner de l'argent.
> $P(X < 8) = 1 - 0,1 = 0,9$ : c'est la probabilité de ne pas avoir le gros lot.
= L'espérance
Calcule $E(X)$. Que veut dire ce nombre pour le joueur ?
? Peut-on perdre exactement cette somme en une partie ?
> $E(X) = -2 \times 0,6 + 1 \times 0,3 + 8 \times 0,1$
> $E(X) = -1,2 + 0,3 + 0,8 = -0,1$
> En moyenne, sur un très grand nombre de parties, le joueur perd 0,10 € par partie.
= Rendre le jeu équitable
Quel doit être le prix du jeu pour qu'il soit équitable ?
? Que devient $E(X)$ quand on retire la même somme à tous les gains ?
> Équitable : l'espérance doit être nulle.
> Avec un prix de 2 €, on a $E(X) = -0,1$. Si le prix baisse de 0,10 €, l'espérance augmente de 0,10.
> Le jeu est équitable à 1,90 €.

# 1erespe_ch11_lecon2.html
= Variance et écart-type
|$x_i$|2|4|8||$P(X = x_i)$|0,25|0,5|0,25
Calcule $E(X)$, puis $V(X)$ et $\sigma(X)$.
? Pourquoi met-on les écarts au carré ?
> $E(X) = 0,5 + 2 + 2 = 4,5$
> $V(X) = (2 - 4,5)^2 \times 0,25 + (4 - 4,5)^2 \times 0,5 + (8 - 4,5)^2 \times 0,25$
> $V(X) = 1,5625 + 0,125 + 3,0625 = 4,75$
> $\sigma(X) = \sqrt{4,75} \approx 2,2$
= Un chemin plus court
Retrouve $V(X)$ avec la formule de König-Huygens.
? Dis la formule en français : « la moyenne des… moins le… »
> $E(X^2) = 4 \times 0,25 + 16 \times 0,5 + 64 \times 0,25 = 1 + 8 + 16 = 25$
> $V(X) = E(X^2) - E(X)^2 = 25 - 4,5^2$
> $V(X) = 25 - 20,25 = 4,75$
= Comparer deux jeux
Jeu A : espérance 1 €, écart-type 2 €. Jeu B : espérance 1 €, écart-type 15 €. Lequel est le plus risqué ?
? Que t'apprend l'écart-type que l'espérance ne dit pas ?
> En moyenne, ils rapportent la même chose.
> Le jeu B : ses gains sont très dispersés, on peut gagner ou perdre beaucoup.
= Beaucoup d'essais
$X$ a pour espérance $\mu = 10$ et pour écart-type $\sigma = 3$. On fait la moyenne de $n = 900$ essais. Dans quel intervalle tombe-t-elle le plus souvent ?
? Que se passe-t-il si on fait encore plus d'essais ?
> $\frac{2\sigma}{\sqrt{n}} = \frac{2 \times 3}{30} = 0,2$
> Environ 95 fois sur 100, la moyenne est entre 9,8 et 10,2.

# 1erespe_ch12_lecon1.html
= Simplifier
Simplifie $e^3 \times e^{-1}$ ; $\frac{e^{x+4}}{e^x}$ et $(e^x)^2 \times e^{-2x}$.
? À quelles autres règles ressemblent celles-là ?
> $e^{3 - 1} = e^2$
> $e^{x + 4 - x} = e^4$
> $e^{2x} \times e^{-2x} = e^0 = 1$
= Résoudre
Résous $e^{2x+1} = e^5$, puis $e^x = -3$, puis $e^{x^2 - 9} = 1$.
? Que fais-tu quand le membre de droite est 1 ?
> $2x + 1 = 5$
~ 2x \boxed{+1} = 5 | -1 | 2x = 4 | \div 2 | x = 2
> $e^x > 0$ pour tout $x$ : aucune solution.
> $1 = e^0$, donc $x^2 - 9 = 0$ : $x = -3$ ou $x = 3$.
= Près de 0
La fonction exponentielle vérifie $\exp' = \exp$ et $\exp(0) = 1$. Écris la tangente en 0 et donne une valeur approchée de $e^{0,02}$.
@ axes -3 3 -1 6 ; f Math.exp(x) -3 1.75 ; f x+1 -2 3 rouge
? Pourquoi la pente de la tangente en 0 est-elle si simple ?
> $\exp(0) = 1$ et $\exp'(0) = \exp(0) = 1$.
> La tangente est $y = 1 \times (x - 0) + 1 = x + 1$.
> $e^{0,02} \approx 0,02 + 1 = 1,02$
= Pas à pas
On part de $f(0) = 1$ avec $f' = f$. Avec un pas $h = 0,1$, calcule $f(0,1)$ puis $f(0,2)$ par la méthode d'Euler.
? Par quel nombre multiplies-tu à chaque pas ?
> $f(a + h) \approx f(a) + h \times f'(a)$. Ici $f' = f$, donc on multiplie par $1 + h = 1,1$.
> $f(0,1) \approx 1,1$ et $f(0,2) \approx 1,1^2 = 1,21$
> La vraie valeur de $e^{0,2}$ est environ 1,2214. Avec un pas plus petit, on s'approche mieux.

# 1erespe_ch12_lecon2.html
= Une inéquation
Résous $e^{3x - 6} \leq 1$.
? Qu'est-ce qui permet d'enlever les exponentielles sans changer le sens ?
> $1 = e^0$, et la fonction exponentielle est strictement croissante : $3x - 6 \leq 0$.
> ~ 3x \boxed{-6} \leq 0 | +6 | 3x \leq 6 | \div 3 | x \leq 2
> $S = \,]-\infty ; 2]$
= Dériver
Dérive $f(x) = e^{4x}$ ; $g(x) = 3e^{-0,5x}$ et $h(x) = 7 - 2e^x$.
? Où va le nombre qui multiplie $x$ dans l'exposant ?
> $f'(x) = 4e^{4x}$
> $g'(x) = 3 \times (-0,5)e^{-0,5x} = -1,5e^{-0,5x}$
> $h'(x) = -2e^x$
= Une étude
Soit $f(x) = (x - 2)e^x$. Étudie ses variations.
? Quel facteur décide du signe ? Pourquoi pas l'autre ?
> $f'(x) = 1 \times e^x + (x - 2)e^x = (x - 1)e^x$
> $e^x > 0$ : $f'(x)$ a le signe de $x - 1$.
> @signes -∞ 1 +∞ ; f'(x) : - 0 + ; f(x) : ↘ -e ↗
> $f(1) = -e$ : c'est le minimum de $f$.
= Un modèle
La quantité d'un médicament est $q(t) = 80e^{-0,2t}$ mg après $t$ heures. Combien au départ ? La quantité augmente-t-elle ? Quel est le pourcentage perdu chaque heure ?
? Pourquoi la réponse n'est-elle pas « 20 % » ?
> $q(0) = 80$ mg
> $q'(t) = -16e^{-0,2t}$ est négatif : la quantité diminue.
> Chaque heure, on multiplie par $e^{-0,2} \approx 0,819$. On perd environ 18,1 % par heure.

# 1erespe_ch13_lecon1.html
= Le troisième côté
Dans le triangle $ABC$, $AB = 5$, $AC = 8$ et $\widehat{BAC} = 60°$. Calcule $BC$.
@ geo P A 0,4 l ; P B 2.5,-0.33 b ; P C 8,4 r ; G ABC ; L A B 5 ; L A C 8 ; A C A B 60°
? À quel théorème cela ressemble-t-il ? Qu'y a-t-il en plus ?
> $BC^2 = AB^2 + AC^2 - 2 \times AB \times AC \times \cos(\widehat{BAC})$
> $BC^2 = 25 + 64 - 2 \times 5 \times 8 \times 0,5 = 49$
> $BC = 7$
! $BC^2 = AB^2 + AC^2 - 2 \times AB \times AC \times \cos(\widehat{BAC})$
= Trouver un angle
Un triangle a pour côtés $AB = 3$, $AC = 5$ et $BC = 7$. Calcule $\widehat{BAC}$.
? Quel côté se retrouve tout seul dans la formule ?
> $49 = 9 + 25 - 2 \times 3 \times 5 \times \cos(\widehat{BAC})$
> $30 \times \cos(\widehat{BAC}) = 34 - 49 = -15$
> $\cos(\widehat{BAC}) = -0,5$, donc $\widehat{BAC} = 120°$.
= Un vecteur normal
Écris une équation de la droite qui passe par $D(2 ; 3)$ et qui a pour vecteur normal $\overrightarrow{n}(4 ; -1)$.
? « Normal » veut dire quoi ? Fais un tout petit dessin.
> La droite est perpendiculaire à $\overrightarrow{n}$. Son équation est $4x - y + c = 0$.
> Avec $D$ : $8 - 3 + c = 0$, donc $c = -5$.
> $4x - y - 5 = 0$
= Une médiatrice
Écris une équation de la médiatrice de $[EF]$ avec $E(0 ; 1)$ et $F(6 ; 3)$.
? Quel point et quel vecteur choisis-tu ? Et pour une hauteur, ce serait quoi ?
> Elle passe par le milieu $I(3 ; 2)$ et elle est perpendiculaire à $\overrightarrow{EF}(6 ; 2)$.
> $6x + 2y + c = 0$. Avec $I$ : $18 + 4 + c = 0$, donc $c = -22$.
> $6x + 2y - 22 = 0$, soit $3x + y - 11 = 0$.

# 1erespe_ch13_lecon2.html
= Projeter un point
Trouve le projeté orthogonal $H$ du point $A(6 ; 3)$ sur la droite $d$ : $2x + y - 5 = 0$. Déduis-en la distance de $A$ à $d$.
? Quelles sont les deux droites qui se croisent en $H$ ?
> $\overrightarrow{n}(2 ; 1)$ est normal à $d$, donc $(AH)$ a pour vecteur directeur $\overrightarrow{n}$ : $H(6 + 2t ; 3 + t)$.
> $H$ est sur $d$ : $2(6 + 2t) + 3 + t - 5 = 0$, soit $5t + 10 = 0$. Donc $t = -2$ et $H(2 ; 1)$.
> $AH = \sqrt{(2 - 6)^2 + (1 - 3)^2} = \sqrt{20} = 2\sqrt{5}$
= L'équation d'un cercle
Écris l'équation du cercle de centre $B(1 ; -2)$ et de rayon 5. Le point $C(4 ; 2)$ est-il dessus ?
? Quelle distance se cache derrière cette équation ?
> $(x - 1)^2 + (y + 2)^2 = 25$
> $(4 - 1)^2 + (2 + 2)^2 = 9 + 16 = 25$ : $C$ est sur le cercle.
= Cercle ou pas ?
$x^2 + y^2 - 6x + 2y + 6 = 0$. Et si on remplace 6 par 15 à la fin ?
? Quelle technique de la parabole réutilises-tu ?
> $x^2 - 6x = (x - 3)^2 - 9$ et $y^2 + 2y = (y + 1)^2 - 1$
> $(x - 3)^2 + (y + 1)^2 = 9 + 1 - 6 = 4$ : c'est le cercle de centre $(3 ; -1)$ et de rayon 2.
> Avec 15 : $(x - 3)^2 + (y + 1)^2 = -5$. Une somme de carrés n'est jamais négative : aucun point.
= Un ensemble de points
$AB = 6$ et $I$ est le milieu de $[AB]$. Où sont les points $M$ tels que $\overrightarrow{MA} \cdot \overrightarrow{MB} = 16$ ? Et tels que $\overrightarrow{MA} \cdot \overrightarrow{MB} = 0$ ?
? Pourquoi fait-on passer les vecteurs par $I$ ?
> $\overrightarrow{MA} \cdot \overrightarrow{MB} = MI^2 - IA^2 = MI^2 - 9$
> $MI^2 = 25$, donc $MI = 5$ : c'est le cercle de centre $I$ et de rayon 5.
> Pour 0 : $MI^2 = 9$. C'est le cercle de centre $I$ et de rayon 3, le cercle de diamètre $[AB]$.

# 1erespe_ch14_lecon1.html
= Quel modèle ?
a) On ajoute 12 L par heure dans une piscine. b) Une population augmente de 4 % chaque année. c) Un liquide refroidit à chaque instant.
Pour chacun : ajoute ou multiplie ? Suite ou fonction ?
? Quels sont les mots de l'énoncé qui te font choisir ?
> a) On ajoute toujours la même quantité : suite arithmétique ou fonction affine.
> b) On multiplie par 1,04 chaque année : suite géométrique.
> c) À chaque instant : une fonction, avec une exponentielle.
= De la suite à la fonction
Une culture de 500 bactéries est multipliée par 1,5 chaque heure. On cherche $f(t) = 500e^{kt}$. Trouve $k$ à 0,01 près.
|$k$|0,39|0,40|0,41||$e^k$|1,477|1,492|1,507
? Que doit valoir $e^k$ ? Pourquoi ?
> En une heure, on multiplie par $e^k$. Il faut $e^k = 1,5$.
> D'après le tableau, $k$ est entre 0,40 et 0,41. On prend $k \approx 0,41$ : 1,507 est le plus proche de 1,5.
> $f(t) = 500e^{0,41t}$
= k n'est pas le pourcentage
Une quantité suit $g(t) = 40e^{-0,5t}$, avec $t$ en jours. Sachant que $e^{-0,5} \approx 0,607$, quel pourcentage perd-elle par jour ?
? Quelle étape faut-il toujours faire entre $k$ et le pourcentage ?
> Chaque jour, on multiplie par $e^{-0,5} \approx 0,607$.
> $0,607 - 1 = -0,393$ : elle perd environ 39,3 % par jour, pas 50 %.
= La vitesse
Avec la même quantité, calcule $g(0)$ et $g'(0)$. Que veut dire $g'(0)$ ? Quel lien y a-t-il entre $g'(t)$ et $g(t)$ ?
? Plus il en reste, plus ça va vite ou plus ça va lentement ?
> $g(0) = 40$ et $g'(t) = -20e^{-0,5t}$, donc $g'(0) = -20$.
> Au début, la quantité baisse à la vitesse de 20 unités par jour.
> $g'(t) = -0,5g(t)$ : la vitesse est proportionnelle à la quantité qui reste.

# 1erespe_ch14_lecon2.html
= Et à long terme ?
Un gâteau sort du four : sa température est $T(t) = 20 + 160e^{-0,1t}$, avec $t$ en minutes. Quelle est la température au départ ? Vers quelle valeur va-t-elle ? Pourquoi est-ce logique ?
? Quel morceau de la formule « disparaît » quand $t$ devient grand ?
> $T(0) = 20 + 160 = 180$ °C
> $e^{-0,1t}$ se rapproche de 0, donc $T(t)$ se rapproche de 20.
> 20 °C est la température de la pièce : le gâteau ne peut pas devenir plus froid.
= Un seuil
Quand le gâteau est-il sous 60 °C ? On sait que $e^{-1,3} \approx 0,273$ et $e^{-1,4} \approx 0,247$. Réponds à la minute près.
? Pourquoi suffit-il d'essayer deux minutes qui se suivent ?
> $T(13) \approx 20 + 160 \times 0,273 \approx 63,7$
> $T(14) \approx 20 + 160 \times 0,247 \approx 59,5$
> $T$ est décroissante : à partir de 14 minutes.
= Le modèle colle-t-il ?
|Année|0|1|2|3||Nombre d'oiseaux|400|440|484|600
Un modèle dit : « + 10 % par an ». Est-il d'accord avec les données ?
? Que calcules-tu : des différences ou des quotients ?
> 440 ÷ 400 = 1,1 et 484 ÷ 440 = 1,1 : le modèle colle.
> 600 ÷ 484 ≈ 1,24 : la 3e année, il ne colle plus.
> Il faut changer de modèle, ou chercher ce qui s'est passé cette année-là.
= Un modèle absurde
Un enfant mesure 100 cm à 4 ans et 106 cm à 5 ans. Avec « + 6 cm par an », quelle taille aura-t-il à 40 ans ? Qu'en penses-tu ?
? Quelle question poses-tu à un modèle avant de le croire ?
> De 4 à 40 ans, il y a 36 ans : 100 + 36 × 6 = 316 cm.
> C'est impossible : on arrête de grandir. Le modèle ne marche que pendant quelques années.

# 1erespe_ch15_lecon1.html
= Contrôler sans calculatrice
Yanis trouve $\frac{49,8 \times 3,9}{0,51} \approx 38$. Est-ce possible ? Utilise des nombres plus simples.
? Quand fais-tu ce contrôle : avant, pendant ou après ?
> Environ 50 × 4 = 200
> 200 ÷ 0,5 = 400
> Le résultat doit être proche de 400, pas de 38 : il a une erreur de virgule.
= Une réponse complète
Soit $f(x) = x^3 + 5x$. Prouve que $f$ est croissante sur $\mathbb{R}$. Rédige comme au bac.
? Quels sont les quatre temps d'une bonne réponse, avec tes mots ?
> J'annonce : $f$ est un polynôme, donc elle est dérivable sur $\mathbb{R}$. J'étudie le signe de sa dérivée.
> Je calcule : $f'(x) = 3x^2 + 5$.
> Je justifie : $x^2 \geq 0$, donc $3x^2 + 5 \geq 5$. Ainsi $f'(x) > 0$.
> Je conclus : $f$ est strictement croissante sur $\mathbb{R}$.
= Corriger une copie
Une copie dit : « $-2x^2 + x - 3$ : $\Delta = 1 - 24 = -23$. $\Delta$ est négatif, donc c'est toujours négatif. » Qu'est-ce qui manque ?
? Quelle justification oublies-tu le plus souvent, toi ?
> $\Delta < 0$ dit seulement qu'il n'y a pas de racine : le signe ne change jamais.
> Il manque le signe de $a$ : $a = -2$ est négatif, donc c'est toujours négatif.
= « Donc » : vrai ou faux ?
« $x = 4$, donc $x^2 = 16$. » « $x^2 = 16$, donc $x = 4$. » « $f'(a) = 0$, donc $f$ a un maximum ou un minimum en $a$. »
? Que cherches-tu pour casser un « donc » ?
> La première est vraie.
> La deuxième est fausse : $x = -4$ marche aussi.
> La troisième est fausse : pour $f(x) = x^3$, $f'(0) = 0$, mais $f$ est toujours croissante.
= Lire un programme
Remplis un tableau avec les valeurs de k et s. Qu'affiche le programme ?
@ code s = 0|k = 1|while s < 10:|    s = s + k**2|    k = k + 1|print(k)
? Que mets-tu dans les colonnes de ton tableau ?
> |k|1|2|3|4||s|0|1|5|14
> Quand s vaut 14, la condition s < 10 est fausse : on sort.
> Il affiche 4.
`);
