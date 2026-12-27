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

  // Ce jeu passe en tête de l'accueil (« Continuer »), même ouvert par son icône, un favori ou une autre page que l'accueil.
  // Mêmes clé et adresses que mlAteliers.noter (ateliers.js).
  try {
    var moi = document.currentScript, racine = moi && new URL('.', moi.src).href, page = location.origin + location.pathname;
    if (racine && window.parent === window && page.indexOf(racine) === 0) {
      var nom = page.slice(racine.length).replace(/index\.html$/, '');
      if (nom) {
        var lances = JSON.parse(localStorage.getItem('mathenlarge_ateliers_lances')) || {};
        lances[nom] = Date.now();
        localStorage.setItem('mathenlarge_ateliers_lances', JSON.stringify(lances));
      }
    }
  } catch (e) {}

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
