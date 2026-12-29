/* L'île aux cercles : les défis (tirage et vérification), sans rien afficher.
   Unité : le mètre. La zone de jeu va de -6 à 6 dans les deux sens, y vers le bas. */
(function (racine) {
  'use strict';
  var Z = 6;
  var ri = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  var pick = function (T) { return T[Math.floor(Math.random() * T.length)]; };
  var melange = function (T) { T = T.slice(); for (var i = T.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = T[i]; T[i] = T[j]; T[j] = t; } return T; };
  var dist = function (a, b) { return Math.hypot(a.x - b.x, a.y - b.y); };
  var m = function (x) { return String(Math.round(x * 10) / 10).replace('.', ',') + '\u00a0m'; };
  var proche = function (a, b) { return Math.abs(a - b) < .01; };
  var arr = function (x) { return Math.round(x * 10) / 10; };
  var pos = function (marge) { return { x: arr((Math.random() * 2 - 1) * marge), y: arr((Math.random() * 2 - 1) * marge) }; };

  var NOMS = {
    palmier: { du: 'du palmier', le: 'le palmier' }, tonneau: { du: 'du tonneau', le: 'le tonneau' }, rocher: { du: 'du rocher', le: 'le rocher' },
    bouee: { du: 'de la bouée', le: 'la bouée' }, phare: { du: 'du phare', le: 'le phare' }, feu: { du: 'du feu', le: 'le feu' },
    garde: { du: 'du garde', le: 'le garde' }, coffre: { du: 'du coffre', le: 'le coffre' }, geyser: { du: 'du geyser', le: 'le geyser' }
  };
  function objet(type, p) { return { id: type, type: type, x: p.x, y: p.y, du: NOMS[type].du, le: NOMS[type].le }; }
  /* le cercle entier tient dans la zone */
  function tient(p, r) { return Math.abs(p.x) + r <= Z - .1 && Math.abs(p.y) + r <= Z - .1; }
  function tirer(f) { for (var i = 0; i < 4000; i++) { var q = f(); if (q) return q; } throw new Error('tirage impossible'); }

  var T = {};

  /* ---------- Le trésor est à r mètres du repère : tracer le cercle ---------- */
  T.tresor = {
    gen: function (k) {
      return tirer(function () {
        var r = k < 2 ? ri(2, 4) : k < 4 ? ri(4, 9) / 2 : ri(5, 9) / 2, noms = melange(['palmier', 'tonneau', 'rocher']);
        if (k === 0) noms = ['palmier'];
        var c = objet(noms[0], pos(3.4)); if (!tient(c, r)) return null;
        var L = [c];
        for (var i = 1; i < Math.min(noms.length, k < 2 ? 2 : 3); i++) {
          var p = objet(noms[i], pos(4.9));
          if (L.some(function (o) { return dist(o, p) < 2.2; }) || Math.abs(dist(c, p) - r) < .7) return null;
          L.push(p);
        }
        return { type: 'tresor', objets: L, c: c.id, r: r, texte: 'Le trésor est à <b>' + m(r) + '</b> ' + '<b>' + c.du + '</b>.' };
      });
    }
  };
  /* ---------- À la même distance que… : reporter une distance (un seul centre : c'est écrit dans la consigne) ---------- */
  T.egal = {
    gen: function () {
      return tirer(function () {
        var r = ri(5, 9) / 2, noms = melange(['palmier', 'tonneau', 'rocher']), c = objet(noms[0], pos(3)); if (!tient(c, r)) return null;
        var a = Math.random() * 6.2832, d = objet(noms[1], { x: c.x + r * Math.cos(a), y: c.y + r * Math.sin(a) }), e = objet(noms[2], pos(4.9));
        if (Math.abs(d.x) > 5.2 || d.y > 5.3 || d.y < -4.6 || dist(e, c) < 2.2 || dist(e, d) < 2.4 || Math.abs(dist(e, c) - r) < .7) return null;
        return { type: 'egal', objets: [c, d, e], c: c.id, borne: d.id, r: r, muet: true, texte: d.le[0].toUpperCase() + d.le.slice(1) + ' et le trésor sont à la <b>même distance</b> <b>' + c.du + '</b>.' };
      });
    }
  };
  /* ---------- Le couvercle du geyser : diamètre et rayon ---------- */
  T.geyser = {
    gen: function (k) {
      return tirer(function () {
        var sens = k === 1 ? 'r' : k === 0 || Math.random() < .72 ? 'd' : 'r', r = k < 2 ? ri(2, 4) : ri(3, 10) / 2, c = objet('geyser', pos(3));
        if (!tient(c, r) || r > 5) return null;
        return { type: 'geyser', objets: [c], c: 'geyser', r: r, sens: sens, texte: sens === 'd' ? 'Il faut un couvercle de <b>' + m(2 * r) + ' de diamètre</b>.' : 'Il faut un couvercle de <b>' + m(r) + ' de rayon</b>.' };
      });
    }
  };
  /* ---------- Tracés au compas : que s'est-il passé ? ---------- */
  function jugerTrace(q, t) { // t : { centre: id ou null, r }
    if (t.centre !== q.c) return { ok: false, faute: 'centre' };
    if (proche(t.r, q.r)) return { ok: true };
    if (q.type === 'geyser') return { ok: false, faute: q.sens === 'd' && proche(t.r, 2 * q.r) ? 'double' : q.sens === 'r' && proche(t.r, q.r / 2) ? 'moitie' : t.r > q.r ? 'grand' : 'petit' };
    return { ok: false, faute: t.r > q.r ? 'loin' : 'pres' };
  }
  T.tresor.juger = T.egal.juger = T.geyser.juger = jugerTrace;

  /* ---------- Le lagon : tendre un rayon, une corde, un diamètre ---------- */
  T.corde = {
    gen: function (k) {
      return tirer(function () {
        var base = ri(0, 35) * 10, n = k < 2 ? 6 : 8;
        // deux paires opposées, et des faux amis presque opposés
        var A = [base, base + 180, base + 65, base + 245];
        var plus = melange([base + 32, base + 100, base + 145, base + 212, base + 280, base + 312]);
        A = A.concat(plus.slice(0, n - 4)).map(function (a) { return a % 360; }).sort(function (a, b) { return a - b; });
        for (var i = 0; i < n; i++) if ((A[(i + 1) % n] - A[i] + 360) % 360 < 26) return null;
        // jamais de corde presque aussi longue qu'un diamètre : la figure doit être nette
        for (i = 0; i < n; i++) for (var j = 0; j < i; j++) { var e0 = Math.abs(180 - Math.abs(A[i] - A[j])); if (e0 > .5 && e0 < 14) return null; }
        var lettres = melange('ABCDEFGHKLMN'.split('')), R = T.corde.R;
        var P = A.map(function (a, i) { return { id: lettres[i], a: a, x: R * Math.cos(a * Math.PI / 180), y: R * Math.sin(a * Math.PI / 180) }; });
        P.push({ id: 'O', a: null, x: 0, y: 0 });
        var ask = k < 3 ? ['rayon', 'diametre', 'corde'][k] : pick(['longue', 'diametre', 'corde', 'diametreDe', 'rayonNomme', 'cordeNommee']);
        if (k === 3) ask = 'diametreDe'; if (k === 4) ask = 'longue';
        var q = { type: 'corde', pts: P, ask: ask, objets: [] }, X, Y, sur = P.slice(0, n);
        var opp = function (p) { return sur.find(function (s) { return Math.abs(Math.abs(s.a - p.a) - 180) < 1; }); };
        if (ask === 'diametreDe' || ask === 'longue') { X = pick(sur.filter(opp)); q.x = X.id; q.y = opp(X).id; }
        if (ask === 'rayonNomme') { X = pick(sur); q.x = 'O'; q.y = X.id; }
        if (ask === 'cordeNommee') { X = pick(sur); Y = pick(sur.filter(function (s) { var e = Math.abs(s.a - X.a); e = Math.min(e, 360 - e); return s !== X && e > 60 && e < 179; })); if (!Y) return null; q.x = X.id; q.y = Y.id; }
        q.texte = { rayon: 'Tends un <b>rayon</b> du cercle.', diametre: 'Tends un <b>diamètre</b> du cercle.', corde: 'Tends une <b>corde</b> qui n\'est <b>pas un diamètre</b>.', diametreDe: 'Tends le <b>diamètre</b> qui part de <b>' + q.x + '</b>.', longue: 'Tends la corde <b>la plus longue</b> qui part de <b>' + q.x + '</b>.', rayonNomme: 'Tends le <b>rayon [' + q.x + q.y + ']</b>.', cordeNommee: 'Tends la <b>corde [' + q.x + q.y + ']</b>.' }[ask];
        return q;
      });
    },
    nature: function (q, a, b) {
      if (a === b) return 'rien'; var A = q.pts.find(function (p) { return p.id === a; }), B = q.pts.find(function (p) { return p.id === b; });
      if (a === 'O' || b === 'O') return 'rayon';
      return Math.abs(Math.abs(A.a - B.a) - 180) < 1 ? 'diametre' : 'corde';
    },
    juger: function (q, t) { // t : { a, b }
      var n = T.corde.nature(q, t.a, t.b), deX = t.a === q.x || t.b === q.x, exact = deX && (t.a === q.y || t.b === q.y);
      var ok = { rayon: n === 'rayon', diametre: n === 'diametre', corde: n === 'corde', diametreDe: exact, longue: exact, rayonNomme: exact, cordeNommee: exact }[q.ask];
      return ok ? { ok: true, nature: n } : { ok: false, nature: n, faute: q.x && !deX ? 'depart' : /Nomme/.test(q.ask) ? 'arrivee' : n };
    }
  };
  T.corde.R = 4.6;

  /* ---------- Le phare : le disque de lumière ---------- */
  T.phare = {
    gen: function (k) {
      return tirer(function () {
        var pas = k < 1 ? 1 : .5, max = k < 1 ? ri(3, 4) : ri(6, 9) / 2, c = objet('phare', pos(.5)), n = k < 1 ? 2 : 3;
        var B = [max]; while (B.length < n) { var d = Math.round((1.5 + Math.random() * (max - 1.5)) / pas) * pas; if (d >= 1.5 && d < max && B.indexOf(d) < 0) B.push(d); else if (Math.random() < .02) return null; }
        var req = max + (k < 1 ? 1 : pick([.5, .5, 1])), sec = req + .5; if (req > 5.3) return null;
        var A = [], S = [];
        var place = function (d, type) { for (var i = 0; i < 60; i++) { var a = Math.random() * 6.2832, p = { type: type, d: d, x: c.x + d * Math.cos(a), y: c.y + d * Math.sin(a) }; if (Math.abs(p.x) < 5.4 && p.y < 5.5 && p.y > -5.3 && S.every(function (s) { return dist(s, p) > 1.9; }) && !(p.y < c.y && Math.abs(p.x - c.x) < 1.1 && p.y > c.y - 3.2)) { S.push(p); return true; } } return false; };
        if (!place(req, 'requin')) return null;
        for (var i = 0; i < B.length; i++) if (!place(B[i], 'barque')) return null;
        B = melange(B);
        return { type: 'phare', objets: [c], c: 'phare', cibles: S, barques: B, requin: req, min: max, sec: sec,
          texte: 'Éclaire les barques à <b>' + B.slice(0, -1).map(m).join('</b>, <b>') + '</b> et <b>' + m(B[B.length - 1]) + '</b>. Pas le requin, à <b>' + m(req) + '</b> !' };
      });
    },
    juger: function (q, t) {
      if (t.centre !== 'phare') return { ok: false, faute: 'centre' };
      if (t.r < q.min - .01) return { ok: false, faute: 'noir' };
      if (proche(t.r, q.requin)) return { ok: false, faute: 'bord' };
      if (t.r > q.requin) return { ok: false, faute: 'requin' };
      return { ok: true };
    }
  };

  /* ---------- Le récif : deux distances, deux cercles ---------- */
  function croisements(a, r, b, s) {
    var d = dist(a, b); if (d > r + s || d < Math.abs(r - s) || d < .001) return [];
    var u = (r * r - s * s + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r * r - u * u)), ex = (b.x - a.x) / d, ey = (b.y - a.y) / d;
    return [{ x: a.x + u * ex - h * ey, y: a.y + u * ey + h * ex }, { x: a.x + u * ex + h * ey, y: a.y + u * ey - h * ex }];
  }
  T.recif = {
    gen: function (k) {
      return tirer(function () {
        var a = objet('rocher', pos(3)), b = objet('bouee', pos(3)), r = k < 1 ? ri(2, 4) : ri(4, 9) / 2, s = k < 1 ? ri(2, 4) : ri(4, 9) / 2;
        if (!tient(a, r) || !tient(b, s) || dist(a, b) < 2.6 || r === s) return null;
        var X = croisements(a, r, b, s); if (X.length < 2 || dist(X[0], X[1]) < 1.8) return null;
        if (X.some(function (p) { return Math.abs(p.x) > 5.3 || Math.abs(p.y) > 5.2 || dist(p, a) < 1.4 || dist(p, b) < 1.4; })) return null;
        return { type: 'recif', objets: [a, b], cercles: [{ c: 'rocher', r: r }, { c: 'bouee', r: s }], croix: X, texte: 'Le navire est à <b>' + m(r) + ' du rocher</b> et à <b>' + m(s) + ' de la bouée</b>.' };
      });
    },
    jugerCercle: function (q, t) {
      var c = q.cercles.find(function (x) { return x.c === t.centre; }), autre = q.cercles.find(function (x) { return x.c !== t.centre; });
      if (!c) return { ok: false, faute: 'centre' };
      if (proche(c.r, t.r)) return { ok: true };
      return { ok: false, faute: proche(autre.r, t.r) ? 'echange' : 'rayon', r: c.r, c: c.c };
    },
    juger: function (q, p) {
      var i = q.croix.findIndex(function (x) { return dist(x, p) < .75; });
      return i >= 0 ? { ok: true, i: i } : { ok: false, d: q.objets.map(function (o) { return dist(o, p); }) };
    }
  };

  /* ---------- Le camp : moins de… et plus de… ---------- */
  var respecte = function (q, p) { return q.conds.map(function (c) { var o = q.objets.find(function (x) { return x.id === c.c; }), d = dist(o, p); return c.t === '<' ? d < c.r + .06 : d > c.r - .06; }); };
  function marge(q, p) { var g = 9; q.conds.forEach(function (c) { var o = q.objets.find(function (x) { return x.id === c.c; }), d = dist(o, p); g = Math.min(g, c.t === '<' ? c.r - d : d - c.r); }); q.objets.forEach(function (o) { g = Math.min(g, dist(o, p) - .75); }); return g; }
  T.camp = {
    gen: function (k) {
      return tirer(function () {
        var forme = k === 0 ? 0 : k === 1 ? 1 : k === 2 ? 2 : ri(0, 2), L = [objet('feu', pos(3)), objet('garde', pos(3.6))], C;
        if (forme) L.push(objet('coffre', pos(3.6)));
        for (var i = 0; i < L.length; i++) for (var j = 0; j < i; j++) if (dist(L[i], L[j]) < 2.6) return null;
        var r = function () { return k < 2 ? ri(2, 4) : ri(4, 9) / 2; };
        C = [{ c: 'feu', t: '<', r: r() }, { c: 'garde', t: '>', r: r() }];
        if (forme === 1) C = [{ c: 'coffre', t: '<', r: r() }, { c: 'garde', t: '>', r: r() }];
        if (forme === 2) C = [{ c: 'feu', t: '<', r: r() }, { c: 'coffre', t: '<', r: r() }, { c: 'garde', t: '>', r: r() }];
        var q = { type: 'camp', objets: L, conds: C };
        // la cachette existe, elle est assez large, et chaque indice sert
        var n = 0, tout = 0, best = null, seul = C.map(function () { return 0; });
        for (var x = -5.4; x <= 5.41; x += .3) for (var y = -5.1; y <= 5.11; y += .3) {
          var p = { x: x, y: y }, v = respecte(q, p); tout++;
          if (v.every(Boolean)) { n++; var g = marge(q, p); if (!best || g > best.g) best = { x: x, y: y, g: g }; }
          v.forEach(function (b, i) { if (!b && v.every(function (w, j) { return j === i || w; })) seul[i]++; });
        }
        if (!best || best.g < .55 || n / tout > .24 || seul.some(function (s) { return s < 12; })) return null;
        q.sol = best;
        q.depart = tirer(function () { var p = pos(5); return p.y > -4 && !respecte(q, p).every(Boolean) && L.every(function (o) { return dist(o, p) > 1.7; }) ? p : null; });
        q.texte = 'Cache Pinceau ' + C.map(function (c) { var o = L.find(function (x) { return x.id === c.c; }); return 'à <b>' + (c.t === '<' ? 'moins' : 'plus') + ' de ' + m(c.r) + ' ' + o.du + '</b>'; }).reduce(function (t, x, i) { return t + (i === C.length - 1 ? ' et ' : ', ') + x; }) + '.';
        return q;
      });
    },
    juger: function (q, p) {
      var v = respecte(q, p), i = v.indexOf(false); if (i < 0) return { ok: true };
      // le garde passe en premier : c'est lui qui se réveille
      var g = q.conds.findIndex(function (c, j) { return c.t === '>' && !v[j]; }); if (g >= 0) i = g;
      var c = q.conds[i], o = q.objets.find(function (x) { return x.id === c.c; });
      return { ok: false, cond: c, d: dist(o, p), du: o.du };
    }
  };

  /* ---------- La porte ronde : la rosace, en gardant le même écart ---------- */
  T.porte = { r: 3, gen: function () { return { type: 'porte', objets: [{ id: 'O', type: 'O', x: 0, y: 0, du: 'du centre', le: 'le centre' }], r: T.porte.r, texte: 'Trace un cercle de <b>' + m(T.porte.r) + ' de rayon</b>.' }; } };

  var D = { Z: Z, T: T, NOMS: NOMS, m: m, dist: dist, croisements: croisements, pick: pick, ri: ri, melange: melange, proche: proche };
  if (typeof module !== 'undefined' && module.exports) module.exports = D; else racine.DEFIS = D;
})(this);
