MelCartes.ajoute('6eme', String.raw`
# Fraction et partage | nombres
? Quelle fraction de l'unité est coloriée ?
@ barre 5 3
! $\frac{3}{5}$ de l'unité.
* 5 parts dans l'unité (dénominateur), 3 parts choisies (numérateur).
? $\frac{7}{5}$ : plus petit ou plus grand que 1 ?
! Plus grand que 1.
* Il faut 5 cinquièmes pour faire une unité, et on en a 7.
? Léo dit : « J'ai colorié $\frac{1}{3}$ du rectangle. » A-t-il raison ?
@ geo Q 0,0 ; Q 6,0 ; Q 6,2 ; Q 0,2 ; Q 1,0 ; Q 1,2 ; Q 3,0 ; Q 3,2 ; G q1q2q3q4 ; S q5 q6 ; S q7 q8 ; G q7q2q3q8 rouge
! Non : les 3 parts ne sont pas égales.
* La part coloriée est la moitié du rectangle.
? Combien de cinquièmes faut-il pour faire 1 unité ?
! Il en faut 5 : $\frac{5}{5}=1$.
* De même, $\frac{10}{5}=2$ unités.
? Calcule de tête $\frac{2}{3}$ de 12 €.
! 8 €
* Le tiers de 12 € est 4 €. Deux tiers, c'est $2\times 4=8$ €.
? Quelle fraction manque-t-il pour colorier l'unité entière ?
@ barre 8 5
! $\frac{3}{8}$
* Il reste 3 parts blanches sur 8.
? Où est l'erreur : « Pour prendre $\frac{3}{4}$ de 20, je partage 20 en 3 » ?
! On partage en 4, le dénominateur : $20\div 4=5$. Puis on prend 3 parts : 15.
? Une pizza a 6 parts égales. Tu en manges 3. Donne une fraction plus simple que $\frac{3}{6}$.
! $\frac{1}{2}$ : tu as mangé la moitié de la pizza.

# Eléments de géométrie | geometrie
? Comment note-t-on ce tracé ?
@ geo P A 0,0 b + ; P B 5,1.5 b + ; HD A B
! $[AB)$
* Il part de A et se prolonge à l'infini du côté de B.
? Que signifie ce codage ?
@ geo P A 0,0 b ; P I 3,0 b ; P B 6,0 b ; S A B ; M A I 1 ; M I B 1
! Les segments $[AI]$ et $[IB]$ ont la même longueur.
* On l'écrit : AI = IB.
? C est-il sur la droite $(AB)$ ? sur le segment $[AB]$ ?
@ geo P A 0,0 b + ; P B 3,0.6 b + ; P C 5,1 b + ; D A C
! Sur la droite $(AB)$ : oui.
Sur le segment $[AB]$ : non, C est après B.
? Comment note-t-on ce tracé ?
@ geo P A 0,0 b + ; P B 4,1 b + ; D A B
! $(AB)$ : c'est une droite, on la prolonge à l'infini dans les deux sens.
? Vrai ou faux : $[EF)$ et $[FE)$ désignent la même demi-droite ?
! Faux. $[EF)$ part de E, $[FE)$ part de F.
? Que peux-tu dire de ces deux droites ?
@ geo Q -3,0 ; Q 3,0 ; Q 0,-1.6 ; Q 0,2.4 ; P O 0,0 br ; S q1 q2 ; S q3 q4 ; R q2 O q4
! Elles sont perpendiculaires : le petit carré code un angle droit.
? AI = IB. Est-ce que I est forcément le milieu de $[AB]$ ?
@ geo P A 0,0 l ; P I 2.6,2 t ; P B 5.2,0 r ; S A I ; S I B ; M A I 1 ; M I B 1
! Non. Il faut aussi que I soit sur le segment $[AB]$.
? AB = 5 cm. Quelle notation est fausse : « $[AB]$ = 5 cm » ou « AB = 5 cm » ?
! « $[AB]$ = 5 cm » est faux. $[AB]$ est le segment, AB est sa longueur.

# Fraction nombre | nombres
? Quelle est l'abscisse du point A ?
@ grad 0 2 4 | A 5/4
! $\frac{5}{4}$
* L'unité est partagée en 4 : chaque petit intervalle vaut $\frac14$. On en compte 5.
? Encadre $\frac{17}{5}$ entre deux entiers qui se suivent.
! $3 < \frac{17}{5} < 4$
* $3=\frac{15}{5}$ et $4=\frac{20}{5}$
? Complète : $\frac{3}{4}=\frac{?}{20}$
! $\frac{3}{4}=\frac{15}{20}$
* On a multiplié le dénominateur par 5, donc le numérateur aussi.
? Où est l'erreur : $\frac{2}{3}=\frac{4}{5}$, car on ajoute 2 en haut et en bas ?
! On multiplie en haut et en bas, on n'ajoute pas.
* $\frac{2}{3}=\frac{4}{6}$
? À quel nombre entier est égal $\frac{12}{4}$ ?
! 3
* 4 quarts font une unité, donc 12 quarts en font 3.
? Trouve l'intrus : $\frac{1}{2}$ ; $\frac{3}{6}$ ; $\frac{5}{8}$ ; $\frac{10}{20}$
! $\frac{5}{8}$
* Les trois autres sont égales à un demi.
? Quel point a pour abscisse $\frac{4}{3}$ ?
@ grad 0 2 3 | A 2/3 | B 4/3 | C 5/3
! Le point B.
* L'unité est partagée en 3 : on compte 4 intervalles à partir de zéro.

# Distance, Cercle et Disque | geometrie
? Quel segment est un diamètre ? Lequel est une simple corde ?
@ geo P O 0,0 b + ; C O 3 ; P A -2.6,1.5 l ; P B 2.6,-1.5 r ; P C 0,3 t ; P D 2.95,0.5 r ; S A B rouge ; S C D bleu
! $[AB]$ est un diamètre : il passe par le centre.
$[CD]$ est une corde.
? Un cercle a un diamètre de 9 cm. Quelle ouverture de compas prends-tu ?
! 4,5 cm : le rayon est la moitié du diamètre.
? M et N appartiennent à un même cercle de centre O. Que peux-tu écrire ?
! OM = ON
* Tous les points d'un cercle sont à la même distance du centre.
? Le cercle a pour rayon 3 cm. Range OA, OB et 3 cm du plus petit au plus grand.
@ geo P O 0,0 b + ; C O 3 ; P A 1.4,1.2 r + ; P B 4.2,1.5 r +
! OA < 3 cm < OB
* A est à l'intérieur du cercle, B est à l'extérieur.
? Un trésor est à moins de 3 m d'un arbre A. Où faut-il creuser ?
! À l'intérieur du cercle de centre A et de rayon 3 m.
? Une pièce de monnaie, un anneau : lequel fait penser à un cercle ? à un disque ?
! L'anneau : un cercle, seulement le contour.
La pièce : un disque, toute la surface.
? OA = 4 cm et OB = 4 cm. Est-ce que AB vaut forcément 8 cm ?
! Non. C'est vrai seulement si $[AB]$ est un diamètre.
* A et B peuvent être tout proches sur le cercle.
? Le triangle OAB a deux sommets sur le cercle de centre O. Quelle est sa nature ?
@ geo P O 0,0 b ; C O 3 ; P A -2.4,1.8 l ; P B 1.6,2.54 r ; G OAB
! Il est isocèle en O, car OA = OB.

# Les nombres décimaux | nombres
? Dans $47{,}936$, quel est le chiffre des centièmes ?
! 3
* 9 est le chiffre des dixièmes, 3 celui des centièmes, 6 celui des millièmes.
? Écris $\frac{374}{100}$ avec une virgule.
! $3{,}74$
* 300 centièmes font 3 unités. Il reste 74 centièmes.
? Vrai ou faux : $4{,}5=4{,}50$ ?
! Vrai : 5 dixièmes font 50 centièmes.
? Combien de centièmes y a-t-il dans 1 unité ? dans 1 dixième ?
! 100 centièmes dans une unité.
10 centièmes dans un dixième.
? Où est l'erreur : $\frac{7}{100}=0{,}7$ ?
! 7 est le chiffre des centièmes : $\frac{7}{100}=0{,}07$.
? Écris $5{,}08$ sous la forme d'une fraction décimale.
! $\frac{508}{100}$
? Calcule de tête : $3+\frac{2}{10}+\frac{5}{100}$
! $3{,}25$
? Quel zéro peux-tu enlever sans changer le nombre : $20{,}305$ ; $6{,}40$ ; $0{,}8$ ?
! Celui de $6{,}40$, tout à droite de la virgule : $6{,}40=6{,}4$.

# Médiatrice d'un segment | geometrie
? Que représente la droite $(d)$ pour le segment $[AB]$ ?
@ geo P A 0,0 b ; P B 6,0 b ; P I 3,0 br ; Q 3,-1.6 ; Q 3,3 ; S A B ; S q1 q2 rouge ; R B I q2 ; M A I 1 ; M I B 1 ; T 3.4,2.7 (d)
! Sa médiatrice.
* Elle passe par le milieu I et elle est perpendiculaire à $[AB]$.
? M est sur la médiatrice de $[AB]$, et MA = 7 cm. Combien vaut MB ?
! 7 cm
* Un point de la médiatrice est à égale distance de A et de B.
? La droite rouge est-elle la médiatrice de $[AB]$ ?
@ geo P A 0,0 b ; P B 6,0 b ; P I 2,0 br ; Q 2,-1.6 ; Q 2,3 ; S A B ; S q1 q2 rouge ; R B I q2 ; L A I 2_cm ; L I B 4_cm
! Non : elle est perpendiculaire à $[AB]$, mais elle ne passe pas par son milieu.
? On sait que MA = MB. Où se trouve M ?
! Sur la médiatrice du segment $[AB]$.
? Une fontaine doit être à la même distance de deux villages A et B. Que traces-tu ?
! La médiatrice de $[AB]$ : la fontaine peut être n'importe où sur cette droite.
? Que représente O pour le triangle ABC ?
@ geo P O 0,0 br + ; C O 3 ; P A -2.6,-1.5 l ; P B 2.6,-1.5 r ; P C -0.8,2.89 t ; G ABC
! Le centre de son cercle circonscrit : c'est le point de rencontre des médiatrices.
* OA = OB = OC
? MA = 3 cm et MB = 5 cm. Le point M est-il sur la médiatrice de $[AB]$ ?
! Non : il est plus près de A que de B.

# Divisibilité | nombres
? $13 = 4\times 3 + 1$. Quel est le reste de la division euclidienne de 13 par 4 ?
! 1
* 4 est le diviseur, 3 est le quotient.
? $23 = 5\times 3 + 8$. Pourquoi n'est-ce pas la division euclidienne de 23 par 5 ?
! Le reste, 8, est plus grand que le diviseur, 5.
* La bonne égalité est $23=5\times 4+3$.
? 135 est-il divisible par 2 ? par 5 ? par 9 ?
! Par 2 : non. Par 5 : oui, il se termine par 5.
Par 9 : oui, car $1+3+5=9$.
? Complète avec « multiple » ou « diviseur » : 6 est un … de 24.
! 6 est un diviseur de 24.
* En effet, $24=6\times 4$.
? Vrai ou faux : un nombre qui se termine par 3 est divisible par 3 ?
! Faux : 13 se termine par 3, mais $1+3=4$ n'est pas dans la table de 3.
? Quel chiffre mets-tu à la fin de 4… pour que le nombre soit divisible par 9 ?
! 5, car $4+5=9$. Le nombre est 45.
? 30 élèves font des équipes de 4. Combien d'équipes complètes ? Combien d'élèves restent ?
! 7 équipes, et il reste 2 élèves.
* $30=4\times 7+2$

# Angles | geometrie
? Quel est le nom de cet angle ?
@ geo P A 0,0 l ; P B 5,0.4 b ; P C 3.4,3.2 l ; HS A B ; HS A C ; A B A C
! $\widehat{BAC}$ ou $\widehat{CAB}$
* La lettre du sommet est toujours au milieu.
? Range du plus petit au plus grand : angle plat, angle aigu, angle obtus, angle droit.
! Aigu, droit (90°), obtus, plat (180°).
? Quelle est la mesure possible : 35°, 90° ou 130° ?
@ geo P O 0,0 b ; P A 4,0 b ; P B -2.6,3 l ; HS O A ; HS O B ; A A O B
! 130°
* L'angle est obtus : il est plus ouvert qu'un angle droit.
? Où se trouve le sommet de l'angle $\widehat{RST}$ ?
! En S, la lettre du milieu.
? Un angle a l'air plus petit qu'un angle droit, et tu lis 130°. Que s'est-il passé ?
! Tu as lu la mauvaise graduation. La bonne mesure est 50°.
* $180-130=50$
? Quel angle forment les aiguilles d'une horloge à 3 h ? à 6 h ?
! À 3 h : un angle droit, 90°.
À 6 h : un angle plat, 180°.
? Vrai ou faux : si on dessine des côtés plus longs, l'angle devient plus grand ?
! Faux : la mesure d'un angle dépend de son ouverture, pas de la longueur de ses côtés.

# Angles partie 2 | geometrie
? Combien mesure l'angle marqué d'un « ? » ?
@ geo Q -4,-1.4 ; Q 4,1.4 ; Q -3,2.4 ; Q 3,-2.4 ; S q1 q2 ; S q3 q4 ; P O 0,0 ; A q2 O q4 58° ; A q1 O q3 ?
! 58°
* Les deux angles sont opposés par le sommet, donc ils ont la même mesure.
? 30° et 60° : sont-ils complémentaires ou supplémentaires ?
! Complémentaires : leur somme est égale à 90°.
? Combien mesure l'angle marqué d'un « ? » ?
@ geo P A -4,0 b ; P B 4,0 b ; P O 0,0 b ; P C 2,3 l ; S A B ; HS O C ; A B O C 56° ; A A O C ?
! 124°
* L'angle $\widehat{AOB}$ est plat : $180-56=124$.
? Un angle mesure 80°. On trace sa bissectrice. Combien mesure chaque morceau ?
! 40° : la bissectrice partage l'angle en deux angles de même mesure.
? Combien mesure l'angle marqué d'un « ? » ?
@ geo P O 0,0 l ; P A 4,0 b ; P B 3.28,2.29 r ; P C 0,3.4 l ; HS O A ; HS O B ; HS O C ; R A O C ; A A O B 35° ; A B O C ?
! 55°
* L'angle $\widehat{AOC}$ est droit : $90-35=55$.
? Les deux angles marqués sont-ils adjacents ?
@ geo Q -4,-1.4 ; Q 4,1.4 ; Q -3,2.4 ; Q 3,-2.4 ; S q1 q2 ; S q3 q4 ; P O 0,0 ; A q2 O q4 ; A q1 O q3
! Non : ils n'ont pas de côté commun. Ils sont opposés par le sommet.

# Droite graduée | nombres
? Quelle est l'abscisse du point A ?
@ grad 3 4 10 | A 3,7
! $3{,}7$
* Entre 3 et 4, il y a 10 intervalles : chacun vaut un dixième.
? Lequel est le plus grand : $7{,}8$ ou $7{,}65$ ?
! $7{,}8$
* 8 dixièmes, c'est plus que 6 dixièmes. On peut écrire $7{,}80 > 7{,}65$.
? Quelle est l'abscisse du point B ?
@ grad2 2,4 2,5 10 | B 2,43
! $2{,}43$
* Entre 2,4 et 2,5, il y a 10 intervalles : chacun vaut un centième.
? Trouve un nombre entre $5{,}3$ et $5{,}4$.
! Par exemple $5{,}32$.
* $5{,}30 < 5{,}32 < 5{,}40$
? Range du plus petit au plus grand : $2{,}5$ ; $2{,}09$ ; $2{,}51$
! $2{,}09 < 2{,}5 < 2{,}51$
? Combien vaut un petit intervalle ?
@ grad 0 2 5 | A 3/5
! $\frac{1}{5}$, c'est-à-dire $0{,}2$.
* L'unité est partagée en 5. Le point A a pour abscisse $\frac{3}{5}=0{,}6$.
? Où est l'erreur : « $3{,}12$ est plus grand que $3{,}4$, car 12 est plus grand que 4 » ?
! On compare d'abord les dixièmes : 1 dixième est plus petit que 4 dixièmes. Donc $3{,}12 < 3{,}4$.

# Symétrie axiale | geometrie
? Que représente $(d)$ pour le segment $[AA']$ ?
@ geo P A -2.4,0 l ; P A' 2.4,0 r ; Q 0,-1.8 ; Q 0,2.4 ; P H 0,0 ; S A A' ; S q1 q2 rouge ; R A' H q2 ; M A H 1 ; M H A' 1 ; T 0.5,2.1 (d)
! Sa médiatrice. A et A' sont symétriques par rapport à $(d)$.
? Combien d'axes de symétrie a un triangle équilatéral ?
! 3
@ geo Q -3,0 ; Q 3,0 ; Q 0,5.2 ; Q 0,-0.7 ; Q 0,5.9 ; Q -3.6,-0.35 ; Q 2.1,2.95 ; Q 3.6,-0.35 ; Q -2.1,2.95 ; G q1q2q3 ; S q4 q5 rouge ; S q6 q7 rouge ; S q8 q9 rouge
? Un segment mesure 4 cm. Combien mesure son symétrique par rapport à une droite ?
! 4 cm : une symétrie ne change pas les longueurs.
? La diagonale tracée en rouge est-elle un axe de symétrie du rectangle ?
@ geo Q 0,0 ; Q 5,0 ; Q 5,2.6 ; Q 0,2.6 ; G q1q2q3q4 ; S q1 q3 rouge
! Non : si on plie le long de la diagonale, les deux moitiés ne se superposent pas.
? Un point est placé exactement sur l'axe. Où est son symétrique ?
! Au même endroit : c'est le point lui-même.
? Quel point est le symétrique de A par rapport à la droite rouge ?
@ geo P A -2.4,1 l + ; P M 2.4,1 r + ; P N 2.4,-1 r + ; P R -2.4,-1 l + ; Q 0,-1.8 ; Q 0,2 ; S q1 q2 rouge
! Le point M.
* En pliant le long de la droite rouge, A tombe sur M.
? Parmi A, S, M et H, quelle lettre n'a pas d'axe de symétrie ?
! S
* A et M ont un axe vertical. H en a deux.

# Division décimale | nombres
? Calcule $52{,}6\div 10$.
! $5{,}26$
* Chaque chiffre prend une valeur 10 fois plus petite.
? Calcule $47\times 0{,}1$.
! $4{,}7$
* Multiplier par 0,1, c'est diviser par 10.
? Où est l'erreur : $3{,}5\times 100=3{,}500$ ?
! Ajouter des zéros à droite ne change pas le nombre. $3{,}5\times 100=350$
* Chaque chiffre prend une valeur 100 fois plus grande.
? Arrondis $3{,}67$ au dixième.
! $3{,}7$
* Le chiffre des centièmes est 7 : on ajoute 1 dixième.
? Le quotient $98{,}4\div 5$ est-il plus proche de 2, de 20 ou de 200 ?
! De 20, car $100\div 5=20$.
? Partage 10 € entre 4 amis. Combien chacun reçoit-il ?
! 2,50 €
* $4\times 2{,}5=10$
? Calcule $250\times 0{,}01$.
! $2{,}5$
* Multiplier par 0,01, c'est diviser par 100.
? $4\times 1{,}75=7$. Combien vaut $7\div 4$ ?
! $1{,}75$
* La multiplication donne la division sans calcul.

# Triangles | geometrie
? Combien mesure l'angle marqué d'un « ? » ?
@ geo P A 0,0 l ; P B 5,0 r ; P C 1.71,4.7 t ; G ABC ; A B A C 70° ; A A B C 55° ; A A C B ?
! 55°
* $70+55=125$, puis $180-125=55$.
? Peut-on construire un triangle de côtés 3 cm, 4 cm et 9 cm ?
! Non : $3+4=7$, et 7 est plus petit que 9. Les deux petits côtés ne se rejoignent pas.
? Quelle est la nature du triangle ABC ?
@ geo P A 0,3.6 t ; P B -2.2,0 l ; P C 2.2,0 r ; G ABC ; M A B 1 ; M A C 1
! Il est isocèle en A, car AB = AC.
? Ce triangle est isocèle en A. Combien mesure l'angle $\widehat{ACB}$ ?
@ geo P A 0,2.98 t ; P B -2.5,0 l ; P C 2.5,0 r ; G ABC ; M A B 1 ; M A C 1 ; A A B C 50° ; A A C B ?
! 50° : les deux angles à la base sont égaux.
? Un triangle a deux angles de 60°. Combien mesure le troisième ? Quelle est sa nature ?
! 60° : il est équilatéral.
? Un triangle rectangle a un angle de 30°. Combien mesure le dernier angle ?
! 60°
* Les deux angles qui ne sont pas droits ont pour somme 90°.
? Vrai ou faux : un triangle peut avoir deux angles droits ?
! Faux : $90+90=180$, il ne resterait rien pour le troisième angle.

# Fraction quotient | nombres
? Complète : $7\times\frac{3}{7}=\,?$
! 3
* $\frac{3}{7}$ est le nombre qui, multiplié par 7, donne 3.
? Où est l'erreur : $\frac{1}{4}+\frac{2}{4}=\frac{3}{8}$ ?
! On n'additionne jamais les dénominateurs.
La bonne réponse est $\frac{3}{4}$.
? Écris $\frac{3}{4}$ avec une virgule.
! $0{,}75$
* 1 divisé par 4 donne 0,25, et $3\times 0{,}25=0{,}75$.
? Laquelle est la plus grande : $\frac{2}{3}$ ou $\frac{5}{6}$ ?
! $\frac{5}{6}$
* $\frac{2}{3}=\frac{4}{6}$, et $\frac{4}{6}<\frac{5}{6}$.
? Calcule $\frac{1}{2}+\frac{3}{8}$.
! $\frac{7}{8}$
* $\frac{1}{2}=\frac{4}{8}$
? On partage 5 tartes entre 3 personnes. Quelle fraction de tarte reçoit chacune ?
! $\frac{5}{3}$ de tarte
* $5\div 3=\frac{5}{3}$ : c'est plus d'une tarte.
? Faut-il écrire $=$ ou $\approx$ : $\frac{1}{3}\;\dots\;0{,}33$ ?
! $\frac{1}{3}\approx 0{,}33$ : la division ne tombe pas juste.
? Quelle somme fait exactement 1 : $\frac{2}{5}+\frac{3}{5}$ ou $\frac{2}{5}+\frac{2}{3}$ ?
! $\frac{2}{5}+\frac{3}{5}=\frac{5}{5}=1$

# Gestion de donnée | donnees
? Quelle est la donnée la plus fréquente ? Quel est son effectif ?
@ batons Bus 5 | Vélo 8 | Pied 6 | Auto 3
! Le vélo, avec un effectif de 8.
? Combien d'élèves ont répondu en tout ?
@ batons Chat 6 | Chien 4 | Lapin 2
! 12 élèves
* On additionne tous les effectifs : $6+4+2=12$.
? Dans un diagramme circulaire, un secteur mesure 90°. Quelle part du total représente-t-il ?
! Le quart, car le tour complet mesure 360°.
? Tu veux montrer la température d'une ville au cours de la journée. Quel graphique choisis-tu ?
! Un graphique cartésien : le temps se lit sur l'axe horizontal.
? Quel effectif manque-t-il ?
@ tab Sport | Foot | Judo | Yoga | Total // Effectif | 12 | 5 | ? | 25
! 8
* $12+5=17$, et $25-17=8$.
? « Quel est ton fruit préféré ? » Nora a noté : pomme, kiwi, pomme, poire, pomme. Quel est l'effectif de « pomme » ?
! 3 : « pomme » apparaît 3 fois dans la série.
? Vrai ou faux : dans ce diagramme, il y a deux fois plus de réponses « Oui » que de « Non » ?
@ batons Oui 8 | Non 4 | Bof 3
! Vrai : 8 est le double de 4.

# Proportionnalité | nombres
? Quel est le coefficient de proportionnalité ?
@ tab Masse (kg) | 2 | 3 | 5 // Prix (€) | 8 | 12 | 20
! 4
* $8\div 2=12\div 3=20\div 5=4$
? 3 cahiers coûtent 6 €. Combien coûtent 5 cahiers ?
! 10 €
* 1 cahier : $6\div 3=2$ €. 5 cahiers : $2\times 5=10$ €.
? Trouve le nombre qui manque sans calculer de coefficient.
@ tab Personnes | 4 | 12 // Œufs | 3 | ?
! 9 œufs
* $4\times 3=12$ personnes, donc $3\times 3=9$ œufs.
? Un enfant mesure 1 m à 4 ans. Mesurera-t-il 2 m à 8 ans ?
! Non : l'âge et la taille ne sont pas proportionnels.
? Ce tableau est-il un tableau de proportionnalité ?
@ tab Tickets | 1 | 2 | 10 // Prix (€) | 3 | 6 | 25
! Non : 10 tickets devraient coûter 30 €.
* Le carnet de 10 est moins cher que 10 tickets à 3 €.
? Quel est le prix de 7 kg ?
@ tab Masse (kg) | 2 | 5 | 7 // Prix (€) | 6 | 15 | ?
! 21 €
* $2+5=7$, donc on additionne les prix : $6+15=21$.
? Un sachet de 10 bonbons coûte 2 €. Combien coûtent 5 bonbons au même prix ?
! 1 € : deux fois moins de bonbons, donc deux fois moins cher.

# Pourcentage et proportion | nombres
? Calcule de tête 10 % de 80 €.
! 8 €
* Prendre 10 %, c'est diviser par 10.
? Calcule de tête 25 % de 60.
! 15
* 25 %, c'est le quart : $60\div 4=15$.
? Quel pourcentage de la barre est colorié ?
@ barre 10 7
! 70 %
* $\frac{7}{10}=\frac{70}{100}$
? À quelle fraction simple correspond 50 % ? 25 % ? 75 % ?
! $50\,\%=\frac{1}{2}$ ; $25\,\%=\frac{1}{4}$ ; $75\,\%=\frac{3}{4}$
? Calcule de tête 30 % de 50.
! 15
* 10 % de 50, c'est 5. Trois fois plus : 15.
? Écris $\frac{3}{5}$ en pourcentage.
! 60 %
* $\frac{3}{5}=\frac{3\times 20}{5\times 20}=\frac{60}{100}$
? 10 élèves sur 20 en 6eA, 10 élèves sur 25 en 6eB. Dans quelle classe la proportion est-elle la plus grande ?
! En 6eA : 10 sur 20, c'est 50 %. En 6eB, c'est moins de la moitié.
? Un tee-shirt à 40 € est soldé à −50 %. Combien coûte-t-il ?
! 20 € : on paie la moitié.

# Périmètres et aires | geometrie
? Calcule l'aire de ce triangle.
@ geo P A 0,0 ; P B 6,0 ; P C 0,4 ; G ABC ; R B A C ; L A B 6_cm ; L C A 4_cm
! 12 cm²
* C'est la moitié du rectangle : $\frac{6\times 4}{2}=12$.
? Tu poses une clôture autour d'un jardin. Calcules-tu un périmètre ou une aire ?
! Un périmètre : c'est la longueur du contour.
? Quel est le périmètre de ce rectangle ?
@ geo Q 0,0 ; Q 5.4,0 ; Q 5.4,2.4 ; Q 0,2.4 ; G q1q2q3q4 ; L q1 q2 9_cm ; L q2 q3 4_cm
! 26 cm
* $(9+4)\times 2=26$
? Le périmètre d'un carré est 20 cm. Quelle est son aire ?
! 25 cm²
* Côté : $20\div 4=5$ cm. Aire : $5\times 5=25$ cm².
? Un cercle a un diamètre de 10 cm. Sa longueur est-elle proche de 13 cm, de 31 cm ou de 100 cm ?
! De 31 cm
* La longueur est $\pi\times 10\approx 31{,}4$ cm.
? Quelles longueurs utilises-tu pour calculer l'aire de ce triangle ?
@ geo P A 0,0 l ; P B 6,0 r ; P C 2.2,3.4 t ; P H 2.2,0 b ; G ABC ; S C H rouge ; R B H C
! AB et CH : une base et la hauteur qui lui correspond.
* Aire : $\frac{AB\times CH}{2}$
? $2\times\pi\times r$ et $\pi\times r\times r$ : laquelle donne l'aire du disque ?
! $\pi\times r\times r$
* Une aire s'obtient en multipliant deux longueurs.
? Vrai ou faux : deux rectangles de même périmètre ont la même aire ?
! Faux. 5 cm sur 1 cm, et 3 cm sur 3 cm : le périmètre est 12 cm pour les deux, mais les aires sont 5 cm² et 9 cm².
`);
