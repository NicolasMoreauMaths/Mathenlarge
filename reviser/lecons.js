/* ═══════════════════════════════════════════════════════════════
   reviser/lecons.js — Mathenlarge
   Les leçons de « Ma fiche », et leurs exemples à faire.
   Les exemples sont dans reviser/exemples/<classe>.js ; l'écriture est
   expliquée en haut de reviser/guides.js.

   MelFiche.chapitres(niveau)  → [{ nom, lecons:[{n,url}] }]
   MelFiche.themes(niveau)     → [{ nom du thème, chaps:[comme chapitres] }]
   MelFiche.trouver(url)       → { niv, chap, n, url } ou null
   MelFiche.lire(url)          → Promise<[{ titre, enonce, question, etapes:[…], formule, n }]>
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  // Activités de découverte et pages de conseils : il n'y a pas de cours à mettre en fiche
  var SANS = ['6eme_ch2_lecon1.html', '6eme_ch5_lecon1.html', '6eme_ch8_lecon1.html', '6eme_ch15_lecon0.html', '4eme_ch3_lecon0.html',
    '3eme_ch26_lecon1.html', '3eme_ch20_lecon1.html', '3eme_ch20_lecon2.html', '1ere_ch2_lecon1.html', '1ere_ch5_lecon1.html',
    '2nde_ch13_lecon2.html', '1erespe_travailler_seul.html'];

  function estFichable(url) { return /^[\w-]+\.html$/.test(url) && SANS.indexOf(url) < 0; }
  function chapitres(niv) {
    var n = window.niveaux[niv]; if (!n) return [];
    return n.chaps.map(function (x) { return typeof x === 'string' ? x : x.nom || x.n; }).map(function (nom) {
      var d = window.dataChapitres[niv + ':' + nom] || {};
      return { nom: nom, lecons: (d.lecon || []).filter(function (l) { return estFichable(l.url); }) };
    }).filter(function (x) { return x.lecons.length; });
  }
  function trouver(url) {
    for (var cle in window.dataChapitres) {
      var l = (window.dataChapitres[cle].lecon || []).filter(function (x) { return x.url === url; })[0];
      if (l) { var i = cle.indexOf(':'); return { niv: cle.slice(0, i), chap: cle.slice(i + 1), n: l.n, url: url }; }
    }
    return null;
  }

  var charges = {};
  function charger(f) {
    return charges[f] || (charges[f] = new Promise(function (ok, non) {
      var s = document.createElement('script'); s.src = f; s.onload = ok;
      s.onerror = function () { delete charges[f]; s.remove(); non(new Error(f)); };
      document.head.appendChild(s);
    }));
  }
  function lire(url) {
    return Promise.all([charger('reviser/guides.js'), charger('cartes-memoire/figures.js')]).then(function () {
      return charger('reviser/exemples/' + window.MelGuides.source(url).match(/^[^_]+/)[0] + '.js');
    }).then(function () { return window.MelGuides.lire(url); });
  }

  // Les chapitres rangés par thème, pour en trouver un d'un coup d'œil : [{ nom, chaps:[…] }]
  function theme(nom) {
    return /stat|probab|donnée|aléatoire/i.test(nom) ? 'Statistiques et probabilités'
      : /python|démonstration|épreuve/i.test(nom) ? 'Méthodes'
      : /^suites/i.test(nom) ? 'Calcul littéral et fonctions'
      : /géom|angle|solide|volume|médiatrice|symétrie|cercle|périm|théorème|translation|transformation|parallélo|trigo|vecteur|^droites|repérage|scalaire|conversion/i.test(nom) ? 'Géométrie et mesures'
      : /littéral|[eé]quation|fonction|suite|second degré|dériv|variation|modéliser/i.test(nom) ? 'Calcul littéral et fonctions' : 'Nombres et calculs';
  }
  function themes(niv) {
    var l = chapitres(niv); return ['Nombres et calculs', 'Calcul littéral et fonctions', 'Géométrie et mesures', 'Statistiques et probabilités', 'Méthodes'].map(function (t) {
      return { nom: t, chaps: l.filter(function (c) { return theme(c.nom) === t; }) };
    }).filter(function (t) { return t.chaps.length; });
  }

  window.MelFiche = { theme: theme, themes: themes, chapitres: chapitres, trouver: trouver, lire: lire, fichable: estFichable };
})();
