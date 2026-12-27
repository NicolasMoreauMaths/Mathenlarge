/* memoire.js — « Place sur cet appareil » (memoire.html, ouvert depuis Paramètres).
   Montre ce que le site garde dans le navigateur et vérifie que l'écriture marche. Dans un jeu ouvert avec
   ?essai-memoire, un bandeau dit ce que le jeu voit, lui. Rien n'est envoyé : tout reste à l'écran. */
(function () {
  'use strict';
  var REPERE = 'mel_essai_memoire', TOTAL = 5200000;
  var ech = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var heure = function (t) { return t ? new Date(+t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }) : 'jamais'; };
  var brut = Storage.prototype.setItem.brut || Storage.prototype.setItem;   // sans faire de place : l'essai ne doit rien effacer
  function lire(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function essayer(taille) {   // écrit, relit, efface
    var k = REPERE + '_taille', v = new Array(taille + 1).join('x'), bon = false;
    try { brut.call(localStorage, k, v); bon = lire(k) === v; } catch (e) {}
    try { localStorage.removeItem(k); } catch (e) {}
    return bon;
  }
  function fenetre() { return ['standalone', 'fullscreen', 'minimal-ui', 'browser'].filter(function (m) { return matchMedia('(display-mode:' + m + ')').matches; })[0] || '?'; }
  var reserve = null;   // la partie d'Espresso mise à part quand la mémoire est pleine (espresso-et-equations/src/ui/reserve.ts)
  function lireReserve(fini) {
    try {
      var r = indexedDB.open('espresso-reserve', 1), suite = function () { if (fini) fini(); };
      r.onupgradeneeded = function () { r.result.createObjectStore('partie'); };
      r.onerror = suite;
      r.onsuccess = function () { var b = r.result, q = b.transaction('partie').objectStore('partie').get('espresso-et-equations'); q.onsuccess = function () { reserve = q.result || null; b.close(); suite(); }; q.onerror = function () { b.close(); suite(); }; };
    } catch (e) { if (fini) fini(); }
  }
  function espresso() {
    var t = reserve || lire('espresso-et-equations'); if (!t) return 'aucune partie';
    try { var s = JSON.parse(t); return s.run ? 'partie au jour ' + s.run.day + ' (' + s.run.history.length + ' joués)' + (reserve ? ', dans la réserve' : '') : 'pas de partie en cours'; } catch (e) { return 'illisible'; }
  }
  function lances() { var l = {}; try { l = JSON.parse(lire('mathenlarge_ateliers_lances')) || {}; } catch (e) {} return Object.keys(l).sort(function (a, b) { return l[b] - l[a]; }).map(function (u) { return u + ' ' + heure(l[u]); }); }
  function navigateur() { var m = /(SamsungBrowser|EdgA|OPR|Firefox|DuckDuckGo|Chrome)\/([\d]+)/.exec(navigator.userAgent), a = /Android (\d+)/.exec(navigator.userAgent); return (m ? m[1] + ' ' + m[2] : 'autre') + (a ? ', Android ' + a[1] : ''); }

  var page = document.getElementById('page');
  if (!page) {   // dans un jeu
    var vu = heure(lire(REPERE)), mien = Date.now(), garde = false;
    try { brut.call(localStorage, REPERE + '_jeu', String(mien)); garde = lire(REPERE + '_jeu') === String(mien); } catch (e) {}
    var poser = function () {
      var d = document.createElement('div');
      d.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:2147483647;background:#fff;color:#241d3d;border-radius:14px;padding:10px 14px;font:15px/1.4 sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.5)';
      var remplir = function () { d.innerHTML = '<b>Essai de la mémoire</b> (' + ech(fenetre()) + ')<br>Repère du site : ' + ech(vu) + '<br>Le jeu peut écrire : <b>' + (garde ? 'oui' : 'NON') + '</b>, gros fichier : <b>' + (essayer(200000) ? 'oui' : 'NON') + '</b><br>Espresso : ' + ech(espresso()) + '<br><a href="' + new URL('memoire.html', racine).href + '" style="color:#5b47e0;font-weight:700;display:inline-block;padding:8px 0">Revenir à la page « Place »</a>'; };
      remplir(); document.body.appendChild(d); setInterval(function () { lireReserve(remplir); }, 3000);
    };
    var racine = document.currentScript.src;
    if (document.body) poser(); else document.addEventListener('DOMContentLoaded', poser);
    return;
  }

  var avant = lire(REPERE), jeu = lire(REPERE + '_jeu'), petit = essayer(50), gros = essayer(200000), L = [], total = 0;
  try { brut.call(localStorage, REPERE, String(Date.now())); } catch (e) {}
  for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i), n = k.length + (lire(k) || '').length; L.push([k, n]); total += n; }
  // Réponses d'exercices réunies ; le reste, clé par clé. Un code personnel dans une clé est masqué.
  var G = {}; L.forEach(function (x) { var c = /^mel-(save|serie):/.test(x[0]) ? "Réponses d'exercices" : x[0].replace(/[A-Z]+-?\d{4}-?[A-Z]{2}/g, '(code)'); G[c] = (G[c] || 0) + x[1]; });
  var part = Math.min(100, Math.round(total / TOTAL * 100)), ko = function (n) { return n < 1000 ? n + ' c.' : Math.round(n / 1000) + ' k'; };
  var ligne = function (a, b) { return '<tr><td>' + ech(a) + '</td><td>' + ech(b) + '</td></tr>'; };
  page.innerHTML = '<section><h2>Place utilisée : ' + part + ' %</h2><div class="barre"><i class="' + (gros ? '' : 'plein') + '" style="width:' + part + '%"></i></div><p class="verdict ' + (gros ? 'ok' : 'ko') + '">' + (gros ? 'Tes parties peuvent s\'enregistrer.' : petit ? 'La mémoire est presque pleine.' : 'Impossible d\'enregistrer sur cet appareil.') + '</p><table>'
    + Object.keys(G).sort(function (a, b) { return G[b] - G[a]; }).slice(0, 6).map(function (c) { return ligne(c, ko(G[c])); }).join('') + '</table></section>'
    + '<section><h2>Essai avec un jeu</h2><p style="margin-bottom:8px">Ouvre Espresso, commence une journée, puis reviens ici.</p><a class="b" href="espresso-et-equations/?essai-memoire">Ouvrir Espresso</a></section>'
    + '<section><h2>Détails</h2><table>' + ligne('Dernière visite de cette page', heure(avant)) + ligne('Dernier essai dans un jeu', heure(jeu)) + '<tr><td>Espresso</td><td id="e">' + ech(espresso()) + '</td></tr>'
    + lances().slice(0, 4).map(function (t, i) { return ligne(i ? '' : 'Derniers jeux lancés', t); }).join('') + ligne('Fenêtre', fenetre()) + ligne('Navigateur', navigateur()) + ligne('Code personnel branché', lire('mel_sauvegarde') ? 'oui' : 'non') + '<tr><td>Version du site</td><td id="v">?</td></tr><tr><td>Données protégées</td><td id="p">?</td></tr></table></section>';
  lireReserve(function () { document.getElementById('e').textContent = espresso(); });
  if (window.caches) caches.keys().then(function (K) { document.getElementById('v').textContent = K.filter(function (k) { return /-v\d+$/.test(k); }).join(', ') || 'aucune'; }).catch(function () {});
  if (navigator.storage && navigator.storage.persisted) navigator.storage.persisted().then(function (o) { document.getElementById('p').textContent = o ? 'oui' : 'non'; }).catch(function () {});
})();
