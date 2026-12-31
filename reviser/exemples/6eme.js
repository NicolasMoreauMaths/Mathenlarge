/* Ma fiche, 6e : des exemples à faire qui couvrent la leçon. Écriture expliquée en haut de reviser/guides.js. */
MelExemples(String.raw`
# 6eme_ch2_lecon2.html
= Lire une fraction
Cette barre représente l'unité. Quelle fraction est coloriée ?
Quel nombre est le numérateur ? Lequel est le dénominateur ?
@ barre 6 5
? Comment tu te rappelles lequel est le dénominateur, et ce qu'il compte ?
> L'unité est partagée en 6 parts égales. On en a colorié 5.
La fraction est $\frac{5}{6}$.
> 5 est le **numérateur** : les parts choisies.
6 est le **dénominateur** : les parts dans l'unité.
= Quand la fraction dépasse 1
Dessine une barre partagée en 4 parts égales : c'est ton unité.
Colorie $\frac{7}{4}$ de l'unité. Combien d'unités entières as-tu coloriées ?
? Comment vois-tu, sans dessin, qu'une fraction est plus grande que 1 ?
> Une seule barre ne suffit pas : elle n'a que 4 quarts. Il faut une deuxième barre.
> $\frac{7}{4}$ = 1 unité + $\frac{3}{4}$ de l'unité.
= Prendre une fraction d'une quantité
Calcule $\frac{2}{5}$ de 30 €. Fais un schéma avec une barre.
? Dans quel ordre fais-tu les deux calculs ? Que cherches-tu avec le premier ?
> **Étape 1** : $\frac{1}{5}$ de 30 € = 30 ÷ 5 = 6 €
> **Étape 2** : 2 × 6 € = 12 €
> **Conclusion** : prendre les $\frac{2}{5}$ de 30 €, c'est prendre 12 €.
= Trouve l'erreur
Pour calculer $\frac{3}{4}$ de 24 L, Léo écrit : 24 ÷ 3 = 8, puis 8 × 4 = 32. Il répond 32 L.
Comment voir tout de suite que c'est faux ? Corrige son calcul.
? Quel contrôle rapide peux-tu faire à la fin de ce genre de calcul ?
> 32 L, c'est plus que 24 L. Or $\frac{3}{4}$ est plus petit que 1 : le résultat doit être plus petit que 24 L.
> On partage en 4 (le dénominateur), puis on prend 3 parts.
24 ÷ 4 = 6 L, puis 3 × 6 L = 18 L

# 6eme_ch3_lecon1.html
= Droite, demi-droite ou segment ?
Place trois points A, B et C qui ne sont pas alignés.
Trace $[AB]$, $(BC)$ et $[CA)$. Écris à côté de chaque tracé son nom : droite, demi-droite ou segment.
? Que te dit un crochet dans la notation ? Et une parenthèse ?
> $[AB]$ s'arrête en A et en B : c'est un **segment**.
> $(BC)$ dépasse des deux côtés : c'est une **droite**.
> $[CA)$ part de C, passe par A et continue : c'est une **demi-droite** d'origine C.
= Alignés ou sécantes ?
Trace deux droites $(d_1)$ et $(d_2)$ sécantes. Appelle O leur point d'intersection.
Place A et B sur $(d_1)$, et C sur $(d_2)$, ailleurs qu'en O.
Les points A, B et O sont-ils alignés ? Et les points A, B et C ?
? Comment sais-tu que des points sont alignés sans te fier au dessin ?
> A, B et O appartiennent tous à $(d_1)$ : ils sont alignés.
> C n'est pas sur $(d_1)$ : A, B et C ne sont pas alignés.
= Coder une figure
I est le milieu du segment $[AB]$ et AI = 3,5 cm.
Fais la figure et code-la. Calcule IB et AB.
? Que dessines-tu sur la figure pour dire « même longueur » ?
> On met le même petit trait sur $[AI]$ et sur $[IB]$.
> I est le milieu de $[AB]$, donc AI = IB. Donc IB = 3,5 cm.
AB = 3,5 + 3,5 = 7 cm
= Le piège du milieu
Sur cette figure, AI = IB. Est-ce que I est le milieu de $[AB]$ ?
@ geo P A 0,0 l ; P I 2.6,2 t ; P B 5.2,0 r ; S A I ; S I B ; M A I 1 ; M I B 1
? Quelles sont les deux choses à vérifier pour dire « milieu » ?
> Non. I n'est pas sur le segment $[AB]$.
> Pour être le milieu, I doit être **sur** le segment $[AB]$, et on doit avoir AI = IB.

# 6eme_ch4_lecon1.html
= Placer une fraction
Trace une demi-droite graduée. Prends 3 carreaux pour une unité, et va jusqu'à 3.
Place le point A d'abscisse $\frac{7}{3}$.
? Quel nombre de la fraction te dit comment partager ? Lequel te dit de combien avancer ?
> Le dénominateur est 3 : on partage chaque unité en 3 parts égales.
> Le numérateur est 7 : on compte 7 petits segments à partir de 0.
@ grad 0 3 3 | A 7/3
A est entre 2 et 3.
= Encadrer une fraction à l'unité
Entre quels nombres entiers qui se suivent se trouve $\frac{17}{5}$ ?
? Quelle opération fais-tu pour trouver l'encadrement ? Que devient le quotient ?
> J'effectue la division euclidienne : 17 = 5 × 3 + 2 (avec 2 < 5)
> $\frac{17}{5} = \frac{5 \times 3 + 2}{5} = 3 + \frac{2}{5}$
> $\frac{2}{5}$ est entre 0 et 1.
Conclusion : $3 < \frac{17}{5} < 4$
= Écrire des fractions égales
Complète : $\frac{3}{4} = \frac{?}{20}$ et $\frac{12}{18} = \frac{2}{?}$
? Comment trouves-tu par quel nombre multiplier ou diviser ?
> De 4 à 20, on multiplie par 5. On fait pareil en haut :
$\frac{3}{4} = \frac{3 \times 5}{4 \times 5} = \frac{15}{20}$
> De 12 à 2, on divise par 6. On fait pareil en bas :
$\frac{12}{18} = \frac{12 \div 6}{18 \div 6} = \frac{2}{3}$
= Trouve l'erreur
Zoé écrit : « $\frac{2}{3} = \frac{4}{5}$, car j'ajoute 2 en haut et 2 en bas. »
Dessine deux barres de même longueur pour lui montrer que c'est faux.
? Quelles opérations ont le droit de changer le haut et le bas en même temps ?
> $\frac{2}{3}$ : on colorie 2 parts sur 3. $\frac{4}{5}$ : on colorie 4 parts sur 5. La deuxième barre est plus remplie.
> On peut seulement **multiplier** ou **diviser** en haut et en bas par le même nombre.
$\frac{2}{3} = \frac{2 \times 2}{3 \times 2} = \frac{4}{6}$

# 6eme_ch5_lecon2.html
= Rayon, diamètre, corde
Trace un cercle de centre O dont le diamètre $[AB]$ mesure 7 cm.
Trace en rouge un rayon, et en bleu une corde $[EF]$ qui n'est pas un diamètre.
? Avant d'ouvrir le compas, quelle question dois-tu te poser sur le nombre de l'énoncé ?
> Le compas s'ouvre au **rayon** : 7 ÷ 2 = 3,5 cm.
> Un rayon va du centre à un point du cercle : par exemple $[OA]$.
La corde $[EF]$ relie deux points du cercle sans passer par le centre O.
= Des points sur un cercle
M et N sont sur un cercle de centre O et de rayon 4 cm.
Que peux-tu dire de OM et de ON ? Justifie en trois lignes : données, propriété, conclusion.
? Quels mots de l'énoncé te disent que deux longueurs sont égales ?
> **Données** : M et N appartiennent au cercle de centre O et de rayon 4 cm.
> **Propriété** : tous les points d'un cercle sont à la même distance du centre.
> **Conclusion** : OM = ON = 4 cm
= Dans l'autre sens
On sait que SA = 3 cm, SB = 3 cm et SC = 3 cm.
Sur quelle ligne se trouvent A, B et C ? Fais la figure.
? En quoi cet exemple est-il le contraire du précédent ?
> A, B et C sont tous à la même distance du point S.
> Donc A, B et C appartiennent au cercle de centre S et de rayon 3 cm.
= Cercle ou disque ?
Un cercle a pour centre O et pour rayon 5 cm. On a OA = 5 cm, OB = 2 cm et OC = 6 cm.
Dis pour chaque point s'il est sur le cercle, dans le disque ou en dehors.
? Quelle différence fais-tu entre un cercle et un disque ? Trouve un objet pour chacun.
> OA = 5 cm, c'est le rayon : A est **sur le cercle**. Il est aussi dans le disque.
> OB est plus petit que 5 cm : B est **dans le disque**, mais pas sur le cercle.
> OC est plus grand que 5 cm : C est **en dehors**.

# 6eme_ch6_lecon1.html
= Décomposer un nombre
Donne la partie entière et la partie décimale de 274,35.
Décompose ensuite chaque chiffre.
? Quel chiffre est celui des centaines ? des centièmes ? Comment ne plus les confondre ?
> Partie entière : 274. Partie décimale : 0,35.
> 274,35 = (2 × 100) + (7 × 10) + (4 × 1) + (3 × 0,1) + (5 × 0,01)
= De la fraction à la virgule
Écris avec une virgule : $\frac{7}{100}$ ; $\frac{43}{10}$ ; $\frac{208}{1\,000}$
? Comment sais-tu dans quelle colonne va le dernier chiffre du numérateur ?
> $\frac{7}{100}$ : 7 centièmes, donc 0,07.
> $\frac{43}{10}$ : 43 dixièmes, donc 4,3.
> $\frac{208}{1\,000}$ : 208 millièmes, donc 0,208.
= Fraction décimale ou pas ?
Parmi ces fractions, entoure les fractions décimales : $\frac{9}{10}$ ; $\frac{3}{7}$ ; $\frac{51}{1\,000}$ ; $\frac{10}{3}$
? Quel nombre de la fraction regardes-tu ?
> $\frac{9}{10}$ et $\frac{51}{1\,000}$ : leur dénominateur est 10, 100 ou 1 000.
> $\frac{10}{3}$ n'en est pas une : le 10 est au numérateur.
= Quels zéros peut-on enlever ?
Enlève les zéros inutiles : 030,50 ; 4,070 ; 206,0
Pourquoi ne peut-on pas enlever le zéro de 4,07 ?
? Comment reconnais-tu un zéro inutile ?
> 030,50 = 30,5 ; 4,070 = 4,07 ; 206,0 = 206
> Dans 4,07, le zéro garde la place des dixièmes. Sans lui, on lirait 4,7, qui est plus grand.

# 6eme_ch13_lecon1.html
= Construire une médiatrice
Trace un segment $[AB]$ de 6 cm. Construis sa médiatrice au compas, puis code la figure.
? Quelle erreur avec le compas ferait rater la construction ?
> On garde le même écartement, et on trace un grand arc de centre A, puis un grand arc de centre B.
> Les arcs se coupent en deux points C et D. La médiatrice est la droite $(CD)$.
> Deux codages : l'**angle droit**, et le même petit trait de chaque côté du milieu.
= Un point de la médiatrice
La droite $(d)$ est la médiatrice de $[AB]$. M est un point de $(d)$ et MA = 4,5 cm.
Que peut-on dire de MB ? Justifie.
? À quel mot de l'énoncé reconnais-tu qu'il faut utiliser cette propriété ?
> M appartient à la médiatrice de $[AB]$, donc M est équidistant de A et de B : il est à la même distance des deux.
> Conclusion : MB = MA = 4,5 cm
= Où placer l'antenne ?
Une antenne doit être à la même distance de deux villages, A et B.
Où peut-on la placer ? Fais un dessin et justifie.
? En quoi est-ce la propriété précédente, prise dans l'autre sens ?
> On cherche les points équidistants de A et de B.
> Ces points sont ceux de la médiatrice de $[AB]$.
Conclusion : on peut placer l'antenne n'importe où sur la médiatrice de $[AB]$.
= Le cercle qui passe par trois points
Trace un triangle ABC. Construis le cercle qui passe par ses trois sommets.
? Combien de médiatrices faut-il tracer ? Où pointes-tu le compas ensuite ?
> On construit la médiatrice de $[AB]$ et celle de $[AC]$. Deux suffisent.
> Elles se coupent en O. On a OA = OB = OC.
> On pique le compas en O et on l'ouvre jusqu'à A : c'est le **cercle circonscrit** au triangle.

# 6eme_ch8_lecon2.html
= Poser une division euclidienne
Effectue la division euclidienne de 865 par 6. Écris l'égalité.
? Que vérifies-tu sur le reste ?
> Dans 8, 1 fois 6, il reste 2. Dans 26, 4 fois 6, il reste 2. Dans 25, 4 fois 6, il reste 1.
> 865 = 6 × 144 + 1 (1 < 6)
> Conclusion : le quotient est 144 et le reste est 1.
= Un problème de boîtes
On range 50 œufs dans des boîtes de 6. Combien de boîtes faut-il pour tous les ranger ?
? Comment sais-tu si tu dois ajouter 1 au quotient ?
> 50 = 6 × 8 + 2 (2 < 6)
> 8 boîtes sont pleines et il reste 2 œufs. Il faut une boîte de plus.
Conclusion : il faut 9 boîtes.
= Trouve l'erreur
Hugo écrit : 38 = 5 × 6 + 8. « Le quotient de 38 par 5 est 6 et le reste est 8. »
A-t-il raison ?
? L'égalité est juste, et pourtant… : que faut-il regarder en plus ?
> L'égalité est vraie, mais le reste (8) est plus grand que le diviseur (5).
> La bonne écriture : 38 = 5 × 7 + 3 (3 < 5)
= Divisible, sans poser la division
Le nombre 435 est-il divisible par 2 ? par 5 ? par 10 ? par 3 ? par 9 ?
? Pour quels nombres regardes-tu le dernier chiffre ? Pour lesquels additionnes-tu ?
> Le chiffre des unités est 5 : 435 est divisible par 5, mais pas par 2 ni par 10.
> 4 + 3 + 5 = 12. 12 est un multiple de 3, mais pas de 9 : 435 est divisible par 3, mais pas par 9.
= Tous les diviseurs
Trouve tous les diviseurs de 28.
? Comment es-tu sûr de n'en oublier aucun ? Quand t'arrêtes-tu ?
> 28 ÷ 1 = 28 ; 28 ÷ 2 = 14 ; 28 ÷ 3 ne tombe pas juste ; 28 ÷ 4 = 7
28 ÷ 5 et 28 ÷ 6 ne tombent pas juste ; 28 ÷ 7 = 4, déjà trouvé : on s'arrête.
> Les diviseurs de 28 sont : 1, 2, 4, 7, 14 et 28.

# 6eme_ch7_lecon1.html
= Nommer un angle
Donne les deux noms possibles de cet angle, son sommet et ses côtés.
@ geo P R 0,0 l ; P S 5,0.4 b ; P T 3.4,3.2 l ; HS R S ; HS R T ; A S R T
? Quelle lettre écris-tu en premier dans ta tête, et où la places-tu ?
> $\widehat{SRT}$ ou $\widehat{TRS}$ : la lettre du sommet est au milieu.
> Le sommet est R. Les côtés sont $[RS)$ et $[RT)$.
= 40° ou 140° ?
Avec le rapporteur, Tom lit 140° et Lina lit 40° pour cet angle. Qui a raison ?
@ geo P O 0,0 b ; P A 5,0 b ; P B 3.4,2.85 l ; HS O A ; HS O B ; A A O B
? Que fais-tu avant de lire le rapporteur, pour ne pas te tromper de graduation ?
> L'angle est moins ouvert qu'un angle droit : il est **aigu**, donc plus petit que 90°.
> Lina a raison. Tom a lu la mauvaise graduation.
= Tracer un angle
Trace un angle $\widehat{BAC}$ qui mesure 130°. Est-il aigu ou obtus ?
? Où poses-tu le centre du rapporteur ? Et le zéro ?
> On trace $[AB)$. Le centre du rapporteur est sur A, le zéro est sur $[AB)$.
> On part de ce zéro, on avance jusqu'à 130°, on fait un repère, puis on trace $[AC)$.
> 130° est entre 90° et 180° : l'angle est **obtus**.
= Classer des angles
Donne la nature de chaque angle : 90° ; 12° ; 180° ; 91°.
Trouve ensuite, dans la classe ou chez toi, un angle droit et un angle aigu.
? Quel objet te sert de repère pour l'angle droit ?
> 90° : droit. 12° : aigu. 180° : plat.
> 91° est un peu plus grand que 90° : obtus.

# 6eme_ch14_lecon1.html
= Lire une abscisse
Quelle est l'abscisse du point A ? Explique combien vaut une petite graduation.
@ grad 3 5 10 | A 4,3
? Que comptes-tu avant de lire l'abscisse ?
> Entre 3 et 4, il y a 10 intervalles : chacun vaut un dixième (0,1).
> A est 3 petites graduations après 4 : son abscisse est 4,3.
= Comparer deux décimaux
Compare 23,68 et 23,7.
? Pourquoi peut-on croire, à tort, que 23,68 est le plus grand ?
> Les parties entières sont égales : 23 = 23. On compare les dixièmes : 6 < 7.
> Donc 23,68 < 23,7.
On peut écrire 23,70 pour mieux voir.
= Ranger une liste
Range dans l'ordre croissant : 5,2 ; 5,02 ; 5,21 ; 4,9
? Quel nombre de la liste est le plus trompeur ? Pourquoi ?
> 4,9 a la plus petite partie entière.
> Dixièmes : 5,02 en a 0, les autres en ont 2. Centièmes : 5,20 est avant 5,21.
> 4,9 < 5,02 < 5,2 < 5,21
= Encadrer
Encadre 6,254 à l'unité, puis au dixième, puis au centième.
? Comment trouves-tu le nombre qui va juste après, à droite ?
> À l'unité : 6 < 6,254 < 7
> Au dixième : 6,2 < 6,254 < 6,3
> Au centième : 6,25 < 6,254 < 6,26
= Intercaler
Trouve deux nombres entre 4,7 et 4,8.
? Que peux-tu écrire à la fin de 4,7 pour voir les nombres qui suivent ?
> 4,7 = 4,70 et 4,8 = 4,80. On cherche dans les centièmes.
> Par exemple 4,72 et 4,75. Il y en a une infinité.

# 6eme_ch18_lecon1.html
= Avec un axe vertical
Construis le symétrique du triangle CDE par rapport à la droite rouge.
@grille 12 6 ; T C 1,1 D 5,1 E 3,5 ; S 6,0 6,6 rouge
? Que comptes-tu, et dans quelle direction ?
> On compte les carreaux jusqu'à l'axe : C en est à 5, D à 1, E à 3. On reporte de l'autre côté, sur la même ligne.
> On relie C′, D′ et E′.
@grille 12 6 ; T C 1,1 D 5,1 E 3,5 ; S 6,0 6,6 rouge ; T C' 11,1 D' 7,1 E' 9,5 bleu
= Avec un axe en diagonale
Construis le symétrique du triangle ABC par rapport à la droite rouge.
@grille 8 8 ; T A 1,3 B 1,6 C 3,5 ; S 0,0 8,8 rouge
? Que fait ton crayon quand l'axe suit la diagonale des carreaux ?
> On part du point et on avance en biais, perpendiculairement à l'axe. B est à 2 diagonales et demie de l'axe : on en compte autant de l'autre côté.
> @grille 8 8 ; T A 1,3 B 1,6 C 3,5 ; S 0,0 8,8 rouge ; T A' 3,1 B' 6,1 C' 5,3 bleu
= Sans quadrillage
Trace une droite $(d)$ et un point M qui n'est pas dessus.
Construis M′, le symétrique de M par rapport à $(d)$, à l'équerre et au compas.
? Que représente la droite $(d)$ pour le segment $[MM']$ ?
> On trace à l'équerre la perpendiculaire à $(d)$ qui passe par M.
> On reporte au compas la distance de M à l'axe, de l'autre côté.
> L'axe coupe $[MM']$ en son milieu, avec un angle droit : c'est la **médiatrice** de $[MM']$.
= Sans rien construire
Un triangle RST a un côté RS = 4 cm, un angle $\widehat{R}$ = 35° et une aire de 5 cm². S est sur l'axe.
On construit son symétrique R′S′T′. Donne R′S′, l'angle $\widehat{R'}$ et l'aire de R′S′T′. Où est S′ ?
? Qu'est-ce qui ne change jamais dans une symétrie ?
> La symétrie garde les longueurs, les angles et les aires :
R′S′ = 4 cm ; $\widehat{R'}$ = 35° ; l'aire est 5 cm².
> S est sur l'axe : il est son propre symétrique. S′ est au même endroit que S.

# 6eme_ch12_lecon1.html
= Continuer après la virgule
Pose et effectue 9 ÷ 4.
? À quel moment écris-tu la virgule au quotient ?
> Dans 9, 2 fois 4, il reste 1. Il n'y a plus de chiffre à abaisser : on met la **virgule** et on abaisse un 0.
> Dans 10, 2 fois 4, il reste 2. Dans 20, 5 fois 4, il reste 0.
Donc 9 ÷ 4 = 2,25. Le reste est nul : le quotient est exact.
= Diviser un nombre à virgule
Pose et effectue 7,8 ÷ 6.
? Quand mets-tu la virgule, cette fois ?
> Dans 7, 1 fois 6, il reste 1. On abaisse le 8, qui est après la virgule : on met la virgule au quotient.
> Dans 18, 3 fois 6, il reste 0. Donc 7,8 ÷ 6 = 1,3.
= Quand ça ne s'arrête jamais
Pose 8 ÷ 3. Donne une valeur approchée au dixième, puis au centième.
? Quel chiffre regardes-tu pour savoir si tu arrondis au-dessus ?
> 8 ÷ 3 = 2,666… Le reste est toujours 2 : la division ne s'arrête pas.
> Au dixième : le chiffre suivant est 6, plus grand que 5, donc 8 ÷ 3 ≈ 2,7.
> Au centième : le chiffre suivant est 6, donc 8 ÷ 3 ≈ 2,67.
= Multiplier ou diviser par 10, 100, 1 000
Calcule 5,2 × 10, puis 5,2 × 1 000, puis 5,2 ÷ 100.
Dis à chaque fois ce que devient le chiffre 5.
? Est-ce la virgule qui bouge, ou les chiffres ? De combien de rangs ?
> 5,2 × 10 = 52 : le 5 monte d'1 rang, il devient le chiffre des dizaines.
> 5,2 × 1 000 = 5 200 : le 5 monte de 3 rangs, il devient le chiffre des milliers.
> 5,2 ÷ 100 = 0,052 : le 5 descend de 2 rangs, il devient le chiffre des centièmes.
= Multiplier peut rendre plus petit
Calcule 46 × 0,1 et 250 × 0,01. Le résultat est-il plus grand ou plus petit que le nombre de départ ?
? Par quoi remplaces-tu « × 0,1 » dans ta tête ?
> Multiplier par 0,1, c'est diviser par 10 : 46 × 0,1 = 46 ÷ 10 = 4,6
> Multiplier par 0,01, c'est diviser par 100 : 250 × 0,01 = 250 ÷ 100 = 2,5
Les deux résultats sont plus petits.

# 6eme_ch10_lecon1.html
= Le troisième angle
Dans le triangle ABC, $\widehat{A} = 48°$ et $\widehat{B} = 67°$. Calcule $\widehat{C}$.
? Quel nombre faut-il connaître par cœur ici ?
> **On sait que** $\widehat{A} + \widehat{B} + \widehat{C} = 180°$
> **Donc** $\widehat{C} = 180° - \widehat{A} - \widehat{B}$
**Soit** $\widehat{C} = 180° - 48° - 67°$
> **Conclusion** : $\widehat{C} = 65°$
= Quand l'énoncé donne un seul angle
Le triangle EFG est isocèle en E et $\widehat{F} = 40°$. Fais une figure à main levée et code-la.
Calcule $\widehat{G}$ et $\widehat{E}$.
? Que t'apprend le mot « isocèle » sur les angles ? Et le mot « rectangle » ?
> Dans un triangle isocèle, les deux angles à la base sont égaux : $\widehat{G} = \widehat{F} = 40°$.
> $\widehat{E} = 180° - 40° - 40° = 100°$
= Construire avec trois longueurs
Construis le triangle ABC tel que AB = 5 cm, AC = 4 cm et BC = 6 cm.
? Qu'ouvres-tu au compas, et où piques-tu la pointe ?
> On fait une figure à main levée avec les longueurs, puis on trace $[BC]$ = 6 cm.
> Compas ouvert à 5 cm, pointe en B : un arc. Compas ouvert à 4 cm, pointe en C : un arc.
> A est à l'intersection des deux arcs. On le relie à B et à C.
= Un triangle impossible ?
Peut-on construire un triangle de côtés 3 cm, 4 cm et 9 cm ? Essaie, puis explique.
? Quel petit calcul fais-tu avant de sortir le compas ?
> Les deux arcs ne se croisent pas.
> La plus grande longueur est 9 cm. Les deux autres ensemble : 3 + 4 = 7 cm.
9 est plus grand que 7 : le triangle n'est **pas** constructible.
= Construire avec un angle
Construis le triangle DEF tel que DE = 5 cm, $\widehat{EDF} = 60°$ et DF = 5 cm.
Mesure EF. Quelle est la nature de ce triangle ?
? Sur quel point poses-tu le rapporteur ? Comment le lis-tu dans le nom de l'angle ?
> On trace $[DE]$ = 5 cm. On place le rapporteur en D : c'est la lettre du milieu.
> Sur la demi-droite, on reporte DF = 5 cm, puis on relie F à E.
> On mesure EF = 5 cm : les trois côtés ont la même longueur, le triangle est **équilatéral**.

# 6eme_ch16_lecon1.html
= Le nombre qui manque
Complète : 7 × … = 3. Vérifie ta réponse.
? Que veut dire $\frac{a}{b}$, si tu l'expliques avec une multiplication ?
> Le nombre qui, multiplié par 7, donne 3 est $\frac{3}{7}$.
> $7 \times \frac{3}{7} = 3$
= D'une fraction à un nombre à virgule
Donne l'écriture décimale de $\frac{5}{8}$, puis une valeur approchée au centième de $\frac{4}{9}$.
? Quand écris-tu $=$ et quand écris-tu $\approx$ ?
> On pose 5 ÷ 8. Le reste finit par être 0 : $\frac{5}{8} = 0,625$
> On pose 4 ÷ 9. La division ne s'arrête jamais : 0,444…
On arrondit : $\frac{4}{9} \approx 0,44$
= Ces fractions sont-elles égales ?
Les fractions $\frac{6}{15}$ et $\frac{10}{25}$ sont-elles égales ?
? Quels nombres multiplies-tu ensemble ?
> On calcule les deux produits en croix :
6 × 25 = 150 et 15 × 10 = 150
> Les produits sont égaux. Conclusion : $\frac{6}{15} = \frac{10}{25}$
= Comparer deux fractions
Range $\frac{3}{4}$ et $\frac{7}{8}$ dans l'ordre croissant.
? Quelle fraction as-tu transformée ? Pourquoi celle-là ?
> 8 est un multiple de 4 : on transforme seulement $\frac{3}{4}$.
$\frac{3}{4} = \frac{3 \times 2}{4 \times 2} = \frac{6}{8}$
> 6 < 7, donc $\frac{6}{8} < \frac{7}{8}$. Conclusion : $\frac{3}{4} < \frac{7}{8}$
= Additionner
Calcule $\frac{1}{5} + \frac{3}{5}$, puis $\frac{2}{3} + \frac{5}{6}$.
? Quelle est la faute classique ? Écris-la et barre-la.
> Même dénominateur : on additionne seulement les numérateurs.
$\frac{1}{5} + \frac{3}{5} = \frac{4}{5}$
> On met au même dénominateur : $\frac{2}{3} = \frac{4}{6}$
$\frac{2}{3} + \frac{5}{6} = \frac{4}{6} + \frac{5}{6} = \frac{9}{6}$
> On simplifie par 3 : $\frac{9}{6} = \frac{3}{2}$

# 6eme_ch9_lecon1.html
= Des réponses au tableau
On a demandé à 8 élèves comment ils viennent au collège :
bus, pied, vélo, bus, bus, pied, bus, vélo.
Quelle est la population ? Quel est le caractère étudié ? Fais le tableau des effectifs.
? Comment vérifies-tu que tu n'as oublié personne ?
> Population : les 8 élèves. Caractère : leur moyen de transport.
> |Transport|Bus|Pied|Vélo|Total||Effectif|4|2|2|8
= Un diagramme circulaire
Avec le tableau précédent (bus 4, pied 2, vélo 2), calcule l'angle de chaque part, puis trace le diagramme.
? À quoi correspondent les 360° ? Quel contrôle fais-tu à la fin ?
> Bus : $\frac{4}{8} \times 360° = 180°$
Pied : $\frac{2}{8} \times 360° = 90°$. Vélo : 90°.
> Vérification : 180° + 90° + 90° = 360°
N'oublie ni le titre ni la légende.
= Lire un diagramme en bâtons
Quel animal est le plus choisi ? Combien d'élèves ont répondu en tout ?
@ batons Chat 6 | Chien 4 | Lapin 3
? Comment retrouves-tu le nombre total de réponses ?
> Le bâton le plus haut est celui du chat, avec un effectif de 6.
> 6 + 4 + 3 = 13. Donc 13 élèves ont répondu.
= Croiser deux informations
Complète le tableau.
|  |Foot|Danse|Total||Filles|5|?|12||Garçons|?|4|13||Total|?|11|25
? Par quelle case commences-tu ? Pourquoi celle-là ?
> Filles, danse : 12 − 5 = 7
Garçons, foot : 13 − 4 = 9
> Total foot : 5 + 9 = 14
On vérifie : 14 + 11 = 25
= Choisir le bon graphique
Tu veux montrer :
- la température de ta ville, heure par heure ;
- la part de chaque sport préféré dans ta classe.
Quel graphique choisis-tu à chaque fois ?
? À quel mot reconnais-tu qu'il faut un graphique cartésien ?
> La température change au cours du **temps** : un graphique cartésien.
> Une **répartition** entre plusieurs réponses : un diagramme circulaire.

# 6eme_ch11_lecon1.html
= Est-ce proportionnel ? Avec un tableau
Ce tableau est-il un tableau de proportionnalité ?
|Masse (en kg)|2|5|8||Prix (en €)|6|15|20
? Combien de quotients faut-il calculer avant de répondre ?
> 6 ÷ 2 = 3 ; 15 ÷ 5 = 3 ; 20 ÷ 8 = 2,5
> Les quotients ne sont pas tous égaux : ce n'est **pas** un tableau de proportionnalité.
= Est-ce proportionnel ? Sans tableau
Un taxi demande 3 € au départ, puis 2 € par kilomètre.
Le prix est-il proportionnel à la distance ? Aide-toi de 5 km et de 10 km.
? Quelle question sur « zéro » te donne la réponse très vite ?
> Pour 5 km : 3 + 5 × 2 = 13 €. Pour 10 km : 3 + 10 × 2 = 23 €.
Deux fois plus de kilomètres, mais pas deux fois plus cher.
> Pour 0 km, on paie quand même 3 € : ce n'est **pas** proportionnel.
= Passer par un seul objet
5 cahiers identiques coûtent 7,50 €. Combien coûtent 3 cahiers ? Rédige en 4 étapes.
? Quand choisis-tu le retour à l'unité ?
> **Grandeurs** : le nombre de cahiers est proportionnel au prix.
**Méthode** : je vais utiliser le retour à l'unité. Je cherche le prix d'un seul cahier.
> **Calculs** : 7,50 ÷ 5 = 1,50 € (prix d'1 cahier)
1,50 × 3 = 4,50 €
> **Conclusion** : donc 3 cahiers coûtent 4,50 €.
= Fabriquer le nombre cherché
Une voiture consomme 8 L d'essence pour 100 km. Combien consomme-t-elle pour 250 km ?
Ne passe pas par 1 km.
? Qu'est-ce qui te fait penser à la linéarité plutôt qu'au retour à l'unité ?
> **Grandeurs** : la distance est proportionnelle à la quantité d'essence.
**Méthode** : je vais utiliser la propriété de linéarité (addition), car 250 = 100 + 100 + 50.
> **Calculs** : 8 ÷ 2 = 4 L (pour 50 km)
8 + 8 + 4 = 20 L
> **Conclusion** : donc elle consomme 20 L pour 250 km.

# 6eme_ch17_lecon1.html
= Des pourcentages de tête
Calcule de tête 50 % de 60 €, puis 25 % de 60 €, puis 10 % de 60 €.
? Par quoi divises-tu à chaque fois ?
> 50 %, c'est la moitié : 60 ÷ 2 = 30 €
> 25 %, c'est le quart : 60 ÷ 4 = 15 €
> 10 %, c'est le dixième : 60 ÷ 10 = 6 €
= De la fraction au pourcentage
Quel pourcentage de cette barre est colorié ?
@ barre 5 2
? Quel dénominateur cherches-tu toujours à obtenir ?
> 2 parts sur 5 sont coloriées : $\frac{2}{5}$.
> On cherche une fraction égale dont le dénominateur est 100 :
$\frac{2}{5} = \frac{2 \times 20}{5 \times 20} = \frac{40}{100} = 40\,\%$
= Trouver un pourcentage
Dans une équipe de 25 joueurs, 5 sont blessés. Quel pourcentage cela représente-t-il ?
Rédige en 4 étapes et fais un schéma en barres.
? Comment sais-tu en combien de parts découper la barre ?
> La notion de pourcentage est une notion de proportionnalité.
**Méthode** : je découpe les 25 joueurs en parts égales de 5, et je fais le même découpage sur 100.
> **Calculs** : 25 ÷ 5 = 5 parts, donc 100 ÷ 5 = 20 : chaque part vaut 20 %.
> **Conclusion** : donc 20 % des joueurs sont blessés.
= Appliquer un pourcentage
Une tablette coûte 250 €. On la paie avec 30 % de réduction. Quel est le montant de la réduction ?
? Comment as-tu fabriqué 250 à partir de 100 ?
> La notion de pourcentage est une notion de proportionnalité.
**Méthode** : je calcule 30 % de 100 €, puis de 50 €, et j'additionne (propriété de linéarité).
> **Calculs** : 30 % de 100 € = 30 €. 30 % de 50 € = 15 €.
30 + 30 + 15 = 75 €
> **Conclusion** : la réduction est de 75 €.
= Même nombre, pas même pourcentage
En 6eA, 10 élèves sur 20 font du sport. En 6eB, 10 élèves sur 25.
Dans quelle classe la proportion est-elle la plus grande ?
? Pourquoi ne suffit-il pas de comparer 10 et 10 ?
> 6eA : $\frac{10}{20} = \frac{50}{100} = 50\,\%$
> 6eB : $\frac{10}{25} = \frac{40}{100} = 40\,\%$
La proportion est plus grande en 6eA.

# 6eme_ch15_lecon1.html
= Contour ou surface ?
Une chambre rectangulaire mesure 5 m sur 3 m.
Quelle longueur de plinthe faut-il pour en faire le tour ? Quelle surface de moquette pour tout couvrir ?
? Quelle unité écris-tu pour un périmètre ? Et pour une aire ?
> Le tour, c'est le **périmètre** : $P = (L + l) \times 2$
$P = (5 + 3) \times 2 = 16$ m
> La surface, c'est l'**aire** : $\mathcal{A} = L \times l$
$\mathcal{A} = 5 \times 3 = 15\text{ m}^2$
= L'aire d'un triangle
Calcule l'aire de ce triangle. Attention, il y a une longueur en trop.
@ geo P A 0,0 l ; P B 6,0 r ; P C 2,3.46 t ; P H 2,0 b ; G ABC ; S C H rouge ; R B H C ; L A B 6_cm ; L A C 4_cm ; T 2.95,1.4 3,5_cm
? Quelles sont les deux longueurs à choisir ? Quel angle font-elles ?
> La base est AB = 6 cm. La hauteur est CH = 3,5 cm : elle est perpendiculaire à $(AB)$.
> $\mathcal{A} = \frac{b \times h}{2} = \frac{6 \times 3,5}{2} = \frac{21}{2} = 10,5\text{ cm}^2$
= L'aire d'un parallélogramme
Un parallélogramme a une base de 9 cm, un côté oblique de 5 cm et une hauteur de 4 cm.
Calcule son aire et son périmètre.
? Où sers-tu du 5 ? Où sers-tu du 4 ?
> Aire : base × hauteur. $\mathcal{A} = 9 \times 4 = 36\text{ cm}^2$
> Périmètre : la somme des 4 côtés. $P = 9 + 5 + 9 + 5 = 28$ cm
= Cercle et disque
Un cercle a pour rayon 3 cm. Calcule sa circonférence (la longueur du cercle), puis l'aire du disque.
Donne à chaque fois la valeur exacte et un arrondi au dixième.
? Comment reconnais-tu la formule de l'aire, entre les deux ?
> $\mathcal{C} = 2 \times \pi \times 3 = 6\pi \approx 18,8$ cm
> $\mathcal{A} = \pi \times 3^2 = 9\pi \approx 28,3\text{ cm}^2$
! Cercle : $\mathcal{C} = 2 \times \pi \times r$. Disque : $\mathcal{A} = \pi \times r^2$
= Même périmètre, même aire ?
Compare le périmètre et l'aire d'un rectangle de 7 cm sur 1 cm et d'un carré de 4 cm de côté.
? Que réponds-tu à quelqu'un qui dit « plus le tour est grand, plus l'aire est grande » ?
> Rectangle : $P = (7 + 1) \times 2 = 16$ cm. Carré : $P = 4 \times 4 = 16$ cm.
> Rectangle : $\mathcal{A} = 7 \times 1 = 7\text{ cm}^2$. Carré : $\mathcal{A} = 4 \times 4 = 16\text{ cm}^2$.
Même périmètre, mais pas la même aire.

# 6eme_ch19_lecon1.html
= Deux angles sur une ligne droite
Les points A, O et B sont alignés. Calcule $\widehat{AOC}$.
@ geo P A -4,0 b ; P B 4,0 b ; P O 0,0 b ; P C 2,3 l ; S A B ; HS O C ; A B O C 56° ; A A O C ?
? Quel mot de l'énoncé te donne le nombre 180 ?
> A, O et B sont alignés, donc $\widehat{AOC}$ et $\widehat{COB}$ sont **supplémentaires** : leur somme est 180°.
> $\widehat{AOC} = 180° - 56° = 124°$
= Deux droites qui se coupent
Les droites $(RT)$ et $(SU)$ se coupent en O. L'angle $\widehat{ROS}$ mesure 48°.
Fais une figure. Calcule $\widehat{TOU}$, puis $\widehat{SOT}$.
? Comment repères-tu deux angles opposés par le sommet sur une figure ?
> $\widehat{ROS}$ et $\widehat{TOU}$ sont opposés par le sommet, donc ils ont la même mesure : $\widehat{TOU} = 48°$.
> R, O et T sont alignés : $\widehat{ROS}$ et $\widehat{SOT}$ sont supplémentaires.
$\widehat{SOT} = 180° - 48° = 132°$
= Adjacents ou pas ?
Trace deux angles adjacents de sommet O qui mesurent 50° et 30°.
Trace ensuite deux angles de sommet O qui ne sont pas adjacents.
? Quelles sont les trois choses à vérifier pour dire « adjacents » ?
> Adjacents : même sommet O, un côté commun, et un angle de chaque côté de ce côté commun.
> Pas adjacents : il manque une des trois choses. Par exemple, ils n'ont pas de côté commun.
= Couper un angle en deux
Trace un angle $\widehat{xOy}$ de 70°. Construis sa bissectrice au compas.
Combien mesure chaque morceau ?
? Où piques-tu le compas la première fois ? Et ensuite ?
> On pique en O : un arc coupe les deux côtés de l'angle en deux points.
> On pique en chacun de ces deux points, avec le même écartement. Les arcs se coupent en I. La bissectrice est $[OI)$.
> Chaque morceau mesure 70 ÷ 2 = 35°.
`);
