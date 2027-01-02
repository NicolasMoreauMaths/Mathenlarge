/* ═══════════════════════════════════════════════════════════════
   decoder/problemes.js — Mathenlarge : les problèmes de « Décoder un énoncé »

   Chaque problème : { id, niv, t (titre), img, aide (1 guidé, 2 moins guidé, 3 tout seul), calc (calculatrice permise), gen }
   gen() tire des nombres et renvoie :
     txt    : l'énoncé. {a} = une donnée de d ; {{…}} = une information inutile ; <<…>> = ce qu'on cherche
     d      : les données. v valeur, u unité, n ce qu'elle représente, t texte affiché dans l'énoncé (facultatif),
              q + r : donnée cachée, l'élève doit traduire ; plus : étiquettes ajoutées en même temps
     inu    : pourquoi l'information {{…}} ne sert pas (dans l'ordre)
     sch    : le schéma attendu (barres, frise, tableau, triangle, thales) ; '?' = ce qu'on cherche, '' = laissé vide
     outil  : pourquoi cet outil-là
     est    : bornes de bon sens [min, max] et leur explication, règle [0, max]
     r      : les résultats possibles : u, n
     voies  : les suites de calculs acceptées [opération, a, b, résultat] ; le dernier résultat s'appelle R
     lignes : rédaction guidée (Pythagore, Thalès, équation), avant les voies ; donne = l'étiquette obtenue
     pieges : [opération, a, b, explication]
     ph     : la phrase réponse, @ = le résultat ; faux = un morceau en trop
     h      : indices (lire, schema, estimer, calculer), jamais la réponse
     relatifs : 1 si des résultats négatifs sont normaux ; r.x.frac : ce résultat est une fraction [haut, bas]
   Tout est vérifié par decoder/tests/calculs.cjs.
   ═══════════════════════════════════════════════════════════════ */
