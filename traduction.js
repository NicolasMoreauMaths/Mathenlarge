/* ═══════════════════════════════════════════════════════════
   traduction.js — Mathenlarge
   Pour les élèves qui apprennent le français (allophones).

   1. L'élève choisit sa langue une fois, dans « Paramètres » (accueil).
      Chaque langue est écrite dans son propre alphabet.
   2. Tant qu'une langue est choisie, l'accueil, les leçons, les fiches
      d'exercices, les Starters et les exerciseurs sont traduits dès l'arrivée, sans appui.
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

   Langues écrites de droite à gauche (arabe, persan, ourdou, pachto…) : les
   textes passent de droite à gauche ; les calculs, les formules et la mise
   en page restent de gauche à droite (voir « Sens de lecture »).

   Mode Bureau : la leçon et l'exercice, affichés dans deux cadres, sont
   traduits comme ailleurs, et changent de langue ensemble.

   Pages concernées : leçons, fiches d'exercices, Starters et exerciseurs.
   Une page peut refuser, <html data-traduction="non">, ou demander à être
   traduite, <html data-traduction="oui">.
   Dans un exerciseur :
   - ne pas relire le texte affiché pour corriger (il peut être traduit) :
     comparer des valeurs ou des data-* ;
   - class="notranslate" sur les mots qui doivent rester en français : ceux
     que l'élève doit écrire ou retrouver, le code, OUI / NON d'un tableau.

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
     on l'efface pour que les pages non concernées ne soient jamais traduites toutes seules. */
  function effacerTemoin() {
    var fin = '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
    document.cookie = 'googtrans' + fin;
    document.cookie = 'googtrans' + fin + ';domain=' + location.hostname;
    document.cookie = 'googtrans' + fin + ';domain=.' + location.hostname.split('.').slice(-2).join('.');
  }
  effacerTemoin();

  /* ---------- Choix de la langue dans « Paramètres » ---------- */
  // Globe : Phosphor Icons, licence MIT (deco/LICENCES.md)
  var GLOBE = '<svg viewBox="0 0 256 256" aria-hidden="true"><g fill="currentColor"><path d="M213.09 172.48a96 96 0 0 1-80.41 51.41l3.17-16.44a8 8 0 0 0-2-6.95l-19.74-20.33a8 8 0 0 1-1.44-8.69l13.7-30.74a8 8 0 0 1 8.38-4.67l22.82 3.08a8.1 8.1 0 0 1 3.12 1.11ZM116.71 95L129 88.24a7.5 7.5 0 0 0 1.5-1.07l26.91-24.33A8 8 0 0 0 159 53l-10.5-18.81A96.6 96.6 0 0 0 128 32a95.6 95.6 0 0 0-60.22 21.23L56 81.08a8 8 0 0 0-.12 5.92l11.5 30.67a8 8 0 0 0 5.81 5l2.69.58L89.2 100a8 8 0 0 1 6.94-4h16.71a7.9 7.9 0 0 0 3.86-1" opacity=".2"/><path d="M128 24a104 104 0 1 0 104 104A104.11 104.11 0 0 0 128 24m88 104a87.6 87.6 0 0 1-6.4 32.94l-44.7-27.49a15.9 15.9 0 0 0-6.24-2.23l-22.82-3.08a16.11 16.11 0 0 0-16 7.86h-8.72l-3.8-7.86a15.91 15.91 0 0 0-11-8.67l-8-1.73L96.14 104h16.71a16.06 16.06 0 0 0 7.73-2l12.25-6.76a16.6 16.6 0 0 0 3-2.14l26.91-24.34A15.93 15.93 0 0 0 166 49.1l-.36-.65A88.11 88.11 0 0 1 216 128m-72.69-86.66L152 56.9l-26.91 24.34L112.85 88H96.14a16 16 0 0 0-13.88 8l-8.73 15.23l-10.15-27.04l10.94-25.87a87.87 87.87 0 0 1 69-17ZM40 128a87.5 87.5 0 0 1 8.54-37.8l11.34 30.27a16 16 0 0 0 11.62 10l21.43 4.61l3.81 7.92a16.09 16.09 0 0 0 14.4 9h1.48l-7.23 16.23a16 16 0 0 0 2.86 17.37l.14.14l19.61 20.2l-1.94 10A88.11 88.11 0 0 1 40 128m102.58 86.78l1.13-5.81a16.09 16.09 0 0 0-4-13.9a2 2 0 0 1-.14-.14L120 174.74L133.7 144l22.82 3.08l45.72 28.12a88.18 88.18 0 0 1-59.66 39.58"/></g></svg>';
  function brancherParametres(essais) {
    if (window.MelConfort && window.MelConfort.ajouter) {
      window.MelConfort.ajouter({
        ou: 'langue', icone: GLOBE, titre: 'Ma langue · My language',
        aide: 'Le menu, les leçons, les fiches et les exerciseurs sont traduits. Le bouton 🌍 remet en français.',
        choix: [['', 'Français']].concat(LANGUES), valeur: langue, action: choisir
      });
    } else if (essais > 0) setTimeout(function () { brancherParametres(essais - 1); }, 300);
  }
  brancherParametres(20);

  /* ---------- Bouton sur les leçons et les fiches ---------- */
  var racine = document.documentElement;
  var fichier = decodeURIComponent(location.pathname.split('/').pop() || '').toLowerCase();
  var voulu = racine.getAttribute('data-traduction');
  var concernee = voulu === 'oui' || (voulu !== 'non' && /(_lecon|_exercice|_exerciseur|lestart?e?r)/.test(fichier));
  // L'accueil (le menu principal) : traduit dès l'arrivée quand une langue est choisie
  var accueil = voulu !== 'non' && (fichier === '' || fichier === 'index.html');
  if (accueil) concernee = true;
  // Page affichée dans un cadre : seulement dans le Mode Bureau (leçon et exercice côte à côte)
  try {
    if (window.top !== window.self && !/\/bureau\.html$/.test(window.top.location.pathname)) concernee = accueil = false;
  } catch (e) { concernee = accueil = false; }
  // Le Bureau lui-même est traduit sans bouton : celui des fiches commande tout
  var sansBarre = fichier === 'bureau.html';
  if (sansBarre) concernee = true;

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
    // Le doigt doit toucher le bouton lui-même, pas la balise que Google ajoute autour du mot : sinon la page ne le reconnaît pas
    '.translated-ltr font,.translated-rtl font{pointer-events:none}' +
    '.goog-text-highlight,font[class*="VIpgJd"]{background:none!important;box-shadow:none!important}' +
    '#mel-trad-google{display:none!important}' +
    '.mel-dessins{position:fixed;left:0;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none}' +
    /* La police des titres de l'accueil n'a que l'alphabet latin : pour les autres alphabets,
       on prend une police sans empattement de l'appareil plutôt que le repli « Times ». */
    '@font-face{font-family:"Fredoka One";src:local("Roboto"),local("Arial"),local("Helvetica Neue"),local("Noto Sans"),local("Segoe UI"),local("DejaVu Sans"),local("Liberation Sans");unicode-range:U+0370-1DFF,U+2C00-2DFF,U+2E80-FFFF}' +
    /* Sens de lecture : Google isole chaque morceau de phrase (dir="auto"), ce qui mélange les mots
       autour du gras. On les recolle, et chaque bloc de texte prend le sens posé par sensDeLecture(). */
    'html.translated-rtl font[dir]{unicode-bidi:normal!important}' +
    'html.translated-rtl .mel-rtl{direction:rtl!important}' +
    'html.translated-rtl .mel-rtl-droite{text-align:right!important}' +
    'html.translated-rtl .mel-rtl-puce{padding-right:var(--mel-retrait)!important;padding-left:0!important}' +
    'html.translated-rtl .mel-rtl-puce::before{left:auto!important;right:var(--mel-puce)!important}' +
    'html.translated-rtl .mel-rtl :not(.mel-rtl):not(font){direction:ltr}' +
    'html.translated-rtl .mel-rtl :is(.katex,mjx-container,.MathJax,math,code,svg,sup,sub){direction:ltr!important;unicode-bidi:isolate}' +
    'html.translated-ltr .mel-av,html.translated-rtl .mel-ap{margin-left:.25em}' +
    'html.translated-ltr .mel-ap,html.translated-rtl .mel-av{margin-right:.25em}' +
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
    if (sansBarre) { majBouton(); return; }
    var ou = (accueil && document.getElementById('main-content')) || document.body;
    ou.insertBefore(barre, ou.firstChild);
    majBouton();
  }

  /* ---------- Ce qui ne doit pas être traduit ---------- */
  var JAMAIS = '.notranslate,iframe,.katex,mjx-container,.MathJax,math,code,pre,kbd,samp,svg,canvas,input,textarea,select,sup,sub,var,' +
               '[class*="frac"],[class*="math"],[class*="formule"],[class*="equation"],[class*="mel-saisie"],.cq-ico';
  // Texte « de maths » : pas de mot de trois lettres ou plus (a, b, x, AB, 3x + 2, 12 cm…)
  var PETITS_MOTS = /^(et|ou|un|le|la|de|du|en|au|si|ne|on|il|sa|se|ce|tu|ta|te|Et|Ou|Un|Le|La|De|Du|En|Au|Si|Ne|On|Il|Sa|Se|Ce|Tu|Ta)$/;
  // Jours et mois abrégés : seuls, Google traduit « mer. » par la mer et « jeu. » par un jeu
  var ABREGES = /^(lun|mar|mer|jeu|ven|sam|dim|janv|févr|avr|juil|sept|oct|nov|déc)\.$/i;
  // Seuls, ces mots sont traduits de travers (« Mars » = il marche, « effectif » = efficace, « Dé » = de) : ils restent en français
  var SEULS = /^(effectifs?|mars|mai|dé|dés|notes?)$/i;
  function estMaths(t) {
    t = t.trim();
    if (PETITS_MOTS.test(t)) return false;
    if (ABREGES.test(t) || SEULS.test(t)) return true;
    return t.length > 0 && t.length <= 30 && /^[\sA-Za-z0-9+\-−–×÷·*=<>≤≥≠≈(){}\[\],.;:?²³√π°%\/'′|^_]*$/.test(t) && !/[A-Za-z]{3,}/.test(t);
  }
  function marquer(e) {
    if (e.classList.contains('mel-vu')) return;
    e.classList.add('notranslate', 'mel-vu'); e.setAttribute('translate', 'no');
    // Google supprime l'espace entre un mot et un morceau non traduit : on note où il y en avait un (voir .mel-av, .mel-ap)
    var x = e;
    while (x.parentElement && x.parentElement.childNodes.length === 1 && /^(SPAN|B|STRONG|I|EM|U|MARK)$/.test(x.parentElement.tagName)) x = x.parentElement;
    var av = x.previousSibling, ap = x.nextSibling;
    if (av && av.nodeType === 3 && /\S\s+$/.test(av.nodeValue)) x.classList.add('mel-av');
    if (ap && ap.nodeType === 3 && /^\s+\S/.test(ap.nodeValue)) x.classList.add('mel-ap');
  }
  var PETITS = 'b,strong,i,em,span,td,th,u,mark,label,button,div,p,li';
  function petitMaths(e) {
    if (e.firstElementChild || !e.matches(PETITS)) return;
    if (!e.closest('.notranslate') && e.textContent.trim() && estMaths(e.textContent)) { marquer(e); e.melMaths = true; }
  }
  // Le contenu de cet élément vient de changer : « 3 » a pu devenir « Bravo ! », ou l'inverse
  function revoir(e) {
    if (e.melMaths && !estMaths(e.textContent)) {
      e.classList.remove('notranslate', 'mel-vu', 'mel-av', 'mel-ap'); e.removeAttribute('translate'); e.melMaths = false;
    } else if (e.nodeType === 1) petitMaths(e);
  }
  function proteger(zone) {
    if (!zone || zone.nodeType !== 1) return;
    if (zone.matches && zone.matches(JAMAIS)) marquer(zone);
    var l = zone.querySelectorAll(JAMAIS), i;
    for (i = 0; i < l.length; i++) marquer(l[i]);
    // Petits éléments sans enfant qui ne contiennent que des maths (souvent <b>a</b>, <span>AB</span>…)
    petitMaths(zone);
    l = zone.querySelectorAll(PETITS);
    for (i = 0; i < l.length; i++) petitMaths(l[i]);
    // Le nom du site reste tel quel
    l = zone.querySelectorAll('.barre-mobile-marque,.nav-logo-text');
    for (i = 0; i < l.length; i++) marquer(l[i]);
    // « Menu » seul : Google le traduit par « carte de restaurant »… on le laisse tel quel.
    l = zone.querySelectorAll('a,button,span');
    for (i = 0; i < l.length; i++) {
      if (l[i].textContent.length < 16 && /^[^A-Za-zÀ-ÿ]*Menu\s*$/.test(l[i].textContent)) marquer(l[i]);
    }
  }

  /* ---------- Textes dans les dessins (SVG : axes, étiquettes, légendes) ----------
     Google ne peut pas traduire l'intérieur d'un dessin. On range chaque mot dans une liste
     invisible, Google la traduit, et on recopie le résultat dans le dessin. Le français est
     gardé en mémoire et remis au retour au français. */
  var liste = null, mots = {}, dessins = [], dessinsVeille = null;
  // Blocs Scratch : leurs mots doivent rester ceux que l'élève voit dans Scratch
  var SCRATCH = /⚑|\brépéter\b|avancer de|tourner [↻↺]|stylo en position|est cliqué/;
  function motDeDessin(t) {
    t = t.trim();
    return /[A-Za-zÀ-ÿ]{3,}/.test(t) && !estMaths(t) && !/^[A-Z0-9'′\s]{1,6}$/.test(t) && !/^(sin|cos|tan|Arc\w+)\b/.test(t);
  }
  function lireDessins(zone) {
    var svgs = zone.closest && zone.closest('svg') ? [zone.closest('svg')] : [].slice.call(zone.querySelectorAll('svg'));
    svgs.forEach(function (g) {
      if (g.closest('.katex,mjx-container,.mel-trad') || SCRATCH.test(g.textContent)) return;
      [].forEach.call(g.querySelectorAll('text,tspan'), function (e) {
        for (var n = e.firstChild; n; n = n.nextSibling) {
          if (n.nodeType !== 3 || !motDeDessin(n.nodeValue)) continue;
          for (var i = 0; i < dessins.length; i++) if (dessins[i].noeud === n) break;
          if (i < dessins.length) { if (n.nodeValue === dessins[i].traduit) continue; dessins.splice(i, 1); }
          dessins.push({ noeud: n, fr: n.nodeValue, traduit: null });
          var cle = n.nodeValue.trim();
          if (mots.hasOwnProperty(cle)) continue;
          if (!liste) {
            liste = document.createElement('div'); liste.className = 'mel-dessins'; liste.setAttribute('aria-hidden', 'true');
            document.body.appendChild(liste);
            dessinsVeille = new MutationObserver(ecrireDessins);
            dessinsVeille.observe(liste, { childList: true, subtree: true });
          }
          var m = mots[cle] = document.createElement('p'); m.textContent = cle; liste.appendChild(m);
        }
      });
    });
    ecrireDessins();
  }
  function ecrireDessins() {
    dessins = dessins.filter(function (d) { return d.noeud.isConnected; });
    dessins.forEach(function (d) {
      var m = mots[d.fr.trim()];
      if (d.traduit !== null || d.noeud.nodeValue !== d.fr || !m || !m.querySelector('font')) return;
      var e = d.noeud.parentElement, avant = 0, apres = 0;
      try { avant = e.getComputedTextLength(); } catch (x) {}
      d.traduit = d.fr.replace(d.fr.trim(), function () { return m.textContent.trim(); });
      d.noeud.nodeValue = d.traduit;
      // Mot plus long qu'en français : on réduit un peu les lettres pour rester dans le dessin
      try { apres = e.getComputedTextLength(); } catch (x) {}
      if (avant && apres > avant * 1.25 && apres > 60) {
        d.taille = e.style.fontSize;
        e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * Math.max(.65, avant * 1.25 / apres) + 'px';
      }
    });
  }
  function oterDessins() {
    dessins.forEach(function (d) {
      if (d.traduit === null || d.noeud.nodeValue !== d.traduit) return;
      d.noeud.nodeValue = d.fr;
      if (d.taille !== undefined) d.noeud.parentElement.style.fontSize = d.taille;
    });
    if (dessinsVeille) dessinsVeille.disconnect();
    if (liste) liste.remove();
    liste = dessinsVeille = null; mots = {}; dessins = [];
  }

  /* ---------- Sens de lecture (arabe, persan, ourdou…) ----------
     Pour chaque bloc qui contient du texte de droite à gauche : le bloc passe de droite à
     gauche, et chaque calcul (« 7 − 3 = 4 », « 5 cm ») est encadré de deux caractères
     invisibles qui le gardent de gauche à droite. Tout est retiré au retour au français. */
  var RTL = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/;
  var OBJET = '\uFFFC';                       // tient la place d'une formule, d'une fraction, d'une image
  var DEBUT = '\u2066', FIN = '\u2069';       // « de gauche à droite » … « fin »
  var ajouts = [], sensVeille = null, sensMinuteur = 0;

  function enLigne(e) { var d = getComputedStyle(e).display; return d === 'inline' || d === 'contents'; }
  function oterReperes() {
    var i, n, marcheur = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (i = 0; i < ajouts.length; i++) if (ajouts[i].parentNode) ajouts[i].parentNode.removeChild(ajouts[i]);
    ajouts = [];
    while ((n = marcheur.nextNode())) if (/[\u2066\u2069]/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/[\u2066\u2069]/g, '');
  }
  // Suites de texte d'un bloc : [{texte, morceaux:[{noeud, debut, fin}]}], coupées aux retours à la ligne et aux sous-blocs
  function suites(bloc) {
    var liste = [], s = { texte: '', morceaux: [] };
    function couper() { if (s.texte) liste.push(s); s = { texte: '', morceaux: [] }; }
    function ajouter(n, t) { s.morceaux.push({ noeud: n, debut: s.texte.length, fin: s.texte.length + t.length }); s.texte += t; }
    (function lire(e) {
      for (var n = e.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3) { if (n.nodeValue) ajouter(n, n.nodeValue); continue; }
        if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') continue;
        if (n.tagName === 'BR') { couper(); continue; }
        var d = getComputedStyle(n);
        if (d.display === 'none' || d.position === 'absolute' || d.position === 'fixed') continue;
        if (n.matches('.katex,mjx-container,.MathJax,math,svg,sup,sub,img,input,select,textarea,canvas') || /^inline-/.test(d.display)) ajouter(n, OBJET);
        else if (d.display === 'inline' || d.display === 'contents') lire(n);
        else couper();
      }
    })(bloc);
    couper();
    return liste;
  }
  // Positions [début, fin] des calculs dans un texte
  function calculs(t) {
    var res = [], re = /[^\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]+/g, m;
    while ((m = re.exec(t))) {
      // une ponctuation collée au mot et suivie d'une espace sépare deux morceaux
      var bouts = m[0].split(/([.,;:!?…](?=\s|$)|\s[—–•|]\s|[«»"“”])/), pos = m.index;
      for (var i = 0; i < bouts.length; i++) {
        var b = bouts[i], a = pos, z = pos + b.length; pos = z;
        if (i % 2) continue;
        while (a < z && (!/[\w(\[{+\-−√π\uFFFCÀ-ÿα-ω]/.test(t[a]) || /^[+\-−]\s/.test(t.slice(a, z)))) a++;
        while (z > a && !/[\w)\]}%°²³!π\uFFFC€À-ÿα-ω]/.test(t[z - 1])) z--;
        // parenthèse de la phrase, ouverte ou fermée hors du calcul
        for (var encore = true; encore;) {
          encore = false;
          var c = t.slice(a, z), o = c.split('(').length, f = c.split(')').length;
          if (o > f && c[0] === '(') { a++; encore = true; }
          else if (f > o && c[c.length - 1] === ')') { z--; encore = true; }
        }
        while (a < z && /\s/.test(t[a])) a++;
        while (z > a && /\s/.test(t[z - 1])) z--;
        var calcul = t.slice(a, z);
        if (/[\w\uFFFCπ]/.test(calcul) && /[^\w.,]/.test(calcul.replace(/^\uFFFC$/, ''))) res.push([a, z]);
      }
    }
    return res;
  }
  /* On ne coupe jamais un texte en deux, et on n'écrit que dans ceux que Google a posés (<font>) :
     il doit retrouver les siens pour revenir au français, et retraduirait sans fin un texte d'origine modifié. */
  function place(suite, pos, fin) {
    var l = suite.morceaux, i = 0;
    while (fin ? pos > l[i].fin : pos >= l[i].fin) i++;
    var n = l[i].noeud, v = l[fin ? i + 1 : i - 1];
    function deGoogle(x) { return x.nodeType === 3 && x.parentElement.closest('font'); }
    if (deGoogle(n)) return { texte: n, d: pos - l[i].debut };
    if (n.nodeType === 3 && pos !== (fin ? l[i].fin : l[i].debut)) return null;   // au milieu d'un texte d'origine
    if (v && deGoogle(v.noeud)) return { texte: v.noeud, d: fin ? 0 : v.fin - v.debut };
    return { parent: n.parentNode, avant: fin ? n.nextSibling : n };
  }
  function ecrire(ou, car) {
    if (ou.texte) { ou.texte.nodeValue = ou.texte.nodeValue.slice(0, ou.d) + car + ou.texte.nodeValue.slice(ou.d); return; }
    var r = document.createElement('span'); r.className = 'mel-tr-ajout'; marquer(r); r.textContent = car;   // sinon Google le prendrait pour du texte à traduire
    ou.parent.insertBefore(r, ou.avant);
    ajouts.push(r);
  }
  function encadrer(suite, debut, fin) {
    var a = place(suite, debut, false), z = place(suite, fin, true);
    if (a && z) { ecrire(z, FIN); ecrire(a, DEBUT); }
  }
  function sensDeLecture() {
    if (!/\btranslated-rtl\b/.test(racine.className)) return;
    if (sensVeille) sensVeille.disconnect();
    oterReperes();
    var blocs = new Set(), i, e;
    var l = document.body.querySelectorAll('font');
    for (i = 0; i < l.length; i++) {
      if (!RTL.test(l[i].textContent)) continue;
      for (e = l[i].parentElement; e && e !== document.body && enLigne(e);) e = e.parentElement;
      if (e && e !== document.body && !e.closest('.mel-trad,.mel-dessins,svg')) blocs.add(e);
    }
    var aFaire = [];
    blocs.forEach(function (b) {
      if (!b.classList.contains('mel-rtl')) {
        if (getComputedStyle(b).textAlign === 'left') b.classList.add('mel-rtl-droite');
        // puce dessinée par la page, à gauche du texte : on la passe à droite avec son retrait
        var puce = getComputedStyle(b, '::before'), g = parseFloat(puce.left), retrait = getComputedStyle(b).paddingLeft;
        if (b.tagName === 'LI' && puce.content !== 'none' && puce.position === 'absolute' && g < parseFloat(retrait)) {
          b.style.setProperty('--mel-retrait', retrait); b.style.setProperty('--mel-puce', puce.left);
          b.classList.add('mel-rtl-puce');
        }
        b.classList.add('mel-rtl');
      }
      if (b.tagName === 'LI' && b.parentElement) b.parentElement.classList.add('mel-rtl');   // puces à droite
      aFaire = aFaire.concat(suites(b));
    });
    aFaire.forEach(function (s) {
      var c = calculs(s.texte);
      // de la fin vers le début : les positions déjà lues restent justes
      for (var k = c.length - 1; k >= 0; k--) encadrer(s, c[k][0], c[k][1]);
    });
    if (sensVeille) observerSens();
  }
  function observerSens() { sensVeille.observe(document.body, { childList: true, subtree: true, characterData: true }); }
  // Google traduit petit à petit, et les corrections s'ouvrent après coup : on repasse à chaque changement
  function suivreSens() {
    if (sensVeille) return;
    sensVeille = new MutationObserver(function () {
      if (sensMinuteur) return;
      sensMinuteur = setTimeout(function () { sensMinuteur = 0; sensDeLecture(); }, 250);
    });
    sensDeLecture(); observerSens();
  }
  function arreterSens() {
    if (sensVeille) { sensVeille.disconnect(); sensVeille = null; }
    clearTimeout(sensMinuteur); sensMinuteur = 0;
    oterReperes();
    var l = document.querySelectorAll('.mel-rtl');
    for (var i = 0; i < l.length; i++) {
      l[i].classList.remove('mel-rtl', 'mel-rtl-droite', 'mel-rtl-puce');
      l[i].style.removeProperty('--mel-retrait'); l[i].style.removeProperty('--mel-puce');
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
    if (nouvelEtat === 'traduit' && /\btranslated-rtl\b/.test(racine.className)) suivreSens();
  }

  /* Texte ajouté après coup (question suivante, correction…) : Google ne relit la page que si un
     élément est ajouté tout en bas de <body>. On y remet donc un repère vide à chaque nouveau texte. */
  var repere = null, relance = 0;
  function aTraduire(n) {
    var e = n.nodeType === 3 ? n.parentElement : n;
    if (!e || e.nodeType !== 1 || n === repere || e.closest('font,.notranslate,svg,script,style')) return false;
    return /[A-Za-zÀ-ÿ]{2,}/.test(n.textContent) && (n.nodeType === 3 || !n.querySelector('font'));
  }
  function relancerGoogle() {
    clearTimeout(relance);
    relance = setTimeout(function () {
      if (!repere) { repere = document.createElement('span'); repere.hidden = true; }
      document.body.appendChild(repere);
    }, 60);
  }

  function traduire() {
    var code = langue();
    if (!code) return;
    bouton.setAttribute('aria-busy', 'true');
    proteger(document.body);
    lireDessins(document.body);
    if (!veille) {
      veille = new MutationObserver(function (ms) {
        var nouveau = false, dessine = false;
        for (var k = 0; k < ms.length; k++) if (ms[k].addedNodes.length) revoir(ms[k].target);
        for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) {
          var n = ms[i].addedNodes[j];
          proteger(n);
          nouveau = nouveau || aTraduire(n);
          var p = n.nodeType === 1 ? n : n.parentElement;
          dessine = dessine || !!(p && (p.closest('svg') || (n.nodeType === 1 && n.querySelector('svg'))) && motDeDessin(n.textContent));
        }
        if (dessine && estTraduit()) lireDessins(document.body);
        if (nouveau && estTraduit()) relancerGoogle();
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
    function poserTemoin() { document.cookie = 'googtrans=/fr/' + code + ';path=/'; }
    poserTemoin();
    var d = document.createElement('div'); d.id = 'mel-trad-google'; document.body.appendChild(d);
    window.__melTradInit = function () {
      try {
        poserTemoin();   // dans le Bureau, l'autre cadre a pu l'effacer entre-temps
        new window.google.translate.TranslateElement({ pageLanguage: 'fr', includedLanguages: code, autoDisplay: false }, 'mel-trad-google');
      } catch (e) { fini('panne'); }
    };
    var s = document.createElement('script');
    s.src = 'https://translate.google.com/translate_a/element.js?cb=__melTradInit';
    s.onerror = function () { fini('panne'); };
    document.head.appendChild(s);
    attendre(function () { if (estTraduit()) return true; poserTemoin(); return false; },
      function () { fini('traduit'); }, function () { fini('panne'); }, 60);
  }
  // Dernier recours : recharger la page, qui sera traduite à l'arrivée
  function recharger() { location.reload(); }
  function francais() {
    try { localStorage.setItem(CLE_AUTO, 'non'); } catch (e) {}
    var r = boutonGoogle(':1.restore');
    if (!r) { effacerTemoin(); location.reload(); return; }
    bouton.setAttribute('aria-busy', 'true');
    arreterSens();
    oterDessins();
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
  // Changement fait dans une autre page ouverte (l'autre moitié du Bureau, un autre onglet) : on suit
  window.addEventListener('storage', function (e) {
    if (e.key === CLE) majBouton();
    if (e.key !== CLE_AUTO || !bouton || bouton.getAttribute('aria-busy') === 'true') return;
    if (e.newValue === 'non' && etat === 'traduit') francais();
    else if (e.newValue !== 'non' && etat !== 'traduit' && langue()) traduire();
  });

  window.MelTraduction = { langues: LANGUES, langue: langue, choisir: choisir };
})();
