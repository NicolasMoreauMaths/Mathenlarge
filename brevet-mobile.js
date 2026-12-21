/* ============================================================
   brevet-mobile.js — Sujets de brevet confortables sur téléphone
   ------------------------------------------------------------
   À inclure AVANT corrections.js et indices.js (ils déplacent
   des blocs ; les figures doivent être repérées avant).

   1. FIGURES — Pour chaque carte .exercise, le script repère les figures de
   l'énoncé (les <img> hors correction et hors indices).
   Quand on lit un exercice et que sa figure est sortie de
   l'écran, un bouton « 📐 Figure » apparaît en bas à gauche :
     - un appui ouvre la figure en grand (zoom : pincer,
       double-tap ou boutons − / +) ;
     - « 📌 Épingler » garde la figure en bandeau en haut de
       l'écran pendant qu'on fait défiler l'exercice.
   Partager les figures d'une autre carte (ex. Partie B qui
   réutilise la figure de la Partie A) :
     <div class="exercise" id="card-ex4b" data-figures="card-ex4a">

   2. CHRONO COMPACT (écrans ≤ 600 px) — une seule ligne au lieu
      d'un grand bloc ; il ne reste collé en haut de l'écran que
      pendant qu'il tourne (ou est en pause).

   3. LARGEUR — formules, tableaux, images et titres trop larges
      ne font plus déborder la page sur téléphone.
   ============================================================ */
