/* Quiz en direct : d'où viennent les questions (Starters, chapitres, séries gardées, questions écrites à la main). */
(function () {
  'use strict';
  var N = window.MelNotions, CLE = 'mel-quiz-series', memo = {};
  var NIVEAUX = [['6e', '6e', '6eme'], ['5e', '5e', '5eme'], ['4e', '4e', '4eme'], ['3e', '3e', '3eme'], ['2nde', '2nde', '2nde'], ['1ere', '1ère', '1erestc'], ['1erespe', '1ère spé', '1erespe']];
  /** Les 32 Starters d'un niveau, tels que dans les pages <niveau>lestarterfinal.html. */
  function starters(niv) { return memo[niv] || (memo[niv] = fetch('quiz-direct/starters/' + niv + '.json').then(function (r) { if (!r.ok) throw new Error('hors-ligne'); return r.json(); }).catch(function (e) { delete memo[niv]; throw e; })); }
  /** Un script Scratch écrit dans l'énoncé devient la figure de la question. */
  function aPart(q) { var i = q.f ? -1 : q.e.search(/<div class="(fig|scratch-wrap)"/); if (i > 0) { q.f = q.e.slice(i).replace(/min-width:\s*\d+px/, ''); q.e = q.e.slice(0, i); } return q; }
  async function starter(niv, n) { var s = (await starters(niv)).find(function (x) { return x.n === n; }), nom = NIVEAUX.find(function (x) { return x[0] === niv; })[1]; return { titre: 'Starter ' + n + ' · ' + nom, q: s.q.map(function (q) { return aPart(Object.assign({ css: niv }, q)); }) }; }
  function notion(id, deja) {
    for (var t = 0; t < 14; t++) {
      var q = N.question(id, { figures: true, toutes: true }); if (!q) return null; if (t < 13 && deja && deja.some(function (d) { return d.e === q.q && (d.f || '') === (q.fig || ''); })) continue;
      var c = q.choix; if (c.length > 4) c = c.filter(function (x) { return x.bon; }).concat(c.filter(function (x) { return !x.bon; }).slice(0, 3));
      return { no: id, t: N.liste[id].nom, e: q.q, f: q.fig || undefined, a: q.ex || '', r: { k: 'qcm', c: c.map(function (x) { return x.bon ? { t: x.t, ok: 1 } : { t: x.t, w: x.pourquoi || '' }; }) } };
    }
  }
  /** Les chapitres qui ont des notions, dans l'ordre du site. */
  function chapitres(niv) {
    var p = NIVEAUX.find(function (x) { return x[0] === niv; })[2] + ':', d = {}; Object.keys(N.liste).forEach(function (id) { N.liste[id].ou.forEach(function (o) { if (o[0].indexOf(p) === 0) { var k = o[0].slice(p.length); (d[k] = d[k] || []).push(id); } }); });
    var ordre = Object.keys(window.dataChapitres || {}); return Object.keys(d).sort(function (a, b) { return ordre.indexOf(p + a) - ordre.indexOf(p + b); }).map(function (k) { return { nom: k.trim(), ids: d[k] }; });
  }
  function chapitre(niv, k) {
    var c = chapitres(niv)[k], l = [], n = c.ids.length > 1 ? 8 : 5; for (var i = 0; i < n; i++) { var q = notion(c.ids[i % c.ids.length], l); if (q) l.push(q); }
    l.sort(function (a, b) { return c.ids.indexOf(a.no) - c.ids.indexOf(b.no); }); return { titre: c.nom + ' · ' + NIVEAUX.find(function (x) { return x[0] === niv; })[1], q: l };
  }
  function lire() { try { return JSON.parse(localStorage.getItem(CLE)) || []; } catch (e) { return []; } }
  /** Les séries préparées pour les cartes en papier sont reprises, une fois. */
  function reprendreCartes() {
    if (localStorage.getItem(CLE)) return; var v; try { v = JSON.parse(localStorage.getItem('mel-cartes-series')); } catch (e) {} v = v && v.rangees; if (!Array.isArray(v) || !v.length) return;
    var l = v.map(function (s) { return { titre: s.nom || 'Ma série', q: (s.q || []).map(function (q) { return { e: q.q, a: q.ex || '', r: { k: 'qcm', c: (q.choix || []).map(function (c) { return c.bon ? { t: c.t, ok: 1 } : { t: c.t, w: c.pourquoi || '' }; }) } }; }) }; }).filter(function (s) { return s.q.length; }); if (l.length) garder(l);
  }
  function garder(l) { try { localStorage.setItem(CLE, JSON.stringify(l)); return true; } catch (e) { return false; } }
  /** Prête à jouer : les choix sont mélangés, sauf quand leur ordre a un sens. */
  function preparer(s) { return s.q.map(function (q) { q = JSON.parse(JSON.stringify(q)); if (q.r.k === 'qcm' && !q.r.fixe) for (var c = q.r.c, i = c.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = c[i]; c[i] = c[j]; c[j] = t; } return q; }); }
  window.QuizSeries = { NIVEAUX: NIVEAUX, starters: starters, starter: starter, chapitres: chapitres, chapitre: chapitre, notion: notion, lire: lire, garder: garder, reprendreCartes: reprendreCartes, preparer: preparer };
})();
