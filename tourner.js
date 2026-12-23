/*
 * tourner.js — « Tu peux aussi tourner ton téléphone ».
 *
 * Certains ateliers ont une disposition faite pour le téléphone couché. Cette petite étiquette
 * le signale une seule fois, sur téléphone tenu droit, puis s'efface toute seule. Elle n'oblige à rien.
 *
 *   Tourner.proposer(nom, cadre, libre)
 *     nom    identifiant de l'atelier (l'étiquette ne revient pas pour ce nom)
 *     cadre  élément positionné dans lequel l'étiquette se place, en bas au milieu
 *     libre  fonction : vrai si rien d'autre n'occupe l'écran (tutoriel, fenêtre…) ; sinon on attend la prochaine fois
 * Couleurs : --tourner-fond et --tourner-texte, à définir sur .tourner dans la page.
 */
(function () {
  'use strict';
  var DROIT = '(pointer:coarse) and (orientation:portrait) and (max-width:600px)';
  var attente = null, style = null;

  function lire(cle) { try { return localStorage.getItem(cle); } catch (e) { return '1'; } } // stockage interdit : on se tait
  function noter(cle) { try { localStorage.setItem(cle, '1'); } catch (e) {} }

  function habiller() {
    if (style) return;
    style = document.createElement('style');
    style.textContent =
      '.tourner{position:absolute;left:50%;bottom:14px;z-index:4;transform:translateX(-50%);display:flex;align-items:center;gap:9px;width:max-content;max-width:calc(100% - 24px);' +
      'padding:8px 15px 8px 11px;border:0;border-radius:999px;font-family:inherit;font-size:13.5px;font-weight:600;line-height:1.3;text-align:left;cursor:pointer;' +
      'background:var(--tourner-fond,#2a2420);color:var(--tourner-texte,#fff);box-shadow:0 6px 20px rgba(0,0,0,.28);animation:tournerVient .35s ease both}' +
      '.tourner.part{opacity:0;transition:opacity .4s}' +
      '.tourner svg{width:24px;height:24px;flex:none;animation:tournerTel 2.4s ease-in-out .5s 2 both}' +
      '@keyframes tournerVient{from{opacity:0;transform:translate(-50%,8px)}to{opacity:1;transform:translate(-50%,0)}}' +
      '@keyframes tournerTel{0%,15%{transform:rotate(0)}45%,75%{transform:rotate(-90deg)}100%{transform:rotate(0)}}' +
      '@media (prefers-reduced-motion:reduce){.tourner,.tourner svg{animation:none}}';
    document.head.appendChild(style);
  }

  function montrer(cadre) {
    habiller();
    var b = document.createElement('button'), droit = matchMedia(DROIT), fini = false;
    b.type = 'button';
    b.className = 'tourner';
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="7" y="2.5" width="10" height="19" rx="2.4"/><path d="M11 18.5h2"/></svg><span>Tu peux aussi tourner ton téléphone</span>';
    function partir() {
      if (fini) return;
      fini = true;
      clearInterval(veille);
      b.classList.add('part');
      setTimeout(function () { b.remove(); }, 450);
    }
    // on s'efface au toucher, au bout de 7 secondes, ou dès que le téléphone est couché
    var debut = Date.now(), veille = setInterval(function () { if (!droit.matches || Date.now() - debut > 7000) partir(); }, 250);
    b.addEventListener('click', partir);
    cadre.appendChild(b);
  }

  window.Tourner = {
    proposer: function (nom, cadre, libre) {
      var cle = 'mel_tourner_' + nom;
      clearTimeout(attente);
      if (!cadre || !window.matchMedia || !matchMedia(DROIT).matches || lire(cle)) return;
      attente = setTimeout(function () {
        if (!matchMedia(DROIT).matches || !cadre.getClientRects().length || (libre && !libre())) return;
        noter(cle);
        montrer(cadre);
      }, 1200);
    }
  };
})();
