/* stylo-rouge/moteur.js : la pile de copies, la correction au stylo rouge, puis la copie au propre.
   Déroulé d'une copie : chercher (toucher une ligne ou un espace) → annoter → réparer → … → « Plus rien à corriger » → copie au propre. */
(function () {
'use strict';
var $ = function (s, r) { return (r || document).querySelector(s); };
var CLE = 'mel-stylo-rouge', CALME = matchMedia('(prefers-reduced-motion:reduce)').matches;
var NIVEAUX = ['5e', '4e', '3e'], niv, num = -1, C, rangs = [], etape = 'cherche', occupe = false, tour = 0, marques = [], aideOuverte = false;

function lire() { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } }
function garder(k, v) { try { var o = lire(); o[k] = v; localStorage.setItem(CLE, JSON.stringify(o)); } catch (e) { } }
function fait(c) { return (lire().faites || []).indexOf(c.id) >= 0; }

/* ---------- écriture mathématique ---------- */
var CHAPEAU = '<svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M3 9 50 1 97 9"/></svg>';
var RACINE = '<svg viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M.5 12 3 10.5 6 19 10 .8"/></svg>';
var ROND = '<svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M30 5C70-3 99 10 98 31 97 52 66 60 42 58 14 56 0 44 3 27 6 11 30 1 62 4"/></svg>';
function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function colle(t) {                                     /* pas de calcul ni d'unité coupés en deux */
  return t.replace(/ (?=[=≠≈×÷+−<>:;?!»])/g, '\u00a0').replace(/([=≠≈×÷+−<>«]) /g, '$1\u00a0').replace(/(\d|\?) (?=(cm|m|km|g|kg|h|min|s|€|%|pages|euros|places|boissons)([^a-zà-ÿ]|$))/g, '$1\u00a0');
}
function signes(h) {
  return h.replace(/\\g\{([^{}]*)\}/g, '<span class="gr">$1</span>').replace(/\\p\{([^{}]*)\}/g, '<span class="pt">$1</span>')
    .replace(/\\h\{([^{}]*)\}/g, '<span class="an">$1' + CHAPEAU + '</span>').replace(/\\r\{([^{}]*)\}/g, '<span class="rac">' + RACINE + '<span>$1</span></span>')
    .replace(/\\f\{([^{}]*)\}\{([^{}]*)\}/g, '<span class="fr"><span>$1</span><span>$2</span></span>')
    .replace(/\(\(([^()]*)\)\)/g, '<span class="cer">$1' + ROND + '</span>')
    .replace(/\[\[/g, '<span class="zone">').replace(/\]\]/g, '</span>');
}
function main(t) { return signes(colle(esc(t))); }
function ui(t) { return signes(colle(esc(t)).replace(/(^|[^A-Za-zÀ-ÿ’'\\&])([xf])(?![A-Za-zÀ-ÿ;{])/g, '$1<i>$2</i>').replace(/([A-Za-zÀ-ÿ]+-(t-)?(elles?|ils?|on))(?![a-zà-ÿ])/g, '<span class="nb">$1</span>')); }
function plat(t) { return t.replace(/\\f\{\\?[gp]?\{?([^{}]*)\}?\}\{\\?[gp]?\{?([^{}]*)\}?\}/g, '$1/$2').replace(/\\[a-z]\{([^{}]*)\}/g, '$1').replace(/\[\[|\]\]/g, '').replace(/\(\(([^()]*)\)\)/g, '$1'); }
function lignes(t, calc) {
  return t.split('\n').map(function (x) { return '<span class="l' + (calc ? ' c' : '') + (x.indexOf('\\f') >= 0 ? ' h2' : '') + '">' + main(x) + '</span>'; }).join('');
}
var FLECHE = '<path d="M21 3C4 8 2 30 5 40 8 52 14 57 20 58M12 51 21 58 11 62"/>';
function fleches(f) {
  var m = f.eq.split(' = ');
  return '<span class="fl' + (f.op ? '' : ' un') + '">' + (f.op ? '<svg class="ar ga" viewBox="0 0 24 66" preserveAspectRatio="none">' + FLECHE + '</svg><svg class="ar dr" viewBox="0 0 24 66" preserveAspectRatio="none">' + FLECHE + '</svg><span class="op ga">' + main(f.op) + '</span><span class="op dr">' + main(f.op) + '</span>' : '') +
    '<span class="g' + (/\\f/.test(m[0]) ? ' h2' : '') + '">' + main(m[0]) + '</span><span class="e">=</span><span>' + main(m[1]) + '</span></span>';
}
function tableau(t) {
  return '<span class="tabl" style="grid-template-columns:repeat(' + t[0].length + ',auto)">' + t.map(function (l) { return l.map(function (x, k) { return '<span' + (k ? '' : ' class="t"') + '>' + main(x) + '</span>'; }).join(''); }).join('') + '<svg aria-hidden="true"></svg></span>';
}
function contenu(l) { return l.fl ? '<span class="l c' + (/\\f/.test(l.fl.eq) ? ' h2' : '') + '">' + fleches(l.fl) + '</span>' : l.tab ? tableau(l.tab) : lignes(l.t, l.r === 'c'); }
function dit(l) { return l.fl ? (l.fl.op ? plat(l.fl.op) + ' des deux côtés, ' : '') + plat(l.fl.eq) : l.tab ? 'Tableau : ' + plat(l.tab.map(function (x) { return x.join(', '); }).join(' ; ')) : plat(l.t); }

/* ---------- hasard fixe, pour que les traits et l'ordre des choix ne sautent pas ---------- */
function graine(n) { return function () { n = (n * 16807) % 2147483647; return n / 2147483647; }; }
function melange(t, g) { t = t.slice(); for (var i = t.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), x = t[i]; t[i] = t[j]; t[j] = x; } return t; }
function somme(s) { var n = 7; for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) % 2147483646; return n + 1; }

/* ---------- figures au crayon ---------- */
function figure(f) {
  var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), rc = rough.svg(svg), P = f.p;
  svg.setAttribute('viewBox', '0 0 ' + f.w + ' ' + f.h); svg.setAttribute('width', f.w * 1.25); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Figure de l\'énoncé');
  var o = { stroke: '#33323b', strokeWidth: 1.7, roughness: .75, bowing: .8, seed: 5 };
  var gris = { stroke: '#8b8377', strokeWidth: 2.6, roughness: 1.1, seed: 9 };
  function trait(a, b, st) { svg.appendChild(rc.line(a[0], a[1], b[0], b[1], st || o)); }
  function mot(x, y, t, a) { var e = document.createElementNS(NS, 'text'); e.setAttribute('x', x); e.setAttribute('y', y); e.textContent = t; if (a) e.style.textAnchor = a; svg.appendChild(e); }
  (f.mur || []).forEach(function (m) { trait([m[0], m[1]], [m[2], m[3]], gris); });
  f.s.forEach(function (s) { trait(P[s[0]], P[s[1]]); });
  (f.m || []).forEach(function (s) { var a = P[s[0]], b = P[s[1]], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * 6, ny = (b[0] - a[0]) / L * 6; trait([mx - nx, my - ny], [mx + nx, my + ny]); });
  (f.d || []).forEach(function (d) { var b = P[d[1]], u = vers(b, P[d[0]], 12), v = vers(b, P[d[2]], 12); trait([b[0] + u[0], b[1] + u[1]], [b[0] + u[0] + v[0], b[1] + u[1] + v[1]]); trait([b[0] + v[0], b[1] + v[1]], [b[0] + u[0] + v[0], b[1] + u[1] + v[1]]); });
  (f.a || []).forEach(function (a) {
    var b = P[a[1]], A = Math.atan2(P[a[0]][1] - b[1], P[a[0]][0] - b[0]), B = Math.atan2(P[a[2]][1] - b[1], P[a[2]][0] - b[0]), e = B - A;
    while (e > Math.PI) e -= 2 * Math.PI; while (e < -Math.PI) e += 2 * Math.PI;
    var s = Math.min(A, A + e), t = Math.max(A, A + e), R = 20, m = A + e / 2, r = a[3].length > 2 ? 40 : 33;
    svg.appendChild(rc.arc(b[0], b[1], 2 * R, 2 * R, s, t, false, { stroke: '#c8502e', strokeWidth: 1.8, roughness: .5, seed: 4 }));
    mot(b[0] + r * Math.cos(m), b[1] + r * Math.sin(m) + 6, a[3]);
  });
  (f.c || []).forEach(function (c) { var a = P[c[0]], b = P[c[1]]; mot((a[0] + b[0]) / 2 + c[3], (a[1] + b[1]) / 2 + c[4] + 5, c[2], c[5]); });
  Object.keys(P).forEach(function (n) { if (P[n][2] !== null) mot(P[n][0] + P[n][2], P[n][1] + P[n][3] + 4, n); });
  (f.tx || []).forEach(function (t) { mot(t[0], t[1] + 5, t[2]); });
  return svg;
}
function vers(a, b, n) { var L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / L * n, (b[1] - a[1]) / L * n]; }

/* ---------- accueil ---------- */
var VU = '<path stroke-width="2.6" d="M8 10C13 26 18 41 22 53 27 38 33 22 42 7"/><path stroke-width="2.6" d="M45 31C42 44 45 53 52 51 59 49 62 40 63 31 61 43 63 53 71 50 80 46 86 36 97 20"/><path stroke-width="2" d="M6 68C38 58 70 61 99 53"/>';
function accueil() {
  num = -1; C = null; tour++;
  $('#table').hidden = true; $('#accueil').hidden = false; document.body.className = '';
  $('#classes').innerHTML = NIVEAUX.map(function (n) { return '<button type="button" data-n="' + n + '" aria-pressed="' + (n === niv) + '">' + n + '</button>'; }).join('');
  var l = COPIES[niv], n = l.filter(fait).length;
  $('#compte').textContent = n === 0 ? l.length + ' copies t\'attendent.' : n === l.length ? 'Toutes les copies de ' + niv + ' sont corrigées. Tu peux les reprendre quand tu veux.' : n + (n > 1 ? ' copies corrigées' : ' copie corrigée') + ' sur ' + l.length + '.';
  $('#pile').innerHTML = l.map(function (c, i) {
    var r = [-1.6, .9, -.5, 1.7, 1.1, -1.3, 1.4, -.8][i];
    return '<li><button type="button" data-i="' + i + '" class="e-' + c.main + ' i-' + c.encre + '" style="--r:' + r + 'deg;color:var(--enc)" aria-label="Copie ' + (i + 1) + ', de ' + c.nom + ' : ' + c.titre + (fait(c) ? ' (corrigée)' : '') + '"><span class="n" style="font-family:var(--main)">' + c.nom + '</span><span class="e">' + c.titre + '</span><span class="x" style="font-family:var(--main)">' +
      c.l.filter(function (x) { return !x.manque; }).slice(0, 6).map(function (x) { return '<span>' + main((x.tab ? x.tab[0].join('   ') : x.fl ? x.fl.eq : x.t).split('\n')[0].replace(/\\[gp]\{([^{}]*)\}/g, '$1').replace(/\\f\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2').replace(/\(\(|\)\)|\[\[|\]\]/g, '')) + '</span>'; }).join('') + '</span>' +
      (fait(c) ? '<svg class="v" viewBox="0 0 104 74" aria-hidden="true">' + VU + '</svg>' : '') + '</button></li>';
  }).join('');
  $('#menu').href = '../index.html';
  window.scrollTo(0, 0);
}

/* ---------- une copie ---------- */
function ouvrir(i) {
  document.body.className = ''; num = i; C = COPIES[niv][i]; tour++; occupe = false; marques = []; rangs = []; etape = 'cherche'; aideOuverte = false;
  $('#accueil').hidden = true; $('#table').hidden = false;
  $('#ou').textContent = 'Copie ' + (i + 1) + ' sur ' + COPIES[niv].length;
  var e = C.enonce.split('\n');
  $('#enonce').innerHTML = '<div class="tx"><h2>' + C.titre + '</h2>' + e.map(function (p) { return '<p>' + ui(p) + '</p>'; }).join('') + '</div>' + (C.fig ? '<figure></figure>' : '');
  if (C.fig) $('#enonce figure').appendChild(figure(C.fig));
  var f = $('#feuille'); f.className = 'cherche e-' + C.main + ' i-' + C.encre + (C.l.some(function (l) { return l.fl; }) ? ' fleches' : '');
  f.innerHTML = '<div class="qui"><b>' + C.nom + '</b><span>' + C.titre + '</span></div><div id="corps"></div><svg id="encre" aria-hidden="true"></svg><img id="stylo" src="images/stylo.webp" alt="">';
  var corps = $('#corps');
  function inter() { var b = bouton('inter'); rangs.push({ el: b, inter: true }); return rangs[rangs.length - 1]; }
  function bouton(c, h) { var b = document.createElement('button'); b.type = 'button'; b.className = c; b.innerHTML = h || ''; corps.appendChild(b); return b; }
  var trou = inter(); trou.el.classList.add('haut');
  C.l.forEach(function (l, k) {
    if (l.manque) { trou.f = l.f; trou.k = k; return; }
    var b = bouton('ligne' + (l.tab ? ' tb' : ''), contenu(l)); b.setAttribute('aria-label', 'Ligne : ' + dit(l));
    rangs.push({ el: b, l: l, k: k, f: l.f });
    trou = inter();
  });
  rangs.forEach(function (r, n) {
    if (r.inter) r.el.setAttribute('aria-label', n === 0 ? 'Espace avant la première ligne' : n === rangs.length - 1 ? 'Espace après la dernière ligne' : 'Espace entre deux lignes');
    if (r.f && r.f.ou) rangs[n + r.f.ou].alias = r;
    r.el.addEventListener('click', function () { toucher(r, n); });
  });
  quadriller(); consigne(); poser(false);
  window.scrollTo(0, 0);
  document.fonts && document.fonts.ready.then(function () { quadriller(); });
}
function quadriller() {                                 /* les traits des tableaux, tirés à la règle par l'élève */
  document.querySelectorAll('#feuille .tabl').forEach(function (t) {
    var W = t.offsetWidth, H = t.offsetHeight, s = $('svg', t), g = graine(11), d = '', c = [].slice.call(t.children).filter(function (x) { return x.tagName === 'SPAN'; });
    var n = getComputedStyle(t).gridTemplateColumns.split(' ').length, xs = [0], ys = [0, H / 2, H];
    c.slice(0, n).forEach(function (x) { xs.push(x.offsetLeft + x.offsetWidth); });
    function j() { return (g() - .5) * 2.2; }
    ys.forEach(function (y) { d += 'M' + (-2 + j()) + ' ' + (y + j()) + 'L' + (W + 2 + j()) + ' ' + (y + j()); });
    xs.forEach(function (x) { d += 'M' + (x + j()) + ' ' + (-2 + j()) + 'L' + (x + j()) + ' ' + (H + 2 + j()); });
    s.innerHTML = '<path d="' + d + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>';
  });
}

/* au clavier, on garde la main d'une étape à l'autre */
var clavier = false; addEventListener('keydown', function () { clavier = true; }, true); addEventListener('pointerdown', function () { clavier = false; }, true);
function reprendre(el) { if (clavier && el) el.focus({ preventScroll: true }); }

/* ---------- la note du correcteur ---------- */
function note(h) { $('#note').innerHTML = h; $('#note').scrollTop = 0; $('#note').style.display = ''; }
function restantes() { return rangs.filter(function (r) { return r.f && !r.fini; }); }
function dejaCorrige() { return rangs.some(function (r) { return r.f && r.fini; }); }
function consigne(msg, ton) {
  etape = 'cherche'; $('#feuille').classList.add('cherche');
  note((msg ? '<p class="dit ' + (ton || '') + '">' + ui(msg) + '</p>' : '') +
    (msg ? '' : '<h3>Relis la copie, le stylo rouge à la main.</h3><p>Touche une ligne qui ne va pas, ou l\'espace entre deux lignes s\'il manque quelque chose.</p>') +
    (aideOuverte ? '<p id="aide">' + ui(C.aide) + '</p>' : '') +
    '<div class="bas"><button type="button" class="b" data-a="fin">' + (dejaCorrige() ? 'Plus rien à corriger' : 'Tout est juste') + '</button>' + (aideOuverte ? '' : '<button type="button" class="b s" data-a="aide">Coup de pouce</button>') + '</div>');
}

function toucher(r, n) {
  if (occupe || etape !== 'cherche') return;
  if (r.alias && !r.alias.fini && !r.f) r = r.alias;
  n = rangs.indexOf(r);
  if (r.fini) return consigne(r.inter ? "Cet endroit est déjà corrigé." : "Cette ligne est déjà corrigée.");
  if (r.f) {
    if (r.f.dabord !== undefined && rangs.some(function (x) { return x.k === r.f.dabord && !x.fini; })) return consigne("Oui, il manque quelque chose ici. Mais avant de l'écrire, vérifie les calculs : une erreur se cache plus haut.");
    return trouve(r);
  }
  var v = [rangs[n - 1], rangs[n + 1]].filter(Boolean), pres = v.filter(function (x) { return x.f && !x.fini; })[0];
  if (r.inter) {
    if (pres) return consigne("Rien à ajouter exactement ici. Relis bien la ligne juste " + (rangs.indexOf(pres) < n ? "au-dessus." : "en dessous."));
    return consigne(n === 0 ? "Avant la première ligne, il ne manque rien : la copie commence bien." : n === rangs.length - 1 ? "Après la dernière ligne, il ne manque rien." : "Entre ces deux lignes, il ne manque rien : on passe bien de l'une à l'autre.");
  }
  var douteux = /vérifie|vient d|viennent d|Reste à savoir|Attention|Demande-toi/.test(r.l.ok);
  consigne(r.l.ok + (pres ? " Regarde aussi les espaces autour d'elle." : ''), douteux ? '' : 'oui');
  if (!r.coche && !douteux) { r.coche = true; marquer({ t: 'coche', el: r.el }); }
}

function choix(titre, liste, suite) {                   /* liste : [html, bon ?, explication] */
  function dessine(msg) {
    note('<h3>' + titre + '</h3>' + (msg ? '<p class="dit non">' + ui(msg) + '</p>' : '') + '<div class="choix">' + liste.map(function (x, i) { return '<button type="button" data-c="' + i + '"' + (x.non ? ' disabled' : '') + '>' + x[0] + '</button>'; }).join('') + '</div>');
    visible(cible); reprendre($('.choix button:not([disabled])'));
  }
  $('#note').onclick = function (e) {
    var b = e.target.closest('[data-c]'); if (!b || occupe) return;
    var x = liste[+b.dataset.c]; if (x[1]) { $('#note').onclick = null; suite(); } else { x.non = true; dessine(x[2]); }
  };
  dessine();
}
var cible = null;
function trouve(r) {
  etape = 'annote'; cible = r.el; $('#feuille').classList.remove('cherche');
  var moi = tour, z = $('.zone', r.el);
  occupe = true; note('<p>Le stylo rouge écrit…</p>'); r.bloc = document.createElement('div'); r.bloc.className = 'rouge';
  marquer(r.inter ? { t: 'inser', el: r.el } : { t: 'entoure', el: z || r.el, id: 'e' + r.k }).then(function () {
    if (moi !== tour) return; occupe = false;
    var l = [[ANNOTATIONS[r.f.a], 1]].concat(Object.keys(r.f.non).map(function (k) { return [ANNOTATIONS[k], 0, r.f.non[k]]; }));
    l.forEach(function (x) { x[0] = ui(x[0]); });
    choix(r.inter ? 'Oui, il manque quelque chose ici. Quoi ?' : 'Oui, c\'est ici. Quel est le problème ?', melange(l, graine(somme(C.id + r.k))), function () {
      r.el.after(r.bloc); occupe = true;
      ecrire(r.bloc, ANNOTATIONS[r.f.a], 'an0').then(function () { if (moi !== tour) return; occupe = false; r.f.ecrire ? saisir(r) : reparer(r); });
    });
  });
}
function rep(x) { return typeof x === 'string' ? x : x.rouge; }
function strip(t) { return t.split('\n').map(function (x) { return '<span class="l">' + main(x) + '</span>'; }).join(''); }
function reparer(r) {
  var R = r.f.rep, l = [[strip(rep(R[0])), 1]].concat(R.slice(1).map(function (x) { return [strip(x[0]), 0, x[1]]; }));
  choix('Quelle ligne faut-il écrire ?', melange(l, graine(somme(C.id + 'r' + r.k) * 3 % 2147483646 + 1)), function () { ecrit(r, rep(R[0])); });
}
function saisir(r) {
  var E = r.f.ecrire, rates = 0;
  function dessine(msg, val) {
    note('<h3>Écris toi-même la bonne ligne.</h3>' + (msg ? '<p class="dit non">' + ui(msg) + '</p>' : '') + '<form id="f"><input id="ecrire" type="text" maxlength="140" autocomplete="off" autocapitalize="sentences" spellcheck="true" aria-label="La ligne à écrire"><div class="bas"><button class="b">Écrire sur la copie</button>' + (E.touches ? '<span class="touches">' + E.touches.map(function (t) { return '<button type="button" data-t="' + t + '" aria-label="Ajouter ' + t + '">' + t + '</button>'; }).join('') + '</span>' : '') + (rates > 1 ? '<button type="button" class="b s" data-a="props">Voir trois lignes</button>' : '') + '</div></form>');
    var i = $('#ecrire'); i.value = val || ''; if (matchMedia('(hover:hover)').matches || msg) i.focus({ preventScroll: true }); visible(cible);
    $('#f').onsubmit = function (e) {
      e.preventDefault(); if (occupe) return;
      var v = i.value.trim().replace(/\s+/g, ' '); if (!v) return i.focus();
      var n = v.toLowerCase().replace(/(\d)\.(?=\d)/g, '$1,').replace(/’/g, "'"), m = E.t.filter(function (t) { return !new RegExp(t[0]).test(n); })[0];
      if (!m && /n'est pas|ne mesure pas|ne fait pas/.test(n)) m = ['', "Ta phrase dit le contraire de ce qu'il faut : relis-la."];
      if (m) { rates++; return dessine(m[1], v); }
      $('#note').onclick = null; ecrit(r, v.charAt(0).toUpperCase() + v.slice(1) + (/[.!]$/.test(v) ? '' : '.'), true);
    };
  }
  $('#note').onclick = function (e) {
    var t = e.target.closest('[data-t]'), i = $('#ecrire');
    if (t) { var p = i.selectionStart; i.setRangeText(t.dataset.t, p, i.selectionEnd, 'end'); i.focus(); }
    if (e.target.closest('[data-a=props]')) { $('#note').onclick = null; reparer(r); }
  };
  dessine();
}
function ecrit(r, texte, brut) {
  var moi = tour; occupe = true; note('<p>Le stylo rouge écrit…</p>');
  var p = Promise.resolve();
  if (!r.inter) p = marquer({ t: 'barre', el: $('.zone', r.el) || r.el });
  p = p.then(function () { return ecrire(r.bloc, texte, '', brut); });
  Object.keys(r.f.suite || {}).forEach(function (k) {
    p = p.then(function () {
      if (moi !== tour) return; var s = rangs.filter(function (x) { return x.k === +k; })[0], b = document.createElement('div');
      s.fini = true; s.el.classList.add('fini'); b.className = 'rouge'; s.el.after(b); visible(s.el);
      return marquer({ t: 'barre', el: $('.zone', s.el) || s.el }).then(function () { return ecrire(b, rep(r.f.suite[k])); });
    });
  });
  p.then(function () {
    if (moi !== tour) return; occupe = false; r.fini = true; r.el.classList.add('fini');
    consigne(r.f.bien + ' Continue ta relecture.', 'oui'); poser(true); reprendre(r.el);
  });
}
function finir() {
  if (occupe) return;
  if (restantes().length) return consigne(dejaCorrige() ? "Pas encore : il reste quelque chose à corriger. Chaque ligne dit-elle d'où elle vient ? La fin répond-elle à la question ?" : "Regarde encore. Le résultat peut être bon et la rédaction incomplète : relis ligne par ligne, et les espaces aussi.", 'non');
  var moi = tour; occupe = true; etape = 'fin'; $('#feuille').classList.remove('cherche'); note('<p>Le stylo rouge écrit…</p>');
  var l = lire().faites || []; if (l.indexOf(C.id) < 0) garder('faites', l.concat(C.id));
  var nb = rangs.filter(function (r) { return r.f; }).length;
  marquer({ t: 'vu' }).then(function () {
    if (moi !== tour) return; occupe = false; poser(true);
    note('<h3>' + (nb ? 'Copie corrigée.' : 'Bien vu : cette copie était juste.') + '</h3><p>' + (nb ? 'Le stylo rouge a fait son travail. Voici ce que ' + C.nom + ' aurait pu écrire.' : 'Il faut de l\'assurance pour dire qu\'il n\'y a rien à corriger, et tu as eu raison.') + '</p><div class="bas"><button type="button" class="b" data-a="propre">Voir la copie au propre</button></div>'); reprendre($('#note .b'));
  });
}

/* ---------- la copie au propre ---------- */
function modele() {
  if (C.propre) return C.propre.map(function (x) { return { r: x[0], t: x[1] }; });
  var suites = {}; C.l.forEach(function (l) { if (l.f && l.f.suite) for (var k in l.f.suite) suites[k] = l.f.suite[k]; });
  return C.l.map(function (l, k) {
    var x = l.f ? l.f.rep[0] : suites[k];
    if (!x) return l;
    return typeof x === 'string' ? { r: l.r, t: x } : { r: l.r, fl: x.fl, tab: x.tab };
  });
}
function propre() {
  etape = 'propre'; document.body.className = 'fini'; marques = []; var g = [], f = $('#feuille');
  modele().forEach(function (l) { var d = g[g.length - 1]; if (d && d.r === l.r) d.l.push(l); else g.push({ r: l.r, l: [l] }); });
  f.className = 'propre e-' + C.main + ' i-' + C.encre;
  f.innerHTML = '<div class="qui"><b>' + C.nom + '</b><span>' + C.titre + '</span></div>' + g.map(function (x) {
    return '<div class="groupe ' + x.r + '"><b>' + { j: 'Justifier', c: 'Calculer', d: 'Conclure' }[x.r] + '</b>' + x.l.map(contenu).join('') + '</div>';
  }).join('');
  quadriller();
  var s = suivante();
  note('<div id="retenir"><h3>À retenir</h3><p>' + ui(C.retenir) + '</p></div>' + (C.note ? '<p class="legende">' + C.note + '</p>' : '') +
    '<div class="bas">' + (s >= 0 ? '<button type="button" class="b" data-a="suite" data-i="' + s + '">Copie suivante</button>' : '') + '<button type="button" class="b s" data-a="pile">Toutes les copies</button></div>'); reprendre($('#note .b'));
  window.scrollTo({ top: 0, behavior: CALME ? 'auto' : 'smooth' });
}
function suivante() { var l = COPIES[niv]; for (var k = 1; k < l.length; k++) { var i = (num + k) % l.length; if (!fait(l[i])) return i; } return -1; }

/* ---------- le stylo : traits, écriture, déplacements ---------- */
var stylo = { x: 0, y: 0, a: 118 };
function placer(x, y, a) { var s = $('#stylo'); if (!s) return; stylo.x = x; stylo.y = y; stylo.a = a; s.style.transform = 'translate(' + (x - s.offsetWidth * .444) + 'px,' + (y - s.offsetHeight * .977) + 'px) rotate(' + a + 'deg)'; }
function poser(doux) { var f = $('#feuille'), c = $('#corps'); if (!c) return; var y = c.offsetTop + c.offsetHeight + 46; aller(f.offsetWidth * .34, Math.min(y, f.offsetHeight - 30), 82, doux ? 420 : 0); }
function anime(ms, pas) {
  if (CALME || !ms) { pas(1); return Promise.resolve(); }
  var moi = tour; return new Promise(function (ok) { var t0; (function f(t) { if (moi !== tour) return ok(); if (t0 === undefined) t0 = t; var k = Math.min(1, (t - t0) / ms); pas(k); k < 1 ? requestAnimationFrame(f) : ok(); })(performance.now()); });
}
function doux(k) { return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
function aller(x, y, a, ms) { var s = { x: stylo.x, y: stylo.y, a: stylo.a }; return anime(ms, function (k) { k = doux(k); placer(s.x + (x - s.x) * k, s.y + (y - s.y) * k - Math.sin(k * Math.PI) * 14, s.a + (a - s.a) * k); }); }
function boite(el) { var f = $('#feuille').getBoundingClientRect(); return [].map.call(el.getClientRects(), function (r) { return { x: r.left - f.left, y: r.top - f.top, w: r.width, h: r.height }; }); }
function encombrement(el) {                             /* ce qui est vraiment écrit, sans le vide à droite */
  var f = $('#feuille').getBoundingClientRect(), L = [], T = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange(), t;
  while ((t = T.nextNode())) {
    r.selectNodeContents(t);
    [].forEach.call(r.getClientRects(), function (q) {
      if (q.width < 2) return; var x = q.left - f.left, y = q.top - f.top, d = L.filter(function (z) { return Math.abs(z.y + z.h / 2 - y - q.height / 2) < 24 && x < z.x + z.w + 60 && x + q.width > z.x - 60; })[0];
      if (!d) return L.push({ x: x, y: y, w: q.width, h: q.height });
      var X = Math.max(d.x + d.w, x + q.width), Y = Math.max(d.y + d.h, y + q.height); d.x = Math.min(d.x, x); d.y = Math.min(d.y, y); d.w = X - d.x; d.h = Y - d.y;
    });
  }
  return L;
}
function chemins(m) {
  var g = graine(somme(m.t + (m.n || 0))), j = function (a) { return (g() - .5) * 2 * a; }, c = parseFloat(getComputedStyle($('#feuille')).lineHeight), b;
  if (m.el && !m.el.getClientRects().length) return [];   // copie quittée pendant le tracé
  if (m.t === 'vu') { var W = $('#feuille').offsetWidth; return [{ d: VU.match(/ d="([^"]+)"/g).map(function (x) { return x.slice(4, -1); }), w: 2.8, t: W < 480 ? [W - 66, 3] : [W - 128, 14], e: W < 480 ? .56 : 1 }]; }
  if (m.t === 'coche') { b = boite(m.el)[0]; var x = (innerWidth <= 640 ? 7 : 26), y = b.y + Math.min(b.h, c) / 2 + 2; return [{ d: ['M' + (x + j(1.5)) + ' ' + (y + j(1)) + 'C' + (x + 3) + ' ' + (y + 2) + ' ' + (x + 5) + ' ' + (y + 6) + ' ' + (x + 7) + ' ' + (y + 9) + 'C' + (x + 10) + ' ' + (y - 2) + ' ' + (x + 15) + ' ' + (y - 11) + ' ' + (x + 21 + j(1.5)) + ' ' + (y - 15 + j(1.5))], w: 2.5 }]; }
  if (m.t === 'inser') { b = boite(m.el)[0]; var Y = b.y + b.h / 2 + (m.el.classList.contains('haut') ? c * .45 : 0), X = b.x + 6, L = Math.min(b.w * .62, 330); return [{ d: ['M' + X + ' ' + (Y - 8 + j(1)) + 'C' + (X + 5) + ' ' + (Y - 4) + ' ' + (X + 9) + ' ' + (Y - 2) + ' ' + (X + 13) + ' ' + (Y + j(1)) + 'C' + (X + 9) + ' ' + (Y + 3) + ' ' + (X + 5) + ' ' + (Y + 5) + ' ' + X + ' ' + (Y + 9 + j(1)), 'M' + (X + 15) + ' ' + Y + 'C' + (X + L * .3) + ' ' + (Y - 3 + j(2)) + ' ' + (X + L * .7) + ' ' + (Y + 3 + j(2)) + ' ' + (X + L) + ' ' + (Y - 1 + j(2))], w: 2.4 }]; }
  var R = encombrement(m.el);
  if (m.t === 'barre') return [{ d: R.map(function (r) { var y = r.y + r.h * .52; return 'M' + (r.x - 4 + j(2)) + ' ' + (y + j(2.5)) + 'C' + (r.x + r.w * .3) + ' ' + (y + j(4)) + ' ' + (r.x + r.w * .7) + ' ' + (y + j(4)) + ' ' + (r.x + r.w + 5 + j(2)) + ' ' + (y + j(2.5)); }), w: 2.3 }];
  /* entourer : un tour et demi si c'est court, souligner si c'est long */
  if (m.el.querySelector('.op')) R = [].map.call(m.el.querySelectorAll('.op'), function (o) { return encombrement(o)[0]; });
  if (R.every(function (r) { return r.w < 190; })) return R.map(function (r) {
    var cx = r.x + r.w / 2, cy = r.y + r.h / 2, rx = r.w / 2 + 11, ry = Math.min(r.h / 2 + 3, r.h > c * 1.4 ? c * .98 : c * .6), d = '', n = 26, p = [];
    for (var i = 0; i <= n; i++) { var a = -2.2 + i / n * 2 * Math.PI * 1.13, k = 1 + (i / n - .5) * .09 + j(.012); p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
    d = 'M' + p[0]; for (i = 1; i < n; i++) d += 'Q' + p[i] + ' ' + (p[i][0] + p[i + 1][0]) / 2 + ' ' + (p[i][1] + p[i + 1][1]) / 2;
    return { d: [d], w: 2.6 };
  });
  return [{ d: R.map(function (r) { var y = r.y + r.h - Math.max(2, (r.h - c * .8) / 2), N = Math.max(3, Math.round(r.w / 26)), s = r.w / N, d = 'M' + r.x + ' ' + y; for (var i = 0; i < N; i++) d += 'q' + s * .5 + ' ' + ((i % 2 ? 5 : -5) + j(1.4)) + ' ' + s + ' ' + j(.8); return d; }), w: 2.4 }];
}
function tracer(m, anim) {
  var S = $('#encre'), p = Promise.resolve(); if (!S) return p;
  chemins(m).forEach(function (o) {
    o.d.forEach(function (d) {
      var e = document.createElementNS('http://www.w3.org/2000/svg', 'path'), T = o.t || [0, 0], Z = o.e || 1;
      e.setAttribute('d', d); e.setAttribute('stroke-width', o.w); if (o.t) e.setAttribute('transform', 'translate(' + T + ') scale(' + Z + ')');
      if (!anim || CALME) { S.appendChild(e); return; }
      p = p.then(function () {
        S.appendChild(e); var L = e.getTotalLength(), q = e.getPointAtLength(0); e.style.strokeDasharray = L + ' ' + L; e.style.strokeDashoffset = L;
        return aller(q.x * Z + T[0], q.y * Z + T[1], 118, Math.min(380, 120 + Math.hypot(q.x * Z + T[0] - stylo.x, q.y * Z + T[1] - stylo.y) * .6)).then(function () {
          return anime(Math.min(760, 150 + L * 1.15), function (k) { k = doux(k); var z = e.getPointAtLength(L * k); e.style.strokeDashoffset = L * (1 - k); placer(z.x * Z + T[0], z.y * Z + T[1], 118 + Math.sin(k * 9) * 3); });
        });
      });
    });
  });
  return p;
}
function marquer(m) { m.n = marques.length; marques.push(m); visible(m.el); $('#feuille').classList.remove('suit'); return tracer(m, true); }
function retracer() { var S = $('#encre'); if (!S || !marques.length) return; S.innerHTML = ''; marques.forEach(function (m) { tracer(m, false); }); }
function ecrire(bloc, texte, cl, brut) {
  var p = Promise.resolve(), faits = [];
  texte.split('\n').forEach(function (t) { var s = document.createElement('span'); s.className = 'r cache ' + (cl || '') + (/\\f/.test(t) ? ' h2' : ''); s.innerHTML = brut ? colle(esc(t)) : main(t); bloc.appendChild(s); faits.push(s); });
  retracer(); visible(bloc);
  faits.forEach(function (s) {
    p = p.then(function () {
      if (!s.getClientRects().length) return;
      var b = boite(s)[0], h = parseFloat(getComputedStyle(s).lineHeight), N = Math.max(1, Math.round(b.h / h));
      return aller(b.x, b.y + h * .72, 118, 200).then(function () {
        return anime(Math.min(1500, 260 + b.w * N * 2.1), function (k) { s.style.clipPath = N > 1 ? 'inset(-20% -5% ' + (100 - k * 125) + '% -2%)' : 'inset(-20% ' + (100 - k * 104) + '% -20% -2%)'; var l = k * N, n = Math.min(N - 1, Math.floor(l)); placer(b.x + b.w * (l - n), b.y + h * (n + .72) + Math.sin(k * b.w * N / 5) * 4, 118 + Math.sin(k * 30) * 2.5); });
      }).then(function () { s.classList.remove('cache'); s.style.clipPath = ''; });
    });
  });
  return p;
}
function visible(el) {                                  /* la ligne travaillée reste entre l'énoncé et la note */
  if (!el || innerWidth > 1000) { if (el) { var q = el.getBoundingClientRect(); if (q.top < 20 || q.bottom > innerHeight - 90) window.scrollBy({ top: q.top - innerHeight * .4, behavior: CALME ? 'auto' : 'smooth' }); } return; }
  mesurer(); var r = el.getBoundingClientRect(), h = $('#enonce').getBoundingClientRect().bottom + 14, b = innerHeight - $('#note').offsetHeight - 18, hb = Math.max(h, 0);
  if (r.top < hb || r.bottom + 34 > b) window.scrollBy({ top: r.top - hb - Math.max(0, (b - hb - r.height) * .3), behavior: CALME ? 'auto' : 'smooth' });
}
function mesurer() { if (etape !== 'propre') document.documentElement.style.setProperty('--tiroir', $('#note').offsetHeight + 'px'); }

/* ---------- évènements ---------- */
$('#note').addEventListener('click', function (e) {
  var b = e.target.closest('[data-a]'); if (!b || occupe) return;
  var a = b.dataset.a;
  if (a === 'aide') { aideOuverte = true; consigne(); }
  if (a === 'aide') reprendre($('#note .b'));
  if (a === 'fin') { finir(); if (etape === 'cherche') reprendre($('#note .b')); }
  if (a === 'propre') propre();
  if (a === 'pile') location.hash = '';
  if (a === 'suite') location.hash = (+b.dataset.i + 1);
});
$('#classes').addEventListener('click', function (e) { var b = e.target.closest('[data-n]'); if (!b) return; niv = b.dataset.n; garder('niv', niv); history.replaceState(null, '', '?niv=' + niv); accueil(); $('#classes [aria-pressed=true]').focus(); });
$('#pile').addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (b) location.hash = (+b.dataset.i + 1); });
$('#retour').addEventListener('click', function () { location.hash = ''; });
var F = $('#feuille');
F.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' || occupe || etape !== 'cherche') { F.classList.remove('suit'); return; } var r = F.getBoundingClientRect(); F.classList.add('suit'); placer(e.clientX - r.left, e.clientY - r.top, 118); });
F.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && F.classList.contains('suit')) { F.classList.remove('suit'); if (!occupe) poser(true); } });
var att; addEventListener('resize', function () { clearTimeout(att); att = setTimeout(function () { if (!C) return; quadriller(); retracer(); if (!occupe) poser(false); mesurer(); }, 120); });
if (window.ResizeObserver) new ResizeObserver(mesurer).observe($('#note'));
function aiguiller() { var n = parseInt(location.hash.slice(1), 10); if (n >= 1 && n <= COPIES[niv].length) ouvrir(n - 1); else accueil(); }
addEventListener('hashchange', aiguiller);
var q = (new URLSearchParams(location.search).get('niv') || '').replace('eme', 'e'), m0 = lire().niv;
niv = NIVEAUX.indexOf(q) >= 0 ? q : NIVEAUX.indexOf(m0) >= 0 ? m0 : '5e';
if (NIVEAUX.indexOf(q) >= 0) garder('niv', niv);
aiguiller();
})();
