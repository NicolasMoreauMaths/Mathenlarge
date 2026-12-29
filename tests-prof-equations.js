/* tests-prof-equations.js : repère les nombres et les calculs écrits en texte simple (« −12 + 9 », « 3x », « 2/3 »)
   et les change en équations, comme dans Word. Utilisé par « Créer un test ».
   MelEquations.ligne(L)     contenu d'un paragraphe (textes, formules) → le même, avec des équations
   MelEquations.blocs(L)     liste de blocs : la même chose partout, sauf les titres centrés */
(function (racine) {
  'use strict';
  var M = '\ue000', U = '\ue001', D = '\ue002', X = '\ue003', O = '\ue004';      // formule, exposant, indice, autre, « er » de 1er
  var OPS = { '+': '+', '−': '-', '-': '-', '–': '-', '×': '\\times ', '*': '\\times ', '÷': '\\div ', '·': '\\cdot ', '=': '=', '≈': '\\approx ', '≠': '\\neq ', '<': '<', '>': '>', '≤': '\\leqslant ', '≥': '\\geqslant ' };
  var L1 = /\p{L}/u, ESP = /[ \u00a0\u202f\u2009]/, UNITE = /[a-zA-Z]/;
  /* « Question 3 », « figure 2 », « n°4 »… : ce numéro n'est pas un calcul */
  var NUMERO = /(n°|n°s|(^|[^\p{L}])(exercices?|questions?|étapes?|figures?|parties?|pages?|fiches?|starters?|égalités?|équations?|propositions?|affirmations?|méthodes?|situations?|programmes?|versions?|groupes?|copies?|contrôles?|tests?|chapitres?|activités?|cas|niveaux?|colonnes?|triangles?|carrés?|rectangles?|poteaux?|graphiques?|documents?|doc\.?|brevets?|feuilles?|annexes?|leçons?|série|devoirs?|points?|joueurs?|élèves?|boîtes?|sacs?|urnes?))[ \u00a0]*$/iu;
  var MOIS = /^[ \u00a0](janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)/i;

  function analyser(S, info) {
    var esp = function (i) { while (i < S.length && ESP.test(S[i])) i++; return i; };
    var lettre = function (c) { return c !== undefined && L1.test(c); };
    function nombre(i) {
      var m = /^(?:\d{1,3}(?:[ \u00a0\u202f\u2009]\d{3})+(?!\d)|\d+)(?:,\d{3}(?:[ \u00a0\u202f\u2009]\d{3})+(?!\d)|,\d+)?/.exec(S.slice(i, i + 40)); if (!m) return null;
      if (i && (/[\d]/.test(S[i - 1]) || lettre(S[i - 1]) || /[,.:]/.test(S[i - 1]) && /\d/.test(S[i - 2] || ''))) return null;
      var e = i + m[0].length; if (S[e] === O || /[.:]/.test(S[e] || '') && /\d/.test(S[e + 1] || '')) return null;                          // 1er, 12.5, 14:30
      if (lettre(S[e]) && S[e] !== 'π' && !(/[xyzabnktpquv]/.test(S[e]) && !lettre(S[e + 1]) && !/\d/.test(S[e + 1] || ''))) return null;                 // 4e, 3D, 9h30
      return { e: e, tex: m[0].replace(',', '{,}').replace(/[ \u00a0\u202f\u2009]/g, '\\,'), n: 1 };
    }
    /* un facteur : nombre, lettre, longueur AB, parenthèse, formule déjà là */
    function facteur(i, seul) {
      var c = S[i], r = null, j;
      if (c === M) r = { e: i + 1, tex: info[i].tex, m: 1 };
      else if (/\d/.test(c || '')) r = nombre(i);
      else if (c === '√') { j = facteur(i + 1); if (j) r = { e: j.e, tex: '\\sqrt{' + (j.par || j.tex) + '}', op: 1, n: 1 }; }
      else if (c === 'π') r = { e: i + 1, tex: '\\pi ', n: 1 };
      else if (c === '(') { j = expression(esp(i + 1)); if (j) { var f = esp(j.e); if (S[f] === ')') r = { e: f + 1, tex: /frac/.test(j.tex) ? '\\left(' + j.tex + '\\right)' : '(' + j.tex + ')', par: j.tex, op: j.op, n: j.n, v: j.v, m: j.m, p: 1, simple: !j.op && !j.moins && j.n && !j.v }; } }
      else if (lettre(c) && !(i && (lettre(S[i - 1]) || /['’\d]/.test(S[i - 1]) && !seul))) {
        var mot = /^[\p{L}]+/u.exec(S.slice(i, i + 30))[0], ap = S[i + mot.length] || '';
        if (mot.length === 1 && /[a-zA-Z]/.test(mot) && !(/[mgLhslt]/.test(mot) && i && /[\d²³°\u2070-\u2079\ue000\ue001] ?$/.test(S.slice(0, i).replace(/[\u00a0\u202f\u2009]/g, ' '))) && !/['’]/.test(ap) && !(ap === '-' && lettre(S[i + 2]))) r = { e: i + 1, tex: mot, v: 1, l: mot, it: info[i].it };
        else if (/^[A-Z]{2,3}$/.test(mot)) r = { e: i + mot.length, tex: mot, v: 1, nom: 1 };
      }
      if (!r) return null;
      if (S[r.e] === D && r.l) { r.tex += info[r.e].tex; r.e++; r.op = 1; }
      var puis = S[r.e] === '²' ? '^2' : S[r.e] === '³' ? '^3' : S[r.e] === U ? info[r.e].tex : '', pz = 1, pu = /^[⁻⁰¹²³⁴-⁹]+/.exec(S.slice(r.e, r.e + 6)); if (pu) { pz = pu[0].length; puis = '^{' + pu[0].replace(/./g, function (c) { return '-0123456789'['⁻⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)]; }) + '}'; }
      if (puis) { r.tex = (r.m ? '{' + r.tex + '}' : r.tex) + puis; r.e += pz; r.op = 1; r.simple = 0; r.par = 0; r.pu = 1; }
      if (r.n && !r.v && S[r.e] === '°' && !/[CF]/.test(S[r.e + 1] || '')) { r.tex += '^{\\circ}'; r.e++; }
      return r;
    }
    function terme(i) {                                          // signe, facteurs collés, fraction
      var t = '', moins = 0, r, a; if (/[−\-+]/.test(S[i] || '') && !(S[i] === '-' && ESP.test(S[i + 1] || '')) && !/[−\-+]/.test(S[i + 1] || '')) { t = S[i] === '+' ? '+' : '-'; moins = 1; i++; }
      a = r = facteur(i); if (!r) return null; r = Object.assign({}, r, { tex: r.tex, moins: moins }); if (moins && r.simple) r.simple = 0;
      if (S[r.e] === '/' && !ESP.test(S[r.e + 1] || ' ')) {
        var d = facteur(r.e + 1, 1); if (d && !(d.l && UNITE.test(d.l) && !/[xyzabnktpq]/.test(d.l)) && !d.nom === !r.nom) {
          if (S[d.e] === '/') return { stop: d.e + 1 };               // une date
          if (!lettre(S[d.e])) r = { e: d.e, tex: '\\dfrac{' + (r.par || r.tex) + '}{' + (d.par || d.tex) + '}', op: 1, n: r.n || d.n, v: r.v || d.v, m: r.m || d.m, moins: moins, fr: 1 };
        }
      }
      while (!r.fr) { var g = S[r.e] === '/' ? null : facteur(r.e, 1); if (!g || g.nom || /\d/.test(S[r.e])) break; if (a.m && g.m) break; r = { e: g.e, tex: r.tex + (/\\[a-z]+$/i.test(r.tex) ? ' ' : '') + g.tex, op: 1, n: r.n || g.n, v: r.v || g.v, m: r.m || g.m, moins: moins }; }
      r.tex = t + r.tex; return r;
    }
    function expression(i) {
      var r = terme(i); if (!r || r.stop) return r && r.stop ? r : null; r = Object.assign({}, r);
      for (;;) {
        var o = esp(r.e), c = S[o], fois = /[xX]/.test(c || '') && o > r.e && ESP.test(S[o + 1] || '') && /[\d(]/.test(S[esp(o + 1)] || '') && r.n; if (!fois && !OPS[c]) break;
        if (c === '-' && (o > r.e) !== ESP.test(S[o + 1] || '')) break; if (c === '–' && !(o > r.e && /\d/.test(S[esp(o + 1)] || ''))) break;
        var k = esp(o + 1), s = terme(k), rel = /[=≈≠<>≤≥]/.test(c);
        if (!s || s.stop) { if (c === '=' && (k >= S.length || /[…._☐]/.test(S[k]) || S[k] === X)) { r.e = o + 1; r.tex += '='; r.op = 1; } break; }
        r = { e: s.e, tex: r.tex + (fois ? '\\times ' : OPS[c]) + s.tex, op: 1, bin: 1, rel: r.rel || rel, n: r.n || s.n, v: r.v || s.v, m: r.m || s.m, p: 0 };
      }
      return r;
    }
    var R = [], i = 0;
    while (i < S.length) {
      var c = S[i], r = null, deb = i;
      if (/[=≈×÷<>−+]/.test(c) && ESP.test(S[i + 1] || '') && !S.slice(0, i).trim()) { r = expression(esp(i + 1)); if (r && !r.stop) r = Object.assign({}, r, { tex: '{}' + OPS[c] + r.tex, op: 1, n: 1 }); }
      else if (c === M || /[\d(√π−+\-]/.test(c) || lettre(c)) r = /[−+\-]/.test(c) && i && !ESP.test(S[i - 1]) && !/[(«;:]/.test(S[i - 1]) ? null : expression(i);
      if (r && r.stop) { i = r.stop; while (/[\d/]/.test(S[i] || '')) i++; continue; }
      var ok = r && (r.op ? (r.n || r.bin || r.pu && r.v || r.m && r.v || r.v && /\^|_/.test(r.tex)) : r.p ? !r.simple && (r.n || r.v && !/^\([A-Z]+\)$/.test(r.tex)) && r.moins !== undefined && !/^\([a-z]\)$/i.test(r.tex) : r.n || r.moins && r.m || r.l && (r.it || /[xy]/.test(r.l) && !/^[ \u00a0](a|avait|aura)[ \u00a0-]/.test(S.slice(r.e)) && r.l === 'x'));
      if (ok && r.v && !r.n && !r.m && !r.bin && !r.it && !r.pu && r.l !== 'x' && !/_/.test(r.tex)) ok = false;
      if (ok && r.pu && !r.n && !r.m && !r.bin && /^[mgL]\^/.test(r.tex)) ok = false;                 // m²
      if (ok && r.n && !r.op && !r.moins && !r.p) {                              // un nombre tout seul
        var av = S.slice(0, deb), ap = S.slice(r.e), t = S.slice(deb, r.e);
        if (NUMERO.test(av) || !av.trim() && /^[.)](?=[ \u00a0]|$)/.test(ap) || /^(19|20)\d\d$/.test(t) && !/^[ \u00a0][\p{L}€%]/u.test(ap) || MOIS.test(ap) || /^[ \u00a0]?(er|e|h[ \u00a0]?\d)/.test(ap) && /^[ \u00a0]?(er|e)(?!\p{L})/u.test(ap)) ok = false;
      }
      if (ok && !(r.m && r.e === deb + 1)) { R.push({ a: deb, b: r.e, tex: r.tex }); i = r.e; continue; }
      if (c === M) { i++; continue; }
      if (lettre(c)) { while (i < S.length && (lettre(S[i]) || /[\d²³]/.test(S[i]))) i++; continue; }
      if (/\d/.test(c)) { while (i < S.length && /[\d.,:/]/.test(S[i])) i++; while (lettre(S[i])) i++; continue; }
      i++;
    }
    return R;
  }

  var aMarque = function (j, t) { return (j.marks || []).some(function (m) { return m.type === t; }); };
  function ligne(L) {
    if (!L || !L.length) return L; var S = '', info = [], src = [];
    L.forEach(function (j, k) {
      var un = function (c, o) { S += c; info.push(o || {}); src.push([k, 0]); };
      if (j.type === 'maths') return un(M, { tex: j.attrs.tex.replace(/^\\displaystyle /, '') }); if (j.type !== 'text') return un(X);
      if ((j.marks || []).some(function (m) { return m.type === 'code' || m.type === 'strike' || m.type === 'textStyle' && /Consolas/.test((m.attrs || {}).fontFamily || ''); })) return un(X);
      var t = j.text.trim(); if (aMarque(j, 'superscript')) return /^[−-]?\d+$|^[nmpx]$/.test(t) ? un(U, { tex: '^{' + t.replace('−', '-') + '}' }) : un(O); if (aMarque(j, 'subscript')) return /^\w{1,2}$/.test(t) ? un(D, { tex: '_{' + t + '}' }) : un(X);
      for (var i = 0; i < j.text.length; i++) { S += j.text[i]; info.push({ it: aMarque(j, 'italic') }); src.push([k, i]); }
    });
    var R = analyser(S, info); if (!R.length) return L; var sortie = [], p = 0;
    function brut(a, b) { while (a < b) { var k = src[a][0], j = L[k], z = a; while (z < b && src[z][0] === k) z++; var n = S[a], x = j.type === 'text' && !/[\ue000-\ue004]/.test(n) ? Object.assign({}, j, { text: j.text.slice(src[a][1], src[z - 1][1] + 1) }) : j; sortie.push(x); a = z; } }
    R.forEach(function (r) {
      brut(p, r.a); var n = { type: 'maths', attrs: { tex: r.tex } }, com = null;                                       // gras, couleur, surligné : gardés s'ils couvrent tout le calcul
      for (var i = r.a; i < r.b; i++) { if (ESP.test(S[i])) continue; var mk = (L[src[i][0]].marks || []).filter(function (m) { return /^(bold|textStyle|highlight|underline)$/.test(m.type); }).map(function (m) { return JSON.stringify(m); }); com = com ? com.filter(function (m) { return mk.indexOf(m) >= 0; }) : mk; }
      if (com && com.length) n.marks = com.map(function (m) { return JSON.parse(m); }); sortie.push(n); p = r.b;
    });
    brut(p, S.length); return sortie;
  }
  function blocs(L, dedans) {
    return (L || []).map(function (j) {
      if (j.type === 'heading' || j.type === 'paragraph' && !dedans && j.attrs && j.attrs.textAlign === 'center' || !j.content) return j;
      return Object.assign({}, j, { content: j.type === 'paragraph' || j.type === 'exo' ? ligne(j.content) : blocs(j.content, dedans || !/^(bande|doc)$/.test(j.type)) });
    });
  }
  racine.MelEquations = { ligne: ligne, blocs: blocs };
  if (typeof module !== 'undefined' && module.exports) module.exports = racine.MelEquations;
})(typeof window !== 'undefined' ? window : globalThis);
