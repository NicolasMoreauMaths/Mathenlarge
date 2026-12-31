/* ═══════════════════════════════════════════════════════════════
   reviser/guides.js — Mathenlarge, « Ma fiche »
   Lit les exemples de reviser/exemples/<classe>.js et les met en page.
   Une fiche, c'est 3 à 5 exemples que l'élève FAIT, et qui couvrent toute la leçon.

   Écriture d'un fichier d'exemples (une ligne = un paragraphe) :
     # 4eme_ch3_lecon1.html      la leçon
     = Le côté le plus long      le nom de l'exemple (dit l'idée, sans donner la réponse)
     Calcule…                    l'énoncé
     ? À quoi vois-tu que… ?     la question de la « note à moi-même »
     > On a…                     une étape de la correction (les lignes suivantes en font partie)
     ! $AB^2 = …$                facultatif, une seule fois par fiche : la formule à garder

   Dans le texte :
     $formule$   $$formule au milieu$$   **important**   - liste   \R{rouge}   \V{vert}
     |a|b||c|d                              tableau (|| = ligne suivante)
     ~ 2x + 3 = 7 | -3 | 2x = 4             équation avec les flèches (\boxed{+3} = terme entouré)
     @ geo … (et barre, grad, axes, arbre…) figures de cartes-memoire/figures.js
     @grille 10 6 ; …                       quadrillage : T A 1,1 B 4,1 C 2,3 [bleu] (figure nommée),
                                            S 0,0 8,8 [rouge] (droite), L x,y x,y… [bleu] (ligne), V A 1,1 B 5,1 (vecteur),
                                            P O 5,2 (point), N 2,0 du_texte
     @espace 4 3 2 ; A 4 0 0                pavé droit gradué, avec des points
     @signes -∞ 3 +∞ ; g(x) : + 0 -         tableau de signes ou de variations (↗ ↘, ‖ valeur interdite, | rien)
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var tout = {}, ROUGE = '#c0322b', VERT = '#1b7a40', BLEU = '#1a5f9e', ENCRE = '#2b2a33', COUL = { rouge: ROUGE, vert: VERT, bleu: BLEU };

  // Les leçons presque identiques d'une classe à l'autre partagent leurs exemples
  var PAREIL = {
    '5eme_ch4_lecon1.html': '6eme_ch18_lecon1.html', '4eme_ch6_lecon1.html': '6eme_ch18_lecon1.html', '3eme_ch8_lecon1.html': '6eme_ch18_lecon1.html',
    '4eme_ch6_lecon2.html': '5eme_ch7_lecon1.html', '3eme_ch8_lecon2.html': '5eme_ch7_lecon1.html', '4eme_ch19_lecon1.html': '5eme_ch6_lecon1.html',
    '4eme_ch20_lecon1.html': '5eme_ch15_lecon1.html', '3eme_ch14_lecon1.html': '5eme_ch15_lecon1.html',
    '4eme_ch21_lecon1.html': '5eme_ch8_lecon1.html', '3eme_ch17_lecon1.html': '5eme_ch8_lecon1.html',
    '3eme_ch13_lecon2.html': '4eme_ch19_lecon2.html', '3eme_ch8_lecon3.html': '4eme_ch12_lecon1.html'
  };

  /* ---------- Texte ---------- */
  function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function mf(t) {
    t = t.replace(/(\d),(?=\d)/g, '$1{,}').replace(/\\R\{/g, '\\textcolor{' + ROUGE + '}{').replace(/\\V\{/g, '\\textcolor{' + VERT + '}{').replace(/\\frac/g, '\\dfrac').replace(/−/g, '-').replace(/′/g, "'").replace(/…/g, '\\ldots ');
    return '<span class="mf" data-tex="' + esc(t) + '"></span>';
  }
  var UNITES = /(\d) (?=(?:€|%|°C|(?:k?m|cm|dm|mm|nm|µm|kg|g|m?L|cL|h|min|s)(?![\wÀ-ÿ])))/g;      // « 5 cm », « (2 ; 3) » : jamais coupés en fin de ligne
  function ligne(t) {
    t = t.replace(UNITES, '$1\u00a0').replace(/\([−\d][^()a-z$]* ; [^()$]*\)/g, function (c) { return c.replace(/ /g, '\u00a0'); });
    return t.split(/(\$[^$]+\$)/).map(function (m) {
      return m[0] === '$' && m.length > 1 ? mf(m.slice(1, -1)) : esc(m.replace(/ (?=[?!:;»])/g, '\u00a0').replace(/« /g, '«\u00a0')).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\\R\{(.+?)\}/g, '<b style="color:' + ROUGE + '">$1</b>').replace(/\\V\{(.+?)\}/g, '<b style="color:' + VERT + '">$1</b>');
    }).join('').replace(/(<span class="mf"[^>]*><\/span>)([.,)]+)/g, '<span class="colle">$1$2</span>');
  }
  // Équation avec les flèches : à l'extérieur, la même opération des deux côtés
  function fleches(t) {
    var r = t.split(' | ').map(function (x, i) {
      x = x.trim();
      if (i % 2) { x = '{\\small\\textcolor{' + BLEU + '}{' + x + '}}'; return x + '\\Big\\downarrow\\hspace{-9pt} & & & & \\hspace{-9pt}\\Big\\downarrow' + x; }
      var c = x.split(/(=|<|>|\\leq|\\geq)/);
      return '& ' + c[0] + '\\hspace{-5pt} & ' + c[1] + ' & \\hspace{-5pt}' + c.slice(2).join('') + ' &';
    }).join(' \\\\ ');
    return '<p class="centre">' + mf('\\begin{array}{r r c l l} ' + r + ' \\end{array}') + '</p>';
  }
  function tableau(t) {
    var r = t.replace(/^\|/, '').split('||').map(function (l) { return l.split('|'); }), n = Math.max.apply(null, r.map(function (l) { return l.length; }));
    return '<table><tbody>' + r.map(function (l) {
      while (l.length < n) l.push('');
      return '<tr>' + l.map(function (c) { return '<td>' + ligne(c.trim()) + '</td>'; }).join('') + '</tr>';
    }).join('') + '</tbody></table>';
  }

  /* ---------- Figures ---------- */
  function nb(v) { return Math.round(v * 100) / 100; }
  function trait(a, b, c, w, plus) { return '<line x1="' + nb(a[0]) + '" y1="' + nb(a[1]) + '" x2="' + nb(b[0]) + '" y2="' + nb(b[1]) + '" stroke="' + (c || ENCRE) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" ' + (plus || '') + '/>'; }
  function mot(x, y, t, c, g, a) { return '<text x="' + nb(x) + '" y="' + nb(y) + '" font-family="DM Sans, sans-serif" font-size="' + (g || 16) + '" font-weight="600" fill="' + (c || ENCRE) + '" text-anchor="' + (a || 'middle') + '" dominant-baseline="central" stroke="#fff" stroke-width="3.5" paint-order="stroke">' + esc(t.replace(/_/g, ' ').replace(/'/g, '′')) + '</text>'; }
  function svg(x, y, w, h, s, nom) { return '<svg class="fig" xmlns="http://www.w3.org/2000/svg" viewBox="' + [x, y, w, h].map(nb).join(' ') + '" style="--fw:' + nb(w) + ';--fh:' + nb(h) + '" role="img" aria-label="' + nom + '">' + s + '</svg>'; }
  function vecteur(a, b, c) {
    var d = Math.atan2(b[1] - a[1], b[0] - a[0]), p = [-.42, .42].map(function (e) { return nb(b[0] - 12 * Math.cos(d + e)) + ',' + nb(b[1] - 12 * Math.sin(d + e)); });
    return trait(a, [b[0] - 7 * Math.cos(d), b[1] - 7 * Math.sin(d)], c, 2.6) + '<polygon points="' + nb(b[0]) + ',' + nb(b[1]) + ' ' + p.join(' ') + '" fill="' + c + '"/>';
  }
  var F = {};
  F.grille = function (p) {
    var o = p.split(';').map(function (t) { return t.trim().split(/\s+/); }), W = +o[0][0], H = +o[0][1], u = 30, s = '', dessus = '';
    function P(t) { var v = t.split(',').map(Number); return [v[0] * u, (H - v[1]) * u]; }
    for (var i = 0; i <= W; i++) s += trait([i * u, 0], [i * u, H * u], '#cfdcec', 1.2);
    for (var j = 0; j <= H; j++) s += trait([0, j * u], [W * u, j * u], '#cfdcec', 1.2);
    o.slice(1).forEach(function (l) {
      var t = l[0], a = l.slice(1), c = COUL[a[a.length - 1]], pts = [], m = [0, 0]; if (c) a.pop();
      if (t === 'T') {
        for (var k = 0; k < a.length; k += 2) pts.push([a[k], P(a[k + 1])]);
        pts.forEach(function (q) { m[0] += q[1][0] / pts.length; m[1] += q[1][1] / pts.length; });
        s += '<polygon points="' + pts.map(function (q) { return q[1].join(','); }).join(' ') + '" fill="' + (c || ENCRE) + '" fill-opacity=".1" stroke="' + (c || ENCRE) + '" stroke-width="2.4" stroke-linejoin="round"/>';
        pts.forEach(function (q) { var x = q[1][0] - m[0], y = q[1][1] - m[1], d = Math.hypot(x, y) || 1; dessus += mot(q[1][0] + x / d * 14, q[1][1] + y / d * 14, q[0], c); });
      } else if (t === 'S') s += trait(P(a[0]), P(a[1]), c, 2.4);
      else if (t === 'L') s += '<polyline points="' + a.map(function (q) { return P(q).join(','); }).join(' ') + '" fill="none" stroke="' + (c || ENCRE) + '" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>';
      else if (t === 'V') {
        var A = P(a[1]), B = P(a[a.length > 3 ? 3 : 2]); s += vecteur(A, B, c || '#6b3fa0');
        if (a.length > 3) dessus += mot(A[0] - 2, A[1] + 15, a[0]) + mot(B[0] + 4, B[1] + (B[1] < A[1] ? -14 : 15), a[2]); else dessus += mot((A[0] + B[0]) / 2 - 12, (A[1] + B[1]) / 2 - 14, a[0], c);
      } else if (t === 'P') { var q = P(a[1]); dessus += trait([q[0] - 5, q[1] - 5], [q[0] + 5, q[1] + 5], ROUGE, 2.4) + trait([q[0] - 5, q[1] + 5], [q[0] + 5, q[1] - 5], ROUGE, 2.4) + mot(q[0] - 2, q[1] + 18, a[0], ROUGE); }
      else if (t === 'N') { var z = P(a[0]); dessus += mot(z[0], z[1], a[1], '', 15); }
    });
    return svg(-12, -12, W * u + 24, H * u + 26, s + dessus, 'Figure sur un quadrillage');
  };
  // Pavé droit gradué : axe rouge vers la gauche, axe vert vers l'avant, axe bleu vers le haut
  F.espace = function (p) {
    var o = p.split(';').map(function (t) { return t.trim().split(/\s+/); }), L = +o[0][0], l = +o[0][1], h = +o[0][2], s = '', dessus = '';
    function P(x, y, z) { return [-x * 42 + y * 32, x * 13 + y * 25 - z * 42]; }
    function face(q) { return '<path d="M' + q.map(function (a) { return P.apply(null, a).map(nb).join(' '); }).join('L') + 'Z" fill="#fff" fill-opacity=".55" stroke="' + ENCRE + '" stroke-width="2" stroke-linejoin="round"/>'; }
    s += face([[0, 0, 0], [L, 0, 0], [L, l, 0], [0, l, 0]]) + face([[0, 0, 0], [L, 0, 0], [L, 0, h], [0, 0, h]]) + face([[0, 0, 0], [0, l, 0], [0, l, h], [0, 0, h]]);
    [[[L, 0, h], [L, l, h]], [[L, l, h], [0, l, h]], [[L, l, 0], [L, l, h]]].forEach(function (a) { s += trait(P.apply(null, a[0]), P.apply(null, a[1])); });
    [[L, 0, ROUGE], [l, 1, VERT], [h, 2, BLEU]].forEach(function (a) {
      var b = [0, 0, 0]; b[a[1]] = a[0] + .85; s += vecteur(P(0, 0, 0), P.apply(null, b), a[2]);
      for (var k = 1; k <= a[0]; k++) { var g = [0, 0, 0]; g[a[1]] = k; var q = P.apply(null, g); s += '<circle cx="' + nb(q[0]) + '" cy="' + nb(q[1]) + '" r="3.2" fill="' + a[2] + '"/>'; if (k === 1) dessus += mot(q[0] + [3, 13, 12][a[1]], q[1] + [-13, -4, 0][a[1]], '1', a[2], 13); }
    });
    dessus += mot(11, -10, 'O', '', 14);
    var c = P(L / 2, l / 2, h / 2);
    o.slice(1).forEach(function (a) { var q = P(+a[1], +a[2], +a[3]), u = q[0] - c[0], v = q[1] - c[1], n = Math.hypot(u, v) || 1; if (!+a[2] && !+a[3]) { u = 0; v = n; } else if (!+a[1] && !+a[2]) { u = -n; v = 0; } dessus += '<circle cx="' + nb(q[0]) + '" cy="' + nb(q[1]) + '" r="5" fill="#6b3fa0"/>' + mot(q[0] + u / n * 17, q[1] + v / n * 17, a[0], '#6b3fa0', 18); });
    var g = P(L + .85, 0, 0), b = P(L, l, 0), d = P(0, l + .85, 0), t = P(0, 0, h + .85), x0 = Math.min(g[0], P(L, 0, h)[0]) - 28, y1 = Math.max(b[1], d[1]) + 26, y0 = Math.min(t[1], P(0, 0, h)[1]) - 12;
    return svg(x0, y0, d[0] + 20 - x0, y1 - y0, s + dessus, 'Pavé droit dans un repère de l\'espace');
  };
  F.signes = function (p) {
    var o = p.split(' ; '), x = o[0].trim().split(/\s+/), n = 2 * x.length - 1;
    function math(t) { return mf(t.replace(/∞/g, '\\infty ')); }
    var h = '<table class="signes"><tbody><tr><td>' + mf('x') + '</td>' + x.map(function (v, i) { return (i ? '<td></td>' : '') + '<td>' + math(v) + '</td>'; }).join('') + '</tr>';
    o.slice(1).forEach(function (r) {
      var k = r.lastIndexOf(' : '), c = r.slice(k + 3).trim().split(/\s+/); if (c.length < n) c = [''].concat(c, ['']);
      var fl = c.some(function (v) { return /[↗↘]/.test(v); });
      h += '<tr' + (fl ? ' class="variations"' : '') + '><td>' + mf(r.slice(0, k).trim()) + '</td>' + c.map(function (v, i) {
        if (v === '|' || v === '') return '<td' + (v ? ' class="barre"' : '') + '></td>';
        if (v === '‖') return '<td class="double">' + v + '</td>';
        if (/[↗↘]/.test(v)) return '<td class="fleche">' + v + '</td>';
        var haut = fl ? (/↗/.test(c[i - 1] || '') || /↘/.test(c[i + 1] || '') ? 'haut' : 'bas') : v === '0' ? 'barre' : '';
        return '<td' + (haut ? ' class="' + haut + '"' : '') + '>' + math(v) + '</td>';
      }).join('') + '</tr>';
    });
    return h + '</tbody></table>';
  };
  function figure(l) {
    var t = l.slice(1).trim(), k = t.indexOf(' '), nom = t.slice(0, k);
    return '<div class="figure' + (nom === 'grille' ? ' quadrillage' : '') + '">' + (F[nom] ? F[nom](t.slice(k + 1)) : window.CarteFigure(t).replace(/fill="#c0392b"([^>]*>)(bleu|vert)</g, function (x, a, c) { return 'fill="' + COUL[c] + '"' + a + c + '<'; })) + '</div>';
  }

  /* ---------- Un morceau (énoncé, étape…) ---------- */
  function morceau(lignes) {
    var out = '', liste = false;
    lignes.forEach(function (l) {
      l = l.trim(); if (!l) return;
      var m = l[0] !== '|' && l[0] !== '@' && l.match(/^([^$|]*(?:\$[^$]*\$[^$|]*)*) (\|[^|].*\|\|.*)$/), c = l.match(/^\$\$(.+)\$\$$/);
      if (m) { out += '<p>' + ligne(m[1]) + '</p>' + tableau(m[2]); return; }                                  // du texte, puis un tableau
      if (l.slice(0, 2) === '- ') { out += (liste ? '' : '<ul>') + '<li>' + ligne(l.slice(2)) + '</li>'; liste = true; return; }
      if (liste) { out += '</ul>'; liste = false; }
      out += l[0] === '|' ? tableau(l) : l[0] === '@' ? figure(l) : l.slice(0, 2) === '~ ' ? fleches(l.slice(2)) : c ? '<p class="centre">' + mf(c[1]) + '</p>' : '<p>' + ligne(l) + '</p>';
    });
    return out + (liste ? '</ul>' : '');
  }

  window.MelExemples = function (texte) {
    var url = null, ex = null, etape = null, L = texte.split('\n');
    function titre(i) {        // « = 17 » continue un calcul ; un titre est suivi d'un énoncé puis d'une question
      for (var k = i + 1; k < L.length; k++) { if (/^\? (?!=)/.test(L[k])) return true; if (/^[=>#!]/.test(L[k])) return false; }
      return false;
    }
    L.forEach(function (l, i) {
      if (!l.trim()) return;
      if (l.slice(0, 2) === '# ') { url = l.slice(2).trim(); tout[url] = []; ex = etape = null; return; }
      if (l.slice(0, 2) === '= ' && titre(i)) { ex = { titre: l.slice(2).trim(), enonce: [], question: '', etapes: [], formule: '' }; etape = null; tout[url].push(ex); return; }
      if (!etape && l.slice(0, 2) === '? ') { ex.question = l.slice(2).trim(); return; }
      if (l.slice(0, 2) === '! ') { ex.formule = l.slice(2).trim(); return; }
      if (l[0] === '>') { etape = [l.slice(1).trim()]; ex.etapes.push(etape); return; }
      (etape || ex.enonce).push(l);
    });
  };

  // Combien de lignes l'élève écrira à peu près : sert à la place laissée sur la page à imprimer
  function place(etapes) {
    var n = 0;
    etapes.forEach(function (e) { e.forEach(function (l) {
      if (l[0] === '~') n += (l.split(' | ').length + 1) * .8; else if (l[0] === '@') n += 4; else if (l[0] === '|') n += l.split('||').length * 1.2; else n += Math.max(1, l.replace(/\\\w+|[{}$]/g, '').length / 62) * (/\\frac/.test(l) ? 1.4 : 1);
    }); });
    return Math.max(3, Math.min(10, Math.round(n)));
  }
  window.MelGuides = {
    source: function (url) { return PAREIL[url] || url; },
    lire: function (url) {
      return (tout[PAREIL[url] || url] || []).map(function (x) {
        return { titre: ligne(x.titre), enonce: morceau(x.enonce), question: ligne(x.question), etapes: x.etapes.map(morceau), formule: x.formule ? '<p class="centre">' + ligne(x.formule) + '</p>' : '', n: place(x.etapes) };
      });
    },
    toutes: function () { return Object.keys(tout); }
  };
})();
