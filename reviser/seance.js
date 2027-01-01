/* ═══════════════════════════════════════════════════════════════
   reviser/seance.js — Mathenlarge, « Dix minutes » (dix-minutes.html)
   Réviser un chapitre en cherchant, jamais en relisant :
     1. cinq questions : celles de notions.js (nombres toujours nouveaux), complétées par les cartes du chapitre ;
     2. deux exemples à faire sur une feuille (reviser/exemples/), corrigés étape par étape ;
     3. les questions ratées reviennent sous une autre forme ;
     4. le bilan. La leçon n'est proposée qu'ici, et seulement pour ce qui a été raté.
   Adresses : #6eme:Chapitre (la séance), rien (choix du chapitre).
   Mémoire, sur cet appareil : mel-seances { "4eme:Chapitre": { le, du, pas, n:{notion:{ok,t,f}}, ex:{"leçon|i":{ok,t}}, pv:{clé:jour} } }
     du : jour où refaire la séance (demain s'il reste une erreur, sinon 3, 7 puis 21 jours) ; pv : « pas encore vu en classe »
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var S = window.MelSuivi, F = window.MelFiche, N = window.MelNotions, UI = window.MelNotionsUI, P = window.Paquets, Z = document.getElementById('ecran');
  var ESPACE = [3, 7, 21], OUI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5L19 7"/></svg>', NON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v10M12 20v.01"/></svg>';
  var e = UI.esc;
  function ecrire(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (x) {} }
  function formules(z) {
    z.querySelectorAll('.mf[data-tex]').forEach(function (m) { if (!m.firstChild) try { window.katex.render(m.getAttribute('data-tex'), m, { throwOnError: false, strict: false }); } catch (x) { m.textContent = m.getAttribute('data-tex'); } });
  }
  // En 5e, on écrit 2 × 2 × 3 : les exposants arrivent en 4e
  function sansExposant(q) {
    function t(s) { return s.replace(/\b(\d+)\^\{?([2-9])\}?/g, function (m, a, n) { return new Array(+n + 1).join(a + ' \\times ').slice(0, -8); }); }
    if (/facteurs premiers/.test(q.q)) { q.choix.forEach(function (c) { c.t = t(c.t); if (c.pourquoi) c.pourquoi = t(c.pourquoi); }); q.ex = t(q.ex); }
  }
  function classe(n) { return window.niveaux[n].label.split(/\s+[—–]\s+/)[0]; }

  /* ═════ Choisir un chapitre ═════ */
  function choisir(c) {
    if (!c) try { c = localStorage.getItem('mel-fiches-niveau') || sessionStorage.getItem('mathenlarge_classe'); } catch (x) {}
    var M = S.lire('mel-seances', {}), niv = Object.keys(window.niveaux).filter(function (n) { return F.chapitres(n).length; });
    var su = niv.indexOf(c) >= 0;
    Z.innerHTML = '<a class="menu-lien" href="reviser.html">← Réviser</a><h1>' + (su ? 'Quel chapitre veux-tu réviser ?' : 'Tu es en quelle classe ?') + '</h1>' + (su ? '<button type="button" class="menu-lien changer">Classe de ' + e(classe(c)) + ', changer</button>' : '') +
      '<div class="classes" role="group" aria-label="Ta classe"' + (su ? ' hidden' : '') + '>' + niv.map(function (n) { return '<button type="button" data-n="' + n + '" aria-pressed="' + (n === c) + '">' + e(classe(n)) + '</button>'; }).join('') + '</div>' +
      (!su ? '' : '<div class="themes">' + F.themes(c).map(function (t) {
        return '<section class="carte-etape"><h2>' + t.nom + '</h2><ul>' + t.chaps.map(function (x) { var k = c + ':' + x.nom, m = M[k]; return '<li><a href="#' + encodeURIComponent(k) + '">' + e(x.nom) + (m && m.le ? '<small>Fait ' + S.enClair(m.le) + '</small>' : '') + '</a></li>'; }).join('') + '</ul></section>';
      }).join('') + '</div>');
    var ch = Z.querySelector('.changer'); if (ch) ch.onclick = function () { ch.hidden = true; Z.querySelector('.classes').hidden = false; };
    Z.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { try { localStorage.setItem('mel-fiches-niveau', b.dataset.n); sessionStorage.setItem('mathenlarge_classe', b.dataset.n); } catch (x) {} choisir(b.dataset.n); }; });
  }

  /* ═════ La séance ═════ */
  function seance(cle) {
    var i0 = cle.indexOf(':'), niv = cle.slice(0, i0), chap = cle.slice(i0 + 1), D = window.dataChapitres[cle], auj = S.jour(0);
    var lecons = ((F.chapitres(niv).filter(function (x) { return x.nom === chap; })[0]) || { lecons: [] }).lecons;
    var tout = S.lire('mel-seances', {}), M = tout[cle] || {}; M.n = M.n || {}; M.ex = M.ex || {}; M.pv = M.pv || {};
    function garder() { var t = S.lire('mel-seances', {}); t[cle] = M; ecrire('mel-seances', t); }
    function vu(k) { return !(M.pv[k] && S.ecart(M.pv[k]) > -14); }       // « pas encore vu » : on n'en reparle pas avant deux semaines
    // d'abord ce qui a été raté, puis ce qui n'a jamais été fait, puis le plus ancien
    function rang(m) { return !m ? 1 : m.ok ? 2 : 0; }
    function trier(l, mem) { return l.map(function (x) { return { x: x, r: rang(mem(x)), t: (mem(x) || {}).t || 0, h: Math.random() }; }).sort(function (a, b) { return a.r - b.r || a.t - b.t || a.h - b.h; }).map(function (y) { return y.x; }); }

    var notions = Object.keys(N.liste).filter(function (id) { return N.liste[id].ou.some(function (o) { return o[0] === cle; }) && N.formes(id, cle).length; }), cartes = [], exemples = [];
    Z.innerHTML = '<div class="attente">Je prépare tes questions…</div>';
    Promise.all([P.charge(niv).catch(function () {}), Promise.all(lecons.map(function (l) { return F.lire(l.url).then(function (x) { x.forEach(function (y, i) { y.k = l.url + '|' + i; y.url = l.url; }); return x; }, function () { return []; }); }))]).then(function (r) {
      try { cartes = (P.liste(niv).filter(function (p) { return p.nom === chap; })[0] || { cartes: [] }).cartes.filter(function (c) { return !c.perso; }); } catch (x) {}
      r[1].forEach(function (l) { exemples = exemples.concat(l); });
      jouer();
    });

    function jouer() {
      var file = [], faits = [], k = -1, formes = {};
      function questions(nb) {
        var l = trier(notions.filter(vu), function (id) { return M.n[id]; }), o = [];
        for (var i = 0; l.length && i < nb; i++) o.push({ g: 'q', k: l[i % l.length], nom: N.liste[l[i % l.length]].nom });
        return o;
      }
      function desCartes(nb) {
        return trier(cartes.filter(function (c) { return vu(c.id); }), function (c) { var s = P.etat(c.id); return s && { ok: !P.due(c.id) && s[0] > 0, t: 0 }; }).slice(0, nb).map(function (c) { return { g: 'c', k: c.id, c: c, nom: 'Une carte du cours' }; });
      }
      function desExemples(nb) { return trier(exemples.filter(function (x) { return vu(x.k); }), function (x) { return M.ex[x.k]; }).slice(0, nb).map(function (x) { return { g: 'e', k: x.k, x: x, nom: x.titre.replace(/<[^>]*>/g, '') }; }); }
      var nq = notions.filter(vu).length, c = desCartes(nq > 1 ? 0 : nq ? 2 : 5);
      file = questions(nq ? 5 - c.length : 0).concat(c, desExemples(2));
      if (!file.length) {
        Z.innerHTML = '<a class="menu-lien" href="#">← Changer de chapitre</a><h1>' + e(chap) + '</h1><p class="chapo">Ici, le mieux est de t\'entraîner directement.</p><div class="gros">' + liens(true) + '</div>'; return;
      }

      function cadre(moment) {
        Z.innerHTML = '<div class="seance"><div class="tetes"><a class="menu-lien" href="reviser.html">← Réviser</a><b>' + e(chap) + '</b></div><div class="avance" role="progressbar" aria-label="Avancement" aria-valuemin="0" aria-valuemax="' + file.length + '" aria-valuenow="' + k + '">' +
          file.map(function (f, i) { return '<i class="' + (i < k ? (f.ok ? 'ok' : f.ok === false ? 'ko' : '') : i === k ? 'ici' : '') + '"></i>'; }).join('') + '</div><div class="carte-etape" tabindex="-1"><p class="moment">' + moment + '</p><div id="q"></div></div><button type="button" class="passer">Pas encore vu en classe</button></div>';
        Z.querySelector('.passer').onclick = function () {
          var f = file[k]; M.pv[f.k] = auj; garder();
          file = file.filter(function (y, i) { return i < k || y.k !== f.k; });
          var pris = file.map(function (y) { return y.k; }), autre = (f.g === 'e' ? desExemples(9) : questions(9).concat(desCartes(9))).filter(function (y) { return pris.indexOf(y.k) < 0; })[0];
          if (autre) file.splice(k, 0, autre);
          k--; suivant();
        };
        scrollTo(0, 0); Z.querySelector('.carte-etape').focus({ preventScroll: true }); return Z.querySelector('#q');
      }
      function juge(ok) {
        var f = file[k]; f.ok = ok; faits.push(f); delete M.pv[f.k];
        if (f.g === 'q') { var m = M.n[f.k] || (M.n[f.k] = {}); m.ok = ok && !faits.some(function (y) { return y !== f && y.k === f.k && !y.ok && !f.retour; }); m.t = Date.now(); m.f = f.forme; }
        else if (f.g === 'e') M.ex[f.k] = { ok: ok, t: Date.now() };
        else P.repond(f.k, ok);
        // une question ratée revient à la fin, autrement (deux au plus)
        if (!ok && f.g === 'q' && !f.retour && file.filter(function (y) { return y.retour; }).length < 2 && !file.some(function (y) { return y.retour && y.k === f.k; })) file.push({ g: 'q', k: f.k, nom: f.nom, retour: true });
        garder(); suivant();
      }
      function suivant() {
        k++; var f = file[k]; if (!f) return fin();
        if (f.g === 'q') return question(f);
        if (f.g === 'c') return carte(f);
        exemple(f);
      }
      function question(f) {
        var z = cadre((f.retour ? 'On y revient : ' : 'De tête ou au brouillon : ') + e(f.nom.charAt(0).toLowerCase() + f.nom.slice(1))), bonnes = N.formes(f.k, cle), nb = bonnes.length, u = formes[f.k] || (formes[f.k] = M.n[f.k] && M.n[f.k].f != null ? [M.n[f.k].f] : []), q = null;
        if (u.length >= nb) u.splice(0, u.length - 1);
        var l = []; bonnes.forEach(function (i) { if (u.indexOf(i) < 0) l.push(i); }); l.sort(function () { return Math.random() - .5; });
        l.concat(u).some(function (i) { q = N.question(f.k, { forme: i }); if (q) { u.push(i); f.forme = i; } return q; });
        if (niv === '5eme') sansExposant(q);
        UI.poser(z, f.k, juge, 'Continuer', q);
      }
      function carte(f) {
        var z = cadre('Réponds sans regarder ton cours'), c = f.c;
        z.innerHTML = '<div class="fiche-q">' + P.recto(c) + '</div><div class="gros"><button type="button" class="btn">J\'ai ma réponse, je vérifie</button></div>';
        z.querySelector('.btn').onclick = function () { z.querySelector('.gros').outerHTML = '<div class="fiche-q reponse">' + P.verso(c) + '</div>'; verdict(z, 'Tu avais trouvé ?', [['Oui', true], ['Pas tout à fait', false]]); };
      }
      function exemple(f) {
        var z = cadre('Sur ta feuille, sans la leçon'), x = f.x, n = 0;
        z.innerHTML = '<div class="dicte exemple"><h3>' + x.titre + '</h3>' + x.enonce + '</div><div class="dicte correction" hidden></div><div class="gros"></div>'; formules(z);
        var cor = z.querySelector('.correction'), bas = z.querySelector('.gros');
        function bouton(t, clair, g) { var b = document.createElement('button'); b.type = 'button'; b.className = clair ? 'lien' : 'btn'; b.textContent = t; b.onclick = g; bas.appendChild(b); }
        function montrer(nb) {
          cor.hidden = false; bas.textContent = '';
          while (nb-- > 0 && n < x.etapes.length) { var d = document.createElement('div'); d.className = 'pas'; d.innerHTML = x.etapes[n++]; cor.appendChild(d); formules(d); }
          if (n < x.etapes.length) { bouton('J\'ai fini, je vérifie', false, function () { montrer(99); }); bouton('Une étape de plus', true, function () { montrer(1); }); return; }
          bas.remove(); if (x.question) { cor.insertAdjacentHTML('afterend', '<div class="note"><strong>Demande-toi</strong><p>' + x.question + '</p></div>'); formules(z); }
          verdict(z, 'Et sur ta feuille ?', [['Tout juste', true], ['Une erreur', false], ['Je n\'ai pas su faire', false]]);
        }
        bouton('J\'ai cherché, je vérifie', false, function () { montrer(99); });
        if (x.etapes.length > 1) bouton('Je bloque : la première étape', true, function () { montrer(1); });
      }
      function verdict(z, t, l) {
        var p = Z.querySelector('.passer'); if (p) p.hidden = true;
        var v = document.createElement('div'); v.className = 'verdict'; v.innerHTML = '<p>' + t + '</p><div></div>';
        l.forEach(function (y) { var b = document.createElement('button'); b.type = 'button'; b.textContent = y[0]; b.onclick = function () { juge(y[1]); }; v.lastChild.appendChild(b); });
        z.appendChild(v); var r = v.getBoundingClientRect(); if (r.bottom > innerHeight && v.parentNode.getBoundingClientRect().height < innerHeight) scrollBy({ top: r.bottom - innerHeight + 20 });
      }

      function fin() {
        var etat = {}, noms = [];
        if (!faits.length) return choisir(niv);
        faits.forEach(function (f) { var c = f.g === 'c' ? 'c' : f.g + f.k; if (!etat[c]) { etat[c] = { nom: f.g === 'c' ? 'Le cours, de tête' : f.nom, ok: true, k: f.k, g: f.g }; noms.push(c); } if (!f.ok) etat[c].ok = false; });
        var rates = noms.filter(function (c) { return !etat[c].ok; });
        M.pas = rates.length ? 0 : Math.min((M.pas || 0) + 1, ESPACE.length); M.le = auj; M.du = S.jour(rates.length ? 1 : ESPACE[M.pas - 1]); garder();
        var R = S.lire('mel-reveil', {}); R.faits = R.faits || {}; R.faits[cle] = auj; if (!R.niv) R.niv = niv; ecrire('mel-reveil', R);      // « Ce soir » passe à un autre chapitre
        k = file.length;
        Z.innerHTML = '<div class="seance"><div class="tetes"><a class="menu-lien" href="reviser.html">← Réviser</a><b>' + e(chap) + '</b></div><div class="carte-etape" tabindex="-1"><h1>' + (!rates.length ? 'Tu sais faire.' : rates.length === noms.length ? 'Tu sais maintenant quoi travailler.' : 'Séance faite.') + '</h1><p>' +
          (rates.length ? 'Reviens demain : on recommencera par ce qui a coincé.' : 'On y revient ' + S.enClair(M.du) + ', pour ne pas l\'oublier.') + '</p><ul class="bilan-l">' +
          noms.map(function (c) { return '<li class="' + (etat[c].ok ? 'ok' : 'ko') + '">' + (etat[c].ok ? OUI : NON) + '<span>' + e(etat[c].nom) + '</span></li>'; }).join('') + '</ul>' +
          (rates.length ? '<h2>Pour débloquer ce qui a coincé</h2>' : '<h2>Encore un peu de temps ?</h2>') + '<div class="gros">' + liens(rates.length, rates.map(function (c) { return etat[c]; })) + '</div></div></div>';
        scrollTo(0, 0);
      }
      function liens(coince, rates) {
        var o = [], q = (D.exerciseurs || [])[0], ex = null, num, url = lecons[0] && lecons[0].url;
        (rates || []).forEach(function (r) {
          if (r.g === 'e') url = r.k.split('|')[0];
          if (r.g !== 'q' || ex) return; N.liste[r.k].ou.forEach(function (x) { if (x[0] === cle && !ex && x[1][0]) { num = x[1][0]; ex = (D.exercices || []).filter(function (y) { return new RegExp('_exercice' + num + '\\.html$').test(y.url); })[0]; } });
        });
        ex = ex || (D.exercices || [])[coince ? 0 : 1] || (D.exercices || [])[0];
        if (ex) o.push('<a class="' + (o.length ? 'lien' : 'btn') + '" href="' + e(ex.url) + '">Faire des exercices</a>');
        if (q) o.push('<a class="' + (o.length ? 'lien' : 'btn') + '" href="' + e(q.url) + '">Faire une série</a>');
        if (coince && url) o.push('<a class="lien" href="' + e(url) + '">Revoir ce point dans la leçon</a>');
        return o.join('');
      }
      suivant();
    }
  }

  function aller() {
    var h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch (x) {}
    if (h && window.dataChapitres[h]) { document.title = h.slice(h.indexOf(':') + 1) + ', dix minutes | Mathenlarge'; seance(h); } else choisir();
  }
  addEventListener('hashchange', aller); aller();
})();
