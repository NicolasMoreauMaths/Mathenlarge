/* ═══════════════════════════════════════════════════════════════
   curseur.js — Mathenlarge
   Pointeurs de souris et petits effets (traînée, éclat au clic)
   choisis par l'élève dans « Ma déco » (page d'accueil).
   Chaque grade en débloque de nouveaux, comme les décos.

   Sur téléphone / tablette il n'y a pas de pointeur : seuls la traînée
   (qui suit le doigt) et l'effet au clic (au toucher) s'appliquent.
   Tout est coupé si l'élève a demandé « réduire les animations ».

   À placer dans <head> :
   <script src="curseur.js" defer></script>
   (dans un jeu rangé dans un dossier : ../curseur.js)
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  // Progression enregistrée sous le code personnel de l'élève, s'il l'a tapé (voir sauvegarde-code.js)
  try {
    var ici = document.currentScript;
    if (ici && !window.MelSauvegarde && !window.melSauvegardeDemandee && !/prof/.test(location.pathname) && localStorage.getItem('mel_sauvegarde')) {
      window.melSauvegardeDemandee = true;
      var enLigne = document.createElement('script');
      enLigne.src = new URL('sauvegarde-code.js', ici.src).href;
      document.head.appendChild(enLigne);
    }
  } catch (e) {}

  if (window.mlCurseurs) return;

  var CLE = 'mathenlarge_curseur';
  // Seuils d'XP des grades G → S : doivent rester égaux aux « next » de XP_RANKS dans index.html
  var SEUILS = [100, 400, 1200, 3000, 6000, 9500, 14000];
  // Grade obtenu avec les seuils d'avant (voir xp-ateliers.js) : il reste acquis
  var ANCIENS_SEUILS = [100, 350, 900, 2000, 4000, 5500, 8500];

  function rangActuel() {
    var xp = 0, acquis = null, rang = 0;
    try {
      xp = parseInt(localStorage.getItem('mathenlarge_xp_total')) || 0;
      acquis = localStorage.getItem('mathenlarge_rang_acquis');
    } catch (e) {}
    var seuils = acquis === null ? ANCIENS_SEUILS : SEUILS;   // pas encore passé par l'accueil depuis le changement
    while (rang < seuils.length && xp >= seuils[rang]) rang++;
    return Math.max(rang, Math.min(SEUILS.length, parseInt(acquis) || 0));
  }
  function estDecembre() { return new Date().getMonth() === 11; }

  /* ---------- Images ----------
     Objets 3D « Fluent Emoji » (Microsoft), flèche, main et étincelles de Kenney :
     ressources libres, voir deco/LICENCES.md. Rien n'est téléchargé tant que
     l'élève n'a pas choisi un curseur ou un effet. */
  var ici = document.currentScript && document.currentScript.src;
  var DECO = ici ? new URL('deco/', ici).href : 'deco/';

  // Curseur en 40 px, avec une image deux fois plus fine pour les écrans précis
  function url(nom, x, y, repli) {
    var u1 = 'url("' + DECO + 'curseurs/' + nom + '.png")', fin = ' ' + x + ' ' + y + ', ' + repli;
    var net = 'image-set(' + u1 + ' 1x, url("' + DECO + 'curseurs/' + nom + '@2x.png") 2x)' + fin;
    var ok = window.CSS && CSS.supports && CSS.supports('cursor', net);
    return ok ? net : u1 + fin;
  }

  /* ---------- Catalogue ----------
     rang : grade minimal (0 = G Apprenti … 7 = S Légende) ; saison : seulement en décembre
     pt : le point qui clique, dans l'image de 40 px. Chaque pointeur a deux images :
     <id>.png et <id>-clic.png (sur ce qui se clique). */
  var POINTEURS = [
    { id: 'classique', nom: 'Classique', rang: 0 },
    { id: 'fleche', nom: 'Flèche Mathenlarge', rang: 0, pt: [4, 3], ptClic: [11, 2] },
    { id: 'cr-orange', nom: 'Crayon orange', rang: 0, pt: [2, 2] },
    { id: 'cr-bleu', nom: 'Crayon bleu', rang: 1, pt: [2, 2] },
    { id: 'cr-vert', nom: 'Crayon vert', rang: 2, pt: [2, 2] },
    { id: 'bulle', nom: 'Bulle de savon', rang: 3 },
    { id: 'cr-rose', nom: 'Crayon framboise', rang: 3, pt: [2, 2] },
    { id: 'cr-arc', nom: 'Crayon arc-en-ciel', rang: 4, pt: [2, 2] },
    { id: 'cr-or', nom: 'Stylo doré', rang: 5, pt: [2, 2] },
    { id: 'cr-amethyste', nom: 'Plume améthyste', rang: 6, pt: [2, 2] },
    { id: 'cr-legende', nom: 'Baguette légendaire', rang: 7, pt: [11, 12] },
    { id: 'cr-noel', nom: 'Sucre d’orge', saison: true, pt: [3, 6] }
  ];

  /* Traînées et clics : « bande » est une image de n vignettes carrées côte à côte.
     t : taille (min, max) ; g : gravité ; vr : rotation ; ms : durée. */
  var TRAINEES = [
    { id: 'aucune', nom: 'Aucune', rang: 0 },
    { id: 'symboles', nom: 'Symboles', rang: 2, bande: 'symboles', n: 9, t: [17, 25], g: 60, vr: 2.4, ms: 900 },
    { id: 'chiffres', nom: 'Chiffres', rang: 4, bande: 'chiffres', n: 10, t: [18, 25], g: 90, vr: 2, ms: 900 },
    { id: 'etoiles', nom: 'Poussière d’or', rang: 7, bande: 'etoiles', n: 4, t: [12, 27], g: 34, vr: 1.8, ms: 1000, dense: true },
    { id: 'flocons', nom: 'Flocons', saison: true, bande: 'flocons', n: 3, t: [13, 25], g: 26, vr: 1.6, ms: 1250 }
  ];
  var CLICS = [
    { id: 'rien', nom: 'Rien', rang: 0 },
    { id: 'eclat', nom: 'Éclat de symboles', rang: 1, bande: 'symboles', n: 9 },
    { id: 'feu', nom: 'Feu d’artifice', rang: 5, bande: 'feu', n: 12 }
  ];
  var LISTES = { ptr: POINTEURS, trail: TRAINEES, click: CLICS };
  var DEFAUT = { ptr: 'classique', trail: 'aucune', click: 'rien' };

  function debloque(o) { return o.saison ? estDecembre() : rangActuel() >= o.rang; }
  function trouve(type, id) { return LISTES[type].filter(function (o) { return o.id === id; })[0]; }

  function lire() {
    var c = {};
    try { c = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) {}
    var r = {};
    for (var t in LISTES) {
      var o = trouve(t, c[t]);
      r[t] = (o && debloque(o)) ? o.id : DEFAUT[t];   // un choix plus disponible (fin de saison…) revient au défaut
    }
    return r;
  }
  var choix = lire();

  /* ---------- Styles ---------- */
  var css =
    'html.mel-cur{cursor:var(--mel-c)}' +
    'html.mel-cur .mel-p{cursor:var(--mel-cp)!important}' +
    'html.mel-cur .mel-d{cursor:var(--mel-c)!important}' +
    'html.mel-bulle,html.mel-bulle .mel-p,html.mel-bulle .mel-d{cursor:none!important}' +
    'html:is(.mel-cur,.mel-bulle) :is(input:not([type=button],[type=submit],[type=reset],[type=checkbox],[type=radio],[type=range],[type=color],[type=file],[type=image]),textarea,[contenteditable=true],[contenteditable=""]){cursor:text}' +
    '#mel-calque{position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:none;overflow:visible;pointer-events:none;z-index:2147483000;display:block}' +
    '#mel-dot,#mel-ring{position:fixed;left:0;top:0;pointer-events:none;z-index:1;border-radius:50%;display:none}' +
    '#mel-dot{width:7px;height:7px;margin:-3.5px 0 0 -3.5px;background:#7c5cbf}' +
    '#mel-ring{width:34px;height:34px;margin:-17px 0 0 -17px;background:url("' + DECO + 'objets/bulle.webp") center/contain no-repeat;filter:drop-shadow(0 1px 2px rgba(80,50,140,.45));transition:width .2s,height .2s,margin .2s}' +
    '#mel-ring.mel-big{width:46px;height:46px;margin:-23px 0 0 -23px}' +
    '#mel-ring.mel-down{width:24px;height:24px;margin:-12px 0 0 -12px}' +
    'html.mel-bulle.mel-bv #mel-dot,html.mel-bulle.mel-bv #mel-ring{display:block}' +
    '#mel-fx{position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none}' +
    '@media (pointer:coarse){#mel-dot,#mel-ring{display:none!important}}' +
    '@media print{#mel-calque{display:none!important}}';   // jamais d'effet figé sur une fiche imprimée
  var style = document.createElement('style');
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);

  var html = document.documentElement;
  var reduit = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var dot = null, ring = null;

  /* ---------- Calque ----------
     Tout ce qu'on dessine est dans un seul calque, posé par-dessus la page. Une fenêtre
     modale (<dialog>) ou un élément en plein écran passe au-dessus de tout, même du plus
     grand z-index : le calque y monte alors à son tour (popover), après eux. */
  var calque = null, dessusConnus = [], dessusVu = 0;
  var PEUT_MONTER = 'showPopover' in HTMLElement.prototype;
  function leCalque() {
    if (!calque && document.body) {
      calque = document.createElement('div'); calque.id = 'mel-calque'; calque.setAttribute('aria-hidden', 'true');
      document.body.appendChild(calque);
    }
    return calque;
  }
  function monter() {
    var now = performance.now();
    if (!calque || now - dessusVu < 60) return;
    dessusVu = now;
    var liste = [], plein = document.fullscreenElement || document.webkitFullscreenElement;
    try { liste = [].slice.call(document.querySelectorAll('dialog:modal,[popover]:popover-open')); }
    catch (e) { liste = [].slice.call(document.querySelectorAll('dialog[open]')); }
    if (plein) liste.push(plein);
    liste = liste.filter(function (e) { return e !== calque; });
    var nouveau = liste.some(function (e) { return dessusConnus.indexOf(e) < 0; });
    dessusConnus = liste;
    if (!PEUT_MONTER) {   // navigateur ancien : la bulle serait cachée derrière, on rend le vrai curseur
      if (choix.ptr === 'bulle') html.classList.toggle('mel-bulle', !liste.length);
      return;
    }
    try {
      if ((nouveau || !liste.length) && calque.matches(':popover-open')) calque.hidePopover();
      if (nouveau) { calque.setAttribute('popover', 'manual'); calque.showPopover(); }
      else if (!liste.length) calque.removeAttribute('popover');
    } catch (e) {}
  }
  document.addEventListener('close', function () { dessusConnus = []; }, true);   // une fenêtre fermée peut se rouvrir

  function appliquer() {
    var p = trouve('ptr', choix.ptr);
    var img = p.id !== 'classique' && p.id !== 'bulle';
    html.classList.toggle('mel-cur', img);
    html.classList.toggle('mel-bulle', p.id === 'bulle');
    if (img) {
      html.style.setProperty('--mel-c', url(p.id, p.pt[0], p.pt[1], 'auto'));
      var pc = p.ptClic || p.pt;
      html.style.setProperty('--mel-cp', url(p.id + '-clic', pc[0], pc[1], 'pointer'));
    } else {
      html.style.removeProperty('--mel-c');
      html.style.removeProperty('--mel-cp');
    }
    if (p.id === 'bulle' && !dot && leCalque()) {
      ring = document.createElement('div'); ring.id = 'mel-ring';
      dot = document.createElement('div'); dot.id = 'mel-dot';
      calque.appendChild(ring); calque.appendChild(dot);
      boucle();
    }
  }

  /* ---------- Survol : on garde les curseurs propres à chaque page ----------
     Les éléments où la page demande la « main » (pointer) prennent la version
     « survol » du curseur ; la flèche par défaut prend le curseur choisi ;
     tous les autres (texte, glisser, viseur…) restent tels que la page les a prévus. */
  var mx = -100, my = -100, rx = -100, ry = -100;
  function survol(t) {
    if (!t || t.nodeType !== 1) return;
    if (html.classList.contains('mel-cur') || html.classList.contains('mel-bulle')) {
      if (!t.classList.contains('mel-p') && !t.classList.contains('mel-d')) {
        var c = getComputedStyle(t).cursor;
        if (c === 'pointer') t.classList.add('mel-p');
        else if (c === 'default') t.classList.add('mel-d');
      }
    }
    if (ring) {
      ring.classList.toggle('mel-big', !!(t.closest && t.closest('.mel-p')));
      // la bulle ne s'affiche que là où le vrai curseur est caché (pas sur les champs de texte, etc.)
      html.classList.toggle('mel-bv', !document.pointerLockElement && getComputedStyle(t).cursor === 'none');
    }
  }
  document.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse') return;
    monter(); survol(e.target);
  }, true);
  document.addEventListener('pointerleave', function () { html.classList.remove('mel-bv'); });

  function boucle() {
    var k = reduit.matches ? 1 : 0.25;
    rx += (mx - rx) * k; ry += (my - ry) * k;
    if (ring) ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
    requestAnimationFrame(boucle);
  }

  /* ---------- Effets ---------- */
  /* Hasard propre aux effets : on ne touche JAMAIS à Math.random, que sauvegarde.js
     rend reproductible pour retrouver les mêmes questions au rechargement. */
  var tampon = new Uint32Array(1);
  function alea() {
    if (window.crypto && crypto.getRandomValues) { crypto.getRandomValues(tampon); return tampon[0] / 4294967296; }
    return (performance.now() * 9301 + 49297) % 233280 / 233280;
  }
  function entre(a, b) { return a + alea() * (b - a); }

  /* Tous les objets sont dessinés sur un seul canevas, posé par-dessus la page et
     transparent aux clics. Il ne tourne que tant qu'il reste quelque chose à l'écran. */
  var toile = null, ctx = null, objets = [], boucleFx = 0, avant = 0, dpr = 1, bandes = {}, MAX = 140;
  function bande(nom) {
    if (!bandes[nom]) { bandes[nom] = new Image(); bandes[nom].src = DECO + 'effets/' + nom + '.webp'; }
    return bandes[nom];
  }
  function tailler() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    toile.width = innerWidth * dpr; toile.height = innerHeight * dpr;
  }
  function preparer() {
    if (toile || !leCalque()) return;
    toile = document.createElement('canvas'); toile.id = 'mel-fx'; toile.setAttribute('aria-hidden', 'true');
    ctx = toile.getContext('2d');
    calque.appendChild(toile); tailler();
    window.addEventListener('resize', tailler);
  }
  // o : { b: bande, k: vignette, x, y, vx, vy, g, t: taille, r, vr, ms, frein }
  function lancer(o) {
    preparer();
    if (!ctx) return;
    if (objets.length >= MAX) objets.shift();
    o.age = 0; objets.push(o);
    if (!boucleFx) { avant = performance.now(); boucleFx = requestAnimationFrame(animer); }
  }
  function animer(now) {
    var dt = Math.min(0.05, (now - avant) / 1000); avant = now;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, toile.width, toile.height);
    objets = objets.filter(function (o) { o.age += dt * 1000; return o.age < o.ms; });
    objets.forEach(function (o) {
      var f = Math.exp(-(o.frein || 0) * dt), im = bande(o.b), c = im.naturalHeight;
      o.vx *= f; o.vy = o.vy * f + o.g * dt;
      o.x += o.vx * dt; o.y += o.vy * dt; o.r += o.vr * dt;
      if (!c) return;
      var u = o.age / o.ms;
      // l'objet surgit (un peu trop grand), reste net, puis rétrécit en s'effaçant
      var e = u < 0.12 ? 0.4 + u / 0.12 * 0.75 : u < 0.22 ? 1.15 - (u - 0.12) * 1.5 : 1 - Math.pow((u - 0.22) / 0.78, 2) * 0.55;
      var T = o.t * e;
      ctx.globalAlpha = u < 0.5 ? 1 : 1 - Math.pow((u - 0.5) / 0.5, 1.6);
      ctx.setTransform(dpr, 0, 0, dpr, o.x * dpr, o.y * dpr); ctx.rotate(o.r);
      ctx.drawImage(im, o.k * c, 0, c, c, -T / 2, -T / 2, T, T);
    });
    ctx.globalAlpha = 1;
    boucleFx = objets.length ? requestAnimationFrame(animer) : 0;
  }

  /* Une page redessine souvent ses boutons au survol ou au clic : le nouveau bouton, sous un
     pointeur immobile, n'a pas encore le curseur choisi. On revérifie juste après. */
  var attente = 0;
  function revoir() {
    if (!html.classList.contains('mel-cur') && !ring) return;
    clearTimeout(attente);
    attente = setTimeout(function () { monter(); survol(document.elementFromPoint(mx, my)); }, 150);
  }
  // Écouté « en capture » : un jeu qui garde un geste pour lui n'arrête pas les effets
  var dernier = 0, lx = 0, ly = 0, tour = 0, revu = 0;
  document.addEventListener('pointermove', function (e) {
    if (document.pointerLockElement) return;   // jeu en 3D : la souris tourne la tête, il n'y a pas de pointeur
    var souris = e.pointerType === 'mouse';
    monter();
    if (souris) {
      if (performance.now() - revu > 200) { revu = performance.now(); survol(e.target); }
      revoir();
      mx = e.clientX; my = e.clientY;
      if (dot) dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
    }
    var t = trouve('trail', choix.trail);
    if (!t.bande || reduit.matches) return;
    var x = e.clientX, y = e.clientY, now = performance.now();
    if (now - dernier < (t.dense ? 26 : 42) || Math.hypot(x - lx, y - ly) < (t.dense ? 11 : 19)) return;
    dernier = now; lx = x; ly = y;
    // les vignettes défilent dans l'ordre : deux voisines ne se ressemblent jamais
    var k = tour++ % t.n;
    // à la souris, derrière le pointeur ; au doigt, juste au-dessus pour rester visible
    lancer({ b: t.bande, k: k, x: x + (souris ? 20 : 0) + entre(-5, 5), y: y + (souris ? 26 : -36) + entre(-5, 5),
      vx: entre(-24, 24), vy: souris ? entre(-4, 18) : -entre(20, 46), g: souris ? t.g : t.g * 0.4,
      t: entre(t.t[0], t.t[1]) * (souris ? 1 : 1.15), r: entre(-0.5, 0.5), vr: entre(-t.vr, t.vr), ms: t.ms * entre(0.85, 1.15) });
  }, { passive: true, capture: true });

  document.addEventListener('pointerdown', function (e) {
    if (document.pointerLockElement) return;
    monter();
    if (ring) ring.classList.add('mel-down');
    var c = trouve('click', choix.click);
    if (!c.bande || reduit.matches) return;
    var x = e.clientX, y = e.clientY, i, a, v;
    if (c.id === 'eclat') {
      for (i = 0; i < 9; i++) {
        a = i / 9 * Math.PI * 2 + entre(-0.2, 0.2); v = entre(210, 330);
        lancer({ b: c.bande, k: i, x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 190, frein: 4, t: entre(20, 29), r: entre(-0.6, 0.6), vr: entre(-4, 4), ms: entre(700, 900) });
      }
    } else {
      // un éclat central, une couronne d'étincelles rapides et une couronne d'étoiles
      lancer({ b: c.bande, k: 6, x: x, y: y, vx: 0, vy: 0, g: 0, t: 96, r: 0, vr: 1.5, ms: 380 });
      for (i = 0; i < 14; i++) {
        a = i / 14 * Math.PI * 2; v = entre(420, 520);
        lancer({ b: c.bande, k: 6 + i % 6, x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 130, frein: 4, t: entre(26, 38), r: a, vr: entre(-2, 2), ms: entre(800, 1050) });
      }
      for (i = 0; i < 12; i++) {
        a = (i + 0.5) / 12 * Math.PI * 2; v = entre(230, 330);
        lancer({ b: c.bande, k: i % 6, x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 210, frein: 3.4, t: entre(16, 26), r: a, vr: entre(-5, 5), ms: entre(850, 1150) });
      }
    }
  }, { passive: true, capture: true });
  document.addEventListener('pointerup', function (e) {
    if (ring) ring.classList.remove('mel-down');
    if (e.pointerType === 'mouse') revoir();
  }, true);

  // Les images de l'effet choisi sont chargées d'avance : le premier geste est déjà joli
  function precharger() {
    if (reduit.matches) return;
    ['trail', 'click'].forEach(function (g) { var o = trouve(g, choix[g]); if (o.bande) bande(o.bande); });
  }

  // Petit dessin des cartes de « Ma déco »
  function apercu(type, o) {
    var f = type === 'ptr' ? (o.id === 'bulle' ? 'objets/bulle.webp' : o.pt ? 'curseurs/' + o.id + '@2x.png' : '') : (o.bande ? 'effets/apercu-' + o.id + '.webp' : '');
    if (f) return '<img src="' + DECO + f + '" width="44" height="44" alt="" loading="lazy">';
    return '<svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true">' + (type === 'ptr'
      ? '<path d="M8 4v20l5.2-4.6 3.4 7.6 3.5-1.5-3.4-7.5h6.9z" fill="#fff" stroke="#2d2d3a" stroke-width="1.6" stroke-linejoin="round"/>'
      : '<circle cx="16" cy="16" r="10" fill="none" stroke="#a9a5b8" stroke-width="2.4"/><path d="M9 23 23 9" stroke="#a9a5b8" stroke-width="2.4"/>') + '</svg>';
  }

  /* ---------- API pour « Ma déco » ---------- */
  window.mlCurseurs = {
    listes: LISTES,
    noms: { ptr: 'Pointeur', trail: 'Traînée', click: 'Au clic' },
    get: function () { return { ptr: choix.ptr, trail: choix.trail, click: choix.click }; },
    debloque: debloque,
    apercu: apercu,
    set: function (type, id) {
      var o = trouve(type, id);
      if (!o || !debloque(o)) return false;
      choix[type] = id;
      try { localStorage.setItem(CLE, JSON.stringify(choix)); } catch (e) {}
      appliquer(); precharger();
      return true;
    }
  };

  precharger();
  appliquer();   // pose le curseur sur <html> tout de suite
  if (!document.body) document.addEventListener('DOMContentLoaded', appliquer);   // la bulle a besoin du <body>
})();
