/* stylo-rouge/copies.js : les copies à corriger, 8 par classe (élèves inventés).
   Écriture : \f{a}{b} fraction, \h{ABC} angle, \r{25} racine carrée, \n retour à la ligne,
              [[...]] l'endroit entouré en rouge, ((...)) terme entouré par l'élève (méthode des flèches),
              \g{..} côté du grand triangle, \p{..} côté du petit (en couleur sur la copie au propre).
   Une ligne : r = geste (j justifier, c calculer, d conclure), t = texte, ok = pourquoi elle est bonne,
               tab = tableau, fl = { op, eq } une étape d'équation.
   Une faute : f = { a: annotation juste, non: annotations fausses expliquées, rep: [bonne ligne, [mauvaise, pourquoi]...],
               bien: ce qu'on retient, suite: lignes suivantes qui changent, ecrire: l'élève tape la ligne, dabord: faute à régler avant }.
   manque: 1 = la ligne n'est pas sur la copie, il faut toucher l'espace. */
var ANNOTATIONS = {
  concl: "Il manque la phrase réponse", question: "Ne répond pas à la question", unite: "Unité oubliée",
  prop: "Propriété non citée", theo: "Théorème non cité", recip: "Théorème et réciproque confondus",
  affirm: "Affirmé sans preuve", egal: "Signe = mal utilisé", calcul: "Erreur de calcul", etape: "Étape sautée",
  donnees: "Données non écrites", inconnue: "On ne sait pas ce que désigne x", exemple: "Un exemple ne prouve pas",
  compar: "Comparaison non écrite", operation: "Mauvaise opération", membre: "Opération faite d'un seul côté",
  conversion: "Conversion fausse", carre: "Parenthèses oubliées", methode: "Méthode non annoncée"
};

