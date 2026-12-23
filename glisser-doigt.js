/*
 * glisser-doigt.js — glisser-déposer au doigt et au stylet, et « toucher puis toucher ».
 *
 * Le glisser-déposer du navigateur (draggable="true") est fait pour la souris : sur
 * tablette, il demande au mieux un appui long. Ce script ajoute, sans rien changer
 * à la souris :
 *   - glisser directement au doigt : l'étiquette suit le doigt, la case visée s'éclaire,
 *     et la page défile quand on approche du bord de l'écran ;
 *   - toucher (ou cliquer) une étiquette, puis la case où la ranger ;
 *   - au clavier : Entrée ou Espace sur l'étiquette, puis sur la case.
 *
 * Utilisation, dans la page :
 *   <script src="glisser-doigt.js"></script>
 *   MelGlisser({
 *     objets: '.etiquette', cibles: '.case',              // sélecteurs CSS
 *     deposer: function (etiquette, laCase) { … },        // range l'étiquette dans la case
 *     retirer: function (laCase) { … },                   // facultatif : case touchée sans étiquette choisie
 *     actif:   function () { return true; }               // facultatif : false = exercice terminé
 *   });
 * Donner role="button" et tabindex="0" aux étiquettes et aux cases : le clavier marche,
 * et sauvegarde.js retient les touchers.
 */
(function () {
  'use strict';
  if (window.MelGlisser) return;
  var SEUIL = 6;       // px : en dessous, c'est un simple toucher
  var BORD = 70;       // px : zone de défilement en haut et en bas de l'écran

  window.MelGlisser = function (o) {
    var choisi = null, geste = null, finGlisser = 0;

    var css = document.createElement('style');
    // « * » aussi : une formule qui défile dans son cadre reprendrait le geste à son compte
    css.textContent = o.objets + ',' + o.objets + ' *{touch-action:none}' + o.objets + '{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}' +
      '.mel-gl-choisi{outline:3px solid #f59e0b!important;outline-offset:2px}' +
      '.mel-gl-vise{outline:3px solid #f59e0b!important;outline-offset:1px}' +
      '.mel-gl-fantome{position:fixed!important;margin:0!important;z-index:99999;pointer-events:none;opacity:.92;transform:scale(1.06);transition:none!important;box-shadow:0 8px 22px rgba(0,0,0,.28)}';
    (document.head || document.documentElement).appendChild(css);

    function actif() { return !o.actif || o.actif(); }
    function trouver(e, selecteur) { return e && e.closest ? e.closest(selecteur) : null; }
    function choisir(e) {
      if (choisi) { choisi.classList.remove('mel-gl-choisi'); choisi.removeAttribute('aria-pressed'); }
      choisi = e;
      if (e) { e.classList.add('mel-gl-choisi'); e.setAttribute('aria-pressed', 'true'); }
    }
    function deposer(objet, cible) { choisir(null); o.deposer(objet, cible); }

    /* ── Toucher (ou cliquer) l'étiquette, puis la case ── */
    document.addEventListener('click', function (ev) {
      if (Date.now() - finGlisser < 350) return;          // clic fantôme à la fin d'un glissement
      var objet = trouver(ev.target, o.objets), cible = trouver(ev.target, o.cibles);
      if ((!objet && !cible) || !actif()) return;
      if (choisi && !choisi.isConnected) choisi = null;
      if (objet) { choisir(objet === choisi ? null : objet); return; }
      if (choisi) { ev.stopPropagation(); deposer(choisi, cible); return; }   // même si l'on touche la croix d'une étiquette déjà rangée
      var bouton = trouver(ev.target, '[onclick]');
      if (bouton && cible.contains(bouton)) return;       // petite croix « retirer » : la page s'en occupe
      if (o.retirer) o.retirer(cible);
    }, true);
    document.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      if (!ev.target.matches || !ev.target.matches(o.objets + ',' + o.cibles)) return;
      ev.preventDefault(); ev.target.click();
    });

    /* ── Glisser au doigt ou au stylet (la souris garde le glisser-déposer du navigateur) ── */
    function viser(x, y) {
      // toute la pile sous le doigt : un bouton flottant (Menu, calculatrice) peut couvrir la case
      var c = null;
      document.elementsFromPoint(x, y).some(function (e) { c = trouver(e, o.cibles); return c; });
      if (c === geste.cible) return;
      if (geste.cible) geste.cible.classList.remove('mel-gl-vise');
      geste.cible = c;
      if (c) c.classList.add('mel-gl-vise');
    }
    function placer() {
      geste.fantome.style.left = (geste.x - geste.dx) + 'px';
      geste.fantome.style.top = (geste.y - geste.dy) + 'px';
      viser(geste.x, geste.y);
    }
    function defiler() {
      if (!geste || !geste.fantome) return;
      var bas = geste.y - (window.innerHeight - BORD), haut = BORD - geste.y;
      var pas = bas > 0 ? Math.min(14, bas / 4) : haut > 0 ? -Math.min(14, haut / 4) : 0;
      if (pas) { window.scrollBy({ top: pas, behavior: 'instant' }); viser(geste.x, geste.y); }
      requestAnimationFrame(defiler);
    }
    function commencer() {
      var r = geste.objet.getBoundingClientRect(), f = geste.objet.cloneNode(true);
      geste.dx = geste.x0 - r.left; geste.dy = geste.y0 - r.top;
      f.removeAttribute('id'); f.classList.remove('mel-gl-choisi'); f.classList.add('mel-gl-fantome');
      f.setAttribute('aria-hidden', 'true');
      f.style.width = r.width + 'px'; f.style.height = r.height + 'px';
      document.body.appendChild(f);
      geste.fantome = f; geste.opacite = geste.objet.style.opacity; geste.objet.style.opacity = '.35';
      choisir(null); requestAnimationFrame(defiler);
    }
    function finir(range) {
      var g = geste; if (!g) return;
      geste = null; g.objet.draggable = g.draggable;
      if (!g.fantome) return;
      g.fantome.remove(); g.objet.style.opacity = g.opacite;
      if (g.cible) g.cible.classList.remove('mel-gl-vise');
      finGlisser = Date.now();
      if (range && g.cible) deposer(g.objet, g.cible);
    }
    document.addEventListener('pointerdown', function (ev) {
      if (ev.pointerType === 'mouse' || geste || !ev.isPrimary) return;
      var objet = trouver(ev.target, o.objets);
      if (!objet || !actif()) return;
      geste = { id: ev.pointerId, objet: objet, x0: ev.clientX, y0: ev.clientY, x: ev.clientX, y: ev.clientY, cible: null, fantome: null, draggable: objet.draggable };
      objet.draggable = false;                            // sinon l'appui long du navigateur prend la main
    });
    document.addEventListener('pointermove', function (ev) {
      if (!geste || ev.pointerId !== geste.id) return;
      geste.x = ev.clientX; geste.y = ev.clientY;
      if (!geste.fantome) {
        if (Math.hypot(geste.x - geste.x0, geste.y - geste.y0) < SEUIL) return;
        commencer();
      }
      placer();
    });
    document.addEventListener('pointerup', function (ev) { if (geste && ev.pointerId === geste.id) finir(true); });
    document.addEventListener('pointercancel', function (ev) { if (geste && ev.pointerId === geste.id) finir(false); });
    document.addEventListener('contextmenu', function (ev) { if (geste) ev.preventDefault(); });
  };
})();
