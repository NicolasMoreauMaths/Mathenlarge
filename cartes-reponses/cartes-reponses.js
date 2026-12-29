/* ═══════════════════════════════════════════════════════════════
   cartes-reponses.js — page du professeur « Cartes-réponses » (cartes-reponses.html)

   Chaque élève lève une carte en papier, la lettre choisie en haut. La caméra lit toute la classe d'un coup.
     1. préparer une série (questions de notions.js, ou écrites à la main) ;
     2. la projeter ;
     3. lire les cartes : avec le téléphone relié par un code (liaison.js), ou avec cet appareil seul ;
     4. voir combien ont juste, et surtout quelle erreur revient le plus.
   Une réponse = un numéro de carte et une lettre. La séance vit dans sessionStorage et disparaît à la fin.
   Seules les questions préparées sont gardées (localStorage « mel-cartes-series »).
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var N = window.MelNotions, LET = 'ABCD', NB = 35, CLE = 'mel-cartes-series', CLE_S = 'mel-cartes-seance';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var s_ = function (n, m, p) { return n + ' ' + (n > 1 ? p || m + 's' : m); };
  function lireJ(z, k, d) { try { return JSON.parse(z.getItem(k)) || d; } catch (e) { return d; } }
  function garderJ(z, k, v) { try { if (v == null) z.removeItem(k); else z.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function maths(b) { try { renderMathInElement(b, { delimiters: [{ left: '$', right: '$', display: false }], throwOnError: false }); } catch (e) {}
    // « fait-on », « combien y a-t-il » ne se coupent pas en fin de ligne
    var w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), L = [], t; while ((t = w.nextNode())) if (/[a-zà-ÿ]-[a-zà-ÿ]/i.test(t.data) && !t.parentNode.closest('.katex,svg,button')) L.push(t);
    L.forEach(function (x) { var f = document.createElement('span'); f.innerHTML = esc(x.data).replace(/[a-zà-ÿ]+(-[a-zà-ÿ]+)+/gi, '<span class="ins">$&</span>'); x.replaceWith.apply(x, Array.from(f.childNodes)); });
  }
  var minuterie; function dire(t) { var d = $('#dit'); d.textContent = t; d.classList.add('vu'); clearTimeout(minuterie); minuterie = setTimeout(function () { d.classList.remove('vu'); }, 3200); }
  var ICO = {
    haut: '<path d="M6 15l6-6 6 6"/>', bas: '<path d="M6 9l6 6 6-6"/>', tirer: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>', oter: '<path d="M6 6l12 12M18 6L6 18"/>',
    crayon: '<path d="M5 19l1-4L16.5 4.5l3 3L9 18z"/>', plein: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', tel: '<rect x="7" y="3" width="10" height="18" rx="2.2"/><path d="M11 18h2"/>', ecran: '<rect x="3" y="4" width="18" height="12" rx="1.6"/><path d="M8 20h8M12 16v4"/>', camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.4"/>', lampe: '<path d="M13 3L6 13h5l-1 8 8-11h-6z"/>', fleche: '<path d="M5 12h14M13 6l6 6-6 6"/>', coche: '<path d="M5 13l4 4L19 7"/>'
  };
  var ico = function (n) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + ICO[n] + '</svg>'; };

  /* ═════════ Les cartes en papier ═════════ */
  function dessinCarte(n, L, H, M) {             // en millimètres
    var c = M / 7, x = (L - M) / 2, y = (H - M) / 2, m = MOTIFS_CARTES[n - 1], o = '<rect x="' + x + '" y="' + y + '" width="' + M + '" height="' + M + '"/>';
    // les cases blanches en un seul tracé : pas de filet entre deux voisines
    o += '<path fill="#fff" d="'; for (var i = 0; i < 25; i++) if (!(m >>> i & 1)) o += 'M' + (x + c * (i % 5 + 1) - .05) + ' ' + (y + c * ((i / 5 | 0) + 1) - .05) + 'h' + (c + .1) + 'v' + (c + .1) + 'h' + -(c + .1) + 'z'; o += '"/>';
    var t = function (l, a, b, r) { return '<text transform="translate(' + a + ' ' + b + ') rotate(' + r + ')" text-anchor="middle" font-size="6.6" font-weight="700" fill="#5d6470" dy="2.3">' + l + '</text>'; }, k = 7;
    o += t('A', L / 2, k, 0) + t('B', L - k, H / 2, 90) + t('C', L / 2, H - k, 180) + t('D', k, H / 2, -90);
    o += '<text x="' + (L - 8) + '" y="10.5" text-anchor="end" font-size="5.2" font-weight="600" fill="#5d6470">' + n + '</text><text transform="translate(8 ' + (H - 10.5) + ') rotate(180)" text-anchor="end" font-size="5.2" font-weight="600" fill="#5d6470">' + n + '</text>';
    return '<svg xmlns="http://www.w3.org/2000/svg" class="carte-p" viewBox="0 0 ' + L + ' ' + H + '" style="width:' + L + 'mm;height:' + H + 'mm" font-family="\'Plus Jakarta Sans\',sans-serif">' + o + '</svg>';
  }
  var impr = { f: 'A5', de: 1, a: NB };
  function vueCartes() {
    $('#vue').innerHTML = '<div class="deux-col"><section class="carte"><h1>Imprimer les cartes</h1><p class="chapo">Un jeu sert toute l’année, dans toutes les classes. Chaque élève prend une carte et garde son numéro pour la séance.</p>' +
      '<fieldset class="choix"><legend>Taille</legend><label><input type="radio" name="f" value="A5"' + (impr.f === 'A5' ? ' checked' : '') + '><span><b>Moitié de feuille</b><small>Deux cartes par page A4. Pour une salle de classe ordinaire.</small></span></label><label><input type="radio" name="f" value="A4"' + (impr.f === 'A4' ? ' checked' : '') + '><span><b>Grande carte carrée</b><small>Une carte par page A4. Pour une salle très profonde.</small></span></label></fieldset>' +
      '<div class="ligne"><label class="champ">De la carte <input type="number" id="de" min="1" max="' + NB + '" value="' + impr.de + '"></label><label class="champ">à la carte <input type="number" id="a" min="1" max="' + NB + '" value="' + impr.a + '"></label></div>' +
      '<p class="muet" id="combien"></p><button type="button" class="btn fort grand" id="impr">Imprimer</button>' +
      '<ul class="conseils"><li>Papier épais (160 g ou plus) si possible, recto seulement.</li><li>Échelle 100 %, sans « ajuster à la page ».</li><li>Pas de plastification brillante : les reflets cachent le motif.</li></ul></section><section class="apercu-c" id="apercuC" aria-label="Aperçu"></section></div>';
    function maj() {
      impr.f = $('input[name=f]:checked').value; impr.de = Math.min(NB, Math.max(1, +$('#de').value || 1)); impr.a = Math.min(NB, Math.max(impr.de, +$('#a').value || NB));
      var n = impr.a - impr.de + 1, p = impr.f === 'A5' ? Math.ceil(n / 2) : n; $('#combien').textContent = s_(n, 'carte') + ', ' + s_(p, 'page') + ' A4.';
      $('#apercuC').innerHTML = dessinCarte(impr.de, impr.f === 'A5' ? 210 : 210, impr.f === 'A5' ? 148 : 210, impr.f === 'A5' ? 112 : 160) + '<p>La réponse est la lettre tenue <b>en haut</b>. Les lettres sont petites et chaque motif est différent : le voisin ne peut pas copier.</p>';
    }
    $('#vue').oninput = maj; maj();
    $('#impr').onclick = function () {
      maj(); var h = '', A5 = impr.f === 'A5';
      for (var n = impr.de; n <= impr.a; n += A5 ? 2 : 1) h += '<div class="page-p ' + (A5 ? 'a5' : 'a4') + '">' + (A5 ? dessinCarte(n, 210, 148.5, 112) + (n < impr.a ? dessinCarte(n + 1, 210, 148.5, 112) : '') + '<i class="coupe"></i>' : dessinCarte(n, 210, 210, 160) + '<i class="coupe"></i>') + '</div>';
      $('#papier').innerHTML = h; (document.fonts && document.fonts.ready || Promise.resolve()).then(function () { window.print(); });
    };
  }

  /* ═════════ Préparer une série ═════════ */
  var NIV = [['6eme', '6e'], ['5eme', '5e'], ['4eme', '4e'], ['3eme', '3e'], ['2nde', '2de'], ['1erestc', '1re TC'], ['1erespe', '1re spé']];
  var mem = lireJ(localStorage, CLE, {}), serie = Array.isArray(mem.q) ? mem.q : [], classe = mem.classe || '4eme', rangees = mem.rangees || [];
  function memoriser() { garderJ(localStorage, CLE, { q: serie, classe: classe, rangees: rangees }); }
  function notionsDe(c) {
    return Object.keys(N.liste).filter(function (id) { return N.liste[id].ou.some(function (x) { return x[0].indexOf(c + ':') === 0; }); });
  }
  function tirer(id, pas) {
    for (var t = 0; t < 12; t++) {
      var q = N.question(id, { figures: true, toutes: true }); if (!q) return null; if (pas && pas.indexOf(q.q) === 0 && (!q.fig || pas.indexOf(q.fig) > 0)) continue;
      var C = q.choix; if (C.length > 4) C = C.filter(function (c) { return c.bon; }).concat(C.filter(function (c) { return !c.bon; }).slice(0, 3)).sort(function () { return Math.random() - .5; });
      return { id: id, q: q.q + (q.fig ? '<div class="q-fig">' + q.fig + '</div>' : ''), choix: C, ex: q.ex || '' };
    }
    return tirer(id);
  }
  function carteQ(x, i) {
    return '<li class="q-carte" data-i="' + i + '"><div class="q-tete"><b>' + (i + 1) + '</b><span>' + esc(x.id ? N.liste[x.id] ? N.liste[x.id].nom : 'Question' : 'Ma question') + '</span><div class="q-act">' +
      (i ? '<button type="button" data-a="haut" aria-label="Monter" title="Monter">' + ico('haut') + '</button>' : '') + (i < serie.length - 1 ? '<button type="button" data-a="bas" aria-label="Descendre" title="Descendre">' + ico('bas') + '</button>' : '') +
      (x.id ? '<button type="button" data-a="tirer" class="texte" title="Même notion, autres nombres">' + ico('tirer') + 'En changer</button>' : '') + '<button type="button" data-a="crayon" aria-label="Modifier" title="Modifier">' + ico('crayon') + '</button><button type="button" data-a="oter" aria-label="Retirer" title="Retirer">' + ico('oter') + '</button></div></div>' +
      '<div class="q-enonce">' + x.q + '</div><ol class="q-choix">' + x.choix.map(function (c, k) { return '<li class="' + (c.bon ? 'bon' : '') + '"><i>' + LET[k] + '</i><span>' + c.t + '</span></li>'; }).join('') + '</ol></li>';
  }
  function vueSerie() {
    var L = notionsDe(classe), D = [];
    L.forEach(function (id) { var d = N.liste[id].dom; if (D.indexOf(d) < 0) D.push(d); });
    $('#vue').innerHTML = '<div class="prep"><section class="carte pioche"><h2>Choisir des notions</h2><div class="niveaux" role="group" aria-label="Classe">' + NIV.map(function (n) { return '<button type="button" data-n="' + n[0] + '" aria-pressed="' + (n[0] === classe) + '">' + n[1] + '</button>'; }).join('') + '</div>' +
      '<p class="muet">Touchez une notion pour ajouter une question.</p>' + D.map(function (d) { return '<h3>' + esc(d) + '</h3><div class="notions">' + L.filter(function (id) { return N.liste[id].dom === d; }).map(function (id) { var k = serie.filter(function (q) { return q.id === id; }).length; return '<button type="button" data-id="' + id + '"><span>' + esc(N.liste[id].nom) + '</span>' + (k ? '<b>' + k + '</b>' : '<em>+</em>') + '</button>'; }).join('') + '</div>'; }).join('') +
      '</section><section class="serie"><div class="serie-t"><h1>Ma série</h1><div class="serie-b"><button type="button" class="btn" id="hasard">5 questions au hasard</button><button type="button" class="btn" id="mienne">Écrire ma question</button>' + (serie.length ? '<button type="button" class="btn" id="ranger">Garder</button>' : '') + (rangees.length ? '<button type="button" class="btn" id="ouvrir">Mes séries (' + rangees.length + ')</button>' : '') + (serie.length ? '<button type="button" class="btn" id="vider">Tout retirer</button>' : '') + '</div></div>' +
      (serie.length ? '<ol class="q-liste">' + serie.map(carteQ).join('') + '</ol>' : '<div class="vide"><div class="vide-c">' + [3, 12, 27].map(function (n) { return dessinCarte(n, 148, 148, 112); }).join('') + '</div><h2>Une question au tableau, trente réponses d’un coup</h2><p>Chaque élève lève sa carte, vous balayez la classe avec le téléphone, et vous voyez tout de suite quelle erreur revient.</p><p>Choisissez des notions à gauche pour commencer.</p></div>') + '</section></div>' +
      (serie.length ? '<div class="lancer"><span>' + s_(serie.length, 'question') + '</span><button type="button" class="btn fort grand" id="go">Lancer la série' + ico('fleche') + '</button></div>' : '');
    maths($('.serie'));
  }
  function clicSerie(e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.n) { classe = b.dataset.n; }
    else if (b.dataset.id) { var q = tirer(b.dataset.id); if (q) { serie.push(q); memoriser(); var y = $('.pioche').scrollTop; vueSerie(); $('.pioche').scrollTop = y; var d = $('.q-liste li:last-child'); if (d && innerWidth > 900) d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); else dire('Question ajoutée : ' + N.liste[b.dataset.id].nom); var r = $('[data-id="' + b.dataset.id + '"]'); if (r) r.focus({ preventScroll: true }); } return; }
    else if (b.dataset.a) {
      var i = +b.closest('.q-carte').dataset.i, a = b.dataset.a;
      if (a === 'haut' || a === 'bas') { var j = i + (a === 'haut' ? -1 : 1), t = serie[i]; serie[i] = serie[j]; serie[j] = t; }
      else if (a === 'oter') serie.splice(i, 1); else if (a === 'tirer') serie[i] = tirer(serie[i].id, serie[i].q) || serie[i]; else return ecrire(i);
    }
    else if (b.id === 'hasard') { var L = notionsDe(classe).sort(function () { return Math.random() - .5; }).slice(0, 5); L.forEach(function (id) { var q = tirer(id); if (q) serie.push(q); }); }
    else if (b.id === 'mienne') return ecrire(-1);
    else if (b.id === 'vider') { var avant = serie; serie = []; memoriser(); vueSerie(); return annulable('Série vidée.', function () { serie = avant; }); }
    else if (b.id === 'ranger') return ranger(); else if (b.id === 'ouvrir') return ouvrirRangees(); else if (b.id === 'go') return lancer(); else return;
    memoriser(); vueSerie();
  }
  function annulable(t, f) { var d = $('#dit'); dire(t); var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Annuler'; b.onclick = function () { f(); memoriser(); vueSerie(); d.classList.remove('vu'); }; d.append(' ', b); clearTimeout(minuterie); minuterie = setTimeout(function () { d.classList.remove('vu'); }, 7000); }
  function boite(h, large) { var B = $('#boite'); B.className = large ? 'large' : ''; B.innerHTML = h; B.onclick = function (e) { if (e.target === B || e.target.closest('[data-non]')) B.close(); }; if (!B.open) B.showModal(); return B; }
  function ranger() {
    var B = boite('<form method="dialog"><h2>Garder cette série</h2><label class="champ">Son nom<input id="nomS" maxlength="60" required placeholder="Fractions, 4e, avant le test"></label><p class="muet">Gardée sur cet ordinateur : les questions seulement, jamais les réponses des élèves.</p><div class="fin-b"><button type="button" class="btn" data-non>Annuler</button><button class="btn fort">Garder</button></div></form>');
    $('form', B).onsubmit = function () { var n = $('#nomS').value.trim(); rangees = rangees.filter(function (r) { return r.nom !== n; }); rangees.unshift({ nom: n, q: serie, classe: classe }); memoriser(); vueSerie(); dire('Série gardée.'); };
  }
  function ouvrirRangees() {
    var B = boite('<h2>Mes séries</h2><ul class="rangees">' + rangees.map(function (r, i) { return '<li><button type="button" class="ouvre" data-o="' + i + '"><b>' + esc(r.nom) + '</b><span>' + s_(r.q.length, 'question') + '</span></button><button type="button" class="oter" data-x="' + i + '" aria-label="Supprimer ' + esc(r.nom) + '">' + ico('oter') + '</button></li>'; }).join('') + '</ul><div class="fin-b"><button type="button" class="btn" data-non>Fermer</button></div>');
    $('.rangees', B).onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.o) { serie = JSON.parse(JSON.stringify(rangees[+b.dataset.o].q)); classe = rangees[+b.dataset.o].classe || classe; B.close(); } else { rangees.splice(+b.dataset.x, 1); if (rangees.length) ouvrirRangees(); else B.close(); } memoriser(); vueSerie(); };
  }
  /* Une question à soi : texte simple, formules entre deux $ */
  function ecrire(i) {
    var x = i < 0 ? { q: '', choix: [{ t: '', bon: true }, { t: '' }, { t: '' }, { t: '' }], ex: '' } : JSON.parse(JSON.stringify(serie[i])), figure = /<(svg|img|table|div)/i.test(x.q), brut = function (h) { var d = document.createElement('div'); d.innerHTML = String(h || '').replace(/<br\s*\/?>/gi, '\n'); return d.textContent; };
    while (x.choix.length < 4) x.choix.push({ t: '' });
    var B = boite('<form><h2>' + (i < 0 ? 'Écrire ma question' : 'Modifier la question') + '</h2>' + (figure ? '<div class="q-enonce fig">' + x.q + '</div><p class="muet">L’énoncé contient une figure : il reste comme il est. Vous pouvez changer les réponses.</p>' : '<label class="champ">La question<textarea id="eQ" rows="3" required>' + esc(brut(x.q)) + '</textarea></label>') +
      '<p class="muet">Pour une formule, entourez-la de deux $ : <code>$\\dfrac{3}{4}$</code>, <code>$x^2$</code>, <code>$\\sqrt{16}$</code>.</p><fieldset class="ecrit"><legend>De 2 à 4 réponses. Cochez la bonne.</legend>' + x.choix.map(function (c, k) { return '<div class="e-l"><label class="e-bon" title="Bonne réponse"><input type="radio" name="bon" value="' + k + '"' + (c.bon ? ' checked' : '') + '><i>' + LET[k] + '</i></label><input class="e-t" aria-label="Réponse ' + LET[k] + '" value="' + esc(brut(c.t)) + '"><input class="e-p" aria-label="D’où vient l’erreur ' + LET[k] + '" placeholder="D’où vient cette erreur ? (facultatif)" value="' + esc(brut(c.pourquoi)) + '"></div>'; }).join('') + '</fieldset><label class="champ">Explication (facultatif)<textarea id="eX" rows="2">' + esc(brut(x.ex)) + '</textarea></label><div class="apercu-e" id="apE"></div><p class="ko" id="eKo" role="alert"></p><div class="fin-b"><button type="button" class="btn" data-non>Annuler</button><button class="btn fort">' + (i < 0 ? 'Ajouter' : 'Enregistrer') + '</button></div></form>', true);
    var F = $('form', B), html = function (t) { return esc(t.trim()).replace(/\n/g, '<br>'); };
    function lire() {
      var bon = +(new FormData(F).get('bon')), C = [];
      $$('.e-l', F).forEach(function (l, k) { var t = $('.e-t', l).value; if (t.trim()) C.push({ t: html(t), bon: k === bon, pourquoi: k === bon ? '' : html($('.e-p', l).value) }); });
      return { id: i < 0 ? '' : x.id, q: figure ? x.q : html($('#eQ').value), choix: C, ex: html($('#eX').value) };
    }
    F.oninput = function () { F.querySelectorAll('.e-l').forEach(function (l) { $('.e-p', l).style.visibility = $('input[type=radio]', l).checked ? 'hidden' : ''; }); var q = lire(), A = $('#apE'); A.innerHTML = '<div class="q-enonce">' + q.q + '</div><ol class="q-choix">' + q.choix.map(function (c, k) { return '<li class="' + (c.bon ? 'bon' : '') + '"><i>' + LET[k] + '</i><span>' + c.t + '</span></li>'; }).join('') + '</ol>'; A.hidden = !q.q && !q.choix.length; maths(A); };
    F.oninput();
    F.onsubmit = function (e) {
      e.preventDefault(); var q = lire(), T = q.choix.map(function (c) { return c.t; });
      var ko = !q.q ? 'Il manque la question.' : q.choix.length < 2 ? 'Il faut au moins deux réponses.' : !q.choix.some(function (c) { return c.bon; }) ? 'La réponse cochée est vide.' : new Set(T).size < T.length ? 'Deux réponses sont identiques.' : '';
      $('#eKo').textContent = ko; if (ko) return; if (i < 0) serie.push(q); else serie[i] = q; memoriser(); B.close(); vueSerie();
    };
  }

  /* ═════════ La séance ═════════
     S = { Q, i, n, e, lus:[{n°:r}], nb, abs, code, seul } ; e : 'question' | 'resultat' | 'bilan' */
  var S = null, cam = null, arretL = null, derniereCmd = '', dernierLu = '';
  function garderS() { garderJ(sessionStorage, CLE_S, S); }
  var lusIci = function () { return S.lus[S.i] || (S.lus[S.i] = {}); };
  function attendus() { var L = []; for (var n = 1; n <= S.nb; n++) if (S.abs.indexOf(n) < 0) L.push(n); return L; }
  function manquants() { var R = lusIci(); return attendus().filter(function (n) { return R[n] == null; }); }
  function nbLus() { return Object.keys(lusIci()).length; }
  function comptes(i) { var c = [0, 0, 0, 0], R = S.lus[i] || {}; Object.keys(R).forEach(function (n) { c[R[n]]++; }); return c; }
  function erreurFrequente(q, c) { // la mauvaise réponse la plus choisie, si elle revient au moins 2 fois
    var m = 1, k = -1; q.choix.forEach(function (x, i) { if (!x.bon && c[i] > m) { m = c[i]; k = i; } }); return k;
  }

  function lancer() {
    var nb = +lireJ(localStorage, 'mel-cartes-nb', 30) || 30;
    var B = boite('<h2>Lancer la série</h2><label class="champ nb">Combien de cartes distribuées ?<input type="number" id="nbC" min="1" max="' + NB + '" value="' + nb + '"></label><p class="muet">Les cartes 1 à ' + '<span id="nbT">' + nb + '</span>. Un numéro absent se retire d’un clic pendant la séance.</p><div class="modes"><button type="button" data-m="lie">' + ico('ecran') + ico('tel') + '<b>Tableau et téléphone</b><span>La question est projetée, vous circulez avec le téléphone.</span></button><button type="button" data-m="seul">' + ico('camera') + '<b>Cet appareil seul</b><span>Il montre la question et lit les cartes avec sa caméra. Sans Internet.</span></button></div><div id="suiteL"></div><div class="fin-b"><button type="button" class="btn" data-non>Annuler</button></div>', true);
    $('#nbC').oninput = function () { $('#nbT').textContent = this.value; };
    $('.modes', B).onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return; nb = Math.min(NB, Math.max(1, +$('#nbC').value || 30)); garderJ(localStorage, 'mel-cartes-nb', nb);
      S = { Q: JSON.parse(JSON.stringify(serie)), i: 0, n: 1, e: 'question', lus: [], nb: nb, abs: [], code: '', seul: b.dataset.m === 'seul' };
      if (S.seul) { B.close(); return ouvrirScene(); }
      relier(B);
    };
  }
  async function relier(B) {
    var z = $('#suiteL', B); z.innerHTML = '<p class="muet">Connexion…</p>'; $('.modes', B).hidden = true;
    try { if (!await Liaison.connecte()) return identifier(B, z); S.code = await Liaison.ouvrir(messageL()); }
    catch (e) {
      console.warn(e); var regle = e.code === 'permission-denied';
      z.innerHTML = '<p class="alerte">' + (regle ? 'Le téléphone ne peut pas encore être relié : les règles Firebase des cartes-réponses ne sont pas publiées.' : 'Pas de réponse d’Internet.') + ' Vous pouvez continuer avec un seul appareil.</p><div class="ligne"><button type="button" class="btn fort" id="secours">Continuer avec cet appareil seul</button><button type="button" class="btn" id="encore">Réessayer</button></div>';
      $('#secours').onclick = function () { S.seul = true; B.close(); ouvrirScene(); }; $('#encore').onclick = function () { relier(B); }; return;
    }
    B.close(); ouvrirScene(); montrerCode();
  }
  function identifier(B, z) {
    z.innerHTML = '<form class="ident"><p>Connectez-vous avec le compte de votre espace professeur.</p><label class="champ">Adresse e-mail<input type="email" id="lM" autocomplete="username" required></label><label class="champ">Mot de passe<input type="password" id="lP" autocomplete="current-password" required></label><p class="ko" role="alert"></p><button class="btn fort">Se connecter</button></form>';
    $('form', z).onsubmit = function (e) { e.preventDefault(); Liaison.connexion($('#lM').value.trim(), $('#lP').value).then(function () { relier(B); }, function (x) { $('.ko', z).textContent = /network/.test(x.code || x.message) ? 'Pas de réponse d’Internet.' : 'Adresse ou mot de passe incorrect.'; }); };
  }
  function pourTel(q) { var s = JSON.stringify({ q: q.q, choix: q.choix, ex: q.ex }); return s.length < 60000 ? s : JSON.stringify({ q: q.q.replace(/<svg[\s\S]*?<\/svg>|<img[^>]*>/gi, ''), choix: q.choix.map(function (c) { return { t: c.t.replace(/<svg[\s\S]*?<\/svg>/gi, '(figure)'), bon: c.bon, pourquoi: c.pourquoi }; }), ex: q.ex }); }
  function messageL() { return { n: S.n, e: S.e, q: JSON.stringify(Object.assign(JSON.parse(pourTel(S.Q[S.i])), { rang: S.i + 1, total: S.Q.length })), nb: S.nb, abs: S.abs }; }
  function diffuser() { if (!S || !S.code) return; Liaison.dire(S.code, messageL()).catch(function (e) { console.warn(e); dire('Le téléphone n’a pas reçu la suite. Vérifiez Internet.'); }); }
  function ecouterTel() {
    if (!S.code || arretL) return;
    Liaison.suivre(S.code, function (d, local) {
      if (!S || !d || local) return;
      if (d.lu && d.lu !== dernierLu) {
        dernierLu = d.lu; var L; try { L = JSON.parse(d.lu); } catch (e) { return; }
        if (!S.tel) { S.tel = 1; var B = $('#boite'); if (B.open && B.classList.contains('code')) B.close(); dire('Téléphone relié.'); }
        if (L.n === S.n && L.r && S.e === 'question') { var R = {}; Object.keys(L.r).forEach(function (k) { var n = +k, r = +L.r[k]; if (n >= 1 && n <= 40 && r >= 0 && r < 4 && n % 1 === 0 && r % 1 === 0) R[n] = r; }); S.lus[S.i] = R; retirerAbs(R); majLus(); garderS(); }
      }
      if (d.cmd && d.cmd !== derniereCmd) { derniereCmd = d.cmd; var c = d.cmd.split(':'); if (+c[1] === S.n) ordre(c[0]); }
    }, function (e) { console.warn(e); dire('La liaison avec le téléphone est coupée.'); arretL = null; }).then(function (f) { arretL = f; }).catch(function () { dire('Pas de réponse d’Internet.'); });
  }
  function retirerAbs(R) { S.abs = S.abs.filter(function (n) { return R[n] == null; }); }

  function ordre(o) {
    if (!S) return;
    if (o === 'montrer' && S.e === 'question') S.e = 'resultat';
    else if (o === 'relire' && S.e === 'resultat') { S.e = 'question'; }
    else if (o === 'suite') { if (S.i < S.Q.length - 1) { S.i++; S.n++; S.e = 'question'; } else S.e = 'bilan'; }
    else if (o === 'retour' && (S.i || S.e === 'bilan')) { if (S.e === 'bilan') S.e = 'resultat'; else { S.i--; S.n++; S.e = Object.keys(S.lus[S.i] || {}).length ? 'resultat' : 'question'; } }
    else return;
    garderS(); diffuser(); peindre();
  }
  function ouvrirScene() {
    garderS(); $('#scene').hidden = false; document.body.classList.add('en-scene'); derniereCmd = dernierLu = '';
    peindre(); ecouterTel();
    if (!S.seul && document.documentElement.requestFullscreen && navigator.userActivation && navigator.userActivation.isActive) document.documentElement.requestFullscreen().catch(function () {});
  }
  function fermerScene() {
    if (cam) { cam.arreter(); cam = null; } if (arretL) { arretL(); arretL = null; } if (S && S.code) { var c = S.code; Liaison.connecte().then(function () { return Liaison.fermer(c); }).catch(function (e) { console.warn(e); }); }
    S = null; garderS(); $('#scene').hidden = true; $('#scene').innerHTML = ''; document.body.classList.remove('en-scene'); if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); aller('serie');
  }
  function montrerCode() {
    var u = location.origin + location.pathname + (/[?&]emulateur=1\b/.test(location.search) ? '?emulateur=1' : '') + '#tel=' + S.code, q = qrcode(0, 'M'); q.addData(u); q.make();
    var B = boite('<h2>Relier le téléphone</h2><div class="qr">' + q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }) + '</div><p>Visez ce carré avec l’appareil photo du téléphone, puis ouvrez le lien. Cette fenêtre se ferme toute seule.</p><p class="muet">Sans QR code : <b>mathenlarge.fr/cartes-reponses.html#tel=' + S.code + '</b></p><div class="fin-b"><button type="button" class="btn" data-non>Fermer</button></div>'); B.classList.add('code');
  }

  /* ---------- L'écran projeté (ou l'appareil seul) ---------- */
  var petit = function () { return matchMedia('(max-width:820px)').matches; };
  function barres(q, c) {
    var t = c.reduce(function (a, b) { return a + b; }, 0);
    return '<ol class="reponses n' + q.choix.length + '">' + q.choix.map(function (x, k) { var p = t ? Math.round(100 * c[k] / t) : 0; return '<li class="' + (S.e === 'resultat' ? x.bon ? 'bon' : 'pas' : '') + '"><i>' + LET[k] + '</i><span class="r-t">' + x.t + '</span>' + (S.e === 'resultat' && t ? '<span class="r-n"><b>' + c[k] + '</b></span><em style="--p:' + p + '%"></em>' : '') + '</li>'; }).join('') + '</ol>';
  }
  function retourE(q, c) {
    var t = c.reduce(function (a, b) { return a + b; }, 0), k = erreurFrequente(q, c), b = q.choix.findIndex(function (x) { return x.bon; });
    return '<div class="retour">' + (t ? '<p class="score"><b>' + c[b] + '</b> sur ' + t + ' ont juste.</p>' : '') + (k >= 0 ? '<div class="err"><p><b>L’erreur qui revient : ' + LET[k] + '</b> (' + s_(c[k], 'carte') + ')</p>' + (q.choix[k].pourquoi ? '<p>' + q.choix[k].pourquoi + '</p>' : '') + '</div>' : '') + (q.ex ? '<div class="expl"><p><b>Explication</b></p><p>' + q.ex + '</p></div>' : '') + '</div>';
  }
  function peindre() {
    var Z = $('#scene'); if (S.e === 'bilan') { if (cam) { cam.arreter(); cam = null; } Z.className = 'bilan'; return bilan(Z); }
    var q = S.Q[S.i], c = comptes(S.i), res = S.e === 'resultat', boiteCam = S.seul && $('.camera', Z);
    Z.className = (res ? 'res' : 'ques') + (S.seul ? ' seul' : '');
    if (!$('.sc-tete', Z)) Z.innerHTML = '<div class="sc-tete"></div><div class="sc-corps"></div>' + (S.seul ? '<div class="camera"><div class="cam-ko" hidden></div></div>' : '') + '<div class="sc-pied"></div>';
    $('.sc-tete', Z).innerHTML = '<span class="rang">Question <b>' + (S.i + 1) + '</b> sur ' + S.Q.length + '</span><div class="sc-out">' + (S.code ? '<button type="button" data-s="code">' + ico('tel') + '<span>' + (S.tel ? 'Téléphone relié' : 'Relier le téléphone') + '</span></button>' : '') + '<button type="button" data-s="plein" aria-label="Plein écran" title="Plein écran">' + ico('plein') + '</button><button type="button" data-s="fin">Terminer</button></div>';
    $('.sc-corps', Z).innerHTML = '<div class="tient"><div class="enonce">' + q.q + '</div>' + barres(q, c) + (res ? retourE(q, c) : '') + '</div>';
    $('.sc-pied', Z).innerHTML = '<div class="etat-l"></div><div class="sc-nav">' + (S.i ? '<button type="button" class="btn-s" data-o="retour">Question d’avant</button>' : '') + (res ? '<button type="button" class="btn-s" data-o="relire">Relire les cartes</button><button type="button" class="btn-s fort" data-o="suite">' + (S.i < S.Q.length - 1 ? 'Question suivante' : 'Voir le bilan') + ico('fleche') + '</button>' : (S.seul && S.go !== S.n ? '<button type="button" class="btn-s" data-o="montrer">Montrer la réponse</button><button type="button" class="btn-s fort" data-s="lire">' + ico('camera') + 'Lire les cartes</button>' : '<button type="button" class="btn-s fort" data-o="montrer">Montrer la réponse</button>')) + '</div>';
    maths($('.sc-corps', Z)); majLus(); ajuster(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajuster);
    if (S.seul) camSeul(!boiteCam);
  }
  function camSeul(neuf) {
    if (neuf || !cam) {
      if (cam) cam.arreter();
      cam = CameraCartes({ boite: $('.camera'), surLecture: function (n, r) { if (!S || S.e !== 'question') return; lusIci()[n] = r; retirerAbs(lusIci()); majLus(); garderS(); } });
    }
    cam.vider(); cam.reprendre(lusIci()); cam.lire(S.e === 'question' && S.go === S.n);
    if (!cam.active()) cam.demarrer().catch(function (e) { camKo($('.cam-ko'), e, function () { camSeul(true); }); });
  }
  function camKo(z, e, encore) {
    if (!z) return; z.hidden = false; z.innerHTML = '<p>' + (e.name === 'NotAllowedError' ? 'La caméra est bloquée. Autorisez-la dans la barre d’adresse du navigateur, puis réessayez.' : e.name === 'NotFoundError' || e.message === 'pas-de-camera' ? 'Aucune caméra trouvée sur cet appareil.' : 'La caméra ne répond pas. Fermez les autres applications qui l’utilisent.') + '</p><button type="button" class="btn-s">Réessayer</button>';
    $('button', z).onclick = function () { z.hidden = true; encore(); };
  }
  function majLus() {
    var z = $('#scene .etat-l'); if (!z || !S) return; var M = manquants(), n = nbLus(), T = n + M.length;
    z.innerHTML = S.e === 'question' ? '<p class="compte"><b>' + n + '</b> / ' + T + ' cartes lues</p>' + (n && M.length ? '<div class="manque"><span>Manquent</span>' + M.slice(0, 40).map(function (k) { return '<button type="button" data-abs="' + k + '" title="Marquer la carte ' + k + ' absente">' + k + '</button>'; }).join('') + '</div>' : n && !M.length ? '<p class="tous">' + ico('coche') + 'Tout le monde a répondu</p>' : '<p class="muet">Cherchez, puis levez votre carte au signal, votre réponse en haut.</p>') : '';
  }
  function ajuster() {                            // le plus gros possible sans défiler
    var Z = $('#scene .sc-corps'), t = Z && $('.tient', Z); if (!t) return;
    var a = 12, b = petit() ? 26 : Math.max(26, Math.min(76, innerWidth / 20)), k;
    for (k = 0; k < 8; k++) { var m = (a + b) / 2; t.style.fontSize = m + 'px'; if (t.scrollHeight <= Z.clientHeight && t.scrollWidth <= Z.clientWidth + 1 && !$$('.r-t', t).some(function (x) { return x.scrollWidth > x.clientWidth + 2; })) a = m; else b = m; }
    t.style.fontSize = a + 'px';
  }
  addEventListener('resize', function () { if (S && S.e !== 'bilan') ajuster(); });
  $('#scene').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !S) return;
    if (b.dataset.o) ordre(b.dataset.o);
    else if (b.dataset.abs) { S.abs.push(+b.dataset.abs); garderS(); diffuser(); majLus(); }
    else if (b.dataset.s === 'code') montrerCode(); else if (b.dataset.s === 'plein') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(function () { dire('Plein écran refusé par le navigateur.'); }); }
    else if (b.dataset.s === 'fin') { if (S.lus.some(function (r) { return r && Object.keys(r).length; }) && S.e !== 'bilan') { S.e = 'bilan'; garderS(); diffuser(); peindre(); } else fermerScene(); }
    else if (b.dataset.s === 'lire') { S.go = S.n; garderS(); peindre(); }
    else if (b.dataset.s === 'effacer') fermerScene();
  });
  addEventListener('keydown', function (e) {
    if (!S || $('#boite').open || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && e.target.tagName !== 'BUTTON')) { e.preventDefault(); if (S.e !== 'bilan') { if (S.seul && S.e === 'question' && S.go !== S.n) { S.go = S.n; garderS(); peindre(); } else ordre(S.e === 'question' ? 'montrer' : 'suite'); } }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); ordre(S.e === 'resultat' ? 'relire' : 'retour'); }
  });

  function bilan(Z) {
    var L = S.Q.map(function (q, i) { var c = comptes(i), t = c.reduce(function (a, b) { return a + b; }, 0), b = q.choix.findIndex(function (x) { return x.bon; }); return { q: q, i: i, c: c, t: t, p: t ? c[b] / t : null, k: erreurFrequente(q, c) }; }).filter(function (x) { return x.t; });
    var T = L.slice().sort(function (a, b) { return a.p - b.p; });
    Z.innerHTML = '<div class="b-in"><div class="b-tete"><h1>Bilan de la série</h1><p>Du moins réussi au plus réussi. Rien n’est gardé : ces résultats s’effacent en quittant cette page.</p></div>' + (T.length ? '<ol class="b-liste">' + T.map(function (x) {
      var l = x.q.id && N.liste[x.q.id] ? N.liens(x.q.id)[0] : null, P = Math.round(x.p * 100);
      return '<li><div class="b-p ' + (P < 50 ? 'bas' : P < 75 ? 'moy' : 'haut') + '"><b>' + P + ' %</b><em style="--p:' + P + '%"></em></div><div><h2>' + (x.i + 1) + '. ' + esc(x.q.id && N.liste[x.q.id] ? N.liste[x.q.id].nom : 'Ma question') + '</h2><div class="b-q">' + x.q.q + '</div>' + (x.k >= 0 ? '<p class="b-e"><b>À reprendre :</b> ' + s_(x.c[x.k], 'élève') + (x.c[x.k] > 1 ? ' ont' : ' a') + ' répondu « ' + x.q.choix[x.k].t + ' ». ' + (x.q.choix[x.k].pourquoi || '') + '</p>' : '') + (l && l.lecon && P < 75 ? '<a target="_blank" rel="noopener" href="' + esc(l.lecon.url) + '">Leçon de ' + esc(l.niv) + '</a>' : '') + '</div></li>';
    }).join('') + '</ol>' : '<p>Aucune carte lue.</p>') + '<div class="b-pied"><button type="button" class="btn-s" data-o="retour">Revenir à la dernière question</button><button type="button" class="btn-s fort" data-s="effacer">Terminer et tout effacer</button></div></div>';
    maths(Z);
  }

  /* ═════════ Le téléphone ═════════ */
  function telephone(code) {
    document.body.classList.add('tel'); var Z = $('#scene'), D = null, lus = {}, n = 0, envoi = null, vu = false, lit = false; Z.hidden = false; Z.className = 'telep'; $('#vue').remove();
    Z.innerHTML = '<div class="camera"><div class="cam-ko" hidden></div></div><div class="t-haut"><span class="rang"></span><b class="t-c"></b><button type="button" id="lampe" hidden aria-pressed="false" aria-label="Lampe">' + ico('lampe') + '</button></div><div class="t-bas"><div class="t-etat"><p>Connexion…</p></div><div class="t-nav"></div></div>';
    cam = CameraCartes({ boite: $('.camera', Z), surLecture: function (k, r) { if (!D || D.e !== 'question') return; lus[k] = r; peindreT(); envoyer(); } });
    function ouvrir() { cam.demarrer().then(function () { $('#lampe').hidden = !cam.aLampe(); }).catch(function (e) { camKo($('.cam-ko'), e, ouvrir); }); }
    ouvrir();
    $('#lampe').onclick = function () { var b = this, o = b.getAttribute('aria-pressed') !== 'true'; cam.lampe(o).then(function (k) { if (k) b.setAttribute('aria-pressed', o); }).catch(function () {}); };
    function envoyer(vite) { if (envoi) return; envoi = setTimeout(function () { envoi = null; Liaison.dire(code, { lu: JSON.stringify({ n: n, r: lus }) }).catch(function () { dire('Envoi impossible. Vérifiez Internet.'); }); }, vite ? 0 : 350); }
    function commande(o) { $$('.t-nav button').forEach(function (b) { b.disabled = true; }); setTimeout(function () { $$('.t-nav button').forEach(function (b) { b.disabled = false; }); }, 2500); clearTimeout(envoi); envoi = null; Liaison.dire(code, { lu: JSON.stringify({ n: n, r: lus }), cmd: o + ':' + n + ':' + Math.random().toString(36).slice(2, 8) }).catch(function () { dire('Envoi impossible. Vérifiez Internet.'); }); }
    function peindreT() {
      var q; try { q = JSON.parse(D.q); } catch (e) { return; }
      var T = [], R = lus; for (var k = 1; k <= D.nb; k++) if ((D.abs || []).indexOf(k) < 0 && R[k] == null) T.push(k);
      var l = Object.keys(R).length; $('.rang', Z).textContent = q.rang ? 'Question ' + q.rang + ' / ' + q.total : ''; $('.t-c', Z).textContent = D.e === 'question' ? l + ' / ' + (l + T.length) : '';
      var z = $('.t-etat', Z), nav = $('.t-nav', Z), cl = Z.className;
      if (D.e === 'question') {
        Z.className = 'telep'; z.innerHTML = l && !T.length ? '<p class="tous">' + ico('coche') + 'Toutes les cartes sont lues</p>' : l ? '<div class="manque"><span>Manquent</span>' + T.map(function (k) { return '<b>' + k + '</b>'; }).join('') + '</div>' : '<p>Balayez la classe lentement.</p>';
        poserNav(nav, '<button type="button" class="btn-s fort" data-c="montrer">Montrer la réponse</button>');
        if (!lit) { z.innerHTML = '<p>Laissez chercher, puis faites lever les cartes.</p>'; poserNav(nav, '<button type="button" class="btn-s" data-c="montrer">Montrer la réponse</button><button type="button" class="btn-s fort" data-c="lire">' + ico('camera') + 'Lire les cartes</button>'); }
      } else if (D.e === 'resultat') {
        Z.className = 'telep vu'; var c = [0, 0, 0, 0]; Object.keys(R).forEach(function (k) { c[R[k]]++; }); S = { e: 'resultat' }; z.innerHTML = barres(q, c) + retourE(q, c); S = null; maths(z);
        poserNav(nav, '<button type="button" class="btn-s" data-c="relire">Relire</button><button type="button" class="btn-s fort" data-c="suite">' + (q.rang < q.total ? 'Question suivante' : 'Bilan') + '</button>');
      } else { Z.className = 'telep vu'; z.innerHTML = '<p>La série est terminée. Le bilan est affiché sur l’ordinateur.</p>'; nav.innerHTML = ''; nav.dataset.h = ''; }
    }
    function poserNav(nav, h) { if (nav.dataset.h !== h) { nav.innerHTML = h; nav.dataset.h = h; } }
    $('.t-nav', Z).onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.c === 'lire') { lit = true; cam.lire(true); peindreT(); } else commande(b.dataset.c); };
    function fini(t) { if (cam) cam.arreter(); Z.className = 'telep vu'; $('.t-etat', Z).innerHTML = '<p>' + t + '</p>'; $('.t-nav', Z).innerHTML = ''; $('.t-c', Z).textContent = ''; $('.rang', Z).textContent = ''; }
    Liaison.suivre(code, function (d) {
      if (!d) return fini(vu ? 'Séance terminée. Les réponses sont effacées.' : 'Cette séance n’existe plus. Affichez un nouveau QR code sur l’ordinateur.');
      var neuf = d.n !== n; var premier = !vu; vu = true; D = d;
      if (neuf) { n = d.n; lus = {}; lit = false; try { var L = JSON.parse(d.lu || '{}'); if (L.n === n) lus = L.r || {}; } catch (e) {} cam.vider(); cam.reprendre(lus); lit = Object.keys(lus).length > 0; }
      cam.lire(d.e === 'question' && lit); peindreT(); if (premier) envoyer(true);
    }, function () { fini('Cette séance n’est plus ouverte. Affichez un nouveau QR code sur l’ordinateur.'); }).catch(function () { fini('Pas de réponse d’Internet. Rechargez la page pour réessayer.'); });
  }

  /* ═════════ Mode d'emploi ═════════ */
  function vueAide() {
    $('#vue').innerHTML = '<section class="carte aide"><h1>Mode d’emploi</h1><ol class="etapes"><li><div class="e-im tourne">' + ['A', 'B', 'C', 'D'].map(function (l, k) { return '<figure><div style="transform:rotate(' + -90 * k + 'deg)">' + dessinCarte(12, 148, 148, 108) + '</div><figcaption>' + l + '</figcaption></figure>'; }).join('') + '</div><h2>L’élève tourne sa carte</h2><p>La lettre de sa réponse se place en haut, motif vers vous. Il tient la carte par les bords, sans cacher le carré noir.</p></li><li><h2>Vous balayez la classe</h2><p>Laissez chercher, faites lever les cartes, puis touchez « Lire les cartes ». Tenez le téléphone à l’horizontale, à hauteur des yeux, et passez lentement d’un côté à l’autre. Un cadre vert et le numéro apparaissent sur chaque carte lue ; un cadre orange demande de redresser la carte.</p></li><li><h2>Vous montrez la réponse</h2><p>Depuis le téléphone ou l’ordinateur. L’erreur la plus fréquente s’affiche avec sa raison : c’est elle qu’il faut reprendre.</p></li></ol><h2>Si une carte n’est pas lue</h2><ul><li>Approchez-vous d’une ou deux rangées, ou allumez la lampe du téléphone si la salle est sombre.</li><li>Vérifiez que les doigts ne touchent pas le carré noir et que la carte n’est pas pliée.</li><li>Un élève absent : touchez son numéro sur l’ordinateur pour le retirer du compte.</li></ul><h2>Ce qui est gardé</h2><p>Rien sur les élèves. Une réponse, c’est un numéro de carte et une lettre ; tout s’efface à la fin de la série. Les images de la caméra ne quittent pas l’appareil.</p><p>Sur l’ordinateur, la barre d’espace ou la flèche droite passe à la suite : une télécommande de diaporama marche aussi.</p></section>';
  }

  /* ═════════ Départ ═════════ */
  var VUES = { serie: vueSerie, cartes: vueCartes, aide: vueAide };
  function aller(v) { $('#vue').oninput = null; $('#vue').onclick = v === 'serie' ? clicSerie : null; $$('.onglet').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.vue === v); }); VUES[v](); scrollTo(0, 0); }
  var tel = /[#&]tel=([A-HJKMNP-Z2-9]{10})/i.exec(location.hash);
  if (tel) return telephone(tel[1].toUpperCase());
  addEventListener('hashchange', function () { if (/[#&]tel=/.test(location.hash)) location.reload(); });
  $('.onglets').addEventListener('click', function (e) { var b = e.target.closest('[data-vue]'); if (b) aller(b.dataset.vue); });
  aller('serie');
  var reste = lireJ(sessionStorage, CLE_S, null);  // page rechargée en pleine séance : on reprend
  if (reste && Array.isArray(reste.Q)) { S = reste; if (S.code) S.tel = 0; ouvrirScene(); if (S.code) Liaison.connecte().then(diffuser).catch(function () {}); }
})();
