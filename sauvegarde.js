/* ═══════════════════════════════════════════════════════════════
   sauvegarde.js — Mathenlarge
   Garde la progression de l'élève quand la page est rechargée.

   Principe : le script note, dans le navigateur (localStorage), ce que
   fait l'élève (réponses tapées, cases cochées, clics sur « Vérifier »,
   « Voir la correction »…). Au rechargement, il rejoue ces actions dans
   le même ordre : la page retrouve exactement son état (score, étoiles…).
   Les tirages au hasard sont rendus reproductibles, pour que les mêmes
   questions réapparaissent.

   À placer en PREMIER dans <head> (sans defer) :
   <script src="sauvegarde.js"></script>

   Mode « état » (activités longues où l'on colorie au doigt : pixel art,
   coloriage magique…). Les gestes de coloriage ne sont pas des clics : on ne
   peut pas les rejouer. La page déclare alors elle-même son état :
     MelSauvegarde.etat({ lire: () => objet, ecrire: objet => {…} });
   « lire » rend un objet simple (JSON) qui décrit tout le travail de l'élève ;
   « ecrire » remet la page dans cet état. Le script en garde une photo après
   chaque geste et la restitue au rechargement.

   Durée : exercices et activités longues sont gardés toute l'année scolaire
   (300 jours). Passé le délai court (7 ou 30 jours), les réponses ne reviennent
   que si la page n'a pas changé depuis : sinon elles pourraient tomber dans les
   mauvaises cases. Leçons et starters, projetés en classe : 7 jours.

   Ateliers (ateliers.js) : ne PAS y mettre ce script. Chaque jeu garde lui-même
   sa partie, sans limite de durée : un élève la retrouve l'année suivante.

   Exerciseurs à séries de questions (chrono, glisser-déposer…) : voir plutôt
   reprise-serie.js.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__melSave) return;
  window.__melSave = true;

  var JOURS_CONSERVATION = 7;          // en dessous, on restitue toujours la progression
  var JOURS_CONSERVATION_ETAT = 30;    // idem pour les activités longues (pixel art…)
  var JOURS_ANNEE = 300;               // au-delà, tout est oublié (rentrée suivante)
  var LONGUE_DUREE = /_exerci(ce|seur)\d/.test(location.pathname);
  var PLACE_MAX = 1500000;             // caractères pour l'ensemble des pages sauvegardées
  var MAX_ACTIONS = 3000;
  var CLE = 'mel-save:' + location.pathname.replace(/\/index\.html$/, '/');

  var store;
  try { store = window.localStorage; store.getItem('x'); } catch (e) { return; } // navigation privée stricte : on ne fait rien

  /* ---------- Lecture de la sauvegarde ---------- */
  var data = null;
  try { data = JSON.parse(store.getItem(CLE)); } catch (e) {}
  var age = data ? (Date.now() - (data.t || 0)) / 864e5 : 0;
  var ancienne = !!data && age > (data.etat ? JOURS_CONSERVATION_ETAT : JOURS_CONSERVATION);
  if (!data || data.v !== 1 || (ancienne && (!LONGUE_DUREE || !data.src || age > JOURS_ANNEE))) {
    ancienne = false;
    data = { v: 1, seed: (Math.random() * 4294967296) >>> 0, ev: [], sy: 0, t: Date.now() };
  }
  var aRejouer = data.ev.slice();

  /* ---------- La page a-t-elle changé depuis ? ----------
     Empreinte de la page telle qu'elle arrive : ses balises et les nombres des
     énoncés. Corriger une faute d'orthographe ne la change pas ; ajouter,
     retirer ou modifier une question, si. */
  function hacher(texte) {
    var h = 5381;
    for (var i = 0; i < texte.length; i++) h = (Math.imul(h, 33) ^ texte.charCodeAt(i)) | 0;
    return (h >>> 0) || 1;
  }
  function empreintePage() {
    // éléments et textes, sans le bouton de rappel-replie.js : il ne change pas les questions
    var s = '', w = document.createTreeWalker(document.body, 5, function (e) {
      return e.nodeType === 1 && e.matches('.b-rappel,script[src^="rappel-replie"]') ? 2 : 1;
    }), n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 1) s += '<' + n.tagName + (n.id ? '#' + n.id : '');
      else if (!/^(SCRIPT|STYLE)$/.test(n.parentNode.tagName)) s += n.data.replace(/\D+/g, ' ').trim();
    }
    return hacher(s);
  }
  function empreinteCode() {
    var s = '';
    document.querySelectorAll('script:not([src])').forEach(function (x) { s += x.textContent; });
    return hacher(s);
  }
  document.addEventListener('readystatechange', function () {
    if (document.readyState !== 'interactive' || modeEtat) return;
    var n = empreintePage();
    if (ancienne && data.src !== n) {          // page modifiée : on oublie ces vieilles réponses
      aRejouer = []; data.ev = []; data.etat = null; data.sy = 0;
      rejeuEnCours = false; window.__melSaveRejeu = false;
      try { store.removeItem(CLE); } catch (e) {}
    }
    data.src = n;
  });

  /* ---------- Place dans le navigateur ----------
     Les pages les plus anciennes sont oubliées en premier, pour laisser de la
     place au reste (XP, badges, jeux…). */
  function menage(max) {
    var L = [], total = 0;
    for (var i = 0; i < store.length; i++) {
      var k = store.key(i);
      if (!/^mel-(save|serie):/.test(k)) continue;
      var x = store.getItem(k) || '', o = null;
      try { o = JSON.parse(x); } catch (e) {}
      var date = o ? (o.maj || o.t || 0) : 0;
      if (k === CLE) { total += x.length; continue; }
      L.push({ k: k, n: x.length, d: Date.now() - date > JOURS_ANNEE * 864e5 ? 0 : date });
      total += x.length;
    }
    L.sort(function (a, b) { return a.d - b.d; });
    while (L.length && (total > max || !L[0].d)) { total -= L[0].n; store.removeItem(L.shift().k); }
    return total;
  }
  /* Pendant le rejeu, c'est nous qui replaçons la page (en douceur, au
     début de l'exercice) : le navigateur ne doit pas sauter tout seul. */
  if (aRejouer.length && 'scrollRestoration' in history) {
    try { history.scrollRestoration = 'manual'; } catch (e) {}
  }

  /* ---------- Hasard reproductible ---------- */
  var s = data.seed >>> 0;
  Math.random = function () {          // générateur « mulberry32 »
    s = (s + 0x6D2B79F5) >>> 0;
    var t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  /* ---------- Enregistrement ---------- */
  var rejeuEnCours = aRejouer.length > 0;
  var modeEtat = null;                    // { lire, ecrire, vide } quand la page a déclaré son état
  window.__melSaveRejeu = rejeuEnCours;   // lu par corrections.js (attendre la fin du rejeu)
  var timer = null;
  function sauver() {
    clearTimeout(timer);
    timer = null;
    if (modeEtat) {
      var photo = null;
      try { photo = JSON.stringify(modeEtat.lire()); } catch (e) { return; }
      if (photo === modeEtat.vide) {          // rien de fait (ou tout effacé) : rien à garder
        if (data.etat) { data.etat = null; try { store.removeItem(CLE); } catch (e) {} majBoutonEffacer(); }
        return;
      }
      data.etat = JSON.parse(photo);
      majBoutonEffacer();
    }
    data.t = Date.now();
    var texte = JSON.stringify(data);
    try { store.setItem(CLE, texte); } catch (e) {
      try { menage(PLACE_MAX / 2); store.setItem(CLE, texte); } catch (e2) {}      // mémoire pleine
    }
  }
  function sauverBientot() { if (!timer) timer = setTimeout(sauver, 300); }

  function ajouter(ev) {
    if (rejeuEnCours || modeEtat) return;
    var last = data.ev[data.ev.length - 1];
    if (ev.k === 'v' && last && last.k === 'v' && last.p === ev.p) {
      last.x = ev.x;                    // on ne garde que la dernière valeur tapée
    } else {
      if (data.ev.length >= MAX_ACTIONS) return;
      data.ev.push(ev);
    }
    sauverBientot();
    majBoutonEffacer();
  }

  /* Adresse d'un élément : son id s'il est unique, sinon le chemin depuis
     l'ancêtre le plus proche qui a un id (ou depuis <body>). */
  function idUnique(el) {
    if (!el.id) return false;
    try { return document.querySelectorAll('#' + CSS.escape(el.id)).length === 1; } catch (e) { return false; }
  }
  /* La traduction automatique ajoute dans la page des balises <font>, sa barre (mel-trad) et des
     repères (mel-tr-ajout), et rappel-replie.js son bouton (b-rappel) : on ne les compte pas, pour que l'adresse soit la même en français et traduit. */
  function deTraduction(e) { return e.tagName === 'FONT' || e.classList.contains('mel-trad') || e.classList.contains('mel-tr-ajout') || e.classList.contains('b-rappel') || e.classList.contains('t5') || e.classList.contains('t5-outils'); }
  function enfants(p) {
    return Array.prototype.filter.call(p.children, function (e) { return !deTraduction(e); });
  }
  function chemin(el) {
    var parts = [];
    while (el && el.nodeType === 1 && deTraduction(el)) el = el.parentElement;      // on a touché un mot traduit
    while (el && el !== document.body && el.nodeType === 1) {
      if (idUnique(el)) return '#' + el.id + (parts.length ? '>' + parts.join('>') : '');
      var p = el.parentElement;
      if (!p) return null;
      parts.unshift(enfants(p).indexOf(el));
      el = p;
    }
    return el === document.body ? 'B' + (parts.length ? '>' + parts.join('>') : '') : null;
  }
  function retrouver(p) {
    if (!p) return null;
    var parts = p.split('>');
    var el = parts[0] === 'B' ? document.body : document.getElementById(parts[0].slice(1));
    for (var i = 1; el && i < parts.length; i++) el = enfants(el)[+parts[i]];
    return el || null;
  }

  function horsSauvegarde(el) {
    return !!(el.closest && el.closest('.mel-print-wrap,.mel-save-ui,#calc-fab,#calc-panel,#themeBtn,.b-rappel'));
  }
  function estChamp(el) {
    var t = el.tagName;
    return t === 'TEXTAREA' || t === 'SELECT' ||
      (t === 'INPUT' && !/^(checkbox|radio|button|submit|reset|image|file|range|color)$/i.test(el.type));
  }
  function cliquable(el) {
    for (var n = el; n && n !== document.body; n = n.parentElement) {
      var t = n.tagName;
      if (t === 'BUTTON' || t === 'SELECT' || t === 'SUMMARY' || t === 'INPUT' || n.onclick ||
          n.hasAttribute('onclick') || n.getAttribute('role') === 'button' || n.tabIndex >= 0 && t !== 'A') return true;
      if (t === 'A') {
        var h = n.getAttribute('href') || '';
        return !h || h.charAt(0) === '#' || /^javascript:/i.test(h);
      }
      try { if (getComputedStyle(n).cursor === 'pointer') return true; } catch (e) {}
    }
    return false;
  }

  document.addEventListener('click', function (e) {
    if (!e.isTrusted || rejeuEnCours) return;
    var el = e.target;
    if (!el || el.nodeType !== 1 || horsSauvegarde(el)) return;
    if (el.tagName === 'LABEL' && el.control) return;          // le clic sur la case liée sera noté
    if (estChamp(el)) return;                                   // simple mise au point dans un champ
    var a = el.closest('a[href]');
    if (a) {
      var h = a.getAttribute('href');
      if (h && h.charAt(0) !== '#' && !/^javascript:/i.test(h)) return; // lien vers une autre page
    }
    if (!cliquable(el)) return;
    var p = chemin(el);
    if (p) ajouter({ k: 'c', p: p });
  }, true);

  function noterValeur(e) {
    if (!e.isTrusted || rejeuEnCours) return;
    var el = e.target;
    if (!el || !estChamp(el) || horsSauvegarde(el) || el.type === 'password') return;
    var p = chemin(el);
    if (p) ajouter({ k: 'v', p: p, x: el.value });
  }
  /* Arriver dans une case compte aussi (ex. : tableur, où cela choisit la cellule) */
  document.addEventListener('focusin', function (e) {
    if (!e.isTrusted || rejeuEnCours) return;
    var el = e.target;
    if (!el || !estChamp(el) || horsSauvegarde(el)) return;
    var p = chemin(el);
    var last = data.ev[data.ev.length - 1];
    if (p && !(last && last.k === 'f' && last.p === p)) ajouter({ k: 'f', p: p });
  }, true);
  document.addEventListener('input', noterValeur, true);
  document.addEventListener('change', noterValeur, true);

  document.addEventListener('keydown', function (e) {
    if (!e.isTrusted || rejeuEnCours || e.key !== 'Enter') return;
    var el = e.target;
    if (!el || !estChamp(el) || horsSauvegarde(el)) return;
    var p = chemin(el);
    if (p) ajouter({ k: 'v', p: p, x: el.value });
    if (p) ajouter({ k: 'e', p: p });
  }, true);

  /* Mode « état » : une photo un peu après chaque geste de l'élève */
  ['pointerup', 'click', 'input', 'change', 'keyup'].forEach(function (type) {
    document.addEventListener(type, function (e) {
      if (modeEtat && e.isTrusted && !rejeuEnCours) sauverBientot();
    }, true);
  });

  window.addEventListener('scroll', function () {
    if (rejeuEnCours) return;
    data.sy = Math.round(window.scrollY);
    sauverBientot();
  }, { passive: true });
  window.addEventListener('pagehide', function () { if (!rejeuEnCours) sauver(); });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden' && !rejeuEnCours) sauver();
  });

  /* ---------- Rejeu au rechargement ---------- */
  function attendre(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function trouverPret(p, delaiMax) {
    var debut = Date.now();
    return new Promise(function (resolve) {
      (function essai() {
        var el = retrouver(p);
        if (el && !el.disabled && el.isConnected) return resolve(el);
        if (Date.now() - debut > delaiMax) return resolve(null);
        setTimeout(essai, 60);
      })();
    });
  }

  function poserValeur(el, x) {
    var proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype :
      el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    var setter = Object.getOwnPropertyDescriptor(proto, 'value');
    if (setter && setter.set) setter.set.call(el, x); else el.value = x;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function rejouer() {
    var alerte = window.alert, confirmer = window.confirm, demander = window.prompt;
    window.alert = function () {};
    window.confirm = function () { return true; };
    window.prompt = function (m, d) { return d || ''; };
    var voile = afficherVoile();
    var i = 0, rates = 0;

    function suivant() {
      if (i >= aRejouer.length) return fin();
      var ev = aRejouer[i++];
      return trouverPret(ev.p, 2500).then(function (el) {
        if (!el) { rates++; return; }
        try {
          if (ev.k === 'v') poserValeur(el, ev.x);
          else if (ev.k === 'f') el.focus({ preventScroll: true });
          else if (ev.k === 'c') {
            if (typeof el.click === 'function') el.click();     // HTML
            else el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })); // dessin SVG
          }
          else if (ev.k === 'e') {
            ['keydown', 'keypress', 'keyup'].forEach(function (type) {
              el.dispatchEvent(new KeyboardEvent(type, { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
            });
          }
        } catch (e) { rates++; }
        return attendre(ev.k === 'v' || ev.k === 'f' ? 5 : 45);
      }).then(suivant);
    }

    function fin() {
      return attendre(250).then(function () {
        window.alert = alerte; window.confirm = confirmer; window.prompt = demander;
        rejeuEnCours = false;
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        replacer();
        cacherVoile(voile, rates);
        majBoutonEffacer();
        window.__melSaveRejeu = false;
        try { document.dispatchEvent(new Event('mel-save-fin')); } catch (e) {}
      });
    }
    suivant();
  }

  /* ---------- Retour sur la page après le rejeu ----------
     On ne revient pas pile sur la question où l'élève s'était arrêté, mais
     au début de l'exercice qui la contient (pour relire l'énoncé), avec un
     défilement doux. */
  var EXOS = '.exercise,.exo-card,[id^="card-ex"]';
  var BLOCS = '.exo-block,.ex-block,.exo,.ex,.qcm-question,.card,article,section';

  function hautDoc(el) { return el.getBoundingClientRect().top + window.scrollY; }

  /* Hauteur cachée en haut de l'écran par les barres collantes (progression,
     boutons…) : on décale d'autant pour que le titre de l'exercice soit visible. */
  function margeHaut() {
    var m = 0, larg = window.innerWidth * 0.5, haut = window.innerHeight * 0.3;
    var tous = document.body.getElementsByTagName('*');
    for (var i = 0; i < tous.length; i++) {
      var el = tous[i], cs;
      try { cs = getComputedStyle(el); } catch (e) { continue; }
      if (cs.position !== 'sticky' && cs.position !== 'fixed') continue;
      if (horsSauvegarde(el) || el.closest('.mel-save-ui')) continue;
      var t = parseFloat(cs.top);
      if (isNaN(t) || t > 8) continue;
      var r = el.getBoundingClientRect();
      if (r.width < larg || r.height <= 0 || r.height > haut) continue;
      m = Math.max(m, t + r.height);
    }
    return m;
  }

  /* L'exercice à rouvrir : celui de la dernière action de l'élève s'il était
     à l'écran, sinon celui qui occupait l'écran au moment de partir. */
  function exerciceVise(sy) {
    var vh = window.innerHeight, docH = document.documentElement.scrollHeight;
    function conteneur(el) {
      if (!el || !el.closest) return null;
      var c = el.closest(EXOS);
      if (c) return c;
      var b = null;
      for (var n = el.closest(BLOCS); n; n = n.parentElement && n.parentElement.closest(BLOCS)) {
        if (n.offsetHeight < docH * 0.8) b = n;     // le bloc le plus large qui n'est pas toute la page
      }
      return b;
    }
    for (var i = data.ev.length - 1; i >= 0; i--) {
      var el = retrouver(data.ev[i].p);
      if (!el || horsSauvegarde(el)) continue;
      var r = el.getBoundingClientRect();
      if (!r.width && !r.height) continue;           // élément caché : on essaie l'action d'avant
      var y = r.top + window.scrollY;
      if (y + r.height >= sy && y <= sy + vh) { var c0 = conteneur(el); if (c0) return c0; }
      break;                                         // l'élève avait défilé ailleurs depuis
    }
    var repere = sy + vh * 0.35;
    function contient(liste) {
      var choix = null;
      for (var j = 0; j < liste.length; j++) {
        var c = liste[j], h = c.offsetHeight;
        if (!h || h >= docH * 0.8) continue;
        var top = hautDoc(c);
        if (top <= repere && top + h >= repere) choix = c;   // le dernier trouvé est le plus intérieur
      }
      return choix;
    }
    return contient(document.querySelectorAll(EXOS)) || contient(document.querySelectorAll(BLOCS));
  }

  var animation = null;
  function defilerVers(y) {
    var depart = window.scrollY;
    y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - window.innerHeight));
    var dist = y - depart;
    var doux = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (!doux || Math.abs(dist) < 4) { window.scrollTo(0, y); return; }
    var duree = Math.min(1100, Math.max(550, 450 + Math.abs(dist) * 0.12));
    var t0 = null;
    function stop() {
      animation = null;
      ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (t) { window.removeEventListener(t, stop, true); });
    }
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (t) { window.addEventListener(t, stop, { capture: true, passive: true }); });
    animation = function pas(now) {
      if (animation !== pas) return;                 // l'élève a repris la main
      if (t0 === null) t0 = now;
      var u = Math.min(1, (now - t0) / duree);
      var e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      window.scrollTo(0, depart + dist * e);
      if (u < 1) requestAnimationFrame(pas); else stop();
    };
    requestAnimationFrame(animation);
  }

  function replacer() {
    if (/^#cq-/.test(location.hash)) return;          // corrections.js vise lui-même la question demandée
    // lien direct vers un exercice (ex. depuis l'index des sujets de brevet) : on y va, pas à l'ancienne position
    try { if (location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)))) return; } catch (e) {}
    var sy = data.sy || 0, cible = sy;
    try {
      var ex = exerciceVise(sy);
      if (ex) cible = hautDoc(ex) - margeHaut() - 12;
    } catch (e) { cible = sy; }
    defilerVers(cible);
  }

  /* ---------- Interface : voile, message, bouton « Effacer » ---------- */
  var css = [
    '.mel-save-voile{position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:100000;background:#1e3a5f;color:#fff;font:600 .9rem/1.3 "DM Sans",system-ui,sans-serif;padding:10px 18px;border-radius:50px;box-shadow:0 6px 24px rgba(0,0,0,.25);display:flex;align-items:center;gap:10px;max-width:calc(100vw - 24px);}',
    '.mel-save-voile button{background:#fff;color:#1e3a5f;border:none;border-radius:50px;padding:5px 12px;font:700 .8rem/1 "DM Sans",system-ui,sans-serif;cursor:pointer;}',
    '.mel-save-bas{text-align:center;margin:2rem auto 6rem;font-family:"DM Sans",system-ui,sans-serif;}',
    '.mel-save-bas button{background:none;border:1px solid #b9b2a8;color:#6b645e;border-radius:50px;padding:7px 16px;font:600 .82rem/1 "DM Sans",system-ui,sans-serif;cursor:pointer;}',
    '.mel-save-bas button:hover{border-color:#c0392b;color:#c0392b;}',
    '@media print{.mel-save-ui{display:none!important;}}'
  ].join('\n');

  function injecterStyle() {
    if (document.getElementById('mel-save-style')) return;
    var st = document.createElement('style');
    st.id = 'mel-save-style';
    st.textContent = css;
    document.head.appendChild(st);
  }

  function afficherVoile() {
    var v = document.createElement('div');
    v.className = 'mel-save-voile mel-save-ui';
    v.setAttribute('role', 'status');
    v.textContent = '⏳ On remet ta progression…';
    document.body.appendChild(v);
    return v;
  }
  function cacherVoile(v, rates) {
    v.innerHTML = '';
    var span = document.createElement('span');
    span.textContent = '✅ Progression retrouvée';
    v.appendChild(span);
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'Recommencer à zéro';
    b.addEventListener('click', effacer);
    v.appendChild(b);
    setTimeout(function () { if (v.parentNode) v.parentNode.removeChild(v); }, 6000);
    if (rates) try { console.info('[sauvegarde] ' + rates + ' action(s) non rejouée(s)'); } catch (e) {}
  }

  var basEl = null;
  function majBoutonEffacer() {
    if (!document.body) return;
    var visible = (data.ev.length > 0 || !!data.etat || ficheNotee()) && !rejeuEnCours;
    if (visible && !basEl) {
      basEl = document.createElement('div');
      basEl.className = 'mel-save-bas mel-save-ui';
      var b = document.createElement('button');
      b.type = 'button';
      b.title = 'Ta progression est gardée si tu recharges la page. Ce bouton l\'efface.';
      b.textContent = '🔄 Effacer ma progression sur cette page';
      b.addEventListener('click', function () {
        if (window.confirm('Effacer tes réponses sur cette page et recommencer à zéro ?')) effacer();
      });
      basEl.appendChild(b);
      document.body.appendChild(basEl);
    }
    if (basEl) basEl.style.display = visible ? '' : 'none';
  }

  /* Questions réussies ou à revoir de cette fiche, notées par corrections.js pour les
     coches de l'accueil : elles s'effacent avec le reste. */
  function nomFiche() { return (location.pathname.split('/').pop() || '').toLowerCase().replace(/\.html$/, '') + '.html'; }
  function ficheNotee() {
    try { var f = JSON.parse(localStorage.getItem('mathenlarge_fiches'))[nomFiche()]; return !!f && Object.keys(f.q).length > 0; } catch (e) { return false; }
  }
  function oublierFiche() {
    try { var d = JSON.parse(localStorage.getItem('mathenlarge_fiches')); delete d[nomFiche()]; localStorage.setItem('mathenlarge_fiches', JSON.stringify(d)); } catch (e) {}
  }
  function effacer() {
    rejeuEnCours = true;                 // plus rien n'est noté
    clearTimeout(timer);
    try { store.removeItem(CLE); } catch (e) {}
    oublierFiche();
    location.reload();
  }

  /* ---------- Mode « état » : déclaration par la page ---------- */
  var etatRetrouve = false;
  window.MelSauvegarde = {
    etat: function (o) {
      if (modeEtat || !o || typeof o.lire !== 'function' || typeof o.ecrire !== 'function') return;
      var vide;
      try { vide = JSON.stringify(o.lire()); } catch (e) { return; }
      modeEtat = { lire: o.lire, ecrire: o.ecrire, vide: vide };
      aRejouer = []; data.ev = [];             // pas de rejeu d'actions dans ce mode
      rejeuEnCours = false; window.__melSaveRejeu = false;
      var n = empreinteCode();
      if (ancienne && data.src !== n) data.etat = null;    // activité modifiée depuis
      data.src = n;
      if (data.etat) {
        try { o.ecrire(data.etat); etatRetrouve = true; }
        catch (e) { data.etat = null; try { console.warn('[sauvegarde] état illisible, ignoré', e); } catch (_) {} }
      }
    },
    noter: function () { if (modeEtat) sauverBientot(); },
    /* Repart d'une graine de hasard donnée : une page qui tire de nouvelles
       questions (« Nouvelle partie ») note la graine pour les retrouver. */
    graine: function (g) { s = g >>> 0; }
  };

  /* ---------- Démarrage ---------- */
  function demarrer() {
    injecterStyle();
    setTimeout(function () { try { menage(PLACE_MAX); } catch (e) {} }, 3000);
    if (aRejouer.length) {
      /* On laisse la page finir de s'initialiser avant de rejouer */
      setTimeout(rejouer, 350);
    } else if (etatRetrouve) {
      var v = afficherVoile();
      cacherVoile(v, 0);
      majBoutonEffacer();
      if (data.sy) setTimeout(function () { defilerVers(data.sy); }, 60);
    } else {
      rejeuEnCours = false;
      majBoutonEffacer();
    }
  }
  if (document.readyState === 'complete') demarrer();
  else window.addEventListener('load', demarrer);
})();
