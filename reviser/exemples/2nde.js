/* Ma fiche, 2nde : des exemples à faire qui couvrent la leçon. Écriture expliquée en haut de reviser/guides.js. */
MelExemples(String.raw`
# 2nde_ch1_lecon1.html
= Fractions et priorités
Calcule $A = \frac{3}{4} - \frac{1}{4} \times \frac{2}{3}$, puis $B = \frac{5}{6} \div \frac{10}{9}$.
? Dans quel ordre fais-tu les opérations ? Et comment divises-tu ?
> $A = \frac{3}{4} - \frac{2}{12}$
> $A = \frac{9}{12} - \frac{2}{12}$
$A = \frac{7}{12}$
> $B = \frac{5}{6} \times \frac{9}{10} = \frac{45}{60} = \frac{3}{4}$
= Puissances
Écris sous la forme d'une seule puissance : $3^4 \times 3^2$ ; $\frac{5^7}{5^3}$ et $(2^3)^4$.
Calcule $4^{-2}$, puis $(-5)^2$ et $-5^2$.
? Quand ajoutes-tu les exposants ? Quand les multiplies-tu ?
> $3^4 \times 3^2 = 3^{4+2} = 3^6$
$\frac{5^7}{5^3} = 5^{7-3} = 5^4$
$(2^3)^4 = 2^{3 \times 4} = 2^{12}$
> $4^{-2} = \frac{1}{4^2} = \frac{1}{16}$
> $(-5)^2 = 25$, mais $-5^2 = -25$ : sans parenthèses, le carré ne porte que sur 5.
= Racines carrées
Simplifie $\sqrt{72}$. Calcule $\sqrt{(-6)^2}$. Compare $\sqrt{36 + 64}$ et $\sqrt{36} + \sqrt{64}$.
? Quel nombre cherches-tu pour simplifier une racine ? Quel piège avec le + ?
> $\sqrt{72} = \sqrt{36 \times 2} = \sqrt{36} \times \sqrt{2} = 6\sqrt{2}$
> $\sqrt{(-6)^2} = |-6| = 6$. Une racine carrée n'est jamais négative.
> $\sqrt{36 + 64} = \sqrt{100} = 10$, mais $\sqrt{36} + \sqrt{64} = 6 + 8 = 14$. Ce n'est pas égal.
= Facteurs premiers
Décompose 90 et 126 en produits de facteurs premiers. Trouve leur PGCD (leur plus grand diviseur commun), puis simplifie $\frac{90}{126}$.
? Quels facteurs gardes-tu pour le PGCD ?
> $90 = 2 \times 3^2 \times 5$ et $126 = 2 \times 3^2 \times 7$
> $PGCD(90 ; 126) = 2 \times 3^2 = 18$
> $\frac{90}{126} = \frac{5 \times 18}{7 \times 18} = \frac{5}{7}$

# 2nde_ch2_lecon1.html
= Classer des nombres
Donne le plus petit ensemble qui contient chaque nombre :
$-7$ ; $\frac{12}{4}$ ; $\frac{3}{8}$ ; $\frac{5}{3}$ ; $\sqrt{7}$ ; $\sqrt{49}$
? Que fais-tu avant de décider : tu regardes l'écriture ou tu calcules ?
> $\frac{12}{4} = 3$ et $\sqrt{49} = 7$ : ils sont dans $\mathbb{N}$.
> $-7$ est un entier négatif : il est dans $\mathbb{Z}$.
> $\frac{3}{8} = 0,375$ s'arrête : il est dans $\mathbb{D}$.
$\frac{5}{3} = 1,666…$ ne s'arrête pas : il est dans $\mathbb{Q}$.
> $\sqrt{7}$ ne s'écrit pas comme une fraction d'entiers : il est seulement dans $\mathbb{R}$. On dit qu'il est irrationnel.
= Le bon symbole
Complète avec $\in$, $\notin$ ou $\subset$ :
$-2 \;…\; \mathbb{N}$ ; $0,4 \;…\; \mathbb{D}$ ; $\mathbb{Z} \;…\; \mathbb{Q}$ ; $\frac{1}{3} \;…\; \mathbb{D}$
? Lequel des symboles va avec un nombre ? Lequel va avec un ensemble ?
> $-2 \notin \mathbb{N}$ et $0,4 \in \mathbb{D}$
> $\mathbb{Z} \subset \mathbb{Q}$ : tous les entiers relatifs sont des nombres rationnels.
> $\frac{1}{3} \notin \mathbb{D}$, car 0,333… ne s'arrête jamais.
= Vrai ou faux ?
« Pour tout réel $x$, $x^2 \geq x$. »
« Il existe un entier naturel $n$ tel que $n^2 = 81$. »
? Combien d'exemples faut-il pour casser un « pour tout » ?
> La première est fausse. Contre-exemple : $x = 0,5$, car $0,5^2 = 0,25$ et 0,25 < 0,5.
> La deuxième est vraie. Un exemple suffit : $n = 9$, car $9^2 = 81$.
= Dire le contraire
Écris la négation de : « Tous les élèves de la classe ont un chat. »
? Pourquoi « aucun élève n'a de chat » n'est pas la bonne réponse ?
> « Il existe au moins un élève qui n'a pas de chat. »
> Un seul élève sans chat suffit pour que la première phrase soit fausse.

# 2nde_ch2_lecon2.html
= D'une inégalité à un intervalle
Traduis par un intervalle, puis dessine-le sur une droite graduée :
$-2 < x \leq 3$ ; puis $x \geq 1$.
? Comment choisis-tu le sens de chaque crochet ?
> $-2$ est exclu, 3 est compris : $x \in \,]-2 ; 3]$
@ inter -4 5 ; -2 o ; 3 f
> $x \in [1 ; +\infty[$. Du côté de l'infini, le crochet est toujours ouvert.
= D'un intervalle à une inégalité
Traduis $x \in \,]-\infty ; 4[$ et $x \in [-1 ; 6]$ par des inégalités.
Les nombres 4 et 3,99 sont-ils dans $]-\infty ; 4[$ ?
? Que veut dire un crochet qui tourne le dos au nombre ?
> $x < 4$ et $-1 \leq x \leq 6$
> $4 \notin \,]-\infty ; 4[$, car le crochet est ouvert. $3,99 \in \,]-\infty ; 4[$, car 3,99 < 4.
= Partie commune et réunion
Soit $A = [-1 ; 4]$ et $B = \,]2 ; 7]$. Trouve $A \cap B$ et $A \cup B$. Aide-toi d'un dessin.
? Avec quel mot, « et » ou « ou », traduis-tu chaque symbole ?
> $A \cap B$ : les nombres qui sont dans $A$ **et** dans $B$. $A \cap B = \,]2 ; 4]$
> $A \cup B$ : les nombres qui sont dans $A$ **ou** dans $B$. $A \cup B = [-1 ; 7]$
= Quand ils ne se touchent pas
Même question avec $C = [0 ; 2]$ et $D = [5 ; 8]$.
? Que peux-tu faire quand deux intervalles sont séparés ? Que ne peux-tu pas faire ?
> $C \cap D = \varnothing$ : aucun nombre n'est dans les deux.
> $C \cup D = [0 ; 2] \cup [5 ; 8]$. On ne peut pas l'écrire avec un seul intervalle : 3 n'est ni dans $C$ ni dans $D$.

# 2nde_ch3_lecon.html
= Développer
Développe et réduis $A = 5x - 2(x - 4)$, puis $B = (2x + 1)(x - 3)$.
? Que devient chaque signe quand le nombre devant la parenthèse est négatif ?
> $A = 5x - 2x + 8$
$A = 3x + 8$
> $B = 2x^2 - 6x + x - 3$
> $B = 2x^2 - 5x - 3$
= Les identités remarquables
Développe $C = (x + 6)^2$, $D = (2x - 3)^2$ et $E = (x + 4)(x - 4)$.
? Quel terme oublie-t-on souvent dans un carré ?
> $C = x^2 + 2 \times x \times 6 + 6^2$
$C = x^2 + 12x + 36$
> $D = (2x)^2 - 2 \times 2x \times 3 + 3^2$
$D = 4x^2 - 12x + 9$
> $E = x^2 - 4^2$
$E = x^2 - 16$
= Factoriser
Factorise $F = 6x^2 - 9x$, $G = x^2 + 14x + 49$ et $H = 4x^2 - 25$.
? Que cherches-tu en premier ? Et s'il n'y en a pas ?
> Facteur commun : $F = 3x \times 2x - 3x \times 3$
$F = 3x(2x - 3)$
> $\sqrt{49} = 7$ et $2 \times x \times 7 = 14x$. Donc $G = (x + 7)^2$.
> $H = (2x)^2 - 5^2$
$H = (2x + 5)(2x - 5)$
= Prouver ou casser
Zoé dit : « $(x + 3)^2 = x^2 + 9$ pour tout $x$. » Max dit : « $(x + 1)^2 - x^2 = 2x + 1$ pour tout $x$. » Qui a raison ?
? Que faut-il pour prouver que c'est faux ? Et pour prouver que c'est vrai ?
> Zoé a tort. Contre-exemple : pour $x = 1$, $(1 + 3)^2 = 16$ mais $1^2 + 9 = 10$.
> Pour Max, on développe : $(x + 1)^2 - x^2 = x^2 + 2x + 1 - x^2$
> $= 2x + 1$ : c'est vrai pour tout $x$. Max a raison.

# 2nde_ch4_lecon1.html
= Une situation
Une salle de sport demande 30 € d'inscription, puis 8 € par séance. Lina a payé 94 €. Combien de séances a-t-elle faites ?
? Quelle est la toute première phrase que tu écris ?
> Soit $x$ le nombre de séances. L'équation est $8x + 30 = 94$.
> ~ 8x \boxed{+30} = 94 | -30 | 8x = 64
> ~ \boxed{8}x = 64 | \div 8 | x = 8
> Lina a fait 8 séances. Vérification : 8 × 8 + 30 = 94.
= Produit nul, carré
Résous $(x - 6)(2x + 8) = 0$, puis $x^2 = 11$, puis $x^2 = -9$.
? Quelle phrase justifie qu'on coupe la première équation en deux ?
> Un produit est nul lorsqu'au moins l'un de ses facteurs est nul.
~ x \boxed{-6} = 0 | +6 | x = 6
> ~ 2x \boxed{+8} = 0 | -8 | 2x = -8 | \div 2 | x = -4
Les solutions sont $-4$ et $6$.
> 11 > 0 : $x = -\sqrt{11}$ ou $x = \sqrt{11}$.
−9 < 0 : aucune solution, un carré n'est jamais négatif.
= Factoriser pour résoudre
Résous $x^2 - 8x + 16 = 0$, puis $x^2 - 49 = 0$.
? Pourquoi veut-on à tout prix un produit ?
> $x^2 - 8x + 16 = (x - 4)^2$. Donc $(x - 4)(x - 4) = 0$ et $x = 4$.
> $x^2 - 49 = (x + 7)(x - 7)$. Donc $x = -7$ ou $x = 7$.
= Un quotient
Résous $\frac{x + 7}{x - 1} = 3$.
? Quel nombre est interdit ? Pourquoi le cherches-tu en premier ?
> Le dénominateur ne doit pas être nul : $x \neq 1$.
> On multiplie des deux côtés par $x - 1$ : $x + 7 = 3(x - 1)$, soit $x + 7 = 3x - 3$.
> ~ \boxed{x} + 7 = 3x - 3 | -x | 7 = 2x - 3 | +3 | 10 = 2x | \div 2 | 5 = x
> 5 n'est pas interdit. La solution est 5. Vérification : $\frac{12}{4} = 3$.
= Une inéquation
Résous $7 - 4x \leq 19$. Écris les solutions avec un intervalle.
? À quel moment faut-il changer le sens du signe ?
> ~ \boxed{7} - 4x \leq 19 | -7 | -4x \leq 12
> On divise par un nombre négatif : le sens change.
~ \boxed{-4}x \leq 12 | \div (-4) | x \geq -3
> L'ensemble des solutions est $S = [-3 ; +\infty[$.

# 2nde_ch5_lecon1.html
= Une droite graduée
Quelles sont les abscisses de $A$ et de $B$ ?
@ grad -1 2 4 | A 5/4 | B -1/2
? Que comptes-tu avant de lire une abscisse ?
> L'unité est partagée en 4 parts égales : une graduation vaut $\frac{1}{4}$, soit 0,25.
> $A\left(\frac{5}{4}\right)$, soit 1,25. $B\left(-\frac{2}{4}\right)$, soit −0,5.
= Dans un pavé droit
L'axe des abscisses est rouge, celui des ordonnées est vert, celui des altitudes est bleu.
Donne les coordonnées des points $A$, $B$, $C$ et $M$. $M$ est au milieu de l'arête du haut.
@espace 4 3 2 ; A 4 0 0 ; B 4 3 0 ; C 0 3 2 ; M 4 1.5 2
? Dans quel ordre écris-tu les trois nombres ?
> $A(4 ; 0 ; 0)$ : on avance sur l'axe rouge seulement.
> $B(4 ; 3 ; 0)$ : il est au sol, son altitude est 0.
$C(0 ; 3 ; 2)$ : il n'avance pas sur l'axe rouge.
> $M(4 ; 1,5 ; 2)$ : la moitié de 3 est 1,5.
= Sur une sphère
Un bateau est à 40° au sud de l'équateur et à 25° à l'est du méridien de Greenwich. Un avion est au point (60° N ; 100° O).
Écris les coordonnées du bateau. Décris la position de l'avion par une phrase.
? Laquelle se lit à partir de l'équateur : la latitude ou la longitude ?
> Le bateau est au point (40° S ; 25° E). La latitude s'écrit en premier.
> L'avion est à 60° au nord de l'équateur et à 100° à l'ouest du méridien de Greenwich.
= Un point sur l'équateur
Un point a pour latitude 0°. Où peut-il se trouver ?
? Une seule coordonnée suffit-elle pour trouver un point ?
> N'importe où sur l'équateur : il manque la longitude pour savoir où.

# 2nde_ch5_lecon2.html
= Une distance
Dans un repère orthonormé, on a $A(-2 ; 1)$ et $B(4 ; 9)$. Calcule $AB$.
? Où mets-tu des parenthèses ? Quel théorème se cache dans la formule ?
> $AB = \sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$
> $AB = \sqrt{(4 - (-2))^2 + (9 - 1)^2}$
$AB = \sqrt{6^2 + 8^2}$
> $AB = \sqrt{100} = 10$
! $AB = \sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$
= Un milieu, puis une extrémité
Calcule les coordonnées du milieu $I$ de $[CD]$ avec $C(-3 ; 5)$ et $D(7 ; 1)$.
$M(2 ; 0)$ est le milieu de $[EF]$ avec $E(-1 ; 4)$. Trouve $F$.
? Le milieu, c'est quel calcul que tu connais depuis longtemps ?
> $x_I = \frac{-3 + 7}{2} = 2$ et $y_I = \frac{5 + 1}{2} = 3$, donc $I(2 ; 3)$.
> $x_F = 2 \times 2 - (-1) = 5$ et $y_F = 2 \times 0 - 4 = -4$
> $F(5 ; -4)$. Vérification : la moyenne de −1 et 5 est 2, celle de 4 et −4 est 0.
= La nature d'un triangle
$K(0 ; 0)$, $L(4 ; 2)$ et $M(3 ; 4)$. Le triangle $KLM$ est-il rectangle ?
? Quel côté regardes-tu en premier ?
> $KL^2 = 4^2 + 2^2 = 20$
$LM^2 = (3 - 4)^2 + (4 - 2)^2 = 5$
$KM^2 = 3^2 + 4^2 = 25$
> $[KM]$ est le plus grand côté. On a $KM^2 = 25$ et $KL^2 + LM^2 = 20 + 5 = 25$.
> Donc $KM^2 = KL^2 + LM^2$. Donc d'après la réciproque du théorème de Pythagore, le triangle $KLM$ est rectangle en $L$.
= Quand la formule ne marche pas
Tom calcule des distances dans ce repère. A-t-il le droit ?
@grille 7 4 ; V i 1,0 3,0 rouge ; V j 1,0 1,1 bleu ; N 0.6,0.3 O
? Quels sont les deux mots cachés dans « orthonormé » ?
> Les axes sont bien perpendiculaires, mais les deux unités n'ont pas la même longueur.
> Le repère n'est pas orthonormé : Tom ne peut pas utiliser la formule de la distance.

# 2nde_ch6_lecon1.html
= Calculer
Soit $f(x) = x^2 - 3x$. Calcule l'image de −2.
Soit $g(x) = 4x - 5$. Trouve l'antécédent de 7.
? Dans quel cas remplaces-tu $x$ ? Dans quel cas résous-tu une équation ?
> $f(-2) = (-2)^2 - 3 \times (-2)$
$f(-2) = 4 + 6 = 10$
> On cherche $x$ tel que $g(x) = 7$.
~ 4x \boxed{-5} = 7 | +5 | 4x = 12 | \div 4 | x = 3
> L'antécédent de 7 par $g$ est 3.
= Lire sur une courbe
Lis l'image de 3, puis les antécédents de 3.
@ axes -2 4 -2 5 ; f (x-1)*(x-1)-1 -1.4 3.4
? Pour chaque question, de quel axe pars-tu ?
> On part de 3 sur l'axe horizontal, on monte jusqu'à la courbe : $f(3) = 3$.
> On part de 3 sur l'axe vertical et on trace une droite horizontale. Elle coupe la courbe en deux points.
> Les antécédents de 3 sont −1 et 3.
= Sur la courbe ou pas ?
Soit $h(x) = 2x^2 - 1$. Les points $P(2 ; 7)$ et $Q(-1 ; -3)$ sont-ils sur la courbe de $h$ ?
? Peux-tu répondre sans dessiner ? Comment ?
> $h(2) = 2 \times 2^2 - 1 = 7$. C'est l'ordonnée de $P$ : $P$ est sur la courbe.
> $h(-1) = 2 \times (-1)^2 - 1 = 1$. Ce n'est pas −3 : $Q$ n'est pas sur la courbe.
= Une inéquation sur un graphique
Voici la courbe d'une fonction $f$ sur $[-3 ; 3]$. Résous $f(x) < 2$.
@ axes -3 3 -3 7 ; f x*x-2 -3 3 ; seg -3 2 3 2 rouge
? Que cherches-tu : des hauteurs ou des abscisses ?
> On cherche où la courbe est **sous** la droite rouge $y = 2$.
> Elle coupe la droite aux abscisses −2 et 2.
> $S = \,]-2 ; 2[$. Les crochets sont ouverts, car l'inégalité est stricte.

# 2nde_ch6_lecon2.html
= Un dénominateur
Donne le domaine de définition de $f(x) = \frac{5}{2x - 6}$.
? Quelle question poses-tu à un dénominateur ?
> Le dénominateur ne doit pas être nul. On cherche quand $2x - 6 = 0$.
> ~ 2x \boxed{-6} = 0 | +6 | 2x = 6 | \div 2 | x = 3
> 3 est interdit. $D_f = \,]-\infty ; 3[ \,\cup\, ]3 ; +\infty[$
= Une racine carrée
Donne le domaine de définition de $g(x) = \sqrt{x + 4}$.
? Le nombre 0 est-il permis sous une racine ? Et −1 ?
> Le nombre sous la racine doit être positif ou nul : $x + 4 \geq 0$.
> ~ x \boxed{+4} \geq 0 | -4 | x \geq -4
> $D_g = [-4 ; +\infty[$. Le crochet est fermé : $\sqrt{0} = 0$ existe.
= Aucun problème
Donne le domaine de définition de $h(x) = 3x^2 - x + 1$, puis celui de $k(x) = \frac{1}{x^2 + 1}$.
? Comment sais-tu qu'il n'y a rien d'interdit ?
> $h$ n'a ni dénominateur, ni racine : on peut toujours calculer. $D_h = \mathbb{R}$
> $x^2 + 1$ n'est jamais nul, car $x^2 \geq 0$ donc $x^2 + 1 \geq 1$. $D_k = \mathbb{R}$

# 2nde_ch7_lecon1.html
= Des proportions
Dans un lycée de 800 élèves, 280 sont en 2nde. Parmi eux, 40 % font de l'espagnol.
Quelle proportion du lycée est en 2nde ? Quelle proportion du lycée représentent les élèves de 2nde qui font de l'espagnol ?
? 40 % de quoi ? Que fais-tu avec deux proportions emboîtées ?
> 280 ÷ 800 = 0,35. Les élèves de 2nde représentent 35 % du lycée.
> 0,35 × 0,40 = 0,14
> C'est 14 % du lycée.
= Une évolution
Un vélo passe de 250 € à 210 €. Quel est le taux d'évolution ? Quel est le coefficient multiplicateur ?
? Par quel prix divises-tu : celui du début ou celui de la fin ?
> $t = \frac{V_f - V_i}{V_i} = \frac{210 - 250}{250}$
> $t = \frac{-40}{250} = -0,16$. C'est une baisse de 16 %.
> $CM = 1 + t = 1 - 0,16 = 0,84$. Vérification : 250 × 0,84 = 210.
= Du coefficient au taux
Que veulent dire « multiplier par 1,07 » ; « multiplier par 0,6 » ; « multiplier par 3 » ?
? Quel nombre compares-tu toujours au coefficient ?
> $1,07 - 1 = 0,07$ : une hausse de 7 %.
> $0,6 - 1 = -0,4$ : une baisse de 40 %.
> $3 - 1 = 2$ : une hausse de 200 %.
= Deux évolutions de suite
Un prix augmente de 20 %, puis baisse de 20 %. Revient-il au prix de départ ?
? Pourquoi ne peut-on pas ajouter les pourcentages ?
> Les coefficients sont 1,20 et 0,80.
> 1,20 × 0,80 = 0,96
> $0,96 - 1 = -0,04$ : au total, le prix a baissé de 4 %. Il ne revient pas au départ.
= Revenir au départ
Un prix a baissé de 50 %. De quel pourcentage doit-il augmenter pour revenir au prix de départ ?
? Que fais-tu avec le coefficient pour « remonter le chemin » ?
> La baisse a pour coefficient 0,50.
> On prend l'inverse : $\frac{1}{0,50} = 2$
> $2 - 1 = 1$ : il faut une hausse de 100 %.

# 2nde_ch8_lecon1.html
= Lire et calculer
On a $A(1 ; 4)$ et $B(5 ; 1)$. Calcule les coordonnées de $\overrightarrow{AB}$, puis sa norme (sa longueur), dans un repère orthonormé.
? Quel point vient en premier dans la soustraction ?
> $\overrightarrow{AB}\binom{5 - 1}{1 - 4}$, donc $\overrightarrow{AB}\binom{4}{-3}$ : 4 vers la droite, 3 vers le bas.
> $AB = \sqrt{4^2 + (-3)^2} = \sqrt{25} = 5$
= Le quatrième point
On a $E(-1 ; 2)$, $F(3 ; 3)$ et $G(4 ; 6)$. Trouve $H$ pour que $EFGH$ soit un parallélogramme.
@grille 9 7 ; S 3,2 7,3 ; S 7,3 8,6 ; P E 3,2 ; P F 7,3 ; P G 8,6
? Dans quel ordre écris-tu les lettres de l'égalité ?
> $EFGH$ est un parallélogramme si et seulement si $\overrightarrow{EF} = \overrightarrow{HG}$.
> $\overrightarrow{EF}\binom{4}{1}$ et $\overrightarrow{HG}\binom{4 - x_H}{6 - y_H}$
> $4 - x_H = 4$ donne $x_H = 0$, et $6 - y_H = 1$ donne $y_H = 5$. Donc $H(0 ; 5)$.
= La relation de Chasles
Simplifie $\overrightarrow{RS} + \overrightarrow{ST}$, puis $\overrightarrow{MN} - \overrightarrow{PN}$.
? Quelle lettre disparaît ? À quelle condition ?
> $\overrightarrow{R\R{S}} + \overrightarrow{\R{S}T} = \overrightarrow{RT}$
> Soustraire un vecteur, c'est ajouter son opposé : $\overrightarrow{MN} - \overrightarrow{PN} = \overrightarrow{MN} + \overrightarrow{NP}$
> $= \overrightarrow{MP}$
= Alignés ou pas ?
On a $A(0 ; 1)$, $B(2 ; 4)$ et $C(6 ; 10)$. Les points $A$, $B$ et $C$ sont-ils alignés ?
? Quels sont les deux vecteurs à comparer ? Pourquoi partent-ils du même point ?
> $\overrightarrow{AB}\binom{2}{3}$ et $\overrightarrow{AC}\binom{6}{9}$
> $2 \times 9 - 3 \times 6 = 18 - 18 = 0$ : les vecteurs sont colinéaires. On voit aussi que $\overrightarrow{AC} = 3\overrightarrow{AB}$.
> Donc les points $A$, $B$ et $C$ sont alignés.

# 2nde_ch9_lecon1.html
= La reconnaître
Parmi ces fonctions, lesquelles sont affines ? Lesquelles sont linéaires ? Donne $a$ et $b$.
$f(x) = 4 - 3x$ ; $g(x) = \frac{x}{2}$ ; $h(x) = x^2 + 1$
? Quel nombre est « collé » à $x$ ?
> $f(x) = -3x + 4$ est affine : $a = -3$ et $b = 4$.
> $g(x) = \frac{1}{2}x + 0$ est affine et même linéaire : $a = \frac{1}{2}$ et $b = 0$.
> $h$ n'est pas affine : il y a un $x^2$.
= La tracer
Trace la droite qui représente $f(x) = \frac{2}{3}x - 1$ avec la méthode de l'escalier.
? Que dit le numérateur ? Que dit le dénominateur ?
> On place le point de départ : $b = -1$, donc le point (0 ; −1).
> $a = \frac{2}{3}$ : on avance de 3 et on monte de 2.
@ axes -2 5 -3 3 ; f 2/3*x-1 -2 5 ; esc 0 -1 3 2 ; pt _ 0 -1 ; pt _ 3 1
> $a = \frac{2}{3}$ est positif : la fonction est croissante.
= La retrouver
Une fonction affine $g$ vérifie $g(1) = 7$ et $g(4) = -5$. Trouve $g(x)$.
? Que cherches-tu en premier : $a$ ou $b$ ?
> $a = \frac{-5 - 7}{4 - 1} = \frac{-12}{3} = -4$. Donc $g(x) = -4x + b$.
> On utilise $g(1) = 7$ : $7 = -4 \times 1 + b$
~ 7 = \boxed{-4} + b | +4 | 11 = b
> $g(x) = -4x + 11$. Vérification : $g(4) = -16 + 11 = -5$.
= Une situation
Une bougie de 18 cm raccourcit de 2,5 cm par heure. Exprime sa hauteur $h(x)$ après $x$ heures. $h$ est-elle croissante ?
? Où retrouves-tu $a$ et $b$ dans l'histoire ?
> $h(x) = 18 - 2,5x$ : le départ est $b = 18$, le changement par heure est $a = -2,5$.
> $a$ est négatif : $h$ est décroissante. C'est logique, la bougie raccourcit.

# 2nde_ch10_lecon1.html
= Lire et tracer
Donne la pente $m$ et l'ordonnée à l'origine $p$ de la droite d'équation $y = -2x + 3$. Trace-la. Le point $A(5 ; -7)$ est-il dessus ?
? Que remplaces-tu pour savoir si un point est sur la droite ?
> $m = -2$ et $p = 3$. On part de (0 ; 3), on avance de 1 et on descend de 2.
@ axes -1 4 -3 4 ; f -2*x+3 -0.5 3 ; esc 0 3 1 -2 ; pt _ 0 3 ; pt _ 1 1
> Pour $x = 5$ : $-2 \times 5 + 3 = -7$. C'est l'ordonnée de $A$ : il est sur la droite.
= Avec deux points
Trouve l'équation de la droite $(BC)$ avec $B(2 ; 1)$ et $C(6 ; 3)$.
? « Arrivée moins départ » : en haut, ce sont les $x$ ou les $y$ ?
> $m = \frac{3 - 1}{6 - 2} = \frac{2}{4} = \frac{1}{2}$. Donc $y = \frac{1}{2}x + p$.
> Avec $B$ : $1 = \frac{1}{2} \times 2 + p$, soit $1 = 1 + p$. Donc $p = 0$.
> $y = \frac{1}{2}x$. Vérification avec $C$ : $\frac{1}{2} \times 6 = 3$.
= Verticale, horizontale, parallèle
Donne l'équation de la droite verticale qui passe par $D(4 ; -1)$, puis celle de la parallèle à la droite d'équation $y = 5x - 2$ qui passe par $E(1 ; 9)$.
? Pourquoi une droite verticale n'a-t-elle pas de pente ?
> Verticale : tous ses points ont la même abscisse. Son équation est $x = 4$.
> Parallèle : même pente, donc $y = 5x + p$.
> Avec $E$ : $9 = 5 \times 1 + p$, donc $p = 4$. L'équation est $y = 5x + 4$.
= Équation cartésienne
Une droite $d$ a pour équation $3x + 2y - 8 = 0$. Donne un vecteur directeur, puis écris l'équation sous la forme $y = mx + p$.
? Quel nombre change de signe dans le vecteur directeur ?
> $a = 3$ et $b = 2$. Un vecteur directeur est $\vec{u}(-b ; a)$, donc $\vec{u}(-2 ; 3)$.
> On isole $y$ : $2y = -3x + 8$
> $y = -\frac{3}{2}x + 4$. La pente est bien $\frac{3}{-2}$, comme pour $\vec{u}$.

# 2nde_ch11_lecon1.html
= Dresser un tableau de variations
Dresse le tableau de variations de cette fonction sur $[-2 ; 4]$.
@ axes -2 4 -2 4 ; f x<=1?-0.5*(x-1)*(x-1)+3:3-4*(3*(x-1)*(x-1)/9-2*(x-1)*(x-1)*(x-1)/27) -2 4 ; pt _ -2 -1.5 ; pt _ 1 3 ; pt _ 4 -1
? Qu'écris-tu au bout de chaque flèche ?
> La courbe monte jusqu'à $x = 1$, puis elle descend.
> @signes -2 1 4 ; f(x) : -1,5 ↗ 3 ↘ -1
> Le maximum est 3. Il est atteint pour $x = 1$.
= Dresser un tableau de signes
Dresse le tableau de signes de $g(x) = -2x + 6$.
? Comment sais-tu si on commence par + ou par − ?
> On cherche quand $g(x) = 0$ : $-2x + 6 = 0$ donne $x = 3$.
> $a = -2$ est négatif : + avant 3, puis − après.
@signes -∞ 3 +∞ ; g(x) : + 0 -
> Test : $g(0) = 6$, c'est bien positif avant 3.
= Un produit
Résous $(x + 1)(x - 4) \leq 0$.
? Pourquoi ne peut-on pas juste résoudre deux petites inéquations ?
> $x + 1$ s'annule en −1. $x - 4$ s'annule en 4.
> @signes -∞ -1 4 +∞ ; x+1 : - 0 + | + ; x-4 : - | - 0 + ; (x+1)(x-4) : + 0 - 0 +
> On lit où le produit est négatif ou nul : $S = [-1 ; 4]$.
= Un quotient
Dresse le tableau de signes de $q(x) = \frac{x - 5}{x + 2}$. Quand a-t-on $q(x) \geq 0$ ?
? Que veut dire la double barre ? Où la mets-tu ?
> −2 est interdit : le dénominateur serait nul. $q(x) = 0$ pour $x = 5$.
> @signes -∞ -2 5 +∞ ; x-5 : - | - 0 + ; x+2 : - 0 + | + ; q(x) : + ‖ - 0 +
> $q(x) \geq 0$ pour $x \in \,]-\infty ; -2[ \,\cup\, [5 ; +\infty[$. Le crochet est ouvert en −2.

# 2nde_ch12_lecon1.html
= Associer
Quelle courbe est celle de la fonction carré ? Racine carrée ? Cube ? Donne le sens de variation de chacune.
@ axes -3 5 -3 4 ; f x*x -2 2 ; f x>=0?Math.sqrt(x):0/0 0.001 5 vert ; f x*x*x -1.45 1.6 rouge ; T -2.2 2.6 A ; T 4.3 2.7 B ; T -1.7 -2.3 C
? Laquelle change de sens ? Laquelle ne commence qu'à 0 ?
> A est la fonction carré : décroissante sur $]-\infty ; 0]$, puis croissante sur $[0 ; +\infty[$.
> B est la fonction racine carrée : croissante sur $[0 ; +\infty[$. Elle n'existe pas avant 0.
> C est la fonction cube : croissante sur $\mathbb{R}$.
= Comparer sans calculer
Compare $(-7)^2$ et $(-5)^2$, puis $\frac{1}{3}$ et $\frac{1}{8}$, puis $\sqrt{10}$ et $\sqrt{12}$.
? Quand le signe < se retourne-t-il ?
> $-7 < -5$ et la fonction carré est décroissante sur $]-\infty ; 0]$ : l'ordre change. $(-7)^2 > (-5)^2$
> 3 < 8 et la fonction inverse est décroissante sur $]0 ; +\infty[$ : l'ordre change. $\frac{1}{3} > \frac{1}{8}$
> 10 < 12 et la fonction racine carrée est croissante : l'ordre est gardé. $\sqrt{10} < \sqrt{12}$
= Des équations
Résous $x^2 = 25$ ; $\frac{1}{x} = 4$ ; $\sqrt{x} = 6$ ; $\sqrt{x} = -2$ et $x^3 = -8$.
? Laquelle a deux solutions ? Laquelle n'en a pas ?
> $x^2 = 25$ : deux solutions, −5 et 5.
> $\frac{1}{x} = 4$ : $x = \frac{1}{4}$.
$\sqrt{x} = 6$ : $x = 6^2 = 36$.
> $\sqrt{x} = -2$ : aucune solution, une racine carrée n'est jamais négative.
$x^3 = -8$ : $x = -2$, car $(-2)^3 = -8$.
= Des inéquations
Résous $x^2 < 9$ et $\frac{1}{x} > 5$. Fais un petit croquis pour chacune.
? Pourquoi « $x < 3$ » n'est pas la bonne réponse à $x^2 < 9$ ?
> $x^2 < 9$ : la parabole est sous la hauteur 9 entre −3 et 3. $S = \,]-3 ; 3[$
> $\frac{1}{x} > 5$ : $x$ est forcément positif.
> La fonction inverse est décroissante, l'ordre change : $x < \frac{1}{5}$. $S = \left]0 ; \frac{1}{5}\right[$

# 2nde_ch13_lecon1.html
= Résumer une série
Minutes de trajet de 10 élèves : 12 ; 5 ; 30 ; 8 ; 15 ; 10 ; 25 ; 5 ; 20 ; 10.
Calcule la moyenne, la médiane et l'étendue.
? Que fais-tu à la série avant de chercher la médiane ?
> Somme : 140. Moyenne : 140 ÷ 10 = 14 min
> On range : 5 ; 5 ; 8 ; 10 ; 10 ; 12 ; 15 ; 20 ; 25 ; 30.
> 10 valeurs (pair) : la médiane est la moyenne de la 5e et de la 6e. (10 + 12) ÷ 2 = 11 min
> Étendue : 30 − 5 = 25 min
= Les quartiles
Avec la même série rangée, trouve $Q_1$, $Q_3$ et l'écart interquartile. Trace la boîte à moustaches.
? Quand le rang n'est pas entier, que fais-tu ? As-tu le droit de faire une moyenne ?
> 10 ÷ 4 = 2,5 : on prend la 3e valeur. $Q_1 = 8$
> 3 × 10 ÷ 4 = 7,5 : on prend la 8e valeur. $Q_3 = 20$
> Écart interquartile : 20 − 8 = 12 min
@ boite 5 8 11 20 30
= Expliquer avec des mots
Que veut dire $Q_1 = 8$ pour ces élèves ? Et la médiane 11 ?
? Quel mot reviens-tu toujours mettre : « au moins » ou « exactement » ?
> Au moins un quart des élèves mettent 8 minutes ou moins.
> Il y a autant d'élèves qui mettent moins de 11 minutes que d'élèves qui mettent plus de 11 minutes.
= Une valeur extrême
L'élève qui mettait 30 min déménage : il met maintenant 90 min. Qu'est-ce qui change : la moyenne, la médiane, l'étendue, l'écart interquartile ?
? Lesquels sont solides ? Lesquels se laissent tromper ?
> Moyenne : 200 ÷ 10 = 20 min. Étendue : 90 − 5 = 85 min. Elles changent beaucoup.
> La médiane et les quartiles ne changent pas : ils ne regardent pas la dernière valeur.
= Comparer deux séries
Équipe A : moyenne 12, écart-type 1. Équipe B : moyenne 12, écart-type 6. Laquelle est la plus régulière ?
? Que mesure l'écart-type, en trois mots à toi ?
> L'équipe A : son écart-type est petit, ses résultats sont proches de 12.
> Les résultats de l'équipe B sont très dispersés. Les moyennes seules ne le montraient pas.

# 2nde_ch14_lecon1.html
= Le bon calcul
On lance un dé équilibré à 12 faces, numérotées de 1 à 12. Quelle est la probabilité de l'évènement $A$ : « obtenir un multiple de 4 » ?
? Quel mot de l'énoncé te donne le droit de compter les issues ?
> Le dé est équilibré : les 12 issues sont équiprobables.
> $A = \{4 ; 8 ; 12\}$ : 3 issues favorables.
> $P(A) = \frac{3}{12} = \frac{1}{4}$
= Une loi incomplète
Une roue truquée donne : |Couleur|Rouge|Bleu|Vert||Probabilité|0,5|0,3|?
Trouve la probabilité du vert, puis celle de « rouge ou vert ».
? Pourquoi n'est-ce pas $\frac{1}{3}$ ?
> La somme des probabilités vaut 1 : $1 - 0,5 - 0,3 = 0,2$
> $P(\text{rouge ou vert}) = 0,5 + 0,2 = 0,7$. C'est aussi 1 − 0,3.
= Et, ou, contraire
Avec le dé à 12 faces : $A$ est « obtenir un multiple de 4 » et $B$ est « obtenir plus de 7 ». Décris $A \cap B$ et calcule sa probabilité. Calcule $P(A \cup B)$, puis $P(\overline{A})$.
? Pourquoi faut-il soustraire quelque chose dans $P(A \cup B)$ ?
> $B = \{8 ; 9 ; 10 ; 11 ; 12\}$ et $A \cap B = \{8 ; 12\}$. $P(A \cap B) = \frac{2}{12}$
> $P(A \cup B) = P(A) + P(B) - P(A \cap B) = \frac{3}{12} + \frac{5}{12} - \frac{2}{12}$
> $P(A \cup B) = \frac{6}{12} = \frac{1}{2}$
> $P(\overline{A}) = 1 - P(A) = 1 - \frac{1}{4} = \frac{3}{4}$
= Deux tirages
Un sac contient 1 boule rouge et 1 boule verte. On tire une boule, on la remet, on recommence. Quelle est la probabilité d'avoir deux couleurs différentes ?
? Quel dessin fais-tu pour ne rien oublier ?
> On fait un arbre. Il y a 4 issues équiprobables : $RR$ ; $RV$ ; $VR$ ; $VV$.
> Deux issues conviennent : $RV$ et $VR$. La probabilité est $\frac{2}{4} = \frac{1}{2}$.

# 2nde_ch14_lecon2.html
= Parmi qui ?
|  |Judo|Pas judo|Total||Filles|30|50|80||Garçons|45|75|120||Total|75|125|200
Quelle est la fréquence des filles qui font du judo dans tout le club ? Parmi les filles ? Quelle est la part des filles parmi les judokas ?
? Quel mot de la question te donne le nombre du bas ?
> Dans tout le club : $\frac{30}{200} = 0,15$
> **Parmi** les filles : $\frac{30}{80} = 0,375$
> **Parmi** les judokas : $\frac{30}{75} = 0,4$
= Sachant que
On choisit un membre au hasard. $F$ est « c'est une fille » et $J$ est « il fait du judo ». Traduis $P_J(F)$ par une phrase, puis calcule-le avec la formule.
? Que veut dire la petite lettre écrite en bas ?
> C'est la probabilité que ce soit une fille, **sachant que** la personne fait du judo.
> $P_J(F) = \frac{P(F \cap J)}{P(J)} = \frac{0,15}{0,375}$
> $P_J(F) = 0,4$. On retrouve $\frac{30}{75}$.
= Un arbre
Il pleut un jour sur cinq. Quand il pleut, Sam prend le bus avec une probabilité de 0,9. Sinon, il le prend avec une probabilité de 0,3.
Fais l'arbre, puis calcule la probabilité que Sam prenne le bus. On note $A$ : « il pleut » et $B$ : « il prend le bus ».
? Le long d'un chemin, que fais-tu ? Et avec deux chemins ?
> @ arbre A 0,2 0,9 0,1 ; Ā 0,8 0,3 0,7
> Chemin 1 : 0,2 × 0,9 = 0,18
Chemin 2 : 0,8 × 0,3 = 0,24
> $P(B) = 0,18 + 0,24 = 0,42$
= Le piège des faux positifs
Une maladie touche 2 % des gens. Le test est positif pour 95 % des malades, et aussi, par erreur, pour 10 % des non malades. Imagine 1 000 personnes. Un test positif veut-il dire « malade » ?
? Pourquoi est-ce plus clair avec 1 000 personnes qu'avec des pourcentages ?
> 20 malades : 19 tests positifs. 980 non malades : 98 tests positifs par erreur.
> En tout : 19 + 98 = 117 tests positifs.
> $\frac{19}{117} \approx 0,16$. Parmi les tests positifs, seulement 16 % des gens sont malades.
= Beaucoup d'essais
On lance une punaise 10 fois, puis 10 000 fois. Elle tombe pointe en l'air 7 fois, puis 6 120 fois. Quelle probabilité choisis-tu ?
? À quelle fréquence fais-tu le plus confiance ?
> 7 ÷ 10 = 0,7 et 6 120 ÷ 10 000 = 0,612
> On choisit environ 0,61 : avec beaucoup d'essais, la fréquence se rapproche de la probabilité.

# 2nde_ch15_lecon1.html
= Des boîtes qui changent
Qu'affiche ce programme ?
@ code a = 5|b = a + 2|a = a * 3|print(a, b)
? Que veut dire le signe = dans un programme ?
> Ligne 2 : b vaut 5 + 2 = 7.
> Ligne 3 : on calcule avec l'ancien a, puis on range le résultat dans a. a vaut 15.
> Il affiche 15 7. La boîte b n'a pas changé.
= Si… sinon
Ce programme compte 9 € à partir de 18 ans, et 6 € avant. Trouve les deux erreurs.
@ code age = input("Ton âge ? ")|if age => 18:|    print(9)|else:|    print(6)
? Quelles sont les deux erreurs que TU risques de faire ?
> input() donne toujours un texte. Il faut le transformer en nombre : age = int(input("Ton âge ? "))
> « Supérieur ou égal » s'écrit >= et pas =>.
= Répéter
Combien vaut s à la fin ? Quels nombres prend i ?
@ code s = 0|for i in range(1, 5):|    s = s + i|print(s)
? Le dernier nombre de range est-il compris ?
> i prend les valeurs 1 ; 2 ; 3 ; 4. Le 5 est exclu.
> s vaut 1, puis 3, puis 6, puis 10.
> Il affiche 10, une seule fois : le print n'est pas décalé, il est hors de la boucle.
= Tant que
Combien de fois la boucle tourne-t-elle ? Qu'affiche le programme ?
@ code n = 0|p = 100|while p > 20:|    p = p / 2|    n = n + 1|print(n)
? Qu'arriverait-il si tu oubliais la ligne p = p / 2 ?
> p vaut 100, puis 50, puis 25, puis 12,5. À 12,5, la condition est fausse : on sort.
> La boucle tourne 3 fois. Il affiche 3.
= Une fonction
Écris une fonction aire(L, l) qui **renvoie** l'aire d'un rectangle. Comment afficher l'aire d'un rectangle de 6 sur 4 ?
? Quelle différence entre return et print ?
> @ code def aire(L, l):|    return L * l
> @ code print(aire(6, 4))
Le programme affiche 24.

# 2nde_ch16_lecon1.html
= Avec des multiples
Prouve que la somme de deux multiples de 5 est un multiple de 5.
? Pourquoi faut-il deux lettres différentes, k et k′ ?
> Soit $a = 5k$ et $b = 5k'$, avec $k$ et $k'$ entiers.
> $a + b = 5k + 5k' = 5(k + k')$
> $k + k'$ est un entier, donc $a + b$ est un multiple de 5.
= Le carré d'un nombre pair
Prouve que le carré d'un nombre pair est toujours pair.
? Comment écris-tu « pair » avec une lettre ? Et « impair » ?
> Soit $n = 2k$, avec $k$ entier.
> $n^2 = (2k)^2 = 4k^2 = 2 \times 2k^2$
> $2k^2$ est un entier, donc $n^2$ est pair.
= Par l'absurde
Prouve que $\frac{1}{9}$ n'est pas un nombre décimal. Commence par : « Supposons que… »
? Que cherches-tu à obtenir à la fin d'un raisonnement par l'absurde ?
> Supposons que $\frac{1}{9}$ soit décimal. Alors $\frac{1}{9} = \frac{k}{10^n}$, avec $k$ et $n$ entiers.
> Donc $10^n = 9k$ : $10^n$ serait un multiple de 9.
> Or la somme des chiffres de $10^n$ est 1 : il n'est pas divisible par 9. C'est une contradiction.
> Donc $\frac{1}{9}$ n'est pas décimal.
= Un sens de variation
Soit $f(x) = -2x + 5$. Prends deux réels $a < b$. Prouve que $f$ est décroissante.
? De quel nombre étudies-tu le signe ?
> $f(a) - f(b) = (-2a + 5) - (-2b + 5) = -2(a - b)$
> $a < b$, donc $a - b < 0$. Or $-2 < 0$ : le produit de deux nombres négatifs est positif.
> $f(a) - f(b) > 0$, donc $f(a) > f(b)$ : l'ordre change. $f$ est décroissante.
= Quelle courbe est au-dessus ?
Pour $x > 1$, compare $x^2$ et $x$. Et pour $0 < x < 1$ ?
? Quelle est l'idée commune avec l'exemple précédent ?
> On étudie le signe de la différence : $x^2 - x = x(x - 1)$.
> Si $x > 1$ : les deux facteurs sont positifs, donc $x^2 > x$.
> Si $0 < x < 1$ : $x - 1$ est négatif, donc $x^2 < x$.
`);
