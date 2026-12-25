/* ═══════════════════════════════════════════════════════════════
   garder-partie.js — Mathenlarge
   Dans un atelier, sur iPhone et iPad seulement : « Pour garder ta
   partie, installe Mathenlarge ».

   Pourquoi : Safari peut effacer les parties d'un site après 7 jours
   d'utilisation du navigateur sans y venir (les grandes vacances
   suffisent). L'appli posée sur l'écran d'accueil n'a pas ce problème.

   Chargé par xp-ateliers.js, seulement quand il peut servir (iPhone ou
   iPad, hors de l'appli). Le bouton ramène à l'accueil, qui ouvre la même aide
   que la ligne « Installer Mathenlarge » des Paramètres
   (index.html?installer) : installer depuis la page d'un jeu ne poserait que ce
   jeu sur l'écran d'accueil.

   Le message s'affiche à l'ouverture du jeu, une fois par visite, et s'en
   va tout seul. Fermé avec la croix, il ne revient qu'après 30 jours.
   Dans l'appli, il ne s'affiche jamais. Dans Safari, rien ne permet de savoir
   que l'appli est installée : l'élève le dit avec « Je l'ai déjà », et le
   message ne revient plus.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var FERME = 'mathenlarge_garder_partie_ferme', DEJA = 'mathenlarge_garder_partie_deja', VU = 'mathenlarge_garder_partie_vu', JOURS = 30, DUREE = 15000;
  var accueil = new URL('index.html?installer', document.currentScript.src).href;

  function montrer() {
    if (document.getElementById('installAide')) return;   // l'accueil a déjà sa ligne « Installer Mathenlarge »
    try {
      if (sessionStorage.getItem(VU) || localStorage.getItem(DEJA) || Date.now() - (+localStorage.getItem(FERME) || 0) < JOURS * 864e5) return;
      sessionStorage.setItem(VU, '1');
    } catch (e) { return; }   // navigation privée stricte : rien ne sera gardé, inutile d'insister

    var appareil = /iPhone|iPod/.test(navigator.userAgent) ? 'iPhone' : 'iPad';
    var style = document.createElement('style');
    style.textContent =
      '#garder-partie{position:fixed;z-index:2147483000;top:calc(10px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);box-sizing:border-box;' +
      'width:min(440px,calc(100vw - 20px));display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:18px;' +
      'background:#fff;color:#2b2340;box-shadow:0 10px 34px rgba(20,10,50,.38);font:600 14px/1.35 Nunito,-apple-system,sans-serif;text-align:left;animation:garder-partie .35s ease-out}' +
      '#garder-partie img{width:44px;height:44px;border-radius:11px;flex:none}' +
      '#garder-partie p{margin:0;flex:1;min-width:0}#garder-partie b{display:block;font-size:15px;font-weight:800;padding-right:30px}' +
      '#garder-partie a{display:inline-block;margin-top:8px;padding:10px 16px;border-radius:12px;background:#7c5cbf;color:#fff;font-weight:800;text-decoration:none}' +
      '#garder-partie .gp-deja{margin:0;padding:10px 8px;border:0;background:none;color:#5b3fa0;font:inherit;font-weight:800;white-space:nowrap}' +
      '#garder-partie .gp-fermer{position:absolute;top:2px;right:2px;flex:none;width:44px;height:44px;margin:0;padding:0;border:0;background:none;color:#6b6280;font:400 26px/1 sans-serif}' +
      // Téléphone couché : une seule ligne, pour ne pas cacher les boutons du jeu
      '@media (max-height:480px){#garder-partie{width:max-content;max-width:calc(100vw - 20px);padding:4px 4px 4px 10px;gap:10px}#garder-partie img{width:30px;height:30px;border-radius:8px}' +
      '#garder-partie p{display:flex;align-items:center;gap:12px}#garder-partie b{font-size:14px;padding:0}#garder-partie span,#garder-partie br{display:none}#garder-partie a{margin:0;white-space:nowrap}#garder-partie .gp-deja{margin:0 0 0 -8px}#garder-partie .gp-fermer{position:static}}' +
      '@keyframes garder-partie{from{opacity:0;transform:translate(-50%,-16px)}}' +
      '@media (prefers-reduced-motion:reduce){#garder-partie{animation:none}}';
    var boite = document.createElement('div');
    boite.id = 'garder-partie';
    boite.setAttribute('role', 'status');
    boite.innerHTML = '<img src="' + new URL('icon-192.png', accueil).href + '" alt=""><p><b>Pour garder ta partie, installe Mathenlarge</b>' +
      '<span>Sinon, ton ' + appareil + ' peut l\'effacer après une longue absence.</span><br><a href="' + accueil + '">Comment faire\u00a0?</a><button type="button" class="gp-deja">Je l\'ai déjà</button></p>' +
      '<button type="button" class="gp-fermer" aria-label="Fermer">×</button>';
    // Un appui sur le message ne doit pas aussi jouer un coup dans le jeu
    ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'].forEach(function (t) { boite.addEventListener(t, function (e) { e.stopPropagation(); }); });
    boite.querySelector('.gp-deja').addEventListener('click', function () {
      try { localStorage.setItem(DEJA, '1'); } catch (e) {}
      boite.querySelector('p').innerHTML = '<b>Alors joue depuis l\'appli\u00a0!</b>C\'est là que ta partie est bien gardée.';
      setTimeout(function () { boite.remove(); }, 5000);
    });
    boite.querySelector('.gp-fermer').addEventListener('click', function () {
      try { localStorage.setItem(FERME, String(Date.now())); } catch (e) {}
      boite.remove();
    });
    document.head.appendChild(style);
    document.body.appendChild(boite);
    setTimeout(function () { boite.remove(); }, DUREE);
  }
  if (document.readyState === 'complete') montrer(); else window.addEventListener('load', montrer);
})();
