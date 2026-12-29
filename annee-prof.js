/* annee-prof.js : « Ma progression », dans l'espace professeur.
   Les chapitres se posent sur les vraies semaines de cours ; on les attrape sur la frise, on tire leur bord, les dates suivent.
   Au collège, l'AP a sa propre piste sous les chapitres : une séance prise sur chaque semaine B (réglable).
   Calendrier : data.education.gouv.fr, jeu « Calendrier scolaire » (relevé le 28/12/2026).
   Tout reste sur cet appareil (localStorage « mel-progressions »). */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, CLE = 'mel-progressions';
  /* premier jour de classe, dernier jour, vacances [premier jour, jour de reprise] */
  var CAL = {
    '2026-2027': { d: '2026-09-01', f: '2027-07-02', c: [['Toussaint', '2026-10-17', '2026-11-02'], ['Noël', '2026-12-19', '2027-01-04']], A: ['2027-02-13', '2027-03-01', '2027-04-10', '2027-04-26'], B: ['2027-02-20', '2027-03-08', '2027-04-17', '2027-05-03'], C: ['2027-02-06', '2027-02-22', '2027-04-03', '2027-04-19'], fer: ['2026-11-11', '2027-03-29', '2027-05-06', '2027-05-07', '2027-05-17'] },
    '2027-2028': { d: '2027-09-02', f: '2028-07-03', c: [['Toussaint', '2027-10-23', '2027-11-08'], ['Noël', '2027-12-18', '2028-01-03']], A: ['2028-02-19', '2028-03-06', '2028-04-22', '2028-05-09'], B: ['2028-02-05', '2028-02-21', '2028-04-08', '2028-04-24'], C: ['2028-02-12', '2028-02-28', '2028-04-15', '2028-05-02'], fer: ['2027-11-01', '2027-11-11', '2028-04-17', '2028-05-01', '2028-05-08', '2028-05-25', '2028-05-26', '2028-06-05'] }
  };
  var NIV = [['6eme', '6e', 0, [3, 3, 3]], ['5eme', '5e', 0, [2, 3, 2]], ['4eme', '4e', 0, [2, 3, 2]], ['3eme', '3e', 0, [2, 3, 2]], ['2nde', '2nde', 4], ['1erestc', '1re tronc commun', 1.5], ['1erespe', '1re spécialité', 4]];
  var COUL = { 'Nombres et calculs': '#a8481f', 'Calcul littéral': '#7a3b8f', 'Fonctions et suites': '#2f6db0', 'Géométrie': '#2b7a5a', 'Données et hasard': '#8a6a12', 'Autre': '#5d6470' };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var D = function (s) { var a = s.split('-'); return new Date(+a[0], a[1] - 1, +a[2], 12); }, plus = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); };
  var MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'], dt = function (d) { return (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()]; }, nb = function (h) { return String(h).replace('.', ','); }, hh = function (h) { return nb(h) + (P && P.cyc ? (h >= 2 ? '\u00a0séances' : '\u00a0séance') : '\u00a0h'); }, hc = function (h) { return nb(h) + (P && P.cyc ? '\u00a0s.' : '\u00a0h'); };
  function theme(t) { return /litt|équation|equation|inéq|second degré|algèbre/i.test(t) ? 'Calcul littéral' : /fonction|suite|exponen|dériv|variation|analyse/i.test(t) ? 'Fonctions et suites' : /stat|proba|donnée|hasard/i.test(t) ? 'Données et hasard' : /pythag|thal|angle|triangle|symétr|translat|rotat|transform|géom|cercle|repér|droite|vecteur|trigo|aire|médiat|parallél|scalaire/i.test(t) && !/graduée/i.test(t) ? 'Géométrie' : /fraction|nombre|décima|divis|puissance|calcul|propor|pourcent|convers|ensemble|multipl|opérat|rappel/i.test(t) ? 'Nombres et calculs' : 'Autre'; }

  var S = {}, BRUT = ''; try { BRUT = localStorage.getItem(CLE) || ''; S = JSON.parse(BRUT) || {}; } catch (e) {}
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
  /* ───────── Combien de cours par semaine : des heures au lycée, des séances de 1 h 30 sur trois semaines A, B, C au collège ─────────
     P.cyc : toutes les séances des semaines A, B, C. L'AP est prise sur celles de la semaine B : elle n'est jamais laissée aux chapitres. */
  var CUM = [], PERIODES = ['Rentrée → Toussaint', 'Toussaint → Noël', 'Noël → hiver', 'Hiver → printemps', 'Printemps → été'], VAC = ['de la Toussaint', 'de Noël', 'd\'hiver', 'de printemps'];
  var lettre = function (k) { return (k + (P.dec || 0)) % 3; }, apv = function (k) { return (P.apv || [])[Math.floor((k + (P.dec || 0)) / 3)] || {}; };   // la k-ième semaine B : { t: contenu, non: pas d'AP }
  var ap = function (k) { return P.cyc && lettre(k) === 1 && !apv(k).non ? Math.min(P.ap, P.cyc[1]) : 0; }, cap = function (k) { return P.cyc ? P.cyc[lettre(k)] - ap(k) : P.hebdo; };
  function compter() { CUM = [0]; sem.forEach(function (s, k) { CUM.push(CUM[k] + cap(k)); }); }
  var total = function () { return CUM[sem.length]; }, semDe = function (h) { for (var k = 0; k < sem.length - 1; k++) if (h < CUM[k + 1] - 1e-6) return k; return sem.length - 1; };
  var bout = function (p) { var n = 0; sem.forEach(function (s, k) { if (s.p < p) n = k + 1; }); return CUM[n]; };      // où finit la période p (1 à 5)
  var listeAP = function () { return P.cyc && P.ap ? sem.map(function (s, k) { return { k: k, n: ap(k), t: apv(k).t || '' }; }).filter(function (x) { return lettre(x.k) === 1; }) : []; };
  /* « Temps libre » avant des vacances : il se vide quand la période se remplit et se regonfle quand elle se vide. La suite attend donc la rentrée. */
  var libre = function (q) { return { t: 'Temps libre', pause: 1, auto: q, h: 0 }; };
  function placer(L) { var h = 0; L.forEach(function (i) { i.a = h; if (i.auto) i.h = Math.max(0, bout(i.auto) - h); h += i.h; i.b = h; }); return h; }
  /* ───────── Départ : la progression du professeur (5e, 4e, 3e, 1re spécialité), sinon l'ordre du site ───────── */
  function duSite(niv) {                                 // sans progression du professeur : les chapitres du menu, durée selon le nombre de fiches
    var X = /Starter|Rédaction|Autre que|Devoir maison|Orientation|Économie|Démonstrations|^Bac$|^Brevet$|^Python$/;
    return ((window.niveaux[niv] || {}).chaps || []).filter(function (c) { return !X.test(c); }).map(function (c) { var d = window.dataChapitres[niv + ':' + c] || {}; return { t: c, h: 2 + Math.min(6, (d.exercices || []).length), th: theme(c) }; });
  }
  function depart(niv) {
    var N = NIV.filter(function (n) { return n[0] === niv; })[0], L = [], TH = { N: 'Nombres et calculs', L: 'Calcul littéral', G: 'Géométrie', D: 'Données et hasard', F: 'Fonctions et suites' }, C = PROGRESSION_COLLEGE[niv];
    P = { v: 3, hebdo: N[2], cyc: N[3] && N[3].slice(), dec: 0, ap: 1, apv: [], items: [] }; compter();
    if (C) C.forEach(function (c, k) { if (k && c.p > C[k - 1].p) L.push(libre(c.p - 1)); L.push(c.e ? { t: c.t, h: c.n, pause: 1, ev: 1 } : { t: c.t, h: c.n, th: TH[c.th], doc: k }); });
    else if (niv === '1erespe') L = PROGRESSION_1ERESPE.chapitres.map(function (c) { return { t: c.titre, h: c.h, th: /suite|dériv|fonction|évolution|trigo|extremum/i.test(c.titre) ? 'Fonctions et suites' : theme(c.titre + ' ' + c.theme), spe: c.n }; });
    else L = duSite(niv);
    P.items = L; if (!C && niv !== '1erespe') repartir(P); combler(); return P;
  }
  function combler() {                                   // l'année déborde alors qu'il reste du temps libre plus tôt : la suite n'attend plus la rentrée, en partant de la fin
    for (var x = P.items.length - 1; x >= 0; x--) { poser(); if (deborde() < 1e-6) return; if (P.items[x].auto && P.items[x].h > 0) P.items.splice(x, 1); } poser();
  }
  var PAS = function () { return P.cyc ? 1 : .5; };
  function repartir(p) {                                 // tout remplir en gardant un peu de marge (6 %), période par période quand la suite attend une rentrée
    compter(); var deb = 0, G = [];
    p.items.concat([null]).forEach(function (i) {
      if (i && !i.auto) { G.push(i); return; }
      var fin = i ? bout(i.auto) : total(), L = G.filter(function (x) { return !x.fait && !x.pause; }), fixe = 0, reste = 0; G.forEach(function (x) { if (x.fait || x.pause) fixe += x.h; }); L.forEach(function (x) { reste += x.h; }); G = [];
      var cible = (fin - deb) * .94 - fixe, somme = function () { return L.reduce(function (s, x) { return s + x.h; }, fixe); }; if (reste > 0 && cible > 0) {
        L.forEach(function (x) { x.h = Math.max(PAS(), Math.round(x.h * cible / reste / PAS()) * PAS()); });
        for (var g; somme() > fin - deb + 1e-6;) { g = L.reduce(function (m, x) { return x.h > m.h ? x : m; }, L[0]); if (g.h <= PAS()) break; g.h -= PAS(); }
      }
      deb = Math.max(deb + somme(), fin);
    });
  }
  /* ───────── Reprise des sauvegardes d'avant le 29/12/2026 : l'AP y était un chapitre comme un autre, posé avant les vacances ───────── */
  function reprendre(p, niv) {
    var N = NIV.filter(function (n) { return n[0] === niv; })[0]; p.v = 2;
    try { if (BRUT && !localStorage.getItem(CLE + '-avant')) localStorage.setItem(CLE + '-avant', BRUT); } catch (e) {}
    if (!N[3]) return;
    if (!p.cyc) { p.cyc = N[3].slice(); p.items.forEach(function (i) { i.h = Math.max(1, Math.round(i.h / 1.5)); }); }     // toute première version : des heures
    var C = [0]; p.dec = p.dec || 0; sem.forEach(function (s, k) { C.push(C[k] + p.cyc[(k + p.dec) % 3]); });
    if (!PROGRESSION_COLLEGE[niv]) {                     // estimation du site jamais retouchée : on la refait avec l'AP à part
      var E = duSite(niv), r = C[sem.length] * .94 / E.reduce(function (t, i) { return t + i.h; }, 0); if (E.length === p.items.length && E.every(function (i, k) { var o = p.items[k]; return o.t === i.t && !o.fait && !o.pause && o.h === Math.max(1, Math.round(i.h * r * 2) / 2); })) return 1;
    }
    var B = [1, 2, 3, 4].map(function (q) { var n = 0; sem.forEach(function (s, k) { if (s.p < q) n = k + 1; }); return C[n]; }), h = 0, L = [], mis = 0, noms = [];
    p.items.forEach(function (i) {
      var a = h, q; h += i.h;
      if (i.ap) { q = 1; B.forEach(function (b, k) { if (Math.abs(b - h) < Math.abs(B[q - 1] - h)) q = k + 1; }); if (i.t !== 'AP : Scratch, tableur, problèmes') noms.push([q, i.t]); }
      else { q = PROGRESSION_COLLEGE[niv] ? B.indexOf(a) + 1 : 0; if (p.neuf && i.p > 1) q = i.p - 1; }                                                // rien avant ces vacances, mais la suite commençait juste après
      if (q > mis && (i.ap || a > 0)) { L.push(libre(q)); mis = q; }
      if (!i.ap) { delete i.p; L.push(i); }
    });
    p.items = L; p.ap = 1; p.apv = []; delete p.neuf;
    noms.forEach(function (n) { for (var k = 0; k < sem.length; k++) if (sem[k].p === n[0] - 1 && (k + p.dec) % 3 === 1) { var o = Math.floor((k + p.dec) / 3); if (!p.apv[o]) { p.apv[o] = { t: n[1].replace(/^AP\s*:\s*/, '') }; break; } } });
    for (var o = 0; o < p.apv.length; o++) p.apv[o] = p.apv[o] || {};
  }
  /* Jusqu'au 29/12/2026, le site comptait trois séances en semaine C et deux en semaine B, AP comprise. En vrai, la troisième séance est l'AP de la semaine B. */
  function rythme(p) { p.v = 3; if (/^[543]eme$/.test(S.niv) && String(p.cyc) === '2,2,3' && p.ap === 1) p.cyc = [2, 3, 2]; }
  function charger() { sem = semaines(); var k = S.niv + '|' + S.an, p = S.P[k]; if (p && !Array.isArray(p.items)) p = null; if (p && !(p.v >= 2) && reprendre(p, S.niv)) p = null; if (p && !(p.v >= 3)) rythme(p); if (!p) p = depart(S.niv); S.P[k] = P = p; compter(); vu = null; }

  /* ───────── Poser les heures sur les semaines ───────── */
  function poser() {
    compter(); var h = placer(P.items), tot = total(), pris = 0; P.items.forEach(function (i) { i.sa = semDe(i.a + 2e-6); i.sb = semDe(i.b - 2e-6); i.hors = i.b > tot + 1e-6; if (!i.auto) pris += i.h; });
    return { pris: pris, tot: tot, bout: h };
  }
  var deborde = function () { var L = P.items; return L.length ? Math.max(0, L[L.length - 1].b - total()) : 0; };
  function auj() { var n = new Date(); for (var k = 0; k < sem.length; k++) if (n < plus(sem[k].l, 7)) return n < sem[k].l && k === 0 ? -1 : k; return sem.length; }
  var dates = function (i) { return i.hors && i.a >= total() - 1e-6 ? 'après la fin de l\'année' : i.hors ? 'du ' + dt(sem[i.sa].l) + ', sans finir avant l\'été' : i.sa === i.sb ? 'semaine du ' + dt(sem[i.sa].l) : 'du ' + dt(sem[i.sa].l) + ' au ' + dt(sem[i.sb].v); };
  var num = function (i) { var n = 0; for (var k = 0; k < P.items.length; k++) { if (!P.items[k].pause) n++; if (P.items[k] === i) return n; } };
  var titre = function (i) { return i.auto ? 'Temps libre avant les vacances ' + VAC[i.auto - 1] : i.t; };

  /* ───────── La frise : une rangée par période (coupée en morceaux de trois semaines sur téléphone) ───────── */
  var R = [], dernier = '', POIDS = 1;                  // chaque semaine garde une largeur minimale, même avec une seule séance pour les chapitres
  function rangees() {
    var L = $('#annee').clientWidth || 1000, large = L >= 900 || forcer, w = large ? L - 140 : L, o = [], tot = total(); if (forcer) w = 1100;
    for (var p = 0; p < 5; p++) {
      var W = []; sem.forEach(function (s, k) { if (s.p === p) W.push(k); }); if (!W.length) continue;
      var n = W.length * 82 <= w ? W.length : Math.max(3, Math.floor(w / 82 / 3) * 3), T = [], m = 0;
      for (var x = 0; x < W.length; x += n) T.push(W.slice(x, x + n));
      T = T.map(function (S) { var c = [0]; S.forEach(function (k, j) { c.push(c[j] + cap(k) + POIDS); }); m = Math.max(m, c[S.length]); return { p: p, S: S, c: c, a: CUM[S[0]], b: CUM[S[S.length - 1] + 1] }; });
      T.forEach(function (r, j) { r.m = m; r.tete = !j; r.nsem = W.length; r.pa = CUM[W[0]]; r.pb = CUM[W[W.length - 1] + 1]; r.ap = W.reduce(function (s, k) { return s + ap(k); }, 0); r.derniere = j === T.length - 1; o.push(r); });
    }
    var d = deborde(); if (d > 1e-6) o.push({ hors: 1, a: tot, b: tot + Math.max(P.cyc ? (large ? 12 : 6) : (large ? 20 : 8), d), S: [], tete: 1 });
    return o;
  }
  function xDe(r, h, fin) {                              // une séance → sa place en % dans la rangée
    if (r.hors) return (h - r.a) / (r.b - r.a) * 100;
    for (var j = 0; j < r.S.length; j++) { var k = r.S[j], e = CUM[k + 1]; if (fin ? h <= e + 1e-6 : h < e - 1e-6) return (r.c[j] + Math.max(0, h - CUM[k]) / (cap(k) || 1) * (r.c[j + 1] - r.c[j])) / r.m * 100; }
    return r.c[r.S.length] / r.m * 100;
  }
  function hDe(r, x) {                                   // l'inverse ; au-delà des bords, on continue au même pas
    if (r.hors) return Math.max(r.a, r.a + x * (r.b - r.a));
    var t = x * r.m, n = r.S.length, fin = r.c[n]; if (t < 0) return r.a + t / 1.43; if (t > fin) return r.b + (t - fin) / 1.43;
    for (var j = 0; j < n; j++) if (t <= r.c[j + 1]) return CUM[r.S[j]] + (t - r.c[j]) / (r.c[j + 1] - r.c[j]) * cap(r.S[j]); return r.b;
  }
  function squelette() {
    R = rangees(); var j = auj(), h = R.map(function (r, x) {
      if (r.hors) return '<section class="periode hors"><div class="cote"><h2>Après la fin de l\'année</h2><small>' + hh(deborde()) + ' en trop</small></div><div class="ligne"><div class="piste" data-r="' + x + '"></div></div></section>';
      var v = sem.vac[r.p], pos = function (q) { return 'left:' + r.c[q] / r.m * 100 + '%;width:' + (r.c[q + 1] - r.c[q]) / r.m * 100 + '%'; };
      return '<section class="periode' + (r.tete ? '' : ' suite') + '">' + '<div class="cote">' + (r.tete ? '<h2>' + PERIODES[r.p] + '</h2><small>' + r.nsem + ' semaines, ' + hc(r.pb - r.pa) + (r.ap ? ' + ' + r.ap + ' AP' : '') + '</small>' + (r.p < 4 ? '<small class="v">Vacances du ' + dt(v[1]) + ' au ' + dt(plus(v[2], -1)) + '</small>' : '') : '') + '</div>' +
        '<div class="ligne' + (P.cyc && P.ap ? ' avec' : '') + '"><div class="sems">' + r.S.map(function (k, q) { var s = sem[k], st = S.niv === '1erestc' || k < 32 ? 'Starter ' + (k + 1) : ''; return '<div class="sem' + (k === j ? ' la' : '') + '" style="' + pos(q) + '"' + (s.fer ? ' title="Jour férié cette semaine"' : '') + '><b>' + dt(s.l) + (s.fer ? '<i class="fer"><span class="sr">jour férié</span></i>' : '') + '</b><small>' + (P.cyc ? '<em>' + 'ABC'[lettre(k)] + '</em>' : '') + st + '</small></div>'; }).join('') + '</div><div class="piste" data-r="' + x + '"></div>' +
        (P.cyc && P.ap ? '<div class="aps">' + r.S.map(function (k, q) { if (lettre(k) !== 1) return ''; var t = apv(k).t || '', n = ap(k); return '<button type="button" class="ap' + (n ? '' : ' non') + '" data-ap="' + k + '" style="' + pos(q) + '" title="' + (n ? 'AP, semaine du ' + dt(sem[k].l) + esc(t ? ' : ' + t : '') : 'Pas d\'AP la semaine du ' + dt(sem[k].l)) + '"><b>' + (n ? 'AP' + (n > 1 ? ' × ' + n : '') : 'sans AP') + '</b>' + (n && t ? ' ' + esc(t) : '') + '</button>'; }).join('') + '</div>' : '') + '</div></section>';
    }).join('');
    if (h !== dernier) { $('#annee').innerHTML = h; dernier = h; }
    document.querySelectorAll('.piste').forEach(function (e) { R[+e.dataset.r].el = e; });
  }
  var coupe = function (t) { return t.replace(/[^\s\-]{8,}/g, syllabes); }, syllabes = function (t) { return t.replace(/([aeiouyéèêâîôû])([bcdfgjklmnpqrstv])([bcdfgjkmpqstv])(?=[aeiouyéèêâîôû])/gi, '$1$2\u00AD$3').replace(/([aeiouyéèêâîôû])(?=(?:[bcdfgjklmnpqrstv]|[cpt]h|[bcdfgpt][rl]|qu|gn)[aeiouyéèêâîôû])/gi, function (m, a, x) { return x < 2 ? m : m + '\u00AD'; }); };
  var toile = document.createElement('canvas').getContext('2d');
  function long(t) { toile.font = '700 12.5px "DM Sans", sans-serif'; return Math.max.apply(null, coupe(t).split(/[\s\u00AD]+/).map(function (m) { return toile.measureText(m).width; })) + 7; }
  /* Chaque morceau garde son élément d'un affichage à l'autre : les voisins glissent au lieu de sauter. */
  function morceaux() {
    P.items.forEach(function (i) { if (!i.id) i.id = P.suivant = (P.suivant || 0) + 1; });
    R.forEach(function (r, y) {
      if (!r.el) return; var E = {}, W = r.el.clientWidth || 800; Array.prototype.forEach.call(r.el.children, function (e) { if (e.dataset.id) E[e.dataset.id] = e; });
      P.items.forEach(function (i, x) {
        var d = Math.max(i.a, r.a), f = Math.min(i.b, r.b); if (f - d < .01) return;
        var g = xDe(r, d), l = xDe(r, f, 1) - g, px = l * W / 100, e = E[i.id], deb = i.a > r.a - 1e-6, fin = i.b < r.b + 1e-6, tenu = G && G.i === i, n = i.auto ? '' : i.ev ? '' : i.pause ? '' : num(i) + '. ', h;
        if (!e) { e = document.createElement('div'); e.dataset.id = i.id; e.setAttribute('role', 'button'); e.lang = 'fr'; r.el.appendChild(e); }
        delete E[i.id]; e.hidden = false;
        if (i.auto) h = '<span class="tx">' + (px < 74 ? '+' + nb(f - d) : hc(f - d) + ' libre' + (f - d > 1 ? 's' : '')) + '</span>';
        else if (px < (i.ev ? 72 : 40) || px < long(n + i.t)) h = '<span class="tx nu">' + (i.fait ? '✓ ' : '') + (i.ev ? 'Éval.' : i.pause ? '…' : num(i)) + '</span><small>' + (deb ? hc(i.h) : 'suite') + '</small>';
        else h = '<span class="tx' + (px < 130 ? ' serre' : '') + '">' + (i.fait ? '✓ ' : '') + n + esc(coupe(i.t)) + '</span>' + (px < 130 ? '' : '<small>' + (deb ? hc(i.h) : 'suite') + '</small>');
        if (!i.auto && fin) h += '<i class="bord" data-bord></i>';
        if (e.innerHTML !== h && e._h !== h) { e.innerHTML = h; e._h = h; }
        e.className = 'barrec' + (i.auto ? ' libre' : i.ev ? ' eval' : i.pause ? ' pause' : '') + (i.fait ? ' fait' : '') + (deb ? '' : ' suite') + (fin ? '' : ' va') + (i.hors ? ' trop' : '') + (i === vu ? ' choisi' : '') + (tenu ? G.taille ? ' taille' : ' trou' : '');
        e.style.cssText = '--c:' + COUL[i.th || 'Autre'] + ';left:' + g + '%;width:' + l + '%'; e.dataset.x = x; e.tabIndex = deb || r === R[0] ? 0 : -1; e.title = i.auto ? titre(i) : i.t + ', ' + hh(i.h) + ', ' + dates(i);
        e.setAttribute('aria-label', (i.pause ? '' : 'Chapitre ' + num(i) + ' : ') + titre(i) + ', ' + hh(i.h) + ', ' + dates(i) + (i.fait ? ', terminé' : ''));
      });
      Object.keys(E).forEach(function (k) { if (G && G.el === E[k]) E[k].hidden = true; else E[k].remove(); });     // l'élément tenu au doigt doit rester dans la page
    });
  }
  function dessiner() { var B = poser(); squelette(); morceaux(); etat(B); return B; }
  function rendre() {
    var B = dessiner();
    var th = Object.keys(COUL).filter(function (t) { return P.items.some(function (i) { return !i.pause && (i.th || 'Autre') === t; }); });
    $('#leg').innerHTML = th.map(function (t) { return '<span style="--c:' + COUL[t] + '"><i></i>' + t + '</span>'; }).join('') + (sem.some(function (s) { return s.fer; }) ? '<span><i class="fer"></i>jour férié</span>' : '');
    $('#titreImp').textContent = 'Progression de ' + NIV.filter(function (n) { return n[0] === S.niv; })[0][1] + ', ' + S.an;
    var H = pile(); $('#bAnnuler').disabled = !H.av.length; $('#bRetablir').disabled = !H.ap.length;
    liste(); fiche(); if (pop) pop(); garder(); return B;
  }
  /* Où en est-on ? */
  function etat(B) {
    var trop = deborde(), j = auj(), E, nf = P.items.filter(function (i) { return !i.fait && !i.pause; })[0], bt = '<button type="button" class="btn clair" data-g="repartir">Répartir sur l\'année</button>', nAP = listeAP().reduce(function (s, x) { return s + x.n; }, 0);
    var der = P.items.filter(function (i) { return i.hors && !i.auto; })[0], lib = P.items.reduce(function (s, i) { return s + (i.auto ? i.h : 0); }, 0);
    if (trop > 1e-6) E = '<div class="alerte" role="status"><b>L\'année déborde de ' + hh(trop) + '</b><span>« ' + esc(der ? der.t : '') + ' » ne finit pas avant l\'été' + (lib ? ' ; ' + hh(lib) + (lib > 1 ? ' restent libres' : ' reste libre') + ' plus tôt' : '') + '</span></div>' + (lib ? '<button type="button" class="btn" data-g="combler">Avancer la suite</button>' : '');
    else { var m = B.tot - B.pris; E = '<div><b>' + (m < 1e-6 ? 'L\'année est pleine' : hh(m) + ' de marge') + '</b><span>' + nb(B.pris) + ' prévues sur ' + hh(B.tot) + (nAP ? ', plus ' + nAP + ' d\'AP' : '') + '</span></div>'; }
    if (j >= 0 && j < sem.length) {
      var cette = P.items.filter(function (i) { return i.a < CUM[j + 1] - .01 && i.b > CUM[j] + .01 && !i.pause; });
      E += '<div class="cette"><b>' + (cette.length ? cette.map(function (i) { return esc(i.t); }).join(', puis ') : 'Semaine libre') + '</b><span>Prévu la semaine du ' + dt(sem[j].l) + (P.cyc ? ' (' + 'ABC'[lettre(j)] + (ap(j) ? ', avec AP' : '') + ')' : '') + '</span></div>';
      if (P.items.some(function (i) { return i.fait; }) && nf) { var ec = Math.round((CUM[j] - nf.b) * 2) / 2, av = Math.round((nf.a - CUM[j + 1]) * 2) / 2; if (ec > 0) { E += '<div class="alerte"><b>' + hh(ec) + ' de retard</b><span>« ' + esc(nf.t) + ' » devrait être fini</span></div>'; bt = '<button type="button" class="btn" data-g="recaler">Recaler la suite</button>' + bt; } else E += '<div><b>' + (av > 0 ? hh(av) + ' d\'avance' : 'Dans les temps') + '</b><span>D\'après les chapitres cochés</span></div>'; }
    }
    if ($('#etat')._h !== E + bt) $('#etat').innerHTML = $('#etat')._h = E + bt;
  }
  function liste() {
    $('#liste').innerHTML = P.items.map(function (i, x) {
      if (i.auto) return '<div class="chv" data-x="' + x + '"><span>Vacances ' + VAC[i.auto - 1] + '</span><small>' + (i.h ? hc(i.h) + ' libre' + (i.h > 1 ? 's' : '') + ' avant' : 'période pleine') + '</small></div>';
      return '<div class="ch' + (i.fait ? ' fait' : '') + (i === vu ? ' choisi' : '') + '" data-x="' + x + '" style="--c:' + (i.pause ? '#cfc7b9' : COUL[i.th || 'Autre']) + '"><button type="button" class="poignee" data-g="tire" aria-label="Déplacer ' + esc(i.t) + ' (flèches haut et bas au clavier)"><svg viewBox="0 0 16 22" aria-hidden="true"><circle cx="5" cy="4" r="2"/><circle cx="11" cy="4" r="2"/><circle cx="5" cy="11" r="2"/><circle cx="11" cy="11" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="11" cy="18" r="2"/></svg></button><button type="button" class="coche" data-g="fait" aria-pressed="' + !!i.fait + '" aria-label="Terminé : ' + esc(i.t) + '">✓</button><button type="button" class="nomc" data-g="voir">' + (i.pause ? '' : num(i) + '. ') + esc(i.t) + '<small>' + dates(i) + '</small></button><span class="h"><button type="button" data-g="h-" aria-label="Moins long">−</button><b>' + hc(i.h) + '</b><button type="button" data-g="h+" aria-label="Plus long">+</button></span></div>';
    }).join('');
    $('#ajout').innerHTML = '<button type="button" class="btn clair" data-g="ajc">Ajouter un chapitre</button><button type="button" class="btn clair" data-g="ajp">Ajouter une évaluation ou une pause</button><button type="button" class="btn clair" data-g="debut">Revenir au départ</button>';
  }
  var doc = function (i) { return i.doc != null && PROGRESSION_COLLEGE[S.niv] && PROGRESSION_COLLEGE[S.niv][i.doc]; };
  function detail(i) {
    var k = doc(i); if (k) return '<h3>Notions</h3><ul>' + k.no.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><h3>Compétences associées</h3><ul>' + k.co.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    var c = i.spe && PROGRESSION_1ERESPE.chapitres.filter(function (c) { return c.n === i.spe; })[0]; if (!c) return '';
    return '<p class="but">' + esc(c.but) + '</p><h3>Déroulé</h3>' + c.parties.map(function (p) { return '<div class="partie"><b>' + hh(p[1]) + '</b><b>' + esc(p[0]) + '</b>' + (p[2].length ? '<ul>' + p[2].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</div>'; }).join('') +
      (c.demo && c.demo.length ? '<h3>Démonstrations au programme</h3><ul>' + c.demo.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + [['Logique', c.logique], ['Python', c.python], ['À savoir avant de commencer', c.avant], ['L\'erreur à guetter', c.erreur]].map(function (x) { return x[1] ? '<h3>' + x[0] + '</h3><p>' + esc(x[1]) + '</p>' : ''; }).join('');
  }
  function fiche() {
    var F = $('#fiche'), i = vu;
    if (!i) { F.innerHTML = '<h2>' + (S.niv === '1erespe' ? 'Les choix de cette progression' : 'Comment s\'en servir') + '</h2>' + (S.niv === '1erespe' ? PROGRESSION_1ERESPE.principes.map(function (p) { return '<h3>' + esc(p[0]) + '</h3><p>' + esc(p[1]) + '</p>'; }).join('') + '<p class="but" style="margin-top:14px">Touchez un chapitre pour voir son déroulé, ses démonstrations et l\'erreur à guetter.</p>' : '<p>' + (PROGRESSION_COLLEGE[S.niv] ? 'C\'est votre progression 2026-2027 : vos chapitres, vos séances, vos évaluations.' : 'Les chapitres suivent l\'ordre de votre menu. Les durées sont une première estimation : à vous de les ajuster.') + '</p>') + '<h3>Déplacer</h3><p>Attrapez un chapitre sur la frise et glissez-le. Au doigt, gardez appuyé un instant avant de glisser. Au clavier : flèches gauche et droite.</p><h3>Changer la durée</h3><p>Tirez le bord droit du chapitre. Au clavier : Maj + flèches.</p><h3>Ajouter</h3><p>Le bouton + apparaît entre deux chapitres. On peut aussi cliquer sur un moment libre.</p>' + (P.cyc ? '<h3>L\'AP</h3><p>Une séance est réservée à l\'AP chaque semaine B : elle est déjà retirée du temps des chapitres. Cliquez dessus pour noter ce que vous y faites, ou pour la rendre aux chapitres.</p>' : '') + '<h3>Suivre</h3><p>Cochez un chapitre terminé : la page vous dit si vous êtes en avance ou en retard, et peut décaler la suite.</p>'; return; }
    var kd = doc(i), d = window.dataChapitres[S.niv + ':' + (kd ? kd.site[0] : i.t)] || (i.spe === 1 && window.dataChapitres['1erespe:Second degré : racines et signe']) || {}, l = (d.lecon || []).slice(0, 2).map(function (x) { return [x.url, 'Leçon']; }).concat((d.exercices || []).length ? [[d.exercices[0].url, d.exercices.length + (d.exercices.length > 1 ? ' fiches' : ' fiche')]] : [], (d.exerciseurs || []).slice(0, 1).map(function (x) { return [x.url, 'Exerciseur']; }));
    F.innerHTML = '<h2>' + esc(titre(i)) + '</h2><p><b>' + hh(i.h) + '</b>' + (i.auto && !i.h ? '' : ', ' + dates(i)) + '</p>' + (detail(i) || '') + (l.length ? '<div class="liens">' + l.map(function (x) { return '<a href="' + esc(x[0]) + '" target="_blank" rel="noopener">' + x[1] + '</a>'; }).join('') + '</div>' : '') + '<div class="ajout">' + (i.auto ? '' : '<button type="button" class="btn clair" data-g="nom">Renommer</button>') + '<button type="button" class="btn clair" data-g="retirer">' + (i.auto ? 'Faire remonter la suite' : 'Retirer de l\'année') + '</button></div>';
  }

  /* ───────── Annuler, rétablir ───────── */
  var PILES = {}, forcer = false, G = null, pop = null;
  function pile() { var k = S.niv + '|' + S.an; return PILES[k] = PILES[k] || { av: [], ap: [] }; }
  function noter(avant) { var H = pile(); H.av.push(avant || JSON.stringify(P)); if (H.av.length > 80) H.av.shift(); H.ap = []; }
  function remonter(de, vers, mot) { var H = pile(); if (!H[de].length) return; H[vers].push(JSON.stringify(P)); P = S.P[S.niv + '|' + S.an] = JSON.parse(H[de].pop()); vu = null; fermer(); reglages(); rendre(); dire(mot); }
  function annuler() { if (!G) remonter('av', 'ap', 'Annulé'); } function retablir() { if (!G) remonter('ap', 'av', 'Rétabli'); }
  function dire(t) { $('#dit').textContent = ''; setTimeout(function () { $('#dit').textContent = t; }, 30); }
  var bilan = function (i) { var d = deborde(); return i.t + ' : ' + hh(i.h) + ', ' + dates(i) + (d > 0 ? '. L\'année déborde de ' + hh(d) : ''); };
  function morceau(i) { return i && document.querySelector('.piste [data-id="' + i.id + '"]:not([hidden])'); }

  /* ───────── La petite fenêtre : un chapitre, une séance d'AP, un ajout ───────── */
  var ancre = null;
  function fermer(rendreFocus) { if (!pop) return; pop = null; $('#pop').hidden = true; $('#pop').innerHTML = ''; if (rendreFocus) { var e = ancre && ancre(); if (e) e.focus({ preventScroll: true }); } ancre = null; }
  function ouvrir(contenu, pres) {                       // contenu() réécrit la fenêtre après chaque changement ; elle ne bouge pas tant qu'elle reste ouverte
    var p = $('#pop'); fermer(); pop = function () { var h = contenu(); if (h == null) return fermer(); if (p._h !== h || !p.innerHTML) { var a = document.activeElement, g = p.contains(a) && a.dataset.g; p.innerHTML = p._h = h; g = g && p.querySelector('[data-g="' + g + '"]'); if (g) g.focus({ preventScroll: true }); } }; ancre = pres;
    p.hidden = false; p.style.cssText = ''; pop(); if (innerWidth < 600) return;
    var e = pres(), r = e ? e.getBoundingClientRect() : { left: innerWidth / 2 - 180, bottom: 90, top: 90, width: 0 }, w = p.offsetWidth, h = p.offsetHeight, y = r.bottom + 8; if (y + h > innerHeight - 8) y = r.top - h - 8; if (y < 8) y = Math.max(8, innerHeight - h - 8);
    p.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + Math.min(r.width, 60) / 2 - 24)) + 'px'; p.style.top = y + 'px';
  }
  var croix = '<button type="button" class="croix" data-g="fermer" aria-label="Fermer">×</button>';
  function popChapitre(i) {
    var id = i.id; ouvrir(function () {
      var i = P.items.filter(function (x) { return x.id === id; })[0]; if (!i) return null; var x = P.items.indexOf(i);
      if (i.auto) return '<div data-x="' + x + '">' + croix + '<h3>' + hh(i.h) + ' libre' + (i.h > 1 ? 's' : '') + '</h3><p>La suite attend la fin des vacances ' + VAC[i.auto - 1] + '.</p><div class="rang"><button type="button" class="btn" data-g="ici">Ajouter ici</button><button type="button" class="btn clair" data-g="oter">Faire remonter la suite</button></div></div>';
      return '<div data-x="' + x + '">' + croix + '<label class="champ">' + (i.pause ? i.ev ? 'Évaluation' : 'Pause' : 'Chapitre ' + num(i)) + '<input id="pNom" value="' + esc(i.t) + '" maxlength="120" autocomplete="off"></label><p>' + dates(i).replace(/^./, function (c) { return c.toUpperCase(); }) + '</p><div class="rang"><span class="h"><button type="button" data-g="h-" aria-label="Moins long">−</button><b>' + hh(i.h) + '</b><button type="button" data-g="h+" aria-label="Plus long">+</button></span><span class="h"><button type="button" data-g="tot" aria-label="Déplacer plus tôt">←</button><button type="button" data-g="tard" aria-label="Déplacer plus tard">→</button></span><button type="button" class="btn clair' + (i.fait ? ' oui' : '') + '" data-g="fait" aria-pressed="' + !!i.fait + '">✓ Terminé</button></div><div class="rang"><button type="button" class="btn clair" data-g="avant">+ Avant</button><button type="button" class="btn clair" data-g="apres">+ Après</button>' + (detail(i) ? '<button type="button" class="btn clair" data-g="detail">Détail</button>' : '') + '<button type="button" class="btn clair rouge" data-g="oter">Retirer</button></div></div>';
    }, function () { return morceau(P.items.filter(function (x) { return x.id === id; })[0]); });
  }
  function popAP(k) {
    var o = Math.floor((k + (P.dec || 0)) / 3), idees = S.niv === '5eme' ? ['Scratch débranché', 'Scratch', 'GéoGebra', 'Tableur débranché', 'Problèmes de géométrie'] : ['Scratch débranché', 'Scratch', 'Tableur', 'Problèmes de géométrie', 'Rattrapages'];
    ouvrir(function () {
      if (!sem[k] || lettre(k) !== 1 || !P.ap) return null; var v = apv(k);
      return '<div data-o="' + o + '">' + croix + '<h3>AP, semaine B du ' + dt(sem[k].l) + '</h3>' + (v.non ? '<p>Pas d\'AP cette semaine : la séance est rendue aux chapitres.</p><div class="rang"><button type="button" class="btn" data-g="apoui">Remettre l\'AP</button></div>' : '<label class="champ">Ce que vous y faites<input id="pAP" value="' + esc(v.t || '') + '" maxlength="80" autocomplete="off" placeholder="Scratch, tableur…"></label><div class="rang idees">' + idees.map(function (t) { return '<button type="button" class="' + (v.t === t ? 'oui' : '') + '" data-g="idee">' + t + '</button>'; }).join('') + '</div><div class="rang"><button type="button" class="btn clair" data-g="apnon">Pas d\'AP cette semaine</button></div>') + '</div>';
    }, function () { return document.querySelector('[data-ap="' + k + '"]'); });
  }
  function popAjout(x, genre, pres) {                    // x : la place dans la liste
    var h = PAS() * (P.cyc ? 2 : 4), nom = ''; G = null;
    var ou = ['<option value="0">Au tout début</option>'].concat(P.items.map(function (i, k) { return '<option value="' + (k + 1) + '"' + (k + 1 === x ? ' selected' : '') + '>' + (i.auto ? 'Après les vacances ' + VAC[i.auto - 1] : 'Après : ' + esc((i.pause ? '' : num(i) + '. ') + i.t)) + '</option>'; })).join('');
    ouvrir(function () { return $('#fAj') ? $('#pop')._h : '<form id="fAj">' + croix + '<h3>Ajouter à la progression</h3><div class="genres" role="radiogroup" aria-label="Quoi">' + [['c', 'Chapitre'], ['e', 'Évaluation'], ['p', 'Pause, sortie']].map(function (g) { return '<label><input type="radio" name="g" value="' + g[0] + '"' + (g[0] === genre ? ' checked' : '') + '><span>' + g[1] + '</span></label>'; }).join('') + '</div><label class="champ">Nom<input id="aNom" maxlength="120" autocomplete="off" placeholder="Nom du chapitre"></label><label class="champ">Où<select id="aOu">' + ou + '</select></label><div class="rang"><span class="h"><button type="button" data-g="a-" aria-label="Moins long">−</button><b id="aH"></b><button type="button" data-g="a+" aria-label="Plus long">+</button></span><button class="btn">Ajouter</button></div></form>'; }, pres || function () { return $('#bAjout'); });
    var f = $('#fAj'), n = $('#aNom'), hv = genre === 'c' ? h : PAS() * (P.cyc ? 1 : 2), touche = 0, G0 = function () { return f.querySelector('[name=g]:checked').value; }, voir = function () { $('#aH').textContent = hh(hv); };
    voir(); n.focus({ preventScroll: true });
    f.onchange = function (e) { if (e.target.name === 'g') { if (!touche) hv = G0() === 'c' ? h : PAS() * (P.cyc ? 1 : 2); n.placeholder = G0() === 'c' ? 'Nom du chapitre' : G0() === 'e' ? 'Évaluation de période' : 'Sortie, stage…'; voir(); } };
    f.onclick = function (e) { var b = e.target.closest('[data-g="a-"],[data-g="a+"]'); if (b) { touche = 1; hv = Math.max(PAS(), hv + (b.dataset.g === 'a+' ? 1 : -1) * PAS()); voir(); } };
    f.onsubmit = function (e) {
      e.preventDefault(); nom = n.value.trim(); var g = G0(); if (!nom && g === 'c') { n.focus(); n.setAttribute('aria-invalid', 'true'); return; } nom = nom || (g === 'e' ? 'Évaluation de période' : 'Pause');
      noter(); var i = { t: nom, h: hv }; if (g === 'c') i.th = theme(nom); else { i.pause = 1; if (g === 'e') i.ev = 1; } P.items.splice(+$('#aOu').value, 0, i); vu = i; fermer(); rendre(); var m = morceau(i); if (m) { m.focus({ preventScroll: true }); m.scrollIntoView({ block: 'nearest' }); } dire(bilan(i));
    };
  }

  /* ───────── Déplacer d'un cran ───────── */
  function pousser(i, s) {                               // s : -1 plus tôt, 1 plus tard ; on saute par-dessus des vacances déjà collées
    var L = P.items, x = L.indexOf(i), y = x + s; while (L[y] && L[y].auto && L[y].h < 1e-6) y += s; if (y < 0 || y >= L.length) return dire(s < 0 ? 'C\'est déjà le premier' : 'C\'est déjà le dernier');
    noter(); L.splice(x, 1); L.splice(y, 0, i); return 1;
  }
  function duree(i, s) { var h = Math.max(PAS(), i.h + s * PAS()); if (h === i.h) { dire('La durée minimale est de ' + hh(h)); return; } noter(); i.h = h; return 1; }

  /* ───────── Gestes sur la frise ───────── */
  var A = $('#annee'), clic = 0, bulle = $('#bulle'), plusB = $('#plus'), der = null, boucle = 0;
  function rangeeSous(y, garde) {                        // la rangée la plus proche du pointeur
    var m = null, d = 1e9; R.forEach(function (r) { if (!r.el) return; var c = r.el.getBoundingClientRect(), e = y < c.top ? c.top - y : y > c.bottom ? y - c.bottom : 0; if (r === garde) e -= 26; if (e < d) { d = e; m = r; } }); return m;
  }
  var temps = function (r, x) { var c = r.el.getBoundingClientRect(); return hDe(r, (x - c.left) / c.width); };
  function ou(L, s, r) {                                 // place, dans la liste sans le chapitre tenu, la plus proche du moment s, sans changer de période par surprise
    var m = 0, d = 1e9, sansFin = !!r.hors; for (var x = 0; x <= L.length; x++) {
      var b = x < L.length ? L[x].a : L.length ? L[L.length - 1].b : 0, c = Math.abs(b - s), y;
      if (!sansFin) { for (y = 0; y < x; y++) if (L[y].auto && bout(L[y].auto) >= r.b - 1e-6) { c += 1e4; break; } }
      if (b < r.a + 1e-6 && !(G && G.r0 === r && G.a0 < r.a)) for (y = x; y < L.length; y++) if (L[y].auto && bout(L[y].auto) <= r.a + 1e-6 && L[y].b <= r.a + 1e-6) { c += 1e4; break; }
      if (c <= d + 1e-6) { d = c; m = x; }
    } return m;
  }
  function suivre() {
    if (!G || !der) return; var x = der.x, y = der.y, r = rangeeSous(y, G.r), t = temps(r, x), i = G.i, h; G.r = r;
    if (G.taille) {
      h = Math.max(PAS(), Math.round((t - G.dec - i.a) / PAS()) * PAS()); if (h !== i.h) { i.h = h; dessiner(); }
      var dif = i.h - G.h0; bulle.innerHTML = '<b>' + hh(i.h) + '</b>' + (dif ? '<span>' + (dif > 0 ? '+' : '−') + nb(Math.abs(dif)) + '</span>' : '');
    } else {
      var L = P.items.filter(function (o) { return o !== i; }), s = t - G.dec; placer(L); if (r !== G.r0) s = Math.max(r.a, s); h = ou(L, s, r);
      if (h !== P.items.indexOf(i)) { L.splice(h, 0, i); P.items = L; } dessiner();
      bulle.innerHTML = '<b>' + esc(i.t) + '</b><span>' + dates(i) + '</span>';
    }
    var d = deborde(); if (d > 0) bulle.innerHTML += '<em>L\'année déborde de ' + hh(d) + '</em>';
    var w = bulle.offsetWidth, bh = bulle.offsetHeight, sous = G.doigt ? y - bh - 34 : y + 20; if (sous < 6) sous = y + 40; if (sous + bh > innerHeight - 6) sous = y - bh - 14; bulle.style.transform = 'translate(' + Math.max(6, Math.min(innerWidth - w - 6, x - (G.taille ? w / 2 : 24))) + 'px,' + sous + 'px)';
  }
  function rouler() { if (!G) return; if (der) { var v = der.y < 56 ? der.y - 56 : der.y > innerHeight - 56 ? der.y - innerHeight + 56 : 0; if (v) { var y = scrollY; scrollBy(0, Math.max(-14, Math.min(14, v / 3))); if (y !== scrollY) suivre(); } } boucle = requestAnimationFrame(rouler); }
  function prendre(p) {
    var i = p.i, r = rangeeSous(p.y0), t = temps(r, p.x0); fermer(); plusB.hidden = true; getSelection().removeAllRanges();
    G = { i: i, taille: p.bord, avant: JSON.stringify(P), ordre: P.items.map(function (o) { return o.id; }).join(), h0: i.h, a0: i.a, r0: r, r: r, el: p.el, doigt: p.doigt, dec: p.bord ? t - i.b : t - i.a };
    document.documentElement.classList.add(p.bord ? 'geste-taille' : 'geste'); bulle.className = p.bord ? 'taille' : ''; bulle.style.setProperty('--c', i.pause ? '#7a6f60' : COUL[i.th || 'Autre']); bulle.hidden = false;
    if (p.doigt && navigator.vibrate) try { navigator.vibrate(15); } catch (e) {}
    suivre(); cancelAnimationFrame(boucle); boucle = requestAnimationFrame(rouler);
  }
  function lacher(ok) {
    if (!G) return; var g = G, i = g.i; G = null; cancelAnimationFrame(boucle); bulle.hidden = true; document.documentElement.classList.remove('geste', 'geste-taille');
    var change = i.h !== g.h0 || P.items.map(function (o) { return o.id; }).join() !== g.ordre;
    if (!ok) { P = S.P[S.niv + '|' + S.an] = JSON.parse(g.avant); vu = null; dernier = ''; rendre(); dire('Geste annulé'); return; }
    if (change) { noter(g.avant); vu = i; } rendre(); if (change) { var m = morceau(i); if (m) m.focus({ preventScroll: true }); dire(bilan(i)); }
  }
  var att = null;                                        // un appui en attente : on ne sait pas encore si c'est un clic, un défilement ou un geste
  function oublier() { if (att) clearTimeout(att.min); att = null; }
  A.addEventListener('pointerdown', function (e) {
    if (G || e.button || !e.isPrimary) return; var el = e.target.closest('.barrec'); if (!el) return; var i = P.items[+el.dataset.x]; if (!i || i.auto) return;
    var c = el.getBoundingClientRect(), doigt = e.pointerType === 'touch', bord = !!e.target.closest('[data-bord]'); clic = 0;
    att = { i: i, el: el, x0: e.clientX, y0: e.clientY, id: e.pointerId, bord: bord, doigt: doigt }; der = { x: e.clientX, y: e.clientY };
    if (doigt && !bord) att.min = setTimeout(function () { if (att) { var a = att; att = null; clic = 1; prendre(a); } }, 280);
  });
  addEventListener('pointermove', function (e) {
    if (att && e.pointerId === att.id) { var dx = Math.abs(e.clientX - att.x0), dy = Math.abs(e.clientY - att.y0); if (att.doigt && !att.bord) { if (dx + dy > 10) oublier(); } else if (dx + (att.bord ? 0 : dy) > 4) { var a = att; att = null; clic = 1; der = { x: e.clientX, y: e.clientY }; prendre(a); return; } }
    if (G) { der = { x: e.clientX, y: e.clientY }; suivre(); } else if (e.pointerType === 'mouse' && !att) survol(e);
  });
  addEventListener('pointerup', function (e) { if (att && e.pointerId === att.id) oublier(); if (G) { der = { x: e.clientX, y: e.clientY }; suivre(); lacher(true); setTimeout(function () { clic = 0; }, 60); } });
  addEventListener('pointercancel', function () { oublier(); lacher(false); clic = 0; });
  addEventListener('blur', function () { oublier(); if (G) lacher(false); });
  document.addEventListener('touchmove', function (e) { if (G && e.cancelable) e.preventDefault(); }, { passive: false });
  A.addEventListener('contextmenu', function (e) { if (G || att) e.preventDefault(); });
  /* Le bouton « + » suit la souris entre deux chapitres. */
  function survol(e) {
    if (e.target === plusB) return; var p = e.target.closest && e.target.closest('.piste, .sems'), r = p && rangeeSous(e.clientY), m = null, d = 16; if (!r || !r.el) { plusB.hidden = true; return; }
    var c = r.el.getBoundingClientRect(), L = P.items; L.concat([null]).forEach(function (i, x) { var a = i ? i.a : L.length ? L[L.length - 1].b : 0; if (a < r.a - 1e-6 || a > r.b + 1e-6) return; if (a > r.b - 1e-6 && x && L[x - 1].auto) return; var fin = a > r.b - 1e-6, px = c.left + xDe(r, a, fin) * c.width / 100, q = Math.abs(px - e.clientX); if (q < d - .01 || (q <= d + .01 && m && !fin)) { d = q; m = { x: x, g: xDe(r, a, fin) }; } });
    if (!m || e.clientY > c.top + 24) { if (plusB.hidden || !m) { plusB.hidden = true; return; } if (e.clientY > c.top + 24) { plusB.hidden = true; return; } }
    if (plusB.parentNode !== r.el.parentNode) r.el.parentNode.appendChild(plusB); plusB.style.left = m.g + '%'; plusB.style.top = r.el.offsetTop + 'px'; plusB.dataset.p = m.x; plusB.hidden = false;
  }
  A.addEventListener('pointerleave', function () { plusB.hidden = true; });

  document.addEventListener('click', function (e) {
    if (clic) { clic = 0; return; } var m = e.target.closest('.barrec'), b = e.target.closest('button'), q = e.target.closest('.ap');
    if (m) { var i0 = P.items[+m.dataset.x], meme = pop && vu === i0; vu = i0; fermer(); rendre(); if (!meme) { popChapitre(i0); if (!e.detail) { var z = $('#pop').querySelector('.btn, input'); if (z) z.focus({ preventScroll: true }); } } return; }
    if (q) { popAP(+q.dataset.ap); if (!e.detail) $('#pop').querySelector('input, .btn').focus({ preventScroll: true }); return; }
    if (b && b === plusB) { var n = +plusB.dataset.p, c = plusB.getBoundingClientRect(); plusB.hidden = true; popAjout(n, 'c', function () { return { getBoundingClientRect: function () { return c; }, focus: function () {} }; }); return; }
    if (pop && !e.target.closest('#pop')) fermer(); if (!$('.reg').contains(e.target)) $('.reg').open = false;
    if (!b) return; agir(b.dataset.g, b);
  });
  function agir(g, b) {
    var l = b.closest('[data-x]'), i = l ? P.items[+l.dataset.x] : vu, t, dansPop = !!b.closest('#pop'), o = b.closest('[data-o]'); if (!g || g === 'tire' || g === 'a-' || g === 'a+') return;
    if (g === 'fermer') return fermer(true); if (g === 'annuler') return annuler(); if (g === 'retablir') return retablir();
    if (g === 'ajouter' || g === 'ajc' || g === 'ajp') { var x = vu ? P.items.indexOf(vu) + 1 : P.items.length; return popAjout(x, g === 'ajp' ? 'e' : 'c', function () { return b; }); }
    if (g === 'avant' || g === 'apres' || g === 'ici') { var m = ancre; return popAjout(P.items.indexOf(i) + (g === 'apres' ? 1 : 0), 'c', m); }
    if (g === 'detail') { fermer(); $('#fiche').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (g === 'voir') vu = vu === i ? null : i;
    if (g === 'fait') { noter(); i.fait = !i.fait; }
    if (g === 'h-') duree(i, -1); if (g === 'h+') duree(i, 1); if (g === 'tot') pousser(i, -1); if (g === 'tard') pousser(i, 1);
    if (g === 'repartir') { noter(); repartir(P); }
    if (g === 'combler') { noter(); combler(); }
    if (g === 'recaler') { noter(); var nf = P.items.filter(function (x) { return !x.fait && !x.pause; })[0], ec = CUM[Math.min(auj(), sem.length)] - nf.b; P.items.splice(P.items.indexOf(nf), 0, { t: 'Décalage', h: Math.max(PAS(), Math.round(ec / PAS()) * PAS()), pause: 1 }); }
    if (g === 'nom') { popChapitre(i); var c = $('#pNom'); if (c) { c.focus(); c.select(); } return; }
    if (g === 'retirer' || g === 'oter') { noter(); P.items.splice(P.items.indexOf(i), 1); if (vu === i) vu = null; fermer(); dire(i.auto ? 'La suite remonte' : i.t + ' retiré. Ctrl + Z pour annuler.'); }
    if (g === 'debut') { if (!confirm('Effacer vos réglages pour cette classe et cette année ?')) return; noter(); S.P[S.niv + '|' + S.an] = null; charger(); reglages(); }
    if (g === 'idee' || g === 'apnon' || g === 'apoui') { noter(); var v = caseAP(+o.dataset.o); if (g === 'idee') v.t = v.t === b.textContent ? '' : b.textContent; else v.non = g === 'apnon' ? 1 : 0; }
    rendre(); if (i && /^(h.|tot|tard)$/.test(g)) dire(bilan(i));
    var f = !dansPop && l && document.querySelector('#liste [data-x="' + l.dataset.x + '"] [data-g="' + g + '"]'); if (f) f.focus({ preventScroll: true });
  }
  function caseAP(o) { P.apv = P.apv || []; for (var k = 0; k <= o; k++) P.apv[k] = P.apv[k] || {}; return P.apv[o]; }
  /* Quitter un champ en cliquant sur un bouton de la fenêtre : on ne réécrit pas la fenêtre, sinon le clic se perdrait. */
  function muet() { var f = pop; pop = null; rendre(); pop = f; $('#pop')._h = ''; }
  $('#pop').addEventListener('change', function (e) {
    var l = e.target.closest('[data-x]'), v = e.target.value.trim();
    if (e.target.id === 'pNom' && l) { var i = P.items[+l.dataset.x]; if (v && v !== i.t) { noter(); i.t = v; muet(); } }
    if (e.target.id === 'pAP') { noter(); caseAP(+e.target.closest('[data-o]').dataset.o).t = v; muet(); }
  });
  $('#pop').addEventListener('keydown', function (e) { if (e.key === 'Enter' && /^p(Nom|AP)$/.test(e.target.id)) { e.preventDefault(); e.target.blur(); fermer(true); } });

  /* ───────── Clavier ───────── */
  document.addEventListener('keydown', function (e) {
    var t = e.target, champ = /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName), m = t.closest && t.closest('.barrec'), i = m && P.items[+m.dataset.x], x, fait;
    if (e.key === 'Escape') { if (G) { lacher(false); return; } oublier(); $('.reg').open = false; fermer(true); return; }
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !(champ && t.type !== 'number' && t.tagName !== 'SELECT')) { var z = e.key.toLowerCase(); if (z === 'z') { e.preventDefault(); if (e.shiftKey) retablir(); else annuler(); return; } if (z === 'y') { e.preventDefault(); retablir(); return; } }
    if (m && !G) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); m.click(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey || i.auto) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); x = e.key === 'ArrowLeft' ? -1 : 1; fait = e.shiftKey ? duree(i, x) : pousser(i, x); if (!fait) return; vu = i; fermer(); rendre(); m = morceau(i); m.focus({ preventScroll: true }); m.scrollIntoView({ block: 'nearest' }); dire(bilan(i)); }
      if (e.key === 'Delete') { e.preventDefault(); x = P.items.indexOf(i); noter(); P.items.splice(x, 1); vu = null; fermer(); rendre(); m = morceau(P.items[Math.min(x, P.items.length - 1)]); if (m) m.focus({ preventScroll: true }); dire(i.t + ' retiré. Ctrl + Z pour annuler.'); }
      return;
    }
    var b = t.closest && t.closest('.poignee'); if (!b || !/^Arrow(Up|Down)$/.test(e.key)) return; e.preventDefault();
    i = P.items[+b.closest('.ch').dataset.x]; if (!pousser(i, e.key === 'ArrowUp' ? -1 : 1)) return; rendre(); document.querySelector('.ch[data-x="' + P.items.indexOf(i) + '"] .poignee').focus();
  });
  /* La liste, sous la frise : on tire par les points. */
  $('#liste').addEventListener('pointerdown', function (e) {
    var b = e.target.closest('.poignee'); if (!b) return; e.preventDefault(); fermer();
    var c = b.closest('.ch'), L = $('#liste'), y0 = e.clientY + scrollY, dy = 0; c.classList.add('bouge'); document.body.style.userSelect = 'none'; try { b.setPointerCapture(e.pointerId); } catch (x) {}
    function va(ev) {
      if (ev.clientY < 70) scrollBy(0, -12); else if (ev.clientY > innerHeight - 70) scrollBy(0, 12);
      dy = ev.clientY + scrollY - y0; c.style.transform = '';
      var h = c.offsetHeight + 7, m = c.offsetTop + dy, p = c.previousElementSibling, n = c.nextElementSibling;
      if (p && m < p.offsetTop + p.offsetHeight / 2) { y0 -= p.offsetHeight + 7; dy += p.offsetHeight + 7; L.insertBefore(c, p); try { b.setPointerCapture(ev.pointerId); } catch (x) {} } else if (n && m + h > n.offsetTop + n.offsetHeight / 2 + 7) { y0 += n.offsetHeight + 7; dy -= n.offsetHeight + 7; L.insertBefore(c, n.nextElementSibling); try { b.setPointerCapture(ev.pointerId); } catch (x) {} }
      c.style.transform = 'translateY(' + dy + 'px)';
    }
    function fin() { document.body.style.userSelect = ''; removeEventListener('pointermove', va); removeEventListener('pointerup', fin); removeEventListener('pointercancel', fin); var N = Array.prototype.map.call(L.children, function (x) { return P.items[+x.dataset.x]; }); if (N.some(function (i, x) { return i !== P.items[x]; })) { noter(); P.items = N; } rendre(); }
    addEventListener('pointermove', va); addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
  });

  /* ───────── Réglages ───────── */
  $('#sNiv').innerHTML = NIV.map(function (n) { return '<option value="' + n[0] + '">' + n[1] + '</option>'; }).join('');
  $('#sAn').innerHTML = Object.keys(CAL).map(function (a) { return '<option>' + a + '</option>'; }).join('');
  function tout() { fermer(); charger(); $('#sNiv').value = S.niv; $('#sAn').value = S.an; $('#sZone').value = S.zone; reglages(); $('#bDetail').hidden = S.niv !== '1erespe' && !PROGRESSION_COLLEGE[S.niv]; rendre(); }
  $('#sNiv').onchange = function () { S.niv = this.value; tout(); }; $('#sAn').onchange = function () { S.an = this.value; tout(); }; $('#sZone').onchange = function () { S.zone = this.value; tout(); };
  function reglages() {
    $('#rH').hidden = !!P.cyc; $('#rS').hidden = !P.cyc; $('#hebdo').value = P.hebdo;
    if (P.cyc) { P.cyc.forEach(function (n, k) { $('#s' + 'ABC'[k]).value = n; }); $('#s1').value = P.dec || 0; $('#sAP').value = P.ap; }
    $('#regT').textContent = P.cyc ? 'Rythme : A ' + P.cyc[0] + ', B ' + P.cyc[1] + (P.ap ? ' dont ' + Math.min(P.ap, P.cyc[1]) + ' AP' : '') + ', C ' + P.cyc[2] : 'Rythme : ' + nb(P.hebdo) + ' h par semaine';
  }
  $('#hebdo').onchange = function () { var v = Math.round(parseFloat(String(this.value).replace(',', '.')) * 2) / 2; if (v >= 1 && v <= 8 && v !== P.hebdo) { noter(); P.hebdo = v; if (S.niv !== '1erespe') repartir(P); } reglages(); rendre(); };
  ['A', 'B', 'C'].forEach(function (l, k) { $('#s' + l).onchange = function () { var v = Math.round(+this.value); if (v >= 1 && v <= 6 && v !== P.cyc[k]) { noter(); P.cyc[k] = v; } reglages(); rendre(); }; });
  $('#s1').onchange = function () { noter(); P.dec = +this.value; reglages(); rendre(); };
  $('#sAP').onchange = function () { noter(); P.ap = +this.value; reglages(); rendre(); };
  /* ───────── Le Word, présenté comme les progressions du professeur : séances, chapitres et notions, compétences, vacances ───────── */
  function word() {
    var W = MelWord, C = { 'Nombres et calculs': '2E74B5', 'Calcul littéral': '2E74B5', 'Géométrie': '00893E', 'Données et hasard': '7030A0', 'Fonctions et suites': S.niv === '1erespe' ? 'B45309' : '7030A0' }, T = NIV.filter(function (n) { return n[0] === S.niv; })[0][1], R = [], per = 0, z = 20, L = [1300, 1500, 6900, 5400];
    var li = function (a, c, num) { return a.map(function (x, k) { return W.p(W.r((num ? k + 1 + '.  ' : '-  ') + x, { sz: z, c: c }), { ap: 10, ind: num ? 280 : 150, sus: num ? 280 : 150 }); }).join(''); };
    var vac = ['DE LA TOUSSAINT', 'DE NOËL', 'D\'HIVER', 'DE PRINTEMPS'];
    R.push({ c: [P.cyc ? 'Nombre de séances' : 'Nombre d\'heures', '', 'Chapitres et notions abordées', 'Compétences associées'].map(function (t, k) { return { w: L[k], al: 'center', fond: 'FFF2CC', x: W.r(t, { b: 1, sz: z }) }; }) });
    poser(); var trop = 0; P.items.forEach(function (i) {
      var p = sem[i.sa].p; if (i.auto) return;
      while (per < p) { R.push({ c: [{ w: 15100, plein: 4, al: 'center', x: W.r('VACANCES ' + vac[per], { b: 1, sz: 26, c: 'E00000' }) }] }); per++; }
      if (!trop && i.hors) { trop = 1; R.push({ c: [{ w: 15100, plein: 4, al: 'center', fond: 'FDE3DC', x: W.r('L\'ANNÉE DÉBORDE DE ' + hh(deborde()).toUpperCase() + ' À PARTIR D\'ICI', { b: 1, sz: 22, c: 'A3260A' }) }] }); }
      var n = nb(i.h), F = i.pause ? 'F8B49B' : '', c = C[i.th] || '404040', k = doc(i), s = i.spe && PROGRESSION_1ERESPE.chapitres.filter(function (x) { return x.n === i.spe; })[0];
      var no = k ? k.no : s ? s.parties.filter(function (q) { return q[2].length; }).map(function (q) { return q[0] + ' : ' + q[2].join(' ; '); }).concat(s.demo.length ? ['Démonstration : ' + s.demo.join(' ; ')] : []) : [];
      R.push({ c: [{ w: L[0], al: 'center', fond: F, x: W.r(n, { b: 1, sz: z }) }, { w: L[1], al: 'center', fond: F, x: W.r(i.ev ? 'ÉVAL' : i.pause ? '/' : 'Chapitre ' + num(i), { b: 1, sz: z }) }, { w: L[2], fond: F, al: i.pause ? 'center' : '', x: i.pause ? W.r(i.t, { b: 1, sz: z }) : W.p(W.r(i.t, { b: 1, sz: z + 1, c: c }), { ap: 20 }) + li(no, c, 1) }, { w: L[3], fond: F, x: i.pause ? '' : li(k ? k.co : s && s.comp || [], '262626') || '' }] });
    });
    var tete = W.p(W.r(S.an + '\t', { b: 1, sz: 24 }) + W.r('Progression Mathématiques ' + T, { b: 1, sz: 26, c: 'E00000' }) + W.r('\t' + (S.etab || ''), { b: 1, sz: 24 }), { tabs: [['center', 7550], ['right', 15100]], ap: 160 });
    var tot = P.items.reduce(function (t, i) { return t + (i.pause ? 0 : i.h); }, 0), A = listeAP().filter(function (x) { return x.n; }), apn = A.reduce(function (t, x) { return t + x.n; }, 0), fin = W.p(W.r((P.cyc ? 'Nombre total de séances : ' : 'Nombre total d\'heures : ') + nb(tot), { b: 1, sz: 22 }), { av: 200 });
    if (apn) fin += W.p(W.r('Accompagnement personnalisé : ' + hh(apn) + ', en semaine B', { b: 1, sz: 22 }), { av: 120, ap: 60, colle: 1 }) + [0, 1, 2, 3, 4].map(function (q) { var B = A.filter(function (x) { return sem[x.k].p === q; }); return B.length ? W.p(W.r(PERIODES[q] + ' : ', { b: 1, sz: 20 }) + W.r(B.map(function (x) { return dt(sem[x.k].l) + (x.t ? ' (' + x.t + ')' : '') + (x.n > 1 ? ' × ' + x.n : ''); }).join(' ; '), { sz: 20 }), { ap: 30, ind: 150 }) : ''; }).join('');
    var b = W.fichier([{ corps: W.table(R, { titre: 1 }) + fin, paysage: 1, tete: tete }], 'Progression ' + T), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'Progression ' + T + ' ' + S.an + '.docx'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(a.href); }, 5000);
  }
  $('#bWord').onclick = word; $('#etab').value = S.etab || ''; $('#etab').oninput = function () { S.etab = this.value; garder(); };
  function imprimer(d) {
    document.documentElement.classList.toggle('imp-detail', d); if (d) $('#detail').innerHTML = P.items.filter(function (i) { return !i.pause; }).map(function (i) { return '<section style="--c:' + COUL[i.th || 'Autre'] + '"><h2>' + num(i) + '. ' + esc(i.t) + '</h2><p><b>' + hh(i.h) + '</b>, ' + dates(i) + '</p><div class="cols">' + detail(i) + '</div></section>'; }).join('');
    fermer(); vu = null; forcer = true; rendre(); print(); forcer = false; rendre();
  }
  $('#bAnnee').onclick = function () { imprimer(false); }; $('#bDetail').onclick = function () { imprimer(true); };
  var larg = 0; if (window.ResizeObserver) new ResizeObserver(function () { var w = A.clientWidth; if (w && w !== larg && !G) { larg = w; dessiner(); } }).observe(A);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!G) dessiner(); });
  tout();
})();
