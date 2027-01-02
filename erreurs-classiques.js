/* L'erreur expliquée : reconnaît les erreurs classiques dans les exerciseurs de calcul.
   Chaque fonction reçoit les nombres du calcul et la réponse donnée, et renvoie
   une courte explication (texte simple, sans la bonne réponse) ou null :
   null si la réponse est juste, ou si aucune erreur classique ne correspond.
   Dans une page : ErreursClassiques.bloc('somme', [-3, 5], -8) renvoie le HTML, ou ''.
   Essais : node scripts/essai_erreurs_classiques.js */
(function (racine) {
  'use strict';
  var NB = '\u00a0', MOINS = '\u2212';
  var R = function (x) { return Math.round(x * 1000) / 1000; };
  var eg = function (x, y) { return Math.abs(x - y) < 1e-9; };
  var abs = Math.abs;
  var nombre = function (x) { return String(x).replace('.', ',').replace('-', MOINS); };

  /* « (4 + 6) » : le calcul que l'élève a sans doute fait, seulement si la bonne réponse n'y figure pas */
  function fait(a, signe, b, reponse) {
    if (eg(abs(a), abs(reponse)) || eg(abs(b), abs(reponse))) return '';
    return ' (' + nombre(a) + NB + signe + NB + nombre(b) + ')';
  }
  /* Une piste : ce que l'élève a fait, pourquoi cela ne marche pas, et si l'on peut en être assez sûr */
  function piste(liste, condition, a_fait, pourquoi, peu_sur) {
    if (condition && !liste.some(function (p) { return p.f === a_fait; })) liste.push({ f: a_fait, p: pourquoi, s: !peu_sur });
  }
  function phrase(liste) {
    if (!liste.length) return null;
    /* une piste sûre passe avant les coïncidences possibles */
    var sures = liste.filter(function (p) { return p.s; }), L = sures.length ? sures : liste;
    var ligne = function (debut, p) { return debut + p.f + NB + ': ' + p.p + '.'; };
    if (L.length === 1) return ligne(L[0].s ? 'Tu as sans doute ' : 'Tu as peut-être ', L[0]);
    return ligne('Tu as peut-être ', L[0]) + ' ' + ligne('Ou alors tu as ', L[1]);
  }

  /* ---------- Nombres relatifs ---------- */
  function pistesSomme(t, u) {
    var L = [], rep = R(t.reduce(function (s, x) { return s + x; }, 0));
    var v = t.filter(function (x) { return x !== 0; });
    if (eg(u, rep) || v.length < 2) return L;
    if (v.length === 2) {
      var a = v[0], b = v[1], da = abs(a), db = abs(b);
      if (a * b > 0) {
        piste(L, eg(u, -rep), a < 0 ? 'perdu le signe' + NB + '«' + NB + MOINS + NB + '»' : 'ajouté un signe' + NB + '«' + NB + MOINS + NB + '»',
          a < 0 ? 'quand les deux nombres sont négatifs, leur somme est négative elle aussi' : 'quand les deux nombres sont positifs, leur somme est positive elle aussi');
        piste(L, da === db && u === 0, 'cru que les deux nombres s’annulaient', 'seuls deux nombres opposés ont une somme nulle, et ces deux-là sont de même signe');
        piste(L, da !== db && eg(abs(u), R(abs(da - db))), 'fait la différence des distances à zéro' + fait(Math.max(da, db), MOINS, Math.min(da, db), rep),
          'les deux nombres sont de même signe, donc leurs distances à zéro s’additionnent');
        var ea = Math.floor(da), eb = Math.floor(db), d = Math.round((da - ea) * 10) + Math.round((db - eb) * 10);
        piste(L, d >= 10 && eg(abs(u), R(ea + eb + d / 100)), 'additionné à part les chiffres placés après la virgule',
          'dix dixièmes font une unité, il faut la reporter devant la virgule');
      } else {
        piste(L, eg(u, -rep), 'gardé le mauvais signe', 'la somme prend le signe du nombre qui a la plus grande distance à zéro');
        piste(L, eg(abs(u), R(da + db)), 'additionné les distances à zéro' + fait(da, '+', db, rep),
          'les deux nombres sont de signes contraires, donc on fait la différence des distances à zéro');
      }
      piste(L, da > 1 && db > 1 && eg(abs(u), R(da * db)), 'multiplié les deux nombres', 'ici, on les additionne');
      return L;
    }
    var pos = R(v.filter(function (x) { return x > 0; }).reduce(function (s, x) { return s + x; }, 0));
    var neg = R(rep - pos);
    piste(L, eg(u, -rep), 'gardé le mauvais signe', neg === 0 || pos === 0 ? 'tous les nombres ont le même signe, et la somme garde ce signe'
      : 'compare le total des positifs et le total des négatifs, c’est celui qui a la plus grande distance à zéro qui donne son signe');
    if (pos && neg) {
      piste(L, eg(abs(u), R(pos - neg)), 'additionné toutes les distances à zéro', 'les nombres négatifs et les nombres positifs se compensent, il faut tenir compte des signes');
      piste(L, eg(u, pos), 'compté seulement les nombres positifs', 'il reste à ajouter le total des négatifs');
      piste(L, eg(u, neg), 'compté seulement les nombres négatifs', 'il reste à ajouter le total des positifs');
    }
    /* un très petit nombre (1 ou 2) ne prouve rien : ce peut être une simple faute de calcul */
    piste(L, v.some(function (x) { return abs(x) > 2 && eg(u, R(rep - 2 * x)); }), 'compté un des nombres avec le mauvais signe',
      'le signe placé juste devant un nombre lui appartient', true);
    piste(L, v.some(function (x) { return abs(x) > 2 && eg(u, R(rep - x)); }), 'oublié un des nombres', 'barre chaque nombre au moment où tu le comptes', true);
    return L;
  }
  function somme(t, u) { return phrase(pistesSomme(t, u)); }

  function pistesSoustraction(a, b, u) {
    var L = [], rep = R(a - b);
    if (eg(u, rep)) return L;
    piste(L, b !== 0 && eg(u, R(a + b)), 'ajouté le deuxième nombre sans prendre son opposé', 'soustraire un nombre, c’est ajouter son opposé');
    /* les autres erreurs se font dans l'addition obtenue : on le dit, car la page montre parfois encore la soustraction */
    pistesSomme([a, -b], u).forEach(function (p) {
      if (/^multiplié/.test(p.f)) piste(L, true, p.f, 'ici, c’est une soustraction');
      else piste(L, true, p.f, 'dans l’addition obtenue, ' + p.p, !p.s);
    });
    return L;
  }
  function soustraction(a, b, u) { return phrase(pistesSoustraction(a, b, u)); }

  function signeFaux(L, a, b, u, rep, mot) {
    piste(L, rep !== 0 && eg(u, -rep), a < 0 && b < 0 ? 'laissé un signe' + NB + '«' + NB + MOINS + NB + '»' : rep < 0 ? 'oublié le signe' + NB + '«' + NB + MOINS + NB + '»' : 'ajouté un signe' + NB + '«' + NB + MOINS + NB + '»',
      a < 0 && b < 0 ? 'il y a deux signes' + NB + '«' + NB + MOINS + NB + '», c’est un nombre pair, donc le ' + mot + ' est positif'
        : rep < 0 ? 'il y a un seul signe' + NB + '«' + NB + MOINS + NB + '», c’est un nombre impair, donc le ' + mot + ' est négatif'
          : 'il n’y a aucun signe' + NB + '«' + NB + MOINS + NB + '» dans ce calcul, donc le ' + mot + ' est positif');
  }
  function pistesTable(L, a, b, u) {
    var da = abs(a), db = abs(b), du = abs(u);
    piste(L, da > 1 && db > 1 && (du === da * (db + 1) || du === da * (db - 1) || du === db * (da + 1) || du === db * (da - 1)),
      'pris le résultat d’à côté dans la table de multiplication', 'récite la table depuis un résultat que tu connais bien, en ajoutant toujours le même nombre', true);
  }
  function produit(a, b, u) {
    var L = [], rep = R(a * b);
    if (eg(u, rep)) return null;
    if (a < 0 || b < 0) signeFaux(L, a, b, u, rep, 'produit');
    piste(L, eg(u, R(a + b)) || eg(abs(u), R(abs(a) + abs(b))), 'additionné au lieu de multiplier', 'le signe' + NB + '× demande le produit des deux nombres');
    pistesTable(L, a, b, u);
    return phrase(L);
  }
  function quotient(a, b, u) {
    var L = [], rep = a / b;
    if (eg(u, rep)) return null;
    if (a < 0 || b < 0) signeFaux(L, a, b, u, rep, 'quotient');
    piste(L, eg(u, R(a - b)) || eg(u, R(abs(a) - abs(b))), 'soustrait au lieu de diviser', 'le signe' + NB + '÷ demande combien de fois le deuxième nombre est contenu dans le premier');
    piste(L, abs(b) > 1 && eg(abs(u), abs(a * b)), 'multiplié au lieu de diviser', 'sans tenir compte des signes, le résultat de cette division doit être plus petit que le premier nombre');
    piste(L, abs(abs(u) - abs(rep)) === 1 && abs(rep) > 1, 'pris la ligne d’à côté dans la table', 'vérifie en multipliant ta réponse par le nombre qui divise, tu dois retrouver le nombre de départ', true);
    return phrase(L);
  }

  /* ---------- Nombres entiers positifs ---------- */
  function pistesEntiers(a, o, b, u) {
    var L = [];
    if (o === '+') {
      piste(L, u === a * b, 'multiplié au lieu d’additionner', 'regarde bien le signe, c’est un' + NB + '+');
      piste(L, u === abs(a - b), 'soustrait au lieu d’additionner', 'regarde bien le signe, c’est un' + NB + '+');
      piste(L, a % 10 + b % 10 >= 10 && u === a + b - 10, 'oublié la retenue', 'quand les unités dépassent neuf, une dizaine de plus passe dans la colonne des dizaines');
    } else {
      piste(L, u === a + b, 'additionné au lieu de soustraire', 'regarde bien le signe, c’est un' + NB + MOINS);
      piste(L, a % 10 < b % 10 && a >= 10 && u === a - b + 10, 'soustrait les unités à l’envers, ou oublié la retenue',
        'ici le premier nombre a moins d’unités que le deuxième, il faut lui prendre une dizaine');
    }
    return L;
  }
  function calcul(a, o, b, u) {
    if (o === '-') o = MOINS;
    if (o === '×') return produit(a, b, u);
    if (o === '÷') return b === 0 ? null : quotient(a, b, u);
    if (eg(u, o === '+' ? a + b : a - b)) return null;
    if (a >= 0 && b >= 0 && (o === '+' || a >= b) && u >= 0) return phrase(pistesEntiers(a, o, b, u));
    return o === '+' ? somme([a, b], u) : soustraction(a, b, u);
  }
  /* Le calcul écrit dans la page, par exemple « −4 − (−6) » */
  function ecriture(texte, u) {
    var s = String(texte).replace(/<[^>]+>/g, '').replace(/[\s\u00a0]/g, '').replace(/[\u2212\u2013]/g, '-');
    var m = s.match(/^\(?([+-]?\d+)\)?([+\-×÷])\(?([+-]?\d+)\)?$/);
    return m ? calcul(+m[1], m[2], +m[3], u) : null;
  }

  /* ---------- Fractions ---------- */
  /* b × ? = d */
  function facteur(b, d, u) {
    var L = [];
    if (b * u === d) return null;
    piste(L, u === d - b, 'cherché combien il faut ajouter', 'on cherche ici par combien on multiplie, récite la table');
    return phrase(L);
  }
  /* a/b = u/D */
  function numerateur(a, b, D, u) {
    var L = [], k = D / b, rep = a * k;
    if (u === rep || k === 1) return null;
    piste(L, u === a, 'changé seulement le dénominateur', 'pour garder une fraction égale, on multiplie le numérateur et le dénominateur par le même nombre');
    piste(L, u === a + D - b, 'ajouté le même nombre en haut et en bas', 'une fraction reste égale quand on multiplie en haut et en bas par le même nombre, pas quand on ajoute');
    piste(L, u === k, 'écrit le nombre par lequel le dénominateur est multiplié', 'il reste à multiplier le numérateur par ce nombre');
    piste(L, a > 1 && abs(u - rep) === k, 'pris le résultat d’à côté dans la table de multiplication', 'vérifie ce produit en récitant la table', true);
    return phrase(L);
  }
  function denominateurCommun(ds, v) {
    var L = [], ok = ds.filter(function (d) { return v % d === 0; });
    if (!(v > 0) || ok.length === ds.length) return null;
    piste(L, v === ds.reduce(function (s, x) { return s + x; }, 0), 'additionné les dénominateurs', 'un dénominateur commun se trouve dans la table de chaque dénominateur');
    piste(L, ok.length > 0, 'vérifié une seule table', 'le nombre doit être un multiple de tous les dénominateurs à la fois', true);
    piste(L, !ok.length && v > 1 && ds.every(function (d) { return d % v === 0; }), 'cherché un diviseur commun', 'un dénominateur commun est un multiple, donc il n’est pas plus petit que les dénominateurs', true);
    return phrase(L);
  }
  /* Dernière étape : A/D + C/D, avec a/b et c/d les fractions de départ */
  function sommeFractions(A, C, D, o, dep, x, y) {
    var L = [], plus = o === '+', rep = plus ? A + C : A - C, a = dep[0], b = dep[1], c = dep[2], d = dep[3];
    if (y === 0 || x * D === rep * y) return null;
    var faire = plus ? 'additionné' : 'soustrait';
    piste(L, plus && x === a + c && y === b + d, 'additionné les numérateurs entre eux et les dénominateurs entre eux',
      'le dénominateur dit en combien de parts on coupe, il ne s’additionne pas');
    piste(L, y === 2 * D && plus, 'additionné les dénominateurs', 'le dénominateur dit en combien de parts on coupe, on le garde');
    piste(L, y === D * D, 'multiplié les dénominateurs', 'quand le dénominateur est déjà le même, on le garde');
    piste(L, y === D && x === (plus ? A - C : A + C), plus ? 'soustrait les numérateurs' : 'additionné les numérateurs', 'regarde bien le signe entre les deux fractions');
    piste(L, y === D && x === (plus ? a + c : a - c), faire + ' les numérateurs de départ', 'prends les numérateurs des fractions qui ont déjà le même dénominateur');
    piste(L, x === D && y === rep, 'échangé le numérateur et le dénominateur', 'le dénominateur commun reste en bas');
    return phrase(L);
  }
  /* a/b × c/d */
  function produitFractions(a, b, c, d, x, y) {
    var L = [];
    if (y === 0 || x * b * d === y * a * c) return null;
    piste(L, x === a + c && y === b + d, 'additionné au lieu de multiplier', 'il y a un signe' + NB + '× en haut et un signe' + NB + '× en bas');
    piste(L, x === a + c && y === b * d, 'additionné les numérateurs', 'pour un produit de fractions, on multiplie aussi les numérateurs');
    piste(L, x === a * c && y === b + d, 'additionné les dénominateurs', 'pour un produit de fractions, on multiplie aussi les dénominateurs');
    piste(L, x * b * c === y * a * d, 'multiplié en croix', 'pour un produit, on multiplie les numérateurs entre eux et les dénominateurs entre eux');
    piste(L, x === b * d && y === a * c, 'échangé le numérateur et le dénominateur', 'le produit des numérateurs se place en haut');
    return phrase(L);
  }
  /* Produit sur une seule barre : en haut h, en bas l */
  function barreProduit(a, b, c, d, h, l) {
    var L = [], m = function (p, q, r, s) { return (p === r && q === s) || (p === s && q === r); };
    if (m(h[0], h[1], a, c) && m(l[0], l[1], b, d)) return null;
    piste(L, (m(h[0], h[1], a, b) && m(l[0], l[1], c, d)) || (m(h[0], h[1], c, d) && m(l[0], l[1], a, b)), 'mis une fraction en haut et l’autre en bas', 'on multiplie les numérateurs entre eux, en haut, et les dénominateurs entre eux, en bas');
    piste(L, (m(h[0], h[1], a, d) && m(l[0], l[1], b, c)) || (m(h[0], h[1], b, c) && m(l[0], l[1], a, d)), 'multiplié en croix', 'pour un produit, les deux numérateurs vont en haut et les deux dénominateurs vont en bas');
    piste(L, m(h[0], h[1], b, d) && m(l[0], l[1], a, c), 'échangé le haut et le bas', 'le numérateur est le nombre écrit au-dessus de la barre de fraction');
    return phrase(L);
  }
  /* a/b ÷ c/d : par quelle fraction multiplie-t-on ? */
  function inverseDiviseur(a, b, c, d, x, y) {
    var L = [];
    if (x * c === y * d) return null;
    piste(L, x === c && y === d, 'seulement remplacé' + NB + '÷ par' + NB + '×', 'diviser par une fraction, c’est multiplier par son inverse, il faut donc aussi échanger son numérateur et son dénominateur');
    piste(L, x === b && y === a, 'pris l’inverse de la première fraction', 'c’est la fraction par laquelle on divise, la deuxième, qui change');
    return phrase(L);
  }
  /* n/d divisés tous les deux par k : l'étape demande exactement n ÷ k et d ÷ k */
  function simplification(n, d, k, x, y) {
    var L = [], xk = x === n / k, yk = y === d / k;
    if (xk && yk) return null;
    piste(L, x === n - k && y === d - k, 'soustrait au lieu de diviser', 'une fraction reste égale quand on divise en haut et en bas par le même nombre, pas quand on soustrait');
    piste(L, xk && y === d, 'divisé seulement le numérateur', 'si on ne change qu’un des deux nombres, la fraction change de valeur');
    piste(L, yk && x === n, 'divisé seulement le dénominateur', 'si on ne change qu’un des deux nombres, la fraction change de valeur');
    piste(L, x > 0 && y > 0 && x === d / k && y === n / k, 'échangé le numérateur et le dénominateur', 'chaque nombre garde sa place quand on simplifie');
    if (!L.length && x > 0 && y > 0 && x * d === y * n) {
      return x === n ? 'Ta fraction est juste, mais elle n’est pas encore simplifiée' + NB + ': divise le numérateur et le dénominateur par le nombre choisi.'
        : 'Ta fraction est bien égale à celle de départ, mais tu n’as pas divisé par le nombre choisi' + NB + ': divise en haut et en bas par ce nombre-là.';
    }
    return phrase(L);
  }
  /* Fraction simplifiée obtenue avec les facteurs premiers ; n/d est la fraction de départ */
  function fractionSimplifiee(n, d, x, y) {
    var L = [], g = (function pgcd(p, q) { return q ? pgcd(q, p % q) : p; })(n, d);
    if (y === 0 || x * d === y * n) return null;
    piste(L, x * n === y * d, 'échangé le numérateur et le dénominateur', 'chaque nombre garde sa place quand on simplifie');
    piste(L, g > 1 && x === g && y === g, 'multiplié les facteurs entourés', 'ceux-là se simplifient, on garde les facteurs qui ne sont pas entourés');
    piste(L, (x === n / g && y === d) || (x === n && y === d / g), 'simplifié d’un seul côté', 'un facteur commun se retire en haut et en bas à la fois');
    return phrase(L);
  }
  /* Trois fractions rangées par l'élève, dans l'ordre croissant demandé : [[n, d], …] */
  function rangement(F) {
    var L = [], val = function (f) { return f[0] / f[1]; };
    var croit = function (g) { return F.every(function (f, i) { return !i || g(F[i - 1]) < g(f); }); };
    if (croit(val)) return null;
    piste(L, croit(function (f) { return -val(f); }), 'rangé de la plus grande à la plus petite', 'l’ordre croissant commence par la plus petite');
    piste(L, croit(function (f) { return f[1]; }), 'rangé les fractions selon leur dénominateur', 'plus le dénominateur est grand, plus les parts sont petites', true);
    piste(L, croit(function (f) { return f[0]; }), 'comparé seulement les numérateurs de départ', 'ils ne comptent pas des parts de même taille, utilise les fractions qui ont le même dénominateur', true);
    return phrase(L);
  }

  /* ---------- Calcul littéral ---------- */
  /* Total de plusieurs nombres positifs, par exemple les coefficients d'un même tiroir */
  function total(t, u) {
    var L = [], rep = t.reduce(function (s, x) { return s + x; }, 0);
    if (u === rep || t.length < 2) return null;
    piste(L, t.some(function (x) { return abs(x) > 2 && u === rep - x; }), 'oublié un des nombres à additionner', 'barre chaque nombre au moment où tu le comptes', true);
    return phrase(L);
  }
  /* Produit de deux facteurs simples : f, t et v valent { c: coefficient, v: { x: exposant } } */
  function produitLitteral(f, t, v) {
    var L = [], cles = function (m) { return Object.keys(m.v).filter(function (k) { return m.v[k]; }).sort(); };
    var pareil = function (p, q) { return p.c === q.c && cles(p).join() === cles(q).join() && cles(p).every(function (k) { return p.v[k] === q.v[k]; }); };
    var p = { c: f.c * t.c, v: {} };
    [f, t].forEach(function (m) { cles(m).forEach(function (k) { p.v[k] = (p.v[k] || 0) + m.v[k]; }); });
    if (pareil(v, p)) return null;
    var lf = cles(f), lt = cles(t), n = !lf.length ? f.c : !lt.length ? t.c : 0;
    piste(L, pareil(v, t), 'recopié le terme de la parenthèse', 'le facteur multiplie chaque terme, celui-ci aussi');
    piste(L, !lf.length && f.c > 1 && f.c < 10 && t.c > 1 && pareil(v, { c: +('' + f.c + t.c), v: t.v }), 'collé les deux nombres l’un à côté de l’autre', 'il y a un signe' + NB + '× entre eux, il faut calculer leur produit');
    piste(L, n > 1 && (lf.length + lt.length) === 1 && f.c * t.c === n && v.c === 1 && cles(v).join() === lf.concat(lt).join() && v.v[cles(v)[0]] === n,
      'écrit le nombre en exposant', 'un exposant compte combien de fois la lettre est multipliée par elle-même, ici on la multiplie par un nombre');
    return phrase(L);
  }

  var API = { somme: somme, soustraction: soustraction, produit: produit, quotient: quotient, calcul: calcul, ecriture: ecriture,
    facteur: facteur, numerateur: numerateur, denominateurCommun: denominateurCommun, sommeFractions: sommeFractions,
    produitFractions: produitFractions, barreProduit: barreProduit, inverseDiviseur: inverseDiviseur, simplification: simplification,
    fractionSimplifiee: fractionSimplifiee, rangement: rangement, total: total, produitLitteral: produitLitteral };
  /* HTML prêt à placer dans le retour de la page, ou '' */
  API.bloc = function (nom) {
    var t = API[nom].apply(null, [].slice.call(arguments, 1));
    return t ? '<span class="erreur-classique"><b>Erreur classique</b>' + t + '</span>' : '';
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else racine.ErreursClassiques = API;
})(typeof window !== 'undefined' ? window : this);
