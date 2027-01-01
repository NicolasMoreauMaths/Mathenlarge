/*
 * largeur-mobile.js — garde-fou contre les pages plus larges que l'écran.
 *
 * Sur téléphone ou tablette, si la page dépasse à droite (on peut la faire
 * glisser de gauche à droite), le script cherche les éléments responsables
 * et corrige seulement ceux-là, du plus doux au plus fort :
 *   - texte qui refuse d'aller à la ligne (titres en « nowrap ») ;
 *   - formule KaTeX ou MathJax trop longue : elle défile dans son cadre ;
 *   - tableau trop large : il défile dans un cadre ;
 *   - image, dessin SVG, vidéo : réduits à la largeur disponible ;
 *   - grille de cartes : une seule colonne ;
 *   - rangée d'éléments (flex) : passage à la ligne ;
 *   - en dernier recours : largeur limitée, contenu qui défile.
 * Rien n'est touché si la page tient dans l'écran, ni sur ordinateur.
 * Une page peut le refuser avec <html data-largeur="libre">.
 * La vérification est refaite après un clic, un changement d'orientation ou
 * une modification de la page (correction ouverte, exercice généré…).
 */
/* Exerciseurs : écriture mathématique dans les champs de saisie (voir saisie-maths.js) */
/* Scripts communs à toutes les pages, chargés d'ici pour ne pas avoir à modifier chaque page :
   - confort.js : réglages de confort de lecture choisis sur l'accueil (police, taille, espacement…) ;
   - navigation-fiches.js : petite barre en bas des fiches (activité suivante, retour au chapitre) ;
   - traduction.js : pour les élèves allophones, menu, leçons et fiches traduits dans la langue choisie ;
   - interroge-moi.js : sur les leçons, le bouton « Interroge-moi » (mots et formules cachés) ;
   - tableau-fiche.js : sur les fiches d'exercices, la projection au tableau (pour le professeur) ;
   - icones-police.js : de vrais dessins à la place des emojis (leçons, fiches, exerciseurs) ;
   - orientation.js : l'appli reste verticale sur téléphone, sauf si l'élève tient à jouer couché. */
(function () {
  try {
    var moi = document.currentScript && document.currentScript.src;
    if (!moi) return;
    ['confort.js', 'navigation-fiches.js', 'traduction.js', 'orientation.js'].concat(/_lecon\d+\.html$/.test(location.pathname) ? ['interroge-moi.js'] : /_exercice\d+\.html$/.test(location.pathname) ? ['tableau-fiche.js'] : []).concat(/_(lecon|exercice|exerciseur)\d+\.html$/.test(location.pathname) ? ['icones-police.js'] : []).forEach(function (nom) {
      var s = document.createElement('script');
      s.src = moi.replace(/largeur-mobile\.js(\?.*)?$/, nom);
      (document.head || document.documentElement).appendChild(s);
    });
  } catch (e) {}
})();

/* Mode hors connexion : installé depuis n'importe quelle page, pas seulement l'accueil (un élève peut arriver par un
   lien direct ou un QR code). La page ouverte est gardée tout de suite, avec ses images et ses scripts. */
(function () {
  try {
    var moi = document.currentScript && document.currentScript.src, sw = navigator.serviceWorker;
    if (!moi || !sw || !/^http/.test(location.protocol) || sw.controller) return;
    if (navigator.connection && navigator.connection.saveData) return;   // économiseur de données : on n'ajoute rien
    sw.addEventListener('controllerchange', function () {
      var L = [location.href.split('#')[0]].concat(performance.getEntriesByType('resource').map(function (r) { return r.name; }));
      L.filter(function (u, i) { return u.indexOf(location.origin + '/') === 0 && L.indexOf(u) === i; })
        .forEach(function (u) { fetch(u).catch(function () {}); });
    }, { once: true });
    addEventListener('load', function () {
      setTimeout(function () { sw.register(moi.replace(/largeur-mobile\.js(\?.*)?$/, 'sw.js')).catch(function () {}); }, 3000);
    });
  } catch (e) {}
})();

