/* decoder/moteur.js — Mathenlarge : le déroulé de « Décoder un énoncé » (énoncés dans problemes.js) */
(function () {
  'use strict';
  var D = window.DecoderProblemes, nb = D.nb, txt = D.txt;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (tag === 'button') e.type = 'button'; return e; }
  var DOUX = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', CLE = 'mel-decoder', memo = {}; try { memo = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) {}
  memo.faits = memo.faits || {}; function garder() { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch (e) {} }
  var ETAPES = [['lire', 'Je lis et je surligne'], ['schema', 'Je me représente la situation'], ['estimer', 'J\'estime'], ['calculer', 'Je calcule'], ['repondre', 'Je vérifie et je réponds']];
  var FAM = { km: ['L', 1000], m: ['L', 1], cm: ['L', 0.01], mm: ['L', 0.001], L: ['V', 1], cL: ['V', 0.01], mL: ['V', 0.001], h: ['T', 60], min: ['T', 1], s: ['T', 1 / 60], kg: ['M', 1000], g: ['M', 1] };
  var CIB = { L: ['km', 'm', 'cm', 'mm'], V: ['L', 'cL', 'mL'], T: ['h', 'min', 's'], M: ['kg', 'g'] };
  var OUTILS = { barres: ['Des barres', 'Des barres servent à réunir, à partager ou à comparer des quantités.'], frise: ['Une frise', 'Une frise sert quand quelque chose change au fil du temps.'], tableau: ['Un tableau', 'Un tableau sert quand deux grandeurs vont ensemble : le double de l\'une donne le double de l\'autre.'], figure: ['Une figure', 'Une figure sert quand on cherche une longueur dans une forme géométrique.'] };
  var niv = memo.niv || '6e', S = null, arme = null, carnet, enonce;
  var lire = function (t) { t = String(t).replace(/[\s\u202f\u00a0]/g, '').replace(/[−–]/g, '-').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(t) ? parseFloat(t) : NaN; };
  var eg = function (a, b) { return Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)); };
  var estH = function (u) { return u === 'heure' || u === 'durée'; };

  /* ═══ Accueil ═══ */
  function accueil() {
    S = null; arme = null; document.body.className = 'vue-accueil'; $('#travail').hidden = true; $('#fiche').hidden = true; var A = $('#accueil'); A.hidden = false;
    $$('#niveaux button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.niv === niv); });
    var L = D.liste.filter(function (p) { return p.niv === niv; }), g = $('#planches'); g.innerHTML = '';
    [[1, 'On décode ensemble', 'Tu es guidé à chaque étape.'], [2, 'Tu prends la main', 'Tu choisis ton schéma et tu écris ta phrase.'], [3, 'Tout seul', 'Comme en contrôle : les explications viennent à la fin.']].forEach(function (z) {
      var s = el('section', 'planche', '<h2>' + z[1] + '</h2><p>' + z[2] + '</p>'), u = el('div', 'vignettes');
      L.forEach(function (p, i) { if (p.aide !== z[0]) return;
        var b = el('button', 'vignette' + (memo.faits[p.id] ? ' faite' : ''), '<img src="decoder/images/' + p.img + '.webp" alt="" loading="lazy" decoding="async"><span class="v-t"><b>' + (i + 1) + '.</b> ' + p.t + '</span>' + (memo.faits[p.id] ? '<span class="v-f">Décodé</span>' : ''));
        b.dataset.id = p.id; b.onclick = function () { ouvrir(p); }; u.appendChild(b); });
      s.appendChild(u); g.appendChild(s);
    });
    scrollTo(0, 0);
  }

  /* ═══ Ouverture d'un problème ═══ */
  function ouvrir(p) {
    var q = p.gen(); S = { p: p, q: q, lab: {}, etape: -1, aide: p.aide, calculs: 0, vals: {} };
    q.pieges = q.pieges || []; q.finaux = q.finaux || [];
    valeurs(q); S.uR = q.r.R.u; S.vR = S.vals.R;
    $('#accueil').hidden = true; $('#travail').hidden = false; document.body.className = 'vue-travail n-' + p.niv + (p.calc ? ' calc-ok' : '');
    var i = D.liste.filter(function (x) { return x.niv === p.niv; }).indexOf(p);
    $('#titre').innerHTML = '<span>' + p.niv + ' · problème ' + (i + 1) + '</span>' + p.t; $('#autocollant').src = 'decoder/images/' + p.img + '.webp';
    $('#calc-info').textContent = p.calc ? 'Calculatrice permise' : 'Sans calculatrice';
    texte(); carnet = $('#carnet'); carnet.innerHTML = ''; scrollTo(0, 0); suivante();
  }
  function facteur(a, b) { return FAM[a][1] / FAM[b][1]; }
  function op(o, a, b) { return o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : o === '÷r' ? Math.floor(a / b + 1e-9) : a / b; }
  function valeurs(q) {
    var V = S.vals, k; for (k in q.d) { V[k] = q.d[k].r != null && q.d[k].u !== 'km' ? q.d[k].r : q.d[k].v; (q.d[k].plus || []).forEach(function (x) { V[x.id] = x.v; }); }
    if (q.donne) V[q.donne.id] = q.donne.v;
    var U = {}; for (k in q.d) U[k] = q.d[k].u; for (k in q.r) U[k] = q.r[k].u;
    q.voies.forEach(function (w) { w.forEach(function (s) { var a = typeof s[1] === 'number' ? s[1] : V[s[1]]; if (s[0] === '→') { V[s[3]] = a * facteur(U[s[1]], s[2]); return; } V[s[3]] = op(s[0], a, typeof s[2] === 'number' ? s[2] : V[s[2]]); }); });
  }
  function texte() {
    enonce = $('#enonce'); enonce.innerHTML = ''; S.mots = []; var q = S.q, dansQ = false, inu = -1, zone = null;
    q.txt.split(/(<<|>>|\{\{.*?\}\}|\{\w+\})/).forEach(function (m) {
      if (m === '<<') { dansQ = true; return; } if (m === '>>') { dansQ = false; return; } if (!m) return;
      var x;
      if (/^\{\{/.test(m)) { inu++; mot(m.slice(2, -2), { inu: inu }); }
      else if ((x = /^\{(\w+)\}$/.exec(m))) { var d = q.d[x[1]] || q.libre[x[1]]; mot(d.t || txt(d.v, d.u), q.d[x[1]] ? { d: x[1] } : { libre: x[1] }); }
      else m.replace(/ ([?!:;»])/g, '\u00a0$1').split(/( +)/).forEach(function (w) { if (!w) return; if (/^ +$/.test(w)) { var e = el('span', 'esp', ' '); e._k = S.mots.length; enonce.appendChild(e); } else mot(w, {}); });
    });
    function mot(t, o) { var e = el('span', 'mot'); e.textContent = /^\d/.test(t) ? t.replace(/ /g, '\u00a0') : t; e._i = S.mots.length; e.dataset.i = e._i; o.el = e; o.q = dansQ; S.mots.push(o); enonce.appendChild(e); }
  }
  function peindreMots() { S.mots.forEach(function (m, i) { m.el.classList.toggle('orange', !!m.o); m.el.classList.toggle('bleu', !!m.b); }); $$('.esp', enonce).forEach(function (e) { var a = S.mots[e._k - 1], b = S.mots[e._k]; e.classList.toggle('orange', !!(a && b && a.o && b.o)); e.classList.toggle('bleu', !!(a && b && a.b && b.b)); }); }

  /* ═══ Étapes ═══ */
  var zone, note, actions;
  function suivante() {
    if (zone) { zone.classList.add('fini'); zone.classList.remove('active'); $$('.provisoire', zone).forEach(function (e) { e.remove(); }); }
    S.etape++; arme = null; document.body.dataset.etape = S.etape;
    $$('#etapes li').forEach(function (li, i) { li.className = i < S.etape ? 'ok' : i === S.etape ? 'la' : ''; if (i === S.etape) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    if (S.etape > 4) { fin(); return; }
    var E = ETAPES[S.etape]; zone = el('section', 'etape active e-' + E[0], '<h2><i>' + (S.etape + 1) + '</i>' + E[1] + '</h2>'); carnet.appendChild(zone);
    S.corps = el('div', 'corps'); zone.appendChild(S.corps);
    note = el('div', 'note provisoire'); note.setAttribute('role', 'status'); note.setAttribute('aria-live', 'polite'); zone.appendChild(note);
    actions = el('div', 'actions provisoire'); zone.appendChild(actions);
    ({ lire: surligner, schema: schema, estimer: estimer, calculer: calculer, repondre: repondre })[E[0]]();
    if (S.q.h[E[0]]) { var b = el('button', 'b-indice', 'Un indice'); b.onclick = function () { dire(S.q.h[E[0]], 'indice'); }; actions.appendChild(b); }
    if (S.etape) setTimeout(function () { montrer(zone); }, 30);
  }
  function montrer(e) { var h = getComputedStyle($('#feuille')).position === 'sticky' && innerWidth < 900 ? $('#feuille').offsetHeight : 0, y = e.getBoundingClientRect().top; if (y < h + 8 || y > innerHeight * 0.6) scrollBy({ top: y - h - 14, behavior: DOUX }); }
  function dire(t, c) { note.className = 'note provisoire ' + (c || ''); note.innerHTML = t ? '<p>' + t + '</p>' : ''; if (t) { note.style.animation = 'none'; note.offsetWidth; note.style.animation = ''; var r = note.getBoundingClientRect(); if (r.bottom > innerHeight - 10) scrollBy({ top: r.bottom - innerHeight + 24, behavior: DOUX }); } }
  function bouton(t, f, c) { var b = el('button', c || 'b-ok', t); b.onclick = f; actions.insertBefore(b, $('.b-indice', actions)); return b; }
  function consigne(t) { var c = el('p', 'consigne provisoire', t); S.corps.appendChild(c); return c; }

  /* ─── 1. Surligner ─── */
  function surligner() {
    var N = Object.keys(S.q.d).length, c = consigne(''), fe = $('#feutres'); fe.hidden = false; S.phase = 'o'; feutre('o');
    c.innerHTML = 'Lis l\'énoncé en entier. Puis surligne <b class="mo">en orange</b> ce qu\'on cherche.<small>Fais glisser le feutre sur les mots, ou touche le premier mot puis le dernier.</small>';
    var b = bouton('J\'ai surligné', function () { S.phase === 'o' ? verifO() : verifB(); }), pas;
    if (S.aide === 3) pas = bouton('Passer cette étape', function () {
      S.mots.forEach(function (m) { m.o = 0; m.b = 0; }); peindreMots(); etiqueter(true); }, 'b-sec');
    function verifO() {
      var M = S.mots, o = M.filter(function (m) { return m.o; }), Q = M.filter(function (m) { return m.q; }), bon = o.filter(function (m) { return m.q; }).length;
      if (!o.length) return dire('Rien n\'est surligné en orange. Quelle phrase te pose une question ?');
      if (!bon) return dire('Ces mots racontent la situation. Cherche plutôt la phrase qui te demande quelque chose.', 'non');
      if (o.length - bon > 3) return dire('Tu as surligné plus que la question. Garde seulement ce qu\'on te demande.', 'non');
      if (bon < Q.length * 0.5) return dire('Tu es au bon endroit. Surligne la question en entier.', 'non');
      M.forEach(function (m) { m.o = m.q; }); S.phase = 'b'; feutre('b'); peindreMots(); dire('');
      S.corps.insertBefore(el('p', 'cherche', '<b>Je cherche :</b> ' + D_question()), c);
      c.innerHTML = 'Surligne maintenant <b class="mb">en bleu</b> les données utiles.' + (S.aide === 1 ? ' Il y en a ' + N + '.' : '') + '<small>Une donnée peut être écrite en chiffres ou en lettres. Certaines ne servent pas.</small>';
    }
    function verifB() {
      var M = S.mots, b = M.filter(function (m) { return m.b; });
      if (!b.length) return dire('Rien n\'est surligné en bleu. De quelles informations as-tu besoin ?');
      if (b.length > M.length * 0.6) return dire('Presque tout est surligné : on ne voit plus l\'essentiel. Garde seulement les données utiles.', 'non');
      var i = b.filter(function (m) { return m.inu != null; })[0]; if (i) { var tx = i.el.textContent; i.b = 0; peindreMots(); return dire('« ' + tx + ' » : ' + S.q.inu[i.inu], 'non'); }
      var man = M.filter(function (m) { return m.d && !m.b; }).length;
      if (man) return dire(S.aide === 1 ? 'Il manque ' + (man === 1 ? 'une donnée' : man + ' données') + '.' : 'Il manque quelque chose. Relis en te demandant : « En ai-je besoin pour répondre ? »', 'non');
      M.forEach(function (m) { m.b = m.b && (m.d || m.libre) ? 1 : 0; }); peindreMots(); etiqueter(false);
    }
    function etiqueter(tout) {
      fe.hidden = true; if (pas) pas.remove(); b.remove(); dire(''); feutre(null); c.remove(); var q = S.q, F = [];
      if (tout) S.corps.appendChild(el('p', 'cherche', '<b>Je cherche :</b> ' + D_question()));
      S.mots.forEach(function (m) { var k = m.d || (m.libre && (m.b || tout) ? m.libre : null); if (!k) return; var d = q.d[k] || q.libre[k]; if (d.q) F.push([k, d]); else ajoute(k, d); });
      (function pose() {
        if (!F.length) { S.corps.appendChild(sais()); suivante(); return; }
        var x = F.shift(), d = x[1], l = el('p', 'traduire', '<label>' + d.q + '</label> '), i = champ(), v = el('button', 'b-ok petit', 'Valider'); l.appendChild(i); l.appendChild(v); S.corps.appendChild(l); i.focus({ preventScroll: true }); montrer(l);
        function f() { if (!i.value) return; if (lire(i.value) !== d.r) { i.classList.add('faux'); dire(lire(i.value) === 1 && d.r === 60 ? 'C\'est en heures. La question demande des minutes.' : 'Ce n\'est pas cela. Relis la question, unité comprise.', 'non'); return; } dire(''); l.remove(); ajoute(x[0], d); pose(); }
        v.onclick = f; i.onchange = f;
      })();
    }
    function ajoute(k, d) { S.lab[k] = { id: k, v: S.vals[k] != null ? S.vals[k] : d.v, u: d.u, n: d.n, frac: d.frac, etiq: d.etiq || (d.u === 'fois' ? d.t : null), ratio: d.ratio }; (d.plus || []).forEach(function (p) { S.lab[p.id] = { id: p.id, v: p.v, u: p.u, n: p.n, aj: 1 }; }); }
    function sais() { var u = el('ul', 'sais'); u.innerHTML = '<li class="st">Je sais :</li>'; for (var k in S.lab) if (!S.lab[k].aj) u.innerHTML += '<li>' + '<span class="etiq fixe">' + html(k) + '</span>' + (S.aide < 3 ? '<span>' + S.lab[k].n + '</span>' : '') + '</li>'; return u; }
  }
  function D_question() { return S.q.txt.replace(/^[\s\S]*<<|>>[\s\S]*$/g, '').replace(/\{(\w+)\}/g, function (_, k) { var d = S.q.d[k]; return d.t || txt(d.v, d.u); }); }
  function feutre(f) { S.feutre = f; $$('#feutres button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.f === f); b.disabled = S.phase === 'o' && b.dataset.f === 'b'; }); enonce.classList.toggle('peint', !!f); enonce.dataset.f = f || ''; }
  (function () {
    var d0 = null, bouge, avant, premier;
    function sous(e) { var x = document.elementFromPoint(e.clientX, e.clientY); x = x && x.closest && x.closest('.mot'); return x && x._i != null ? x._i : null; }
    document.addEventListener('pointerdown', function (e) { if (!S || !S.feutre || !e.target.closest || !e.target.closest('#enonce')) return; var i = sous(e); if (i == null) return; d0 = i; bouge = false; avant = S.mots.map(function (m) { return m[S.feutre]; }); });
    document.addEventListener('pointermove', function (e) { if (d0 == null || !S || !S.feutre) return; var i = sous(e); if (i == null || (i === d0 && !bouge)) return; bouge = true; S.mots.forEach(function (m, k) { m[S.feutre] = avant[k] || (k >= Math.min(i, d0) && k <= Math.max(i, d0)); }); peindreMots(); });
    function fin(e) {
      if (d0 == null || !S || !S.feutre) { d0 = null; return; } var i = d0, f = S.feutre, M = S.mots; d0 = null; if (e.type === 'pointercancel' && !bouge) return;
      if (!bouge) { if (M[i][f]) { if (f === 'o') M.forEach(function (m) { m.o = 0; }); else M[i].b = 0; }
        else { M[i][f] = 1; if (f === 'o') { var P = M.map(function (m, k) { return m.o ? k : -1; }).filter(function (k) { return k >= 0; }); for (var k = P[0]; k <= P[P.length - 1]; k++) M[k].o = 1; } } }
      peindreMots(); dire('');
    }
    document.addEventListener('pointerup', fin); document.addEventListener('pointercancel', fin);
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('#feutres button'); if (b && !b.disabled) feutre(b.dataset.f); });
  })();

  /* ─── Étiquettes : glisser ou toucher ─── */
  function html(id, court) { if (id === '?') return '?'; if (id == null) return ''; var l = S.lab[id]; if (!l) return ''; if (l.frac) return '<span class="fr"><i>' + l.frac[0] + '</i><i>' + l.frac[1] + '</i></span>'; if (l.etiq) return l.etiq; return court && l.v != null && !estH(l.u) ? (l.u === '€' ? D.eur(l.v) : nb(l.v)) : l.ap ? '≈\u00a0' + txt(D.arr(l.v, 2), l.u) : txt(l.v, l.u); }
  function etiq(id) { var b = el('button', 'etiq' + (id === '?' ? ' cherchee' : ''), html(id)); b.dataset.id = id; b.setAttribute('aria-label', id === '?' ? 'Ce qu\'on cherche' : b.textContent + (S.lab[id] && S.lab[id].n && S.aide < 3 ? ', ' + S.lab[id].n : '')); if (S.lab[id] && S.lab[id].n && S.aide < 3) b.title = S.lab[id].n; return b; }
  function casier(ids, c) { var r = el('div', 'casier provisoire' + (c ? ' ' + c : '')); r.innerHTML = '<span class="cas-t">' + (c ? 'Les grandeurs possibles' : 'Tes étiquettes') + '</span>'; ids.forEach(function (i) { r.appendChild(etiq(i)); }); return r; }
  function armer(b) { $$('.etiq.armee').forEach(function (x) { x.classList.remove('armee'); }); arme = b && b !== arme ? b : null; if (arme) arme.classList.add('armee'); document.body.classList.toggle('arme', !!arme); }
  function neuve(c, k) { var b = el('button', 'case' + (c ? ' ' + c : '')); b._v = null; if (k) b.dataset.k = k; b.setAttribute('aria-label', 'Case vide'); return b; }
  function mettre(c, id) { c._v = id; var s = c.closest('.serre'); c.innerHTML = id == null ? '' : html(id, !!s); c.classList.toggle('pleine', id != null); c.classList.toggle('cherchee', id === '?'); c.classList.remove('faux'); c.setAttribute('aria-label', id == null ? 'Case vide' : c.textContent); if (c._f) c._f(); }
  function accepte(c, id) { return !c._ok || c._ok(id); }
  (function () {
    var t = null;
    document.addEventListener('pointerdown', function (e) {
      if (!S || e.button) return; var b = e.target.closest && e.target.closest('.etapes-zone .etiq:not(.fixe), .etape.active .etiq:not(.fixe), .etape.active .case.pleine'); if (!b || !b.closest('.active')) return;
      t = { b: b, x: e.clientX, y: e.clientY, id: b.classList.contains('case') ? b._v : b.dataset.id, g: null, p: e.pointerId };
    });
    document.addEventListener('pointermove', function (e) {
      if (!t || e.pointerId !== t.p) return;
      if (!t.g) { if (Math.hypot(e.clientX - t.x, e.clientY - t.y) < 7) return; t.g = el('div', 'etiq volante' + (t.id === '?' ? ' cherchee' : ''), t.b.innerHTML); document.body.appendChild(t.g); t.b.classList.add('partie'); armer(null); }
      e.preventDefault(); t.g.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px) translate(-50%,-70%) rotate(-3deg)'; var c = proche(e); $$('.case.vise').forEach(function (x) { x.classList.remove('vise'); }); if (c) c.classList.add('vise');
    }, { passive: false });
    function proche(e) { var m = null, d = 42; $$('.etape.active .case').forEach(function (c) { if (!accepte(c, t.id)) return; var r = c.getBoundingClientRect(), dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right), dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom), k = Math.hypot(dx, dy); if (k < d) { d = k; m = c; } }); return m; }
    function lacher(e) {
      if (!t || e.pointerId !== t.p) return; var x = t; 
      if (x.g) { var c = e.type === 'pointerup' ? proche(e) : null; x.g.remove(); x.b.classList.remove('partie'); $$('.case.vise').forEach(function (y) { y.classList.remove('vise'); }); if (x.b.classList.contains('case') && x.b !== c) mettre(x.b, null); if (c) mettre(c, x.id); dire(''); S.gliss = Date.now(); }
      t = null;
    }
    document.addEventListener('pointerup', lacher); document.addEventListener('pointercancel', lacher);
    document.addEventListener('click', function (e) {
      if (!S || !e.target.closest) return; if (S.gliss && Date.now() - S.gliss < 80) return;
      var c = e.target.closest('.etape.active .case'), b = e.target.closest('.etape.active .etiq:not(.fixe)');
      var fr = S.frais; S.frais = null; if (c && fr && fr.isConnected) { if (c === fr) return; if (c._v == null && c.closest('.expr')) { var vf = fr._v; mettre(fr, null); mettre(c, vf); return; } }
      if (c) { if (arme && accepte(c, arme.dataset.id)) { mettre(c, arme.dataset.id); if (!c.closest('.schema')) armer(null); dire(''); } else if (c._v != null) { mettre(c, null); dire(''); } else if (!arme) dire('Choisis d\'abord une étiquette, puis touche la case.'); return; }
      if (b) { if (S.surEtiq && S.surEtiq(b.dataset.id)) return; armer(b); return; }
      if (arme && !e.target.closest('button,input,svg')) armer(null);
    });
  })();
  function champ(c) { var i = el('input', 'champ' + (c ? ' ' + c : '')); i.type = 'text'; i.inputMode = 'decimal'; i.autocomplete = 'off'; i.oninput = function () { i.classList.remove('faux'); }; i.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); i.blur(); } }; return i; }

  /* ─── 2. Schéma ─── */
  function schema() {
    var s = S.q.sch, vrai = s.type === 'triangle' || s.type === 'thales' ? 'figure' : s.type;
    if (S.aide === 1) { consigne('On utilise ' + OUTILS[vrai][0].toLowerCase() + ' : ' + S.q.outil + '.'); return construire(); }
    var c = consigne('Quel schéma va t\'aider ?'), r = el('div', 'outils provisoire');
    Object.keys(OUTILS).forEach(function (k) { var b = el('button', 'outil', '<svg viewBox="0 0 84 52" aria-hidden="true">' + ICO[k] + '</svg>' + OUTILS[k][0]); b.dataset.o = k; b.onclick = function () { if (k !== vrai) { b.disabled = true; dire(OUTILS[k][1] + ' Ici, un autre schéma sera plus parlant.', 'non'); return; } r.remove(); c.remove(); if (pas) pas.remove(); dire(''); consigne('Bon choix : ' + S.q.outil + '.'); construire(); }; r.appendChild(b); });
    S.corps.appendChild(r); var pas = S.aide === 3 && !S.q.lignes ? bouton('Je l\'ai fait sur papier', function () { S.corps.appendChild(el('p', 'fait', 'Schéma fait sur papier.')); suivante(); }, 'b-sec') : null;
    function construire() { ({ barres: barres, frise: frise, tableau: tableau, triangle: figure, thales: figure })[s.type](s); }
  }
  var ICO = {
    barres: '<path d="M6 9h72v13H6zM6 31h40v13H6z" class="ip"/><path d="M6 9h72v13H6zM30 9v13M54 9v13M6 31h40v13H6zM26 31v13"/>',
    frise: '<path d="M6 32h70m-7-6 8 6-8 6"/><circle cx="16" cy="32" r="4.5" class="ip"/><circle cx="38" cy="32" r="4.5" class="ip"/><circle cx="58" cy="32" r="4.5" class="ip"/><path d="M17 23c4-9 16-9 20 0M39 23c4-8 14-8 18 0"/>',
    tableau: '<path d="M8 7h68v38H8z" class="ip"/><path d="M8 7h68v38H8zM8 26h68M38 7v38M57 7v38"/>',
    figure: '<path d="M14 8v36h56z" class="ip"/><path d="M14 8v36h56zM14 35h9v9"/>' };
  function pool(plus) { var ids = Object.keys(S.lab).concat(plus || []); return ids; }
  function plusmoins(moins, plus, t) { var d = el('span', 'pm provisoire'), a = el('button', 'pm-m', '−'), b = el('button', 'pm-p', '+'); a.setAttribute('aria-label', 'Enlever ' + t); b.setAttribute('aria-label', 'Ajouter ' + t); a.onclick = function () { dire(''); moins(); }; b.onclick = function () { dire(''); plus(); }; d.appendChild(a); d.appendChild(el('span', '', t)); d.appendChild(b); return d; }
  function barres(s) {
    (s.plus || []).forEach(function (x) { S.lab[x.id] = { id: x.id, v: null, etiq: '<em>' + x.t + '</em>', u: '', n: '', aj: 1 }; });
    consigne((s.dit ? s.dit + ' ' : '') + 'Ajoute des morceaux, puis pose tes étiquettes dessus.' + (s.rows.some(function (r) { return r.prendre; }) ? ' Touche un morceau pour le colorier.' : '') + '<small>Un morceau peut rester vide si tu ne connais pas encore sa valeur.</small>');
    var B = el('div', 'schema barres'), R = s.rows.map(function (r) {
      var l = el('div', 'rang'), tot = null, b = el('div', 'barre'), pieds = null, cases = []; l.appendChild(el('div', 'rang-n', r.nom));
      if (r.total) { var ac = el('div', 'accolade'); tot = neuve('tot'); ac.appendChild(tot); ac.appendChild(el('span', 'acc')); l.appendChild(ac); }
      l.appendChild(b);
      if (r.prendre) { pieds = el('div', 'pieds'); var a1 = el('div', 'pied col', '<span>Partie coloriée</span>'), c1 = neuve(); a1.appendChild(c1); pieds.appendChild(a1); pieds._a = c1; if (r.reste) { var a2 = el('div', 'pied', '<span>Le reste</span>'), c2 = neuve(); a2.appendChild(c2); pieds.appendChild(a2); pieds._b = c2; } l.appendChild(pieds); }
      function aj() { if (cases.length > 9) return; var c = neuve('morceau'); c.setAttribute('aria-label', 'Morceau vide'); if (r.prendre) { c._ok = function () { return false; }; c.classList.add('colorable'); c.addEventListener('click', function (e) { e.stopPropagation(); if (zone.classList.contains('active') && l.closest('.active')) { c.classList.toggle('colorie'); c.setAttribute('aria-pressed', c.classList.contains('colorie')); dire(''); } }); } c._f = larg; cases.push(c); b.appendChild(c); larg(); }
      function larg() { b.classList.toggle('serre', cases.length > 4); cases.forEach(function (c) { if (c._v != null && c._v !== '?') c.innerHTML = html(c._v, cases.length > 4); var v = c._v && S.lab[c._v] ? S.lab[c._v].v : null, m = 0, n = 0; cases.forEach(function (x) { var y = x._v && S.lab[x._v] && S.lab[x._v].v; if (y) { m += y; n++; } }); m = n ? m / n : 1; c.style.flexGrow = r.prendre ? 1 : Math.max(0.45, Math.min(2.6, v ? v / m : c._v && S.lab[c._v] && S.lab[c._v].v == null ? 1.2 : 0.8)); }); }
      aj(); l.appendChild(plusmoins(function () { if (cases.length > 1) { cases.pop().remove(); larg(); } }, aj, 'un morceau')); B.appendChild(l);
      return { r: r, cases: cases, tot: tot, pieds: pieds };
    }), tout = null;
    if (s.tout) { var dt = el('div', 'tout', '<span>En tout</span>'); tout = neuve(); dt.appendChild(tout); B.appendChild(dt); }
    S.corps.appendChild(B); S.corps.appendChild(casier(pool((s.sansq ? [] : ['?']))));
    bouton('Vérifier mon schéma', function () {
      for (var i = 0; i < R.length; i++) { var m = juge(R[i]); if (m) return dire(m, 'non'); }
      if (tout && tout._v !== s.tout) { return dire(tout._v == null ? 'Quelle étiquette donne le total des barres ?' : 'Ce n\'est pas le total des barres.', 'non'); }
      suivante();
    });
    function juge(x) {
      var r = x.r, n = '« ' + r.nom + ' »', G = x.cases.map(function (c) { return c._v; }), E = r.parts, i;
      if (x.cases.length === 1 && E.length > 1 && G[0] == null) return n + ' : dans quoi cette barre se découpe-t-elle ? Ajoute des morceaux.';
      if (r.prendre) {
        if (x.cases.length !== E.length) return n + ' : en combien de parts égales faut-il couper ? Relis la fraction ou le ratio.';
        var k = x.cases.filter(function (c) { return c.classList.contains('colorie'); }).length; if (k !== r.prendre) return k ? n + ' : compte les parts coloriées. Que dit la fraction ou le ratio ?' : n + ' : touche les parts à colorier.';
        if (r.total && x.tot._v !== r.total) return x.tot._v == null ? 'Que vaut la barre entière ?' : 'Ce n\'est pas la valeur de la barre entière.';
        if (x.pieds._a._v !== r.sous) return x.pieds._a._v == null ? 'Quelle étiquette va avec la partie coloriée ?' : 'La partie coloriée ne correspond pas à cette étiquette.';
        if (r.reste && x.pieds._b._v !== r.reste) return 'Et le reste de la barre, à quoi correspond-il ?'; return '';
      }
      if (x.tot && x.tot._v !== r.total) return x.tot._v == null ? n + ' : que vaut la barre entière ?' : x.tot._v === '?' ? n + ' : on connait déjà la barre entière. Où est la partie qu\'on cherche ?' : n + ' : « ' + strip(x.tot._v) + ' » n\'est pas la barre entière.';
      var ids = {}; E.concat(G).forEach(function (v) { if (v) ids[v] = 1; });
      for (i in ids) { var e = E.filter(function (v) { return v === i; }).length, g = G.filter(function (v) { return v === i; }).length; if (g && !e) return i === '?' ? n + ' : on ne cherche pas un morceau de cette barre.' : n + ' : « ' + strip(i) + ' »' + (S.lab[i].n ? ', c\'est ' + S.lab[i].n + '. Est-ce' : ' : est-ce') + ' un morceau de cette barre ?'; }
      for (i in ids) { e = E.filter(function (v) { return v === i; }).length; g = G.filter(function (v) { return v === i; }).length; if (g !== e) return i === '?' ? n + (e > g ? ' : où est ce qu\'on cherche ?' : ' : un seul morceau est à chercher.') : !g ? n + ' : il manque un morceau.' : n + ' : combien de morceaux « ' + strip(i) + ' » faut-il ?'; }
      if (G.length !== E.length) return G.length > E.length ? n + ' : il y a un morceau vide en trop.' : n + ' : il manque un morceau, même vide.'; return '';
    }
  }
  function strip(id) { var d = el('div', '', html(id)), f = $('.fr', d); return f ? S.lab[id].frac.join('/') : d.textContent; }
  function frise(s) {
    consigne('Ajoute des étapes, puis pose tes étiquettes : une valeur sur un point, un changement entre deux points.<small>Un point peut rester vide.</small>');
    var B = el('div', 'schema frises'), R = s.rows.map(function (r) {
      var l = el('div', 'rang'), f = el('div', 'frise'), P = [], I = []; l.appendChild(el('div', 'rang-n', r.nom)); l.appendChild(f);
      function pt() { var d = el('div', 'f-pt', '<i></i>'), c = neuve(); d.appendChild(c); f.appendChild(d); P.push(c); }
      function it() { var d = el('div', 'f-in', '<svg viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true"><path d="M3 24C22 3 78 3 97 24m-9-5 9 5 1-10" vector-effect="non-scaling-stroke"/></svg>'), c = neuve(); d.insertBefore(c, d.firstChild); f.appendChild(d); I.push(c); }
      pt(); it(); pt(); l.appendChild(plusmoins(function () { if (I.length > 1) { f.lastChild.remove(); f.lastChild.remove(); P.pop(); I.pop(); } }, function () { if (I.length < 4) { it(); pt(); } }, 'une étape')); B.appendChild(l); return { r: r, P: P, I: I };
    });
    var q = s.rows.some(function (r) { return r.points.concat(r.inter).indexOf('?') >= 0; }); S.corps.appendChild(B); S.corps.appendChild(casier(pool(q ? ['?'] : [])));
    bouton('Vérifier mon schéma', function () {
      for (var i = 0; i < R.length; i++) { var x = R[i], n = '« ' + x.r.nom + ' »', k;
        if (x.I.length !== x.r.inter.length) return dire(n + ' : combien d\'évènements se suivent ? Relis l\'histoire.', 'non');
        for (k = 0; k < x.I.length; k++) if (x.I[k]._v !== x.r.inter[k]) { var v = x.I[k]._v; x.I[k].classList.add('faux'); return dire(v == null ? 'Que se passe-t-il entre ces deux points ?' : v === '?' ? (x.r.inter.indexOf('?') >= 0 ? 'Ce qu\'on cherche n\'est pas entre ces deux points.' : 'Ce qu\'on cherche n\'est pas un changement.') : x.r.inter.indexOf(v) >= 0 ? 'Relis l\'histoire : est-ce le bon ordre ?' : '« ' + strip(v) + ' » n\'est pas un changement entre ces deux points.', 'non'); }
        for (k = 0; k < x.P.length; k++) { v = x.P[k]._v; var e = x.r.points[k]; if (e === '' ? v != null && !(S.q.libre && S.q.libre[v]) : v !== e) { x.P[k].classList.add('faux'); return dire(v == null ? (e === '?' ? 'Où se trouve ce qu\'on cherche sur la frise ?' : 'Que sait-on au départ ?') : e === '' ? 'On ne connait pas encore la valeur à ce moment-là. Laisse ce point vide.' : 'Cette étiquette n\'est pas au bon endroit.', 'non'); } } }
      suivante();
    });
  }
  function tableau(s) {
    var ti = s.l.concat(s.leurre || []).sort(function () { return Math.random() - 0.5; }); ti.forEach(function (t, i) { S.lab['T' + i] = { id: 'T' + i, etiq: t, n: '', u: '', v: null, aj: 1, tit: 1 }; });
    consigne('Choisis les deux grandeurs du tableau, ajoute des colonnes, puis range tes étiquettes.<small>Ce qui va ensemble se met dans la même colonne. Une case peut rester vide.</small>');
    var dT = function (id) { return S.lab[id] && S.lab[id].tit; }, B = el('div', 'schema'), T = el('div', 'tablo'), H = [neuve('tete'), neuve('tete')], C = [], L = [el('div', 't-l'), el('div', 't-l')];
    H.forEach(function (h, i) { h._ok = dT; L[i].appendChild(h); T.appendChild(L[i]); });
    function aj() { if (C.length > 3) return; var c = [neuve(), neuve()]; c.forEach(function (x, i) { x._ok = function (id) { return !dT(id); }; L[i].appendChild(x); }); C.push(c); }
    aj(); B.appendChild(T); B.appendChild(plusmoins(function () { if (C.length > 1) C.pop().forEach(function (x) { x.remove(); }); }, aj, 'une colonne')); S.corps.appendChild(B);
    var tis = Object.keys(S.lab).filter(dT); S.corps.appendChild(casier(tis, 'titres')); S.corps.appendChild(casier(pool(['?']).filter(function (i) { return !dT(i); })));
    bouton('Vérifier mon schéma', function () {
      var h = H.map(function (x) { return x._v && S.lab[x._v].etiq; });
      if (!h[0] || !h[1]) return dire('Commence par nommer les deux lignes du tableau.', 'non'); if (h[0] === h[1]) return dire('Il faut deux grandeurs différentes.', 'non');
      var k = h.map(function (x) { return s.l.indexOf(x); }); if (k[0] < 0 || k[1] < 0) return dire('« ' + h[k[0] < 0 ? 0 : 1] + ' » : cette grandeur ne sert pas à répondre à la question.', 'non');
      var G = C.map(function (c) { var o = []; o[k[0]] = c[0]._v || ''; o[k[1]] = c[1]._v || ''; return o; }).filter(function (c) { return c[0] || c[1]; });
      if ([s.cols].concat(s.ou ? [s.ou] : [], s.ou ? [[s.cols[0], s.cols[1], s.ou[1]]] : []).some(function (E) { return E.length === G.length && E.every(function (e) { return G.some(function (g) { return g[0] === e[0] && g[1] === e[1]; }); }); })) { return suivante(); }
      if (!G.length) return dire('Range tes étiquettes dans le tableau.', 'non');
      var E = s.cols.concat(s.ou || []), l0 = E.map(function (e) { return e[0]; }), l1 = E.map(function (e) { return e[1]; }), m = '';
      G.forEach(function (g) { if (m) return; if ((g[0] && g[0] !== '?' && l0.indexOf(g[0]) < 0) || (g[1] && g[1] !== '?' && l1.indexOf(g[1]) < 0)) { var id = g[0] && g[0] !== '?' && l0.indexOf(g[0]) < 0 ? g[0] : g[1]; m = '« ' + strip(id) + ' » n\'est pas dans la bonne ligne. Regarde l\'unité.' + (l0.concat(l1).indexOf(id) < 0 ? ' Cette étiquette n\'a peut-être pas sa place ici.' : ''); } });
      if (!m) G.forEach(function (g) { if (!m && g[0] && g[1] && !E.some(function (e) { return e[0] === g[0] && e[1] === g[1]; })) m = g[0] === '?' || g[1] === '?' ? 'Ce qu\'on cherche n\'est pas dans la bonne colonne.' : '« ' + strip(g[0]) + ' » et « ' + strip(g[1]) + ' » ne vont pas ensemble. Relis l\'énoncé.'; });
      dire(m || (!G.some(function (g) { return g.indexOf('?') >= 0; }) && s.cols.some(function (c) { return c.indexOf('?') >= 0; }) ? 'Où se trouve ce qu\'on cherche ?' : 'Il manque quelque chose dans ton tableau.'), 'non');
    });
  }
  function figure(s) {
    var th = s.type === 'thales', W = 460, H = 312, dy = 14, P = s.pts, phase = 0, traits = {}, choisi = null, sommets = [], pris = {}, F = el('div', 'schema figure'), NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var rc = window.rough ? rough.svg(svg) : null, g0 = gr(), gt = gr(), gp = gr(); function gr() { var g = document.createElementNS(NS, 'g'); svg.appendChild(g); return g; }
    function ligne(g, a, b, c, w, gr) { if (rc) g.appendChild(rc.line(a[0], a[1] + dy, b[0], b[1] + dy, { stroke: c, strokeWidth: w, roughness: 1.1, bowing: 0.6, seed: 7 + a[0] + b[1] })); }
    s.traits.forEach(function (t) { ligne(g0, [t[0], t[1]], [t[2], t[3]], '#b9b2a4', 1.4); });
    var noms = Object.keys(P), cen = noms.reduce(function (c, k) { return [c[0] + P[k][0] / noms.length, c[1] + P[k][1] / noms.length]; }, [0, 0]); F.appendChild(svg);
    noms.forEach(function (k) { var b = el('button', 'pt', '<i></i><b>' + k + '</b>'); b.dataset.pt = k; b.setAttribute('aria-label', 'Point ' + k + ', ' + s.noms[k]); pc(b, P[k]); var dx = P[k][0] - cen[0], dz = P[k][1] - cen[1], n = Math.hypot(dx, dz) || 1; if (k === 'O') { dx = 0; dz = -1; n = 1; } if (th && k === 'P') { dx = 0.3; dz = 1.1; n = 1; } $('b', b).style.transform = 'translate(' + (dx / n * 19).toFixed(1) + 'px,' + (dz / n * 19).toFixed(1) + 'px)'; b.addEventListener('click', function () { toucher(k); }); F.appendChild(b); pris[k] = b; });
    function pc(e, p) { e.style.left = p[0] / W * 100 + '%'; e.style.top = (p[1] + dy) / H * 100 + '%'; }
    var c = consigne(''), leg = el('p', 'legende', noms.map(function (k) { return '<b>' + k + '</b> ' + s.noms[k]; }).join(' · ')); S.corps.appendChild(F); S.corps.appendChild(leg);
    var cible = th ? [s.petit, s.grand] : [s.tri], coul = th ? ['#1a7a50', '#c0392b'] : ['#2b3340'];
    function dit() { c.innerHTML = phase < cible.length ? (th ? 'Trace le ' + (phase ? '<b class="mr">grand</b>' : '<b class="mv">petit</b>') + ' triangle : touche ses trois sommets.' : 'Relie les trois points qui forment un triangle utile.') + '<small>Touche les points un par un.</small>' : phase === cible.length && !th ? 'Où est l\'angle droit ? Touche son sommet.' : 'Pose tes étiquettes sur les longueurs.'; }
    dit(); var bv = bouton('Effacer', function () { sommets = []; dessine(); dire(''); }, 'b-sec');
    function dessine() {
      gp.innerHTML = ''; noms.forEach(function (k) { pris[k].classList.toggle('pris', sommets.indexOf(k) >= 0); });
      var col = coul[Math.min(phase, coul.length - 1)]; for (var i = 1; i < sommets.length; i++) ligne(gp, P[sommets[i - 1]], P[sommets[i]], col, 3); }
    function triangle(k) { var t = k.split('').map(function (x) { return P[x]; }), i = cible.indexOf(k), col = coul[i]; if (rc) gt.insertBefore(rc.polygon(t.map(function (p) { return [p[0], p[1] + dy]; }), { stroke: col, strokeWidth: 2.6, roughness: 1, bowing: 0.6, fill: col, fillStyle: 'hachure', hachureGap: 13, fillWeight: 0.5, hachureAngle: i ? 45 : -45, seed: 11 }), null); }
    function toucher(k) {
      if (!zone.classList.contains('active') || F.closest('.fini')) return;
      if (phase < cible.length) {
        if (sommets.indexOf(k) >= 0) { sommets = sommets.filter(function (x) { return x !== k; }); return dessine(); }
        sommets.push(k); dessine(); dire(''); if (sommets.length < 3) return;
        var d = sommets.slice().sort().join(''), ok = cible[phase].split('').sort().join('') === d;
        if (!ok) { var m; if (th && cible[1 - phase].split('').sort().join('') === d) m = phase ? 'Celui-ci, c\'est le petit triangle. Tu l\'as déjà tracé.' : 'C\'est le grand triangle. Commence par le petit.'; else if (th) m = 'Cette forme n\'est pas un des deux triangles de Thalès. Un triangle a un sommet commun avec l\'autre : ' + s.petit[0] + ', ' + s.noms[s.petit[0]] + '.'; else m = aligne(sommets) ? 'Ces trois points sont alignés : ils ne forment pas de triangle.' : 'Ce triangle ne contient pas toutes les longueurs de l\'énoncé.'; dire(m, 'non'); sommets = []; setTimeout(dessine, 500); return; }
        sommets = []; triangle(cible[phase]); phase++; dessine(); dit(); if (th && phase === 2) longueurs(); return;
      }
      if (!th && phase === 1) {
        if (s.tri.indexOf(k) < 0) return dire('Choisis un sommet de ton triangle.', 'non');
        if (k !== s.droit) return dire('Regarde l\'angle en ' + k + ' : il est pointu. Quel mot de l\'énoncé annonce un angle droit ?', 'non');
        var o = s.tri.replace(k, '').split('').map(function (x) { var v = [P[x][0] - P[k][0], P[x][1] - P[k][1]], n = Math.hypot(v[0], v[1]); return [v[0] / n * 16, v[1] / n * 16]; }), a = P[k]; ligne(gt, [a[0] + o[0][0], a[1] + o[0][1]], [a[0] + o[0][0] + o[1][0], a[1] + o[0][1] + o[1][1]], '#2b3340', 2); ligne(gt, [a[0] + o[0][0] + o[1][0], a[1] + o[0][1] + o[1][1]], [a[0] + o[1][0], a[1] + o[1][1]], '#2b3340', 2);
        phase++; dire(''); dit(); longueurs();
      }
    }
    function aligne(t) { var a = P[t[0]], b = P[t[1]], c = P[t[2]]; return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) < 900; }
    function longueurs() {
      bv.remove(); var K = {}, L = s.long, ps = Object.keys(L); F.classList.add('long');
      ps.forEach(function (k) {
        var a = P[k[0]], b = P[k[1]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = [-(b[1] - a[1]), b[0] - a[0]], l = Math.hypot(n[0], n[1]); n = [n[0] / l, n[1] / l];
        var tr = (th ? cible.filter(function (t) { return t.indexOf(k[0]) >= 0 && t.indexOf(k[1]) >= 0; })[0] : s.tri).replace(k[0], '').replace(k[1], ''), o = P[tr] || cen; if ((o[0] - m[0]) * n[0] + (o[1] - m[1]) * n[1] > 0) n = [-n[0], -n[1]];
        var vert = Math.abs(n[0]) > 0.8, w = vert ? 46 : Math.abs(n[1]) > 0.95 ? 42 : 24;
        if (th && k === 'SA') { m[0] += 62; w = 42; } if (th && k === 'PH') { n = [1, 0]; w = 48; m[1] -= 14; }
        var c = neuve('sur', k); pc(c, [Math.max(44, Math.min(W - 44, m[0] + n[0] * w)), Math.max(2, Math.min(H - dy - 30, m[1] + n[1] * w))]); c.setAttribute('aria-label', 'Longueur ' + k); K[k] = c; F.appendChild(c); });
      S.corps.appendChild(casier(pool(['?'])));
      var b = el('button', 'b-ok', 'Vérifier mon schéma'); actions.insertBefore(b, actions.firstChild); b.onclick = function () {
        for (var i = 0; i < ps.length; i++) { var k = ps[i], v = K[k]._v; if (v !== L[k]) { K[k].classList.add('faux'); return dire(v == null ? 'Que mesure [' + k + '] ? De « ' + s.noms[k[0]] + ' » à « ' + s.noms[k[1]] + ' ».' : v === '?' ? '[' + k + '] est connu : son étiquette existe. Où est la longueur qu\'on cherche ?' : 'Relis : [' + k + '] va de « ' + s.noms[k[0]] + ' » à « ' + s.noms[k[1]] + ' ».', 'non'); } }
        suivante(); };
    }
  }

  /* ─── 3. Estimer ─── */
  function estimer() {
    var e = S.q.est, a = e[4][0], b = e[4][1], u = S.uEst = S.q.uest || S.q.r.R.u, am = b - a, pas = u === 'heure' ? 15 : am <= 12 ? 0.5 : am <= 60 ? 1 : am <= 200 ? 5 : 10, bouge = false;
    consigne('À ton avis, la réponse est proche de combien ? Fais glisser le repère, sans poser de calcul.');
    var R = el('div', 'regle'), i = el('input'), v = el('output', 'bulle', 'environ ?'); i.type = 'range'; i.min = a; i.max = b; i.step = pas; i.value = a; i.setAttribute('aria-label', 'Mon estimation'); R.appendChild(v); R.appendChild(i); R.appendChild(grad(a, b, u)); S.corps.appendChild(R);
    i.oninput = function () { bouge = true; var x = +i.value; v.textContent = 'environ ' + txt(x, u); v.style.left = 'clamp(4.3rem, 17px + (100% - 34px)*' + (x - a) / am + ', 100% - 4.3rem)'; dire(''); }; v.style.left = '4.3rem';
    bouton('C\'est mon estimation', function () {
      var x = +i.value; if (!bouge) return dire('Fais d\'abord glisser le repère sur la règle.');
      if (x <= e[0]) return dire(e[2] + ' Déplace ton repère.', 'non'); if (x > e[1]) return dire(e[3] + ' Déplace ton repère.', 'non');
      S.est = x; S.corps.innerHTML = '<p class="fait">Je pense trouver environ <b>' + txt(x, u) + '</b>.</p>'; suivante(); });
  }
  function grad(a, b, u) { var g = el('div', 'grad'); var n = [5, 4, 6, 3, 7].filter(function (x) { return [1, 2, 5, 10, 15, 20, 25, 30, 50, 60, 100, 120, 200, 250, 500].indexOf((b - a) / x) >= 0; })[0] || 5; for (var k = 0; k <= n; k++) { var s = el('span', '', txt(D.arr(a + (b - a) * k / n, 1), u === 'heure' ? u : '')); s.style.left = 'calc(17px + (100% - 34px)*' + k / n + ')'; g.appendChild(s); } return g; }

  /* ─── 4. Calculer ─── */
  function calculer() { S.q.lignes ? rediger(function () { var d = S.q.donne, r = S.q.r[d.id]; S.lab[d.id] = { id: d.id, v: d.v, u: r.u, n: r.n, ap: d.env }; if (d.id === 'R') { S.rep = S.lab.R; suivante(); } else operations(); }) : operations(); }
  function rediger(apres) {
    var L = S.q.lignes, i = 0, K = el('div', 'copie'), dernier = null; consigne('Complète la rédaction, ligne par ligne.<small>Touche une proposition, ou écris le nombre dans la case.</small>'); S.corps.appendChild(K); var ch = el('div', 'choix provisoire'); S.corps.appendChild(ch); va();
    function va() {
      ch.innerHTML = ''; if (i >= L.length) { $$('.consigne', S.corps).forEach(function (e) { e.remove(); }); return apres(); }
      var l = L[i], p = el('div', 'ligne' + (l.g ? ' g' : '')), T = [], fait = false;
      if (l.fl) { var bl = el('div', 'fleches'), eq = el('p', 'eq', l.fl[0] + ' ' + l.fl[1] + ' = ' + l.fl[2]); bl.innerHTML = AR; bl.insertBefore(eq, bl.children[1]); K.appendChild(p); K.appendChild(bl); if (dernier) dernier.classList.add('passe'); dernier = bl; bl._eq = eq; }
      else if (dernier && L[i - 1].fl) { p.className = 'ligne eq2'; dernier.appendChild(p); } else K.appendChild(p);
      if (l.g) p.appendChild(el('b', 'mot-cle', l.g));
      var sp = el('span', 'tx'); p.appendChild(sp); var parts = (l.t || '').split(/(\[\d\]²?|√\[\d\])/);
      parts.forEach(function (x) { var m = /^(√?)\[(\d)\](²?)$/.exec(x); if (!m) { sp.appendChild(el('span', '', x)); return; } var t = trou(l.tr[m[2]], +m[2]), h = sp; if (m[1]) { h = el('span', 'rac', '<svg viewBox="0 0 14 34" preserveAspectRatio="none" aria-hidden="true"><path d="M1 20l4-2 4 14 4-31" vector-effect="non-scaling-stroke"/></svg>'); var bar = el('span', 'rac-b'); bar.appendChild(t); h.appendChild(bar); sp.appendChild(h); } else sp.appendChild(t); if (m[3]) sp.appendChild(el('sup', '', '2')); });
      if (l.quot) { var Q = el('div', 'quots'); for (var q = 0; q < l.quot; q++) { if (q) Q.appendChild(el('span', '', '=')); Q.appendChild(fr(trou(l.tr[2 * q], 2 * q), trou(l.tr[2 * q + 1], 2 * q + 1))); } p.appendChild(Q); }
      if (l.quot2) { Q = el('div', 'quots'); var n = 0, cs = l.quot2.map(function (x) { return x ? el('span', 'let', x) : trou(l.tr[n], n++); }); Q.appendChild(fr(cs[0], cs[1])); Q.appendChild(el('span', '', '=')); Q.appendChild(fr(cs[2], cs[3])); p.appendChild(Q); }
      if (l.eq) p.appendChild(el('p', 'eq seul', l.eq));
      montrerPlus(p); i++;
      if (!l.tr.length) return va();
      var act = null; vise(T[0]);
      function fr(a, b) { var f = el('span', 'quo'); f.appendChild(a); f.appendChild(b); return f; }
      function trou(tr, k) { var t; if (tr.v != null) { t = champ('trou'); t.setAttribute('aria-label', 'Nombre à écrire'); t.onchange = function () { t._v = lire(t.value); if (t.value && isNaN(t._v)) { t._v = null; t.classList.add('faux'); return dire('Écris un nombre dans cette case.'); } if (!t.value) t._v = null; plein(); }; t.onfocus = function () { vise(t, 1); }; } else { t = el('button', 'trou'); t.innerHTML = '&nbsp;'; t.setAttribute('aria-label', 'À compléter'); t.onclick = function () { if (!fait) vise(t); }; } t._tr = tr; t._v = null; T[k] = t; t.dataset.trou = k; return t; }
      function vise(t, sansF) { act = t; T.forEach(function (x) { x.classList.toggle('vise', x === t); }); ch.innerHTML = ''; if (!t) return; var o = t._tr.o; if (t._tr.p) o = Object.keys(S.lab).filter(function (k) { return S.q.d[k]; }); if (!o) { if (!sansF && matchMedia('(pointer:fine)').matches) t.focus({ preventScroll: true }); return; } o.forEach(function (x) { var b = el('button', 'prop', t._tr.p ? html(x) : mx(x)); b.dataset.r = x; b.onclick = function () { t._v = x; t.innerHTML = b.innerHTML; t.classList.remove('faux'); t.classList.add('plein'); dire(''); var s = T.filter(function (y) { return y._v == null; })[0]; vise(s || null); plein(); }; ch.appendChild(b); }); if (!ch._v) montrerPlus(ch); }
      function plein() {
        if (fait || T.some(function (t) { return t._v == null; })) { var s = T.filter(function (y) { return y._v == null; })[0]; if (s && !fait && document.activeElement === document.body) vise(s); return; }
        var bad = [], m = '';
        if (l.verif) { m = l.verif(T.map(function (t) { return t._v; })); if (m !== true) { T.forEach(function (t) { t.classList.add('faux'); }); return dire(m, 'non'); } }
        else {
          var att = function (t) { return t._tr.v != null ? t._tr.v : t._tr.p || t._tr.r; }, bon = function (t, a) { return t._tr.v != null ? Math.abs(t._v - a) <= (t._tr.tol || 1e-6) : t._v === a; };
          var gr = {}; T.forEach(function (t) { if (t._tr.gr) (gr[t._tr.gr] = gr[t._tr.gr] || []).push(t); });
          T.forEach(function (t) { if (t._tr.gr) { var g = gr[t._tr.gr]; if (g._ok == null) { var A = g.map(att); g._ok = g.every(function (x) { for (var j = 0; j < A.length; j++) if (bon(x, A[j])) { A.splice(j, 1); return true; } return false; }); } if (!g._ok && !g.some(function (x) { return x !== t && att(x) === t._v && 0; })) { if (!g.map(att).some(function (a) { return bon(t, a); }) || g[0]._v === g[1]._v) bad.push(t); } } else if (!bon(t, att(t))) bad.push(t); });
          if (bad.length) { bad.forEach(function (t) { t.classList.add('faux'); }); var t = bad[0], f = (t._tr.faux || []).filter(function (x) { return eg(x[0], t._v); })[0]; if (!bad[0]._tr.v) vise(t); return dire(f ? f[1] : t._tr.e, 'non'); }
        }
        fait = true; dire(''); T.forEach(function (t) { var s = el('span', 'mis', t.tagName === 'INPUT' ? nb(t._v) : t.innerHTML); t.replaceWith(s); });
        if (l.fl) { var o = T[0]._v, h = dernier._eq.textContent, k = h.lastIndexOf(o); if (/^\d+$/.test(o)) k = h.indexOf(o + 'x'); dernier._eq.innerHTML = h.slice(0, k) + '<span class="entoure">' + h.slice(k, k + o.length) + '</span>' + h.slice(k + o.length); dernier.classList.add('ouvert'); $$('.f-op', dernier).forEach(function (x) { x.textContent = T[1]._v; }); }
        ch.innerHTML = ''; va();
      }
    }
  }
  var AR = '<span class="fg"><b class="f-op"></b><svg viewBox="0 0 30 60" aria-hidden="true"><path d="M27 6C4 12 4 46 24 54m-9-7 10 7-9 6"/></svg></span><span class="fd"><svg viewBox="0 0 30 60" aria-hidden="true"><path d="M3 6c23 6 23 40 3 48m9-7-10 7 9 6"/></svg><b class="f-op"></b></span>';
  function mx(x) { return /^[^a-zà-ü]*x?²?[^a-zà-ü]*$/.test(x) ? x.replace(/x/g, '<em>x</em>') : /[a-z]{2}/.test(x) ? x : x.replace(/x/g, '<em>x</em>'); }
  function montrerPlus(e) { var r = e.getBoundingClientRect(); if (r.bottom > innerHeight - 80) scrollBy({ top: r.bottom - innerHeight + 130, behavior: DOUX }); }

  function minCalc() { return Math.min.apply(null, S.q.voies.map(function (v) { return v.length; })); }
  function operations() {
    var q = S.q, H = el('div', 'lignes'), n = minCalc();
    consigne(q.lignes ? 'Il reste à répondre à la question.' : (S.aide === 1 ? 'Pose tes calculs, dans l\'ordre. Il en faut ' + (n > 1 ? 'au moins ' + n : 'un seul') + '.' : 'Pose tes calculs, dans l\'ordre.') + '<small>Choisis une étiquette, une opération, une autre étiquette, puis écris le résultat.</small>'); S.corps.appendChild(H);
    var cas; function range() { var c = casier(Object.keys(S.lab).filter(function (k) { var l = S.lab[k]; return l.v != null && !l.ratio && !l.tit; })), a = el('button', 'etiq autre', 'Un autre nombre'); a.classList.add('fixe'); a.onclick = autre; c.appendChild(a); if (cas) cas.replaceWith(c); else S.corps.appendChild(c); cas = c; }
    range(); ligne();
    if (S.aide === 3) { var br = bouton('J\'ai ma réponse', reponse); }
    function autre() { var a = $('.autre', cas), i = champ('mini'); i.setAttribute('aria-label', 'Un autre nombre'); a.replaceWith(i); i.focus(); var f = false; i.onchange = i.onblur = function () { if (f) return; f = true; var v = lire(i.value); i.replaceWith(a); if (isNaN(v)) return; var id = 'n' + (S.nn = (S.nn || 0) + 1); S.lab[id] = { id: id, v: v, u: '', n: '', libre: 1 }; var c = [cA, cB].filter(function (x) { return x._v == null && !x.hidden; })[0]; if (c) mettre(c, id); }; }
    var cA, cB, o, res;
    function ligne() {
      var l = el('div', 'calcul'), ops = el('div', 'ops'), u = el('span', 'u-res'), v = el('button', 'b-ok petit', 'Valider'), cv = el('span', 'vers'); o = null; cA = neuve(); cB = neuve(); var eqs = el('span', 'egal', '='), cr = el('span', 'cr');
      ['+', '−', '×', '÷'].concat(S.p.niv === '6e' || S.p.niv === '5e' ? ['÷r'] : [], ['→']).forEach(function (s) { var b = el('button', 'op', s === '÷r' ? '÷ <small>avec reste</small>' : s === '→' ? 'Convertir' : s); b.dataset.op = s; b.onclick = function () { o = s; $$('button', ops).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); sig.textContent = s === '÷r' ? '÷' : s; dire(''); forme(); }; ops.appendChild(b); });
      var sig = el('span', 'sig', '?'), rg = el('div', 'expr'); [cA, sig, cB, cv, eqs, cr, u, v].forEach(function (x) { rg.appendChild(x); }); l.appendChild(rg); l.appendChild(ops); H.appendChild(l); cv.hidden = true; cA._f = cB._f = forme;
      S.surEtiq = function (id) { var c = [cA, cB].filter(function (x) { return x._v == null && !x.hidden; })[0]; if (!c || arme) return false; mettre(c, id); S.frais = c; dire(''); return true; };
      var sg = ''; function forme() {
        cB.hidden = o === '→'; cv.hidden = o !== '→'; eqs.hidden = false; var a = S.lab[cA._v], f = o === '→' && a && FAM[a.u], qf = fracs(a, S.lab[cB._v]), g = o + '|' + (a ? a.u : '') + (qf ? '|f' : ''); if (g === sg) return; sg = g;
        cv.innerHTML = ''; u.textContent = '';
        if (o === '→') { cv._u = null; if (!f) cv.innerHTML = '<small>' + (a ? 'pas de conversion ici' : 'choisis une étiquette') + '</small>'; else CIB[f[0]].filter(function (x) { return x !== a.u; }).forEach(function (x) { var b = el('button', 'op', x); b.dataset.u = x; b.onclick = function () { cv._u = x; u.textContent = x; $$('button', cv).forEach(function (y) { y.setAttribute('aria-pressed', y === b); }); dire(''); }; cv.appendChild(b); }); }
        cr.innerHTML = ''; cr.classList.toggle('en-frac', !!qf); res = []; var nn = qf ? ['', ''] : a && estH(a.u) && (o === '+' || o === '−') ? ['h', 'min'] : o === '÷r' ? ['reste', ''] : [''];
        nn.forEach(function (x, j) { var i = champ('res'); i.setAttribute('aria-label', qf ? (j ? 'Dénominateur du résultat' : 'Numérateur du résultat') : 'Résultat'); res.push(i); cr.appendChild(i); if (x) cr.appendChild(el('span', 'u', x)); i.onchange = function () { setTimeout(function () { if (i.isConnected && res.every(function (y) { return y.value; }) && document.activeElement !== v && !res.some(function (y) { return y === document.activeElement; })) valide(); }, 120); }; });
      }
      /* deux fractions, ou un entier et une fraction, ajoutés ou soustraits : le résultat s'écrit en fraction */
      function fracs(a, b) { return (o === '+' || o === '−') && a && b && (a.frac || b.frac) && !a.u && !b.u && S.p.niv === '5e' && [a, b].every(function (x) { return x.frac || x.v % 1 === 0; }); }
      forme(); var der = 0; v.onclick = function () { valide(1); };
      function valide(cl) {
        if (Date.now() - der < 200 && cl) return; der = Date.now(); var A = S.lab[cA._v], B = S.lab[cB._v];
        if (!l.isConnected || l.classList.contains('faite')) return;
        if (!A || (o !== '→' && !B)) return dire('Il manque un nombre dans ton calcul.'); if (!o) return dire('Choisis une opération.'); if (o === '→' && !cv._u) return dire('Choisis l\'unité d\'arrivée.');
        if (res.some(function (i) { return !i.value; })) return dire('Écris le résultat de ton calcul.');
        var L = res.map(function (i) { return lire(i.value); }); if (L.some(isNaN)) return dire('Écris un nombre dans la case du résultat.');
        var qf = fracs(A, B), lu = qf ? L[0] / L[1] : res.length === 2 && o !== '÷r' ? L[0] * 60 + L[1] : L[0], vrai, un = ''; if (qf && !L[1]) return dire('Le nombre du bas d\'une fraction ne peut pas être 0.');
        if (o === '→') { vrai = A.v * facteur(A.u, cv._u); un = cv._u; }
        else {
          var pg = q.pieges.filter(function (p) { return p[0] === o && ((m1(p[1], A) && m1(p[2], B)) || ((o === '+' || o === '×') && m1(p[1], B) && m1(p[2], A))); })[0]; if (pg && S.aide < 3 && !prevu(op(o, A.v, B.v), o, A, B)) return dire(pg[3], 'non');
          if (o === '+' || o === '−') {
            var cp = function (u) { return estH(u) ? 'T' : FAM[u] ? FAM[u][0] : u; };
            if (A.u && B.u && A.u !== B.u && !(estH(A.u) && estH(B.u))) return dire(cp(A.u) === cp(B.u) ? 'Les deux nombres ne sont pas dans la même unité : ' + A.u + ' et ' + B.u + '. Convertis d\'abord.' : 'On ne peut pas ' + (o === '+' ? 'ajouter' : 'soustraire') + ' des ' + nu(A.u) + ' et des ' + nu(B.u) + '.', 'non');
            if (o === '−' && A.v < B.v && S.uR !== '°C' && !q.relatifs) return dire('Tu enlèves un nombre plus grand que celui de départ. Dans quel ordre faut-il soustraire ?', 'non');
          }
          if ((B.v === 0 && o[0] === '÷') || ((o === '×' || o[0] === '÷') && B.libre && B.v === 1)) return dire('Ce calcul ne change rien. Cherche une autre idée.');
          vrai = op(o, A.v, B.v); un = o === '+' || o === '−' ? A.u || B.u : FAM[A.u] && !FAM[B.u] && o !== '÷r' ? A.u : FAM[B.u] && !FAM[A.u] && o === '×' ? B.u : '';
          if (o === '+' && A.u === 'durée' && B.u === 'heure') un = 'heure';
          if (o === '×' || o === '÷') { var ar = function (u) { return u === '€' || u === '%'; }; if (A.u === '€' && B.u !== '€' || o === '×' && B.u === '€') un = B.u === '%' || A.u === '%' ? '' : '€'; else if (ar(A.u) || ar(B.u) || (A.libre && [10, 60, 100, 1000].indexOf(A.v) >= 0) || (B.libre && [10, 60, 100, 1000].indexOf(B.v) >= 0)) un = ''; }
        }
        var k = trouve(vrai, un, o, A, B), rn = o === '÷r' ? D.arr(A.v - vrai * B.v) : 0;
        if (!k && S.aide < 3 && o !== '→') return dire('Ce calcul ne mène pas à la réponse. Que voulais-tu trouver ? Regarde ton schéma.', 'non');
        var ap = !qf && Math.abs(vrai - D.arr(vrai, 4)) > 1e-9, ok = ap ? Math.abs(lu - vrai) <= Math.max(0.0051, 0) || Math.abs(lu - vrai) <= 0.051 && Math.abs(vrai) > 10 : eg(lu, vrai); if (o === '÷r' && L[1] !== rn) ok = false;
        if (!ok) { res.forEach(function (i) { i.classList.add('faux'); }); if (qf) return dire(A.frac && B.frac && L[1] === A.frac[1] + B.frac[1] ? 'On n\'ajoute pas les dénominateurs. Écris d\'abord les deux fractions avec le même dénominateur.' : 'L\'opération convient, mais pas le résultat. ' + (A.frac && B.frac ? 'As-tu mis les deux fractions au même dénominateur ?' : 'Écris d\'abord le nombre entier avec le même dénominateur que la fraction.'), 'non'); return dire(o === '→' ? (eg(lu, A.v * A.v / vrai) ? 'Tu es parti dans le mauvais sens : en ' + cv._u + ', le nombre doit être plus ' + (vrai > A.v ? 'grand' : 'petit') + '.' : 'La conversion n\'est pas juste. Combien de ' + (vrai > A.v ? cv._u + ' dans 1 ' + A.u : A.u + ' dans 1 ' + cv._u) + ' ?') : res.length === 2 && o !== '÷r' ? 'L\'opération convient, mais pas le résultat. Rappel : 1 h = 60 min.' : (S.aide < 3 ? 'L\'opération convient. ' : '') + 'Refais ce calcul, le résultat n\'est pas juste.', 'non'); }
        l.classList.add('faite'); var id, R = k && q.r[k];
        if (k) { id = k; S.lab[id] = { id: id, v: vrai, u: o === '→' || un && FAM[un] && FAM[R.u] ? un : R.u, n: R.n, ap: ap, res: 1 }; } else { id = 'c' + S.calculs; S.lab[id] = { id: id, v: vrai, u: un, n: '', ap: ap, res: 1 }; } if (qf) S.lab[id].frac = L.slice(); S.calculs++;
        l.innerHTML = '<p>' + html(cA._v) + (o === '→' ? '' : ' ' + (o === '÷r' ? '÷' : o) + ' ' + (q.relatifs && B.v < 0 ? '(' + html(cB._v) + ')' : html(cB._v))) + ' ' + (ap ? '≈' : '=') + ' <b>' + (o === '÷r' ? nb(vrai) + '</b>, reste ' + nb(rn) + '<b>' : qf ? html(id) : txt(ap ? D.arr(vrai, 2) : vrai, S.lab[id].u)) + '</b></p>' + (S.lab[id].n && S.aide < 3 ? '<small>' + S.lab[id].n + '</small>' : ''); dire('');
        if (id === 'R' && S.aide < 3) { if (q.strict && S.lab.R.u !== S.uR) { S.lab.x0 = S.lab.R; S.lab.x0.id = 'x0'; delete S.lab.R; range(); ligne(); return dire('Tu y es presque. Relis l\'unité demandée dans la question.'); } S.rep = S.lab.R; S.surEtiq = null; cas.remove(); return suivante(); }
        range(); ligne(); montrerPlus(actions);
      }
    }
    function m1(p, L) { return !!L && (typeof p === 'number' ? eg(p, L.v) : p === L.id || (!!L.libre && S.vals[p] != null && eg(S.vals[p], L.v))); }
    function prevu(v, o, A, B) { var x = null; q.voies.forEach(function (w) { w.forEach(function (s) { if (x === 'R' || (x && s[3] !== 'R') || s[0] !== o || S.lab[s[3]] || !eg(S.vals[s[3]], v)) return; if (o === '→' ? m1(s[1], A) : (m1(s[1], A) && m1(s[2], B)) || ((o === '+' || o === '×') && m1(s[1], B) && m1(s[2], A))) x = s[3]; }); }); return x; }
    function trouve(v, u, o, A, B) { var V = {}, x = prevu(v, o, A, B); if (x) return x; q.voies.forEach(function (w) { w.forEach(function (s) { V[s[3]] = 1; }); }); var K = Object.keys(V), k = K.filter(function (k) { return eg(S.vals[k], v) && (!u || !q.r[k].u || u === q.r[k].u || !FAM[u]) && !S.lab[k]; }); if (!k.length && FAM[u]) k = K.filter(function (k) { var r = q.r[k].u; return FAM[r] && FAM[r][0] === FAM[u][0] && eg(S.vals[k] * FAM[r][1], v * FAM[u][1]) && !S.lab[k]; }); if (k.indexOf('R') >= 0) return 'R'; return k[0] || null; }
    function reponse() {
      if ($('.ma-rep', S.corps)) return; $$('.calcul:not(.faite)', H).forEach(function (e) { e.remove(); }); S.surEtiq = null; cas.hidden = true; br.hidden = true;
      var p = el('div', 'ma-rep provisoire', '<label>Ma réponse :</label> '), i = champ(), us = el('span', 'unites'), un = null, L = unites(); p.appendChild(i); p.appendChild(us); L.forEach(function (x) { var b = el('button', 'op', x); b.dataset.u = x; b.onclick = function () { un = x; $$('button', us).forEach(function (y) { y.setAttribute('aria-pressed', y === b); }); }; us.appendChild(b); });
      var v = el('button', 'b-ok petit', 'Vérifier ma réponse'), r = el('button', 'b-sec petit', 'Reprendre mes calculs'); p.appendChild(v); p.appendChild(r); S.corps.appendChild(p); montrerPlus(p);
      r.onclick = function () { p.remove(); br.hidden = false; cas.hidden = false; dire(''); ligne(); };
      v.onclick = function () {
        var x = lire(i.value), R = S.vR; if (isNaN(x)) return dire('Écris un nombre.'); if (!un) return dire('Choisis aussi l\'unité.');
        var c = FAM[un] && FAM[S.uR] && FAM[un][0] === FAM[S.uR][0] ? facteur(un, S.uR) : un === S.uR ? 1 : 0, tol = Math.abs(R - D.arr(R, 4)) > 1e-9 ? 0.051 : 1e-6;
        if (Math.abs(x * (c || 1) - R) <= tol && c) { S.rep = { v: D.arr(x), u: un, n: q.r.R.n }; S.corps.appendChild(el('p', 'fait', 'Ma réponse : <b>' + txt(S.rep.v, un) + '</b>')); return suivante(); }
        i.classList.add('faux'); if (Math.abs(x - R) <= tol) return dire('Le nombre est bon, mais pas l\'unité. Relis la question.', 'non');
        var f = q.finaux.filter(function (y) { return Math.abs(y[0] - x) < 0.0051; })[0]; if (f) return dire(f[1], 'non');
        if (S.p.id === '6-minibus' && x % 1) return dire('On ne peut pas réserver un morceau de minibus.', 'non');
        dire('Ce n\'est pas la réponse. ' + (x <= q.est[0] ? q.est[2] : x > q.est[1] ? q.est[3] : 'Reprends tes calculs : chaque résultat a-t-il un sens dans l\'histoire ?'), 'non');
      };
    }
  }
  function nu(u) { return { '€': 'euros', '%': 'pourcentages', g: 'grammes', kg: 'kilogrammes', m: 'mètres', cm: 'centimètres', km: 'kilomètres', min: 'minutes', h: 'heures', s: 'secondes', L: 'litres', mL: 'millilitres', cL: 'centilitres', fois: 'fois', heure: 'heures', 'durée': 'durées' }[u] || u; }
  function unites() { var u = S.uR, L = FAM[u] ? CIB[FAM[u][0]].slice() : [u]; ['€', 'm', 'min', 'personnes', 'minibus'].forEach(function (x) { if (L.length < 5 && L.indexOf(x) < 0 && (!FAM[x] || !FAM[u] || FAM[x][0] !== FAM[u][0])) L.push(x); }); return L; }

  /* ─── 5. Vérifier et répondre ─── */
  function repondre() {
    var e = S.q.est, a = e[4][0], b = e[4][1], f = FAM[S.rep.u] && FAM[S.uEst] ? facteur(S.rep.u, S.uEst) : 1, r = S.rep.v * f, pos = function (x) { return 'calc(17px + (100% - 34px)*' + Math.max(0, Math.min(1, (x - a) / (b - a))) + ')'; };
    var R = el('div', 'regle compare', '<span class="mk est" style="left:' + pos(S.est) + '"><b>estimé</b></span><span class="mk res" style="left:' + pos(r) + '"><b>calculé</b></span><span class="rail"></span>'); R.appendChild(grad(a, b, S.uEst)); S.corps.appendChild(R);
    var ecart = Math.abs(r - S.est), pres = ecart <= Math.max(Math.abs(r) * 0.3, (b - a) * 0.08), c = consigne('Tu avais estimé <b>' + txt(S.est, S.uEst) + '</b> et tu as trouvé <b>' + txt(D.arr(S.rep.v, 2), S.rep.u) + '</b>. Est-ce proche ?');
    S.corps.insertBefore(c, R); var o = bouton('Oui, c\'est proche', function () { suite(1); }, 'b-ok'), n = bouton('Non, c\'est loin', function () { suite(0); }, 'b-sec');
    function suite(x) { o.remove(); n.remove(); c.remove(); R.remove(); S.corps.appendChild(el('p', 'fait', pres ? 'Mon résultat est proche de mon estimation.' : 'Mon résultat est loin de mon estimation, mais il est possible.')); if (!!x !== pres) dire(pres ? 'Les deux repères étaient pourtant voisins sur la règle.' : 'Les deux repères étaient éloignés sur la règle. Dans ce cas, on relit ses calculs avant de répondre.'); S.aide === 1 ? tuiles() : libre(); }
    function tuiles() {
      var q = S.q, ph = q.ph, v = txt(D.arr(S.rep.v, 2), S.rep.u), pt = ph[2] === '.', bon = [ph[0], v].concat(pt ? [] : [ph[2]]), fu = { '€': '%', '°C': 'cm', cm: 'cm²', m: 'm²', km: 'km/h', pages: 'livres', places: 'élèves', licenciés: '%', cL: 'cm' }[S.rep.u] || 'm', T = bon.concat([q.faux, S.rep.u === '€' ? D.eur(S.rep.v) + '\u00a0%' : nb(D.arr(S.rep.v, 2)) + '\u00a0' + fu]).filter(Boolean).map(function (t, i) { return { t: t, i: i, k: Math.random() }; }).sort(function (a, b) { return a.k - b.k; });
      consigne('Construis la phrase réponse. Touche les morceaux dans l\'ordre.'); var P = el('p', 'phrase'), Z = el('div', 'tuiles provisoire'), mis = []; S.corps.appendChild(P); S.corps.appendChild(Z);
      T.forEach(function (x) { var t = el('button', 'tuile', x.t); t.dataset.i = x.i; t.onclick = function () { dire(''); var k = mis.indexOf(t); if (k >= 0) { mis.splice(k, 1); Z.appendChild(t); } else { mis.push(t); P.appendChild(t); } }; Z.appendChild(t); });
      bouton('Vérifier ma phrase', function () { var s = mis.map(function (t) { return +t.dataset.i; }), g = s.join(); if (g === bon.map(function (_, i) { return i; }).join()) { P.innerHTML = bon.join(' ') + (pt ? '.' : ''); return suivante(); }
        if (!s.length) return dire('Touche les morceaux pour former la phrase.'); dire(s.indexOf(bon.length + (q.faux ? 1 : 0)) >= 0 ? 'Le nombre est bon, mais son unité ? Relis la question.' : q.faux && s.indexOf(bon.length) >= 0 ? 'Relis la question : ta phrase répond à autre chose.' : s.length < bon.length ? 'Ta phrase n\'est pas complète.' : 'Relis ta phrase à voix basse : l\'ordre est à revoir.', 'non'); });
    }
    function libre() {
      consigne('Écris la phrase réponse, avec le nombre et l\'unité.<small>Appuie-toi sur les mots de la question.</small>'); var t = el('textarea', 'ecrit provisoire'); t.rows = 2; t.setAttribute('aria-label', 'Ma phrase réponse'); S.corps.appendChild(t);
      bouton('Vérifier ma phrase', function () { var m = jugePhrase(t.value); if (m) return dire(m, 'non'); S.corps.appendChild(el('p', 'phrase', '')).textContent = t.value.trim(); suivante(); });
    }
  }
  var MOTS_U = { '€': '€|euros?', cm: 'cm|centim[eè]tres?', m: 'm|m[eè]tres?', km: 'km|kilom[eè]tres?', L: 'l|litres?', cL: 'cl|centilitres?', mL: 'ml|millilitres?', g: 'g|grammes?', min: 'min|mn|minutes?', h: 'h|heures?', '°C': '° ?c?|degr[eé]s?', points: 'points?|/ ?20|sur 20|de moyenne|', kg: 'kg|kilos?' };
  function jugePhrase(t) {
    var s = t.trim().toLowerCase().replace(/[\u00a0\u202f]/g, ' ').replace(/(\d) (?=\d{3}\b)/g, '$1').replace(/[−–]/g, '-').replace(/(\d)\.(\d)/g, '$1,$2'), v = S.rep.v, u = S.rep.u; if (!s) return 'Écris ta phrase dans le cadre.';
    if (s.split(/\s+/).length < 4) return 'Un nombre seul ne suffit pas : fais une vraie phrase.';
    if (estH(u)) { v = Math.round(v); return new RegExp('(^|\\D)0?' + Math.floor(v / 60) + ' ?(h|heures?|:) ?' + (v % 60 ? '0?' + v % 60 : '')).test(s) ? fin() : 'Ta phrase ne donne pas l\'heure que tu as trouvée.'; }
    var N = (s.match(/-?\d+(,\d+)?/g) || []).map(function (x) { return lire(x); }), i = N.filter(function (x) { return Math.abs(x - v) <= (Math.abs(v - D.arr(v, 2)) > 1e-9 ? 0.051 : 1e-6); })[0];
    if (i == null) return N.length ? 'Le nombre de ta phrase n\'est pas celui que tu as trouvé.' : 'Il manque le nombre que tu as trouvé.';
    var nn = nb(i).replace(/[\u00a0\u202f]/g, '').replace('−', '-'), mu = MOTS_U[u] || u.replace(/s$/, '') + 's?'; if (!new RegExp(nn + '(,?0+)? ?(' + mu + ')(?![a-zéè²])').test(s)) return 'Il manque l\'unité juste après le nombre.';
    return fin(); function fin() { return /^[A-ZÀÉÈÊÇÎÔ]/.test(t.trim()) ? /[.!]$/.test(t.trim()) ? '' : 'Termine ta phrase par un point.' : 'Commence ta phrase par une majuscule.'; }
  }
  function fin() {
    memo.faits[S.p.id] = (memo.faits[S.p.id] || 0) + 1; garder(); $$('#feutres').forEach(function (f) { f.hidden = true; }); document.body.classList.add('termine');
    var L = D.liste.filter(function (p) { return p.niv === S.p.niv; }), k = L[L.indexOf(S.p) + 1], z = el('section', 'fin', '<h2>Énoncé décodé</h2><p>' + (S.aide === 3 ? 'Tu l\'as fait seul, comme en contrôle.' : 'Relis ta page : c\'est le chemin que tu peux refaire sur ta copie.') + '</p>'), b = el('div', 'actions'); z.appendChild(b); carnet.appendChild(z); var p = S.p;
    if (k) { var s = el('button', 'b-ok', 'Problème suivant'); s.dataset.fin = 'suivant'; s.onclick = function () { ouvrir(k); }; b.appendChild(s); } var r = el('button', 'b-sec', 'Refaire avec d\'autres nombres'); r.onclick = function () { ouvrir(p); }; b.appendChild(r); var t = el('button', 'b-sec', 'Tous les problèmes'); t.onclick = accueil; b.appendChild(t); setTimeout(function () { montrer(z); }, 40);
  }
  document.addEventListener('DOMContentLoaded', function () {
    $$('#niveaux button').forEach(function (b) { b.onclick = function () { niv = memo.niv = b.dataset.niv; garder(); accueil(); }; });
    var h = /niv=(6e|5e|4e|3e)/.exec(location.search); if (h) niv = h[1];
    $('#retour').onclick = accueil; $('#b-fiche').onclick = function () { $('#accueil').hidden = true; $('#fiche').hidden = false; document.body.className = 'vue-fiche'; scrollTo(0, 0); }; $('#fiche-retour').onclick = accueil; $('#fiche-imprimer').onclick = function () { print(); };
    accueil();
  });
  window.DecoderTest = { etat: function () { return S; } };
})();
