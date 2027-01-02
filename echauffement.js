/* ═══════════════════════════════════════════════════════════════
   echauffement.js — Mathenlarge
   « S'échauffer : 3 questions », en haut des fiches d'exercices du collège.

   Trois questions sur ce qu'il faut savoir faire AVANT le chapitre, jamais sur
   le chapitre lui-même. Fermé au départ. Une question à la fois ; après une
   erreur, un exemple résolu avec d'autres nombres, puis une question du même
   type ; après deux erreurs, un lien vers la leçon. Puis l'élève commence sa fiche.

   Chargé par indices.js (présent sur toutes les fiches) : aucune page à modifier.
   À l'ouverture de la fiche, seul ce petit fichier est lu ; la banque (notions.js),
   les exemples et le style du panneau ne se chargent qu'au clic.
   Rien n'est enregistré ni envoyé, rien n'est imprimé.
   Pour retirer l'ajout d'un chapitre : enlever sa ligne dans CHAPITRES.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__melEchauffement) return;
  window.__melEchauffement = true;

  /* Chapitre (début du nom du fichier) → trois questions, séparées par une espace.
     notion:formes>leçon     « formes » : numéros dans notions.js, une est tirée au sort
     « 4.7.1 » = 4eme_ch7_lecon1.html, la leçon proposée après deux erreurs (toujours une leçon
     déjà vue ; pour les tables de multiplication, il n'y en a pas).
     a|b : l'une ou l'autre. Chapitres absents : pas de prérequis sérieux dans la banque. */
  var CHAPITRES = {
    // 6e
    '6eme_ch4': 'partage:0>6.2.2 partage:12>6.2.2 fracqte:0>6.2.2',
    '6eme_ch5': 'notations:0>6.3.1 notations:2>6.3.1 notations:1>6.3.1',
    '6eme_ch6': 'partage:0>6.2.2 fracdroite:2>6.4.1 fracdroite:1>6.4.1',
    '6eme_ch13': 'notations:1>6.3.1 cercle:0>6.5.2 cercle:2>6.5.2',
    '6eme_ch8': 'tables:0 tables:1 tables:2',
    '6eme_ch7': 'notations:0>6.3.1 notations:2>6.3.1 notations:1>6.3.1',
    '6eme_ch14': 'dixiemes:1>6.6.1 dixiemes:0>6.6.1 dixiemes:2>6.6.1',
    '6eme_ch18': 'notations:1>6.3.1 mediatrice:1>6.13.1 mediatrice:0>6.13.1',
    '6eme_ch12': 'tables:2 euclide:0>6.8.2 dixiemes:1>6.6.1',
    '6eme_ch10': 'natureangle:3>6.7.1 natureangle:01>6.7.1 cercle:2>6.5.2',
    '6eme_ch16': 'tables:1 fracegal:1>6.4.1 divdec:0>6.12.1',
    '6eme_ch9': 'abscisse:0>6.14.1 partage:0>6.2.2 abscisse:1>6.14.1',
    '6eme_ch11': 'tables:1 pardix:0>6.12.1 divdec:1>6.12.1',
    '6eme_ch17': 'fracqte:0>6.2.2 fracegal:1>6.4.1 proportion:2>6.11.1',
    '6eme_ch15': 'tables:0 pardix:0>6.12.1 cercle:0>6.5.2',
    '6eme_ch19': 'natureangle:3>6.7.1 natureangle:2>6.7.1 angles:0>6.10.1',
    // 5e
    '5eme_ch3': 'tables:0 tables:1 pardix:0>6.12.1',
    '5eme_ch4': 'notations:1>6.3.1 mediatrice:1>6.13.1 mediatrice:0>6.13.1',
    '5eme_ch5': 'tables:1 tables:2 euclide:0>6.8.2',
    '5eme_ch6': 'decimaux:0>6.14.1 abscisse:0>6.14.1 abscisse:1>6.14.1',
    '5eme_ch7': 'symetrie:1>5.4.1 symetrie:0>5.4.1 cercle:0>6.5.2',
    '5eme_ch8': 'cercle:0>6.5.2 perimetre:1>6.15.1 aires:3>6.15.1',
    '5eme_ch9': 'relcomp:0>5.6.1 relcomp:2>5.6.1 relcomp:1>5.6.1',
    '5eme_ch10': 'tables:1 divdec:1>6.12.1 fracegal:1>6.4.1',
    '5eme_ch11': 'priorites:01>5.3.1 priorites:2>5.3.1 vocaop:01>5.3.1',
    '5eme_ch12': 'natureangle:3>6.7.1 natureangle:1>6.7.1 cercle:2>6.5.2',
    '5eme_ch13': 'tables:1 diviseurs:01>5.5.1 fracdroite:1>6.4.1',
    '5eme_ch14': 'pardix:0>6.12.1 fracqte:0>6.2.2 proportion:02>5.10.1',
    '5eme_ch15': 'dixiemes:1>6.6.1 pardix:0>6.12.1 pardix:2>6.12.1',
    '5eme_ch16': 'notations:0>6.3.1 symcentrale:0>5.7.1 symcentrale:1>5.7.1',
    '5eme_ch17': 'natureangle:3>6.7.1 anglesupp:2>6.19.1 anglesupp:0>6.19.1',
    '5eme_ch18': 'partage:1>6.2.2 fracegal:0>5.13.1 quotient:0>6.16.1',
    '5eme_ch19': 'graphiques:0>6.9.1 tableaux:1>6.9.1 calcpourcent:0>6.17.1',
    // 4e
    '4eme_ch7': 'tables:1 diviseurs:01>5.5.1 fracaddsimple:0>5.13.1',
    '4eme_ch5': 'priorites:01>5.3.1 reladd:012>5.9.1 vocaop:1>5.3.1',
    '4eme_ch4': 'relcomp:01>5.6.1 reladd:2>5.9.1 priorites:01>5.3.1',
    '4eme_ch3': 'carres:0>4.3.1 carres:1>4.3.1 carres:2>4.3.1',
    '4eme_ch2': 'tables:1 divdec:1>6.12.1 fracegal:1>4.7.1',
    '4eme_ch6': 'notations:1>6.3.1 mediatrice:1>6.13.1 mediatrice:0>6.13.1',
    '4eme_ch9': 'decimaux:1>6.14.1 tableaux:01>6.9.1 divdec:0>6.12.1',
    '4eme_ch10': 'reladd:01>4.4.1 reduire:0>4.5.1 developper:0>4.5.1',
    '4eme_ch11': 'carres:0>4.3.1 carres:2>4.3.1 pythagore:2>4.3.1',
    '4eme_ch12': 'symcentrale:1>4.6.2 parallelo:0>5.16.1 parallelo:1>5.16.1',
    '4eme_ch13': 'reladd:01>4.4.1 relmul:1>4.4.1 reduire:0>4.5.1',
    '4eme_ch15': 'relmul:01>4.4.1 fracegal:0>4.7.1 fracqte:0>6.2.2',
    '4eme_ch16': 'fracegal:0>4.7.1 fracaddsimple:2>4.7.1 quotient:0>6.16.1',
    '4eme_ch17': 'pardix:0>6.12.1 fracqte:0>6.2.2 proportion:02>4.2.1',
    '4eme_ch18': 'pardix:0>6.12.1 carres:0>4.3.1 relmul:2>4.4.1',
    '4eme_ch19': 'relcomp:0>5.6.1 abscisse:1>6.14.1 relcomp:2>5.6.1',
    '4eme_ch20': 'pardix:0>6.12.1 pardix:2>6.12.1 volumesimple:0>5.8.1',
    '4eme_ch21': 'carres:0>4.3.1 cercle:0>6.5.2 volumesimple:0>5.8.1',
    // 3e (les deux chapitres sur Thalès s'appellent 4eme_ch8 et 4eme_ch14)
    '3eme_ch24': 'diviseurs:01>5.5.1 fracegal:1>4.7.1 relmul:01>4.4.1',
    '4eme_ch8': 'fracegal:1>3.24.1 croix:0>4.2.1 croix:1>4.2.1',
    '3eme_ch25': 'reladd:01>4.4.1 relmul:01>4.4.1 carres:0>4.3.1',
    '3eme_ch7': 'divdec:1>6.12.1 fracegal:1>3.24.1 proportion:2>4.2.1',
    '3eme_ch11': 'relmul:1>4.4.1 reduire:0>3.25.1 developper:0>3.25.1',
    '3eme_ch16': 'decimaux:1>6.14.1 tableaux:01>6.9.1 divdec:0>6.12.1',
    '3eme_ch26': 'reperage:1>4.19.1 reperage:2>4.19.1 substituer:01>3.25.1',
    '3eme_ch27': 'substituer:01>3.25.1 imagelire:02>3.26.2 equation:2>3.11.1',
    '4eme_ch14': 'fracegal:0>3.24.1 croix:0>4.2.1 thales:2>4.8.1',
    '3eme_ch2': 'pardix:0>6.12.1 relmul:2>4.4.1 puissances:1>4.18.1',
    '3eme_ch3': 'tables:2 euclide:0>5.5.1 diviseurs:0>5.5.1',
    '3eme_ch5': 'carres:2>4.3.1 pythagore:2>4.3.1 croix:0>4.2.1',
    '3eme_ch6': 'relmul:0>4.4.1 reduire:1>3.25.1 developper:01>3.25.1',
    '3eme_ch8': 'mediatrice:1>6.13.1 mediatrice:0>6.13.1 parallelo:0>5.16.1',
    '3eme_ch9': 'substituer:01>3.25.1 imagelire:1>3.26.2 equation:2>3.11.1',
    '3eme_ch10': 'angles:0>6.10.1 pythagore:2>4.3.1 croix:0>4.2.1',
    '3eme_ch12': 'symcentrale:0>3.8.2 symcentrale:1>3.8.2 thales:2>4.8.1',
    '3eme_ch13': 'relcomp:0>5.6.1 abscisse:1>6.14.1 relcomp:2>5.6.1',
    '3eme_ch14': 'pardix:0>6.12.1 pardix:2>6.12.1 volumesimple:0>4.21.1',
    '3eme_ch15': 'fracegal:0>3.24.1 fracaddsimple:2>3.24.1 fracmul:1>3.24.1',
    '3eme_ch17': 'carres:0>4.3.1 cercle:0>6.5.2 volumesimple:0>4.21.1',
    '3eme_ch18': 'angles:0>6.10.1 fracegal:1>3.24.1 croix:0>4.2.1'
  };

  var chap = (decodeURIComponent(location.pathname).match(/([3-6]eme_ch\d+)_exercice\d+(\.html)?$/) || [])[1];
  if (!CHAPITRES[chap]) return;
  var base = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
  var HORS = 'mel-save-ui mel-tr-ajout ';   // sauvegarde.js : ni enregistré, ni compté dans l'adresse des autres éléments

  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }

  /* ── Le bouton ── */
  var bouton = el('button', HORS + 'ech-b'), panneau = null, charge = null, vues = {};
  bouton.type = 'button';
  function dit(ouvert) { bouton.textContent = ouvert ? 'Fermer l\'échauffement' : 'S\'échauffer : 3 questions'; bouton.setAttribute('aria-expanded', ouvert); }
  dit(false);

  function rgb(c) { var m = String(c).match(/[\d.]+/g); return m && (m.length < 4 || +m[3] > .9) ? m.slice(0, 3).map(Number) : null; }
  function lum(c) { var v = c.map(function (x) { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }
  function contraste(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }

  /* Les couleurs viennent de la fiche : celles de ses cartes, et celle de son titre si elle se lit bien. */
  function couleurs(sobre) {
    var carte = !sobre && document.querySelector('.progress-wrapper,.pw,.progress-wrap,.exercise,.ex,.container>.section,.carte'), s = carte && getComputedStyle(carte);
    var f = s && rgb(s.backgroundColor) || [255, 255, 255], e = lum(f) > .4 ? [28, 43, 69] : [236, 239, 247];
    var t = s && rgb(s.color); if (t && contraste(t, f) > 9) e = t;
    var h1 = document.querySelector('h1'), a = h1 && rgb(getComputedStyle(h1).color);
    if (!a || contraste(a, f) < 4.6) a = e;
    return { '--f': 'rgb(' + f + ')', '--e': 'rgb(' + e + ')', '--a': 'rgb(' + a + ')', '--r': Math.min(18, Math.max(8, s && parseFloat(s.borderTopLeftRadius) || 10)) + 'px',
      '--t': h1 ? getComputedStyle(h1).fontFamily : 'inherit', '--bon': lum(f) > .4 ? '#14663c' : '#8fe3b4', '--non': lum(f) > .4 ? '#a3301c' : '#ffb4a3' };
  }
  function teinter(e, c) { for (var k in c) e.style.setProperty(k, c[k]); }

  document.head.insertAdjacentHTML('beforeend', '<style>' +
    '#mel-ech-b{display:flex;margin-block:0 1.1rem;position:relative;z-index:2}' +
    '.ech-place .ech-b{margin:0;min-height:46px;padding:.5rem 1.1rem;border:1.5px solid color-mix(in srgb,var(--e) 45%,var(--f));border-radius:10px;background:var(--f);color:var(--e);font:inherit;font-size:1rem;font-weight:700;line-height:1.3;letter-spacing:normal;text-transform:none;cursor:pointer}' +
    '.ech-place .ech-b:hover{border-color:var(--e)}.ech-b:focus-visible{outline:3px solid #f59e0b;outline-offset:3px}' +
    '@media print{#mel-ech-b,.ech-b{display:none!important}}</style>');

  /* Où : dans la rangée de boutons des fiches à thème, sinon avant le rappel plié, sinon sous l'en-tête. */
  var apres, sobre = false;
  (function () {
    var z = document.querySelector('.outils-fiche'), r = document.querySelector('.b-rappel'), c, h;
    if (z) { z.appendChild(bouton); apres = z; sobre = true; return; }
    apres = el('div', HORS + 'ech-place'); apres.id = 'mel-ech-b'; apres.appendChild(bouton);
    if (r) { sobre = true; r.before(apres); }
    else {
      c = document.querySelector('main.page,.container,main'); if (!c) { apres = null; return; }
      h = c.querySelector(':scope > header');
      if (h) h.after(apres); else c.prepend(apres);
    }
    teinter(apres, couleurs(sobre));
    h = r && r.getBoundingClientRect().left - apres.getBoundingClientRect().left;          // aligné sur le rappel, même dans une feuille à marge
    if (h > 4) { apres.style.marginLeft = h + 'px'; apres.style.marginRight = '1.2rem'; apres.style.marginTop = '.9rem'; }
  })();
  if (!apres) return;

  /* ── Chargement, au premier clic ── */
  // Son propre hasard : les questions changent à chaque fois, et celui de la page (rendu reproductible par sauvegarde.js) ne bouge pas.
  var Hasard = Object.create(Math);
  Hasard.random = function () { return window.crypto && crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296 : Math.random(); };
  function ajoute(nom, src) {
    return new Promise(function (ok, non) {
      var e = el(nom); if (nom === 'link') { e.rel = 'stylesheet'; e.href = base + src; } else e.src = base + src;
      e.onload = ok; e.onerror = function () { e.remove(); non(); }; document.head.appendChild(e);
    });
  }
  function lis(src, monde) {
    return fetch(base + src).then(function (r) { return r.ok ? r.text() : Promise.reject(); }).then(function (code) { new Function('window', 'Math', code)(monde, Hasard); });
  }
  function charger() {
    var monde = {}, L = [lis('notions.js', monde), lis('echauffement-exemples.js', monde), ajoute('link', 'echauffement.css')];
    if (!window.katex) L.push(ajoute('link', 'katex/katex.min.css'), ajoute('script', 'katex/katex.min.js'));
    return Promise.all(L).then(function () { return monde; });
  }

  bouton.addEventListener('click', function () {
    if (panneau && !panneau.hidden) return fermer();
    if (!charge) charge = charger();
    bouton.disabled = true;
    charge.then(ouvrir, function () {
      charge = null; bouton.textContent = 'Pas de connexion : réessaie dans un instant';
    }).then(function () { bouton.disabled = false; });
  });
  function fermer() { panneau.hidden = true; dit(false); }

  /* ── Les questions ── */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function texte(s) {               // les formules entre $…$, et pas de « ? » seul en début de ligne
    return String(s).split('$').map(function (x, i) {
      return i % 2 ? window.katex.renderToString(x, { throwOnError: false }) : x.replace(/ ([?!:;»€%])/g, '\u00a0$1').replace(/(^|[ :(])-(?=\d)/g, '$1−').replace(/« /g, '«\u00a0').replace(/(\d) (?=(?:cm|m|km|g|kg|h|min|°C|parts?|centièmes|dixièmes|millièmes|unités?)(?![a-zé]))/g, '$1\u00a0');
    }).join('').replace(/(<\/span>) (?=(?:cm|m|km|g|°C)(?![a-zé]))/g, '$1\u00a0').replace(/<\/span>([.,?)])/g, '</span>\u2060$1');
  }
  function nombre(s) {              // « $-3{,}5$ cm » → { v: -3.5, u: 'cm' } ; null si ce n'est pas un nombre
    var m = /^\$(-?)([\d\\,{}]+)(°?)\$(?: ([^$]+))?$/.exec(s); if (!m) return null;
    var v = +m[2].replace(/\{,\}/g, '.').replace(/\\,/g, ''); return isNaN(v) ? null : { v: m[1] ? -v : v, u: m[3] || m[4] || '' };
  }
  function tape(s) {                // ce que l'élève a écrit ; NaN si ce n'est pas un nombre
    s = s.replace(/[\s\u00a0\u202f]/g, '').replace(/[−–—]/g, '-').replace(',', '.').replace(/(?:€|%|°C?|cm|km|kg|m|g)$/i, '');
    return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN;
  }

  function ouvrir(monde) {
    var N = monde.MelNotions, X = monde.MelEchauffement, n = 0, rates = 0, repris = 0;
    var plan = CHAPITRES[chap].split(' ').map(function (c) {
      var t = c.split('|'), m = /^(\w+):(\d+)(?:>(\d)\.(\d+)\.(\d+))?$/.exec(t[Math.floor(Hasard.random() * t.length)]);
      return { id: m[1], f: +m[2][Math.floor(Hasard.random() * m[2].length)], lecon: m[3] && m[3] + 'eme_ch' + m[4] + '_lecon' + m[5] + '.html' };
    });

    function cle(q) { return q.q + '|' + q.choix.map(function (c) { return c.t; }).sort().join('|') + '|' + q.fig; }
    function bonne(q) { return q.choix.filter(function (c) { return c.bon; })[0].t; }
    function tirer(p, deja) {       // une question, différente de celles déjà vues et de l'exemple écrit
      var g = X.PLUS[p.id], k = p.id + ':' + p.f, q, t;
      if (X.EX[k]) deja = deja.concat(X.EX[k][0]);
      for (t = 0; t < 80; t++) {
        if (g) {
          var r = g[p.f](), vus = {}; vus[r[1]] = 1;
          q = { q: r[0], choix: [{ t: r[1], bon: true }].concat(r[2].filter(function (d) { return !vus[d[0]] && (vus[d[0]] = 1); }).map(function (d) { return { t: d[0], pourquoi: d[1] }; })), ex: r[3], fig: '', libre: true };
        } else {
          q = N.question(p.id, { forme: p.f }); q.libre = N.liste[p.id].formes[p.f].libre || q.fig;
        }
        if (X.SAUF[k] && X.SAUF[k].test(q.q)) continue;
        if (!deja.some(function (d) { return typeof d === 'string' ? d === q.q : cle(d) === cle(q) || q.fig && bonne(d) === bonne(q); })) break;
      }
      return q;
    }

    if (!panneau) {
      panneau = el('section', HORS + 'ech'); panneau.id = 'mel-ech'; panneau.setAttribute('aria-label', 'Échauffement');
      teinter(panneau, couleurs(sobre));
      var s = getComputedStyle(document.body).fontFamily; panneau.style.fontFamily = s;
      apres.after(panneau);
      if (apres.id) { s = getComputedStyle(apres); panneau.style.marginLeft = s.marginLeft; panneau.style.marginRight = s.marginRight; }   // même retrait que le bouton
    }
    panneau.hidden = false; dit(true);

    function entete(ou) { return '<div class="ech-haut"><p class="ech-titre">Échauffement</p><p class="ech-ou">' + ou + '</p></div>'; }
    function bout(t, c, f) { var b = el('button', c, t); b.type = 'button'; b.addEventListener('click', f); return b; }
    function suite(L) {
      var d = el('div', 'ech-suite'); L.forEach(function (b) { d.appendChild(b); }); panneau.querySelector('.ech-ici').appendChild(d);
      L[0].focus({ preventScroll: true }); d.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    }
    function figure(q) { return q.fig ? '<div class="ech-fig">' + q.fig + '</div>' : ''; }

    /* L'exemple résolu : celui de la leçon, ou une autre question de la banque avec sa réponse */
    function exemple(p, q) {
      var e = X.EX[p.id + ':' + p.f], a;
      if (e) return { deja: e[0], h: '<p class="ech-eq">' + texte(e[0]) + '</p>' + e[1].map(function (l) { return '<p>' + texte(l) + '</p>'; }).join('') };
      a = tirer(p, [q]);
      return { deja: a, h: '<p class="ech-eq">' + texte(a.q) + '</p>' + figure(a) + '<p>' + texte(a.ex) + '</p><p>Réponse : ' + texte(bonne(a)) + '</p>' };
    }

    function pose(p, q, ex) {
      var b = nombre(bonne(q)), ecrit = q.libre && b && !/la plus probable/.test(q.q), h, fini = false;
      var long = q.choix.some(function (c) { return c.t.replace(/\\[a-z]+|[${}\\ ]/gi, '').length > 15; });
      h = entete('Question ' + (n + 1) + ' sur 3') + '<p class="ech-q" tabindex="-1">' + texte(q.q) + '</p>' + figure(q);
      if (ecrit) h += '<form class="ech-rep" novalidate><label for="ech-champ">Ta réponse</label><input id="ech-champ" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="' + (q.choix.some(function (c) { return /^\$-/.test(c.t); }) ? 'text' : 'decimal') + '">' + (b.u ? '<span>' + esc(b.u) + '</span>' : '') + '<button type="submit" class="ech-ok">Valider</button></form>';
      else h += '<div class="ech-choix' + (long ? ' long' : '') + '">' + q.choix.map(function (c, i) { return '<button type="button" data-i="' + i + '">' + texte(c.t) + '</button>'; }).join('') + '</div>';
      panneau.innerHTML = h + '<div class="ech-ici" aria-live="polite"></div>' + (ex ? '<div class="ech-ex"><p class="ech-et">L\'exemple</p>' + ex.h + '</div>' : '');
      var ici = panneau.querySelector('.ech-ici'), champ = panneau.querySelector('input');
      if (!ex) ici.appendChild(bout('Je ne sais pas, montre-moi un exemple', 'ech-lien', function () { juge(null); }));

      function juge(c) {
        if (fini) return; fini = true; var c0;
        ici.innerHTML = '';
        panneau.querySelectorAll('.ech-choix button').forEach(function (x, i) { x.disabled = true; if (q.choix[i] === c) x.classList.add(c.bon ? 'est-juste' : 'est-faux'); });
        if (champ) { champ.disabled = true; panneau.querySelector('.ech-rep button').hidden = true; c0 = panneau.querySelector('.ech-aide'); if (c0) c0.remove(); }
        if (c && c.bon) {
          ici.appendChild(el('p', 'ech-dit oui', '<b>C\'est juste.</b>'));
          return suite([bout(n < 2 ? 'Question suivante' : 'Terminer', 'ech-ok', avance)]);
        }
        if (!ex) {                  // première erreur : d'où elle vient, puis un exemple, puis une autre question
          repris++; var e = exemple(p, q);
          ici.innerHTML = '<p class="ech-dit">' + (c ? '<b>Pas encore.</b> ' + texte(c.pourquoi || 'Regarde comment on fait.') : 'Regarde comment on fait.') + '</p><div class="ech-ex"><p class="ech-et">Un exemple résolu</p>' + e.h + '</div>';
          return suite([bout('À moi de réessayer', 'ech-ok', function () { pose(p, tirer(p, [q, e.deja]), e); })]);
        }
        rates++;                    // deuxième erreur : la réponse, et la leçon
        panneau.querySelectorAll('.ech-choix button').forEach(function (x, i) { if (q.choix[i].bon) x.classList.add('est-juste'); });
        ici.innerHTML = '<p class="ech-dit">' + (c ? '<b>Pas encore.</b> ' : '') + 'La réponse est ' + texte(bonne(q)) + '.</p><p>' + texte(q.ex) + '</p><p class="ech-dit">' +
          (p.lecon ? '<a href="' + base + p.lecon + '" target="_blank" rel="noopener">Revoir la leçon de ' + p.lecon[0] + 'e sur ce point</a>' : 'Garde une table de multiplication à côté de toi pour cette fiche.') + '</p>';
        suite([bout(n < 2 ? 'Question suivante' : 'Terminer', 'ech-ok', avance)]);
      }

      panneau.onclick = function (e) { var x = e.target.closest('.ech-choix button'); if (x) juge(q.choix[+x.dataset.i]); };
      if (ecrit) panneau.querySelector('form').addEventListener('submit', function (e) {
        e.preventDefault(); if (fini) return;
        var v = tape(champ.value), c;
        if (isNaN(v)) { champ.value = champ.value.trim(); champ.focus(); if (champ.value && !panneau.querySelector('.ech-aide')) panneau.querySelector('.ech-rep').appendChild(el('span', 'ech-aide', 'Écris un nombre.')); return; }
        c = q.choix.filter(function (d) { var m = nombre(d.t); return m && Math.abs(m.v - v) < 1e-9; })[0];
        juge(c || { pourquoi: '' });
      });
      if (n || ex) { var qe = panneau.querySelector('.ech-q'); (champ && matchMedia('(pointer:fine)').matches ? champ : qe).focus({ preventScroll: true }); var y = panneau.getBoundingClientRect().top; if (y < 0 || y > innerHeight * .6) panneau.scrollIntoView({ block: 'start' }); }
      else if (champ && matchMedia('(pointer:fine)').matches) champ.focus({ preventScroll: true });
    }

    function neuve(p) {             // la première question d'un type : pas celle de l'ouverture précédente
      var k = p.id + ':' + p.f, q = tirer(p, vues[k] || []); vues[k] = [q]; return q;
    }
    function avance() {
      if (++n < 3) return pose(plan[n], neuve(plan[n]));
      panneau.innerHTML = entete('Terminé') + '<p class="ech-q">' + (rates ? 'Tu sais maintenant ce qu\'il faut revoir. La fiche t\'attend.' : repris ? 'Tu t\'es corrigé : tu as maintenant ce qu\'il faut pour la fiche.' : 'Trois sur trois : tu as ce qu\'il faut pour la fiche.') + '</p><div class="ech-ici"></div>';
      suite([bout('Commencer la fiche', 'ech-ok', function () {
        fermer();
        var x = document.querySelector('#ex1,#card-ex1,.exercise,.ex,section.carte,.container>.section,[id^=ex]');
        if (x) { x.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
        bouton.focus({ preventScroll: true });
      })]);
    }
    pose(plan[0], neuve(plan[0]));
  }
})();