(function () {
  try {
    if (window.__melSaisieMaths || !/exerciseur/i.test(location.pathname)) return;
    var moi = document.currentScript && document.currentScript.src;
    var s = document.createElement('script');
    s.src = moi ? moi.replace(/largeur-mobile\.js(\?.*)?$/, 'saisie-maths.js') : 'saisie-maths.js';
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {}
})();

/* Racines carrées et flèches de vecteurs : KaTeX les dessine avec un petit SVG. La règle
   « svg[viewBox]{height:auto} » de certaines pages, prévue pour les figures, les écrasait
   à une hauteur nulle : le signe √ disparaissait. On leur rend leur hauteur. */
(function () {
  try {
    if (document.getElementById('mel-katex-svg')) return;
    var s = document.createElement('style');
    s.id = 'mel-katex-svg';
    s.textContent = '.katex svg[viewBox]{height:inherit}';
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {}
})();

/* Écrans tactiles : quand on touche un champ dont le texte fait moins de 16 px,
   Safari (iPhone, iPad) zoome sur la page et ne dézoome pas. On remonte donc
   ces champs, et seulement eux, à 16 px. */
(function () {
  try {
    if (window.__melChamps16 || !window.matchMedia || !matchMedia('(pointer: coarse)').matches) return;
    window.__melChamps16 = true;
    var CHAMPS = 'input, textarea, select';
    var SANS_TEXTE = /^(checkbox|radio|range|file|color|hidden|button|submit|reset|image)$/;
    function agrandir(e) {
      if (SANS_TEXTE.test(e.type) || !(parseFloat(getComputedStyle(e).fontSize) < 16)) return;
      e.style.setProperty('font-size', '16px', 'important');
    }
    function tous() { minuterie = null; Array.prototype.forEach.call(document.querySelectorAll(CHAMPS), agrandir); }
    var minuterie = null;
    function bientot() { if (!minuterie) minuterie = setTimeout(tous, 60); }
    function demarrer() {
      tous();
      window.addEventListener('load', bientot);
      if (typeof MutationObserver === 'function') new MutationObserver(bientot).observe(document.body, { childList: true, subtree: true });
      // Champ qui viendrait d'apparaître : corrigé au moment où on le touche, avant le zoom.
      document.addEventListener('pointerdown', function (ev) {
        var e = ev.target.closest && ev.target.closest(CHAMPS);
        if (e) agrandir(e);
      }, true);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
    else demarrer();
  } catch (e) {}
})();

/* Leçons, bouton « Afficher toutes les corrections » : tout ouvrir d'un coup figeait la page
   (jusqu'à une seconde et demie sur un téléphone lent, à cause des formules). Les corrections
   proches de l'écran s'ouvrent tout de suite, les suivantes une par une, image après image. */
(function () {
  try {
    var attente = [], prevu = 0;
    function suivante() {
      prevu = 0;
      if (!attente.length) return;
      attente.shift().classList.remove('mel-attend');
      if (attente.length) prevu = requestAnimationFrame(suivante);
    }
    function toutes() { while (attente.length) attente.shift().classList.remove('mel-attend'); }
    document.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('button[onclick*="showAll"]');
      if (!b) return;
      toutes();
      if (!document.getElementById('mel-attend')) {
        var s = document.createElement('style');
        s.id = 'mel-attend';
        s.textContent = '.corr-body.mel-attend{display:none!important}';
        document.head.appendChild(s);
      }
      var limite = innerHeight * 1.5;
      attente = Array.prototype.filter.call(document.querySelectorAll('.corr-body'), function (c) {
        return !c.offsetHeight && c.parentElement.getBoundingClientRect().top > limite;
      });
      attente.forEach(function (c) { c.classList.add('mel-attend'); });
      if (attente.length && !prevu) prevu = requestAnimationFrame(function () { prevu = requestAnimationFrame(suivante); });
    }, true);
    window.addEventListener('beforeprint', toutes);   // à l'impression, tout est là d'un coup
  } catch (e) {}
})();

/* Vieux navigateurs (iPad et iPhone avant iOS 16.2) : ils ignorent toute couleur
   écrite avec color-mix(), et des fonds disparaissent. On la remplace par la
   couleur dominante du mélange. Les teintes légères (moins de 70 % d'une couleur
   mêlée à du transparent) deviennent transparentes : le texte reste lisible. */
(function () {
  // Coupe un texte sur le séparateur, sans entrer dans les parenthèses.
  function couper(texte, separateur) {
    var morceaux = [], niveau = 0, m = '';
    for (var i = 0; i < texte.length; i++) {
      var c = texte.charAt(i);
      if (c === '(') niveau++;
      if (c === ')') niveau--;
      if (!niveau && separateur.test(c)) { morceaux.push(m); m = ''; } else m += c;
    }
    morceaux.push(m);
    return morceaux.map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function lire(arg) {
    var r = { couleur: '', part: null };
    couper(arg, /\s/).forEach(function (x) {
      if (/^[\d.]+%$/.test(x)) r.part = parseFloat(x);
      else if (!r.couleur) r.couleur = x;
    });
    return r;
  }
  function sansMelange(css) {
    var debut;
    // Le dernier color-mix( du texte n'en contient pas d'autre : on part donc de la fin.
    while ((debut = css.lastIndexOf('color-mix(')) >= 0) {
      var i = debut + 10, niveau = 1;
      for (; i < css.length && niveau; i++) { var c = css.charAt(i); if (c === '(') niveau++; else if (c === ')') niveau--; }
      var args = couper(css.slice(debut + 10, i - 1), /,/), choix = 'transparent';
      if (args.length === 3) {
        var a = lire(args[1]), b = lire(args[2]);
        var part = a.part !== null ? a.part : b.part !== null ? 100 - b.part : 50;
        if (b.couleur === 'transparent') choix = part >= 70 ? a.couleur : 'transparent';
        else if (a.couleur === 'transparent') choix = part <= 30 ? b.couleur : 'transparent';
        else choix = part >= 50 ? a.couleur : b.couleur;
      }
      css = css.slice(0, debut) + choix + css.slice(i);
    }
    return css;
  }
  window.__melSansMelange = sansMelange;   // pour les vérifications
  try {
    if (!window.CSS || !CSS.supports || CSS.supports('color', 'color-mix(in srgb, red 50%, blue)')) return;
    var convertir = function () {
      Array.prototype.forEach.call(document.querySelectorAll('style'), function (s) {
        if (s.textContent.indexOf('color-mix(') >= 0) s.textContent = sansMelange(s.textContent);
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', convertir);
    else convertir();
  } catch (e) {}
})();

(function () {
  'use strict';
  if (window.__melLargeur) return;

  var LARGEUR_MAX = 820; // au-delà : ordinateur, on ne touche à rien
  var TOL = 1;
  var NIVEAU = typeof WeakMap === 'function' ? new WeakMap() : null;
  var enCours = false;

  function racine() { return document.documentElement; }
  function actif() {
    var h = racine();
    return h.getAttribute('data-largeur') !== 'libre' && h.clientWidth <= LARGEUR_MAX && !h.classList.contains('mel-print');
  }
  function deborde() {
    var h = racine(), b = document.body;
    return Math.max(h.scrollWidth, b ? b.scrollWidth : 0) > h.clientWidth + TOL;
  }

  function cs(e) { return getComputedStyle(e); }

  // Un élément est « contenu » si un ancêtre le rogne ou le fait défiler
  // (en tenant compte des éléments en position absolue), ou s'il est fixe.
  function contenu(e) {
    var pos = cs(e).position;
    if (pos === 'fixed') return true;
    for (var a = e.parentElement; a && a !== document.body && a !== racine(); a = a.parentElement) {
      var s = cs(a);
      var conteneur = s.position !== 'static' || s.transform !== 'none';
      if (pos === 'absolute' && !conteneur) continue;
      if (s.overflowX !== 'visible') return true;
      if (s.position === 'fixed') return true;
      pos = s.position;
    }
    return false;
  }

  function hors(e, W) {
    var r = e.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return false;
    // Seul ce qui dépasse à droite fait défiler la page (à gauche, c'est perdu).
    return r.right + (window.pageXOffset || 0) > W + TOL;
  }

  // Éléments qui dépassent alors que leur parent tient dans l'écran.
  function coupables() {
    var W = racine().clientWidth, liste = [];
    var tous = document.body.getElementsByTagName('*');
    for (var i = 0; i < tous.length; i++) {
      var e = tous[i];
      if (/^(SCRIPT|STYLE|NOSCRIPT|BR|OPTION|TEMPLATE)$/.test(e.tagName)) continue;
      if (!hors(e, W)) continue;
      var s = cs(e);
      if (s.display === 'none' || s.visibility === 'hidden') continue;
      if (contenu(e)) continue;
      var p = e.parentElement;
      if (p && p !== document.body && hors(p, W) && !contenu(p)) continue;
      liste.push(e);
      if (liste.length > 40) break;
    }
    // Texte qui sort de sa boîte (mot très long, ligne de code…).
    if (liste.length < 40) {
      var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
      var rg = document.createRange(), t, vus = [];
      while ((t = tw.nextNode())) {
        if (!/\S/.test(t.nodeValue)) continue;
        var pe = t.parentElement;
        if (!pe || vus.indexOf(pe) >= 0 || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(pe.tagName)) continue;
        rg.selectNodeContents(t);
        var rr = rg.getBoundingClientRect();
        if (rr.right + (window.pageXOffset || 0) <= W + TOL) continue;
        vus.push(pe);
        if (contenu(pe) || liste.some(function (x) { return x === pe || x.contains(pe) || pe.contains(x); })) continue;
        var ps = cs(pe);
        if (ps.display === 'none' || ps.visibility === 'hidden') continue;
        pe.__melTexte = true;
        liste.push(pe);
        if (liste.length > 40) break;
      }
    }
    return liste;
  }

  function niveau(e) { return NIVEAU ? (NIVEAU.get(e) || 0) : +(e.getAttribute('data-mel-l') || 0); }
  function monter(e) { var n = niveau(e) + 1; if (NIVEAU) NIVEAU.set(e, n); else e.setAttribute('data-mel-l', n); return n; }

  function defiler(e) {
    e.style.maxWidth = '100%';
    e.style.setProperty('overflow-x', 'auto', 'important');   // certaines pages imposent « visible »
    e.style.webkitOverflowScrolling = 'touch';
  }

  function texteNowrap(e) {
    var s = cs(e);
    if (s.whiteSpace !== 'nowrap' && s.whiteSpace !== 'pre') return false;
    if (!/\S/.test(e.textContent || '')) return false;
    if (e.closest('.katex,mjx-container,svg,pre,code,table')) return false;
    return true;
  }

  // Formule KaTeX ou MathJax trop longue : elle défile dans son cadre.
  // Renvoie l'élément rendu défilant, ou null si e n'est pas une formule.
  function formule(e) {
    // Emballage sans classe créé par auto-render autour d'une formule
    // (on descend tant que l'élément n'a qu'un enfant et pas d'autre texte).
    var f = e;
    while (f.children.length === 1 && !/\S/.test((f.textContent || '').replace(f.firstElementChild.textContent, ''))) {
      f = f.firstElementChild;
      if (f.matches('.katex,.katex-display,mjx-container')) { e = f; break; }
    }
    var d = e.matches('.katex-display') ? e : null;
    var k = e.closest('.katex');
    if (k && (e.classList.contains('katex-mathml') || e.closest('.katex-mathml'))) { k.style.position = 'relative'; return k; }
    if (!d && k) d = k.closest('.katex-display');
    if (d) { defiler(d); d.style.overflowY = 'hidden'; d.style.position = 'relative'; return d; }
    if (k) {
      k.style.display = 'inline-block'; k.style.verticalAlign = 'middle';
      defiler(k); k.style.overflowY = 'hidden'; k.style.position = 'relative'; k.style.paddingBottom = '2px';
      return k;
    }
    var m = e.closest('mjx-container');
    if (m) {
      if (m.getAttribute('display') !== 'true') m.style.display = 'inline-block';
      defiler(m); m.style.overflowY = 'hidden';
      return m;
    }
    return null;
  }

  // Rangée (flex) sans retour à la ligne dont le parent direct est e.parentElement
  function rangee(p) {
    if (!p || p === document.body) return false;
    var s = cs(p);
    return /flex/.test(s.display) && /row/.test(s.flexDirection) && s.flexWrap === 'nowrap';
  }

  function corriger(e) {
    var tag = e.tagName.toUpperCase();
    // Élément écrasé à une largeur nulle au bout d'une rangée trop remplie (souvent une formule
    // dans un titre) : la rangée passe à la ligne, sinon il resterait invisible hors de l'écran.
    if (e.getBoundingClientRect().width === 0 && rangee(e.parentElement)) {
      e.parentElement.style.flexWrap = 'wrap';
      return true;
    }
    var fx = formule(e);
    if (fx) {
      // Formule dans un bloc qui interdit le retour à la ligne : elle ne peut pas
      // se réduire tant que ce bloc l'interdit.
      var haut = null;
      for (var b = fx.parentElement; b && b !== document.body; b = b.parentElement) {
        if (cs(b).whiteSpace !== 'nowrap') break;
        haut = b;
      }
      if (haut) haut.style.whiteSpace = 'normal';
      // Les boîtes entre la formule et l'élément signalé (souvent des
      // éléments flex) réclament toute la largeur de la formule : on les libère.
      if (e !== fx && e.contains(fx)) {
        for (var a = fx.parentElement; a && a !== e.parentElement; a = a.parentElement) {
          a.style.minWidth = '0';
          if (cs(a).display !== 'inline') a.style.maxWidth = '100%';
        }
      }
      return monter(fx) <= 3;
    }
    // Dessins SVG : on agit sur le dessin entier.
    if (e.ownerSVGElement) e = e.ownerSVGElement, tag = 'SVG';
    if (tag === 'CANVAS') return false; // dessin interactif : ne pas déformer
    var n = monter(e);
    if (n > 4) return false;

    if (tag === 'TABLE') {
      var p = e.parentElement;
      if (p && p.getAttribute('data-mel-defil') === '1') { defiler(p); return true; }
      var boite = document.createElement('div');
      boite.setAttribute('data-mel-defil', '1');
      boite.style.cssText = 'max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;';
      e.parentNode.insertBefore(boite, e);
      boite.appendChild(e);
      return true;
    }
    if (tag === 'IMG' || tag === 'VIDEO' || tag === 'SVG' || tag === 'IFRAME' || tag === 'OBJECT' || tag === 'EMBED') {
      e.style.maxWidth = '100%';
      e.style.minWidth = '0';
      if (tag === 'IMG' || tag === 'VIDEO' || (tag === 'SVG' && e.getAttribute('viewBox'))) e.style.height = 'auto';
      if (n > 1) { e.style.width = '100%'; }
      return true;
    }
    if (tag === 'PRE' || (e.closest && e.closest('pre'))) { var pre = e.closest('pre'); defiler(pre); return true; }
    var p2 = e.parentElement, ps = p2 ? cs(p2) : null;
    if (n === 1) {
      if (texteNowrap(e)) {
        var ws = cs(e).whiteSpace, haut = e;
        while (haut.parentElement && haut.parentElement !== document.body && cs(haut.parentElement).whiteSpace === ws) haut = haut.parentElement;
        haut.style.whiteSpace = ws === 'pre' ? 'pre-wrap' : 'normal';
        return true;
      }
      if (e.__melTexte) { e.style.overflowWrap = 'anywhere'; e.style.wordBreak = 'break-word'; return true; }
      if (ps && /grid/.test(ps.display) && p2 !== document.body) {
        p2.style.gridTemplateColumns = 'minmax(0,1fr)';
        [].forEach.call(p2.children, function (c) { if (/span/.test(cs(c).gridColumnEnd) || cs(c).gridColumnStart !== 'auto') c.style.gridColumn = 'auto'; });
        return true;
      }
      if (ps && /flex/.test(ps.display) && /row/.test(ps.flexDirection) && ps.flexWrap === 'nowrap' && p2 !== document.body) {
        p2.style.flexWrap = 'wrap';
        return true;
      }
    }
    if (n <= 2) {
      e.style.maxWidth = '100%';
      e.style.minWidth = '0';
      e.style.boxSizing = 'border-box';
      e.style.overflowWrap = 'anywhere';
      return true;
    }
    defiler(e);
    return true;
  }

  function verifier() {
    if (enCours || !document.body || !actif() || !deborde()) return;
    enCours = true;
    try {
      var passe = 0;
      for (; passe < 8 && deborde(); passe++) {
        var liste = coupables();
        if (!liste.length) break;
        // D'abord les textes qui refusent d'aller à la ligne : c'est souvent
        // eux qui poussent leurs voisins (trait de titre, etc.).
        var textes = liste.filter(texteNowrap);
        if (textes.length) liste = textes;
        // Les éléments de largeur nulle sont poussés par un voisin : on attend.
        var pleins = liste.filter(function (e) { return e.getBoundingClientRect().width > 0; });
        if (pleins.length) liste = pleins;
        var change = false;
        liste.forEach(function (e) { if (corriger(e)) change = true; });
        if (!change) break;
      }
    } catch (err) { /* jamais bloquant */ }
    enCours = false;
    // Page très chargée : les 8 passes n'ont pas suffi, on repasse (5 fois au plus).
    if (passe >= 8 && relances < 5 && deborde()) { relances++; plusTard(300); }
  }
  var relances = 0;

  var minuterie = null;
  // Une seule vérification en attente à la fois : une page qui change sans
  // arrêt (chrono…) ne repousse pas la vérification indéfiniment.
  function plusTard(ms) {
    if (minuterie) return;
    minuterie = setTimeout(function () { minuterie = null; verifier(); }, ms || 250);
  }

  function demarrer() {
    verifier();
    setTimeout(verifier, 600);   // polices, formules et images arrivées
    setTimeout(verifier, 2000);
    window.addEventListener('load', function () { plusTard(100); });
    window.addEventListener('resize', function () { plusTard(300); });
    window.addEventListener('orientationchange', function () { plusTard(400); });
    document.addEventListener('click', function () { plusTard(450); }, true);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { plusTard(50); });
    if (typeof MutationObserver === 'function') {
      new MutationObserver(function () { if (!enCours) plusTard(400); })
        .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'open'] });
    }
  }
  // Pour les vérifications depuis la console : __melLargeur.coupables()
  window.__melLargeur = { coupables: coupables, verifier: verifier, contenu: contenu };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
})();
