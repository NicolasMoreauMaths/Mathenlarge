/* Ma fiche, 1re sans spécialité : des exemples à faire qui couvrent la leçon. Écriture expliquée en haut de reviser/guides.js. */
MelExemples(String.raw`
# 1ere_ch1_lecon1.html
= Départ et changement
Un abonnement coûte 15 €, puis 0,20 € par kilomètre. Écris le prix $f(x)$ pour $x$ kilomètres. $f$ est-elle croissante ? Pour combien de kilomètres paie-t-on 27 € ?
? Quel nombre est $a$ ? Quel nombre est $b$ ? Comment le reconnais-tu ?
> $f(x) = 0,2x + 15$ : on ajoute 0,20 à chaque kilomètre et on part de 15.
> $a = 0,2$ est positif : $f$ est croissante.
> ~ 0,2x \boxed{+15} = 27 | -15 | 0,2x = 12 | \div 0,2 | x = 60
On paie 27 € pour 60 kilomètres.
= Tracer avec l'escalier
Trace la droite qui représente $g(x) = -\frac{3}{2}x + 4$.
? Que fais-tu du signe − quand tu descends l'escalier ?
> On place le point de départ (0 ; 4).
> $a = -\frac{3}{2}$ : on avance de 2 et on descend de 3.
@ axes -1 4 -3 5 ; f -1.5*x+4 -0.6 4 ; esc 0 4 2 -3 ; pt _ 0 4 ; pt _ 2 1
> $a$ est négatif : $g$ est décroissante.
= Retrouver la fonction
Une fonction affine $h$ vérifie $h(2) = 1$ et $h(6) = 13$. Trouve $h(x)$.
? Dans quel ordre trouves-tu $a$ et $b$ ?
> $a = \frac{13 - 1}{6 - 2} = \frac{12}{4} = 3$. Donc $h(x) = 3x + b$.
> On utilise $h(2) = 1$ : $1 = 3 \times 2 + b$
~ 1 = \boxed{6} + b | -6 | -5 = b
> $h(x) = 3x - 5$. Vérification : $h(6) = 18 - 5 = 13$.
= Affine ou pas ?
$u(x) = 7$ ; $v(x) = \frac{4}{x}$ ; $w(x) = 2(x - 1)$. Lesquelles sont affines ?
? Que dois-tu pouvoir écrire pour dire « elle est affine » ?
> $u$ est affine avec $a = 0$ : elle est constante.
> $v$ n'est pas affine : on divise par $x$.
> $w(x) = 2x - 2$ : elle est affine, avec $a = 2$ et $b = -2$.

# 1ere_ch2_lecon2.html
= Arithmétique ou pas ?
6 ; 10 ; 14 ; 18 … puis 1 ; 2 ; 4 ; 8 … puis 9 ; 7 ; 5 ; 3 …
Lesquelles semblent arithmétiques ? Donne la raison.
? Que calcules-tu entre deux termes qui se suivent ?
> 6 ; 10 ; 14 ; 18 : on ajoute toujours 4. La raison est 4.
> 1 ; 2 ; 4 ; 8 : on ajoute 1, puis 2, puis 4. Elle n'est pas arithmétique.
> 9 ; 7 ; 5 ; 3 : on ajoute toujours −2. La raison est −2.
= Aller loin d'un coup
Une salle a 12 chaises au rang 0. Chaque rang a 3 chaises de plus que le précédent. Écris $u_n$. Combien de chaises au rang 20 ? La suite est-elle croissante ?
? Pourquoi est-ce mieux que d'ajouter 3 vingt fois ?
> $u_n = u_0 + n \times r$, donc $u_n = 12 + 3n$.
> $u_{20} = 12 + 3 \times 20 = 72$. Il y a 72 chaises.
> $r = 3$ est positif : la suite est croissante.
= Avec deux termes
Une suite arithmétique vérifie $u_4 = 17$ et $u_9 = 42$. Trouve la raison, puis $u_0$.
? Combien de pas y a-t-il entre $u_4$ et $u_9$ ?
> De $u_4$ à $u_9$, il y a 5 pas.
> $r = \frac{42 - 17}{9 - 4} = \frac{25}{5} = 5$
> $u_0 = 17 - 4 \times 5 = -3$. Vérification : $-3 + 9 \times 5 = 42$.
= Un seuil
Une citerne contient 900 L. Elle perd 60 L par jour. À partir de quel jour reste-t-il moins de 200 L ?
? À quel moment l'inégalité change-t-elle de sens ?
> $u_n = 900 - 60n$. On cherche $n$ tel que $900 - 60n < 200$.
> ~ \boxed{900} - 60n < 200 | -900 | -60n < -700
~ \boxed{-60}n < -700 | \div (-60) | n > 11,66…
> $n$ est un entier : c'est à partir du jour 12.
Vérification : $u_{11} = 240$ et $u_{12} = 180$.
= Sur un graphique
Voici les premiers termes d'une suite. Est-elle arithmétique ? Lis $u_0$ et la raison. Pourquoi ne relie-t-on pas les points ?
@ axes -1 5 -1 6 ; pt _ 0 5 ; pt _ 1 4 ; pt _ 2 3 ; pt _ 3 2 ; pt _ 4 1
? Quelle est la différence entre ce dessin et celui d'une fonction affine ?
> Les points sont alignés : la suite est arithmétique.
> $u_0 = 5$ et on descend de 1 à chaque pas : $r = -1$.
> On ne relie pas : $u_{1,5}$ n'existe pas, les rangs sont des entiers.

# 1ere_ch3_lecon1.html
= Le point moyen
|Heures de sport|1|2|4|5||Battements du cœur|80|74|66|60
Calcule les coordonnées du point moyen $G$ du nuage.
? Combien de moyennes calcules-tu ?
> $\overline{x} = \frac{1 + 2 + 4 + 5}{4} = \frac{12}{4} = 3$
> $\overline{y} = \frac{80 + 74 + 66 + 60}{4} = \frac{280}{4} = 70$
> $G(3 ; 70)$
= L'équation de la droite
On trace une droite proche des points. Elle passe par $A(2 ; 74)$ et $B(4 ; 66)$. Trouve son équation, puis estime $y$ pour $x = 3,5$.
? À quoi sert cette droite, dans la vraie vie ?
> $a = \frac{66 - 74}{4 - 2} = \frac{-8}{2} = -4$
> Avec $A$ : $74 = -4 \times 2 + b$, donc $b = 74 + 8 = 82$. L'équation est $y = -4x + 82$.
> Pour $x = 3,5$ : $-4 \times 3,5 + 82 = 68$. On estime 68 battements.
= Trop loin
Avec la même droite, qu'obtient-on pour $x = 20$ heures ? Que penses-tu du résultat ?
? À partir de quand ne fais-tu plus confiance à la droite ?
> $-4 \times 20 + 82 = 2$ battements : c'est impossible.
> 20 est loin des valeurs mesurées (de 1 à 5). L'estimation n'est pas fiable.
= Ensemble ne veut pas dire « à cause »
Dans les écoles, les enfants qui ont de grands pieds lisent mieux. Les grands pieds aident-ils à lire ?
? Quelle troisième chose cherches-tu ?
> Non. Il y a un lien entre les deux, mais l'un n'est pas la cause de l'autre.
> La cause commune est l'âge : en grandissant, on a de plus grands pieds et on lit mieux.
= Un tableau croisé
|  |Bus|Vélo|Total||2nde|60|20|80||1re|30|40|70||Total|90|60|150
Quelle est la fréquence des élèves à vélo parmi les 1re ? Parmi les élèves à vélo, quelle est la fréquence des 1re ?
? Quel mot te dit par quel total diviser ?
> Parmi les 1re : $\frac{40}{70} \approx 0,57$, soit environ 57 %.
> Parmi les élèves à vélo : $\frac{40}{60} \approx 0,67$, soit environ 67 %.

# 1ere_ch4_lecon1.html
= La reconnaître
$f(x) = 5 - x^2$ ; $g(x) = 3x + 1$ ; $h(x) = (x + 2)^2$. Lesquelles sont du second degré ? Donne $a$, $b$ et $c$.
? Que fais-tu quand la fonction n'est pas développée ?
> $f(x) = -x^2 + 0x + 5$ : oui, avec $a = -1$, $b = 0$ et $c = 5$.
> $g$ n'a pas de terme en $x^2$ : non, c'est une fonction affine.
> $h(x) = x^2 + 4x + 4$ : oui, avec $a = 1$, $b = 4$ et $c = 4$.
= L'axe et le sommet
Soit $f(x) = x^2 - 8x + 10$. Résous $f(x) = 10$. Déduis-en l'axe de symétrie, puis le sommet.
? Pourquoi choisit-on le nombre 10 et pas un autre ?
> $x^2 - 8x + 10 = 10$ donne $x^2 - 8x = 0$, soit $x(x - 8) = 0$. Donc $x = 0$ ou $x = 8$.
> Les points d'abscisses 0 et 8 ont la même hauteur. L'axe passe au milieu : $x = 4$.
> $f(4) = 16 - 32 + 10 = -6$. Le sommet est $S(4 ; -6)$, et $f(x) = (x - 4)^2 - 6$.
= Les variations
Dresse le tableau de variations de $g(x) = -3(x - 1)^2 + 5$. $g$ a-t-elle un maximum ou un minimum ?
? Quel nombre regardes-tu pour savoir si la parabole est en colline ou en vallée ?
> Le sommet est $S(1 ; 5)$.
> $a = -3$ est négatif : la parabole est tournée vers le bas.
@signes -∞ 1 +∞ ; g(x) : ↗ 5 ↘
> $g$ a un maximum : 5, atteint pour $x = 1$.
= Racines et signe
Soit $h(x) = 2(x + 1)(x - 5)$. Trouve ses racines, puis résous $h(x) < 0$.
? « Du signe de $a$ à l'extérieur » : dessine ce que ça veut dire pour toi.
> $h(x) = 0$ pour $x = -1$ ou $x = 5$.
> $a = 2$ est positif : $h$ est positive à l'extérieur des racines, négative entre les racines.
@signes -∞ -1 5 +∞ ; h(x) : + 0 - 0 +
> $S = \,]-1 ; 5[$
= Une seule racine
Que se passe-t-il pour $k(x) = (x - 3)^2$ ? Et pour $m(x) = x^2 + 4$ ?
? Combien de fois la parabole peut-elle toucher l'axe horizontal ?
@ axes -2 6 -1 8 ; f (x-3)*(x-3) 0.2 5.8 ; f x*x+4 -1.9 1.9 rouge ; T 5.5 3.5 k ; T -1.6 4.6 m
> $k$ a une seule racine, 3 : la parabole touche l'axe au sommet.
> $m$ n'a pas de racine : $x^2 + 4 \geq 4$, donc la parabole reste au-dessus de l'axe.

# 1ere_ch5_lecon2.html
= Géométrique ou pas ?
5 ; 15 ; 45 ; 135 … puis 3 ; 6 ; 9 ; 12 … puis 80 ; 40 ; 20 ; 10 …
Lesquelles semblent géométriques ? Donne la raison.
? Que calcules-tu entre deux termes : une différence ou un quotient ?
> 5 ; 15 ; 45 ; 135 : on multiplie toujours par 3. La raison est 3.
> 3 ; 6 ; 9 ; 12 : on ajoute 3. Elle est arithmétique, pas géométrique.
> 80 ; 40 ; 20 ; 10 : on multiplie toujours par 0,5. La raison est 0,5.
= Un pourcentage qui se répète
Un village de 2 000 habitants gagne 5 % d'habitants par an. Écris $u_n$, puis estime la population dans 4 ans.
? Pourquoi une hausse de 5 % n'est pas « + 5 » ?
> Augmenter de 5 %, c'est multiplier par 1,05. La raison est $q = 1,05$.
> $u_n = u_0 \times q^n$, donc $u_n = 2\,000 \times 1,05^n$.
> $u_4 = 2\,000 \times 1,05^4 \approx 2\,431$. Il y aura environ 2 431 habitants.
= Le sens
$v_n = 50 \times 0,9^n$ et $w_n = 0,1 \times 3^n$. Laquelle est croissante ? Laquelle est décroissante ?
? À quel nombre compares-tu la raison ? (Ce n'est pas 0.)
> Les termes sont tous strictement positifs.
> $0 < 0,9 < 1$ : $(v_n)$ est décroissante.
> $3 > 1$ : $(w_n)$ est croissante, même si elle part de très bas.
= Avec deux termes
Une suite géométrique de raison positive vérifie $u_1 = 6$ et $u_4 = 162$. Trouve la raison, puis $u_0$.
? Combien de fois a-t-on multiplié entre $u_1$ et $u_4$ ?
> De $u_1$ à $u_4$, on multiplie 3 fois par $q$ : $q^3 = \frac{162}{6} = 27$
> $3^3 = 27$, donc $q = 3$.
> $u_0 = 6 \div 3 = 2$. Vérification : $2 \times 3^4 = 162$.

# 1ere_ch6_lecon1.html
= Les règles de calcul
Écris avec une seule puissance : $5^{1,2} \times 5^{0,8}$ ; $\frac{7^3}{7^{0,5}}$ ; $(2^{1,5})^4$. Combien vaut $25^{\frac{1}{2}}$ ? Et $1\,000^{\frac{1}{3}}$ ?
? Quel est le lien entre l'exposant $\frac{1}{2}$ et la racine carrée ?
> $5^{1,2 + 0,8} = 5^2$, soit 25. $7^{3 - 0,5} = 7^{2,5}$. $2^{1,5 \times 4} = 2^6$, soit 64.
> $25^{\frac{1}{2}} = 5$, car $5^2 = 25$.
> $1\,000^{\frac{1}{3}} = 10$, car $10^3 = 1\,000$.
= La courbe
Sur ce graphique, quelle courbe est celle de $1,8^x$ ? Celle de $0,5^x$ ? Quel point ont-elles en commun ?
@ axes -2 3 -1 5 ; f Math.pow(1.8,x) -2 2.7 bleu ; f Math.pow(0.5,x) -2 3 rouge
? Où passent TOUTES ces courbes ? Peuvent-elles couper l'axe horizontal ?
> $1,8 > 1$ : la fonction est croissante. C'est la courbe bleue.
> $0 < 0,5 < 1$ : la fonction est décroissante. C'est la courbe rouge.
> Elles passent toutes les deux par (0 ; 1). Elles restent toujours au-dessus de l'axe : $a^x > 0$.
= Le taux moyen
Un loyer est multiplié par 1,21 en 2 ans. Quel est le taux d'évolution annuel moyen ? Pourquoi n'est-ce pas 10,5 % ?
? Que fais-tu pour « défaire » une puissance ?
> On cherche $t$ tel que $(1 + t)^2 = 1,21$.
> $1 + t = 1,21^{\frac{1}{2}} = 1,1$, donc $t = 0,1$, soit 10 % par an.
> Avec 10,5 % : $1,105^2 \approx 1,221$. C'est trop, car la 2e hausse porte aussi sur la 1re.
= Un seuil
Un café à 80 °C perd 10 % de sa température chaque minute : $f(t) = 80 \times 0,9^t$. À partir de quelle minute entière est-il sous 50 °C ?
? Comment cherches-tu quand aucune méthode de calcul ne marche ?
> On essaie avec la calculatrice.
|$t$|3|4|5||$f(t)$|58,3|52,5|47,2
> $f$ est décroissante : c'est à partir de la 5e minute.

# 1ere_ch7_lecon1.html
= Sachant que
|  |Sport|Pas sport|Total||Filles|30|20|50||Garçons|18|12|30||Total|48|32|80
On choisit une personne au hasard. $F$ : « c'est une fille ». $S$ : « elle fait du sport ». Calcule $P_F(S)$, puis $P_S(F)$.
? Que devient le « total » quand on sait déjà quelque chose ?
> On sait que c'est une fille : on regarde seulement les 50 filles.
> $P_F(S) = \frac{30}{50} = 0,6$
> Maintenant on regarde seulement les 48 sportifs : $P_S(F) = \frac{30}{48} = 0,625$. Ce n'est pas la même question.
= Indépendants ?
Avec le même tableau, $F$ et $S$ sont-ils indépendants ?
? Explique « indépendants » sans utiliser de formule.
> $P(S) = \frac{48}{80} = 0,6$ et $P_F(S) = 0,6$.
> Savoir que c'est une fille ne change pas la probabilité : $F$ et $S$ sont indépendants.
= Un arbre
30 % des colis partent par avion. 5 % des colis par avion sont en retard. Pour les autres, c'est 20 %.
$A$ : « le colis part par avion ». $B$ : « il est en retard ». Fais l'arbre, puis calcule $P(B)$.
? Quand multiplies-tu ? Quand ajoutes-tu ?
> @ arbre A 0,3 0,05 0,95 ; Ā 0,7 0,2 0,8
> 0,3 × 0,05 = 0,015 et 0,7 × 0,2 = 0,14
> $P(B) = 0,015 + 0,14 = 0,155$. 15,5 % des colis sont en retard.
= Dans l'autre sens
Un colis est en retard. Quelle est la probabilité qu'il soit parti par avion ? Arrondis au centième.
? Pourquoi ne lit-on pas ce nombre sur l'arbre ?
> $P_B(A) = \frac{P(A \cap B)}{P(B)}$
> $P_B(A) = \frac{0,015}{0,155} \approx 0,10$
= Au moins une fois
Léo marque un panier avec une probabilité de 0,8. Il tire 2 fois, et les tirs sont indépendants. Quelle est la probabilité qu'il marque au moins une fois ?
? Pourquoi passe-t-on par « aucun panier » ?
> Le contraire de « au moins un panier » est « aucun panier ».
> $P(\text{aucun}) = 0,2 \times 0,2 = 0,04$
> $1 - 0,04 = 0,96$
`);
