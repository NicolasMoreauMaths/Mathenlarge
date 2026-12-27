/* ═══════════════════════════════════════════════════════════════
   xp-ateliers.js — Mathenlarge
   Les succès obtenus dans un atelier rapportent de l'XP sur le site.

   Chaque succès ne compte qu'une fois : il est noté dans
   « mathenlarge_xp_rewarded » (le même carnet que les chapitres), sous
   « atelier:<jeu>:<succès> ». Recommencer le jeu ou effacer sa
   progression ne le fait donc pas payer deux fois.

   Le jeu déclare tous ses succès obtenus à chaque lancement, puis chaque
   nouveau succès quand il tombe :
     mlXpAteliers.crediter('cordee', { encordes: 10, lapins: 10 });
   Réponse : l'XP réellement gagnée (0 si tout avait déjà été compté).
   L'accueil joue ensuite l'animation « +10 XP » au retour de l'élève.

   Ce script retient aussi le grade qu'avait l'élève avant que les seuils
   soient relevés (décembre 2026) : personne ne redescend, ni ne perd une
   déco déjà gagnée. L'accueil et curseur.js lisent « mathenlarge_rang_acquis ».

   Il demande enfin au navigateur de garder les données du site : la partie
   d'un atelier doit suivre l'élève d'une année à l'autre (de la 5e à la 3e).
   Sur iPhone et iPad, cela ne suffit pas : garder-partie.js y propose l'appli.

   Le nombre d'XP de chaque succès est écrit dans les données du jeu.
   À placer dans <head>, sans defer (le jeu s'en sert dès son démarrage) :
   <script src="xp-ateliers.js"></script>
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  // Mêmes clés que l'accueil (index.html) et le bureau (bureau.html)
  var TOTAL = 'mathenlarge_xp_total', ATTENTE = 'mathenlarge_xp_pending', COMPTES = 'mathenlarge_xp_rewarded';

  function nombre(cle) { return parseInt(localStorage.getItem(cle)) || 0; }

  // Les seuils d'avant (G → S). Retenu une seule fois, avant de donner la moindre XP.
  var ANCIENS_SEUILS = [100, 350, 900, 2000, 4000, 5500, 8500], ACQUIS = 'mathenlarge_rang_acquis';
  try {
    if (localStorage.getItem(ACQUIS) === null) {
      var xp = nombre(TOTAL), rang = 0;
      while (rang < ANCIENS_SEUILS.length && xp >= ANCIENS_SEUILS[rang]) rang++;
      localStorage.setItem(ACQUIS, String(rang));
    }
  } catch (e) {}

  // Sans cette demande, un navigateur qui manque de place peut effacer les parties d'un site peu visité.
  // Chrome, Edge et Safari répondent seuls, sans rien afficher (d'où la demande à chaque visite : plus l'élève
  // vient, plus elle a de chances d'être acceptée). Firefox ouvrirait une fenêtre de permission : on s'abstient.
  try {
    if (navigator.storage && navigator.storage.persist && !/Firefox\//.test(navigator.userAgent)) {
      navigator.storage.persisted().then(function (deja) { return deja || navigator.storage.persist(); }).catch(function () {});
    }
  } catch (e) {}

  // iPhone ou iPad, hors de l'appli : proposer de l'installer (voir garder-partie.js)
  try {
    var ua = navigator.userAgent, script = document.currentScript;
    var iOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    if (iOS && script && window.parent === window && navigator.standalone !== true && !matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches) {
      var plus = document.createElement('script');
      plus.src = new URL('garder-partie.js', script.src).href;
      document.head.appendChild(plus);
    }
  } catch (e) {}

  // Les derniers jeux ouverts, pour « Continuer » en tête de l'accueil : { adresse: date }, lu par ateliers.js.
  // Mémoire du navigateur pleine : un nouveau jeu ne pouvait plus s'ajouter. On n'en garde donc que quelques-uns,
  // et setItem fait de la place si besoin (ci-dessous).
  var LANCES = 'mathenlarge_ateliers_lances';
  function noter(url) {
    try {
      var l = {}, t = Date.now();
      try { l = JSON.parse(localStorage.getItem(LANCES)) || {}; } catch (e) {}
      Object.keys(l).forEach(function (u) { if (l[u] >= t) l[u] = t - 1; });   // horloge du téléphone changée : sinon ce jeu resterait devant
      delete l[url]; delete l[url + 'index.html'];
      var autres = Object.keys(l).sort(function (a, b) { return l[b] - l[a]; });
      for (var n = 7; n >= 0; n -= n > 1 ? 6 : 1) {
        var x = {}; x[url] = t; autres.slice(0, n).forEach(function (u) { x[u] = l[u]; });
        if (ecrire(x)) return;
      }
    } catch (e) {}
  }
  // Mémoire pleine au moment où un jeu enregistre sa partie : on oublie d'abord les plus vieilles réponses d'exercices,
  // puis on réessaie. Sans cela, le jeu continuait mais la partie était perdue.
  try {
    var ecrireBrut = Storage.prototype.setItem;
    Storage.prototype.setItem = function (cle, valeur) {
      try { return ecrireBrut.call(this, cle, valeur); }
      catch (e) {
        // Rien n'est effacé si cela ne suffisait pas à faire tenir la partie
        if (this !== window.localStorage || placeDesReponses() < String(valeur).length - (localStorage.getItem(cle) || '').length) throw e;
        while (oublierUnePage()) { try { return ecrireBrut.call(this, cle, valeur); } catch (e2) {} }
        throw e;
      }
    };
    Storage.prototype.setItem.brut = ecrireBrut;   // pour memoire.js
  } catch (e) {}
  function ecrire(x) { try { localStorage.setItem(LANCES, JSON.stringify(x)); return true; } catch (e) { return false; } }
  function placeDesReponses() {
    for (var i = 0, n = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^mel-(save|serie):/.test(k)) n += (localStorage.getItem(k) || '').length; }
    return n;
  }
  function oublierUnePage() {
    var vieille = null, date = Infinity;
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i), d = 0;
      if (!/^mel-(save|serie):/.test(k)) continue;
      try { var o = JSON.parse(localStorage.getItem(k)); d = o.maj || o.t || 0; } catch (e) {}
      if (d < date) { date = d; vieille = k; }
    }
    if (vieille) localStorage.removeItem(vieille);
    return !!vieille;
  }
  // Un jeu se note lui-même en s'ouvrant : même par une icône, un favori ou une autre page que l'accueil
  try {
    var moi = document.currentScript, racine = moi && new URL('.', moi.src).href, page = location.origin + location.pathname;
    if (racine && window.parent === window && page.indexOf(racine) === 0) {
      var nom = page.slice(racine.length).replace(/index\.html$/, '');
      if (nom) noter(nom);
    }
  } catch (e) {}

  // « Place sur cet appareil » (memoire.html) : essai demandé depuis cette page
  if (/[?&]essai-memoire\b/.test(location.search) && document.currentScript) {
    var essai = document.createElement('script');
    essai.src = new URL('memoire.js', document.currentScript.src).href;
    document.head.appendChild(essai);
  }

  // Progression enregistrée sous le code personnel de l'élève, s'il l'a tapé (voir sauvegarde-code.js)
  try {
    var ici = document.currentScript;
    if (ici && !window.MelSauvegarde && !window.melSauvegardeDemandee && !/prof/.test(location.pathname) && localStorage.getItem('mel_sauvegarde')) {
      window.melSauvegardeDemandee = true;
      var enLigne = document.createElement('script');
      enLigne.src = new URL('sauvegarde-code.js', ici.src).href;
      document.head.appendChild(enLigne);
    }
  } catch (e) {}

  window.mlXpAteliers = {
    anciensSeuils: ANCIENS_SEUILS,
    noter: noter,
    crediter: function (jeu, succes) {
      try {
        var comptes = {}, gain = 0;
        try { comptes = JSON.parse(localStorage.getItem(COMPTES)) || {}; } catch (e) {}
        Object.keys(succes).forEach(function (id) {
          var cle = 'atelier:' + jeu + ':' + id;
          if (comptes[cle] || !(succes[id] > 0)) return;
          comptes[cle] = 1;
          gain += succes[id];
        });
        if (!gain) return 0;
        // Le carnet d'abord : si la mémoire est pleine, on s'arrête avant de donner l'XP
        localStorage.setItem(COMPTES, JSON.stringify(comptes));
        localStorage.setItem(TOTAL, String(nombre(TOTAL) + gain));
        localStorage.setItem(ATTENTE, String(nombre(ATTENTE) + gain));
        return gain;
      } catch (e) { return 0; }
    }
  };
})();
