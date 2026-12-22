/* ═══════════════════════════════════════════════════════════════
   cordee-moteur.js — Mathenlarge
   Règles du jeu « Cordée » (jeu_cordee.html) : aucune ligne d'affichage ici.

   - Les cartes sont des nombres entiers (1 à 40 au départ).
   - Une « cordée » est un groupe de cartes qui partagent une propriété
     mathématique (multiples d'un même nombre, diviseurs, nombres premiers…).
   - Score d'une cordée = Points × Coef.
   - Les « compagnons » (des mathématiciens) modifient ce calcul.
   - Aux sommets, des « rivaux » (physiciens, chimistes, biologistes,
     astronomes) imposent un défi.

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
  var TRIANGULAIRES = [1, 3, 6, 10, 15, 21, 28, 36];   // 1, 1+2, 1+2+3…
  var CUBES = [1, 8, 27];
  var PARFAITS = [6, 28];                       // égaux à la somme de leurs diviseurs propres
  var HANOI = [1, 3, 7, 15, 31];                // 2ⁿ − 1 : coups des tours de Hanoï
  var CARTES_PI = [3, 14, 15];                  // π ≈ 3,1415

  /* « 2, 7 et 14 » */
  function liste(ns) {
    if (ns.length === 1) return String(ns[0]);
    return ns.slice(0, -1).join(', ') + ' et ' + ns[ns.length - 1];
  }

  /* Ordre des cartes : de la plus grande à la plus petite ? pair et impair en alternance ? */
  function decroissant(ns) {
    return ns.length > 1 && ns[0] > ns[ns.length - 1] && ns.every(function (x, i) { return i === 0 || x <= ns[i - 1]; });
  }
  function alterne(ns) {
    return ns.length > 1 && ns.every(function (x, i) { return i === 0 || (x % 2) !== (ns[i - 1] % 2); });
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
    if (CUBES.indexOf(n) >= 0 && n > 1) props.push('cube parfait (' + Math.round(Math.cbrt(n)) + '³)');
    if (PUISSANCES_DE_2.indexOf(n) >= 0 && n > 1) props.push('puissance de 2');
    if (TRIANGULAIRES.indexOf(n) >= 0 && n > 1) props.push('nombre triangulaire');
    if (PARFAITS.indexOf(n) >= 0) props.push('nombre parfait');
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
     Pour « table », le coef est toujours le PGCD des cartes : ses fiches n'ajoutent que des points.
     Plus une cordée est rare dans une main, plus elle rapporte (valeurs calées sur des fréquences mesurées). */
  var COMBOS = {
    solo: {
      nom: 'Solo', tailles: { 1: [5, 1] }, niv: [10, 1],
      regle: 'Une carte toute seule. Ça dépanne, mais ça ne rapporte presque rien.',
      exemple: [23], classe: ''
    },
    diviseurs: {
      nom: 'Diviseurs', tailles: { 2: [10, 2], 3: [20, 3], 4: [40, 5], 5: [60, 8] }, niv: [15, 1],
      regle: 'Toutes les cartes sont des diviseurs de la plus grande.',
      exemple: [2, 7, 14, 28], classe: '6e'
    },
    table: {
      nom: 'Table', tailles: { 3: [5, 0], 4: [10, 0], 5: [20, 0] }, niv: [30, 0], coefPgcd: true,
      regle: 'Au moins 3 multiples d\'un même nombre. Le coef est leur plus grand diviseur commun (PGCD) : la table de 2 rapporte peu, les grandes tables beaucoup !',
      exemple: [12, 18, 30], classe: '6e'
    },
    premiers: {
      nom: 'Premiers', tailles: { 3: [20, 3], 4: [35, 5], 5: [50, 8] }, niv: [15, 1],
      regle: 'Au moins 3 nombres premiers : chacun a exactement deux diviseurs, 1 et lui-même.',
      exemple: [7, 11, 13], classe: '5e'
    },
    produit: {
      nom: 'Produit', tailles: { 3: [40, 7] }, niv: [25, 3],
      regle: 'Trois cartes : la plus grande est le produit des deux autres.',
      exemple: [4, 7, 28], classe: '6e'
    },
    suite: {
      nom: 'Suite', tailles: { 3: [30, 6], 4: [55, 10], 5: [90, 16] }, niv: [25, 3],
      regle: 'Au moins 3 entiers consécutifs (qui se suivent).',
      exemple: [7, 8, 9], classe: '6e'
    },
    somme: {
      nom: 'Somme', tailles: { 3: [15, 2] }, niv: [15, 1],
      regle: 'Trois cartes : la plus grande est la somme des deux autres.',
      exemple: [8, 15, 23], classe: '6e'
    },
    progression: {
      nom: 'Progression', tailles: { 3: [20, 2], 4: [40, 5], 5: [65, 10] }, niv: [15, 1],
      regle: 'Au moins 3 cartes régulièrement espacées : on avance toujours du même pas (de 2 en 2, de 5 en 5…).',
      exemple: [4, 11, 18, 25], classe: '6e'
    },
    jumeaux: {
      nom: 'Jumeaux', tailles: { 2: [30, 6] }, niv: [20, 2],
      regle: 'Deux nombres premiers qui n\'ont que 2 d\'écart : des « premiers jumeaux ».',
      exemple: [17, 19], classe: '5e'
    },
    triangulaires: {
      nom: 'Triangulaires', tailles: { 3: [30, 6], 4: [55, 10], 5: [90, 16] }, niv: [25, 3],
      regle: 'Au moins 3 nombres triangulaires : 1, 1 + 2 = 3, 1 + 2 + 3 = 6, puis 10, 15, 21, 28, 36.',
      exemple: [6, 10, 21], classe: '5e'
    },
    proportion: {
      nom: 'Proportion', tailles: { 4: [40, 6] }, niv: [20, 2],
      regle: 'Quatre cartes : le produit de la plus petite par la plus grande est égal au produit des deux autres (produits en croix).',
      exemple: [3, 4, 9, 12], classe: '4e'
    },
    chaine: {
      nom: 'Chaîne', tailles: { 3: [50, 10], 4: [90, 16], 5: [150, 28] }, niv: [30, 3],
      regle: 'Au moins 3 cartes : on passe de chacune à la suivante en multipliant toujours par le même nombre.',
      exemple: [4, 12, 36], classe: '5e'
    },
    fibonacci: {
      nom: 'Fibonacci', tailles: { 4: [55, 8], 5: [100, 16] }, niv: [30, 3],
      regle: 'Au moins 4 cartes : à partir de la troisième, chacune est la somme des deux précédentes.',
      exemple: [3, 7, 10, 17], classe: '6e'
    },
    cubes: {
      nom: 'Cubes', tailles: { 2: [50, 10], 3: [150, 30] }, niv: [30, 3],
      regle: 'Deux ou trois cubes parfaits différents : 1 = 1³, 8 = 2³, 27 = 3³.',
      exemple: [8, 27], classe: '4e'
    },
    puissances: {
      nom: 'Puissances', tailles: { 3: [50, 10], 4: [80, 16], 5: [120, 24] }, niv: [30, 3],
      regle: 'Au moins 3 puissances d\'un même nombre (1 en fait partie : n⁰ = 1).',
      exemple: [2, 8, 32], classe: '4e'
    },
    carres: {
      nom: 'Carrés', tailles: { 3: [50, 10], 4: [80, 16], 5: [120, 24] }, niv: [30, 3],
      regle: 'Au moins 3 carrés parfaits (1, 4, 9, 16, 25, 36).',
      exemple: [9, 16, 25], classe: '4e'
    },
    pythagore: {
      nom: 'Triplet de Pythagore', tailles: { 3: [60, 8] }, niv: [30, 3],
      regle: 'Trois cartes a, b, c avec a² + b² = c² : les côtés d\'un triangle rectangle !',
      exemple: [3, 4, 5], classe: '4e'
    }
  };
  var ORDRE_COMBOS = ['solo', 'diviseurs', 'somme', 'table', 'progression', 'premiers', 'jumeaux', 'produit', 'suite',
    'triangulaires', 'proportion', 'chaine', 'puissances', 'carres', 'fibonacci', 'pythagore', 'cubes'];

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
      case 'progression': return 'Progression de ' + cand.info.d + ' en ' + cand.info.d;
      case 'chaine': return 'Chaîne × ' + cand.info.r;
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
          '. Leur plus grand diviseur commun est ' + i.n + '.';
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
      case 'somme':
        return ns[0] + ' + ' + ns[1] + ' = ' + ns[2] + '.';
      case 'progression':
        return liste(ns) + ' : on avance de ' + i.d + ' en ' + i.d + '.';
      case 'jumeaux':
        return ns[0] + ' et ' + ns[1] + ' sont premiers et n\'ont que 2 d\'écart : ce sont des nombres premiers jumeaux.';
      case 'triangulaires':
        return ns.map(function (x) {
          var r = TRIANGULAIRES.indexOf(x) + 1;
          return x + ' = ' + (r === 1 ? '1' : (r <= 4 ? [1, 2, 3, 4].slice(0, r).join(' + ') : '1 + 2 + … + ' + r));
        }).join(', ') + ' : des nombres triangulaires.';
      case 'proportion':
        return ns[0] + ' × ' + ns[3] + ' = ' + ns[1] + ' × ' + ns[2] + ' = ' + (ns[0] * ns[3]) +
          ' : les produits en croix sont égaux, donc ' + ns[0] + '/' + ns[1] + ' = ' + ns[2] + '/' + ns[3] + '.';
      case 'chaine':
        return ns.slice(1).map(function (x, q) { return ns[q] + ' × ' + i.r + ' = ' + x; }).join(', ') +
          ' : on multiplie chaque fois par ' + i.r + '.';
      case 'fibonacci':
        return ns.slice(2).map(function (x, q) { return ns[q] + ' + ' + ns[q + 1] + ' = ' + x; }).join(', ') +
          ' : chaque carte est la somme des deux précédentes.';
      case 'cubes':
        return ns.map(function (x) { return x + ' = ' + Math.round(Math.cbrt(x)) + '³'; }).join(', ') + ' : des cubes parfaits.';
      case 'pythagore':
        return ns[0] + '² + ' + ns[1] + '² = ' + (ns[0] * ns[0]) + ' + ' + (ns[1] * ns[1]) + ' = ' +
          (ns[2] * ns[2]) + ' = ' + ns[2] + '² : un triangle de côtés ' + liste(ns) + ' est rectangle.';
    }
    return '';
  }

  /* Toutes les cordées possibles dans un groupe de cartes (5 au plus).
     interdits : types de cordée à ignorer (défi « Chacun sa case »). */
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
      var croissant = ns.every(function (x, q) { return q === 0 || x > ns[q - 1]; });
      if (k <= 3 && croissant && ns.every(function (x) { return CUBES.indexOf(x) >= 0; })) ajouter('cubes', s);
      if (k === 2 && ns[1] - ns[0] === 2 && estPremier(ns[0]) && estPremier(ns[1])) ajouter('jumeaux', s);
      if (k < 3) continue;
      var pas = ns[1] - ns[0], rap = ns[1] / ns[0];
      if (pas >= 2 && ns.every(function (x, q) { return q === 0 || x - ns[q - 1] === pas; })) ajouter('progression', s, { d: pas });
      if (rap >= 2 && rap === Math.floor(rap) && ns.every(function (x, q) { return q === 0 || x === ns[q - 1] * rap; })) ajouter('chaine', s, { r: rap });
      if (ns.every(function (x) { return TRIANGULAIRES.indexOf(x) >= 0; })) ajouter('triangulaires', s);
      if (k >= 4 && ns.every(function (x, q) { return q < 2 || x === ns[q - 1] + ns[q - 2]; })) ajouter('fibonacci', s);
      if (k === 4 && ns[0] * ns[3] === ns[1] * ns[2] && ns[0] < ns[3] && !(ns[0] === ns[1] && ns[2] === ns[3])) ajouter('proportion', s);
      if (k === 3 && ns[0] + ns[1] === ns[2]) ajouter('somme', s);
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
     rejoue(c, i, ctx)    → nombre de fois où la carte marque EN PLUS (i : rang dans l'ordre de jeu)
     enMain(c, ctx, etat) → effet pour chaque carte gardée en main (non jouée)
     apresCordee(ctx, etat), apresEtape(etat, run, rng) → évolution du compagnon
     ordre: true          → son effet dépend de l'ordre dans lequel les cartes marquent
     passif               → { echanges, cordees, main, prixFiche } ajoutés à chaque étape
     finEtape(etat, run)  → { pieces } quand l'étape est réussie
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
      effet: 'Cordée <b>Table</b> : le <b>plus grand diviseur commun compte double</b> (il s\'ajoute encore au coef).',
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
      ordre: true,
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
    },

    /* ── Deuxième promotion ── */
    sierpinski: {
      nom: 'Sierpiński', rarete: 'commun',
      effet: 'Cordée d\'exactement <b>3 cartes</b> : <b>+4 coef</b> par carte qui marque.',
      histoire: 'En 1915, ce Polonais dessine un triangle troué de triangles, eux-mêmes troués de triangles… et ainsi de suite, à l\'infini. C\'est une fractale.',
      carte: function (c, ctx) { return ctx.k === 3 ? { dc: 4 } : null; }
    },
    viete: {
      nom: 'Viète', rarete: 'commun',
      effet: 'Cordée <b>Produit</b> : <b>+40 points</b> et <b>+8 coef</b>.',
      histoire: 'En 1591, ce juriste français a une idée toute simple et géniale : remplacer les nombres par des lettres, qu\'ils soient connus ou inconnus. Le calcul littéral est né.',
      cordee: function (ctx) { return ctx.combo === 'produit' ? { dp: 40, dc: 8 } : null; }
    },
    stevin: {
      nom: 'Stevin', rarete: 'commun',
      effet: 'Chaque <b>multiple de 10</b> qui marque : <b>+40 points</b>.',
      histoire: 'En 1585, ce Flamand publie « La Disme », un petit livre qui explique à tous comment calculer avec les nombres décimaux.',
      carte: function (c) { return c.n % 10 === 0 ? { dp: 40 } : null; }
    },
    chuquet: {
      nom: 'Chuquet', rarete: 'commun',
      effet: 'Cordée <b>Puissances</b> : <b>+5 coef</b> par carte qui marque.',
      histoire: 'En 1484, à Lyon, il note déjà les exposants des puissances… et on trouve dans son livre les mots « billion » et « trillion ».',
      carte: function (c, ctx) { return ctx.combo === 'puissances' ? { dc: 5 } : null; }
    },
    liuhui: {
      nom: 'Liu Hui', rarete: 'commun',
      effet: 'Chaque <b>multiple de 9</b> (9, 18, 27, 36) qui marque : <b>+8 coef</b>.',
      histoire: 'Chine, IIIᵉ siècle. Il commente « Les Neuf Chapitres », le grand livre des mathématiques chinoises, et encadre π à l\'aide d\'un polygone à 192 côtés.',
      carte: function (c) { return c.n % 9 === 0 ? { dc: 8 } : null; }
    },
    aryabhata: {
      nom: 'Âryabhata', rarete: 'commun',
      effet: 'Chaque carte de <b>1 à 9</b> qui marque : <b>+3 coef</b>.',
      histoire: 'Inde, an 499. À 23 ans, il écrit en vers un traité où l\'on trouve une excellente valeur de π : 3,1416.',
      carte: function (c) { return c.n <= 9 ? { dc: 3 } : null; }
    },
    tartaglia: {
      nom: 'Tartaglia', rarete: 'commun',
      effet: 'Chaque <b>nombre triangulaire</b> (1, 3, 6, 10, 15, 21, 28, 36) qui marque : <b>+4 coef</b>.',
      histoire: 'Italie, XVIᵉ siècle. Blessé au visage quand il était enfant, il en garde un bégaiement et un surnom : « Tartaglia », le bègue. En Italie, le triangle de Pascal porte son nom.',
      carte: function (c) { return TRIANGULAIRES.indexOf(c.n) >= 0 ? { dc: 4 } : null; }
    },
    cardan: {
      nom: 'Cardan', rarete: 'commun',
      effet: 'Joueur : <b>+1 coef</b> par pièce que tu possèdes (<b>10 au plus</b>).',
      histoire: 'Médecin italien et joueur passionné, il écrit vers 1564 le premier livre sur les jeux de hasard : ce sont les débuts des probabilités.',
      cordee: function (ctx) { var n = Math.min(10, ctx.pieces); return n > 0 ? { dc: n } : null; }
    },
    bernoulli: {
      nom: 'Jacques Bernoulli', rarete: 'commun',
      effet: 'Les pièces que tu gardes rapportent <b>deux fois plus d\'intérêts</b>.',
      histoire: 'Bâle, 1683. En étudiant les intérêts d\'un placement, il tombe sur un nombre étonnant, qu\'on appellera e : environ 2,718.',
      finEtape: function (etat, run) { var i = Math.min(5, Math.floor(run.pieces / 5)); return i > 0 ? { pieces: i } : null; }
    },
    kovalevskaia: {
      nom: 'Sofia Kovalevskaïa', rarete: 'commun',
      effet: 'Persévérance : <b>+4 coef</b> à la 1ʳᵉ cordée de l\'étape, <b>+8</b> à la 2ᵉ, <b>+12</b> à la 3ᵉ…',
      histoire: 'Enfant, sa chambre était tapissée de pages d\'un cours de maths : elle les déchiffrait pendant des heures. En 1874, elle devient l\'une des premières femmes docteures en mathématiques.',
      cordee: function (ctx) { return { dc: 4 * ctx.numero }; }
    },
    agnesi: {
      nom: 'Maria Agnesi', rarete: 'commun',
      effet: 'Les <b>fiches de révision</b> coûtent <b>1 pièce de moins</b>.',
      histoire: 'Milan, 1748. Elle publie un grand manuel pour apprendre les mathématiques pas à pas : l\'un des tout premiers livres de maths écrits par une femme.',
      passif: { prixFiche: -1 }
    },
    hopper: {
      nom: 'Grace Hopper', rarete: 'commun',
      effet: '<b>+1 pièce</b> par échange non utilisé à la fin de l\'étape.',
      histoire: 'Informaticienne dans la marine américaine, elle met au point en 1952 le premier compilateur, qui traduit des instructions en langage machine. Elle a aussi rendu célèbre le mot « bug ».',
      finEtape: function (etat, run) { var e = run.manche ? run.manche.echanges : 0; return e > 0 ? { pieces: e } : null; }
    },
    peano: {
      nom: 'Peano', rarete: 'commun',
      effet: 'Cordée <b>Suite</b> : <b>+6 coef</b> par carte qui marque.',
      histoire: 'En 1889, cet Italien résume tous les nombres entiers en quelques règles. La plus simple : chaque nombre a un suivant.',
      carte: function (c, ctx) { return ctx.combo === 'suite' ? { dc: 6 } : null; }
    },
    lucas: {
      nom: 'Édouard Lucas', rarete: 'commun',
      effet: 'Les cartes <b>1, 3, 7, 15 et 31</b> (les coups des tours de Hanoï) : <b>+7 coef</b> chacune.',
      histoire: 'En 1883, il invente le casse-tête des tours de Hanoï. Avec n disques, il faut 2ⁿ − 1 coups : 1, 3, 7, 15, 31…',
      carte: function (c) { return HANOI.indexOf(c.n) >= 0 ? { dc: 7 } : null; }
    },
    sunzi: {
      nom: 'Sun Zi', rarete: 'commun',
      effet: 'Si la <b>somme</b> des cartes de la cordée est un <b>multiple de 5</b> : <b>+12 coef</b>.',
      histoire: 'Chine, vers le IVᵉ siècle. Son énigme est restée célèbre : quel nombre laisse 2 quand on le divise par 3, 3 par 5 et 2 par 7 ? (Réponse : 23.)',
      cordee: function (ctx) { return ctx.somme % 5 === 0 ? { dc: 12 } : null; }
    },
    legendre: {
      nom: 'Legendre', rarete: 'commun',
      effet: 'Cordée <b>Diviseurs</b> : <b>+3 coef</b> par carte qui marque.',
      histoire: 'Pendant près de deux siècles, les livres ont montré le portrait d\'un autre Legendre, un homme politique ! Du mathématicien, on ne connaît qu\'une caricature.',
      carte: function (c, ctx) { return ctx.combo === 'diviseurs' ? { dc: 3 } : null; }
    },

    cantor: {
      nom: 'Cantor', rarete: 'rare',
      effet: 'Ta main contient <b>une carte de plus</b>.',
      histoire: 'Vers 1874, il démontre une idée vertigineuse : il existe des infinis plus grands que d\'autres.',
      passif: { main: 1 }
    },
    napier: {
      nom: 'Napier', rarete: 'rare',
      effet: 'Cordée <b>Puissances</b> : <b>×3 coef</b>.',
      histoire: 'En 1614, l\'Écossais John Napier invente les logarithmes, qui transforment les multiplications en additions. Les astronomes y gagnent des années de calcul !',
      cordee: function (ctx) { return ctx.combo === 'puissances' ? { xc: 3 } : null; }
    },
    diophante: {
      nom: 'Diophante', rarete: 'rare',
      effet: '<b>Triplet de Pythagore</b> : <b>×4 coef</b>.',
      histoire: 'Alexandrie, vers le IIIᵉ siècle. Il cherche des solutions « simples » aux équations. Celles dont on cherche les solutions entières portent encore son nom : les « équations diophantiennes ».',
      cordee: function (ctx) { return ctx.combo === 'pythagore' ? { xc: 4 } : null; }
    },
    alkashi: {
      nom: 'Al-Kâshî', rarete: 'rare',
      effet: 'Les cartes <b>3, 14 et 15</b> (comme π ≈ 3,1415) : <b>×2 coef</b> chacune.',
      histoire: 'Samarcande, 1424. Il calcule 16 décimales de π : un record qui tiendra plus de 150 ans.',
      carte: function (c) { return CARTES_PI.indexOf(c.n) >= 0 ? { xc: 2 } : null; }
    },
    nicomaque: {
      nom: 'Nicomaque', rarete: 'rare',
      effet: 'Les <b>nombres parfaits 6 et 28</b> : <b>×3 coef</b> chacun.',
      histoire: 'Vers l\'an 100, il étudie les nombres parfaits, égaux à la somme de leurs diviseurs (sauf eux-mêmes) : 6 = 1 + 2 + 3 et 28 = 1 + 2 + 4 + 7 + 14.',
      carte: function (c) { return PARFAITS.indexOf(c.n) >= 0 ? { xc: 3 } : null; }
    },
    khayyam: {
      nom: 'Omar Khayyâm', rarete: 'rare',
      effet: 'Chaque <b>cube parfait</b> (1, 8, 27) qui marque : <b>×2 coef</b>.',
      histoire: 'Perse, vers 1070. Poète et mathématicien, il résout les équations du troisième degré (celles avec des x³) en croisant des courbes.',
      carte: function (c) { return CUBES.indexOf(c.n) >= 0 ? { xc: 2 } : null; }
    },
    tchebychev: {
      nom: 'Tchebychev', rarete: 'rare',
      effet: 'Cordée <b>Premiers</b> : <b>×2 coef</b>.',
      histoire: 'En 1852, ce Russe démontre qu\'entre un nombre et son double, il y a toujours au moins un nombre premier. Essaie : entre 10 et 20, entre 20 et 40…',
      cordee: function (ctx) { return ctx.combo === 'premiers' ? { xc: 2 } : null; }
    },
    mandelbrot: {
      nom: 'Mandelbrot', rarete: 'rare',
      effet: 'Cordée de <b>5 cartes</b> : <b>×2 coef</b>.',
      histoire: 'En 1975, il invente le mot « fractale » pour les formes qui se répètent quand on zoome : un chou romanesco, une côte rocheuse, un flocon de neige…',
      cordee: function (ctx) { return ctx.k === 5 ? { xc: 2 } : null; }
    },
    conway: {
      nom: 'Conway', rarete: 'rare',
      effet: '<b>+3 coef</b>, et gagne <b>+3</b> à chaque étape réussie.',
      histoire: 'En 1970, il invente le « jeu de la vie » : des cases qui naissent et meurent selon quelques règles toutes simples, et qui dessinent des formes imprévisibles.',
      etatInitial: function () { return { x: 3 }; },
      cordee: function (ctx, etat) { return { dc: etat.x }; },
      croissance: function (etat) { etat.x += 3; },
      effetDynamique: function (etat) { return 'Actuellement : <b>+' + etat.x + ' coef</b>.'; }
    },
    erdos: {
      nom: 'Erdős', rarete: 'rare',
      effet: 'Équipe complète (<b>5 compagnons</b>) : <b>×2 coef</b>.',
      histoire: 'Il a écrit environ 1 500 articles avec plus de 500 collègues, en voyageant de maison en maison avec une simple valise.',
      cordee: function (ctx) { return ctx.nbCompagnons >= MAX_COMPAGNONS ? { xc: 2 } : null; }
    },
    bezout: {
      nom: 'Bézout', rarete: 'rare',
      effet: 'Cordée <b>Diviseurs</b> : <b>×2 coef</b>.',
      histoire: 'Au XVIIIᵉ siècle, ses manuels forment des générations de marins et d\'artilleurs. Son nom est resté attaché à une propriété du PGCD : l\'identité de Bézout.',
      cordee: function (ctx) { return ctx.combo === 'diviseurs' ? { xc: 2 } : null; }
    },

    riemann: {
      nom: 'Riemann', rarete: 'legendaire',
      effet: 'Chaque <b>nombre premier</b> qui marque : <b>×1,5 coef</b>.',
      histoire: 'En 1859, il propose une formule sur la répartition des nombres premiers. Son « hypothèse » n\'est toujours pas démontrée : il y a un million de dollars à gagner !',
      carte: function (c) { return estPremier(c.n) ? { xc: 1.5 } : null; }
    },
    hilbert: {
      nom: 'Hilbert', rarete: 'legendaire',
      effet: '<b>+1 cordée</b> et <b>+1 échange</b> à chaque étape.',
      histoire: 'En 1900, il dresse une liste de 23 problèmes pour le siècle à venir : certains résistent encore. Il imagine aussi un hôtel aux chambres infinies, toujours complet… où il reste toujours de la place.',
      passif: { cordees: 1, echanges: 1 }
    },
    poincare: {
      nom: 'Poincaré', rarete: 'legendaire',
      effet: 'Touche-à-tout : <b>×1,5 coef</b> pour chaque <b>type de cordée</b> déjà joué dans l\'étape.',
      histoire: 'On l\'appelle « le dernier universaliste » : vers 1900, il maîtrisait toutes les mathématiques de son temps, et une bonne part de la physique.',
      cordee: function (ctx) { var n = ctx.typesJoues.length; return n > 0 ? { xc: Math.pow(1.5, n) } : null; }
    },

    /* ── Les nouvelles cordées ── */
    bhaskara: {
      nom: 'Bhaskara', rarete: 'commun',
      effet: 'Cordée <b>Somme</b> : <b>+30 points</b> et <b>+6 coef</b>.',
      histoire: 'Au XIIᵉ siècle, en Inde, il écrit le « Lilavati » : un livre de problèmes d\'arithmétique en vers, qui a servi de manuel pendant des siècles.',
      cordee: function (ctx) { return ctx.combo === 'somme' ? { dp: 30, dc: 6 } : null; }
    },
    recorde: {
      nom: 'Recorde', rarete: 'rare',
      effet: 'Cordée <b>Somme</b> ou <b>Produit</b> : <b>×2 coef</b>.',
      histoire: 'En 1557, ce médecin gallois invente le signe = : deux traits parallèles de même longueur, « car rien n\'est plus égal que deux choses pareilles ».',
      cordee: function (ctx) { return ctx.combo === 'somme' || ctx.combo === 'produit' ? { xc: 2 } : null; }
    },
    dirichlet: {
      nom: 'Dirichlet', rarete: 'commun',
      effet: 'Cordée <b>Progression</b> : <b>+5 coef</b> par carte qui marque.',
      histoire: 'En 1837, il prouve qu\'une progression comme 3, 7, 11, 15… contient une infinité de nombres premiers. On lui doit aussi le « principe des tiroirs ».',
      carte: function (c, ctx) { return ctx.combo === 'progression' ? { dc: 5 } : null; }
    },
    ahmes: {
      nom: 'Ahmès', rarete: 'rare',
      effet: 'Cordée <b>Progression</b> : <b>×2 coef</b>.',
      histoire: 'Vers 1550 av. J.-C., ce scribe égyptien recopie sur un long papyrus plus de 80 problèmes. L\'un d\'eux demande de partager 100 pains entre 5 hommes, chacun recevant toujours la même quantité de plus que le précédent.',
      cordee: function (ctx) { return ctx.combo === 'progression' ? { xc: 2 } : null; }
    },
    stifel: {
      nom: 'Stifel', rarete: 'commun',
      effet: 'Cordée <b>Chaîne</b> : <b>+6 coef</b> par carte qui marque.',
      histoire: 'En 1544, il écrit côte à côte 0, 1, 2, 3… et 1, 2, 4, 8… et remarque qu\'additionner en haut revient à multiplier en bas : c\'est l\'idée des exposants.',
      carte: function (c, ctx) { return ctx.combo === 'chaine' ? { dc: 6 } : null; }
    },
    oresme: {
      nom: 'Oresme', rarete: 'rare',
      effet: 'Cordée <b>Chaîne</b> : <b>×3 coef</b>.',
      histoire: 'Au XIVᵉ siècle, cet évêque de Lisieux a l\'idée de représenter par un dessin une grandeur qui varie : l\'ancêtre de nos graphiques, trois siècles avant Descartes.',
      cordee: function (ctx) { return ctx.combo === 'chaine' ? { xc: 3 } : null; }
    },
    eudoxe: {
      nom: 'Eudoxe', rarete: 'commun',
      effet: 'Cordée <b>Proportion</b> : <b>+50 points</b> et <b>+10 coef</b>.',
      histoire: 'Vers 370 av. J.-C., il bâtit une théorie des proportions si solide qu\'Euclide la reprend dans ses « Éléments ».',
      cordee: function (ctx) { return ctx.combo === 'proportion' ? { dp: 50, dc: 10 } : null; }
    },
    zuchongzhi: {
      nom: 'Zu Chongzhi', rarete: 'rare',
      effet: 'Cordée <b>Proportion</b> : <b>×3 coef</b>.',
      histoire: 'Au Vᵉ siècle, en Chine, il encadre π entre 3,1415926 et 3,1415927 et propose la fraction 355/113. Personne ne fera mieux pendant près de mille ans.',
      cordee: function (ctx) { return ctx.combo === 'proportion' ? { xc: 3 } : null; }
    },
    hardy: {
      nom: 'Hardy', rarete: 'commun',
      effet: 'Cordée <b>Jumeaux</b> : <b>+60 points</b> et <b>+12 coef</b>.',
      histoire: 'Grand spécialiste anglais des nombres premiers. En 1913, il reçoit une lettre remplie de formules d\'un inconnu indien, Ramanujan, et le fait venir à Cambridge.',
      cordee: function (ctx) { return ctx.combo === 'jumeaux' ? { dp: 60, dc: 12 } : null; }
    },
    abel: {
      nom: 'Abel', rarete: 'rare',
      effet: 'Cordée d\'exactement <b>2 cartes</b> : <b>×3 coef</b>.',
      histoire: 'À peine âgé de vingt ans, ce Norvégien démontre qu\'aucune formule générale ne résout les équations de degré 5. Il meurt à 26 ans ; le prix Abel porte son nom.',
      cordee: function (ctx) { return ctx.k === 2 ? { xc: 3 } : null; }
    },
    alkaraji: {
      nom: 'Al-Karaji', rarete: 'commun',
      effet: 'Cordée <b>Triangulaires</b> : <b>+40 points</b> et <b>+8 coef</b>.',
      histoire: 'Vers l\'an 1000, à Bagdad, il connaît déjà le triangle de nombres qu\'on appelle aujourd\'hui « triangle de Pascal »… plus de six siècles avant Pascal.',
      cordee: function (ctx) { return ctx.combo === 'triangulaires' ? { dp: 40, dc: 8 } : null; }
    },
    yanghui: {
      nom: 'Yang Hui', rarete: 'rare',
      effet: 'Cordée <b>Triangulaires</b> : <b>×2 coef</b>.',
      histoire: 'En 1261, en Chine, il dessine le triangle de nombres qu\'on appellera en Europe « triangle de Pascal », et construit des carrés magiques. Les nombres triangulaires 1, 3, 6, 10… se lisent sur l\'une des diagonales du triangle.',
      cordee: function (ctx) { return ctx.combo === 'triangulaires' ? { xc: 2 } : null; }
    },
    lame: {
      nom: 'Lamé', rarete: 'rare',
      effet: 'Cordée <b>Fibonacci</b> : <b>×3 coef</b>.',
      histoire: 'En 1844, il montre que l\'algorithme d\'Euclide est toujours rapide… et que le cas le plus long, ce sont deux nombres de Fibonacci qui se suivent.',
      cordee: function (ctx) { return ctx.combo === 'fibonacci' ? { xc: 3 } : null; }
    },

    /* ── L'ordre des cartes ── */
    kaprekar: {
      nom: 'Kaprekar', rarete: 'rare', ordre: true,
      effet: 'Si tes cartes marquent <b>de la plus grande à la plus petite</b> (3 cartes ou plus) : <b>×1,5 coef</b>.',
      histoire: 'Instituteur indien. En 1949, il remarque une curiosité : range les 4 chiffres d\'un nombre du plus grand au plus petit, soustrais le nombre écrit à l\'envers, recommence… tu finis toujours sur 6174 (si les chiffres ne sont pas tous égaux).',
      cordee: function (ctx) { return ctx.k >= 3 && decroissant(ctx.ordre) ? { xc: 1.5 } : null; }
    },
    boole: {
      nom: 'Boole', rarete: 'commun', ordre: true,
      effet: 'Si tes cartes marquent en <b>alternant pair et impair</b> (3 cartes ou plus) : <b>+14 coef</b>.',
      histoire: 'En 1854, il montre qu\'on peut calculer avec « vrai » et « faux » comme avec 1 et 0. Tous les ordinateurs fonctionnent ainsi.',
      cordee: function (ctx) { return ctx.k >= 3 && alterne(ctx.ordre) ? { dc: 14 } : null; }
    },

    /* ── Les cartes gardées en main ── */
    polya: {
      nom: 'Pólya', rarete: 'commun',
      effet: 'Chaque <b>nombre premier gardé en main</b> (non joué) : <b>+3 coef</b>.',
      histoire: 'Mathématicien hongrois, auteur en 1945 de « Comment poser et résoudre un problème » : comprendre l\'énoncé, faire un plan, l\'exécuter, vérifier.',
      enMain: function (c) { return estPremier(c.n) ? { dc: 3 } : null; }
    },
    banneker: {
      nom: 'Banneker', rarete: 'commun',
      effet: 'Chaque <b>carte gardée en main</b> (non jouée) : <b>+2 coef</b>.',
      histoire: 'Au XVIIIᵉ siècle, cet Afro-Américain autodidacte fabrique une horloge entièrement en bois, calcule des éclipses et publie ses propres almanachs.',
      enMain: function () { return { dc: 2 }; }
    },

    /* ── Le paquet et les cartes améliorées ── */
    rice: {
      nom: 'Marjorie Rice', rarete: 'commun',
      effet: 'Chaque <b>carte améliorée</b> (Renforcée, Brillante, Cristal ou Dorée) qui marque : <b>+6 coef</b>.',
      histoire: 'Sans aucune formation de mathématicienne, cette Américaine découvre dans les années 1970, sur la table de sa cuisine, de nouveaux pentagones capables de paver le plan.',
      carte: function (c, ctx) { return c.bonus && !ctx.sansBonus ? { dc: 6 } : null; }
    },
    vaughan: {
      nom: 'Dorothy Vaughan', rarete: 'rare',
      effet: 'À chaque étape réussie, une carte de ton paquet devient <b>Renforcée</b> (au hasard).',
      histoire: 'À la NASA, elle dirige une équipe de calculatrices, puis apprend seule le langage FORTRAN et forme ses collègues à programmer les premiers ordinateurs.',
      apresEtape: function (etat, run, rng) {
        var libres = run.paquet.filter(function (x) { return !x.bonus; });
        if (!libres.length) return null;
        var c = tirer(libres, rng);
        c.bonus = 'renforcee';
        return 'Dorothy Vaughan a renforcé ta carte <b>' + c.n + '</b>.';
      }
    },
    lobatchevski: {
      nom: 'Lobatchevski', rarete: 'rare',
      effet: 'Si la cordée contient <b>deux cartes identiques</b> : <b>×2 coef</b>.',
      histoire: 'En 1829, ce Russe ose une géométrie où, par un point, passent plusieurs parallèles à une même droite. Le Hongrois Bolyai a la même idée au même moment, sans le savoir.',
      cordee: function (ctx) {
        for (var i = 1; i < ctx.cartes.length; i++) if (ctx.cartes[i].n === ctx.cartes[i - 1].n) return { xc: 2 };
        return null;
      }
    },
    devi: {
      nom: 'Shakuntala Devi', rarete: 'commun',
      effet: 'Chaque carte de <b>30 à 40</b> qui marque : <b>+5 coef</b>.',
      histoire: 'On la surnommait « la calculatrice humaine ». En 1980, à Londres, cette Indienne multiplie de tête deux nombres de 13 chiffres en 28 secondes.',
      carte: function (c) { return c.n >= 30 ? { dc: 5 } : null; }
    },
    chen: {
      nom: 'Chen Jingrun', rarete: 'commun',
      effet: 'Si la <b>somme des cartes</b> de la cordée est un <b>nombre premier</b> : <b>+15 coef</b>.',
      histoire: 'En 1966, ce mathématicien chinois s\'approche tout près de la conjecture de Goldbach : tout nombre pair assez grand est la somme d\'un nombre premier et d\'un nombre qui a au plus deux facteurs premiers.',
      cordee: function (ctx) { return estPremier(ctx.somme) ? { dc: 15 } : null; }
    },
    wangzhenyi: {
      nom: 'Wang Zhenyi', rarete: 'commun',
      effet: 'Si tu joues <b>2 cartes ou moins</b> : <b>+12 coef</b>.',
      histoire: 'Astronome et mathématicienne chinoise du XVIIIᵉ siècle. Elle explique les éclipses avec une lampe, un miroir et une table ronde, et écrit des livres de calcul pour les débutants.',
      cordee: function (ctx) { return ctx.nbJouees <= 2 ? { dc: 12 } : null; }
    },

    /* ── L'étape, les échanges, le refuge ── */
    blackwell: {
      nom: 'Blackwell', rarete: 'commun',
      effet: '<b>+5 coef</b> par <b>échange déjà utilisé</b> dans l\'étape.',
      histoire: 'Docteur en mathématiques à 22 ans, David Blackwell étudie les jeux où il faut décider sans tout savoir. En 1965, il devient le premier Afro-Américain élu à l\'Académie des sciences des États-Unis.',
      cordee: function (ctx) { return ctx.echangesFaits ? { dc: 5 * ctx.echangesFaits } : null; }
    },
    nightingale: {
      nom: 'Florence Nightingale', rarete: 'rare',
      effet: 'Au <b>sommet</b>, face à un rival : <b>×2 coef</b>.',
      histoire: 'Infirmière anglaise. En 1858, elle invente un diagramme en pétales pour prouver, chiffres à l\'appui, que les soldats meurent surtout de maladies que l\'hygiène peut éviter.',
      cordee: function (ctx) { return ctx.duel ? { xc: 2 } : null; }
    },
    somerville: {
      nom: 'Mary Somerville', rarete: 'commun',
      effet: 'Au refuge, ta <b>première relance</b> est <b>gratuite</b>.',
      histoire: 'Écossaise autodidacte, elle explique les sciences à toute l\'Europe. C\'est dans un article sur l\'un de ses livres, en 1834, qu\'apparaît le mot « scientist ».',
      passif: { relanceGratuite: 1 }
    },
    pacioli: {
      nom: 'Pacioli', rarete: 'commun',
      effet: 'Les <b>compagnons</b> coûtent <b>1 pièce de moins</b>.',
      histoire: 'Moine italien, ami de Léonard de Vinci. En 1494, il publie une somme de toutes les maths de son temps et y décrit la comptabilité que les entreprises utilisent encore.',
      passif: { prixCompagnon: -1 }
    },
    robinson: {
      nom: 'Julia Robinson', rarete: 'rare',
      effet: '<b>+2 coef</b>, et gagne <b>+3</b> chaque fois que tu joues un <b>type de cordée</b> pour la première fois de la partie.',
      histoire: 'Américaine, elle consacre sa vie au 10ᵉ problème de Hilbert, sur les équations à solutions entières. En 1983, elle devient la première femme présidente de la Société américaine de mathématiques.',
      etatInitial: function () { return { x: 2 }; },
      cordee: function (ctx, etat) { return { dc: etat.x }; },
      apresCordee: function (ctx, etat) { if (ctx.premiereFois) etat.x += 3; },
      effetDynamique: function (etat) { return 'Actuellement : <b>+' + etat.x + ' coef</b>.'; }
    },
    bourbaki: {
      nom: 'Bourbaki', rarete: 'rare',
      effet: '<b>+4 coef</b> par <b>niveau</b> de la cordée jouée (niveau 3 : +12 coef).',
      histoire: 'Ce mathématicien n\'existe pas ! Depuis 1935, c\'est le nom secret d\'un groupe de mathématiciens, surtout français, qui écrivent leurs livres ensemble.',
      cordee: function (ctx) { return { dc: 4 * ctx.niveau }; }
    },

    /* ── Les paris et les grands choix ── */
    shannon: {
      nom: 'Shannon', rarete: 'rare',
      effet: 'Pile ou face : chaque carte qui marque a <b>1 chance sur 2</b> de marquer <b>une deuxième fois</b>.',
      histoire: 'En 1948, il invente la théorie de l\'information et popularise le mot « bit ». Il aimait aussi jongler en roulant à monocycle dans les couloirs.',
      rejoue: function (c, i, ctx) { return ctx.rng && ctx.rng() < 0.5 ? 1 : 0; }
    },
    hamilton: {
      nom: 'Hamilton', rarete: 'rare',
      effet: '<b>×2 coef</b>, mais <b>1 échange de moins</b> à chaque étape.',
      histoire: 'En 1843, en se promenant à Dublin, il trouve enfin la formule de ses « quaternions »… et la grave aussitôt dans la pierre d\'un pont.',
      cordee: function () { return { xc: 2 }; },
      passif: { echanges: -1 }
    },
    vonneumann: {
      nom: 'Von Neumann', rarete: 'legendaire',
      effet: '<b>×1,5 coef</b> pour chaque compagnon <b>Commun</b> de ton équipe.',
      histoire: 'Calculateur prodige, il participe en 1945 à la conception des premiers ordinateurs et fonde la théorie des jeux, qui étudie comment bien décider.',
      cordee: function (ctx) { return ctx.communs ? { xc: Math.pow(1.5, ctx.communs) } : null; }
    },
    godel: {
      nom: 'Gödel', rarete: 'legendaire',
      effet: 'Incomplétude : <b>×3 coef</b> si ton équipe compte <b>3 compagnons ou moins</b>.',
      histoire: 'En 1931, ce jeune logicien autrichien prouve que, dans toute théorie mathématique assez riche, certaines vérités ne pourront jamais être démontrées.',
      cordee: function (ctx) { return ctx.nbCompagnons <= 3 ? { xc: 3 } : null; }
    }
  };
  Object.keys(COMPAGNONS).forEach(function (id) {
    COMPAGNONS[id].id = id;
    COMPAGNONS[id].prix = RARETES[COMPAGNONS[id].rarete].prix;
  });

  /* Finitions : un compagnon aussi peut être amélioré (outil du refuge, ou trouvé tel quel).
     L'effet s'applique à CHAQUE cordée, au tour du compagnon (de gauche à droite). */
  var FINITIONS = {
    renforcee: { nom: 'Renforcé', nomF: 'Renforcée', points: 30, surcout: 2, effet: '<b>+30 points</b> à chaque cordée' },
    brillante: { nom: 'Brillant', nomF: 'Brillante', coef: 4, surcout: 2, effet: '<b>+4 coef</b> à chaque cordée' },
    cristal: { nom: 'Cristal', nomF: 'Cristal', x: 1.2, surcout: 3, effet: '<b>×1,2 coef</b> à chaque cordée' },
    doree: { nom: 'Doré', nomF: 'Dorée', etape: 2, surcout: 2, effet: '<b>+2 pièces</b> à chaque étape réussie' },
    plume: { nom: 'Poids plume', nomF: 'Poids plume', surcout: 3, effet: 'ne prend <b>pas de place</b> dans l\'équipe' }
  };
  function nomFinition(id, fin) {
    var d = FINITIONS[fin];
    return d ? (COMPAGNONS[id] && COMPAGNONS[id].femme ? d.nomF : d.nom) : '';
  }
  function placesPrises(run) {
    return run.compagnons.filter(function (c) { return c.fin !== 'plume'; }).length;
  }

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

  function sommePassifs(run, cle) {
    var s = 0, compagnons = run.compagnons;
    for (var i = 0; i < compagnons.length; i++) {
      var e = effectif(compagnons, i);
      if (e && e.def.passif && e.def.passif[cle]) s += e.def.passif[cle];
    }
    var pq = PAQUETS[run.depart];
    if (pq && pq.passif && pq.passif[cle]) s += pq.passif[cle];
    return s;
  }

  /* ════════════ 5. LES RIVAUX (duels des sommets) ════════════

     À chaque sommet, un scientifique d'une autre discipline lance un défi.
     main, cordees        → cartes en main / cordées en plus ou en moins
     maxCartes            → nombre maximal de cartes jouées à la fois
     echangesFixes        → nombre d'échanges imposé
     typesUniques         → chaque type de cordée ne sert qu'une fois
     objectifX            → multiplie l'objectif
     neutralise(c, m)     → vrai si la carte ne marque pas
     plusPetite           → la plus petite carte de chaque cordée ne marque pas
     parite               → 'pair' / 'impair' : nombre de cartes à jouer
     minCartes            → nombre minimal de cartes jouées à la fois
     plusGrande           → la plus grande carte de chaque cordée ne marque pas
     pasDeSuite           → pas deux fois de suite le même type de cordée
     niveauxUn            → les fiches de révision ne comptent plus
     sansBonus            → les cartes améliorées perdent leur bonus
     aveugle              → pas d'aperçu du score (interface)
     mainNeuve            → la main est remplacée après chaque cordée
     endort               → le compagnon le plus à gauche ne marque plus
     pousse               → la main gagne une carte après chaque cordée
     echanges             → échanges en plus ou en moins (météo)
     demiVie              → la main perd une carte après chaque cordée
     note(m)              → rappel affiché pendant l'étape (quand le défi évolue) */

  var DISCIPLINES = {
    physique: 'Physique', astronomie: 'Astronomie', chimie: 'Chimie', biologie: 'Biologie'
  };

  var RIVAUX = {
    galilee: {
      nom: 'Galilée', discipline: 'astronomie', defi: 'Les quatre lunes',
      desc: 'Tu ne peux jouer que <b>4 cartes</b> à la fois.',
      replique: 'Ma lunette m\'a montré quatre lunes autour de Jupiter. Quatre, pas une de plus : tu joueras quatre cartes !',
      histoire: 'En 1610, Galilée pointe sa lunette vers le ciel et découvre quatre lunes qui tournent autour de Jupiter. Pour lui, le grand livre de la nature est « écrit en langage mathématique ».',
      maxCartes: 4
    },
    torricelli: {
      nom: 'Torricelli', discipline: 'physique', defi: 'Le vide',
      desc: 'Ta main contient <b>une carte de moins</b>.',
      replique: 'J\'ai fait le vide en haut de mon tube… et maintenant dans ta main !',
      histoire: 'En 1643, Torricelli retourne un tube plein de mercure dans une cuve : le mercure descend un peu et laisse un espace vide en haut. Il vient d\'inventer le baromètre, qui mesure la pression de l\'air.',
      main: -1
    },
    huygens: {
      nom: 'Huygens', discipline: 'physique', defi: 'L\'horloge',
      desc: '<b>Une cordée de moins</b> pour cette étape.',
      replique: 'Tic, tac… Mon horloge ne s\'arrête jamais. Le temps t\'est compté !',
      histoire: 'En 1656, Christiaan Huygens invente l\'horloge à pendule, bien plus précise que toutes les autres. Il a aussi découvert Titan, la plus grosse lune de Saturne.',
      cordees: -1
    },
    pasteur: {
      nom: 'Pasteur', discipline: 'biologie', defi: 'Les microbes',
      desc: 'Les cartes de <b>1 à 10</b> ne marquent pas.',
      replique: 'Méfie-toi des tout-petits ! Ici, les nombres de 1 à 10 ne comptent plus.',
      histoire: 'Louis Pasteur montre que des êtres vivants minuscules, les microbes, peuvent causer des maladies. En 1885, son vaccin contre la rage sauve le jeune Joseph Meister.',
      neutralise: function (c) { return c.n <= 10; }
    },

    tesla: {
      nom: 'Tesla', discipline: 'physique', defi: 'Courant alternatif',
      desc: 'Ça alterne : à ta 1ʳᵉ cordée, les cartes <b>paires</b> ne marquent pas ; à la 2ᵉ, ce sont les <b>impaires</b> ; et ainsi de suite.',
      replique: 'Mon courant change de sens cent fois par seconde. Pair, impair, pair, impair… Sauras-tu suivre ?',
      histoire: 'Vers 1888, Nikola Tesla met au point des moteurs à courant alternatif. C\'est ce courant, qui change de sens cent fois par seconde, qui arrive aujourd\'hui dans nos prises.',
      neutralise: function (c, m) { return (m.numero % 2 === 0) === (c.n % 2 === 0); },
      note: function (m) { return 'Cordée n° ' + (m.numero + 1) + ' : les cartes <b>' + (m.numero % 2 === 0 ? 'paires' : 'impaires') + '</b> ne marquent pas.'; }
    },
    darwin: {
      nom: 'Darwin', discipline: 'biologie', defi: 'Sélection naturelle',
      desc: 'Dans chaque cordée de 2 cartes ou plus, <b>la plus petite carte ne marque pas</b>.',
      replique: 'Dans la nature, tout le monde ne passe pas. Dans tes cordées non plus : la plus petite carte restera en bas !',
      histoire: 'En 1859, Charles Darwin publie « L\'Origine des espèces » : les êtres vivants les mieux adaptés à leur milieu ont plus de descendants, et les espèces se transforment peu à peu.',
      plusPetite: true
    },
    lavoisier: {
      nom: 'Lavoisier', discipline: 'chimie', defi: 'Rien ne se perd',
      desc: '<b>Un seul échange</b> pour toute l\'étape.',
      replique: 'Rien ne se perd, rien ne se crée… alors n\'espère pas te débarrasser de tes cartes !',
      histoire: 'Au XVIIIᵉ siècle, Antoine Lavoisier pèse tout avant et après ses expériences : la masse ne change pas. On résume son idée ainsi : « Rien ne se perd, rien ne se crée, tout se transforme. »',
      echangesFixes: 1
    },
    mendeleiev: {
      nom: 'Mendeleïev', discipline: 'chimie', defi: 'Chacun sa case',
      desc: 'Chaque <b>type de cordée</b> ne peut être joué qu\'<b>une seule fois</b>.',
      replique: 'Dans mon tableau, chaque élément a sa case, et une seule. Chaque type de cordée ne servira qu\'une fois !',
      histoire: 'En 1869, Dmitri Mendeleïev range tous les éléments chimiques connus dans un tableau. Il laisse même des cases vides pour des éléments pas encore découverts… et il avait raison !',
      typesUniques: true
    },
    rutherford: {
      nom: 'Rutherford', discipline: 'physique', defi: 'Le noyau',
      desc: 'Les <b>nombres premiers</b> ne marquent pas.',
      replique: 'Les nombres premiers sont les atomes des nombres : impossible de les casser. Moi, les atomes, je les bombarde !',
      histoire: 'En 1911, Ernest Rutherford explique une expérience étonnante : des particules lancées sur une feuille d\'or la traversent presque toutes, mais quelques-unes rebondissent. L\'atome est presque vide, avec un minuscule noyau au centre.',
      neutralise: function (c) { return estPremier(c.n); }
    },
    hubble: {
      nom: 'Hubble', discipline: 'astronomie', defi: 'L\'Univers grandit',
      desc: 'L\'objectif est <b>une fois et demie plus haut</b>.',
      replique: 'Plus une galaxie est loin, plus elle s\'éloigne vite. Ton objectif aussi vient de s\'éloigner !',
      histoire: 'En 1929, Edwin Hubble observe que les galaxies s\'éloignent de nous, d\'autant plus vite qu\'elles sont loin : l\'Univers est en expansion.',
      objectifX: 1.5
    },
    franklin: {
      nom: 'Rosalind Franklin', discipline: 'chimie', defi: 'Double hélice',
      desc: 'Tout va par paires : tu dois jouer <b>2 ou 4 cartes</b> à la fois.',
      replique: 'L\'ADN s\'enroule en deux brins, et tout y va par paires. Tes cartes aussi : deux ou quatre, jamais trois !',
      histoire: 'En 1952, dans le laboratoire de Rosalind Franklin, une photo de l\'ADN aux rayons X, le « cliché 51 », révèle une forme en hélice. Elle a été décisive pour comprendre comment l\'ADN est construit.',
      parite: 'pair', maxCartes: 4, femme: true
    },

    einstein: {
      nom: 'Einstein', discipline: 'physique', defi: 'E = mc²',
      desc: 'Aucun piège : juste un objectif <b>immense</b>.',
      replique: 'Pas de piège avec moi. Juste une question d\'énergie : en as-tu assez pour le dernier sommet ?',
      histoire: 'En 1905, à 26 ans, Albert Einstein publie quatre articles qui bouleversent la physique. Le plus célèbre mène à E = mc² : la masse est une forme d\'énergie.',
      objectifX: 1.15
    },
    newton: {
      nom: 'Newton', discipline: 'physique', defi: 'La gravité',
      desc: 'Les cartes de <b>31 à 40</b> ne marquent pas.',
      replique: 'Tout ce qui monte finit par redescendre. Tes plus grandes cartes, de 31 à 40, resteront au sol !',
      histoire: 'En 1687, Isaac Newton explique avec une seule loi pourquoi les pommes tombent et pourquoi la Lune tourne autour de la Terre : la gravitation universelle.',
      neutralise: function (c) { return c.n >= 31; }
    },
    curie: {
      nom: 'Marie Curie', discipline: 'physique', defi: 'Demi-vie',
      desc: 'Après chaque cordée, ta main <b>perd une carte</b> (elle ne descend pas sous 5).',
      replique: 'La radioactivité s\'épuise peu à peu. Ta main aussi : une carte de moins après chaque cordée !',
      histoire: 'Marie Curie découvre le polonium et le radium, et invente le mot « radioactivité ». Elle est la seule personne à avoir reçu deux prix Nobel dans deux sciences différentes : physique en 1903, chimie en 1911.',
      demiVie: true, femme: true,
      note: function (m) { return 'Ta main contient maintenant <b>' + m.tailleMain + ' cartes</b>.'; }
    },
    wu: {
      nom: 'Chien-Shiung Wu', discipline: 'physique', defi: 'La parité brisée',
      desc: 'Tu dois jouer <b>1, 3 ou 5 cartes</b> à la fois.',
      replique: 'On croyait la parité intouchable. Je l\'ai brisée ! Avec moi, tu joueras un nombre impair de cartes : une, trois ou cinq.',
      histoire: 'En 1957, la physicienne Chien-Shiung Wu prouve par une expérience que la nature ne traite pas exactement de la même façon la gauche et la droite. Les physiciens appelaient cette symétrie « la parité » et la croyaient intouchable.',
      parite: 'impair', femme: true
    },
    carver: {
      nom: 'George W. Carver', discipline: 'biologie', defi: 'La rotation des cultures',
      desc: 'Tu ne peux pas jouer <b>deux fois de suite</b> le même type de cordée.',
      replique: 'Une terre s\'épuise si l\'on y plante toujours la même chose. Tes cordées aussi : jamais deux fois de suite la même !',
      histoire: 'Né esclave vers 1864, George Washington Carver devient un grand agronome. Il apprend aux fermiers du sud des États-Unis à alterner le coton avec l\'arachide ou la patate douce pour redonner vie à leurs terres.',
      pasDeSuite: true,
      note: function (m) { return m.dernierType && m.dernierType !== 'solo' ? 'Tu viens de jouer <b>' + COMBOS[m.dernierType].nom + '</b> : interdit pour cette cordée.' : ''; }
    },
    boyle: {
      nom: 'Boyle', discipline: 'physique', defi: 'Sous pression',
      desc: 'Ta main contient <b>deux cartes de moins</b>, mais tu as <b>une cordée de plus</b>.',
      replique: 'Quand je double la pression, le volume est divisé par deux. Voyons comment tu respires avec une main toute serrée !',
      histoire: 'En 1662, Robert Boyle mesure que si l\'on double la pression sur un gaz, son volume est divisé par deux. C\'est l\'une des premières lois de la physique écrites comme une formule.',
      main: -2, cordees: 1
    },
    kepler: {
      nom: 'Kepler', discipline: 'astronomie', defi: 'Les trois lois',
      desc: 'Chaque cordée doit compter <b>exactement 3 cartes</b>.',
      replique: 'Mes planètes obéissent à trois lois. Toi aussi : trois cartes, ni plus ni moins !',
      histoire: 'Entre 1609 et 1619, Kepler découvre trois lois : les planètes tournent autour du Soleil sur des ellipses, et plus vite quand elles en sont proches. Il les a trouvées au prix d\'années de calculs.',
      minCartes: 3, maxCartes: 3
    },
    meitner: {
      nom: 'Lise Meitner', discipline: 'physique', defi: 'La fission',
      desc: 'Dans chaque cordée de 2 cartes ou plus, <b>la plus grande carte ne marque pas</b>.',
      replique: 'Les plus gros noyaux finissent par se casser. Ta plus grande carte aussi !',
      histoire: 'En 1938, Lise Meitner comprend qu\'un noyau d\'uranium peut se casser en deux en libérant une énergie énorme : c\'est la fission nucléaire. Le prix Nobel ira pourtant à son collègue Otto Hahn.',
      plusGrande: true, femme: true
    },
    chandrasekhar: {
      nom: 'Chandrasekhar', discipline: 'astronomie', defi: 'L\'effondrement',
      desc: 'Tes fiches de révision ne comptent plus : toutes tes cordées reviennent au <b>niveau 1</b>.',
      replique: 'Une étoile trop lourde finit par s\'effondrer sur elle-même. Tes niveaux aussi : retour au niveau 1 !',
      histoire: 'En 1930, à 19 ans, sur le bateau qui l\'emmène d\'Inde en Angleterre, Chandrasekhar calcule qu\'une étoile en fin de vie s\'effondre sur elle-même si elle pèse plus de 1,4 fois le Soleil. On ne le croit pas tout de suite… Prix Nobel en 1983.',
      niveauxUn: true
    },
    alhazen: {
      nom: 'Ibn al-Haytham', discipline: 'physique', defi: 'La chambre noire',
      desc: 'Tu joues <b>dans le noir</b> : plus d\'aperçu du score ni de repères sur les cartes.',
      replique: 'Entre dans ma chambre noire. Un seul rayon de lumière y pénètre… à toi de réfléchir sans tes repères !',
      histoire: 'Vers l\'an 1000, au Caire, Ibn al-Haytham (Alhazen) étudie la lumière dans une pièce obscure percée d\'un petit trou. Il comprend que l\'on voit parce que la lumière entre dans l\'œil, et il vérifie chaque idée par l\'expérience.',
      aveugle: true
    },
    hodgkin: {
      nom: 'Dorothy Hodgkin', discipline: 'chimie', defi: 'Aux rayons X',
      desc: 'Les <b>cartes améliorées</b> (Renforcée, Brillante, Cristal, Dorée) perdent leur bonus.',
      replique: 'Mes rayons X voient à travers tout. Sous leur vernis, tes cartes sont bien ordinaires !',
      histoire: 'Dorothy Hodgkin photographie des cristaux aux rayons X pour deviner la forme des molécules. Elle révèle ainsi la structure de la pénicilline, de la vitamine B12 puis de l\'insuline. Prix Nobel de chimie en 1964.',
      sansBonus: true, femme: true
    },
    mcclintock: {
      nom: 'Barbara McClintock', discipline: 'biologie', defi: 'Les gènes sauteurs',
      desc: 'Après chaque cordée, <b>toute ta main est remplacée</b>.',
      replique: 'Dans mon maïs, les gènes changent de place sans prévenir. Tes cartes aussi !',
      histoire: 'En étudiant les grains colorés du maïs, Barbara McClintock découvre dans les années 1940 que des gènes peuvent changer de place. On ne la croit pas… jusqu\'à son prix Nobel, en 1983.',
      mainNeuve: true, femme: true
    },
    payne: {
      nom: 'Cecilia Payne', discipline: 'astronomie', defi: 'L\'étoile éteinte',
      desc: 'Ton compagnon <b>le plus à gauche</b> est endormi : il ne fait rien.',
      replique: 'Je sais de quoi sont faites les étoiles… et comment en éteindre une. Ton premier compagnon va dormir !',
      histoire: 'En 1925, Cecilia Payne démontre que les étoiles sont faites presque entièrement d\'hydrogène et d\'hélium. L\'idée paraît si folle qu\'on lui conseille d\'abord de ne pas l\'affirmer.',
      endort: true, femme: true
    },
    maathai: {
      nom: 'Wangari Maathai', discipline: 'biologie', defi: 'La forêt qui pousse',
      desc: 'Ta main commence avec <b>trois cartes de moins</b>, puis gagne <b>une carte</b> après chaque cordée.',
      replique: 'Une forêt commence par une seule pousse. Ta main aussi : elle grandira cordée après cordée, si tu es patient !',
      histoire: 'Biologiste kényane, Wangari Maathai fonde en 1977 le Mouvement de la ceinture verte, qui a planté plus de 30 millions d\'arbres. En 2004, elle est la première Africaine à recevoir le prix Nobel de la paix.',
      main: -3, pousse: true, femme: true,
      note: function (m) { return 'Ta main contient maintenant <b>' + m.tailleMain + ' cartes</b>.'; }
    }
  };
  Object.keys(RIVAUX).forEach(function (id) { RIVAUX[id].id = id; });
  var RIVAUX_DOUX = ['galilee', 'torricelli', 'huygens', 'pasteur', 'wu', 'carver', 'boyle'];
  var RIVAUX_DURS = ['tesla', 'darwin', 'lavoisier', 'mendeleiev', 'rutherford', 'hubble', 'franklin',
    'kepler', 'meitner', 'alhazen', 'hodgkin', 'mcclintock', 'payne', 'maathai'];
  var RIVAUX_FINAUX = ['einstein', 'newton', 'curie', 'chandrasekhar'];

  /* La météo des parois : un petit imprévu (à partir du 2ᵉ massif), avec une prime quand il gêne.
     Mêmes réglages que les rivaux. */
  var METEOS = {
    soleil: { nom: 'Grand soleil', desc: 'Tu y vois clair : <b>une carte de plus</b> en main.', main: 1 },
    eclaircie: { nom: 'Éclaircie', desc: 'Le temps de souffler : <b>un échange de plus</b>.', echanges: 1 },
    brouillard: { nom: 'Brouillard', desc: 'On n\'y voit pas à dix mètres : <b>une carte de moins</b> en main.', main: -1, prime: 2 },
    vent: { nom: 'Vent de face', desc: 'Chaque geste coûte : <b>un échange de moins</b>.', echanges: -1, prime: 2 },
    verglas: { nom: 'Verglas', desc: 'Prudence : tu ne peux jouer que <b>4 cartes</b> à la fois.', maxCartes: 4, prime: 2 },
    neige: {
      nom: 'Neige fraîche', desc: 'Les petites prises sont recouvertes : les cartes de <b>1 à 9</b> ne marquent pas.', prime: 3,
      neutralise: function (c) { return c.n <= 9; }
    },
    orage: { nom: 'Orage', desc: 'Il faut faire vite : <b>une cordée de moins</b>, mais l\'objectif baisse de 20 %.', cordees: -1, objectifX: 0.8, prime: 2 },
    rafales: { nom: 'Rafales', desc: 'Le vent emporte tout : après chaque cordée, <b>toute ta main est remplacée</b>.', mainNeuve: true, prime: 2 }
  };
  Object.keys(METEOS).forEach(function (id) { METEOS[id].id = id; });
  var ORDRE_METEOS = Object.keys(METEOS);
  var MAIN_MIN_DEMI_VIE = 5;

  /* ════════════ 6. DIFFICULTÉS ET PAQUETS DE DÉPART ════════════ */

  var DIFFICULTES = {
    rando: {
      nom: 'Randonnée', sous: 'Pour découvrir',
      desc: 'Objectifs plus bas, un échange en plus, indices à volonté et cartes annotées (premier, carré…).',
      objectifX: 0.6, pieces: 6, echanges: 1, indices: 99, annote: true, guide: true
    },
    ascension: {
      nom: 'Ascension', sous: 'Le jeu normal',
      desc: 'Les objectifs normaux, avec 2 indices par étape.',
      objectifX: 1, pieces: 4, echanges: 0, indices: 2, annote: false, guide: true
    },
    expedition: {
      nom: 'Expédition', sous: 'Pour les experts',
      desc: 'Objectifs nettement plus hauts, et aucun indice.',
      objectifX: 1.4, pieces: 4, echanges: 0, indices: 0, annote: false, guide: false
    }
  };
  var ORDRE_DIFFICULTES = ['rando', 'ascension', 'expedition'];

  /* preparer(run, rng) modifie la partie au départ ; passif s'ajoute à chaque étape ;
     deblocage : { texte, test(p) } où p résume le profil du joueur
     (etapes, victoires, rivaux, compagnons, combos{…}). */
  var PAQUETS = {
    classique: {
      nom: 'Le Classique', desc: 'Les 40 cartes, de 1 à 40. Parfait pour une première ascension.'
    },
    troc: {
      nom: 'Le Troqueur', desc: '<b>+2 échanges</b> à chaque étape.',
      passif: { echanges: 2 }
    },
    grandemain: {
      nom: 'La Grande Main', desc: 'Ta main contient <b>9 cartes</b> au lieu de 8.',
      passif: { main: 1 }
    },
    leger: {
      nom: 'Le Sac Léger', desc: 'Seulement les cartes de <b>1 à 30</b> : tu retrouves plus vite tes nombres préférés.',
      deblocage: { texte: 'Franchis 3 étapes dans une même partie.', test: function (p) { return p.etapes >= 3; } },
      preparer: function (run) { run.paquet = run.paquet.filter(function (c) { return c.n <= 30; }); }
    },
    carres: {
      nom: 'Le Damier', desc: 'Les carrés parfaits (1, 4, 9, 16, 25, 36) sont <b>en triple</b> : 52 cartes.',
      deblocage: { texte: 'Joue 5 cordées « Carrés ».', test: function (p) { return (p.combos.carres || 0) >= 5; } },
      preparer: function (run) {
        [1, 4, 9, 16, 25, 36].forEach(function (n) { ajouterCarte(run, n); ajouterCarte(run, n); });
      }
    },
    premiers: {
      nom: 'Les Insécables', desc: 'Les 12 nombres premiers sont <b>en double</b> : 52 cartes.',
      deblocage: { texte: 'Joue 10 cordées « Premiers ».', test: function (p) { return (p.combos.premiers || 0) >= 10; } },
      preparer: function (run) {
        for (var n = 2; n <= 40; n++) if (estPremier(n)) ajouterCarte(run, n);
      }
    },
    tresor: {
      nom: 'Le Trésor', desc: 'Tu pars avec <b>8 pièces de plus</b>.',
      deblocage: { texte: 'Franchis 6 étapes dans une même partie.', test: function (p) { return p.etapes >= 6; } },
      preparer: function (run) { run.pieces += 8; }
    },
    guide: {
      nom: 'L\'Encordé', desc: 'Un <b>compagnon</b> tiré au sort t\'accompagne dès le départ.',
      deblocage: { texte: 'Recrute 12 mathématiciens différents.', test: function (p) { return p.compagnons >= 12; } },
      preparer: function (run, rng) {
        var communs = Object.keys(COMPAGNONS).filter(function (id) { return COMPAGNONS[id].rarete === 'commun'; });
        run.compagnons.push(creerCompagnon(tirer(communs, rng)));
      }
    },
    cristal: {
      nom: 'Le Précieux', desc: '<b>6 cartes</b> tirées au sort sont déjà améliorées.',
      deblocage: { texte: 'Bats 4 rivaux différents.', test: function (p) { return p.rivaux >= 4; } },
      preparer: function (run, rng) {
        var bonus = ['renforcee', 'renforcee', 'brillante', 'brillante', 'cristal', 'doree'];
        melanger(run.paquet, rng).slice(0, bonus.length).forEach(function (c, i) { c.bonus = bonus[i]; });
      }
    }
  };
  var ORDRE_PAQUETS = ['classique', 'troc', 'grandemain', 'leger', 'carres', 'premiers', 'tresor', 'guide', 'cristal'];
  Object.keys(PAQUETS).forEach(function (id) { PAQUETS[id].id = id; });

  function paquetDebloque(id, p) {
    var d = PAQUETS[id] && PAQUETS[id].deblocage;
    if (!d) return true;
    return !!(p && d.test({
      etapes: p.etapes || 0, victoires: p.victoires || 0, rivaux: p.rivaux || 0,
      compagnons: p.compagnons || 0, combos: p.combos || {}
    }));
  }

  /* ════════════ 7. LE PARCOURS ════════════ */

  var MASSIFS = [
    { nom: 'Les Collines des Tables', court: 'Collines' },
    { nom: 'La Forêt des Diviseurs', court: 'Forêt' },
    { nom: 'Les Aiguilles Premières', court: 'Aiguilles' },
    { nom: 'Le Toit des Nombres', court: 'Toit' }
  ];
  var TYPES_ETAPE = ['Sentier', 'Paroi', 'Sommet'];
  var OBJECTIFS = [300, 450, 700, 1100, 1650, 2500, 3700, 5400, 8000, 11000, 15000, 20500];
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

  function arrondir(x) {
    var pas = x < 1000 ? 10 : (x < 10000 ? 50 : (x < 100000 ? 500 : 1000));
    return Math.round(x / pas) * pas;
  }

  /* ════════════ 8. LE HASARD (rejouable grâce au code de partie) ════════════

     Tout le hasard d'une partie découle de son code : deux joueurs qui entrent
     le même code reçoivent les mêmes cartes, les mêmes rivaux et le même refuge. */

  function hacher(texte) {
    var h = 2166136261;
    for (var i = 0; i < texte.length; i++) { h ^= texte.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function generateur(graine) {
    var a = graine >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function rngPour(run, cle) { return generateur(hacher(run.graine + ':' + cle)); }

  var LETTRES_CODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // sans 0/O ni 1/I
  function codeAleatoire(rng) {
    var s = '';
    for (var i = 0; i < 5; i++) s += LETTRES_CODE[Math.floor(hasard(rng) * LETTRES_CODE.length)];
    return s;
  }
  function normaliserCode(code) {
    return String(code == null ? '' : code).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  }
  /* Code du défi du jour : le même pour tout le monde, il change à minuit */
  function codeDuJour(date) {
    var d = date || new Date();
    function deux(x) { return (x < 10 ? '0' : '') + x; }
    return 'JOUR' + d.getFullYear() + deux(d.getMonth() + 1) + deux(d.getDate());
  }

  function hasard(rng) { return (rng || Math.random)(); }
  function tirer(tab, rng) { return tab[Math.floor(hasard(rng) * tab.length)]; }
  function entier(rng, a, b) { return a + Math.floor(hasard(rng) * (b - a + 1)); }
  function melanger(tab, rng) {
    var t = tab.slice();
    for (var i = t.length - 1; i > 0; i--) {
      var j = Math.floor(hasard(rng) * (i + 1));
      var x = t[i]; t[i] = t[j]; t[j] = x;
    }
    return t;
  }

  /* ════════════ 9. LA PARTIE ════════════ */

  function ajouterCarte(run, n, bonus) {
    var c = { uid: run.prochainUid++, n: n, bonus: bonus || null };
    run.paquet.push(c);
    return c;
  }

  function creerCompagnon(id) {
    var def = COMPAGNONS[id], c = { id: id };
    if (def.etatInitial) { var e = def.etatInitial(); for (var k in e) c[k] = e[k]; }
    return c;
  }

  /* options : { difficulte, depart, code, defi } */
  var CLASSES = ['6e', '5e', '4e', '3e'];
  var NOMS_CLASSES = { '6e': '6ᵉ', '5e': '5ᵉ', '4e': '4ᵉ', '3e': '3ᵉ' };
  /* Sans classe choisie, on considère tout le programme du collège */
  function rangClasse(c) { var i = CLASSES.indexOf(c); return i < 0 ? CLASSES.length - 1 : i; }

  function nouvellePartie(options) {
    var o = options || {};
    var code = normaliserCode(o.code) || codeAleatoire(o.rng);
    var difficulte = DIFFICULTES[o.difficulte] ? o.difficulte : 'ascension';
    var depart = PAQUETS[o.depart] ? o.depart : 'classique';
    var niveaux = {}, joues = {};
    ORDRE_COMBOS.forEach(function (c) { niveaux[c] = 1; joues[c] = 0; });
    var run = {
      v: 2, code: code, graine: hacher(code), defi: o.defi || null,
      difficulte: difficulte, depart: depart, classe: CLASSES.indexOf(o.classe) >= 0 ? o.classe : null,
      etape: 0, pieces: DIFFICULTES[difficulte].pieces, prochainUid: 1,
      paquet: [], niveaux: niveaux, compagnons: [], rivaux: [],
      stats: { joues: joues, meilleure: null, cordees: 0, total: 0, questions: 0, bonnes: 0, indices: 0, rivaux: [] },
      phase: 'intro', manche: null, refuge: null, victoire: false, meteo: true
    };
    for (var n = 1; n <= 40; n++) ajouterCarte(run, n);
    var rng = rngPour(run, 'rivaux');
    var durs = melanger(RIVAUX_DURS, rng);
    run.rivaux = [tirer(RIVAUX_DOUX, rng), durs[0], durs[1], tirer(RIVAUX_FINAUX, rng)];
    if (PAQUETS[depart].preparer) PAQUETS[depart].preparer(run, rngPour(run, 'depart'));
    return run;
  }

  /* Identifiant du rival de l'étape (null hors sommet) */
  function rivalDe(run, index) {
    var info = infoEtape(index);
    if (!info.sommet) return null;
    if (index < NB_ETAPES) return run.rivaux[info.massif];
    return tirer(RIVAUX_DURS.concat(RIVAUX_FINAUX), rngPour(run, 'rival' + index));
  }

  /* Météo de l'étape (null le plus souvent) : seulement sur les parois, à partir du 2ᵉ massif */
  function meteoDe(run, index) {
    var info = infoEtape(index);
    if (!run.meteo || info.type !== 1 || index < 3) return null;
    return tirer(ORDRE_METEOS, rngPour(run, 'meteo' + index));
  }

  /* Les règles spéciales de l'étape en cours : celles du rival au sommet, de la météo sur une paroi */
  function rivalActif(run) {
    var m = run.manche;
    return (m && m.rival && RIVAUX[m.rival]) || (m && m.meteo && METEOS[m.meteo]) || {};
  }

  /* Remet à niveau une partie sauvegardée par une version plus ancienne du jeu */
  function migrer(run) {
    if (!run || !run.niveaux || !run.stats) return run;
    ORDRE_COMBOS.forEach(function (c) {
      if (!run.niveaux[c]) run.niveaux[c] = 1;
      if (!run.stats.joues[c]) run.stats.joues[c] = 0;
    });
    if (run.manche && !run.manche.tailleMainMax) run.manche.tailleMainMax = run.manche.tailleMain;
    if (run.refuge && !run.refuge.fins) run.refuge.fins = [null, null, null];
    return run;
  }

  function objectifDe(run, index) {
    var base = index < NB_ETAPES
      ? OBJECTIFS[index]
      : OBJECTIFS[NB_ETAPES - 1] * Math.pow(1.6, index - NB_ETAPES + 1);
    var r = RIVAUX[rivalDe(run, index)] || METEOS[meteoDe(run, index)];
    return arrondir(base * DIFFICULTES[run.difficulte].objectifX * (r && r.objectifX || 1));
  }

  function carte(run, uid) {
    for (var i = 0; i < run.paquet.length; i++) if (run.paquet[i].uid === uid) return run.paquet[i];
    return null;
  }

  /* La main est rangée par ordre croissant… tant que le joueur ne l'a pas rangée lui-même */
  function piocher(run) {
    var m = run.manche;
    while (m.main.length < m.tailleMain && m.pioche.length) m.main.push(m.pioche.shift());
    if (m.tri !== false) m.main.sort(function (a, b) { return carte(run, a).n - carte(run, b).n || a - b; });
  }

  function trierMain(run) {
    var m = run.manche;
    if (!m) return;
    m.tri = true;
    m.main.sort(function (a, b) { return carte(run, a).n - carte(run, b).n || a - b; });
  }

  /* Déplace la carte de la position « de » à la position « vers » (les cartes marquent de gauche à droite) */
  function placerCarte(run, de, vers) {
    var m = run.manche;
    if (!m || de === vers || de < 0 || vers < 0 || de >= m.main.length || vers >= m.main.length) return false;
    m.main.splice(vers, 0, m.main.splice(de, 1)[0]);
    m.tri = false;
    return true;
  }

  /* Range la main pour que les cartes « uids » se suivent dans cet ordre (à la place de la première) */
  function rangerMain(run, uids) {
    var m = run.manche;
    var pos = m.main.map(function (u, i) { return uids.indexOf(u) >= 0 ? i : -1; }).filter(function (i) { return i >= 0; });
    if (pos.length !== uids.length) return false;
    var dejaBon = pos.every(function (p, i) { return m.main[p] === uids[i]; });
    if (dejaBon) return false;
    pos.forEach(function (p, i) { m.main[p] = uids[i]; });
    m.tri = false;
    return true;
  }

  function demarrerEtape(run, rng) {
    var rivalId = rivalDe(run, run.etape), meteoId = rivalId ? null : meteoDe(run, run.etape);
    var a = rivalId ? RIVAUX[rivalId] : (meteoId ? METEOS[meteoId] : {});
    var diff = DIFFICULTES[run.difficulte];
    var echanges = ECHANGES + diff.echanges + sommePassifs(run, 'echanges') + (a.echanges || 0);
    if (a.echangesFixes != null) echanges = a.echangesFixes;
    var pleine = Math.max(3, TAILLE_MAIN + sommePassifs(run, 'main') + (a.pousse ? 0 : (a.main || 0)));
    run.manche = {
      rival: rivalId,
      meteo: meteoId,
      objectif: objectifDe(run, run.etape),
      score: 0,
      cordees: Math.max(1, CORDEES + sommePassifs(run, 'cordees') + (a.cordees || 0)),
      echanges: Math.max(0, echanges),
      tailleMain: a.pousse ? Math.max(3, pleine + a.main) : pleine,
      tailleMainMax: pleine,
      maxCartes: a.maxCartes || MAX_JOUEES,
      indices: diff.indices,
      numero: 0,
      typesJoues: [],
      dernierType: null,
      echangesFaits: 0,
      tri: true,
      pioche: melanger(run.paquet.map(function (c) { return c.uid; }), rng || rngPour(run, 'pioche' + run.etape)),
      main: []
    };
    piocher(run);
    run.phase = 'jeu';
    return run.manche;
  }

  /* Vrai si la carte ne marquera pas, quelle que soit la cordée (défi du rival) */
  function estNeutralisee(run, c) {
    var m = run.manche, a = rivalActif(run);
    return !!(a.neutralise && a.neutralise(c, m));
  }

  /* Le compagnon qui agit à l'emplacement i pendant les cordées (null s'il dort) */
  function compagnonActif(run, i) {
    if (i === 0 && rivalActif(run).endort) return null;
    return effectif(run.compagnons, i);
  }

  /* ── Calcul d'une cordée, étape par étape ──
     cand.cartes : les cartes de la cordée, de la plus petite à la plus grande ;
     cand.ordre  : les mêmes, dans l'ordre où elles marquent (de gauche à droite dans la main) ;
     reste       : les cartes gardées en main (non jouées). */
  function evaluer(run, cand, nbJouees, rng, reste, cartesSeules) {
    var m = run.manche, comps = run.compagnons, rival = rivalActif(run);
    var k = cand.cartes.length, ordre = cand.ordre || cand.cartes;
    var niveau = rival.niveauxUn ? 1 : run.niveaux[cand.combo];
    var base = baseCombo(cand.combo, k, niveau, cand.info);
    var points = base.points, coef = base.coef, pieces = 0, etapes = [];
    var actifs = comps.map(function (c, i) { return compagnonActif(run, i); });
    var ctx = {
      combo: cand.combo, k: k, info: cand.info, cartes: cand.cartes,
      ordre: ordre.map(function (c) { return c.n; }), niveau: niveau,
      nbJouees: nbJouees, numero: m.numero + 1, restantes: m.cordees - 1,
      nbCompagnons: comps.length, rng: rng || null, pieces: run.pieces,
      typesJoues: m.typesJoues, echangesFaits: m.echangesFaits || 0, duel: !!m.rival,
      sansBonus: !!rival.sansBonus,
      communs: comps.filter(function (c) { return COMPAGNONS[c.id].rarete === 'commun'; }).length,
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

    ordre.forEach(function (c, idx) {
      var ecartee = k >= 2 && ((rival.plusPetite && c === cand.cartes[0]) || (rival.plusGrande && c === cand.cartes[k - 1]));
      if (ecartee || estNeutralisee(run, c)) {
        etapes.push({ t: 'neutre', uid: c.uid, points: points, coef: coef });
        return;
      }
      var fois = 1;
      for (var i = 0; i < comps.length; i++) {
        var e = actifs[i];
        if (e && e.def.rejoue) fois += e.def.rejoue(c, idx, ctx);
      }
      for (var f = 0; f < fois; f++) {
        var b = c.bonus && !rival.sansBonus ? BONUS_CARTE[c.bonus] : null;
        appliquer({ dp: c.n + (b && b.points || 0), dc: b && b.coef || 0, xc: b && b.x || 0, pieces: b && b.pieces || 0 },
          { t: 'carte', uid: c.uid, n: c.n, rejoue: f > 0 });
        for (var j = 0; j < comps.length; j++) {
          var ef = actifs[j];
          if (!ef || !ef.def.carte) continue;
          var r = ef.def.carte(c, ctx, ef.etat);
          if (r) appliquer(r, { t: 'comp', i: j, id: ef.def.id, uid: c.uid });
        }
      }
    });

    if (cartesSeules) {
      // Pour chercher le meilleur ordre : l'état après les cartes, et ce que l'ordre change pour la suite
      var suite = '';
      actifs.forEach(function (e) { if (e && e.def.ordre && e.def.cordee) suite += JSON.stringify(e.def.cordee(ctx, e.etat)) + ';'; });
      return { points: points, coef: coef, suite: suite };
    }

    (reste || []).forEach(function (c) {
      for (var j = 0; j < comps.length; j++) {
        var em = actifs[j];
        if (!em || !em.def.enMain) continue;
        var r = em.def.enMain(c, ctx, em.etat);
        if (r) appliquer(r, { t: 'main', i: j, id: em.def.id, uid: c.uid });
      }
    });

    for (var q = 0; q < comps.length; q++) {
      var eq = actifs[q];
      if (eq && eq.def.cordee) {
        var rq = eq.def.cordee(ctx, eq.etat);
        if (rq) appliquer(rq, { t: 'comp', i: q, id: eq.def.id });
      }
      var fin = FINITIONS[comps[q].fin];
      if (fin && (fin.points || fin.coef || fin.x) && !(q === 0 && rival.endort)) {
        appliquer({ dp: fin.points, dc: fin.coef, xc: fin.x }, { t: 'comp', i: q, id: comps[q].id, fin: comps[q].fin });
      }
    }

    var total = Math.floor(points * coef + 1e-9);
    return { points: points, coef: coef, total: total, pieces: pieces, etapes: etapes, base: base, niveau: niveau };
  }

  var RANG = {};
  ORDRE_COMBOS.forEach(function (c, i) { RANG[c] = i; });

  /* Types de cordée refusés pour la prochaine cordée (défis de certains rivaux) */
  function typesInterdits(run) {
    var m = run.manche, a = rivalActif(run);
    if (a.typesUniques) return m.typesJoues;
    if (a.pasDeSuite && m.dernierType && m.dernierType !== 'solo') return [m.dernierType];
    return null;
  }

  /* Appelle f pour chaque ordre possible du tableau t */
  function permuter(t, f) {
    var a = t.slice(), n = a.length, c = [], i, j, x;
    for (i = 0; i < n; i++) c.push(0);
    f(a.slice());
    i = 0;
    while (i < n) {
      if (c[i] < i) {
        j = i % 2 ? c[i] : 0;
        x = a[j]; a[j] = a[i]; a[i] = x;
        f(a.slice());
        c[i]++; i = 0;
      } else { c[i] = 0; i++; }
    }
  }

  /* L'ordre des cartes change-t-il le résultat ? (une carte qui multiplie le coef, ou un compagnon sensible à l'ordre) */
  function ordreCompte(run, res) {
    for (var i = 0; i < run.compagnons.length; i++) {
      var e = compagnonActif(run, i);
      if (e && e.def.ordre) return true;
    }
    return res.etapes.some(function (e) { return e.uid != null && e.t !== 'main' && e.xc; });
  }

  /* Les ordres de jeu qui peuvent être les meilleurs pour cette cordée : ceux qu'aucun autre ne bat
     à la fois en points et en coef une fois les cartes passées (la suite du calcul ne fait que croître avec eux). */
  function bonsOrdres(run, cd, nb) {
    var gardes = [];
    permuter(cd.ordre, function (p) {
      cd.ordre = p;
      var r = evaluer(run, cd, nb, null, null, true);
      for (var i = 0; i < gardes.length; i++) {
        var g = gardes[i];
        if (g.suite === r.suite && g.points >= r.points && g.coef >= r.coef) return;
      }
      gardes = gardes.filter(function (g) { return !(g.suite === r.suite && r.points >= g.points && r.coef >= g.coef); });
      gardes.push({ points: r.points, coef: r.coef, suite: r.suite, ordre: p });
    });
    return gardes.map(function (g) { return g.ordre; });
  }

  /* Meilleure cordée contenue dans les cartes choisies (aperçu : sans hasard).
     Les cartes marquent dans l'ordre de « uids » ; libre (un objet-mémoire) → on cherche aussi le meilleur ordre. */
  function meilleure(run, uids, rng, libre) {
    var cartes = uids.map(function (u) { return carte(run, u); });
    if (!cartes.length) return null;
    var m = run.manche;
    var reste = m.main.filter(function (u) { return uids.indexOf(u) < 0; }).map(function (u) { return carte(run, u); });
    var cands = detecter(cartes, typesInterdits(run));
    if (!cands.length) {
      // « Chacun sa case » : même le Solo a déjà servi → la carte la plus haute ne rapporte que ses points
      var haute = cartes.slice().sort(function (a, b) { return b.n - a.n; })[0];
      cands = [{ combo: 'solo', cartes: [haute], info: {}, sansType: true }];
    }
    var best = null;
    cands.forEach(function (cd) {
      cd.ordre = cartes.filter(function (c) { return cd.cartes.indexOf(c) >= 0; });
      var res = evaluer(run, cd, cartes.length, null, reste);
      if (libre && cd.cartes.length > 1) {
        var cle = cd.combo + ':' + cd.cartes.map(function (c) { return c.uid; }).join('.');
        var bon = cd.ordre, depart = cd.ordre;
        if (!libre[cle]) libre[cle] = ordreCompte(run, res) ? bonsOrdres(run, cd, cartes.length) : [];
        libre[cle].forEach(function (p) {
          cd.ordre = p;
          var essai = evaluer(run, cd, cartes.length, null, reste);
          if (essai.total > res.total) { res = essai; bon = p; }
        });
        cd.ordre = bon === depart ? depart : bon;
      }
      var mieux = !best || res.total > best.res.total ||
        (res.total === best.res.total && (cd.cartes.length > best.cand.cartes.length ||
          (cd.cartes.length === best.cand.cartes.length && RANG[cd.combo] > RANG[best.cand.combo])));
      if (mieux) best = { cand: cd, res: res };
    });
    if (rng) best.res = evaluer(run, best.cand, cartes.length, rng, reste);
    best.nom = nomCordee(best.cand);
    best.explication = explication(best.cand);
    best.niveau = best.res.niveau;
    return best;
  }

  /* null si l'on peut jouer n cartes à la fois, sinon la raison : 'vide' | 'trop' | 'peu' | 'parite' */
  function tailleRefusee(run, n) {
    var m = run.manche, a = rivalActif(run);
    if (n < 1) return 'vide';
    if (n > m.maxCartes) return 'trop';
    if (a.minCartes && n < a.minCartes) return 'peu';
    if (a.parite === 'pair' && n % 2 === 1) return 'parite';
    if (a.parite === 'impair' && n % 2 === 0) return 'parite';
    return null;
  }
  function aucuneTaille(run) {
    for (var n = 1; n <= run.manche.main.length; n++) if (!tailleRefusee(run, n)) return false;
    return true;
  }

  /* null si la sélection peut être jouée, sinon la raison : 'vide' | 'trop' | 'peu' | 'parite' | 'fini' */
  function refusDeJouer(run, uids) {
    var m = run.manche;
    if (run.phase !== 'jeu' || !m || m.cordees <= 0) return 'fini';
    var refus = tailleRefusee(run, uids.length);
    if (refus) return refus;
    if (uids.some(function (u) { return m.main.indexOf(u) < 0; })) return 'vide';
    return null;
  }

  /* La cordée qui rapporte le plus dans la main actuelle, cartes dans le meilleur ordre : { uids, best } */
  function meilleureMain(run) {
    var m = run.manche;
    if (!m || !m.main.length) return null;
    var main = m.main, n = main.length, top = null, memoire = {};
    for (var masque = 1; masque < (1 << n); masque++) {
      var uids = [];
      for (var j = 0; j < n; j++) if (masque & (1 << j)) uids.push(main[j]);
      if (tailleRefusee(run, uids.length)) continue;
      var b = meilleure(run, uids, null, memoire);
      if (!top || b.res.total > top.best.res.total ||
        (b.res.total === top.best.res.total && uids.length < top.uids.length)) top = { uids: uids, best: b };
    }
    if (top) {
      var devant = top.best.cand.ordre.map(function (c) { return c.uid; });
      top.uids = devant.concat(top.uids.filter(function (u) { return devant.indexOf(u) < 0; }));
    }
    return top;
  }

  /* Dépense un indice (s'il en reste) et renvoie la meilleure cordée de la main */
  function utiliserIndice(run) {
    var m = run.manche;
    if (run.phase !== 'jeu' || !m || m.indices <= 0) return null;
    var top = meilleureMain(run);
    if (!top) return null;
    if (m.indices < 99) m.indices--;
    m.indicesPris = (m.indicesPris || 0) + 1;
    run.stats.indices++;
    return top;
  }

  function retirerDeLaMain(run, uids) {
    var m = run.manche;
    m.main = m.main.filter(function (u) { return uids.indexOf(u) < 0; });
  }

  /* Les cartes marquent dans l'ordre de « uids » */
  function jouer(run, uids, rng) {
    var m = run.manche, a = rivalActif(run);
    if (refusDeJouer(run, uids)) return null;
    var best = meilleure(run, uids, rng || rngPour(run, 'jeu' + run.etape + '.' + m.numero));
    var combo = best.cand.combo;
    best.premiereFois = combo !== 'solo' && !run.stats.joues[combo];
    // Ce que l'ordre choisi rapporte de plus que l'ordre croissant (pour féliciter le joueur)
    var croissant = uids.slice().sort(function (x, y) { return carte(run, x).n - carte(run, y).n || x - y; });
    best.gainOrdre = meilleure(run, uids, null).res.total - meilleure(run, croissant, null).res.total;
    m.score += best.res.total;
    run.pieces += best.res.pieces;
    m.numero++;
    m.cordees--;
    if (m.typesJoues.indexOf(combo) < 0) m.typesJoues.push(combo);
    m.dernierType = combo;
    run.stats.joues[combo]++;
    run.stats.cordees++;
    run.stats.total += best.res.total;
    if (!run.stats.meilleure || best.res.total > run.stats.meilleure.total) {
      run.stats.meilleure = { total: best.res.total, nom: best.nom, cartes: best.cand.cartes.map(function (c) { return c.n; }) };
    }
    run.compagnons.forEach(function (c, i) {
      var d = COMPAGNONS[c.id];
      if (d.apresCordee && !(i === 0 && a.endort)) d.apresCordee({ combo: combo, premiereFois: best.premiereFois, total: best.res.total }, c);
    });
    retirerDeLaMain(run, uids);
    if (a.mainNeuve) { m.pioche = m.pioche.concat(m.main); m.main = []; }
    if (a.demiVie) m.tailleMain = Math.max(Math.min(MAIN_MIN_DEMI_VIE, m.tailleMain), m.tailleMain - 1);
    if (a.pousse) m.tailleMain = Math.min(m.tailleMainMax || m.tailleMain, m.tailleMain + 1);
    piocher(run);
    return best;
  }

  function echanger(run, uids) {
    var m = run.manche;
    if (run.phase !== 'jeu' || !uids.length || uids.length > MAX_JOUEES || m.echanges <= 0) return false;
    if (uids.some(function (u) { return m.main.indexOf(u) < 0; })) return false;
    m.echanges--;
    m.echangesFaits = (m.echangesFaits || 0) + 1;
    retirerDeLaMain(run, uids);
    piocher(run);
    return true;
  }

  /* 'gagne' | 'perdu' | 'encours' */
  function etatManche(run) {
    var m = run.manche;
    if (m.score >= m.objectif) return 'gagne';
    if (m.cordees <= 0 || !m.main.length) return 'perdu';
    if (aucuneTaille(run)) return 'perdu';
    return 'encours';
  }

  /* Pièces gagnées à la fin d'une étape réussie */
  function recompenses(run) {
    var info = infoEtape(run.etape), m = run.manche, lignes = [];
    var libelle = m.rival ? RIVAUX[m.rival].nom + ' battu' + (RIVAUX[m.rival].femme ? 'e' : '')
      : info.nomEtape + ' franchi' + (info.type === 1 ? 'e' : '');
    lignes.push({ label: libelle, pieces: GAINS_ETAPE[info.type] });
    if (m.meteo && METEOS[m.meteo].prime) lignes.push({ label: 'Prime de mauvais temps (' + METEOS[m.meteo].nom.toLowerCase() + ')', pieces: METEOS[m.meteo].prime });
    if (m.cordees > 0) lignes.push({ label: m.cordees + ' cordée' + (m.cordees > 1 ? 's' : '') + ' en réserve', pieces: m.cordees });
    var interets = Math.min(5, Math.floor(run.pieces / 5));
    if (interets > 0) lignes.push({ label: 'Intérêts (1 pièce pour 5 gardées, 5 au plus)', pieces: interets });
    for (var i = 0; i < run.compagnons.length; i++) {
      var e = effectif(run.compagnons, i);
      if (e && e.def.finEtape) {
        var r = e.def.finEtape(e.etat, run);
        if (r && r.pieces) lignes.push({ label: COMPAGNONS[run.compagnons[i].id].nom, pieces: r.pieces });
      }
      var fin = FINITIONS[run.compagnons[i].fin];
      if (fin && fin.etape) {
        lignes.push({ label: COMPAGNONS[run.compagnons[i].id].nom + ' (' + nomFinition(run.compagnons[i].id, run.compagnons[i].fin).toLowerCase() + ')', pieces: fin.etape });
      }
    }
    var total = lignes.reduce(function (s, l) { return s + l.pieces; }, 0);
    return { lignes: lignes, total: total };
  }

  /* À appeler quand l'étape est gagnée : encaisse, fait grandir Euler, ouvre le refuge */
  function terminerEtape(run, rng) {
    var rec = recompenses(run);
    run.pieces += rec.total;
    var notes = [], g = rng || rngPour(run, 'apres' + run.etape);
    run.compagnons.forEach(function (c) {
      var d = COMPAGNONS[c.id];
      if (d.croissance) d.croissance(c);
      if (d.apresEtape) {
        var note = d.apresEtape(c, run, g);
        if (note) notes.push(note);
      }
    });
    rec.notes = notes;
    if (run.manche.rival && run.stats.rivaux.indexOf(run.manche.rival) < 0) run.stats.rivaux.push(run.manche.rival);
    if (run.etape === NB_ETAPES - 1) run.victoire = true;
    run.phase = 'bilan';
    run.refuge = genererRefuge(run, rng);
    return rec;
  }

  /* ════════════ 10. LE REFUGE (boutique) ════════════ */

  var OUTILS = {
    gomme: { nom: 'Gomme', prix: 2, effet: 'Retire une carte de ton paquet, pour toujours.', cible: true },
    photocopie: { nom: 'Photocopie', prix: 4, effet: 'Ajoute à ton paquet la copie d\'une de tes cartes.', cible: true },
    renfort: {
      nom: 'Renfort', prix: 3, cible: true, bonus: 'renforcee', compagnon: true,
      effet: 'Une carte devient <b>Renforcée</b> : +30 points quand elle marque.',
      effetCompagnon: 'Sur un compagnon (prix double) : <b>Renforcé</b>, +30 points à chaque cordée.'
    },
    polissage: {
      nom: 'Polissage', prix: 4, cible: true, bonus: 'brillante', compagnon: true,
      effet: 'Une carte devient <b>Brillante</b> : +4 coef quand elle marque.',
      effetCompagnon: 'Sur un compagnon (prix double) : <b>Brillant</b>, +4 coef à chaque cordée.'
    },
    cristal: {
      nom: 'Cristal', prix: 6, cible: true, bonus: 'cristal', compagnon: true,
      effet: 'Une carte devient <b>Cristal</b> : ×1,5 coef quand elle marque.',
      effetCompagnon: 'Sur un compagnon (prix double) : <b>Cristal</b>, ×1,2 coef à chaque cordée.'
    },
    dorure: {
      nom: 'Dorure', prix: 4, cible: true, bonus: 'doree', compagnon: true,
      effet: 'Une carte devient <b>Dorée</b> : +2 pièces quand elle marque.',
      effetCompagnon: 'Sur un compagnon (prix double) : <b>Doré</b>, +2 pièces à chaque étape réussie.'
    }
  };
  var PRIX_FICHE = 3, PRIX_RELANCE = 3, GAIN_QUESTION = 2;

  function prixFiche(run) { return Math.max(1, PRIX_FICHE + sommePassifs(run, 'prixFiche')); }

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
    // Avec une classe choisie, la boutique propose (presque toujours) un compagnon qui fait travailler son programme
    if (run.classe && res.length === nb && !res.some(function (id) { return conseille(id, run.classe); })) {
      var utiles = CONSEILS[run.classe].filter(function (id) { return possedes.indexOf(id) < 0; });
      if (utiles.length && hasard(rng) < 0.75) res[nb - 1] = tirer(utiles, rng);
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

  /* Un compagnon sur huit, environ, arrive au refuge avec une finition */
  function tirerFinition(rng) {
    var x = hasard(rng);
    return x < 0.035 ? 'renforcee' : (x < 0.07 ? 'brillante' : (x < 0.09 ? 'doree' : (x < 0.11 ? 'cristal' : (x < 0.125 ? 'plume' : null))));
  }
  function tirerFinitions(nb, rng) {
    var res = [];
    for (var i = 0; i < nb; i++) res.push(tirerFinition(rng));
    return res;
  }

  function tirerOutils(rng) {
    return melanger(Object.keys(OUTILS), rng).slice(0, 2);
  }

  function genererRefuge(run, rng) {
    var r = rng || rngPour(run, 'refuge' + run.etape);
    return {
      compagnons: tirerCompagnons(run, 3, r),
      fins: tirerFinitions(3, r),
      fiches: tirerFiches(run, r),
      outils: tirerOutils(r),
      relance: PRIX_RELANCE,
      question: genererQuestion(run, rng)
    };
  }

  /* Prix de la prochaine relance (0 si un compagnon l'offre) */
  function prixRelance(run) {
    var r = run.refuge;
    if (!r) return 0;
    return (r.gratuites || 0) < sommePassifs(run, 'relanceGratuite') ? 0 : r.relance;
  }

  function relancer(run, rng) {
    var r = run.refuge;
    if (!r) return false;
    var prix = prixRelance(run);
    if (run.pieces < prix) return false;
    var g = rng || rngPour(run, 'refuge' + run.etape + '.' + r.relance + '.' + (r.gratuites || 0));
    if (prix === 0) r.gratuites = (r.gratuites || 0) + 1;
    else { run.pieces -= prix; r.relance++; }
    r.compagnons = tirerCompagnons(run, 3, g);
    r.fins = tirerFinitions(3, g);
    r.fiches = tirerFiches(run, g);
    r.outils = tirerOutils(g);
    return true;
  }

  function prixCompagnon(run, idx) {
    var r = run.refuge, id = r && r.compagnons[idx];
    if (!id) return 0;
    var fin = r.fins && FINITIONS[r.fins[idx]];
    return Math.max(1, COMPAGNONS[id].prix + (fin ? fin.surcout : 0) + sommePassifs(run, 'prixCompagnon'));
  }

  function acheterCompagnon(run, idx) {
    var r = run.refuge, id = r && r.compagnons[idx];
    if (!id) return 'absent';
    var fin = (r.fins && r.fins[idx]) || null, prix = prixCompagnon(run, idx);
    if (fin !== 'plume' && placesPrises(run) >= MAX_COMPAGNONS) return 'plein';
    if (run.pieces < prix) return 'pauvre';
    run.pieces -= prix;
    var c = creerCompagnon(id);
    if (fin) c.fin = fin;
    run.compagnons.push(c);
    r.compagnons[idx] = null;
    if (r.fins) r.fins[idx] = null;
    return 'ok';
  }

  function prixRevente(id, fin) {
    return Math.floor((COMPAGNONS[id].prix + (FINITIONS[fin] ? FINITIONS[fin].surcout : 0)) / 2);
  }

  function vendreCompagnon(run, slot) {
    var c = run.compagnons[slot];
    if (!c) return false;
    run.pieces += prixRevente(c.id, c.fin);
    run.compagnons.splice(slot, 1);
    return true;
  }

  function deplacerCompagnon(run, slot, sens) {
    return placerCompagnon(run, slot, slot + sens);
  }

  /* Déplace le compagnon de la place « de » à la place « vers » (ils agissent de gauche à droite) */
  function placerCompagnon(run, de, vers) {
    var t = run.compagnons;
    if (de === vers || de < 0 || vers < 0 || de >= t.length || vers >= t.length) return false;
    t.splice(vers, 0, t.splice(de, 1)[0]);
    return true;
  }

  function acheterFiche(run, idx) {
    var r = run.refuge, combo = r && r.fiches[idx];
    if (!combo) return 'absent';
    var prix = prixFiche(run);
    if (run.pieces < prix) return 'pauvre';
    run.pieces -= prix;
    run.niveaux[combo]++;
    r.fiches[idx] = null;
    return 'ok';
  }

  /* Une finition coûte le double sur un compagnon : elle sert à chaque cordée */
  function prixOutil(id, surCompagnon) { return OUTILS[id].prix * (surCompagnon ? 2 : 1); }

  /* uid : la carte visée — ou slot : la place du compagnon visé (outils de finition) */
  function acheterOutil(run, idx, uid, slot) {
    var r = run.refuge, id = r && r.outils[idx];
    if (!id) return 'absent';
    var o = OUTILS[id];
    if (slot != null) {
      var comp = run.compagnons[slot];
      if (!comp || !o.compagnon || comp.fin === 'plume' || comp.fin === o.bonus) return 'cible';
      if (run.pieces < prixOutil(id, true)) return 'pauvre';
      comp.fin = o.bonus;
      run.pieces -= prixOutil(id, true);
      r.outils[idx] = null;
      return 'ok';
    }
    var c = carte(run, uid);
    if (!c) return 'cible';
    if (run.pieces < o.prix) return 'pauvre';
    if (id === 'gomme') {
      if (run.paquet.length <= 12) return 'minimum';
      run.paquet = run.paquet.filter(function (x) { return x.uid !== uid; });
    } else if (id === 'photocopie') {
      ajouterCarte(run, c.n, c.bonus);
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

  /* ════════════ 11. LA QUESTION DU GARDIEN ════════════

     Au refuge, le gardien pose une question à choix multiples ; une bonne
     réponse rapporte quelques pièces. Les thèmes suivent la progression :
     massif 0 → multiples, diviseurs, critères ; 1 → premiers, PGCD ;
     2 → décompositions, carrés, puissances ; 3 → Pythagore, fractions. */

  /* 3 mauvaises réponses distinctes, différentes de la bonne */
  function leurres(bonne, candidats, rng) {
    var res = [];
    melanger(candidats, rng).forEach(function (x) {
      if (res.length < 3 && String(x) !== String(bonne) && res.indexOf(x) < 0) res.push(x);
    });
    for (var d = 1; res.length < 3; d++) {
      var y = typeof bonne === 'number' ? bonne + d : bonne + ' ';
      if (res.indexOf(y) < 0) res.push(y);
    }
    return res;
  }

  var THEMES_QUESTION = [
    {
      id: 'multiple', massif: 0, notion: 'Multiples',
      creer: function (rng) {
        var t = entier(rng, 3, 9), k = entier(rng, 4, 11), bonne = t * k, faux = [];
        for (var x = bonne - 12; x <= bonne + 12; x++) if (x > t && x % t !== 0) faux.push(x);
        return {
          enonce: 'Lequel de ces nombres est un multiple de ' + t + ' ?', bonne: bonne, faux: leurres(bonne, faux, rng),
          explication: bonne + ' = ' + t + ' × ' + k + ' : il est dans la table de ' + t + '.'
        };
      }
    },
    {
      id: 'diviseur', massif: 0, notion: 'Diviseurs',
      creer: function (rng) {
        var N = tirer([12, 18, 20, 24, 28, 30, 36, 40, 42, 48], rng);
        var div = diviseurs(N).filter(function (d) { return d >= 3 && d < N; });
        var bonne = tirer(div, rng), faux = [];
        for (var x = 3; x < N; x++) if (N % x !== 0) faux.push(x);
        return {
          enonce: 'Lequel de ces nombres est un diviseur de ' + N + ' ?', bonne: bonne, faux: leurres(bonne, faux, rng),
          explication: N + ' = ' + bonne + ' × ' + (N / bonne) + ' : la division de ' + N + ' par ' + bonne + ' tombe juste.'
        };
      }
    },
    {
      id: 'critere', massif: 0, notion: 'Critères de divisibilité',
      creer: function (rng) {
        var t = tirer([3, 9], rng), bonne = t * entier(rng, Math.ceil(120 / t), Math.floor(980 / t)), faux = [];
        for (var i = 0; i < 40; i++) { var x = entier(rng, 120, 980); if (x % t !== 0) faux.push(x); }
        var ch = String(bonne).split(''), somme = ch.reduce(function (s, c) { return s + (+c); }, 0);
        return {
          enonce: 'Lequel de ces nombres est divisible par ' + t + ' ?', bonne: bonne, faux: leurres(bonne, faux, rng),
          explication: 'La somme de ses chiffres, ' + ch.join(' + ') + ' = ' + somme + ', est un multiple de ' + t + ' : donc ' + bonne + ' aussi.'
        };
      }
    },
    {
      id: 'euclidienne', massif: 0, notion: 'Division euclidienne',
      creer: function (rng) {
        var d = entier(rng, 3, 9), q = entier(rng, 4, 11), r = entier(rng, 1, d - 1), N = d * q + r;
        return {
          enonce: 'Quel est le reste de la division euclidienne de ' + N + ' par ' + d + ' ?', bonne: r,
          faux: leurres(r, [0, q, d, r + 1, r - 1, d - r].filter(function (x) { return x >= 0; }), rng),
          explication: N + ' = ' + d + ' × ' + q + ' + ' + r + ', et ' + r + ' est plus petit que ' + d + ' : le reste est ' + r + '.'
        };
      }
    },
    {
      id: 'racine', massif: 2, notion: 'Racines carrées',
      creer: function (rng) {
        var a = entier(rng, 4, 12), N = a * a;
        return {
          enonce: 'Quelle est la racine carrée de ' + N + ' ?', bonne: a, faux: leurres(a, [a - 1, a + 1, a + 2, Math.floor(N / 2), a - 2], rng),
          explication: a + ' × ' + a + ' = ' + N + ' : la racine carrée de ' + N + ' est ' + a + '.'
        };
      }
    },
    {
      id: 'premier', massif: 1, notion: 'Nombres premiers',
      creer: function (rng) {
        var bonne = tirer([11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61], rng);
        var faux = leurres(bonne, [9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 55, 57, 63], rng);
        return {
          enonce: 'Lequel de ces nombres est premier ?', bonne: bonne, faux: faux,
          explication: bonne + ' n\'a que deux diviseurs : 1 et ' + bonne + '. Les autres se décomposent : ' +
            faux.map(function (x) { var p = facteurs(x)[0][0]; return x + ' = ' + p + ' × ' + (x / p); }).join(', ') + '.'
        };
      }
    },
    {
      id: 'pgcd', massif: 1, notion: 'Plus grand diviseur commun',
      creer: function (rng) {
        var g = entier(rng, 2, 8), paires = [[2, 3], [2, 5], [3, 4], [3, 5], [2, 7], [4, 5], [3, 7], [5, 6]];
        var pq = tirer(paires, rng), a = g * pq[0], b = g * pq[1];
        var faux = [1, 2 * g, pq[0], pq[1], a].concat(diviseurs(g).filter(function (d) { return d > 1 && d < g; }));
        return {
          enonce: 'Quel est le plus grand diviseur commun (PGCD) de ' + a + ' et ' + b + ' ?', bonne: g, faux: leurres(g, faux, rng),
          explication: a + ' = ' + g + ' × ' + pq[0] + ' et ' + b + ' = ' + g + ' × ' + pq[1] + ' : leur plus grand diviseur commun est ' + g + '.'
        };
      }
    },
    {
      id: 'nbdiviseurs', massif: 1, notion: 'Liste des diviseurs',
      creer: function (rng) {
        var N = tirer([6, 8, 10, 12, 15, 16, 18, 20, 24, 28, 30, 36], rng), d = diviseurs(N), bonne = d.length;
        return {
          enonce: 'Combien de diviseurs le nombre ' + N + ' a-t-il ?', bonne: bonne,
          faux: leurres(bonne, [bonne - 2, bonne - 1, bonne + 1, bonne + 2].filter(function (x) { return x >= 2; }), rng),
          explication: 'Les diviseurs de ' + N + ' sont ' + liste(d) + ' : il y en a ' + bonne + '.'
        };
      }
    },
    {
      id: 'decomposition', massif: 2, notion: 'Décomposition en facteurs premiers',
      creer: function (rng) {
        var N = tirer([12, 18, 20, 24, 28, 30, 36, 40, 45, 48, 50, 60, 72, 84, 90], rng);
        var p = facteurs(N)[0][0], bonne = ecritureFacteurs(N);
        var piege = p + ' × ' + (N / p);                         // produit juste, mais N/p n'est pas premier
        var autres = [N * 2, N * 3, N % 2 === 0 ? N / 2 * 3 : N * 5, N % 2 === 0 ? N / 2 * 5 : N * 7]
          .map(ecritureFacteurs).filter(function (s) { return s !== bonne; });
        var faux = [piege].concat(melanger(autres, rng).slice(0, 2));
        return {
          enonce: 'Quelle est la décomposition de ' + N + ' en produit de facteurs premiers ?', bonne: bonne, faux: faux,
          explication: N + ' = ' + bonne + ', et tous les facteurs sont premiers. (' + piege + ' vaut bien ' + N + ', mais ' + (N / p) + ' n\'est pas premier.)'
        };
      }
    },
    {
      id: 'carre', massif: 2, notion: 'Carrés parfaits',
      creer: function (rng) {
        var r = entier(rng, 7, 15), bonne = r * r, faux = [];
        for (var x = bonne - 30; x <= bonne + 30; x++) if (x > 30 && !estCarre(x)) faux.push(x);
        return {
          enonce: 'Lequel de ces nombres est un carré parfait ?', bonne: bonne, faux: leurres(bonne, faux, rng),
          explication: bonne + ' = ' + r + ' × ' + r + ' = ' + r + '².'
        };
      }
    },
    {
      id: 'puissance', massif: 2, notion: 'Puissances',
      creer: function (rng) {
        var cas = tirer([[2, 3], [2, 4], [2, 5], [2, 6], [3, 2], [3, 3], [3, 4], [5, 2], [5, 3], [10, 3], [10, 4]], rng);
        var b = cas[0], e = cas[1], bonne = Math.pow(b, e);
        var faux = [b * e, Math.pow(b, e + 1), Math.pow(b, e - 1), Math.pow(e, b), bonne + b];
        var facteursEcrits = []; for (var i = 0; i < e; i++) facteursEcrits.push(b);
        // l'erreur classique b × e doit toujours figurer parmi les choix quand elle est fausse
        var l = leurres(bonne, faux, rng);
        if (b * e !== bonne && l.indexOf(b * e) < 0) l[0] = b * e;
        return {
          enonce: 'Combien vaut ' + b + exposant(e) + ' ?', bonne: bonne, faux: l,
          explication: b + exposant(e) + ' = ' + facteursEcrits.join(' × ') + ' = ' + bonne +
            (b * e !== bonne ? ' (et non ' + b + ' × ' + e + ' = ' + (b * e) + ').' : '.')
        };
      }
    },
    {
      id: 'pythagore', massif: 3, notion: 'Théorème de Pythagore',
      creer: function (rng) {
        var t = tirer([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]], rng);
        var a = t[0], b = t[1], c = t[2];
        return {
          enonce: 'Dans un triangle rectangle, les côtés de l\'angle droit mesurent ' + a + ' cm et ' + b + ' cm. Combien mesure l\'hypoténuse ?',
          bonne: c + ' cm', faux: leurres(c, [a + b, c + 1, c - 1, c + 2, b + 2], rng).map(function (x) { return x + ' cm'; }),
          explication: a + '² + ' + b + '² = ' + (a * a) + ' + ' + (b * b) + ' = ' + (c * c) + ' = ' + c + '² : l\'hypoténuse mesure ' + c + ' cm.'
        };
      }
    },
    {
      id: 'fraction', massif: 3, notion: 'Fractions irréductibles',
      creer: function (rng) {
        var g = tirer([4, 6, 8, 9, 12], rng), pq = tirer([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 7]], rng);
        var a = g * pq[0], b = g * pq[1], d = facteurs(g)[0][0];
        var bonne = pq[0] + '/' + pq[1];
        var faux = [(a / d) + '/' + (b / d), pq[0] + '/' + (pq[1] + 1), (pq[0] + 1) + '/' + (pq[1] + 2)];
        return {
          enonce: 'Quelle est la forme irréductible de la fraction ' + a + '/' + b + ' ?', bonne: bonne, faux: faux,
          explication: 'On divise en haut et en bas par ' + g + ', le plus grand diviseur commun de ' + a + ' et ' + b + ' : ' + a + '/' + b + ' = ' + bonne +
            '. (' + faux[0] + ' est égale à ' + a + '/' + b + ', mais on peut encore la simplifier.)'
        };
      }
    },
    {
      id: 'commun', massif: 3, notion: 'Multiples communs',
      creer: function (rng) {
        var t = tirer([[4, 6, 12], [6, 8, 24], [6, 9, 18], [4, 10, 20], [8, 12, 24], [9, 12, 36], [6, 10, 30], [10, 15, 30], [3, 5, 15], [4, 7, 28]], rng);
        var a = t[0], b = t[1], m = t[2];
        function mult(x) { var r = []; for (var i = 1; x * i <= m; i++) r.push(x * i); return r.join(', '); }
        return {
          enonce: 'Quel est le plus petit nombre (autre que 0) qui est à la fois multiple de ' + a + ' et de ' + b + ' ?',
          bonne: m, faux: leurres(m, [a * b, a + b, 2 * m, b, a, a * b * 2], rng),
          explication: 'Multiples de ' + a + ' : ' + mult(a) + '… Multiples de ' + b + ' : ' + mult(b) + '… Le premier en commun est ' + m + '.'
        };
      }
    }
  ];

  /* ════════════ CLASSES : QUI A VU QUOI ? ════════════
     Année où chaque notion est installée (d'après les chapitres du site :
     6e division euclidienne et critères, 5e nombres premiers et décompositions,
     4e carrés, puissances et Pythagore, 3e fractions irréductibles et révisions). */
  var CLASSE_THEME = {
    multiple: '6e', diviseur: '6e', critere: '6e', euclidienne: '6e',
    premier: '5e', nbdiviseurs: '5e', decomposition: '5e', pgcd: '5e', commun: '5e', fraction: '5e',
    carre: '4e', racine: '4e', puissance: '4e', pythagore: '4e'
  };
  /* Ce qu'on retravaille surtout en 3e, en vue du brevet */
  var REVISIONS_3E = ['fraction', 'pgcd', 'decomposition', 'puissance', 'pythagore'];
  THEMES_QUESTION.forEach(function (t) { t.classe = CLASSE_THEME[t.id]; });

  function themesDe(classe) {
    if (!classe) return THEMES_QUESTION.slice();
    return THEMES_QUESTION.filter(function (t) { return rangClasse(t.classe) <= rangClasse(classe); });
  }
  function accentue(theme, classe) {
    return theme.classe === classe || (classe === '3e' && REVISIONS_3E.indexOf(theme.id) >= 0);
  }
  function combosDe(classe) {
    return ORDRE_COMBOS.filter(function (c) {
      return c !== 'solo' && (!classe || rangClasse(COMBOS[c].classe) <= rangClasse(classe));
    });
  }

  /* Compagnons conseillés : ceux dont l'effet fait travailler une notion de l'année */
  var NOTION_COMPAGNON = {
    thales: 'les multiples', brahmagupta: 'les multiples de 10', stevin: 'les multiples de 10', liuhui: 'les multiples de 9',
    goldbach: 'les nombres pairs', lovelace: 'les nombres impairs',
    ramanujan: 'le critère de divisibilité par 9', sunzi: 'le critère de divisibilité par 5',
    legendre: 'les diviseurs', bezout: 'les diviseurs', nicomaque: 'les diviseurs',
    gauss: 'les entiers consécutifs', peano: 'les entiers consécutifs', viete: 'les produits',
    eratosthene: 'les nombres premiers', germain: 'les nombres premiers', mersenne: 'les nombres premiers',
    tchebychev: 'les nombres premiers', riemann: 'les nombres premiers',
    euclide: 'le plus grand diviseur commun',
    pythagore: 'les carrés parfaits', chatelet: 'les carrés parfaits',
    leibniz: 'les puissances', chuquet: 'les puissances', napier: 'les puissances',
    khayyam: 'les cubes', diophante: 'le théorème de Pythagore',
    bhaskara: 'les additions', recorde: 'les égalités', kaprekar: 'l\'ordre des nombres', boole: 'les nombres pairs et impairs',
    dirichlet: 'les suites régulières', ahmes: 'les suites régulières', devi: 'les grands nombres',
    hardy: 'les nombres premiers', polya: 'les nombres premiers', chen: 'les nombres premiers',
    alkaraji: 'les nombres triangulaires', yanghui: 'les nombres triangulaires',
    stifel: 'les multiplications répétées', oresme: 'les multiplications répétées',
    eudoxe: 'la proportionnalité', zuchongzhi: 'la proportionnalité', lame: 'les suites de Fibonacci'
  };
  var CONSEILS = {
    '6e': ['thales', 'brahmagupta', 'stevin', 'liuhui', 'goldbach', 'lovelace', 'ramanujan', 'sunzi', 'legendre', 'gauss', 'peano', 'viete',
      'bhaskara', 'recorde', 'kaprekar', 'boole', 'dirichlet', 'ahmes', 'devi'],
    '5e': ['eratosthene', 'germain', 'mersenne', 'tchebychev', 'riemann', 'euclide', 'bezout', 'legendre', 'nicomaque',
      'hardy', 'polya', 'chen', 'alkaraji', 'yanghui', 'stifel', 'eudoxe'],
    '4e': ['pythagore', 'chatelet', 'leibniz', 'chuquet', 'napier', 'khayyam', 'diophante', 'eudoxe', 'zuchongzhi', 'stifel', 'oresme'],
    '3e': ['euclide', 'bezout', 'riemann', 'tchebychev', 'napier', 'chuquet', 'diophante', 'chatelet', 'nicomaque',
      'zuchongzhi', 'oresme', 'chen', 'lame']
  };
  Object.keys(NOTION_COMPAGNON).forEach(function (id) {
    COMPAGNONS[id].notion = NOTION_COMPAGNON[id];
    COMPAGNONS[id].classes = CLASSES.filter(function (c) { return CONSEILS[c].indexOf(id) >= 0; });
  });
  function conseille(id, classe) { return !!classe && !!CONSEILS[classe] && CONSEILS[classe].indexOf(id) >= 0; }

  /* Une question hors partie (entraînement). theme = null → au hasard dans le programme de la classe */
  function questionLibre(theme, rng, classe) {
    var permis = themesDe(classe);
    var t = theme ? THEMES_QUESTION.filter(function (x) { return x.id === theme; })[0] : tirer(permis, rng);
    return habiller(t || permis[0], rng);
  }

  /* Étoiles de maîtrise d'une notion : il faut de la réussite ET un peu de pratique */
  function etoilesNotion(vues, justes) {
    if (!vues) return 0;
    var taux = justes / vues;
    if (vues >= 20 && taux >= 0.9) return 3;
    if (vues >= 10 && taux >= 0.75) return 2;
    if (vues >= 5 && taux >= 0.6) return 1;
    return 0;
  }

  /* ════════════ QUÊTES DU JOUR ════════════
     Trois par jour, les mêmes pour tous les élèves d'une même classe :
     une cordée à jouer, une quête de connaissances, une quête d'aventure. */
  var CIBLE_CORDEE = {
    table: 4, diviseurs: 4, somme: 4, progression: 4, premiers: 3, suite: 3, produit: 2, carres: 2, puissances: 2,
    triangulaires: 2, proportion: 2, jumeaux: 1, chaine: 1
  };
  function quetesDuJour(jour, classe) {
    var g = generateur(hacher('quetes:' + jour + ':' + (classe || '')));
    var types = combosDe(classe).filter(function (c) { return CIBLE_CORDEE[c]; });
    var combo = tirer(types, g);
    var savoir = tirer([{ type: 'questions', cible: 3 }, { type: 'questions', cible: 4 }, { type: 'entrainement', cible: 8 }], g);
    var aventure = tirer([
      { type: 'etapes', cible: 4 }, { type: 'rival', cible: 1 }, { type: 'score', cible: tirer([500, 800, 1200], g) },
      { type: 'parfaites', cible: 3 }, { type: 'sansindice', cible: 2 }, { type: 'recrues', cible: 2 }
    ], g);
    return [{ type: 'cordee', param: combo, cible: CIBLE_CORDEE[combo] }, savoir, aventure].map(function (q, i) {
      return { id: jour + '-' + i, type: q.type, param: q.param || null, cible: q.cible, n: 0, fait: false };
    });
  }

  /* Fait avancer les quêtes après un évènement de jeu ; renvoie celles qui viennent d'être réussies.
     ev : { t: 'cordee', combo, total, parfaite } | { t: 'question', juste } | { t: 'etape', indices }
        | { t: 'rival' } | { t: 'recrue' } | { t: 'entrainement', note } */
  function avancerQuetes(liste, ev) {
    var finies = [];
    (liste || []).forEach(function (q) {
      if (q.fait) return;
      var avant = q.n;
      switch (q.type) {
        case 'cordee': if (ev.t === 'cordee' && ev.combo === q.param) q.n++; break;
        case 'score': if (ev.t === 'cordee') q.n = Math.max(q.n, Math.min(q.cible, Math.floor(ev.total))); break;
        case 'parfaites': if (ev.t === 'cordee' && ev.parfaite) q.n++; break;
        case 'questions': if (ev.t === 'question' && ev.juste) q.n++; break;
        case 'entrainement': if (ev.t === 'entrainement') q.n = Math.max(q.n, Math.min(q.cible, ev.note)); break;
        case 'etapes': if (ev.t === 'etape') q.n++; break;
        case 'sansindice': if (ev.t === 'etape' && !ev.indices) q.n++; break;
        case 'rival': if (ev.t === 'rival') q.n++; break;
        case 'recrues': if (ev.t === 'recrue') q.n++; break;
      }
      if (q.n !== avant && q.n >= q.cible) { q.n = q.cible; q.fait = true; finies.push(q); }
    });
    return finies;
  }

  function texteQuete(q) {
    switch (q.type) {
      case 'cordee': return 'Joue ' + q.cible + ' cordées <b>' + COMBOS[q.param].nom + '</b>';
      case 'score': return 'Marque au moins <b>' + fr(q.cible) + ' points</b> en une seule cordée';
      case 'parfaites': return 'Trouve ' + q.cible + ' fois la <b>meilleure cordée</b> de ta main, sans indice';
      case 'questions': return 'Réponds juste à ' + q.cible + ' <b>questions du gardien</b>';
      case 'entrainement': return 'Réussis un <b>entraînement</b> avec au moins ' + q.cible + ' sur 10';
      case 'etapes': return 'Franchis <b>' + q.cible + (q.cible > 1 ? ' étapes' : ' étape') + '</b>';
      case 'sansindice': return 'Franchis ' + q.cible + ' étapes <b>sans utiliser d\'indice</b>';
      case 'rival': return 'Bats <b>un rival</b> en duel';
      case 'recrues': return 'Recrute <b>' + q.cible + ' mathématiciens</b>';
    }
    return '';
  }

  /* ════════════ RANGS ════════════
     L'expérience (« mètres gravis ») ne se perd jamais : elle récompense la pratique régulière. */
  var RANGS = [
    { nom: 'Promeneur', xp: 0 }, { nom: 'Randonneur', xp: 80 }, { nom: 'Grimpeur', xp: 200 },
    { nom: 'Alpiniste', xp: 400 }, { nom: 'Guide de montagne', xp: 750 },
    { nom: 'Premier de cordée', xp: 1300 }, { nom: 'Légende des cimes', xp: 2200 }
  ];
  var XP = {
    etape: { rando: 8, ascension: 12, expedition: 18 }, rival: 15, victoire: 80,
    question: 4, entrainement: 2, quete: 30, trio: 60
  };
  function rangDe(xp) {
    var x = Math.max(0, Math.floor(xp || 0)), i = 0;
    while (i + 1 < RANGS.length && x >= RANGS[i + 1].xp) i++;
    var suivant = RANGS[i + 1] || null;
    return {
      index: i, nom: RANGS[i].nom, xp: x, suivant: suivant,
      part: suivant ? (x - RANGS[i].xp) / (suivant.xp - RANGS[i].xp) : 1,
      reste: suivant ? suivant.xp - x : 0
    };
  }

  /* ════════════ SUCCÈS ════════════
     test(p, ev) : p = résumé du profil (voir etatSucces dans l'interface), ev = ce qui vient de se passer. */
  var XP_SUCCES = 20;
  var CATEGORIES_SUCCES = { cordees: 'Cordées', ascension: 'Ascension', savoir: 'Savoir', collection: 'Collection', regularite: 'Régularité' };
  function cordee(ev, combo, taille) { return ev.t === 'cordee' && ev.combo === combo && ev.cartes.length >= (taille || 0); }
  var SUCCES = [
    { id: 'encordes', cat: 'cordees', nom: 'Encordés !', desc: 'Joue ta première vraie cordée.', test: function (p, ev) { return ev.t === 'cordee' && ev.combo !== 'solo'; } },
    { id: 'pythagore', cat: 'cordees', nom: '3, 4, 5 !', desc: 'Joue un Triplet de Pythagore.', test: function (p, ev) { return cordee(ev, 'pythagore'); } },
    { id: 'premiers5', cat: 'cordees', nom: 'Main première', desc: 'Joue une cordée Premiers de 5 cartes.', test: function (p, ev) { return cordee(ev, 'premiers', 5); } },
    { id: 'grandetable', cat: 'cordees', nom: 'Grande table', desc: 'Joue une Table de 8 ou plus (plus grand diviseur commun d\'au moins 8).', test: function (p, ev) { return cordee(ev, 'table') && ev.diviseur >= 8; } },
    { id: 'escalier', cat: 'cordees', nom: 'Escalier', desc: 'Joue une Suite de 5 entiers consécutifs.', test: function (p, ev) { return cordee(ev, 'suite', 5); } },
    { id: 'binaire', cat: 'cordees', nom: 'Puissance cinq', desc: 'Joue une cordée Puissances de 5 cartes.', test: function (p, ev) { return cordee(ev, 'puissances', 5); } },
    { id: 'carres4', cat: 'cordees', nom: 'Bien carré', desc: 'Joue une cordée Carrés de 4 cartes ou plus.', test: function (p, ev) { return cordee(ev, 'carres', 4); } },
    { id: 'diviseurs5', cat: 'cordees', nom: 'Famille nombreuse', desc: 'Joue une cordée Diviseurs de 5 cartes.', test: function (p, ev) { return cordee(ev, 'diviseurs', 5); } },
    { id: 'jumeaux', cat: 'cordees', nom: 'Les jumeaux', desc: 'Joue une cordée Jumeaux.', test: function (p, ev) { return cordee(ev, 'jumeaux'); } },
    { id: 'croix', cat: 'cordees', nom: 'Produits en croix', desc: 'Joue une cordée Proportion.', test: function (p, ev) { return cordee(ev, 'proportion'); } },
    { id: 'chaine4', cat: 'cordees', nom: 'Réaction en chaîne', desc: 'Joue une Chaîne de 4 cartes ou plus.', test: function (p, ev) { return cordee(ev, 'chaine', 4); } },
    { id: 'lapins', cat: 'cordees', nom: 'Comme les lapins', desc: 'Joue une cordée Fibonacci.', test: function (p, ev) { return cordee(ev, 'fibonacci'); } },
    { id: 'cubes3', cat: 'cordees', nom: 'Les trois cubes', desc: 'Joue 1, 8 et 27 dans la même cordée.', test: function (p, ev) { return cordee(ev, 'cubes', 3); } },
    { id: 'bonordre', cat: 'cordees', nom: 'Dans le bon ordre', desc: 'Gagne des points en changeant l\'ordre de tes cartes.', test: function (p, ev) { return ev.t === 'cordee' && ev.gainOrdre > 0; } },
    { id: 'touchatout', cat: 'cordees', nom: 'Touche-à-tout', desc: 'Joue au moins une fois chacun des ' + (ORDRE_COMBOS.length - 1) + ' types de cordée.', test: function (p) { return p.types >= ORDRE_COMBOS.length - 1; } },
    { id: 'mille', cat: 'cordees', nom: 'Quatre chiffres', desc: 'Marque 1 000 points en une seule cordée.', test: function (p, ev) { return ev.t === 'cordee' && ev.total >= 1000; } },
    { id: 'avalanche', cat: 'cordees', nom: 'Avalanche', desc: 'Marque 10 000 points en une seule cordée.', test: function (p, ev) { return ev.t === 'cordee' && ev.total >= 10000; } },
    { id: 'lynx', cat: 'cordees', nom: 'Œil de lynx', desc: 'Trouve 10 fois la meilleure cordée de ta main, sans indice.', test: function (p) { return p.parfaites >= 10; } },
    { id: 'cent', cat: 'cordees', nom: 'Cent cordées', desc: 'Joue 100 cordées en tout.', test: function (p) { return p.cordees >= 100; } },

    { id: 'sommet1', cat: 'ascension', nom: 'Premier sommet', desc: 'Bats un rival en duel.', test: function (p) { return p.rivaux.length >= 1; } },
    { id: 'toit', cat: 'ascension', nom: 'Le Toit des Nombres', desc: 'Termine une ascension complète.', test: function (p) { return p.victoires >= 1; } },
    { id: 'expedition', cat: 'ascension', nom: 'Chef d\'expédition', desc: 'Termine une ascension au niveau Expédition.', test: function (p) { return p.expedition; } },
    { id: 'sansfilet', cat: 'ascension', nom: 'Sans filet', desc: 'Termine une ascension (hors Randonnée) sans demander d\'indice.', test: function (p, ev) { return ev.t === 'victoire' && ev.difficulte !== 'rando' && !ev.indices; } },
    { id: 'geants', cat: 'ascension', nom: 'Les géants', desc: 'Bats Einstein, Newton, Marie Curie et Chandrasekhar.', test: function (p) { return RIVAUX_FINAUX.every(function (id) { return p.rivaux.indexOf(id) >= 0; }); } },
    { id: 'toursciences', cat: 'ascension', nom: 'Le tour des sciences', desc: 'Bats les ' + Object.keys(RIVAUX).length + ' rivaux.', test: function (p) { return p.rivaux.length >= Object.keys(RIVAUX).length; } },
    { id: 'nuages', cat: 'ascension', nom: 'Au-delà des nuages', desc: 'Franchis 15 étapes dans la même ascension (mode sans fin).', test: function (p) { return p.etapeMax >= 15; } },
    { id: 'terrains', cat: 'ascension', nom: 'Tous terrains', desc: 'Atteins le Toit des Nombres avec 3 paquets différents.', test: function (p) { return p.paquetsGagnes >= 3; } },
    { id: 'intemperies', cat: 'ascension', nom: 'Par tous les temps', desc: 'Franchis une paroi sous 6 météos différentes.', test: function (p) { return p.meteos >= 6; } },
    { id: 'tresorier', cat: 'ascension', nom: 'Trésorier', desc: 'Aie 30 pièces en poche.', test: function (p) { return p.pieces >= 30; } },

    { id: 'gardien10', cat: 'savoir', nom: 'Bon élève du gardien', desc: 'Donne 10 bonnes réponses au gardien.', test: function (p) { return p.bonnes >= 10; } },
    { id: 'gardien100', cat: 'savoir', nom: 'Mémoire du refuge', desc: 'Donne 100 bonnes réponses au gardien.', test: function (p) { return p.bonnes >= 100; } },
    { id: 'sansfaute', cat: 'savoir', nom: 'Sans faute', desc: 'Réussis un entraînement avec 10 sur 10.', test: function (p, ev) { return ev.t === 'entrainement' && ev.note >= 10; } },
    { id: 'maitrise', cat: 'savoir', nom: 'Notion maîtrisée', desc: 'Obtiens 3 étoiles sur une notion.', test: function (p) { return p.etoilesMax >= 3; } },
    { id: 'programme', cat: 'savoir', nom: 'Tour du programme', desc: 'Obtiens au moins 1 étoile sur 8 notions différentes.', test: function (p) { return p.notionsEtoilees >= 8; } },

    { id: 'compagnie', cat: 'collection', nom: 'Bonne compagnie', desc: 'Recrute 10 mathématiciens différents.', test: function (p) { return p.recrues >= 10; } },
    { id: 'academie', cat: 'collection', nom: 'L\'Académie', desc: 'Recrute 30 mathématiciens différents.', test: function (p) { return p.recrues >= 30; } },
    { id: 'pantheon', cat: 'collection', nom: 'Le Panthéon', desc: 'Recrute tous les mathématiciens.', test: function (p) { return p.recrues >= Object.keys(COMPAGNONS).length; } },
    { id: 'legende', cat: 'collection', nom: 'Rencontre au sommet', desc: 'Recrute un compagnon légendaire.', test: function (p) { return p.legendaire; } },
    { id: 'materiel', cat: 'collection', nom: 'Du beau matériel', desc: 'Offre une finition à l\'un de tes compagnons.', test: function (p, ev) { return ev.t === 'finition'; } },
    { id: 'sacs', cat: 'collection', nom: 'Sac complet', desc: 'Débloque tous les paquets de départ.', test: function (p) { return p.paquets >= ORDRE_PAQUETS.length; } },

    { id: 'quete1', cat: 'regularite', nom: 'Première quête', desc: 'Réussis une quête du jour.', test: function (p) { return p.quetes >= 1; } },
    { id: 'trio', cat: 'regularite', nom: 'Journée parfaite', desc: 'Réussis les trois quêtes du même jour.', test: function (p) { return p.trios >= 1; } },
    { id: 'serie3', cat: 'regularite', nom: 'Trois jours d\'affilée', desc: 'Réussis au moins une quête trois jours de suite.', test: function (p) { return p.serie >= 3; } },
    { id: 'serie7', cat: 'regularite', nom: 'Une semaine en cordée', desc: 'Réussis au moins une quête sept jours de suite.', test: function (p) { return p.serie >= 7; } },
    { id: 'rendezvous', cat: 'regularite', nom: 'Rendez-vous', desc: 'Franchis une étape du défi du jour.', test: function (p) { return p.defis >= 1; } },
    { id: 'alpiniste', cat: 'regularite', nom: 'Alpiniste', desc: 'Atteins le rang Alpiniste.', test: function (p) { return p.rang >= 3; } },
    { id: 'cimes', cat: 'regularite', nom: 'Légende des cimes', desc: 'Atteins le rang le plus haut.', test: function (p) { return p.rang >= RANGS.length - 1; } }
  ];
  /* Identifiants des succès qui viennent d'être obtenus */
  function nouveauxSucces(p, ev, obtenus) {
    return SUCCES.filter(function (s) {
      if (obtenus && obtenus[s.id]) return false;
      try { return !!s.test(p, ev || {}); } catch (e) { return false; }
    }).map(function (s) { return s.id; });
  }

  function genererQuestion(run, rng, themeImpose) {
    var g = rng || rngPour(run, 'question' + run.etape);
    var massif = Math.min(3, Math.floor(run.etape / 3));
    var urne = [], permis = themesDe(run.classe);
    permis.forEach(function (t) {
      if (run.classe) {
        // Classe choisie : tout son programme dès le départ, avec trois fois plus de notions de l'année
        urne.push(t);
        if (accentue(t, run.classe)) { urne.push(t); urne.push(t); }
        return;
      }
      if (t.massif > massif) return;
      urne.push(t);
      if (t.massif === massif) { urne.push(t); urne.push(t); }   // priorité aux notions du massif en cours
    });
    var theme = themeImpose ? THEMES_QUESTION.filter(function (t) { return t.id === themeImpose; })[0] : tirer(urne, g);
    return habiller(theme, g);
  }

  function habiller(theme, g) {
    var q = theme.creer(g);
    var choix = melanger([q.bonne].concat(q.faux), g).map(String);
    return {
      theme: theme.id, notion: theme.notion, enonce: q.enonce, choix: choix,
      bonne: choix.indexOf(String(q.bonne)), explication: q.explication, reponse: null
    };
  }

  /* Réponse du joueur : { juste, bonne, explication, pieces } (une seule tentative) */
  function repondreQuestion(run, i) {
    var q = run.refuge && run.refuge.question;
    if (!q || q.reponse != null || i < 0 || i >= q.choix.length) return null;
    q.reponse = i;
    var juste = i === q.bonne;
    run.stats.questions++;
    if (juste) { run.stats.bonnes++; run.pieces += GAIN_QUESTION; }
    return { juste: juste, bonne: q.bonne, explication: q.explication, pieces: juste ? GAIN_QUESTION : 0 };
  }

  /* ════════════ EXPORT ════════════ */
  var M = {
    pgcd: pgcd, estPremier: estPremier, estCarre: estCarre, diviseurs: diviseurs, facteurs: facteurs,
    ecritureFacteurs: ecritureFacteurs, identite: identite, fr: fr,
    FIBONACCI: FIBONACCI, GERMAIN: GERMAIN, MERSENNE: MERSENNE, TRIANGULAIRES: TRIANGULAIRES,
    CUBES: CUBES, PARFAITS: PARFAITS, HANOI: HANOI, CARTES_PI: CARTES_PI,
    COMBOS: COMBOS, ORDRE_COMBOS: ORDRE_COMBOS, FINITIONS: FINITIONS, nomFinition: nomFinition, placesPrises: placesPrises,
    METEOS: METEOS, meteoDe: meteoDe, migrer: migrer, trierMain: trierMain, placerCarte: placerCarte, rangerMain: rangerMain,
    placerCompagnon: placerCompagnon, prixCompagnon: prixCompagnon, prixOutil: prixOutil, prixRelance: prixRelance, tailleRefusee: tailleRefusee, baseCombo: baseCombo, nomCordee: nomCordee,
    explication: explication, detecter: detecter,
    BONUS_CARTE: BONUS_CARTE, COMPAGNONS: COMPAGNONS, RARETES: RARETES, MAX_COMPAGNONS: MAX_COMPAGNONS,
    effectif: effectif, sommePassifs: sommePassifs,
    RIVAUX: RIVAUX, RIVAUX_DOUX: RIVAUX_DOUX, RIVAUX_DURS: RIVAUX_DURS, RIVAUX_FINAUX: RIVAUX_FINAUX,
    DISCIPLINES: DISCIPLINES, DIFFICULTES: DIFFICULTES, ORDRE_DIFFICULTES: ORDRE_DIFFICULTES,
    PAQUETS: PAQUETS, ORDRE_PAQUETS: ORDRE_PAQUETS, paquetDebloque: paquetDebloque,
    MASSIFS: MASSIFS, OBJECTIFS: OBJECTIFS, NB_ETAPES: NB_ETAPES,
    MAX_JOUEES: MAX_JOUEES, OUTILS: OUTILS, PRIX_FICHE: PRIX_FICHE, GAIN_QUESTION: GAIN_QUESTION, prixFiche: prixFiche,
    infoEtape: infoEtape, objectifDe: objectifDe, rivalDe: rivalDe, rivalActif: rivalActif,
    hacher: hacher, generateur: generateur, rngPour: rngPour, normaliserCode: normaliserCode, codeDuJour: codeDuJour,
    nouvellePartie: nouvellePartie, carte: carte, demarrerEtape: demarrerEtape,
    estNeutralisee: estNeutralisee, evaluer: evaluer, meilleure: meilleure,
    refusDeJouer: refusDeJouer, meilleureMain: meilleureMain, utiliserIndice: utiliserIndice,
    jouer: jouer, echanger: echanger, etatManche: etatManche,
    recompenses: recompenses, terminerEtape: terminerEtape,
    genererRefuge: genererRefuge, relancer: relancer, acheterCompagnon: acheterCompagnon,
    prixRevente: prixRevente, vendreCompagnon: vendreCompagnon, deplacerCompagnon: deplacerCompagnon,
    acheterFiche: acheterFiche, acheterOutil: acheterOutil, etapeSuivante: etapeSuivante,
    THEMES_QUESTION: THEMES_QUESTION, genererQuestion: genererQuestion, repondreQuestion: repondreQuestion,
    CLASSES: CLASSES, NOMS_CLASSES: NOMS_CLASSES, rangClasse: rangClasse, themesDe: themesDe, combosDe: combosDe,
    CONSEILS: CONSEILS, conseille: conseille, questionLibre: questionLibre, etoilesNotion: etoilesNotion,
    quetesDuJour: quetesDuJour, avancerQuetes: avancerQuetes, texteQuete: texteQuete,
    RANGS: RANGS, rangDe: rangDe, XP: XP,
    SUCCES: SUCCES, CATEGORIES_SUCCES: CATEGORIES_SUCCES, XP_SUCCES: XP_SUCCES, nouveauxSucces: nouveauxSucces
  };
  racine.CordeeMoteur = M;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