(function (racine) {
  'use strict';
  var ri = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  var pick = function (a) { return a[ri(0, a.length - 1)]; };
  var arr = function (x, k) { k = Math.pow(10, k == null ? 6 : k); return Math.round((x + (x < 0 ? -1e-9 : 1e-9)) * k) / k; };
  function nb(x) { x = arr(x, 4); var s = String(Math.abs(x)).split('.'); return (x < 0 ? '\u2212' : '') + s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') + (s[1] ? ',' + s[1] : ''); }
  function eur(x) { x = arr(x, 2); return Math.abs(x % 1) < 1e-9 ? nb(x) : (x < 0 ? '\u2212' : '') + nb(Math.floor(Math.abs(x) + 1e-9)) + ',' + ('0' + Math.round((Math.abs(x) % 1) * 100)).slice(-2); }
  function txt(v, u) {
    if (u === '€') return eur(v) + '\u00a0€';
    if (u === 'heure' || u === 'durée') { v = Math.round(v); var h = Math.floor(v / 60), m = v % 60; return u === 'durée' && !h ? m + '\u00a0min' : h + '\u00a0h' + (m || u === 'heure' ? '\u00a0' + ('0' + m).slice(-2) : ''); }
    return nb(v) + (u ? '\u00a0' + (Math.abs(v) < 2 ? sing(u) : u) : '');
  }
  function sing(u) { return /^[a-zéèêô]{4,}s$/.test(u) && u !== 'fois' ? u.slice(0, -1) : u; }
  /* a ↔ A et b ↔ R sont proportionnels : unité, produit en croix, coefficient */
  function prop(a, A, b, R, p) { p = p || ''; return [[['÷', A, a, 'un' + p], ['×', 'un' + p, b, R]], [['×', A, b, 'pc' + p], ['÷', 'pc' + p, a, R]], [['÷', b, a, 'k' + p], ['×', A, 'k' + p, R]]]; }
  function suite(V, W) { var o = []; V.forEach(function (v) { W.forEach(function (w) { o.push(v.concat(w)); }); }); return o; }
  var PC = { n: 'le produit en croix', u: '' };

  /* ─── Rédactions des leçons ─── */
  /* Pythagore : triangle nommé T, angle droit en D ; ce qu'on cherche : s ('hyp' ou un côté) */
  function pyth(T, D, len, cherche, u, dec) {
    var a = T.replace(D, ''), tri = function (x) { return x.split('').sort().join(''); }, H = tri(a), c1 = tri(D + a[0]), c2 = tri(D + a[1]), cotes = [H, c1, c2].sort(), hyp = cherche === H;
    var connu = [H, c1, c2].filter(function (x) { return x !== cherche; });
    var v = {}; connu.forEach(function (x) { v[x] = len[x][1]; });
    var L = [
      { g: 'On a :', t: 'Le triangle ' + T + ' est rectangle en [0]. L\'hypoténuse est [1].', tr: [
        { o: T.split(''), r: D, e: 'L\'angle droit est là où tu as posé la petite équerre sur ton schéma.' },
        { o: cotes.map(function (x) { return '[' + x + ']'; }), r: '[' + H + ']', e: 'L\'hypoténuse est le côté en face de l\'angle droit : elle ne touche pas l\'angle droit.' }] },
      { t: connu[0] + ' = [0] et ' + connu[1] + ' = [1].', tr: connu.map(function (x) { return { p: len[x][0], e: 'Regarde ton schéma : quelle longueur as-tu écrite sur [' + x + '] ?' }; }) },
      { g: 'Or :', t: 'd\'après le théorème de Pythagore, [0]² = [1]² + [2]².', tr: [
        { o: cotes, r: H, e: 'Le carré tout seul, c\'est celui de l\'hypoténuse.' }, { o: cotes, r: c1, gr: 1, e: 'À droite, on met les deux côtés de l\'angle droit.' }, { o: cotes, r: c2, gr: 1, e: 'À droite, on met les deux côtés de l\'angle droit.' }] }
    ];
    var s, R;
    if (hyp) {
      s = arr(v[c1] * v[c1] + v[c2] * v[c2]); R = Math.sqrt(s);
      L.push({ t: H + '² = [0]² + [1]²', tr: [{ v: v[c1], gr: 2, e: 'Remplace chaque côté par sa longueur.' }, { v: v[c2], gr: 2, e: 'Remplace chaque côté par sa longueur.' }] });
      L.push({ t: H + '² = [0]', tr: [{ v: s, e: 'Calcule d\'abord les deux carrés, puis ajoute-les.', faux: [[arr((v[c1] + v[c2]) * (v[c1] + v[c2])), 'Tu as ajouté avant de mettre au carré. Les carrés se calculent d\'abord.'], [arr(2 * (v[c1] + v[c2])), 'Mettre au carré, c\'est multiplier un nombre par lui-même, pas par 2.']] }] });
    } else {
      var au = connu[1];
      s = arr(v[H] * v[H] - v[au] * v[au]); R = Math.sqrt(s);
      L.push({ t: '[0]² = ' + cherche + '² + [1]²', tr: [{ v: v[H], e: 'À gauche, c\'est la longueur de l\'hypoténuse.' }, { v: v[au], e: 'Ici, c\'est la longueur de l\'autre côté de l\'angle droit.' }] });
      L.push({ t: cherche + '² = [0] − [1]', tr: [{ v: arr(v[H] * v[H]), e: 'Pour isoler ' + cherche + '², on part du carré de l\'hypoténuse.' }, { v: arr(v[au] * v[au]), e: 'On enlève le carré de l\'autre côté.' }] });
      L.push({ t: cherche + '² = [0]', tr: [{ v: s, e: 'Refais la soustraction.', faux: [[arr(v[H] * v[H] + v[au] * v[au]), 'Tu as ajouté. Ici on cherche un côté de l\'angle droit : on soustrait.']] }] });
    }
    var ex = Math.abs(R - arr(R, dec)) < 1e-7;
    L.push({ t: cherche + ' ' + (ex ? '=' : '≈') + ' √[0] ' + (ex ? '=' : '≈') + ' [1] ' + u, racine: 1, tr: [{ v: s, e: 'C\'est le nombre que tu viens de trouver.' }, { v: arr(R, dec), tol: 0.5 * Math.pow(10, -dec) + 1e-9, e: 'Prends la racine carrée avec la calculatrice' + (ex ? '.' : ', puis arrondis ' + ['à l\'unité', 'au dixième', 'au centième'][dec] + '.'), faux: [[arr(s / 2), 'Tu as divisé par 2. La racine carrée, c\'est le nombre dont le carré vaut ' + nb(s) + '.']] }] });
    if (!ex) L[L.length - 1].t = cherche + ' = √[0] ≈ [1] ' + u;
    return { L: L, v: arr(R, dec), ex: ex };
  }
  /* Thalès : S sommet commun, grand SMN, petit SPQ avec (PQ) parallèle à (MN), P sur (SM), Q sur (SN) */
  function thales(S, M, N, P, Q, len, cherche, u, dec) {
    var PQ = len[Q + P] ? Q + P : P + Q, q = [[S + M, S + P], [S + N, S + Q], [M + N, PQ]], noms = [].concat.apply([], q), conn = q.filter(function (x) { return len[x[0]] && len[x[1]]; })[0], inc = q.filter(function (x) { return x.indexOf(cherche) >= 0; })[0];
    var grand = inc[0] === cherche, autre = grand ? inc[1] : inc[0], g = len[conn[0]], p = len[conn[1]], a = len[autre];
    var R = grand ? a[1] * g[1] / p[1] : a[1] * p[1] / g[1], ch = function (x) { return { o: noms, r: x, e: '' }; };
    return { v: arr(R, dec), L: [
      { g: 'On a :', t: 'Les points ' + S + ', ' + P + ', ' + M + ' sont alignés, les points ' + S + ', ' + Q + ', ' + N + ' aussi, et les droites ([0]) et ([1]) sont parallèles.', tr: [{ o: [M + N, PQ, S + M, S + N], r: M + N, gr: 1, e: 'Cherche les deux droites qui ne se croisent jamais : une par triangle.' }, { o: [M + N, PQ, S + M, S + N], r: PQ, gr: 1, e: 'Cherche les deux droites qui ne se croisent jamais : une par triangle.' }] },
      { g: 'Or :', t: 'd\'après le théorème de Thalès,', quot: 3, tr: [ch(q[0][0]), ch(q[0][1]), ch(q[1][0]), ch(q[1][1]), ch(q[2][0]), ch(q[2][1])],
        verif: function (V) {
          var vus = {};
          for (var i = 0; i < 3; i++) {
            var h = V[2 * i], b = V[2 * i + 1], k = q.filter(function (x) { return x[0] === h && x[1] === b; })[0];
            if (!k) return q.some(function (x) { return x[1] === h; }) ? 'En haut, mets les côtés du grand triangle (en rouge). En bas, ceux du petit (en vert).' : 'Dans un même quotient, les deux côtés doivent se correspondre : ' + h + ' et ' + b + ' ne sont pas à la même place dans leurs triangles.';
            if (vus[h]) return 'Tu as écrit deux fois le même quotient.'; vus[h] = 1;
          } return true; } },
      { t: 'On remplace par les longueurs connues :', quot2: grand ? [null, null, cherche, null] : [null, null, null, cherche], tr: grand ? [{ v: g[1], e: 'En haut à gauche : ' + conn[0] + '.' }, { v: p[1], e: 'En bas à gauche : ' + conn[1] + '.' }, { v: a[1], e: 'En bas à droite : ' + autre + '.' }] : [{ v: g[1], e: 'En haut à gauche : ' + conn[0] + '.' }, { v: p[1], e: 'En bas à gauche : ' + conn[1] + '.' }, { v: a[1], e: 'En haut à droite : ' + autre + '.' }], noms: grand ? [conn[0], conn[1], cherche, autre] : [conn[0], conn[1], autre, cherche] },
      { t: cherche + ' = [0] × [1] ÷ [2]', tr: [{ v: a[1], gr: 1, e: 'Produit en croix : on multiplie les deux nombres en diagonale.' }, { v: grand ? g[1] : p[1], gr: 1, e: 'Produit en croix : on multiplie les deux nombres en diagonale.' }, { v: grand ? p[1] : g[1], e: 'On divise par le nombre qui est en face de ce qu\'on cherche.' }] },
      { t: cherche + ' = [0] ' + u, tr: [{ v: arr(R, dec), tol: 0.5 * Math.pow(10, -dec) + 1e-9, e: 'Refais le calcul à la calculatrice.' }] }] };
  }
  /* Équation ax + b = c ou ax + b = cx + d, méthode des flèches. etapes : [terme entouré, mauvais termes, opération, mauvaises opérations, équation suivante « gauche », valeur] */
  function equation(soit, prep, eq, etapes) {
    return [{ t: 'Soit x [0].', tr: [soit] }].concat(prep, [{ t: 'On résout :', eq: eq, seul: 1, tr: [] }], [].concat.apply([], etapes.map(function (s, i) {
      return [{ fl: s.eq, t: (i ? 'Ensuite, j\'entoure' : 'J\'entoure') + ' [0], puis je fais [1] dans les deux membres.', tr: [{ o: s.o, r: s.ent, e: s.ee }, { o: s.ops, r: s.op, e: s.eo }] }, { t: s.apres + ' = [0]', tr: [{ v: s.v, e: 'Fais la même opération dans le membre de droite.' }] }];
    })));
  }

  var P = [];
  function pb(id, niv, t, img, aide, calc, gen) { P.push({ id: id, niv: niv, t: t, img: img, aide: aide, calc: calc, gen: gen }); }

  /* ═══════════════════════════ 6e ═══════════════════════════ */
  pb('6-cine', '6e', 'La séance de cinéma', 'filmstrip_projector_8mm', 1, false, function () {
    var a = 20, b = pick([5.5, 6.5, 7.5]), c = pick([3.2, 4.2, 4.8, 5.4]);
    return { txt: 'Lina part au cinéma avec {a}. Elle achète une place à {b} et un pop-corn à {c}. <<Combien d\'argent lui reste-t-il ?>>',
      d: { a: { v: a, u: '€', n: 'l\'argent de Lina au départ' }, b: { v: b, u: '€', n: 'le prix de la place' }, c: { v: c, u: '€', n: 'le prix du pop-corn' } },
      sch: { type: 'barres', rows: [{ nom: 'L\'argent de Lina', parts: ['b', 'c', '?'], total: 'a' }] }, outil: 'on partage une somme d\'argent en plusieurs morceaux',
      est: [0, a, 'Elle a dépensé de l\'argent : il doit lui en rester un peu.', 'Il ne peut pas lui rester plus que ce qu\'elle avait au départ.', [0, 30]],
      r: { s: { u: '€', n: 'ce que Lina dépense' }, m: { u: '€', n: 'ce qu\'il reste après la place' }, m2: { u: '€', n: 'ce qu\'il reste après le pop-corn' }, R: { u: '€', n: 'ce qu\'il reste à Lina' } },
      voies: [[['+', 'b', 'c', 's'], ['−', 'a', 's', 'R']], [['−', 'a', 'b', 'm'], ['−', 'm', 'c', 'R']], [['−', 'a', 'c', 'm2'], ['−', 'm2', 'b', 'R']]],
      pieges: [['+', 'a', 'b', 'Tu ajoutes l\'argent de Lina et ce qu\'elle dépense. Quand on dépense, la somme diminue.'], ['+', 'a', 'c', 'Tu ajoutes l\'argent de Lina et ce qu\'elle dépense. Quand on dépense, la somme diminue.'], ['−', 'b', 'c', 'C\'est la différence entre les deux prix. Lina paie les deux.']],
      ph: ['Il reste', '@', 'à Lina.'], faux: 'à payer.', h: { lire: 'La question est souvent la dernière phrase. Ensuite, cherche tous les prix.', schema: 'La barre entière, c\'est tout l\'argent de Lina. Dans quoi part-il ?', estimer: 'Arrondis chaque prix à l\'euro.', calculer: 'Regarde ta barre : que faut-il connaitre avant de trouver le morceau « ? » ?' } };
  });
  pb('6-bus', '6e', 'Les places du spectacle', 'schoolchair_01', 1, false, function () {
    var p = pick([80, 90, 100, 120]), a = ri(2, 3) * 10 + ri(3, 8), b = ri(2, 3) * 10 + ri(4, 7);
    return { txt: 'Le collège organise un spectacle à {{18 h 30}}. La salle compte {p} places. Les élèves de 6e A ont réservé {a} places et ceux de 6e B, {b} places. <<Combien de places sont encore libres ?>>',
      d: { p: { v: p, u: 'places', t: nb(p), n: 'les places de la salle' }, a: { v: a, u: 'places', t: nb(a), n: 'les places de la 6e A' }, b: { v: b, u: 'places', t: nb(b), n: 'les places de la 6e B' } }, inu: ['L\'heure du spectacle ne change rien au nombre de places.'],
      sch: { type: 'barres', rows: [{ nom: 'La salle', parts: ['a', 'b', '?'], total: 'p' }] }, outil: 'on partage les places de la salle en plusieurs groupes',
      est: [0, p, 'Il reste forcément au moins 0 place.', 'Il ne peut pas rester plus de places que dans la salle entière.', [0, 150]],
      r: { s: { u: 'places', n: 'les places réservées' }, m: { u: 'places', n: 'ce qu\'il reste après la 6e A' }, m2: { u: 'places', n: 'ce qu\'il reste après la 6e B' }, R: { u: 'places', n: 'les places libres' } },
      voies: [[['+', 'a', 'b', 's'], ['−', 'p', 's', 'R']], [['−', 'p', 'a', 'm'], ['−', 'm', 'b', 'R']], [['−', 'p', 'b', 'm2'], ['−', 'm2', 'a', 'R']]],
      pieges: [['+', 'p', 'a', 'Tu ajoutes des places réservées aux places de la salle. Elles en font déjà partie.'], ['+', 'p', 'b', 'Tu ajoutes des places réservées aux places de la salle. Elles en font déjà partie.']],
      ph: ['Il reste', '@', 'libres dans la salle.'], faux: 'déjà réservées.', h: { lire: 'Il y a quatre nombres. Lesquels parlent de places ?', schema: 'La barre entière, c\'est toute la salle.', estimer: 'Arrondis chaque nombre à la dizaine.', calculer: 'Combien de places sont prises, en tout ?' } };
  });
  pb('6-cadeau', '6e', 'Le cadeau d\'anniversaire', 'gamepad', 1, false, function () {
    var part = ri(8, 14), n = 4, tot = part * n, b = pick([2, 3, 4]), a = tot - b;
    return { txt: 'Pour l\'anniversaire de Malo, {n} amis achètent ensemble une manette à {a} et une carte à {b}. Ils partagent la dépense en parts égales. <<Combien chaque ami doit-il payer ?>>',
      d: { n: { v: n, u: 'amis', t: 'quatre', n: 'le nombre d\'amis' }, a: { v: a, u: '€', n: 'le prix de la manette' }, b: { v: b, u: '€', n: 'le prix de la carte' } },
      sch: { type: 'barres', rows: [{ nom: 'Les achats', parts: ['a', 'b'], total: '' }, { nom: 'Les amis', parts: ['?', '?', '?', '?'], total: '' }] }, outil: 'on réunit deux prix, puis on partage en parts égales',
      est: [1, a, 'Chaque ami paie forcément quelque chose.', 'Un ami ne paie qu\'une part : moins que le prix de la manette.', [0, 80]],
      r: { s: { u: '€', n: 'le prix total du cadeau' }, x: { u: '€', n: 'la part de chacun pour la manette' }, y: { u: '€', n: 'la part de chacun pour la carte' }, R: { u: '€', n: 'ce que paie chaque ami' } },
      voies: [[['+', 'a', 'b', 's'], ['÷', 's', 'n', 'R']], [['÷', 'a', 'n', 'x'], ['÷', 'b', 'n', 'y'], ['+', 'x', 'y', 'R']]],
      pieges: [['−', 'a', 'b', 'La carte s\'ajoute au cadeau, elle ne fait pas baisser son prix.'], ['×', 'a', 'n', 'Tu multiplies : chaque ami paierait alors une manette entière.']],
      ph: ['Chaque ami doit payer', '@', 'pour le cadeau.'], faux: 'en tout.', h: { lire: 'Une donnée peut être écrite en lettres.', schema: 'Première barre : les achats. Deuxième barre : une part pour chaque ami.', estimer: 'Le total est proche de quelle dizaine ? Partage cette dizaine.', calculer: 'Avant de partager, que faut-il connaitre ?' } };
  });
  pb('6-lecture', '6e', 'Le roman de la semaine', 'book_encyclopedia_set_01', 1, false, function () {
    var p = pick([12, 15, 18, 20, 25]), l = 7 * p + ri(3, 9) * 5;
    return { txt: 'Aya a emprunté un roman de {l} pages au CDI. Elle lit {p} pages chaque soir pendant {s}. <<Combien de pages lui reste-t-il à lire ?>>',
      d: { l: { v: l, u: 'pages', t: nb(l), n: 'les pages du roman' }, p: { v: p, u: 'pages', t: nb(p), n: 'les pages lues chaque soir' }, s: { v: 7, u: 'soirs', t: 'une semaine', q: 'Une semaine, cela fait combien de soirs ?', r: 7, n: 'le nombre de soirs' } },
      sch: { type: 'barres', rows: [{ nom: 'Le roman', parts: ['p', 'p', 'p', 'p', 'p', 'p', 'p', '?'], total: 'l' }] }, outil: 'le roman est découpé en soirées de lecture',
      est: [0, l, 'Le roman n\'est pas forcément fini.', 'Il ne peut pas rester plus de pages que dans le roman entier.', [0, 300]],
      r: { m: { u: 'pages', n: 'les pages lues en une semaine' }, R: { u: 'pages', n: 'les pages qui restent' } },
      voies: [[['×', 'p', 's', 'm'], ['−', 'l', 'm', 'R']]],
      pieges: [['−', 'l', 'p', 'Tu enlèves une seule soirée de lecture. Combien de soirs Aya a-t-elle lu ?'], ['−', 'l', 's', 'Tu enlèves des soirs à des pages. Il faut d\'abord savoir combien de pages Aya a lues.'], ['+', 'p', 's', 'Tu ajoutes des pages et des soirs. Ce sont ' + p + ' pages à chaque soir.']],
      ph: ['Il reste', '@', 'à lire à Aya.'], faux: 'déjà lues par Aya.', h: { lire: 'Un nombre se cache derrière des mots : une durée, par exemple.', schema: 'Un morceau pour chaque soir, puis le morceau qui reste.', estimer: 'Combien de pages, à peu près, en une semaine ?', calculer: 'Combien de pages a-t-elle lues en tout ?' } };
  });
  pb('6-trajet', '6e', 'Venir au collège', 'rubber_boots', 2, false, function () {
    var F = pick([['deux cinquièmes', 2, 5], ['trois quarts', 3, 4], ['trois cinquièmes', 3, 5], ['deux tiers', 2, 3]]), k = ri(5, 9), N = F[2] * k, a = F[1], b = F[2];
    var parts = []; for (var i = 0; i < b; i++) parts.push('');
    return { txt: 'Dans un groupe de {N} élèves de 6e, {f} viennent au collège à pied. Les autres prennent le bus. <<Combien d\'élèves prennent le bus ?>>',
      d: { N: { v: N, u: 'élèves', t: nb(N), n: 'les élèves du groupe' }, f: { v: a / b, u: '', t: F[0], frac: [a, b], n: 'la part des élèves qui viennent à pied' } },
      sch: { type: 'barres', rows: [{ nom: 'Le groupe', parts: parts, total: 'N', prendre: a, sous: 'f', reste: '?' }] }, outil: 'le groupe est partagé en parts égales',
      est: [0, N, 'Certains élèves prennent le bus.', 'Les élèves du bus font partie du groupe : ils ne peuvent pas être plus nombreux.', [0, 60]],
      r: { un: { u: 'élèves', n: 'une part du groupe' }, p: { u: 'élèves', n: 'les élèves qui viennent à pied' }, q: { u: '', n: 'le nombre de parts du bus' }, m: { u: '', n: 'une étape du calcul' }, R: { u: 'élèves', n: 'les élèves qui prennent le bus' } },
      voies: [[['÷', 'N', b, 'un'], ['×', 'un', a, 'p'], ['−', 'N', 'p', 'R']], [['×', 'N', a, 'm'], ['÷', 'm', b, 'p'], ['−', 'N', 'p', 'R']], b - a > 1 ? [['÷', 'N', b, 'un'], ['−', b, a, 'q'], ['×', 'un', 'q', 'R']] : [['÷', 'N', b, 'R']]],
      pieges: [['÷', 'N', a, 'Tu partages le groupe en ' + a + '. Le nombre du bas de la fraction dit en combien de parts on coupe.'], ['−', 'N', a, 'Tu enlèves ' + a + ' élèves. Or ce sont ' + a + ' parts, pas ' + a + ' élèves.']],
      ph: ['Il y a', '@', 'qui prennent le bus.'], faux: 'qui viennent à pied.', h: { lire: 'Une fraction peut être écrite en lettres.', schema: 'Coupe la barre en autant de parts que l\'indique la fraction, puis colorie celles qui viennent à pied.', estimer: 'Les marcheurs, est-ce plus ou moins de la moitié du groupe ?', calculer: 'Combien d\'élèves y a-t-il dans une seule part ?' } };
  });
  pb('6-recette', '6e', 'Un gâteau pour la classe', 'carrot_cake', 2, false, function () {
    var n = 4, un = pick([40, 50, 60, 70]), A = n * un, m = pick([6, 10, 12, 14]), o = pick([2, 3]);
    return { txt: 'Pour un gâteau de {n} personnes, il faut {A} de farine et {{' + o + ' œufs}}. Zoé veut faire la même recette pour {m} personnes. <<Quelle masse de farine doit-elle prévoir ?>>',
      d: { n: { v: n, u: 'personnes', t: nb(n), n: 'les personnes de la recette' }, A: { v: A, u: 'g', n: 'la farine de la recette' }, m: { v: m, u: 'personnes', t: nb(m), n: 'les personnes à servir' } }, inu: ['On cherche seulement la farine. Les œufs serviraient à une autre question.'],
      sch: { type: 'tableau', l: ['Nombre de personnes', 'Masse de farine (en g)'], leurre: ['Nombre d\'œufs'], cols: [['n', 'A'], ['m', '?']] }, outil: 'la farine est proportionnelle au nombre de personnes',
      est: [A, A * 6, 'Il y a plus de monde : il faut plus de farine que dans la recette.', 'C\'est beaucoup trop : compare le nombre de personnes à celui de la recette.', [0, 1500]],
      r: { un: { u: 'g', n: 'la farine pour 1 personne' }, pc: PC, k: { u: '', n: 'le nombre par lequel on multiplie la recette' }, d: { u: 'g', n: 'la farine pour 2 personnes' }, k2: { u: '', n: 'le nombre de groupes de 2' }, R: { u: 'g', n: 'la farine pour ' + m + ' personnes' } },
      voies: prop('n', 'A', 'm', 'R').concat([[['÷', 'A', 2, 'd'], ['÷', 'm', 2, 'k2'], ['×', 'd', 'k2', 'R']]]),
      pieges: [['+', 'A', 'm', 'Tu ajoutes des grammes et des personnes.'], ['−', 'm', 'n', 'Il y a ' + (m - n) + ' personnes de plus, mais ajouter ' + (m - n) + ' g de farine ne suffit pas : chaque personne a sa part.'], ['×', 'A', 'n', 'La recette donne déjà la farine pour ' + n + ' personnes.']],
      ph: ['Zoé doit prévoir', '@', 'de farine.'], faux: 'd\'œufs.', h: { lire: 'Tout ne sert pas : la question parle d\'un seul ingrédient.', schema: 'Une ligne pour les personnes, une ligne pour la farine. Chaque colonne est un gâteau.', estimer: 'Le double de personnes demanderait le double de farine. Et ici ?', calculer: 'Combien de farine pour une seule personne ?' } };
  });
  pb('6-ruban', '6e', 'Le ruban de l\'atelier', 'measuring_tape_01', 2, false, function () {
    var m = pick([2, 3]), n = pick([3, 4]), l = m === 2 ? pick([35, 40, 45]) : pick([45, 55, 60, 65]);
    var ps = []; for (var i = 0; i < n; i++) ps.push('c'); ps.push('?');
    return { txt: 'Sacha a un ruban de {t}. Il en coupe {n} morceaux de {c} pour décorer des cadres. <<Quelle longueur de ruban lui reste-t-il ?>>',
      d: { t: { v: m, u: 'm', n: 'la longueur du ruban' }, n: { v: n, u: 'morceaux', t: { 3: 'trois', 4: 'quatre' }[n], n: 'le nombre de morceaux' }, c: { v: l, u: 'cm', n: 'la longueur d\'un morceau' } },
      sch: { type: 'barres', rows: [{ nom: 'Le ruban', parts: ps, total: 't' }] }, outil: 'le ruban est coupé en morceaux',
      est: [1, m * 100, 'Il reste un bout de ruban.', 'Il ne peut pas rester plus que le ruban entier.', [0, 400]],
      r: { t2: { u: 'cm', n: 'la longueur du ruban en cm' }, s: { u: 'cm', n: 'ce que Sacha a coupé' }, R: { u: 'cm', n: 'ce qu\'il reste de ruban' } }, uest: 'cm',
      voies: [[['→', 't', 'cm', 't2'], ['×', 'n', 'c', 's'], ['−', 't2', 's', 'R']]],
      pieges: [['−', 't2', 'c', 'Tu enlèves un seul morceau. Combien Sacha en a-t-il coupé ?']],
      ph: ['Il reste', '@', 'de ruban à Sacha.'], faux: 'de ruban coupé.', h: { lire: 'Regarde bien les unités quand tu surlignes.', schema: 'La barre entière, c\'est le ruban avant de couper.', estimer: 'Pense en centimètres.', calculer: 'Les longueurs doivent être dans la même unité. Combien de ruban a été coupé en tout ?' } };
  });
  pb('6-cahiers', '6e', 'Le bon prix des cahiers', 'binder_notebook', 2, false, function () {
    var lot = pick([5.5, 6, 6.5, 7]), u = arr(lot / 3 + pick([0.3, 0.4, 0.5]), 1);
    return { txt: 'Tom a besoin de {n} cahiers. Au supermarché, ils sont vendus par lots de {k}, à {l} le lot. À la papeterie, un cahier coûte {u}. <<Combien Tom économise-t-il s\'il choisit le magasin le moins cher ?>>',
      d: { n: { v: 6, u: 'cahiers', t: '6', n: 'les cahiers à acheter' }, k: { v: 3, u: 'cahiers', t: '3', n: 'les cahiers d\'un lot' }, l: { v: lot, u: '€', n: 'le prix d\'un lot' }, u: { v: u, u: '€', n: 'le prix d\'un cahier à la papeterie' } },
      sch: { type: 'barres', rows: [{ nom: 'Papeterie', parts: ['u', 'u', 'u', 'u', 'u', 'u'], total: '' }, { nom: 'Supermarché', parts: ['l', 'l', '?'], total: '' }] }, outil: 'on compare deux dépenses, l\'une sous l\'autre',
      est: [0, lot * 2, 'Un des deux magasins est moins cher : l\'économie n\'est pas nulle.', 'L\'économie est plus petite que le prix lui-même.', [0, 20]],
      r: { q: { u: 'lots', n: 'le nombre de lots' }, s: { u: '€', n: 'le prix au supermarché' }, p: { u: '€', n: 'le prix à la papeterie' }, w: { u: '€', n: 'le prix de 3 cahiers à la papeterie' }, e: { u: '€', n: 'l\'économie sur 3 cahiers' }, R: { u: '€', n: 'l\'économie de Tom' } },
      voies: [[['÷', 'n', 'k', 'q'], ['×', 'q', 'l', 's'], ['×', 'n', 'u', 'p'], ['−', 'p', 's', 'R']], [['×', 'k', 'u', 'w'], ['−', 'w', 'l', 'e'], ['×', 'e', 2, 'R']]],
      pieges: [['×', 'n', 'l', 'Tu paies ' + eur(lot) + ' € pour chaque cahier. C\'est le prix d\'un lot de 3 cahiers.'], ['−', 'l', 'u', 'Tu compares 3 cahiers d\'un côté et 1 seul de l\'autre.'], ['×', 'k', 'l', 'Tom ne prend pas 3 lots. Combien de lots pour 6 cahiers ?']],
      ph: ['Tom économise', '@', 'au supermarché.'], faux: 'à la papeterie.', h: { lire: 'Il y a quatre nombres utiles.', schema: 'Une barre par magasin, pour le même nombre de cahiers. Le « ? » comble la différence.', estimer: 'Combien paie-t-il à peu près dans chaque magasin ?', calculer: 'Calcule la dépense dans chaque magasin, pour les 6 cahiers.' } };
  });
  pb('6-train', '6e', 'L\'heure d\'arrivée', 'alarm_clock_01', 2, false, function () {
    var h = ri(7, 9) * 60 + pick([25, 35, 40, 50]), t = 60 + pick([35, 40, 45, 50]), b = pick([15, 20, 25]), pr = pick([24, 32, 38]);
    return { txt: 'La classe de Noé part en sortie. Le train quitte la gare à {h} et le trajet dure {t}. Le billet de groupe coûte {{' + pr + ' €}}. Il faut ensuite marcher {b} jusqu\'au musée. <<À quelle heure la classe arrive-t-elle au musée ?>>',
      d: { h: { v: h, u: 'heure', n: 'l\'heure de départ' }, t: { v: t, u: 'durée', n: 'la durée du train' }, b: { v: b, u: 'durée', n: 'la durée de la marche' } }, inu: ['Le prix du billet ne change pas l\'heure d\'arrivée.'],
      sch: { type: 'frise', rows: [{ nom: 'La matinée', points: ['h', '', '?'], inter: ['t', 'b'] }] }, outil: 'les évènements se suivent dans le temps',
      est: [h + 30, h + 300, 'Le train et la marche prennent du temps : l\'arrivée est bien après le départ.', 'C\'est trop tard : le trajet dure moins de 3 heures en tout.', [420, 900]],
      r: { m: { u: 'heure', n: 'l\'heure d\'arrivée du train' }, s: { u: 'durée', n: 'la durée totale' }, m2: { u: 'heure', n: 'une heure intermédiaire' }, R: { u: 'heure', n: 'l\'heure d\'arrivée au musée' } },
      voies: [[['+', 'h', 't', 'm'], ['+', 'm', 'b', 'R']], [['+', 't', 'b', 's'], ['+', 'h', 's', 'R']], [['+', 'h', 'b', 'm2'], ['+', 'm2', 't', 'R']]],
      pieges: [['−', 'h', 't', 'Tu remontes le temps. L\'arrivée est après le départ.'], ['−', 't', 'b', 'La marche s\'ajoute au trajet en train.']],
      ph: ['La classe arrive au musée à', '@', '.'], faux: 'et 38 €.', h: { lire: 'Cherche une heure et des durées.', schema: 'Sur la frise, les heures vont sur les points, les durées vont entre deux points.', estimer: 'Le trajet dure presque deux heures.', calculer: '60 minutes font 1 heure : va d\'abord jusqu\'à l\'heure ronde.' } };
  });
  pb('6-potager', '6e', 'La clôture du potager', 'watering_can_metal_01', 3, false, function () {
    var L = pick([7.5, 8.5, 9.5, 6.5]), l = pick([4, 5, 6]), p = pick([1, 2]);
    return { txt: 'Le club jardin entoure son potager d\'un grillage. Le potager est un rectangle de {L} de long et {l} de large. On laisse une ouverture de {p} pour entrer. Le grillage mesure {{80 cm}} de haut. <<Quelle longueur de grillage faut-il acheter ?>>',
      d: { L: { v: L, u: 'm', n: 'la longueur du potager' }, l: { v: l, u: 'm', n: 'la largeur du potager' }, p: { v: p, u: 'm', n: 'la largeur de l\'ouverture' } }, inu: ['La hauteur du grillage ne change pas la longueur à acheter.'],
      sch: { type: 'barres', rows: [{ nom: 'Le tour du potager', parts: ['L', 'l', 'L', 'l'], total: '' }, { nom: 'Le grillage', parts: ['?', 'p'], total: '' }] }, outil: 'on met les quatre côtés bout à bout',
      est: [L, 4 * L, 'Le grillage fait presque tout le tour : il est plus long qu\'un seul côté.', 'C\'est plus que quatre grands côtés.', [0, 60]],
      r: { a: { u: 'm', n: 'une longueur et une largeur' }, b: { u: 'm', n: 'le périmètre du potager' }, c: { u: 'm', n: 'les deux longueurs' }, e: { u: 'm', n: 'les deux largeurs' }, f: { u: 'm', n: 'trois côtés' }, R: { u: 'm', n: 'la longueur de grillage' } },
      voies: [[['+', 'L', 'l', 'a'], ['×', 'a', 2, 'b'], ['−', 'b', 'p', 'R']], [['×', 'L', 2, 'c'], ['×', 'l', 2, 'e'], ['+', 'c', 'e', 'b'], ['−', 'b', 'p', 'R']], [['+', 'L', 'l', 'a'], ['+', 'a', 'a', 'b'], ['−', 'b', 'p', 'R']], [['+', 'L', 'l', 'a'], ['+', 'a', 'L', 'f'], ['+', 'f', 'l', 'b'], ['−', 'b', 'p', 'R']]],
      pieges: [['×', 'L', 'l', 'Longueur × largeur, c\'est l\'aire : la surface à cultiver. Le grillage fait le tour.'], ['+', 'b', 'p', 'L\'ouverture n\'a pas de grillage : elle se retire.']],
      finaux: [[2 * (L + l), 'As-tu pensé à l\'ouverture ?'], [L + l - p, 'Un rectangle a quatre côtés, tu en as compté deux.'], [2 * (L + l) + p, 'L\'ouverture n\'a pas de grillage : elle se retire.']],
      ph: ['Il faut acheter', '@', 'de grillage.'], h: { lire: 'Une des mesures ne sert pas.', schema: 'Imagine que tu marches le long du grillage.', estimer: 'Arrondis la longueur au mètre.', calculer: 'Le grillage fait le tour, sauf à un endroit.' } };
  });
  pb('6-minibus', '6e', 'Les minibus du tournoi', 'vintage_binocular', 3, false, function () {
    var p = pick([8, 9]), a, b, n; do { a = ri(48, 74); b = ri(4, 7); n = a + b; } while (n % p < 1 || n % p > p - 2);
    return { eucl: 1, txt: 'Pour un tournoi, {a} élèves et {b} accompagnateurs partent en minibus. Chaque minibus peut transporter {p} passagers. <<Combien de minibus faut-il réserver ?>>',
      d: { a: { v: a, u: 'personnes', t: nb(a), n: 'les élèves' }, b: { v: b, u: 'personnes', t: nb(b), n: 'les accompagnateurs' }, p: { v: p, u: 'personnes', t: nb(p), n: 'les places d\'un minibus' } },
      sch: { type: 'barres', rows: [{ nom: 'Les personnes', parts: ['a', 'b'], total: '' }] }, outil: 'on réunit deux groupes de personnes',
      est: [2, 30, 'Un seul minibus ne suffit pas.', 'Avec autant de minibus, ils seraient presque vides.', [0, 40]],
      r: { n: { u: 'personnes', n: 'les personnes à transporter' }, q: { u: 'minibus', n: 'les minibus pleins' }, R: { u: 'minibus', n: 'les minibus à réserver' } },
      voies: [[['+', 'a', 'b', 'n'], ['÷r', 'n', 'p', 'q'], ['+', 'q', 1, 'R']]],
      pieges: [], finaux: [[Math.floor(n / p), 'Ces minibus sont pleins, mais il reste des personnes sur le trottoir. Comment font-elles ?'], [Math.floor(a / p), 'As-tu pensé aux accompagnateurs ?']],
      ph: ['Il faut réserver', '@', '.'], h: { lire: 'Qui monte dans les minibus ?', schema: 'Combien de personnes en tout ?', estimer: 'Arrondis le nombre de personnes à la dizaine.', calculer: 'Utilise la division avec reste, puis demande-toi ce que devient le reste.' } };
  });
  pb('6-vente', '6e', 'La vente de gâteaux', 'strawberry_chocolate_cake', 3, true, function () {
    var a = pick([24, 32, 36, 44]), pa = 1.5, b = pick([18, 22, 26, 30]), pb_ = 2, f = pick([25.4, 28.6, 31.5, 34.2]);
    return { txt: 'Pour financer un voyage, la classe vend {a} parts de gâteau à {pa} la part et {b} jus de fruits à {pb} le verre. Les ingrédients ont coûté {f}. La vente a duré {{2 heures}}. <<Combien d\'argent la classe a-t-elle gagné, une fois les ingrédients payés ?>>',
      d: { a: { v: a, u: 'parts', t: nb(a), n: 'les parts vendues' }, pa: { v: pa, u: '€', n: 'le prix d\'une part' }, b: { v: b, u: 'verres', t: nb(b), n: 'les jus vendus' }, pb: { v: pb_, u: '€', n: 'le prix d\'un jus' }, f: { v: f, u: '€', n: 'le coût des ingrédients' } }, inu: ['La durée de la vente ne change pas l\'argent gagné.'],
      sch: { type: 'barres', rows: [{ nom: 'L\'argent reçu (gâteaux, jus)', parts: ['', ''], total: '' }, { nom: 'Ce qu\'il devient', parts: ['f', '?'], total: '' }] }, outil: 'l\'argent reçu se partage entre les ingrédients et le gain',
      est: [5, a * pa + b * pb_, 'La vente rapporte plus que cela.', 'C\'est plus que tout l\'argent reçu.', [0, 200]],
      r: { x: { u: '€', n: 'l\'argent des gâteaux' }, y: { u: '€', n: 'l\'argent des jus' }, s: { u: '€', n: 'l\'argent reçu en tout' }, z: { u: '€', n: 'l\'argent des gâteaux moins les ingrédients' }, z2: { u: '€', n: 'l\'argent des jus moins les ingrédients' }, R: { u: '€', n: 'l\'argent gagné' } },
      voies: [[['×', 'a', 'pa', 'x'], ['×', 'b', 'pb', 'y'], ['+', 'x', 'y', 's'], ['−', 's', 'f', 'R']], [['×', 'a', 'pa', 'x'], ['×', 'b', 'pb', 'y'], ['−', 'x', 'f', 'z'], ['+', 'z', 'y', 'R']]],
      pieges: [], finaux: [[a * pa + b * pb_, 'C\'est l\'argent reçu. Il faut encore payer les ingrédients.'], [a * pa + b * pb_ + f, 'Les ingrédients ont été payés par la classe : cela se retire.'], [a * pa - f, 'As-tu compté les jus de fruits ?']],
      ph: ['La classe a gagné', '@', 'grâce à la vente.'], h: { lire: 'Cinq données sont utiles.', schema: 'En haut, l\'argent reçu. En bas, à quoi il sert.', estimer: 'À peu près combien pour les gâteaux ? pour les jus ?', calculer: 'Occupe-toi des gâteaux, puis des jus, puis des ingrédients.' } };
  });

  /* ═══════════════════════════ 5e ═══════════════════════════ */
  /* prendre la fraction F (étiquette f) de N : par le produit, par une part, ou en multipliant d'abord */
  function partie(N, f, F, R) { return [[['×', N, f, R]], F[0] === 1 ? [['÷', N, F[1], R]] : [['÷', N, F[1], 'u' + R], ['×', 'u' + R, F[0], R]]].concat(F[0] === 1 ? [] : [[['×', N, F[0], 'v' + R], ['÷', 'v' + R, F[1], R]]]); }
  pb('5-croissants', '5e', 'La monnaie de la boulangerie', 'croissant', 1, false, function () {
    var n, p, j, a = 20; do { n = pick([4, 5, 6, 7]); p = pick([1.1, 1.2, 1.3]); j = pick([2.5, 2.8, 3.4, 3.6]); } while (Math.abs(a - 2 * (n * p + j)) < 0.01);
    return { txt: 'Samedi matin, Malik achète {n} croissants à {p} l\'un et une bouteille de jus à {j}. Il paie avec un billet de {a}. <<Combien d\'argent doit-on lui rendre\u00a0?>>',
      d: { n: { v: n, u: 'croissants', t: nb(n), n: 'le nombre de croissants' }, p: { v: p, u: '€', n: 'le prix d\'un croissant' }, j: { v: j, u: '€', n: 'le prix du jus' }, a: { v: a, u: '€', n: 'le billet de Malik' } },
      sch: { type: 'barres', rows: [{ nom: 'Le billet (croissants, jus, monnaie)', parts: ['', 'j', '?'], total: 'a' }] }, outil: 'le billet se partage entre les achats et la monnaie',
      est: [0, a, 'Les achats coûtent moins de ' + a + ' € : on doit lui rendre quelque chose.', 'On ne peut pas lui rendre plus que son billet.', [0, 25]],
      r: { c: { u: '€', n: 'le prix des croissants' }, t: { u: '€', n: 'le prix de tous les achats' }, m: { u: '€', n: 'ce qu\'il reste après les croissants' }, m2: { u: '€', n: 'ce qu\'il reste après le jus' }, R: { u: '€', n: 'la monnaie à rendre' } },
      voies: [[['×', 'n', 'p', 'c'], ['+', 'c', 'j', 't'], ['−', 'a', 't', 'R']], [['×', 'n', 'p', 'c'], ['−', 'a', 'c', 'm'], ['−', 'm', 'j', 'R']], [['−', 'a', 'j', 'm2'], ['×', 'n', 'p', 'c'], ['−', 'm2', 'c', 'R']]],
      pieges: [['+', 'p', 'j', 'Tu comptes un seul croissant. Combien Malik en achète-t-il ?'], ['−', 'a', 'p', 'Tu enlèves le prix d\'un seul croissant. Combien Malik en achète-t-il ?'], ['×', 'n', 'j', 'Malik achète une seule bouteille de jus.'], ['+', 'n', 'p', 'Tu ajoutes des croissants et des euros.']],
      ph: ['On doit rendre', '@', 'à Malik.'], faux: 'à payer.', h: { lire: 'Un des nombres compte des objets, les autres sont des sommes d\'argent.', schema: 'La barre entière, c\'est le billet. Le prix de tous les croissants forme un seul morceau, que tu ne connais pas encore.', estimer: 'Arrondis le prix d\'un croissant à l\'euro.', calculer: 'Que faut-il connaitre avant de savoir ce que Malik a dépensé en tout ?' } };
  });
  pb('5-capteur', '5e', 'Le capteur sous la bouée', 'ocean_buoy', 1, false, function () {
    var a = -5 * ri(14, 20), b = 5 * ri(5, 9), c = -5 * ri(3, 7), s = pick([3, 4]);
    return { relatifs: 1, txt: 'Sous une bouée, un capteur mesure la température de la mer. Il se trouve à l\'altitude {a}. Une équipe de {{' + s + ' personnes}} le descend encore de {b}. Ensuite, elle le remonte jusqu\'à l\'altitude {c}. <<De combien de mètres l\'équipe a-t-elle remonté le capteur\u00a0?>>',
      d: { a: { v: a, u: 'm', n: 'l\'altitude de départ' }, b: { v: b, u: 'm', n: 'la descente' }, c: { v: c, u: 'm', n: 'l\'altitude d\'arrivée' } }, inu: ['Le nombre de personnes ne change pas l\'altitude du capteur.'],
      sch: { type: 'frise', rows: [{ nom: 'Le trajet du capteur', points: ['a', '', 'c'], inter: ['b', '?'] }] }, outil: 'l\'altitude du capteur change au fil du temps',
      est: [c - a, 180, 'Le capteur est d\'abord descendu : il faut remonter plus que l\'écart entre le départ et l\'arrivée.', 'C\'est trop : même au plus profond, le capteur n\'est pas aussi loin de la surface.', [0, 200]],
      r: { m: { u: 'm', n: 'l\'altitude la plus basse' }, w: { u: 'm', n: 'l\'écart entre le départ et l\'arrivée' }, R: { u: 'm', n: 'la hauteur de la remontée' } },
      voies: [[['−', 'a', 'b', 'm'], ['−', 'c', 'm', 'R']], [['−', 'c', 'a', 'w'], ['+', 'w', 'b', 'R']]],
      pieges: [['+', 'a', 'b', 'Le capteur descend : son altitude diminue.'], ['+', 'a', 'c', 'Pour trouver l\'écart entre deux altitudes, on les soustrait.'], ['+', 'm', 'c', 'Pour trouver l\'écart entre deux altitudes, on les soustrait.'], ['−', 'a', 'c', 'Le capteur remonte : pars de l\'altitude d\'arrivée, et soustrais celle de départ.'], ['−', 'm', 'c', 'Le capteur remonte : pars de l\'altitude d\'arrivée, et soustrais la plus basse.'], ['−', 'c', 'b', 'La descente commence à l\'altitude de départ, pas à celle d\'arrivée.'], ['+', 'c', 'b', 'La descente commence à l\'altitude de départ, pas à celle d\'arrivée.']],
      ph: ['L\'équipe a remonté le capteur de', '@', 'en tout.'], faux: 'sous la surface.', h: { lire: 'Le signe d\'un nombre fait partie de la donnée.', schema: 'Les altitudes vont sur les points. Les mouvements vont entre les points. Ce qu\'on cherche est-il une altitude ou un mouvement ?', estimer: 'À quelle altitude, à peu près, le capteur est-il descendu au plus bas ?', calculer: 'À quelle altitude le capteur se trouve-t-il juste avant de remonter ?' } };
  });
  pb('5-cactus', '5e', 'La terre des cactus', 'compost_bag_02', 1, false, function () {
    var F = pick([[3, 2], [2, 3], [4, 3], [5, 2], [5, 3]]), k = pick([2, 3, 4, 6].filter(function (x) { return x !== F[0] && x !== F[1]; })), T = F[0] * k, n = F[0] + F[1], a = [], i; for (i = 0; i < n; i++) a.push('');
    return { txt: 'Pour rempoter ses {{8 cactus}}, le club nature mélange du terreau et du sable dans le ratio {r}. Il a utilisé {T} de terreau. <<Combien de litres de sable faut-il ajouter\u00a0?>>',
      d: { r: { v: 0, u: '', t: F[0] + '\u00a0:\u00a0' + F[1], etiq: F[0] + ' : ' + F[1], ratio: F, n: 'le ratio terreau : sable' }, T: { v: T, u: 'L', n: 'le volume de terreau' } }, inu: ['Le nombre de cactus ne change pas la recette du mélange.'],
      sch: { type: 'barres', rows: [{ nom: 'Le mélange', parts: a, total: '', prendre: F[0], sous: 'T', reste: '?' }] }, outil: 'le mélange est fait de parts égales',
      est: F[1] < F[0] ? [0, T, 'Il faut un peu de sable.', 'Le ratio demande moins de sable que de terreau.', [0, 40]] : [T, 40, 'Le ratio demande plus de sable que de terreau.', 'C\'est trop : compare les deux nombres du ratio.', [0, 50]],
      r: { un: { u: 'L', n: 'une part' }, m: { u: '', n: 'une étape du calcul' }, R: { u: 'L', n: 'le volume de sable' } },
      voies: [[['÷', 'T', F[0], 'un'], ['×', 'un', F[1], 'R']], [['×', 'T', F[1], 'm'], ['÷', 'm', F[0], 'R']]],
      pieges: [['÷', 'T', F[1], 'Ce nombre compte les parts de sable. Combien de parts le terreau occupe-t-il ?'], ['÷', 'T', n, 'Tu partages le terreau entre toutes les parts. Or une partie des parts est du sable.'], ['÷', 'T', 2, 'Moitié-moitié, ce serait le ratio 1 : 1.']].filter(function (g) { return g[2] !== F[0] && !(g[2] === 2 && F[1] === 2 && g[3].charAt(0) === 'M'); }),
      ph: ['Il faut ajouter', '@', 'de sable.'], faux: 'de terreau.', h: { lire: 'Le ratio compte comme une seule donnée.', schema: 'Compte toutes les parts du ratio. Colorie celles du terreau : ce sont celles que tu connais.', estimer: 'D\'après le ratio, faut-il plus de sable ou plus de terreau ?', calculer: 'Combien de litres y a-t-il dans une seule part ?' } };
  });
  pb('5-sentier', '5e', 'Trois jours de marche', 'modified_thermos', 1, false, function () {
    var C = pick([[[1, 2, 'la moitié'], [1, 6, 'un sixième'], 6], [[1, 3, 'un tiers'], [2, 9, 'deux neuvièmes'], 9], [[1, 3, 'un tiers'], [4, 9, 'quatre neuvièmes'], 9], [[1, 2, 'la moitié'], [1, 8, 'un huitième'], 8], [[1, 2, 'la moitié'], [3, 10, 'trois dixièmes'], 10], [[3, 5, 'trois cinquièmes'], [1, 10, 'un dixième'], 10]]), F = C[0], G = C[1], D = C[2], s = F[0] * D / F[1] + G[0], N = D * pick(D > 7 ? [3, 4] : [5, 6, 7]), T1 = [F[1] - F[0], F[1]], kg = pick([7, 8, 9]);
    return { txt: 'Un groupe d\'amis marche pendant trois jours sur un sentier de {N}. Chaque sac pèse {{' + kg + ' kg}}. Le premier jour, le groupe parcourt {f} du sentier. Le deuxième jour, il en parcourt {g}. <<Combien de kilomètres reste-t-il pour le troisième jour\u00a0?>>',
      d: { N: { v: N, u: 'km', n: 'la longueur du sentier' }, f: { v: F[0] / F[1], u: '', t: F[2], frac: [F[0], F[1]], n: 'la part du premier jour' }, g: { v: G[0] / G[1], u: '', t: G[2], frac: [G[0], G[1]], n: 'la part du deuxième jour' } }, inu: ['La masse des sacs ne change pas la longueur du sentier.'],
      sch: { type: 'barres', rows: [{ nom: 'Le sentier', parts: ['f', 'g', '?'], total: 'N' }] }, outil: 'le sentier est découpé en trois journées',
      est: [0, N * (1 - F[0] / F[1]), 'Le groupe n\'est pas encore arrivé au bout.', 'Après le premier jour, il restait déjà moins que cela.', [0, 50]],
      r: { s: { u: '', n: 'la part des deux premiers jours', frac: [s, D] }, t: { u: '', n: 'la part du troisième jour', frac: [D - s, D] }, t1: { u: '', n: 'la part qui reste après le premier jour', frac: T1 }, p: { u: 'km', n: 'la distance des deux premiers jours' }, up: { u: 'km', n: 'une part du sentier' }, vp: { u: '', n: 'une étape du calcul' }, a: { u: 'km', n: 'la distance du premier jour' }, ua: { u: 'km', n: 'une part du sentier' }, va: { u: '', n: 'une étape du calcul' }, b: { u: 'km', n: 'la distance du deuxième jour' }, ub: { u: 'km', n: 'une part du sentier' }, vb: { u: '', n: 'une étape du calcul' }, m: { u: 'km', n: 'ce qu\'il reste après le premier jour' }, uR: { u: 'km', n: 'une part du sentier' }, vR: { u: '', n: 'une étape du calcul' }, R: { u: 'km', n: 'la distance du troisième jour' } },
      voies: suite(suite(partie('N', 'f', F, 'a'), partie('N', 'g', G, 'b')), [[['+', 'a', 'b', 'p'], ['−', 'N', 'p', 'R']], [['−', 'N', 'a', 'm'], ['−', 'm', 'b', 'R']]]).concat(suite(suite([[['+', 'f', 'g', 's'], ['−', 1, 's', 't']], [['−', 1, 'f', 't1'], ['−', 't1', 'g', 't']]], partie('N', 't', [D - s, D], 'R')), [[]])).concat(suite(suite([[['+', 'f', 'g', 's']]], partie('N', 's', [s, D], 'p')), [[['−', 'N', 'p', 'R']]])),
      pieges: [['−', 'N', 'f', 'Tu enlèves une fraction à des kilomètres. Cherche d\'abord combien de kilomètres elle représente.'], ['−', 'N', 'g', 'Tu enlèves une fraction à des kilomètres. Cherche d\'abord combien de kilomètres elle représente.'], ['×', 'f', 'g', 'Les deux fractions portent sur le même sentier : on réunit les deux journées, on ne les multiplie pas.']],
      ph: ['Il reste', '@', 'à parcourir le troisième jour.'], faux: 'déjà parcourus.', h: { lire: 'Une fraction peut être écrite en lettres. « La moitié » en est une aussi.', schema: 'La barre entière, c\'est le sentier. Il y a un morceau par jour.', estimer: 'Après deux jours, le groupe a-t-il dépassé la moitié du sentier ?', calculer: 'Deux chemins : réunir les deux fractions, ou chercher les kilomètres de chaque jour.' } };
  });
  pb('5-voilier', '5e', 'La maquette du voilier', 'dutch_ship_medium', 2, false, function () {
    var e = pick([50, 100]), L = e === 50 ? 2 * ri(18, 32) : ri(21, 38);
    return { txt: 'Pour son exposé, Malo construit la maquette d\'un voilier à {{3 mâts}}, à l\'échelle {e}. Sa maquette mesure {L} de long. <<Quelle est la longueur réelle du voilier, en mètres\u00a0?>>',
      d: { e: { v: e, u: 'cm', t: '1\u00a0:\u00a0' + e, q: 'À l\'échelle 1\u00a0:\u00a0' + e + ', 1\u00a0cm sur la maquette représente combien de centimètres en réalité ?', r: e, n: 'la longueur réelle pour 1 cm de maquette', plus: [{ id: 'c', v: 1, u: 'cm', n: '1 cm sur la maquette' }] }, L: { v: L, u: 'cm', n: 'la longueur de la maquette' } }, inu: ['Le nombre de mâts ne donne pas la longueur du voilier.'],
      sch: { type: 'tableau', l: ['Longueur sur la maquette', 'Longueur réelle'], leurre: ['Nombre de mâts'], cols: [['c', 'e'], ['L', '?']] }, outil: 'les longueurs de la maquette sont proportionnelles aux longueurs réelles',
      est: [3, 80, 'C\'est plus court qu\'un camion. Ce voilier est un grand navire.', 'C\'est bien trop long : compare à un terrain de football, qui mesure environ 100 m.', [0, 100]], uest: 'm', strict: 1,
      r: { v: { u: 'cm', n: 'la longueur réelle en cm' }, em: { u: 'm', n: 'la longueur réelle pour 1 cm, en m' }, R: { u: 'm', n: 'la longueur réelle du voilier' } },
      voies: [[['×', 'L', 'e', 'v'], ['→', 'v', 'm', 'R']], [['→', 'e', 'm', 'em'], ['×', 'L', 'em', 'R']], [['×', 'L', 'e', 'v'], ['÷', 'v', 100, 'R']]],
      pieges: [['÷', 'L', 'e', 'Le vrai voilier est plus grand que sa maquette, pas plus petit.'], ['+', 'L', 'e', 'Chaque centimètre de la maquette représente ' + e + ' cm : il faut en tenir compte à chaque fois.'], ['÷', 'e', 'L', 'Regarde ton tableau : ces deux nombres ne sont ni dans la même ligne, ni dans la même colonne.']],
      ph: ['Le voilier mesure', '@', 'de long en réalité.'], h: { lire: 'L\'échelle est une donnée : elle relie la maquette au vrai voilier.', schema: 'Première colonne : ce que dit l\'échelle.', estimer: 'Combien de mètres réels pour 10 cm de maquette ?', calculer: 'Cherche la longueur réelle, puis relis l\'unité demandée dans la question.' } };
  });
  pb('5-depart', '5e', 'Ne pas rater le car', 'vintage_suitcase', 2, false, function () {
    var h = ri(13, 15) * 60 + pick([5, 10, 15, 20]), t = pick([35, 38, 42, 45, 48]);
    return { txt: 'Léo part en colonie. Le car démarre à {h} et la route dure {{3 heures}}. Il faut se présenter {q} avant le départ. Léo met {t} pour aller de chez lui jusqu\'au car. <<À quelle heure doit-il quitter sa maison, au plus tard\u00a0?>>',
      d: { h: { v: h, u: 'heure', n: 'le départ du car' }, q: { v: 15, u: 'durée', t: 'un quart d\'heure', q: 'Un quart d\'heure, cela fait combien de minutes ?', r: 15, n: 'l\'avance demandée' }, t: { v: t, u: 'durée', n: 'le trajet de Léo jusqu\'au car' } }, inu: ['La route en car vient après le départ : elle ne change pas l\'heure où Léo quitte sa maison.'],
      sch: { type: 'frise', rows: [{ nom: 'Avant le départ', points: ['?', '', 'h'], inter: ['t', 'q'] }] }, outil: 'les évènements se suivent dans le temps',
      est: [h - 180, h - 20, 'C\'est beaucoup trop tôt : Léo attendrait des heures.', 'C\'est trop tard : Léo raterait le car.', [720, 960]],
      r: { m: { u: 'heure', n: 'l\'heure où il faut se présenter' }, s: { u: 'durée', n: 'le temps à prévoir avant le départ' }, m2: { u: 'heure', n: 'une heure intermédiaire' }, R: { u: 'heure', n: 'l\'heure où Léo doit quitter sa maison' } },
      voies: [[['−', 'h', 'q', 'm'], ['−', 'm', 't', 'R']], [['+', 't', 'q', 's'], ['−', 'h', 's', 'R']], [['−', 'h', 't', 'm2'], ['−', 'm2', 'q', 'R']]],
      pieges: [['+', 'h', 't', 'Tu avances dans le temps. Léo quitte sa maison avant le départ du car.'], ['+', 'h', 'q', 'Tu avances dans le temps. Il faut se présenter avant le départ du car.'], ['−', 't', 'q', 'Les deux durées se suivent : d\'abord le trajet, puis l\'attente.']],
      ph: ['Léo doit quitter sa maison à', '@', '.'], h: { lire: 'Une durée est écrite en lettres. Et toutes les durées ne servent pas.', schema: 'La frise va toujours du plus tôt au plus tard. Où placer l\'heure que tu connais ?', estimer: 'Léo doit-il partir plus d\'une heure avant le car, ou moins d\'une heure ?', calculer: 'Pars de l\'heure connue et remonte le temps.' } };
  });
  pb('5-oeufs', '5e', 'Les œufs de la ferme', 'wicker_basket_01', 2, false, function () {
    var k, p; do { k = pick([3, 4]); p = ri(46, 78); } while (k * p % 12 < 1 || p % 12 < 1);
    return { txt: 'Ce matin, une fermière a ramassé {k} paniers de {p} œufs. Elle range les œufs dans des boites d\'{d}. Une boite pleine se vend {{3,50 €}}. <<Combien de boites pleines peut-elle préparer\u00a0?>>',
      d: { k: { v: k, u: 'paniers', t: nb(k), n: 'le nombre de paniers' }, p: { v: p, u: 'œufs', t: nb(p), n: 'les œufs d\'un panier' }, d: { v: 12, u: 'œufs', t: 'une douzaine', q: 'Une douzaine, cela fait combien d\'œufs ?', r: 12, n: 'les œufs d\'une boite' } }, inu: ['Le prix ne change pas le nombre de boites.'],
      sch: { type: 'barres', rows: [{ nom: 'Tous les œufs', parts: k === 3 ? ['p', 'p', 'p'] : ['p', 'p', 'p', 'p'], total: '' }] }, outil: 'on réunit les œufs de tous les paniers',
      est: [2, k * p / 8, 'Avec si peu de boites, il resterait beaucoup d\'œufs.', 'C\'est trop : il n\'y aurait pas assez d\'œufs pour remplir toutes ces boites.', [0, 50]],
      r: { n: { u: 'œufs', n: 'les œufs ramassés' }, R: { u: 'boites', n: 'les boites pleines' } },
      voies: [[['×', 'k', 'p', 'n'], ['÷r', 'n', 'd', 'R']]],
      pieges: [['+', 'k', 'p', 'Tu ajoutes des paniers et des œufs. Il y a ' + p + ' œufs dans chaque panier.'], ['÷', 'n', 'd', 'On ne peut pas vendre un morceau de boite. Choisis la division avec reste.'], ['÷', 'p', 'd', 'Tu utilises un seul panier. Tous les œufs seront rangés ensemble.'], ['÷r', 'p', 'd', 'Tu utilises un seul panier. Tous les œufs seront rangés ensemble.'], ['÷', 'p', 'k', 'Les œufs ne sont pas partagés entre les paniers : chaque panier en contient ' + p + '.'], ['×', 'p', 'd', 'Ce sont les boites qui contiennent une douzaine d\'œufs, pas les œufs.']],
      ph: ['La fermière peut préparer', '@', 'pleines.'], h: { lire: 'Un nombre se cache derrière un mot.', schema: 'Un morceau pour chaque panier.', estimer: 'Combien d\'œufs, à peu près, dans dix boites ?', calculer: 'Combien d\'œufs y a-t-il en tout ? Une boite incomplète compte-t-elle ?' } };
  });
  pb('5-collecte', '5e', 'La collecte du collège', 'long_life_food', 2, true, function () {
    var N = pick([120, 160, 180, 240, 300]), p = pick([35, 45, 55, 65, 70, 85]), j = pick([5, 8, 10]);
    return { txt: 'Le collège organise une collecte alimentaire pendant {{' + j + ' jours}}. Son objectif est de réunir {N} de nourriture. Ce soir, les élèves ont déjà atteint {p} de cet objectif. <<Combien de kilogrammes manque-t-il encore\u00a0?>>',
      d: { N: { v: N, u: 'kg', n: 'l\'objectif', plus: [{ id: 'c', v: 100, u: '%', n: 'l\'objectif entier' }] }, p: { v: p, u: '%', n: 'la part déjà réunie' } }, inu: ['La durée de la collecte ne change pas l\'objectif.'],
      sch: { type: 'tableau', l: ['Masse de nourriture (en kg)', 'Pourcentage (en %)'], leurre: ['Nombre de jours'], cols: [['N', 'c'], ['', 'p']], ou: [['N', 'c'], ['?', '']] }, outil: 'un pourcentage se lit dans un tableau de proportionnalité',
      est: [0, N, 'L\'objectif n\'est pas encore atteint.', 'Une partie est déjà réunie : il manque moins que l\'objectif entier.', [0, 350]],
      r: { un: { u: 'kg', n: '1 % de l\'objectif' }, pc: PC, k: { u: '', n: 'le pourcentage écrit en nombre' }, m: { u: 'kg', n: 'la masse déjà réunie' }, q: { u: '%', n: 'le pourcentage qui manque' }, pcq: PC, kq: { u: '', n: 'le pourcentage écrit en nombre' }, R: { u: 'kg', n: 'la masse qui manque' } },
      voies: suite(prop('c', 'N', 'p', 'm'), [[['−', 'N', 'm', 'R']]]).concat(suite([[['−', 'c', 'p', 'q']]], [[['÷', 'N', 'c', 'un'], ['×', 'un', 'q', 'R']], [['×', 'N', 'q', 'pcq'], ['÷', 'pcq', 'c', 'R']], [['÷', 'q', 'c', 'kq'], ['×', 'N', 'kq', 'R']]])),
      pieges: [['−', 'N', 'p', 'Tu enlèves ' + p + ' kg au lieu de ' + p + ' %. Combien de kilogrammes cela représente-t-il ?'], ['÷', 'N', 'p', 'Diviser par ' + p + ' ne donne pas ' + p + ' %. « Pour cent » veut dire « sur 100 ».']],
      ph: ['Il manque encore', '@', 'de nourriture.'], h: { lire: 'Le pourcentage parle-t-il de ce qui est réuni ou de ce qui manque ?', schema: '100 % correspond à l\'objectif entier.', estimer: 'Les élèves ont-ils dépassé la moitié de l\'objectif ?', calculer: 'Deux chemins : la masse déjà réunie, ou le pourcentage qui manque.' } };
  });
  pb('5-cartons', '5e', 'La pile de cartons', 'cardboard_box_01', 2, false, function () {
    var un = pick([25, 30, 35, 45]), a = pick([3, 4, 5]), b = pick([7, 8, 9].filter(function (x) { return x !== 2 * a; })), A = a * un, m = pick([6, 8, 12]);
    return { txt: 'Pour un déménagement, Inès empile des cartons identiques de {{' + m + ' kg}} chacun. Une pile de {a} cartons mesure {A} de haut. <<Quelle est la hauteur d\'une pile de {b} cartons\u00a0?>>',
      d: { a: { v: a, u: 'cartons', t: nb(a), n: 'les cartons de la première pile' }, A: { v: A, u: 'cm', n: 'la hauteur de la première pile' }, b: { v: b, u: 'cartons', t: nb(b), n: 'les cartons de la deuxième pile', dansq: 1 } }, inu: ['La masse d\'un carton ne change pas la hauteur de la pile.'],
      sch: { type: 'tableau', l: ['Nombre de cartons', 'Hauteur (en cm)'], leurre: ['Masse (en kg)'], cols: [['a', 'A'], ['b', '?']] }, outil: 'la hauteur est proportionnelle au nombre de cartons',
      est: [A, 4 * A, 'Il y a plus de cartons : la pile est plus haute que la première.', 'C\'est trop : compare les deux nombres de cartons.', [0, 600]],
      r: { un: { u: 'cm', n: 'la hauteur d\'un carton' }, pc: PC, k: { u: '', n: 'le quotient des deux nombres de cartons' }, e: { u: 'cartons', n: 'les cartons en plus' }, f: { u: 'cm', n: 'la hauteur des cartons en plus' }, R: { u: 'cm', n: 'la hauteur de la deuxième pile' } },
      voies: [[['÷', 'A', 'a', 'un'], ['×', 'un', 'b', 'R']], [['×', 'A', 'b', 'pc'], ['÷', 'pc', 'a', 'R']]].concat(b % a ? [] : [[['÷', 'b', 'a', 'k'], ['×', 'A', 'k', 'R']]], [[['÷', 'A', 'a', 'un'], ['−', 'b', 'a', 'e'], ['×', 'un', 'e', 'f'], ['+', 'A', 'f', 'R']]]),
      pieges: [['+', 'A', 'b', 'Tu ajoutes des centimètres et des cartons.'], ['×', 'A', 'a', 'Cette hauteur est déjà celle des ' + a + ' cartons ensemble.'], ['÷', 'A', 'b', 'Cette hauteur est celle de ' + a + ' cartons, pas de ' + b + '.'], ['÷', 'a', 'A', 'Ce quotient ne te donne pas la hauteur d\'un carton. Dans quel ordre faut-il diviser ?']],
      ph: ['La pile mesure', '@', 'de haut.'], h: { lire: 'La question contient aussi une donnée.', schema: 'Une ligne pour les cartons, une ligne pour les hauteurs. Chaque colonne est une pile.', estimer: 'La deuxième pile est-elle environ deux fois plus haute ? trois fois ?', calculer: 'Quelle est la hauteur d\'un seul carton ?' } };
  });
  pb('5-batterie', '5e', 'Un film avant la panne', 'classic_laptop', 3, true, function () {
    var B, p, f, m; do { B = pick([4, 5, 6]); p = pick([35, 40, 45, 55, 60, 70]); f = pick([82, 88, 95, 104, 110]); m = B * 60 * p / 100; } while (m - f < 12 || Math.abs(m - f - f) < 1);
    return { txt: 'Avec une batterie pleine, l\'ordinateur d\'Aya fonctionne pendant {B}. Il a {{6 ans}}. Ce soir, l\'écran indique qu\'il reste {p} de batterie. Aya regarde un film de {f}. <<Combien de minutes l\'ordinateur pourra-t-il encore fonctionner après le film\u00a0?>>',
      d: { B: { v: B, u: 'h', n: 'la durée avec une batterie pleine', plus: [{ id: 'c', v: 100, u: '%', n: 'la batterie pleine' }] }, p: { v: p, u: '%', n: 'la batterie qui reste' }, f: { v: f, u: 'min', n: 'la durée du film' } }, inu: ['L\'âge de l\'ordinateur ne sert pas : on connait la durée avec une batterie pleine.'],
      sch: { type: 'tableau', l: ['Durée', 'Batterie (en %)'], leurre: ['Âge (en années)'], cols: [['B', 'c'], ['', 'p']] }, outil: 'la durée est proportionnelle à la batterie qui reste',
      est: [0, B * 60 - f, 'L\'ordinateur ne s\'arrête pas pendant le film.', 'Même avec une batterie pleine, il resterait moins que cela.', [0, 300]],
      r: { B2: { u: 'min', n: 'la durée avec une batterie pleine, en minutes' }, un: { u: 'min', n: 'la durée pour 1 % de batterie' }, pc: PC, k: { u: '', n: 'le pourcentage écrit en nombre' }, unh: { u: 'h', n: 'la durée pour 1 % de batterie, en heures' }, pch: PC, mh: { u: 'h', n: 'la durée possible ce soir, en heures' }, m: { u: 'min', n: 'la durée possible ce soir' }, R: { u: 'min', n: 'la durée restante après le film' } },
      voies: suite(suite([[['→', 'B', 'min', 'B2']]], prop('c', 'B2', 'p', 'm')).concat(suite([[['÷', 'B', 'c', 'unh'], ['×', 'unh', 'p', 'mh']], [['×', 'B', 'p', 'pch'], ['÷', 'pch', 'c', 'mh']], [['÷', 'p', 'c', 'k'], ['×', 'B', 'k', 'mh']]], [[['→', 'mh', 'min', 'm']]])), [[['−', 'm', 'f', 'R']]]), pieges: [],
      finaux: [[m, 'C\'est la durée possible avant le film. Que se passe-t-il ensuite ?'], [B * 60 - f, 'Ce soir, la batterie n\'est pas pleine.'], [B * 60 * (100 - p) / 100, 'L\'écran indique la batterie qui reste, pas celle qui est utilisée.'], [B * 60 * (100 - p) / 100 - f, 'L\'écran indique la batterie qui reste, pas celle qui est utilisée.'], [B * 60, 'C\'est la durée avec une batterie pleine.'], [arr(m / 60, 2), 'C\'est une durée en heures. La question demande des minutes, après le film.']].filter(function (x) { return x[0] > 0 && Math.abs(x[0] - m + f) > 0.02; }),
      ph: ['L\'ordinateur pourra encore fonctionner', '@', 'après le film.'], h: { lire: 'Deux données sont des durées, mais pas dans la même unité.', schema: '100 % correspond à la batterie pleine.', estimer: 'La batterie est-elle à peu près à moitié pleine ?', calculer: 'Cherche d\'abord combien de temps l\'ordinateur peut fonctionner ce soir.' } };
  });
  pb('5-garage', '5e', 'Repeindre le garage', 'rollershutter_door', 3, false, function () {
    var L, h, p, r, S, R; do { L = pick([6, 7, 8, 9, 10, 12]); h = pick([2.5, 3]); p = pick([5, 6]); r = pick([8, 9, 10, 12]); S = L * h - p; R = S * 2 / r; } while (Math.abs(R * 2 - Math.round(R * 2)) > 1e-9 || R < 2 || R > 7 || R === p);
    return { txt: 'Le mur d\'un garage est un rectangle de {L} de long et {h} de haut. On veut le repeindre, sauf le rideau métallique, qui occupe {p}. Il faut passer {k} de peinture. Avec un litre, on couvre {r}. Le pinceau coûte {{7 €}}. <<Combien de litres de peinture faut-il prévoir\u00a0?>>',
      d: { L: { v: L, u: 'm', n: 'la longueur du mur' }, h: { v: h, u: 'm', n: 'la hauteur du mur' }, p: { v: p, u: 'm²', n: 'l\'aire du rideau métallique' }, k: { v: 2, u: 'couches', t: 'deux couches', n: 'le nombre de couches' }, r: { v: r, u: 'm²', n: 'l\'aire couverte par un litre' } }, inu: ['Le prix du pinceau ne dit rien sur la quantité de peinture.'],
      sch: { type: 'barres', rows: [{ nom: 'L\'aire du mur (rideau, partie à peindre)', parts: ['p', ''], total: '' }] }, outil: 'le mur se partage entre le rideau et la partie à peindre',
      est: [0.5, L * h * 2 / r, 'C\'est bien trop peu pour un mur entier.', 'C\'est plus que pour le mur entier, rideau compris.', [0, 10]],
      r: { A: { u: 'm²', n: 'l\'aire du mur' }, S: { u: 'm²', n: 'l\'aire à peindre' }, T: { u: 'm²', n: 'l\'aire à couvrir avec les deux couches' }, x: { u: 'L', n: 'la peinture pour une couche' }, R: { u: 'L', n: 'la peinture à prévoir' } },
      voies: suite([[['×', 'L', 'h', 'A'], ['−', 'A', 'p', 'S']]], [[['×', 'S', 'k', 'T'], ['÷', 'T', 'r', 'R']], [['÷', 'S', 'r', 'x'], ['×', 'x', 'k', 'R']]]), pieges: [],
      finaux: [[arr(S / r, 2), 'As-tu compté toutes les couches ?'], [arr(L * h * 2 / r, 2), 'Le rideau métallique n\'est pas à repeindre.'], [arr(L * h / r, 2), 'Relis l\'énoncé : il manque deux informations dans ton calcul.'], [S, 'C\'est l\'aire à peindre. La question demande des litres.'], [S * 2, 'C\'est une aire en m². La question demande des litres.'], [arr((L * h + p) * 2 / r, 2), 'Le rideau n\'est pas à repeindre : son aire se retire.']].filter(function (x) { return Math.abs(x[0] - R) > 0.02; }),
      ph: ['Il faut prévoir', '@', 'de peinture.'], h: { lire: 'Une donnée est écrite en lettres, et une autre ne sert pas.', schema: 'La barre entière, c\'est tout le mur. Qu\'est-ce qu\'on ne repeint pas ?', estimer: 'À peu près combien de m² à peindre ? Combien de litres pour cela ?', calculer: 'Avance dans l\'ordre : l\'aire du mur, la partie à peindre, les couches, la peinture.' } };
  });
  pb('5-tournoi', '5e', 'Le tournoi d\'échecs', 'chess_set', 3, false, function () {
    var n = pick([4, 5]), p = pick([20, 25, 30, 35]), q = pick([5, 10, 15]), j = pick([16, 24, 32]), R = n * p + (n - 1) * q;
    return { txt: 'Un tournoi d\'échecs réunit {{' + j + ' joueurs}}. Chacun joue {n} parties à la suite. Une partie dure {p}. Entre deux parties, il y a une pause de {q}. <<Combien de minutes le tournoi dure-t-il, du début de la première partie à la fin de la dernière\u00a0?>>',
      d: { n: { v: n, u: 'parties', t: { 4: 'quatre', 5: 'cinq' }[n], n: 'le nombre de parties' }, p: { v: p, u: 'min', n: 'la durée d\'une partie' }, q: { v: q, u: 'min', n: 'la durée d\'une pause' } }, inu: ['Tous les joueurs jouent en même temps : leur nombre ne change pas la durée.'],
      sch: { type: 'barres', rows: [{ nom: 'Le tournoi, du début à la fin', parts: n === 4 ? ['p', 'q', 'p', 'q', 'p', 'q', 'p'] : ['p', 'q', 'p', 'q', 'p', 'q', 'p', 'q', 'p'], total: '' }] }, outil: 'le tournoi est une suite de parties et de pauses',
      est: [n * p, 2 * n * p, 'Les parties, à elles seules, durent déjà plus que cela.', 'C\'est trop : les pauses sont plus courtes que les parties.', [0, 300]],
      r: { a: { u: 'min', n: 'la durée de toutes les parties' }, k: { u: 'pauses', n: 'le nombre de pauses' }, b: { u: 'min', n: 'la durée de toutes les pauses' }, s: { u: 'min', n: 'une partie et une pause' }, t: { u: 'min', n: 'une pause de trop' }, t2: { u: 'min', n: 'le tournoi sans la dernière partie' }, R: { u: 'min', n: 'la durée du tournoi' } },
      voies: [[['×', 'n', 'p', 'a'], ['×', n - 1, 'q', 'b'], ['+', 'a', 'b', 'R']], [['×', 'n', 'p', 'a'], ['−', 'n', 1, 'k'], ['×', 'k', 'q', 'b'], ['+', 'a', 'b', 'R']], [['+', 'p', 'q', 's'], ['×', 's', 'n', 't'], ['−', 't', 'q', 'R']], [['+', 'p', 'q', 's'], ['×', 's', n - 1, 't2'], ['+', 't2', 'p', 'R']]], pieges: [],
      finaux: [[n * (p + q), 'Y a-t-il une pause après la dernière partie ?'], [n * p, 'As-tu compté les pauses ?'], [n * p + q, 'Tu as compté une seule pause. Combien y en a-t-il ?'], [p + q, 'Il y a plusieurs parties.']],
      ph: ['Le tournoi dure', '@', 'en tout.'], h: { lire: 'Le nombre de pauses n\'est pas écrit, mais l\'énoncé permet de le trouver.', schema: 'Dessine toutes les parties, puis glisse une pause entre deux parties.', estimer: 'Combien de temps durent à peu près toutes les parties ?', calculer: 'Compte les pauses sur ta barre avant de calculer.' } };
  });

  /* ═══════════════════════════ 4e ═══════════════════════════ */
  pb('4-pommes', '4e', 'Au marché', 'food_apple_01', 1, true, function () {
    var a = pick([3, 5, 4]), un = pick([1.8, 2.3, 2.6, 2.9, 3.2]), b = pick([7, 8, 9]), A = arr(a * un, 2);
    return { txt: 'Au marché, Inès paie {A} pour {a} de pommes. Son voisin veut acheter {b} des mêmes pommes. <<Combien le voisin va-t-il payer ?>>',
      d: { A: { v: A, u: '€', n: 'le prix payé par Inès' }, a: { v: a, u: 'kg', n: 'la masse achetée par Inès' }, b: { v: b, u: 'kg', n: 'la masse voulue par le voisin' } },
      sch: { type: 'tableau', l: ['Masse de pommes (en kg)', 'Prix (en €)'], leurre: ['Nombre de clients'], cols: [['a', 'A'], ['b', '?']] }, outil: 'le prix est proportionnel à la masse',
      est: [A, A * 5, 'Le voisin en prend plus qu\'Inès : il paie plus cher.', 'C\'est trop : compare les deux masses.', [0, 60]],
      r: { un: { u: '€', n: 'le prix d\'un kilogramme' }, pc: PC, k: { u: '', n: 'le quotient des deux masses' }, R: { u: '€', n: 'le prix payé par le voisin' } }, voies: prop('a', 'A', 'b', 'R'),
      pieges: [['×', 'A', 'a', 'Tu multiplies le prix par la masse d\'Inès : ces deux nombres vont déjà ensemble dans une colonne.'], ['−', 'b', 'a', 'Le voisin prend ' + (b - a) + ' kg de plus, mais il ne paie pas ' + (b - a) + ' € de plus : chaque kilogramme a son prix.'], ['÷', 'a', 'A', 'Ce quotient donne la masse pour 1 €. Ici, le prix d\'un kilogramme est plus pratique.']],
      ph: ['Le voisin va payer', '@', 'pour ses pommes.'], faux: 'de plus qu\'Inès.', h: { lire: 'Deux masses et un prix.', schema: 'Range chaque masse au-dessus de son prix.', estimer: 'Le voisin en prend-il environ deux fois plus ? trois fois plus ?', calculer: 'Passe par 1 kg, ou fais un produit en croix.' } };
  });
  pb('4-velo', '4e', 'À vélo jusqu\'au stade', 'tire_pump', 1, false, function () {
    var v = pick([12, 15, 18, 24]), t = pick([10, 20, 40]), pn = pick([26, 28]);
    return { txt: 'Noé va au stade avec son vélo de {{' + pn + ' pouces}}. Il roule à la vitesse constante de {v} et met {t} pour arriver. <<Quelle distance parcourt-il ?>>',
      d: { v: { v: v, u: 'km', t: v + '\u00a0km/h', q: 'À ' + v + ' km/h, Noé parcourt ' + v + ' km en combien de minutes ?', r: 60, n: 'la distance parcourue en 60 min', plus: [{ id: 'h', v: 60, u: 'min', n: 'la durée pour ' + v + ' km' }] }, t: { v: t, u: 'min', n: 'la durée du trajet' } }, inu: ['La taille des roues ne sert pas : on connait déjà la vitesse.'],
      sch: { type: 'tableau', l: ['Distance (en km)', 'Temps (en min)'], leurre: ['Taille des roues'], cols: [['v', 'h'], ['?', 't']] }, outil: 'à vitesse constante, la distance est proportionnelle au temps',
      est: [0.5, v, 'Il roule plusieurs minutes : il parcourt plus que cela.', 'Il roule moins d\'une heure : il parcourt moins de ' + v + ' km.', [0, 40]],
      r: { un: { u: 'km', n: 'la distance en 1 min' }, pc: PC, k: { u: '', n: 'le quotient des deux durées' }, k6: { u: '', n: 'le nombre de fois où la durée tient dans 1 h' }, dx: { u: 'km', n: 'la distance en 10 min' }, k3: { u: '', n: 'le nombre de fois 10 min' }, kk: { u: '', n: '60 min ÷ 10' }, R: { u: 'km', n: 'la distance jusqu\'au stade' } },
      voies: prop('h', 'v', 't', 'R').concat(60 % t === 0 ? [[['÷', 'h', 't', 'k6'], ['÷', 'v', 'k6', 'R']]] : [[['÷', 'v', 6, 'dx'], ['÷', 't', 10, 'k3'], ['×', 'dx', 'k3', 'R']]]),
      pieges: [['÷', 't', 'v', 'Regarde ton tableau : ces deux nombres ne sont ni dans la même ligne, ni dans la même colonne.']],
      ph: ['Noé parcourt', '@', 'pour aller au stade.'], faux: 'en une heure.', h: { lire: 'Dans « km/h », il y a deux informations.', schema: 'Une ligne pour la distance, une ligne pour le temps, dans la même unité.', estimer: 'Quelle part d\'une heure dure son trajet ?', calculer: 'Combien de fois ce temps tient-il dans une heure ?' } };
  });
  pb('4-guirlande', '4e', 'La guirlande de la fête', 'lightbulb_01', 1, true, function () {
    var T = pick([[3, 4], [6, 8], [5, 12], [4.5, 6], [2.5, 6], [8, 15], [1.5, 2], [7.5, 10], [3.5, 12], [9, 12], [3, 7.2], [4, 4.2], [2.1, 2.8], [4.8, 5.5]]), h = T[0], s = T[1], o = pyth('ABC', 'B', { AB: ['h', h], BC: ['s', s] }, 'AC', 'm', 1);
    return { txt: 'Pour la fête du collège, on tend une guirlande entre le haut d\'un poteau et un piquet planté au sol. Le poteau est vertical et mesure {h}. Le piquet est à {s} du pied du poteau. La guirlande porte {{20 ampoules}}. <<Quelle est la longueur de la guirlande ?>>',
      d: { h: { v: h, u: 'm', n: 'la hauteur du poteau' }, s: { v: s, u: 'm', n: 'la distance entre le poteau et le piquet' } }, inu: ['Le nombre d\'ampoules ne donne pas la longueur.'],
      sch: { type: 'triangle', pts: { A: [90, 40], B: [90, 210], C: [310, 210], D: [415, 210] }, noms: { A: 'le haut du poteau', B: 'le pied du poteau', C: 'le piquet', D: 'un banc' }, traits: [[30, 210, 440, 210], [90, 40, 90, 210]], tri: 'ABC', droit: 'B', long: { AB: 'h', BC: 's', AC: '?' } }, outil: 'on cherche une longueur dans un triangle',
      est: [s, h + s, 'La guirlande est en biais : elle est plus longue que la distance au sol.', 'Passer par le pied du poteau serait plus long que d\'aller tout droit.', [0, 30]],
      lignes: o.L, r: { R: { u: 'm', n: 'la longueur de la guirlande' } }, donne: { id: 'R', v: o.v }, voies: [],
      ph: ['La guirlande mesure', '@', 'de long.'], faux: 'de haut.', h: { lire: 'Un mot de l\'énoncé annonce un angle droit.', schema: 'Repère le poteau, le sol et la guirlande : ce sont les trois côtés.', estimer: 'La guirlande est le plus grand des trois côtés.', calculer: 'Suis la rédaction de la leçon : On a, Or, Donc.' } };
  });
  pb('4-temperature', '4e', 'Une nuit au refuge', 'lantern_01', 1, false, function () {
    var a = -ri(3, 8), b = ri(9, 14), c; do { c = ri(8, 17); } while (a + b - c >= 0 || c === b); var al = pick(['1 850', '2 100', '2 300']);
    return { txt: 'Dans un refuge à {{' + al.replace(' ', '\u202f') + ' m}} d\'altitude, il fait {a} au lever du jour. La température monte de {b} jusqu\'à midi, puis elle baisse de {c} jusqu\'au soir. <<Quelle température fait-il le soir ?>>',
      d: { a: { v: a, u: '°C', n: 'la température au lever du jour' }, b: { v: b, u: '°C', n: 'la hausse jusqu\'à midi' }, c: { v: c, u: '°C', n: 'la baisse jusqu\'au soir' } }, inu: ['L\'altitude n\'entre pas dans le calcul.'],
      sch: { type: 'frise', rows: [{ nom: 'La journée', points: ['a', '', '?'], inter: ['b', 'c'] }] }, outil: 'la température change au fil de la journée',
      est: [a - c, a + b, 'La température est montée avant de baisser : il ne peut pas faire aussi froid.', 'C\'est plus chaud qu\'à midi, alors que la température a baissé.', [-30, 20]],
      r: { m: { u: '°C', n: 'la température à midi' }, w: { u: '°C', n: 'le changement sur la journée' }, w2: { u: '°C', n: 'la baisse sur la journée' }, z: { u: '°C', n: 'une étape du calcul' }, R: { u: '°C', n: 'la température du soir' } },
      voies: [[['+', 'a', 'b', 'm'], ['−', 'm', 'c', 'R']], [['−', 'b', 'c', 'w'], ['+', 'a', 'w', 'R']], [['−', 'a', 'c', 'z'], ['+', 'z', 'b', 'R']]],
      pieges: [['−', 'a', 'b', 'La température monte : elle s\'ajoute.'], ['+', 'b', 'c', 'Une hausse et une baisse ne s\'ajoutent pas : elles se compensent.'], ['+', 'a', 'c', 'La baisse se retire.']],
      ph: ['Il fait', '@', 'le soir au refuge.'], faux: 'de moins que le matin.', h: { lire: 'Le signe d\'un nombre fait partie de la donnée.', schema: 'Les températures vont sur les points, les changements vont entre les points.', estimer: 'Fait-il plus froid que 0 °C ou non ?', calculer: 'Quelle température fait-il à midi ?' } };
  });
  pb('4-argent', '4e', 'L\'argent de poche', 'cashregister_01', 2, false, function () {
    var F = pick([[1, 3, 'un tiers'], [1, 4, 'un quart']]), G = pick([[2, 5, 'deux cinquièmes'], [3, 5, 'trois cinquièmes']].concat(F[1] === 4 ? [[2, 3, 'deux tiers']] : [])), k = pick([1, 2, 3]), N = F[1] === 3 ? (G[1] === 5 ? 60 * k : 45 * k) : (G[1] === 5 ? 80 * k : 60 * k);
    var p1 = N / F[1], re = N - p1, un = re / G[1], p2 = un * G[0], parts = []; for (var i = 0; i < F[1]; i++) parts.push(''); var pp = []; for (i = 0; i < G[1]; i++) pp.push('');
    return { txt: 'Jade a reçu {N} pour son anniversaire. Elle dépense {f} de cette somme pour un livre. Ensuite, elle dépense {g} de ce qui lui reste pour un tee-shirt. <<Combien d\'argent lui reste-t-il à la fin ?>>',
      d: { N: { v: N, u: '€', n: 'la somme reçue' }, f: { v: F[0] / F[1], u: '', t: F[2], frac: F, n: 'la part pour le livre' }, g: { v: G[0] / G[1], u: '', t: G[2], frac: G, n: 'la part du reste pour le tee-shirt' } },
      sch: { type: 'barres', rows: [{ nom: 'La somme reçue', parts: parts, total: 'N', prendre: 1, sous: 'f' }, { nom: 'Ce qui reste après le livre', parts: pp, total: '', prendre: G[0], sous: 'g', reste: '?' }] }, outil: 'on coupe une somme en parts égales, deux fois de suite',
      est: [0, re, 'Elle n\'a pas tout dépensé.', 'Après le livre, il lui restait déjà moins que cela.', [0, 250]],
      r: { p1: { u: '€', n: 'le prix du livre' }, re: { u: '€', n: 'ce qui reste après le livre' }, un: { u: '€', n: 'une part du reste' }, p2: { u: '€', n: 'le prix du tee-shirt' }, q: { u: '', n: 'le nombre de parts qui restent' }, m: { u: '', n: 'une étape du calcul' }, R: { u: '€', n: 'ce qu\'il reste à Jade' } },
      voies: [[['÷', 'N', F[1], 'p1'], ['−', 'N', 'p1', 're'], ['÷', 're', G[1], 'un'], ['×', 'un', G[0], 'p2'], ['−', 're', 'p2', 'R']], [['÷', 'N', F[1], 'p1'], ['×', 'p1', F[1] - 1, 're'], ['×', 're', G[0], 'm'], ['÷', 'm', G[1], 'p2'], ['−', 're', 'p2', 'R']]].concat(G[1] - G[0] > 1 ? [[['÷', 'N', F[1], 'p1'], ['−', 'N', 'p1', 're'], ['÷', 're', G[1], 'un'], ['−', G[1], G[0], 'q'], ['×', 'un', 'q', 'R']]] : [[['÷', 'N', F[1], 'p1'], ['−', 'N', 'p1', 're'], ['÷', 're', G[1], 'R']]]),
      pieges: [['÷', 'N', G[1], 'La deuxième fraction porte sur ce qui reste, pas sur la somme du début.'], ['+', 'f', 'g', 'On ne peut pas ajouter ces deux fractions : elles ne parlent pas de la même somme.'], ['×', 'N', 'g', 'La deuxième fraction porte sur ce qui reste, pas sur la somme du début.']],
      ph: ['Il reste', '@', 'à Jade.'], h: { lire: 'Relis : la deuxième fraction est une fraction de quoi ?', schema: 'La deuxième barre commence là où le livre est déjà payé.', estimer: 'Que reste-t-il à peu près après le livre ?', calculer: 'Avance dans l\'ordre de l\'histoire : le livre, le reste, le tee-shirt.' } };
  });
  pb('4-echelle', '4e', 'L\'échelle contre le mur', 'wooden_ladder', 2, true, function () {
    var L = pick([5, 4.5, 6, 5.5]), d = pick([1.4, 1.5, 1.6, 1.2]), o = pyth('MPS', 'P', { MS: ['L', L], PS: ['d', d] }, 'MP', 'm', 1);
    return { txt: 'Le père de Yanis pose une échelle de {L} contre un mur vertical, sur un sol bien plat. Le pied de l\'échelle est à {d} du mur. <<À quelle hauteur l\'échelle touche-t-elle le mur ?>> Arrondis au dixième de mètre.',
      d: { L: { v: L, u: 'm', n: 'la longueur de l\'échelle' }, d: { v: d, u: 'm', n: 'la distance entre le mur et le pied de l\'échelle' } },
      sch: { type: 'triangle', pts: { M: [150, 40], P: [150, 215], S: [285, 215], T: [400, 215] }, noms: { M: 'le haut de l\'échelle', P: 'le bas du mur', S: 'le pied de l\'échelle', T: 'un point du sol' }, traits: [[60, 215, 430, 215], [150, 8, 150, 215]], tri: 'MPS', droit: 'P', long: { MS: 'L', PS: 'd', MP: '?' } }, outil: 'on cherche une longueur dans un triangle',
      est: [d, L, 'L\'échelle est presque droite : elle monte plus haut que cela.', 'Une échelle de ' + nb(L) + ' m ne peut pas monter plus haut que sa propre longueur.', [0, 10]],
      lignes: o.L, r: { R: { u: 'm', n: 'la hauteur atteinte' } }, donne: { id: 'R', v: o.v, env: !o.ex }, voies: [],
      ph: ['L\'échelle touche le mur à', '@', 'de hauteur.'], h: { lire: 'Un mur vertical et un sol plat forment un angle particulier.', schema: 'L\'échelle est un des trois côtés. Est-elle en face de l\'angle droit ?', estimer: 'La hauteur est un peu plus petite que l\'échelle.', calculer: 'Ici, l\'hypoténuse est déjà connue.' } };
  });
  pb('4-remise', '4e', 'L\'enceinte en promotion', 'boombox', 2, true, function () {
    var P0 = pick([60, 80, 120, 140, 160]), p = pick([15, 20, 25, 30, 35]);
    return { txt: 'Une enceinte coûte {P}. Pendant les soldes, le magasin fait une remise de {p}. Elle est garantie {{2 ans}}. <<Quel est le nouveau prix de l\'enceinte ?>>',
      d: { P: { v: P0, u: '€', n: 'le prix avant les soldes', plus: [{ id: 'c', v: 100, u: '%', n: 'le prix entier' }] }, p: { v: p, u: '%', n: 'la remise' } }, inu: ['La garantie ne change pas le prix.'],
      sch: { type: 'tableau', l: ['Prix (en €)', 'Pourcentage (en %)'], leurre: ['Garantie (en années)'], cols: [['P', 'c'], ['', 'p']], ou: [['P', 'c'], ['?', '']] }, outil: 'un pourcentage se lit dans un tableau de proportionnalité',
      est: [P0 * 0.4, P0, 'La remise est loin d\'être aussi grande.', 'Avec une remise, le prix baisse.', [0, 200]],
      r: { un: { u: '€', n: '1 % du prix' }, pc: PC, k: { u: '', n: 'le pourcentage écrit en nombre' }, m: { u: '€', n: 'le montant de la remise' }, q: { u: '%', n: 'le pourcentage à payer' }, pcq: PC, kq: { u: '', n: 'le pourcentage écrit en nombre' }, R: { u: '€', n: 'le nouveau prix' } },
      voies: suite(prop('c', 'P', 'p', 'm'), [[['−', 'P', 'm', 'R']]]).concat(suite([[['−', 'c', 'p', 'q']]], [[['÷', 'P', 'c', 'un'], ['×', 'un', 'q', 'R']], [['×', 'P', 'q', 'pcq'], ['÷', 'pcq', 'c', 'R']], [['÷', 'q', 'c', 'kq'], ['×', 'P', 'kq', 'R']]])),
      pieges: [['−', 'P', 'p', 'Tu retires ' + p + ' € au lieu de ' + p + ' %. Il faut d\'abord savoir combien d\'euros cela représente.'], ['÷', 'P', 'p', 'Diviser par ' + p + ' ne donne pas ' + p + ' %. « Pour cent » veut dire « sur 100 ».']],
      ph: ['L\'enceinte coûte maintenant', '@', '.'], h: { lire: 'Attention à ce qui ne parle pas de prix.', schema: '100 % correspond au prix entier.', estimer: 'Combien font 10 % du prix ? Et la remise ?', calculer: 'Deux chemins : le montant de la remise, ou le pourcentage qu\'il reste à payer.' } };
  });
  pb('4-fuite', '4e', 'Le robinet qui goutte', 'garden_hose_wall_mounted_01', 2, true, function () {
    var a = pick([4, 5, 6, 8, 12]), pr = pick([8, 9]);
    return { txt: 'Au jardin partagé, un tuyau perd {a} d\'eau {m}. Le réparer coûterait {{' + pr + ' €}}. <<Combien de litres d\'eau sont perdus en {j} ?>>',
      d: { a: { v: a, u: 'mL', n: 'l\'eau perdue en 1 min' }, m: { v: 1, u: 'min', t: 'chaque minute', n: 'la durée pour ' + a + ' mL' }, j: { v: 24, u: 'h', t: 'une journée entière', q: 'Une journée entière dure combien d\'heures ?', r: 24, n: 'la durée de la fuite', dansq: 1 } }, inu: ['Le prix de la réparation ne dit rien sur l\'eau perdue.'],
      sch: { type: 'tableau', l: ['Volume d\'eau', 'Durée'], leurre: ['Prix de la réparation'], cols: [['a', 'm'], ['?', 'j']] }, outil: 'l\'eau perdue est proportionnelle à la durée',
      est: [0.5, 100, 'Une journée compte plus de mille minutes : la fuite donne plus que cela.', 'C\'est le volume d\'une baignoire ou plus. La fuite est toute petite.', [0, 120]], uest: 'L',
      r: { j2: { u: 'min', n: 'la durée d\'une journée en minutes' }, v: { u: 'mL', n: 'l\'eau perdue en une journée, en mL' }, w: { u: 'mL', n: 'l\'eau perdue en 1 h' }, k: { u: 'min', n: 'les minutes dans 1 h' }, R: { u: 'L', n: 'l\'eau perdue en une journée' } },
      voies: [[['→', 'j', 'min', 'j2'], ['×', 'a', 'j2', 'v'], ['→', 'v', 'L', 'R']], [['×', 'j', 60, 'j2'], ['×', 'a', 'j2', 'v'], ['÷', 'v', 1000, 'R']], [['×', 'a', 60, 'w'], ['×', 'w', 'j', 'v'], ['→', 'v', 'L', 'R']]], strict: 1,
      pieges: [['×', 'a', 'j', 'Tu multiplies des mL par minute par des heures. Combien y a-t-il de minutes dans la journée ?']],
      ph: ['Le tuyau perd', '@', 'd\'eau en une journée.'], h: { lire: 'La question contient aussi une donnée.', schema: 'Première colonne : ce qu\'on sait pour une minute.', estimer: 'Une journée, c\'est un peu moins de 1 500 minutes.', calculer: 'Mets les durées dans la même unité. L\'unité de la réponse est dans la question.' } };
  });
  pb('4-moyenne', '4e', 'La note qu\'il faut', 'schooldesk_01', 2, false, function () {
    var m, a, b, c, r; do { m = ri(11, 14); a = ri(8, 16); b = ri(8, 16); c = ri(7, 15); r = 4 * m - a - b - c; } while (r < 9 || r > 19 || a === b || r === m || b === c || a === c);
    return { txt: 'Ce trimestre, Lina a déjà obtenu {a}, {b} et {c} sur {{20}} en maths. Il reste un contrôle, pour un total de {n} notes. <<Quelle note doit-elle obtenir au dernier contrôle pour avoir {m} de moyenne ?>>',
      d: { a: { v: a, u: 'points', t: nb(a), n: 'la première note' }, b: { v: b, u: 'points', t: nb(b), n: 'la deuxième note' }, c: { v: c, u: 'points', t: nb(c), n: 'la troisième note' }, n: { v: 4, u: 'notes', t: 'quatre', n: 'le nombre de notes' }, m: { v: m, u: 'points', t: nb(m), n: 'la moyenne voulue', dansq: 1 } }, inu: ['Toutes les notes sont sur 20 : ce nombre n\'entre pas dans le calcul.'],
      sch: { type: 'barres', rows: [{ nom: 'Les vraies notes', parts: ['a', 'b', 'c', '?'], total: '' }, { nom: 'Quatre fois la moyenne', parts: ['m', 'm', 'm', 'm'], total: '' }] }, outil: 'les quatre notes ont le même total que quatre fois la moyenne',
      est: [0, 20, 'Une note est toujours positive.', 'Une note sur 20 ne dépasse pas 20.', [0, 25]],
      r: { t: { u: 'points', n: 'le total de points nécessaire' }, ab: { u: 'points', n: 'le total des deux premières notes' }, bc: { u: 'points', n: 'le total de deux notes' }, ac: { u: 'points', n: 'le total de deux notes' }, s: { u: 'points', n: 'les points déjà obtenus' }, x: { u: 'points', n: 'ce qui manque après une note' }, y: { u: 'points', n: 'ce qui manque après deux notes' }, R: { u: 'points', n: 'la note à obtenir' } },
      voies: [[['×', 'm', 'n', 't'], ['+', 'a', 'b', 'ab'], ['+', 'ab', 'c', 's'], ['−', 't', 's', 'R']], [['×', 'm', 'n', 't'], ['+', 'b', 'c', 'bc'], ['+', 'bc', 'a', 's'], ['−', 't', 's', 'R']], [['×', 'm', 'n', 't'], ['+', 'a', 'c', 'ac'], ['+', 'ac', 'b', 's'], ['−', 't', 's', 'R']], [['×', 'm', 'n', 't'], ['−', 't', 'a', 'x'], ['−', 'x', 'b', 'y'], ['−', 'y', 'c', 'R']]],
      pieges: [['×', 'm', 3, 'Il y aura quatre notes, pas trois.'], ['÷', 's', 'n', 'Tu divises trois notes par quatre. Cherche plutôt le total de points à atteindre.'], ['÷', 's', 3, 'C\'est la moyenne actuelle. Cherche plutôt le total de points à atteindre.']],
      ph: ['Lina doit obtenir', '@', 'au dernier contrôle.'], h: { lire: 'Une donnée est dans la question, une autre est écrite en lettres.', schema: 'Les deux barres ont la même longueur.', estimer: 'Ses notes sont-elles plutôt au-dessus ou au-dessous de la moyenne voulue ?', calculer: 'Quel total de points faut-il pour avoir cette moyenne ?' } };
  });
  pb('4-raccourci', '4e', 'Le raccourci du parc', 'painted_wooden_bench', 3, true, function () {
    var T = pick([[90, 120], [60, 80], [80, 150], [120, 160], [50, 120], [70, 240], [75, 100], [60, 175], [90, 216], [105, 140]]), a = T[0], b = T[1], o = pyth('ABC', 'B', { AB: ['a', a], BC: ['b', b] }, 'AC', 'm', 0), t = pick([5, 6]);
    return { txt: 'Un parc a la forme d\'un rectangle de {b} de long et {a} de large. Pour aller d\'un coin au coin opposé, Sacha longe d\'habitude deux côtés. Aujourd\'hui, il coupe tout droit à travers la pelouse. Il a rendez-vous dans {{' + t + ' minutes}}. <<Combien de mètres gagne-t-il en coupant ?>>',
      d: { b: { v: b, u: 'm', n: 'la longueur du parc' }, a: { v: a, u: 'm', n: 'la largeur du parc' } }, inu: ['L\'heure du rendez-vous ne change pas les distances.'],
      sch: { type: 'triangle', pts: { A: [80, 40], B: [80, 210], C: [350, 210], D: [350, 40] }, noms: { A: 'un coin du parc', B: 'un coin du parc', C: 'le coin opposé à A', D: 'un coin du parc' }, traits: [[80, 40, 350, 40], [350, 40, 350, 210], [350, 210, 80, 210], [80, 210, 80, 40]], tri: 'ABC', droit: 'B', long: { AB: 'a', BC: 'b', AC: '?' } }, outil: 'on cherche une longueur dans un triangle',
      est: [1, a + b, 'Couper fait forcément gagner du chemin.', 'Il ne peut pas gagner plus que le trajet entier.', [0, 350]],
      lignes: o.L, r: { D: { u: 'm', n: 'la longueur du raccourci' }, s: { u: 'm', n: 'le chemin habituel' }, x: { u: 'm', n: 'une étape du calcul' }, x2: { u: 'm', n: 'une étape du calcul' }, R: { u: 'm', n: 'le chemin gagné' } }, donne: { id: 'D', v: o.v },
      voies: [[['+', 'a', 'b', 's'], ['−', 's', 'D', 'R']]], pieges: [], finaux: [[o.v, 'C\'est la longueur du raccourci. La question demande ce que Sacha gagne.'], [a + b, 'C\'est le chemin habituel. La question demande ce que Sacha gagne.'], [o.v - b, 'D\'habitude, Sacha longe deux côtés, pas un seul.'], [a + b + o.v, 'Gagner du chemin, c\'est comparer les deux trajets.']],
      ph: ['Sacha gagne', '@', 'en coupant à travers la pelouse.'], h: { lire: 'Que veut dire « gagner des mètres » ?', schema: 'Le raccourci et deux côtés du parc forment un triangle.', estimer: 'Le raccourci est un peu plus long que le grand côté.', calculer: 'Calcule la longueur du raccourci, puis compare les deux trajets.' } };
  });
  pb('4-club', '4e', 'La carte du club', 'dartboard', 3, false, function () {
    var n, s, c, q; do { n = pick([8, 9, 10, 12]); s = pick([7, 8, 9]); c = pick([20, 24, 25, 30]); q = pick([3, 4, 5]); } while (n * s - c - n * q < 5);
    return { txt: 'Au club de fléchettes, une séance coûte {s}. Avec la carte d\'adhérent, vendue {c}, chaque séance ne coûte plus que {q}. Yanis prévoit de venir {n} fois cette année. Il a {{13 ans}}. <<Combien économise-t-il en prenant la carte ?>>',
      d: { s: { v: s, u: '€', n: 'le prix d\'une séance sans carte' }, c: { v: c, u: '€', n: 'le prix de la carte' }, q: { v: q, u: '€', n: 'le prix d\'une séance avec la carte' }, n: { v: n, u: 'séances', t: nb(n), n: 'le nombre de séances' } }, inu: ['Son âge ne change pas les prix.'],
      sch: { type: 'barres', rows: [{ nom: 'Sans carte', parts: [''], total: '' }, { nom: 'Avec la carte (carte, séances, économie)', parts: ['c', '', '?'], total: '' }] }, outil: 'on compare deux dépenses, l\'une sous l\'autre',
      est: [1, n * s, 'La carte est intéressante : l\'économie n\'est pas nulle.', 'Il ne peut pas économiser plus que le prix sans carte.', [0, 150]],
      r: { a: { u: '€', n: 'le prix total sans carte' }, b: { u: '€', n: 'le prix des séances avec la carte' }, t: { u: '€', n: 'le prix total avec la carte' }, e: { u: '€', n: 'l\'économie sur une séance' }, f: { u: '€', n: 'l\'économie sur toutes les séances' }, g: { u: '€', n: 'une étape du calcul' }, R: { u: '€', n: 'l\'économie de Yanis' } },
      voies: [[['×', 'n', 's', 'a'], ['×', 'n', 'q', 'b'], ['+', 'b', 'c', 't'], ['−', 'a', 't', 'R']], [['−', 's', 'q', 'e'], ['×', 'e', 'n', 'f'], ['−', 'f', 'c', 'R']]], pieges: [],
      finaux: [[n * (s - q), 'As-tu payé la carte ?'], [n * s, 'C\'est le prix sans la carte. On demande l\'économie.'], [n * q + c, 'C\'est le prix avec la carte. On demande l\'économie.'], [Math.abs(n * s - n * (q + c)), 'La carte se paie une seule fois, pas à chaque séance.']],
      ph: ['Yanis économise', '@', 'en prenant la carte.'], h: { lire: 'Combien de fois paie-t-on la carte ?', schema: 'Une barre par formule, pour le même nombre de séances.', estimer: 'À peu près combien paierait-il sans la carte ?', calculer: 'Calcule la dépense de chaque formule.' } };
  });
  pb('4-carte', '4e', 'La randonnée sur la carte', 'seadogs_compass', 3, true, function () {
    var k = pick([250, 500]), cm = k === 250 ? pick([6.4, 8, 9.6, 7.2]) : pick([5.6, 6.4, 8.8]), v = cm === 8 ? 5 : 4, km = cm * k / 1000, dn = pick([180, 240]);
    return { txt: 'Sur la carte de la randonnée, {c1} représente {k} sur le terrain. Le sentier mesure {cm} sur la carte et grimpe de {{' + dn + ' m}}. Le groupe marche à {v} de moyenne. <<Combien de minutes la randonnée va-t-elle durer ?>>',
      d: { c1: { v: 1, u: 'cm', n: '1 cm sur la carte' }, k: { v: k, u: 'm', n: 'la distance réelle pour 1 cm' }, cm: { v: cm, u: 'cm', n: 'la longueur du sentier sur la carte' }, v: { v: v, u: 'km', t: v + '\u00a0km/h', q: 'À ' + v + ' km/h, on parcourt ' + v + ' km en combien de minutes ?', r: 60, n: 'la distance parcourue en 60 min', plus: [{ id: 'h', v: 60, u: 'min', n: 'la durée pour ' + v + ' km' }] } }, inu: ['Le dénivelé n\'entre pas dans le calcul : la vitesse moyenne en tient déjà compte.'],
      sch: { type: 'tableau', l: ['Distance sur la carte', 'Distance réelle'], leurre: ['Dénivelé'], cols: [['c1', 'k'], ['cm', '']] }, outil: 'les distances sur la carte sont proportionnelles aux distances réelles',
      est: [5, 180, 'On ne traverse pas un sentier de plusieurs kilomètres si vite.', 'À cette vitesse, on ferait bien plus de chemin en trois heures.', [0, 240]],
      r: { d: { u: 'm', n: 'la longueur réelle du sentier' }, d2: { u: 'km', n: 'la longueur réelle en km' }, un: { u: 'min', n: 'le temps pour 1 km' }, pc: PC, kk: { u: '', n: 'le quotient des deux distances' }, R: { u: 'min', n: 'la durée de la randonnée' } },
      voies: suite([[['×', 'cm', 'k', 'd'], ['→', 'd', 'km', 'd2']]], [[['÷', 'h', 'v', 'un'], ['×', 'un', 'd2', 'R']], [['×', 'h', 'd2', 'pc'], ['÷', 'pc', 'v', 'R']], [['÷', 'd2', 'v', 'kk'], ['×', 'kk', 'h', 'R']]]), pieges: [],
      finaux: [[km * v, 'Avec un tableau distance / temps, on ne multiplie pas ces deux nombres. Combien de temps pour 1 km ?'], [km / v, 'C\'est une durée en heures. La question demande des minutes.']],
      ph: ['La randonnée va durer', '@', '.'], h: { lire: 'La carte donne une correspondance, la vitesse en donne une autre.', schema: 'Commence par la carte : à quoi correspond 1 cm ?', estimer: 'Le sentier fait quelques kilomètres. Combien de temps pour un seul ?', calculer: 'Deux tableaux à la suite : la carte, puis distance et temps.' } };
  });

  /* ═══════════════════════════ 3e ═══════════════════════════ */
  pb('3-licencies', '3e', 'Le club qui grandit', 'baseball_01', 1, true, function () {
    var N = pick([150, 200, 250, 120, 180]), p = pick([10, 20, 30, 40]); 
    return { txt: 'L\'an dernier, un club de baseball comptait {N} licenciés, dont {{35 filles}}. Cette année, le nombre de licenciés a augmenté de {p}. <<Combien le club compte-t-il de licenciés cette année ?>>',
      d: { N: { v: N, u: 'licenciés', t: nb(N), n: 'les licenciés de l\'an dernier', plus: [{ id: 'c', v: 100, u: '%', n: 'tous les licenciés de l\'an dernier' }] }, p: { v: p, u: '%', n: 'l\'augmentation' } }, inu: ['On cherche tous les licenciés : la part des filles ne sert pas.'],
      sch: { type: 'tableau', l: ['Nombre de licenciés', 'Pourcentage (en %)'], leurre: ['Nombre de filles'], cols: [['N', 'c'], ['', 'p']], ou: [['N', 'c'], ['?', '']] }, outil: 'un pourcentage se lit dans un tableau de proportionnalité',
      est: [N, 2 * N, 'Le nombre a augmenté : il est plus grand que l\'an dernier.', 'Ce serait plus du double. L\'augmentation est bien plus petite.', [0, 500]],
      r: { un: { u: 'licenciés', n: '1 % des licenciés' }, pc: PC, k: { u: '', n: 'le pourcentage écrit en nombre' }, m: { u: 'licenciés', n: 'les nouveaux licenciés' }, q: { u: '%', n: 'le pourcentage de cette année' }, pcq: PC, kq: { u: '', n: 'le pourcentage écrit en nombre' }, R: { u: 'licenciés', n: 'les licenciés de cette année' } },
      voies: suite(prop('c', 'N', 'p', 'm'), [[['+', 'N', 'm', 'R']]]).concat(suite([[['+', 'c', 'p', 'q']]], [[['÷', 'N', 'c', 'un'], ['×', 'un', 'q', 'R']], [['×', 'N', 'q', 'pcq'], ['÷', 'pcq', 'c', 'R']], [['÷', 'q', 'c', 'kq'], ['×', 'N', 'kq', 'R']]])),
      pieges: [['+', 'N', 'p', 'Tu ajoutes ' + p + ' licenciés au lieu de ' + p + ' %. Combien de personnes cela représente-t-il ?'], ['÷', 'N', 'p', 'Diviser par ' + p + ' ne donne pas ' + p + ' %. « Pour cent » veut dire « sur 100 ».']],
      ph: ['Le club compte', '@', 'cette année.'], faux: 'de plus.', h: { lire: 'Un des nombres décrit un autre groupe.', schema: '100 % correspond à l\'an dernier.', estimer: 'Combien font 10 % des licenciés ?', calculer: 'Deux chemins : le nombre de nouveaux, ou le pourcentage total de cette année.' } };
  });
  pb('3-arbre', '3e', 'La hauteur de l\'arbre', 'tree_small_02', 1, true, function () {
    var b = pick([1.2, 1.5, 1.6]), o = pick([2, 2.5]), O = pick([8, 9, 10, 12, 14]), t = thales('S', 'A', 'T', 'P', 'H', { SA: ['O', O], SP: ['o', o], PH: ['b', b] }, 'AT', 'm', 1);
    return { txt: 'Pour connaitre la hauteur d\'un arbre, Aya plante un bâton vertical de {b}. L\'ombre du bâton mesure {o}. Au même moment, l\'ombre de l\'arbre mesure {O} et les deux ombres se terminent au même point. L\'arbre a été planté il y a {{15 ans}}. <<Quelle est la hauteur de l\'arbre ?>> Arrondis au dixième de mètre.',
      d: { b: { v: b, u: 'm', n: 'la hauteur du bâton' }, o: { v: o, u: 'm', n: 'l\'ombre du bâton' }, O: { v: O, u: 'm', n: 'l\'ombre de l\'arbre' } }, inu: ['L\'âge de l\'arbre ne donne pas sa hauteur.'],
      sch: { type: 'thales', pts: { S: [40, 215], P: [150, 215], H: [150, 150], A: [360, 215], T: [360, 26] }, noms: { S: 'le bout des ombres', P: 'le pied du bâton', H: 'le haut du bâton', A: 'le pied de l\'arbre', T: 'le sommet de l\'arbre' }, traits: [[20, 215, 420, 215], [40, 215, 360, 26], [150, 215, 150, 150], [360, 215, 360, 26]], petit: 'SPH', grand: 'SAT', long: { PH: 'b', SP: 'o', SA: 'O', AT: '?' } }, outil: 'deux triangles se forment, avec deux côtés parallèles',
      est: [b, 40, 'L\'arbre a une bien plus grande ombre que le bâton : il est plus haut.', 'C\'est la hauteur d\'un immeuble de 13 étages.', [0, 50]],
      lignes: t.L, r: { R: { u: 'm', n: 'la hauteur de l\'arbre' } }, donne: { id: 'R', v: t.v }, voies: [],
      ph: ['L\'arbre mesure', '@', 'de haut.'], faux: 'de large.', h: { lire: 'Trois longueurs sont utiles.', schema: 'Les deux triangles ont un sommet en commun : le bout des ombres.', estimer: 'Combien de fois l\'ombre de l\'arbre est-elle plus grande que celle du bâton ?', calculer: 'Le grand triangle en haut, le petit en bas.' } };
  });
  pb('3-tirelire', '3e', 'La cagnotte des trois cousins', 'treasure_chest', 1, true, function () {
    var x = ri(12, 24), k = pick([4, 6, 8, 10]), T = 4 * x + k;
    return { txt: 'Trois cousins ont mis de l\'argent dans une cagnotte. Tom a mis {k} de plus que Lina. Sofia a mis {d} de ce que Lina a mis. En tout, il y a {T}. <<Combien Lina a-t-elle mis dans la cagnotte ?>>',
      d: { k: { v: k, u: '€', n: 'ce que Tom a mis en plus de Lina' }, d: { v: 2, u: 'fois', t: 'le double', n: 'Sofia par rapport à Lina' }, T: { v: T, u: '€', n: 'la cagnotte entière' } },
      sch: { type: 'barres', rows: [{ nom: 'Lina', parts: ['x'], total: '' }, { nom: 'Tom', parts: ['x', 'k'], total: '' }, { nom: 'Sofia', parts: ['x', 'x'], total: '' }], tout: 'T', plus: [{ id: 'x', t: 'x' }], sansq: 1, dit: 'Ici, ce qu\'on cherche s\'appelle x : c\'est ce que Lina a mis.' }, outil: 'on compare trois parts à celle de Lina',
      est: [1, T / 3, 'Lina a mis quelque chose.', 'Lina est celle qui a mis le moins : elle a mis moins d\'un tiers du total.', [0, 120]],
      lignes: equation({ o: ['le nombre de cousins', 'le nombre d\'euros mis par Lina', 'le nombre d\'euros dans la cagnotte'], r: 'le nombre d\'euros mis par Lina', e: 'x désigne ce que l\'on cherche.' },
        [{ t: 'Tom a mis [0] et Sofia a mis [1].', tr: [{ o: ['x + ' + k, k + 'x', 'x − ' + k], r: 'x + ' + k, e: '« De plus » : on part de ce que Lina a mis, et on ajoute.' }, { o: ['x + 2', '2x', 'x²'], r: '2x', e: 'Le double de x, c\'est x + x.' }] }, { t: 'La cagnotte contient x + (x + ' + k + ') + 2x = [0]x + [1].', tr: [{ v: 4, e: 'Compte les morceaux x dans tes trois barres.' }, { v: k, e: 'Quel morceau n\'est pas un x ?' }] }],
        '4x + ' + k + ' = ' + T, [{ eq: ['4x', '+ ' + k, T], o: ['+ ' + k, k + '', '4x'], ent: '+ ' + k, ee: 'On veut isoler 4x : quel terme le gêne ? Entoure-le avec son signe.', ops: ['− ' + k, '+ ' + k, '÷ 4'], op: '− ' + k, eo: 'Quelle opération fait disparaitre « + ' + k + ' » ?', apres: '4x', v: 4 * x }, { eq: ['4x', '', 4 * x], o: ['4', '− 4', 'x'], ent: '4', ee: 'Il reste un nombre collé à x.', ops: ['− 4', '÷ 4', '× 4'], op: '÷ 4', eo: '4x veut dire 4 × x. Quelle opération défait une multiplication ?', apres: 'x', v: x }]),
      r: { R: { u: '€', n: 'ce que Lina a mis' } }, donne: { id: 'R', v: x }, voies: [],
      ph: ['Lina a mis', '@', 'dans la cagnotte.'], faux: 'de plus que Tom.', h: { lire: 'Une donnée est écrite en lettres.', schema: 'Commence par Lina : un seul morceau x. Les deux autres se construisent à partir d\'elle.', estimer: 'Si les trois avaient mis pareil, ce serait un tiers.', calculer: 'Appuie-toi sur tes barres : combien de x en tout ?' } };
  });
  pb('3-cocktail', '3e', 'Le jus de la fête', 'food_lime_01', 1, false, function () {
    var F = pick([[3, 2], [3, 1], [4, 1], [2, 3]]), n = F[0] + F[1], V = pick(n === 5 ? [2, 3, 1.5] : [2, 1, 3]), a = [], i; for (i = 0; i < n; i++) a.push('');
    return { txt: 'Pour la fête, Sacha prépare {V} d\'un mélange de jus d\'orange et de jus de citron vert, dans le ratio {r}. Il a acheté {{12 gobelets}}. <<Combien de centilitres de jus d\'orange lui faut-il ?>>',
      d: { V: { v: V, u: 'L', n: 'le volume du mélange' }, r: { v: 0, u: '', t: F[0] + '\u00a0:\u00a0' + F[1], etiq: F[0] + ' : ' + F[1], ratio: F, n: 'le ratio orange : citron vert' } }, inu: ['Le nombre de gobelets ne change pas le mélange.'],
      sch: { type: 'barres', rows: [{ nom: 'Le mélange', parts: a, total: 'V', prendre: F[0], sous: '?' }] }, outil: 'le mélange est fait de parts égales',
      est: [1, V * 100, 'Il faut un peu de jus d\'orange.', 'Le jus d\'orange n\'est qu\'une partie du mélange.', [0, 400]], uest: 'cL',
      r: { V2: { u: 'cL', n: 'le volume du mélange en cL' }, n: { u: 'parts', n: 'le nombre de parts en tout' }, un: { u: 'cL', n: 'une part' }, R: { u: 'cL', n: 'le jus d\'orange' } },
      voies: [[['→', 'V', 'cL', 'V2'], ['+', F[0], F[1], 'n'], ['÷', 'V2', 'n', 'un'], ['×', 'un', F[0], 'R']]],
      pieges: [['÷', 'V2', F[0], 'Tu partages en ' + F[0] + '. Il faut compter toutes les parts : orange et citron vert.'], ['÷', 'V2', 2, 'Moitié-moitié, ce serait le ratio 1 : 1.']],
      ph: ['Il faut', '@', 'de jus d\'orange.'], faux: 'de jus de citron vert.', h: { lire: 'Le ratio compte comme une seule donnée.', schema: 'Combien de parts en tout ? Colorie celles du jus d\'orange.', estimer: 'Y a-t-il plus ou moins de la moitié d\'orange ?', calculer: 'Que vaut une seule part ?' } };
  });
  pb('3-orage', '3e', 'L\'orage qui approche', 'pastic_torch_6v', 2, false, function () {
    var s = pick([4, 5, 6, 8, 9, 11, 12]), te = pick([18, 21, 24]);
    return { txt: 'Un soir d\'orage, il fait {{' + te + ' °C}}. Noé voit un éclair et entend le tonnerre {s} plus tard. Le son parcourt {v} {u}. <<À combien de kilomètres de Noé la foudre est-elle tombée ?>>',
      d: { s: { v: s, u: 's', n: 'le temps entre l\'éclair et le tonnerre' }, v: { v: 340, u: 'm', n: 'la distance parcourue par le son en 1 s' }, u: { v: 1, u: 's', t: 'par seconde', n: 'la durée pour 340 m' } }, inu: ['La température ne sert pas ici.'],
      sch: { type: 'tableau', l: ['Distance', 'Temps (en s)'], leurre: ['Température'], cols: [['v', 'u'], ['?', 's']] }, outil: 'la distance parcourue par le son est proportionnelle au temps',
      est: [0.35, 20, 'En une seule seconde, le son fait déjà 340 m.', 'Le son mettrait environ une minute pour venir de si loin.', [0, 25]], uest: 'km',
      r: { m: { u: 'm', n: 'la distance en mètres' }, v2: { u: 'km', n: 'la distance en 1 s, en km' }, R: { u: 'km', n: 'la distance de la foudre' } },
      voies: [[['×', 'v', 's', 'm'], ['→', 'm', 'km', 'R']], [['×', 'v', 's', 'm'], ['÷', 'm', 1000, 'R']]], strict: 1,
      pieges: [['÷', 'v', 's', 'Plus on attend le tonnerre, plus la foudre est loin : la distance ne diminue pas.'], ['+', 'v', 's', 'Le son fait 340 m à chaque seconde.']],
      ph: ['La foudre est tombée à', '@', 'de Noé.'], h: { lire: '« Par seconde » donne aussi une information.', schema: 'Première colonne : ce que fait le son en une seconde.', estimer: 'En 3 secondes, le son fait environ 1 km.', calculer: 'Relis l\'unité demandée dans la question.' } };
  });
  pb('3-soldes', '3e', 'Le prix d\'avant', 'camera_01', 2, true, function () {
    var A = pick([60, 80, 120, 140, 160, 240]), p = pick([20, 25, 30, 40]), B = arr(A * (100 - p) / 100, 2);
    return { txt: 'Après une remise de {p}, un appareil photo d\'occasion coûte {B}. Il pèse {{450 g}}. <<Combien coûtait-il avant la remise ?>>',
      d: { p: { v: p, u: '%', n: 'la remise' }, B: { v: B, u: '€', n: 'le prix après la remise', plus: [{ id: 'c', v: 100, u: '%', n: 'le prix d\'avant' }] } }, inu: ['La masse de l\'appareil ne donne pas son prix.'],
      sch: { type: 'tableau', l: ['Prix (en €)', 'Pourcentage (en %)'], leurre: ['Masse (en g)'], cols: [['?', 'c'], ['B', '']] }, outil: 'un pourcentage se lit dans un tableau de proportionnalité',
      est: [B, 3 * B, 'Avant la remise, l\'appareil coûtait plus cher.', 'La remise n\'est pas si grande.', [0, 400]],
      r: { q: { u: '%', n: 'le pourcentage du prix d\'avant que l\'on paie' }, un: { u: '€', n: '1 % du prix d\'avant' }, pc: PC, k: { u: '', n: 'le quotient des deux pourcentages' }, kq: { u: '', n: 'le pourcentage écrit en nombre' }, R: { u: '€', n: 'le prix d\'avant' } },
      voies: suite([[['−', 'c', 'p', 'q']]], prop('q', 'B', 'c', 'R').concat([[['÷', 'q', 'c', 'kq'], ['÷', 'B', 'kq', 'R']]])),
      pieges: [['×', 'B', 'p', 'Tu prends la remise sur le prix d\'après. Elle a été calculée sur le prix d\'avant.'], ['+', 'B', 'p', 'Tu ajoutes des euros et des pourcentages.'], ['+', 'c', 'p', 'Une remise fait baisser : le prix payé représente moins de 100 %.']],
      ph: ['L\'appareil photo coûtait', '@', 'avant la remise.'], h: { lire: 'Le prix donné est-il celui d\'avant ou celui d\'après ?', schema: 'Le prix d\'avant correspond à 100 %.', estimer: 'Le prix d\'avant est un peu plus grand que le prix payé.', calculer: 'Le prix payé représente quel pourcentage du prix d\'avant ?' } };
  });
  pb('3-riviere', '3e', 'La largeur de la rivière', 'lifebuoy', 2, true, function () {
    var a = pick([6, 8, 10]), k = pick([1.5, 2, 2.5, 3]), c = pick([7, 9, 11, 12]), b = arr(a * k), t = thales('O', 'A', 'B', 'D', 'C', { OA: ['b', b], OD: ['a', a], CD: ['c', c] }, 'AB', 'm', 1);
    return { txt: 'Pour connaitre la largeur [AB] d\'une rivière, des élèves plantent des piquets en O, C et D. Les points A, O, D sont alignés, les points B, O, C aussi. Les droites (AB) et (CD) sont parallèles. Ils mesurent OA = {b}, OD = {a} et CD = {c}. L\'eau est à {{14 °C}}. <<Quelle est la largeur de la rivière ?>>',
      d: { b: { v: b, u: 'm', n: 'la longueur OA' }, a: { v: a, u: 'm', n: 'la longueur OD' }, c: { v: c, u: 'm', n: 'la longueur CD' } }, inu: ['La température de l\'eau ne donne pas la largeur.'],
      sch: { type: 'thales', pts: { O: [225, 135], A: [90, 40], B: [90, 215], D: [330, 209], C: [330, 73] }, noms: { O: 'le piquet du milieu', A: 'une rive', B: 'l\'autre rive', D: 'un piquet', C: 'un piquet' }, traits: [[90, 40, 330, 209], [90, 215, 330, 73], [90, 40, 90, 215], [330, 73, 330, 209]], petit: 'ODC', grand: 'OAB', long: { OA: 'b', OD: 'a', CD: 'c', AB: '?' } }, outil: 'deux triangles se touchent par un sommet, avec deux côtés parallèles',
      est: [c, 60, '[AB] est dans le grand triangle : il est plus grand que [CD].', 'C\'est beaucoup trop : compare OA et OD.', [0, 80]],
      lignes: t.L, r: { R: { u: 'm', n: 'la largeur de la rivière' } }, donne: { id: 'R', v: t.v }, voies: [],
      ph: ['La rivière mesure', '@', 'de large.'], h: { lire: 'Trois longueurs utiles, données avec leur nom.', schema: 'C\'est un papillon : une aile est le petit triangle, l\'autre est le grand.', estimer: 'OA est combien de fois plus grand que OD ?', calculer: 'Le grand triangle en haut, le petit en bas.' } };
  });
  pb('3-salle', '3e', 'La salle de jeux', 'gaming_console', 2, true, function () {
    var x = ri(6, 14), q = pick([2, 3, 4]), e = pick([2, 3]), s = q + e, C = e * x;
    return { txt: 'Dans une salle de jeux, on peut payer {s} l\'heure. On peut aussi prendre un abonnement à {C} et payer ensuite {q} l\'heure. La salle ferme à {{22 h}}. <<Pour combien d\'heures de jeu les deux formules coûtent-elles le même prix ?>>',
      d: { s: { v: s, u: '€', n: 'le prix d\'une heure sans abonnement' }, C: { v: C, u: '€', n: 'le prix de l\'abonnement' }, q: { v: q, u: '€', n: 'le prix d\'une heure avec l\'abonnement' } }, inu: ['L\'heure de fermeture ne change pas les prix.'],
      sch: { type: 'barres', rows: [{ nom: 'Sans abonnement', parts: ['sx'], total: '' }, { nom: 'Avec abonnement', parts: ['C', 'qx'], total: '' }], plus: [{ id: 'sx', t: s + 'x' }, { id: 'qx', t: q + 'x' }, { id: 'xx', t: C + 'x' }], sansq: 1, dit: 'Soit x le nombre d\'heures de jeu. Les deux barres doivent avoir la même longueur.' }, outil: 'on compare deux prix qui doivent être égaux',
      est: [1, 40, 'Au bout d\'une heure, l\'abonnement n\'est pas encore rentable.', 'L\'abonnement serait remboursé bien avant.', [0, 50]],
      lignes: equation({ o: ['le prix d\'une heure', 'le nombre d\'heures de jeu', 'le prix de l\'abonnement'], r: 'le nombre d\'heures de jeu', e: 'x désigne ce que l\'on cherche. Relis la question.' },
        [{ t: 'Sans abonnement, x heures coûtent [0]. Avec abonnement, elles coûtent [1].', tr: [{ o: ['x + ' + s, s + 'x', s + ''], r: s + 'x', e: 'On paie ' + s + ' € à chaque heure.' }, { o: [C + 'x + ' + q, C + ' + ' + q + 'x', (C + q) + 'x'], r: C + ' + ' + q + 'x', e: 'L\'abonnement se paie une seule fois. Les heures se paient à chaque fois.' }] }],
        s + 'x = ' + C + ' + ' + q + 'x', [{ eq: [s + 'x', '', C + ' + ' + q + 'x'], o: ['+ ' + q + 'x', C + '', s + ''], ent: '+ ' + q + 'x', ee: 'On regroupe les x du même côté : quel terme en x est à droite ? Entoure-le avec son signe.', ops: ['− ' + q + 'x', '+ ' + q + 'x', '− ' + q], op: '− ' + q + 'x', eo: 'Quelle opération fait disparaitre « + ' + q + 'x » ?', apres: e + 'x', v: C }, { eq: [e + 'x', '', C], o: [e + '', '− ' + e, 'x'], ent: e + '', ee: 'Il reste un nombre collé à x.', ops: ['− ' + e, '÷ ' + e, '× ' + e], op: '÷ ' + e, eo: e + 'x veut dire ' + e + ' × x. Quelle opération défait une multiplication ?', apres: 'x', v: x }]),
      r: { R: { u: 'heures', n: 'le nombre d\'heures' } }, donne: { id: 'R', v: x }, voies: [],
      ph: ['Les deux formules coûtent le même prix pour', '@', 'de jeu.'], h: { lire: 'Un des nombres est une heure de la journée, pas un prix.', schema: 'Combien coûtent x heures dans chaque formule ?', estimer: 'À chaque heure, combien gagne-t-on avec l\'abonnement ?', calculer: '« Le même prix » : les deux expressions sont égales.' } };
  });
  pb('3-allee', '3e', 'L\'allée du jardin', 'garden_gnome', 2, true, function () {
    var T = pick([[6, 8], [9, 12], [5, 12], [7, 24], [8, 15], [12, 16]]), p = pick([12, 14, 16, 18]), a = T[0], b = T[1], o = pyth('EFG', 'F', { EF: ['a', a], FG: ['b', b] }, 'EG', 'm', 1);
    return { txt: 'Un jardin rectangulaire mesure {a} sur {b}. On veut le traverser par une allée toute droite, d\'un coin au coin opposé. Les dalles coûtent {p} le mètre. On hésite entre {{3 couleurs}}. <<Combien l\'allée va-t-elle coûter ?>>',
      d: { a: { v: a, u: 'm', n: 'la largeur du jardin' }, b: { v: b, u: 'm', n: 'la longueur du jardin' }, p: { v: p, u: '€', n: 'le prix d\'un mètre d\'allée' } }, inu: ['La couleur ne change pas le prix.'],
      sch: { type: 'triangle', pts: { E: [90, 40], F: [90, 210], G: [340, 210], H: [340, 40] }, noms: { E: 'un coin du jardin', F: 'un coin du jardin', G: 'le coin opposé à E', H: 'un coin du jardin' }, traits: [[90, 40, 340, 40], [340, 40, 340, 210], [340, 210, 90, 210], [90, 210, 90, 40]], tri: 'EFG', droit: 'F', long: { EF: 'a', FG: 'b', EG: '?' } }, outil: 'l\'allée partage le jardin en deux triangles',
      est: [b * p, (a + b) * p, 'L\'allée est plus longue que le grand côté du jardin.', 'Même en longeant les deux côtés, on paierait moins.', [0, 800]],
      lignes: o.L, r: { D: { u: 'm', n: 'la longueur de l\'allée' }, R: { u: '€', n: 'le prix de l\'allée' } }, donne: { id: 'D', v: o.v }, voies: [[['×', 'D', 'p', 'R']]],
      pieges: [['+', 'D', 'p', 'Le prix est donné pour chaque mètre.'], ['÷', 'D', 'p', 'On paie ' + p + ' € à chaque mètre.'], ['×', 'a', 'p', 'L\'allée ne suit pas un côté du jardin.'], ['×', 'b', 'p', 'L\'allée ne suit pas un côté du jardin.']],
      ph: ['L\'allée va coûter', '@', '.'], h: { lire: 'La question parle d\'argent, mais il faudra d\'abord une longueur.', schema: 'L\'allée et deux côtés du jardin forment un triangle.', estimer: 'L\'allée est un peu plus longue que le grand côté.', calculer: 'D\'abord la longueur de l\'allée, ensuite son prix.' } };
  });
  pb('3-deuxfois', '3e', 'Hausse puis baisse', 'cassette_player', 3, true, function () {
    var A = pick([50, 80, 100, 120, 150, 200]), h = pick([10, 20, 30]), b; do { b = pick([10, 20, 30, 40]); } while ((100 + h) * (100 - b) >= 10000); var B = A * (100 + h) / 100, C = arr(B * (100 - b) / 100, 2);
    return { txt: 'En octobre, un lecteur de cassettes de collection coûte {A}. En novembre, le vendeur augmente son prix de {h}. En décembre, il annonce une remise de {b} sur ce nouveau prix. L\'objet date de {{1983}}. <<Combien d\'euros économise-t-on vraiment par rapport au prix d\'octobre ?>>',
      d: { A: { v: A, u: '€', n: 'le prix d\'octobre', plus: [{ id: 'c', v: 100, u: '%', n: 'un prix entier' }] }, h: { v: h, u: '%', n: 'la hausse de novembre' }, b: { v: b, u: '%', n: 'la remise de décembre' } }, inu: ['L\'année de fabrication ne change pas les prix.'],
      sch: { type: 'frise', rows: [{ nom: 'Le prix, mois après mois', points: ['A', '', ''], inter: ['h', 'b'] }] }, outil: 'le prix change deux fois de suite',
      est: [0, A, 'On a dit « économise » : le prix final est plus bas.', 'On ne peut pas économiser plus que le prix de départ.', [0, 250]],
      r: { un: { u: '€', n: '1 % du prix d\'octobre' }, m: { u: '€', n: 'la hausse en euros' }, q: { u: '%', n: 'le prix de novembre en pourcentage' }, kq: { u: '', n: 'le coefficient de la hausse' }, pc: PC, kh: { u: '', n: 'la hausse écrite en nombre' }, B: { u: '€', n: 'le prix de novembre' }, u2: { u: '€', n: '1 % du prix de novembre' }, w: { u: '%', n: 'le pourcentage à payer en décembre' }, kw: { u: '', n: 'le coefficient de la remise' }, pw: PC, kb: { u: '', n: 'la remise écrite en nombre' }, m2: { u: '€', n: 'la remise en euros' }, C: { u: '€', n: 'le prix de décembre' }, R: { u: '€', n: 'l\'économie réelle' } },
      voies: suite(suite([[['×', 'A', 'h', 'pc'], ['÷', 'pc', 'c', 'm'], ['+', 'A', 'm', 'B']], [['÷', 'A', 'c', 'un'], ['×', 'un', 'h', 'm'], ['+', 'A', 'm', 'B']], [['+', 'c', 'h', 'q'], ['÷', 'q', 'c', 'kq'], ['×', 'A', 'kq', 'B']]], [[['×', 'B', 'b', 'pw'], ['÷', 'pw', 'c', 'm2'], ['−', 'B', 'm2', 'C']], [['÷', 'B', 'c', 'u2'], ['×', 'u2', 'b', 'm2'], ['−', 'B', 'm2', 'C']], [['−', 'c', 'b', 'w'], ['÷', 'w', 'c', 'kw'], ['×', 'B', 'kw', 'C']]]), [[['−', 'A', 'C', 'R']]]), pieges: [],
      finaux: [[A * (b - h) / 100, 'On ne peut pas soustraire les pourcentages : la remise porte sur le prix de novembre, pas sur celui d\'octobre.'], [C, 'C\'est le prix de décembre. La question demande l\'économie.'], [B - C, 'C\'est l\'économie par rapport à novembre. La question parle d\'octobre.'], [B, 'C\'est le prix de novembre. L\'histoire continue.'], [A * b / 100, 'La remise porte sur le prix de novembre.']],
      ph: ['On économise vraiment', '@', 'par rapport à octobre.'], h: { lire: 'Relis bien : la remise porte sur quel prix ?', schema: 'Les prix vont sur les points, les pourcentages vont entre deux points.', estimer: 'La hausse a déjà mangé une partie de la remise.', calculer: 'Suis les mois dans l\'ordre : novembre, décembre, puis compare avec octobre.' } };
  });
  pb('3-terrain', '3e', 'Le terrain de sport', 'football', 3, true, function () {
    var l = ri(14, 32), k = pick([8, 10, 12, 14, 16]), P0 = 4 * l + 2 * k, g = pick([2, 3]);
    return { txt: 'Un terrain de sport rectangulaire est entouré d\'une clôture de {P} de long et de {{' + g + ' m}} de haut. Le terrain mesure {k} de plus en longueur qu\'en largeur. <<Quelle est la largeur du terrain ?>>',
      d: { P: { v: P0, u: 'm', n: 'la longueur de la clôture' }, k: { v: k, u: 'm', n: 'ce que la longueur a de plus que la largeur' } }, inu: ['La hauteur de la clôture ne sert pas : on s\'intéresse au tour.'],
      sch: { type: 'barres', rows: [{ nom: 'Le tour du terrain', parts: ['x', 'x', 'k', 'x', 'x', 'k'], total: 'P' }], plus: [{ id: 'x', t: 'x' }], sansq: 1, dit: 'Soit x la largeur, en mètres. Mets les quatre côtés bout à bout.' }, outil: 'on met les quatre côtés bout à bout',
      est: [1, P0 / 4, 'Un terrain est plus large que cela.', 'La largeur est le petit côté : elle fait moins d\'un quart du tour.', [0, 100]],
      lignes: equation({ o: ['le périmètre, en mètres', 'la largeur du terrain, en mètres', 'la longueur du terrain, en mètres'], r: 'la largeur du terrain, en mètres', e: 'x désigne ce que l\'on cherche.' },
        [{ t: 'La longueur du terrain est [0].', tr: [{ o: [k + 'x', 'x + ' + k, 'x − ' + k], r: 'x + ' + k, e: '« De plus » : on part de la largeur, et on ajoute.' }] }, { t: 'Le périmètre est x + (x + ' + k + ') + x + (x + ' + k + ') = [0]x + [1].', tr: [{ v: 4, e: 'Combien de fois x apparait-il ?' }, { v: 2 * k, e: 'Le terrain a deux longueurs.', faux: [[k, 'Le terrain a deux longueurs : tu n\'en as compté qu\'une.']] }] }],
        '4x + ' + 2 * k + ' = ' + P0, [{ eq: ['4x', '+ ' + 2 * k, P0], o: [2 * k + '', '+ ' + 2 * k, '4x'], ent: '+ ' + 2 * k, ee: 'On veut isoler 4x : quel terme le gêne ? Entoure-le avec son signe.', ops: ['+ ' + 2 * k, '÷ 4', '− ' + 2 * k], op: '− ' + 2 * k, eo: 'Quelle opération fait disparaitre « + ' + 2 * k + ' » ?', apres: '4x', v: 4 * l }, { eq: ['4x', '', 4 * l], o: ['− 4', '4', 'x'], ent: '4', ee: 'Il reste un nombre collé à x.', ops: ['÷ 4', '− 4', '× 4'], op: '÷ 4', eo: '4x veut dire 4 × x. Quelle opération défait une multiplication ?', apres: 'x', v: l }]),
      r: { R: { u: 'm', n: 'la largeur du terrain' } }, donne: { id: 'R', v: l }, voies: [],
      ph: ['Le terrain mesure', '@', 'de large.'], h: { lire: 'Une des deux mesures de la clôture ne sert pas.', schema: 'Deux largeurs et deux longueurs. Une longueur, c\'est une largeur et un petit bout.', estimer: 'Si c\'était un carré, combien mesurerait un côté ?', calculer: 'Écris le périmètre avec x, puis utilise les flèches.' } };
  });
  pb('3-rdv', '3e', 'Qui arrive le premier ?', 'digital_wrist_watch', 3, true, function () {
    var D, a, b, h, r, ta, tb; do { D = pick([6, 9, 12, 15]); a = pick([12, 15]); b = pick([18, 20, 30]); r = pick([5, 10, 15]); ta = D / a * 60; tb = D / b * 60; } while (ta % 1 || tb % 1 || ta <= tb + r + 1 || ta === 2 * tb + r); h = ri(9, 15) * 60 + pick([5, 10, 15]);
    return { txt: 'Aya et Tom habitent le même immeuble et vont à la piscine, à {D} de là. Aya part à {h} à trottinette et roule à {a}. Tom part {r} après elle, à vélo, et roule à {b}. L\'entrée coûte {{4 €}}. <<Combien de minutes Tom arrive-t-il avant Aya ?>>',
      d: { D: { v: D, u: 'km', n: 'la distance jusqu\'à la piscine' }, a: { v: a, u: 'km', t: a + '\u00a0km/h', q: 'À ' + a + ' km/h, on parcourt ' + a + ' km en combien de minutes ?', r: 60, n: 'la distance d\'Aya en 60 min', plus: [{ id: 'm', v: 60, u: 'min', n: 'la durée d\'une heure' }] }, r: { v: r, u: 'min', n: 'le retard de Tom au départ' }, b: { v: b, u: 'km', t: b + '\u00a0km/h', n: 'la distance de Tom en 60 min' } }, inu: ['Le prix de l\'entrée ne change pas les trajets.'], tol: { h: 'L\'heure de départ n\'est pas indispensable : on compare des durées.' }, libre: { h: { v: h, u: 'heure', n: 'le départ d\'Aya' } },
      sch: { type: 'frise', rows: [{ nom: 'Aya', points: ['', ''], inter: ['D'] }, { nom: 'Tom', points: ['', '', ''], inter: ['r', 'D'] }] }, outil: 'deux trajets se déroulent en même temps',
      est: [1, 60, 'Tom arrive avant : il y a au moins une minute d\'écart.', 'Le trajet d\'Aya lui-même dure à peine plus.', [0, 90]],
      r: { ua: { u: 'min', n: 'le temps d\'Aya pour 1 km' }, ub: { u: 'min', n: 'le temps de Tom pour 1 km' }, p: PC, ka: { u: '', n: 'la durée d\'Aya en heures' }, kb: { u: '', n: 'la durée de Tom en heures' }, ta: { u: 'min', n: 'la durée du trajet d\'Aya' }, tb: { u: 'min', n: 'la durée du trajet de Tom' }, s: { u: 'min', n: 'l\'arrivée de Tom, comptée depuis le départ d\'Aya' }, e: { u: 'min', n: 'l\'écart entre les deux trajets' }, R: { u: 'min', n: 'l\'avance de Tom' } },
      voies: suite(suite([[['×', 'D', 'm', 'p'], ['÷', 'p', 'a', 'ta'], ['÷', 'p', 'b', 'tb']], [['÷', 'm', 'a', 'ua'], ['×', 'ua', 'D', 'ta'], ['÷', 'm', 'b', 'ub'], ['×', 'ub', 'D', 'tb']], [['÷', 'D', 'a', 'ka'], ['×', 'ka', 'm', 'ta'], ['÷', 'D', 'b', 'kb'], ['×', 'kb', 'm', 'tb']]], [[['+', 'tb', 'r', 's'], ['−', 'ta', 's', 'R']], [['−', 'ta', 'tb', 'e'], ['−', 'e', 'r', 'R']]]), [[]]), pieges: [],
      finaux: [[ta - tb, 'As-tu pensé que Tom part après Aya ?'], [ta - tb + r, 'Tom part plus tard : cela réduit son avance.'], [ta, 'C\'est la durée du trajet d\'Aya. Compare avec Tom.'], [tb, 'C\'est la durée du trajet de Tom. Compare avec Aya.']],
      ph: ['Tom arrive', '@', 'avant Aya.'], h: { lire: 'Deux vitesses, une distance, un retard.', schema: 'Une ligne par personne. Tom attend avant de partir.', estimer: 'À quelle vitesse roule chacun ? Combien de temps pour quelques kilomètres ?', calculer: 'Un tableau distance / temps pour chacun, puis compare.' } };
  });

  racine.DecoderProblemes = { liste: P, nb: nb, eur: eur, txt: txt, sing: sing, arr: arr };
})(typeof window !== 'undefined' ? window : globalThis);
