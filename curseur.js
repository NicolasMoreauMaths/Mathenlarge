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
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.mlCurseurs) return;

  var CLE = 'mathenlarge_curseur';
  // Seuils d'XP des grades G → S : doivent rester égaux aux « next » de XP_RANKS dans index.html
  var SEUILS = [100, 350, 900, 2000, 4000, 5500, 8500];

  function rangActuel() {
    var xp = 0;
    try { xp = parseInt(localStorage.getItem('mathenlarge_xp_total')) || 0; } catch (e) {}
    for (var i = 0; i < SEUILS.length; i++) if (xp < SEUILS[i]) return i;
    return SEUILS.length;
  }
  function estDecembre() { return new Date().getMonth() === 11; }

  /* ---------- Dessins (SVG 32×32) ---------- */
  function url(svg, x, y, repli) {
    return 'url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'>" + svg + '</svg>') + '") ' + x + ' ' + y + ', ' + repli;
  }
  var A = 'M3 2 L3 24 L9 18.5 L13 27 L17 25.2 L13 16.8 L21 16.8 Z';
  function fleche(c, trait, point) {
    return "<path d='" + A + "' fill='" + c + "' stroke='" + (trait || 'white') + "' stroke-width='1.8' stroke-linejoin='round'/>" +
      (point ? "<circle cx='25' cy='7' r='4' fill='" + point + "' stroke='white' stroke-width='1.5'/>" : '');
  }
  function crayon(c, motif, gomme) {
    return "<g transform='translate(2 2) rotate(45)'><polygon points='0,0 9,-4.5 9,4.5' fill='#f6d7a7' stroke='#2d2d3a' stroke-width='1'/>" +
      "<polygon points='0,0 3.2,-1.6 3.2,1.6' fill='#2d2d3a'/><rect x='9' y='-4.5' width='22' height='9' fill='" + c + "'/>" + (motif || '') +
      "<rect x='9' y='-4.5' width='22' height='9' fill='none' stroke='#2d2d3a' stroke-width='1'/>" +
      "<rect x='31' y='-4.5' width='3.5' height='9' fill='#bbb' stroke='#2d2d3a' stroke-width='1'/>" +
      "<rect x='34.5' y='-4.5' width='4' height='9' rx='1.5' fill='" + (gomme || '#f49ac1') + "' stroke='#2d2d3a' stroke-width='1'/></g>";
  }
  function rayures(c) {
    return [11, 17, 23, 29].map(function (x) { return "<polygon points='" + x + ',-4.5 ' + (x + 3) + ',-4.5 ' + x + ',4.5 ' + (x - 3) + ",4.5' fill='" + c + "'/>"; }).join('');
  }
  var BRILLANT = "<rect x='9' y='-3' width='22' height='1.6' fill='white' opacity='.55'/><path d='M14 1.5 l1 -1 l1 1 l-1 1 Z M22 -1 l1 -1 l1 1 l-1 1 Z M27 2 l.8 -.8 l.8 .8 l-.8 .8 Z' fill='white'/>";
  var ARC = ['#e8734a', '#d4a017', '#5cba7d', '#3b9fd4', '#7c5cbf'].map(function (c, i) { return "<rect x='" + (9 + i * 4.4) + "' y='-4.5' width='4.4' height='9' fill='" + c + "'/>"; }).join('');

  /* ---------- Catalogue ----------
     rang : grade minimal (0 = G Apprenti … 7 = S Légende) ; saison : seulement en décembre */
  var POINTEURS = [
    { id: 'classique', nom: 'Classique', rang: 0, svg: fleche('white', '#2d2d3a') },
    { id: 'fleche', nom: 'Flèche Mathenlarge', rang: 0, svg: fleche('#7c5cbf'), survol: fleche('#e8734a', 'white', '#7c5cbf'), pt: [3, 2] },
    { id: 'cr-orange', nom: 'Crayon orange', rang: 0, svg: crayon('#e8734a') },
    { id: 'cr-bleu', nom: 'Crayon bleu', rang: 1, svg: crayon('#3b9fd4') },
    { id: 'cr-vert', nom: 'Crayon vert', rang: 2, svg: crayon('#5cba7d') },
    { id: 'bulle', nom: 'Bulle discrète', rang: 3, svg: "<circle cx='16' cy='16' r='9' fill='none' stroke='#7c5cbf' stroke-width='2.2'/><circle cx='16' cy='16' r='2.6' fill='#7c5cbf'/>" },
    { id: 'cr-rose', nom: 'Crayon framboise', rang: 3, svg: crayon('#c2447a') },
    { id: 'cr-arc', nom: 'Crayon arc-en-ciel', rang: 4, svg: crayon('#e8734a', ARC) },
    { id: 'cr-or', nom: 'Crayon doré', rang: 5, svg: crayon('#f2b705', BRILLANT, '#fff3c4') },
    { id: 'cr-amethyste', nom: 'Crayon améthyste', rang: 6, svg: crayon('#9b59d6', BRILLANT, '#e6d4ff') },
    { id: 'cr-legende', nom: 'Crayon légendaire', rang: 7, svg: crayon('#ff9f43', rayures('#ffd36b') + BRILLANT, '#fff3c4') },
    { id: 'cr-noel', nom: 'Sucre d’orge', saison: true, svg: crayon('#ffffff', rayures('#d62f3a'), '#2e8b57') }
  ];
  POINTEURS.forEach(function (p) {
    if (p.id.indexOf('cr-') === 0) {
      p.pt = [2, 2];
      // sur ce qui se clique, le crayon passe au violet (à l'or pour les crayons précieux)
      p.survol = p.rang >= 5 ? crayon('#ffcf33', BRILLANT, '#fff3c4') : crayon('#7c5cbf');
    }
  });

  var TRAINEES = [
    { id: 'aucune', nom: 'Aucune', rang: 0, svg: "<path d='M8 24 L24 8' stroke='#aaa' stroke-width='2.5' stroke-linecap='round'/>" },
    { id: 'symboles', nom: 'Symboles', rang: 2,
      svg: "<text x='3' y='14' font-size='13' font-weight='800' fill='#e8734a'>π</text><text x='15' y='22' font-size='13' font-weight='800' fill='#3b9fd4'>+</text><text x='7' y='30' font-size='12' font-weight='800' fill='#5cba7d'>×</text>",
      sym: ['+', '−', '×', '÷', 'π', '√', '=', '%', '²', '∞'], col: ['#e8734a', '#3b9fd4', '#d4a017', '#5cba7d', '#c2447a', '#1f9c8c', '#7c5cbf'] },
    { id: 'chiffres', nom: 'Chiffres', rang: 4,
      svg: "<text x='3' y='15' font-size='13' font-weight='800' fill='#2f80ed'>3</text><text x='14' y='23' font-size='13' font-weight='800' fill='#22b573'>7</text><text x='22' y='13' font-size='11' font-weight='800' fill='#e8734a'>1</text>",
      sym: '0123456789'.split(''), col: ['#2f80ed', '#22b573', '#e8734a', '#9b59d6'] },
    { id: 'etoiles', nom: 'Poussière d’or', rang: 7,
      svg: "<text x='4' y='16' font-size='14' fill='#f2b705'>✦</text><text x='16' y='26' font-size='11' fill='#ff9f43'>✦</text><text x='19' y='12' font-size='8' fill='#f2b705'>✦</text>",
      sym: ['✦', '✧', '★', '·'], col: ['#f2b705', '#ff9f43', '#ffd36b'] },
    { id: 'flocons', nom: 'Flocons', saison: true,
      svg: "<text x='4' y='17' font-size='14' fill='#3b9fd4'>❄</text><text x='17' y='27' font-size='10' fill='#7fc4ee'>❄</text>",
      sym: ['❄', '❅', '❆'], col: ['#3b9fd4', '#7fc4ee', '#a9d8f5'] }
  ];
  var CLICS = [
    { id: 'rien', nom: 'Rien', rang: 0, svg: "<circle cx='16' cy='16' r='4' fill='#aaa'/>" },
    { id: 'eclat', nom: 'Éclat de symboles', rang: 1,
      svg: "<g font-size='10' font-weight='800'><text x='12' y='9' fill='#e8734a'>+</text><text x='22' y='19' fill='#3b9fd4'>×</text><text x='12' y='29' fill='#5cba7d'>÷</text><text x='2' y='19' fill='#c2447a'>π</text></g><circle cx='16' cy='16' r='2.5' fill='#7c5cbf'/>" },
    { id: 'feu', nom: 'Feu d’artifice', rang: 5,
      svg: "<g stroke-width='2.2' stroke-linecap='round'><path d='M16 16 L16 4' stroke='#f2b705'/><path d='M16 16 L27 11' stroke='#e8734a'/><path d='M16 16 L24 26' stroke='#7c5cbf'/><path d='M16 16 L7 26' stroke='#3b9fd4'/><path d='M16 16 L5 11' stroke='#5cba7d'/></g>" }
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
    '#mel-dot,#mel-ring{position:fixed;left:0;top:0;pointer-events:none;z-index:2147483001;border-radius:50%;display:none}' +
    '#mel-dot{width:7px;height:7px;margin:-3.5px 0 0 -3.5px;background:#7c5cbf}' +
    '#mel-ring{width:26px;height:26px;margin:-13px 0 0 -13px;border:2px solid #7c5cbf;transition:width .2s,height .2s,margin .2s,background .2s}' +
    '#mel-ring.mel-big{width:32px;height:32px;margin:-16px 0 0 -16px;background:rgba(124,92,191,.16)}' +
    '#mel-ring.mel-down{width:18px;height:18px;margin:-9px 0 0 -9px}' +
    'html.mel-bulle.mel-bv #mel-dot,html.mel-bulle.mel-bv #mel-ring{display:block}' +
    '.mel-fx{position:fixed;left:0;top:0;pointer-events:none;z-index:2147483000;font-weight:800;font-family:Nunito,system-ui,sans-serif;line-height:1;will-change:transform,opacity}' +
    '@media (pointer:coarse){#mel-dot,#mel-ring{display:none!important}}';
  var style = document.createElement('style');
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);

  var html = document.documentElement;
  var reduit = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var dot = null, ring = null;

  function appliquer() {
    var p = trouve('ptr', choix.ptr);
    var img = p.id !== 'classique' && p.id !== 'bulle';
    html.classList.toggle('mel-cur', img);
    html.classList.toggle('mel-bulle', p.id === 'bulle');
    if (img) {
      html.style.setProperty('--mel-c', url(p.svg, p.pt[0], p.pt[1], 'auto'));
      html.style.setProperty('--mel-cp', url(p.survol, p.pt[0], p.pt[1], 'pointer'));
    } else {
      html.style.removeProperty('--mel-c');
      html.style.removeProperty('--mel-cp');
    }
    if (p.id === 'bulle' && !dot && document.body) {
      ring = document.createElement('div'); ring.id = 'mel-ring';
      dot = document.createElement('div'); dot.id = 'mel-dot';
      document.body.appendChild(ring); document.body.appendChild(dot);
      boucle();
    }
  }

  /* ---------- Survol : on garde les curseurs propres à chaque page ----------
     Les éléments où la page demande la « main » (pointer) prennent la version
     « survol » du curseur ; la flèche par défaut prend le curseur choisi ;
     tous les autres (texte, glisser, viseur…) restent tels que la page les a prévus. */
  var mx = -100, my = -100, rx = -100, ry = -100;
  document.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse') return;
    var t = e.target;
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
      html.classList.toggle('mel-bv', getComputedStyle(t).cursor === 'none');
    }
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
  function hasard(a) { return a[Math.floor(alea() * a.length)]; }
  function lancer(x, y, dx, dy, ms, taille, sym, col) {
    if (!document.body || !document.body.animate) return;
    var s = document.createElement('span');
    s.className = 'mel-fx'; s.setAttribute('aria-hidden', 'true');
    s.textContent = hasard(sym); s.style.color = hasard(col); s.style.fontSize = taille + 'px';
    document.body.appendChild(s);
    s.animate([
      { transform: 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%) scale(1)', opacity: 1 },
      { transform: 'translate(' + (x + dx) + 'px,' + (y + dy) + 'px) translate(-50%,-50%) scale(.45) rotate(' + dx * 3 + 'deg)', opacity: 0 }
    ], { duration: ms, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = function () { s.remove(); };
  }

  var dernier = 0, lx = 0, ly = 0;
  document.addEventListener('pointermove', function (e) {
    var souris = e.pointerType === 'mouse';
    if (souris) {
      mx = e.clientX; my = e.clientY;
      if (dot) dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
    }
    var t = trouve('trail', choix.trail);
    if (!t.sym || reduit.matches) return;
    var x = e.clientX, y = e.clientY, now = performance.now();
    if (now - dernier < 45 || Math.hypot(x - lx, y - ly) < 14) return;
    dernier = now; lx = x; ly = y;
    // au doigt, les symboles naissent juste au-dessus du doigt pour rester visibles
    if (souris) lancer(x + 12, y + 16, (alea() - 0.5) * 20, 16 + alea() * 14, 700, 13 + alea() * 6, t.sym, t.col);
    else lancer(x, y - 34, (alea() - 0.5) * 24, -(14 + alea() * 14), 700, 15 + alea() * 6, t.sym, t.col);
  }, { passive: true });

  document.addEventListener('pointerdown', function (e) {
    if (ring) ring.classList.add('mel-down');
    if (reduit.matches || choix.click === 'rien') return;
    var x = e.clientX, y = e.clientY, i, a, d;
    if (choix.click === 'eclat') {
      var S = TRAINEES[1];
      for (i = 0; i < 8; i++) { a = i / 8 * Math.PI * 2 + alea() * 0.4; d = 34 + alea() * 26; lancer(x, y, Math.cos(a) * d, Math.sin(a) * d, 600, 16 + alea() * 8, S.sym, S.col); }
    } else {
      var col = ['#f2b705', '#e8734a', '#7c5cbf', '#3b9fd4', '#5cba7d', '#c2447a'];
      for (i = 0; i < 16; i++) { a = i / 16 * Math.PI * 2; d = 55 + alea() * 30; lancer(x, y, Math.cos(a) * d, Math.sin(a) * d + 12, 850, 11 + alea() * 6, ['✦', '•', '★'], col); }
    }
  }, { passive: true });
  document.addEventListener('pointerup', function () { if (ring) ring.classList.remove('mel-down'); });

  /* ---------- API pour « Ma déco » ---------- */
  window.mlCurseurs = {
    listes: LISTES,
    noms: { ptr: 'Pointeur', trail: 'Traînée', click: 'Au clic' },
    get: function () { return { ptr: choix.ptr, trail: choix.trail, click: choix.click }; },
    debloque: debloque,
    set: function (type, id) {
      var o = trouve(type, id);
      if (!o || !debloque(o)) return false;
      choix[type] = id;
      try { localStorage.setItem(CLE, JSON.stringify(choix)); } catch (e) {}
      appliquer();
      return true;
    }
  };

  appliquer();   // pose le curseur sur <html> tout de suite
  if (!document.body) document.addEventListener('DOMContentLoaded', appliquer);   // la bulle a besoin du <body>
})();