(function () {
  'use strict';
  if (window.__melFigures) return;
  window.__melFigures = true;

  var EXCLUS = '.correction, .correction-box, .correction-content, .hints-section, .hint-text, .cq-panel';
  var CLE_EPINGLE = 'melFigEpingle';

  var css = [
    '#mel-fig-fab{position:fixed;left:20px;bottom:24px;z-index:10002;display:flex;align-items:center;gap:.4rem;',
    'padding:0 1rem;height:48px;border:none;border-radius:999px;background:#1a7a6e;color:#fff;',
    'font:700 .95rem/1 "Source Sans 3",system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.25);cursor:pointer;',
    'transition:opacity .2s,transform .2s;opacity:0;transform:translateY(12px);pointer-events:none;}',
    '#mel-fig-fab.visible{opacity:1;transform:none;pointer-events:auto;}',
    '#mel-fig-fab .nb{background:#fff;color:#1a7a6e;border-radius:999px;min-width:1.3rem;height:1.3rem;',
    'display:inline-flex;align-items:center;justify-content:center;font-size:.75rem;padding:0 .3rem;}',
    '#mel-fig-fab:focus-visible,.mel-fig-btn:focus-visible{outline:3px solid #f3b33d;outline-offset:2px;}',

    /* Fenêtre plein écran */
    '#mel-fig-vue{position:fixed;inset:0;z-index:100010;background:rgba(20,22,28,.97);display:none;flex-direction:column;}',
    '#mel-fig-vue.ouvert{display:flex;}',
    '.mel-fig-barre{display:flex;align-items:center;gap:.5rem;padding:.6rem .75rem;padding-top:max(.6rem,env(safe-area-inset-top));',
    'color:#fff;font:600 .95rem/1.2 "Source Sans 3",system-ui,sans-serif;flex-shrink:0;}',
    '.mel-fig-titre{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.mel-fig-btn{flex-shrink:0;height:40px;min-width:40px;padding:0 .7rem;border:none;border-radius:10px;',
    'background:rgba(255,255,255,.14);color:#fff;font:700 1rem/1 "Source Sans 3",system-ui,sans-serif;cursor:pointer;}',
    '.mel-fig-btn:hover{background:rgba(255,255,255,.26);}',
    '.mel-fig-btn.actif{background:#f3b33d;color:#222;}',
    '.mel-fig-defil{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y;',
    'padding:.5rem .75rem 1.5rem;padding-bottom:max(1.5rem,env(safe-area-inset-bottom));}',
    '.mel-fig-item{margin:0 auto 1.25rem;width:100%;max-width:900px;}',
    '.mel-fig-item img{display:block;width:100%;height:auto;max-width:none!important;max-height:none!important;',
    'margin:0!important;background:#fff;border-radius:8px;box-shadow:none!important;border:none!important;}',
    '.mel-fig-item figcaption{color:#cfd3da;font:500 .85rem/1.3 "Source Sans 3",system-ui,sans-serif;text-align:center;margin-top:.4rem;}',
    '.mel-fig-aide{color:#9aa1ab;font:500 .78rem/1.3 "Source Sans 3",system-ui,sans-serif;text-align:center;margin:0 0 .75rem;}',

    /* Bandeau épinglé */
    '#mel-fig-bandeau{position:fixed;top:0;left:0;right:0;z-index:9998;display:none;background:#fff;',
    'border-bottom:2px solid #1a7a6e;box-shadow:0 4px 14px rgba(0,0,0,.18);padding-top:env(safe-area-inset-top);}',
    '#mel-fig-bandeau.ouvert{display:block;}',
    '.mel-fig-band-img{display:flex;justify-content:center;align-items:center;height:30vh;max-height:260px;padding:.35rem 2.6rem;cursor:zoom-in;}',
    /* sur ordinateur, « Menu » (.btn-retour-flottant, z-index 9999) reste en haut à gauche, au-dessus du bandeau */
    '@media(min-width:601px){body:has(.btn-retour-flottant) .mel-fig-band-img{padding-left:170px;padding-right:170px;}body:has(.btn-retour-flottant) .mel-fig-band-nav{top:auto;bottom:.4rem;transform:none;}}',
    '.mel-fig-band-img img{max-width:100%;max-height:100%;width:auto;height:auto;margin:0!important;border:none!important;box-shadow:none!important;}',
    '.mel-fig-band-outils{position:absolute;bottom:.3rem;right:.3rem;display:flex;flex-direction:column;gap:.3rem;}',
    '.mel-fig-band-outils .mel-fig-btn,.mel-fig-band-nav .mel-fig-btn{background:rgba(26,122,110,.12);color:#1a7a6e;height:34px;min-width:34px;padding:0 .4rem;}',
    '.mel-fig-band-nav{position:absolute;left:.3rem;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;align-items:center;gap:.2rem;',
    'font:700 .72rem/1 "Source Sans 3",system-ui,sans-serif;color:#1a7a6e;}',

    /* sur téléphone, « Menu » (.btn-retour-flottant) occupe déjà le coin bas-gauche */
    '@media(max-width:600px){#mel-fig-fab{left:20px;bottom:84px;height:46px;padding:0 .85rem;}.mel-fig-band-img{height:26vh;}}',

    /* Confort téléphone : formules et tableaux trop larges défilent dans leur cadre
       au lieu d'élargir toute la page (ce qui décalait aussi les boutons flottants). */
    '.katex-display{overflow-x:auto;overflow-y:hidden;max-width:100%;padding:.15em 0;position:relative;}',
    /* la copie MathML invisible de KaTeX est en position absolue : sans ancêtre positionné,
       elle échappe aux cadres défilants et élargit la page */
    '.katex{position:relative;}',
    '.mel-defil-x{overflow-x:auto;max-width:100%;-webkit-overflow-scrolling:touch;position:relative;}',
    '.mel-defil-x>table{margin-left:0;margin-right:0;}',
    /* lien direct vers un exercice (#card-…) : ne pas le cacher sous le chrono collé en haut */
    '.exercise{scroll-margin-top:110px;}',
    '@media(max-width:600px){.section-label{flex-wrap:wrap;row-gap:.3rem;}.section-label-text,.section-label-pts,.chrono-badge{white-space:normal!important;}.chrono-badge{flex-shrink:1;}}',

    /* Chrono compact sur téléphone */
    '@media(max-width:600px){',
    '.chrono-bar,.chrono-wrapper{padding:.4rem .65rem!important;gap:.35rem .6rem!important;border-radius:12px!important;margin-bottom:1rem!important;top:6px!important;}',
    '.chrono-wrapper.chrono-hidden{padding:0!important;margin:0!important;}',
    '.chrono-inner{gap:.3rem .6rem!important;}',
    '.chrono-label{display:none!important;}',
    '.chrono-icon,.chrono-bar>span:first-child{font-size:1.05rem!important;}',
    '.chrono-display{font-size:1.15rem!important;letter-spacing:.04em!important;}',
    '.chrono-progress-track,.chrono-track{width:70px!important;height:4px!important;margin-top:3px!important;}',
    '.chrono-btns,.chrono-buttons{margin-left:auto!important;gap:.3rem!important;}',
    '.chrono-btn,.chrono-bar .cb{padding:.32rem .6rem!important;font-size:.76rem!important;}',
    '.chrono-badge{flex-basis:100%;text-align:center;font-size:.6rem!important;padding:.1rem .5rem!important;letter-spacing:.04em!important;}',
    '.mel-chrono-repos{position:relative!important;top:auto!important;}',
    '}',
    '@media print{.katex-display,.mel-defil-x{overflow:visible!important;}}',
    '@media print{#mel-fig-fab,#mel-fig-vue,#mel-fig-bandeau{display:none!important;}}',
    'html.mel-print #mel-fig-fab,html.mel-print #mel-fig-vue,html.mel-print #mel-fig-bandeau{display:none!important;}'
  ].join('');

  function el(tag, attrs, texte) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (texte != null) e.textContent = texte;
    return e;
  }

  function lireEpingle() { try { return localStorage.getItem(CLE_EPINGLE) === '1'; } catch (e) { return false; } }
  function ecrireEpingle(v) { try { localStorage.setItem(CLE_EPINGLE, v ? '1' : '0'); } catch (e) {} }

  /* Tableaux plus larges que leur cadre : on les enveloppe dans un bloc
     qui défile horizontalement (une seule fois par tableau). */
  function encadrerTableaux() {
    [].forEach.call(document.querySelectorAll('.exercise table'), function (t) {
      if (t.closest('.mel-defil-x')) return;
      var parent = t.parentElement;
      var large = Math.max(t.offsetWidth, t.scrollWidth);
      if (!large || large <= parent.clientWidth + 1) return;
      var boite = document.createElement('div');
      boite.className = 'mel-defil-x';
      parent.insertBefore(boite, t);
      boite.appendChild(t);
    });
  }

  /* Chrono : collé en haut seulement s'il tourne ou est en pause
     (repéré par ses boutons « Pause », « Reprendre », « Abandonner », « Arrêter »). */
  function suivreChronos() {
    [].forEach.call(document.querySelectorAll('.chrono-bar, .chrono-wrapper'), function (c) {
      var boutons = c.querySelector('.chrono-btns, .chrono-buttons') || c;
      function maj() { c.classList.toggle('mel-chrono-repos', !/Pause|Reprendre|Abandonner|Arrêter/.test(boutons.textContent)); }
      maj();
      new MutationObserver(maj).observe(boutons, { childList: true, subtree: true, characterData: true });
    });
  }

  function init() {
    var cartes = [].slice.call(document.querySelectorAll('.exercise'));
    if (!cartes.length) return;
    var stylePage = el('style'); stylePage.textContent = css; document.head.appendChild(stylePage);
    suivreChronos();
    // Une image avec « max-width:500px » en style inline dépasse d'un écran de téléphone.
    // (téléphone uniquement : sur ordinateur, la mise en page reste strictement identique)
    if (window.matchMedia('(max-width:600px)').matches) [].forEach.call(document.querySelectorAll('.exercise img'), function (i) {
      var m = i.style.maxWidth;
      if (/^\d+(\.\d+)?px$/.test(m)) i.style.maxWidth = 'min(' + m + ', 100%)';
    });
    window.addEventListener('load', function () { encadrerTableaux(); setTimeout(encadrerTableaux, 800); });
    document.addEventListener('click', function () { setTimeout(encadrerTableaux, 450); });

    /* 1. Figures de l'énoncé de chaque carte */
    var propres = new Map();
    cartes.forEach(function (c) {
      var imgs = [].slice.call(c.querySelectorAll('img')).filter(function (i) { return !i.closest(EXCLUS); });
      propres.set(c, imgs);
    });
    var figures = new Map();
    cartes.forEach(function (c) {
      var liste = propres.get(c).slice();
      (c.getAttribute('data-figures') || '').split(/\s+/).forEach(function (id) {
        var autre = id && document.getElementById(id);
        if (autre && propres.has(autre)) liste = liste.concat(propres.get(autre));
      });
      var vus = {};
      liste = liste.filter(function (i) { var s = i.getAttribute('src'); if (vus[s]) return false; vus[s] = 1; return true; });
      if (liste.length) figures.set(c, liste);
    });
    if (!figures.size) return;


    /* 2. Bouton flottant */
    var fab = el('button', { id: 'mel-fig-fab', type: 'button', 'aria-label': 'Afficher la figure de l\u2019exercice' });
    var fabNb = el('span', { 'class': 'nb', 'aria-hidden': 'true' });
    fab.appendChild(el('span', { 'aria-hidden': 'true' }, '📐'));
    fab.appendChild(el('span', null, 'Figure'));
    fab.appendChild(fabNb);
    document.body.appendChild(fab);

    /* 3. Fenêtre plein écran */
    var vue = el('div', { id: 'mel-fig-vue', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Figure de l\u2019exercice' });
    var barre = el('div', { 'class': 'mel-fig-barre' });
    var titre = el('div', { 'class': 'mel-fig-titre' });
    var bMoins = el('button', { 'class': 'mel-fig-btn', type: 'button', 'aria-label': 'Dézoomer' }, '−');
    var bPlus = el('button', { 'class': 'mel-fig-btn', type: 'button', 'aria-label': 'Zoomer' }, '+');
    var bEpingle = el('button', { 'class': 'mel-fig-btn', type: 'button', 'aria-pressed': 'false', title: 'Garder la figure en haut de l\u2019écran' }, '📌 Épingler');
    var bFermer = el('button', { 'class': 'mel-fig-btn', type: 'button', 'aria-label': 'Fermer' }, '✕');
    [titre, bMoins, bPlus, bEpingle, bFermer].forEach(function (b) { barre.appendChild(b); });
    var defil = el('div', { 'class': 'mel-fig-defil' });
    vue.appendChild(barre); vue.appendChild(defil);
    document.body.appendChild(vue);

    /* 4. Bandeau épinglé */
    var bandeau = el('div', { id: 'mel-fig-bandeau', 'aria-label': 'Figure épinglée' });
    var bandImg = el('div', { 'class': 'mel-fig-band-img', title: 'Agrandir' });
    var bandOutils = el('div', { 'class': 'mel-fig-band-outils' });
    var bAgrandir = el('button', { 'class': 'mel-fig-btn', type: 'button', 'aria-label': 'Agrandir la figure' }, '⤢');
    var bDesepingle = el('button', { 'class': 'mel-fig-btn', type: 'button', 'aria-label': 'Désépingler la figure' }, '✕');
    bandOutils.appendChild(bAgrandir); bandOutils.appendChild(bDesepingle);
    var bandNav = el('div', { 'class': 'mel-fig-band-nav' });
    var bPrec = el('button', { 'class': 'mel-fig-btn', type: 'button', 'aria-label': 'Figure précédente' }, '‹');
    var bandCompte = el('span');
    var bSuiv = el('button', { 'class': 'mel-fig-btn', type: 'button', 'aria-label': 'Figure suivante' }, '›');
    bandNav.appendChild(bPrec); bandNav.appendChild(bandCompte); bandNav.appendChild(bSuiv);
    bandeau.appendChild(bandImg); bandeau.appendChild(bandOutils); bandeau.appendChild(bandNav);
    document.body.appendChild(bandeau);

    var courante = null;      // carte en cours de lecture
    var epingle = lireEpingle();
    var indexBandeau = 0;
    var zoom = 1;
    var ouvert = false;
    var etatHistorique = false;

    function legende(img) {
      var box = img.closest('.fig-box, figure');
      var cap = box && box.querySelector('.fig-caption, figcaption');
      return (cap && cap.textContent.trim()) || img.getAttribute('alt') || '';
    }
    function titreCarte(c) {
      var t = c.querySelector('.exercise-title, h2, h3');
      return t ? t.textContent.trim() : 'Figure';
    }

    /* --- Carte en cours de lecture et visibilité des figures --- */
    // Hauteur réservée au bandeau quand l'épingle est active (fixe, pour éviter
    // que l'apparition du bandeau ne change la carte détectée et ne le refasse disparaître).
    function hauteurBandeau() { return hautFixe() + (epingle ? Math.min(window.innerHeight * 0.3, 260) + 10 : 0); }

    // Le chrono des sujets reste collé en haut de l'écran : le bandeau se place dessous.
    var chronos = [].slice.call(document.querySelectorAll('.chrono-bar, .chrono-wrapper'));
    function hautFixe() {
      var h = 0;
      chronos.forEach(function (c) {
        if (getComputedStyle(c).position !== 'sticky') return;
        var r = c.getBoundingClientRect();
        if (r.height && r.top < 30 && r.bottom > 0) h = Math.max(h, Math.round(r.bottom) + 4);
      });
      return h;
    }

    function carteCourante() {
      var haut = hauteurBandeau();
      var ligne = haut + (window.innerHeight - haut) * 0.35;
      for (var i = 0; i < cartes.length; i++) {
        var r = cartes[i].getBoundingClientRect();
        if (r.top <= ligne && r.bottom >= ligne) return cartes[i];
      }
      return null;
    }
    function figureVisible(imgs) {
      var haut = hauteurBandeau(), bas = window.innerHeight;
      return imgs.some(function (i) {
        var r = i.getBoundingClientRect();
        if (!r.height) return false;
        var vis = Math.min(r.bottom, bas) - Math.max(r.top, haut);
        return vis >= Math.min(r.height, bas - haut) * 0.6;
      });
    }

    function majBandeau() {
      var imgs = courante && figures.get(courante);
      var montrer = epingle && !ouvert && imgs && !figureVisible(imgs);
      if (!montrer) { bandeau.classList.remove('ouvert'); return; }
      if (indexBandeau >= imgs.length) indexBandeau = 0;
      var src = imgs[indexBandeau].getAttribute('src');
      var actuelle = bandImg.firstChild;
      if (!actuelle || actuelle.getAttribute('src') !== src) {
        bandImg.textContent = '';
        bandImg.appendChild(el('img', { src: src, alt: imgs[indexBandeau].getAttribute('alt') || '' }));
      }
      var h = hautFixe();
      bandeau.style.top = h + 'px';
      bandeau.style.paddingTop = h ? '0' : '';
      bandNav.style.display = imgs.length > 1 ? '' : 'none';
      bandCompte.textContent = (indexBandeau + 1) + '/' + imgs.length;
      bandeau.classList.add('ouvert');
    }

    function maj() {
      var c = carteCourante();
      if (c !== courante) { courante = c; indexBandeau = 0; }
      var imgs = courante && figures.get(courante);
      majBandeau();
      var montrerFab = imgs && !ouvert && !bandeau.classList.contains('ouvert') && !figureVisible(imgs);
      fab.classList.toggle('visible', !!montrerFab);
      fab.tabIndex = montrerFab ? 0 : -1;
      if (imgs) {
        fabNb.textContent = imgs.length;
        fabNb.style.display = imgs.length > 1 ? '' : 'none';
      }
    }

    var enAttente = false;
    function planifier() {
      if (enAttente) return;
      enAttente = true;
      requestAnimationFrame(function () { enAttente = false; maj(); });
    }
    window.addEventListener('scroll', planifier, { passive: true });
    window.addEventListener('resize', planifier);
    document.addEventListener('click', function () { setTimeout(planifier, 450); }); // corrections qui s'ouvrent

    /* --- Fenêtre plein écran --- */
    function appliquerZoom(nouveau, cx, cy) {
      nouveau = Math.max(1, Math.min(4, nouveau));
      if (nouveau === zoom) return;
      var rect = defil.getBoundingClientRect();
      if (cx == null) { cx = rect.width / 2; cy = rect.height / 2; }
      var fx = (defil.scrollLeft + cx) / zoom, fy = (defil.scrollTop + cy) / zoom;
      zoom = nouveau;
      [].forEach.call(defil.querySelectorAll('.mel-fig-item'), function (it) {
        it.style.width = (zoom * 100) + '%';
        it.style.maxWidth = zoom === 1 ? '' : 'none';
      });
      defil.scrollLeft = fx * zoom - cx;
      defil.scrollTop = fy * zoom - cy;
      bMoins.disabled = zoom <= 1;
      bPlus.disabled = zoom >= 4;
    }

    function ouvrir(carte) {
      var imgs = carte && figures.get(carte);
      if (!imgs) return;
      defil.textContent = '';
      defil.appendChild(el('p', { 'class': 'mel-fig-aide' }, 'Pince ou double-tape pour zoomer'));
      imgs.forEach(function (i) {
        var fig = el('figure', { 'class': 'mel-fig-item' });
        fig.appendChild(el('img', { src: i.getAttribute('src'), alt: i.getAttribute('alt') || '' }));
        var l = legende(i);
        if (l) fig.appendChild(el('figcaption', null, l));
        defil.appendChild(fig);
      });
      titre.textContent = titreCarte(carte);
      zoom = 1; bMoins.disabled = true; bPlus.disabled = false;
      majBoutonEpingle();
      vue.classList.add('ouvert');
      document.documentElement.style.overflow = 'hidden';
      ouvert = true;
      try { history.pushState({ melFigure: true }, ''); etatHistorique = true; } catch (e) {}
      bFermer.focus();
      maj();
    }

    function fermer(depuisHistorique) {
      if (!ouvert) return;
      ouvert = false;
      vue.classList.remove('ouvert');
      document.documentElement.style.overflow = '';
      if (etatHistorique && !depuisHistorique) { etatHistorique = false; history.back(); }
      etatHistorique = false;
      maj();
      if (fab.classList.contains('visible')) fab.focus();
    }

    function majBoutonEpingle() {
      bEpingle.classList.toggle('actif', epingle);
      bEpingle.setAttribute('aria-pressed', epingle ? 'true' : 'false');
      bEpingle.textContent = epingle ? '📌 Épinglée' : '📌 Épingler';
    }

    fab.addEventListener('click', function () { ouvrir(courante); });
    bFermer.addEventListener('click', function () { fermer(false); });
    bPlus.addEventListener('click', function () { appliquerZoom(zoom * 1.5); });
    bMoins.addEventListener('click', function () { appliquerZoom(zoom / 1.5); });
    bEpingle.addEventListener('click', function () {
      epingle = !epingle; ecrireEpingle(epingle); majBoutonEpingle();
      if (epingle) fermer(false);
    });
    window.addEventListener('popstate', function () { if (ouvert) fermer(true); });
    document.addEventListener('keydown', function (e) {
      if (!ouvert) return;
      if (e.key === 'Escape') { e.preventDefault(); fermer(false); }
      else if (e.key === 'Tab') { // garder le focus dans la fenêtre
        var f = [].slice.call(barre.querySelectorAll('button:not([disabled])'));
        var i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    defil.addEventListener('click', function (e) { if (e.target === defil) fermer(false); });

    // Double-clic / double-tap : zoom ×2,5 ou retour à 1
    var dernierTap = 0;
    function basculer(x, y) {
      var r = defil.getBoundingClientRect();
      appliquerZoom(zoom > 1 ? 1 : 2.5, x - r.left, y - r.top);
    }
    defil.addEventListener('dblclick', function (e) { if (e.target.tagName === 'IMG') basculer(e.clientX, e.clientY); });

    // Pincer pour zoomer
    var pince = null;
    function dist(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }
    defil.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) {
        var r = defil.getBoundingClientRect();
        pince = { d: dist(e.touches), z: zoom,
          cx: (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left,
          cy: (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top };
      } else if (e.touches.length === 1 && e.target.tagName === 'IMG') {
        var t = Date.now();
        if (t - dernierTap < 300) { e.preventDefault(); basculer(e.touches[0].clientX, e.touches[0].clientY); dernierTap = 0; }
        else dernierTap = t;
      }
    }, { passive: false });
    defil.addEventListener('touchmove', function (e) {
      if (pince && e.touches.length === 2) {
        e.preventDefault();
        appliquerZoom(pince.z * dist(e.touches) / pince.d, pince.cx, pince.cy);
      }
    }, { passive: false });
    defil.addEventListener('touchend', function (e) { if (e.touches.length < 2) pince = null; });

    /* --- Bandeau épinglé --- */
    bandImg.addEventListener('click', function () { ouvrir(courante); });
    bAgrandir.addEventListener('click', function () { ouvrir(courante); });
    bDesepingle.addEventListener('click', function () { epingle = false; ecrireEpingle(false); maj(); });
    bPrec.addEventListener('click', function () {
      var n = (figures.get(courante) || []).length; if (!n) return;
      indexBandeau = (indexBandeau - 1 + n) % n; majBandeau();
    });
    bSuiv.addEventListener('click', function () {
      var n = (figures.get(courante) || []).length; if (!n) return;
      indexBandeau = (indexBandeau + 1) % n; majBandeau();
    });

    maj();
    // les images chargées en différé changent la mise en page
    [].forEach.call(document.querySelectorAll('img'), function (i) { if (!i.complete) i.addEventListener('load', planifier); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
