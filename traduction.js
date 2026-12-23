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

   Langues écrites de droite à gauche (arabe, persan, ourdou, pachto…) : les
   textes passent de droite à gauche ; les calculs, les formules et la mise
   en page restent de gauche à droite (voir « Sens de lecture »).

   Mode Bureau : la leçon et l'exercice, affichés dans deux cadres, sont
   traduits comme ailleurs, et changent de langue ensemble.

   Pages concernées : leçons, fiches d'exercices et Starters. Un exerciseur
   n'est traduit que s'il le demande, <html data-traduction="oui">, une fois
   vérifié que son code ne relit pas le texte affiché pour corriger, et que
   les mots des consignes restent ceux des boutons (OUI / NON…). Une page
   peut aussi refuser : <html data-traduction="non">.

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
    '.goog-text-highlight,font[class*="VIpgJd"]{background:none!important;box-shadow:none!important}' +
    '#mel-trad-google{display:none!important}' +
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
  var JAMAIS = '.notranslate,.katex,mjx-container,.MathJax,math,code,pre,kbd,samp,svg,canvas,input,textarea,select,sup,sub,var,' +
               '[class*="frac"],[class*="math"],[class*="formule"],[class*="equation"],[class*="mel-saisie"],.cq-ico';
  // Texte « de maths » : pas de mot de trois lettres ou plus (a, b, x, AB, 3x + 2, 12 cm…)
  var PETITS_MOTS = /^(et|ou|un|le|la|de|du|en|au|si|ne|on|il|sa|se|ce|tu|ta|te|Et|Ou|Un|Le|La|De|Du|En|Au|Si|Ne|On|Il|Sa|Se|Ce|Tu|Ta)$/;
  // Jours et mois abrégés : seuls, Google traduit « mer. » par la mer et « jeu. » par un jeu
  var ABREGES = /^(lun|mar|mer|jeu|ven|sam|dim|janv|févr|avr|juil|sept|oct|nov|déc)\.$/i;
  function estMaths(t) {
    t = t.trim();
    if (PETITS_MOTS.test(t)) return false;
    if (ABREGES.test(t)) return true;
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
    var r = document.createElement('span'); marquer(r); r.textContent = car;   // sinon Google le prendrait pour du texte à traduire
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
      if (e && e !== document.body && !e.closest('.mel-trad,svg')) blocs.add(e);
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
    if (!veille) {
      veille = new MutationObserver(function (ms) {
        var nouveau = false;
        for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) {
          var n = ms[i].addedNodes[j];
          proteger(n);
          nouveau = nouveau || aTraduire(n);
        }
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
