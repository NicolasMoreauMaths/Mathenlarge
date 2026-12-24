/*
 * orientation.js — sur téléphone, les ateliers se jouent à la verticale ; on ne couche l'écran que si on y tient.
 *
 * Deux protections, parce qu'aucune ne suffit seule :
 *  - manifest.json demande une appli verticale. Android ne lit ce réglage qu'à l'installation, puis
 *    à une mise à jour de l'appli (au plus une vérification par jour, téléphone en charge et en wifi) ;
 *  - ici : si l'écran se couche quand même (navigateur, iPhone, appli pas encore à jour), un panneau
 *    « Redresse ton téléphone » couvre l'atelier. « Jouer couché quand même » l'écarte jusqu'à la
 *    fermeture de l'appli ou de l'onglet.
 *
 * Quand l'écran est bien bloqué à la verticale et que l'élève garde son téléphone couché deux
 * secondes, un petit bouton « Jouer couché » apparaît. S'il l'ignore, il s'efface.
 *
 * Page faite pour être jouée couchée : <html data-orientation="couchee">, sans panneau ; elle se
 * couche au toucher d'un bouton marqué data-coucher.
 *
 * Chrome refuse screen.orientation.lock() hors plein écran, même dans l'appli installée : tourner
 * l'écran demande donc toujours un toucher, puis le plein écran. Inutile d'essayer au chargement.
 */
