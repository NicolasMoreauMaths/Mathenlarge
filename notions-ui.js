/* notions-ui.js : morceaux d'écran communs à « Suis-je prêt ? » et « Je bloque, je remonte ».
   MelNotionsUI.poser(boîte, id, fini, suite, q)  pose une question sur la notion ; fini(vrai/faux, aide)
                                        q : une question déjà tirée par MelNotions.question (sinon elle est tirée ici)
   MelNotionsUI.liens(id, max)          les liens vers la leçon, les fiches et l'exerciseur
   MelNotionsUI.maths(boîte)            écrit les formules
   MelSerie                             le choix des questions et la mémoire de « Suis-je prêt ? » (voir plus bas) */
(function () {
  'use strict';
  var N = window.MelNotions;
  var ICO = {
    lecon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5C9.5 4.5 6.5 4 3 4v14c3.5 0 6.5.5 9 2.5 2.5-2 5.5-2.5 9-2.5V4c-3.5 0-6.5.5-9 2.5zM12 6.5V20"/></svg>',
    fiche: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6v18h12V7zM14 3v4h4M9 12h6M9 16h6"/></svg>',
    exo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20l1-4L17 5l3 3L9 19zM14 8l3 3"/></svg>'
  };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* pas de « ? » ou de guillemet seul en début de ligne */
  function fine(s) { return s.split('$').map(function (x, i) { return i % 2 ? x : x.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); }).join('$'); }
  function maths(b) {
    if (!window.renderMathInElement) { window.addEventListener('load', function () { if (window.renderMathInElement) maths(b); }, { once: true }); return; }
    try { renderMathInElement(b, { delimiters: [{ left: '$', right: '$', display: false }], throwOnError: false }); } catch (e) {}
  }
  function liens(id, max) {
    var h = '';
    N.liens(id).slice(0, max || 1).forEach(function (l) {
      var a = function (ico, e, nom) { return '<a href="' + esc(e.url) + '">' + ICO[ico] + '<span>' + nom + ' <span class="niv">' + l.niv + '</span></span></a>'; };
      /* d'abord s'exercer ; la leçon vient en dernier, pour débloquer */
      if (l.exo) h += a('exo', l.exo, 'S\'entraîner');
      l.fiches.slice(0, 2).forEach(function (f) { h += a('fiche', f, esc(f.n.replace(/^(Exercices|Feuille n°\d+)\s*[–—-]\s*/, ''))); });
      if (l.lecon) h += a('lecon', l.lecon, 'Leçon');
    });
    return h ? '<div class="ou">' + h + '</div>' : '';
  }
  function poser(b, id, fini, suite, tiree) {
    var q = tiree || N.question(id, { figures: true, toutes: true }), long = q.choix.some(function (c) { return c.t.replace(/\\[a-z]+|[${}\\]/gi, '').length > 17; });
    b.innerHTML = '<p class="q-enonce">' + fine(q.q) + '</p>' + (q.fig ? '<div class="q-fig">' + q.fig + '</div>' : '') + '<div class="q-choix' + (long ? ' long' : '') + '">' + q.choix.map(function (c, i) { return '<button type="button" data-i="' + i + '">' + c.t + '</button>'; }).join('') + '</div><button type="button" class="q-saispas">Je ne sais pas encore</button><div class="q-retour" hidden aria-live="polite"></div>';
    maths(b);
    var R = b.querySelector('.q-retour'), dit = false;
    function repond(i) {
      if (dit) return; dit = true;
      var c = i < 0 ? null : q.choix[i], ok = !!(c && c.bon);
      b.querySelectorAll('.q-choix button').forEach(function (x, k) { x.disabled = true; if (q.choix[k].bon) x.classList.add('juste'); else if (k === i) x.classList.add('faux'); });
      b.querySelector('.q-saispas').hidden = true;
      R.hidden = false; R.classList.toggle('ok', ok);
      R.innerHTML = (ok ? '<b>C\'est juste.</b> ' : c ? '<b>Pas encore.</b> ' + c.pourquoi + '<br>' : '') + q.ex;
      maths(R);
      if (suite) { var s = document.createElement('div'); s.className = 'q-suite'; s.innerHTML = '<button type="button" class="btn">' + (typeof suite === 'string' ? suite : 'Continuer') + '</button>'; b.appendChild(s); s.firstChild.addEventListener('click', function () { fini(ok, i < 0); }); s.firstChild.focus({ preventScroll: true }); s.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      else fini(ok, i < 0);
    }
    b.querySelector('.q-choix').addEventListener('click', function (e) { var x = e.target.closest('button'); if (x) repond(+x.dataset.i); });
    b.querySelector('.q-saispas').addEventListener('click', function () { repond(-1); });
  }
  window.MelNotionsUI = { poser: poser, liens: liens, maths: maths, esc: esc };
})();

/* MelSerie : quelle notion, sous quelle forme, et ce que l'appareil retient.
   Mémoire « mel-pret » : { passage: { le, revoir:[ids ratés], fait:{id:1}, n:{id:{e,t,f}}, deja:[…], num } }
     e : 'ko' ratée, 'vu' réussie une fois, 'ok' réussie deux fois de suite sous deux formes différentes
     f : nombre de fois où chaque forme a été posée ; deja : empreintes des questions posées ; num : questions posées en tout
   Ordre : les notions pas encore vues, puis les ratées (d'abord celles cochées « révisée »), puis celles à confirmer. */
