/* tests-prof.js : l'écran « Créer un test » de l'espace professeur.
   Un test = une bande de questions courtes sans calculatrice, à découper et ramasser, puis le test avec calculatrice.
   Tout reste sur cet ordinateur (localStorage « mel-tests-prof ») ; le fichier Word est fabriqué ici (test-word.js). */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, CLE = 'mel-tests-prof', W = MelWord, N = MelNotions;
  var COMP = ['Chercher', 'Modéliser', 'Représenter', 'Raisonner', 'Calculer', 'Communiquer'], NIVX = ['Insuffisant', 'Fragile', 'Satisfaisant', 'Très bon'];
  var CLASSES = [['6eme', '6e'], ['5eme', '5e'], ['4eme', '4e'], ['3eme', '3e'], ['2nde', '2nde'], ['1ere', '1re TC'], ['1erespe', '1re spé']];
  var CHOIX = { decimaux: 1, diviseurs: 1, imagelire: 1, droite: 1, variations: 1, colineaires: 1, symetrie: 1 };   // sans les propositions, la question n'a pas de sens
  var ICO = { haut: '<path d="M12 19V5M6 11l6-6 6 6"/>', suppr: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', edit: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', des: '<path d="M4 9a8 8 0 0 1 14-3l2 2M20 4v4h-4M20 15a8 8 0 0 1-14 3l-2-2M4 20v-4h4"/>' };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ico = function (k, a, t) { return '<button type="button" class="ico" data-a="' + a + '" title="' + t + '" aria-label="' + t + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[k] + '</svg></button>'; };

  function neuf() { return { id: 't' + Date.now().toString(36), classe: '4eme', titre: 'Test', theme: '', duree: '', ab: true, c1: ['Calculer'], c2: ['Raisonner', 'Calculer', 'Communiquer'], q1: [], q2: [] }; }
  var T = [], E, ver = 'A';
  try { T = JSON.parse(localStorage.getItem(CLE)) || []; } catch (e) {}
  if (!T.length) T = [neuf()];
  E = T[0];
  function garder() { try { localStorage.setItem(CLE, JSON.stringify(T)); } catch (e) { dit('Mémoire de l\'ordinateur pleine : supprimez d\'anciens tests.'); } }
  var minut; function dit(t) { var d = $('#dit'); d.textContent = t; d.hidden = false; clearTimeout(minut); minut = setTimeout(function () { d.hidden = true; }, 3200); }
  function maths(b) { try { renderMathInElement(b, { delimiters: [{ left: '$$', right: '$$', display: false }, { left: '$', right: '$', display: false }], throwOnError: false }); } catch (e) {} }
  var nomClasse = function (c) { return (CLASSES.filter(function (x) { return x[0] === c; })[0] || ['', c])[1]; };

  /* ───────── Questions ───────── */
  function depuisNotion(id) {
    var un = function () { var q = N.question(id), b = q.choix.filter(function (c) { return c.bon; })[0].t; return { e: q.q, c: CHOIX[id] ? q.choix.map(function (c) { return c.t; }) : null, r: b + '. ' + q.ex }; };
    var A = un(), B = un(); for (var i = 0; i < 30 && B.e === A.e; i++) B = un();
    return { s: 'notion', id: id, A: A, B: B, pts: 1, l: 1 };
  }
  var texte = function (q, v) { return q.s === 'libre' ? { e: esc(v === 'B' && q.eB ? q.eB : q.e).replace(/\n/g, '<br>'), r: esc(v === 'B' && q.rB ? q.rB : q.r || '').replace(/\n/g, '<br>') } : q.s === 'starter' ? { e: q.e, r: q.r, f: q.f } : q[v]; };
  function enonce(q, v) {
    var t = texte(q, v);
    return t.e.replace(/(<br\s*\/?>\s*){2,}/g, '<br>') + (t.f ? '<br><img src="' + t.f.src + '" data-mm="' + t.f.mm + '" data-ratio="' + t.f.ratio + '" style="width:' + t.f.mm + 'mm" alt="">' : '') + (t.c ? '<br>' + t.c.map(function (c) { return '☐\u00a0' + c; }).join(' \u2003 ') : '');
  }
  var liste = function (k, v) { return k === 'q1' && v === 'B' ? E.q1.slice().reverse() : E[k]; };       // bande B : mêmes questions, ordre inversé
  var src = function (q) { return q.s === 'starter' ? 'Starter n°' + q.n + ' de ' + nomClasse(q.cl) + ', question ' + q.q : q.s === 'notion' ? 'Valeurs différentes en A et en B' : q.eB ? 'Écrite par vous, deux versions' : 'Écrite par vous'; };

  /* ───────── Colonne de gauche ───────── */
  function pastilles(k) { return '<div class="puces" data-k="' + k + '">' + COMP.map(function (c) { return '<button type="button" data-c="' + c + '" aria-pressed="' + (E[k].indexOf(c) >= 0) + '">' + c + '</button>'; }).join('') + '</div>'; }
  function items(k) {
    if (!E[k].length) return '<div class="vide">Aucune question pour l\'instant.</div>';
    return '<div class="items">' + E[k].map(function (q, i) {
      return '<div class="item" data-k="' + k + '" data-i="' + i + '"><span class="n">' + (i + 1) + '</span><div><div class="e">' + enonce(q, 'A') + '</div><div class="src">' + src(q) + '</div></div><div class="o">' + (i ? ico('haut', 'haut', 'Monter') : '') + (q.s === 'notion' ? ico('des', 'des', 'Tirer d\'autres valeurs') : q.s === 'libre' ? ico('edit', 'edit', 'Modifier') : '') + ico('suppr', 'suppr', 'Retirer') + '</div>' +
        '<div class="regl"><span class="pas"><button type="button" data-a="l-" aria-label="Une ligne de moins">−</button><b>' + q.l + '</b>' + (q.l > 1 ? 'lignes' : 'ligne') + '<button type="button" data-a="l+" aria-label="Une ligne de plus">+</button></span><span class="pas"><button type="button" data-a="p-" aria-label="Moins de points">−</button><b>' + (q.pts ? String(q.pts).replace('.', ',') : '–') + '</b>' + (q.pts > 1 ? 'points' : 'point') + '<button type="button" data-a="p+" aria-label="Plus de points">+</button></span></div></div>';
    }).join('') + '</div>';
  }
  var ajout = function (k) { return '<div class="ajout"><button type="button" class="btn clair" data-aj="starter" data-k="' + k + '">Piocher dans un Starter</button><button type="button" class="btn clair" data-aj="notion" data-k="' + k + '">Question toute prête</button><button type="button" class="btn clair" data-aj="libre" data-k="' + k + '">Écrire la mienne</button></div>'; };
  function gauche() {
    $('#colE').innerHTML = '<section class="bloc"><h2>L\'en-tête</h2><div class="champs" style="margin-top:10px"><label class="ch l2">Titre<input data-ch="titre" value="' + esc(E.titre) + '"></label><label class="ch">Classe<select data-ch="classe">' + CLASSES.map(function (c) { return '<option value="' + c[0] + '"' + (c[0] === E.classe ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select></label><label class="ch">Durée<input data-ch="duree" placeholder="20 min" value="' + esc(E.duree) + '"></label><label class="ch l2" style="grid-column:1/-1">Chapitre ou thème<input data-ch="theme" placeholder="Théorème de Pythagore" value="' + esc(E.theme) + '"></label></div><label class="coche" style="margin-top:8px"><input type="checkbox" id="ab"' + (E.ab ? ' checked' : '') + '>Deux versions, A et B</label></section>' +
      '<section class="bloc"><h2>La bande, sans calculatrice</h2><p>Questions du Starter, à découper et à ramasser avant de sortir la calculatrice.</p>' + items('q1') + ajout('q1') + '<div class="titc">Compétences évaluées</div>' + pastilles('c1') + '</section>' +
      '<section class="bloc"><h2>Le test, avec calculatrice</h2><p>Six lignes par défaut pour rédiger. Le test peut continuer au verso.</p>' + items('q2') + ajout('q2') + '<div class="titc">Compétences évaluées</div>' + pastilles('c2') + '</section>';
    maths($('#colE'));
  }

  /* ───────── Aperçu papier ───────── */
  var points = function (q) { return q.pts ? '<span class="pt">/ ' + String(q.pts).replace('.', ',') + '</span>' : ''; };
  var tabComp = function (c) { return c.length ? '<table class="comp"><tr><td>Compétences</td>' + NIVX.map(function (n) { return '<td style="width:24mm">' + n + '</td>'; }).join('') + '</tr>' + c.map(function (x) { return '<tr><td>' + x + '</td><td></td><td></td><td></td><td></td></tr>'; }).join('') + '</table>' : ''; };
  var ordre = function (c) { return COMP.filter(function (x) { return c.indexOf(x) >= 0; }); };
  var nomLigne = '<div class="nom">Nom, prénom&nbsp;:<span></span>Classe&nbsp;:<span class="c"></span></div>';
  var sousTitre = function (v) { return [nomClasse(E.classe), E.ab ? 'Version ' + v : ''].filter(Boolean).join(' · '); };
  function blocsApercu(v) {
    var b1 = E.q1.length ? '<div class="h"><span>' + esc(E.titre) + ' : questions courtes</span><small>' + sousTitre(v) + ' · calculatrice interdite</small></div>' + nomLigne + tabComp(ordre(E.c1)) + liste('q1', v).map(function (q, i) { return '<div class="q"><b>' + (i + 1) + '.</b><div class="t">' + enonce(q, v) + '</div>' + points(q) + '</div>' + Array(q.l + 1).join('<div class="l pt"></div>'); }).join('') : '';
    var b2 = ['<div class="h"><span>' + esc(E.titre) + (E.theme ? ' : ' + esc(E.theme) : '') + '</span><small>' + [sousTitre(v), esc(E.duree)].filter(Boolean).join(' · ') + ' · calculatrice autorisée</small></div>' + nomLigne + tabComp(ordre(E.c2))];
    E.q2.forEach(function (q, i) { b2.push('<div class="q"><b>' + (i + 1) + '.</b><div class="t">' + enonce(q, v) + '</div>' + points(q) + '</div><div class="l"></div>'); for (var k = 1; k < q.l; k++) b2.push('<div class="l"></div>'); });
    return [b1, b2];
  }
  var MM = 96 / 25.4, haut = 0;                          // haut : hauteur de la bande, en mm
  function page() { var c = document.createElement('div'), p = document.createElement('div'); c.className = 'cadrep'; p.className = 'papier'; c.appendChild(p); $('#pages').appendChild(c); var z = Math.min(1, ($('#pages').clientWidth - (innerWidth < 561 ? 16 : 32)) / (210 * MM)); c.style.width = 210 * MM * z + 'px'; c.style.height = 297 * MM * z + 'px'; p.style.transform = 'scale(' + z + ')'; return p; }
  function mettre(p, h) { var t = document.createElement('div'); t.innerHTML = h; maths(t); var d = document.createElement('div'); d.append.apply(d, Array.prototype.slice.call(t.childNodes)); p.appendChild(d); return d; }
  function apercu() {
    var P = $('#pages'), y = P.scrollTop; P.innerHTML = ''; if (!E.ab) ver = 'A';
    $('#seg').innerHTML = (E.ab ? ['A', 'B'] : ['A']).map(function (v) { return '<button type="button" data-v="' + v + '" aria-pressed="' + (v === ver) + '">' + (E.ab ? 'Version ' + v : 'Aperçu') + '</button>'; }).join('');
    haut = 0; ['A', 'B'].slice(0, E.ab ? 2 : 1).forEach(function (v) { if (!E.q1.length) return; var m = page(); m.style.height = 'auto'; m.style.overflow = 'visible'; m.style.transform = 'none'; var d = mettre(m, blocsApercu(v)[0]); haut = Math.max(haut, Math.ceil(d.offsetHeight / MM) + 4); P.innerHTML = ''; });
    var B = blocsApercu(ver), p = page(), num = 1, fond = function () { return p.offsetHeight - 10 * MM; };
    if (haut) { mettre(p, B[0]).style.height = haut + 'mm'; mettre(p, '<div class="coupe">à découper</div>'); }
    B[1].forEach(function (h) {
      var d = mettre(p, h);
      if (d.offsetTop + d.offsetHeight > fond() && p.childNodes.length > 1) {
        d.remove(); p = page(); num++;
        if (haut && num % 2 === 0) mettre(p, '<div class="blanc" style="height:' + (haut + 7) + 'mm">zone laissée vide, derrière la bande</div>');
        p.appendChild(d);
      }
    });
    var pts = E.q1.concat(E.q2).reduce(function (s, q) { return s + (q.pts || 0); }, 0);
    $('#compte').textContent = num + (num > 1 ? ' pages' : ' page') + (pts ? ' · ' + String(pts).replace('.', ',') + ' points' : '') + (haut > 150 ? ' · bande trop haute' : '');
    P.scrollTop = y;
    ['#bWord', '#bCorrige'].forEach(function (b) { $(b).disabled = !(E.q1.length + E.q2.length); });
  }
  function rendre() { $('#sTests').innerHTML = T.map(function (t) { return '<option value="' + t.id + '"' + (t === E ? ' selected' : '') + '>' + esc(nomClasse(t.classe) + ' · ' + t.titre + (t.theme ? ' · ' + t.theme : '')) + '</option>'; }).join(''); gauche(); apercu(); garder(); }

  /* ───────── Word ───────── */
  var TW = 56.7;                                         // twips par mm
  var wPts = function (q) { return q.pts ? '/ ' + String(q.pts).replace('.', ',') : ''; };
  function wQ(q, i, v, l) {
    var o = W.html(enonce(q, v), { pre: W.r(i + 1 + '.  ', { b: 1 }) + (q.pts ? '' : ''), par: { colle: 1, ap: 20, ind: 340, sus: 340 }, large: 9400 });
    if (q.pts) o = o.replace('</w:pPr>', '<w:tabs_/></w:pPr>').replace('<w:tabs_/>', '').replace('</w:p>', '<w:r><w:tab/></w:r>' + W.r(wPts(q), { sz: 19, c: '444444' }) + '</w:p>').replace('<w:keepLines/>', '<w:keepLines/><w:tabs><w:tab w:val="right" w:pos="10380"/></w:tabs>');
    for (var k = 0; k < q.l; k++) o += W.p('', { bord: 'bottom', suite: 1, ligne: l, ap: 0, colle: k < q.l - 1 && (q.l < 13 || !k) });
    return o;
  }
  var wComp = function (c) { return c.length ? W.table([{ h: 260, c: [{ w: 4200, x: W.r('Compétences', { b: 1, sz: 19 }) }].concat(NIVX.map(function (n) { return { w: 1550, al: 'center', x: W.r(n, { sz: 19 }) }; })) }].concat(c.map(function (x) { return { h: 260, c: [{ w: 4200, x: W.r(x, { b: 1, sz: 19 }) }].concat(NIVX.map(function () { return { w: 1550, x: '' }; })) }; }))) + W.p('', { ap: 0, ligne: 100 }) : ''; };
  var wNom = function () { return W.p(W.r('Nom, prénom : \t   Classe : \t'), { tabs: [['left', 7400, 'dot'], ['left', 10380, 'dot']], av: 90, ap: 110 }); };
  var wTete = function (g, d) { return W.p(W.r(g, { b: 1, sz: 25 }) + W.r('\t' + d, { sz: 20 }), { tabs: [['right', 10380]], ap: 0 }); };
  function sujet(v) {
    var c = '', H = Math.round(haut * TW);
    if (haut) {
      var b = wTete(E.titre + ' : questions courtes', sousTitre(v) + ' · calculatrice interdite') + wNom() + wComp(ordre(E.c1)) + liste('q1', v).map(function (q, i) { return wQ(q, i, v, 400); }).join('') + W.p('', { ap: 0, ligne: 20 });
      c += W.table([{ h: H, c: [{ w: 10400, bord: 0, haut: 1, x: b }] }], { marge: 0 }) + W.p(W.r('à découper', { sz: 17, c: '666666' }), { al: 'center', bord: 'top', trait: 'dashed', gros: 8, cb: '777777', av: 60, ap: 120, ligne: 220 });
    }
    c += wTete(E.titre + (E.theme ? ' : ' + E.theme : ''), [sousTitre(v), E.duree].filter(Boolean).join(' · ') + ' · calculatrice autorisée') + wNom() + wComp(ordre(E.c2)) + E.q2.map(function (q, i) { return wQ(q, i, v, 454); }).join('');
    return { corps: c, verso: haut ? H + 400 : 0 };
  }
  function corrige(v) {
    var bloc = function (t, L) { return L.length ? W.p(W.r(t, { b: 1, sz: 24, c: '4C2B7A' }), { av: 160, ap: 60, colle: 1 }) + L.map(function (q, i) { return W.html(enonce(q, v), { pre: W.r(i + 1 + '.  ', { b: 1 }), par: { colle: 1, ap: 20, ind: 340, sus: 340 }, large: 9400 }) + W.html(texte(q, v).r || 'Réponse à compléter.', { par: { ap: 40, ind: 700 }, pre: W.r('→ ', { b: 1, c: '1D6641' }) }) + W.p('', { ap: 0, ligne: 100 }); }).join('') : ''; };
    return { corps: wTete('Corrigé : ' + E.titre + (E.theme ? ', ' + E.theme : ''), sousTitre(v)) + bloc('Questions courtes', liste('q1', v)) + bloc('Test', E.q2), verso: 0 };
  }
  function telecharger(b, nom) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nom.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ') + '.docx'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(a.href); }, 5000); }
  var V = function () { return E.ab ? ['A', 'B'] : ['A']; }, nomF = function () { return nomClasse(E.classe) + ' ' + E.titre + (E.theme ? ' ' + E.theme : ''); };
  $('#bWord').onclick = function () { telecharger(W.fichier(V().map(sujet), E.titre), nomF()); dit('Le fichier Word est dans vos téléchargements.'); };
  $('#bCorrige').onclick = function () { telecharger(W.fichier(V().map(corrige), 'Corrigé ' + E.titre), nomF() + ' corrigé'); dit('Le corrigé est dans vos téléchargements.'); };

  /* ───────── Piocher dans un Starter ───────── */
  var lus = {};
  function lireStarter(cl, n) {
    var f = cl + 'lestarter' + n + '.html'; if (lus[f]) return lus[f];
    return lus[f] = new Promise(function (ok, non) {
      var i = document.createElement('iframe'); i.className = 'cache'; i.src = f; i.setAttribute('aria-hidden', 'true'); i.tabIndex = -1;
      var t = setTimeout(function () { i.remove(); non(); }, 12000);
      i.onload = function () {
        setTimeout(function () {
          clearTimeout(t); var w = i.contentWindow, Q, C;
          try { w.document.documentElement.removeAttribute('data-theme'); Q = w.eval('typeof Q!=="undefined"?Q:QUESTIONS'); C = w.document.querySelectorAll('#grid > *'); } catch (e) { i.remove(); return non(); }
          Promise.all(Array.prototype.map.call(Q, function (q, k) {
            var o = { s: 'starter', cl: cl, n: n, q: k + 1, e: q.e, r: q.a, t: q.t, pts: 1, l: 1 };
            if (/scratch|spreadsheet/.test(q.e + (q.f || ''))) return Object.assign(o, { non: 1 });
            var g = C[k] && Array.prototype.filter.call(C[k].querySelectorAll('.fig svg, .enonce svg, .fig img, .enonce img'), function (x) { return !x.closest('.katex'); })[0];
            if (!g) { if (q.f && /<table/.test(q.f)) o.e += '<br>' + q.f; else if (q.f) o.non = 1; return o; }
            o.e = o.e.replace(/<svg[\s\S]*?<\/svg>|<img[^>]*>/g, '');
            return dessin(g, w).then(function (d) { o.f = d; return o; }, function () { o.non = 1; return o; });
          })).then(function (L) { i.remove(); ok(L); });
        }, 250);
      };
      document.body.appendChild(i);
    });
  }
  function dessin(g, w) {                                // figure de la page → image nette, traits et couleurs compris
    return new Promise(function (ok, non) {
      var svg = g.localName === 'svg', vb = svg ? (g.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number) : [0, 0, g.naturalWidth, g.naturalHeight], src = g.src;
      if (!(vb[2] > 0 && vb[3] > 0)) return non();
      if (svg) {
        var c = g.cloneNode(true), a = g.querySelectorAll('*'), b = c.querySelectorAll('*'), P = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'opacity', 'fill-opacity', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'dominant-baseline'];
        Array.prototype.forEach.call(a, function (x, k) { var s = w.getComputedStyle(x); P.forEach(function (p) { var v = s.getPropertyValue(p); if (v) b[k].style.setProperty(p, v); }); if (/^t(ext|span)$/.test(x.localName)) b[k].style.fontFamily = 'Calibri, Carlito, Arial, sans-serif'; });
        c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', vb[2]); c.setAttribute('height', vb[3]); c.removeAttribute('style');
        src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c));
      }
      var im = new Image(); im.onerror = non;
      im.onload = function () { var z = Math.max(1, Math.min(4, 900 / vb[2])), k = document.createElement('canvas'), mm = Math.min(75, vb[2] * .2, 42 * vb[2] / vb[3]); k.width = vb[2] * z; k.height = vb[3] * z; var x = k.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, k.width, k.height); x.drawImage(im, 0, 0, k.width, k.height); ok({ src: k.toDataURL('image/png'), mm: Math.round(mm), ratio: vb[3] / vb[2] }); };
      im.src = src;
    });
  }
  var D = $('#dlg'), cible = 'q1';
  function mettreQ(q) { q.l = cible === 'q1' ? 1 : 6; if (cible === 'q2') q.pts = 2; E[cible].push(q); rendre(); }
  function dlgStarter() {
    var cl = E.classe, max = function () { return cl === '1erespe' ? 8 : 32; };
    D.innerHTML = '<div class="dlg"><h2>Piocher dans un Starter</h2><div class="rang"><label class="ch">Classe<select id="dC">' + CLASSES.map(function (c) { return '<option value="' + c[0] + '"' + (c[0] === cl ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select></label><label class="ch">Starter<select id="dN"></select></label></div><div class="liste" id="dL"></div><div class="fin"><button type="button" class="btn" data-fermer>Terminé</button></div></div>';
    var L = $('#dL'), tour = 0;
    function nums() { $('#dN').innerHTML = Array.from({ length: max() }, function (_, i) { return '<option value="' + (i + 1) + '">n°' + (i + 1) + '</option>'; }).join(''); }
    function charge() {
      var moi = ++tour, n = +$('#dN').value; L.innerHTML = '<p class="info">Lecture du Starter…</p>';
      lireStarter(cl, n).then(function (Q) {
        if (moi !== tour) return; L.innerHTML = Q.map(function (q, i) { return '<button type="button" data-i="' + i + '"' + (q.non ? ' disabled' : '') + '><small>' + (i + 1) + ' · ' + esc(q.t || '') + (q.non ? ' · à recopier à la main (blocs Scratch ou tableur)' : '') + '</small><br>' + enonce(q, 'A') + '</button>'; }).join(''); maths(L); L.scrollTop = 0;
        L.onclick = function (e) { var b = e.target.closest('button'); if (!b || b.disabled || b.classList.contains('mis')) return; mettreQ(JSON.parse(JSON.stringify(Q[+b.dataset.i]))); b.classList.add('mis'); };
      }, function () { if (moi === tour) L.innerHTML = '<p class="info">Ce Starter n\'a pas pu être lu.</p>'; });
    }
    nums(); $('#dC').onchange = function () { cl = this.value; nums(); charge(); }; $('#dN').onchange = charge; charge();
  }
  function dlgNotion() {
    var DOM = []; Object.keys(N.liste).forEach(function (x) { if (DOM.indexOf(N.liste[x].dom) < 0) DOM.push(N.liste[x].dom); });
    D.innerHTML = '<div class="dlg"><h2>Question toute prête</h2><p class="info" style="margin:0 0 12px">Les nombres sont tirés au hasard, différents dans les versions A et B. La correction suit toute seule.</p><div class="rang"><label class="ch">Domaine<select id="dD">' + DOM.map(function (d) { return '<option>' + d + '</option>'; }).join('') + '</select></label></div><div class="liste" id="dL"></div><div class="fin"><button type="button" class="btn" data-fermer>Terminé</button></div></div>';
    var L = $('#dL'), Q;
    function charge() { var ids = Object.keys(N.liste).filter(function (x) { return N.liste[x].dom === $('#dD').value; }); Q = ids.map(depuisNotion); L.innerHTML = Q.map(function (q, i) { return '<button type="button" data-i="' + i + '"><small>' + N.liste[q.id].nom + '</small><br>' + enonce(q, 'A') + '</button>'; }).join(''); maths(L); L.scrollTop = 0; }
    L.onclick = function (e) { var b = e.target.closest('button'); if (!b || b.classList.contains('mis')) return; mettreQ(Q[+b.dataset.i]); b.classList.add('mis'); };
    $('#dD').onchange = charge; charge();
  }
  function dlgLibre(i) {
    var q = i == null ? { s: 'libre', e: '', r: '', eB: '', rB: '' } : E[cible][i];
    var z = function (id, t, v, ph) { return '<label class="ch" style="flex-basis:46%">' + t + '<textarea id="' + id + '" placeholder="' + ph + '">' + esc(v || '') + '</textarea></label>'; };
    D.innerHTML = '<div class="dlg"><h2>' + (i == null ? 'Écrire une question' : 'Modifier la question') + '</h2><div class="rang">' + z('dE', E.ab ? 'Énoncé, version A' : 'Énoncé', q.e, 'Calculer $\\dfrac{3}{4} + \\dfrac{1}{2}$.') + (E.ab ? z('dEB', 'Énoncé, version B', q.eB, 'Vide : même question que la version A') : '') + z('dR', E.ab ? 'Correction, version A' : 'Correction', q.r, 'Pour le corrigé, facultatif') + (E.ab ? z('dRB', 'Correction, version B', q.rB, '') : '') + '</div><p class="info">Une formule s\'écrit entre deux dollars : $x^2$, $\\dfrac{a}{b}$, $\\sqrt{7}$. Dans Word, elle devient une équation modifiable.</p><div class="bloc" id="dV" style="margin:12px 0 0;min-height:56px"></div><div class="fin"><button type="button" class="btn clair" data-fermer>Annuler</button><button type="button" class="btn" id="dOk">' + (i == null ? 'Ajouter' : 'Enregistrer') + '</button></div></div>';
    var voir = function () { $('#dV').innerHTML = esc($('#dE').value).replace(/\n/g, '<br>') || '<span class="info">L\'énoncé s\'affiche ici.</span>'; maths($('#dV')); };
    $('#dE').oninput = voir; voir();
    $('#dOk').onclick = function () { if (!$('#dE').value.trim()) return $('#dE').focus(); q.e = $('#dE').value.trim(); q.r = $('#dR').value.trim(); if (E.ab) { q.eB = $('#dEB').value.trim(); q.rB = $('#dRB').value.trim(); } D.close(); if (i == null) mettreQ(q); else rendre(); };
  }
  D.addEventListener('click', function (e) { if (e.target === D || e.target.closest('[data-fermer]')) D.close(); });

  /* ───────── Gestes ───────── */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.aj) { cible = b.dataset.k; ({ starter: dlgStarter, notion: dlgNotion, libre: dlgLibre })[b.dataset.aj](); D.showModal(); return; }
    if (b.dataset.c) { var k = b.parentNode.dataset.k, i = E[k].indexOf(b.dataset.c); if (i < 0) E[k].push(b.dataset.c); else E[k].splice(i, 1); b.setAttribute('aria-pressed', i < 0); apercu(); garder(); return; }
    if (b.dataset.v) { ver = b.dataset.v; apercu(); return; }
    var it = b.closest('.item'); if (!it || !b.dataset.a) return;
    var L = E[it.dataset.k], n = +it.dataset.i, q = L[n]; cible = it.dataset.k;
    switch (b.dataset.a) {
      case 'haut': L.splice(n - 1, 0, L.splice(n, 1)[0]); break;
      case 'suppr': L.splice(n, 1); break;
      case 'des': var x = depuisNotion(q.id); q.A = x.A; q.B = x.B; break;
      case 'edit': dlgLibre(n); D.showModal(); return;
      case 'l-': q.l = Math.max(0, q.l - 1); break; case 'l+': q.l = Math.min(25, q.l + 1); break;
      case 'p-': q.pts = Math.max(0, (q.pts || 0) - .5); break; case 'p+': q.pts = Math.min(20, (q.pts || 0) + .5); break;
    }
    rendre(); var f = document.querySelector('.item[data-k="' + cible + '"][data-i="' + n + '"] [data-a="' + b.dataset.a + '"]'); if (f) f.focus({ preventScroll: true });
  });
  document.addEventListener('input', function (e) { var c = e.target.dataset.ch; if (c) { E[c] = e.target.value; apercu(); garder(); var o = $('#sTests').selectedOptions[0]; if (o) o.textContent = nomClasse(E.classe) + ' · ' + E.titre + (E.theme ? ' · ' + E.theme : ''); } if (e.target.id === 'ab') { E.ab = e.target.checked; rendre(); } });
  $('#sTests').onchange = function () { var v = this.value; E = T.filter(function (t) { return t.id === v; })[0]; ver = 'A'; rendre(); };
  $('#bNouveau').onclick = function () { var n = neuf(); n.classe = E.classe; n.c1 = E.c1.slice(); n.c2 = E.c2.slice(); T.unshift(n); E = n; ver = 'A'; rendre(); };
  $('#bCopier').onclick = function () { var n = JSON.parse(JSON.stringify(E)); n.id = neuf().id; n.titre += ' (copie)'; T.unshift(n); E = n; rendre(); };
  $('#bSuppr').onclick = function () { if (!confirm('Supprimer « ' + E.titre + ' » ?')) return; T = T.filter(function (t) { return t !== E; }); if (!T.length) T = [neuf()]; E = T[0]; rendre(); };
  var att; addEventListener('resize', function () { clearTimeout(att); att = setTimeout(apercu, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(apercu);
  rendre();
})();
