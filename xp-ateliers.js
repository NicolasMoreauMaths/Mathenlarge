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

   Le nombre d'XP de chaque succès est écrit dans les données du jeu.
   À placer dans <head>, sans defer (le jeu s'en sert dès son démarrage) :
   <script src="xp-ateliers.js"></script>
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  // Mêmes clés que l'accueil (index.html) et le bureau (bureau.html)
  var TOTAL = 'mathenlarge_xp_total', ATTENTE = 'mathenlarge_xp_pending', COMPTES = 'mathenlarge_xp_rewarded';

  function nombre(cle) { return parseInt(localStorage.getItem(cle)) || 0; }

  window.mlXpAteliers = {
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
