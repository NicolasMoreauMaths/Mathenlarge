/*
 * orientation.js — le site se tient droit ; on ne le couche que si on le veut vraiment.
 *
 * Appli installée, sur téléphone : l'écran reste vertical (réglage « orientation » de manifest.json).
 * Ce script applique ce choix tout de suite, sans attendre que le téléphone relise le manifeste,
 * et laisse les tablettes libres.
 *
 * Dans un atelier (liste ATELIERS), un élève qui garde son téléphone couché deux secondes voit un
 * petit bouton « Jouer couché ». S'il l'ignore, rien ne bouge. S'il le touche, l'écran tourne, et
 * revient à la verticale dès que le téléphone est redressé.
 *
 * Une page faite pour être jouée couchée le dit : <html data-orientation="couchee">. Elle se couche
 * à l'ouverture (appli), sinon au toucher d'un bouton marqué data-coucher.
 *
 * Dans un navigateur, un site ne peut tourner l'écran qu'en plein écran : le bouton s'en charge.
 * Sur iPhone, rien de tout cela n'est possible : le script ne fait rien.
 */
(function () {
  'use strict';
  if (window.top !== window.self || window.__melOrientation || !window.matchMedia) return;
  window.__melOrientation = true;

  var ecran = window.screen && screen.orientation, racine = document.documentElement;
  if (!ecran || typeof ecran.lock !== 'function' || !matchMedia('(pointer:coarse)').matches) return;

  var ATELIERS = /\/(atelier_[a-z_]+|ateliers_geometrie|quete_geometrie|jeu_cube|jeu_cordee|jeu_echecs|click-maths)(\.html)?$|\/(plume-et-compas|dossier-404)\//;
  var DUREE = 2000, CLE = 'mel_couche';
  var telephone = Math.min(screen.width, screen.height) < 600;
  var appli = matchMedia('(display-mode:standalone)').matches || matchMedia('(display-mode:fullscreen)').matches;
  var pageCouchee = racine.getAttribute('data-orientation') === 'couchee';
  var couche = false, pleinParNous = false, bouton = null;

  function rien() {}
  function tenter(sens) { try { return ecran.lock(sens); } catch (e) { return Promise.reject(e); } }
  function retenir(oui) { try { if (oui) sessionStorage.setItem(CLE, '1'); else sessionStorage.removeItem(CLE); } catch (e) {} }
  function retenu() { try { return sessionStorage.getItem(CLE) === '1'; } catch (e) { return false; } }
  function droit() { return matchMedia('(orientation:portrait)').matches; }

  // Après le toucher d'un bouton : on tourne ; si le navigateur l'exige, on passe d'abord en plein écran
  function coucher() {
    return tenter('landscape').catch(function () {
      if (document.fullscreenElement || !racine.requestFullscreen) throw new Error('rotation impossible');
      return racine.requestFullscreen().then(function () {
        pleinParNous = true;
        return tenter('landscape').catch(function (e) { document.exitFullscreen().catch(rien); throw e; });
      });
    }).then(function () { couche = true; });
  }
  function redresser() {
    couche = false;
    retenir(false);
    if (pleinParNous && document.fullscreenElement) document.exitFullscreen().catch(rien);
    pleinParNous = false;
    if (appli) tenter('portrait').catch(rien); else ecran.unlock();
  }

  // L'orientation voulue pour cette page, dans l'appli
  function appliquer() {
    if (!appli || document.visibilityState !== 'visible') return;
    if (!telephone) { tenter('any').catch(rien); return; }
    if (pageCouchee || couche || (atelier && retenu())) tenter('landscape').then(function () { couche = true; }).catch(rien);
    else tenter('portrait').catch(rien);
  }

  var atelier = telephone && !pageCouchee && ATELIERS.test(location.pathname);
  appliquer();
  document.addEventListener('visibilitychange', appliquer);
  document.addEventListener('fullscreenchange', function () {
    if (document.fullscreenElement) return;
    if (pleinParNous) { pleinParNous = false; couche = false; retenir(false); } // l'élève a quitté le plein écran
    appliquer();
  });

  if (pageCouchee && telephone) document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-coucher]') && droit()) coucher().catch(rien);
  }, true);

  if (!atelier) return;

  /* ── « Jouer couché » ── */
  function retirer() {
    if (!bouton) return;
    var b = bouton;
    bouton = null;
    b.style.opacity = '0';
    setTimeout(function () { b.remove(); }, 300);
  }
  // L'écran est resté vertical alors que le téléphone est couché : le bouton est tourné pour se lire dans ce sens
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
      coucher().then(function () { retenir(true); retirer(); }, function () {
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
      if (couche) redresser();
    } else if (!propose && proposer && !couche && droit() && document.visibilityState === 'visible') {
      propose = true; // une seule fois tant que le téléphone n'est pas redressé
      montrer(t === 'couche+');
    }
  });
})();
