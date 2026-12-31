/* Quiz en direct : la réponse sur le téléphone. Des boutons et des cases, jamais de clavier ni de texte libre.
   QuizSaisie(zone, question, valide) : valide(réponse) est appelé une seule fois, avec une suite de chiffres et de signes. */
(function () {
  'use strict';
  var C = window.QuizCommun, MAX = 8;
  window.QuizSaisie = function (Z, p, valide) {
    var fini = false, clavier = function () {};
    function finir(x) { if (fini) return; fini = true; document.removeEventListener('keydown', clavier); C.Sons.joue('reponse'); valide(x); }
    var bouton = '<button type="button" class="pan vert valide" disabled>' + C.ico('check-fat') + '<span>Valider</span></button>';
    function pret(v) { C.$('.valide', Z).disabled = !v; }
    var nu = function (t) { return t.replace(/<[^>]*>/g, '').replace(/\\[a-z]+/g, '').replace(/[{}$]/g, ''); };

    function qcm() {
      var choix = -1, court = p.c.every(function (t) { return nu(t).length < 15 && !/<svg|<img/.test(t); });
      Z.innerHTML = '<div class="s-choix ' + (court ? 'court' : '') + ' n' + p.c.length + '">' + p.c.map(function (t, i) { return '<button type="button" class="pan p' + 'abcde'[i] + '" data-i="' + i + '" aria-pressed="false"><b class="let">' + C.LETTRES[i] + '</b><span>' + C.icones(t) + '</span></button>'; }).join('') + '</div>' + bouton; C.maths(Z);
      // une proposition trop large est réduite plutôt que coupée
      // des formules hautes sur plusieurs lignes : une seule colonne, plus lisible
      if (court && C.$$('.s-choix .pan>span', Z).some(function (s) { return s.offsetHeight > 88 && !s.querySelector('svg:not(.ico):not(.katex svg),img'); })) C.$('.s-choix', Z).classList.remove('court');
      C.$$('.s-choix .pan>span', Z).forEach(function (s) { var t = 1; while (t > .6 && s.scrollWidth > s.clientWidth + 1) { t -= .06; s.style.fontSize = t + 'em'; } });
      var prend = function (i) { choix = i; C.Sons.joue('clic', .5); C.$$('[data-i]', Z).forEach(function (b) { b.setAttribute('aria-pressed', Number(b.dataset.i) === i); }); C.$('.s-choix', Z).classList.add('choisi'); pret(true); };
      Z.onclick = function (e) { var b = e.target.closest('button'); if (!b || fini) return; if (b.dataset.i) prend(Number(b.dataset.i)); else if (choix >= 0) finir(String(choix)); };
      clavier = function (e) { var i = 'abcde'.indexOf(e.key.toLowerCase()); if (i < 0) i = '12345'.indexOf(e.key); if (i >= 0 && i < p.c.length) prend(i); else if (e.key === 'Enter' && choix >= 0 && !document.activeElement.closest('button')) finir(String(choix)); };
    }

    function coche() {
      var pris = {};
      Z.innerHTML = '<p class="s-aide">Touche ' + p.quoi + '.</p><div class="s-coche" style="--col:' + p.col + '">' + p.v.map(function (v, i) { return '<button type="button" class="pan clair" data-i="' + i + '" aria-pressed="false"><span>$' + String(v).replace(',', '{,}') + '$</span></button>'; }).join('') + '</div>' + bouton; C.maths(Z);
      Z.onclick = function (e) {
        var b = e.target.closest('button'); if (!b || fini) return;
        if (b.dataset.i) { var i = b.dataset.i; pris[i] = !pris[i]; b.setAttribute('aria-pressed', pris[i]); C.Sons.joue('clic', .5); pret(p.v.some(function (_, k) { return pris[k]; })); }
        else finir(p.v.map(function (_, k) { return k; }).filter(function (k) { return pris[k]; }).join(':'));
      };
    }

    function pave() {
      var n = p.k === 'fr' ? 2 : p.k === 'cases' ? p.n : 1, moins = p.k === 'cases' ? p.m : true, virg = p.k === 'cases' ? p.v : p.k === 'nb', neg = false, sel = 0, val = [];
      for (var i = 0; i < n; i++) val.push('');
      var ca = function (i) { return '<button type="button" class="case" data-c="' + i + '" aria-label="case ' + (Number(i) + 1) + '"></button>'; };
      var forme = p.k === 'nb' ? (p.av ? '<span>' + p.av + '</span>' : '') + ca(0) + (p.u ? '<span>' + p.u + '</span>' : '') : p.k === 'fr' ? '<span class="signe"></span><span class="frac-s">' + ca(0) + '<i></i>' + ca(1) + '</span>' : p.h.replace(/\[\[(\d)\]\]/g, function (_, i) { return ca(i); });
      var t = function (x, c, l) { return '<button type="button" class="pan clair t" data-t="' + x + '"' + (l ? ' aria-label="' + l + '"' : '') + '>' + (c || x) + '</button>'; }, vide = '<span></span>';
      Z.innerHTML = '<div class="s-forme">' + forme + '</div><div class="pave">' + t(1) + t(2) + t(3) + t('ret', C.ico('backspace'), 'effacer') + t(4) + t(5) + t(6) + (moins ? t('moins', '<span class="gs">−</span>', 'signe moins') : vide) + t(7) + t(8) + t(9) + (n > 1 ? t('suiv', C.ico('arrow-right'), 'case suivante') : vide) + vide + t(0) + (virg ? t('virg', '<span class="gs">,</span>', 'virgule') : vide) + vide + '</div>' + bouton; C.maths(Z);
      var montre = function () {
        C.$$('.case', Z).forEach(function (b) { var i = Number(b.dataset.c); b.textContent = val[i].replace('-', '−'); b.classList.toggle('ici', i === sel && n > 1); });
        var s = C.$('.signe', Z); if (s) s.textContent = neg ? '−' : '';
        pret(val.every(function (v) { return /^-?\d+(,\d+)?$/.test(v); }) && !(p.k === 'fr' && Number(val[1]) === 0));
      };
      var touche = function (x) {
        if (fini) return; var v = val[sel], a = v.replace('-', '');
        if (/^\d$/.test(x)) { if (a.replace(',', '').length < MAX) val[sel] = (a === '0' ? v.replace('0', '') : v) + x; }
        else if (x === 'ret') { if (v) val[sel] = v.slice(0, -1); else if (sel) sel--; else neg = false; }
        else if (x === 'virg') { if (a && a.indexOf(',') < 0) val[sel] = v + ','; else if (!a) val[sel] = v + '0,'; }
        else if (x === 'moins') { if (p.k === 'fr') neg = !neg; else val[sel] = v[0] === '-' ? a : '-' + v; }
        else if (x === 'suiv') sel = (sel + 1) % n;
        C.Sons.joue('clic', .4); montre();
      };
      var envoie = function () { finir(p.k === 'fr' ? (neg ? '-' : '') + val.join('/') : val.join(';')); };
      Z.onclick = function (e) { var b = e.target.closest('button'); if (!b || fini) return; if (b.dataset.c) { sel = Number(b.dataset.c); montre(); } else if (b.dataset.t) touche(b.dataset.t); else envoie(); };
      clavier = function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key;
        if (/^\d$/.test(k)) touche(k); else if (k === 'Backspace') touche('ret'); else if ((k === ',' || k === '.') && virg) touche('virg'); else if (k === '-' && moins) touche('moins');
        else if ((k === 'Tab' && n > 1) || (k === '/' && p.k === 'fr')) { e.preventDefault(); touche('suiv'); } else if (k === 'Enter' && !C.$('.valide', Z).disabled) { e.preventDefault(); envoie(); }
      };
      montre();
    }

    if (p.k === 'qcm') qcm(); else if (p.k === 'coche') coche(); else pave();
    document.addEventListener('keydown', clavier);
    return { fermer: function () { fini = true; document.removeEventListener('keydown', clavier); } };
  };
})();
