/* ═══════════════════════════════════════════════════════════════
   cordee-moteur.js — Mathenlarge
   Règles du jeu « Cordée » (jeu_cordee.html) : aucune ligne d'affichage ici.

   - Les cartes sont des nombres entiers (1 à 40 au départ).
   - Une « cordée » est un groupe de cartes qui partagent une propriété
     mathématique (multiples d'un même nombre, diviseurs, nombres premiers…).
   - Score d'une cordée = Points × Coef.
   - Les « compagnons » (des mathématiciens) modifient ce calcul.

   Tout est exposé dans window.CordeeMoteur (et module.exports pour les
   essais avec Node).
   ═══════════════════════════════════════════════════════════════ */
(function (racine) {
  'use strict';

  /* ════════════ 1. OUTILS MATHÉMATIQUES ════════════ */

  function pgcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }

  function estPremier(n) {
    if (n < 2) return false;
    for (var i = 2; i * i <= n; i++) if (n % i === 0) return false;
    return true;
  }

  function estCarre(n) { var r = Math.round(Math.sqrt(n)); return r * r === n; }

  function diviseurs(n) {
    var d = [];
    for (var i = 1; i <= n; i++) if (n % i === 0) d.push(i);
    return d;
  }

  /* Décomposition en facteurs premiers : 24 → [[2,3],[3,1]] */
  function facteurs(n) {
    var f = [], p = 2;
    while (n > 1) {
      var e = 0;
      while (n % p === 0) { n /= p; e++; }
      if (e) f.push([p, e]);
      p++;
    }
    return f;
  }

  var CHIFFRES_EXPOSANT = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function exposant(e) {
    return String(e).split('').map(function (c) { return CHIFFRES_EXPOSANT[+c]; }).join('');
  }

  /* 24 → « 2³ × 3 » */
  function ecritureFacteurs(n) {
    if (n === 1) return '1';
    return facteurs(n).map(function (f) { return f[0] + (f[1] > 1 ? exposant(f[1]) : ''); }).join(' × ');
  }

  /* e tel que n = b^e (e ≥ 0), sinon −1 */
  function exposantDe(n, b) {
    var e = 0, p = 1;
    while (p < n) { p *= b; e++; }
    return p === n ? e : -1;
  }

  /* Plus grande base b ≥ 2 dont tous les nombres sont des puissances (1 = b⁰ compris) */
  function basePuissance(ns) {
    var max = Math.max.apply(null, ns);
    if (max < 2) return 0;
    for (var b = max; b >= 2; b--) {
      var ok = true;
      for (var i = 0; i < ns.length; i++) if (exposantDe(ns[i], b) < 0) { ok = false; break; }
      if (ok) return b;
    }
    return 0;
  }

  var FIBONACCI = [1, 2, 3, 5, 8, 13, 21, 34];
  var GERMAIN = [2, 3, 5, 11, 23, 29];          // p premier et 2p + 1 premier
  var MERSENNE = [3, 7, 31];                    // premiers de la forme 2ⁿ − 1
  var PUISSANCES_DE_2 = [1, 2, 4, 8, 16, 32];

  /* « 2, 7 et 14 » */
  function liste(ns) {
    if (ns.length === 1) return String(ns[0]);
    return ns.slice(0, -1).join(', ') + ' et ' + ns[ns.length - 1];
  }

  /* Nombre affiché à la française : 1,5 — 12 — 2,25 */
  function fr(x) {
    var r = Math.round(x * 100) / 100;
    return String(r).replace('.', ',');
  }

  /* Fiche d'identité d'un nombre (pour la loupe) */
  function identite(n) {
    var div = diviseurs(n), props = [];
    props.push(n % 2 === 0 ? 'pair' : 'impair');
    if (n === 1) props.push('ni premier ni composé');
    else if (estPremier(n)) props.push('premier');
    else props.push('composé');
    if (estCarre(n)) props.push('carré parfait (' + Math.round(Math.sqrt(n)) + '²)');
    if (PUISSANCES_DE_2.indexOf(n) >= 0 && n > 1) props.push('puissance de 2');
    if (FIBONACCI.indexOf(n) >= 0) props.push('nombre de Fibonacci');
    return {
      n: n,
      proprietes: props,
      diviseurs: div,
      decomposition: n === 1 ? '1 (aucun facteur premier)' : (estPremier(n) ? n + ' (il est premier)' : n + ' = ' + ecritureFacteurs(n)),
      tables: div.filter(function (d) { return d >= 2; })
    };
  }

  /* ════════════ 2. LES CORDÉES (combinaisons) ════════════ */

  /* tailles : nombre de cartes → [points de base, coef de base]
     niv     : gain par niveau   → [points, coef]
     Pour « table », le coef de base est le PGCD des cartes. */
  var COMBOS = {
    solo: {
      nom: 'Solo', tailles: { 1: [5, 1] }, niv: [10, 1],
      regle: 'Une carte toute seule. Ça dépanne, mais ça ne rapporte presque rien.',
      exemple: [23], classe: ''
    },
    diviseurs: {
      nom: 'Diviseurs', tailles: { 2: [10, 2], 3: [20, 3], 4: [40, 5], 5: [60, 8] }, niv: [15, 1],
      regle: 'Toutes les cartes sont des diviseurs de la plus grande.',
      exemple: [2, 7, 14, 28], classe: '5e'
    },
    table: {
      nom: 'Table', tailles: { 3: [10, 0], 4: [20, 0], 5: [30, 0] }, niv: [15, 1], coefPgcd: true,
      regle: 'Au moins 3 multiples d\'un même nombre. Le coef est leur PGCD : plus la table est grande, plus ça rapporte !',
      exemple: [12, 18, 30], classe: '6e'
    },
    premiers: {
      nom: 'Premiers', tailles: { 3: [20, 3], 4: [35, 5], 5: [50, 8] }, niv: [15, 1],
      regle: 'Au moins 3 nombres premiers : chacun a exactement deux diviseurs, 1 et lui-même.',
      exemple: [7, 11, 13], classe: '5e'
    },
    produit: {
      nom: 'Produit', tailles: { 3: [30, 4] }, niv: [20, 2],
      regle: 'Trois cartes : la plus grande est le produit des deux autres.',
      exemple: [4, 7, 28], classe: '6e'
    },
    suite: {
      nom: 'Suite', tailles: { 3: [25, 4], 4: [45, 7], 5: [70, 12] }, niv: [20, 2],
      regle: 'Au moins 3 entiers consécutifs (qui se suivent).',
      exemple: [7, 8, 9], classe: '6e'
    },
    puissances: {
      nom: 'Puissances', tailles: { 3: [40, 6], 4: [60, 10], 5: [90, 16] }, niv: [25, 2],
      regle: 'Au moins 3 puissances d\'un même nombre (1 en fait partie : n⁰ = 1).',
      exemple: [2, 8, 32], classe: '4e'
    },
    carres: {
      nom: 'Carrés', tailles: { 3: [30, 6], 4: [50, 10], 5: [80, 16] }, niv: [25, 2],
      regle: 'Au moins 3 carrés parfaits (1, 4, 9, 16, 25, 36).',
      exemple: [9, 16, 25], classe: '4e'
    },
    pythagore: {
      nom: 'Triplet de Pythagore', tailles: { 3: [60, 8] }, niv: [30, 3],
      regle: 'Trois cartes a, b, c avec a² + b² = c² : les côtés d\'un triangle rectangle !',
      exemple: [3, 4, 5], classe: '4e'
    }
  };
  var ORDRE_COMBOS = ['solo', 'diviseurs', 'table', 'premiers', 'produit', 'suite', 'puissances', 'carres', 'pythagore'];

  function baseCombo(combo, k, niveau, info) {
    var c = COMBOS[combo], b = c.tailles[k];
    var n = (niveau || 1) - 1;
    return {
      points: b[0] + n * c.niv[0],
      coef: (c.coefPgcd ? info.n : b[1]) + n * c.niv[1]
    };
  }

  function nomCordee(cand) {
    switch (cand.combo) {
      case 'table': return 'Table de ' + cand.info.n;
      case 'diviseurs': return 'Diviseurs de ' + cand.info.N;
      case 'puissances': return 'Puissances de ' + cand.info.b;
      default: return COMBOS[cand.combo].nom;
    }
  }

  /* La phrase qui explique POURQUOI la cordée est valable */
  function explication(cand) {
    var ns = cand.cartes.map(function (c) { return c.n; });
    var i = cand.info;
    switch (cand.combo) {
      case 'solo':
        return 'Une carte seule : pas encore de cordée.';
      case 'diviseurs': {
        var autres = ns.slice(0, -1);
        var egal = autres.map(function (x) { return x + ' × ' + (i.N / x); }).join(' = ');
        if (autres.length === 1) return autres[0] + ' est un diviseur de ' + i.N + ' : ' + i.N + ' = ' + egal + '.';
        return liste(autres) + ' sont des diviseurs de ' + i.N + ' : ' + i.N + ' = ' + egal + '.';
      }
      case 'table':
        return ns.map(function (x) { return x + ' = ' + i.n + ' × ' + (x / i.n); }).join(', ') +
          '. Leur PGCD est ' + i.n + '.';
      case 'premiers':
        return liste(ns) + ' sont premiers : chacun a exactement deux diviseurs, 1 et lui-même.';
      case 'produit':
        return ns[0] + ' × ' + ns[1] + ' = ' + ns[2] + '.';
      case 'suite':
        return liste(ns) + ' : des entiers consécutifs.';
      case 'puissances':
        return ns.map(function (x) { return x + ' = ' + i.b + exposant(exposantDe(x, i.b)); }).join(', ') +
          ' : des puissances de ' + i.b + '.';
      case 'carres':
        return ns.map(function (x) { return x + ' = ' + Math.round(Math.sqrt(x)) + '²'; }).join(', ') +
          ' : des carrés parfaits.';
      case 'pythagore':
        return ns[0] + '² + ' + ns[1] + '² = ' + (ns[0] * ns[0]) + ' + ' + (ns[1] * ns[1]) + ' = ' +
          (ns[2] * ns[2]) + ' = ' + ns[2] + '² : un triangle de côtés ' + liste(ns) + ' est rectangle.';
    }
    return '';
  }

  /* Toutes les cordées possibles dans un groupe de cartes (5 au plus).
     interdits : types de cordée à ignorer (aléa « Orage »). */
  function detecter(cartes, interdits) {
    var tri = cartes.slice().sort(function (a, b) { return a.n - b.n || a.uid - b.uid; });
    var m = tri.length, res = [];
    function ajouter(combo, s, info) {
      if (interdits && interdits.indexOf(combo) >= 0) return;
      res.push({ combo: combo, cartes: s, info: info || {} });
    }
    for (var masque = 1; masque < (1 << m); masque++) {
      var s = [], ns = [];
      for (var j = 0; j < m; j++) if (masque & (1 << j)) { s.push(tri[j]); ns.push(tri[j].n); }
      var k = s.length, max = ns[k - 1];
      if (k === 1) { ajouter('solo', s); continue; }
      if (ns.every(function (x) { return max % x === 0; })) ajouter('diviseurs', s, { N: max });
      if (k < 3) continue;
      var g = ns.reduce(pgcd);
      if (g >= 2) ajouter('table', s, { n: g });
      if (ns.every(estPremier)) ajouter('premiers', s);
      if (ns.every(function (x, q) { return q === 0 || x === ns[q - 1] + 1; })) ajouter('suite', s);
      if (ns.every(estCarre)) ajouter('carres', s);
      var b = basePuissance(ns);
      if (b) ajouter('puissances', s, { b: b });
      if (k === 3) {
        if (ns[0] * ns[0] + ns[1] * ns[1] === ns[2] * ns[2]) ajouter('pythagore', s);
        if (ns[0] >= 2 && ns[0] * ns[1] === ns[2]) ajouter('produit', s);
      }
    }
    return res;
  }

  /* ════════════ 3. LES CARTES AMÉLIORÉES ════════════ */

  var BONUS_CARTE = {
    renforcee: { nom: 'Renforcée', effet: '+30 points quand elle marque', points: 30 },
    brillante: { nom: 'Brillante', effet: '+4 coef quand elle marque', coef: 4 },
    cristal: { nom: 'Cristal', effet: '×1,5 coef quand elle marque', x: 1.5 },
    doree: { nom: 'Dorée', effet: '+2 pièces quand elle marque', pieces: 2 }
  };

  /* ════════════ 4. LES COMPAGNONS ════════════

     carte(c, ctx, etat)  → effet déclenché par chaque carte qui marque
     cordee(ctx, etat)    → effet déclenché une fois par cordée
     rejoue(c, i, ctx)    → nombre de fois où la carte marque EN PLUS
     passif               → { echanges, cordees } ajoutés à chaque étape
     finEtape(etat)       → { pieces } quand l'étape est réussie
     Un effet est un objet { dp, dc, xc, pieces } (points, coef, ×coef, pièces). */

  var RARETES = {
    commun: { nom: 'Commun', prix: 4 },
    rare: { nom: 'Rare', prix: 6 },
    legendaire: { nom: 'Légendaire', prix: 9 }
  };

  var COMPAGNONS = {
    eratosthene: {
      nom: 'Ératosthène', rarete: 'commun',
      effet: 'Chaque <b>nombre premier</b> qui marque : <b>+3 coef</b>.',
      histoire: 'Vers 240 av. J.-C., il invente un « crible » pour trouver tous les nombres premiers… et mesure le tour de la Terre avec l\'ombre d\'un bâton.',
      carte: function (c) { return estPremier(c.n) ? { dc: 3 } : null; }
    },
    goldbach: {
      nom: 'Goldbach', rarete: 'commun',
      effet: 'Chaque carte <b>paire</b> qui marque : <b>+2 coef</b>.',
      histoire: 'En 1742, il affirme que tout nombre pair plus grand que 2 est la somme de deux nombres premiers. Personne n\'a encore réussi à le prouver !',
      carte: function (c) { return c.n % 2 === 0 ? { dc: 2 } : null; }
    },
    fibonacci: {
      nom: 'Fibonacci', rarete: 'commun',
      effet: 'Chaque carte de sa suite (<b>1, 2, 3, 5, 8, 13, 21, 34</b>) qui marque : <b>+5 coef</b>.',
      histoire: 'Léonard de Pise, 1202 : dans sa suite, chaque nombre est la somme des deux précédents. C\'est aussi lui qui a fait connaître nos chiffres en Europe.',
      carte: function (c) { return FIBONACCI.indexOf(c.n) >= 0 ? { dc: 5 } : null; }
    },
    leibniz: {
      nom: 'Leibniz', rarete: 'commun',
      effet: 'Chaque <b>puissance de 2</b> (1, 2, 4, 8, 16, 32) qui marque : <b>+50 points</b>.',
      histoire: 'Vers 1700, il montre qu\'on peut tout calculer avec seulement des 0 et des 1 : le binaire, la langue de nos ordinateurs.',
      carte: function (c) { return PUISSANCES_DE_2.indexOf(c.n) >= 0 ? { dp: 50 } : null; }
    },
    pythagore: {
      nom: 'Pythagore', rarete: 'commun',
      effet: 'Chaque <b>carré parfait</b> qui marque : <b>+6 coef</b>.',
      histoire: 'VIᵉ siècle av. J.-C. Le théorème qui porte son nom était déjà connu des Babyloniens plus de mille ans avant lui !',
      carte: function (c) { return estCarre(c.n) ? { dc: 6 } : null; }
    },
    thales: {
      nom: 'Thalès', rarete: 'commun',
      effet: 'Cordée <b>Table</b> : <b>+2 coef</b> par carte qui marque.',
      histoire: 'VIᵉ siècle av. J.-C. Il aurait mesuré la hauteur d\'une pyramide grâce à son ombre… et à la proportionnalité.',
      carte: function (c, ctx) { return ctx.combo === 'table' ? { dc: 2 } : null; }
    },
    archimede: {
      nom: 'Archimède', rarete: 'commun',
      effet: '<b>+3 coef</b> par compagnon dans ton équipe (lui compris).',
      histoire: 'Syracuse, IIIᵉ siècle av. J.-C. Il encadre π entre 3 + 10/71 et 3 + 1/7 en dessinant des polygones à 96 côtés.',
      cordee: function (ctx) { return { dc: 3 * ctx.nbCompagnons }; }
    },
    pascal: {
      nom: 'Pascal', rarete: 'commun',
      effet: 'Pari : à chaque cordée, <b>1 chance sur 2</b> de gagner <b>+20 coef</b>.',
      histoire: 'À 19 ans, il construit la Pascaline, une des premières machines à calculer. Plus tard, il invente avec Fermat le calcul des probabilités.',
      cordee: function (ctx) { return ctx.rng && ctx.rng() < 0.5 ? { dc: 20 } : null; }
    },
    hypatie: {
      nom: 'Hypatie', rarete: 'commun',
      effet: '<b>+1 échange</b> à chaque étape.',
      histoire: 'Alexandrie, vers l\'an 400. Elle enseigne les mathématiques et l\'astronomie : c\'est l\'une des toutes premières mathématiciennes dont l\'histoire a gardé la trace.',
      passif: { echanges: 1 }
    },
    descartes: {
      nom: 'Descartes', rarete: 'commun',
      effet: '<b>+4 pièces</b> à chaque étape réussie.',
      histoire: 'En 1637, il repère chaque point par deux nombres, l\'abscisse et l\'ordonnée. Le repère « cartésien », c\'est lui.',
      finEtape: function () { return { pieces: 4 }; }
    },
    mirzakhani: {
      nom: 'Mirzakhani', rarete: 'commun',
      effet: 'Chaque cordée de <b>5 cartes</b> : <b>+2 pièces</b>.',
      histoire: 'En 2014, Maryam Mirzakhani devient la première femme à recevoir la médaille Fields, la plus haute récompense en mathématiques.',
      cordee: function (ctx) { return ctx.k === 5 ? { pieces: 2 } : null; }
    },
    lagrange: {
      nom: 'Lagrange', rarete: 'rare',
      effet: 'Cordée d\'exactement <b>4 cartes</b> : <b>×2 coef</b>.',
      histoire: 'En 1770, il prouve que tout nombre entier est la somme de quatre carrés au plus. Exemple : 7 = 4 + 1 + 1 + 1.',
      cordee: function (ctx) { return ctx.k === 4 ? { xc: 2 } : null; }
    },

    euclide: {
      nom: 'Euclide', rarete: 'rare',
      effet: 'Cordée <b>Table</b> : le <b>PGCD compte double</b> (il s\'ajoute encore au coef).',
      histoire: 'Vers 300 av. J.-C., ses « Éléments » décrivent une méthode pour trouver le PGCD de deux nombres : l\'algorithme d\'Euclide, qu\'on utilise encore aujourd\'hui.',
      cordee: function (ctx) { return ctx.combo === 'table' ? { dc: ctx.info.n } : null; }
    },
    gauss: {
      nom: 'Gauss', rarete: 'rare',
      effet: 'Cordée <b>Suite</b> : <b>×3 coef</b>.',
      histoire: 'Enfant, il aurait additionné tous les entiers de 1 à 100 en un éclair : 50 paires qui font 101, soit 5 050.',
      cordee: function (ctx) { return ctx.combo === 'suite' ? { xc: 3 } : null; }
    },
    fermat: {
      nom: 'Fermat', rarete: 'rare',
      effet: 'Si tu joues <b>3 cartes ou moins</b> : <b>×2 coef</b>.',
      histoire: 'Magistrat à Toulouse et mathématicien à ses heures. Il écrit dans une marge qu\'il tient une preuve merveilleuse, mais pas la place de la noter : il faudra attendre 1994 pour que quelqu\'un y arrive !',
      cordee: function (ctx) { return ctx.nbJouees <= 3 ? { xc: 2 } : null; }
    },
    brahmagupta: {
      nom: 'Brahmagupta', rarete: 'rare',
      effet: 'Chaque <b>multiple de 10</b> qui marque : <b>×1,5 coef</b>.',
      histoire: 'Inde, an 628. Il est l\'un des premiers à écrire les règles pour calculer avec zéro et avec les nombres négatifs.',
      carte: function (c) { return c.n % 10 === 0 ? { xc: 1.5 } : null; }
    },
    mersenne: {
      nom: 'Mersenne', rarete: 'rare',
      effet: 'Les cartes <b>3, 7 et 31</b> (de la forme 2ⁿ − 1) : <b>×2 coef</b> chacune.',
      histoire: 'Moine français du XVIIᵉ siècle. Les plus grands nombres premiers connus aujourd\'hui sont des « nombres de Mersenne » : ils ont des millions de chiffres.',
      carte: function (c) { return MERSENNE.indexOf(c.n) >= 0 ? { xc: 2 } : null; }
    },
    germain: {
      nom: 'Sophie Germain', rarete: 'rare',
      effet: 'Ses nombres premiers (<b>2, 3, 5, 11, 23, 29</b>) : <b>×1,5 coef</b> chacun.',
      histoire: 'Vers 1800, les grandes écoles sont interdites aux femmes : elle signe ses lettres « Monsieur Le Blanc » pour être lue par les grands mathématiciens.',
      carte: function (c) { return GERMAIN.indexOf(c.n) >= 0 ? { xc: 1.5 } : null; }
    },
    noether: {
      nom: 'Emmy Noether', rarete: 'rare',
      effet: 'Symétrie : la <b>première</b> et la <b>dernière</b> carte de la cordée marquent <b>deux fois</b>.',
      histoire: 'En 1918, elle démontre un théorème qui relie les symétries aux grandes lois de la physique. Einstein la considérait comme un génie.',
      rejoue: function (c, i, ctx) { return (i === 0 || i === ctx.k - 1) && ctx.k > 1 ? 1 : 0; }
    },
    lovelace: {
      nom: 'Ada Lovelace', rarete: 'rare',
      effet: 'Boucle : chaque carte <b>impaire</b> marque <b>deux fois</b>.',
      histoire: 'En 1843, elle écrit ce qu\'on considère comme le tout premier programme informatique, pour une machine qui n\'a jamais été terminée. Elle avait un siècle d\'avance.',
      rejoue: function (c) { return c.n % 2 === 1 ? 1 : 0; }
    },
    galois: {
      nom: 'Galois', rarete: 'rare',
      effet: 'La <b>première cordée</b> de chaque étape : <b>×2 coef</b>.',
      histoire: 'Mort à 20 ans en 1832, il a eu le temps d\'inventer des idées qui ont transformé l\'algèbre. Ses professeurs ne l\'avaient pas compris.',
      cordee: function (ctx) { return ctx.numero === 1 ? { xc: 2 } : null; }
    },
    johnson: {
      nom: 'Katherine Johnson', rarete: 'rare',
      effet: 'La <b>dernière cordée</b> de chaque étape : <b>×3 coef</b>.',
      histoire: 'Ses calculs, faits à la main à la NASA, ont permis d\'envoyer des astronautes en orbite puis sur la Lune en 1969.',
      cordee: function (ctx) { return ctx.restantes === 0 ? { xc: 3 } : null; }
    },
    khwarizmi: {
      nom: 'Al-Khwârizmî', rarete: 'rare',
      effet: '<b>+1 cordée</b> à chaque étape.',
      histoire: 'Bagdad, IXᵉ siècle. Son nom a donné le mot « algorithme », et le titre de son livre le mot « algèbre ».',
      passif: { cordees: 1 }
    },
    ramanujan: {
      nom: 'Ramanujan', rarete: 'rare',
      effet: 'Si la <b>somme</b> des cartes de la cordée est un <b>multiple de 9</b> : <b>×3 coef</b>.',
      histoire: 'Génie indien autodidacte. Pour lui, 1729 était un nombre passionnant : le plus petit qui s\'écrit de deux façons comme somme de deux cubes (1³ + 12³ et 9³ + 10³).',
      cordee: function (ctx) { return ctx.somme % 9 === 0 ? { xc: 3 } : null; }
    },

    euler: {
      nom: 'Euler', rarete: 'legendaire',
      effet: '<b>×1 coef</b>, et gagne <b>+0,25</b> à chaque étape réussie.',
      histoire: 'Le mathématicien le plus productif de l\'histoire : plus de 800 textes, dont une grande partie écrite alors qu\'il était devenu aveugle.',
      etatInitial: function () { return { x: 1 }; },
      cordee: function (ctx, etat) { return etat.x > 1 ? { xc: etat.x } : null; },
      croissance: function (etat) { etat.x = Math.round((etat.x + 0.25) * 100) / 100; },
      effetDynamique: function (etat) { return 'Actuellement : <b>×' + fr(etat.x) + ' coef</b>.'; }
    },
    turing: {
      nom: 'Turing', rarete: 'legendaire',
      effet: 'Machine : <b>copie l\'effet</b> du compagnon placé juste à sa droite.',
      histoire: 'En 1936, il imagine une machine capable d\'imiter n\'importe quelle autre machine : c\'est l\'idée de l\'ordinateur. Il aide ensuite à décoder les messages secrets de la guerre.',
      copie: true
    },
    chatelet: {
      nom: 'Émilie du Châtelet', rarete: 'legendaire',
      effet: 'Chaque <b>carré parfait</b> qui marque : <b>×2 coef</b>.',
      histoire: 'Au XVIIIᵉ siècle, elle traduit Newton en français et défend une idée neuve : l\'énergie d\'un objet dépend du carré de sa vitesse.',
      carte: function (c) { return estCarre(c.n) ? { xc: 2 } : null; }
    }
  };
  Object.keys(COMPAGNONS).forEach(function (id) {
    COMPAGNONS[id].id = id;
    COMPAGNONS[id].prix = RARETES[COMPAGNONS[id].rarete].prix;
  });

  var MAX_COMPAGNONS = 5;

  /* Le compagnon réellement appliqué à l'emplacement i (Turing copie son voisin de droite) */
  function effectif(compagnons, i) {
    var c = compagnons[i];
    if (!c) return null;
    var def = COMPAGNONS[c.id];
    if (!def.copie) return { def: def, etat: c, copie: false };
    var v = compagnons[i + 1];
    if (!v || COMPAGNONS[v.id].copie) return null;
    return { def: COMPAGNONS[v.id], etat: v, copie: true };
  }

  function sommePassifs(compagnons, cle) {
    var s = 0;
    for (var i = 0; i < compagnons.length; i++) {
      var e = effectif(compagnons, i);
      if (e && e.def.passif && e.def.passif[cle]) s += e.def.passif[cle];
    }
    return s;
  }

  /* ════════════ 5. LES ALÉAS (conditions des sommets) ════════════ */

  var ALEAS = {
    vent: { nom: 'Vent violent', desc: 'Ta main ne contient que 7 cartes.', main: -1 },
    corniche: { nom: 'Corniche étroite', desc: 'Une cordée de moins pour cette étape.', cordees: -1 },
    eboulis: { nom: 'Éboulis', desc: 'Tu ne peux jouer que 4 cartes à la fois.', maxCartes: 4 },
    nuit: { nom: 'Nuit noire', desc: 'Les cartes de 1 à 10 ne marquent pas.', neutralise: function (c) { return c.n <= 10; } },
    brouillard: { nom: 'Brouillard', desc: 'Les cartes paires ne marquent pas.', neutralise: function (c) { return c.n % 2 === 0; } },
    givre: { nom: 'Givre', desc: 'Les cartes impaires ne marquent pas.', neutralise: function (c) { return c.n % 2 === 1; } },
    crevasse: { nom: 'Crevasse', desc: 'Les nombres premiers ne marquent pas.', neutralise: function (c) { return estPremier(c.n); } },
    blizzard: { nom: 'Blizzard', desc: 'Un seul échange pour toute l\'étape.', echangesFixes: 1 },
    orage: { nom: 'Orage', desc: 'Chaque type de cordée ne peut être joué qu\'une seule fois.', typesUniques: true },
    mur: { nom: 'Le Mur', desc: 'L\'objectif est une fois et demie plus haut.', objectifX: 1.5 },
    geant: { nom: 'Le Géant', desc: 'Le dernier sommet. Aucun piège : juste un objectif immense.' }
  };
  var ALEAS_DOUX = ['vent', 'corniche', 'eboulis', 'nuit'];
  var ALEAS_DURS = ['brouillard', 'givre', 'crevasse', 'blizzard', 'orage', 'mur', 'vent', 'corniche', 'eboulis', 'nuit'];

  /* ════════════ 6. LE PARCOURS ════════════ */

  var MASSIFS = [
    { nom: 'Les Collines des Tables', court: 'Collines' },
    { nom: 'La Forêt des Diviseurs', court: 'Forêt' },
    { nom: 'Les Aiguilles Premières', court: 'Aiguilles' },
    { nom: 'Le Toit des Nombres', court: 'Toit' }
  ];
  var TYPES_ETAPE = ['Sentier', 'Paroi', 'Sommet'];
  var OBJECTIFS = [300, 450, 700, 1100, 1700, 2600, 4000, 6000, 9000, 12500, 17500, 26000];
  var NB_ETAPES = OBJECTIFS.length;
  var GAINS_ETAPE = [3, 4, 6];
  var TAILLE_MAIN = 8, MAX_JOUEES = 5, CORDEES = 4, ECHANGES = 3;

  function infoEtape(index) {
    var massif = Math.floor(index / 3), type = index % 3;
    var fin = index >= NB_ETAPES;
    return {
      index: index, massif: massif, type: type, infini: fin,
      nomMassif: fin ? 'Au-delà des nuages' : MASSIFS[massif].nom,
      nomEtape: TYPES_ETAPE[type],
      sommet: type === 2
    };
  }

  function objectifDe(index, aleaId) {
    var base = index < NB_ETAPES
      ? OBJECTIFS[index]
      : Math.round(OBJECTIFS[NB_ETAPES - 1] * Math.pow(1.6, index - NB_ETAPES + 1) / 1000) * 1000;
    var a = aleaId && ALEAS[aleaId];
    if (a && a.objectifX) base = Math.round(base * a.objectifX / 50) * 50;
    return base;
  }

  /* ════════════ 7. LA PARTIE ════════════ */

  function hasard(rng) { return (rng || Math.random)(); }
  function tirer(tab, rng) { return tab[Math.floor(hasard(rng) * tab.length)]; }
  function melanger(tab, rng) {
    var t = tab.slice();
    for (var i = t.length - 1; i > 0; i--) {
      var j = Math.floor(hasard(rng) * (i + 1));
      var x = t[i]; t[i] = t[j]; t[j] = x;
    }
    return t;
  }

  function nouvellePartie(rng) {
    var paquet = [];
    for (var n = 1; n <= 40; n++) paquet.push({ uid: n, n: n, bonus: null });
    var niveaux = {}, joues = {};
    ORDRE_COMBOS.forEach(function (c) { niveaux[c] = 1; joues[c] = 0; });
    var durs = melanger(ALEAS_DURS.filter(function (a) { return ALEAS_DOUX.indexOf(a) < 0; }), rng);
    var run = {
      v: 1, etape: 0, pieces: 4, prochainUid: 41,
      paquet: paquet, niveaux: niveaux, compagnons: [],
      aleas: [tirer(ALEAS_DOUX, rng), durs[0], durs[1], 'geant'],
      stats: { joues: joues, meilleure: null, cordees: 0, total: 0 },
      phase: 'intro', manche: null, refuge: null, victoire: false
    };
    return run;
  }

  function aleaDe(run, index) {
    var info = infoEtape(index);
    if (!info.sommet) return null;
    if (index < NB_ETAPES) return run.aleas[info.massif];
    if (!run.aleasInfini) run.aleasInfini = {};
    if (!run.aleasInfini[index]) run.aleasInfini[index] = tirer(ALEAS_DURS);
    return run.aleasInfini[index];
  }

  function carte(run, uid) {
    for (var i = 0; i < run.paquet.length; i++) if (run.paquet[i].uid === uid) return run.paquet[i];
    return null;
  }

  function piocher(run) {
    var m = run.manche;
    while (m.main.length < m.tailleMain && m.pioche.length) m.main.push(m.pioche.shift());
    m.main.sort(function (a, b) { return carte(run, a).n - carte(run, b).n || a - b; });
  }

  function demarrerEtape(run, rng) {
    var aleaId = aleaDe(run, run.etape), a = aleaId ? ALEAS[aleaId] : {};
    var echanges = ECHANGES + sommePassifs(run.compagnons, 'echanges');
    if (a.echangesFixes != null) echanges = a.echangesFixes;
    run.manche = {
      alea: aleaId,
      objectif: objectifDe(run.etape, aleaId),
      score: 0,
      cordees: Math.max(1, CORDEES + sommePassifs(run.compagnons, 'cordees') + (a.cordees || 0)),
      echanges: Math.max(0, echanges),
      tailleMain: TAILLE_MAIN + (a.main || 0),
      maxCartes: a.maxCartes || MAX_JOUEES,
      numero: 0,
      typesJoues: [],
      pioche: melanger(run.paquet.map(function (c) { return c.uid; }), rng),
      main: []
    };
    piocher(run);
    run.phase = 'jeu';
    return run.manche;
  }

  function estNeutralisee(run, c) {
    var m = run.manche, a = m && m.alea && ALEAS[m.alea];
    return !!(a && a.neutralise && a.neutralise(c));
  }

  /* ── Calcul d'une cordée, étape par étape ── */
  function evaluer(run, cand, nbJouees, rng) {
    var m = run.manche, comps = run.compagnons;
    var k = cand.cartes.length;
    var base = baseCombo(cand.combo, k, run.niveaux[cand.combo], cand.info);
    var points = base.points, coef = base.coef, pieces = 0, etapes = [];
    var ctx = {
      combo: cand.combo, k: k, info: cand.info, cartes: cand.cartes,
      nbJouees: nbJouees, numero: m.numero + 1, restantes: m.cordees - 1,
      nbCompagnons: comps.length, rng: rng || null,
      somme: cand.cartes.reduce(function (s, c) { return s + c.n; }, 0)
    };
    function appliquer(e, rec) {
      if (e.dp) points += e.dp;
      if (e.dc) coef += e.dc;
      if (e.xc) coef *= e.xc;
      if (e.pieces) pieces += e.pieces;
      rec.dp = e.dp || 0; rec.dc = e.dc || 0; rec.xc = e.xc || 0; rec.pieces = e.pieces || 0;
      rec.points = points; rec.coef = coef;
      etapes.push(rec);
    }
    etapes.push({ t: 'base', points: points, coef: coef });

    cand.cartes.forEach(function (c, idx) {
      if (estNeutralisee(run, c)) { etapes.push({ t: 'neutre', uid: c.uid, points: points, coef: coef }); return; }
      var fois = 1;
      for (var i = 0; i < comps.length; i++) {
        var e = effectif(comps, i);
        if (e && e.def.rejoue) fois += e.def.rejoue(c, idx, ctx);
      }
      for (var f = 0; f < fois; f++) {
        var b = c.bonus ? BONUS_CARTE[c.bonus] : null;
        appliquer({ dp: c.n + (b && b.points || 0), dc: b && b.coef || 0, xc: b && b.x || 0, pieces: b && b.pieces || 0 },
          { t: 'carte', uid: c.uid, n: c.n, rejoue: f > 0 });
        for (var j = 0; j < comps.length; j++) {
          var ef = effectif(comps, j);
          if (!ef || !ef.def.carte) continue;
          var r = ef.def.carte(c, ctx, ef.etat);
          if (r) appliquer(r, { t: 'comp', i: j, id: ef.def.id, uid: c.uid });
        }
      }
    });

    for (var q = 0; q < comps.length; q++) {
      var eq = effectif(comps, q);
      if (!eq || !eq.def.cordee) continue;
      var rq = eq.def.cordee(ctx, eq.etat);
      if (rq) appliquer(rq, { t: 'comp', i: q, id: eq.def.id });
    }

    var total = Math.floor(points * coef + 1e-9);
    return { points: points, coef: coef, total: total, pieces: pieces, etapes: etapes, base: base };
  }

  var RANG = {};
  ORDRE_COMBOS.forEach(function (c, i) { RANG[c] = i; });

  /* Meilleure cordée contenue dans les cartes choisies (aperçu : sans hasard) */
  function meilleure(run, uids, rng) {
    var cartes = uids.map(function (u) { return carte(run, u); });
    if (!cartes.length) return null;
    var m = run.manche;
    var interdits = m.alea && ALEAS[m.alea].typesUniques ? m.typesJoues : null;
    var cands = detecter(cartes, interdits);
    if (!cands.length) {
      // Orage : même le Solo a déjà été joué → la carte la plus haute ne rapporte que ses points
      var haute = cartes.slice().sort(function (a, b) { return b.n - a.n; })[0];
      cands = [{ combo: 'solo', cartes: [haute], info: {}, sansType: true }];
    }
    var best = null;
    cands.forEach(function (cd) {
      var res = evaluer(run, cd, cartes.length, null);
      var mieux = !best || res.total > best.res.total ||
        (res.total === best.res.total && (cd.cartes.length > best.cand.cartes.length ||
          (cd.cartes.length === best.cand.cartes.length && RANG[cd.combo] > RANG[best.cand.combo])));
      if (mieux) best = { cand: cd, res: res };
    });
    if (rng) best.res = evaluer(run, best.cand, cartes.length, rng);
    best.nom = nomCordee(best.cand);
    best.explication = explication(best.cand);
    best.niveau = run.niveaux[best.cand.combo];
    return best;
  }

  function retirerDeLaMain(run, uids) {
    var m = run.manche;
    m.main = m.main.filter(function (u) { return uids.indexOf(u) < 0; });
  }

  function jouer(run, uids, rng) {
    var m = run.manche;
    if (run.phase !== 'jeu' || !uids.length || uids.length > m.maxCartes || m.cordees <= 0) return null;
    if (uids.some(function (u) { return m.main.indexOf(u) < 0; })) return null;
    var best = meilleure(run, uids, rng || Math.random);
    m.score += best.res.total;
    run.pieces += best.res.pieces;
    m.numero++;
    m.cordees--;
    if (m.typesJoues.indexOf(best.cand.combo) < 0) m.typesJoues.push(best.cand.combo);
    run.stats.joues[best.cand.combo]++;
    run.stats.cordees++;
    run.stats.total += best.res.total;
    if (!run.stats.meilleure || best.res.total > run.stats.meilleure.total) {
      run.stats.meilleure = { total: best.res.total, nom: best.nom, cartes: best.cand.cartes.map(function (c) { return c.n; }) };
    }
    retirerDeLaMain(run, uids);
    piocher(run);
    return best;
  }

  function echanger(run, uids) {
    var m = run.manche;
    if (run.phase !== 'jeu' || !uids.length || uids.length > MAX_JOUEES || m.echanges <= 0) return false;
    if (uids.some(function (u) { return m.main.indexOf(u) < 0; })) return false;
    m.echanges--;
    retirerDeLaMain(run, uids);
    piocher(run);
    return true;
  }

  /* 'gagne' | 'perdu' | 'encours' */
  function etatManche(run) {
    var m = run.manche;
    if (m.score >= m.objectif) return 'gagne';
    if (m.cordees <= 0 || !m.main.length) return 'perdu';
    return 'encours';
  }

  /* Pièces gagnées à la fin d'une étape réussie */
  function recompenses(run) {
    var info = infoEtape(run.etape), m = run.manche, lignes = [];
    lignes.push({ label: info.nomEtape + ' franchi' + (info.type === 1 ? 'e' : ''), pieces: GAINS_ETAPE[info.type] });
    if (m.cordees > 0) lignes.push({ label: m.cordees + ' cordée' + (m.cordees > 1 ? 's' : '') + ' en réserve', pieces: m.cordees });
    var interets = Math.min(5, Math.floor(run.pieces / 5));
    if (interets > 0) lignes.push({ label: 'Intérêts (1 pièce pour 5 gardées, 5 au plus)', pieces: interets });
    for (var i = 0; i < run.compagnons.length; i++) {
      var e = effectif(run.compagnons, i);
      if (e && e.def.finEtape) {
        var r = e.def.finEtape(e.etat);
        if (r && r.pieces) lignes.push({ label: COMPAGNONS[run.compagnons[i].id].nom, pieces: r.pieces });
      }
    }
    var total = lignes.reduce(function (s, l) { return s + l.pieces; }, 0);
    return { lignes: lignes, total: total };
  }

  /* À appeler quand l'étape est gagnée : encaisse, fait grandir Euler, ouvre le refuge */
  function terminerEtape(run, rng) {
    var rec = recompenses(run);
    run.pieces += rec.total;
    run.compagnons.forEach(function (c) {
      var d = COMPAGNONS[c.id];
      if (d.croissance) d.croissance(c);
    });
    if (run.etape === NB_ETAPES - 1) run.victoire = true;
    run.phase = 'bilan';
    run.refuge = genererRefuge(run, rng);
    return rec;
  }

  /* ════════════ 8. LE REFUGE (boutique) ════════════ */

  var OUTILS = {
    gomme: { nom: 'Gomme', prix: 2, effet: 'Retire une carte de ton paquet, pour toujours.', cible: true },
    photocopie: { nom: 'Photocopie', prix: 4, effet: 'Ajoute à ton paquet la copie d\'une de tes cartes.', cible: true },
    renfort: { nom: 'Renfort', prix: 3, effet: 'Une carte devient <b>Renforcée</b> : +30 points quand elle marque.', cible: true, bonus: 'renforcee' },
    polissage: { nom: 'Polissage', prix: 4, effet: 'Une carte devient <b>Brillante</b> : +4 coef quand elle marque.', cible: true, bonus: 'brillante' },
    cristal: { nom: 'Cristal', prix: 6, effet: 'Une carte devient <b>Cristal</b> : ×1,5 coef quand elle marque.', cible: true, bonus: 'cristal' },
    dorure: { nom: 'Dorure', prix: 4, effet: 'Une carte devient <b>Dorée</b> : +2 pièces quand elle marque.', cible: true, bonus: 'doree' }
  };
  var PRIX_FICHE = 3, PRIX_RELANCE = 3;

  function tirerCompagnons(run, nb, rng, exclus) {
    var possedes = run.compagnons.map(function (c) { return c.id; }).concat(exclus || []);
    var res = [];
    for (var i = 0; i < nb; i++) {
      var x = hasard(rng), rarete = x < 0.07 ? 'legendaire' : (x < 0.37 ? 'rare' : 'commun');
      var choix = Object.keys(COMPAGNONS).filter(function (id) {
        return possedes.indexOf(id) < 0 && res.indexOf(id) < 0;
      });
      var bons = choix.filter(function (id) { return COMPAGNONS[id].rarete === rarete; });
      if (!bons.length) bons = choix;
      if (!bons.length) break;
      res.push(tirer(bons, rng));
    }
    return res;
  }

  function tirerFiches(run, rng) {
    var possibles = ORDRE_COMBOS.filter(function (c) { return c !== 'solo'; });
    // La première fiche vise une cordée que le joueur aime jouer
    var favoris = possibles.slice().sort(function (a, b) { return run.stats.joues[b] - run.stats.joues[a]; }).slice(0, 3);
    var a = tirer(favoris, rng);
    var b = tirer(possibles.filter(function (c) { return c !== a; }), rng);
    return [a, b];
  }

  function tirerOutils(rng) {
    return melanger(Object.keys(OUTILS), rng).slice(0, 2);
  }

  function genererRefuge(run, rng) {
    return {
      compagnons: tirerCompagnons(run, 3, rng),
      fiches: tirerFiches(run, rng),
      outils: tirerOutils(rng),
      relance: PRIX_RELANCE
    };
  }

  function relancer(run, rng) {
    var r = run.refuge;
    if (!r || run.pieces < r.relance) return false;
    run.pieces -= r.relance;
    r.relance++;
    r.compagnons = tirerCompagnons(run, 3, rng);
    r.fiches = tirerFiches(run, rng);
    r.outils = tirerOutils(rng);
    return true;
  }

  function acheterCompagnon(run, idx) {
    var r = run.refuge, id = r && r.compagnons[idx];
    if (!id) return 'absent';
    var def = COMPAGNONS[id];
    if (run.compagnons.length >= MAX_COMPAGNONS) return 'plein';
    if (run.pieces < def.prix) return 'pauvre';
    run.pieces -= def.prix;
    var c = { id: id };
    if (def.etatInitial) { var e = def.etatInitial(); for (var k in e) c[k] = e[k]; }
    run.compagnons.push(c);
    r.compagnons[idx] = null;
    return 'ok';
  }

  function prixRevente(id) { return Math.floor(COMPAGNONS[id].prix / 2); }

  function vendreCompagnon(run, slot) {
    var c = run.compagnons[slot];
    if (!c) return false;
    run.pieces += prixRevente(c.id);
    run.compagnons.splice(slot, 1);
    return true;
  }

  function deplacerCompagnon(run, slot, sens) {
    var j = slot + sens;
    if (j < 0 || j >= run.compagnons.length) return false;
    var t = run.compagnons[slot]; run.compagnons[slot] = run.compagnons[j]; run.compagnons[j] = t;
    return true;
  }

  function acheterFiche(run, idx) {
    var r = run.refuge, combo = r && r.fiches[idx];
    if (!combo) return 'absent';
    if (run.pieces < PRIX_FICHE) return 'pauvre';
    run.pieces -= PRIX_FICHE;
    run.niveaux[combo]++;
    r.fiches[idx] = null;
    return 'ok';
  }

  function acheterOutil(run, idx, uid) {
    var r = run.refuge, id = r && r.outils[idx];
    if (!id) return 'absent';
    var o = OUTILS[id], c = carte(run, uid);
    if (!c) return 'cible';
    if (run.pieces < o.prix) return 'pauvre';
    if (id === 'gomme') {
      if (run.paquet.length <= 12) return 'minimum';
      run.paquet = run.paquet.filter(function (x) { return x.uid !== uid; });
    } else if (id === 'photocopie') {
      run.paquet.push({ uid: run.prochainUid++, n: c.n, bonus: c.bonus });
    } else {
      c.bonus = o.bonus;
    }
    run.pieces -= o.prix;
    r.outils[idx] = null;
    return 'ok';
  }

  function etapeSuivante(run) {
    run.etape++;
    run.refuge = null;
    run.manche = null;
    run.phase = 'intro';
  }

  /* ════════════ EXPORT ════════════ */
  var M = {
    pgcd: pgcd, estPremier: estPremier, estCarre: estCarre, diviseurs: diviseurs, facteurs: facteurs,
    ecritureFacteurs: ecritureFacteurs, identite: identite, fr: fr,
    FIBONACCI: FIBONACCI, GERMAIN: GERMAIN, MERSENNE: MERSENNE,
    COMBOS: COMBOS, ORDRE_COMBOS: ORDRE_COMBOS, baseCombo: baseCombo, nomCordee: nomCordee,
    explication: explication, detecter: detecter,
    BONUS_CARTE: BONUS_CARTE, COMPAGNONS: COMPAGNONS, RARETES: RARETES, MAX_COMPAGNONS: MAX_COMPAGNONS,
    effectif: effectif, ALEAS: ALEAS, MASSIFS: MASSIFS, OBJECTIFS: OBJECTIFS, NB_ETAPES: NB_ETAPES,
    MAX_JOUEES: MAX_JOUEES, OUTILS: OUTILS, PRIX_FICHE: PRIX_FICHE,
    infoEtape: infoEtape, objectifDe: objectifDe, aleaDe: aleaDe,
    nouvellePartie: nouvellePartie, carte: carte, demarrerEtape: demarrerEtape,
    estNeutralisee: estNeutralisee, evaluer: evaluer, meilleure: meilleure,
    jouer: jouer, echanger: echanger, etatManche: etatManche,
    recompenses: recompenses, terminerEtape: terminerEtape,
    genererRefuge: genererRefuge, relancer: relancer, acheterCompagnon: acheterCompagnon,
    prixRevente: prixRevente, vendreCompagnon: vendreCompagnon, deplacerCompagnon: deplacerCompagnon,
    acheterFiche: acheterFiche, acheterOutil: acheterOutil, etapeSuivante: etapeSuivante
  };
  racine.CordeeMoteur = M;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
