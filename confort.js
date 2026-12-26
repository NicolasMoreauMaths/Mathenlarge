/* ═══════════════════════════════════════════════════════════
   confort.js — Mathenlarge
   Réglages de confort de lecture, choisis une fois dans « Paramètres »
   (menu de l'accueil) et appliqués sur toutes les pages du site.

     police      : 'defaut' | 'lisible' (Atkinson Hyperlegible) | 'dys' (OpenDyslexic)
     taille      : 100 | 115 | 130   (en % de la taille normale du texte)
     espacement  : false | true      (lignes, lettres et mots plus espacés)
     animations  : true | false      (false = animations réduites)
     voix        : false | true      (lire à voix haute le texte sélectionné)

   Les réglages sont gardés dans le navigateur (« mathenlarge_confort »).
   Le script est chargé par largeur-mobile.js, présent sur toutes les pages.
   Les formules de maths (KaTeX, MathJax), le code et les dessins (SVG) ne
   sont jamais modifiés. Une page peut tout refuser : <html data-confort="non">.

   Depuis une page :  MelConfort.ouvrir()  ouvre le panneau des réglages.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.MelConfort) return;

  var CLE = 'mathenlarge_confort';
  var DEFAUT = { police: 'defaut', taille: 100, espacement: false, animations: true, voix: false };
  var racine = document.documentElement;
  var base = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
  var refuse = racine.getAttribute('data-confort') === 'non';

  function lire() {
    var r = {}, d = {};
    try { d = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) {}
    for (var k in DEFAUT) r[k] = (typeof d[k] === typeof DEFAUT[k]) ? d[k] : DEFAUT[k];
    if (['defaut', 'lisible', 'dys'].indexOf(r.police) < 0) r.police = 'defaut';
    if ([100, 115, 130].indexOf(r.taille) < 0) r.taille = 100;
    return r;
  }
  function ecrire(r) { try { localStorage.setItem(CLE, JSON.stringify(r)); } catch (e) {} }

  /* ---------- Feuille de style ---------- */
  // Tout le texte, sauf les formules, le code, les dessins et les icônes
  var SAUF = ':not(.katex):not(.katex *):not(mjx-container):not(mjx-container *):not(.MathJax):not(.MathJax *)' +
             ':not(pre):not(pre *):not(code):not(kbd):not(samp):not(svg):not(svg *):not(canvas)' +
             ':not([class*="mel-saisie"]):not([class*="mel-saisie"] *)';
  var POLICES = { lisible: '"Mel Lisible"', dys: '"Mel Dys"' };

  function fontFace(nom, fichier, graisse, style) {
    return '@font-face{font-family:"' + nom + '";src:url("' + base + 'polices/confort/' + fichier + '.woff2") format("woff2");' +
           'font-weight:' + graisse + ';font-style:' + style + ';font-display:swap}';
  }
  var CSS =
    fontFace('Mel Lisible', 'atkinson-hyperlegible-latin-400-normal', 400, 'normal') +
    fontFace('Mel Lisible', 'atkinson-hyperlegible-latin-400-italic', 400, 'italic') +
    fontFace('Mel Lisible', 'atkinson-hyperlegible-latin-700-normal', '600 900', 'normal') +
    fontFace('Mel Dys', 'opendyslexic-latin-400-normal', 400, 'normal') +
    fontFace('Mel Dys', 'opendyslexic-latin-400-italic', 400, 'italic') +
    fontFace('Mel Dys', 'opendyslexic-latin-700-normal', '600 900', 'normal') +
    'html[data-cf-police="lisible"] body, html[data-cf-police="lisible"] body *' + SAUF + '{font-family:"Mel Lisible",system-ui,sans-serif!important}' +
    'html[data-cf-police="dys"] body, html[data-cf-police="dys"] body *' + SAUF + '{font-family:"Mel Dys","Mel Lisible",system-ui,sans-serif!important}' +
    /* Taille : les pages écrites en « rem » suivent la taille de <html> */
    'html[data-cf-taille="115"]{font-size:115%!important}' +
    'html[data-cf-taille="130"]{font-size:130%!important}' +
    /* Espacement */
    'html[data-cf-espace] body *' + SAUF + '{letter-spacing:.03em!important;word-spacing:.1em!important}' +
    'html[data-cf-espace] body :is(p,li,dd,dt,td,th,blockquote,label,figcaption)' + SAUF + '{line-height:1.8!important}' +
    /* Animations réduites */
    'html[data-cf-calme] *, html[data-cf-calme] *::before, html[data-cf-calme] *::after{animation-duration:.001s!important;animation-delay:0s!important;' +
      'animation-iteration-count:1!important;transition-duration:.001s!important;transition-delay:0s!important;scroll-behavior:auto!important}';

  var style = null;
  function appliquer() {
    var r = lire();
    if (refuse) return r;
    var actif = r.police !== 'defaut' || r.taille !== 100 || r.espacement || !r.animations;
    if (actif && !style) {
      style = document.createElement('style');
      style.id = 'mel-confort';
      style.textContent = CSS;
      (document.head || racine).appendChild(style);
    }
    function attr(nom, val) { if (val) racine.setAttribute(nom, val); else racine.removeAttribute(nom); }
    attr('data-cf-police', r.police !== 'defaut' ? r.police : '');
    attr('data-cf-taille', r.taille !== 100 ? String(r.taille) : '');
    attr('data-cf-espace', r.espacement ? '1' : '');
    attr('data-cf-calme', r.animations ? '' : '1');
    voix(r.voix);
    tailleFixe(r.taille);
    // Le texte a changé de largeur : largeur-mobile.js revérifie que rien ne dépasse
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    return r;
  }

  /* ---------- Pages dont les tailles sont écrites en pixels ----------
     Le réglage de taille agrandit la taille de base de la page : il n'a aucun effet sur un texte
     dont la taille est fixée en pixels. Pour ceux-là, on mesure la taille d'origine et on écrit
     la taille agrandie directement sur l'élément. */
  var IGNORE = '.katex,mjx-container,.MathJax,svg,canvas,pre,code,script,style,.mel-cf,#mel-cf-fond';
  var tailleVoulue = 100, veilleTaille = null, minuteur = null, GRAND = 28;   // en pixels
  function aDuTexte(e) {
    if (/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.tagName)) return true;
    for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && /\S/.test(n.nodeValue)) return true;
    return false;
  }
  function retirerTailles() {
    var l = document.querySelectorAll('[data-mel-taille]');
    for (var i = 0; i < l.length; i++) {
      l[i].style.setProperty('font-size', l[i].getAttribute('data-mel-taille-avant') || '');
      if (!l[i].getAttribute('data-mel-taille-avant')) l[i].style.removeProperty('font-size');
      l[i].removeAttribute('data-mel-taille'); l[i].removeAttribute('data-mel-taille-avant');
    }
  }
  function fixerTailles() {
    minuteur = null;
    if (tailleVoulue === 100 || !document.body) return;
    var tous = document.body.getElementsByTagName('*'), l = [], i, e;
    for (i = 0; i < tous.length; i++) {
      e = tous[i];
      if (!e.hasAttribute('data-mel-taille') && aDuTexte(e) && !e.closest(IGNORE) && e.getClientRects().length) l.push(e);
    }
    if (!l.length) return;
    // Taille d'origine (réglage retiré un instant), puis taille avec le réglage
    var avant = [], apres = [];
    racine.removeAttribute('data-cf-taille');
    for (i = 0; i < l.length; i++) avant.push(parseFloat(getComputedStyle(l[i]).fontSize));
    racine.setAttribute('data-cf-taille', String(tailleVoulue));
    for (i = 0; i < l.length; i++) apres.push(parseFloat(getComputedStyle(l[i]).fontSize));
    var k = tailleVoulue / 100, change = false;
    for (i = 0; i < l.length; i++) {
      if (!avant[i] || apres[i] >= avant[i] * (1 + (k - 1) * 0.6)) continue;   // déjà agrandi
      if (avant[i] >= GRAND) continue;                                         // gros titre : déjà lisible
      l[i].setAttribute('data-mel-taille', '1');
      l[i].setAttribute('data-mel-taille-avant', l[i].style.getPropertyValue('font-size'));
      l[i].style.setProperty('font-size', (Math.round(Math.min(avant[i] * k, GRAND + 4) * 10) / 10) + 'px', 'important');
      change = true;
    }
    if (change) reverifierLargeur();
  }
  // Le texte agrandi peut dépasser de l'écran : le garde-fou de largeur-mobile.js repasse,
  // tout de suite puis une fois la page stabilisée.
  var minuteurLargeur = null;
  function reverifierLargeur() {
    function passer() { try { if (window.__melLargeur) window.__melLargeur.verifier(); } catch (err) {} }
    passer();
    clearTimeout(minuteurLargeur);
    minuteurLargeur = setTimeout(function () { passer(); setTimeout(passer, 1200); }, 500);
  }
  function tailleFixe(taille) {
    if (taille === tailleVoulue && taille === 100) return;
    tailleVoulue = taille;
    retirerTailles();
    if (taille === 100) { if (veilleTaille) { veilleTaille.disconnect(); veilleTaille = null; } return; }
    function lancer() {
      fixerTailles();
      if (!veilleTaille && window.MutationObserver) {
        // Les exerciseurs réécrivent leurs questions : on repasse après chaque changement
        veilleTaille = new MutationObserver(function () { if (!minuteur) minuteur = setTimeout(fixerTailles, 250); });
        veilleTaille.observe(document.body, { childList: true, subtree: true });
      }
    }
    if (document.readyState === 'complete') lancer();
    else window.addEventListener('load', function () { if (tailleVoulue !== 100) lancer(); }, { once: true });
  }

  /* ---------- Lecture à voix haute du texte sélectionné ---------- */
  var bouton = null, voixActive = false, parle = false;
  function texteChoisi() {
    var s = window.getSelection && window.getSelection();
    return s ? String(s).replace(/\s+/g, ' ').trim() : '';
  }
  function majBouton() {
    if (!bouton) return;
    var t = texteChoisi();
    bouton.hidden = !(voixActive && (parle || t.length > 1));
    bouton.textContent = parle ? '⏹ Arrêter' : '🔊 Lire';
    bouton.setAttribute('aria-label', parle ? 'Arrêter la lecture' : 'Lire à voix haute le texte sélectionné');
  }
  function voix(active) {
    voixActive = active && 'speechSynthesis' in window && !refuse;
    if (!voixActive) { if (bouton) { bouton.hidden = true; try { speechSynthesis.cancel(); } catch (e) {} } return; }
    if (bouton || !document.body) return;
    bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.hidden = true;
    bouton.style.cssText = 'position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:2147483600;border:none;cursor:pointer;' +
      'background:#1e1b4b;color:#fff;font:700 16px/1 system-ui,sans-serif;padding:13px 20px;border-radius:999px;box-shadow:0 8px 24px rgba(30,27,75,.4)';
    // garder la sélection quand on touche le bouton
    bouton.addEventListener('mousedown', function (e) { e.preventDefault(); });
    bouton.addEventListener('click', function () {
      if (parle) { speechSynthesis.cancel(); parle = false; majBouton(); return; }
      var t = texteChoisi();
      if (!t) return;
      var u = new SpeechSynthesisUtterance(t.slice(0, 3000));
      u.lang = 'fr-FR'; u.rate = 0.95;
      u.onend = u.onerror = function () { parle = false; majBouton(); };
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
      parle = true; majBouton();
    });
    document.body.appendChild(bouton);
    document.addEventListener('selectionchange', majBouton);
    window.addEventListener('pagehide', function () { try { speechSynthesis.cancel(); } catch (e) {} });
  }

  /* ---------- Panneau « Paramètres » ---------- */
  var CSS_PANNEAU =
    '.mel-cf-fond{position:fixed;inset:0;z-index:2147483000;background:rgba(20,18,35,.55);display:flex;align-items:center;justify-content:center;padding:14px}' +
    '.mel-cf{all:initial;display:block;box-sizing:border-box;width:min(520px,100%);max-height:calc(100dvh - 28px);overflow-y:auto;background:#fff;color:#2d2d3a;' +
      'border-radius:22px;padding:20px 20px 22px;box-shadow:0 24px 60px rgba(0,0,0,.35);font-family:Nunito,system-ui,sans-serif;font-size:16px;line-height:1.45}' +
    '.mel-cf *{box-sizing:border-box;font-family:inherit}' +
    '.mel-cf-haut{display:flex;align-items:center;gap:10px;margin-bottom:4px}' +
    '.mel-cf h2{all:unset;display:block;flex:1;font-size:1.35rem;font-weight:800;color:#5a3d9a}' +
    '.mel-cf-fermer{all:unset;cursor:pointer;width:44px;height:44px;border-radius:50%;background:#f3effb;color:#5a3d9a;font-size:1.4rem;text-align:center;line-height:44px}' +
    '.mel-cf-sous{display:block;color:#666675;font-size:.9rem;margin-bottom:14px}' +
    '.mel-cf fieldset{all:unset;display:block;margin:0 0 16px}' +
    '.mel-cf legend{all:unset;display:block;font-weight:800;font-size:.8rem;letter-spacing:.06em;text-transform:uppercase;color:#6b6b7b;margin-bottom:7px}' +
    '.mel-cf-choix{display:flex;flex-wrap:wrap;gap:8px}' +
    '.mel-cf-choix button{all:unset;box-sizing:border-box;cursor:pointer;flex:1 1 0;min-width:96px;min-height:48px;padding:8px 10px;border-radius:13px;border:2px solid #e6def7;background:#faf8fe;' +
      'text-align:center;font-weight:700;color:#2d2d3a;display:flex;flex-direction:column;justify-content:center;gap:1px}' +
    '.mel-cf-choix button small{font-weight:600;font-size:.72rem;color:#6b6b7b}' +
    '.mel-cf-choix button[aria-pressed="true"]{border-color:#7c5cbf;background:#7c5cbf;color:#fff}' +
    '.mel-cf-choix button[aria-pressed="true"] small{color:rgba(255,255,255,.85)}' +
    '.mel-cf-ligne{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:12px;width:100%;min-height:52px;padding:8px 12px;border-radius:13px;border:2px solid #e6def7;background:#faf8fe;margin-bottom:8px}' +
    '.mel-cf-ligne span.mel-cf-t{flex:1;font-weight:700}' +
    '.mel-cf-ligne span.mel-cf-t small{display:block;font-weight:600;font-size:.78rem;color:#6b6b7b}' +
    '.mel-cf-rubrique{display:block;font-weight:800;font-size:1.05rem;color:#5a3d9a;margin:4px 0 10px;padding-top:12px;border-top:2px solid #efe9fa}' +
    '.mel-cf-liste{cursor:default;flex-wrap:wrap}' +
    '.mel-cf-liste .mel-cf-t{flex:1 1 60%}' +
    '.mel-cf-liste select{flex:1 1 100%;margin-top:8px;min-height:44px;max-width:100%;padding:8px 10px;border-radius:10px;border:2px solid #7c5cbf;background:#fff;color:#2d2d3a;font:700 1rem system-ui,sans-serif}' +
    '.mel-cf select:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}' +
    '.mel-cf-ico{flex:none;width:28px;text-align:center;font-size:1.25rem;color:#7c5cbf}' +
    '.mel-cf-ico svg{display:block;width:28px;height:28px;fill:currentColor}' +
    '.mel-cf h2 .mel-cf-ico{display:inline-block;vertical-align:-5px;margin-right:8px}' +
    '.mel-cf-chevron{flex:none;font-size:1.5rem;color:#7c5cbf;line-height:1}' +
    '.mel-cf-pastille{flex:none;min-width:24px;padding:2px 7px;border-radius:99px;background:#f5b301;color:#3a2a00;font-weight:800;font-size:.8rem;text-align:center}' +
    '.mel-cf-bascule{flex:none;width:46px;height:26px;border-radius:99px;background:#cfc9dc;position:relative;transition:background .15s}' +
    '.mel-cf-bascule::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .15s}' +
    '.mel-cf-ligne[aria-checked="true"] .mel-cf-bascule{background:#7c5cbf}' +
    '.mel-cf-ligne[aria-checked="true"] .mel-cf-bascule::after{left:23px}' +
    '.mel-cf button:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}' +
    '.mel-cf-apercu{display:block;border:2px dashed #d9cff0;border-radius:13px;padding:10px 12px;margin:0 0 16px;font-size:1rem;color:#2d2d3a}' +
    '.mel-cf-bas{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}' +
    '.mel-cf-raz{all:unset;cursor:pointer;color:#5a3d9a;font-weight:700;text-decoration:underline;padding:10px 4px}' +
    '.mel-cf-note{color:#6b6b7b;font-size:.8rem}';

  var POLICE_CHOIX = [['defaut', 'Normale', 'celle de la page'], ['lisible', 'Très lisible', 'lettres bien distinctes'], ['dys', 'Dyslexie', 'OpenDyslexic']];
  var TAILLE_CHOIX = [[100, 'A', 'normale'], [115, 'A+', 'plus grande'], [130, 'A++', 'très grande']];
  // Rouage du titre : Phosphor Icons, licence MIT (deco/LICENCES.md)
  var ROUAGE = '<svg viewBox="0 0 256 256" aria-hidden="true"><g fill="currentColor"><path d="m230.1 108.76l-31.85-18.14c-.64-1.16-1.31-2.29-2-3.41l-.12-36A104.6 104.6 0 0 0 162 32l-32 17.89h-4L94 32a104.6 104.6 0 0 0-34.11 19.25l-.16 36c-.7 1.12-1.37 2.26-2 3.41l-31.84 18.1a99.2 99.2 0 0 0 0 38.46l31.85 18.14c.64 1.16 1.31 2.29 2 3.41l.12 36A104.6 104.6 0 0 0 94 224l32-17.87h4L162 224a104.6 104.6 0 0 0 34.08-19.25l.16-36c.7-1.12 1.37-2.26 2-3.41l31.84-18.1a99.2 99.2 0 0 0 .02-38.48M128 168a40 40 0 1 1 40-40a40 40 0 0 1-40 40" opacity=".2"/><path d="M128 80a48 48 0 1 0 48 48a48.05 48.05 0 0 0-48-48m0 80a32 32 0 1 1 32-32a32 32 0 0 1-32 32m109.94-52.79a8 8 0 0 0-3.89-5.4l-29.83-17l-.12-33.62a8 8 0 0 0-2.83-6.08a111.9 111.9 0 0 0-36.72-20.67a8 8 0 0 0-6.46.59L128 41.85L97.88 25a8 8 0 0 0-6.47-.6a111.9 111.9 0 0 0-36.68 20.75a8 8 0 0 0-2.83 6.07l-.15 33.65l-29.83 17a8 8 0 0 0-3.89 5.4a106.5 106.5 0 0 0 0 41.56a8 8 0 0 0 3.89 5.4l29.83 17l.12 33.63a8 8 0 0 0 2.83 6.08a111.9 111.9 0 0 0 36.72 20.67a8 8 0 0 0 6.46-.59L128 214.15L158.12 231a7.9 7.9 0 0 0 3.9 1a8.1 8.1 0 0 0 2.57-.42a112.1 112.1 0 0 0 36.68-20.73a8 8 0 0 0 2.83-6.07l.15-33.65l29.83-17a8 8 0 0 0 3.89-5.4a106.5 106.5 0 0 0-.03-41.52m-15 34.91l-28.57 16.25a8 8 0 0 0-3 3c-.58 1-1.19 2.06-1.81 3.06a7.94 7.94 0 0 0-1.22 4.21l-.15 32.25a95.9 95.9 0 0 1-25.37 14.3L134 199.13a8 8 0 0 0-3.91-1h-3.83a8.1 8.1 0 0 0-4.1 1l-28.84 16.1A96 96 0 0 1 67.88 201l-.11-32.2a8 8 0 0 0-1.22-4.22c-.62-1-1.23-2-1.8-3.06a8.1 8.1 0 0 0-3-3.06l-28.6-16.29a90.5 90.5 0 0 1 0-28.26l28.52-16.28a8 8 0 0 0 3-3c.58-1 1.19-2.06 1.81-3.06a7.94 7.94 0 0 0 1.22-4.21l.15-32.25a95.9 95.9 0 0 1 25.37-14.3L122 56.87a8 8 0 0 0 4.1 1h3.64a8 8 0 0 0 4.1-1l28.84-16.1A96 96 0 0 1 188.12 55l.11 32.2a8 8 0 0 0 1.22 4.22c.62 1 1.23 2 1.8 3.06a8.1 8.1 0 0 0 3 3.06l28.6 16.29a90.5 90.5 0 0 1 .05 28.29Z"/></g></svg>';
  var fond = null, avant = null;

  function el(nom, classe, texte) {
    var e = document.createElement(nom);
    if (classe) e.className = classe;
    if (texte != null) e.textContent = texte;
    return e;
  }
  function regler(cle, valeur) {
    var r = lire();
    r[cle] = valeur;
    ecrire(r);
    appliquer();
    if (fond) dessiner();
  }
  function groupe(titre, cle, choix, r) {
    var f = el('fieldset');
    f.appendChild(el('legend', null, titre));
    var c = el('div', 'mel-cf-choix');
    choix.forEach(function (o) {
      var b = el('button'); b.type = 'button';
      b.setAttribute('aria-pressed', String(r[cle] === o[0]));
      b.appendChild(el('span', null, o[1]));
      b.appendChild(el('small', null, o[2]));
      if (cle === 'taille') b.firstChild.style.fontSize = (o[0] / 100) + 'em';
      b.addEventListener('click', function () { regler(cle, o[0]); });
      c.appendChild(b);
    });
    f.appendChild(c);
    return f;
  }
  function bascule(titre, aide, coche, action) {
    var b = el('button', 'mel-cf-ligne'); b.type = 'button';
    b.setAttribute('role', 'switch');
    b.setAttribute('aria-checked', String(coche));
    var t = el('span', 'mel-cf-t', titre);
    t.appendChild(el('small', null, aide));
    b.appendChild(t);
    b.appendChild(el('span', 'mel-cf-bascule'));
    b.addEventListener('click', action);
    return b;
  }
  /* Lignes ajoutées par une page (l'accueil y range « Ma déco », le mode sombre,
     « Changer d'appareil » et « Nouveautés ») :
       MelConfort.ajouter({ ou: 'haut' | 'bas', icone, titre, aide, action,
                            coche (pour un interrupteur), pastille (petit nombre), garder (ne pas fermer) })
     aide, coche et pastille peuvent être des fonctions : elles sont relues à chaque affichage.
     « si » (facultatif) : fonction relue à chaque affichage ; la ligne n'apparaît que si elle répond vrai.
     MelConfort.rafraichir() redessine le panneau s'il est ouvert (quand une de ces réponses a changé).
     Avec « choix » (liste de [valeur, texte]) et « valeur », la ligne devient une liste déroulante
     (ou: 'langue' la place tout en haut : c'est ce que fait traduction.js). */
  var extras = [];
  function val(v) { return typeof v === 'function' ? v() : v; }
  /* « icone » : un caractère, ou un dessin (texte commençant par « <svg ») */
  function icone(i) {
    var e = el('span', 'mel-cf-ico');
    if (/^<svg /.test(i || '')) e.innerHTML = i; else e.textContent = i || '';
    e.setAttribute('aria-hidden', 'true');
    return e;
  }
  function ligneExtra(x) {
    var estBascule = x.coche !== undefined;
    var b = el('button', 'mel-cf-ligne'); b.type = 'button';
    if (estBascule) { b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(!!val(x.coche))); }
    var ico = icone(x.icone);
    b.appendChild(ico);
    var t = el('span', 'mel-cf-t', x.titre);
    var aide = val(x.aide);
    if (aide) t.appendChild(el('small', null, aide));
    b.appendChild(t);
    var n = val(x.pastille);
    if (n) b.appendChild(el('span', 'mel-cf-pastille', String(n)));
    b.appendChild(estBascule ? el('span', 'mel-cf-bascule') : el('span', 'mel-cf-chevron', '›'));
    b.addEventListener('click', function () {
      if (x.garder) { x.action(); setTimeout(function () { if (fond) dessiner(); }, 30); }
      else { fermer(true); x.action(); }
    });
    return b;
  }
  /* Ligne avec une liste déroulante (choix : [[valeur, texte], …]) */
  function listeExtra(x) {
    var l = el('label', 'mel-cf-ligne mel-cf-liste');
    var ico = icone(x.icone);
    l.appendChild(ico);
    var t = el('span', 'mel-cf-t', x.titre);
    var aide = val(x.aide);
    if (aide) t.appendChild(el('small', null, aide));
    l.appendChild(t);
    var sel = document.createElement('select');
    sel.className = 'notranslate'; sel.setAttribute('translate', 'no');
    var actuel = val(x.valeur);
    x.choix.forEach(function (c) {
      var o = document.createElement('option');
      o.value = c[0]; o.textContent = c[1]; o.selected = c[0] === actuel;
      sel.appendChild(o);
    });
    sel.addEventListener('change', function () { x.action(sel.value); });
    l.appendChild(sel);
    return l;
  }
  function blocExtras(ou, titre) {
    var liste = extras.filter(function (x) { return x.ou === ou && (x.si === undefined || val(x.si)); });
    if (!liste.length) return null;
    var f = el('fieldset');
    f.appendChild(el('legend', null, titre));
    liste.forEach(function (x) { f.appendChild(x.choix ? listeExtra(x) : ligneExtra(x)); });
    return f;
  }

  function dessiner() {
    var r = lire(), boite = fond.firstChild, focus = document.activeElement, rang = -1;
    if (boite.contains(focus)) rang = Array.prototype.indexOf.call(boite.querySelectorAll('button'), focus);
    boite.textContent = '';
    var haut = el('div', 'mel-cf-haut');
    var h = el('h2', null, 'Paramètres'); h.id = 'mel-cf-titre';
    h.insertBefore(icone(ROUAGE), h.firstChild);
    var x = el('button', 'mel-cf-fermer', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Fermer les paramètres');
    x.addEventListener('click', function () { fermer(); });
    haut.appendChild(h); haut.appendChild(x);
    boite.appendChild(haut);
    boite.appendChild(el('span', 'mel-cf-sous', 'Tes réglages sont gardés sur cet appareil. Ceux de lecture s\'appliquent à toutes les pages.'));

    var lg = blocExtras('langue', 'Langue · Language · اللغة · Мова');
    if (lg) boite.appendChild(lg);
    var haut2 = blocExtras('haut', 'Apparence');
    if (haut2) boite.appendChild(haut2);
    boite.appendChild(el('span', 'mel-cf-rubrique', 'Confort de lecture'));
    boite.appendChild(groupe('Police d\'écriture', 'police', POLICE_CHOIX, r));
    boite.appendChild(groupe('Taille du texte', 'taille', TAILLE_CHOIX, r));
    boite.appendChild(el('span', 'mel-cf-apercu', 'Aperçu : dans un triangle rectangle, le carré de l\'hypoténuse est égal à la somme des carrés des deux autres côtés.'));

    var f = el('fieldset');
    f.appendChild(el('legend', null, 'Autres réglages'));
    f.appendChild(bascule('Texte plus espacé', 'Plus d\'espace entre les lignes, les mots et les lettres', r.espacement, function () { regler('espacement', !lire().espacement); }));
    f.appendChild(bascule('Réduire les animations', 'Moins de mouvements à l\'écran', !r.animations, function () { regler('animations', !lire().animations); }));
    if ('speechSynthesis' in window) {
      f.appendChild(bascule('Lecture à voix haute', 'Sélectionne un texte, puis touche « 🔊 Lire »', r.voix, function () { regler('voix', !lire().voix); }));
    }
    boite.appendChild(f);
    var bas2 = blocExtras('bas', 'Le site');
    if (bas2) boite.appendChild(bas2);

    var bas = el('div', 'mel-cf-bas');
    var raz = el('button', 'mel-cf-raz', 'Remettre la lecture comme avant'); raz.type = 'button';
    raz.addEventListener('click', function () { ecrire(DEFAUT); appliquer(); dessiner(); });
    bas.appendChild(raz);
    bas.appendChild(el('span', 'mel-cf-note', 'Les formules de maths gardent leur écriture.'));
    boite.appendChild(bas);

    var boutons = boite.querySelectorAll('button');
    (boutons[rang] || x).focus();
  }
  function fermer(sansFocus) {
    if (!fond) return;
    fond.remove(); fond = null;
    document.removeEventListener('keydown', clavier, true);
    if (sansFocus !== true && avant && avant.focus) avant.focus();
  }
  function clavier(e) {
    if (e.key === 'Escape') { e.stopPropagation(); fermer(); return; }
    if (e.key !== 'Tab') return;
    var b = fond.querySelectorAll('button,select'), premier = b[0], dernier = b[b.length - 1];
    if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); dernier.focus(); }
    else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier.focus(); }
  }
  function ouvrir() {
    if (fond) return;
    avant = document.activeElement;
    if (!document.getElementById('mel-confort-panneau')) {
      var s = document.createElement('style'); s.id = 'mel-confort-panneau'; s.textContent = CSS_PANNEAU;
      document.head.appendChild(s);
    }
    fond = el('div', 'mel-cf-fond');
    var boite = el('div', 'mel-cf');
    boite.setAttribute('role', 'dialog'); boite.setAttribute('aria-modal', 'true'); boite.setAttribute('aria-labelledby', 'mel-cf-titre');
    fond.appendChild(boite);
    fond.addEventListener('mousedown', function (e) { if (e.target === fond) fermer(); });
    document.body.appendChild(fond);
    document.addEventListener('keydown', clavier, true);
    dessiner();
  }

  window.MelConfort = { lire: lire, regler: regler, ouvrir: ouvrir, fermer: fermer, ajouter: function (x) { extras.push(x); if (fond) dessiner(); },
    rafraichir: function () { if (fond) dessiner(); } };

  appliquer();
  if (!document.body) document.addEventListener('DOMContentLoaded', appliquer);
  // Réglage changé dans un autre onglet
  window.addEventListener('storage', function (e) { if (e.key === CLE) appliquer(); });
})();
