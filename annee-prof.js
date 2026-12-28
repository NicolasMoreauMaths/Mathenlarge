/* annee-prof.js : « Ma progression », dans l'espace professeur.
   Les chapitres se posent sur les vraies semaines de cours ; on les déplace, on change leur durée, les dates suivent.
   Calendrier : data.education.gouv.fr, jeu « Calendrier scolaire » (relevé le 28/12/2026).
   Tout reste sur cet appareil (localStorage « mel-progressions »). */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, CLE = 'mel-progressions', JOUR = 864e5;
  /* premier jour de classe, dernier jour, vacances [premier jour, jour de reprise] */
  var CAL = {
    '2026-2027': { d: '2026-09-01', f: '2027-07-02', c: [['Toussaint', '2026-10-17', '2026-11-02'], ['Noël', '2026-12-19', '2027-01-04']], A: ['2027-02-13', '2027-03-01', '2027-04-10', '2027-04-26'], B: ['2027-02-20', '2027-03-08', '2027-04-17', '2027-05-03'], C: ['2027-02-06', '2027-02-22', '2027-04-03', '2027-04-19'], fer: ['2026-11-11', '2027-03-29', '2027-05-06', '2027-05-07', '2027-05-17'] },
    '2027-2028': { d: '2027-09-02', f: '2028-07-03', c: [['Toussaint', '2027-10-23', '2027-11-08'], ['Noël', '2027-12-18', '2028-01-03']], A: ['2028-02-19', '2028-03-06', '2028-04-22', '2028-05-09'], B: ['2028-02-05', '2028-02-21', '2028-04-08', '2028-04-24'], C: ['2028-02-12', '2028-02-28', '2028-04-15', '2028-05-02'], fer: ['2027-11-01', '2027-11-11', '2028-04-17', '2028-05-01', '2028-05-08', '2028-05-25', '2028-05-26', '2028-06-05'] }
  };
  var NIV = [['6eme', '6e', 4.5], ['5eme', '5e', 3.5], ['4eme', '4e', 3.5], ['3eme', '3e', 3.5], ['2nde', '2nde', 4], ['1erestc', '1re tronc commun', 1.5], ['1erespe', '1re spécialité', 4]];
  var COUL = { 'Nombres et calculs': '#a8481f', 'Calcul littéral': '#7a3b8f', 'Fonctions et suites': '#2f6db0', 'Géométrie': '#2b7a5a', 'Données et hasard': '#8a6a12', 'Autre': '#5d6470' };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var D = function (s) { var a = s.split('-'); return new Date(+a[0], a[1] - 1, +a[2], 12); }, plus = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); };
  var MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'], dt = function (d) { return (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()]; }, hh = function (h) { return String(h).replace('.', ',') + ' h'; };
  function theme(t) { return /litt|équation|equation|inéq|second degré|algèbre/i.test(t) ? 'Calcul littéral' : /fonction|suite|exponen|dériv|variation|analyse/i.test(t) ? 'Fonctions et suites' : /stat|proba|donnée|hasard/i.test(t) ? 'Données et hasard' : /pythag|thal|angle|triangle|symétr|translat|rotat|transform|géom|cercle|repér|droite|vecteur|trigo|aire|médiat|parallél|scalaire/i.test(t) && !/graduée/i.test(t) ? 'Géométrie' : /fraction|nombre|décima|divis|puissance|calcul|propor|pourcent|convers|ensemble|multipl|opérat|rappel/i.test(t) ? 'Nombres et calculs' : 'Autre'; }

  var S = {}; try { S = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) {}
  S.P = S.P || {}; S.niv = S.niv || '4eme'; S.zone = S.zone || 'C'; S.an = CAL[S.an] ? S.an : (new Date() > D('2027-06-01') ? '2027-2028' : '2026-2027');
  if (!NIV.some(function (n) { return n[0] === S.niv; })) S.niv = '4eme';
  var P, sem, vu = null;
  function garder() { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) {} }

  /* ───────── Semaines de cours ───────── */
  function semaines() {
    var c = CAL[S.an], z = c[S.zone], V = c.c.concat([['hiver', z[0], z[1]], ['printemps', z[2], z[3]]]).map(function (v) { return [v[0], D(v[1]), D(v[2])]; }), d = D(c.d), l = plus(d, -((d.getDay() + 6) % 7)), fin = D(c.f), o = [], per = 0;
    for (; l <= fin; l = plus(l, 7)) {
      var conge = V.some(function (v) { return plus(l, 4) >= v[1] && l < v[2] && plus(l, 1) >= plus(v[1], -5) && !(l < v[1]) && plus(l, 4) < v[2]; });
      if (conge) continue;
      var p = V.filter(function (v) { return l >= v[2] || plus(l, 4) >= v[2]; }).length;
      o.push({ l: l, v: plus(l, 4), p: p, fer: c.fer.filter(function (f) { return D(f) >= l && D(f) <= plus(l, 4); }).length });
    }
    if (o.length > 1 && plus(o[0].l, 2) < d) o[0].court = 1;
    o.vac = V; return o;
  }
  /* ───────── Départ : l'ordre du site, ou la progression de 1re spécialité ───────── */
  function depart(niv, an) {
    var heb = NIV.filter(function (n) { return n[0] === niv; })[0][2], L = [];
    if (niv === '1erespe') L = PROGRESSION_1ERESPE.chapitres.map(function (c) { return { t: c.titre, h: c.h, th: /suite|dériv|fonction|évolution|trigo|extremum/i.test(c.titre) ? 'Fonctions et suites' : theme(c.titre + ' ' + c.theme), spe: c.n }; });
    else {
      var X = /Starter|Rédaction|Autre que|Devoir maison|Orientation|Économie|Démonstrations|^Bac$|^Brevet$|^Python$/;
      L = ((window.niveaux[niv] || {}).chaps || []).filter(function (c) { return !X.test(c); }).map(function (c) { var d = window.dataChapitres[niv + ':' + c] || {}; return { t: c, h: 2 + Math.min(6, (d.exercices || []).length), th: theme(c) }; });
    }
    var p = { hebdo: heb, items: L }; if (niv !== '1erespe') repartir(p); return p;
  }
  function repartir(p) {                                 // tout remplir en gardant un peu de marge (6 %)
    var fait = 0, reste = 0; p.items.forEach(function (i) { if (i.fait || i.pause) fait += i.h; else reste += i.h; });
    var cible = sem.length * p.hebdo * .94 - fait; if (reste <= 0 || cible <= 0) return;
    p.items.forEach(function (i) { if (!i.fait && !i.pause) i.h = Math.max(1, Math.round(i.h * cible / reste * 2) / 2); });
  }
  function charger() { sem = semaines(); var k = S.niv + '|' + S.an; if (!S.P[k]) S.P[k] = depart(S.niv, S.an); P = S.P[k]; vu = null; }

  /* ───────── Poser les heures sur les semaines ───────── */
  function poser() {
    var h = 0; P.items.forEach(function (i) { i.a = h; h += i.h; i.b = h; });
    var tot = sem.length * P.hebdo; P.items.forEach(function (i) { i.sa = Math.min(sem.length - 1, Math.floor((i.a + 1e-6) / P.hebdo)); i.sb = Math.min(sem.length - 1, Math.floor((i.b - 1e-6) / P.hebdo)); i.hors = i.b > tot + 1e-6; });
    return { pris: h, tot: tot };
  }
  function auj() { var n = new Date(); for (var k = 0; k < sem.length; k++) if (n < plus(sem[k].l, 7)) return n < sem[k].l && k === 0 ? -1 : k; return sem.length; }
  var dates = function (i) { return i.hors && i.a >= sem.length * P.hebdo ? 'après la fin de l\'année' : i.sa === i.sb ? 'semaine du ' + dt(sem[i.sa].l) : 'du ' + dt(sem[i.sa].l) + ' au ' + dt(sem[i.sb].v); };
  var num = function (i) { var n = 0; for (var k = 0; k < P.items.length; k++) { if (!P.items[k].pause) n++; if (P.items[k] === i) return n; } };

  function rendre() {
    var B = poser(), j = auj(), noms = ['Rentrée → Toussaint', 'Toussaint → Noël', 'Noël → hiver', 'Hiver → printemps', 'Printemps → été'], h = '';
    for (var p = 0; p < 5; p++) {
      var W = sem.map(function (s, k) { return Object.assign({ k: k }, s); }).filter(function (s) { return s.p === p; }); if (!W.length) continue;
      var k0 = W[0].k, u = Math.round(P.hebdo * 2), n = W.length, a = k0 * P.hebdo, b = (k0 + n) * P.hebdo;
      h += '<section class="periode"><h2>' + noms[p] + ' <small>' + n + ' semaines, ' + hh(n * P.hebdo) + '</small></h2><div class="defile"><div class="frise" style="--n:' + n + ';grid-template-columns:repeat(' + n * u + ',minmax(0,1fr))">' +
        W.map(function (s) { var st = S.niv === '1erestc' || s.k < 32 ? 'Starter ' + (s.k + 1) : ''; return '<div class="sem' + (s.k === j ? ' la' : '') + '" style="grid-column:span ' + u + '">' + dt(s.l) + '<small>' + (s.k < 32 ? st : '&nbsp;') + (s.fer ? ' · férié' : '') + '</small></div>'; }).join('') +
        P.items.map(function (i, x) { var d = Math.max(i.a, a), f = Math.min(i.b, b); if (f - d < .01) return ''; var c1 = Math.round((d - a) * 2) + 1, c2 = Math.round((f - a) * 2) + 1, court = f - d < P.hebdo * .75; return '<button type="button" class="barrec' + (i.fait ? ' fait' : '') + (i.pause ? ' pause' : '') + (i.a < a ? ' suite' : '') + (i.b > b ? ' va' : '') + (i === vu ? ' choisi' : '') + '" data-x="' + x + '" title="' + esc(i.t + ', ' + hh(i.h)) + '" lang="fr" style="--c:' + COUL[i.th || 'Autre'] + ';grid-row:2;grid-column:' + c1 + '/' + c2 + '">' + (court ? (i.pause ? '' : num(i)) : (i.pause ? '' : num(i) + '. ') + esc(i.t)) + (court ? '' : '<small>' + (i.a < a ? 'suite' : hh(i.h)) + '</small>') + '</button>'; }).join('') + '</div></div></section>';
      var v = sem.vac[p]; if (v && p < 4) h += '<p class="vac">Vacances ' + (p === 0 ? 'de la Toussaint' : p === 1 ? 'de Noël' : p === 2 ? 'd\'hiver' : 'de printemps') + ' : du ' + dt(v[1]) + ' au ' + dt(plus(v[2], -1)) + '</p>';
    }
    $('#annee').innerHTML = h;
    var th = Object.keys(COUL).filter(function (t) { return P.items.some(function (i) { return !i.pause && (i.th || 'Autre') === t; }); });
    $('#leg').innerHTML = th.map(function (t) { return '<span style="--c:' + COUL[t] + '"><i></i>' + t + '</span>'; }).join('');
    $('#titreImp').textContent = 'Progression de ' + NIV.filter(function (n) { return n[0] === S.niv; })[0][1] + ', ' + S.an;

    /* où en est-on ? */
    var libre = Math.round((B.tot - B.pris) * 2) / 2, nf = P.items.filter(function (i) { return !i.fait && !i.pause; })[0], E = '<div class="' + (libre < 0 ? 'alerte' : '') + '"><b>' + (libre < 0 ? 'Il manque ' + hh(-libre) : libre === 0 ? 'L\'année est pleine' : hh(libre) + ' de marge') + '</b><span>' + hh(B.pris) + ' prévues sur ' + hh(B.tot) + '</span></div>', bout = '<button type="button" class="btn clair" data-g="repartir">Répartir sur l\'année</button>';
    if (j >= 0 && j < sem.length) {
      var cette = P.items.filter(function (i) { return i.a < (j + 1) * P.hebdo - .01 && i.b > j * P.hebdo + .01 && !i.pause; });
      E += '<div><b>' + (cette.length ? cette.map(function (i) { return esc(i.t); }).join(', puis ') : 'Semaine libre') + '</b><span>Prévu la semaine du ' + dt(sem[j].l) + '</span></div>';
      if (P.items.some(function (i) { return i.fait; }) && nf) { var ec = Math.round((j * P.hebdo - nf.b) * 2) / 2, av = Math.round((nf.a - (j + 1) * P.hebdo) * 2) / 2; if (ec > 0) { E += '<div class="alerte"><b>' + hh(ec) + ' de retard</b><span>« ' + esc(nf.t) + ' » devrait être fini</span></div>'; bout = '<button type="button" class="btn" data-g="recaler">Recaler la suite</button>' + bout; } else E += '<div><b>' + (av > 0 ? hh(av) + ' d\'avance' : 'Dans les temps') + '</b><span>D\'après les chapitres cochés</span></div>'; }
    }
    $('#etat').innerHTML = E + bout;
    liste(); fiche(); garder();
  }
  function liste() {
    $('#liste').innerHTML = P.items.map(function (i, x) {
      return '<div class="ch' + (i.fait ? ' fait' : '') + (i === vu ? ' choisi' : '') + '" data-x="' + x + '" style="--c:' + (i.pause ? '#cfc7b9' : COUL[i.th || 'Autre']) + '"><button type="button" class="poignee" data-g="tire" aria-label="Déplacer ' + esc(i.t) + ' (flèches haut et bas au clavier)"><svg viewBox="0 0 16 22" aria-hidden="true"><circle cx="5" cy="4" r="2"/><circle cx="11" cy="4" r="2"/><circle cx="5" cy="11" r="2"/><circle cx="11" cy="11" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="11" cy="18" r="2"/></svg></button><button type="button" class="coche" data-g="fait" aria-pressed="' + !!i.fait + '" aria-label="Terminé : ' + esc(i.t) + '">✓</button><button type="button" class="nomc" data-g="voir">' + (i.pause ? '' : num(i) + '. ') + esc(i.t) + '<small>' + dates(i) + '</small></button><span class="h"><button type="button" data-g="h-" aria-label="Moins long">−</button><b>' + hh(i.h) + '</b><button type="button" data-g="h+" aria-label="Plus long">+</button></span></div>';
    }).join('');
    $('#ajout').innerHTML = '<button type="button" class="btn clair" data-g="ajc">Ajouter un chapitre</button><button type="button" class="btn clair" data-g="ajp">Ajouter une pause (évaluation, sortie…)</button><button type="button" class="btn clair" data-g="debut">Revenir au départ</button>';
  }
  function detail(i) {
    var c = i.spe && PROGRESSION_1ERESPE.chapitres.filter(function (c) { return c.n === i.spe; })[0]; if (!c) return '';
    return '<p class="but">' + esc(c.but) + '</p><h3>Déroulé</h3>' + c.parties.map(function (p) { return '<div class="partie"><b>' + hh(p[1]) + '</b><b>' + esc(p[0]) + '</b>' + (p[2].length ? '<ul>' + p[2].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</div>'; }).join('') +
      (c.demo && c.demo.length ? '<h3>Démonstrations au programme</h3><ul>' + c.demo.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + [['Logique', c.logique], ['Python', c.python], ['À savoir avant de commencer', c.avant], ['L\'erreur à guetter', c.erreur]].map(function (x) { return x[1] ? '<h3>' + x[0] + '</h3><p>' + esc(x[1]) + '</p>' : ''; }).join('');
  }
  function fiche() {
    var F = $('#fiche'), i = vu;
    if (!i) { F.innerHTML = '<h2>' + (S.niv === '1erespe' ? 'Les choix de cette progression' : 'Comment s\'en servir') + '</h2>' + (S.niv === '1erespe' ? PROGRESSION_1ERESPE.principes.map(function (p) { return '<h3>' + esc(p[0]) + '</h3><p>' + esc(p[1]) + '</p>'; }).join('') + '<p class="but" style="margin-top:14px">Touchez un chapitre pour voir son déroulé, ses démonstrations et l\'erreur à guetter.</p>' : '<p>Les chapitres suivent l\'ordre de votre menu. Les durées sont une première estimation : à vous de les ajuster.</p><h3>Déplacer</h3><p>Tirez un chapitre par ses points, les dates se recalculent.</p><h3>Suivre</h3><p>Cochez un chapitre terminé : la page vous dit si vous êtes en avance ou en retard, et peut décaler la suite.</p>'); return; }
    var d = window.dataChapitres[S.niv + ':' + i.t] || (i.spe === 1 && window.dataChapitres['1erespe:Second degré : racines et signe']) || {}, l = (d.lecon || []).slice(0, 2).map(function (x) { return [x.url, 'Leçon']; }).concat((d.exercices || []).length ? [[d.exercices[0].url, d.exercices.length + (d.exercices.length > 1 ? ' fiches' : ' fiche')]] : [], (d.exerciseurs || []).slice(0, 1).map(function (x) { return [x.url, 'Exerciseur']; }));
    F.innerHTML = '<h2>' + esc(i.t) + '</h2><p><b>' + hh(i.h) + '</b>, ' + dates(i) + '</p>' + (detail(i) || '') + (l.length ? '<div class="liens">' + l.map(function (x) { return '<a href="' + esc(x[0]) + '" target="_blank" rel="noopener">' + x[1] + '</a>'; }).join('') + '</div>' : '') + '<div class="ajout"><button type="button" class="btn clair" data-g="nom">Renommer</button><button type="button" class="btn clair" data-g="retirer">Retirer de l\'année</button></div>';
  }

  /* ───────── Gestes ───────── */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var g = b.dataset.g, l = b.closest('[data-x]'), i = l && P.items[+l.dataset.x], t;
    if (b.classList.contains('barrec')) { vu = i; rendre(); if (innerWidth < 961) $('#fiche').scrollIntoView({ behavior: 'smooth' }); return; }
    if (!g || g === 'tire') return;
    if (g === 'voir') vu = vu === i ? null : i;
    if (g === 'fait') i.fait = !i.fait;
    if (g === 'h-') i.h = Math.max(.5, i.h - .5); if (g === 'h+') i.h += .5;
    if (g === 'repartir') repartir(P);
    if (g === 'recaler') { var nf = P.items.filter(function (x) { return !x.fait && !x.pause; })[0], q = P.items.indexOf(nf), ec = auj() * P.hebdo - nf.b; P.items.splice(q, 0, { t: 'Décalage', h: Math.round(ec * 2) / 2, pause: 1 }); }
    if (g === 'ajc' || g === 'ajp') { t = prompt(g === 'ajc' ? 'Titre du chapitre' : 'Que faut-il prévoir ?', g === 'ajc' ? '' : 'Évaluation commune'); if (!t) return; vu = { t: t, h: g === 'ajc' ? P.hebdo * 2 : 1, pause: g === 'ajp' ? 1 : 0, th: theme(t) }; P.items.push(vu); }
    if (g === 'nom') { t = prompt('Nouveau titre', vu.t); if (!t) return; vu.t = t; }
    if (g === 'retirer') { P.items.splice(P.items.indexOf(vu), 1); vu = null; }
    if (g === 'debut') { if (!confirm('Effacer vos réglages pour cette classe et cette année ?')) return; S.P[S.niv + '|' + S.an] = null; delete S.P[S.niv + '|' + S.an]; charger(); }
    rendre(); var f = l && document.querySelector('.ch[data-x="' + l.dataset.x + '"] [data-g="' + g + '"]'); if (f) f.focus({ preventScroll: true });
  });
  document.addEventListener('keydown', function (e) {
    var b = e.target.closest && e.target.closest('.poignee'); if (!b || !/^Arrow(Up|Down)$/.test(e.key)) return; e.preventDefault();
    var x = +b.closest('.ch').dataset.x, y = x + (e.key === 'ArrowUp' ? -1 : 1); if (y < 0 || y >= P.items.length) return; P.items.splice(y, 0, P.items.splice(x, 1)[0]); rendre(); document.querySelector('.ch[data-x="' + y + '"] .poignee').focus();
  });
  $('#liste').addEventListener('pointerdown', function (e) {
    var b = e.target.closest('.poignee'); if (!b) return; e.preventDefault();
    var c = b.closest('.ch'), L = $('#liste'), y0 = e.clientY + scrollY, dy = 0; c.classList.add('bouge'); document.body.style.userSelect = 'none'; try { b.setPointerCapture(e.pointerId); } catch (x) {}
    function va(ev) {
      if (ev.clientY < 70) scrollBy(0, -12); else if (ev.clientY > innerHeight - 70) scrollBy(0, 12);
      dy = ev.clientY + scrollY - y0; c.style.transform = '';
      var h = c.offsetHeight + 7, m = c.offsetTop + dy, p = c.previousElementSibling, n = c.nextElementSibling;
      if (p && m < p.offsetTop + p.offsetHeight / 2) { y0 -= p.offsetHeight + 7; dy += p.offsetHeight + 7; L.insertBefore(c, p); try { b.setPointerCapture(ev.pointerId); } catch (x) {} } else if (n && m + h > n.offsetTop + n.offsetHeight / 2 + 7) { y0 += n.offsetHeight + 7; dy -= n.offsetHeight + 7; L.insertBefore(c, n.nextElementSibling); try { b.setPointerCapture(ev.pointerId); } catch (x) {} }
      c.style.transform = 'translateY(' + dy + 'px)';
    }
    function fin() { document.body.style.userSelect = ''; removeEventListener('pointermove', va); removeEventListener('pointerup', fin); removeEventListener('pointercancel', fin); P.items = Array.prototype.map.call(L.children, function (x) { return P.items[+x.dataset.x]; }); S.P[S.niv + '|' + S.an] = P; rendre(); }
    addEventListener('pointermove', va); addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
  });
  $('#sNiv').innerHTML = NIV.map(function (n) { return '<option value="' + n[0] + '">' + n[1] + '</option>'; }).join('');
  $('#sAn').innerHTML = Object.keys(CAL).map(function (a) { return '<option>' + a + '</option>'; }).join('');
  function tout() { charger(); $('#sNiv').value = S.niv; $('#sAn').value = S.an; $('#sZone').value = S.zone; $('#hebdo').value = P.hebdo; $('#bDetail').hidden = S.niv !== '1erespe'; rendre(); }
  $('#sNiv').onchange = function () { S.niv = this.value; tout(); }; $('#sAn').onchange = function () { S.an = this.value; tout(); }; $('#sZone').onchange = function () { S.zone = this.value; tout(); };
  $('#hebdo').onchange = function () { var v = Math.round(parseFloat(String(this.value).replace(',', '.')) * 2) / 2; if (v >= 1 && v <= 8) { P.hebdo = v; if (S.niv !== '1erespe') repartir(P); } this.value = P.hebdo; rendre(); };
  function imprimer(d) { document.documentElement.classList.toggle('imp-detail', d); if (d) $('#detail').innerHTML = P.items.filter(function (i) { return !i.pause; }).map(function (i) { return '<section style="--c:' + COUL[i.th || 'Autre'] + '"><h2>' + num(i) + '. ' + esc(i.t) + '</h2><p><b>' + hh(i.h) + '</b>, ' + dates(i) + '</p><div class="cols">' + detail(i) + '</div></section>'; }).join(''); print(); }
  $('#bAnnee').onclick = function () { imprimer(false); }; $('#bDetail').onclick = function () { imprimer(true); };
  tout();
})();
