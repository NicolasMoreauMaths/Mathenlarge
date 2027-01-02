/* ═══════════════════════════════════════════════════════════════
   echauffement-exemples.js : les exemples résolus de « S'échauffer »
   (echauffement.js), chargés seulement à l'ouverture.

   Les questions viennent de notions.js. Ici :
   • EX['notion:forme'] = [énoncé, [lignes]]  l'exemple montré après une erreur,
     avec d'autres nombres, selon la méthode des leçons. Une forme absente (les
     questions avec une figure) prend pour exemple une autre question de la banque.
   • PLUS  trois petites bases qui manquaient à la banque : les tables, les carrés
     et le produit en croix. Même écriture que notions.js :
     [énoncé, bonne réponse, [[réponse fausse, d'où vient l'erreur]…], explication]
   • SAUF['notion:forme']  une question de la banque à laisser de côté.
   ═══════════════════════════════════════════════════════════════ */
(function (window, Math) {
  'use strict';
  function A() { return '$\\begin{aligned}' + Array.prototype.join.call(arguments, '\\\\[.35em]') + '\\end{aligned}$'; }
  function f(a, b) { return '\\dfrac{' + a + '}{' + b + '}'; }

  var EX = {
    /* ── Tables, carrés, produit en croix ── */
    'tables:0': ['Calcule $9 \\times 6$.', ['On part d\'un produit facile : $10 \\times 6 = 60$.', '$9 \\times 6$, c\'est un « 6 » de moins :', '$60 - 6 = 54$, donc $9 \\times 6 = 54$.']],
    'tables:1': ['Quel nombre manque ? $7 \\times {?} = 42$', ['On cherche dans la table de 7.', '$7 \\times 5 = 35$ : pas encore assez.', '$7 \\times 6 = 42$ : le nombre qui manque est 6.']],
    'tables:2': ['Dans la table de 6, quel est le plus grand résultat qui ne dépasse pas 45 ?', ['$6 \\times 7 = 42$ et $6 \\times 8 = 48$.', '48 dépasse 45, donc on s\'arrête à 42.']],
    'carres:0': ['Calcule $9^2$.', ['$9^2$ se lit « 9 au carré » : on multiplie 9 par lui-même.', A('9^2 &= 9 \\times 9', '&= 81')]],
    'carres:1': ['Quel nombre positif a pour carré 36 ?', ['On cherche un nombre qui, multiplié par lui-même, donne 36.', '$5 \\times 5 = 25$ : trop petit.', '$6 \\times 6 = 36$ : c\'est 6.']],
    'carres:2': ['Calcule $3^2 + 5^2$.', ['On calcule d\'abord chaque carré, puis on additionne.', A('3^2 + 5^2 &= 9 + 25', '&= 34')]],
    'croix:0': ['Quel nombre manque ? $' + f('?', 6) + ' = ' + f(10, 4) + '$', ['On fait le produit en croix : on multiplie les deux nombres de la diagonale connue (6 et 10), puis on divise par le nombre qui reste (4).', '$6 \\times 10 \\div 4 = 60 \\div 4 = 15$', 'Le nombre qui manque est 15.']],
    'croix:1': ['Quel nombre manque ? $' + f(12, 8) + ' = ' + f(9, '?') + '$', ['On fait le produit en croix : on multiplie les deux nombres de la diagonale connue (8 et 9), puis on divise par le nombre qui reste (12).', '$8 \\times 9 \\div 12 = 72 \\div 12 = 6$', 'Le nombre qui manque est 6.']],

    /* ── Fractions ── */
    'partage:1': ['Un gâteau est coupé en 10 parts égales. On en mange 3. Quelle fraction du gâteau reste-t-il ?', ['Il reste $10 - 3 = 7$ parts.', 'Le gâteau est partagé en 10 parts : le dénominateur est 10.', 'Il reste $' + f(7, 10) + '$ du gâteau.']],
    'partage:2': ['Dans la fraction $' + f(4, 7) + '$, que veut dire le 7 ?', ['Le 7 est le dénominateur : c\'est le nombre de parts dans l\'unité.', 'Donc l\'unité est partagée en 7 parts égales.', 'Le 4, lui, dit combien de parts on prend.']],
    'fracqte:0': ['Combien font $' + f(3, 4) + '$ de 20 € ?', ['D\'abord une seule part : $' + f(1, 4) + '$ de 20 €, c\'est $20 \\div 4 = 5$ €.', 'Puis trois parts : $3 \\times 5 = 15$ €.']],
    'fracdroite:1': ['Entre quels entiers qui se suivent se trouve $' + f(23, 6) + '$ ?', ['On fait la division euclidienne de 23 par 6 : $23 = 6 \\times 3 + 5$.', 'Donc $' + f(23, 6) + ' = 3 + ' + f(5, 6) + '$.', '$' + f(5, 6) + '$ est entre 0 et 1, donc $' + f(23, 6) + '$ est entre 3 et 4.']],
    'fracdroite:2': ['$' + f(12, 7) + '$ et $' + f(4, 7) + '$ : laquelle est plus grande que 1 ?', ['L\'unité, c\'est $' + f(7, 7) + '$ : 7 parts sur 7.', 'Avec 12 parts, on dépasse l\'unité : $' + f(12, 7) + ' > 1$.', 'Avec 4 parts, l\'unité n\'est pas complète : $' + f(4, 7) + ' < 1$.']],
    'fracegal:0': ['Simplifie le plus possible $' + f(18, 24) + '$.', ['On divise le numérateur et le dénominateur par un même nombre, jusqu\'à ne plus pouvoir.', A(f(18, 24) + ' &= ' + f('18 \\div 2', '24 \\div 2') + ' = ' + f(9, 12), '&= ' + f('9 \\div 3', '12 \\div 3') + ' = ' + f(3, 4))]],
    'fracegal:1': ['Quel nombre manque ? $' + f(3, 5) + ' = ' + f('?', 60) + '$', ['$5 \\times 12 = 60$ : le dénominateur est multiplié par 12.', 'On multiplie aussi le numérateur par 12 : $3 \\times 12 = 36$.']],
    'fracaddsimple:0': ['Calcule $' + f(3, 11) + ' + ' + f(5, 11) + '$.', ['Les dénominateurs sont les mêmes : on garde 11 et on additionne les numérateurs.', A(f(3, 11) + ' + ' + f(5, 11) + ' &= ' + f('3 + 5', 11), '&= ' + f(8, 11))]],
    'fracaddsimple:2': ['Calcule $1 - ' + f(2, 11) + '$.', ['On écrit 1 avec le même dénominateur : $1 = ' + f(11, 11) + '$.', A('1 - ' + f(2, 11) + ' &= ' + f(11, 11) + ' - ' + f(2, 11), '&= ' + f(9, 11))]],
    'fracmul:1': ['Calcule $' + f(2, 9) + ' \\times ' + f(4, 5) + '$.', ['On multiplie les numérateurs entre eux et les dénominateurs entre eux.', A(f(2, 9) + ' \\times ' + f(4, 5) + ' &= ' + f('2 \\times 4', '9 \\times 5'), '&= ' + f(8, 45))]],
    'quotient:0': ['Quelle est l\'écriture décimale de $' + f(6, 5) + '$ ?', ['$' + f(6, 5) + '$ est le quotient de 6 par 5 : on fait la division.', 'Dans 6, il y a 1 fois 5 et il reste 1 unité, c\'est-à-dire 10 dixièmes.', '10 dixièmes ÷ 5 = 2 dixièmes, donc $6 \\div 5 = 1{,}2$.']],

    /* ── Nombres entiers et décimaux ── */
    'dixiemes:0': ['Quelle est l\'écriture décimale de $' + f(253, 100) + '$ ?', ['Il faut 100 centièmes pour faire une unité.', 'Dans 253 centièmes, il y a 2 unités et il reste 53 centièmes.', '$' + f(253, 100) + ' = 2{,}53$']],
    'dixiemes:1': ['Dans $1{,}058$, quel est le chiffre des centièmes ?', ['Après la virgule, on lit dans l\'ordre : les dixièmes, les centièmes, les millièmes.', '0 dixième, 5 centièmes, 8 millièmes : le chiffre des centièmes est 5.']],
    'dixiemes:2': ['$14$ unités, $3$ dixièmes et $7$ millièmes : quel est ce nombre ?', ['Dixièmes : 3. Centièmes : il n\'y en a pas, on écrit 0. Millièmes : 7.', 'Le nombre est $14{,}307$.']],
    'decimaux:0': ['Quel est le plus grand : $27{,}8$ ou $27{,}65$ ?', ['Les parties entières sont égales : 27.', 'On compare alors les chiffres des dixièmes : $8 > 6$.', 'Donc $27{,}8 > 27{,}65$.']],
    'decimaux:1': ['Range dans l\'ordre croissant : $4{,}6$ ; $4{,}06$ ; $4{,}57$.', ['On écrit deux chiffres partout après la virgule : 4,60 ; 4,06 ; 4,57.', 'On compare les dixièmes : 0, puis 5, puis 6.', '$4{,}06 < 4{,}57 < 4{,}6$']],
    'pardix:0': ['Calcule $3{,}04 \\times 100$.', ['Multiplier par 100 : chaque chiffre monte de 2 rangs.', 'Le 3 passe des unités aux centaines, le 4 passe des centièmes aux unités : $3{,}04 \\times 100 = 304$.', 'Pour diviser, c\'est l\'inverse : chaque chiffre descend.']],
    'pardix:2': ['Par quel nombre faut-il multiplier $0{,}52$ pour obtenir $52$ ?', ['On suit un chiffre : le 2 passe des centièmes aux unités.', 'Il monte de 2 rangs, donc on a multiplié par 100.']],
    'divdec:0': ['Calcule $8{,}4 \\div 7$.', ['Dans 8 unités, il y a 1 fois 7 et il reste 1 unité.', 'On descend les 4 dixièmes et on place la virgule : 14 dixièmes ÷ 7 = 2 dixièmes.', '$8{,}4 \\div 7 = 1{,}2$']],
    'divdec:1': ['2 amis partagent équitablement une addition de 13,8 €. Combien paie chacun ?', ['Partager équitablement, c\'est diviser : $13{,}8 \\div 2$.', 'Dans 13 unités, il y a 6 fois 2 et il reste 1 unité.', '18 dixièmes ÷ 2 = 9 dixièmes, donc chacun paie 6,9 €.']],
    'euclide:0': ['Quel est le reste de la division euclidienne de 29 par 6 ?', ['On cherche combien de fois 6 dans 29 : $6 \\times 4 = 24$ et $6 \\times 5 = 30$.', '$29 = 6 \\times 4 + 5$, et 5 est plus petit que 6.', 'Le reste est 5.']],
    'diviseurs:0': ['Le nombre 147 est-il divisible par 3 ?', ['On additionne ses chiffres : $1 + 4 + 7 = 12$.', '12 est un multiple de 3, donc 147 est divisible par 3.']],
    'diviseurs:1': ['On sait que $24 = 6 \\times 4$. Que peut-on dire de 24 et de 6 ?', ['24 est dans la table de 6 : 24 est un multiple de 6.', 'Donc 6 est un diviseur de 24.']],
    'priorites:0': ['Calcule $3 + 4 \\times 11$.', ['La multiplication est prioritaire : on la calcule d\'abord.', A('3 + 4 \\times 11 &= 3 + 44', '&= 47')]],
    'priorites:1': ['Calcule $17 - 3 \\times 4 + 2$.', ['D\'abord la multiplication, puis on calcule de gauche à droite.', A('17 - 3 \\times 4 + 2 &= 17 - 12 + 2', '&= 5 + 2', '&= 7')]],
    'priorites:2': ['Une classe achète 7 cahiers à 2 € et un stylo à 1 €. Quel calcul donne le prix total ?', ['Les 7 cahiers coûtent $7 \\times 2$ €.', 'On ajoute le prix du stylo : $7 \\times 2 + 1$.', 'Pas besoin de parenthèses : la multiplication est déjà prioritaire.']],
    'vocaop:0': ['L\'expression $20 - 6 \\div 2$ est…', ['On cherche l\'opération que l\'on fait en dernier.', 'On calcule d\'abord $6 \\div 2$, puis la soustraction.', 'La dernière opération est une soustraction : c\'est une différence.']],
    'vocaop:1': ['Quel calcul correspond à « le produit de 11 par la somme de 2 et 6 » ?', ['La somme de 2 et 6, c\'est $2 + 6$.', 'On multiplie 11 par toute cette somme : il faut des parenthèses.', '$11 \\times (2 + 6)$']],

    /* ── Nombres relatifs ── */
    'relcomp:0': ['Quel est le plus grand : $-16$ ou $-12$ ?', ['On imagine la droite graduée : $-12$ est plus à droite que $-16$.', 'Donc $-12$ est le plus grand.']],
    'relcomp:1': ['Il fait $-14$ °C à Pau, $-19$ °C à Metz et 2 °C à Nice. Où fait-il le plus froid ?', ['On range du plus petit au plus grand : $-19 < -14 < 2$.', 'La plus petite température est $-19$ °C : c\'est à Metz.']],
    'reladd:0': ['Calcule $-2 - 6$.', ['Soustraire 6, c\'est ajouter son opposé : $-2 + (-6)$.', 'Les deux nombres sont négatifs : le résultat est négatif.', 'Distance à zéro : $2 + 6 = 8$, donc $-2 - 6 = -8$.']],
    'reladd:1': ['Calcule $12 - (-5)$.', ['Soustraire un nombre, c\'est ajouter son opposé. L\'opposé de $-5$ est 5.', A('12 - (-5) &= 12 + 5', '&= 17')]],
    'reladd:2': ['Il fait $-2$ °C. La température augmente de 5 °C. Combien fait-il ?', ['On calcule $-2 + 5$. Les signes sont contraires.', 'La plus grande distance à zéro est 5, donc le résultat est positif.', '$5 - 2 = 3$ : il fait 3 °C.']],
    'relmul:0': ['Calcule $-11 \\times 4$.', ['On compte les signes − : il y en a 1, c\'est impair. Le résultat est négatif.', '$11 \\times 4 = 44$, donc $-11 \\times 4 = -44$.']],
    'relmul:1': ['Calcule $-88 \\div (-11)$.', ['On compte les signes − : il y en a 2, c\'est pair. Le résultat est positif.', '$88 \\div 11 = 8$, donc $-88 \\div (-11) = 8$.']],
    'relmul:2': ['Quel est le signe de $(-9) \\times (-1) \\times (-4)$ ?', ['On compte les signes − : il y en a 3.', '3 est impair, donc le produit est négatif.']],

    /* ── Calcul littéral ── */
    'reduire:0': ['Réduis $4x + 15 - 3x$.', ['On regroupe les termes en $x$ : $4x - 3x = 1x = x$.', '15 n\'a pas de $x$ : il reste seul.', 'Résultat : $x + 15$.']],
    'reduire:1': ['Réduis $3x^2 + 2x + 1 + 5x^2 + 3$.', ['Les termes en $x^2$ : $3x^2 + 5x^2 = 8x^2$.', 'Les termes en $x$ : il n\'y a que $2x$.', 'Les nombres seuls : $1 + 3 = 4$.', 'Résultat : $8x^2 + 2x + 4$.']],
    'developper:0': ['Développe $-4(2x - 11)$.', ['$-4$ multiplie chaque terme de la parenthèse.', '$-4 \\times 2x = -8x$ et $-4 \\times (-11) = 44$.', 'Résultat : $-8x + 44$.']],
    'developper:1': ['Développe $2x(x + 11)$.', ['$2x$ multiplie chaque terme de la parenthèse.', '$2x \\times x = 2x^2$ et $2x \\times 11 = 22x$.', 'Résultat : $2x^2 + 22x$.']],
    'substituer:0': ['Calcule $2x^2 + 11$ pour $x = -3$.', ['On remplace $x$ par $-3$, avec des parenthèses, et on commence par le carré.', A('2 \\times (-3)^2 + 11 &= 2 \\times 9 + 11', '&= 18 + 11', '&= 29')]],
    'substituer:1': ['Calcule $15 - 2x$ pour $x = -6$.', ['On remplace $x$ par $-6$, avec des parenthèses.', A('15 - 2 \\times (-6) &= 15 - (-12)', '&= 15 + 12', '&= 27')]],
    'equation:2': ['Résous $3x - 5 = 10$.', ['On entoure $-5$. Pour le supprimer, on ajoute 5 des deux côtés : $3x = 15$.', 'On divise par 3 des deux côtés : $x = 5$.']],
    'imagelire:0': ['On sait que $f(7) = 11$. Que peut-on dire ?', ['7 est le nombre de départ, 11 est le nombre correspondant.', 'Donc 11 est l\'image de 7, et 7 est un antécédent de 11.']],
    'puissances:1': ['Que veut dire $6^3$ ?', ['L\'exposant 3 donne le nombre de facteurs égaux à 6.', '$6^3 = 6 \\times 6 \\times 6$']],

    /* ── Proportionnalité ── */
    'proportion:0': ['4 gommes identiques coûtent 2 €. Combien coûtent 10 gommes ?', ['Le prix est proportionnel au nombre de gommes. On passe par une seule gomme.', 'Pour 1 gomme : $2 \\div 4 = 0{,}5$ €.', 'Pour 10 gommes : $0{,}5 \\times 10 = 5$ €.']],
    'proportion:2': ['Pour 3 personnes, il faut 90 g de riz. Combien en faut-il pour 12 personnes ?', ['12 personnes, c\'est 4 fois plus que 3 personnes.', 'Il faut donc 4 fois plus de riz : $90 \\times 4 = 360$ g.']],
    'calcpourcent:0': ['Dans un groupe de 20 élèves, 7 portent des lunettes. Quel pourcentage est-ce ?', ['On cherche une fraction égale avec 100 au dénominateur.', '$20 \\times 5 = 100$, donc $' + f(7, 20) + ' = ' + f('7 \\times 5', '20 \\times 5') + ' = ' + f(35, 100) + '$.', 'C\'est 35 % du groupe.']],

    /* ── Géométrie ── */
    'notations:2': ['Un élève écrit : « (CD) = 12 cm ». Que faut-il corriger ?', ['(CD) est une droite : on ne peut pas la mesurer.', 'La longueur entre C et D s\'écrit sans parenthèses ni crochets : CD = 12 cm.']],
    'cercle:0': ['Un cercle a pour centre O et pour diamètre 15 cm. Le point B est sur ce cercle. Combien mesure $OB$ ?', ['[OB] va du centre à un point du cercle : c\'est un rayon.', 'Le diamètre est le double du rayon, donc $OB = 15 \\div 2 = 7{,}5$ cm.']],
    'cercle:2': ['Un disque a pour centre O et pour rayon 10 cm. Le point P est tel que $OP = 4$ cm. Où est P ?', ['On compare la distance $OP$ avec le rayon : $4 < 10$.', 'P est plus près de O que le cercle : il est dans le disque, mais pas sur le cercle.']],
    'mediatrice:0': ['Le point N est sur la médiatrice du segment [CD]. $NC = 15$ cm et $CD = 20$ cm. Combien mesure $ND$ ?', ['Un point de la médiatrice de [CD] est à la même distance de C et de D.', 'Donc $ND = NC = 15$ cm. La longueur $CD$ ne sert pas ici.']],
    'natureangle:2': ['Un angle mesure 35°. De quelle nature est-il ?', ['On compare avec l\'angle droit, qui mesure 90°.', '35 est entre 0 et 90 : l\'angle est aigu. Entre 90° et 180°, il serait obtus.']],
    'natureangle:3': ['Quel est le sommet de l\'angle $\\widehat{EDF}$ ?', ['Dans le nom d\'un angle, la lettre du sommet est toujours au milieu.', 'Le sommet est le point D.']],
    'angles:0': ['Dans un triangle, deux angles mesurent 52° et 73°. Combien mesure le troisième ?', ['La somme des trois angles d\'un triangle est égale à 180°.', A('180 - 52 - 73 &= 128 - 73', '&= 55'), 'Le troisième angle mesure 55°.']],
    'anglesupp:2': ['Deux angles sont supplémentaires. L\'un mesure 112°. Combien mesure l\'autre ?', ['« Supplémentaires » veut dire que leur somme est 180°.', '$180 - 112 = 68$ : l\'autre mesure 68°.']],
    'symetrie:0': ['Un segment mesure 12 cm. On trace son symétrique par rapport à une droite. Que peut-on dire du nouveau segment ?', ['C\'est comme si on pliait la feuille le long de la droite : le segment se pose exactement sur son symétrique.', 'Il garde donc sa longueur : 12 cm.']],
    'symcentrale:1': ['B′ est le symétrique de B par rapport à O, et $OB = 12$ cm. Combien mesure $BB\'$ ?', ['O est le milieu de [BB′], donc $OB\' = OB = 12$ cm.', '$BB\' = 12 + 12 = 24$ cm.']],
    'parallelo:1': ['EFGH est un parallélogramme et $\\widehat{F} = 75°$. Combien mesure $\\widehat{H}$ ?', ['F et H sont deux sommets opposés.', 'Dans un parallélogramme, les angles opposés sont de même mesure : $\\widehat{H} = 75°$.']],
    'perimetre:1': ['Un carré a un périmètre de 10 cm. Combien mesure son côté ?', ['Le périmètre, c\'est 4 fois la longueur du côté.', 'On divise donc par 4 : $10 \\div 4 = 2{,}5$ cm.']],
    'aires:3': ['On recouvre une terrasse rectangulaire de 2 m sur 10 m. Le bois coûte 30 € le mètre carré. Combien va-t-on payer ?', ['Aire de la terrasse : $2 \\times 10 = 20$ m².', 'Prix : $20 \\times 30 = 600$ €.']],
    'pythagore:2': ['Le triangle KLM est rectangle en L. Quelle est l\'égalité de Pythagore ?', ['L\'hypoténuse est le côté opposé à l\'angle droit : c\'est [KM].', 'Son carré est égal à la somme des carrés des deux autres côtés :', '$KM^2 = LK^2 + LM^2$']]
  };
  EX['imagelire:2'] = EX['imagelire:0'];

  /* ── Les trois bases ajoutées ── */
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[ri(0, a.length - 1)]; }
  function M(x) { return '$' + x + '$'; }
  function table() { return [pick([6, 7, 8, 9]), ri(3, 9)]; }
  var PLUS = {
    tables: [
      function () { var t = table(), a = t[0], b = t[1]; return ['Calcule ' + M(a + ' \\times ' + b) + '.', M(a * b), [[M(a * b - a), 'C\'est ' + a + ' × ' + (b - 1) + '. Il manque encore un « ' + a + ' ».'], [M(a * b + a), 'C\'est ' + a + ' × ' + (b + 1) + '. Il y a un « ' + a + ' » de trop.'], [M(a + b), 'Tu as additionné les deux nombres.']], M(a + ' \\times ' + b + ' = ' + a * b) + '.']; },
      function () { var t = table(), a = t[0], b = t[1]; return ['Quel nombre manque ? ' + M(a + ' \\times {?} = ' + a * b), M(b), [[M(b - 1), M(a + ' \\times ' + (b - 1) + ' = ' + a * (b - 1)) + ' : ce n\'est pas assez.'], [M(b + 1), M(a + ' \\times ' + (b + 1) + ' = ' + a * (b + 1)) + ' : c\'est trop.'], [M(a * b - a), 'Tu as fait une soustraction. Ici, il faut multiplier.']], M(a + ' \\times ' + b + ' = ' + a * b) + '.']; },
      function () { var t = table(), a = t[0], b = t[1], r = ri(1, a - 1), N = a * b + r; return ['Dans la table de ' + a + ', quel est le plus grand résultat qui ne dépasse pas ' + N + ' ?', M(a * b), [[M(a * b + a), a * b + a + ' dépasse ' + N + '.'], [M(a * b - a), 'On peut aller un peu plus loin dans la table.'], [M(b), b + ' est le nombre de fois. On demande le résultat.']], M(a + ' \\times ' + b + ' = ' + a * b) + ' et ' + M(a + ' \\times ' + (b + 1) + ' = ' + a * (b + 1)) + ', qui dépasse ' + N + '.']; }
    ],
    carres: [
      function () { var a = ri(3, 12); return ['Calcule ' + M(a + '^2') + '.', M(a * a), [[M(2 * a), 'Tu as multiplié par 2. « Au carré », c\'est le nombre multiplié par lui-même.'], [M(a + 2), 'Tu as ajouté 2.'], [M(a * 10 + 2), 'Le petit 2 est un exposant, pas un chiffre du nombre.']], M(a + '^2 = ' + a + ' \\times ' + a + ' = ' + a * a) + '.']; },
      function () { var a = ri(3, 12), k = a * a, d = k / 2; return ['Quel nombre positif a pour carré ' + k + ' ?', M(a), [[M(String(d).replace('.', '{,}')), 'Tu as divisé par 2. On cherche un nombre multiplié par lui-même.'], [M(k * k), 'Tu as calculé le carré de ' + k + '. Ici, on connaît déjà le carré.'], [M(a + 1), M((a + 1) + ' \\times ' + (a + 1) + ' = ' + (a + 1) * (a + 1)) + ' : c\'est trop.']], M(a + ' \\times ' + a + ' = ' + k) + '.']; },
      function () { var a = ri(2, 6), b = ri(a + 1, 10), s = a * a + b * b; return ['Calcule ' + M(a + '^2 + ' + b + '^2') + '.', M(s), [[M((a + b) * (a + b)), 'Tu as additionné avant de mettre au carré. Chaque carré se calcule séparément.'], [M(2 * a + 2 * b), 'Tu as multiplié par 2 au lieu de mettre au carré.'], [M(a * a + b), 'Le deuxième nombre est aussi au carré.']], M(a + '^2 + ' + b + '^2 = ' + a * a + ' + ' + b * b + ' = ' + s) + '.']; }
    ],
    croix: [
      function () { var q = quatre(), a = q[0], b = q[1], c = q[2], d = q[3]; return ['Quel nombre manque ? ' + M(f('?', b) + ' = ' + f(c, d)), M(a), faux(a, c + b - d, b, c, d), M(b + ' \\times ' + c + ' \\div ' + d + ' = ' + a) + '.']; },
      function () { var q = quatre(), a = q[0], b = q[1], c = q[2], d = q[3]; return ['Quel nombre manque ? ' + M(f(a, b) + ' = ' + f(c, '?')), M(d), faux(d, b + c - a, b, c, a), M(b + ' \\times ' + c + ' \\div ' + a + ' = ' + d) + '.']; }
    ]
  };
  /* a/b = c/d, avec des entiers, sans qu'un dénominateur soit multiple de l'autre : le produit en croix sert vraiment */
  function quatre() {
    for (;;) { var u = pick([[3, 2], [5, 2], [4, 3], [5, 3], [5, 4], [2, 5], [3, 4]]), k = ri(2, 7), l = ri(2, 7); if (k % l && l % k) return [u[0] * k, u[1] * k, u[0] * l, u[1] * l]; }
  }
  function faux(bon, somme, x, y, z) {
    var L = [];
    if (somme > 0 && somme !== bon) L.push([M(somme), 'Tu as ajouté ou enlevé le même nombre en haut et en bas : cela change la fraction.']);
    L.push([M(x * y), 'Il faut encore diviser par ' + z + '.']);
    L.push([M(bon + 2), 'Ce n\'est pas le bon nombre : les deux produits en croix ne sont pas égaux.']);
    return L;
  }

  window.MelEchauffement = { EX: EX, PLUS: PLUS, SAUF: { 'symcentrale:1': /droite/, 'reduire:0': /\$(\d*)x .*- \1x\$/ } };
})(window, Math);
