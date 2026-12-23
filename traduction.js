/* ═══════════════════════════════════════════════════════════
   traduction.js — Mathenlarge
   Pour les élèves qui apprennent le français (allophones).

   1. L'élève choisit sa langue une fois, dans « Paramètres » (accueil).
      Chaque langue est écrite dans son propre alphabet.
   2. Tant qu'une langue est choisie, l'accueil, les leçons, les fiches
      d'exercices et les Starters sont traduits dès l'arrivée, sans appui.
   3. Le bouton « 🌍 → Français », en haut de la page, revient au texte
      d'origine. Le site reste alors en français d'une page à l'autre,
      jusqu'à un appui sur « 🌍 → sa langue ».

   La traduction est faite par le traducteur de pages de Google
   (gratuit, sans clé, sans quota). Sans langue choisie, ou si l'élève est
   revenu au français, il n'est jamais chargé. Sinon, le texte de la page est
   envoyé à Google pour être traduit.
   Si Google arrête ce service, le bouton affiche un message et la page
   reste en français : rien d'autre n'est cassé.

   Les formules (KaTeX, MathJax), le code, les figures et les lettres de
   maths isolées (a, b, x, AB, 3x + 2…) sont marqués « à ne pas traduire ».

   Pages concernées : leçons, fiches d'exercices et Starters. Pas les
   exerciseurs (le traducteur réécrit le texte pendant que l'exercice
   tourne). Une page peut refuser : <html data-traduction="non">, ou au
   contraire demander le bouton : <html data-traduction="oui">.

   Chargé par largeur-mobile.js, présent sur toutes les pages.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.MelTraduction) return;

  var CLE = 'mathenlarge_langue';
  var CLE_AUTO = 'mathenlarge_langue_accueil';   // « non » : l'élève est revenu au français (vaut pour tout le site)
  /* Codes de Google Traduction ; noms écrits dans la langue elle-même. */
  var LANGUES = [
    ['en', 'English'], ['ar', 'العربية'], ['es', 'Español'], ['pt', 'Português'], ['it', 'Italiano'],
    ['ro', 'Română'], ['tr', 'Türkçe'], ['uk', 'Українська'], ['ru', 'Русский'], ['pl', 'Polski'],
    ['sq', 'Shqip'], ['sr', 'Српски'], ['bs', 'Bosanski'], ['bg', 'Български'], ['ka', 'ქართული'], ['hy', 'Հայերեն'],
    ['ce', 'Нохчийн'], ['rom', 'Romani'], ['de', 'Deutsch'], ['nl', 'Nederlands'], ['el', 'Ελληνικά'],
    ['fa-AF', 'دری'], ['fa', 'فارسی'], ['ps', 'پښتو'], ['ur', 'اردو'], ['ku', 'Kurdî'], ['ckb', 'کوردی'],
    ['bn', 'বাংলা'], ['hi', 'हिन्दी'], ['pa', 'ਪੰਜਾਬੀ'], ['ne', 'नेपाली'], ['ta', 'தமிழ்'], ['si', 'සිංහල'],
    ['zh-CN', '中文'], ['vi', 'Tiếng Việt'], ['th', 'ไทย'], ['mn', 'Монгол'], ['bo', 'བོད་སྐད་'],
    ['so', 'Soomaali'], ['ti', 'ትግርኛ'], ['am', 'አማርኛ'], ['sw', 'Kiswahili'], ['ln', 'Lingála'],
    ['bm', 'Bamanankan'], ['ff', 'Fulfulde'], ['wo', 'Wolof'], ['mg', 'Malagasy'], ['ber-Latn', 'Tamaziɣt'],
    ['ht', 'Kreyòl ayisyen']
  ];
  function nom(code) {
    for (var i = 0; i < LANGUES.length; i++) if (LANGUES[i][0] === code) return LANGUES[i][1];
    return '';
  }
  function langue() {
    var c = '';
    try { c = localStorage.getItem(CLE) || ''; } catch (e) {}
    return nom(c) ? c : '';
  }
  function choisir(code) {
    try {
      if (nom(code)) localStorage.setItem(CLE, code); else localStorage.removeItem(CLE);
      localStorage.removeItem(CLE_AUTO);
    } catch (e) {}
    majBouton();
    if (!bouton) return;
    // Choisir sa langue traduit tout de suite la page
    if (!nom(code)) { if (etat === 'traduit') francais(); }
    else if (charge && code !== codeCharge) recharger();
    else if (etat !== 'traduit') traduire();
  }

  /* Le témoin « googtrans » sert seulement à lancer la traduction de la page en cours :
     on l'efface pour que les exerciseurs, eux, ne soient jamais traduits tout seuls. */
  function effacerTemoin() {
    var fin = '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
    document.cookie = 'googtrans' + fin;
    document.cookie = 'googtrans' + fin + ';domain=' + location.hostname;
    document.cookie = 'googtrans' + fin + ';domain=.' + location.hostname.split('.').slice(-2).join('.');
  }
  effacerTemoin();

  /* ---------- Choix de la langue dans « Paramètres » ---------- */
  function brancherParametres(essais) {
    if (window.MelConfort && window.MelConfort.ajouter) {
      window.MelConfort.ajouter({
        ou: 'langue', icone: '🌍', titre: 'Ma langue · My language',
        aide: 'Le menu, les leçons et les fiches sont traduits. Le bouton 🌍 remet en français.',
        choix: [['', 'Français']].concat(LANGUES), valeur: langue, action: choisir
      });
    } else if (essais > 0) setTimeout(function () { brancherParametres(essais - 1); }, 300);
  }
  brancherParametres(20);

  /* ---------- Bouton sur les leçons et les fiches ---------- */
  var racine = document.documentElement;
  var fichier = decodeURIComponent(location.pathname.split('/').pop() || '').toLowerCase();
  var voulu = racine.getAttribute('data-traduction');
  var concernee = voulu === 'oui' || (voulu !== 'non' && !/exerciseur/.test(fichier) && /(_lecon|_exercice|lestart?e?r)/.test(fichier));
  // L'accueil (le menu principal) : traduit dès l'arrivée quand une langue est choisie
  var accueil = voulu !== 'non' && (fichier === '' || fichier === 'index.html');
  if (accueil) concernee = true;
  try { if (window.top !== window.self) concernee = accueil = false; } catch (e) { concernee = accueil = false; }

  var barre = null, bouton = null, note = null, etat = 'fr', charge = false, codeCharge = '', veille = null;

  var CSS =
    '.mel-trad{all:initial;display:flex;justify-content:flex-end;align-items:center;flex-wrap:wrap;gap:.5rem;box-sizing:border-box;width:min(820px,calc(100% - 1.5rem));margin:.6rem auto;font-family:system-ui,sans-serif;direction:ltr}' +
    '.mel-trad button{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:.45rem;min-height:44px;padding:.45rem 1rem;border-radius:999px;' +
      'background:#fff;color:#1e1b4b;border:2px solid #7c5cbf;font:700 1rem/1.2 system-ui,sans-serif;box-shadow:0 4px 14px rgba(90,61,154,.15)}' +
    '.mel-trad button:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}' +
    '.mel-trad button[aria-busy="true"]{opacity:.6;cursor:progress}' +
    '.mel-trad button.mel-trad-on{background:#7c5cbf;color:#fff}' +
    '.mel-trad-note{font:600 .75rem/1.3 system-ui,sans-serif;color:#5f5f6e;background:rgba(255,255,255,.85);padding:.15rem .5rem;border-radius:8px}' +
    /* Le bandeau de Google est masqué : notre bouton le remplace (la mention « Google Traduction » reste affichée) */
    'iframe.skiptranslate,.goog-te-banner-frame,#goog-gt-tt,.goog-te-balloon-frame{display:none!important}' +
    'body{top:0!important}' +
    '.goog-text-highlight{background:none!important;box-shadow:none!important}' +
    '#mel-trad-google{display:none!important}' +
    /* La police des titres de l'accueil n'a que l'alphabet latin : pour les autres alphabets,
       on prend une police sans empattement de l'appareil plutôt que le repli « Times ». */
    '@font-face{font-family:"Fredoka One";src:local("Roboto"),local("Arial"),local("Helvetica Neue"),local("Noto Sans"),local("Segoe UI"),local("DejaVu Sans"),local("Liberation Sans");unicode-range:U+0370-1DFF,U+2C00-2DFF,U+2E80-FFFF}' +
    '@media print{.mel-trad{display:none!important}}';

  function majBouton() {
    if (!barre) { if (concernee && langue() && document.body) creer(); return; }
    var code = langue();
    barre.hidden = !code;
    barre.style.display = code ? '' : 'none';
    if (!code) return;
    var traduit = etat === 'traduit';
    bouton.classList.toggle('mel-trad-on', traduit);
    bouton.textContent = '🌍 → ' + (traduit ? 'Français' : nom(code));
    bouton.setAttribute('lang', traduit ? 'fr' : code);
    bouton.setAttribute('aria-label', traduit ? 'Revenir au français' : 'Traduire la page : ' + nom(code));
    note.hidden = !traduit;
    if (etat === 'panne') { note.hidden = false; note.textContent = '⚠ Traduction indisponible · translation unavailable'; }
    else note.textContent = 'Traduction automatique · Google Traduction';
  }

  function creer() {
    var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
    barre = document.createElement('div');
    barre.className = 'mel-trad notranslate'; barre.setAttribute('translate', 'no');
    note = document.createElement('span'); note.className = 'mel-trad-note'; note.hidden = true;
    bouton = document.createElement('button'); bouton.type = 'button';
    bouton.addEventListener('click', basculer);
    barre.appendChild(note); barre.appendChild(bouton);
    // Sur l'accueil, la page est une rangée (menu + contenu) : la barre va en tête du contenu
    var ou = (accueil && document.getElementById('main-content')) || document.body;
    ou.insertBefore(barre, ou.firstChild);
    majBouton();
  }

  /* ---------- Ce qui ne doit pas être traduit ---------- */
  var JAMAIS = '.katex,mjx-container,.MathJax,math,code,pre,kbd,samp,svg,canvas,input,textarea,select,sup,sub,var,' +
               '[class*="frac"],[class*="math"],[class*="formule"],[class*="equation"],[class*="mel-saisie"],.cq-ico';
  // Texte « de maths » : pas de mot de trois lettres ou plus (a, b, x, AB, 3x + 2, 12 cm…)
  function estMaths(t) {
    t = t.trim();
    return t.length > 0 && t.length <= 30 && /^[\sA-Za-z0-9+\-−–×÷·*=<>≤≥≠≈(){}\[\],.;:²³√π°%\/'′|^_]*$/.test(t) && !/[A-Za-z]{3,}/.test(t);
  }
  function marquer(e) { e.classList.add('notranslate'); e.setAttribute('translate', 'no'); }
  function proteger(zone) {
    if (!zone || zone.nodeType !== 1) return;
    if (zone.matches && zone.matches(JAMAIS)) marquer(zone);
    var l = zone.querySelectorAll(JAMAIS), i;
    for (i = 0; i < l.length; i++) marquer(l[i]);
    // Petits éléments sans enfant qui ne contiennent que des maths (souvent <b>a</b>, <span>AB</span>…)
    l = zone.querySelectorAll('b,strong,i,em,span,td,th,u,mark,label');
    for (i = 0; i < l.length; i++) {
      var e = l[i];
      if (!e.firstElementChild && !e.closest('.notranslate') && estMaths(e.textContent)) marquer(e);
    }
    // Le nom du site reste tel quel
    l = zone.querySelectorAll('.barre-mobile-marque,.nav-logo-text');
    for (i = 0; i < l.length; i++) marquer(l[i]);
    // « Menu » seul : Google le traduit par « carte de restaurant »… on le laisse tel quel.
    l = zone.querySelectorAll('a,button,span');
    for (i = 0; i < l.length; i++) {
      if (l[i].textContent.length < 16 && /^[^A-Za-zÀ-ÿ]*Menu\s*$/.test(l[i].textContent)) marquer(l[i]);
    }
  }

  /* ---------- Traduire / revenir au français ---------- */
  function boutonGoogle(id) {
    var f = document.getElementById(':1.container') || document.querySelector('iframe.skiptranslate');
    try { return f && f.contentDocument && f.contentDocument.getElementById(id); } catch (e) { return null; }
  }
  function estTraduit() { return /\btranslated-(ltr|rtl)\b/.test(racine.className); }

  function attendre(test, fait, rate, essais) {
    if (test()) return fait();
    if (essais <= 0) return rate();
    setTimeout(function () { attendre(test, fait, rate, essais - 1); }, 250);
  }
  function fini(nouvelEtat) {
    etat = nouvelEtat;
    bouton.removeAttribute('aria-busy');
    effacerTemoin();
    majBouton();
  }

  function traduire() {
    var code = langue();
    if (!code) return;
    bouton.setAttribute('aria-busy', 'true');
    proteger(document.body);
    if (!veille) {
      veille = new MutationObserver(function (ms) {
        for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) proteger(ms[i].addedNodes[j]);
      });
      veille.observe(document.body, { childList: true, subtree: true });
    }
    try { localStorage.removeItem(CLE_AUTO); } catch (e) {}
    if (charge && code !== codeCharge) return recharger();   // autre langue : on repart de zéro
    if (charge) {            // déjà chargé : on redemande la traduction à Google
      var c = boutonGoogle(':1.confirm');
      if (c) c.click();
      return attendre(estTraduit, function () { fini('traduit'); }, function () { recharger(); }, 24);
    }
    charge = true; codeCharge = code;
    document.cookie = 'googtrans=/fr/' + code + ';path=/';
    var d = document.createElement('div'); d.id = 'mel-trad-google'; document.body.appendChild(d);
    window.__melTradInit = function () {
      try {
        new window.google.translate.TranslateElement({ pageLanguage: 'fr', includedLanguages: code, autoDisplay: false }, 'mel-trad-google');
      } catch (e) { fini('panne'); }
    };
    var s = document.createElement('script');
    s.src = 'https://translate.google.com/translate_a/element.js?cb=__melTradInit';
    s.onerror = function () { fini('panne'); };
    document.head.appendChild(s);
    attendre(estTraduit, function () { fini('traduit'); }, function () { fini('panne'); }, 60);
  }
  // Dernier recours : recharger la page, qui sera traduite à l'arrivée
  function recharger() { location.reload(); }
  function francais() {
    try { localStorage.setItem(CLE_AUTO, 'non'); } catch (e) {}
    var r = boutonGoogle(':1.restore');
    if (!r) { effacerTemoin(); location.reload(); return; }
    bouton.setAttribute('aria-busy', 'true');
    r.click();
    attendre(function () { return !estTraduit(); }, function () { fini('fr'); }, function () { effacerTemoin(); location.reload(); }, 16);
  }
  function basculer() {
    if (bouton.getAttribute('aria-busy') === 'true') return;
    if (etat === 'traduit') francais(); else traduire();
  }

  /* Sur une fiche, on attend que les formules soient dessinées : sinon Google
     traduirait leur code (\\frac, $x$…) et elles ne s'afficheraient plus. */
  function quandFormulesPretes(suite) {
    function chargee() {
      var fait = false;
      function go() { if (!fait) { fait = true; setTimeout(suite, 150); } }
      if (!document.querySelector('script[src*="mathjax" i]')) return go();
      setTimeout(go, 8000);   // MathJax bloqué ou trop lent : on n'attend pas plus
      attendre(function () { return window.MathJax && window.MathJax.startup && window.MathJax.startup.promise; },
        function () { window.MathJax.startup.promise.then(go, go); }, go, 32);
    }
    if (document.readyState === 'complete') chargee();
    else window.addEventListener('load', chargee);
  }

  function demarrer() {
    if (!concernee) return;
    majBouton();
    if (!bouton) return;
    var auto = true;
    try { auto = localStorage.getItem(CLE_AUTO) !== 'non'; } catch (e) {}
    if (!auto) return;
    if (accueil) return traduire();
    bouton.setAttribute('aria-busy', 'true');
    quandFormulesPretes(function () { if (!charge) traduire(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
  window.addEventListener('storage', function (e) { if (e.key === CLE) majBouton(); });

  window.MelTraduction = { langues: LANGUES, langue: langue, choisir: choisir };
})();
