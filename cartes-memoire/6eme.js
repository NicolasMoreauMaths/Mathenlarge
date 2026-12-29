MelCartes.ajoute('6eme', String.raw`
# Fraction et partage | nombres
? Dans une fraction, que compte le dénominateur ?
! Le nombre de parts égales dans l'unité.
* Dans $\frac{3}{5}$, l'unité est partagée en 5 parts.
? Dans une fraction, que compte le numérateur ?
! Le nombre de parts choisies.
* Dans $\frac{3}{5}$, on prend 3 parts.
? Quelle fraction de l'unité est coloriée ?
@ barre 5 3
! $\frac{3}{5}$ de l'unité.
* 5 parts dans l'unité (dénominateur), 3 parts choisies (numérateur).
? Combien de cinquièmes faut-il pour faire 1 unité ?
! Il en faut 5 : $\frac{5}{5}=1$.
* De même, $\frac{10}{5}=2$ unités.
? À quoi reconnais-tu une fraction plus grande que 1 ?
! Son numérateur est plus grand que son dénominateur : on prend plus de parts qu'il n'y en a dans une unité.
* $\frac{7}{5}=1+\frac{2}{5}$
? Que fait-on pour prendre une fraction d'une quantité ?
! On multiplie la fraction par la quantité.
* $\frac{3}{4}$ de 20 : $\frac{3}{4}\times 20 = 15$
? Calcule de tête $\frac{2}{3}$ de 12 €.
! 8 €
* Le tiers de 12 € est 4 €. Deux tiers, c'est $2\times 4=8$ €.
? Les parts d'un partage ne sont pas égales. Que vaut une part ?
! On ne peut pas le dire avec une fraction : il faut des parts égales.
* C'est le piège classique : compter les morceaux sans regarder leur taille.

# Eléments de géométrie | geometrie
? Quelle différence y a-t-il entre $(AB)$, $[AB]$ et $[AB)$ ?
! $(AB)$ : la droite, sans début ni fin.
$[AB]$ : le segment, limité par A et B.
$[AB)$ : la demi-droite d'origine A.
? Dans la notation d'une demi-droite, quelle lettre écrit-on en premier ?
! L'origine, toujours.
* $[EF)$ et $[FE)$ ne sont pas les mêmes demi-droites.
? Que veut dire « des points alignés » ?
! Ils appartiennent à une même droite.
? Comment note-t-on ce tracé ?
@ geo P A 0,0 b + ; P B 5,1.5 b + ; HD A B
! $[AB)$
* Il part de A et se prolonge à l'infini du côté de B.
? Comment note-t-on ce tracé ?
@ geo P A 0,0 b + ; P B 4,1 b + ; D A B
! $(AB)$ : c'est une droite, on la prolonge à l'infini dans les deux sens.
? Que signifie ce codage ?
@ geo P A 0,0 b ; P I 3,0 b ; P B 6,0 b ; S A B ; M A I 1 ; M I B 1
! Les segments $[AI]$ et $[IB]$ ont la même longueur.
* On l'écrit : AI = IB.
? Que signifie le petit carré dessiné ici ?
@ geo P A 0,0 b ; P B 5,0 b ; P C 0,3.5 l ; S A B ; S A C ; R B A C
! Un angle droit : les deux droites sont perpendiculaires.
? À quoi sert un dessin à main levée ?
! À noter toutes les informations avec des codages, avant de tracer la figure aux instruments.

# Fraction nombre | nombres
? Comment place-t-on $\frac{a}{b}$ sur une demi-droite graduée ?
! On partage l'unité en $b$ segments de même longueur, puis on reporte $a$ fois cette longueur à partir de zéro.
? Quelle est l'abscisse du point A ?
@ grad 0 2 4 | A 5/4
! $\frac{5}{4}$
* L'unité est partagée en 4 : chaque petit intervalle vaut $\frac14$. On en compte 5.
? Quelle est l'abscisse du point B ?
@ grad 0 2 3 | B 2/3
! $\frac{2}{3}$
* L'unité est partagée en 3, et on compte 2 intervalles à partir de zéro.
? Qu'est-ce que « encadrer une fraction à l'unité » ?
! Trouver les deux nombres entiers qui se suivent et entre lesquels elle se trouve.
* $2 < \frac{7}{3} < 3$
? Encadre $\frac{17}{5}$ entre deux entiers qui se suivent.
! $3 < \frac{17}{5} < 4$
* $3=\frac{15}{5}$ et $4=\frac{20}{5}$
? Comment obtient-on une fraction égale à une autre ?
! On multiplie (ou on divise) le numérateur ET le dénominateur par un même nombre non nul.
* $\frac{2}{3}=\frac{2\times 4}{3\times 4}=\frac{8}{12}$
? Complète : $\frac{3}{4}=\frac{?}{20}$
! $\frac{3}{4}=\frac{15}{20}$
* On a multiplié le dénominateur par 5, donc le numérateur aussi.

# Distance, Cercle et Disque | geometrie
? Qu'est-ce qu'un cercle de centre O ?
! L'ensemble des points situés à la même distance du point O. Cette distance est le rayon.
? Quelle différence y a-t-il entre un cercle et un disque ?
! Le cercle est le contour. Le disque est la surface : tous les points situés à l'intérieur ou sur le contour.
* Pour un point M du disque : OM $\leqslant$ rayon.
? Comment s'appelle chaque segment tracé en couleur ?
@ geo P O 0,0 b + ; C O 3 ; P A -2.6,1.5 l ; P B 2.6,-1.5 r ; P C 0,3 t ; P D 2.95,0.5 r ; S A B rouge ; S C D bleu
! $[AB]$, en rouge : un diamètre (il passe par le centre).
$[CD]$, en bleu : une corde.
? Quel lien y a-t-il entre le rayon et le diamètre ?
! La longueur du diamètre est le double de celle du rayon.
* Rayon 4 cm, diamètre 8 cm.
? M et N appartiennent à un même cercle de centre O. Que peux-tu écrire ?
! OM = ON
* Tous les points d'un cercle sont à la même distance du centre.
? On sait que OM = ON = 5 cm. Que peux-tu dire de M et N ?
! Ils appartiennent au cercle de centre O et de rayon 5 cm.
? Où sont tous les points situés à moins de 3 cm d'un point A ?
! À l'intérieur du cercle de centre A et de rayon 3 cm.
? Que veut dire « équidistants » ?
! À la même distance.
* A et B sont équidistants de O : OA = OB.

# Les nombres décimaux | nombres
? Combien faut-il de centièmes pour faire une unité ?
! 100 centièmes.
* $1=\frac{10}{10}=\frac{100}{100}=\frac{1\,000}{1\,000}$
? Un centième est combien de fois plus petit qu'un dixième ?
! 10 fois plus petit.
* $\frac{1}{10}=\frac{10}{100}$
? Écris $\frac{1}{10}$, $\frac{1}{100}$ et $\frac{1}{1\,000}$ avec une virgule.
! $0{,}1$ ; $0{,}01$ ; $0{,}001$
? Dans $47{,}936$, quel est le chiffre des centièmes ?
! 3
* 9 est le chiffre des dixièmes, 3 celui des centièmes, 6 celui des millièmes.
? Écris $\frac{374}{100}$ avec une virgule.
! $3{,}74$
* 300 centièmes font 3 unités. Il reste 74 centièmes.
? Écris $5{,}08$ sous la forme d'une fraction décimale.
! $\frac{508}{100}$
? Que peut-on dire de $4{,}5$ et de $4{,}50$ ?
! C'est le même nombre : 5 dixièmes font 50 centièmes.
? Qu'est-ce qu'une fraction décimale ?
! Une fraction dont le dénominateur est 10, 100, 1 000…
* $\frac{27}{100}$

# Médiatrice d'un segment | geometrie
? Qu'est-ce que la médiatrice d'un segment $[AB]$ ?
! La droite qui passe par le milieu de $[AB]$ et qui est perpendiculaire à $[AB]$.
? Comment s'appelle la droite $(d)$ ?
@ geo P A 0,0 b ; P B 6,0 b ; P I 3,0 br ; Q 3,-1.6 ; Q 3,3 ; S A B ; S q1 q2 rouge ; R B I q2 ; M A I 1 ; M I B 1 ; T 3.4,2.7 (d)
! La médiatrice du segment $[AB]$.
* Elle passe par le milieu I et elle est perpendiculaire à $[AB]$.
? M est sur la médiatrice de $[AB]$. Que peux-tu écrire ?
! MA = MB
* Si un point est sur la médiatrice d'un segment, alors il est à égale distance des extrémités de ce segment.
? On sait que MA = MB. Où se trouve M ?
! Sur la médiatrice du segment $[AB]$.
? Au compas, comment trace-t-on la médiatrice de $[AB]$ ?
! On trace deux arcs de cercle de même rayon, l'un de centre A, l'autre de centre B. Ils se coupent en deux points C et D : la médiatrice est la droite $(CD)$.
? Que peut-on dire des trois médiatrices d'un triangle ?
! Elles sont concourantes : elles se coupent en un même point.
? Quel est le centre du cercle circonscrit à un triangle ?
! Le point où se coupent les médiatrices des côtés.
* Ce cercle passe par les trois sommets du triangle.

# Divisibilité | nombres
? Dans une division euclidienne, quelle égalité relie les quatre nombres ?
! dividende = diviseur × quotient + reste
avec reste < diviseur
? $13 = 4\times 3 + 1$ est la division euclidienne de 13 par 4. Nomme chaque nombre.
! 13 : dividende. 4 : diviseur. 3 : quotient. 1 : reste.
? $23 = 5\times 3 + 8$. Pourquoi n'est-ce pas la division euclidienne de 23 par 5 ?
! Le reste, 8, est plus grand que le diviseur, 5.
* La bonne égalité est $23=5\times 4+3$.
? Comment reconnaît-on un nombre divisible par 2 ? par 5 ? par 10 ?
! Par 2 : il se termine par 0, 2, 4, 6 ou 8.
Par 5 : il se termine par 0 ou 5.
Par 10 : il se termine par 0.
? Comment reconnaît-on un nombre divisible par 3 ? par 9 ?
! Par 3 : la somme de ses chiffres est dans la table de 3.
Par 9 : la somme de ses chiffres est dans la table de 9.
* $135$ : $1+3+5=9$, donc 135 est divisible par 3 et par 9.
? 24 est un multiple de 6. Comment le dire avec le mot « diviseur » ?
! 6 est un diviseur de 24.
* En effet, $24=6\times 4$.
? Que vaut le reste quand un nombre est divisible par un autre ?
! 0 : on dit que le partage est exact.

# Angles | geometrie
? Quel est le nom de cet angle ?
@ geo P A 0,0 l ; P B 5,0.4 b ; P C 3.4,3.2 l ; HS A B ; HS A C ; A B A C
! $\widehat{BAC}$ ou $\widehat{CAB}$
* La lettre du sommet est toujours au milieu.
? Quel est le sommet de l'angle $\widehat{RST}$ ? Quels sont ses côtés ?
! Sommet : S. Côtés : les demi-droites $[SR)$ et $[ST)$.
? Combien mesure un angle droit ? un angle plat ?
! Angle droit : 90°. Angle plat : 180°.
? Qu'est-ce qu'un angle aigu ? un angle obtus ?
! Aigu : entre 0° et 90°.
Obtus : entre 90° et 180°.
? Où place-t-on le rapporteur pour mesurer un angle ?
! Son centre sur le sommet de l'angle, et sa ligne de foi sur un côté de l'angle.
? Sur un rapporteur, quelle graduation faut-il lire ?
! Celle qui part de 0° sur le côté aligné.
* Contrôle : si l'angle est aigu, tu dois lire moins de 90°.
? Un angle a l'air plus petit qu'un angle droit, et tu lis 130°. Que s'est-il passé ?
! Tu as lu la mauvaise graduation. La bonne mesure est 50°.
* $180-130=50$

# Angles partie 2 | geometrie
? À quelles trois conditions deux angles sont-ils adjacents ?
! Ils ont le même sommet, un côté commun, et ils sont situés de part et d'autre de ce côté.
? Quelle propriété ont deux angles opposés par le sommet ?
! Ils ont la même mesure.
? Combien mesure l'angle marqué d'un « ? » ?
@ geo Q -4,-1.4 ; Q 4,1.4 ; Q -3,2.4 ; Q 3,-2.4 ; S q1 q2 ; S q3 q4 ; P O 0,0 ; A q2 O q4 58° ; A q1 O q3 ?
! 58°
* Les deux angles sont opposés par le sommet, donc ils ont la même mesure.
? Que veut dire « angles complémentaires » ?
! La somme de leurs mesures est égale à 90°.
* 30° et 60° sont complémentaires.
? Que veut dire « angles supplémentaires » ?
! La somme de leurs mesures est égale à 180°.
* 110° et 70° sont supplémentaires.
? Qu'est-ce que la bissectrice d'un angle ?
! La demi-droite qui partage l'angle en deux angles de même mesure.
? Combien mesure l'angle marqué d'un « ? » ?
@ geo P A -4,0 b ; P B 4,0 b ; P O 0,0 b ; P C 2,3 l ; S A B ; HS O C ; A B O C 56° ; A A O C ?
! 124°
* L'angle $\widehat{AOB}$ est plat : $180-56=124$.

# Droite graduée | nombres
? Que faut-il pour graduer une demi-droite ?
! Une origine O (nombre 0), un point unité I (nombre 1), et des graduations régulières.
? Comment appelle-t-on le nombre associé à un point ?
! L'abscisse de ce point.
? Quelle est l'abscisse du point A ?
@ grad 3 4 10 | A 3,7
! $3{,}7$
* Entre 3 et 4, il y a 10 intervalles : chacun vaut un dixième.
? Quelle est l'abscisse du point B ?
@ grad2 2,4 2,5 10 | B 2,43
! $2{,}43$
* Entre 2,4 et 2,5, il y a 10 intervalles : chacun vaut un centième.
? Comment compare-t-on deux nombres décimaux ?
! D'abord les parties entières. Si elles sont égales, on compare les dixièmes, puis les centièmes, etc.
? Lequel est le plus grand : $7{,}8$ ou $7{,}65$ ?
! $7{,}8$
* 8 dixièmes, c'est plus que 6 dixièmes. On peut écrire $7{,}80 > 7{,}65$.
? Que veut dire « intercaler » un nombre entre deux autres ?
! En trouver un qui se place entre les deux.
* Entre $5{,}3$ et $5{,}4$, on peut intercaler $5{,}32$.
? Que veut dire « ranger dans l'ordre croissant » ?
! Du plus petit au plus grand.
* $2{,}09 < 2{,}5 < 2{,}51$

# Symétrie axiale | geometrie
? Que se passe-t-il si on plie le long de l'axe de symétrie ?
! Les deux figures symétriques se superposent parfaitement.
? A' est le symétrique de A par rapport à la droite $(d)$. Que représente $(d)$ pour $[AA']$ ?
@ geo P A -2.4,0 l ; P A' 2.4,0 r ; Q 0,-1.8 ; Q 0,2.4 ; P H 0,0 ; S A A' ; S q1 q2 rouge ; R A' H q2 ; M A H 1 ; M H A' 1 ; T 0.5,2.1 (d)
! Sa médiatrice.
? Où est le symétrique d'un point situé sur l'axe ?
! C'est le point lui-même.
? Que conserve la symétrie axiale ?
! Les longueurs, les angles et les aires.
? Sur un quadrillage, comment construit-on le symétrique d'un point par rapport à un axe vertical ?
! On compte les carreaux jusqu'à l'axe, puis on reporte la même distance de l'autre côté, sur la même ligne horizontale.
? Une droite est un axe de symétrie d'une figure. Qu'est-ce que cela veut dire ?
! Quand on plie le long de cette droite, la figure se superpose à elle-même.
* Un rectangle non carré a 2 axes de symétrie. Un carré en a 4.
? Combien d'axes de symétrie a un triangle équilatéral ?
! 3
@ geo Q -3,0 ; Q 3,0 ; Q 0,5.2 ; Q 0,-0.7 ; Q 0,5.9 ; Q -3.6,-0.35 ; Q 2.1,2.95 ; Q 3.6,-0.35 ; Q -2.1,2.95 ; G q1q2q3 ; S q4 q5 rouge ; S q6 q7 rouge ; S q8 q9 rouge

# Division décimale | nombres
? Dans $a\div b = q$, comment s'appellent $a$, $b$ et $q$ ?
! $a$ : dividende. $b$ : diviseur. $q$ : quotient.
? Quand place-t-on la virgule dans le quotient ?
! Quand on a utilisé tous les chiffres de la partie entière du dividende et que le reste n'est pas nul.
On continue ensuite avec les dixièmes.
? Quand on multiplie par 100, que deviennent les chiffres ?
! Chaque chiffre prend une valeur 100 fois plus grande. Ce qui bouge, c'est le nombre, pas la virgule.
* $3{,}47\times 100=347$
? Calcule $52{,}6\div 10$.
! $5{,}26$
* Chaque chiffre prend une valeur 10 fois plus petite.
? À quelle division correspond « multiplier par 0,1 » ?
! À une division par 10.
* $47\times 0{,}1=47\div 10=4{,}7$
? À quelle division correspond « multiplier par 0,01 » ?
! À une division par 100.
* $250\times 0{,}01=2{,}5$
? Comment arrondit-on au dixième ?
! On regarde le chiffre des centièmes. S'il vaut 0, 1, 2, 3 ou 4, on garde le chiffre des dixièmes. S'il vaut 5 ou plus, on ajoute 1 dixième.
* $3{,}67\approx 3{,}7$ et $3{,}64\approx 3{,}6$
? Calcule $7\div 4$ en écriture décimale.
! $1{,}75$
* Contrôle : $4\times 1{,}75=7$.

# Triangles | geometrie
? Combien vaut la somme des angles d'un triangle ?
! 180°, dans n'importe quel triangle.
* $\widehat{A}+\widehat{B}+\widehat{C}=180°$
? Combien mesure l'angle marqué d'un « ? » ?
@ geo P A 0,0 l ; P B 6,0 r ; P C 2.52,3.0 t ; G ABC ; A B A C 50° ; A A B C 41° ; A A C B ?
! 89°
* $50+41=91$, puis $180-91=89$.
? Combien mesure chaque angle d'un triangle équilatéral ?
! 60°, car $180\div 3=60$.
? Que peut-on dire des angles à la base d'un triangle isocèle ?
! Ils sont égaux.
@ geo P A 0,3.6 t ; P B -2.2,0 l ; P C 2.2,0 r ; G ABC ; M A B 1 ; M A C 1 ; A A B C ; A A C B
? Un triangle est rectangle. Que vaut la somme de ses deux autres angles ?
! 90° : ils sont complémentaires.
? À quelle condition peut-on construire un triangle de côtés donnés ?
! Le plus grand côté doit être plus petit que la somme des deux autres.
* 3 cm, 4 cm et 9 cm : impossible, car $9 > 3+4$.
? Pour construire un triangle avec ses trois longueurs, de quel instrument as-tu besoin en plus de la règle ?
! Du compas : deux arcs de cercle se coupent au troisième sommet.
? Un triangle a deux côtés de même longueur. Comment s'appelle-t-il ?
! Un triangle isocèle.

# Fraction quotient | nombres
? Que désigne $\frac{a}{b}$ quand on parle de quotient ?
! Le nombre qui, multiplié par $b$, donne $a$.
$\frac{a}{b}=a\div b$
? Complète : $7\times\frac{3}{7}=\,?$
! 3
* $\frac{3}{7}$ est le nombre qui, multiplié par 7, donne 3.
? Comment trouve-t-on l'écriture décimale de $\frac{a}{b}$ ?
! On pose la division de $a$ par $b$.
* $\frac{3}{8}=3\div 8=0{,}375$
? Deux fractions ont le même dénominateur. Laquelle est la plus grande ?
! Celle qui a le plus grand numérateur.
* $\frac{5}{9}>\frac{4}{9}$
? Comment compare-t-on $\frac{2}{3}$ et $\frac{5}{6}$ ?
! On les met au même dénominateur : $\frac{2}{3}=\frac{4}{6}$.
Or $\frac{4}{6}<\frac{5}{6}$, donc $\frac{2}{3}<\frac{5}{6}$.
? Comment additionne-t-on deux fractions ?
! On les met au même dénominateur, puis on additionne les numérateurs. On garde le dénominateur.
* $\frac{1}{2}+\frac{3}{8}=\frac{4}{8}+\frac{3}{8}=\frac{7}{8}$
? Où est l'erreur : $\frac{1}{4}+\frac{2}{4}=\frac{3}{8}$ ?
! On n'additionne jamais les dénominateurs.
La bonne réponse est $\frac{3}{4}$.
? Pour $\frac{1}{3}$, la division ne tombe pas juste. Quel symbole utilise-t-on ?
! Le symbole $\approx$, pour une valeur approchée.
* $\frac{1}{3}\approx 0{,}33$

# Gestion de donnée | donnees
? En statistiques, qu'est-ce que l'effectif d'une donnée ?
! Le nombre de fois qu'elle apparaît dans la série.
? Qu'est-ce que la population d'une étude ?
! L'ensemble des individus concernés par l'étude.
? Qu'est-ce que le caractère étudié ?
! Ce que l'on cherche à connaître.
* Le sport préféré, la taille, le nombre de frères et sœurs…
? Comment calcule-t-on l'effectif total ?
! On additionne tous les effectifs.
? Dans un diagramme en bâtons, que représente la hauteur d'un bâton ?
! L'effectif de la donnée : la hauteur est proportionnelle à l'effectif.
? Quelle est la donnée la plus fréquente ? Quel est son effectif ?
@ batons Bus 5 | Vélo 8 | Pied 6 | Auto 3
! Le vélo, avec un effectif de 8.
* Effectif total : $5+8+6+3=22$
? Dans un diagramme circulaire, à quel angle correspond l'effectif total ?
! À 360°, un tour complet.
* La moitié de l'effectif correspond à 180°.
? Quel graphique choisit-on pour montrer une évolution au cours du temps ?
! Un graphique cartésien : le temps se lit sur l'axe horizontal.

# Proportionnalité | nombres
? Quand dit-on que deux grandeurs sont proportionnelles ?
! Quand on obtient les valeurs de l'une en multipliant les valeurs de l'autre par un même nombre : le coefficient de proportionnalité.
? Comment vérifie-t-on qu'un tableau est de proportionnalité ?
! On calcule le quotient (2ᵉ ligne ÷ 1ʳᵉ ligne) dans chaque colonne. Tous les quotients doivent être égaux.
? Quel est le coefficient de proportionnalité ?
@ tab Masse (kg) | 2 | 3 | 5 // Prix (€) | 8 | 12 | 20
! 4
* $8\div 2=12\div 3=20\div 5=4$
? 3 cahiers coûtent 6 €. Combien coûtent 5 cahiers, en passant par l'unité ?
! 10 €
* 1 cahier : $6\div 3=2$ €. 5 cahiers : $2\times 5=10$ €.
? Trouve le nombre qui manque sans calculer de coefficient.
@ tab Personnes | 4 | 12 // Œufs | 3 | ?
! 9 œufs
* $4\times 3=12$ personnes, donc $3\times 3=9$ œufs.
? On connaît le prix de 2 kg et le prix de 5 kg. Comment trouver le prix de 7 kg ?
! On additionne les deux prix, car $2+5=7$.
? Pourquoi l'âge et la taille d'un enfant ne sont-ils pas proportionnels ?
! À 10 ans, on n'est pas deux fois plus grand qu'à 5 ans.

# Pourcentage et proportion | nombres
? Que signifie $t\,\%$ ?
! « $t$ sur 100 », c'est-à-dire $\frac{t}{100}$.
* $35\,\%=\frac{35}{100}$
? À quelle fraction simple correspond 50 % ? 25 % ? 75 % ?
! $50\,\%=\frac{1}{2}$ ; $25\,\%=\frac{1}{4}$ ; $75\,\%=\frac{3}{4}$
? À quelle fraction simple correspond 20 % ? 10 % ?
! $20\,\%=\frac{1}{5}$ ; $10\,\%=\frac{1}{10}$
? Comment calcules-tu de tête 10 % d'une quantité ?
! On la divise par 10.
* 10 % de 80 €, c'est 8 €.
? Calcule de tête 25 % de 60.
! 15
* 25 %, c'est le quart : $60\div 4=15$.
? Calcule de tête 30 % de 50.
! 15
* 10 % de 50, c'est 5. Trois fois plus : 15.
? Écris $\frac{3}{5}$ en pourcentage.
! 60 %
* $\frac{3}{5}=\frac{3\times 20}{5\times 20}=\frac{60}{100}$
? Pourquoi compare-t-on des pourcentages plutôt que des effectifs ?
! Parce que les totaux ne sont pas toujours les mêmes. Un pourcentage ramène tout à 100.

# Périmètres et aires | geometrie
? Quelle différence y a-t-il entre le périmètre et l'aire ?
! Le périmètre est la longueur du contour (cm, m…).
L'aire est la mesure de la surface (cm², m²…).
? Quel est le périmètre d'un rectangle ?
! $P=(L+l)\times 2$
* $L=9$ cm et $l=4$ cm : $P=13\times 2=26$ cm.
? Quelle est la longueur d'un cercle ?
! $\mathcal C=\pi\times d$ ou $\mathcal C=2\times\pi\times r$
avec $\pi\approx 3{,}14$
? Quelle est l'aire d'un rectangle ? d'un carré ?
! Rectangle : $L\times l$
Carré : $c\times c$
? Quelle est l'aire d'un triangle ?
! $\mathcal A=\frac{b\times h}{2}$
@ geo P A 0,0 ; P B 6,0 ; P C 2.2,3.4 ; P H 2.2,0 ; G ABC ; S C H rouge ; R B H C ; L A B b ; L H C h
* On divise par 2 : le triangle est la moitié d'un rectangle.
? Quelle est l'aire d'un disque de rayon $r$ ?
! $\mathcal A=\pi\times r\times r$
* À ne pas confondre avec la longueur du cercle, $2\times\pi\times r$.
? Calcule l'aire de ce triangle.
@ geo P A 0,0 ; P B 6,0 ; P C 0,4 ; G ABC ; R B A C ; L A B 6_cm ; L C A 4_cm
! 12 cm²
* $\frac{6\times 4}{2}=12$
? Le périmètre d'un carré est 20 cm. Quelle est son aire ?
! 25 cm²
* Côté : $20\div 4=5$ cm. Aire : $5\times 5=25$ cm².
`);