var COPIES = {
'5e': [
{ id: '5-pommes', nom: 'Jade', main: 'm', encre: 'bleu', titre: 'Proportionnalité',
  enonce: "Au marché, 3 kg de pommes coûtent 7,50 €.\nCombien coûtent 5 kg de pommes ?",
  aide: "Relis la question, puis la toute dernière ligne de la copie.",
  l: [
    { r: 'j', t: "Le prix est proportionnel à la masse de pommes.", ok: "Cette ligne est bonne : elle dit pourquoi on a le droit de calculer comme ça." },
    { r: 'j', t: "On passe à l'unité :", ok: "Cette ligne est bonne : la méthode est annoncée." },
    { r: 'c', t: "1 kg : 7,50 ÷ 3 = 2,50 €", ok: "Ce calcul est juste : on partage le prix de 3 kg en trois, et l'unité est là." },
    { r: 'c', t: "5 kg : 2,50 × 5 = 12,50 €", ok: "Ce calcul est juste, et l'unité est là." },
    { manque: 1, r: 'd', f: { a: 'concl', non: { calcul: "Les deux calculs sont justes : tu peux les refaire.", unite: "L'unité € est écrite à chaque calcul." },
      rep: ["Donc 5 kg de pommes coûtent 12,50 €.", ["Donc 12,50.", "12,50 quoi ? Et pour quoi ? Une phrase réponse reprend les mots de la question."], ["Donc 1 kg de pommes coûte 2,50 €.", "C'est vrai, mais la question porte sur 5 kg."]],
      bien: "La copie répond maintenant à la question, avec une phrase." } }
  ],
  retenir: "Un calcul ne répond pas tout seul. La dernière ligne est une phrase qui reprend les mots de la question." },

{ id: '5-cinema', nom: 'Yanis', main: 'k', encre: 'noir', titre: "Enchainement d'opérations",
  enonce: "Un groupe achète 3 places de cinéma à 8 € et 2 boissons à 4 €. Il paie avec un billet de 50 €.\nCombien d'argent lui rend-on ?",
  aide: "Prends chaque signe = un par un. Ce qui est écrit à sa gauche vaut-il autant que ce qui est écrit à sa droite ?",
  l: [
    { r: 'j', t: "On calcule le prix des places :", ok: "Cette ligne est bonne : on sait ce que le calcul va donner." },
    { r: 'c', t: "3 × 8 = 24", ok: "Ce calcul est juste : 3 places à 8 €." },
    { r: 'j', t: "On calcule le prix total :", ok: "Cette ligne est bonne : elle annonce le calcul suivant." },
    { r: 'c', t: "[[2 × 4 = 8 + 24 = 32]]", f: { a: 'egal', non: { calcul: "32 est le bon prix total. Le problème est dans la façon de l'écrire.", etape: "Toutes les étapes sont là, mais elles sont mal reliées." },
      rep: ["24 + 2 × 4 = 24 + 8 = 32", ["2 × 4 = 8 = 24 + 8 = 32", "Ici, on lit encore que 8 est égal à 32."], ["2 × 4 + 24 = 8 = 32", "Ici, on lit que 8 est égal à 32."]],
      bien: "Le résultat était bon, mais 2 × 4 n'est pas égal à 8 + 24. Maintenant, chaque signe = dit vrai." } },
    { r: 'j', t: "On calcule la monnaie :", ok: "Cette ligne est bonne : elle annonce le dernier calcul." },
    { r: 'c', t: "50 − 32 = 18", ok: "Ce calcul est juste : le billet moins le prix total." },
    { r: 'd', t: "Donc on lui rend 18 €.", ok: "Cette ligne est bonne : une phrase, l'unité, et c'est bien la question posée." }
  ],
  retenir: "Le signe = veut dire « vaut autant que ». Il ne veut pas dire « et ensuite »." },

{ id: '5-triangle', nom: 'Malo', main: 'p', encre: 'nuit', titre: "Somme des angles d'un triangle",
  enonce: "Dans le triangle RST, \\h{RST} = 48° et \\h{RTS} = 75°.\nCalculer la mesure de l'angle \\h{SRT}.",
  fig: { w: 215, h: 172, p: { S: [30, 145, -12, 8], T: [180, 145, 12, 8], R: [145.6, 20, 0, -10] }, s: ['SR', 'RT', 'ST'], a: [['R', 'S', 'T', '48°'], ['R', 'T', 'S', '75°'], ['S', 'R', 'T', '?']] },
  aide: "Un nombre arrive dans le calcul alors qu'il n'est pas dans l'énoncé. D'où vient-il ?",
  l: [
    { r: 'j', t: "On a : \\h{RST} = 48° et \\h{RTS} = 75°.", ok: "Cette ligne est bonne : elle recopie les données de l'énoncé." },
    { manque: 1, r: 'j', f: { a: 'prop', non: { donnees: "Les deux angles connus sont écrits sur la première ligne.", calcul: "180 − 48 − 75 est bien égal à 57." },
      ecrire: { t: [["180", "Combien mesurent les trois angles ensemble ? Ce nombre doit être dans ta phrase."], ["somme|ensemble|au total|en tout", "Dis bien ce qui vaut 180° : ce n'est pas un seul angle."], ["angles", "De quelles mesures parles-tu ? Le mot manque."], ["triangle", "Dans quelle figure est-ce toujours vrai ? Précise-le."]], touches: ['°'] },
      rep: ["Or la somme des angles d'un triangle mesure 180°.", ["Or le triangle RST est rectangle.", "Rien ne le dit dans l'énoncé, et cela n'explique pas le 180."], ["Or on sait que ça fait 180°.", "Qu'est-ce qui fait 180° ? La propriété doit être écrite en entier."]],
      bien: "On sait maintenant d'où vient le 180 du calcul." } },
    { r: 'c', t: "\\h{SRT} = 180 − 48 − 75", ok: "Ce calcul est juste : on part de 180 et on enlève les deux angles connus." },
    { r: 'c', t: "\\h{SRT} = 57", ok: "Ce résultat est juste." },
    { r: 'd', t: "Donc l'angle \\h{SRT} mesure 57°.", ok: "Cette ligne est bonne : une phrase, et l'unité est là." }
  ],
  retenir: "Un nombre qui n'est pas dans l'énoncé vient d'une propriété. On écrit cette propriété après « Or »." },

{ id: '5-pizza', nom: 'Nour', main: 'm', encre: 'nuit', titre: 'Fractions',
  enonce: "Léo mange \\f{1}{4} d'une pizza et Inès en mange \\f{3}{8}.\nQuelle fraction de la pizza ont-ils mangée ensemble ?",
  aide: "Cherche trois choses : le calcul est-il annoncé ? les étapes sont-elles justes ? y a-t-il une phrase à la fin ?",
  l: [
    { r: 'j', t: "On calcule :", ok: "Cette ligne est bonne : pour un simple calcul, « On calcule : » suffit." },
    { r: 'c', t: "\\f{1}{4} + \\f{3}{8}", ok: "Cette ligne est bonne : « ensemble », c'est bien une addition." },
    { r: 'j', t: "On met au même dénominateur :", ok: "Cette ligne est bonne : elle annonce la règle utilisée." },
    { r: 'c', t: "= \\f{2}{8} + \\f{3}{8}", ok: "C'est juste : un quart, c'est deux huitièmes." },
    { r: 'c', t: "= \\f{5}{8}", ok: "C'est juste : on ajoute les numérateurs et on garde le dénominateur." },
    { r: 'd', t: "Donc ils ont mangé \\f{5}{8} de la pizza.", ok: "Cette ligne est bonne : elle répond à la question par une phrase." }
  ],
  retenir: "Une copie juste, ça existe. On le dit après avoir vérifié chaque ligne, pas au hasard." },

{ id: '5-velos', nom: 'Hugo', main: 'k', encre: 'bleu', titre: 'Calcul littéral',
  enonce: "Un loueur de vélos demande 3 € de dossier, puis 4 € par heure. Soit x le nombre d'heures.\nÉcrire le prix pour x heures, puis calculer le prix pour 5 heures.",
  aide: "Refais le calcul à partir de la situation : combien paie-t-on pour 5 heures, sans utiliser de lettre ?",
  l: [
    { r: 'j', t: "Pour x heures, on paie 4x + 3 euros.", ok: "Cette ligne est bonne : 4 € pour chaque heure, et 3 € une seule fois." },
    { r: 'j', t: "On remplace x par 5 :", ok: "Cette ligne est bonne : elle dit ce qu'on va faire." },
    { r: 'c', t: "[[45 + 3]] = 48", f: { a: 'calcul', non: { egal: "45 + 3 est bien égal à 48 : ce signe = est bien utilisé.", unite: "L'unité est dans la phrase réponse. Ici, c'est un autre souci." },
      rep: ["4 × 5 + 3 = 20 + 3 = 23", ["4 + 5 + 3 = 12", "4x veut dire 4 × x, pas 4 + x."], ["4 × 5 + 3 = 4 × 8 = 32", "La multiplication se fait avant l'addition."]],
      suite: { 3: "Donc, pour 5 heures, on paie 23 €." },
      bien: "4x veut dire 4 × x. Quand x vaut 5, on n'écrit pas 45. La conclusion change aussi." } },
    { r: 'd', t: "Donc, pour 5 heures, on paie 48 €.", ok: "La phrase est bien écrite. Mais son nombre vient de la ligne du dessus : vérifie-la." }
  ],
  retenir: "Une copie bien rédigée peut contenir un calcul faux. On vérifie aussi les nombres." },

{ id: '5-trajet', nom: 'Sana', main: 'p', encre: 'bleu', titre: 'Moyenne',
  enonce: "Cette semaine, Sana a mis 12 min, 15 min, 9 min, 20 min et 14 min pour aller au collège.\nEn moyenne, met-elle moins d'un quart d'heure ?",
  aide: "La question n'est pas « Quelle est la moyenne ? ». Que demande-t-on vraiment ?",
  l: [
    { r: 'j', t: "On calcule la moyenne des durées :", ok: "Cette ligne est bonne : le calcul est annoncé." },
    { r: 'c', t: "12 + 15 + 9 + 20 + 14 = 70", ok: "Cette somme est juste : tu peux la refaire." },
    { r: 'c', t: "70 ÷ 5 = 14", ok: "C'est juste : il y a 5 trajets, on divise donc par 5." },
    { r: 'd', t: "[[Donc la moyenne est 14 min.]]", ou: 1, f: { a: 'question', non: { calcul: "La moyenne est bien 14 min.", unite: "L'unité « min » est écrite." },
      rep: ["Un quart d'heure, c'est 15 min, et 14 < 15.\nDonc oui, en moyenne, elle met moins d'un quart d'heure.", ["Donc elle met 14 min tous les jours.", "Non : 14 min est une moyenne. Certains jours, elle met plus."], ["Donc non, elle met plus d'un quart d'heure.", "Un quart d'heure, c'est 15 min. Compare avec 14 min."]],
      bien: "On compare, puis on répond vraiment à la question." } }
  ],
  retenir: "Quand la question commence par « Est-ce que… », la réponse commence par oui ou par non, et on dit pourquoi." },

{ id: '5-paralleles', nom: 'Élio', main: 'm', encre: 'noir', titre: 'Angles et droites parallèles',
  enonce: "Les droites (d) et (d′) sont coupées par une sécante. L'angle 1 et l'angle 2 mesurent 62°.\nLes droites (d) et (d′) sont-elles parallèles ?",
  fig: { w: 215, h: 168, p: { E: [134, 50, null], F: [96.8, 120, null], a: [18, 50, null], b: [200, 50, null], c: [18, 120, null], e: [200, 120, null], g: [73.5, 164, null], h: [157, 7, null] }, s: ['ab', 'ce', 'gh'], a: [['a', 'E', 'g', '1'], ['e', 'F', 'h', '2']], tx: [[192, 38, '(d)'], [192, 137, '(d′)']] },
  aide: "Pour chaque ligne, demande-toi : est-ce une donnée, une propriété du cours, ou seulement une impression ?",
  l: [
    { r: 'j', t: "On a : les angles 1 et 2 sont alternes-internes.", ok: "Cette ligne est bonne : ils sont de part et d'autre de la sécante, à l'intérieur de la bande." },
    { r: 'j', t: "Ils mesurent tous les deux 62°.", ok: "Cette ligne est bonne : c'est une donnée de l'énoncé." },
    { r: 'j', t: "[[On voit sur la figure que (d) et (d′) ne se coupent pas.]]", f: { a: 'affirm', non: { donnees: "Les données sont écrites sur les deux premières lignes.", question: "La réponse à la question est sur la dernière ligne." },
      rep: ["Or si deux droites coupées par une sécante forment deux angles alternes-internes de même mesure, alors ces droites sont parallèles.", ["Or si deux droites parallèles sont coupées par une sécante, alors les angles alternes-internes ont la même mesure.", "Cette propriété part de droites parallèles. Ici, on ne sait pas encore qu'elles le sont."], ["Or les deux droites ont l'air parallèles.", "« Avoir l'air » ne prouve rien : sur la figure, 61° ou 62°, c'est presque pareil."]],
      bien: "Ce n'est plus l'œil qui décide, c'est une propriété du cours." } },
    { r: 'd', t: "Donc les droites (d) et (d′) sont parallèles.", ok: "Cette conclusion est juste. Reste à savoir si elle est bien prouvée." }
  ],
  retenir: "« On voit que » ne prouve rien. Une figure aide à trouver l'idée, la propriété la prouve." },

{ id: '5-isocele', nom: 'Lina', main: 'k', encre: 'nuit', titre: "Angles d'un triangle isocèle",
  enonce: "Le triangle ABC est isocèle en A et \\h{BAC} = 40°.\nCalculer la mesure de l'angle \\h{ABC}.",
  fig: { w: 200, h: 180, p: { A: [100, 20, 0, -10], B: [50, 157.4, -12, 8], C: [150, 157.4, 12, 8] }, s: ['AB', 'AC', 'BC'], m: ['AB', 'AC'], a: [['B', 'A', 'C', '40°'], ['A', 'B', 'C', '?']] },
  aide: "Pourquoi a-t-on le droit de partager 140 en deux parts égales ? Vérifie aussi la fin de la copie.",
  l: [
    { r: 'j', t: "On a : ABC est isocèle en A et \\h{BAC} = 40°.", ok: "Cette ligne est bonne : ce sont les données de l'énoncé." },
    { r: 'j', t: "Or la somme des angles d'un triangle mesure 180°.", ok: "Cette ligne est bonne : la propriété est écrite en entier." },
    { r: 'c', t: "\\h{ABC} + \\h{ACB} = 180 − 40 = 140", ok: "Ce calcul est juste : c'est ce qui reste pour les deux autres angles." },
    { manque: 1, r: 'j', f: { a: 'prop', non: { calcul: "140 ÷ 2 est bien égal à 70.", donnees: "« Isocèle en A » est écrit dès la première ligne." },
      rep: ["Or, dans un triangle isocèle, les angles à la base ont la même mesure.", ["Or, dans un triangle isocèle, tous les angles mesurent 60°.", "Ça, c'est le triangle équilatéral."], ["Or, dans un triangle isocèle, deux côtés sont égaux.", "C'est vrai, mais le calcul porte sur des angles. Quelle propriété parle des angles ?"]],
      bien: "On sait maintenant pourquoi on partage 140 en deux parts égales." } },
    { r: 'c', t: "\\h{ABC} = 140 ÷ 2 = 70", ok: "Ce calcul est juste." },
    { r: 'd', t: "Donc l'angle \\h{ABC} mesure [[70]].", f: { a: 'unite', non: { calcul: "70 est la bonne valeur.", question: "C'est bien l'angle ABC que l'on cherchait." },
      ecrire: { t: [["^donc", "Commence par « Donc » : c'est la conclusion."], ["abc", "De quel angle parle-t-on ? Nomme-le."], ["(^|\\D)70(\\D|$)", "La valeur trouvée par Lina était juste : reprends-la."], ["70 ?(°|deg)", "Il manque encore l'unité."]], touches: ['°'] },
      rep: ["Donc l'angle \\h{ABC} mesure 70°.", ["Donc l'angle \\h{ABC} mesure 70 cm.", "Un angle ne se mesure pas en centimètres."], ["Donc l'angle \\h{ABC} mesure 70 %.", "Ce signe veut dire « pour cent »."]],
      bien: "70 tout seul ne veut rien dire. Avec son unité, c'est une mesure d'angle." } }
  ],
  retenir: "Deux calculs, deux raisons. Chaque calcul qui utilise une propriété a son « Or… »." }
],

'4e': [
{ id: '4-pythagore', nom: 'Tom', main: 'k', encre: 'bleu', titre: 'Théorème de Pythagore',
  enonce: "PQR est un triangle rectangle en Q, avec PQ = 6 cm et QR = 8 cm.\nCalculer PR.",
  fig: { w: 215, h: 168, p: { Q: [30, 140, -12, 8], P: [30, 35, -4, -10], R: [170, 140, 12, 8] }, s: ['QP', 'QR', 'PR'], d: [['P', 'Q', 'R']], c: [['Q', 'P', '6 cm', -4, 0, 'end'], ['Q', 'R', '8 cm', 0, 16], ['P', 'R', '?', 10, -6]] },
  aide: "La copie passe des données à une égalité avec des carrés. Qu'est-ce qui permet de l'écrire ?",
  l: [
    { r: 'j', t: "On a : PQR est rectangle en Q\nPQ = 6 cm ; QR = 8 cm ; hypoténuse : PR", ok: "Cette ligne est bonne : le triangle rectangle, les longueurs connues et l'hypoténuse sont écrits." },
    { manque: 1, r: 'j', f: { a: 'theo', non: { donnees: "Les données sont complètes : l'angle droit, les deux longueurs et l'hypoténuse.", calcul: "36 + 64 = 100, et la racine carrée de 100 est 10 : tout est juste." },
      rep: ["Or, d'après le théorème de Pythagore :", ["Or, d'après la réciproque du théorème de Pythagore :", "La réciproque sert à prouver qu'un triangle est rectangle. Ici, on le sait déjà."], ["Or le triangle PQR est rectangle :", "C'est une donnée, déjà écrite. Quel théorème donne l'égalité avec les carrés ?"]],
      bien: "L'égalité avec les carrés a maintenant une raison d'être." } },
    { r: 'c', t: "PR² = PQ² + QR²", ok: "Cette égalité est juste : le carré de l'hypoténuse est tout seul d'un côté." },
    { r: 'c', t: "PR² = 6² + 8² = 36 + 64 = 100", ok: "Ce calcul est juste, et chaque signe = dit vrai." },
    { r: 'c', t: "PR = \\r{100} = 10", ok: "C'est juste : PR est le nombre positif dont le carré vaut 100." },
    { r: 'd', t: "Donc PR mesure 10 cm.", ok: "Cette ligne est bonne : une phrase, et l'unité est là." }
  ],
  retenir: "On a, Or, Donc : entre les données et l'égalité, il y a toujours le nom du théorème." },

{ id: '4-crepes', nom: 'Aya', main: 'm', encre: 'bleu', titre: 'Proportionnalité',
  enonce: "Pour faire 6 crêpes, il faut 150 g de farine.\nQuelle masse de farine faut-il pour 15 crêpes ?",
  aide: "Lis seulement la dernière ligne. Quelqu'un qui n'a pas l'énoncé la comprendrait-il ?",
  l: [
    { r: 'j', t: "Les deux grandeurs proportionnelles sont le nombre de crêpes et la masse de farine (en g).", ok: "Cette ligne est bonne : les deux grandeurs sont nommées avec précision." },
    { r: 'j', t: "On utilise le passage à l'unité.", ok: "Cette ligne est bonne : la méthode est citée." },
    { r: 'c', t: "Pour 1 crêpe : 150 ÷ 6 = 25 g", ok: "Ce calcul est juste, et on sait ce qu'il donne." },
    { r: 'c', t: "Pour 15 crêpes : 25 × 15 = 375 g", ok: "Ce calcul est juste." },
    { r: 'd', t: "Donc il faut [[375]].", ou: 1, f: { a: 'unite', non: { calcul: "375 est la bonne valeur.", affirm: "Le résultat est bien prouvé par les calculs du dessus." },
      ecrire: { t: [["^donc", "Commence par « Donc » : c'est la conclusion."], ["(^|\\D)375(\\D|$)", "La valeur trouvée par Aya était juste : reprends-la."], ["375 ?(g|grammes?)([^a-z]|$)", "375 quoi ? Il manque encore l'unité."], ["farine", "375 g de quoi ? Dis-le."], ["15", "Pour combien de crêpes ? Reprends les mots de la question."]] },
      rep: ["Donc, pour 15 crêpes, il faut 375 g de farine.", ["Donc il faut 375 crêpes.", "375 est une masse de farine, pas un nombre de crêpes."], ["Donc, pour 1 crêpe, il faut 375 g de farine.", "375 g, c'est pour 15 crêpes."]],
      bien: "La phrase se comprend maintenant sans relire l'énoncé." } }
  ],
  retenir: "Une bonne phrase réponse se comprend toute seule : combien, de quoi, pour quoi, avec l'unité." },

{ id: '4-reciproque', nom: 'Ilan', main: 'p', encre: 'noir', titre: 'Réciproque du théorème de Pythagore',
  enonce: "Dans le triangle KLM, on a KL = 7 cm, LM = 24 cm et KM = 25 cm.\nLe triangle KLM est-il rectangle ?",
  fig: { w: 230, h: 130, p: { L: [28, 100, -12, 8], K: [28, 48, -4, -10], M: [206, 100, 12, 8] }, s: ['LK', 'LM', 'KM'], c: [['L', 'K', '7 cm', -4, 0, 'end'], ['L', 'M', '24 cm', 0, 16], ['K', 'M', '25 cm', 6, -8]] },
  aide: "Au départ, sait-on que le triangle est rectangle, ou cherche-t-on à le prouver ?",
  l: [
    { r: 'j', t: "On a : le plus long côté est [KM].", ok: "Cette ligne est bonne : c'est toujours le plus long côté qu'on met tout seul." },
    { r: 'c', t: "Gauche : KM² = 25² = 625", ok: "Ce calcul est juste. Gauche et Droite sont calculées séparément." },
    { r: 'c', t: "Droite : KL² + LM² = 7² + 24²\n= 49 + 576 = 625", ok: "Ce calcul est juste." },
    { r: 'j', t: "Or : KM² = KL² + LM²", ok: "Cette ligne est bonne : on compare les deux résultats, 625 et 625." },
    { r: 'd', t: "Donc, d'après [[le théorème de Pythagore]], le triangle KLM est rectangle en L.", f: { a: 'recip', non: { calcul: "625 = 625 : les calculs sont justes.", question: "La phrase répond bien à la question : on sait si le triangle est rectangle." },
      rep: ["Donc, d'après la réciproque du théorème de Pythagore, le triangle KLM est rectangle en L.", ["Donc, d'après la contraposée du théorème de Pythagore, le triangle KLM est rectangle en L.", "La contraposée sert à prouver qu'un triangle n'est pas rectangle."], ["Donc, d'après la réciproque du théorème de Pythagore, le triangle KLM est rectangle en K.", "L'angle droit est en face du plus long côté [KM]. Quel sommet n'est pas sur [KM] ?"]],
      bien: "On part des longueurs pour trouver l'angle droit : c'est la réciproque." } }
  ],
  retenir: "Angle droit connu, longueur cherchée : le théorème. Longueurs connues, angle droit cherché : la réciproque." },

{ id: '4-fractions', nom: 'Mila', main: 'm', encre: 'noir', titre: 'Fractions',
  enonce: "Calculer A et donner le résultat sous forme simplifiée.\nA = \\f{5}{6} − \\f{1}{2} × \\f{1}{3}",
  aide: "Vérifie dans l'ordre : quelle opération est prioritaire ? les dénominateurs sont-ils les mêmes ? la fraction est-elle simplifiée ?",
  l: [
    { r: 'j', t: "On calcule :", ok: "Cette ligne est bonne : pour un simple calcul, « On calcule : » suffit." },
    { r: 'c', t: "A = \\f{5}{6} − \\f{1}{2} × \\f{1}{3}", ok: "Le calcul est bien recopié." },
    { r: 'c', t: "A = \\f{5}{6} − \\f{1}{6}", ok: "C'est juste : la multiplication est prioritaire, et 2 × 3 = 6." },
    { r: 'c', t: "A = \\f{4}{6}", ok: "C'est juste : les dénominateurs étaient déjà les mêmes." },
    { r: 'j', t: "On simplifie par 2 :", ok: "Cette ligne est bonne : on sait par quel nombre on divise en haut et en bas." },
    { r: 'c', t: "A = \\f{2}{3}", ok: "C'est juste, et on ne peut plus simplifier." }
  ],
  retenir: "Pour « Calculer », pas besoin de longue phrase : on annonce, puis on écrit une étape par ligne." },

{ id: '4-equation', nom: 'Adam', main: 'k', encre: 'noir', titre: 'Équations',
  enonce: "Résoudre l'équation :\n5x − 4 = 2x + 11",
  aide: "Regarde le terme entouré à chaque étape. L'opération écrite sur les flèches le fait-elle vraiment disparaitre ?",
  l: [
    { r: 'j', t: "On résout l'équation :", ok: "Cette ligne est bonne : elle reprend le verbe de la consigne." },
    { r: 'c', fl: { eq: "5x − 4 = ((2x)) + 11" }, ok: "L'équation est bien recopiée, et 2x est le premier terme à supprimer." },
    { r: 'c', fl: { op: "− 2x", eq: "3x ((− 4)) = 11" }, ok: "C'est juste : on enlève 2x des deux côtés. Le terme suivant est entouré avec son signe." },
    { r: 'c', fl: { op: "− 4", eq: "((3))x = 7" }, f: { a: 'operation', non: { membre: "« − 4 » est bien écrit des deux côtés.", calcul: "11 − 4 est bien égal à 7. C'est le choix de l'opération qui pose problème." },
      rep: [{ rouge: "+ 4 des deux côtés : 3x = 15", fl: { op: "+ 4", eq: "((3))x = 15" } }, ["+ 4 à gauche seulement : 3x = 11", "Une égalité reste vraie si on fait la même opération des deux côtés."], ["− 11 des deux côtés : 3x − 15 = 0", "L'égalité est juste, mais « − 4 » n'a pas disparu : x n'est pas plus seul."]],
      suite: { 4: { rouge: "x = 5", fl: { op: "÷ 3", eq: "x = 5" } }, 5: "Donc la solution est x = 5." },
      bien: "Pour supprimer « − 4 », on ajoute 4 des deux côtés. La fin de la copie change aussi." } },
    { r: 'c', fl: { op: "÷ 3", eq: "x = \\f{7}{3}" }, ok: "Diviser par 3 des deux côtés est la bonne idée. Mais le 7 vient de la ligne du dessus : vérifie-la." },
    { r: 'd', t: "Donc la solution est x = \\f{7}{3}.", ok: "La phrase est bien écrite. Mais son nombre vient des lignes du dessus." }
  ],
  retenir: "On entoure le terme avec son signe, puis on fait l'opération contraire des deux côtés. À la fin, on remplace x pour vérifier." },

{ id: '4-contraposee', nom: 'Rose', main: 'p', encre: 'nuit', titre: 'Triangle rectangle ou non ?',
  enonce: "Dans le triangle ABC, on a AB = 6 cm, AC = 7 cm et BC = 9 cm.\nLe triangle ABC est-il rectangle ?",
  fig: { w: 225, h: 140, p: { B: [28, 118, -12, 8], C: [198, 118, 12, 8], A: [99.4, 30, 0, -10] }, s: ['AB', 'AC', 'BC'], c: [['B', 'A', '6 cm', -8, -4, 'end'], ['A', 'C', '7 cm', 10, -6, 'start'], ['B', 'C', '9 cm', 0, 16]] },
  aide: "Une égalité s'écrit seulement quand on la connait déjà, ou quand on l'a vérifiée. Regarde aussi ce qui relie les calculs à la conclusion.",
  l: [
    { r: 'j', t: "On a : [[BC² = AB² + AC²]]", f: { a: 'affirm', non: { calcul: "Ce n'est pas encore un calcul. Demande-toi plutôt d'où sort cette égalité.", theo: "Le théorème est cité à la fin. Ici, le souci est ailleurs." },
      rep: ["On a : le plus long côté est [BC].", ["On a : ABC est rectangle en A.", "C'est justement ce qu'on cherche à savoir."], ["On a : AB² + AC² = BC²", "C'est la même égalité, écrite dans l'autre sens. On ne sait toujours pas si elle est vraie."]],
      bien: "On ne part plus de ce qu'il faut vérifier : on dit quel côté on va comparer aux deux autres." } },
    { r: 'c', t: "Gauche : BC² = 9² = 81", ok: "Ce calcul est juste." },
    { r: 'c', t: "Droite : AB² + AC² = 6² + 7²\n= 36 + 49 = 85", ok: "Ce calcul est juste." },
    { manque: 1, r: 'j', f: { a: 'compar', non: { calcul: "81 et 85 sont justes.", unite: "Ici, on compare des carrés : l'unité n'est pas le souci." },
      rep: ["Or : BC² ≠ AB² + AC²", ["Or : BC² = AB² + AC²", "81 et 85 ne sont pas égaux."], ["Or : BC ≠ AB + AC", "On a calculé des carrés : c'est eux qu'on compare."]],
      bien: "On dit maintenant ce que les deux résultats montrent." } },
    { r: 'd', t: "Donc, d'après la contraposée du théorème de Pythagore, le triangle ABC n'est pas rectangle.", ok: "Cette conclusion est juste, et la contraposée est bien citée." }
  ],
  retenir: "On ne commence jamais par ce qu'on veut savoir. Gauche, Droite, on compare, puis on conclut." },

{ id: '4-programme', nom: 'Karim', main: 'm', encre: 'nuit', titre: 'Programme de calcul',
  enonce: "Programme : choisir un nombre, le multiplier par 4, ajouter 6, puis soustraire le double du nombre choisi.\nKarim dit : « Le résultat est toujours le double du nombre choisi, plus 6. » A-t-il raison ?",
  aide: "Dans la phrase de Karim, un mot est très fort. Combien de nombres faudrait-il essayer ?",
  l: [
    { r: 'j', t: "On teste avec 5 :", ok: "Essayer un nombre est une bonne idée pour comprendre. Attention à ce qu'on en déduit." },
    { r: 'c', t: "5 × 4 + 6 − 2 × 5\n= 20 + 6 − 10 = 16", ok: "Ce calcul est juste : le programme donne bien 16." },
    { r: 'c', t: "2 × 5 + 6 = 16", ok: "Ce calcul est juste : le double de 5, plus 6." },
    { r: 'j', t: "On trouve 16 des deux côtés.", ok: "C'est vrai : pour 5, ça marche." },
    { r: 'd', t: "[[Donc Karim a raison.]]", ou: 1, f: { a: 'exemple', non: { calcul: "Les deux calculs donnent bien 16.", question: "C'est bien une réponse à la question. Mais est-elle prouvée ?" },
      rep: ["Soit x le nombre choisi.\n4x + 6 − 2x = 2x + 6\nDonc Karim a raison.", ["On teste aussi avec 10 et avec 100.\nDonc Karim a raison.", "Même avec cent essais, il reste des nombres qu'on n'a pas testés."], ["Ça marche avec 5.\nDonc ça marche avec tous les nombres.", "5 est un seul nombre. Et si 7 ne marchait pas ?"]],
      bien: "Avec la lettre x, on traite tous les nombres d'un seul coup." } }
  ],
  propre: [['j', "Soit x le nombre choisi."], ['c', "On multiplie par 4 : 4x"], ['c', "On ajoute 6 : 4x + 6"], ['c', "On soustrait le double : 4x + 6 − 2x"], ['c', "On réduit : 2x + 6"], ['d', "Le résultat est 2x + 6 pour tous les nombres x.\nDonc Karim a raison."]],
  retenir: "Un exemple peut prouver que c'est faux. Il ne prouve jamais que c'est toujours vrai." },

{ id: '4-train', nom: 'Zoé', main: 'k', encre: 'bleu', titre: 'Vitesse',
  enonce: "Un train roule à la vitesse constante de 160 km/h.\nQuelle distance parcourt-il en 1 h 15 min ?",
  aide: "Combien y a-t-il de minutes dans une heure ? Regarde comment les 15 minutes ont été écrites.",
  l: [
    { r: 'c', t: "On convertit : 1 h 15 min = [[1,15 h]]", f: { a: 'conversion', non: { unite: "L'unité « h » est écrite. C'est le nombre qui ne va pas.", etape: "Même avec plus d'étapes, ce résultat resterait faux." },
      rep: ["15 ÷ 60 = 0,25\nOn convertit : 1 h 15 min = 1,25 h", ["On convertit : 1 h 15 min = 1,75 h", "0,75 h, c'est trois quarts d'heure."], ["15 ÷ 100 = 0,15\nOn convertit : 1 h 15 min = 1,15 h", "Une heure ne contient pas 100 minutes."]],
      suite: { 3: { rouge: "Temps : 1,25 h", tab: [["Distance (km)", "160", "?"], ["Temps (h)", "1", "1,25"]] }, 4: "? = 160 × 1,25 ÷ 1 = 200" },
      bien: "15 min, c'est un quart d'heure, donc 0,25 h. Le tableau et le calcul changent aussi." } },
    { r: 'j', t: "La distance est proportionnelle à la durée.", ok: "Cette ligne est bonne : la vitesse du train est constante." },
    { r: 'j', t: "On utilise un tableau :", ok: "Cette ligne est bonne : la méthode est annoncée." },
    { r: 'c', tab: [["Distance (km)", "160", "?"], ["Temps (h)", "1", "[[1,15]]"]], ok: "Le tableau est bien construit : 160 km en 1 h. Mais la dernière durée vient de la première ligne." },
    { r: 'c', t: "? = 160 × 1,15 ÷ 1 = 184", ok: "La méthode est la bonne. Mais la durée utilisée vient de la première ligne." },
    { manque: 1, r: 'd', f: { a: 'concl', dabord: 0, non: { prop: "La proportionnalité est écrite sur la deuxième ligne.", calcul: "Le calcul a été corrigé. Ici, il manque quelque chose." },
      ecrire: { t: [["^donc", "Commence par « Donc » : c'est la conclusion."], ["(^|\\D)200(\\D|$)", "Reprends la distance trouvée au-dessus."], ["200 ?(km|kilom)", "Il manque l'unité de la distance."], ["train|parcour", "Qui parcourt cette distance ? Reprends les mots de la question."]] },
      rep: ["Donc le train parcourt 200 km en 1 h 15 min.", ["Donc le train roule à 200 km/h.", "200 est une distance. La vitesse est donnée par l'énoncé."], ["Donc 200.", "200 quoi ? Une phrase réponse reprend les mots de la question."]],
      bien: "La copie répond maintenant à la question, avec la bonne unité." } }
  ],
  retenir: "1 h 15 min ne s'écrit pas 1,15 h. Une heure compte 60 minutes, pas 100." }
],

'3e': [
{ id: '3-thales', nom: 'Léna', main: 'm', encre: 'bleu', titre: 'Théorème de Thalès',
  enonce: "A, M et B sont alignés. A, N et C sont alignés. Les droites (MN) et (BC) sont parallèles.\nAM = 4 cm ; AB = 10 cm ; AN = 6 cm. Calculer AC.",
  fig: { w: 220, h: 178, p: { A: [22, 92, -12, 4], B: [116, 158, 4, 16], C: [184, 33, 12, -2], M: [59.6, 118.4, -8, 14], N: [86.8, 68.4, -4, -9] }, s: ['AB', 'AC', 'BC', 'MN'] },
  aide: "Un théorème ne marche pas toujours : il lui faut des conditions. La copie les donne-t-elle avant de s'en servir ?",
  l: [
    { manque: 1, r: 'j', f: { a: 'donnees', non: { theo: "Le théorème de Thalès est cité sur la première ligne.", calcul: "10 × 6 ÷ 4 est bien égal à 15." },
      rep: ["On a : A, M, B alignés ; A, N, C alignés\n(MN) est parallèle à (BC)", ["On a : le triangle ABC est rectangle en A.", "L'énoncé n'en parle pas, et Thalès n'en a pas besoin."], ["On a : AC = 15 cm", "C'est ce qu'on cherche : on ne peut pas le mettre dans les données."]],
      bien: "Les points alignés et les droites parallèles : sans eux, pas de théorème de Thalès." } },
    { r: 'j', t: "Or, d'après le théorème de Thalès :", ok: "Cette ligne est bonne : le théorème est cité." },
    { r: 'c', t: "\\f{\\g{AB}}{\\p{AM}} = \\f{\\g{AC}}{\\p{AN}} = \\f{\\g{BC}}{\\p{MN}}", ok: "C'est juste : le grand triangle est en haut, le petit en bas, partout." },
    { r: 'c', t: "\\f{\\g{10}}{\\p{4}} = \\f{\\g{AC}}{\\p{6}}", ok: "C'est juste : on garde les deux quotients utiles et on remplace." },
    { r: 'c', t: "AC = 10 × 6 ÷ 4 = 15", ok: "Ce produit en croix est juste." },
    { r: 'd', t: "Donc AC mesure 15 cm.", ok: "Cette ligne est bonne : une phrase, et l'unité est là." }
  ],
  note: "En rouge, le grand triangle ABC. En vert, le petit triangle AMN.",
  retenir: "Avant de citer un théorème, on écrit tout ce qu'il demande. Pour Thalès : les points alignés et les droites parallèles." },

{ id: '3-solde', nom: 'Jules', main: 'k', encre: 'noir', titre: 'Pourcentages',
  enonce: "Un vélo coûtait 240 €. Son prix baisse de 15 %.\nCombien coûte-t-il maintenant ?",
  aide: "Le calcul donne 36 €. Est-ce un prix possible pour ce vélo, après une petite baisse ?",
  l: [
    { r: 'j', t: "Un pourcentage est une situation de proportionnalité.", ok: "Cette ligne est bonne : elle justifie le tableau." },
    { r: 'j', t: "On utilise un tableau :", ok: "Cette ligne est bonne : la méthode est annoncée." },
    { r: 'c', tab: [["Pourcentage (%)", "100", "15"], ["Prix (€)", "240", "?"]], ok: "Ce tableau est juste : 100 % correspond au prix de départ." },
    { r: 'c', t: "? = 15 × 240 ÷ 100 = 36", ok: "Ce calcul est juste. Demande-toi ce que représentent ces 36 €." },
    { r: 'd', t: "[[Donc le vélo coûte maintenant 36 €.]]", ou: -1, f: { a: 'question', non: { calcul: "36 est juste : c'est bien 15 % de 240.", unite: "L'unité € est écrite." },
      rep: ["Nouveau prix : 240 − 36 = 204\nDonc le vélo coûte maintenant 204 €.", ["Nouveau prix : 240 + 36 = 276\nDonc le vélo coûte maintenant 276 €.", "Le prix baisse : il ne peut pas être plus grand qu'avant."], ["Nouveau prix : 240 − 15 = 225\nDonc le vélo coûte maintenant 225 €.", "On enlève 15 % du prix, pas 15 euros."]],
      bien: "36 € est la réduction. La question portait sur le nouveau prix." } }
  ],
  retenir: "Avant de conclure, relis la question et demande-toi si ta réponse est possible." },

{ id: '3-echelle', nom: 'Lila', main: 'p', encre: 'bleu', titre: 'Théorème de Pythagore',
  enonce: "Une échelle [BC] de 6,5 m est posée contre un mur vertical. Son pied B est à 2,5 m du mur.\nÀ quelle hauteur touche-t-elle le mur ?",
  fig: { w: 170, h: 180, p: { A: [60, 156, -11, 12], B: [117.5, 156, 8, 15], C: [60, 18, -12, 2] }, s: ['BC'], mur: [[60, 6, 60, 156], [60, 156, 160, 156]], d: [['C', 'A', 'B']], c: [['A', 'B', '2,5 m', 0, 17], ['B', 'C', '6,5 m', 8, -2, 'start'], ['A', 'C', '?', -10, 0, 'end']] },
  aide: "Prends chaque signe = un par un. Ce qui est à sa gauche vaut-il autant que ce qui est à sa droite ?",
  l: [
    { r: 'j', t: "On a : ABC est rectangle en A\nBC = 6,5 m ; AB = 2,5 m ; hypoténuse : BC", ok: "Cette ligne est bonne : un mur vertical et le sol font un angle droit." },
    { r: 'j', t: "Or, d'après le théorème de Pythagore :", ok: "Cette ligne est bonne : on connait l'angle droit, on cherche une longueur." },
    { r: 'c', t: "BC² = AB² + AC²", ok: "Cette égalité est juste : l'hypoténuse est toute seule." },
    { r: 'c', t: "6,5² = 2,5² + AC²", ok: "C'est juste : chaque longueur est à sa place." },
    { r: 'c', t: "42,25 = 6,25 + AC²", ok: "Ces deux carrés sont justes : tu peux les vérifier à la calculatrice." },
    { r: 'c', t: "AC² = 42,25 − 6,25 [[= 36 = 6]]", f: { a: 'egal', non: { calcul: "42,25 − 6,25 = 36, et la hauteur est bien 6. Le problème est dans l'écriture.", operation: "Pour un côté de l'angle droit, on soustrait bien." },
      rep: ["AC² = 42,25 − 6,25 = 36\nAC = \\r{36} = 6", ["AC² = 42,25 − 6,25 = 36\nAC = 36 ÷ 2 = 18", "Prendre la racine carrée, ce n'est pas diviser par 2."], ["AC² = 42,25 − 6,25 = 36\nAC² = 6", "AC² vaut déjà 36. C'est AC qui vaut 6."]],
      bien: "36 n'est pas égal à 6. On passe de AC² à AC sur une nouvelle ligne." } },
    { r: 'd', t: "Donc l'échelle touche le mur à 6 m du sol.", ok: "Cette ligne est bonne : elle répond avec les mots de l'énoncé." }
  ],
  retenir: "AC² et AC sont deux nombres différents. Quand on prend la racine carrée, on change de ligne." },

{ id: '3-imprimante', nom: 'Noé', main: 'm', encre: 'noir', titre: 'Proportionnalité',
  enonce: "Une imprimante imprime toujours au même rythme : 48 pages en 3 min.\nCombien de pages imprime-t-elle en 4 min 30 s ?",
  aide: "Une méthode que tu n'aurais pas choisie peut être juste. Vérifie chaque ligne pour elle-même.",
  l: [
    { r: 'j', t: "Les deux grandeurs proportionnelles sont le nombre de pages et la durée.", ok: "Cette ligne est bonne : le rythme est toujours le même." },
    { r: 'j', t: "On utilise la linéarité :\n4 min 30 s = 3 min + 1 min 30 s", ok: "Cette ligne est bonne : la méthode est citée, et 3 min + 1 min 30 s font bien 4 min 30 s." },
    { r: 'c', t: "En 1 min 30 s : 48 ÷ 2 = 24 pages", ok: "C'est juste : 1 min 30 s est la moitié de 3 min." },
    { r: 'c', t: "En 4 min 30 s : 48 + 24 = 72 pages", ok: "C'est juste : on ajoute les deux durées, donc les deux nombres de pages." },
    { r: 'd', t: "Donc, en 4 min 30 s, elle imprime 72 pages.", ok: "Cette ligne est bonne : la phrase répond à la question." }
  ],
  retenir: "Il y a souvent plusieurs bonnes méthodes. On juge si les lignes sont justes et expliquées, pas si on aurait fait pareil." },

{ id: '3-fonction', nom: 'Maïa', main: 'k', encre: 'nuit', titre: 'Fonctions',
  enonce: "Soit la fonction f définie par f(x) = x² − 3x.\nCalculer l'image de −4 par f.",
  aide: "Refais le calcul du carré à la main : quels nombres multiplie-t-on entre eux ?",
  l: [
    { r: 'j', t: "On calcule l'image de −4 par f :", ok: "Cette ligne est bonne : on sait ce qu'on cherche." },
    { r: 'c', t: "f(−4) = [[−4²]] − 3 × (−4)", f: { a: 'carre', non: { etape: "Rien n'est sauté : x est remplacé partout. Mais comment ?", egal: "Le signe = est bien utilisé." },
      rep: ["f(−4) = (−4)² − 3 × (−4)", ["f(−4) = (−4)² − 3 − 4", "3x veut dire 3 × x : on remplace x et on garde la multiplication."], ["f(−4) = −(4)² − 3 × (−4)", "Le signe − reste en dehors du carré. C'est −4 tout entier qu'on met au carré."]],
      suite: { 2: "f(−4) = 16 + 12", 3: "f(−4) = 28", 4: "Donc l'image de −4 par f est 28." },
      bien: "(−4)² = (−4) × (−4) = 16. Sans parenthèses, seul le 4 est au carré. La suite change aussi." } },
    { r: 'c', t: "f(−4) = −16 + 12", ok: "− 3 × (−4) donne bien + 12. Mais le −16 vient de la ligne du dessus." },
    { r: 'c', t: "f(−4) = −4", ok: "Cette addition est juste. Mais les nombres viennent des lignes du dessus." },
    { r: 'd', t: "Donc l'image de −4 par f est −4.", ok: "La phrase est bien écrite. Mais son nombre vient des lignes du dessus." }
  ],
  retenir: "Quand on remplace x par un nombre négatif, on met ce nombre entre parenthèses." },

{ id: '3-cinema', nom: 'Bilal', main: 'p', encre: 'noir', titre: 'Équations',
  enonce: "Au cinéma, avec la carte, on paie 18 € une fois puis 5 € par séance. Sans la carte, on paie 8 € par séance.\nPour combien de séances paie-t-on le même prix ?",
  aide: "Lis la copie comme si tu n'avais pas l'énoncé. Comprends-tu la première ligne ? Et la dernière ?",
  l: [
    { manque: 1, r: 'j', f: { a: 'inconnue', non: { theo: "Il n'y a pas de théorème ici : on traduit une situation.", methode: "« On résout l'équation : » est écrit un peu plus bas." },
      rep: ["Soit x le nombre de séances.", ["Soit x le prix.", "Dans 5x, le prix d'une séance est 5 €. Que compte x ?"], ["Soit x le cinéma.", "x désigne un nombre. Le nombre de quoi ?"]],
      bien: "On sait maintenant ce que compte la lettre x." } },
    { r: 'j', t: "Avec la carte, on paie 18 + 5x euros.", ok: "C'est juste : 18 € une seule fois, et 5 € par séance." },
    { r: 'j', t: "Sans la carte, on paie 8x euros.", ok: "C'est juste : 8 € par séance." },
    { r: 'j', t: "On résout l'équation :", ok: "Cette ligne est bonne : « le même prix » se traduit par une égalité." },
    { r: 'c', fl: { eq: "18 ((+ 5x)) = 8x" }, ok: "C'est la bonne équation, et le terme est entouré avec son signe." },
    { r: 'c', fl: { op: "− 5x", eq: "18 = ((3))x" }, ok: "C'est juste : on enlève 5x des deux côtés." },
    { r: 'c', fl: { op: "÷ 3", eq: "6 = x" }, ok: "C'est juste : on divise par 3 des deux côtés." },
    { r: 'd', t: "[[Donc la solution est x = 6.]]", ou: 1, f: { a: 'question', non: { calcul: "6 est la bonne solution : avec 6 séances, les deux prix valent 48 €.", unite: "x compte des séances. Il ne manque pas qu'un mot : il manque la réponse." },
      ecrire: { t: [["^donc", "Commence par « Donc » : c'est la conclusion."], ["(^|\\D)6(\\D|$)|\\bsix\\b", "Reprends la solution de l'équation."], ["s[ée]ance", "6 quoi ? Reprends les mots de la question."], ["m[êe]me|autant|pareil|[ée]gal|identique", "Que se passe-t-il pour ce nombre de séances ? Dis-le."]] },
      rep: ["Donc on paie le même prix pour 6 séances.", ["Donc on paie 6 €.", "6 est un nombre de séances, pas un prix."], ["Donc la carte coûte 6 €.", "La carte coûte 18 €. Que compte x ?"]],
      bien: "La question parle de séances, la réponse aussi." } }
  ],
  retenir: "On ne laisse pas deviner ce que vaut x : on dit ce qu'il désigne au début, et on le traduit en mots à la fin." },

{ id: '3-identite', nom: 'Inès', main: 'm', encre: 'nuit', titre: 'Calcul littéral',
  enonce: "Prouver que, pour tous les nombres x :\n(x + 3)² − 9 = x(x + 6)",
  aide: "Vérifie le développement à gauche, puis à droite. Est-ce une preuve pour tous les nombres, ou seulement un exemple ?",
  l: [
    { r: 'j', t: "On développe chaque membre.", ok: "Cette ligne est bonne : la méthode est annoncée." },
    { r: 'c', t: "Gauche : (x + 3)² − 9\n= x² + 2 × x × 3 + 3² − 9", ok: "C'est juste : l'identité remarquable a bien ses trois termes." },
    { r: 'c', t: "= x² + 6x + 9 − 9 = x² + 6x", ok: "C'est juste : 9 − 9 = 0." },
    { r: 'c', t: "Droite : x(x + 6) = x × x + x × 6\n= x² + 6x", ok: "C'est juste : x multiplie les deux termes." },
    { r: 'j', t: "Les deux membres valent x² + 6x.", ok: "Cette ligne est bonne : elle dit ce que les calculs montrent." },
    { r: 'd', t: "Donc l'égalité est vraie pour tous les nombres x.", ok: "Cette conclusion est juste : on a calculé avec la lettre, pas avec un exemple." }
  ],
  retenir: "Pour prouver une égalité, on calcule les deux membres séparément, puis on compare." },

{ id: '3-recthales', nom: 'Sacha', main: 'k', encre: 'bleu', titre: 'Réciproque du théorème de Thalès',
  enonce: "M est sur le segment [AB] et N est sur le segment [AC].\nAM = 3 cm ; AB = 7,5 cm ; AN = 4 cm ; AC = 10 cm.\nLes droites (MN) et (BC) sont-elles parallèles ?",
  fig: { w: 225, h: 165, p: { A: [98, 18, 0, -9], B: [28, 133, -12, 8], C: [210, 148, 8, 12], M: [70, 64, -12, 2], N: [142.8, 70, 12, -4] }, s: ['AB', 'AC', 'BC', 'MN'] },
  aide: "Deux quotients égaux ne suffisent pas : il y a une autre condition. Et au départ, sait-on que les droites sont parallèles ?",
  l: [
    { manque: 1, r: 'j', f: { a: 'donnees', non: { calcul: "Les deux quotients valent bien 2,5.", compar: "La comparaison est faite avec « Or : »." },
      rep: ["On a : A, M, B d'une part et A, N, C d'autre part sont alignés dans le même ordre.", ["On a : (MN) est parallèle à (BC).", "C'est justement ce qu'on cherche à savoir."], ["On a : le triangle ABC est rectangle en A.", "L'énoncé n'en parle pas, et Thalès n'en a pas besoin."]],
      bien: "Sans des points alignés dans le même ordre, deux quotients égaux ne prouvent rien." } },
    { r: 'c', t: "Gauche : \\f{\\g{AB}}{\\p{AM}} = \\f{7,5}{3} = 2,5", ok: "Ce quotient est juste : le grand côté est sur le petit." },
    { r: 'c', t: "Droite : \\f{\\g{AC}}{\\p{AN}} = \\f{10}{4} = 2,5", ok: "Ce quotient est juste, et dans le même sens que le premier." },
    { r: 'j', t: "Or : \\f{\\g{AB}}{\\p{AM}} = \\f{\\g{AC}}{\\p{AN}}", ok: "Cette ligne est bonne : on compare les deux quotients, 2,5 et 2,5." },
    { r: 'd', t: "Donc, d'après [[le théorème de Thalès]], les droites (MN) et (BC) sont parallèles.", f: { a: 'recip', non: { affirm: "La conclusion s'appuie sur les calculs. C'est le nom du théorème qui ne va pas.", question: "La phrase répond bien à la question." },
      rep: ["Donc, d'après la réciproque du théorème de Thalès, les droites (MN) et (BC) sont parallèles.", ["Donc, d'après la contraposée du théorème de Thalès, les droites (MN) et (BC) sont parallèles.", "La contraposée sert à prouver que des droites ne sont pas parallèles."], ["Donc, d'après la réciproque du théorème de Thalès, AC = 10 cm.", "AC est donnée par l'énoncé. Que demande la question ?"]],
      bien: "On part des longueurs pour trouver des droites parallèles : c'est la réciproque." } }
  ],
  note: "En rouge, le grand triangle ABC. En vert, le petit triangle AMN.",
  retenir: "Droites parallèles connues, longueur cherchée : le théorème. Droites parallèles cherchées : la réciproque." }
] };
if (typeof module !== 'undefined') module.exports = { COPIES: COPIES, ANNOTATIONS: ANNOTATIONS };
