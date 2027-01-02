/* tests-prof-amenagee.js : « Version aménagée » d'un test, pour un élève dys ou en difficulté (« Créer un test »).
   Elle se calcule à partir du document, qui n'est jamais réécrit : police lisible, une phrase par ligne, plus de place, un exercice par page.
   Seuls choix gardés : D.am (les réglages) et, sur chaque question ou exercice, l'attribut « am » { r : retirée, d : débuts de phrase }.
   Un ancien document n'a rien de tout cela et s'ouvre comme avant. Sans ce fichier, « Créer un test » marche sans la version aménagée.

   MelAmenagee.phrases(L)            contenu d'un paragraphe → une liste par phrase
   MelAmenagee.deriver(doc, R, F)    document → { content, plan } (plan : exercices et questions, même retirés)
   MelAmenagee.extension(v)          attributs ajoutés à l'éditeur
   MelAmenagee.brancher(o)           l'aperçu, l'impression et le Word, branchés sur tests-prof.js */
(function () {
  'use strict';
  /* nat : hauteur naturelle d'une ligne de la police, pour que Word et l'écran aient le même interligne */
  var POLICES = { atkinson: { nom: 'Atkinson Hyperlegible', css: "'Atkinson Hyperlegible',Arial,'Liberation Sans',sans-serif", nat: 1.24, ttf: ['tests-prof-polices/atkinson-hyperlegible-normal.ttf', 'tests-prof-polices/atkinson-hyperlegible-gras.ttf'] }, arial: { nom: 'Arial', css: "Arial,'Liberation Sans',sans-serif", nat: 1.149 } };
  var DEFAUT = { police: 'atkinson', taille: 14, place: 1.5, page: true, phrases: true }, INTER = 1.75;
  var DEBUTS = [['On a · Or · Donc', ['On a :', 'Or :', 'Donc :']], ['On calcule · Donc', ['On calcule :', 'Donc :']]];
  var copie = function (x) { return JSON.parse(JSON.stringify(x)); };
  var texteDe = function (j) { return !j ? '' : j.text || (j.type === 'maths' ? clair(j.attrs.tex) : (j.content || []).map(texteDe).join(' ')); };
  function clair(t) { return t.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2').replace(/\\sqrt\{([^{}]*)\}/g, '√$1').replace(/\\times/g, '×').replace(/\\div/g, '÷').replace(/\{,\}/g, ',').replace(/\\,/g, ' ').replace(/\\[a-zA-Z]+ ?|[{}\\^]/g, ''); }

  /* ═════ Le texte : une phrase par ligne ═════ */
  var QUEST = /^(calcul|détermin|(dé)?montre|justifi|donne[rz]?\b|résou|développe|factorise|rédui|simplifi|compare|constru|trace|place[rz]?\b|complète|écri|prouve|expliqu|vérifi|indique|cite|nomme|exprim|en déduire|déduire|quel|combien|est-ce|convert|range|entoure|coche|recopi|lire |lis |peut-on|pourquoi|comment |que |qu['’]|a-t-|trouve|reconnai|associe|décompose|lister?\b|où |à quel|dans quel|pour quel|de combien)/i;
  var demande = function (L) { var t = (L || []).map(texteDe).join('').trim(); return /\?[ \u00a0»")]*$/.test(t) || QUEST.test(t); };
  /* « 13,50 € » et « 5 cm » ne se coupent pas en fin de ligne */
  var UNITE = /^ (?=(€|%|°|[kcmdh]?[mgL][²³]?|h|s|min|ans?|km\/h)([^\p{L}]|$))/u, UNITES = /(\d) (?=(€|%|[kcmdh]?[mgL][²³]?|h|s|min|ans?|km\/h)([^\p{L}]|$))/gu;
  function phrases(L) {
    var S = '', ou = []; (L || []).forEach(function (j, k) { if (j.type === 'text') for (var i = 0; i < j.text.length; i++) { S += j.text[i]; ou.push([k, i]); } else { S += j.type === 'hardBreak' ? '\n' : '\ue000'; ou.push([k, 0]); } });
    var C = [0], par = 0, guil = 0, cases = (S.match(/☐/g) || []).length > 1, B = /[ \u00a0\u202f\u2003]/;
    for (var i = 0; i < S.length; i++) {
      var c = S[i]; if (c === '(') par++; else if (c === ')') par = Math.max(0, par - 1); else if (c === '«') guil++; else if (c === '»') guil = Math.max(0, guil - 1);
      if (c === '\n') { C.push(i, i + 1); par = guil = 0; continue; }
      if (c === '☐' && cases && S.slice(C[C.length - 1], i).trim()) { C.push(i); continue; }
      if (!/[.!?…]/.test(c) || par || guil) { if (!(c === '»' && !guil && !par && /[.!?…][ \u00a0\u202f]*$/.test(S.slice(0, i)))) continue; }
      var f = i + 1; while (/[.!?…)"”]/.test(S[f] || '')) f++; var n = f; while (B.test(S[n] || '')) n++;
      if (n === f || n >= S.length || !/[\p{Lu}\d«“"\ue000(−☐–•]/u.test(S[n])) continue;
      if (c === '.') { var av = S.slice(C[C.length - 1], i);
        if (/^\s*(\d+|[a-zA-Z])$/.test(av)) continue;                                                     // « 1. » ou « a. » en tête
        if (/(^|[\s(])(Mme|Mlle|Mr|MM|Dr|St|Ste|cf|ex|p|fig|env|ch)$/.test(av) || /(^|[\s(])M$/.test(av) && !/(en|point|sommet|centre|milieu|origine)\s+M$/.test(av)) continue; }        // M. Dupont
      C.push(n);
    }
    var O = []; C.push(S.length);
    for (var q = 0; q < C.length - 1; q++) {
      var a = C[q], b = C[q + 1], P = []; while (a < b && /\s/.test(S[a])) a++; while (b > a && /\s/.test(S[b - 1])) b--;
      while (a < b) { var k = ou[a][0], z = a; while (z < b && ou[z][0] === k) z++; var j = L[k]; P.push(j.type === 'text' ? Object.assign({}, j, { text: j.text.slice(ou[a][1], ou[z - 1][1] + 1) }) : j); a = z; }
      P = P.map(function (j, k) { return j.type !== 'text' ? j : Object.assign({}, j, { text: (k && P[k - 1].type === 'maths' ? j.text.replace(UNITE, '\u00a0') : j.text).replace(UNITES, '$1\u00a0') }); });
      if (P.length) O.push(P);
    }
    return O;
  }
  /* ni italique, ni petite taille, ni autre police ; le gras, le souligné et les couleurs restent */
  function net(j) {
    if (j.marks) { j = Object.assign({}, j, { marks: j.marks.map(function (m) { if (m.type !== 'textStyle') return m.type === 'italic' ? null : m; var a = {}; if (m.attrs && m.attrs.color) a.color = m.attrs.color; if (m.attrs && /Consolas/.test(m.attrs.fontFamily || '')) a.fontFamily = 'Consolas'; return Object.keys(a).length ? { type: 'textStyle', attrs: a } : null; }).filter(Boolean) }); if (!j.marks.length) delete j.marks; }
    if (j.attrs && j.attrs.textAlign) j = Object.assign({}, j, { attrs: Object.assign({}, j.attrs, { textAlign: null }) });
    return j.content ? Object.assign({}, j, { content: j.content.map(net) }) : j;
  }

  /* ═════ Le document aménagé ═════ */
  function numeroter(doc) { var k = 0; (function va(j) { if (/^(question|exo)$/.test(j.type)) j._k = k++; (j.content || []).forEach(va); })(doc); return doc; }
  var nbLignes = function (n, f, mots) { return Math.max(Math.round(n * f), n, mots ? mots.length * (f > 1 ? 2 : 1) : 1); };
  /* F : { rang de l'exercice : place } quand il faut un peu moins de place pour que l'exercice tienne sur une page */
  function deriver(doc, R, F) {
    doc = copie(doc); if (!doc._fixe) numeroter(doc); F = F || {}; var sortie = [], plan = [], exo = null, nE = 0, nQ = 0, parts = [doc.content], f0 = doc.content[0];
    if (f0 && f0.type === 'bande') parts = [f0.content, doc.content.slice(1)];
    var P = function (L, esp) { return { type: 'paragraph', attrs: { esp: esp || 0 }, content: L }; };
    /* blocs d'un énoncé : textes coupés en phrases, colonnes remises l'une sous l'autre, figure sous le texte qui en parle */
    function enonce(L, place, mots, vu) {
      var o = [], im = [], fig = function () { o.push.apply(o, im); im = []; };
      (function va(L) { L.forEach(function (j) {
        if (j.type === 'cols') { j.content.forEach(function (c) { va(c.content); }); return; } if (/^(corrige|saut)$/.test(j.type)) return;
        if (j.type === 'image') { var a = Object.assign({}, j.attrs); a.al = 'c'; a.mm = Math.round(Math.max(a.mm, Math.min(a.mm * 1.15, 120, 100 / a.ratio))); a.d = null; im.push({ type: 'image', attrs: a }); return; }
        if (j.type === 'paragraph') { var S = R.phrases ? phrases(j.content) : j.content ? [j.content] : []; S.forEach(function (x) { var q = demande(x), rep = texteDe({ content: x }).trim().length < 3; o.push(P(x.map(net), rep || q && vu.d ? 1 : 0)); vu.d = q || rep ? 0 : 1; });          // rep : « A », « B »… annonce la ligne suivante
          if (!S.length && j.content == null && L.length < 3) o.push({ type: 'paragraph' }); return; }
        fig(); if (j.type === 'lignes') { var t = j.attrs.genre === 'lignes' || !j.attrs.genre; if (mots && !vu.m && !t) o.push(amorce(mots, 0, place)); o.push({ type: 'lignes', attrs: { genre: j.attrs.genre || 'lignes', n: nbLignes(j.attrs.n, place, t && !vu.m ? mots : null), n0: j.attrs.n, mots: t && !vu.m ? mots : null } }); vu.m = 1; return; }
        vu.d = 1; o.push(net(j));
      }); })(L);
      fig(); return o;
    }
    function amorce(mots, n, place) { return { type: 'lignes', attrs: { genre: 'lignes', n: nbLignes(n, place, mots), n0: 1, mots: mots } }; }
    parts.forEach(function (L, ip) {
      if (ip) sortie.push({ type: 'saut' }); exo = null; var i = 0, tete = { d: 0 };
      while (i < L.length) {
        var j = L[i++];
        if (j.type === 'exo') {
          var am = j.attrs && j.attrs.am || {}, z = i; while (z < L.length && L[z].type !== 'exo') z++; var suite = L.slice(i, z), qs = []; i = z; nQ = 0; exo = { no: ++nE, k: j._k, r: !!am.r, d: am.d || null, texte: '', q: [] }; plan.push(exo);
          var avant = [], dedans = false; suite.forEach(function (b) { if (b.type === 'duo') { qs = qs.concat(b.content); dedans = true; } else if (b.type === 'question') { qs.push(b); dedans = true; } else if (dedans) qs.push({ hors: b }); else avant.push(b); });
          qs.forEach(function (q) { if (q.hors) return; var a = q.attrs && q.attrs.am || {}; q._no = ++nQ; exo.q.push({ no: nQ, k: q._k, r: !!a.r, d: a.d || null, texte: texteDe({ content: (q.content || []).filter(function (c) { return c.type !== 'corrige'; }) }).replace(/\s+/g, ' ').trim() }); });
          exo.texte = texteDe({ content: [{ content: j.content }].concat(avant.filter(function (c) { return c.type !== 'corrige'; })) }).replace(/\s+/g, ' ').trim();
          exo.vide = exo.q.length > 0 && exo.q.every(function (q) { return q.r; }); if (exo.r || exo.vide) continue;
          var place = F[exo.no] || R.place, vu = { d: 0 }, S = R.phrases ? phrases(j.content) : j.content ? [j.content] : [], court = S.length < 2 && texteDe({ content: S[0] || [] }).length < 48 || !R.phrases;
          sortie.push({ type: 'exo', attrs: { no: exo.no, am: { k: exo.k } }, content: court ? (S[0] || []).map(net) : [] }); if (court && S.length) vu.d = 1;
          if (!court) avant = [{ type: 'paragraph', content: j.content }].concat(avant);
          sortie = sortie.concat(enonce(avant, place, exo.q.length ? null : exo.d, vu)); if (exo.d && !exo.q.length && !vu.m) sortie.push(amorce(exo.d, 0, place));
          qs.forEach(function (q) { if (q.hors) { sortie = sortie.concat(enonce([q.hors], place, null, { d: 0 })); return; } var x = exo.q[q._no - 1]; if (!x.r) sortie.push(question(q, x, place)); });
        }
        else if (/^(question|duo)$/.test(j.type)) (j.type === 'duo' ? j.content : [j]).forEach(function (q) {                 // question sans exercice au-dessus
          if (!exo) { exo = { no: 0, k: -1, r: false, d: null, texte: '', q: [] }; plan.push(exo); nQ = 0; } var a = q.attrs && q.attrs.am || {}, x = { no: ++nQ, k: q._k, r: !!a.r, d: a.d || null, texte: texteDe(q.content[0]) }; exo.q.push(x); if (!x.r) sortie.push(question(q, x, R.place));
        });
        else if (/^(nom|comp)$/.test(j.type)) sortie.push(j);
        else if (j.type === 'paragraph' && j.attrs && j.attrs.textAlign === 'center') sortie.push(net(Object.assign({}, j, { attrs: { esp: 0 } })));
        else sortie = sortie.concat(enonce([j], R.place, null, tete));
      }
    });
    function question(q, x, place) { var vu = { d: 0 }, c = enonce(q.content || [], place, x.d, vu); if (x.d && !vu.m) c.push(amorce(x.d, 0, place)); return { type: 'question', attrs: { no: x.no, am: { k: x.k } }, content: c.length ? c : [{ type: 'paragraph' }] }; }
    if (!sortie.some(function (j) { return j.type !== 'saut'; })) sortie = [{ type: 'paragraph' }];
    return { doc: { type: 'doc', content: sortie }, plan: plan };
  }

  /* ═════ L'éditeur ═════ v : A et B gardent seulement « am » ; PA et PB (aperçus) ont aussi de quoi s'afficher */
  function extension(v) {
    var at = function (d) { return { default: d, rendered: false }; };
    return Tiptap.Extension.create({ name: 'amenagee', addGlobalAttributes: function () {
      var L = [{ types: ['question', 'exo'], attributes: { am: at(null) } }]; if (v[0] !== 'P') return L;
      return L.concat([{ types: ['question', 'exo'], attributes: { no: at(0) } }, { types: ['lignes'], attributes: { n0: at(0), mots: at(null) } }, { types: ['paragraph'], attributes: { esp: { default: 0, renderHTML: function (a) { return a.esp ? { class: 'esp' } : {}; } } } }]);
    } });
  }

  function brancher(o) {
    var $ = o.$, el = o.el, esc = o.esc, ED = o.ED, W = o.W, plan = o.plan, MM = 96 / 25.4, PAGE = o.PAGE, ECART = o.ECART, MARGE = o.MARGE, SUR = 4 * MM;
    var HL = 9 * MM;                                          // une ligne pour répondre : 9 mm
    var sel = null, res = null, prets = {}, cote = el('aside'); cote.id = 'coteAm'; $('#cote').after(cote);
    var R = function () { return Object.assign({}, DEFAUT, o.D().am); }, V = function () { return 'P' + o.ver(); }, source = function () { return o.ver() === 'B' && o.D().B ? ED.B : ED.A; };
    function police(r) { var p = POLICES[r.police] || POLICES.atkinson; return { nom: p.nom, css: p.css, nat: p.nat, ttf: p.ttf, lh: Math.round(r.taille * INTER * 4 / 3 * 10) / 10 }; }
    function style(e, r) { var p = police(r); e.style.setProperty('--am-pol', p.css); e.style.setProperty('--am-tai', r.taille + 'pt'); e.style.setProperty('--am-lh', p.lh + 'px'); }

    /* ───── Calculer et mettre en pages ───── */
    function refaire() {
      var v = V(), r = R(), d = o.D(); if (!ED[v]) { var e = ED[v] = o.fabriquer(v), P = e.options.editorProps; e.setOptions({ editable: false, editorProps: Object.assign({}, P, { attributes: Object.assign({}, P.attributes, { class: 'papier am', spellcheck: 'false', 'aria-multiline': 'false', 'aria-label': 'Version aménagée' }) }) }); }
      var ed = ED[v]; style(ed.view.dom, r);
      var j = source().getJSON(); if (o.ver() === 'B' && !d.B) j = o.versB(numeroter(j));
      res = deriver(tenir(j), r); poser(ed, res.doc); var F = ajuster(ed, r); if (F) { res = deriver(tenir(j), r, F); poser(ed, res.doc); }
      paginer(ed, r); fonds(ed, r); o.taille(ed.view.dom.closest('.cadre-f'), ed); marquer(); panneau(); contexte();
      if (!prets[r.police] && document.fonts) { prets[r.police] = 1; var f = r.taille + 'pt ' + "'" + POLICES[r.police].nom + "'"; Promise.all([document.fonts.load(f), document.fonts.load('bold ' + f)]).then(function (z) { if (z[0].length && o.ouvert()) { refaire(); o.compter(); } }, function () {}); }
    }
    /* les numéros d'ordre posés avant « versB » restent ceux de la version A */
    function tenir(j) { return o.ver() === 'B' && !o.D().B ? Object.assign({ _fixe: 1 }, j) : j; }
    function poser(ed, doc) {
      o.poser(ed, doc);
      ed.state.doc.descendants(function (n, p) {
        var t = n.type.name, d = ed.view.nodeDOM(p); if (!d || d.nodeType !== 1) return false;
        if (t === 'question') { d.style.counterIncrement = 'none'; d.style.counterSet = 'q ' + n.attrs.no; return true; }
        if (t === 'exo') { d.style.counterIncrement = 'none'; d.style.counterSet = 'q 0 exo ' + n.attrs.no; d.classList.toggle('seul', !n.content.size); }
        if (t === 'lignes') debuts(d, n);
        if (t === 'maths') capitales(d); return !n.isLeaf;
      });
    }
    /* « On a : » s'écrit au début d'une ligne, les suivants sont répartis dans la place pour répondre */
    function rangs(n, mots) { var k = mots.length; return mots.map(function (m, i) { return Math.min(n - k + i, Math.round(i * n / k)); }); }
    function debuts(d, n) { var I = d.querySelectorAll('i'), m = n.attrs.mots || [], g = rangs(n.attrs.n, m); d.querySelectorAll('.debut').forEach(function (x) { x.remove(); }); m.forEach(function (t, k) { if (I[g[k]]) { var s = el('b', 'debut'); s.textContent = t; I[g[k]].appendChild(s); } }); }
    /* dans une formule, les noms de points sont droits ; x reste penché pour ne pas être pris pour × */
    function capitales(d) { d.querySelectorAll('.mathnormal').forEach(function (s) { if (/^[A-Z′']+$/.test(s.textContent)) s.classList.add('droit'); }); }

    function groupes(ed) {
      ed.view.dispatch(ed.state.tr.setMeta(o.clePages, o.X.DecorationSet.empty).setMeta('addToHistory', false)); ed.view.dom.querySelectorAll('.lignes>i').forEach(function (i) { i.style.marginTop = ''; });
      var T = ed.view.dom.getBoundingClientRect(), ech = T.width / ed.view.dom.offsetWidth || 1, G = [], g = null, part = 0;
      var mes = function (n, p) { var b = ed.view.nodeDOM(p).getBoundingClientRect(); return { n: n, p: p, y: (b.top - T.top) / ech, h: b.height / ech }; };
      ed.state.doc.forEach(function (n, p) {
        var t = n.type.name; if (t === 'saut') { part++; g = null; return; }
        if (!g || t === 'exo') { g = { part: part, exo: t === 'exo' ? n.attrs.no : 0, L: [] }; G.push(g); }
        var b = mes(n, p); if (t === 'question') { b.f = []; n.forEach(function (c, off) { b.f.push(mes(c, p + 1 + off)); }); } g.L.push(b);
      });
      G.forEach(function (g, i) { var a = g.L[0], z = g.L[g.L.length - 1]; g.y = a.y; g.h = z.y + z.h - a.y; g.tete = !g.exo; g.prem = g.exo && i > 0 && G[i - 1].tete && G[i - 1].part === g.part; if (g.prem) g.avec = z.y + z.h - G[i - 1].y; });
      return G;
    }
    var copieE = function (ed) { var c = false; ed.state.doc.forEach(function (n) { if (n.type.name === 'nom') c = true; }); return c; };
    function utile(ed, r) { return PAGE - 2 * MARGE - SUR - (copieE(ed) ? police(r).lh : 0); }
    /* Un exercice un peu trop grand reprend une partie de la place donnée en plus, sans descendre sous celle du sujet */
    function ajuster(ed, r) {
      var H = utile(ed, r), F = null;
      groupes(ed).forEach(function (g) {
        if (!g.exo) return; var L = []; g.L.forEach(function (b) { (b.f || [b]).forEach(function (c) { if (c.n.type.name === 'lignes') L.push(c); }); });
        var gain = function (f) { return L.reduce(function (s, c) { var a = c.n.attrs; return s + (a.n - nbLignes(a.n0, f, a.mots)) * c.h / a.n; }, 0); };
        var chercher = function (h, max) { if (h <= max) return r.place; for (var f = r.place - .05; f > .99; f -= .05) if (h - gain(Math.max(1, f)) <= max) return Math.max(1, f); return 0; };
        var f = g.prem && chercher(g.avec, H) || chercher(g.h, H); if (f && f < r.place) (F = F || {})[g.exo] = f;
      });
      return F;
    }
    function paginer(ed, r) {
      var G = groupes(ed), suite = copieE(ed), lh = police(r).lh, k = 0, pousse = 0, debut = true, D1 = [], dec = { t: {}, q: {}, b: {} }, sauts = {}, coup = {}, fin = MARGE, part = 0, exo = 0;
      var haut = function () { return k * (PAGE + ECART) + MARGE + (dec.t[k] ? lh : 0); }, bas = function () { return k * (PAGE + ECART) + PAGE - MARGE - SUR - (suite ? lh : 0); };
      var deco = function (b, spec) { D1.push(o.X.Decoration.node(b.p, b.p + b.n.nodeSize, spec.pousse ? { style: '--pousse:' + spec.pousse + 'px' } : {}, spec)); };
      function tourner(b, rep, recto) {
        dec.q[k] = fin - k * (PAGE + ECART); k++; var blanc = recto && k % 2 ? k : 0; if (blanc) { dec.b[k] = 1; k++; } if (recto) delete dec.q[blanc ? k - 2 : k - 1]; if (rep) dec.t[k] = exo;
        if (b) { var s = haut() - (b.y + pousse); deco(b, { pousse: s }); pousse += s; sauts[b.p] = { k: k, exo: rep ? exo : 0, blanc: !!blanc, recto: !!recto }; } debut = true;
      }
      var pose = function (b) { fin = b.y + b.h + pousse; debut = false; };
      var tient = function (b) { return b.y + pousse + b.h <= bas() + .5; }, rep = function (b) { return b.n.type.name !== 'exo'; };
      function feuilles(L) { L.forEach(function (b, i) {                                          // plus grand qu'une page : on coupe entre deux blocs, puis entre deux lignes
        if (b.f) { if (!tient(b) && !debut && b.h <= H - lh) tourner(b, 1); if (tient(b)) pose(b); else feuilles(b.f); return; }
        if (b.n.type.name !== 'lignes') { var sv = L[i + 1], h = b.h + (sv && sv.n.type.name === 'lignes' ? sv.y - b.y - b.h + Math.min(2, sv.n.attrs.n) * sv.h / sv.n.attrs.n : 0); if (!debut && b.y + pousse + h > bas() + .5) tourner(b, rep(b)); pose(b); return; }
        var n = b.n.attrs.n, l = b.h / n, acc = 0, c = {}, y = b.y + pousse; for (var q = 0; q < n; q++) { var yl = y + acc + q * l; if (yl + l > bas() + .5) { fin = yl; tourner(null, 1); var s = haut() - yl; c[q] = s; acc += s; (coup[b.p] = coup[b.p] || {})[q] = { k: k, exo: exo }; } }
        if (acc) { deco(b, { coupes: c }); pousse += acc; } pose(b); fin = b.y + b.h + pousse;
      }); }
      var H = utile(ed, r);
      G.forEach(function (g, ig) {
        var y = function () { return g.y + pousse; }; exo = g.exo;
        if (g.part !== part) { part = g.part; tourner(g.L[0], 0, true); }
        else if (ig && !debut && (r.page && !g.prem && g.exo || y() + g.h > bas() + .5 && g.h <= H + .5)) tourner(g.L[0], 0);
        if (y() + g.h <= bas() + .5) { g.L.forEach(pose); return; }
        /* trop long pour une page : l'énoncé avec sa première question, puis question par question */
        var Q = [], cour = []; g.L.forEach(function (b) { if (b.f && cour.some(function (x) { return x.f; })) { Q.push(cour); cour = []; } cour.push(b); }); if (cour.length) Q.push(cour);
        Q.forEach(function (S) { var a = S[0], z = S[S.length - 1], h = z.y + z.h - a.y; if (!debut && a.y + pousse + h > bas() + .5 && h <= H - lh) tourner(a, rep(a)); if (a.y + pousse + h <= bas() + .5) { S.forEach(pose); return; }
          feuilles(S); });
      });
      ed.view.dispatch(ed.state.tr.setMeta(o.clePages, o.X.DecorationSet.create(ed.state.doc, D1)).setMeta('addToHistory', false));
      ed.nbPages = k + 1; ed.vide = 0; ed.decor = dec; ed.sauts = sauts; ed.coup = coup; ed.suite = suite;
    }
    function fonds(ed, r) {
      var z = ed.view.dom.closest('.cadre-f').querySelector('.fonds'), p = police(r), d = ed.decor; z.innerHTML = '';
      for (var i = 0; i < ed.nbPages; i++) {
        var f = el('div', 'fond am-fond', (d.b[i] ? '<div class="verso" style="height:' + (PAGE - 2 * MARGE) + 'px">Verso de la partie 1 : ne rien écrire ici.</div>' : '') + (d.t[i] ? '<div class="reprise" style="top:' + MARGE + 'px">Exercice ' + d.t[i] + ' (suite)</div>' : '') + (ed.suite && d.q[i] != null ? '<div class="suite" style="top:' + d.q[i] + 'px">' + o.SUITE(i) + '</div>' : ''));
        f.style.top = i * (PAGE + ECART) + 'px'; style(f, r); z.appendChild(f);
      }
    }

    /* ───── Choisir une question, la retirer, lui donner une amorce ───── */
    function noeud(k) { var r = null; ED[V()].state.doc.descendants(function (n, p) { if (/^(question|exo)$/.test(n.type.name) && n.attrs.am && n.attrs.am.k === k) r = { n: n, p: p }; return false; }); return r; }
    function infos(k) { var r = null; res.plan.forEach(function (x) { if (x.k === k) r = { x: x, e: x, exo: 1 }; x.q.forEach(function (q) { if (q.k === k) r = { x: q, e: x }; }); }); return r; }
    function marquer() { var ed = ED[V()], n = sel == null ? null : noeud(sel), L = []; if (!n) sel = null; else { L.push(n.p); if (n.n.type.name === 'exo') { var apres = false, fini = false; ed.state.doc.forEach(function (c, p) { if (fini) return; if (p === n.p) { apres = true; return; } if (apres) { if (/^(exo|saut)$/.test(c.type.name)) fini = true; else L.push(p); } }); } } ed.view.dispatch(ed.state.tr.setMeta(o.cleChoix, L).setMeta('addToHistory', false)); }
    function changer(k, f) {
      var ed = source(), i = 0, tr = ed.state.tr; ed.state.doc.descendants(function (n, p) { if (/^(question|exo)$/.test(n.type.name)) { if (i++ === k) { var a = Object.assign({}, n.attrs.am); f(a); Object.keys(a).forEach(function (x) { if (!a[x]) delete a[x]; }); tr.setNodeAttribute(p, 'am', Object.keys(a).length ? a : null); } } });
      o.sansBruit(function () { ed.view.dispatch(tr.setMeta('addToHistory', false)); });
    }
    function fini() { o.auB(); refaire(); o.compter(); o.garder(); }
    var LIEN = /déduire|précédent|question\s+\d|ci-dessus|ce résultat|même question/i;
    function retirer(k, oui) {
      var x = infos(k); changer(k, function (a) { a.r = oui ? 1 : 0; }); if (!oui && x && !x.exo && x.e.r) changer(x.e.k, function (a) { a.r = 0; }); if (oui) sel = null; fini(); if (!oui) return;
      var s = x && !x.exo ? x.e.q.filter(function (q) { return q.no > x.x.no && !q.r && LIEN.test(q.texte); })[0] : null;
      o.dit((x && x.exo ? 'Exercice ' + x.x.no + ' retiré' : 'Question ' + (x ? x.x.no : '') + ' retirée') + ' de la version aménagée.' + (s ? ' Attention : la question ' + s.no + ' semble s\'en servir.' : ''));
    }
    function contexte() {
      var z = $('#contexte'), x = sel == null ? null : infos(sel), h; if (!x) h = '<p>Cliquez sur une question pour la retirer de cette version, ou pour commencer la rédaction à la place de l\'élève.</p>';
      else { var d = x.x.d, s = d && d.join('|'), perso = d && !DEBUTS.some(function (b) { return b[1].join('|') === s; }); h = '<span class="ti">' + (x.exo ? 'Exercice ' : 'Question ') + x.x.no + '</span>' + o.cb('am:r', x.exo ? 'Retirer l\'exercice' : 'Retirer la question', null, 'sup');
        if (!x.exo || !x.x.q.length) h += '<span class="puce am-puce">Début de rédaction</span>' + o.cb('am:0', 'Aucun', !d) + DEBUTS.map(function (b, i) { return o.cb('am:' + (i + 1), b[0], s === b[1].join('|')); }).join('') + o.cb('am:p', perso ? esc(d.join(' · ')) : 'Écrire le mien…', perso); }
      if (z.dataset.h !== h) { z.dataset.h = h; z.innerHTML = h; }
    }
    function agir(a, b) {
      a = (a || '').slice(3); if (sel == null) return; if (a === 'r') return retirer(sel, true); var mettre = function (L) { changer(sel, function (x) { x.d = L && L.length ? L : 0; }); fini(); };
      if (a !== 'p') return mettre(a === '0' ? null : DEBUTS[a - 1][1]);
      var d = infos(sel).x.d || [], m = o.menu(b, '<div class="am-ecrire"><p>Un début par ligne, dans l\'ordre</p>' + [0, 1, 2, 3].map(function (i) { return '<input type="text" maxlength="60" aria-label="Début ' + (i + 1) + '" placeholder="' + ['On sait que :', 'Or :', 'Donc :', ''][i] + '" value="' + esc(d[i] || '') + '">'; }).join('') + '<button type="button" class="btn">Mettre dans la question</button></div>'), val = function () { var L = Array.prototype.map.call(m.querySelectorAll('input'), function (i) { return i.value.trim(); }).filter(Boolean); o.fermerMenu(); mettre(L); };
      m.querySelector('.btn').onclick = val; m.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); val(); } if (e.key === 'Escape') o.fermerMenu(); }; m.querySelector('input').focus();
    }
    /* On n'écrit pas dans l'aperçu : un clic choisit */
    ['mousedown', 'mouseup', 'dblclick', 'dragstart', 'click'].forEach(function (t) { plan.addEventListener(t, function (e) {
      if (!o.ouvert() || !e.target.closest('.feuille')) return; e.preventDefault(); e.stopPropagation(); if (t !== 'click') return;
      var q = e.target.closest('.papier.am .q,.papier.am .exo'), ed = ED[V()], k = null; if (q) ed.state.doc.forEach(function (n, p) { if (ed.view.nodeDOM(p) === q && n.attrs.am) k = n.attrs.am.k; });
      if (k == null) { var b = e.target.closest('.papier.am>*'), der = null; if (b) ed.state.doc.forEach(function (n, p) { if (n.type.name === 'exo') der = n.attrs.am.k; if (n.type.name === 'saut') der = null; if (ed.view.nodeDOM(p) === b) k = der; }); }       // l'énoncé choisit son exercice
      sel = k === sel ? null : k; marquer(); contexte();
    }, true); });
    document.addEventListener('keydown', function (e) { if (!o.ouvert() || sel == null || $('#dlg').open || $('#menu') || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; if (/^(Delete|Backspace)$/.test(e.key)) { e.preventDefault(); retirer(sel, true); } else if (e.key === 'Escape') { sel = null; marquer(); contexte(); } });

    /* ───── Colonne de gauche : les réglages ───── */
    function panneau() {
      var r = R(), op = function (L, v) { return L.map(function (x) { return '<option value="' + x[0] + '"' + (String(x[0]) === String(v) ? ' selected' : '') + '>' + x[1] + '</option>'; }).join(''); }, nr = 0;
      var liste = res.plan.map(function (x) {
        var c = function (y, t, off) { if (y.r) nr++; return '<label class="am-q"><input type="checkbox" data-k="' + y.k + '"' + (y.r || off ? '' : ' checked') + '><span>' + t + '</span></label>'; };
        return (x.no ? '<div class="am-e' + (x.r || x.vide ? ' non' : '') + '">' + c(x, '<b>Exercice ' + x.no + '</b>' + (x.q.length ? '' : ' ' + esc(x.texte.slice(0, 70))), x.vide) + '</div>' : '') + x.q.map(function (q) { return c(q, '<b>' + q.no + '.</b> ' + (esc(q.texte.slice(0, 70)) || 'Question vide'), x.r); }).join('');
      }).join('');
      var h = '<h2>Version aménagée</h2><p class="am-i">Elle suit votre sujet, qui ne change pas.</p>' +
        '<label>Police<select data-r="police">' + op([['atkinson', 'Atkinson'], ['arial', 'Arial']], r.police) + '</select></label><label>Taille<select data-r="taille">' + op([[14, '14'], [16, '16'], [18, '18']], r.taille) + '</select></label><label>Place<select data-r="place" title="Place pour répondre">' + op([[1, 'Comme le sujet'], [1.5, 'Moitié en plus'], [2, 'Le double']], r.place) + '</select></label>' +
        '<label><input type="checkbox" data-r="page"' + (r.page ? ' checked' : '') + '>Un exercice par page</label><label><input type="checkbox" data-r="phrases"' + (r.phrases ? ' checked' : '') + '>Une phrase par ligne</label>' +
        (liste ? '<h2>Questions gardées</h2>' + liste + (nr ? '<button type="button" class="rang2" data-tout>Tout remettre</button>' : '') : '');
      if (cote.dataset.h === h) { res.plan.forEach(function (x) { [x].concat(x.q).forEach(function (y) { var i = cote.querySelector('[data-k="' + y.k + '"]'); if (i) i.checked = !(y.r || x.r || x.vide); }); }); return; }
      var f = document.activeElement, cle = cote.contains(f) ? (f.dataset.k != null ? '[data-k="' + f.dataset.k + '"]' : '[data-r="' + f.dataset.r + '"]') : '', y = cote.scrollTop; cote.dataset.h = h; cote.innerHTML = h; cote.scrollTop = y; if (cle && cote.querySelector(cle)) cote.querySelector(cle).focus();
    }
    cote.addEventListener('change', function (e) {
      var i = e.target, d = o.D(), k = i.dataset.k; if (i.dataset.r) { d.am = R(); d.am[i.dataset.r] = i.type === 'checkbox' ? i.checked : i.dataset.r === 'police' ? i.value : +i.value; fini(); return; }
      var x = infos(+k); if (x.exo && i.checked && x.x.vide) { x.x.q.forEach(function (q) { changer(q.k, function (a) { a.r = 0; }); }); } retirer(+k, !i.checked);
    });
    cote.addEventListener('click', function (e) { if (!e.target.closest('[data-tout]')) return; res.plan.forEach(function (x) { [x].concat(x.q).forEach(function (y) { if (y.r) changer(y.k, function (a) { a.r = 0; }); }); }); fini(); });

    /* ───── Word ───── */
    var TW = 56.7, LARG = 10466, IND = 567, tt = function (mm) { return Math.round(mm * TW); };
    function corps(ed, r) {
      var p = police(r), sz = r.taille * 2, L = o.annote(ed).content, sortie = '', lg = Math.round(p.lh * 15);
      var tourne = function (s) { var t = ''; if (ed.suite && !s.recto) t += W.p(W.r(o.SUITE(s.k - 1)), { al: 'right', ap: 0 }); if (s.blanc) t += W.p('', { page: 1, ap: 0, ligne: 20 }) + W.p('', { ap: 0, ligne: 7400 }) + W.p(W.r('Verso de la partie 1 : ne rien écrire ici.', { c: '7F7F7F' }), { al: 'center', ap: 0 }); return t + (s.exo ? W.p(W.r('Exercice ' + s.exo + ' (suite)', { b: 1 }), { page: 1, ap: 0, colle: 1 }) : W.p('', { page: 1, ap: 0, ligne: 20 })); };
      function bloc(j, av, no) {
        var a = j.attrs || {}, s = '', ind = no ? IND : 0; if (j._saut) { s += tourne(j._saut); av = 0; }
        var num = no && !no.mis ? (no.mis = 1, W.r(no.n + '.\t', { b: 1 })) : '', seul = function () { var x = num ? W.p(num, { ind: IND, sus: IND, av: tt(av), ap: 0 }) : ''; if (num) av = 0; return x; };
        switch (j.type) {
          case 'paragraph': return s + W.p(num + o.wIn(j.content), { ind: ind, sus: num ? IND : 0, av: tt(av), ap: 0 });
          case 'heading': return s + W.p(o.wIn(j.content, { b: 1, sz: sz + [8, 4, 0][a.level - 1] }), { av: tt(av), ap: 0, colle: 1 });
          case 'nom': return s + W.p(W.r('Nom : ', { b: 1 }) + W.r('\t') + W.r('  Prénom : ', { b: 1 }) + W.r('\t'), { tabs: [['left', 5400, 'dot'], ['right', LARG, 'dot']], av: tt(av), ap: 0 }) + W.p(W.r('Classe : ', { b: 1 }) + W.r('\t'), { tabs: [['left', 3400, 'dot']], ap: 0 });
          case 'comp': var rg = function (x, y) { return { c: [{ w: 6660, haut: 1, x: W.p(W.r(x), { ap: 0 }) }, { w: 3800, haut: 1, x: W.p(W.r(y), { ap: 0 }) }] }; }; return s + W.p('', { ap: 0, ligne: Math.max(20, tt(av)) }) + W.table([rg('Compétences', 'Couleurs')].concat(a.l.map(function (x) { return rg(x, ''); })), { ind: 108, marge: 108, trait: '000000', gros: 4 });
          case 'exo': return s + W.p(W.r('Exercice ' + a.no + (j.content && j.content.length ? ' : ' : ''), { b: 1 }) + o.wIn(j.content), { av: tt(av), ap: 0, colle: 1 });
          case 'image': return s + seul() + W.p(o.wImage(j, LARG), { al: 'center', inter: 240, av: tt(av), ap: 0 });
          case 'lignes': s += seul();
            if (/cadre|carr/.test(a.genre)) { var c = Math.round(5 * TW); return s + W.p('', { ap: 0, ligne: tt(av) || 20 }) + W.table(a.genre === 'cadre' ? [{ h: a.n * c, exact: 1, c: [{ w: LARG, x: '' }] }] : Array.from({ length: a.n }, function () { return { h: c, exact: 1, c: Array.from({ length: Math.floor(LARG / c) }, function () { return { w: c, x: W.p('', { ap: 0, ligne: 200 }) }; }) }; }), { trait: a.genre === 'cadre' ? null : 'C3CAD6', marge: 0 }); }
            var m = a.mots || [], g = rangs(a.n, m); for (var k = 0; k < a.n; k++) { if (j._coupes && j._coupes[k]) s += tourne(j._coupes[k]); var q = g.indexOf(k); s += W.p((q >= 0 ? W.r(m[q] + ' ', { b: 1 }) : '') + W.r('\t'), { tabs: [['right', LARG, 'dot']], ap: 0, av: k ? 0 : tt(av), inter: Math.round(240 * HL * .75 / (r.taille * p.nat)) }); } return s;
          case 'question': var n = { n: a.no }; (j.content || []).forEach(function (c, i) { s += bloc(c, i ? marge(c) : av, n); }); return s;
        }
        return s + seul() + (av ? W.p('', { ap: 0, ligne: tt(av) }) : '') + o.wBloc([j], { ind: ind, large: LARG - ind, nq: { e: 0, q: 0 } }, o.ver());
      }
      L.forEach(function (j, i) { if (j.type !== 'saut') sortie += bloc(j, i ? marge(j) : 0); });
      /* les noms de points sont droits, comme à l'écran */
      return { corps: sortie.replace(/<m:sty m:val="(b?)i"\/>(<\/m:rPr><w:rPr>(?:(?!<\/w:rPr>).)*<\/w:rPr><m:t xml:space="preserve">[A-Z]+<\/m:t>)/g, function (t, b, s) { return '<m:sty m:val="' + (b ? 'b' : 'p') + '"/>' + s; }), ligne: Math.round(240 * INTER / p.nat), sz: sz, police: p.nom };
    }
    /* mêmes écarts que dans tests-prof-amenagee.css, en millimètres */
    function marge(j) { return { question: 7, exo: 8, image: 3, lignes: 1.5, comp: 3, nom: 2, table: 2.5, heading: 3 }[j.type] || (j.attrs && j.attrs.esp ? 4 : 1.5); }
    function word() {
      var r = R(), p = police(r), nom = o.nomDe(o.D()), ed = ED[V()]; refaire();
      return Promise.all((p.ttf || []).map(function (u) { return fetch(u).then(function (x) { if (!x.ok) throw 0; return x.arrayBuffer(); }).then(function (b) { return new Uint8Array(b); }); })).catch(function () { return []; }).then(function (ttf) {
        var c, b; W.taille(r.taille * 2); try { c = corps(ed, r); b = W.fichier([{ corps: c.corps }], nom, { nums: [], style: { police: c.police, sz: c.sz, ligne: c.ligne, ttf: ttf } }); } finally { W.taille(24); }
        o.telecharger(b, nom + (o.D().ab ? ' version ' + o.ver() : '') + ' aménagé.docx'); o.dit('Le fichier Word est dans vos téléchargements.');
      }).catch(function (e) { console.error(e); o.dit('Le fichier Word n\'a pas pu être fabriqué.'); });
    }
    return { refaire: refaire, contexte: contexte, agir: agir, word: word, quitter: function () { sel = null; }, plan: function () { return res && res.plan; } };
  }
  window.MelAmenagee = { phrases: phrases, deriver: deriver, extension: extension, brancher: brancher };
})();
