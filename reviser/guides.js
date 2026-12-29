/* ═══════════════════════════════════════════════════════════════
   reviser/guides.js — Mathenlarge, « Ma fiche »
   Un réglage par leçon, chargé avec la première fiche (voir reviser/lecons.js).
     oui   encadrés de la leçon qui passent en premier (un bout du titre ou du texte)
     non   encadrés qui n'ont pas leur place sur une fiche
     nom   titre plus clair pour un encadré
     plus  morceaux de la leçon écrits hors encadré, recopiés avec ses mots
     tout  la fiche entière (leçons sans encadrés lisibles)
     ex    l'exemple de la leçon AVEC D'AUTRES NOMBRES : énoncé, puis [consigne, correction]
           pour chaque étape de la méthode de la leçon
   Écriture : $formule$, $$formule centrée$$, **mot important**, « # » étape, « - » liste, une ligne = un paragraphe.
   Tableau : |a|b||c|d (lignes séparées par ||, ou par ¦ quand il y a des cases vides).
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var G = window.MelGuides = {};
  function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function ligne(t) {
    return t.split(/(\$[^$]+\$)/).map(function (m) {
      return m[0] === '$' && m.length > 1 ? '<span class="mf" data-tex="' + esc(m.slice(1, -1)) + '"></span>' : esc(m).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    }).join('');
  }
  function h(t) {
    var out = '', liste = '';
    t.split('\n').forEach(function (l) {
      l = l.trim(); if (!l) return;
      var g = l.slice(0, 2) === '# ' ? 'ol' : l.slice(0, 2) === '- ' ? 'ul' : '';
      if (liste !== g) { if (liste) out += '</' + liste + '>'; if (g) out += '<' + g + '>'; liste = g; }
      var c = l.match(/^\$\$(.+)\$\$$/), im = l.match(/^\[(\w+\.html\|\d+)\]$/);
      if (l[0] === '|') { out += '<table style="border-collapse:collapse;margin:.3em 0"><tbody>' + l.split(l.indexOf('¦') < 0 ? '||' : '¦').map(function (r) { return '<tr>' + r.trim().replace(/^\||\|$/g, '').split('|').map(function (x) { return '<td style="border:1px solid #b9a88a;padding:.15em .3em;text-align:center' + (x.trim().length < 8 ? ';white-space:nowrap' : '') + '">' + ligne(x.trim()) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; return; }
      out += g ? '<li>' + ligne(l.slice(2)) + '</li>' : im ? '<p class="centre"><img class="fig" data-fig="' + im[1] + '"></p>' : c ? '<p class="centre">' + ligne('$' + c[1] + '$') + '</p>' : '<p>' + ligne(l) + '</p>';
    });
    return out + (liste ? '</' + liste + '>' : '');
  }
  var SORTES = { d: 'definition', p: 'propriete', m: 'methode', a: 'piege' };
  function b(s, titre, t, apres) { return { sorte: SORTES[s], titre: titre, html: h(t), apres: apres, oui: true }; }
  // L'exemple guidé : énoncé, puis des paires consigne, correction
  function ex(q) {
    var e = [], a = arguments;
    for (var i = 1; i < a.length; i += 2) e.push([ligne(a[i]), h(a[i + 1])]);
    return { html: h(q), etapes: e, rep: e.map(function (x, k) { return (e.length > 1 ? '<p><strong>Étape ' + (k + 1) + '</strong></p>' : '') + x[1]; }).join('') };
  }
  function R(x) { return '\\textcolor{#c0322b}{' + x + '}'; }     // grand triangle : rouge
  function V(x) { return '\\textcolor{#1b7a40}{' + x + '}'; }     // petit triangle : vert
  function B(x) { return '\\textcolor{#1a5f9e}{' + x + '}'; }
  function rap(p) { return p.map(function (x) { return '\\dfrac{' + R(x[0]) + '}{' + V(x[1]) + '}'; }).join(' = '); }
  // Méthode des flèches : [équation, opération, équation…]. Les flèches sont à l'extérieur, la même opération des deux côtés.
  function fl(l) {
    var t = l.map(function (x, i) {
      if (i % 2) return '{\\small ' + B(x) + '}\\Big\\downarrow\\hspace{-9pt} & & & & \\hspace{-9pt}\\Big\\downarrow{\\small ' + B(x) + '}';
      var c = x.split(/(=|<|>|\\leq|\\geq)/); return '& ' + c[0] + '\\hspace{-5pt} & ' + c[1] + ' & \\hspace{-5pt}' + c.slice(2).join('') + ' &';
    }).join(' \\\\ ');
    return '\n$$\\small \\begin{array}{r r c l l} ' + t + ' \\end{array}$$\n';
  }

  /* ═════ 6e ═════ */
  G['6eme_ch2_lecon2.html'] = {
    plus: [b('m', 'Prendre une fraction d\'une quantité', 'Prendre $\\dfrac{3}{4}$ de 20 €, c\'est calculer 3 fois $\\dfrac{1}{4}$ de 20 €.\n# Je calcule **une part** : $\\dfrac{1}{4}$ de 20 € = 20 ÷ 4 = 5 €.\n# Je prends **toutes les parts** : 3 × 5 € = 15 €.\n# Conclusion : prendre les $\\dfrac{3}{4}$ de 20 €, c\'est prendre 15 €.', 'c\'est multiplier')],
    ex: ex('Prendre $\\dfrac{2}{5}$ de 30 €.',
      'Calcule une seule part : $\\dfrac{1}{5}$ de 30 €.', '$\\dfrac{1}{5}$ de 30 € = 30 ÷ 5 = **6 €**',
      'Maintenant, prends les 2 parts.', '$\\dfrac{2}{5}$ de 30 € = 2 × 6 € = **12 €**',
      'Écris la conclusion, avec une phrase.', 'Conclusion : prendre les $\\dfrac{2}{5}$ de 30 €, c\'est prendre **12 €**.')
  };
  G['6eme_ch3_lecon1.html'] = {
    oui: ['Une droite est une ligne continue', 'Une demi-droite est', 'Un segment est', 'Le milieu', 'sécantes', 'Les codages à connaître'],
    ex: ex('Place trois points A, B et C qui ne sont pas alignés.\nTrace [AB], (BC) et [CA). Place ensuite I, le milieu de [AB].',
      'Fais la figure à la règle.', '[AB] s\'arrête aux deux points.\n(BC) dépasse des deux côtés.\n[CA) part de C, passe par A et continue.',
      'Écris la nature de chaque objet.', '[AB] est un **segment**.\n(BC) est une **droite**.\n[CA) est une **demi-droite** d\'origine C.',
      'Écris ce que veut dire « I est le milieu de [AB] », et code la figure.', 'Cela signifie que AI = IB.\nOn met le **même petit trait** sur [AI] et sur [IB].')
  };
  G['6eme_ch4_lecon1.html'] = {
    oui: ['Pour placer la fraction', 'Encadrer à l’unité une fraction', 'Pour encadrer la fraction', 'Si on multiplie ou si on divise', 'Erreurs fréquentes'],
    ex: ex('Encadrer la fraction $\\dfrac{17}{5}$ à l\'unité.',
      'Effectue la division euclidienne de 17 par 5.', '17 = 5 × 3 + 2 (avec 2 < 5)',
      'Remplace 17 dans la fraction, puis décompose.', '$\\dfrac{17}{5} = \\dfrac{5 \\times 3 + 2}{5} = 3 + \\dfrac{2}{5}$',
      'Encadre : entre quels entiers se trouve $3 + \\dfrac{2}{5}$ ?', 'Comme $\\dfrac{2}{5}$ est entre 0 et 1, alors $3 < 3 + \\dfrac{2}{5} < 4$.',
      'Écris la conclusion.', 'Conclusion : $3 < \\dfrac{17}{5} < 4$')
  };
  G['6eme_ch5_lecon2.html'] = {
    ex: ex('Trace un cercle de centre O et de rayon 4 cm. Place un point M sur le cercle.\nQue peut-on dire de la longueur OM ?',
      'Écris les **données**.', 'Données : M appartient au cercle de centre O et de rayon 4 cm.',
      'Écris la **propriété** de la leçon.', 'Propriété : tous les points appartenant à un cercle sont à la même distance du centre du cercle.',
      'Écris la **conclusion**.', 'Conclusion : OM = 4 cm.')
  };
  G['6eme_ch6_lecon1.html'] = {
    oui: ['Équivalences importantes', 'Fraction décimale', 'Nombre décimal', 'Écriture décimale', '10 fois plus petit', 'Erreurs fréquentes'],
    ex: ex('Décompose le nombre 274,35.',
      'Écris la partie entière et la partie décimale.', 'Partie entière : **274** (avant la virgule)\nPartie décimale : **0,35** (après la virgule)',
      'Écris 274,35 avec une fraction décimale.', '$274{,}35 = \\dfrac{27\\,435}{100} = 274 + \\dfrac{35}{100}$',
      'Décompose chaque chiffre.', '274,35 = (2 × 100) + (7 × 10) + (4 × 1) + (3 × 0,1) + (5 × 0,01)')
  };
  G['6eme_ch13_lecon1.html'] = {
    oui: ['La médiatrice d’un segment', 'Au compas', 'Propriété caractéristique', 'Utiliser la propriété', 'centre d’un cercle'], non: ['Par pliage'],
    ex: ex('Soit [AB] un segment de 6 cm et (d) sa médiatrice.\nUn point M de (d) est tel que MA = 4,5 cm.\nQue peut-on dire de la longueur MB ? Justifier.',
      'Trace la figure au compas, et code-la.', 'La médiatrice passe par le milieu de [AB].\nOn code l\'**angle droit** et les **deux longueurs égales**.',
      'Repère la situation de l\'énoncé.', 'M appartient à la médiatrice de [AB].',
      'Utilise la propriété caractéristique.', 'Un point de la médiatrice d\'un segment est équidistant des extrémités de ce segment.',
      'Écris la conclusion.', 'Donc MB = MA = **4,5 cm**.')
  };
  G['6eme_ch8_lecon2.html'] = {
    oui: ['Effectuer la division euclidienne', 'Le reste est toujours', 'On cherche, chiffre par chiffre', 'Les diviseurs', 'Les multiples', 'sans effectuer la division', 'Ne pas confondre'],
    ex: ex('Effectuer la division euclidienne de 865 par 6.',
      'Pose la division, chiffre par chiffre.', 'Dans 8, combien de fois 6 ? 1 fois, il reste 2.\nOn abaisse le 6. Dans 26, 4 fois, il reste 2.\nOn abaisse le 5. Dans 25, 4 fois, il reste 1.',
      'Écris l\'égalité dividende = diviseur × quotient + reste. Vérifie le reste.', '865 = 6 × **144** + **1** (1 < 6)',
      'Écris la conclusion.', 'Le quotient est **144** et le reste est **1**.')
  };
  G['6eme_ch7_lecon1.html'] = {
    oui: ['Un angle est une portion', 'Méthode pour mesurer', 'On note un angle', 'Erreurs fréquentes'], non: ['On classe les angles', 'Un angle aigu est'], nom: { 'On note un angle': 'Notation' },
    plus: [b('d', 'Les différents angles', '- Angle **aigu** : entre 0° et 90°.\n- Angle **droit** : égal à 90°.\n- Angle **obtus** : entre 90° et 180°.\n- Angle **plat** : égal à 180°.', 'Méthode pour mesurer')],
    ex: ex('Trace un angle $\\widehat{BAC}$ qui mesure 130°.\nQuel est son sommet ? Est-il aigu ou obtus ?',
      'Trace la demi-droite [AB). Place le centre du rapporteur sur le sommet.', 'Le **centre** du rapporteur est sur A.\nLe **zéro** est sur le côté [AB).',
      'Lis 130° sur la bonne graduation, fais un repère, puis trace [AC).', 'On part du zéro posé sur [AB) et on avance jusqu\'à **130**.',
      'Réponds aux deux questions.', 'Le sommet est **A** : c\'est la lettre du milieu.\n130° est plus grand que 90° : l\'angle est **obtus**.')
  };
  G['6eme_ch14_lecon1.html'] = {
    nom: { 'Ranger dans l’ordre croissant': 'Ranger une liste de nombres' },
    ex: ex('Comparer 23,68 et 23,7.',
      'Compare d\'abord les parties entières.', 'Les parties entières sont égales : 23 = 23.',
      'Compare les dixièmes.', '6 < 7',
      'Écris la conclusion.', 'Donc **23,68 < 23,7**.',
      'Encadre 23,68 à l\'unité près, puis au dixième près.', 'À l\'unité : 23 < 23,68 < 24\nAu dixième : 23,6 < 23,68 < 23,7')
  };
  G['6eme_ch18_lecon1.html'] = {
    ex: ex('Trace un triangle CDE et une droite (d) qui ne le touche pas.\nConstruis le symétrique du triangle par rapport à (d), sans quadrillage.',
      'Prends l\'équerre. Trace la perpendiculaire à (d) qui passe par C.', 'L\'équerre suit l\'axe (d), un bord passe par **C**.',
      'Reporte la distance de C à l\'axe, de l\'autre côté. Tu obtiens C′.', 'C et C′ sont à la **même distance** de l\'axe.',
      'Recommence avec D et avec E, puis relie C′, D′ et E′.', 'Vérifie en pliant la feuille le long de (d) : les deux triangles se **superposent**.\nL\'axe est la médiatrice de [CC′], de [DD′] et de [EE′].')
  };
  G['6eme_ch12_lecon1.html'] = {
    oui: ['est le dividende', 'On pose la division comme', 'Arrondir un nombre', 'Multiplier par 10', 'Propriété fondamentale', 'Ce qui bouge'], nom: { 'La virgule sépare': 'Ce qui bouge, c\'est le nombre, pas la virgule', 'revient à diviser par 10': 'Multiplier par 0,1 ou 0,01', 'chaque chiffre monte': 'Multiplier ou diviser par 10, 100, 1 000' },
    ex: ex('Calculer 9 ÷ 4, puis 5,2 × 10.',
      'Pose 9 ÷ 4. Que fais-tu quand il ne reste plus de chiffre à abaisser ?', 'Dans 9, 2 fois 4, il reste 1.\nOn met la **virgule** au quotient et on abaisse un 0.\nDans 10, 2 fois 4, il reste 2. Dans 20, 5 fois 4, il reste 0.',
      'Écris le résultat.', 'Donc 9 ÷ 4 = **2,25**. Le reste est nul : le quotient est exact.',
      'Pour 5,2 × 10, dis ce que devient chaque chiffre.', 'Chaque chiffre monte d\'1 rang.\nLe 5 (unités) devient des dizaines. Le 2 (dixièmes) devient des unités.\nDonc 5,2 × 10 = **52**.')
  };
  G['6eme_ch10_lecon1.html'] = {
    oui: ['Un triangle est une figure', 'la somme des mesures des trois angles', 'chacun mesure 60°', 'Construction aux 3 côtés', 'La construction n’est possible', 'Certains triangles', 'Triangle isocèle (au compas)'], non: ['on utilise la règle graduée pour tracer', 'ne dit pas si un triangle est constructible'],
    nom: { 'la somme des mesures des trois angles est toujours': 'La somme des angles' },
    ex: ex('Dans le triangle ABC, on a $\\widehat{A} = 48°$ et $\\widehat{B} = 67°$.\nCalculer la mesure de l\'angle $\\widehat{C}$.',
      'Commence par « On sait que » : écris la somme des trois angles.', 'On sait que $\\widehat{A} + \\widehat{B} + \\widehat{C} = 180°$',
      'Écris « Donc » : comment obtient-on $\\widehat{C}$ ?', 'Donc $\\widehat{C} = 180° - \\widehat{A} - \\widehat{B}$',
      'Écris « Soit » et remplace par les mesures.', 'Soit $\\widehat{C} = 180° - 48° - 67°$',
      'Conclus.', 'Conclusion : $\\widehat{C} = 65°$')
  };
  G['6eme_ch16_lecon1.html'] = {
    oui: ['Le quotient de', 'écriture décimale', 'On ne change pas la valeur', 'Pour additionner', 'Produit en croix', 'On n’additionne jamais'],
    ex: ex('Calculer $A = \\dfrac{2}{3} + \\dfrac{5}{6}$.',
      'Les dénominateurs sont différents. Lequel est un multiple de l\'autre ? Transforme une seule fraction.', '6 est un multiple de 3 : 3 × 2 = 6. On transforme seulement $\\dfrac{2}{3}$.\n$\\dfrac{2}{3} = \\dfrac{2 \\times 2}{3 \\times 2} = \\dfrac{4}{6}$',
      'Additionne les numérateurs, garde le dénominateur.', '$A = \\dfrac{4}{6} + \\dfrac{5}{6} = \\dfrac{9}{6}$',
      'Simplifie si tu peux.', '9 et 6 sont divisibles par 3 : $A = \\dfrac{9 \\div 3}{6 \\div 3} = \\dfrac{3}{2}$')
  };
  G['6eme_ch9_lecon1.html'] = {
    ex: ex('On demande à 20 élèves leur fruit préféré : 10 choisissent la pomme, 5 la banane et 5 la fraise.\nFais le tableau, puis calcule les angles du diagramme circulaire.',
      'Donne la population, le caractère, puis fais le tableau des effectifs avec le total.', 'Population : les 20 élèves. Caractère : le fruit préféré.\n|Fruit|Pomme|Banane|Fraise|Total||Effectif|10|5|5|20',
      'Calcule chaque angle, par proportionnalité : le total 20 correspond à 360°.', 'Pomme : $\\dfrac{10}{20} \\times 360° = 180°$\nBanane : $\\dfrac{5}{20} \\times 360° = 90°$\nFraise : 90°',
      'Vérifie, puis trace le diagramme au rapporteur.', '180° + 90° + 90° = **360°**. N\'oublie ni le titre ni la légende.')
  };
  G['6eme_ch11_lecon1.html'] = {
    oui: ['Deux grandeurs sont proportionnelles', 'tableau de proportionnalité, on calcule', 'nombre unique (le coefficient)', 'Le retour à l’unité', 'Linéarité multiplicative', 'Linéarité additive'], non: ['Maintenant que tu connais', 'La façon la plus simple', 'forme symbolique'],
    nom: { 'tableau de proportionnalité, on calcule': 'Reconnaître un tableau de proportionnalité' },
    plus: [b('m', 'Rédiger en 4 étapes', '# J\'écris quelles sont les **grandeurs** proportionnelles.\n# J\'écris la **méthode** que je vais utiliser.\n# J\'écris mes **calculs**, avec les unités.\n# J\'écris une **phrase réponse**.', 'Linéarité additive')],
    ex: ex('Une voiture consomme 8 L d\'essence pour parcourir 100 km.\nCombien de litres consomme-t-elle pour parcourir 250 km ?',
      'Écris les grandeurs proportionnelles.', 'La distance parcourue est proportionnelle à la quantité d\'essence consommée.',
      'Choisis ta méthode et écris-la.', 'Je vais utiliser la propriété de linéarité (addition), car 250 = 100 + 100 + 50.',
      'Écris les calculs, avec les unités.', '8 ÷ 2 = 4 L (pour 50 km)\n8 + 8 + 4 = 20 L',
      'Écris la phrase réponse.', 'La voiture consomme **20 L** d\'essence pour parcourir 250 km.')
  };
  G['6eme_ch17_lecon1.html'] = {
    oui: ['Un pourcentage est une façon', 'c’est rien', 'correspond toujours à la fraction', 'Une proportion est', 'Appliquer un pourcentage'], non: ['on rédige toujours en 4 étapes'], nom: { 'Une proportion est': 'Proportion' },
    plus: [b('m', 'Rédiger en 4 étapes', '# J\'écris que la notion de pourcentage est une notion de **proportionnalité**.\n# J\'écris la **méthode** que je vais utiliser.\n# J\'écris mes **calculs**.\n# J\'écris la **conclusion**, avec une phrase.', 'Une proportion est')],
    ex: ex('Un magasin a reçu 400 clients samedi. 12 % d\'entre eux ont profité d\'une promotion.\nCombien de clients ont profité de cette promotion ?',
      'Écris la phrase sur la proportionnalité.', 'La notion de pourcentage est une notion de proportionnalité.',
      'Écris la méthode. 12 %, c\'est 12 pour 100 : combien de fois 100 dans 400 ?', '400, c\'est 4 fois 100. Je vais donc calculer 12 % de 100 clients, puis multiplier par 4 (propriété de linéarité, multiplication).',
      'Écris les calculs.', '12 % de 100 clients : 12 clients\n12 × 4 = 48 clients',
      'Conclus.', '**48 clients** ont profité de la promotion.')
  };
  G['6eme_ch15_lecon1.html'] = {
    oui: ['Le périmètre d’une figure', 'L’aire d’une figure', '!Formules à connaître', 'La circonférence', 'surface délimitée par un cercle'], non: ['Périmètre d’un triangle', 'on utilise une base', 'on utilise un côté comme', 'Dans un triangle rectangle, les deux côtés'],
    ex: ex('Un rectangle a une longueur $L = 8$ cm et une largeur $l = 5$ cm.\nCalculer son périmètre, puis l\'aire d\'un disque de rayon $r = 3$ cm.',
      'Écris la **formule** du périmètre du rectangle.', 'Formule : $P = (L + l) \\times 2$',
      'Substitue : remplace les lettres par les nombres, puis donne le résultat.', 'On substitue : $P = (8 + 5) \\times 2$\nRésultat : $P = 13 \\times 2 = 26$ cm',
      'Fais pareil pour l\'aire du disque : formule, puis on substitue.', 'Formule : $\\mathcal{A} = \\pi \\times r^2$\nOn substitue : $\\mathcal{A} = \\pi \\times 3^2 = 9\\pi$',
      'Donne la valeur approchée au dixième. Attention à l\'unité.', 'Valeur approchée : $\\mathcal{A} \\approx 28{,}3 \\text{ cm}^2$')
  };
  G['6eme_ch19_lecon1.html'] = {
    oui: ['adjacents lorsqu', 'opposés par le sommet lorsqu', 'alors ils ont la même mesure', 'supplémentaires lorsque', 'La bissectrice', 'Construire la bissectrice'],
    ex: ex('Les points C, A et D sont alignés dans cet ordre. L\'angle $\\widehat{CAB}$ mesure 115°.\nCalculer $\\widehat{BAD}$, puis tracer la bissectrice de $\\widehat{BAD}$.',
      'Que forment les deux angles ? Écris ce qu\'on sait.', 'C, A et D sont alignés : les angles $\\widehat{CAB}$ et $\\widehat{BAD}$ sont adjacents et **supplémentaires**.\n$\\widehat{CAB} + \\widehat{BAD} = 180°$',
      'Calcule l\'angle.', '$\\widehat{BAD} = 180° - 115° = 65°$',
      'Trace la bissectrice de $\\widehat{BAD}$ au compas.', 'Elle partage l\'angle en deux angles de même mesure : 65° ÷ 2 = **32,5°** chacun.')
  };

  /* ═════ 5e ═════ */
  G['5eme_ch3_lecon1.html'] = {
    oui: ['additions et soustractions', 'multiplications et divisions, on effectue', 'on respecte l’ordre de priorité', 'prioritaires', 'en premier les calculs entre parenthèses'], nom: { 'on respecte l’ordre de priorité': 'L\'ordre de priorité' },
    ex: ex('Calculer G = 5 + 4 × (3 + 6).',
      'Recopie le calcul et entoure ce que tu fais en premier.', '( ) d\'abord : G = 5 + 4 × **(3 + 6)**',
      'Effectue ce calcul. Recopie tout le reste.', 'G = 5 + 4 × 9',
      'Quelle opération est prioritaire maintenant ?', '× avant + : G = 5 + **4 × 9**\nG = 5 + 36',
      'Termine.', 'G = **41**')
  };
  G['5eme_ch4_lecon1.html'] = { ex: G['6eme_ch18_lecon1.html'].ex };
  G['5eme_ch5_lecon1.html'] = {
    ex: ex('Le nombre 4 230 est-il divisible par 2, 5, 10, 3 ou 9 ?\nDécomposer ensuite 90 en facteurs premiers.',
      'Pour 2, 5 et 10 : regarde le chiffre des unités.', 'Le chiffre des unités est 0.\n→ Oui, 4 230 est divisible par 2, par 5 et par 10.',
      'Pour 3 et 9 : calcule la somme des chiffres.', '4 + 2 + 3 + 0 = 9, et 9 est divisible par 3 et par 9.\n→ Oui, 4 230 est divisible par 3 et par 9.',
      'Décompose 90 en deux colonnes, en divisant par 2, puis par 3, puis par 5.', '|90|2||45|3||15|3||5|5||1|',
      'Écris le produit.', '90 = 2 × 3 × 3 × 5')
  };
  G['5eme_ch6_lecon1.html'] = {
    oui: ['Une droite graduée est', 'appelé son abscisse', 'Repérer deux grandes graduations', 'formé de', 'Tracer une perpendiculaire', 'Partir de O', '!Inverser abscisse'], non: ['sur un axe n’appartient', '2 questions', 'pose-toi ces deux questions'],
    ex: ex('Trace une droite graduée. Partage chaque unité en 3 petits intervalles.\nLe point G est à 5 petits intervalles à droite du 0. Quelle est son abscisse ?\nPlace ensuite M(−2 ; 3) dans un repère.',
      'Quelle est la valeur d\'un petit intervalle ?', 'L\'unité est divisée en 3 petits intervalles.\nUn petit intervalle = 1 ÷ 3 = $\\dfrac{1}{3}$',
      'Compte les intervalles, puis choisis le signe.', 'G est à 5 petits intervalles du 0.\nÀ droite → signe positif.\nRésultat : $G\\left(\\dfrac{5}{3}\\right)$',
      'Dans un repère, pars de O pour placer M(−2 ; 3).', 'On lit toujours x d\'abord, puis y.\n**2 vers la gauche** (x est négatif), puis **3 vers le haut** (y est positif).')
  };
  G['5eme_ch7_lecon1.html'] = {
    ex: ex('Trace un triangle ABC et un point O à l\'extérieur.\nConstruis le symétrique du triangle par rapport à O.',
      'Commence par A. Trace la droite qui passe par A et par O.', 'La droite dépasse de l\'autre côté de O.',
      'Règle le compas sur AO, pose la pointe en O, et coupe la droite de l\'autre côté.', 'Tu obtiens A′. O est le **milieu** de [AA′].',
      'Fais pareil pour B et C, puis trace A′B′C′.', 'Vérifie : AB = A′B′, BC = B′C′ et AC = A′C′. La symétrie centrale garde les **longueurs**.\nTourne ta feuille d\'un demi-tour autour de O : les deux triangles se superposent.')
  };
  G['5eme_ch8_lecon1.html'] = {
    oui: ['Le périmètre d’une figure', 'La circonférence', 'L’aire d’une figure', '!Trapèze', 'Le volume d’un solide', '!Cylindre'], non: ['perspective cavalière est'],
    nom: { 'Trapèze': 'Formules d\'aires', 'Cylindre': 'Formules de volumes' },
    ex: ex('Un triangle a une base $b = 12$ cm et une hauteur $h = 7$ cm. Calculer son aire.\nCalculer ensuite le volume d\'un pavé droit : $L = 6$ cm, $l = 4$ cm et $h = 5$ cm.',
      'Écris la **formule** de l\'aire du triangle.', 'Formule : $\\mathcal{A} = \\dfrac{b \\times h}{2}$',
      'Substitue, puis calcule. Mets l\'unité.', 'On substitue : $\\mathcal{A} = \\dfrac{12 \\times 7}{2}$\nCalcul : $\\mathcal{A} = \\dfrac{84}{2} = 42 \\text{ cm}^2$',
      'Fais pareil pour le volume.', 'Formule : $V = L \\times l \\times h$\nOn substitue : $V = 6 \\times 4 \\times 5$\nRésultat : $V = 120 \\text{ cm}^3$')
  };
  G['5eme_ch9_lecon1.html'] = {
    ex: ex('Calculer $A = (+6) - (-4) + (-9) - (+3) + (+5)$.',
      'Transforme les soustractions en additions : soustraire un nombre, c\'est ajouter son opposé.', 'A = (+6) + (+4) + (−9) + (−3) + (+5)',
      'Supprime les + des additions et les parenthèses.', 'A = +6 + 4 − 9 − 3 + 5',
      'Supprime le + au début.', 'A = 6 + 4 − 9 − 3 + 5',
      'Regroupe les positifs et les négatifs, puis calcule.', 'A = 6 + 4 + 5 − 9 − 3\nA = 15 − 12\nA = **+3**')
  };
  G['5eme_ch10_lecon1.html'] = {
    oui: ['Dire qu’un tableau', 'on calcule les quotients', 'additionner ou soustraire', 'la valeur manquante', 'pour 1 g de farine', 'coefficient de proportionnalité (sucre', 'opération simple', 'en diagonale'], non: ['pour 1 g de farine', 'coefficient de proportionnalité (sucre', 'opération simple', 'en diagonale'],
    plus: [
      b('m', 'Quatre méthodes pour calculer une valeur manquante', 'On connaît 25 g de sucre pour 150 g de farine. On cherche la masse de sucre pour 450 g de farine.\n- **Le passage à l\'unité** : 1 g de sucre va avec 150 ÷ 25 = 6 g de farine. Donc 450 ÷ 6 = 75 g.\n- **Le coefficient de proportionnalité** (sucre ÷ farine), appliqué à 450.\n- **Les règles de calculs** : 450 = 150 × 3, donc 25 × 3 = 75 g.\n- **Le produit en croix** (la plus courante) : 25 × 450 ÷ 150 = 75 g.')],
    ex: ex('Pour 200 g de farine, il faut 30 g de sucre.\nQuelle masse de sucre faut-il pour 500 g de farine ?',
      'Range les valeurs dans un tableau à deux lignes. Mets « ? » pour ce que tu cherches.', '|Masse de sucre (en g)|30|?||Masse de farine (en g)|200|500',
      'Utilise le produit en croix : multiplie les deux valeurs en diagonale, puis divise par la troisième.', '? = 30 × 500 ÷ 200 = 15 000 ÷ 200 = **75**',
      'Écris la phrase réponse.', 'Il faut **75 g de sucre** pour 500 g de farine.',
      'Vérifie avec une autre méthode : les règles de calculs.', '500 = 200 + 200 + 100\n30 + 30 + 15 = 75 g')
  };
  G['5eme_ch10_lecon2.html'] = {
    ex: ex('Partager 84 bonbons dans le ratio $3:4$.',
      'Calcule le total des parts.', '3 + 4 = 7 parts au total',
      'Calcule la valeur d\'une part.', '84 ÷ 7 = 12',
      'Calcule chaque part.', 'Part 1 : 3 × 12 = **36**\nPart 2 : 4 × 12 = **48**',
      'Vérifie, puis conclus.', '36 + 48 = 84\nConclusion : les deux parts sont 36 bonbons et 48 bonbons.')
  };
  G['5eme_ch11_lecon1.html'] = {
    oui: ['Une expression littérale est', 'supprimer le signe', 'regrouper les termes', 'Multiplication répétée', 'attribuer un nombre', 'désignent des nombres :', 'Tester une égalité'],
    ex: ex('Calculer $A = 4x + 2y - 3$ lorsque $x = 2$ et $y = 5$.\nDévelopper ensuite $B = 3(x + 4)$.',
      'Substitue : remplace chaque lettre par son nombre. Remets les ×.', '$A = 4 \\times ' + '\\textcolor{#1a5f9e}{2} + 2 \\times \\textcolor{#1a5f9e}{5} - 3$',
      'Effectue les × d\'abord, puis calcule de gauche à droite.', '$A = 8 + 10 - 3$\n$A = 18 - 3$\n$A = 15$',
      'Pour B, distribue 3 sur chaque terme.', '$B = 3 \\times x + 3 \\times 4$',
      'Simplifie.', '$B = 3x + 12$')
  };
  G['5eme_ch12_lecon1.html'] = {
    oui: ['Tracer le segment [AB] = 6 cm à la règle', 'Chemin 1', 'n’importe quel côté', 'La médiatrice d’un segment est la droite', 'Une hauteur dans un triangle', 'est égale à 180'],
    nom: { 'Chemin 1': 'Chemin / Détour : peut-on construire le triangle ?' },
    ex: ex('Peut-on construire un triangle ABC tel que AB = 7 cm ; AC = 5 cm et BC = 10 cm ?',
      'Chemin 1 : prends le plus grand côté.', 'Chemin 1 : BC = 10 cm',
      'Détour : ajoute les deux autres côtés.', 'Détour : AB + AC = 7 + 5 = 12 cm',
      'Compare.', '10 < 12 → Chemin 1 < Détour',
      'Conclus, puis construis le triangle à la règle et au compas.', 'Conclusion : le triangle ABC est **constructible**.\nTrace [BC] = 10 cm. Compas sur 7 cm, pointe en B. Compas sur 5 cm, pointe en C. Les arcs se coupent en A.')
  };
  G['5eme_ch13_lecon1.html'] = {
    oui: ['Le quotient de', 'ne change pas si on multiplie', 'Simplifier une fraction', 'au même dénominateur : on liste', 'Pour additionner', 'nombre entier, on multiplie', 'n’additionne jamais'],
    ex: ex('Calculer $B = \\dfrac{1}{6} + \\dfrac{3}{4}$.',
      'Liste les multiples de chaque dénominateur pour trouver un dénominateur commun.', 'Multiples de 6 : 6 ; **12**\nMultiples de 4 : 4 ; 8 ; **12**\nDénominateur commun : 12.',
      'Convertis chaque fraction.', '$\\dfrac{1}{6} = \\dfrac{1 \\times 2}{6 \\times 2} = \\dfrac{2}{12}$\n$\\dfrac{3}{4} = \\dfrac{3 \\times 3}{4 \\times 3} = \\dfrac{9}{12}$',
      'Additionne les numérateurs. Garde le dénominateur.', '$B = \\dfrac{2}{12} + \\dfrac{9}{12} = \\dfrac{11}{12}$')
  };
  G['5eme_ch14_lecon1.html'] = {
    ex: ex('40 % des 30 élèves d\'une classe mangent à la cantine. Combien d\'élèves mangent à la cantine ?\nConvertir ensuite 2,3 h en minutes.',
      'Fais le tableau du pourcentage. Le total correspond à 100.', '|Pourcentage (%)|100|40||Nombre d\'élèves|30|?',
      'Utilise le produit en croix, puis conclus.', '? = 40 × 30 ÷ 100 = 12\n**12 élèves** mangent à la cantine.',
      'Pour la durée, écris l\'égalité et fais le tableau.', '1 h = 60 min\n|h|1|2,3||min|60|?',
      'Calcule.', '? = 2,3 × 60 ÷ 1 = 138\nRésultat : 2,3 h = **138 min**')
  };
  G['5eme_ch15_lecon1.html'] = {
    oui: ['Convertir une mesure', 'La méthode la plus sûre', 'chaque unité occupe 1 colonne', 'chaque unité occupe 2 colonnes', 'chaque unité occupe 3 colonnes', 'relation importante entre volumes', 'représenter dans un même tableau'], non: ['L’unité principale de longueur', 'L’unité principale de masse', 'Son unité principale est le mètre carré', 'Son unité principale est le mètre cube', 'La contenance (ou capacité)'],
    nom: { 'chaque unité occupe 1 colonne': 'Longueurs : 1 colonne par unité', 'chaque unité occupe 2 colonnes': 'Aires : 2 colonnes par unité', 'chaque unité occupe 3 colonnes': 'Volumes : 3 colonnes par unité' },
    ex: ex('Convertir 2,5 m² en cm². Convertir ensuite 40 cL en cm³.',
      'Trace le tableau des aires. Combien de colonnes par unité ?', '**2 colonnes** par unité : m², dm², cm².',
      'Place 2,5 m² : le chiffre des unités va dans la colonne de droite des m². Complète avec des 0 jusqu\'aux cm².', '|m²|m²|dm²|dm²|cm²|cm²||0|2|5|0|0|0\n2,5 m² = **25 000 cm²**',
      'Pour 40 cL, rappelle-toi le lien entre volumes et contenances.', '1 dm³ = 1 L, donc 1 cm³ = 1 mL\n40 cL = 400 mL = **400 cm³**')
  };
  G['5eme_ch16_lecon1.html'] = {
    ex: ex('Trace un segment [AB] de 6 cm et un point D tel que AD = 4 cm.\nConstruis le parallélogramme ABCD avec le compas.',
      'Règle le compas sur AB, pose la pointe en D et trace un arc.', 'Le côté [DC] aura la même longueur que [AB] : **6 cm**.',
      'Règle le compas sur AD, pose la pointe en B et trace un arc.', 'Les deux arcs se coupent en **C**. Le côté [BC] mesure 4 cm, comme [AD].',
      'Trace [BC] et [DC]. Trace ensuite les diagonales pour vérifier.', 'Les diagonales [AC] et [BD] se coupent en leur **milieu**.')
  };
  G['5eme_ch17_lecon1.html'] = {
    nom: { 'sont situés du même côté': 'Angles correspondants' },
    ex: ex('Trace deux droites (d) et (d′) parallèles, coupées par une sécante. Repasse en couleur deux angles alternes-internes.\nL\'un mesure 72°. Combien mesure l\'autre ? Justifier.',
      'Écris ce qu\'on sait : la position des deux angles, et les droites.', 'Les deux angles sont **alternes-internes**.\nIls sont formés par deux droites **parallèles** coupées par une sécante.',
      'Écris la propriété de la leçon.', 'Si deux angles alternes-internes sont formés par deux droites parallèles coupées par une sécante, alors ces deux angles ont la même mesure.',
      'Conclus.', 'Donc l\'autre angle mesure **72°**.')
  };
  G['5eme_ch18_lecon1.html'] = {
    ex: ex('Un sac contient 3 boules rouges, 5 boules bleues et 2 boules vertes, toutes identiques au toucher. On tire une boule au hasard.\nQuelle est la probabilité d\'obtenir une boule bleue ?',
      'Compte toutes les possibilités.', '3 + 5 + 2 = 10. Il y a 10 possibilités au total, toutes équiprobables.',
      'Compte les possibilités favorables.', 'Il y a 5 possibilités favorables : les 5 boules bleues.',
      'Écris la probabilité, avec une phrase.', 'La probabilité d\'obtenir une boule bleue est $\\dfrac{5}{10} = \\dfrac{1}{2}$.')
  };
  G['5eme_ch19_lecon1.html'] = {
    ex: ex('Un élève a obtenu 14, 9, 11 et 16. Quelle est sa moyenne ?\nEt si la note 14 a pour coefficient 3 et les autres le coefficient 1 ?',
      'Additionne toutes les notes, puis divise par le nombre de notes.', '14 + 9 + 11 + 16 = 50\n50 ÷ 4 = 12,5\nLa moyenne est **12,5**.',
      'Avec les coefficients : calcule la somme des produits.', '(14 × 3) + (9 × 1) + (11 × 1) + (16 × 1) = 42 + 9 + 11 + 16 = 78',
      'Calcule la somme des coefficients, divise, puis conclus.', '3 + 1 + 1 + 1 = 6\n78 ÷ 6 = 13\nLa moyenne pondérée est **13**.')
  };

  /* ═════ 4e ═════ */
  G['4eme_ch7_lecon1.html'] = {
    oui: ['admet exactement deux diviseurs', 'Le quotient de', 'ne change pas si on multiplie', 'Simplifier une fraction', 'on cherche un multiple commun', 'Pour additionner', 'n’additionne jamais'],
    ex: ex('Calculer $B = \\dfrac{3}{4} - \\dfrac{1}{6}$.',
      'Liste les multiples des dénominateurs, et trouve le premier multiple commun.', 'Multiples de 4 : 4 ; 8 ; **12**\nMultiples de 6 : 6 ; **12**\nDénominateur commun : 12.',
      'Convertis les deux fractions.', '$\\dfrac{3}{4} = \\dfrac{3 \\times 3}{4 \\times 3} = \\dfrac{9}{12}$\n$\\dfrac{1}{6} = \\dfrac{1 \\times 2}{6 \\times 2} = \\dfrac{2}{12}$',
      'Soustrais les numérateurs. Simplifie si tu peux.', '$B = \\dfrac{9 - 2}{12} = \\dfrac{7}{12}$\n7 et 12 n\'ont pas de facteur commun : la fraction est simplifiée.')
  };
  G['4eme_ch5_lecon1.html'] = {
    oui: ['supprimer le signe', 'regrouper les termes semblables', 'transformer un produit en somme', 'se distribue', 'transformer une somme', 'Trouver le facteur commun', 'attribuer un nombre'],
    ex: ex('Développer et réduire $E = 5(x + 2) + 3(x - 4)$.\nFactoriser ensuite $F = 6x + 18$.',
      'Développe : distribue 5, puis distribue 3.', '$E = 5 \\times x + 5 \\times 2 + 3 \\times x - 3 \\times 4$\n$E = 5x + 10 + 3x - 12$',
      'Réduis : regroupe les termes semblables.', '$E = 5x + 3x + 10 - 12$\n$E = 8x - 2$',
      'Pour F, trouve le facteur commun à tous les termes.', '$F = 6 \\times x + 6 \\times 3$. Le facteur commun est **6**.',
      'Écris le facteur commun devant la parenthèse.', '$F = 6(x + 3)$')
  };
  G['4eme_ch4_lecon1.html'] = {
    nom: { 'Pour additionner et soustraire des nombres relatifs': 'Additionner et soustraire' },
    ex: ex('Calculer $S = -6 - 3 \\times (-4 - 5)$.',
      'Commence par les parenthèses.', '$S = -6 - 3 \\times (-9)$',
      'Effectue la multiplication. Compte les signes − de −3 × (−9).', '2 signes − → pair → résultat positif, et 3 × 9 = 27.\n$S = -6 + 27$',
      'Termine.', '$S = +21$')
  };
  G['4eme_ch3_lecon1.html'] = {
    plus: [b('m', 'Calculer une longueur avec Pythagore', '# **On a** : le triangle est rectangle en…, les deux longueurs connues, et l\'hypoténuse.\n# **Or**, d\'après le théorème de Pythagore, j\'écris l\'**égalité**, puis je remplace par les nombres.\n# Je calcule, puis je prends la **racine carrée**.\n# **Donc** : je donne la valeur exacte, puis l\'arrondi, avec l\'unité.', 'somme des carrés'),
      b('a', 'Attention', 'Quand on cherche un côté de l\'angle droit, on **soustrait** les carrés : $CD^2 = ED^2 - CE^2$.', 'je prends la racine')],
    ex: ex('ABC est un triangle rectangle en A tel que AB = 5 cm et AC = 7 cm.\nCalculer BC. Donner la valeur exacte et un arrondi au dixième de cm.',
      'Fais une figure à main levée. Écris « On a » : le triangle, les longueurs, l\'hypoténuse.', '**On a :** le triangle ABC est rectangle en A\nAB = 5 cm ; AC = 7 cm ; hypoténuse : BC',
      'Écris « Or, d\'après le théorème de Pythagore », puis l\'égalité, et substitue.', '**Or :** d\'après le théorème de Pythagore\n$BC^2 = AB^2 + AC^2$\n$BC^2 = 5^2 + 7^2$',
      'Calcule, puis prends la racine carrée.', '$BC^2 = 25 + 49 = 74$\n$BC = \\sqrt{74}$\n$BC \\approx 8{,}6$ cm',
      'Écris « Donc » et la phrase réponse.', '**Donc :** BC a pour valeur exacte $\\sqrt{74}$ cm et vaut environ **8,6 cm** au dixième.')
  };
  G['4eme_ch2_lecon1.html'] = {
    oui: ['Chaque unité de la consigne', 'par un même nombre non nul', 'On calcule les quotients', 'Nommer les deux grandeurs proportionnelles', 'si on multiplie (ou divise)', 'alignés avec l’origine'], non: ['la quatrième proportionnelle', 'Étape 1 Nommer'],
    plus: [b('m', 'Rédiger en 4 étapes', '# **Nommer** les deux grandeurs proportionnelles.\n# Citer la **méthode** utilisée.\n# Écrire les **calculs**.\n# Conclure par une **phrase réponse**.', 'on calcule les quotients'),
      b('m', 'Les quatre méthodes', 'Pour 4 personnes, il faut 300 g de farine. Et pour 10 personnes ?\n- **Passage à l\'unité** : 300 ÷ 4 = 75 g, puis 75 × 10 = 750 g.\n- **Coefficient de proportionnalité** : 300 ÷ 4 = 75, puis 10 × 75 = 750 g.\n- **Linéarité** : 8 personnes et 2 personnes, 600 + 150 = 750 g.\n- **Produit en croix** : 10 × 300 ÷ 4 = 750 g.', 'Nommer les deux grandeurs proportionnelles')],
    ex: ex('Pour 6 personnes, il faut 450 g de farine.\nQuelle masse de farine pour 8 personnes ?',
      'Nomme les deux grandeurs proportionnelles, avec l\'unité.', 'Les deux grandeurs proportionnelles sont **le nombre de personnes** et **la masse de farine** (en g).',
      'Cite la méthode que tu utilises.', 'On utilise le passage à l\'unité.',
      'Écris les calculs.', 'Pour 1 personne : 450 ÷ 6 = 75 g\nPour 8 personnes : 75 × 8 = 600 g',
      'Conclus par une phrase réponse.', 'Donc, pour 8 personnes, il faut **600 g de farine**.')
  };
  G['4eme_ch6_lecon1.html'] = G['5eme_ch4_lecon1.html'];
  G['4eme_ch6_lecon2.html'] = G['5eme_ch7_lecon1.html'];
  G['4eme_ch9_lecon1.html'] = {
    oui: ['La moyenne d’une série', 'La moyenne pondérée', 'on les regroupe par', 'Un histogramme représente', 'milieu de la classe', 'on appelle médiane', 'Pour déterminer la médiane'], nom: { 'Pour déterminer la médiane': 'Trouver la médiane' },
    ex: ex('Trouver la médiane de la série : 15 ; 8 ; 12 ; 5 ; 9 ; 14.\nCalculer ensuite sa moyenne.',
      'Range les valeurs dans l\'ordre croissant.', '5 ; 8 ; 9 ; 12 ; 14 ; 15',
      'Compte les valeurs : pair ou impair ? Repère le milieu.', 'Effectif = 6 (pair) : les deux valeurs centrales sont **9 et 12**.',
      'Calcule la moyenne des deux valeurs centrales, puis conclus.', '$\\dfrac{9 + 12}{2} = 10{,}5$\nLa médiane est **10,5**.',
      'Calcule la moyenne de la série.', '15 + 8 + 12 + 5 + 9 + 14 = 63\n63 ÷ 6 = **10,5**')
  };
  G['4eme_ch10_lecon1.html'] = {
    tout: [
      b('p', 'Un + devant la parenthèse', 'S\'il y a un + devant la parenthèse, on **enlève les parenthèses** sans rien changer.\n$$a \\mathbin{' + V('+') + '} (b - c) = a + b - c$$'),
      b('p', 'Un − devant la parenthèse', 'S\'il y a un − devant la parenthèse, on enlève les parenthèses et on **change les signes** de tout ce qu\'il y a à l\'intérieur.\n$$a \\mathbin{' + R('-') + '} (b - c) = a ' + R('-') + ' b ' + R('+') + ' c$$'),
      b('m', 'Supprimer les parenthèses, puis réduire', '# On regarde le **signe** devant la parenthèse, puis on enlève les parenthèses.\n# On entoure les termes en $x$ d\'une couleur, les nombres d\'une autre.\n# On **réduit** : les termes en $x$ ensemble, les nombres ensemble.\n$8x - (3x - 5) = ' + B('8x - 3x') + ' \\textcolor{#b4560b}{+ 5} = ' + B('5x') + ' \\textcolor{#b4560b}{+ 5}$'),
      b('d', 'Produire une expression littérale', 'C\'est **traduire une situation** par un calcul qui contient une lettre. Cette lettre désigne un nombre qui peut **varier**.'),
      b('m', 'Produire une expression', '# On repère ce qui **varie** : c\'est ce que désigne la lettre.\n# On repère ce qui **ne change pas** (prix de départ, prix d\'une séance…).\n# On fait le calcul avec un **nombre** pour comprendre la situation.\n# On écrit le même calcul avec la lettre, puis on **simplifie**.'),
      b('a', 'Attention', '« 4 € au départ, puis 3 € par kilomètre » : le trajet coûte $4 + 3x$ euros. On ne peut pas **réduire**.')],
    ex: ex('1) Supprimer les parenthèses, puis réduire : $E = 7x - (4x - 9)$.\n2) Une salle d\'escalade fait payer 20 € d\'inscription, puis 6 € par séance. On note $x$ le nombre de séances. Exprimer le prix à payer en fonction de $x$.',
      'Quel signe y a-t-il devant la parenthèse ? Enlève les parenthèses.', 'Un − : on change les signes.\n$E = 7x ' + R('-') + ' 4x ' + R('+') + ' 9$',
      'Réduis.', '$E = 3x + 9$',
      'Pour la salle, fais d\'abord le calcul avec 10 séances.', '20 + 6 × 10 = 20 + 60\nPour 10 séances, on paie 80 €.',
      'Écris le même calcul avec $x$ à la place de 10, puis simplifie.', '$20 + 6 \\times x = 20 + 6x$\nLe prix à payer, en euros, est **20 + 6x**.')
  };
  G['4eme_ch11_lecon1.html'] = {
    tout: [
      b('p', 'La contraposée du théorème de Pythagore', 'Dans un triangle, si le carré de la longueur du plus long côté **n\'est pas égal** à la somme des carrés des longueurs des deux autres côtés, alors ce triangle **n\'est pas rectangle**.\nSi [BC] est le plus long côté et si $' + B('BC^2') + ' \\neq ' + V('AB^2 + AC^2') + '$, alors ABC n\'est pas un triangle rectangle.'),
      b('p', 'La réciproque du théorème de Pythagore', 'Dans un triangle, si le carré de la longueur du **plus long côté** est égal à la **somme des carrés** des longueurs des deux autres côtés, alors ce triangle est **rectangle**.\nSi [BC] est le plus long côté et si $' + B('BC^2') + ' = ' + V('AB^2 + AC^2') + '$, alors ABC est rectangle en A.'),
      b('m', 'Un triangle est-il rectangle ?', '# **On a** : le plus long côté est…\n# **Gauche** : je calcule le carré du plus long côté.\n# **Droite** : je calcule la somme des carrés des deux autres côtés.\n# **Or** : je compare, avec = ou ≠.\n# **Donc**, d\'après la **réciproque** (=) ou la **contraposée** (≠) du théorème de Pythagore, je conclus.')],
    ex: ex('Le triangle RST est tel que RS = 6 cm, ST = 8 cm et RT = 10 cm. Est-il rectangle ?',
      'Écris « On a » et le plus long côté.', '**On a :** le plus long côté est [RT].',
      'Fais deux colonnes : Gauche et Droite. Calcule chaque côté séparément.', '**Gauche** : $RT^2 = 10^2 = 100$\n**Droite** : $RS^2 + ST^2 = 6^2 + 8^2$\n$RS^2 + ST^2 = 36 + 64 = 100$',
      'Écris « Or » et compare.', '**Or :** $RT^2 = RS^2 + ST^2$',
      'Écris « Donc » avec le bon théorème.', '**Donc**, d\'après la réciproque du théorème de Pythagore, le triangle RST est rectangle en S.')
  };
  G['4eme_ch12_lecon1.html'] = {
    oui: ['la faire glisser', 'Identifier le vecteur', 'Une frise est', 'Un pavage est', 'deux triangles sont égaux'],
    plus: [b('m', 'Au compas, sans quadrillage', '# On construit le **parallélogramme** DEA′A : A′ est l\'image de A.\n# Ouvrir le compas à la longueur **DE**. Pointe en A, tracer un arc.\n# Ouvrir le compas à la longueur **DA**. Pointe en E, tracer un arc.\n# A′ est au croisement des **deux arcs**.', 'Identifier le vecteur')],
    ex: ex('Trace un triangle ABC et une flèche qui va de D à E.\nConstruis l\'image A′B′C′ du triangle par la translation qui transforme D en E.',
      'Commence par A. Compas ouvert à la longueur DE, pointe en A, trace un arc.', 'AA′ = DE : la **même longueur** que la flèche.',
      'Compas ouvert à la longueur DA, pointe en E, trace un arc.', 'Les deux arcs se coupent en **A′**. DEA′A est un parallélogramme.',
      'Recommence pour B et C, puis relie A′, B′ et C′.', 'Vérifie : (AA′), (BB′) et (CC′) sont parallèles, de même sens et de même longueur que la flèche.\nLe triangle a glissé **sans tourner**.')
  };
  G['4eme_ch13_lecon1.html'] = {
    oui: ['Une inconnue est', 'l’égalité est vraie', 'On calcule le membre de gauche', 'ajoute (ou soustrait)', 'multiplie (ou divise) chacun', 'Regrouper les termes', 'on les enlève d’abord', 'Pour modéliser'],
    ex: ex('Résoudre l\'équation $5x + 4 = 2x + 19$ avec la méthode des flèches.',
      'Regroupe les termes en $x$ : entoure $2x$ avec son signe. Quelle opération l\'enlève ? Fais-la des deux côtés.', '' + fl(['5x + 4 = \\boxed{+2x} + 19', '-2x', '3x + 4 = 19']),
      'Entoure maintenant $+4$. Fais l\'opération contraire des deux côtés.', fl(['3x \\boxed{+4} = 19', '-4', '3x = 15']),
      'Il reste le nombre qui multiplie $x$.', fl(['\\boxed{3}x = 15', '\\div 3', 'x = 5']),
      'Conclus, puis vérifie à gauche et à droite.', 'La solution est $x = 5$.\nGauche : 5 × 5 + 4 = 29. Droite : 2 × 5 + 19 = 29.')
  };
  G['4eme_ch15_lecon1.html'] = {
    oui: ['Pour multiplier deux fractions', 'on surligne', 'Pour calculer une fraction d’un nombre', 'leur produit est égal à', 'multiplier par son inverse', 'Comme avec les nombres relatifs'],
    ex: ex('Calculer $B = \\dfrac{15}{14} \\times \\dfrac{21}{10}$ en simplifiant.\nCalculer ensuite $C = \\dfrac{3}{4} \\div \\dfrac{2}{5}$.',
      'Décompose les quatre nombres en facteurs premiers.', '15 = 3 × 5\n21 = 3 × 7\n14 = 2 × 7\n10 = 2 × 5',
      'Réécris le produit, et surligne en rouge les facteurs communs.', '$B = \\dfrac{3 \\times ' + R('5') + ' \\times 3 \\times ' + R('7') + '}{2 \\times ' + R('7') + ' \\times 2 \\times ' + R('5') + '}$',
      'Garde ce qui reste, et calcule.', '$B = \\dfrac{3 \\times 3}{2 \\times 2} = \\dfrac{9}{4}$',
      'Pour C, multiplie par l\'inverse de $\\dfrac{2}{5}$.', '$C = \\dfrac{3}{4} \\times \\dfrac{5}{2} = \\dfrac{15}{8}$')
  };
  G['4eme_ch16_lecon1.html'] = {
    oui: ['Une expérience aléatoire', 'proportion de chances', 'La probabilité d’un évènement', 'd’un évènement A vaut', 'évènement impossible est', 'qquad \\text{donc} \\qquad', 'répétée'], non: ['on dit qu’un évènement est réalisé'],
    ex: ex('On lance un dé à 6 faces. Soit E : « Obtenir au plus 4 ».\n1) Calculer P(E). 2) Décrire l\'évènement contraire $\\overline{\\mathrm{E}}$. 3) En déduire $\\mathrm{P(\\overline{E})}$.',
      'Liste les issues qui réalisent E, puis calcule P(E).', 'Les issues qui réalisent E sont 1, 2, 3 et 4. Il y en a **4** sur **6** issues au total.\n$\\mathrm{P(E)} = \\dfrac{4}{6} = \\dfrac{2}{3}$',
      'Décris l\'évènement contraire.', '$\\overline{\\mathrm{E}}$ : « Obtenir plus de 4 », c\'est-à-dire « Obtenir 5 ou 6 ».',
      'Utilise la propriété de l\'évènement contraire.', '$\\mathrm{P(\\overline{E})} = 1 - \\mathrm{P(E)}$\n$\\mathrm{P(\\overline{E})} = 1 - \\dfrac{2}{3} = \\dfrac{1}{3}$')
  };
  G['4eme_ch17_lecon1.html'] = {
    non: ['avec la distance sur la première ligne'],
    plus: [b('m', 'Tableau distance / temps', 'On utilise un **tableau de proportionnalité**. On met la distance sur la **première ligne** et le temps sur la deuxième.\nOn calcule ensuite grâce au **produit en croix**.\nAttention aux unités : si la vitesse est en km/h, la distance est en km et le temps en **heures**.', 'vitesse constante')],
    ex: ex('Un train roule durant 2 h 30 min à la vitesse moyenne de 160 km/h.\nQuelle distance a-t-il parcourue ?',
      'Convertis 30 min en heures, avec un tableau.', '|h|1|?||min|60|30\n? = 30 × 1 ÷ 60 = 0,5 h\nDonc 2 h 30 min = 2 + 0,5 = **2,5 h**.',
      'Fais le tableau distance / temps. 160 km/h veut dire 160 km en 1 h.', '|Distance (km)|160|?||Temps (h)|1|2,5',
      'Utilise le produit en croix.', '? = 160 × 2,5 ÷ 1 = 400',
      'Écris la réponse.', 'Le train a parcouru **400 km**.')
  };
  G['4eme_ch18_lecon1.html'] = {
    oui: ['Le produit de', 'Exposant pair', 'on calcule dans', '10^n = \\underbrace', '10^{-n} = \\dfrac', 'Chaque chiffre monte', 'L’écriture scientifique', 'Placer la virgule'],
    ex: ex('Calculer $A = 30 - 2 \\times 3^2$.\nÉcrire ensuite $47{,}5 \\times 10^3$ en écriture scientifique.',
      'Pour A, calcule d\'abord la puissance.', '$A = 30 - 2 \\times 9$ (car $3^2 = 9$)',
      'Puis la multiplication, puis la soustraction.', '$A = 30 - 18$\n$A = 12$',
      'Pour 47,5, place la virgule juste après le premier chiffre non nul.', '$a = 4{,}75$ et $47{,}5 = 4{,}75 \\times 10^1$',
      'Additionne les exposants.', '3 + 1 = 4\n$47{,}5 \\times 10^3 = 4{,}75 \\times 10^4$')
  };
  G['4eme_ch19_lecon1.html'] = G['5eme_ch6_lecon1.html'];
  G['4eme_ch19_lecon2.html'] = {
    ex: ex('Dessine un pavé droit et place le repère sur un sommet O : axe x en rouge, axe y en vert, axe z en bleu.\nOn veut placer le point M(4 ; 2 ; 3).',
      'Pars de O. Avance de 4 sur l\'axe rouge.', '**x = 4** : on lit toujours x en premier.',
      'Avance de 2, parallèlement à l\'axe vert.', '**y = 2** : c\'est la deuxième coordonnée.',
      'Monte de 3, parallèlement à l\'axe bleu. Marque M.', '**z = 3**. M a pour coordonnées (4 ; 2 ; 3).')
  };
  G['4eme_ch20_lecon1.html'] = G['5eme_ch15_lecon1.html'];
  G['4eme_ch21_lecon1.html'] = G['5eme_ch8_lecon1.html'];

  /* ═════ 3e ═════ */
  G['3eme_ch24_lecon1.html'] = {
    oui: ['simplifier étape par étape', 'Pour additionner', 'on multiplie les numérateurs', 'Diviser par un nombre', 'on réalise dans l’ordre', '!Additionner des fractions en additionnant'],
    ex: ex('Calculer $A = \\dfrac{3}{4} - \\dfrac{1}{4} \\times \\dfrac{2}{3}$.',
      'Quelle opération fais-tu en premier ? Écris-la.', 'D\'abord la **multiplication**, puis la soustraction.\n$A = \\dfrac{3}{4} - \\dfrac{1 \\times 2}{4 \\times 3}$\n$A = \\dfrac{3}{4} - \\dfrac{2}{12}$',
      'Mets les deux fractions au même dénominateur.', '$A = \\dfrac{3 \\times 3}{4 \\times 3} - \\dfrac{2}{12}$\n$A = \\dfrac{9}{12} - \\dfrac{2}{12}$',
      'Soustrais les numérateurs.', '$A = \\dfrac{7}{12}$')
  };
  G['4eme_ch8_lecon1.html'] = {
    tout: [
      b('p', 'Théorème de Thalès', 'Si dans un triangle ABC, M est un point de la droite (AB), N est un point de la droite (AC) et les droites (MN) et (BC) sont **parallèles**, alors :\n$$' + rap([['AB', 'AM'], ['AC', 'AN'], ['BC', 'MN']]) + '$$'),
      b('d', 'Configuration 1', '[4eme_ch8_lecon1.html|0]\nLes points A, M, B sont **alignés**. Les points A, N, C sont alignés. (MN) est parallèle à (BC).\nGrand triangle : ABC, en rouge. Petit triangle : AMN, en vert.'),
      b('d', 'Configuration 2 : le papillon', 'Le sommet du **« X »** est A.\nLes points B, A, C sont alignés. Les points N, A, M sont alignés. (NM) est parallèle à (BC).'),
      b('m', 'Calculer une longueur', '# **On a** : les points alignés et les droites parallèles.\n# **Or**, d\'après le théorème de Thalès : j\'écris la proportion avec les lettres. **Grand triangle** en haut en rouge, **petit triangle** en bas en vert.\n# Je remplace par les valeurs connues.\n# Je fais le **produit en croix** pour chaque inconnue.\n# **Donc** : je conclus par une phrase, avec l\'unité.')],
    ex: ex('Les points O, E et S sont alignés. Les points O, U et R aussi. Les droites (UE) et (RS) sont parallèles.\nOU = 4 cm, OE = 5 cm, OR = 10 cm et RS = 8 cm. Calculer OS et UE.',
      'Fais une figure à main levée. Colorie le grand triangle en rouge, le petit en vert. Écris « On a ».', '**On a :** O, E, S alignés ; O, U, R alignés ; (UE) est parallèle à (RS).\nLe grand triangle est ORS, en rouge. Le petit triangle est OUE, en vert.',
      'Écris « Or, d\'après le théorème de Thalès » et la proportion, puis remplace.', '**Or :** d\'après le théorème de Thalès :\n$$' + rap([['OR', 'OU'], ['OS', 'OE'], ['RS', 'UE']]) + '$$\n$$' + rap([['10', '4'], ['OS', '5'], ['8', 'UE']]) + '$$',
      'Calcule OS, puis UE, avec un produit en croix.', 'OS = 10 × 5 ÷ 4 = 50 ÷ 4 = 12,5 cm\nUE = 8 × 4 ÷ 10 = 32 ÷ 10 = 3,2 cm',
      'Écris « Donc » et la phrase.', '**Donc :** OS mesure 12,5 cm et UE mesure 3,2 cm.')
  };
  G['3eme_ch25_lecon1.html'] = {
    oui: ['attribuer un nombre à chaque lettre', 'supprimer le signe', 'réduire une somme', 'changer le signe', 'k}(\\textcolor{#c0392b}{a} +', 'en produit', 'développe et réduit', '!Confondre'],
    ex: ex('Calculer $A = 3x^2 - y + 4(x + 1)$ lorsque $x = -2$ et $y = -7$.',
      'Remplace $x$ et $y$. Mets des parenthèses autour des nombres négatifs.', '$A = 3 \\times (-2)^2 - (-7) + 4 \\times ((-2) + 1)$',
      'Calcule d\'abord la puissance et la parenthèse.', '$A = 3 \\times 4 - (-7) + 4 \\times (-1)$',
      'Puis les multiplications, puis termine.', '$A = 12 - (-7) + (-4)$\n$A = 12 + 7 - 4$\n$A = 15$')
  };
  G['3eme_ch7_lecon1.html'] = {
    oui: ['Dire qu’un tableau', 'on calcule les quotients', 'additionner ou soustraire', 'Nommer les deux grandeurs', 'alignés avec', 'proportionnelle à la durée', 'dans un tableau distance / temps, puis'], non: ['prix de 1 stylo', 'prix ÷ nombre de stylos', 'ici : 3 stylos', 'deux valeurs en diagonale', 'la valeur manquante', 'on connaît trois valeurs'],
    nom: { 'dans un tableau distance / temps, puis': 'Tableau distance / temps' },
    plus: [b('m', 'Les quatre méthodes', '# **Passage à l\'unité** : je cherche d\'abord la valeur pour 1.\n# **Coefficient de proportionnalité** : je passe d\'une ligne à l\'autre.\n# **Linéarité** : je relie les colonnes connues par une opération simple.\n# **Produit en croix** (la plus courante) : je multiplie les deux valeurs en diagonale, puis je divise par la troisième valeur connue.', 'Nommer les deux grandeurs')],
    ex: ex('Une voiture roule à vitesse constante : elle parcourt 45 km en 30 min.\nQuelle distance parcourt-elle en 4 h ?',
      'Nomme les deux grandeurs proportionnelles.', 'Les deux grandeurs proportionnelles sont la **distance** et le **temps** (vitesse constante).',
      'Cite la méthode. Convertis pour avoir la même unité de temps.', 'J\'utilise un tableau distance / temps et le produit en croix.\n4 h = 240 min',
      'Fais le tableau et les calculs.', '|Distance (en km)|45|?||Temps (en min)|30|240\n? = 240 × 45 ÷ 30 = 360',
      'Écris la phrase réponse.', 'La voiture parcourt **360 km** en 4 h.')
  };
  G['3eme_ch11_lecon1.html'] = {
    oui: ['On isole', 'alors', 'On choisit l’inconnue', 'tous les nombres', 'nombre négatif, on doit', 'admet'],
    nom: { 'admet': 'Résoudre x² = a' },
    ex: ex('1) Résoudre l\'équation $7x - 5 = 4x + 10$.\n2) Résoudre l\'inéquation $-2x + 3 < 11$.',
      'Range les termes en $x$ à gauche. Entoure $+4x$ avec son signe et fais les flèches.', fl(['7x - 5 = \\boxed{+4x} + 10', '-4x', '3x - 5 = 10']),
      'Continue : enlève $-5$, puis isole $x$.', fl(['3x \\boxed{-5} = 10', '+5', '\\boxed{3}x = 15', '\\div 3', 'x = 5']) + 'La solution est $x = 5$.',
      'Fais pareil avec l\'inéquation : enlève d\'abord $+3$.', fl(['-2x \\boxed{+3} < 11', '-3', '-2x < 8']),
      'Divise par $-2$. À quoi dois-tu faire attention ?', 'On divise par un nombre **négatif** : on change le **sens** de l\'inégalité.' + fl(['\\boxed{-2}x < 8', '\\div (-2)', 'x > -4']) + 'Les solutions sont tous les nombres strictement supérieurs à −4.')
  };
  G['3eme_ch16_lecon1.html'] = {
    oui: ['Pour calculer une moyenne', 'Pour une moyenne pondérée', 'effectif cumulé croissant', 'est un nombre qui partage', 'on range d’abord', 'L’étendue d’une série', 'Le rang de'],
    ex: ex('Voici une série de 8 notes : 14 ; 7 ; 11 ; 16 ; 9 ; 5 ; 12 ; 10.\nDéterminer la médiane, l\'étendue, puis $Q_1$ et $Q_3$.',
      'Range d\'abord les valeurs dans l\'ordre croissant.', '5 ; 7 ; 9 ; 10 ; 11 ; 12 ; 14 ; 16',
      'Le nombre de valeurs est-il pair ou impair ? Trouve la médiane.', '8 valeurs (pair) : moyenne des 4e et 5e valeurs.\n(10 + 11) ÷ 2 = **10,5**',
      'Calcule l\'étendue.', '16 − 5 = **11**',
      'Calcule les rangs de $Q_1$ et $Q_3$, puis lis les valeurs.', '$Q_1$ : 8 ÷ 4 = 2 → la 2e valeur, soit **7**.\n$Q_3$ : 3 × 8 ÷ 4 = 6 → la 6e valeur, soit **12**.')
  };
  G['3eme_ch26_lecon2.html'] = {
    oui: ['est un procédé', 'La représentation graphique', 'est l’image', 'est le nombre d’arrivée', 'est le nombre de départ', 'une seule image', 'calculer l’image', 'Sur la représentation graphique d’une fonction, on peut lire l’image'],
    ex: ex('Soit la fonction $f : x \\mapsto 3x + 4$.\n1) Calculer l\'image de $-2$. 2) Trouver l\'antécédent de $19$.',
      'Image : $-2$ est le nombre de départ. Remplace $x$ par $-2$.', '$f(-2) = 3 \\times (-2) + 4$\n$f(-2) = -6 + 4$\n$f(-2) = -2$\nL\'image de $-2$ par $f$ est $-2$.',
      'Antécédent : 19 est le nombre d\'arrivée. Écris l\'équation.', 'On cherche $x$ tel que $f(x) = 19$, soit $3x + 4 = 19$.',
      'Résous avec les flèches.', fl(['3x \\boxed{+4} = 19', '-4', '\\boxed{3}x = 15', '\\div 3', 'x = 5']),
      'Conclus et vérifie.', 'L\'antécédent de 19 par $f$ est **5**.\nVérification : $f(5) = 3 \\times 5 + 4 = 19$')
  };
  G['3eme_ch27_lecon1.html'] = {
    tout: [
      b('m', 'Calculer une image', 'Pour calculer l\'image d\'un nombre par une fonction, on **remplace** $' + B('x') + '$ par ce nombre dans l\'expression algébrique de la fonction.\nExemple avec $f(x) = 3x - 5$ : $f(4) = 3 \\times 4 - 5 = 7$. L\'image de 4 par $f$ est 7.'),
      b('m', 'Calculer un antécédent', 'Pour trouver le ou les antécédents d\'un nombre $b$ par une fonction $f$, on **résout l\'équation** :\n$$f(' + B('x') + ') = b$$'),
      b('d', 'Fonction carré', 'La **fonction carré** est la fonction qui, à un nombre $x$, fait correspondre son carré. On la note :\n$$f : x \\mapsto x^2$$'),
      b('p', 'On remarque que', '- La courbe est **symétrique** par rapport à l\'axe des ordonnées.\n- Deux nombres **opposés** ont la même image : $f(-3) = f(3) = 9$.\n- La courbe ne passe jamais sous l\'axe des abscisses : un carré n\'est jamais **négatif**.'),
      b('p', 'Antécédents d\'un nombre a par la fonction carré', 'On résout l\'équation $x^2 = a$.\n- Si $a > 0$ : **deux antécédents**, $\\sqrt{a}$ et $-\\sqrt{a}$.\n- Si $a = 0$ : un **seul** antécédent, 0.\n- Si $a < 0$ : **aucun** antécédent.'),
      b('a', 'Attention', 'Image de $-3$ par $g(x) = x^2 - 2x$ : il y a deux $x$, on les remplace **tous les deux**. $-3$ est négatif, on met des **parenthèses**.\n$g(-3) = (-3)^2 - 2 \\times (-3) = 9 + 6 = 15$')],
    ex: ex('Soit la fonction $k : x \\mapsto -2x + 9$.\n1) Calculer l\'image de $-4$. 2) Trouver l\'antécédent de 15. 3) Trouver les antécédents de 64 par la fonction carré.',
      'Image : remplace $x$ par $-4$, avec des parenthèses.', '$k(-4) = -2 \\times (-4) + 9$\n$k(-4) = 8 + 9$\n$k(-4) = 17$\nL\'image de $-4$ par $k$ est **17**.',
      'Antécédent : écris l\'équation, puis résous avec les flèches.', 'On cherche $x$ tel que $k(x) = 15$.' + fl(['-2x \\boxed{+9} = 15', '-9', '\\boxed{-2}x = 6', '\\div (-2)', 'x = -3']),
      'Conclus et vérifie.', 'L\'antécédent de 15 par $k$ est **−3**.\nVérification : $k(-3) = -2 \\times (-3) + 9 = 6 + 9 = 15$',
      'Pour 64 : quelle équation ? Combien d\'antécédents ?', 'On résout $x^2 = 64$.\n$64 > 0$ : deux antécédents, $\\sqrt{64} = 8$ et $-\\sqrt{64} = -8$.')
  };
  G['4eme_ch14_lecon1.html'] = {
    plus: [b('m', 'Les droites sont-elles parallèles ?', '# **On a** : les points alignés **dans le même ordre**, et les longueurs.\n# **Gauche** : grand côté sur petit côté, sur la première droite.\n# **Droite** : grand côté sur petit côté, sur la deuxième droite.\n# **Or** : je compare les deux quotients, avec = ou ≠.\n# **Donc**, d\'après la **réciproque** (=) ou la **contraposée** (≠) du théorème de Thalès, je conclus.', 'réciproque')],
    ex: ex('Les points A, B, D sont alignés dans cet ordre. Les points A, C, E aussi.\nAB = 5 cm, AD = 8 cm, AC = 6 cm et AE = 9,6 cm. Les droites (BC) et (DE) sont-elles parallèles ?',
      'Fais une figure à main levée. Écris « On a ».', '**On a :** les points A, B, D d\'une part et A, C, E d\'autre part sont alignés dans le même ordre.\nPetit triangle ABC en vert, grand triangle ADE en rouge.',
      'Calcule Gauche et Droite, séparément.', '**Gauche** : $\\dfrac{' + R('AD') + '}{' + V('AB') + '} = \\dfrac{8}{5} = 1{,}6$\n**Droite** : $\\dfrac{' + R('AE') + '}{' + V('AC') + '} = \\dfrac{9{,}6}{6} = 1{,}6$',
      'Écris « Or » et compare.', '**Or :** $\\dfrac{AD}{AB} = \\dfrac{AE}{AC}$',
      'Écris « Donc » avec le bon théorème.', '**Donc**, d\'après la réciproque du théorème de Thalès, les droites (BC) et (DE) sont parallèles.')
  };
  G['3eme_ch2_lecon1.html'] = {
    oui: ['Le produit de', 'Exposant pair', 'On définit', 'ne donne pas un résultat négatif', 'on calcule dans l', 'Chaque chiffre monte', 'L’écriture scientifique', 'premier chiffre non nul'],
    ex: ex('Calculer $A = 5 - 2 \\times 2^3$, puis $B = 3^{-2}$.\nÉcrire ensuite $0{,}0072$ en écriture scientifique.',
      'Pour A, calcule la puissance d\'abord, puis la multiplication.', '$A = 5 - 2 \\times 8$ (car $2^3 = 8$)\n$A = 5 - 16$\n$A = -11$',
      'Pour B, que veut dire l\'exposant négatif ?', '$B = \\dfrac{1}{3^2} = \\dfrac{1}{9}$\nUn exposant négatif ne donne pas un résultat négatif.',
      'Pour 0,0072, place la virgule juste après le premier chiffre non nul.', '$a = 7{,}2$',
      'Trouve l\'exposant : de combien de rangs les chiffres doivent-ils descendre ?', '7,2 est 1 000 fois plus grand que 0,0072.\n$0{,}0072 = 7{,}2 \\times 10^{-3}$')
  };
  G['3eme_ch3_lecon1.html'] = {
    oui: ['est multiple d’un nombre', 'Le chiffre des unités est 0, 2', 'Un nombre premier est', 'décomposer un nombre entier non premier', 'On divise le nombre', 'est irréductible si', 'Pour rendre une fraction'], nom: { 'On divise le nombre': 'Décomposer en facteurs premiers', 'Le chiffre des unités est 0, 2': 'Critères de divisibilité' },
    ex: ex('Rendre irréductible la fraction $\\dfrac{90}{84}$.',
      'Décompose 90 en deux colonnes, en divisant par 2, puis 3, puis 5…', '|90|2||45|3||15|3||5|5||1|\n90 = 2 × 3 × 3 × 5',
      'Décompose 84.', '|84|2||42|2||21|3||7|7||1|\n84 = 2 × 2 × 3 × 7',
      'Réécris la fraction, et surligne en rouge les facteurs communs.', '$\\dfrac{90}{84} = \\dfrac{' + R('2') + ' \\times ' + R('3') + ' \\times 3 \\times 5}{' + R('2') + ' \\times 2 \\times ' + R('3') + ' \\times 7}$',
      'Garde ce qui reste.', '$\\dfrac{90}{84} = \\dfrac{3 \\times 5}{2 \\times 7} = \\dfrac{15}{14}$\n15 et 14 n\'ont pas de diviseur commun autre que 1 : la fraction est irréductible.')
  };
  G['3eme_ch5_lecon1.html'] = {
    tout: [
      b('m', 'Théorème de Pythagore : calculer une longueur', '# **On a** : le triangle EFG est rectangle en F, les deux longueurs, et l\'**hypoténuse** : EG.\n# **Or**, d\'après le théorème de Pythagore : $EG^2 = EF^2 + FG^2$.\n# Je remplace, puis j\'isole le **carré** cherché : $EF^2 = 25 - 9 = 16$.\n# Je prends la **racine carrée** : $EF = \\sqrt{16} = 4$.\n# **Donc** : EF mesure 4 cm.'),
      b('m', 'Contraposée du théorème de Pythagore', '# **On a**, à Gauche : le carré du **plus long côté**.\n# À Droite : la **somme des carrés** des deux autres côtés.\n# **Or** : Gauche ≠ Droite.\n# **Donc**, d\'après la contraposée, le triangle n\'est pas **rectangle**.'),
      b('m', 'Théorème de Thalès : calculer une longueur', 'Je colorie le grand triangle en rouge et le petit triangle en vert.\n# **On a** : les points alignés, et (AD) est **parallèle** à (CE).\n# **Or**, d\'après le théorème de Thalès : $' + rap([['AB', 'BE'], ['DB', 'BC'], ['AD', 'CE']]) + '$\n# Je remplace, puis je fais le **produit en croix**.\n# **Donc** : je conclus par une phrase.'),
      b('m', 'Réciproque du théorème de Thalès', 'Je colorie le grand triangle en rouge et le petit triangle en vert.\n# **On a**, à Gauche : $\\dfrac{' + R('EI') + '}{' + V('EG') + '} = 1{,}8$. Au Milieu : $\\dfrac{' + R('EH') + '}{' + V('EF') + '} = 1{,}8$.\n# **Or** : Gauche = Milieu.\n# De plus, les points sont alignés dans le **même ordre**.\n# **Donc**, d\'après la réciproque du théorème de Thalès, les droites (FG) et (IH) sont **parallèles**.')],
    ex: ex('Le triangle EFG est rectangle en F. EG = 13 cm et FG = 5 cm. Calculer EF.',
      'Écris « On a » : le triangle, les longueurs, l\'hypoténuse.', '**On a :** le triangle EFG est rectangle en F.\nEG = 13 cm ; FG = 5 cm ; hypoténuse : EG',
      'Écris « Or » avec l\'égalité de Pythagore, puis remplace.', '**Or :** d\'après le théorème de Pythagore\n$EG^2 = EF^2 + FG^2$\n$13^2 = EF^2 + 5^2$\n$169 = EF^2 + 25$',
      'Isole $EF^2$, puis prends la racine carrée.', '$EF^2 = 169 - 25 = 144$\n$EF = \\sqrt{144} = 12$ cm',
      'Écris « Donc ».', '**Donc :** EF mesure **12 cm**.')
  };
  G['3eme_ch6_lecon1.html'] = {
    oui: ['supprimer le signe', 'regrouper les termes', 'désignent des nombres : ', 'est précédée de', 'Quels que soient les nombres', 'Factoriser, c’est', 'Multiplication répétée'],
    ex: ex('Développer et réduire $E = 4(x + 3) + 2x$, puis $F = (x + 2)(x + 5)$.',
      'Pour E, distribue 4.', '$E = 4 \\times x + 4 \\times 3 + 2x$\n$E = 4x + 12 + 2x$',
      'Réduis.', '$E = 4x + 2x + 12$\n$E = 6x + 12$',
      'Pour F, distribue $x$, puis distribue 2.', '$F = x \\times x + x \\times 5 + 2 \\times x + 2 \\times 5$',
      'Simplifie, puis réduis.', '$F = x^2 + 5x + 2x + 10$\n$F = x^2 + 7x + 10$')
  };
  G['3eme_ch8_lecon1.html'] = G['5eme_ch4_lecon1.html'];
  G['3eme_ch8_lecon2.html'] = G['5eme_ch7_lecon1.html'];
  G['3eme_ch8_lecon3.html'] = G['4eme_ch12_lecon1.html'];
  G['3eme_ch9_lecon1.html'] = {
    oui: ['Une fonction linéaire', 'situation de proportionnalité', 'Une fonction affine', 'est une droite de coeffi', 'Placer l’ordonnée à l’origine (', 'La fonction', 'proportionnalité entre les accroissements'], non: ['c’est l’origine'],
    nom: { 'Placer l’ordonnée à l’origine (': 'Tracer la droite' },
    ex: ex('Représenter la fonction $g(x) = 3x - 2$ dans un repère.\nCalculer ensuite l\'image de 4.',
      'Donne $a$ et $b$. Place l\'ordonnée à l\'origine.', '$a = 3$ et $b = -2$\nPoint de départ : **(0 ; −2)**',
      'Avance de 1 vers la droite, puis monte ou descends de $a$.', '$a = 3$ : on **monte de 3**. Deuxième point : **(1 ; 1)**',
      'Vérifie par le calcul, puis trace la droite.', '$g(0) = -2$ et $g(1) = 3 \\times 1 - 2 = 1$',
      'Calcule l\'image de 4.', '$g(4) = 3 \\times 4 - 2$\n$g(4) = 10$. L\'image de 4 par $g$ est **10**.')
  };
  G['3eme_ch10_lecon1.html'] = {
    tout: [
      b('d', 'Les trois côtés d\'un triangle rectangle', '- Le côté face à l\'angle droit : l\'**hypoténuse**.\n- Le côté face à l\'angle $a$ : l\'**opposé**.\n- Le dernier côté, à côté de $a$, sans être l\'hypoténuse : l\'**adjacent**.'),
      b('p', 'Cosinus : C·A·H', '$$\\cos(a) = \\dfrac{\\text{adjacent de } a}{\\text{hypoténuse}}$$'),
      b('p', 'Sinus : S·O·H', '$$\\sin(a) = \\dfrac{\\text{opposé de } a}{\\text{hypoténuse}}$$'),
      b('p', 'Tangente : T·O·A', '$$\\tan(a) = \\dfrac{\\text{opposé de } a}{\\text{adjacent de } a}$$'),
      b('m', 'Calculer une longueur', '# Je nomme l\'**hypoténuse**, l\'adjacent et l\'opposé.\n# **On a** : le triangle est **rectangle** en…\n# **Or** : j\'écris le cosinus, le sinus ou la tangente, puis je remplace.\n# Je fais le **produit en croix**.\n# **Donc** : je conclus par une phrase.'),
      b('m', 'Calculer un angle', 'Quand on connaît deux côtés et qu\'on cherche un **angle**, on utilise $\\arccos$, $\\arcsin$ ou $\\arctan$.\nÀ la calculatrice : touche **2nde**, puis cos, sin ou tan.'),
      b('a', 'Remarque', 'Le cosinus et le sinus d\'un angle aigu sont toujours compris entre **0 et 1**.')],
    ex: ex('Le triangle ABC est rectangle en A. $\\widehat{ABC} = 40°$ et BC = 7 cm. Calculer AC au dixième.',
      'Fais une figure à main levée. Nomme les trois côtés pour l\'angle $\\widehat{ABC}$.', 'Hypoténuse : BC. Adjacent : BA. Opposé : AC.',
      'On connaît l\'hypoténuse et on cherche l\'opposé : cosinus, sinus ou tangente ? Écris « On a » et « Or ».', 'Opposé et hypoténuse → **sinus**.\n**On a :** le triangle ABC est rectangle en A.\n**Or :** $\\sin(40°) = \\dfrac{AC}{BC}$, soit $\\dfrac{\\sin(40°)}{1} = \\dfrac{AC}{7}$',
      'Fais le produit en croix.', 'AC = sin(40°) × 7 ÷ 1\nAC ≈ 4,5',
      'Écris « Donc ».', '**Donc :** AC mesure environ **4,5 cm**.')
  };
  G['3eme_ch12_lecon1.html'] = {
    ex: ex('Trace un point O et un point A tels que OA = 4 cm.\nConstruis A′, l\'image de A par la rotation de centre O et d\'angle 50° dans le sens anti-horaire.',
      'Trace au compas un arc de cercle.', 'Centre **O**, l\'arc passe par A, dans le sens **anti-horaire**.',
      'Trace la demi-droite [Ox), au rapporteur.', '$\\widehat{AOx} = 50°$',
      'Place A′.', 'A′ est le point d\'**intersection** de la demi-droite et de l\'arc.\nVérifie : OA′ = OA = 4 cm.')
  };
  G['3eme_ch12_lecon2.html'] = {
    ex: ex('Trace un point O et un triangle ABC.\nConstruis l\'image du triangle par l\'homothétie de centre O et de rapport $-3$.',
      'Commence par A. De quel côté de O sera A′ ? Pourquoi ?', 'Le rapport est **négatif** : A′ est de l\'autre côté du centre O par rapport à A.',
      'Trace la droite (OA) et reporte la distance.', 'OA′ = **3** × OA',
      'Fais pareil pour B et C, puis relie. Que peux-tu dire des longueurs ?', 'La figure est agrandie : les longueurs sont multipliées par **3**. Les angles sont conservés.')
  };
  G['3eme_ch13_lecon1.html'] = {
    oui: ['Une droite graduée est', 'Repérer deux grandes graduations', 'formé de', 'Tracer une perpendiculaire', 'Partir de O', 'est la moyenne des abscisses', '!Inverser abscisse'], non: ['sur un axe n’appartient', 'pose-toi ces deux questions'], nom: { 'est la moyenne des abscisses': 'Le milieu d\'un segment' },
    ex: ex('Dans un repère, on a C(−4 ; 7) et D(2 ; 1).\nPlace les deux points, puis calcule les coordonnées du milieu M de [CD].',
      'Place C et D. On lit toujours x d\'abord, puis y.', 'C : 4 vers la gauche, 7 vers le haut.\nD : 2 vers la droite, 1 vers le haut.',
      'Calcule l\'abscisse de M.', '(−4 + 2) ÷ 2 = −2 ÷ 2 = **−1**',
      'Calcule l\'ordonnée de M.', '(7 + 1) ÷ 2 = 8 ÷ 2 = **4**',
      'Conclus, et vérifie sur ta figure.', 'Donc : **M(−1 ; 4)**.')
  };
  G['3eme_ch13_lecon2.html'] = G['4eme_ch19_lecon2.html'];
  G['3eme_ch13_lecon3.html'] = {
    ex: ex('Madrid est à environ 40° au nord de l\'équateur et à 4° à l\'ouest du méridien de Greenwich.\nÉcrire ses coordonnées.',
      'Écris la latitude : nord ou sud ?', 'Latitude : **40° N**',
      'Écris la longitude : est ou ouest ?', 'Longitude : **4° O**',
      'Écris les coordonnées, la latitude en premier.', '**Madrid (40° N ; 4° O)**')
  };
  G['3eme_ch14_lecon1.html'] = G['5eme_ch15_lecon1.html'];
  G['3eme_ch15_lecon1.html'] = {
    oui: ['proportion de chances', 'La probabilité d’un évènement est', 'd’un évènement A vaut', 'évènement impossible est', 'l’un ou l’autre se réalise', 'qquad \\text{donc} \\qquad', 'deux épreuves qui'], non: ['on dit qu’un évènement est réalisé'],
    ex: ex('Une urne contient 4 boules rouges, 3 bleues et 5 vertes. On tire une boule au hasard.\nSoit R : « Obtenir une rouge » et B : « Obtenir une bleue ».\nCalculer P(R), P(R ou B), puis la probabilité de ne pas obtenir une rouge.',
      'Compte les issues, puis calcule P(R).', '4 + 3 + 5 = 12 issues au total, et 4 réalisent R.\n$\\mathrm{P(R)} = \\dfrac{4}{12} = \\dfrac{1}{3}$',
      'R et B peuvent-ils se réaliser en même temps ? Calcule P(R ou B).', 'R et B sont **incompatibles**.\n$\\mathrm{P(R\\ ou\\ B)} = \\dfrac{4}{12} + \\dfrac{3}{12} = \\dfrac{7}{12}$',
      'Utilise l\'évènement contraire.', '$\\mathrm{P(\\overline{R})} = 1 - \\mathrm{P(R)}$\n$\\mathrm{P(\\overline{R})} = 1 - \\dfrac{1}{3} = \\dfrac{2}{3}$')
  };
  G['3eme_ch17_lecon1.html'] = G['5eme_ch8_lecon1.html'];
  G['3eme_ch18_lecon1.html'] = {
    ex: ex('Les triangles ABC et A′B′C′ ont leurs angles égaux deux à deux.\nAB = 4 cm, AC = 6 cm, BC = 7 cm et A′B′ = 10 cm. Calculer A′C′.',
      'Les triangles sont-ils semblables ? Pourquoi ?', 'Les angles sont égaux deux à deux, **donc** les triangles ABC et A′B′C′ sont semblables.\nLes longueurs des côtés homologues sont **proportionnelles**.',
      'Fais le tableau de proportionnalité, avec les côtés homologues en colonnes.', '|Triangle ABC|AB = 4|AC = 6|BC = 7||Triangle A′B′C′|A′B′ = 10|A′C′ = ?|B′C′',
      'Utilise le produit en croix.', 'A′C′ = 6 × 10 ÷ 4 = 15',
      'Conclus.', 'A′C′ mesure **15 cm**.')
  };

  /* ═════ 2nde ═════ */
  G['2nde_ch1_lecon1.html'] = {
    oui: ['Trouver un dénominateur commun', 'n’additionne jamais', 'c’est multiplier par l’inverse', 'a^m \\times a^n', 'on respecte impérativement', '\\sqrt{a \\times b} = \\sqrt{a}', 'À ne jamais faire', 'On divise successivement'],
    ex: ex('Simplifier $\\sqrt{98}$, puis calculer $B = (4 - 1)^2 - 2 \\times 5$.',
      'Cherche un facteur carré parfait dans 98.', '$98 = 49 \\times 2$',
      'Applique la propriété de la racine d\'un produit.', '$\\sqrt{98} = \\sqrt{49 \\times 2} = \\sqrt{49} \\times \\sqrt{2} = 7\\sqrt{2}$',
      'Pour B : parenthèse, puis puissance.', '$B = 3^2 - 2 \\times 5$\n$B = 9 - 2 \\times 5$',
      'Puis multiplication, puis soustraction.', '$B = 9 - 10$\n$B = -1$')
  };
  G['2nde_ch2_lecon1.html'] = {
    oui: ['est rationnel uniquement si', 'appartient à l’ensemble', 'est inclus dans', 'Ne pas confondre', 'il faut un raisonnement général', 'La négation de « Pour tout', 'La chaîne d’inclusion'],
    ex: ex('Donner le plus petit ensemble auquel appartient chaque nombre : $-12$ ; $\\sqrt{25}$ ; $\\dfrac{3}{5}$ ; $\\dfrac{2}{3}$ ; $\\sqrt{7}$.',
      'Commence par $-12$ et $\\sqrt{25}$. Simplifie d\'abord si tu peux.', '$-12$ est un entier négatif → $\\mathbb{Z}$\n$\\sqrt{25} = 5$ → $\\mathbb{N}$',
      'Pour les fractions, fais la division : est-ce qu\'elle s\'arrête ?', '$3 \\div 5 = 0{,}6$ : développement décimal fini → $\\mathbb{D}$\n$2 \\div 3 = 0{,}666\\ldots$ ne s\'arrête pas → $\\mathbb{Q}$',
      'Et $\\sqrt{7}$ ?', '7 n\'est pas un carré parfait : $\\sqrt{7}$ est irrationnel → $\\mathbb{R}$')
  };
  G['2nde_ch2_lecon2.html'] = {
    oui: ['Un intervalle est', 'Point plein', 'Intervalle fermé', 'Intervalle ouvert', 'jamais inclus', 'à la fois à', 'aux deux à la fois'],
    ex: ex('Soit $A = [-1\\,;\\,4]$ et $B = [2\\,;\\,9[$.\nDéterminer $A \\cap B$ et $A \\cup B$.',
      'Trace une droite graduée. Dessine A et B, chacun d\'une couleur.', 'Point plein pour −1, 4 et 2 (bornes incluses). Point vide pour 9 (borne exclue).',
      'Repère la partie commune.', 'Elle commence en 2 (inclus) et finit en 4 (inclus).\n$A \\cap B = [2\\,;\\,4]$',
      'Fusionne les deux intervalles.', 'La réunion commence en −1 (inclus) et finit en 9 (exclu).\n$A \\cup B = [-1\\,;\\,9[$')
  };
  G['2nde_ch3_lecon.html'] = {
    oui: ['supprimer le signe', 'désignent des nombres : ', 'est négatif, tous les signes', 'est précédée de', 'Quels que soient les nombres', 'd’où vient chaque terme', 'toujours positif'],
    ex: ex('Développer $A = (x + 6)^2$, puis factoriser $B = x^2 - 49$.',
      'Pour A, quelle identité reconnais-tu ? Repère $a$ et $b$.', 'Identité ① : $(a + b)^2$ avec $a = x$ et $b = 6$.',
      'Développe. N\'oublie pas le terme du milieu.', '$A = x^2 + 2 \\times x \\times 6 + 6^2$\n$A = x^2 + 12x + 36$',
      'Pour B : deux carrés avec un « − » entre eux. Quelle identité ?', 'Identité ③ : $\\sqrt{x^2} = x$ et $\\sqrt{49} = 7$.\n$B = x^2 - 7^2$',
      'Factorise.', '$B = (x + 7)(x - 7)$')
  };
  G['2nde_ch4_lecon1.html'] = {
    oui: ['Égalité des produits en croix', 'Trouver le domaine de définition', 'au moins l’un de ses facteurs', 'admet :', 'a^2 - b^2 = 0', 'avec une règle', 'la même méthode des flèches', 'sous forme d’intervalle'],
    nom: { 'admet :': 'Résoudre x² = a', 'a^2 - b^2 = 0': 'Différence de carrés', 'Trouver le domaine de définition': 'Équations avec l\'inconnue au dénominateur' },
    ex: ex('1) Résoudre l\'équation $(x + 5)(2x - 6) = 0$.\n2) Résoudre l\'inéquation $-3x + 4 \\leq 16$.',
      'Équation : quelle propriété utilises-tu ?', 'Un produit est nul lorsqu\'au moins l\'un de ses facteurs est nul.\n$x + 5 = 0$ ou $2x - 6 = 0$',
      'Résous chaque équation avec les flèches.', fl(['x \\boxed{+5} = 0', '-5', 'x = -5']) + fl(['2x \\boxed{-6} = 0', '+6', '\\boxed{2}x = 6', '\\div 2', 'x = 3']) + 'Deux solutions : $x = -5$ et $x = 3$.',
      'Inéquation : fais les flèches. Que se passe-t-il quand on divise par un nombre négatif ?', fl(['-3x \\boxed{+4} \\leq 16', '-4', '\\boxed{-3}x \\leq 12', '\\div (-3)', 'x \\geq -4']) + 'On divise par un négatif : on change le **sens** de l\'inégalité.',
      'Écris l\'ensemble des solutions sous forme d\'intervalle.', '$\\mathcal{S} = [-4\\,;\\,+\\infty[$')
  };
  G['2nde_ch5_lecon1.html'] = { ex: G['4eme_ch19_lecon2.html'].ex, oui: ['Une droite graduée est', 'Repérer deux grandes graduations', 'd’un pavé droit peut', '!Inverser x et y', 'deux coordonnées angulaires', 'Lire la latitude', '!Inverser latitude'] };
  G['2nde_ch5_lecon2.html'] = {
    oui: ['Le milieu d’un segment', 'Les coordonnées du milieu', 'est dit orthonormé', 'Formule de la distance', 'la soustraction peut piéger', 'erreur algébrique la plus classique'],
    ex: ex('Dans un repère orthonormé, on donne $A(-2\\,;\\,3)$ et $B(4\\,;\\,-5)$.\nCalculer les coordonnées du milieu I de $[AB]$, puis la longueur AB.',
      'Écris la formule de l\'abscisse de I, puis remplace.', '$x_I = \\dfrac{x_A + x_B}{2} = \\dfrac{-2 + 4}{2} = 1$',
      'Fais pareil pour l\'ordonnée.', '$y_I = \\dfrac{y_A + y_B}{2} = \\dfrac{3 + (-5)}{2} = -1$\nLe milieu est $I(1\\,;\\,-1)$.',
      'Écris la formule de la distance. Garde les parenthèses autour des négatifs.', '$AB = \\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$\n$AB = \\sqrt{(4 - (-2))^2 + (-5 - 3)^2}$',
      'Calcule.', '$AB = \\sqrt{6^2 + (-8)^2} = \\sqrt{36 + 64} = \\sqrt{100} = 10$')
  };
  G['2nde_ch6_lecon1.html'] = {
    oui: ['est un procédé mathématique', 'est la valeur de départ. On connaît', 'On part de l’expression', 'est la valeur d’arrivée. On', 'On écrit l’équation', 'sur l’axe des abscisses (horizontal)', 'sur l’axe des ordonnées (vertical)', 'si et seulement si'],
    ex: ex('Soit la fonction $f : x \\mapsto 4x - 3$.\n1) Trouver l\'image de 6. 2) Trouver l\'antécédent de 17. 3) Le point $A(2\\,;\\,6)$ appartient-il à la courbe de $f$ ?',
      'Image : 6 est la valeur de départ. On substitue, on calcule.', '$f(6) = 4 \\times 6 - 3$\n$f(6) = 24 - 3$\n$f(6) = 21$. L\'image de 6 par $f$ est 21.',
      'Antécédent : 17 est la valeur d\'arrivée. Écris l\'équation et fais les flèches.', 'On résout $f(x) = 17$.' + fl(['4x \\boxed{-3} = 17', '+3', '\\boxed{4}x = 20', '\\div 4', 'x = 5']) + 'L\'antécédent de 17 par $f$ est 5.',
      'Pour le point A : calcule l\'image de son abscisse et compare avec son ordonnée.', '$f(2) = 4 \\times 2 - 3 = 5$\n$5 \\neq 6$ : A n\'appartient pas à la courbe.')
  };
  G['2nde_ch6_lecon2.html'] = {
    nom: { 'rend le dénominateur nul': 'Division par zéro', 'l’expression sous la racine': 'Racine carrée' },
    ex: ex('Déterminer le domaine de définition de $g(x) = \\dfrac{7}{x - 4}$, puis celui de $h(x) = \\sqrt{x - 6}$.',
      'Pour $g$ : quelle valeur de départ rend le dénominateur nul ?', '$x - 4 = 0$, soit $x = 4$. La valeur 4 est **interdite**.',
      'Écris $D_g$ avec des intervalles.', '$D_g = ]-\\infty\\,;\\,4[\\;\\cup\\;]4\\,;\\,+\\infty[$',
      'Pour $h$ : quand l\'expression sous la racine est-elle positive ou nulle ?', '$x - 6 \\geq 0$, soit $x \\geq 6$.',
      'Écris $D_h$.', '$D_h = [6\\,;\\,+\\infty[$')
  };
  G['2nde_ch7_lecon1.html'] = {
    oui: ['Soit un ensemble de référence', 'représente une proportion', 'La variation absolue est', 'permet pas de comparer', 'On a vu que', 't = \\text{CM} - 1', 'subit plusieurs évolutions', 'additionner les taux', 'Étape 1. Identifier le CM'],
    nom: { 'permet pas de comparer': 'Taux d\'évolution' },
    ex: ex('Le prix d\'un vélo passe de 200 € à 250 €.\n1) Calculer le taux d\'évolution. 2) De quel pourcentage le prix doit-il ensuite baisser pour revenir à 200 € ?',
      'Écris les données et la variation absolue.', '$V_i = 200$ € ; $V_f = 250$ €\nVariation absolue : $250 - 200 = +50$ €. C\'est une hausse.',
      'Calcule le taux d\'évolution.', '$t = \\dfrac{250 - 200}{200} = \\dfrac{50}{200} = 0{,}25$\nLe prix augmente de **25 %**.',
      'Évolution réciproque, étapes 1 et 2 : le CM, puis son inverse.', 'Étape 1 : $\\text{CM} = 1{,}25$\nÉtape 2 : $\\text{CM}_{\\text{réc.}} = \\dfrac{1}{1{,}25} = 0{,}80$',
      'Étape 3 : retrouve le taux, puis conclus.', '$t_{\\text{réc.}} = 0{,}80 - 1 = -0{,}20$\nIl faut une **baisse de 20 %**, et non de 25 %.')
  };
  G['2nde_ch8_lecon1.html'] = {
    oui: ['caractérisé par trois éléments', 'x_B-x_A', 'Coordonnées d’une somme', 'sont égaux lorsqu', 'Pour tous points', 'sont dits colinéaires', 'Chercher le coefficient', '!Confondre'],
    ex: ex('On donne $A(-1\\,;\\,2)$, $B(3\\,;\\,5)$ et $C(7\\,;\\,8)$.\nLes points A, B et C sont-ils alignés ?',
      'Calcule les coordonnées de $\\overrightarrow{AB}$ : arrivée − départ.', '$\\overrightarrow{AB}\\dbinom{3 - (-1)}{5 - 2} = \\dbinom{4}{3}$',
      'Calcule les coordonnées de $\\overrightarrow{AC}$.', '$\\overrightarrow{AC}\\dbinom{7 - (-1)}{8 - 2} = \\dbinom{8}{6}$',
      'Calcule le déterminant $xy\' - yx\'$.', '$4 \\times 6 - 3 \\times 8 = 24 - 24 = 0$',
      'Conclus.', 'Le déterminant est nul : $\\overrightarrow{AB}$ et $\\overrightarrow{AC}$ sont **colinéaires**.\nDonc les points A, B et C sont alignés.')
  };
  G['2nde_ch9_lecon1.html'] = {
    ex: ex('Une fonction affine $f$ vérifie $f(1) = 5$ et $f(4) = 17$.\nDéterminer l\'expression de $f(x)$.',
      'Étape 1 : écris la formule de $a$, puis calcule.', '$a = \\dfrac{y_2 - y_1}{x_2 - x_1} = \\dfrac{17 - 5}{4 - 1} = \\dfrac{12}{3} = 4$',
      'Étape 2, l\'enquête : écris $f(x)$ avec $b$ inconnu, et injecte un point.', '$f(x) = 4x + b$\nAvec le point (1 ; 5) : $5 = 4 \\times 1 + b$',
      'Isole $b$.', '$b = 5 - 4 = 1$',
      'Étape 3 : conclus et vérifie avec l\'autre point.', '$f(x) = 4x + 1$\nVérification : $f(4) = 4 \\times 4 + 1 = 17$')
  };
  G['2nde_ch10_lecon1.html'] = {
    oui: ['se décrit avec une seule formule', 'Le duo à ne jamais', 'Oublie les tableaux', 'Je calcule m', 'même abscisse', 'sont parallèles ex', 'une équation cartésienne d’une droite', 'a pour équation cartésienne', 'Les 4 pièges'],
    ex: ex('Trouver l\'équation de la droite passant par $A(2\\,;\\,1)$ et $B(5\\,;\\,10)$.',
      'Étape 1 : calcule $m$, la pente.', '$m = \\dfrac{y_B - y_A}{x_B - x_A} = \\dfrac{10 - 1}{5 - 2} = \\dfrac{9}{3} = 3$',
      'Étape 2 : remplace $x$ et $y$ par les coordonnées de A.', '$y = 3x + p$\n$1 = 3 \\times 2 + p$',
      'Étape 3 : isole $p$.', '$1 = 6 + p$\n$p = 1 - 6 = -5$',
      'Conclus, et vérifie avec B.', 'La droite (AB) a pour équation $y = 3x - 5$.\nVérification avec B : $3 \\times 5 - 5 = 10$')
  };
  G['2nde_ch11_lecon1.html'] = {
    oui: ['est croissante sur', 'maximum local', 'Positif, négatif, nul', 'sans lever le crayon', 'Le signe d’un produit', 's’annule en', 'Le signe d’un quotient', 'Ces deux tableaux'], nom: { 's’annule en': 'Signe de ax + b' },
    ex: ex('On pose $q(x) = \\dfrac{x - 3}{x + 2}$.\nDresser son tableau de signes, puis résoudre $q(x) > 0$.',
      'Trouve le zéro du numérateur et celui du dénominateur.', 'Zéro du numérateur : $x = 3$.\nZéro du dénominateur : $x = -2$ (valeur interdite).',
      'Remplis une ligne pour chaque facteur.', '|x|−∞||−2||3||+∞|¦|x − 3||−|−|−|0|+||¦|x + 2||−|0|+|+|+||',
      'Remplis la ligne de $q(x)$ avec la règle des signes. Que mets-tu sous la valeur interdite ?', '|x|−∞||−2||3||+∞|¦|q(x)||+|‖|−|0|+||\nSous −2 : une **double barre**. Sous 3 : 0.',
      'Lis les solutions de $q(x) > 0$.', '$\\mathcal{S} = ]-\\infty\\,;\\,-2[\\;\\cup\\;]3\\,;\\,+\\infty[$')
  };
  G['2nde_ch12_lecon1.html'] = {
    oui: ['La fonction carré est la fonction', 'La fonction carré est décroissante', 'aucune solution (car', 'La fonction inverse est la fonction', 'La fonction inverse est décroissante', '\\dfrac{1}{0}', 'La fonction racine carrée est la fonction', 'La fonction racine carrée est croissante', 'La fonction cube est la fonction', 'strictement croissante sur'], non: ['La fonction cube étant'],
    ex: ex('Résoudre $x^2 = 20$, puis $x^2 < 9$ et $\\sqrt{x} \\geq 5$.',
      'Pour $x^2 = 20$ : combien de solutions ? Pourquoi ?', '$20 > 0$ : deux solutions, $-\\sqrt{20}$ et $\\sqrt{20}$.\nOn peut écrire $\\sqrt{20} = 2\\sqrt{5}$.',
      'Pour $x^2 < 9$ : dessine la parabole. Où est-elle sous la droite $y = 9$ ?', 'Entre $-3$ et $3$ : $-3 < x < 3$\n$\\mathcal{S} = ]-3\\,;\\,3[$',
      'Pour $\\sqrt{x} \\geq 5$ : élève au carré.', '$x \\geq 5^2$, soit $x \\geq 25$\n$\\mathcal{S} = [25\\,;\\,+\\infty[$')
  };
  G['2nde_ch13_lecon1.html'] = {
    tout: [
      b('d', 'Quatre mots-clés', '- Le groupe qu\'on étudie en entier : la **population**.\n- Ce qu\'on mesure sur chaque personne : le **caractère**.\n- Combien de personnes partagent la même valeur : l\'**effectif**.\n- La part (en %) d\'une valeur dans l\'ensemble : la **fréquence**.'),
      b('m', 'La recette de la moyenne', '# **Additionner** toutes les valeurs de la série.\n# **Diviser** par le nombre total de valeurs.'),
      b('m', 'La recette de la médiane', '# **Trier** toutes les valeurs du plus petit au plus grand. Étape obligatoire !\n# **Compter** combien il y a de valeurs.\n# Nombre impair : la médiane est la valeur du milieu. Nombre pair : c\'est la **moyenne** des deux valeurs du milieu.'),
      b('m', 'La recette des quartiles', '# **Trier** la série par ordre croissant.\n# $Q_1$ : diviser le nombre total de valeurs par 4. Si ce n\'est pas entier, on **arrondit au-dessus**. On lit la valeur à ce rang.\n# $Q_3$ : même principe, avec 3 × (nombre de valeurs) ÷ 4.\nUn quartile est toujours une **valeur de la série** : jamais de moyenne.'),
      b('p', 'Étendue et écart interquartile', '- Étendue = valeur la plus grande − valeur la plus petite. Une seule valeur extrême la **gonfle**.\n- Écart interquartile = $Q_3 - Q_1$. Il ne regarde que les **50 % centraux**.'),
      b('d', 'L\'écart-type', 'Il mesure à quel point les notes sont éparpillées autour de la **moyenne**. Petit écart-type : classe **homogène**. Grand écart-type : classe **hétérogène**. On le calcule à la calculatrice.'),
      b('m', 'La boîte à moustaches', '# Tracer un **axe gradué** du minimum au maximum.\n# Dessiner un **rectangle** de $Q_1$ à $Q_3$.\n# Tracer une barre rouge à la **médiane**.\n# Prolonger deux traits : du minimum à $Q_1$, et de $Q_3$ au maximum.'),
      b('a', 'Oublier de trier', 'Ne cherche jamais la valeur centrale sans avoir **trié** la série d\'abord. Avec 7, 12, 3, 9, 5, la valeur du milieu semble être 3. Une fois triée : 3, 5, 7, 9, 12, la médiane est 7.')],
    ex: ex('Temps d\'écran (en h) de 10 élèves : 4 · 1 · 6 · 3 · 8 · 2 · 5 · 3 · 7 · 2.\nCalculer la médiane, $Q_1$, $Q_3$ et l\'écart interquartile.',
      'Trie la série.', '1 · 2 · 2 · 3 · 3 · 4 · 5 · 6 · 7 · 8',
      'Compte les valeurs, puis trouve la médiane.', '10 valeurs → pair → 5e valeur (3) et 6e valeur (4).\nMédiane : (3 + 4) ÷ 2 = **3,5**',
      'Calcule le rang de $Q_1$, puis celui de $Q_3$.', 'Rang de $Q_1$ : 10 ÷ 4 = 2,5 → on arrondit à 3 → 3e valeur : $Q_1 = 2$.\nRang de $Q_3$ : 3 × 10 ÷ 4 = 7,5 → on arrondit à 8 → 8e valeur : $Q_3 = 6$.',
      'Calcule l\'écart interquartile, et dis ce qu\'il veut dire.', '6 − 2 = **4 h**. La moitié centrale du groupe passe entre 2 h et 6 h devant un écran.')
  };
  G['2nde_ch14_lecon1.html'] = {
    oui: ['est appelé l’univers', 'Lorsqu’il y a équiprobabilité, la probabilité', 'L’intersection : évènement', 'sont dits incompatibles', 'La réunion : évènement', 'Formule incontournable', 'P(\\overline{A}) = 1', '!Oublier que'],
    ex: ex('On tire au hasard une carte numérotée de 1 à 12.\nA : « obtenir un multiple de 3 ». B : « obtenir un nombre strictement supérieur à 8 ».\nCalculer $P(A)$, $P(B)$, $P(A \\cap B)$ puis $P(A \\cup B)$.',
      'Il y a équiprobabilité. Liste les issues de A et de B.', '$A = \\{3\\,;\\,6\\,;\\,9\\,;\\,12\\}$ : $P(A) = \\dfrac{4}{12}$\n$B = \\{9\\,;\\,10\\,;\\,11\\,;\\,12\\}$ : $P(B) = \\dfrac{4}{12}$',
      'Quelles issues sont dans A **et** dans B ?', '$A \\cap B = \\{9\\,;\\,12\\}$ : $P(A \\cap B) = \\dfrac{2}{12}$',
      'Utilise la formule de la réunion.', '$P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$\n$P(A \\cup B) = \\dfrac{4}{12} + \\dfrac{4}{12} - \\dfrac{2}{12} = \\dfrac{6}{12} = \\dfrac{1}{2}$')
  };
  G['2nde_ch14_lecon2.html'] = {
    oui: ['compare un total du bord', 'Parmi les secondes', 'sachant', 'il suffit de compter', 'ont pour somme 1', 'Raisonner sur', 'Lorsque le nombre de lancers'],
    ex: ex('Une machine A fabrique 60 % des pièces d\'une usine, une machine B le reste.\n3 % des pièces de A ont un défaut, et 5 % des pièces de B. On prend une pièce au hasard.\nQuelle est la probabilité qu\'elle ait un défaut ?',
      'Fais l\'arbre. Écris les probabilités sur les branches.', 'Premières branches : A (0,6) et B (0,4). La somme fait 1.\nPuis défaut : 0,03 après A, 0,05 après B.',
      'Multiplie le long de chaque chemin.', '$P(A \\cap D) = 0{,}6 \\times 0{,}03 = 0{,}018$\n$P(B \\cap D) = 0{,}4 \\times 0{,}05 = 0{,}02$',
      'Ajoute les deux chemins.', '$P(D) = 0{,}018 + 0{,}02 = 0{,}038$\nIl y a 3,8 % de chances que la pièce ait un défaut.')
  };
  G['2nde_ch15_lecon1.html'] = {
    oui: ['Une variable, c’est', 'n’est pas une égalité', 'affiche le message', 'La ligne if se termine', 'répète un bloc un nombre précis', 'tant que la condition', 'Une fonction est un bloc', 'return renvoie', 'stocke, == compare'],
    nom: { 'affiche le message': 'input', 'répète un bloc un nombre précis': 'La boucle for', 'tant que la condition': 'La boucle while', 'Une fonction est un bloc': 'La fonction' },
    ex: ex('Écrire une fonction Python nommée triple qui renvoie le triple d\'un nombre.\nQu\'affiche print(triple(4)) ?',
      'Écris la première ligne : le nom de la fonction, son paramètre, et le signe à la fin.', 'def triple(x):',
      'Écris la deuxième ligne. N\'oublie pas de la décaler.', '    return x * 3',
      'Qu\'affiche print(triple(4)) ?', 'Il affiche **12** : return renvoie 4 × 3.')
  };
  G['2nde_ch16_lecon1.html'] = {
    tout: [
      b('m', 'La somme de deux multiples de a est un multiple de a', '# On **traduit** : $m = ka$ et $n = k\'a$, avec $k$ et $k\'$ entiers.\n# On **calcule** : $m + n = ka + k\'a = (k + k\')a$.\n# On **conclut** : $k + k\'$ est un entier, donc $m + n$ est un multiple de $a$.'),
      b('m', 'Le carré d\'un nombre impair est impair', '# On traduit « $n$ impair » : $n = 2k + 1$, avec $k$ **entier**.\n# On calcule : $n^2 = 4k^2 + 4k + 1$.\n# On fait apparaître la **forme** : $n^2 = 2(2k^2 + 2k) + 1$. Donc $n^2$ est impair.'),
      b('m', 'Le raisonnement par l\'absurde', '# On suppose le **contraire** de ce qu\'on veut prouver.\n# On raisonne étape par étape.\n# On arrive à une **contradiction**.\n# Donc l\'hypothèse de départ est **fausse** : la propriété est vraie.'),
      b('m', '√2 est irrationnel', '# Je suppose $\\sqrt{2} = \\dfrac{a}{b}$, fraction **irréductible**.\n# J\'élève au carré : $a^2 = 2b^2$. Donc $a^2$ est pair, et $a$ est **pair** : $a = 2k$.\n# Alors $4k^2 = 2b^2$, soit $b^2 = 2k^2$ : $b$ est pair aussi.\n# $a$ et $b$ ont 2 comme diviseur commun : **contradiction**.'),
      b('m', 'Variations d\'une fonction affine', '# Je calcule $f(a) - f(b) = (ma + p) - (mb + p) = m(a - b)$.\n# Je prends $a < b$, donc $a - b$ est **négatif**.\n# Si $m > 0$, alors $f(a) < f(b)$ : $f$ est **croissante**. Si $m < 0$ : $f$ est décroissante.'),
      b('m', 'Variations de la fonction carré', '# Je **factorise** : $f(a) - f(b) = a^2 - b^2 = (a - b)(a + b)$.\n# Je prends $a < b$, donc $a - b < 0$.\n# Sur $[0\\,;\\,+\\infty[$, $a + b > 0$ : $f(a) < f(b)$, $f$ est **croissante**.\n# Sur $]-\\infty\\,;\\,0]$, $a + b < 0$ : $f(a) > f(b)$, $f$ est **décroissante**.'),
      b('a', 'Pièges classiques', 'Vérifier la propriété sur un ou deux **exemples** ne prouve rien.\nPour deux multiples, il faut deux lettres **différentes**, $k$ et $k\'$.')],
    ex: ex('Démontrer que la somme de deux nombres impairs est un nombre pair.',
      'Traduis les deux hypothèses, avec deux lettres différentes.', 'Soit $m$ et $n$ deux nombres impairs. Il existe deux entiers $k$ et $k\'$ tels que $m = 2k + 1$ et $n = 2k\' + 1$.',
      'Calcule $m + n$.', '$m + n = 2k + 1 + 2k\' + 1 = 2k + 2k\' + 2$',
      'Fais apparaître la forme « 2 × entier », puis conclus.', '$m + n = 2(k + k\' + 1)$\n$k + k\' + 1$ est un entier, donc $m + n$ est **pair**.')
  };

  /* ═════ 1re, tronc commun ═════ */
  G['1ere_ch1_lecon1.html'] = {
    ex: ex('Une fonction affine $f$ vérifie $f(1) = 9$ et $f(4) = 3$.\nDéterminer $f(x)$, puis son sens de variation.',
      'Calcule $a$ : écart des $y$ sur écart des $x$.', '$a = \\dfrac{3 - 9}{4 - 1} = \\dfrac{-6}{3} = -2$',
      'Pose $f(x)$ avec $b$ inconnu, puis injecte un point.', '$f(x) = -2x + b$\nAvec le point (1 ; 9) : $9 = -2 \\times 1 + b$',
      'Isole $b$ avec les flèches.', fl(['9 = \\boxed{-2} + b', '+2', '11 = b']) + 'Donc $f(x) = -2x + 11$.',
      'Donne le sens de variation.', '$a = -2 < 0$ donc $f$ est **décroissante** sur $\\mathbb{R}$.')
  };
  G['1ere_ch2_lecon2.html'] = {
    oui: ['est dite arithmétique', 'de premier terme', 'Puis on injecte', 'est croissante', 'On part de la formule', '!Si la raison'],
    ex: ex('Une suite arithmétique vérifie $u_2 = 7$ et $u_6 = 27$.\n1) Déterminer $r$ puis $u_0$. 2) À partir de quel rang $u_n$ dépasse-t-il 100 ?',
      'Calcule $r$.', '$r = \\dfrac{27 - 7}{6 - 2} = \\dfrac{20}{4} = 5$',
      'Pose $u_n$, puis injecte le rang 2.', '$u_n = u_0 + 5n$\n$7 = u_0 + 5 \\times 2$',
      'Isole $u_0$.', fl(['7 = u_0 \\boxed{+10}', '-10', '-3 = u_0']) + 'Donc $u_n = -3 + 5n$.',
      'Seuil : résous l\'inéquation avec les flèches, puis conclus sur le rang.', fl(['\\boxed{-3} + 5n > 100', '+3', '\\boxed{5}n > 103', '\\div 5', 'n > 20{,}6']) + 'À partir du rang **21**.')
  };
  G['1ere_ch3_lecon1.html'] = {
    ex: ex('Quatre plantes : durée au soleil $x$ (en h) et hauteur $y$ (en cm).\n(1 ; 4), (2 ; 7), (4 ; 9), (5 ; 12).\n1) Calculer le point moyen G. 2) La droite tracée passe par (1 ; 4,4) et (5 ; 11,6). Trouver son équation.',
      'Calcule la moyenne des $x$ et celle des $y$.', '$\\bar{x} = \\dfrac{1 + 2 + 4 + 5}{4} = 3$ et $\\bar{y} = \\dfrac{4 + 7 + 9 + 12}{4} = 8$\n$G(3\\,;\\,8)$',
      'Calcule $a$ avec les deux points de la droite.', '$a = \\dfrac{11{,}6 - 4{,}4}{5 - 1} = \\dfrac{7{,}2}{4} = 1{,}8$',
      'Pose $y$, injecte un point, isole $b$.', '$y = 1{,}8x + b$\n$4{,}4 = 1{,}8 \\times 1 + b$\n$b = 4{,}4 - 1{,}8 = 2{,}6$',
      'Conclus.', 'Droite d\'ajustement : $y = 1{,}8x + 2{,}6$\nElle passe bien par G : $1{,}8 \\times 3 + 2{,}6 = 8$.')
  };
  G['1ere_ch4_lecon1.html'] = {
    oui: ['fonction polynôme du second degré est', 'axe de symétrie vertical', 'se lit directement', 'alors les racines', 'Étudier le signe'],
    ex: ex('Soit $f(x) = 2(x - 1)(x - 5)$.\nDonner ses racines, l\'axe de symétrie, le sommet, puis le signe de $f(x)$.',
      'Racines : quand chaque facteur est-il nul ?', '$x - 1 = 0$, soit $x = 1$. $x - 5 = 0$, soit $x = 5$.\nRacines : $x_1 = 1$ et $x_2 = 5$.',
      'L\'axe de symétrie passe au milieu des racines.', '$x = \\dfrac{1 + 5}{2} = 3$',
      'Calcule l\'ordonnée du sommet.', '$f(3) = 2 \\times 2 \\times (-2) = -8$\nSommet : $S(3\\,;\\,-8)$. C\'est un minimum, car $a = 2 > 0$.',
      'Dresse le tableau de signes.', '|x|−∞||1||5||+∞|¦|x − 1||−|0|+|+|+||¦|x − 5||−|−|−|0|+||¦|f(x)||+|0|−|0|+||')
  };
  G['1ere_ch6_lecon1.html'] = {
    oui: ['exposant entier', 'fonction exponentielle de base', 'quelle que soit la base', 'est le nombre positif qui, élevé', 'est multipliée par un coefficient', 'est croissante', 'On construit un tableau'],
    nom: { 'On construit un tableau': 'Résoudre avec un tableau de valeurs', 'On s’appuie sur des repères': 'Évaluer un ordre de grandeur' },
    ex: ex('Le nombre d\'abonnés d\'une chaîne est multiplié par 1,331 en 3 ans.\n1) Calculer le taux d\'évolution annuel moyen. 2) Au départ, elle a 1 000 abonnés. Avec ce taux, combien en a-t-elle au bout de 5 ans ?',
      'Écris le coefficient multiplicateur moyen avec une puissance $\\dfrac{1}{n}$.', '$k = 1{,}331$ et $n = 3$ : le coefficient moyen est $1{,}331^{1/3}$.',
      'Calcule. Quel nombre positif, élevé au cube, donne 1,331 ?', '$1{,}331^{1/3} = 1{,}1$ car $1{,}1^3 = 1{,}331$.\nLe taux annuel moyen est de **+10 %**.',
      'Écris la fonction exponentielle, puis calcule pour $x = 5$.', '$f(x) = 1\\,000 \\times 1{,}1^x$\n$f(5) = 1\\,000 \\times 1{,}1^5 \\approx 1\\,611$ abonnés.')
  };
  G['1ere_ch5_lecon2.html'] = {
    oui: ['est dite géométrique', 'de premier terme', 'On calcule d’abord le quotient', 'q > 1', 'Dans un repère'],
    ex: ex('Une suite géométrique vérifie $u_1 = 10$ et $u_4 = 80$.\nDéterminer $q$ puis $u_0$.',
      'Calcule le quotient $\\dfrac{u_4}{u_1}$. De combien de rangs avance-t-on ?', 'On avance de 3 rangs : $q^3 = \\dfrac{80}{10} = 8$',
      'Identifie $q$.', '$q = 2$ car $2^3 = 8$.',
      'Pose $u_n$, puis injecte le rang 1.', '$u_n = u_0 \\times 2^n$\n$10 = u_0 \\times 2^1$',
      'Isole $u_0$ et conclus.', '$u_0 = \\dfrac{10}{2} = 5$, donc $u_n = 5 \\times 2^n$.')
  };
  G['1ere_ch7_lecon1.html'] = {
    oui: ['Pour deux évènements', 'Le long d’un chemin', 'sont indépendants lorsque', 'La formule du produit', 'sont incompatibles', 'Inverser l’ordre'], nom: { 'Le long d’un chemin (': 'Les deux règles de l\'arbre' },
    ex: ex('2 % d\'une population est malade. 95 % des malades ont un test positif. 10 % des non-malades ont aussi un test positif.\nCalculer la probabilité d\'avoir un test positif.',
      'Fais l\'arbre et complète les branches.', 'Malade : 0,02. Non malade : 0,98.\nPuis positif : 0,95 après « malade », 0,10 après « non malade ».',
      'Le long de chaque chemin, multiplie.', 'Malade puis positif : $0{,}02 \\times 0{,}95 = 0{,}019$\nNon malade puis positif : $0{,}98 \\times 0{,}10 = 0{,}098$',
      'Additionne les chemins.', '$P(\\text{Positif}) = 0{,}019 + 0{,}098 = 0{,}117$\n11,7 % de la population a un test positif.')
  };

  /* ═════ 1re spécialité ═════ */
  G['1erespe_ch1_lecon1.html'] = {
    oui: ['fonction polynôme du second degré est', 'Une racine de', 'alors les racines de', 'À l’extérieur des racines', 'Tout ramener', 'Somme et produit'],
    ex: ex('Résoudre l\'inéquation $x^2 - 5x < 0$.',
      'Étape 1 : a-t-on bien zéro d\'un côté ?', 'Oui, on compare déjà à zéro.',
      'Étape 2 : factorise.', '$x^2 - 5x = x(x - 5)$\nLes racines sont 0 et 5.',
      'Étape 3 : dresse le tableau de signes.', '|x|−∞||0||5||+∞|¦|x||−|0|+|+|+||¦|x − 5||−|−|−|0|+||¦|x(x − 5)||+|0|−|0|+||',
      'Étape 4 : lis l\'intervalle. Les crochets sont-ils ouverts ou fermés ?', '$S = ]0\\,;\\,5[$. Crochets ouverts : l\'égalité n\'est pas permise.')
  };
  G['1erespe_ch2_lecon1.html'] = {
    oui: ['Une suite numérique', 'de façon explicite', 'définie par récurrence', 'on ajoute 1 au numéro', 'Nommer'],
    ex: ex('Un bassin contient 500 L d\'eau. Chaque jour, il perd 10 % de son eau, puis on ajoute 30 L.\nTraduire cette situation par une suite, puis calculer $u_1$ et $u_2$.',
      'Nommer : écris « Soit $u_n$ … ».', 'Soit $u_n$ la quantité d\'eau, en litres, au bout de $n$ jours.',
      'Démarrer : donne le premier terme.', '$u_0 = 500$',
      'Passer au suivant : raconte dans l\'ordre, puis écris la relation.', 'Il reste 90 % de l\'eau présente, puis on ajoute 30.\n$u_{n+1} = 0{,}9u_n + 30$',
      'Calcule $u_1$, puis $u_2$. Contrôle $u_1$ avec l\'histoire.', '$u_1 = 0{,}9 \\times 500 + 30 = 480$\n$u_2 = 0{,}9 \\times 480 + 30 = 462$\nContrôle : 500 − 50 + 30 = 480.')
  };
  G['1erespe_ch2_lecon2.html'] = {
    oui: ['Compter les premières', 'est croissante si', 'étudie le signe de leur différence'],
    ex: ex('Étudier le sens de variation de la suite définie par $u_n = n^2 + 3n$.',
      'Étape 1 : écris $u_{n+1}$, avec des parenthèses.', '$u_{n+1} = (n + 1)^2 + 3(n + 1)$',
      'Étape 2 : calcule $u_{n+1} - u_n$ et réduis.', '$u_{n+1} - u_n = n^2 + 2n + 1 + 3n + 3 - n^2 - 3n$\n$u_{n+1} - u_n = 2n + 4$',
      'Étape 3 : cherche le signe du résultat.', '$n \\geqslant 0$, donc $2n + 4 > 0$.',
      'Étape 4 : conclus.', 'La différence est positive pour tout $n$ : la suite est **croissante**.')
  };
  G['1erespe_ch3_lecon1.html'] = {
    oui: ['on prend la moitié', 'peut s’écrire', 'Le discriminant de', 'L’axe est coupé deux fois', 'Tout écrire d’un seul côté', 'ax^2+bx+c=a{(x-x_1)}', 'Le carré de'],
    ex: ex('Résoudre l\'équation $3x^2 - 7x = -2$.',
      'Étape 1 : écris tout d\'un seul côté.', '$3x^2 - 7x + 2 = 0$',
      'Étape 2 et 3 : pas d\'idée rapide ? Note $a$, $b$, $c$ avec leurs signes, puis calcule $\\Delta$.', '$a = 3$, $b = -7$ et $c = 2$\n$\\Delta = (-7)^2 - 4 \\times 3 \\times 2$\n$\\Delta = 49 - 24 = 25$',
      'Étape 4 : conclus selon le signe de $\\Delta$.', '$\\Delta > 0$ : deux solutions.\n$x_1 = \\dfrac{7 - 5}{2 \\times 3} = \\dfrac{1}{3}$ et $x_2 = \\dfrac{7 + 5}{2 \\times 3} = 2$\n$S = \\left\\{\\dfrac{1}{3}\\,;\\,2\\right\\}$',
      'Contrôle une solution.', 'Avec $x = 2$ : $3 \\times 2^2 - 7 \\times 2 = 12 - 14 = -2$. C\'est bon.')
  };
  G['1erespe_ch3_lecon2.html'] = {
    ex: ex('Résoudre l\'inéquation $x^2 \\geqslant 2x + 8$.',
      'Étape 1 : ramène tout d\'un seul côté.', '$x^2 - 2x - 8 \\geqslant 0$',
      'Étape 2 : trouve les racines.', '$\\Delta = (-2)^2 - 4 \\times 1 \\times (-8) = 36$\n$x_1 = \\dfrac{2 - 6}{2} = -2$ et $x_2 = \\dfrac{2 + 6}{2} = 4$',
      'Fais un croquis : l\'axe et la parabole. Vers où est-elle ouverte ?', '$a = 1 > 0$ : ouverte vers le haut. Elle est sous l\'axe entre −2 et 4.',
      'Étapes 3 et 4 : on cherche le positif, zéro permis. Écris les solutions.', '$S = ]-\\infty\\,;\\,-2]\\;\\cup\\;[4\\,;\\,+\\infty[$')
  };
  G['1erespe_ch4_lecon1.html'] = {
    ex: ex('Soit $f(x) = x^2 + 3x$. Calculer le nombre dérivé $f\'(2)$.',
      'Étape 1 : calcule $f(2)$.', '$f(2) = 4 + 6 = 10$',
      'Étape 2 : calcule $f(2 + h)$ et développe.', '$f(2 + h) = (2 + h)^2 + 3(2 + h)$\n$f(2 + h) = 4 + 4h + h^2 + 6 + 3h$\n$f(2 + h) = 10 + 7h + h^2$',
      'Étapes 3 et 4 : retire $f(2)$, puis divise par $h$.', '$\\dfrac{f(2 + h) - f(2)}{h} = \\dfrac{7h + h^2}{h} = 7 + h$',
      'Étape 5 : que devient $7 + h$ quand $h$ se rapproche de 0 ?', 'Il se rapproche de 7. Donc $f\'(2) = 7$.')
  };
  G['1erespe_ch4_lecon2.html'] = {
    oui: ['Repérer le point', 'Construire une tangente', 'la tangente à la courbe', 'proche de 0', 'Trois erreurs classiques'],
    ex: ex('Soit $f(x) = x^2$. On sait que $f\'(-1) = -2$.\nÉcrire l\'équation de la tangente à la courbe au point d\'abscisse −1.',
      'Calcule la hauteur $f(-1)$.', '$f(-1) = (-1)^2 = 1$',
      'Écris la formule de la tangente en $a$.', '$y = f\'(a)(x - a) + f(a)$',
      'Remplace. Attention : $a$ est négatif.', '$y = -2\\big(x - (-1)\\big) + 1$\n$y = -2(x + 1) + 1$',
      'Développe, réduis, puis contrôle avec le point.', '$y = -2x - 1$\nContrôle : pour $x = -1$, $y = 2 - 1 = 1$. C\'est bien $f(-1)$.')
  };
  G['1erespe_ch5_lecon1.html'] = {
    oui: ['est arithmétique quand', 'Prouver qu’une suite est arithmétique', 'Et depuis un autre rang', 'est géométrique quand', 'Prouver qu’une suite est géométrique', 'Un pourcentage qui se répète'],
    ex: ex('Une voiture vaut 20 000 €. Elle perd 15 % de sa valeur chaque année.\nSoit $v_n$ sa valeur au bout de $n$ années. Montrer que $(v_n)$ est géométrique, puis calculer $v_4$.',
      'Écris $v_{n+1}$ avec $v_n$. Quelle part reste-t-il ?', 'Il reste 85 % de la valeur : $v_{n+1} = 0{,}85 \\times v_n$',
      'Conclus : quelle est la raison ? Contient-elle $n$ ?', '0,85 ne dépend pas de $n$ : la suite est géométrique, de raison $q = 0{,}85$ et de premier terme $v_0 = 20\\,000$.',
      'Écris le terme général.', '$v_n = 20\\,000 \\times 0{,}85^n$',
      'Calcule $v_4$.', '$v_4 = 20\\,000 \\times 0{,}85^4 \\approx 10\\,440$ €')
  };
  G['1erespe_ch5_lecon2.html'] = {
    plus: [b('m', 'Calculer la somme des termes d\'une suite arithmétique', '# On **compte** les termes. De $u_p$ à $u_n$, il y a $n - p + 1$ termes.\n# On calcule le premier et le dernier terme.\n# On multiplie le nombre de termes par la **moyenne** du premier et du **dernier**.', 'nombre de termes')],
    ex: ex('Soit $u_n = 4 + 2n$. Calculer $S = u_0 + u_1 + \\dots + u_{30}$.\nPuis calculer $T = 1 + 3 + 3^2 + \\dots + 3^6$.',
      'S : compte les termes.', 'De 0 à 30, il y en a **31**.',
      'Calcule le premier et le dernier terme, puis la somme.', '$u_0 = 4$ et $u_{30} = 4 + 60 = 64$\n$S = 31 \\times \\dfrac{4 + 64}{2} = 31 \\times 34 = 1\\,054$',
      'T : écris la formule. Quel est l\'exposant en haut ?', 'Il y a 7 termes, de $3^0$ à $3^6$ : l\'exposant est 7.\n$T = \\dfrac{1 - 3^7}{1 - 3}$',
      'Calcule.', '$T = \\dfrac{1 - 2\\,187}{-2} = 1\\,093$')
  };
  G['1erespe_ch6_lecon1.html'] = {
    oui: ['La probabilité de sachant', 'Les branches qui partent', 'forment une partition', 'Nommer les évènements', 'Remonter l’arbre', '!Faire la moyenne'],
    ex: ex('30 % des clients d\'un magasin ont une carte. 80 % des clients avec carte achètent, et 40 % des clients sans carte achètent.\nOn choisit un client au hasard. Il a acheté. Quelle est la probabilité qu\'il ait une carte ?',
      'Nomme les évènements et écris les données.', 'C : « il a une carte ». A : « il achète ».\n$P(C) = 0{,}3$ ; $P_C(A) = 0{,}8$ ; $P_{\\overline{C}}(A) = 0{,}4$',
      'Fais l\'arbre, puis calcule $P(A)$ avec **tous** les chemins.', '$P(A) = 0{,}3 \\times 0{,}8 + 0{,}7 \\times 0{,}4$\n$P(A) = 0{,}24 + 0{,}28 = 0{,}52$',
      'Remonte l\'arbre : écris $P_A(C)$.', '$P_A(C) = \\dfrac{P(A \\cap C)}{P(A)} = \\dfrac{0{,}24}{0{,}52} \\approx 0{,}46$',
      'Conclus par une phrase.', 'Sachant qu\'il a acheté, le client a une carte avec une probabilité d\'environ 0,46.')
  };
  G['1erespe_ch6_lecon2.html'] = {
    oui: ['sont indépendants si', 'si et seulement si', 'L’énoncé demande si', 'Deux épreuves sont indépendantes', 'Dire quelle est l’épreuve', 'Incompatibles : donc', 'Le contraire de'],
    ex: ex('Un joueur réussit chaque tir avec la probabilité 0,7. Il tire 3 fois, de façon indépendante.\nQuelle est la probabilité qu\'il réussisse exactement 2 tirs ?',
      'Quelle est l\'épreuve ? le succès ? sa probabilité ?', 'L\'épreuve : un tir. Le succès : « réussir ». Sa probabilité : 0,7. Échec : 0,3.',
      'Fais l\'arbre. Quels chemins donnent 2 succès ?', 'Succès-succès-échec, succès-échec-succès, échec-succès-succès : **3 chemins**.',
      'Calcule la probabilité d\'un chemin.', '$0{,}7 \\times 0{,}7 \\times 0{,}3 = 0{,}147$',
      'Multiplie par le nombre de chemins.', '$3 \\times 0{,}147 = 0{,}441$')
  };
  G['1erespe_ch7_lecon1.html'] = {
    oui: ['est dérivable sur un intervalle', 'Tableau des dérivées', 'deux fonctions dérivables', 'Regarder chaque terme', 'Dérivée d’un produit', 'Nommer les deux facteurs', '!Oublier de baisser'],
    ex: ex('Dériver $f(x) = 2x^3 - 5x^2 + 4x - 9$, puis $g(x) = (3x + 1)(x^2 - 2)$.',
      'Pour $f$ : regarde chaque terme séparément.', '$f\'(x) = 2 \\times 3x^2 - 5 \\times 2x + 4$\n$f\'(x) = 6x^2 - 10x + 4$',
      'Pour $g$ : nomme $u$ et $v$, et écris leurs dérivées à côté.', '$u(x) = 3x + 1$ et $u\'(x) = 3$\n$v(x) = x^2 - 2$ et $v\'(x) = 2x$',
      'Écris la formule, puis remplace avec des parenthèses.', '$g\' = u\'v + uv\'$\n$g\'(x) = 3(x^2 - 2) + (3x + 1) \\times 2x$',
      'Développe et réduis.', '$g\'(x) = 3x^2 - 6 + 6x^2 + 2x$\n$g\'(x) = 9x^2 + 2x - 6$')
  };
  G['1erespe_ch7_lecon2.html'] = {
    oui: ['ne s’annule pas sur', 'Dérivée d’un quotient', 'Vérifier que le dénominateur', 'Les règles, sur une page', 'Imaginer que', '!Même piège', 'Traduire la condition'],
    ex: ex('Dériver $f(x) = \\dfrac{2x + 1}{x - 3}$ sur $]3\\,;\\,+\\infty[$.',
      'Étape 1 : le dénominateur s\'annule-t-il sur l\'intervalle ?', '$x - 3 = 0$ pour $x = 3$, qui n\'est pas dans $]3\\,;\\,+\\infty[$. Tout va bien.',
      'Étape 2 : nomme $u$ et $v$, avec leurs dérivées.', '$u(x) = 2x + 1$ et $u\'(x) = 2$\n$v(x) = x - 3$ et $v\'(x) = 1$',
      'Étape 3 : écris la formule et remplace.', '$f\'(x) = \\dfrac{u\'v - uv\'}{v^2} = \\dfrac{2(x - 3) - (2x + 1) \\times 1}{(x - 3)^2}$',
      'Étape 4 : réduis seulement le numérateur.', '$f\'(x) = \\dfrac{2x - 6 - 2x - 1}{(x - 3)^2} = \\dfrac{-7}{(x - 3)^2}$')
  };
  G['1erespe_ch8_lecon1.html'] = {
    oui: ['On se place dans un repère', 'Un radian', 'découpe un arc', 'Convertir', 'Regarder le signe', 'ont la même image', 'Enlever les tours', '!Écrire « '],
    ex: ex('1) Convertir 150° en radians. 2) Placer l\'image de $\\dfrac{13\\pi}{4}$ sur le cercle.',
      '1) Quelle fraction de 180° a-t-on ?', '$\\dfrac{150}{180} = \\dfrac{5}{6}$. Donc 150° correspond à $\\dfrac{5\\pi}{6}$.',
      '2) Écris un tour avec le dénominateur 4.', '$2\\pi = \\dfrac{8\\pi}{4}$',
      'Retire des tours.', '$\\dfrac{13\\pi}{4} - \\dfrac{8\\pi}{4} = \\dfrac{5\\pi}{4}$',
      'Place ce réel : signe, dénominateur, numérateur.', 'On tourne dans le sens direct. Chaque demi-tour est coupé en 4 parts. On parcourt 5 parts : le point est en bas à gauche.')
  };
  G['1erespe_ch8_lecon2.html'] = {
    oui: ['Le cosinus de', 'La relation fondamentale', 'Faire un petit croquis', 'Trouver son jumeau', 'le point est le reflet', 'Échanger les valeurs'],
    ex: ex('Donner la valeur exacte de $\\cos\\left(\\dfrac{7\\pi}{6}\\right)$.',
      'Étape 1 : place le point.', '$\\dfrac{7\\pi}{6} = \\pi + \\dfrac{\\pi}{6}$ : le point est en bas à gauche.',
      'Étape 2 : trouve son jumeau dans le premier quart.', 'Le dénominateur est 6 : son jumeau est $\\dfrac{\\pi}{6}$.',
      'Étape 3 : prends la valeur du jumeau.', '$\\cos\\left(\\dfrac{\\pi}{6}\\right) = \\dfrac{\\sqrt{3}}{2}$',
      'Étape 4 : mets le signe.', 'À gauche, le cosinus est négatif : $\\cos\\left(\\dfrac{7\\pi}{6}\\right) = -\\dfrac{\\sqrt{3}}{2}$')
  };
  G['1erespe_ch9_lecon1.html'] = {
    oui: ['Le projeté orthogonal de', 'Dessiner les deux vecteurs', 'l’angle qu’ils forment', 'Deux cas à connaître', 'l’angle est aigu', '!Répondre par un vecteur'], plus: [],
    ex: ex('ABCD est un rectangle avec $AB = 6$ et $AD = 4$.\nCalculer $\\overrightarrow{AB} \\cdot \\overrightarrow{AC}$.',
      'Étapes 1 et 2 : fais la figure. Sur quelle droite projettes-tu C ?', 'Les deux vecteurs partent de A. On projette C sur la droite (AB) : il y a déjà un angle droit en B.',
      'Étape 3 : quel est le projeté H ? Quelle longueur lis-tu ?', 'Le projeté de C est **B**. Donc $AH = AB = 6$.',
      'Étape 4 : même sens ou sens contraire ?', 'Même sens : le résultat est positif.',
      'Étape 5 : multiplie.', '$\\overrightarrow{AB} \\cdot \\overrightarrow{AC} = 6 \\times 6 = 36$')
  };
  G['1erespe_ch9_lecon2.html'] = {
    oui: ['trois vecteurs et', 'La norme d’une somme', 'Dans un repère orthonormé, soit', 'sont orthogonaux si et seulement si', 'Choisir un vecteur sur chaque', 'Calculer un angle', 'Se poser les bonnes', '!On ne simplifie pas'],
    ex: ex('Dans un repère orthonormé, on donne $A(1\\,;\\,1)$, $B(4\\,;\\,1)$ et $C(3\\,;\\,3)$.\nCalculer l\'angle $\\widehat{BAC}$.',
      'Étape 1 : calcule $\\overrightarrow{AB} \\cdot \\overrightarrow{AC}$ avec les coordonnées.', '$\\overrightarrow{AB}\\dbinom{3}{0}$ et $\\overrightarrow{AC}\\dbinom{2}{2}$\n$\\overrightarrow{AB} \\cdot \\overrightarrow{AC} = 3 \\times 2 + 0 \\times 2 = 6$',
      'Étape 2 : calcule AB et AC.', '$AB = 3$ et $AC = \\sqrt{2^2 + 2^2} = \\sqrt{8} = 2\\sqrt{2}$',
      'Étape 3 : écris la formule du cosinus, puis isole-le.', '$3 \\times 2\\sqrt{2} \\times \\cos(\\widehat{BAC}) = 6$\n$\\cos(\\widehat{BAC}) = \\dfrac{6}{6\\sqrt{2}} = \\dfrac{1}{\\sqrt{2}}$',
      'Étape 4 : finis à la calculatrice, en degrés.', '$\\widehat{BAC} = 45°$')
  };
  G['1erespe_ch10_lecon1.html'] = {
    oui: ['Théorème (admis)', 'Dire que', 'en changeant de signe', 'Dresser le tableau de variations', '!Écrire des signes'],
    ex: ex('Étudier les variations de $f(x) = x^3 - 12x + 1$ sur $\\mathbb{R}$.',
      'Dis que $f$ est dérivable, puis dérive et factorise.', '$f$ est un polynôme : elle est dérivable sur $\\mathbb{R}$.\n$f\'(x) = 3x^2 - 12 = 3(x - 2)(x + 2)$',
      'Étudie le signe de $f\'(x)$.', 'Racines : −2 et 2. $a = 3 > 0$ : positif à l\'extérieur des racines, négatif entre les racines.',
      'Calcule les images avec $f$, et pas avec $f\'$.', '$f(-2) = -8 + 24 + 1 = 17$\n$f(2) = 8 - 24 + 1 = -15$',
      'Dresse le tableau.', '|x|−∞||−2||2||+∞|¦|f′(x)||+|0|−|0|+||¦|f(x)||↗|17|↘|−15|↗||')
  };
  G['1erespe_ch10_lecon2.html'] = {
    ex: ex('Avec 40 m de clôture, on fait un enclos rectangulaire. Quelles dimensions donnent la plus grande aire ?',
      'Étape 1 : choisis l\'inconnue, et dis entre quelles valeurs elle varie.', 'Soit $x$ la largeur, en mètres. $x$ est entre 0 et 20.',
      'Étape 2 : écris l\'aire. Le périmètre fixe permet d\'éliminer la longueur.', 'Largeur + longueur = 20, donc la longueur vaut $20 - x$.\n$A(x) = x(20 - x) = 20x - x^2$',
      'Étapes 3 et 4 : dérive, étudie le signe, lis le maximum.', '$A\'(x) = 20 - 2x$. Elle s\'annule en $x = 10$ : positive avant, négative après. Donc maximum en $x = 10$.',
      'Étape 5 : réponds par une phrase, avec l\'unité.', 'L\'aire est la plus grande pour un carré de 10 m de côté. Elle vaut 100 m².')
  };
  G['1erespe_ch11_lecon1.html'] = {
    oui: ['Une variable aléatoire', 'Donner la loi', 'Dire ce que compte', 'avec les probabilités', '!« Au plus'], nom: { 'avec les probabilités': 'L\'espérance' },
    ex: ex('On mise 2 €. On lance un dé équilibré. Avec un 6, on reçoit 10 €. Sinon, on ne reçoit rien.\nDéterminer la loi du gain $X$ (mise déduite), puis $E(X)$.',
      'Que mesure $X$ ? Liste ses valeurs possibles.', '$X$ est le gain en euros, mise déduite.\nValeurs : $10 - 2 = 8$ et $-2$.',
      'Calcule la probabilité de chaque valeur. Vérifie que la somme vaut 1.', '|$x_i$|−2|8||$P(X = x_i)$|$\\dfrac{5}{6}$|$\\dfrac{1}{6}$|',
      'Calcule l\'espérance.', '$E(X) = -2 \\times \\dfrac{5}{6} + 8 \\times \\dfrac{1}{6} = \\dfrac{-10 + 8}{6} = -\\dfrac{1}{3}$',
      'Interprète. Le jeu est-il équitable ?', 'En moyenne, le joueur perd environ 0,33 € par partie : le jeu n\'est pas équitable.')
  };
  G['1erespe_ch11_lecon2.html'] = {
    ex: ex('$X$ prend les valeurs 0, 2 et 6 avec les probabilités 0,5 ; 0,3 et 0,2.\nCalculer $V(X)$ et $\\sigma(X)$.',
      'Étape 1 : calcule $\\mu = E(X)$.', '$\\mu = 0 \\times 0{,}5 + 2 \\times 0{,}3 + 6 \\times 0{,}2 = 1{,}8$',
      'Étape 2 : fais le tableau des écarts, puis des carrés.', '|$x_i$|0|2|6||$x_i - \\mu$|−1,8|0,2|4,2||$(x_i - \\mu)^2$|3,24|0,04|17,64|',
      'Étapes 3 et 4 : multiplie par les probabilités, puis ajoute.', '$V(X) = 3{,}24 \\times 0{,}5 + 0{,}04 \\times 0{,}3 + 17{,}64 \\times 0{,}2$\n$V(X) = 1{,}62 + 0{,}012 + 3{,}528 = 5{,}16$',
      'Étape 5 : prends la racine carrée.', '$\\sigma(X) = \\sqrt{5{,}16} \\approx 2{,}27$')
  };
  G['1erespe_ch12_lecon1.html'] = {
    oui: ['Il existe une unique fonction', '\\exp(x)\\times\\exp(y)', 'Les règles, avec', 'e^a=\\mathrm e^b', 'Écrire chaque membre', '!e^{x+y}=\\mathrm e^x+'],
    ex: ex('Résoudre dans $\\mathbb{R}$ : $\\mathrm e^{2x + 1} \\times \\mathrm e^{x} = \\mathrm e^{10}$.',
      'Étape 1 : écris le membre de gauche avec une seule exponentielle.', '$\\mathrm e^{2x + 1 + x} = \\mathrm e^{3x + 1}$, donc $\\mathrm e^{3x + 1} = \\mathrm e^{10}$',
      'Étape 2 : égale les exposants.', '$3x + 1 = 10$',
      'Étape 3 : résous.', fl(['3x \\boxed{+1} = 10', '-1', '\\boxed{3}x = 9', '\\div 3', 'x = 3']) + '$S = \\{3\\}$',
      'Étape 4 : contrôle en remplaçant.', '$\\mathrm e^{7} \\times \\mathrm e^{3} = \\mathrm e^{10}$. C\'est bon.')
  };
  G['1erespe_ch12_lecon2.html'] = {
    ex: ex('Étudier les variations de $f(x) = (x - 2)\\,\\mathrm e^x$ sur $\\mathbb{R}$.',
      'Étape 1 : nomme $u$ et $v$, avec leurs dérivées.', '$u(x) = x - 2$ et $u\'(x) = 1$\n$v(x) = \\mathrm e^x$ et $v\'(x) = \\mathrm e^x$',
      'Étape 2 : applique $(uv)\' = u\'v + uv\'$.', '$f\'(x) = 1 \\times \\mathrm e^x + (x - 2)\\,\\mathrm e^x$',
      'Étape 3 : mets $\\mathrm e^x$ en facteur.', '$f\'(x) = (1 + x - 2)\\,\\mathrm e^x = (x - 1)\\,\\mathrm e^x$',
      'Étapes 4 et 5 : signe, tableau, extremum.', '$\\mathrm e^x > 0$ : $f\'(x)$ a le signe de $x - 1$.\n$f$ est décroissante sur $]-\\infty\\,;\\,1]$, puis croissante sur $[1\\,;\\,+\\infty[$.\nMinimum : $f(1) = -\\mathrm e$.')
  };
  G['1erespe_ch13_lecon1.html'] = {
    plus: [b('m', 'Trouver l\'équation d\'une droite avec un vecteur normal', '# Le vecteur normal $\\vec n(a\\,;\\,b)$ donne le début : $ax + by + c = 0$.\n# On remplace $x$ et $y$ par les coordonnées d\'un point de la droite, pour trouver $c$.', 'a pour vecteur normal')],
    ex: ex('1) Dans un triangle ABC, $AB = 5$, $AC = 8$ et $\\widehat{A} = 60°$. Calculer BC.\n2) Donner une équation de la droite $d$ passant par $A(2\\,;\\,1)$, de vecteur normal $\\vec n(3\\,;\\,-1)$.',
      '1) Écris la formule d\'Al-Kashi pour $BC^2$, puis remplace.', '$BC^2 = AB^2 + AC^2 - 2 \\times AB \\times AC \\times \\cos(\\widehat{A})$\n$BC^2 = 25 + 64 - 2 \\times 5 \\times 8 \\times 0{,}5$',
      'Calcule. N\'oublie pas la racine carrée.', '$BC^2 = 89 - 40 = 49$\n$BC = 7$',
      '2) Écris le début de l\'équation avec le vecteur normal.', '$3x - y + c = 0$',
      'Remplace par les coordonnées de A, et conclus.', '$3 \\times 2 - 1 + c = 0$, donc $c = -5$.\nÉquation de $d$ : $3x - y - 5 = 0$')
  };
  G['1erespe_ch13_lecon2.html'] = {
    oui: ['Le projeté orthogonal du point', 'Écrire la perpendiculaire', 'le cercle de centre', 'Regarder le nombre de droite', 'de diamètre', 'Le signe du centre'],
    nom: { 'Écrire la perpendiculaire': 'Trouver un projeté orthogonal' },
    ex: ex('Montrer que $x^2 + y^2 - 4x + 6y - 12 = 0$ est l\'équation d\'un cercle. Donner son centre et son rayon.',
      'Regroupe les $x$, puis les $y$.', '$x^2 - 4x + y^2 + 6y - 12 = 0$',
      'Complète les deux carrés.', '$x^2 - 4x = (x - 2)^2 - 4$\n$y^2 + 6y = (y + 3)^2 - 9$',
      'Remplace et isole les carrés.', '$(x - 2)^2 - 4 + (y + 3)^2 - 9 - 12 = 0$\n$(x - 2)^2 + (y + 3)^2 = 25$',
      'Le nombre de droite est positif. Lis le centre (attention au signe) et le rayon.', 'Cercle de centre $I(2\\,;\\,-3)$ et de rayon $\\sqrt{25} = 5$.')
  };
  G['1erespe_ch14_lecon1.html'] = {
    ex: ex('Une population de 200 oiseaux diminue de 10 % par an.\nÉcrire le modèle par étapes. Puis choisir la bonne valeur de $k$ pour $f(t) = 200\\,\\mathrm e^{kt}$ : $-0{,}1$ ; $-0{,}105$ ou $0{,}105$.',
      'Du pourcentage à $q$ : quel est le multiplicateur ?', '−10 % donne $q = 0{,}9$.\n$u_n = 200 \\times 0{,}9^n$',
      'Quel est le signe de $k$ ? Pourquoi ?', '$q < 1$, donc $k$ est négatif.',
      'Calcule $\\mathrm e^k$ pour les valeurs négatives, et compare à 0,9.', '$\\mathrm e^{-0{,}1} \\approx 0{,}905$ et $\\mathrm e^{-0{,}105} \\approx 0{,}900$',
      'Conclus.', '$k = -0{,}105$, donc $f(t) = 200\\,\\mathrm e^{-0{,}105t}$. Attention : $k$ n\'est pas le pourcentage.')
  };
  G['1erespe_ch14_lecon2.html'] = {
    ex: ex('On modélise un nombre de vues (en milliers) par $u_n = 50 \\times 1{,}3^n$, où $n$ est le nombre de jours.\nAu bout de 2 jours, on a mesuré 84 milliers de vues. Critiquer ce modèle.',
      'L\'hypothèse : que suppose-t-on constant ?', 'On suppose que les vues augmentent de **30 % chaque jour**. C\'est possible pendant quelques jours.',
      'Les données : calcule $u_2$ et compare.', '$u_2 = 50 \\times 1{,}3^2 = 84{,}5$. C\'est très proche de 84.',
      'Le long terme : quelle est la limite ? A-t-elle un sens ?', '$q = 1{,}3 > 1$ : la limite est $+\\infty$. Or le nombre de spectateurs est limité.',
      'La conclusion : jusqu\'où fait-on confiance au modèle ?', 'Le modèle est bon au début, pas sur une longue durée : son domaine de validité est de quelques jours.')
  };
  G['1erespe_ch15_lecon1.html'] = {
    oui: ['Durée', 'Estimer', 'Ce que chaque mot', 'Peut-on avoir', 'Je me teste', 'Cinq habitudes', 'chaque question', 's’entêter'],
    ex: ex('Applique les trois réflexes : résoudre $4(x - 3) = 10$.',
      'Estimer : $x$ est-il plus grand ou plus petit que 3 ?', '10 est positif, donc $x - 3$ est positif : $x$ est un peu plus grand que 3.',
      'Calculer au brouillon : une ligne par étape.', '$4x - 12 = 10$\n$4x = 22$\n$x = 5{,}5$',
      'Contrôler : remplace $x$ par la valeur trouvée.', '$4 \\times (5{,}5 - 3) = 4 \\times 2{,}5 = 10$. C\'est bon.')
  };

})();