(function () {
  'use strict';
  if (window.top !== window.self || window.__melOrientation || !window.matchMedia) return;
  window.__melOrientation = true;
  if (!matchMedia('(pointer:coarse)').matches || Math.min(screen.width, screen.height) >= 600) return; // ordinateurs et tablettes : libres

  var ATELIERS = /\/(atelier_[a-z_]+|ateliers_geometrie|quete_geometrie|jeu_cube|jeu_cordee|jeu_echecs|click-maths|pause-maths-defis)(\.html)?$|\/(plume-et-compas|dossier-404|bureau-de-controle)\//;
  var DUREE = 2000, CLE = 'mel_couche';
  var racine = document.documentElement, ecran = screen.orientation;
  var pageCouchee = racine.getAttribute('data-orientation') === 'couchee';
  var couche = false, bouton = null, panneau = null, force = lire();

  function rien() {}
  function lire() { try { return sessionStorage.getItem(CLE) === '1'; } catch (e) { return false; } }
  function forcer() { force = true; try { sessionStorage.setItem(CLE, '1'); } catch (e) {} }
  // Le sens de l'écran lui-même, pas celui de la fenêtre : un clavier ouvert la rend plus large que haute
  function ecranCouche() {
    if (ecran && ecran.type) return ecran.type.indexOf('landscape') === 0;
    if (typeof window.orientation === 'number') return Math.abs(window.orientation) === 90;
    return matchMedia('(orientation:landscape)').matches;
  }
  var peutTourner = !!(ecran && typeof ecran.lock === 'function' && racine.requestFullscreen);

  // Seulement pendant un toucher : le navigateur refuse le plein écran autrement
  function coucher() {
    var plein = document.fullscreenElement ? Promise.resolve() : racine.requestFullscreen();
    return plein.then(function () { return ecran.lock('landscape'); }).then(function () { couche = true; }, function (e) {
      if (document.fullscreenElement) document.exitFullscreen().catch(rien);
      throw e;
    });
  }
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement) couche = false; });

  if (pageCouchee) {
    if (peutTourner) document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-coucher]') && !ecranCouche()) coucher().catch(rien);
    }, true);
    return;
  }
  if (!ATELIERS.test(location.pathname)) return;

  /* ── L'écran s'est couché : « Redresse ton téléphone » ── */
  var STYLE =
    '#redresse{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;gap:clamp(20px,6vw,56px);box-sizing:border-box;margin:0;' +
    'padding:16px max(20px,env(safe-area-inset-right)) 16px max(20px,env(safe-area-inset-left));border:0;background:linear-gradient(135deg,#2a1f55,#4b3488);color:#fff;font-family:"DM Sans",system-ui,sans-serif;text-align:left;line-height:1.4}' +
    '#redresse svg{width:clamp(84px,34vh,130px);height:auto;flex:none;animation:redresse 3s ease-in-out infinite}' +
    '#redresse b{display:block;font-family:Fraunces,Georgia,serif;font-size:clamp(22px,8vh,32px);line-height:1.15;color:#fff}' +
    '#redresse p{margin:8px 0 18px;font-size:16px;color:#e6dcff}' +
    '#redresse button{min-height:46px;margin:0;padding:0 20px;border:1.5px solid rgba(255,255,255,.6);border-radius:999px;background:transparent;color:#fff;font:600 15px/1.2 "DM Sans",system-ui,sans-serif;cursor:pointer}' +
    '#redresse button:focus-visible{outline:3px solid #ffd77a;outline-offset:3px}' +
    '@keyframes redresse{0%,20%{transform:rotate(-90deg)}55%,85%{transform:rotate(0)}100%{transform:rotate(-90deg)}}' +
    '@media (prefers-reduced-motion:reduce){#redresse svg{animation:none}}';
  function couvrir() {
    var style = document.createElement('style');
    style.textContent = STYLE;
    panneau = document.createElement('div');
    panneau.id = 'redresse';
    panneau.setAttribute('role', 'dialog');
    panneau.setAttribute('aria-modal', 'true');
    panneau.setAttribute('aria-labelledby', 'redresse-titre');
    panneau.innerHTML = '<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="18" y="5" width="28" height="54" rx="6"/><path d="M29 52h6"/><path d="M26 28l5 5 9-10" stroke="#ffd77a"/></svg>' +
      '<div><b id="redresse-titre">Redresse ton téléphone</b><p>Cet atelier se joue à la verticale.</p><button type="button">Jouer couché quand même</button></div>';
    panneau.querySelector('button').addEventListener('click', function () { forcer(); suivre(); });
    ['click', 'pointerdown', 'pointerup', 'touchstart', 'touchmove', 'keydown'].forEach(function (nom) { panneau.addEventListener(nom, function (e) { e.stopPropagation(); }); });
    panneau.insertBefore(style, panneau.firstChild);
    document.body.appendChild(panneau);
  }
  function suivre() {
    var voulu = ecranCouche() && !force && !couche;
    if (voulu && !panneau) couvrir();
    else if (!voulu && panneau) { panneau.remove(); panneau = null; }
    if (ecranCouche()) retirer();
  }
  function commencer() {
    suivre();
    if (ecran && ecran.addEventListener) ecran.addEventListener('change', suivre);
    window.addEventListener('orientationchange', suivre);
    window.addEventListener('resize', suivre);
  }
  if (document.body) commencer(); else document.addEventListener('DOMContentLoaded', commencer);

  /* ── L'écran est resté droit, le téléphone est couché : « Jouer couché » ── */
  function retirer() {
    if (!bouton) return;
    var b = bouton;
    bouton = null;
    b.style.opacity = '0';
    setTimeout(function () { b.remove(); }, 300);
  }
  // Le bouton est tourné pour se lire dans le sens où l'élève tient son téléphone
  function montrer(versLaDroite) {
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'jouer-couche';
    b.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="2.5" y="7" width="19" height="10" rx="2.4"/><path d="M18.5 11v2"/></svg><span></span>';
    b.lastChild.textContent = 'Jouer couché';
    b.style.cssText = 'position:fixed;z-index:2147483000;top:50%;' + (versLaDroite ? 'left:38px' : 'left:calc(100% - 38px)') +
      ';transform:translate(-50%,-50%) rotate(' + (versLaDroite ? 90 : -90) + 'deg);display:flex;align-items:center;gap:9px;width:max-content;min-height:48px;margin:0;padding:0 20px 0 15px;' +
      'border:2px solid #fff;border-radius:999px;background:#5a3f9e;color:#fff;font:700 16px/1.2 system-ui,sans-serif;letter-spacing:0;text-transform:none;cursor:pointer;' +
      'box-shadow:0 6px 22px rgba(0,0,0,.45);opacity:0;transition:opacity .25s';
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      coucher().then(function () { suivre(); retirer(); }, function () {
        b.lastChild.textContent = 'Ton téléphone ne le permet pas';
        proposer = false;
        setTimeout(retirer, 2500);
      });
    });
    document.body.appendChild(b);
    bouton = b;
    void b.offsetWidth;
    b.style.opacity = '1';
    setTimeout(function () { if (bouton === b && proposer) retirer(); }, 6000);
  }

  if (!peutTourner) return;
  var proposer = true, propose = false, tenue = '', depuis = 0;
  window.addEventListener('devicemotion', function (e) {
    var g = e.accelerationIncludingGravity;
    if (!g || g.x === null || g.y === null) return;
    var x = Math.abs(g.x), y = Math.abs(g.y);
    var t = x > 6.5 && y < 4 ? (g.x > 0 ? 'couche+' : 'couche-') : y > 6.5 && x < 4 ? 'droit' : '';
    if (t !== tenue) { tenue = t; depuis = Date.now(); return; }
    if (!t || Date.now() - depuis < DUREE) return;
    if (t === 'droit') {
      propose = false;
      retirer();
      if (couche && document.fullscreenElement) { couche = false; document.exitFullscreen().catch(rien); } // quitter le plein écran libère l'écran
    } else if (!propose && proposer && !couche && !ecranCouche() && document.visibilityState === 'visible') {
      propose = true; // une seule fois tant que le téléphone n'est pas redressé
      montrer(t === 'couche+');
    }
  });
})();
