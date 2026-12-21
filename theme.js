/* ═══════════════════════════════════════════════════════════════
   theme.js — Mathenlarge
   Mode sombre des fiches (exercices, leçons…), partagé avec le reste
   du site grâce à la clé localStorage « mathenlarge-theme ».
   - Choix enregistré sur le site → appliqué ; sinon réglage de l'appareil.
   - Le mode sombre inverse les couleurs de la page (les photos et vidéos
     gardent leurs vraies couleurs) : il marche sur toutes les fiches sans
     réécrire leur feuille de style.
   - L'impression reste toujours en clair.
   - Un petit bouton 🌙 / ☀️ permet de changer de thème sur la fiche.
   Utilisation : <script src="theme.js"></script> dans le <head>,
   le plus haut possible (pour éviter un flash blanc à l'ouverture).
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__melTheme) return;
  window.__melTheme = true;

  var ROOT = document.documentElement;
  var KEY = 'mathenlarge-theme';

  function lire() {
    var t = null;
    try { t = localStorage.getItem(KEY); } catch (e) {}
    if (t !== 'dark' && t !== 'light') {
      t = (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    }
    return t;
  }

  /* ---------- Feuille de style ---------- */
  var INV = 'invert(1) hue-rotate(180deg)';
  var css = [
    /* Toute la page est inversée (blanc → gris très foncé, texte → gris clair).
       Le filtre est posé sur <html> : les boutons « position:fixed » restent en place. */
    'html.mel-dark{filter:invert(.9) hue-rotate(180deg);background:#fff;color-scheme:light;}',
    /* Les images, vidéos et cadres reprennent leurs vraies couleurs (légèrement adoucies) */
    'html.mel-dark img,html.mel-dark picture,html.mel-dark video,html.mel-dark iframe,html.mel-dark object,html.mel-dark embed,html.mel-dark .mel-no-invert{filter:' + INV + ';}',
    'html.mel-dark picture img,html.mel-dark .mel-no-invert :is(img,picture,video,iframe,object,embed,.mel-no-invert){filter:none;}',
    /* Bouton de thème : au-dessus du bouton Imprimer (et de la calculatrice) */
    '.mel-theme-btn{position:fixed;bottom:88px;right:32px;z-index:10002;width:40px;height:40px;display:flex;align-items:center;justify-content:center;padding:0;border-radius:50%;border:1px solid rgba(30,58,95,.35);background:rgba(255,255,255,.85);font:1.1rem/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.12);}',
    'body:has(#calc-fab) .mel-theme-btn{bottom:156px;}',
    '.mel-theme-btn:hover,.mel-theme-btn:focus-visible{border-color:#1e3a5f;outline:none;}',
    /* Sur téléphone, comme le bouton Imprimer : rangé en bas de page, pas flottant */
    '@media(max-width:600px){.mel-theme-btn,body:has(#calc-fab) .mel-theme-btn{position:relative;bottom:auto;right:auto;margin:10px 20px 10px auto;box-shadow:none;}}',
    /* Les émojis du bouton gardent leurs couleurs */
    'html.mel-dark .mel-theme-btn{filter:none;}',
    'html.mel-dark .mel-theme-btn span{display:inline-block;filter:' + INV + ';}',
    /* Impression : toujours en clair */
    '@media print{html.mel-dark,html.mel-dark *{filter:none!important;}.mel-theme-btn{display:none!important;}}'
  ].join('\n');

  var style = document.createElement('style');
  style.id = 'mel-theme-style';
  style.textContent = css;
  (document.head || ROOT).appendChild(style);

  /* ---------- Blocs déjà foncés ----------
     Un bandeau foncé à texte blanc (en mode clair) deviendrait clair une fois
     inversé : on le repère et on lui garde ses couleurs d'origine. */
  function lum(r, g, b) { return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; }
  function couleurs(txt) {
    var out = [], re = /rgba?\(([^)]+)\)/g, m;
    while ((m = re.exec(txt))) {
      var v = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);
      out.push({ l: lum(v[0], v[1], v[2]), a: v.length > 3 ? v[3] : 1 });
    }
    return out;
  }
  function estFonce(cs) {
    var c = couleurs(cs.backgroundColor)[0];
    if (c && c.a >= 0.6 && c.l < 0.3) return true;
    var bi = cs.backgroundImage;
    if (bi && bi !== 'none' && bi.indexOf('gradient') >= 0) {
      var st = couleurs(bi).filter(function (x) { return x.a >= 0.6; });
      if (st.length) {
        var moy = st.reduce(function (s, x) { return s + x.l; }, 0) / st.length;
        if (moy < 0.3) return true;
      }
    }
    return false;
  }
  var SAUTER = /^(IMG|PICTURE|VIDEO|IFRAME|OBJECT|EMBED|SCRIPT|STYLE|SVG|CANVAS|BR|HTML|BODY)$/i;
  var scanne = false;
  function reperer() {
    if (scanne || !document.body) return;
    scanne = true;
    var tous = document.body.getElementsByTagName('*');
    for (var i = 0; i < tous.length; i++) {
      var el = tous[i];
      if (SAUTER.test(el.tagName) || el.closest('svg,.mel-no-invert,.mel-theme-btn')) continue;
      var cs = getComputedStyle(el);
      if (estFonce(cs)) el.classList.add('mel-no-invert', 'mel-fonce');
    }
  }

  /* ---------- Application ---------- */
  /* <script src="theme.js" data-natif> : la page a déjà son propre mode sombre
     (règles [data-theme="dark"]) ; on lui transmet seulement le thème. */
  var cs0 = document.currentScript;
  var NATIF = !!(cs0 && cs0.hasAttribute('data-natif'));
  var btn = null;
  function actuel() { return ROOT.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function peindre() {
    if (!btn) return;
    var sombre = actuel() === 'dark';
    btn.innerHTML = '<span>' + (sombre ? '☀️' : '🌙') + '</span>';
    btn.setAttribute('aria-label', sombre ? 'Passer en mode clair' : 'Passer en mode sombre');
    btn.title = btn.getAttribute('aria-label');
  }
  function appliquer(t) {
    ROOT.setAttribute('data-theme', t);
    if (!NATIF) {
      ROOT.classList.toggle('mel-dark', t === 'dark');
      if (t === 'dark' && document.readyState !== 'loading') reperer();
    }
    peindre();
  }
  function choisir(t) {
    try { localStorage.setItem(KEY, t); } catch (e) {}
    appliquer(t);
  }
  appliquer(lire());

  /* Pages « natives » : le choix fait avec leur propre bouton est enregistré
     pour tout le site. */
  if (NATIF && window.MutationObserver) {
    new MutationObserver(function () {
      var t = actuel(), s = null;
      try { s = localStorage.getItem(KEY); } catch (e) {}
      if (s !== t) { try { localStorage.setItem(KEY, t); } catch (e) {} }
      peindre();
    }).observe(ROOT, { attributes: true, attributeFilter: ['data-theme'] });
  }

  /* Changement fait dans un autre onglet (page d'accueil, exerciseur…) */
  window.addEventListener('storage', function (e) {
    if (e.key === KEY || e.key === null) appliquer(lire());
  });
  /* Retour arrière (page restaurée depuis le cache du navigateur) */
  window.addEventListener('pageshow', function (e) { if (e.persisted) appliquer(lire()); });
  /* Réglage de l'appareil, si aucun choix n'est enregistré */
  if (window.matchMedia) {
    var mq = matchMedia('(prefers-color-scheme: dark)');
    var suivre = function () { appliquer(lire()); };
    if (mq.addEventListener) mq.addEventListener('change', suivre);
    else if (mq.addListener) mq.addListener(suivre);
  }

  /* ---------- Bouton ---------- */
  function ajouterBouton() {
    if (btn || !document.body) return;
    /* La page a déjà son bouton de thème : on n'en ajoute pas un second */
    if (document.getElementById('themeBtn') || document.getElementById('theme') || document.getElementById('themeToggle')) return;
    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'themeBtn';            /* ignoré par sauvegarde.js */
    btn.className = 'mel-theme-btn mel-hide-print';
    btn.addEventListener('click', function () {
      choisir(actuel() === 'dark' ? 'light' : 'dark');
    });
    document.body.appendChild(btn);
    peindre();
  }
  function pret() {
    ajouterBouton();
    if (!NATIF && actuel() === 'dark') reperer();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pret);
  else pret();
})();