(function () {
  'use strict';
  var N = window.MelNotions, CLE = 'mel-pret', NB = 10;
  function lire() { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } }
  function empreinte(q) { var s = q.q + '|' + (q.fig || ''), h = 5381, i; for (i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function passage(id) { return N.passages.filter(function (p) { return p.id === id; })[0]; }

  function etat(id) {
    var p = passage(id), r = lire()[id] || {};
    if (!r.n) {                        // ancienne mémoire : dix notions, réussies ou à revoir
      r.n = {};
      if (r.le) p.cles.forEach(function (x) { r.n[x] = { e: (r.revoir || []).indexOf(x) < 0 ? 'vu' : 'ko', t: 0, f: {} }; });
    }
    r.fait = r.fait || {}; r.deja = r.deja || []; r.num = r.num || 0;
    return r;
  }
  function garder(id, r) {
    var d = lire(); r.le = Date.now();
    r.revoir = passage(id).liste.filter(function (x) { return r.n[x] && r.n[x].e === 'ko'; });
    Object.keys(r.fait).forEach(function (x) { if (r.revoir.indexOf(x) < 0) delete r.fait[x]; });
    d[id] = r; try { localStorage.setItem(CLE, JSON.stringify(d)); } catch (e) {}
  }
  function compte(id, r) {
    var c = { ok: 0, vu: 0, ko: 0, non: 0, total: 0 };
    passage(id).liste.forEach(function (x) { c.total++; c[r.n[x] ? r.n[x].e : 'non']++; });
    return c;
  }
  function ouverte(p) { return p.cles.concat(p.liste.filter(function (x) { return p.cles.indexOf(x) < 0; })); }

  /* Une série : suivante() donne { id, q } ou null quand elle est finie ; repondre(ok) range la réponse. */
  function serie(id, seule) {
    var p = passage(id), r = etat(id), S = { nb: seule ? 1 : NB, faites: [], tout: false }, passees = {}, cours = null;
    function dom(x) { return N.liste[x].dom; }
    function choisit() {
      if (seule) return seule;
      var F = S.faites, avant = F.length ? F[F.length - 1].id : null, k = F.length, L;
      function libre(x) { return x !== avant; }
      // une notion ratée revient trois questions plus loin, sous une autre forme
      L = F.filter(function (f, i) { return !f.ok && k - i > 3 && passees[f.id] === 1; });
      if (L.length && libre(L[0].id) && F.filter(function (f) { return f.retour; }).length < 3) return L[0].id;
      L = ouverte(p).filter(function (x) { return !r.n[x]; });
      if (L.length) return L.slice(0, 4).filter(function (x) { return !avant || dom(x) !== dom(avant); })[0] || L[0];
      function vieux(a, b) { return r.n[a].t - r.n[b].t; }
      function tas(e) { return p.liste.filter(function (x) { return r.n[x].e === e && libre(x) && (passees[x] || 0) < (e === 'ko' ? 2 : 1); }).sort(vieux); }
      L = tas('ko').filter(function (x) { return !F.slice(-3).some(function (f) { return f.id === x; }); });
      if (L.length) return L.filter(function (x) { return r.fait[x]; })[0] || L[0];
      L = tas('vu'); if (L.length) return L.filter(function (x) { return !avant || dom(x) !== dom(avant); })[0] || L[0];
      L = tas('ok'); return L[0] || null;
    }
    function tire(x) {
      var m = r.n[x] || { f: {} }, L = N.liste[x].formes, der = m.d, genre = S.faites.length ? S.faites[S.faites.length - 1].genre : null, q, i;
      var bonnes = N.formes(x, p.de.replace(/^([3-6])e$/, '$1eme'));
      var o = L.map(function (f, k) { return { k: k, c: (m.f[k] || 0) * 10 + (f.genre === genre ? 3 : 0) + (k === der ? 1000 : 0) + Math.random() }; }).filter(function (y) { return bonnes.indexOf(y.k) >= 0; }).sort(function (a, b) { return a.c - b.c; });
      for (i = 0; i < 60; i++) { q = N.question(x, { forme: o[i < 40 ? 0 : (i - 40) % Math.max(1, Math.min(3, o.length - 1))].k }); if (q && r.deja.indexOf(empreinte(q)) < 0) return q; }
      return q || N.question(x, { figures: true, toutes: true });
    }
    S.suivante = function () {
      if (S.faites.length >= S.nb) return null;
      var c = compte(id, r); if (!seule && S.faites.length && c.ok === c.total && !S.depuisOk) { S.tout = true; return null; }
      var x = choisit(); if (!x) return null;
      cours = { id: x, q: tire(x), retour: !!passees[x] }; return cours;
    };
    S.repondre = function (ok) {
      var x = cours.id, m = r.n[x] || (r.n[x] = { e: 'non', t: 0, f: {} });
      r.num++; m.f[cours.q.forme] = (m.f[cours.q.forme] || 0) + 1; m.d = cours.q.forme; m.t = r.num;
      m.e = !ok ? 'ko' : m.e === 'vu' || m.e === 'ok' ? 'ok' : 'vu';
      r.deja.push(empreinte(cours.q)); if (r.deja.length > 500) r.deja.shift();
      passees[x] = (passees[x] || 0) + 1; delete r.fait[x];
      S.faites.push({ id: x, ok: ok, genre: cours.q.genre, retour: cours.retour }); garder(id, r);
    };
    var c0 = compte(id, r); S.depuisOk = c0.ok === c0.total;      // tout était déjà solide : on revérifie quand même
    return S;
  }
  window.MelSerie = { serie: serie, etat: etat, garder: garder, compte: compte, passage: passage, NB: NB };
})();
