/* ═══════════════════════════════════════════════════════════════
   dessin-fiches.js — Mathenlarge
   L'outil de figures de « Mes fiches » (editeur-fiches.html).

   MelDessin.svg(d, echelle)   → élément <svg> prêt à poser sur la feuille
   MelDessin.valider(d)        → dessin sûr (données relues de la mémoire), ou null
   MelDessin.ouvrir(d, suite)  → ouvre l'outil ; suite(dessin) si l'élève valide

   Un dessin est une petite liste, pas une image : il reste modifiable et léger.
     { q, p: [[x, y, nom, k]], o: [{ t, a, c, d, n, m, e }] }
       q  1 = quadrillage imprimé
       p  points, en carreaux (y vers le haut) ; k : 0 point, 1 texte posé, 2 point sans marque
       o  objets, accrochés aux points a = [rangs] : déplacer un point déforme la figure
          t  sg segment · dr droite · dd demi-droite · ve flèche · ce cercle (centre, point)
             an angle (côté, sommet, côté) · rp repère · gr droite graduée · pa parabole (sommet, point)
          c couleur · d pointillés · n longueur, mesure ou nom · m codage (1 à 3 traits) · e étendue des axes
   Un carreau mesure 5 mm sur le papier.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg', MM = 5;
  var COULEURS = window.MelLecon.COULEURS;
  var NB_POINTS = { sg: 2, dr: 2, dd: 2, ve: 2, ce: 2, an: 3, rp: 1, gr: 1, pa: 2 };
  var POLICE = "'DM Sans',system-ui,sans-serif";

  function s(nom, att, parent) {
    var e = document.createElementNS(NS, nom);
    for (var k in att) e.setAttribute(k, att[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function el(nom, classe, texte) { var e = document.createElement(nom); if (classe) e.className = classe; if (texte != null) e.textContent = texte; return e; }
  function r2(x) { return Math.round(x * 100) / 100; }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  function vers(a, b, d) { var l = dist(a, b) || 1; return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; }
  function copie(d) { return JSON.parse(JSON.stringify(d)); }

  function valider(d) {
    if (!d || !Array.isArray(d.p) || !Array.isArray(d.o)) return null;
    var nb = function (x, max) { x = +x; return isFinite(x) ? Math.max(-max, Math.min(max, r2(x))) : 0; };
    var p = d.p.slice(0, 120).map(function (q) { q = Array.isArray(q) ? q : []; return [nb(q[0], 40), nb(q[1], 40), String(q[2] == null ? '' : q[2]).slice(0, 40), [0, 1, 2].indexOf(q[3]) < 0 ? 0 : q[3]]; });
    var o = d.o.slice(0, 200).filter(function (x) {
      return x && NB_POINTS[x.t] && Array.isArray(x.a) && x.a.length === NB_POINTS[x.t] && x.a.every(function (i) { return Number.isInteger(i) && i >= 0 && i < p.length; });
    }).map(function (x) {
      var y = { t: x.t, a: x.a.slice() };
      if (COULEURS[x.c] && x.c !== 'encre') y.c = x.c;
      if (x.d) y.d = 1;
      if (x.n) y.n = String(x.n).slice(0, 24);
      if ([1, 2, 3].indexOf(x.m) >= 0) y.m = x.m;
      if (x.t === 'rp' || x.t === 'gr') y.e = [0, 1, 2, 3].map(function (i) { return Math.max(1, Math.min(20, Math.round(+(x.e || [])[i]) || 4)); });
      return y;
    });
    return { q: d.q ? 1 : 0, p: p, o: o };
  }

  /* ═════ Géométrie ═════ */
  function angle(a, b) { return Math.atan2(b[1] - a[1], b[0] - a[0]); }
  // Ligne brisée qui suit un objet : sert à la fois à le tracer et à le retrouver sous le doigt
  function trait(o, P) {
    var A = P[o.a[0]], B = P[o.a[1]], C = P[o.a[2]], out = [], i;
    switch (o.t) {
      case 'sg': case 've': return [[A, B]];
      case 'dr': return [[vers(A, B, -1.4), vers(B, A, -1.4)]];
      case 'dd': return [[A, vers(B, A, -1.4)]];
      case 'ce': var R = dist(A, B); for (i = 0; i <= 60; i++) out.push([A[0] + R * Math.cos(i * Math.PI / 30), A[1] + R * Math.sin(i * Math.PI / 30)]); return [out];
      case 'an':
        var u = angle(B, A), v = angle(B, C), e = v - u;
        while (e > Math.PI) e -= 2 * Math.PI; while (e < -Math.PI) e += 2 * Math.PI;
        if (Math.abs(Math.abs(e) - Math.PI / 2) < 0.012) {
          var c = 0.6, p1 = [B[0] + c * Math.cos(u), B[1] + c * Math.sin(u)], p2 = [B[0] + c * Math.cos(v), B[1] + c * Math.sin(v)];
          return [[p1, [p1[0] + p2[0] - B[0], p1[1] + p2[1] - B[1]], p2]];
        }
        for (i = 0; i <= 20; i++) out.push([B[0] + Math.cos(u + e * i / 20), B[1] + Math.sin(u + e * i / 20)]);
        return [out];
      case 'rp': return [[[A[0] - o.e[0], A[1]], [A[0] + o.e[1], A[1]]], [[A[0], A[1] - o.e[2]], [A[0], A[1] + o.e[3]]]];
      case 'gr': return [[[A[0] - o.e[0], A[1]], [A[0] + o.e[1], A[1]]]];
      case 'pa':
        var l = B[0] - A[0], k = l ? (B[1] - A[1]) / (l * l) : 0, w = Math.max(0.5, Math.abs(l)) * 1.25;
        for (i = -24; i <= 24; i++) { var x = w * i / 24; out.push([A[0] + x, A[1] + k * x * x]); }
        return [out];
    }
    return [];
  }
  function milieu(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
  function centre(d) {
    var p = d.p.filter(function (q) { return q[3] !== 1; }); if (!p.length) return [0, 0];
    return [p.reduce(function (t, q) { return t + q[0]; }, 0) / p.length, p.reduce(function (t, q) { return t + q[1]; }, 0) / p.length];
  }

  // Où écrire le nom d'un point : dans le plus grand angle laissé libre par les traits qui y passent
  function coteLibre(d, p) {
    var dirs = [];
    d.o.forEach(function (o) {
      if (o.t === 'an') return;
      trait(o, d.p).forEach(function (t) {
        for (var k = 1; k < t.length; k++) {
          var a = t[k - 1], b = t[k], l = dist(a, b), da = dist(a, p), db = dist(p, b);
          if (!l || da + db - l > 0.01) continue;
          if (da > 0.1) dirs.push(angle(p, a)); if (db > 0.1) dirs.push(angle(p, b));
        }
      });
    });
    if (!dirs.length) return { t: Math.PI / 3, large: true };
    dirs.sort(function (a, b) { return a - b; });
    var best = 0, ou = 0;
    dirs.forEach(function (a, i) { var e = (i + 1 < dirs.length ? dirs[i + 1] : dirs[0] + 2 * Math.PI) - a; if (e > best + 0.02) { best = e; ou = a + e / 2; } });
    return { t: ou, large: best > 2.4 };
  }

  /* ═════ Tracé ═════ */
  // Dessine dans le groupe g et renvoie les limites du dessin [xmin, ymin, xmax, ymax] (y vers le bas)
  function tracer(d, g, choix) {
    var P = d.p, bords = [Infinity, Infinity, -Infinity, -Infinity], C = centre(d);
    function borne(x, y, m) { bords[0] = Math.min(bords[0], x - m); bords[1] = Math.min(bords[1], y - m); bords[2] = Math.max(bords[2], x + m); bords[3] = Math.max(bords[3], y + m); }
    function ligne(pts, o, plus) {
      pts.forEach(function (p) { borne(p[0], -p[1], 0.15); });
      var att = { d: 'M' + pts.map(function (p) { return r2(p[0]) + ' ' + r2(-p[1]); }).join('L'), fill: 'none', stroke: COULEURS[o.c] || COULEURS.encre, 'stroke-width': 0.09, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      if (o.d) att['stroke-dasharray'] = '.32 .26';
      for (var k in plus) att[k] = plus[k];
      return s('path', att, g);
    }
    function pointe(a, b, o) {
      var t = angle(a, b), l = 0.45;
      ligne([[b[0] - l * Math.cos(t - 0.42), b[1] - l * Math.sin(t - 0.42)], b, [b[0] - l * Math.cos(t + 0.42), b[1] - l * Math.sin(t + 0.42)]], { c: o.c });
    }
    function ecrire(t, x, y, o) {
      o = o || {}; var taille = o.taille || 0.78;
      var e = s('text', { x: r2(x), y: r2(-y), 'font-size': taille, 'font-family': POLICE, 'font-weight': o.gras || 500, fill: COULEURS[o.c] || COULEURS.encre, 'text-anchor': o.ancre || 'middle', 'dominant-baseline': 'central' }, g);
      e.textContent = t;
      var l = t.length * taille * 0.56, g0 = o.ancre === 'start' ? x : x - l / 2;
      borne(g0, -y, taille * 0.6); borne(g0 + l, -y, taille * 0.6);
    }

    if (choix) d.o.forEach(function (o, i) { if (choix.k === 'o' && choix.i === i) trait(o, P).forEach(function (t) { ligne(t, {}, { stroke: '#c9b8f0', 'stroke-width': 0.4 }); }); });
    d.o.forEach(function (o) {
      var A = P[o.a[0]], B = P[o.a[1]], T = trait(o, P), i;
      T.forEach(function (t) { ligne(t, o); });
      if (o.t === 've') pointe(A, B, o);
      if (o.t === 'rp') { pointe(T[0][0], T[0][1], o); pointe(T[1][0], T[1][1], o); }
      if (o.t === 'gr') pointe(T[0][0], T[0][1], o);
      if (o.t === 'rp' || o.t === 'gr') {
        for (i = 1 - o.e[0]; i < o.e[1]; i++) {
          if (i || o.t === 'gr') ligne([[A[0] + i, A[1] - 0.13], [A[0] + i, A[1] + 0.13]], { c: o.c });
          if (i || o.t === 'gr') ecrire(String(i).replace('-', '−'), A[0] + i - (i < 0 ? 0.08 : 0), A[1] - 0.52, { taille: 0.48, c: o.c });
        }
        if (o.t === 'rp') {
          for (i = 1 - o.e[2]; i < o.e[3]; i++) if (i) { ligne([[A[0] - 0.13, A[1] + i], [A[0] + 0.13, A[1] + i]], { c: o.c }); ecrire(String(i).replace('-', '−'), A[0] - 0.45, A[1] + i, { taille: 0.48, c: o.c }); }
          ecrire('0', A[0] - 0.4, A[1] - 0.5, { taille: 0.48, c: o.c });
        }
      }
      if (o.t === 'an' && o.n) {
        var u = angle(B, A), e = angle(B, P[o.a[2]]) - u; while (e > Math.PI) e -= 2 * Math.PI; while (e < -Math.PI) e += 2 * Math.PI;
        ecrire(o.n, B[0] + 1.75 * Math.cos(u + e / 2), B[1] + 1.6 * Math.sin(u + e / 2), { taille: 0.68, c: o.c });
      }
      if (/^(sg|dr|dd|ve)$/.test(o.t)) {
        var M = milieu(A, B), t = angle(A, B), nx = -Math.sin(t), ny = Math.cos(t);
        for (i = 0; i < (o.m || 0); i++) {
          var x = M[0] + (i - (o.m - 1) / 2) * 0.24 * Math.cos(t), y = M[1] + (i - (o.m - 1) / 2) * 0.24 * Math.sin(t), h = t + 1.15;
          ligne([[x - 0.3 * Math.cos(h), y - 0.3 * Math.sin(h)], [x + 0.3 * Math.cos(h), y + 0.3 * Math.sin(h)]], { c: o.c });
        }
        if (o.n) {        // à l'extérieur de la figure ; plus loin si le trait est vertical (le texte est large)
          var cote = (M[0] - C[0]) * nx + (M[1] - C[1]) * ny < -0.01 ? -1 : 1, K = o.t === 'dr' || o.t === 'dd' ? vers(B, A, -0.9) : M;
          var loin = 0.65 + Math.abs(nx) * o.n.length * 0.2;
          ecrire(o.n, K[0] + cote * nx * loin, K[1] + cote * ny * loin, { taille: 0.7, c: o.c });
        }
      }
    });
    P.forEach(function (p, i) {
      borne(p[0], -p[1], 0.2);
      if (p[3] === 1) return ecrire(p[2] || (choix ? '…' : ''), p[0], p[1]);
      var sommet = d.o.some(function (o) { return (o.t === 'sg' || o.t === 've') && o.a.indexOf(i) >= 0; });
      if (!sommet && !p[3]) { ligne([[p[0] - 0.17, p[1] - 0.17], [p[0] + 0.17, p[1] + 0.17]], {}); ligne([[p[0] - 0.17, p[1] + 0.17], [p[0] + 0.17, p[1] - 0.17]], {}); }
      if (!p[2]) return;
      var c = coteLibre(d, p), loin = c.large ? 0.72 : 0.95;
      ecrire(p[2], p[0] + Math.cos(c.t) * (loin + (p[2].length - 1) * 0.14), p[1] + Math.sin(c.t) * loin, { gras: 600 });
    });
    return bords[0] === Infinity ? [-1, -1, 1, 1] : bords;
  }
  function quadrillage(g, b) {
    var t = '', x, y;
    for (x = Math.ceil(b[0]); x <= b[2]; x++) t += 'M' + x + ' ' + r2(b[1]) + 'V' + r2(b[3]);
    for (y = Math.ceil(b[1]); y <= b[3]; y++) t += 'M' + r2(b[0]) + ' ' + y + 'H' + r2(b[2]);
    var q = s('path', { d: t, stroke: '#c5d3e6', 'stroke-width': 0.04, fill: 'none' }); g.insertBefore(q, g.firstChild);
  }
  function svg(d, echelle) {
    var e = s('svg', { role: 'img', 'aria-label': 'Figure' + (d.p.some(function (p) { return p[2]; }) ? ' : ' + d.p.map(function (p) { return p[2]; }).filter(Boolean).join(', ') : '') }), g = s('g', {}, e);
    var b = tracer(d, g).map(function (x, i) { return x + (i < 2 ? -0.15 : 0.15); });
    if (d.q) { b = [Math.floor(b[0]), Math.floor(b[1]), Math.ceil(b[2]), Math.ceil(b[3])]; quadrillage(g, b); b = [b[0] - 0.05, b[1] - 0.05, b[2] + 0.05, b[3] + 0.05]; }
    var l = b[2] - b[0], h = b[3] - b[1];
    e.setAttribute('viewBox', [b[0], b[1], l, h].map(r2).join(' '));
    e.style.aspectRatio = r2(l) + '/' + r2(h);
    e.style.width = r2(l * MM * (echelle || 1)) + 'mm';
    return e;
  }

  /* ═════ Figures toutes prêtes ═════ */
  function seg(a, b, o) { return Object.assign({ t: 'sg', a: [a, b] }, o); }
  function tour(n) { var r = []; for (var i = 0; i < n; i++) r.push(seg(i, (i + 1) % n)); return r; }
  var MODELES = [
    ['Triangle', { p: [[-4, -2.5, 'A', 0], [4, -2.5, 'B', 0], [1.5, 3, 'C', 0]], o: tour(3) }],
    ['Triangle rectangle', { p: [[-3.5, -2.5, 'A', 0], [3.5, -2.5, 'B', 0], [-3.5, 2.5, 'C', 0]], o: tour(3).concat({ t: 'an', a: [1, 0, 2] }) }],
    ['Triangle isocèle', { p: [[0, 3, 'A', 0], [-2.5, -3, 'B', 0], [2.5, -3, 'C', 0]], o: [seg(0, 1, { m: 1 }), seg(1, 2), seg(2, 0, { m: 1 })] }],
    ['Rectangle', { p: [[-4, -2.5, 'A', 0], [4, -2.5, 'B', 0], [4, 2.5, 'C', 0], [-4, 2.5, 'D', 0]], o: tour(4).concat({ t: 'an', a: [1, 0, 3] }, { t: 'an', a: [0, 1, 2] }, { t: 'an', a: [1, 2, 3] }) }],
    ['Parallélogramme', { p: [[-5, -2, 'A', 0], [2.5, -2, 'B', 0], [5, 2, 'C', 0], [-2.5, 2, 'D', 0]], o: [seg(0, 1, { m: 1 }), seg(1, 2, { m: 2 }), seg(2, 3, { m: 1 }), seg(3, 0, { m: 2 })] }],
    ['Thalès', { p: [[0, 3.5, 'A', 0], [-4, -3, 'B', 0], [5, -3, 'C', 0], [-2, 0.25, 'M', 0], [2.5, 0.25, 'N', 0]], o: [seg(0, 1), seg(0, 2), seg(1, 2, { c: 'rouge' }), seg(3, 4, { c: 'rouge' })] }],
    ['Thalès papillon', { p: [[0, 0.5, 'A', 0], [-5, -3, 'B', 0], [5, -3, 'C', 0], [3, 2.6, 'M', 0], [-3, 2.6, 'N', 0]], o: [seg(1, 3), seg(2, 4), seg(1, 2, { c: 'rouge' }), seg(3, 4, { c: 'rouge' })] }],
    ['Cercle', { p: [[0, 0, 'O', 0], [3, 0, 'A', 0]], o: [{ t: 'ce', a: [0, 1] }, seg(0, 1)] }],
    ['Médiatrice', { p: [[-3.5, 0, 'A', 0], [3.5, 0, 'B', 0], [0, 0, '', 2], [0, 2.5, '', 2], [0, -2.5, '', 2]], o: [seg(0, 2, { m: 2 }), seg(2, 1, { m: 2 }), { t: 'dr', a: [4, 3], n: '(d)', c: 'rouge' }, { t: 'an', a: [1, 2, 3], c: 'rouge' }] }],
    ['Parallèles et sécante', { p: [[-4.5, 1.5, '', 2], [4.5, 1.5, '', 2], [-4.5, -1.5, '', 2], [4.5, -1.5, '', 2], [1, 1.5, '', 2], [-1, -1.5, '', 2]], o: [{ t: 'dr', a: [0, 1], c: 'bleu' }, { t: 'dr', a: [2, 3], c: 'bleu' }, { t: 'dr', a: [5, 4] }, { t: 'an', a: [0, 4, 5], c: 'rouge' }, { t: 'an', a: [3, 5, 4], c: 'rouge' }] }],
    ['Pavé droit', { p: [[-4, -2.5, '', 2], [2, -2.5, '', 2], [2, 1, '', 2], [-4, 1, '', 2], [-2, -1, '', 2], [4, -1, '', 2], [4, 2.5, '', 2], [-2, 2.5, '', 2]],
      o: tour(4).concat(seg(1, 5), seg(5, 6), seg(6, 7), seg(7, 3), seg(2, 6), seg(0, 4, { d: 1 }), seg(4, 5, { d: 1 }), seg(4, 7, { d: 1 })) }],
    ['Droite graduée', { p: [[0, 0, '', 2]], o: [{ t: 'gr', a: [0], e: [5, 6, 1, 1] }] }],
    ['Repère', { q: 1, p: [[0, 0, '', 2]], o: [{ t: 'rp', a: [0], e: [5, 6, 4, 5] }] }],
    ['Droite dans un repère', { q: 1, p: [[0, 0, '', 2], [-2, -3, '', 2], [2, 3, '', 2]], o: [{ t: 'rp', a: [0], e: [5, 6, 4, 5] }, { t: 'dr', a: [1, 2], c: 'rouge', n: '(d)' }] }],
    ['Parabole', { q: 1, p: [[0, 0, '', 2], [1, -3, '', 0], [3, 1, '', 2]], o: [{ t: 'rp', a: [0], e: [5, 6, 4, 5] }, { t: 'pa', a: [1, 2], c: 'bleu' }] }]
  ];

  /* ═════ L'outil ═════ */
  var OUTILS = [
    ['main', 'Déplacer', 'M12 3v18M3 12h18M12 3 9.5 5.5M12 3l2.5 2.5M12 21l-2.5-2.5M12 21l2.5-2.5M3 12l2.5-2.5M3 12l2.5 2.5M21 12l-2.5-2.5M21 12l-2.5 2.5', 'Fais glisser un point pour déformer la figure. Touche un trait ou un point pour le régler.'],
    ['point', 'Point', 'M8 8l8 8M16 8l-8 8', 'Touche l\'endroit où tu veux un point.'],
    ['sg', 'Segment', 'M5 18 19 6M3.5 16.5l3 3M17.5 4.5l3 3', 'Touche les deux extrémités du segment.'],
    ['dr', 'Droite', 'M2 20 22 4M8 13.3l2 3.4M14.5 8.2l2 3.4', 'Touche deux points de la droite.'],
    ['dd', 'Demi-droite', 'M5 18 22 5M3.5 16.5l3 3', 'Touche l\'origine, puis un autre point.'],
    ['ce', 'Cercle', 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 1 0 0-17M11 12h2M12 11v2', 'Touche le centre, puis un point du cercle.'],
    ['po', 'Polygone', 'M12 3 21 10l-4 10H6L3 9z', 'Touche les sommets un par un, puis touche le premier pour fermer.'],
    ['an', 'Angle', 'M20 19H4L15 5M11 19a7 7 0 0 0-2.7-5.5', 'Touche le sommet de l\'angle. Un angle droit reçoit son petit carré tout seul.'],
    ['ve', 'Flèche', 'M4 19 19 5M11 5h8v8', 'Touche le départ, puis l\'arrivée.'],
    ['tx', 'Texte', 'M5 6h14M12 6v13', 'Touche l\'endroit où tu veux écrire.']
  ];
  var ui = null, D, avant, outil, choix, attente, vue, suiteOk, viseur, depart;

  function construire() {
    var g = el('dialog', 'dessinateur'); g.setAttribute('aria-label', 'Dessiner une figure');
    g.innerHTML =
      '<div class="des-tete"><h2>Dessiner une figure</h2><button type="button" data-des="annuler">Annuler</button><button type="button" class="plein" data-des="ok">Mettre dans la fiche</button></div>' +
      '<div class="des-corps"><details class="des-modeles" open><summary>Figures toutes prêtes</summary><div></div></details>' +
      '<div class="des-plan"><div class="des-outils" role="toolbar" aria-label="Outils de dessin"></div>' +
      '<svg class="des-toile" xmlns="' + NS + '" tabindex="0" role="application" aria-label="Zone de dessin"></svg>' +
      '<div class="des-bas"><div class="des-options"></div>' +
      '<div class="des-fin"><label><input type="checkbox"> Garder le quadrillage</label><button type="button" data-des="defaire">↶ Défaire</button><button type="button" data-des="vider">Tout effacer</button></div></div></div></div>';
    document.body.appendChild(g);
    ui = { g: g, toile: g.querySelector('.des-toile'), options: g.querySelector('.des-options'), quad: g.querySelector('input'), modeles: g.querySelector('.des-modeles') };
    OUTILS.forEach(function (o) {
      var b = el('button'); b.type = 'button'; b.dataset.outil = o[0];
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + o[2] + '"/></svg><span>' + o[1] + '</span>';
      b.onclick = function () { prendre(o[0]); }; g.querySelector('.des-outils').appendChild(b);
    });
    MODELES.forEach(function (m) {
      var b = el('button'); b.type = 'button'; b.appendChild(svg(valider(m[1]))); b.appendChild(el('span', '', m[0]));
      b.firstChild.setAttribute('aria-hidden', 'true'); b.firstChild.style.width = '';
      b.onclick = function () { poser(m[1]); }; ui.modeles.lastChild.appendChild(b);
    });
    g.querySelector('[data-des=annuler]').onclick = function () { g.close(); };
    g.querySelector('[data-des=ok]').onclick = function () { terminerSaisie(); var d = valider(D); g.close(); if (d.p.length) suiteOk(d); };
    g.querySelector('[data-des=defaire]').onclick = defaire;
    g.querySelector('[data-des=vider]').onclick = function () { D.p = []; D.o = []; choix = null; attente = []; garder(); peindre(); options(); };
    ui.quad.onchange = function () { D.q = ui.quad.checked ? 1 : 0; garder(); };
    g.addEventListener('cancel', function (e) {     // Échap : abandonne le tracé en cours, sans perdre le dessin
      if (attente.length || choix) { e.preventDefault(); abandonner(); choix = null; peindre(); options(); }
      else if (avant.length > 1) e.preventDefault();
    });
    ui.toile.addEventListener('pointerdown', appui);
    ui.toile.addEventListener('pointermove', function (e) { if (attente.length && !depart) { viseur = accroche(lieu(e), e); peindre(); } });
    ui.toile.addEventListener('keydown', function (e) {
      if ((e.key === 'Delete' || e.key === 'Backspace') && choix) { e.preventDefault(); effacer(); }
      var f = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, 0.5], ArrowDown: [0, -0.5] }[e.key];
      if (f && choix) { e.preventDefault(); (choix.k === 'p' ? [choix.i] : D.o[choix.i].a).forEach(function (i) { D.p[i][0] += f[0]; D.p[i][1] += f[1]; }); garder(); peindre(); }
    });
    g.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && e.target.tagName !== 'INPUT') { e.preventDefault(); defaire(); } });
    new ResizeObserver(function () { if (g.open && D) { cadrer(); peindre(); } }).observe(ui.toile);     // la place change avec les réglages affichés
  }

  function ouvrir(d, suite) {
    if (!ui) construire();
    D = d ? copie(d) : { q: 0, p: [], o: [] }; suiteOk = suite; choix = null; attente = []; viseur = null; avant = [JSON.stringify(D)];
    ui.quad.checked = !!D.q; ui.g.showModal();
    ui.modeles.open = !d || innerWidth > 760;
    cadrer(); prendre('main'); ui.toile.focus({ preventScroll: true });
  }
  function garder() { var j = JSON.stringify(D); if (j !== avant[avant.length - 1]) avant.push(j); boutons(); }
  function defaire() {
    if (attente.length) { abandonner(); peindre(); return; }
    if (avant.length < 2) return;
    avant.pop(); D = JSON.parse(avant[avant.length - 1]); choix = null; ui.quad.checked = !!D.q; peindre(); options(); boutons();
  }
  function boutons() { ui.g.querySelector('[data-des=defaire]').disabled = avant.length < 2; ui.g.querySelector('[data-des=ok]').disabled = !D.p.length; }
  function prendre(o) {
    abandonner(); outil = o; if (o !== 'main') choix = null;
    ui.g.querySelectorAll('[data-outil]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.outil === o); });
    ui.toile.style.cursor = o === 'main' ? 'default' : 'crosshair';
    peindre(); options(); boutons();
  }

  // La toile montre au moins 26 × 16 carreaux (moins sur téléphone, pour garder des carreaux assez grands)
  function cadrer() {
    var l = ui.toile.clientWidth || 300, h = ui.toile.clientHeight || 300, u = Math.max(19, Math.min(l / 26, h / 16));
    D.p.forEach(function (p) { u = Math.min(u, l / 2 / (Math.abs(p[0]) + 1.5), h / 2 / (Math.abs(p[1]) + 1.5)); });
    vue = { u: u, l: l / u, h: h / u };
  }
  function peindre() {
    if (!vue) return;
    var t = ui.toile, L = vue.l / 2, H = vue.h / 2, bleu = '#7c5cbf';
    t.textContent = ''; t.setAttribute('viewBox', [-L, -H, vue.l, vue.h].map(r2).join(' '));
    var g = s('g', {}, t); tracer(D, g, choix || {}); quadrillage(g, [-L, -H, L, H]);
    D.p.forEach(function (p, i) {
      var vif = choix && choix.k === 'p' && choix.i === i || attente.indexOf(i) >= 0;
      if (p[3] === 1 && !vif) return;
      s('circle', { cx: p[0], cy: -p[1], r: 6 / vue.u, fill: vif ? bleu : '#fff', 'fill-opacity': vif ? 1 : 0.75, stroke: bleu, 'stroke-width': 1.5 / vue.u }, t);
    });
    if (attente.length && viseur && outil !== 'an') {
      var a = D.p[attente[attente.length - 1]], b = [viseur[0], viseur[1]], o = { t: outil === 'po' ? 'sg' : outil, a: [0, 1] };
      if (NB_POINTS[o.t] === 2) trait(o, [a, b]).forEach(function (q) { s('path', { d: 'M' + q.map(function (p) { return r2(p[0]) + ' ' + r2(-p[1]); }).join('L'), fill: 'none', stroke: bleu, 'stroke-width': 0.08, 'stroke-dasharray': '.25 .2' }, t); });
      s('circle', { cx: b[0], cy: -b[1], r: 5 / vue.u, fill: bleu }, t);
    }
  }

  /* ─── Pointeur ─── */
  function lieu(e) { var r = ui.toile.getBoundingClientRect(); return [(e.clientX - r.left) / vue.u - vue.l / 2, vue.h / 2 - (e.clientY - r.top) / vue.u]; }
  function prise(e) { return (e.pointerType === 'touch' ? 20 : 11) / vue.u; }
  function pointPres(q, m) {
    var best = -1, d = m;
    D.p.forEach(function (p, i) { var k = dist(p, q); if (k < d) { d = k; best = i; } });
    return best;
  }
  function caler(q) { var L = Math.floor(vue.l - 1) / 2, H = Math.floor(vue.h - 1) / 2; return [Math.max(-L, Math.min(L, Math.round(q[0] * 2) / 2)), Math.max(-H, Math.min(H, Math.round(q[1] * 2) / 2))]; }
  // Point existant s'il y en a un tout près, sinon un demi-carreau. Renvoie [x, y, rang ou -1].
  function accroche(q, e) { var i = pointPres(q, prise(e) * 0.8); return i >= 0 ? [D.p[i][0], D.p[i][1], i] : caler(q).concat(-1); }
  function objetPres(q, m) {
    var best = -1, d = m;
    D.o.forEach(function (o, i) {
      trait(o, D.p).forEach(function (t) {
        for (var k = 1; k < t.length; k++) {
          var a = t[k - 1], b = t[k], l = dist(a, b), f = l ? Math.max(0, Math.min(1, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / (l * l))) : 0;
          var r = dist(q, [a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1])]) + (o.t === 'rp' ? m * 0.3 : 0);
          if (r < d) { d = r; best = i; }
        }
      });
    });
    return best;
  }

  function appui(e) {
    if (e.button) return;
    e.preventDefault(); terminerSaisie(); ui.toile.focus({ preventScroll: true });
    var q = lieu(e);
    if (outil === 'main') {
      var i = pointPres(q, prise(e)), o = i < 0 ? objetPres(q, prise(e)) : -1;
      choix = i >= 0 ? { k: 'p', i: i } : o >= 0 ? { k: 'o', i: o } : null;
      peindre(); options();
      if (choix) glisser(e, q, i >= 0 ? [i] : D.o[o].a);
      return;
    }
    if (outil === 'an') return choisirAngle(pointPres(q, prise(e) * 1.4));
    var a = accroche(q, e);
    if (outil === 'tx') { D.p.push([a[0], a[1], '', 1]); choix = { k: 'p', i: D.p.length - 1 }; var k = choix; outilMain(); choix = k; peindre(); options(true); return; }
    var n = poserPoint(a);
    if (outil === 'point') { garder(); peindre(); return; }
    etapeTrace(n);
    // Appuyer sur le premier point et relâcher sur le deuxième marche aussi
    if (attente.length === 1 && outil !== 'po') {
      depart = q; ui.toile.setPointerCapture(e.pointerId);
      var bouge = function (ev) { viseur = accroche(lieu(ev), ev); peindre(); };
      var fin = function (ev) {
        ui.toile.removeEventListener('pointermove', bouge); ui.toile.removeEventListener('pointerup', fin); ui.toile.removeEventListener('pointercancel', fin);
        var z = lieu(ev), loin = dist(z, depart) > 1; depart = null;
        if (ev.type === 'pointerup' && loin && attente.length === 1) etapeTrace(poserPoint(accroche(z, ev)));
      };
      ui.toile.addEventListener('pointermove', bouge); ui.toile.addEventListener('pointerup', fin); ui.toile.addEventListener('pointercancel', fin);
    }
  }
  function glisser(e, q0, rangs) {
    var base = rangs.map(function (i) { return D.p[i].slice(); }), bouge = false;
    ui.toile.setPointerCapture(e.pointerId);
    function va(ev) {
      var q = lieu(ev), dx = q[0] - q0[0], dy = q[1] - q0[1];
      if (!bouge && Math.hypot(dx, dy) * vue.u < 5) return; bouge = true;
      if (rangs.length === 1) { var c = caler([base[0][0] + dx, base[0][1] + dy]); D.p[rangs[0]][0] = c[0]; D.p[rangs[0]][1] = c[1]; }
      else { dx = Math.round(dx * 2) / 2; dy = Math.round(dy * 2) / 2; rangs.forEach(function (i, k) { D.p[i][0] = base[k][0] + dx; D.p[i][1] = base[k][1] + dy; }); }
      peindre();
    }
    function fin() { ui.toile.removeEventListener('pointermove', va); ui.toile.removeEventListener('pointerup', fin); ui.toile.removeEventListener('pointercancel', fin); if (bouge) garder(); }
    ui.toile.addEventListener('pointermove', va); ui.toile.addEventListener('pointerup', fin); ui.toile.addEventListener('pointercancel', fin);
  }
  function outilMain() { prendre('main'); }

  function nomLibre() {
    var pris = D.p.map(function (p) { return p[2]; }), lettres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (var i = 0; i < 26; i++) if (pris.indexOf(lettres[i]) < 0) return lettres[i];
    return '';
  }
  function poserPoint(a) { if (a[2] >= 0) return a[2]; D.p.push([a[0], a[1], nomLibre(), 0]); return D.p.length - 1; }
  function etapeTrace(n) {
    if (outil === 'po') {
      if (attente.length > 2 && n === attente[0]) { D.o.push({ t: 'sg', a: [attente[attente.length - 1], n] }); attente = []; viseur = null; garder(); peindre(); return; }
      if (attente.indexOf(n) >= 0) return;
      if (attente.length) D.o.push({ t: 'sg', a: [attente[attente.length - 1], n] });
      attente.push(n); peindre(); return;
    }
    if (!attente.length) { attente = [n]; viseur = null; peindre(); return; }
    if (n === attente[0] || !dist(D.p[n], D.p[attente[0]])) return;
    D.o.push({ t: outil, a: [attente[0], n] }); attente = []; viseur = null; garder(); peindre();
  }
  function choisirAngle(i) {
    if (i < 0) return options(false, 'Il faut toucher un point déjà posé.');
    if (!attente.length) {
      var voisins = [];
      D.o.forEach(function (o) { if (/^(sg|dr|dd|ve)$/.test(o.t)) { var r = o.a.indexOf(i); if (r >= 0 && voisins.indexOf(o.a[1 - r]) < 0) voisins.push(o.a[1 - r]); } });
      if (voisins.length === 2) return finAngle(voisins[0], i, voisins[1]);
      attente = [i]; peindre(); return options(false, 'Touche maintenant un point sur chaque côté de l\'angle.');
    }
    if (attente.indexOf(i) >= 0) return;
    attente.push(i);
    if (attente.length === 3) finAngle(attente[1], attente[0], attente[2]); else peindre();
  }
  function finAngle(a, b, c) {
    attente = []; D.o.push({ t: 'an', a: [a, b, c] }); garder();
    outilMain(); choix = { k: 'o', i: D.o.length - 1 }; peindre(); options();
  }
  // Tracé laissé en plan : les points posés pour rien s'en vont
  function abandonner() { if (attente && attente.length) { D = JSON.parse(avant[avant.length - 1]); } attente = []; viseur = null; depart = null; }

  function poser(m) {
    var d = valider(m), n = D.p.length, prendreQ = !n;
    abandonner(); n = D.p.length;
    d.p.forEach(function (p) { D.p.push(p.slice()); });
    d.o.forEach(function (o) { o.a = o.a.map(function (i) { return i + n; }); D.o.push(o); });
    if (prendreQ || d.q) { D.q = d.q; ui.quad.checked = !!d.q; }
    choix = null; garder(); cadrer(); outilMain();
    if (innerWidth <= 760) ui.modeles.open = false;
    cadrer(); peindre();
  }
  function effacer() {
    var vises = {};
    if (choix.k === 'o') { D.o.splice(choix.i, 1)[0].a.forEach(function (i) { vises[i] = 1; }); }
    else { D.o = D.o.filter(function (o) { if (o.a.indexOf(choix.i) < 0) return true; o.a.forEach(function (i) { vises[i] = 1; }); return false; }); vises[choix.i] = 2; }
    var neuf = {}, p = [];           // un point qui ne tient plus rien s'en va avec l'objet
    D.p.forEach(function (q, i) { if (vises[i] === 2 || vises[i] && !D.o.some(function (o) { return o.a.indexOf(i) >= 0; })) return; neuf[i] = p.length; p.push(q); });
    D.o.forEach(function (o) { o.a = o.a.map(function (i) { return neuf[i]; }); });
    D.p = p; choix = null; garder(); peindre(); options();
  }

  /* ─── Réglages de ce qui est choisi ─── */
  function terminerSaisie() { var i = ui.options.querySelector('input'); if (i && document.activeElement === i) i.blur(); }
  function options(ecrire, texte) {
    var h = ui.options; h.textContent = '';
    if (!choix) { h.appendChild(el('p', '', texte || OUTILS.find(function (o) { return o[0] === outil; })[3])); return; }
    var x = choix.k === 'p' ? D.p[choix.i] : D.o[choix.i], point = choix.k === 'p';
    function champ(nom, exemple, valeur, max, poserValeur) {
      var l = el('label', '', nom), i = el('input'); i.type = 'text'; i.value = valeur || ''; i.placeholder = exemple; i.maxLength = max; i.autocomplete = 'off'; i.spellcheck = false;
      i.size = Math.min(16, Math.max(6, exemple.length + 2));
      i.oninput = function () { poserValeur(i.value); peindre(); }; i.onblur = garder;
      i.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); i.blur(); ui.toile.focus({ preventScroll: true }); } };
      l.appendChild(i); h.appendChild(l); if (ecrire) i.focus();
    }
    function bouton(t, nom, presse, action) { var b = el('button', '', t); b.type = 'button'; b.setAttribute('aria-label', nom); b.title = nom; if (presse != null) b.setAttribute('aria-pressed', !!presse); b.onclick = function () { action(); garder(); peindre(); options(); }; h.appendChild(b); return b; }
    if (point) { if (x[3] === 1) champ('Texte', 'écris ici', x[2], 40, function (v) { x[2] = v; }); else champ('Nom du point', 'A', x[2], 12, function (v) { x[2] = v; if (v && x[3] === 2) x[3] = 0; }); }
    else {
      if (x.t === 'sg') champ('Longueur', '3 cm', x.n, 24, function (v) { x.n = v; });
      if (/^(dr|dd|ve)$/.test(x.t)) champ('Nom', '(d)', x.n, 24, function (v) { x.n = v; });
      if (x.t === 'an') champ('Mesure', '35°', x.n, 24, function (v) { x.n = v; });
      if (x.t === 'sg') bouton(['Codage', '/', '//', '///'][x.m || 0], 'Codage : mêmes longueurs', !!x.m, function () { x.m = ((x.m || 0) + 1) % 4; });
      if (/^(sg|dr|dd|ve|ce)$/.test(x.t)) bouton('Pointillés', 'Pointillés', x.d, function () { x.d = x.d ? 0 : 1; });
      if (x.e) { bouton('−', 'Axes plus courts', null, function () { x.e = x.e.map(function (v) { return Math.max(2, v - 1); }); }); bouton('+', 'Axes plus longs', null, function () { x.e = x.e.map(function (v) { return Math.min(12, v + 1); }); }); }
      var c = el('span', 'des-couleurs'); h.appendChild(c);
      Object.keys(COULEURS).forEach(function (k) { var b = bouton('', 'Couleur : ' + (k === 'encre' ? 'noir' : k), (x.c || 'encre') === k, function () { x.c = k; }); b.style.setProperty('--c', COULEURS[k]); c.appendChild(b); });
    }
    var sup = el('button', 'des-suppr', 'Supprimer'); sup.type = 'button'; sup.onclick = effacer; h.appendChild(sup);
  }

  window.MelDessin = { svg: svg, valider: valider, ouvrir: ouvrir };
})();
