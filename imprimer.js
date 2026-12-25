/* ═══════════════════════════════════════════════════════════════
   imprimer.js — Mathenlarge
   Ajoute un bouton « 🖨️ Imprimer » sur la page et une mise en page
   d'impression épurée (fond blanc, sans menus, boutons ni décor).
   - « Leçon seule »        : imprime sans les corrections
   - « Avec les corrections » : déplie toutes les corrections avant d'imprimer
   Ctrl+P (impression du navigateur) donne aussi la version épurée :
   une leçon s'imprime en entier, même les étapes pas encore dévoilées ;
   une feuille d'exercices s'imprime sans ses corrections.
   Contenu dévoilé petit à petit : voir ETAPES et CORRIGES plus bas. Une page
   peut aussi écouter « mel:imprimer » (detail.complet) et « mel:imprime-fini ».
   Utilisation : <script src="imprimer.js" defer></script>
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__melPrint) return;
  window.__melPrint = true;

  var ROOT = document.documentElement;

  /* ---------- Feuille de style d'impression ---------- */
  var css = [
    /* Bouton et menu (écran) */
    '.mel-print-wrap{position:fixed;bottom:28px;right:28px;z-index:10001;font-family:"DM Sans",system-ui,sans-serif;}',
    /* Si la calculatrice est présente, le bouton se place au-dessus d\'elle */
    'body:has(#calc-fab) .mel-print-wrap{bottom:96px;right:30px;}',
    '.mel-print-btn{display:flex;align-items:center;justify-content:center;width:48px;height:48px;background:#fff;color:#1e3a5f;border:2px solid #1e3a5f;border-radius:50%;padding:0;font:1.25rem/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 15px rgba(0,0,0,.15);}',
    '.mel-print-btn:hover,.mel-print-btn:focus-visible{background:#1e3a5f;color:#fff;outline:none;}',
    '.mel-print-menu{display:none;position:absolute;bottom:calc(100% + 8px);right:0;background:#fff;border:1px solid #d6d0c8;border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,.18);padding:6px;width:max-content;max-width:calc(100vw - 40px);}',
    '.mel-print-wrap.open .mel-print-menu{display:block;}',
    '.mel-print-menu button{display:block;width:100%;text-align:left;background:none;border:none;border-radius:8px;padding:9px 12px;font:600 .9rem/1.3 "DM Sans",system-ui,sans-serif;color:#2b2724;cursor:pointer;}',
    '.mel-print-menu .mel-print-title{padding:6px 12px 4px;font:700 .72rem/1.2 "DM Sans",system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#8a8380;}',
    '.mel-print-menu button small{display:block;font-weight:400;font-size:.75rem;color:#8a8380;}',
    '.mel-print-menu button:hover,.mel-print-menu button:focus-visible{background:#eef4fa;outline:none;}',
    '.mel-print-foot{display:none;}',
    /* Pendant la préparation, les corrections se déplient sans animation */
    'html.mel-corr .corr-body,html.mel-corr .corr-body *{transition:none!important;animation:none!important;}',
    /* Sur téléphone, le bouton ne flotte plus par-dessus la page (il s\'ajoutait
       au menu, à la calculatrice et aux onglets) : il se range en bas de page,
       juste avant le pied de page, discret mais toujours disponible. */
    '@media(max-width:600px){.mel-print-wrap,body:has(#calc-fab) .mel-print-wrap{position:relative;bottom:auto;right:auto;display:flex;justify-content:flex-end;margin:10px 0 0;clear:both;}.mel-print-wrap.mel-print-body{padding-right:20px;}body .mel-print-wrap.mel-print-beside{padding-right:88px;}body .mel-print-wrap.mel-print-beside .mel-print-menu{right:88px;}.mel-print-btn{width:44px;height:44px;font-size:1.15rem;border:1px solid #c9ced6;box-shadow:none;background:rgba(255,255,255,.85);}.mel-print-wrap.mel-print-body .mel-print-menu{right:20px;}}',
    /* Correctif : la règle « svg{max-width:100%} » de certaines pages
       faisait disparaître le symbole racine carrée (√) des formules KaTeX */
    '.katex svg{max-width:none!important;}',

    '@media print{',
    '@page{size:A4;margin:1cm 1.1cm;}',
    /* Fond blanc, texte noir, aucun effet */
    'html.mel-print,html.mel-print body{background:#fff!important;color:#000!important;}',
    /* Tout est réduit (comme un zoom à 72 %) : la mise en page reste celle
       d'un écran d'ordinateur, mais tient beaucoup moins de pages */
    'html.mel-print body{zoom:.72;overflow:visible!important;}',
    'html.mel-print *,html.mel-print *::before,html.mel-print *::after{box-shadow:none!important;text-shadow:none!important;animation:none!important;transition:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}',
    'html.mel-print *{-webkit-print-color-adjust:economy!important;print-color-adjust:economy!important;}',
    /* Les figures gardent leurs couleurs */
    'html.mel-print svg,html.mel-print svg *,html.mel-print canvas,html.mel-print img,html.mel-print .mel-keep-color,html.mel-print .mel-keep-color *,html.mel-print .reg,html.mel-print .reg *{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;}',
    /* En-tête de page : sobre */
    'html.mel-print .header,html.mel-print header,html.mel-print .hero{background:none!important;color:#000!important;padding:0 0 .3em!important;margin:0 0 .5em!important;border-bottom:2px solid #000!important;min-height:0!important;text-align:left!important;}',
    'html.mel-print .header::before,html.mel-print .header::after,html.mel-print header::before,html.mel-print header::after,html.mel-print .hero::before,html.mel-print .hero::after{display:none!important;}',
    'html.mel-print .header *,html.mel-print header *,html.mel-print .hero *{color:#000!important;opacity:1!important;}',
    'html.mel-print .header h1,html.mel-print header h1{font-size:18pt!important;}',
    /* Tout ce qui sert à naviguer ou à cliquer disparaît */
    'html.mel-print nav,html.mel-print button,html.mel-print .controls-bar,html.mel-print .ctrl-bar,html.mel-print .phase-nav,html.mel-print .progress-bar,html.mel-print .menu-btn,html.mel-print .btn-retour-flottant,html.mel-print .mel-print-wrap,html.mel-print .mel-hide-print,html.mel-print .reset-bar-btn,html.mel-print .guided-ctrls,html.mel-print .score-card,html.mel-print .quiz-score,html.mel-print .sommaire,html.mel-print .zoom-arrow,html.mel-print .zoom-arrow-down,html.mel-print #calc-fab,html.mel-print #calc-panel{display:none!important;}',
    /* Les nombres à surligner font partie de l'énoncé : ils restent */
    'html.mel-print button.marq{display:inline!important;border:0!important;background:none!important;padding:0!important;}',
    /* Retours « Bravo / Essaie encore » et indices : inutiles sur papier */
    'html.mel-print .fb,html.mel-print .feedback,html.mel-print .quiz-feedback,html.mel-print .quiz-fb,html.mel-print .hint-box,html.mel-print .hint-text,html.mel-print .hint-content{display:none!important;}',
    /* Contenu en plusieurs étapes / phases : tout est affiché */
    'html.mel-print .phase{display:block!important;opacity:1!important;transform:none!important;}',
    /* Mise en page : pleine largeur, espacements resserrés */
    'html.mel-print .container,html.mel-print main,html.mel-print .wrap,html.mel-print .wrapper{max-width:none!important;width:auto!important;padding:0!important;margin:0!important;}',
    'html.mel-print .card,html.mel-print .block,html.mel-print .ex-block,html.mel-print .exo-block,html.mel-print .carte,html.mel-print .method-box,html.mel-print .formula-box,html.mel-print .solution-box,html.mel-print .def-box,html.mel-print .prop-box{background:#fff!important;border:1px solid #999!important;border-radius:6px!important;margin:.35em 0!important;padding:.5em .8em!important;}',
    /* Seuls les petits blocs (marqués par le script) ne sont jamais coupés en deux ;
       les grands peuvent l\'être, pour éviter les pages à moitié vides */
    'html.mel-print .mel-keep{break-inside:avoid;page-break-inside:avoid;}',
    'html.mel-print h1,html.mel-print h2,html.mel-print h3,html.mel-print .section-title,html.mel-print .phase-title{margin-top:.7em!important;margin-bottom:.3em!important;}',
    'html.mel-print h1,html.mel-print h2,html.mel-print h3,html.mel-print h4,html.mel-print .section-title,html.mel-print .phase-title{break-after:avoid;page-break-after:avoid;color:#000!important;}',
    'html.mel-print p,html.mel-print li{orphans:3;widows:3;}',
    'html.mel-print svg,html.mel-print img,html.mel-print canvas,html.mel-print table,html.mel-print figure{max-width:100%!important;}',
    'html.mel-print [style*="position:sticky"],html.mel-print [style*="position: sticky"]{position:static!important;}',
    /* Champs de réponse : une ligne à compléter */
    'html.mel-print input[type="text"],html.mel-print input[type="number"],html.mel-print input:not([type]),html.mel-print textarea{background:none!important;border:none!important;border-bottom:1px dotted #000!important;border-radius:0!important;color:#000!important;}',
    'html.mel-print input[type="range"],html.mel-print input[type="button"],html.mel-print input[type="submit"],html.mel-print select{display:none!important;}',
    'html.mel-print a{color:#000!important;text-decoration:none!important;}',
    'html.mel-print .mel-force-dark{color:#000!important;}',
    /* Pied de page avec l\'adresse */
    'html.mel-print .mel-print-foot{display:block!important;margin-top:1em;padding-top:.4em;border-top:1px solid #999;font-size:8.5pt;color:#555!important;text-align:right;}',

    /* Mode « leçon seule » : on cache les corrections */
    'html.mel-print.mel-nocorr .corr-body,html.mel-print.mel-nocorr .correction,html.mel-print.mel-nocorr .corrige,html.mel-print.mel-nocorr .revealed-ans,html.mel-print.mel-nocorr .revealed-cell,html.mel-print.mel-nocorr .quiz-expl,html.mel-print.mel-nocorr .shape-answer{display:none!important;}',
    /* Mode « fiche de cours » : les exercices sont retirés */
    'html.mel-print .mel-hide-cours{display:none!important;}',
    /* Mode « avec corrections » : on les déplie toutes */
    'html.mel-print.mel-corr .corr-body,html.mel-print.mel-corr .correction,html.mel-print.mel-corr .corrige{display:block!important;max-height:none!important;height:auto!important;opacity:1!important;overflow:visible!important;visibility:visible!important;}',
    'html.mel-print.mel-corr .corr{height:auto!important;opacity:1!important;overflow:visible!important;}',
    'html.mel-print.mel-nocorr .corr,html.mel-print.mel-nocorr .qcm-expl{display:none!important;}',
    /* Questions repliées (« FAQ ») : la question est un bouton, il faut la garder */
    'html.mel-print .faq-btn{display:block!important;background:none!important;border:none!important;padding:.4em .8em 0!important;font-weight:700!important;color:#000!important;text-align:left!important;}html.mel-print .faq-icon{display:none!important;}html.mel-print .faq-body{display:block!important;border:none!important;padding:0 .8em .4em!important;}',
    /* Exemple à compléter : les lignes pointillées se voient sur le papier */
    'html.mel-print .pas .cahier{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;}',
    'html.mel-print.mel-corr .corr-body{padding:.6em .9em!important;border-left:3px solid #555!important;}',
    '}'
  ].join('\n');

  var style = document.createElement('style');
  style.id = 'mel-print-style';
  style.textContent = css;
  (document.head || ROOT).appendChild(style);

  /* ---------- Préparation / remise en état ---------- */
  var mode = null;          // 'nocorr' | 'corr' | null (Ctrl+P)
  var prepared = false;
  var kept = [];
  var BLOCKS = '.card,.block,.ex-block,.exo-block,.carte,.method-box,.formula-box,.solution-box,.def-box,.prop-box,.corr-body,svg,img,figure,table,tr,li';

  /* ---------- Contenu que la page ne montre que petit à petit ----------
     [ce qui est caché, classe à ajouter (« + ») ou à retirer (« - »)],
     ou l'attribut qui le cache (« hidden », ou « style » pour display:none).
     Tout est remis en place après l'impression (voir « retiens »). */
  var ETAPES = [            // les parties d'une page : toujours imprimées
    ['.step', '+active'], ['.section-body', '+open'], ['div.sb', '+open'],
    ['section.H,#s1.H,#s2.H,#s3.H', '-H'], ['section.panel[hidden],.stepblock[hidden]', 'hidden'],
    ['.step div[id^="ex1"],.step div[id^="s5"]', 'style']
  ];
  var CORRIGES = [          // les réponses : seulement « avec les corrections »
    ['.corr', '+show'], ['.quiz-expl', '+show'], ['.qcm-expl', '+show'], ['.pcard-detail', '+open'],
    ['#osResult[hidden]', 'hidden']
  ];

  function devoile(liste) {
    liste.forEach(function (l) {
      document.querySelectorAll(l[0]).forEach(function (el) {
        if (l[1] === 'hidden') el.hidden = false;
        else if (l[1] === 'style') el.style.display = '';
        else if (l[0] === '.corr' || getComputedStyle(el).display === 'none') {
          el.classList.toggle(l[1].slice(1), l[1].charAt(0) === '+');
        }
      });
    });
  }
  /* Exemples « Étape suivante » (blocs .pas) : tout écrits, ou tout à compléter */
  var PAS = '.pas[data-n]';
  function exemples(complets) {
    document.querySelectorAll(PAS).forEach(function (b) {
      b.classList.remove('anime');
      b.classList.toggle('lance', complets);
      b.querySelectorAll('[data-e],[data-b]').forEach(function (x) { x.classList.toggle('vu', complets); });
    });
  }

  /* Mémoire de la page : tout ce qui change d'aspect pendant l'impression est
     noté, puis remis dans l'ordre inverse. Ce que l'élève ou le professeur avait
     déjà ouvert le reste donc (hideAll() refermerait tout). */
  var memoire = null, notes = [], textes = [];
  function retiens() {
    notes = [];
    textes = [].map.call(document.querySelectorAll('button'), function (b) { return [b, b.innerHTML]; });
    memoire = new MutationObserver(function (l) { notes = notes.concat(l); });
    memoire.observe(document.body, { subtree: true, attributes: true, attributeOldValue: true,
      attributeFilter: ['class', 'style', 'hidden', 'open', 'aria-expanded', 'disabled'] });
  }
  function remets() {
    if (!memoire) return;
    notes = notes.concat(memoire.takeRecords());
    memoire.disconnect();
    memoire = null;
    for (var i = notes.length - 1; i >= 0; i--) {
      var n = notes[i];
      if (n.target.closest('.mel-print-wrap')) continue;
      if (n.oldValue === null) n.target.removeAttribute(n.attributeName);
      else n.target.setAttribute(n.attributeName, n.oldValue);
    }
    textes.forEach(function (t) { if (t[0].innerHTML !== t[1]) t[0].innerHTML = t[1]; });
    notes = []; textes = [];
  }

  /* Un petit bloc (moins d'un tiers de page environ) n'est jamais coupé en deux.
     Les grands peuvent l'être : sinon ils partent entiers à la page suivante
     et laissent des pages à moitié vides. */
  function markSmallBlocks() {
    kept.forEach(function (el) { el.classList.remove('mel-keep'); });
    kept = [];
    document.querySelectorAll(BLOCKS).forEach(function (el) {
      var h = el.getBoundingClientRect().height;
      if (h > 0 && h < 260 && !el.closest('svg')) {
        el.classList.add('mel-keep');
        kept.push(el);
      } else if (el.tagName === 'svg' || el.tagName === 'IMG') {
        el.classList.add('mel-keep');
        kept.push(el);
      }
    });
  }

  function luminance(rgb) {
    var m = rgb.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
    if (!m) return 0;
    if (m[4] !== undefined && parseFloat(m[4]) < 0.3) return 0; // presque transparent
    return (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) / 255;
  }

  /* Un texte blanc posé sur un fond coloré devient invisible quand le fond
     n'est pas imprimé : on le repasse en noir le temps de l'impression. */
  function fixLightText() {
    var all = document.body.getElementsByTagName('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.closest('svg') || el.closest('.mel-keep-color')) continue;
      var t = el.tagName;
      if (t === 'SCRIPT' || t === 'STYLE' || t === 'BR') continue;
      var hasText = false;
      for (var n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3 && n.nodeValue.trim()) { hasText = true; break; }
      }
      if (!hasText && t !== 'INPUT') continue;
      if (luminance(getComputedStyle(el).color) > 0.82) {
        el.classList.add('mel-force-dark');
      }
    }
  }

  function addFooter() {
    if (document.querySelector('.mel-print-foot')) return;
    var f = document.createElement('div');
    f.className = 'mel-print-foot';
    var url = location.host ? location.host + location.pathname : 'mathenlarge.fr';
    f.textContent = 'Mathenlarge — ' + url.replace(/^www\./, '');
    document.body.appendChild(f);
  }

  /* Certaines pages n'écrivent les formules d'un bloc qu'à son ouverture */
  function formules() {
    if (!window.renderMathInElement) return;
    var opts = { delimiters: [{ left: '\\(', right: '\\)', display: false }, { left: '\\[', right: '\\]', display: true }], throwOnError: false };
    /* global katexOpts */
    try { if (typeof katexOpts === 'object') opts = katexOpts; } catch (e) {}
    document.querySelectorAll('.faq-body,.corr,.quiz-expl,.qcm-expl,.corr-body,.correction,.step,section.H,section.panel').forEach(function (el) {
      if (/\\\(|\\\[/.test(el.textContent)) { try { window.renderMathInElement(el, opts); } catch (e) {} }
    });
  }

  function signale(nom, detail) {
    document.dispatchEvent(new CustomEvent(nom, { detail: detail || {} }));
  }

  function prepare() {
    if (prepared) return;
    prepared = true;
    retiens();
    if (!mode && isLecon) mode = 'corr';   // Ctrl+P sur une leçon : tout est imprimé
    ROOT.classList.add('mel-print');
    devoile(ETAPES);
    if (mode) exemples(mode !== 'nocorr');
    if (mode === 'nocorr' || mode === 'cours') ROOT.classList.add('mel-nocorr');
    if (mode === 'cours') {
      ROOT.classList.add('mel-cours');
      exerciseBlocks().forEach(function (el) { el.classList.add('mel-hide-cours'); });
    }
    if (mode === 'corr') {
      ROOT.classList.add('mel-corr');
      devoile(CORRIGES);
      /* La fonction « Tout afficher » de la page déplie aussi les
         corrections intégrées et y affiche les formules. */
      if (typeof window.showAll === 'function' && !document.querySelector('.exercise .correction')) {
        try { window.showAll(); } catch (e) {}
      }
      document.querySelectorAll('details:not([open])').forEach(function (d) { d.open = true; });
    }
    formules();
    signale('mel:imprimer', { complet: mode === 'corr' || mode === 'cours' });
    addFooter();
    fixLightText();
    markSmallBlocks();
  }

  function restore() {
    if (!prepared) return;
    prepared = false;
    signale('mel:imprime-fini');
    remets();
    ROOT.classList.remove('mel-print', 'mel-nocorr', 'mel-corr', 'mel-cours');
    mode = null;
  }

  window.addEventListener('beforeprint', prepare);
  window.addEventListener('afterprint', restore);

  function printWith(m) {
    closeMenu();
    mode = m;
    prepare();
    /* Laisse au navigateur le temps d'appliquer les changements */
    setTimeout(function () {
      markSmallBlocks();   /* mesure une fois les corrections dépliées */
      window.print();
      /* Certains navigateurs mobiles n'envoient pas « afterprint » et préparent
         l'aperçu après coup : la page reste dépliée jusqu'au retour de l'élève. */
      setTimeout(function () {
        if (!prepared) return;
        var retour = function () {
          ['pointerdown', 'keydown', 'focus'].forEach(function (e) { window.removeEventListener(e, retour, true); });
          restore();
        };
        ['pointerdown', 'keydown', 'focus'].forEach(function (e) { window.addEventListener(e, retour, true); });
        setTimeout(retour, 60000);
      }, 1500);
    }, 120);
  }

  /* ---------- Bouton ---------- */
  var wrap, menu;
  function closeMenu() { if (wrap) wrap.classList.remove('open'); }

  /* Blocs d'exercices d'une leçon : repérés par leur étiquette
     (« Exercice », « À toi », « Entraîne-toi », « Quiz »…) */
  var MOT_EXO = /^(exercices?|à toi|a toi|entra[iî]ne|quiz|mini[- ]?quiz|bonus|d[ée]fi|teste[- ]toi|applique|auto[- ]?[ée]valuation|je m'entra[iî]ne|je m.exerce|exerce[- ]toi|challenge)\b/i;
  var CONTENEUR = '.block,.card,.ex-block,.exo-block,.exo,.exercise,.exercice,.carte,.box,.quiz-block,.quiz,[class*="block"],[class*="card"]';
  function exerciseBlocks() {
    var found = [];
    /* (les classes comme .ex-block servent parfois aux exemples : on se fie
       uniquement à l'étiquette affichée) */
    document.querySelectorAll('.quiz-block,.quiz-section,.quiz').forEach(function (el) { found.push(el); });
    document.querySelectorAll('[class*="tag"],[class*="label"],[class*="badge"]').forEach(function (t) {
      if (t.children.length > 3) return;
      var txt = (t.textContent || '').replace(/[^\p{L}\p{N}' -]/gu, ' ').replace(/\s+/g, ' ').trim();
      if (!txt || txt.length > 80 || !MOT_EXO.test(txt)) return;
      var box = t.parentElement && t.parentElement.closest(CONTENEUR);
      if (box && box !== document.body && !box.matches('.container,main,body')) found.push(box);
    });
    /* on ne garde que les plus extérieurs */
    return found.filter(function (el, i) {
      return found.indexOf(el) === i && !found.some(function (o) { return o !== el && o.contains(el); });
    });
  }
  var isLecon = /_lecon/i.test(location.pathname);

  function hasCorrections() {
    return !!document.querySelector('.corr-body,.correction,.corrige,.revealed-ans,.quiz-expl,details,.corr,.qcm-expl,' + PAS);
  }

  function buildButton() {
    if (document.querySelector('.mel-print-wrap')) return;
    wrap = document.createElement('div');
    wrap.className = 'mel-print-wrap';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mel-print-btn';
    btn.setAttribute('aria-label', 'Imprimer cette page');
    btn.title = 'Imprimer cette page (version papier, sans le décor du site)';
    btn.innerHTML = '<span aria-hidden="true">🖨️</span>';
    wrap.appendChild(btn);

    var avecCours = isLecon && exerciseBlocks().length > 0;
    var avecCorr = hasCorrections();
    var avecPas = isLecon && !!document.querySelector(PAS);
    function bouton(m, titre, aide) {
      return '<button type="button" role="menuitem" data-m="' + m + '">' + titre + '<small>' + aide + '</small></button>';
    }
    if (!avecCorr && !avecCours) {
      btn.addEventListener('click', function () { printWith('nocorr'); });
    } else {
      btn.setAttribute('aria-haspopup', 'true');
      btn.setAttribute('aria-expanded', 'false');
      menu = document.createElement('div');
      menu.className = 'mel-print-menu';
      menu.setAttribute('role', 'menu');
      menu.setAttribute('aria-label', 'Imprimer');
      menu.innerHTML =
        '<div class="mel-print-title" aria-hidden="true">🖨️ Imprimer</div>' +
        (avecCours ? bouton('cours', '📘 Fiche de cours', 'L\'essentiel à retenir, sans les exercices') : '') +
        bouton('nocorr', '📄 ' + (avecPas ? 'Leçon à compléter' : avecCours ? 'Leçon complète' : 'Sans les corrections'),
          avecPas ? 'Les exemples restent à remplir à la main' : avecCours ? 'Avec les exercices, sans leurs corrections' : 'Pour réviser ou s\'entraîner sur papier') +
        (avecCorr ? bouton('corr', avecPas ? '✅ Leçon complète' : '✅ Avec les corrections',
          avecPas ? 'Tout est écrit, exemples et corrections compris' : 'Tout, corrections dépliées') : '');
      wrap.appendChild(menu);
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = wrap.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      menu.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-m]');
        if (b) { e.stopPropagation(); printWith(b.getAttribute('data-m')); }
      });
      document.addEventListener('click', closeMenu);
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    }
    placeButton();
    if (window.matchMedia) {
      var mq = window.matchMedia(SMALL);
      if (mq.addEventListener) mq.addEventListener('change', placeButton);
      else if (mq.addListener) mq.addListener(placeButton);
    }
    /* La calculatrice peut s'ajouter après le bouton : on revérifie */
    /* (sans refermer le menu si on vient de l'ouvrir) */
    function replacer() { if (!wrap.classList.contains('open')) placeButton(); }
    window.addEventListener('load', function () { replacer(); setTimeout(replacer, 1500); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(replacer);
  }

  /* Ordinateur : bouton flottant en bas à droite (ajouté à la fin du body).
     Téléphone : bouton dans le cours de la page, juste avant le dernier
     pied de page s'il y en a un, sinon tout en bas. */
  var SMALL = '(max-width:600px)';
  function placeButton() {
    if (!wrap) return;
    closeMenu();
    var small = window.matchMedia && window.matchMedia(SMALL).matches;
    var foot = null;
    if (small) {
      var feet = document.querySelectorAll('footer');
      for (var i = feet.length - 1; i >= 0; i--) {
        if (feet[i].offsetParent !== null && !feet[i].closest('.mel-print-wrap')) { foot = feet[i]; break; }
      }
    }
    if (foot) {
      wrap.classList.remove('mel-print-last');
      if (wrap.nextSibling !== foot) foot.parentNode.insertBefore(wrap, foot);
    } else {
      wrap.classList.toggle('mel-print-last', !!small);
      if (wrap.parentNode !== document.body || wrap.nextSibling) document.body.appendChild(wrap);
    }
    /* posé directement dans le body (sans marge autour) : on le décolle du bord droit */
    wrap.classList.toggle('mel-print-body', !!small && wrap.parentNode === document.body);
    fitSpacing(small, foot);
  }

  /* Téléphone : le bouton se loge dans l'espace qui existait déjà entre le
     dernier bloc et le pied de page, au lieu d'en ajouter un nouveau. */
  function fitSpacing(small, foot) {
    wrap.style.marginTop = wrap.style.marginBottom = '';
    if (!small) { wrap.classList.remove('mel-print-beside'); return; }
    var prev = wrap.previousElementSibling;
    while (prev) {
      var ps = getComputedStyle(prev);
      if (prev.offsetHeight > 0 && ps.position !== 'fixed' && ps.position !== 'absolute') break;
      prev = prev.previousElementSibling;
    }
    if (prev) {
      var mb = parseFloat(getComputedStyle(prev).marginBottom) || 0;
      if (mb > 12) wrap.style.marginTop = (12 - mb) + 'px';
    }
    /* Tout en bas de page, sans pied de page : si rien ne réserve de place
       sous le contenu, le bouton se met à gauche de la calculatrice pour ne
       pas être caché par elle. */
    var beside = false;
    if (!foot && document.getElementById('calc-fab')) {
      beside = (parseFloat(getComputedStyle(document.body).paddingBottom) || 0) < 70;
    }
    wrap.classList.toggle('mel-print-beside', beside);
    if (!foot) wrap.style.marginBottom = '18px';
    if (foot) {
      var mt = parseFloat(getComputedStyle(foot).marginTop) || 0;
      if (mt > 12) wrap.style.marginBottom = (12 - mt) + 'px';
      /* pied de page trop court : la calculatrice cacherait le bouton
         une fois arrivé tout en bas */
      if (document.getElementById('calc-fab')) {
        var reste = document.documentElement.scrollHeight - (wrap.getBoundingClientRect().bottom + window.pageYOffset);
        if (reste < 84) wrap.classList.add('mel-print-beside');
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildButton);
  } else {
    buildButton();
  }
})();
