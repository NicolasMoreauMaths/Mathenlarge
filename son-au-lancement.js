/* ═══════════════════════════════════════════════════════════════
   son-au-lancement.js — Mathenlarge
   La musique d'un jeu démarre dès son ouverture, quand le navigateur
   le permet.

   Les navigateurs interdisent le son tant que l'élève n'a rien touché.
   Mais Chrome et Edge l'autorisent tout de suite quand on arrive d'un clic
   sur une autre page du site (l'affiche de l'atelier, par exemple). Dans
   les autres cas (page rechargée, favori, navigateur plus strict), la
   musique attend le premier geste : le jeu garde donc toujours ses
   propres écouteurs (pointerdown, keydown).

   Le jeu donne la fonction qu'il appelle au premier geste ; elle peut
   être appelée une deuxième fois, par le vrai premier geste :
     window.mlSonAuLancement?.(demarrerLeSon);
   Elle n'est jamais appelée si le son est refusé, ni pendant que
   l'onglet est caché.

   À placer dans <head>, sans defer :
   <script src="son-au-lancement.js"></script>
   (dans un jeu rangé dans un dossier : ../son-au-lancement.js)
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var DELAI = 2000;   // au-delà, le navigateur a refusé : on attend le premier geste

  window.mlSonAuLancement = function (demarrer) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (document.hidden) {   // ouvert dans un onglet en arrière-plan : on verra quand l'élève y viendra
      document.addEventListener('visibilitychange', function () { window.mlSonAuLancement(demarrer); }, { once: true });
      return;
    }
    // Un moteur de son vide, juste pour savoir : il ne tourne que si le son est autorisé
    var essai, fini = false;
    try { essai = new AC(); } catch (e) { return; }
    function conclure(permis) {
      if (fini) return;
      fini = true;
      essai.onstatechange = null;
      try { essai.close().catch(function () {}); } catch (e) {}
      if (permis) demarrer();
    }
    function regarder() { if (essai.state === 'running') conclure(true); }
    essai.onstatechange = regarder;
    setTimeout(regarder, 0);   // jamais tout de suite : le jeu finit d'abord de se préparer
    setTimeout(function () { conclure(false); }, DELAI);
  };
})();
