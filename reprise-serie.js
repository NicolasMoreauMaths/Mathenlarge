/* ═══════════════════════════════════════════════════════════════
   reprise-serie.js — Mathenlarge
   Exerciseurs : l'élève retrouve la série qu'il avait commencée quand il
   recharge la page, revient plus tard ou change d'appareil.

   À placer en PREMIER dans <head> (sans defer) :
   <script src="reprise-serie.js"></script>
   (fait par scripts/ajouter_reprise_serie.py, avec la liste des pages exclues)

   Pourquoi pas sauvegarde.js ? Il ne note que les clics et les champs. Les
   exerciseurs ont aussi des glisser-déposer, des claviers, des chronos et des
   questions tirées au hasard au fil du temps.

   Principe : on note chaque geste de l'élève avec son heure. Au retour, la
   page refait tout très vite, avec une horloge simulée (minuteries, chronos,
   animations) et les mêmes tirages au hasard : elle retrouve son état exact.

   Garde-fous :
   - on ne garde qu'une série EN COURS : retour au menu ou bilan affiché
     → plus rien à reprendre ;
   - si la page a été modifiée depuis, ou si un geste ne correspond plus
     (bouton absent, texte différent), on abandonne et on ouvre le menu ;
   - pendant la reprise, les records enregistrés ne sont pas modifiés.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__melSerie) return;

  // Navigateur imprévu : au moindre souci d'installation, on remet tout comme avant
  var avant = {}, P0 = Storage.prototype, stock = [P0.getItem, P0.setItem, P0.removeItem];
  ['setTimeout', 'setInterval', 'requestAnimationFrame', 'clearTimeout', 'clearInterval', 'cancelAnimationFrame', 'Date', 'alert', 'confirm', 'prompt']
    .forEach(function (n) { avant[n] = window[n]; });
  var hasard = Math.random;
  try { installer(); } catch (e) {
    for (var n in avant) window[n] = avant[n];
    Math.random = hasard;
    P0.getItem = stock[0]; P0.setItem = stock[1]; P0.removeItem = stock[2];
    try { delete performance.now; } catch (e2) {}
    console.warn('[reprise-serie] désactivée :', e);
  }

  function installer() {

  var JOURS_CONSERVATION = 30;      // une série commencée est oubliée après 30 jours
  var MAX_GESTES = 12000;
  var MAX_TAILLE = 400000;          // caractères
  var DUREE_MAX_REPRISE = 12000;    // ms réelles : au-delà, on abandonne
  var PREFIXE = 'mel-serie:';
  var CLE = PREFIXE + location.pathname.replace(/\.html$/, '');
  var HORS = '.mel-save-ui,.mel-print-wrap,#themeBtn';
  var CLES_COMMUNES = /^(mathenlarge-theme|mathenlarge_curseur|mel-serie:.*|mel-save:.*)$/;

  var P = Storage.prototype, lireBrut = P.getItem, ecrireBrut = P.setItem, oterBrut = P.removeItem;
  var LS;
  try { LS = window.localStorage; lireBrut.call(LS, 'x'); } catch (e) { return; }
  if (typeof MessageChannel === 'undefined' || typeof PointerEvent === 'undefined') return;

  var etat = window.__melSerie = { phase: 'rien', raison: '' };   // pour les tests

  /* ---------- Lecture ---------- */
  var ancien = null;
  try { ancien = JSON.parse(lireBrut.call(LS, CLE)); } catch (e) {}
  if (ancien && (ancien.v !== 1 || !ancien.ev || !ancien.ev.length ||
      Date.now() - ancien.maj > JOURS_CONSERVATION * 864e5)) ancien = null;

  function hasard32() { return (Math.random() * 4294967296) >>> 0; }
  function neuf() { return { v: 1, src: 0, graine: hasard32(), t: 0, dur: 0, maj: 0, sy: 0, p: [], ev: [], av: {}, dlg: [] }; }
  var data = ancien || neuf();
  var simule = !!ancien;            // horloge simulée : de l'ouverture à la fin de la reprise
  var arrete = false;               // plus rien n'est noté (série trop longue, effacement…)

  /* ---------- Hasard : un tirage indépendant par geste et par minuterie ----------
     Ainsi le nombre d'images affichées (confettis…) ne décale pas les questions. */
  function melange(a, b) {
    var h = (a ^ Math.imul(b + 0x9E3779B9 | 0, 0x85EBCA6B)) | 0;
    h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B); h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function source(g) { return { g: g, s: g, n: 0 }; }
  function enfant() { return melange(courant.g, 7 + (++courant.n)); }
  var courant = source(melange(data.graine, 1));
  Math.random = function () {
    var t = courant.s = (courant.s + 0x6D2B79F5) >>> 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  /* ---------- Horloge ---------- */
  var perf = performance.now.bind(performance), VraieDate = Date, dateBrute = Date.now.bind(Date);
  var debut = perf(), v = 0, decalage = 0;
  var total = simule ? Math.min(data.dur, data.ev[data.ev.length - 1][1] + 120000) : 0;
  var origineDate = dateBrute() - total;
  function maintenant() { return simule ? debut + v : perf() + decalage; }
  performance.now = maintenant;
  if (simule) {
    var DateSimulee = class extends VraieDate {
      constructor() { if (arguments.length) super(...arguments); else super(origineDate + v); }
      static now() { return origineDate + v; }
    };
    window.Date = DateSimulee;
  }
  var t0 = debut;                   // début de la série en cours (sur l'horloge « maintenant »)

  var vrai = {
    st: window.setTimeout.bind(window), ct: window.clearTimeout.bind(window),
    si: window.setInterval.bind(window), ci: window.clearInterval.bind(window),
    ra: window.requestAnimationFrame.bind(window), ca: window.cancelAnimationFrame.bind(window)
  };
  var file = [], numero = 1e9, reels = {};   // reels : numéro simulé → numéro réel, après la reprise
  /* En vrai, une minuterie part toujours avec un peu de retard, et ces retards
     s'ajoutent. « dues » garde l'heure théorique de celles qui attendent : un
     geste est noté juste avant la prochaine, pour être rejoué dans le même ordre. */
  var dues = {}, heureCtx = 0, reelCtx = -1e9;
  function heureTheorique() { return perf() - reelCtx < 50 ? heureCtx : maintenant(); }
  function contexte(h) { heureCtx = h; reelCtx = perf(); }
  function executer(fn, g, args) { courant = source(g); return fn.apply(window, args); }
  function planifier(genre, fn, delai, args) {
    var id = ++numero, g = enfant();
    delai = Math.max(genre === 'i' ? 4 : 0, +delai || 0);
    file.push({ id: id, genre: genre, fn: fn, pas: delai, quand: v + delai, args: args, g: g, n: 0 });
    return id;
  }
  function oter(id) {
    for (var i = 0; i < file.length; i++) if (file[i].id === id) { file.splice(i, 1); return true; }
    var r = reels[id]; if (r) { r(); delete reels[id]; return true; }
    return false;
  }
  window.setTimeout = function (fn, d) {
    var args = Array.prototype.slice.call(arguments, 2);
    if (typeof fn !== 'function') return vrai.st(fn, d);
    if (simule) return planifier('t', fn, d, args);
    var g = enfant(), due = heureTheorique() + Math.max(0, +d || 0);
    var id = vrai.st(function () { delete dues[id]; contexte(due); executer(fn, g, args); }, d);
    dues[id] = due;
    return id;
  };
  window.setInterval = function (fn, d) {
    var args = Array.prototype.slice.call(arguments, 2);
    if (typeof fn !== 'function') return vrai.si(fn, d);
    if (simule) return planifier('i', fn, d, args);
    var g = enfant(), n = 0, pas = Math.max(4, +d || 0), due = heureTheorique() + pas;
    var id = vrai.si(function () { contexte(due); due += pas; dues[id] = due; executer(fn, melange(g, ++n), args); }, d);
    dues[id] = due;
    return id;
  };
  window.requestAnimationFrame = function (fn) {
    if (simule) return planifier('r', fn, pasImage, []);
    var g = enfant();
    return vrai.ra(function (t) { executer(fn, g, [t + decalage]); });
  };
  window.clearTimeout = window.clearInterval = function (id) { if (id !== undefined && !oter(id)) { delete dues[id]; vrai.ct(id); } };
  window.cancelAnimationFrame = function (id) { if (id !== undefined && !oter(id)) vrai.ca(id); };

  var canal = new MessageChannel(), attentes = [];
  canal.port1.onmessage = function () { var f = attentes.shift(); if (f) f(); };
  function souffler() { return new Promise(function (r) { attentes.push(r); canal.port2.postMessage(0); }); }

  /* Fait passer le temps simulé jusqu'à « cible » en lançant les minuteries dues. */
  var pasImage = 16;
  async function avancer(cible, limite) {
    var ecart = cible - v;
    for (;;) {
      pasImage = ecart > 4000 && cible - v > 1500 ? 200 : 16;     // longue attente : moins d'images d'animation
      var k = -1;
      for (var i = 0; i < file.length; i++) if (file[i].quand <= cible && (k < 0 || file[i].quand < file[k].quand)) k = i;
      if (k < 0) break;
      var m = file[k];
      v = Math.max(v, m.quand);
      if (m.genre === 'i') m.quand = v + m.pas; else file.splice(k, 1);
      try {
        if (m.genre === 'r') executer(m.fn, m.g, [debut + v]);
        else executer(m.fn, m.genre === 'i' ? melange(m.g, ++m.n) : m.g, m.args);
      } catch (e) { console.error(e); }
      await souffler();
      if (perf() > limite) throw new Error('trop long');
    }
    v = Math.max(v, cible);
  }
  /* Retour à l'horloge réelle : les minuteries en attente continuent normalement. */
  function rendreHorloge() {
    decalage = debut + v - perf();
    simule = false;
    window.Date = VraieDate;
    var reste = file; file = [];
    reste.sort(function (a, b) { return a.quand - b.quand; }).forEach(function (m) {
      var d = Math.max(0, m.quand - v), id;
      if (m.genre === 'r') {
        id = vrai.ra(function (t) { delete reels[m.id]; executer(m.fn, m.g, [t + decalage]); });
        reels[m.id] = function () { vrai.ca(id); };
      } else {
        var due = debut + v + d;
        dues[m.id] = due;
        if (m.genre === 't') {
          id = vrai.st(function () { delete reels[m.id]; delete dues[m.id]; contexte(due); executer(m.fn, m.g, m.args); }, d);
        } else {
          var tic = function () { contexte(due); due += m.pas; dues[m.id] = due; executer(m.fn, melange(m.g, ++m.n), m.args); };
          id = vrai.st(function () { id = vrai.si(tic, m.pas); tic(); }, d);
        }
        reels[m.id] = function () { delete dues[m.id]; vrai.ct(id); };     // même famille de numéros pour les deux
      }
    });
  }

  /* ---------- Mémoire du navigateur pendant la reprise ----------
     data.av : valeur qu'avait chaque clé avant que la série la modifie. La page
     la relit telle quelle pendant la reprise, et ses écritures restent fictives. */
  var fictif = {};
  if (simule) Object.keys(data.av).forEach(function (k) { fictif[k] = data.av[k]; });
  function a(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  P.getItem = function (k) { return this === LS && simule && a(fictif, k) ? fictif[k] : lireBrut.call(this, k); };
  function modifier(brut) {
    return function (k, x) {
      if (this === LS && !CLES_COMMUNES.test(k)) {
        if (simule) { fictif[k] = brut === oterBrut ? null : String(x); return; }
        if (!a(data.av, k)) data.av[k] = lireBrut.call(LS, k);
      }
      return brut === oterBrut ? brut.call(this, k) : brut.call(this, k, x);
    };
  }
  P.setItem = modifier(ecrireBrut);
  P.removeItem = modifier(oterBrut);

  /* ---------- Captures du pointeur, fenêtres de confirmation, animations ---------- */
  var E = Element.prototype, poser = E.setPointerCapture, lacher = E.releasePointerCapture, tient = E.hasPointerCapture, capture = null;
  if (poser) {
    E.setPointerCapture = function (id) { if (simule) { capture = this; return; } return poser.call(this, id); };
    E.releasePointerCapture = function (id) { if (simule) { capture = null; return; } return lacher.call(this, id); };
    E.hasPointerCapture = function (id) { return simule ? capture === this : tient.call(this, id); };
  }
  var iDlg = 0;
  ['alert', 'confirm', 'prompt'].forEach(function (nom) {
    var brut = window[nom];
    window[nom] = function () {
      if (simule) return data.dlg[iDlg++];
      var r = brut.apply(window, arguments);
      data.dlg.push(r === undefined ? null : r);
      return r;
    };
  });
  var animer = E.animate;
  if (animer) E.animate = function (cadres, o) {
    var an = animer.apply(this, arguments);
    var d = typeof o === 'number' ? o : o ? (+o.duration || 0) * (o.iterations || 1) + (+o.delay || 0) : 0;
    if (!isFinite(d)) return an;
    if (simule) {
      window.setTimeout(function () {
        var f = an.onfinish;
        an.onfinish = null;
        try { an.finish(); } catch (e) {}
        if (f) f.call(an, new Event('finish'));
      }, d);
    } else {
      var k = 'a' + (++numero), due = heureTheorique() + d, oubli = function () { delete dues[k]; };
      dues[k] = due;
      an.addEventListener('finish', function () { oubli(); contexte(due); });
      an.addEventListener('cancel', oubli);
    }
    return an;
  };

  /* ---------- Adresse d'un élément ---------- */
  function propre(el) {
    while (el && el.nodeType !== 1) el = el.parentNode;
    while (el && deTraduction(el) && el.parentElement) el = el.parentElement;   // traduction automatique
    return el;
  }
  /* La traduction automatique ajoute dans la page des balises <font>, sa barre (mel-trad) et des
     repères (mel-tr-ajout) : on ne les compte pas, pour que l'adresse soit la même en français et traduit. */
  function deTraduction(e) { return e.tagName === 'FONT' || e.classList.contains('mel-trad') || e.classList.contains('mel-tr-ajout'); }
  function enfants(p) {
    return Array.prototype.filter.call(p.children, function (e) { return !deTraduction(e); });
  }
  function chemin(el) {
    if (el === window) return 'W';
    if (el === document) return 'D';
    el = propre(el);
    if (!el) return null;
    if (el === document.documentElement) return 'H';
    var parts = [];
    while (el && el !== document.body) {
      if (el.id && /^[\w-]+$/.test(el.id) && document.querySelectorAll('#' + CSS.escape(el.id)).length === 1)
        return '#' + el.id + (parts.length ? '>' + parts.join('>') : '');
      var p = el.parentElement;
      if (!p) return null;
      parts.unshift(enfants(p).indexOf(el));
      el = p;
    }
    return el ? 'B' + (parts.length ? '>' + parts.join('>') : '') : null;
  }
  function retrouver(p) {
    if (p === 'W') return window;
    if (p === 'D') return document;
    if (p === 'H') return document.documentElement;
    var parts = p.split('>'), el = parts[0] === 'B' ? document.body : document.getElementById(parts[0].slice(1));
    for (var i = 1; el && i < parts.length; i++) el = enfants(el)[+parts[i]];
    return el || null;
  }
  var indexChemins = {};
  data.p.forEach(function (p, i) { indexChemins[p] = i; });
  function adresse(el) {
    var p = chemin(el);
    if (p === null) return -1;
    if (!a(indexChemins, p)) { indexChemins[p] = data.p.length; data.p.push(p); }
    return indexChemins[p];
  }
  function empreinte(texte) {
    var h = 5381;
    for (var i = 0; i < texte.length; i++) h = (Math.imul(h, 33) ^ texte.charCodeAt(i)) | 0;
    return h >>> 0;
  }
  function traduite() { return /\btranslated-(ltr|rtl)\b/.test(document.documentElement.className); }
  function signature(el) {
    if (!el.closest || traduite()) return 0;                 // page traduite : le texte ne peut pas être comparé
    if (ecranMenu && ecranMenu.contains(el)) return 0;       // les records affichés au menu peuvent avoir changé
    var b = el.closest('button,[role=button],a,label,li,td'), texte = ((b || el).textContent || '').trim().slice(0, 60);
    if (!b) texte = texte.replace(/\d+/g, '');              // chrono, score…
    return empreinte((b || el).tagName + texte) % 1e6;
  }
  function visible(el) { return !!(el && el.getClientRects && el.getClientRects().length); }

  /* ---------- Écrans : menu et bilan ---------- */
  var MENUS = ['home', 'S_home', 'sHome', 'scrHome', 'S_menu', 'sMenu', 'menu'];
  var BILANS = ['end', 'S_end', 'result', 'results', 'res', 'S_res', 'sRes', 'scrEnd', 'S_victory'];
  var ecranMenu = null, ecransBilan = [], sorti = false;
  function trouverEcrans() {
    for (var i = 0; i < MENUS.length && !ecranMenu; i++) {
      var m = document.getElementById(MENUS[i]);
      if (m && m.tagName !== 'BUTTON' && visible(m)) ecranMenu = m;
    }
    if (!ecranMenu) return;
    ecransBilan = BILANS.map(function (id) { return document.getElementById(id); })
      .filter(function (b) { return b && b.parentElement === ecranMenu.parentElement && !visible(b); });
  }

  /* ---------- Enregistrement ---------- */
  var minuterie = null;
  function effacerCle() { try { oterBrut.call(LS, CLE); } catch (e) {} }
  function ecrire(texte) {
    // Mémoire pleine : on fait de la place en oubliant les pages les plus anciennes
    for (var essai = 0; essai < 40; essai++) {
      try { ecrireBrut.call(LS, CLE, texte); return true; } catch (e) {
        var vieux = null, date = Infinity;
        for (var i = 0; i < LS.length; i++) {
          var k = LS.key(i);
          if (k === CLE || !/^mel-(save|serie):/.test(k)) continue;
          var o = null; try { o = JSON.parse(lireBrut.call(LS, k)); } catch (e2) {}
          var d = o ? (o.maj || o.t || 0) : 0;
          if (d < date) { date = d; vieux = k; }
        }
        if (vieux === null) return false;
        oterBrut.call(LS, vieux);
      }
    }
    return false;
  }
  function sauver() {
    vrai.ct(minuterie); minuterie = null;
    if (simule || arrete || etat.phase === 'reprise') return;
    if (ecranMenu && visible(ecranMenu)) {
      if (sorti || !data.ev.length) recommencer();     // retour au menu : la prochaine série repart de zéro
      effacerCle();
      return;
    }
    if (!data.ev.length) return;
    sorti = true;
    if (ecransBilan.some(visible)) { effacerCle(); return; }   // série finie : rien à reprendre
    data.dur = Math.round(maintenant() - t0);
    data.maj = dateBrute();
    data.sy = Math.round(window.scrollY);
    var texte = JSON.stringify(data);
    if (data.ev.length > MAX_GESTES || texte.length > MAX_TAILLE) { arrete = true; effacerCle(); return; }
    if (!ecrire(texte)) effacerCle();
  }
  function recommencer() {
    var src = data.src;
    data = neuf(); data.src = src; indexChemins = {}; t0 = maintenant(); sorti = false; moveEnAttente = null; curseurVu = '';
  }
  function bientot() { if (!minuterie) minuterie = vrai.st(sauver, 400); }

  function noter(type, cible, infos) {
    var i = adresse(cible);
    if (i < 0) return;
    var h = maintenant(), dernier = data.ev.length ? data.ev[data.ev.length - 1][1] : 0;
    for (var k in dues) if (dues[k] - 0.2 < h && dues[k] > maintenant() - 1500) h = dues[k] - 0.2;
    h = Math.max(dernier, 0, Math.round((h - t0) * 10) / 10);
    data.ev.push([type, h, i].concat(infos || []));
    contexte(t0 + h);
    bientot();
  }
  function entrerGeste(i) { courant = source(melange(data.graine, 1000 + i)); }
  function hors(el) { return !!(el && el.closest && el.closest(HORS)); }
  function lien(el) {
    var l = el.closest && el.closest('a[href]'); if (!l) return false;
    var h = l.getAttribute('href') || '';
    return !!h && h.charAt(0) !== '#' && !/^javascript:/i.test(h);
  }
  function champ(el) {
    return el && (el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' ||
      (el.tagName === 'INPUT' && !/^(checkbox|radio|button|submit|reset|image|file)$/i.test(el.type)));
  }
  function arrondi(x) { return Math.round(x * 1e5) / 1e5; }

  /* Position du doigt : notée par rapport à l'élément qui est dessous, pour
     rester juste sur un écran d'une autre taille. */
  var saisi = null;
  function flottant(el) {
    for (var n = el; n && n !== document.body && n.nodeType === 1; n = n.parentElement)
      if (getComputedStyle(n).position === 'fixed') return true;
    return false;
  }
  /* Cadre d'un élément : pour un dessin, celui de son viewBox (sans les bandes vides autour) */
  function cadre(ref) {
    var r = ref.getBoundingClientRect(), vb = ref.viewBox && ref.viewBox.baseVal, m;
    if (vb && vb.width && vb.height && (m = ref.getScreenCTM()) && !m.b && !m.c)
      return { left: m.e + vb.x * m.a, top: m.f + vb.y * m.d, width: vb.width * m.a, height: vb.height * m.d };
    return r;
  }
  function position(x, y, cible, glisse) {
    var ref = propre(cible);
    if (glisse || !ref || !ref.getBoundingClientRect) {
      ref = null;
      var pile = document.elementsFromPoint(x, y);
      for (var i = 0; i < pile.length && !ref; i++) {
        var el = pile[i];
        // l'objet qu'on déplace n'est pas un repère (sauf un dessin entier : svg, canvas)
        if (saisi && saisi !== document.body && saisi.contains(el) && !/^(svg|canvas)$/i.test(saisi.tagName)) continue;
        if (flottant(el)) continue;
        ref = el;
      }
      ref = ref || document.body;
    }
    // dans un dessin, on se repère sur le dessin entier : ses morceaux bougent ou changent de taille
    while (ref.ownerSVGElement) ref = ref.ownerSVGElement;
    var r = cadre(ref);
    return [adresse(ref), arrondi((x - r.left) / (r.width || 1)), arrondi((y - r.top) / (r.height || 1))];
  }

  /* Place du curseur dans le champ actif : les touches affichées à l'écran
     (x², fraction…) écrivent à cet endroit. */
  var curseurVu = '';
  function noterCurseur(el) {
    var s = null, f = null;
    try { if (champ(el)) { s = el.selectionStart; f = el.selectionEnd; } } catch (e) {}
    if (s === null || s === undefined) return;
    var i = adresse(el), vu = i + ':' + s + ':' + f + ':' + el.value.length;
    if (i < 0 || vu === curseurVu) return;
    curseurVu = vu;
    noter('curseur', el, [s, f]);
  }

  var TYPES_POINTEUR = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'];
  var TYPES_TOUCHER = ['touchstart', 'touchmove', 'touchend', 'touchcancel'];
  var TYPES_GLISSER = ['dragstart', 'dragenter', 'dragover', 'dragleave', 'drop', 'dragend'];
  var ecoutes = {};                // types de gestes dont la page se sert (lu dans son code)
  var dernierMove = -1e9, moveEnAttente = null, labelClique = null;

  function pointeur(e) {
    var type = e.type, move = /move$|over$/.test(type), depart = /down$|start$/.test(type);
    var pt = e.touches ? (e.touches[0] || e.changedTouches[0]) : e;
    if (depart) saisi = propre(e.target);
    if (move && /^pointer/.test(type) && !e.buttons && !ecoutes.survol) return;
    var infos = position(pt.clientX, pt.clientY, e.target, !depart)
      .concat(e.touches ? [] : [e.pointerId || 0, e.pointerType || 'mouse', e.button, e.buttons]);
    if (type === 'pointerdown') infos.push(Math.round(window.scrollY));
    if (move && maintenant() - dernierMove < 12) { moveEnAttente = [type, e.target, infos]; return; }
    if (!move && moveEnAttente) noter.apply(null, moveEnAttente);
    moveEnAttente = null;
    if (move) dernierMove = maintenant();
    noter(type, e.target, infos);
    entrerGeste(data.ev.length - 1);
    if (/up$|end$|cancel$/.test(type)) saisi = null;
  }

  function surGeste(e) {
    if (!e.isTrusted) return;
    if (simule) {                                   // pendant la reprise, l'élève patiente
      if (!/^focus/.test(e.type)) { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); }
      return;
    }
    if (arrete) return;
    var c = e.target;
    if (hors(c)) return;
    if (sorti && ecranMenu && visible(ecranMenu)) recommencer();   // 1er geste au menu après une série
    var type = e.type;
    if (type === 'click' || type === 'pointerdown' || (type === 'keydown' && e.key && e.key.length > 1)) noterCurseur(document.activeElement);
    else if (type === 'focusout') noterCurseur(c);
    else if (type === 'input') curseurVu = '';
    if (/^(pointer|touch|drag|drop)/.test(type)) { if (ecoutes[type]) pointeur(e); return; }
    if (moveEnAttente && !/^focus/.test(type)) { noter.apply(null, moveEnAttente); moveEnAttente = null; }
    if (type === 'click' || type === 'dblclick') {
      if (lien(c)) return;
      if (labelClique && labelClique === c) { labelClique = null; return; }   // clic relayé par l'étiquette
      var l = c.closest && c.closest('label'); labelClique = l && l.control && l.control !== c ? l.control : null;
      var pos = position(e.clientX, e.clientY, c, false);
      noter(type, c, [pos[0], pos[1], pos[2], signature(propre(c))]);
      entrerGeste(data.ev.length - 1);
    } else if (type === 'keydown') {
      noter(type, c, [e.key, e.code, (e.shiftKey ? 1 : 0) + (e.ctrlKey ? 2 : 0) + (e.altKey ? 4 : 0) + (e.metaKey ? 8 : 0)]);
      entrerGeste(data.ev.length - 1);
    } else if (type === 'input' || type === 'change') {
      if (champ(c) && c.type !== 'password') noter(type, c, [c.value]);
    } else if (type === 'focusin') { if (c.matches && !c.matches('body')) noter(type, c); }
    else if (type === 'focusout') { if (!e.relatedTarget) noter(type, c); }
  }
  ['click', 'dblclick', 'keydown', 'input', 'change', 'focusin', 'focusout']
    .concat(TYPES_POINTEUR, TYPES_TOUCHER, TYPES_GLISSER).forEach(function (t) {
      window.addEventListener(t, surGeste, { capture: true, passive: false });
    });

  /* ---------- Reprise ---------- */
  function faire(el, e) { (el.dispatchEvent ? el : document.body).dispatchEvent(e); }
  var transfert = null;
  /* Point visé à l'écran. S'il est hors de la fenêtre, on fait défiler : jusqu'au milieu
     avant un geste, mais juste ce qu'il faut pendant un glissé (la page compare avec le départ). */
  function xy(ref, fx, fy, glisse) {
    var r = cadre(ref), x = r.left + fx * r.width, y = r.top + fy * r.height;
    function saut(p, taille) { return p >= 0 && p < taille ? 0 : !glisse ? p - taille / 2 : p < 0 ? p - 20 : p - taille + 20; }
    var dx = saut(x, innerWidth), dy = saut(y, innerHeight);
    if (dx || dy) {
      window.scrollBy({ left: dx, top: dy, behavior: 'instant' });
      r = cadre(ref); x = r.left + fx * r.width; y = r.top + fy * r.height;
    }
    return { x: x, y: y };
  }
  /* Bouton masqué par la mise en page (téléphone), alors que son écran est bien affiché */
  function surEcranVisible(el) {
    if (!ecranMenu) return false;
    var boite = ecranMenu.parentElement;
    for (var n = el; n; n = n.parentElement) if (n.parentElement === boite) return visible(n) || n.tagName === 'HEADER';
    return !boite.contains(el);
  }
  /* Morceau de dessin absent sur cet écran (décor redessiné plus petit) : on vise le dessin */
  function dessinProche(p) {
    while (p.indexOf('>') > 0) {
      p = p.replace(/>\d+$/, '');
      var el = retrouver(p);
      if (el) return el.namespaceURI === 'http://www.w3.org/2000/svg' ? el : null;
    }
    return null;
  }
  async function rejouerGeste(g, i) {
    var type = g[0], el = retrouver(data.p[g[2]]), k;
    for (k = 0; !el && k < 6; k++) { await new Promise(function (r) { vrai.st(r, 40); }); el = retrouver(data.p[g[2]]); }
    var approche = false;
    if (!el && /^(click|pointer)/.test(type)) { el = dessinProche(data.p[g[2]]); approche = !!el; }
    if (!el) {
      if (/^(focus|change|curseur|pointermove|touchmove|drag)/.test(type)) return;   // sans conséquence (champ retiré de la page…)
      throw new Error('élément absent : ' + type + ' ' + data.p[g[2]]);
    }
    var base = { bubbles: true, cancelable: true, composed: true, view: window };
    if (type === 'focusin') { if (el.focus && document.activeElement !== el) el.focus({ preventScroll: true }); return; }
    if (type === 'focusout') { if (document.activeElement === el) el.blur(); return; }
    if (type === 'curseur') { try { el.setSelectionRange(g[3], g[4]); } catch (e) {} return; }
    if (type === 'input' || type === 'change') {
      if (el.value !== g[3]) {
        // « change » part parfois au milieu d'une validation, alors que le champ a déjà été vidé
        // pour la question suivante : on n'y remet pas l'ancienne réponse
        if (type === 'change' && el.tagName !== 'SELECT') return;
        var pr = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement : el.tagName === 'SELECT' ? HTMLSelectElement : HTMLInputElement;
        Object.getOwnPropertyDescriptor(pr.prototype, 'value').set.call(el, g[3]);
      }
      faire(el, new Event(type, { bubbles: true }));
      return;
    }
    if (type === 'keydown') {
      entrerGeste(i);
      base.key = g[3]; base.code = g[4]; base.shiftKey = !!(g[5] & 1); base.ctrlKey = !!(g[5] & 2); base.altKey = !!(g[5] & 4); base.metaKey = !!(g[5] & 8);
      faire(el, new KeyboardEvent(type, base));
      return;
    }
    if (type === 'click' || type === 'dblclick') {
      if (el.disabled || (el.closest && el.closest('button:disabled'))) throw new Error('bouton inactif : ' + data.p[g[2]]);
      if (el.getClientRects && !visible(el) && !surEcranVisible(el)) throw new Error('élément caché : ' + data.p[g[2]]);
      if (g[6] && !approche && !traduite() && signature(el) !== g[6]) throw new Error('texte différent : ' + data.p[g[2]]);
      var rc = retrouver(data.p[g[3]]), pc = xy(rc && rc.getBoundingClientRect ? rc : document.body, g[4], g[5]);
      base.clientX = pc.x; base.clientY = pc.y; base.detail = type === 'click' ? 1 : 2;
      entrerGeste(i);
      faire(el, new MouseEvent(type, base));
      return;
    }
    var ref = retrouver(data.p[g[3]]);
    if (!ref || !ref.getBoundingClientRect) ref = el.getBoundingClientRect ? el : document.body;
    if (type === 'pointerdown') window.scrollTo({ top: g[10] || 0, behavior: 'instant' });    // même vue qu'au départ
    var p = xy(ref, g[4], g[5], !/down$|start$/.test(type)), e;
    base.clientX = p.x; base.clientY = p.y;
    entrerGeste(i);
    if (/^touch/.test(type)) {
      e = new Event(type, { bubbles: true, cancelable: true });
      var doigt = { identifier: 0, target: el, clientX: p.x, clientY: p.y, pageX: p.x + scrollX, pageY: p.y + scrollY, screenX: p.x, screenY: p.y };
      var fini = /end$|cancel$/.test(type);
      Object.defineProperty(e, 'touches', { value: fini ? [] : [doigt] });
      Object.defineProperty(e, 'targetTouches', { value: fini ? [] : [doigt] });
      Object.defineProperty(e, 'changedTouches', { value: [doigt] });
    } else if (/^dr/.test(type)) {
      if (type === 'dragstart' || !transfert) transfert = new DataTransfer();
      base.dataTransfer = transfert;
      e = new DragEvent(type, base);
    } else {
      base.pointerId = g[6]; base.pointerType = g[7]; base.isPrimary = true; base.button = g[8]; base.buttons = g[9];
      base.pressure = g[9] ? 0.5 : 0;
      e = new PointerEvent(type, base);
    }
    faire(el, e);
    if (/up$|cancel$/.test(type)) capture = null;
  }

  function memeSource() {
    var s = '';
    document.querySelectorAll('script:not([src])').forEach(function (x) { s += x.textContent; });
    // les gestes que la page écoute
    TYPES_POINTEUR.concat(TYPES_TOUCHER, TYPES_GLISSER).forEach(function (t) { ecoutes[t] = s.indexOf(t) >= 0; });
    var n = empreinte(s), ok = !ancien || data.src === n;
    data.src = n;
    return ok;
  }

  async function reprendre() {
    etat.phase = 'reprise';
    var voile = bandeau('⏳ On remet ta série…');
    voile.style.pointerEvents = 'none';
    // animations CSS finies d'avance : chaque objet est déjà à sa place quand on refait le geste
    var fige = document.createElement('style');
    fige.textContent = '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}';
    document.documentElement.appendChild(fige);
    var limite = perf() + DUREE_MAX_REPRISE;
    try {
      for (var i = 0; i < data.ev.length; i++) {
        await avancer(data.ev[i][1], limite);
        await rejouerGeste(data.ev[i], i);
        await souffler();
      }
      await avancer(total, limite);
      await souffler();
    } catch (e) {
      // La page n'est plus dans l'état attendu : on repart du menu, comme avant.
      etat.phase = 'abandon'; etat.raison = String(e && e.message || e);
      arrete = true; effacerCle();
      try { sessionStorage.setItem('mel-serie-abandon', etat.raison); } catch (e2) {}
      location.reload();
      return;
    }
    fige.remove();
    rendreHorloge();
    fictif = {};
    sorti = true;
    etat.phase = 'ok';
    window.scrollTo({ top: data.sy || 0, behavior: 'instant' });
    voile.remove();
    if (ecransBilan.some(visible) || (ecranMenu && visible(ecranMenu))) return;
    voile = bandeau('✅ Série retrouvée');
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = 'Recommencer à zéro';
    b.style.cssText = 'background:#fff;color:#1e3a5f;border:none;border-radius:50px;padding:7px 12px;font:700 .8rem/1 system-ui,sans-serif;cursor:pointer';
    b.addEventListener('click', function () { arrete = true; effacerCle(); location.reload(); });
    voile.appendChild(b);
    vrai.st(function () { voile.remove(); }, 7000);
  }
  function bandeau(texte) {
    var d = document.createElement('div');
    d.className = 'mel-save-ui'; d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:100000;background:#1e3a5f;color:#fff;' +
      'font:600 .9rem/1.3 system-ui,sans-serif;padding:10px 18px;border-radius:50px;box-shadow:0 6px 20px rgba(0,0,0,.3);' +
      'display:flex;gap:12px;align-items:center;white-space:nowrap';
    d.appendChild(document.createElement('span')).textContent = texte;
    document.documentElement.appendChild(d);        // hors de <body> : les adresses des éléments ne bougent pas
    return d;
  }

  /* ---------- Démarrage ---------- */
  var pareil = true;
  document.addEventListener('readystatechange', function () {
    if (document.readyState === 'interactive') pareil = memeSource();
  });
  window.addEventListener('load', function () {
    // le menu doit être repéré avant tout geste rejoué
    trouverEcrans();
    if (!ancien) { etat.phase = 'pret'; return; }
    if (!pareil) {                                  // page modifiée depuis : la série n'a plus de sens
      etat.phase = 'modifiee';
      rendreHorloge(); fictif = {}; effacerCle();
      var src = data.src; data = neuf(); data.src = src; indexChemins = {}; t0 = maintenant();
      return;
    }
    vrai.st(reprendre, 30);
  });
  window.addEventListener('pagehide', sauver);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') sauver(); });
  }
})();
