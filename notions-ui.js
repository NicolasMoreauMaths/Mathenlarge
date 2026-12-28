/* notions-ui.js : morceaux d'écran communs à « Suis-je prêt ? » et « Je bloque, je remonte ».
   MelNotionsUI.poser(boîte, id, fini)  pose une question sur la notion ; fini(vrai/faux, aide)
   MelNotionsUI.liens(id, max)          les liens vers la leçon, les fiches et l'exerciseur
   MelNotionsUI.maths(boîte)            écrit les formules */
(function () {
  'use strict';
  var N = window.MelNotions;
  var ICO = {
    lecon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5C9.5 4.5 6.5 4 3 4v14c3.5 0 6.5.5 9 2.5 2.5-2 5.5-2.5 9-2.5V4c-3.5 0-6.5.5-9 2.5zM12 6.5V20"/></svg>',
    fiche: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6v18h12V7zM14 3v4h4M9 12h6M9 16h6"/></svg>',
    exo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20l1-4L17 5l3 3L9 19zM14 8l3 3"/></svg>'
  };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function maths(b) {
    if (!window.renderMathInElement) { window.addEventListener('load', function () { if (window.renderMathInElement) maths(b); }, { once: true }); return; }
    try { renderMathInElement(b, { delimiters: [{ left: '$', right: '$', display: false }], throwOnError: false }); } catch (e) {}
  }
  function liens(id, max) {
    var h = '';
    N.liens(id).slice(0, max || 1).forEach(function (l) {
      var a = function (ico, e, nom) { return '<a href="' + esc(e.url) + '">' + ICO[ico] + '<span>' + nom + ' <span class="niv">' + l.niv + '</span></span></a>'; };
      if (l.lecon) h += a('lecon', l.lecon, 'Leçon');
      l.fiches.slice(0, 2).forEach(function (f) { h += a('fiche', f, esc(f.n.replace(/^(Exercices|Feuille n°\d+)\s*[–—-]\s*/, ''))); });
      if (l.exo) h += a('exo', l.exo, 'S\'entraîner');
    });
    return h ? '<div class="ou">' + h + '</div>' : '';
  }
  function poser(b, id, fini, suite) {
    var q = N.question(id), long = q.choix.some(function (c) { return c.t.replace(/\\[a-z]+|[${}\\]/gi, '').length > 17; });
    b.innerHTML = '<p class="q-enonce">' + q.q + '</p><div class="q-choix' + (long ? ' long' : '') + '">' + q.choix.map(function (c, i) { return '<button type="button" data-i="' + i + '">' + c.t + '</button>'; }).join('') + '</div><button type="button" class="q-saispas">Je ne sais pas encore</button><div class="q-retour" hidden aria-live="polite"></div>';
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
