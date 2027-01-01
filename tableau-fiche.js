/* ═══════════════════════════════════════════════════════════
   tableau-fiche.js — Mathenlarge
   Projeter une fiche d'exercices au tableau : un seul exercice à la
   fois, en grand, avec un stylo, un minuteur et la correction dévoilée
   ligne par ligne.

   Chargé par largeur-mobile.js sur toutes les fiches (« _exercice »).
   Rien n'est ajouté sur la page des élèves : le bouton n'apparaît que
   si l'espace professeur est ouvert sur cet appareil. Sur un autre
   ordinateur (celui de la classe), on tape le mot « tableau » au clavier :
   aucune touche seule ne lance la projection, un élève ne tombe pas dessus.
   La fiche n'est pas recopiée : c'est la vraie page, dont on cache le
   reste. Ses boutons, ses figures et ses indices marchent donc toujours.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.MelTableau) return;
  try { if (window.top !== window.self) return; } catch (e) { return; }
  // Phosphor Icons, gras (MIT)
  var I = {
    ecran: 'M216,36H140V24a12,12,0,0,0-24,0V36H40A20,20,0,0,0,20,56V176a20,20,0,0,0,20,20H71l-16.4,20.5a12,12,0,0,0,18.74,15l28.4-35.5h52.46l28.4,35.5a12,12,0,0,0,18.74-15L185,196h31a20,20,0,0,0,20-20V56A20,20,0,0,0,216,36Zm-4,136H44V60H212Z',
    prec: 'M168.49,199.51a12,12,0,0,1-17,17l-80-80a12,12,0,0,1,0-17l80-80a12,12,0,0,1,17,17L97,128Z',
    suiv: 'M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z',
    plus: 'M156,112a12,12,0,0,1-12,12H124v20a12,12,0,0,1-24,0V124H80a12,12,0,0,1,0-24h20V80a12,12,0,0,1,24,0v20h20A12,12,0,0,1,156,112Zm76.49,120.49a12,12,0,0,1-17,0L168,185a92.12,92.12,0,1,1,17-17l47.54,47.53A12,12,0,0,1,232.49,232.49ZM112,180a68,68,0,1,0-68-68A68.08,68.08,0,0,0,112,180Z',
    moins: 'M156,112a12,12,0,0,1-12,12H80a12,12,0,0,1,0-24h64A12,12,0,0,1,156,112Zm76.49,120.49a12,12,0,0,1-17,0L168,185a92.12,92.12,0,1,1,17-17l47.54,47.53A12,12,0,0,1,232.49,232.49ZM112,180a68,68,0,1,0-68-68A68.08,68.08,0,0,0,112,180Z',
    stylo: 'M252,92.68a19.86,19.86,0,0,0-5.86-14.14L177.46,9.85a20,20,0,0,0-28.29,0L121.35,37.67,64.11,59.14A20,20,0,0,0,51.4,74.58L28.16,214A12,12,0,0,0,40,228a11.9,11.9,0,0,0,2-.16l139.45-23.25a20.07,20.07,0,0,0,15.44-12.7l21.46-57.25,27.82-27.82A19.85,19.85,0,0,0,252,92.68ZM175.2,181.3,75,198l33-33a34,34,0,1,0-17-17L58,181,74.7,80.8,125,61.94,194.05,131ZM112,134a10,10,0,1,1,10,10A10,10,0,0,1,112,134Zm96-23L145,48l18.34-18.34,63,63Z',
    gomme: 'M216,204H141l86.84-86.84a28,28,0,0,0,0-39.6L186.43,36.19a28,28,0,0,0-39.6,0L28.19,154.82a28,28,0,0,0,0,39.6l30.06,30.07A12,12,0,0,0,66.74,228H216a12,12,0,0,0,0-24ZM163.8,53.16a4,4,0,0,1,5.66,0l41.38,41.38a4,4,0,0,1,0,5.65L160,151l-47-47ZM71.71,204,45.16,177.45a4,4,0,0,1,0-5.65L96,121l47,47-36,36Z',
    vide: 'M216,48H180V36A28,28,0,0,0,152,8H104A28,28,0,0,0,76,36V48H40a12,12,0,0,0,0,24h4V208a20,20,0,0,0,20,20H192a20,20,0,0,0,20-20V72h4a12,12,0,0,0,0-24ZM100,36a4,4,0,0,1,4-4h48a4,4,0,0,1,4,4V48H100Zm88,168H68V72H188ZM116,104v64a12,12,0,0,1-24,0V104a12,12,0,0,1,24,0Zm48,0v64a12,12,0,0,1-24,0V104a12,12,0,0,1,24,0Z',
    temps: 'M128,44a96,96,0,1,0,96,96A96.11,96.11,0,0,0,128,44Zm0,168a72,72,0,1,1,72-72A72.08,72.08,0,0,1,128,212ZM164.49,99.51a12,12,0,0,1,0,17l-28,28a12,12,0,0,1-17-17l28-28A12,12,0,0,1,164.49,99.51ZM92,16A12,12,0,0,1,104,4h48a12,12,0,0,1,0,24H104A12,12,0,0,1,92,16Z',
    corr: 'M176.49,95.51a12,12,0,0,1,0,17l-56,56a12,12,0,0,1-17,0l-24-24a12,12,0,1,1,17-17L112,143l47.51-47.52A12,12,0,0,1,176.49,95.51ZM236,128A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128Z',
    ligne: 'M224.49,184.49l-48,48a12,12,0,0,1-17-17L187,188H72a12,12,0,0,1-12-12V32a12,12,0,0,1,24,0V164H187l-27.52-27.51a12,12,0,1,1,17-17l48,48A12,12,0,0,1,224.49,184.49Z',
    quit: 'M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z'
  };
  function ico(k) { return '<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="' + I[k] + '"/></svg>'; }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function liste(z) { return Array.prototype.slice.call(z); }
  var R = document.documentElement;

  /* ── Trouver les exercices : mêmes règles que tests-prof-fiches.js ── */
  var TIT = /^[^\p{L}\d]*(?:exercice|exo|probl[eè]me|défi)\s*(?:n°\s*)?(\d{1,2})\b/iu, ID = /^(?:card-?)?(?:ex|exo|exercice)-?(\d{1,2})$/i, ID2 = /^(?:card-?)?(?:defi|d[ée]fi|q|question|probleme|pb|e|enigme)-?(\d{1,2})$/i, CORR = /corr|solution|corrig/i;
  function classe(e) { return typeof e.className === 'string' ? e.className : ''; }
  function parId(id) { var L = liste(document.body.querySelectorAll('[id]')).filter(function (e) { return id.test(e.id) && !CORR.test(classe(e)) && !e.closest('.correction,.corr,nav') && e.children.length; }); return L.filter(function (e) { return !L.some(function (f) { return f !== e && f.contains(e); }); }); }
  function parTitre() {
    var H = liste(document.body.querySelectorAll('h1,h2,h3,h4,[class*=title],[class*=tag],[class*=tit],[class*=num],.et,.entete,.tete span,strong,summary')).filter(function (e) { return TIT.test(e.textContent.trim()) && e.textContent.length < 160 && !e.closest('nav,.toc,.sommaire,.hints-section,.correction,.corr,footer,.header,.jalons'); });
    H = H.filter(function (e) { return !H.some(function (f) { return f !== e && f.contains(e); }); });
    return H.map(function (h) { var r = h; while (r.parentElement && r.parentElement !== document.body && !H.some(function (f) { return f !== h && r.parentElement.contains(f); }) && !/(^|\s)(container|page|contenu|wrap)(\s|$)/.test(classe(r.parentElement)) && r.parentElement.localName !== 'main') r = r.parentElement; return r === h ? null : r; }).filter(Boolean);
  }
  function exercices() { var L = [parId(ID), parTitre(), parId(ID2)]; return L.filter(function (l) { return l.length > 1; })[0] || L.filter(function (l) { return l.length; })[0] || []; }

  /* ── État ── */
  var actif = false, L = [], n = 0, zoom = 1.5, zone, barre, toile, traits = [], outil = null, couleur = '#d3281e', menuTemps, horloge, fin = 0, tic = 0, montre = [], defile = 0, mot = '';
  var COUL = [['#d3281e', 'rouge'], ['#1758c4', 'bleu'], ['#12823f', 'vert'], ['#111111', 'noir']];

  var css = '.mel-tb-lance{position:fixed;right:30px;bottom:84px;z-index:10001;display:grid;place-items:center;width:48px;height:48px;padding:11px;border:2px solid #1e3a5f;border-radius:50%;background:#fff;color:#1e3a5f;cursor:pointer;box-shadow:0 4px 15px rgba(0,0,0,.15)}.mel-tb-lance:hover{background:#1e3a5f;color:#fff}body:has(#calc-fab) .mel-tb-lance{bottom:152px}@media(max-width:900px),print{.mel-tb-lance{display:none}}.mel-tb-lance svg,.mel-tb svg{display:block;width:100%;height:100%}' +
    'html.mel-projete [data-mt-cache]{display:none!important}html.mel-projete [data-mt-route]{margin:0 auto!important;padding:0!important;max-width:none!important;width:auto!important;min-height:0!important;height:auto!important;transform:none!important;overflow:visible!important;position:static!important;border:0!important;box-shadow:none!important;display:block!important;columns:auto!important}' +
    'html.mel-projete,html.mel-projete body{overflow-x:hidden!important;height:auto!important}html.mel-projete body{padding:14px 20px 120px!important;margin:0!important;min-height:100vh!important;display:block!important;max-width:none!important}html.mel-projete [data-mt-ici]{margin:0 auto!important;max-width:none!important;opacity:1!important;transform:none!important;position:relative!important;animation:none!important}html.mel-projete [data-mt-ici] *{scroll-margin:20px}' +
    'html.mel-projete .mel-print-wrap,html.mel-projete .mel-tb-lance,html.mel-projete #calc-fab,html.mel-projete .mel-suite-zone,html.mel-projete .cq-bilan,html.mel-projete .cq-suivi{display:none!important}' +
    '.mel-tb{all:initial;position:fixed;z-index:2147483000;left:50%;bottom:14px;transform:translateX(-50%);display:flex;align-items:center;gap:6px;padding:8px 10px;border-radius:18px;background:#1d2a3c;color:#fff;box-shadow:0 10px 30px rgba(10,20,40,.45);font:600 17px/1.2 "DM Sans",system-ui,sans-serif;white-space:nowrap}.mel-tb[hidden],.mel-tb [hidden]{display:none!important}' +
    '.mel-tb button{all:unset;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:8px;min-width:46px;height:46px;padding:0 11px;border-radius:12px;cursor:pointer;font:600 17px/1.2 "DM Sans",system-ui,sans-serif;color:#fff}.mel-tb button svg{width:24px;height:24px;flex:none}.mel-tb button:hover{background:#34465f}.mel-tb button:focus-visible{outline:3px solid #ffc94d;outline-offset:1px}.mel-tb button[aria-pressed=true]{background:#ffc94d;color:#1d2a3c}.mel-tb button:disabled{opacity:.35;cursor:default;background:none}' +
    '.mel-tb .sep{width:1px;height:30px;background:#4a5c76;margin:0 3px}.mel-tb .ou{min-width:150px;text-align:center}.mel-tb .vert{background:#1c8a50}.mel-tb .vert:hover{background:#15713f}.mel-tb .coul{width:30px;min-width:30px;height:30px;padding:0;border-radius:50%;margin:0 3px;box-shadow:0 0 0 2px #fff}.mel-tb .coul[aria-pressed=true]{box-shadow:0 0 0 2px #1d2a3c,0 0 0 5px #ffc94d}.mel-tb .mel-tb-boite{position:absolute;bottom:calc(100% + 10px);left:0;right:0;display:flex;justify-content:center;align-items:center;gap:6px;padding:8px;border-radius:14px;background:#1d2a3c;width:max-content;margin:auto}' +
    '.mel-tb-temps{position:fixed;z-index:2147483001;right:18px;top:16px;padding:8px 20px 10px;border-radius:16px;background:#1d2a3c;color:#fff;font:700 46px/1 "DM Sans",system-ui,sans-serif;font-variant-numeric:tabular-nums;cursor:pointer}.mel-tb-temps.fini{background:#c62b1f;animation:mtb .6s 6 alternate}@keyframes mtb{to{background:#ffc94d;color:#1d2a3c}}' +
    '.mel-tb-toile{position:absolute;left:0;top:0;z-index:2147482000;pointer-events:none}html.mel-stylo .mel-tb-toile{pointer-events:auto;touch-action:none;cursor:crosshair}html.mel-gomme .mel-tb-toile{cursor:cell}html.mel-projete .mel-mt-cachee{visibility:hidden!important}@media print{.mel-tb,.mel-tb-temps,.mel-tb-toile{display:none!important}}';

  /* ── Montrer un seul exercice ── */
  function nettoyer() { liste(document.querySelectorAll('[data-mt-cache],[data-mt-route],[data-mt-ici]')).forEach(function (e) { e.removeAttribute('data-mt-cache'); e.removeAttribute('data-mt-route'); if (e.hasAttribute('data-mt-ici')) { e.removeAttribute('data-mt-ici'); e.style.zoom = e.dataset.mtZ || ''; e.style.width = e.dataset.mtW || ''; } }); liste(document.querySelectorAll('.mel-mt-cachee')).forEach(function (e) { e.classList.remove('mel-mt-cachee'); }); montre = []; }
  function montrer(i) {
    n = Math.max(0, Math.min(L.length - 1, i)); nettoyer(); var r = L[n], e = r;
    while (e && e !== document.body) { var p = e.parentElement; liste(p.children).forEach(function (f) { if (f !== e && !/^(script|style|link)$/i.test(f.localName) && !/mel-tb/.test(classe(f))) f.setAttribute('data-mt-cache', ''); }); if (p !== document.body) p.setAttribute('data-mt-route', ''); e = p; }
    r.setAttribute('data-mt-ici', ''); r.dataset.mtZ = r.style.zoom; r.dataset.mtW = r.style.width; grandir(zoom); scrollTo(0, 0);
    zone.textContent = 'Exercice ' + (n + 1) + ' sur ' + L.length; B.prec.disabled = !n; B.suiv.disabled = n === L.length - 1; etatCorr(); dispatchEvent(new Event('resize')); setTimeout(dessiner, 60);
  }
  function grandir(z) { zoom = Math.max(.8, Math.min(3, Math.round(z * 100) / 100)); var r = L[n]; r.style.zoom = zoom; r.style.width = Math.min(innerWidth - 40, 1060 * zoom) / zoom + 'px'; setTimeout(dessiner, 30); }

  /* ── La correction, ligne par ligne ── */
  /* une correction fermée est souvent là, mais transparente ou écrasée à une hauteur nulle */
  function visible(e) { if (!e.getClientRects().length || (e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }))) return false; for (var p = e, r = L[n]; p && p !== r; p = p.parentElement) if (p.clientHeight < 2 && p.scrollHeight > 8 && getComputedStyle(p).overflowY !== 'visible') return false; return true; }
  function bouton(r) { return liste(r.querySelectorAll('button,summary,[role=button],[onclick]')).filter(function (b) { return /^[^\p{L}]*(voir|afficher|montrer)?\s*(la|le|les|toute la)?\s*(correction|corrigé|solution|réponse)/iu.test(b.textContent.trim()) && !/masquer|cacher/i.test(b.textContent) || /(^|\s)cq-(pill|chip)(\s|$)/.test(classe(b)) || /^Question \d+$/.test(b.textContent.trim()); }).filter(function (b) { return b.getAttribute('aria-expanded') !== 'true'; }); }
  function etatCorr() { var b = bouton(L[n]).filter(visible), c = montre.length; B.corr.hidden = c > 0; B.corr.disabled = !b.length; B.ligne.hidden = B.tout.hidden = !c; B.corr.lastChild.textContent = b.length ? 'Correction' + nomQ(b.filter(function (x) { return !x.dataset.mtVu; })[0] || b[0]) : 'Correction'; }
  function nomQ(b) { var t = b.textContent.replace(/[✓▾▼✔]/g, '').trim(); return /^[a-z]$|^\d{1,2}$/i.test(t) ? ' ' + t : /^Question \d+$/.test(t) ? ' ' + t.slice(9) : ''; }
  function etapes(z) { var e = z; for (;;) { var k = liste(e.children).filter(visible); if (k.length === 1 && k[0].children.length && !/^(p|svg|table|ul|ol)$|katex/i.test(k[0].localName + ' ' + classe(k[0]))) e = k[0]; else return k.length > 1 ? k : [e]; } }
  function corriger() {
    var r = L[n], b = bouton(r).filter(function (x) { return visible(x) && !x.dataset.mtVu; })[0] || bouton(r).filter(visible)[0]; if (!b) return; var avant = new Set(liste(r.querySelectorAll('*')).filter(visible)); b.dataset.mtVu = 1; b.click();
    setTimeout(function () {
      var neufs = liste(r.querySelectorAll('*')).filter(function (e) { return visible(e) && !avant.has(e) && !e.closest('button,summary,svg,.katex'); }), h = neufs.filter(function (e) { return !neufs.some(function (f) { return f !== e && f.contains(e); }); });
      if (!h.length) { var c = b.nextElementSibling || (b.parentElement && b.parentElement.nextElementSibling); if (c && visible(c) && CORR.test(classe(c) + c.id)) h = [c]; }
      montre = [].concat.apply([], h.map(etapes)).filter(function (e) { return e.textContent.trim() || e.querySelector('svg,img,canvas'); }); montre.forEach(function (e) { e.classList.add('mel-mt-cachee'); }); if (montre.length) suite(); etatCorr(); dessiner();
    }, 420);
  }
  function suite() { var e = montre.shift(); if (!e) return; e.classList.remove('mel-mt-cachee'); var b = e.getBoundingClientRect(); if (b.bottom > innerHeight - 90 || b.top < 0) scrollBy({ top: b.bottom - innerHeight + 130, behavior: 'smooth' }); etatCorr(); }
  function tout() { while (montre.length) montre.shift().classList.remove('mel-mt-cachee'); etatCorr(); }

  /* ── Le stylo : les traits suivent l'exercice quand on l'agrandit ── */
  function dessiner() {
    if (!actif) return; var w = document.documentElement.clientWidth, h = Math.max(document.body.scrollHeight, innerHeight), d = Math.min(2, devicePixelRatio || 1, 16000 / h); if (toile.width !== Math.round(w * d) || toile.height !== Math.round(h * d)) { toile.width = Math.round(w * d); toile.height = Math.round(h * d); toile.style.width = w + 'px'; toile.style.height = h + 'px'; }
    var x = toile.getContext('2d'), b = L[n].getBoundingClientRect(); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); x.lineCap = x.lineJoin = 'round';
    (traits[n] || []).forEach(function (t) { x.strokeStyle = t.c; x.lineWidth = 2.4 * zoom; x.beginPath(); t.p.forEach(function (q, i) { var a = b.left + scrollX + q[0] * zoom, o = b.top + scrollY + q[1] * zoom; if (i) x.lineTo(a, o); else { x.moveTo(a, o); x.lineTo(a + .1, o); } }); x.stroke(); });
  }
  function point(e) { var b = L[n].getBoundingClientRect(); return [(e.clientX - b.left) / zoom, (e.clientY - b.top) / zoom]; }
  function choisir(o) { outil = outil === o ? null : o; R.classList.toggle('mel-stylo', !!outil); R.classList.toggle('mel-gomme', outil === 'gomme'); B.stylo.setAttribute('aria-pressed', outil === 'stylo'); B.gomme.setAttribute('aria-pressed', outil === 'gomme'); encres.hidden = !outil; }
  var encres;

  /* ── Le minuteur ── */
  function lancer(min) { menuTemps.hidden = true; fin = Date.now() + min * 6e4; horloge.hidden = false; horloge.className = 'mel-tb-temps'; clearInterval(tic); tic = setInterval(battre, 250); battre(); }
  function battre() { var s = Math.max(0, Math.ceil((fin - Date.now()) / 1000)); horloge.textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); if (!s) { clearInterval(tic); horloge.classList.add('fini'); try { var a = new Audio('guide-robot/sons/gagne.mp3'); a.play().catch(function () {}); } catch (e) {} } }
  function arreterTemps() { clearInterval(tic); horloge.hidden = true; }

  var B = {};
  function construire() {
    var st = el('style'); st.textContent = css; document.head.appendChild(st);
    barre = el('div', 'mel-tb'); barre.hidden = true; barre.setAttribute('role', 'toolbar'); barre.setAttribute('aria-label', 'Projection');
    function b(k, titre, f, texte, cl) { var x = el('button', cl || '', ico(k)); x.type = 'button'; x.title = titre; x.setAttribute('aria-label', titre); if (texte) x.appendChild(document.createTextNode(texte)); x.onclick = f; barre.appendChild(x); return x; } function sep() { barre.appendChild(el('span', 'sep')); }
    B.prec = b('prec', 'Exercice précédent (flèche gauche)', function () { montrer(n - 1); }); zone = el('span', 'ou'); barre.appendChild(zone); B.suiv = b('suiv', 'Exercice suivant (flèche droite)', function () { montrer(n + 1); }); sep();
    b('moins', 'Plus petit (−)', function () { grandir(zoom - .15); }); b('plus', 'Plus grand (+)', function () { grandir(zoom + .15); }); sep();
    B.stylo = b('stylo', 'Écrire', function () { choisir('stylo'); }); B.gomme = b('gomme', 'Effacer un trait', function () { choisir('gomme'); }); B.temps = b('temps', 'Minuteur', function () { menuTemps.hidden = !menuTemps.hidden; }); sep();
    B.corr = b('corr', 'Dévoiler la correction', corriger, 'Correction', 'vert'); B.ligne = b('ligne', 'Ligne suivante (espace)', suite, 'Ligne suivante', 'vert'); B.tout = b('corr', 'Afficher toute la correction', tout, 'Tout'); sep(); b('quit', 'Quitter (Échap)', quitter);
    encres = el('div', 'mel-tb-boite'); encres.hidden = true; COUL.forEach(function (c) { var x = el('button', 'coul'); x.type = 'button'; x.style.background = c[0]; x.title = x.ariaLabel = c[1]; x.setAttribute('aria-pressed', c[0] === couleur); x.onclick = function () { couleur = c[0]; liste(encres.querySelectorAll('.coul')).forEach(function (y) { y.setAttribute('aria-pressed', y === x); }); if (outil !== 'stylo') choisir('stylo'); }; encres.appendChild(x); });
    var v = el('button', '', ico('vide') + 'Tout effacer'); v.type = 'button'; v.onclick = function () { traits[n] = []; dessiner(); }; encres.appendChild(v); barre.appendChild(encres);
    menuTemps = el('div', 'mel-tb-boite'); menuTemps.hidden = true; [1, 2, 3, 5, 10, 15].forEach(function (m) { var x = el('button', '', m + ' min'); x.type = 'button'; x.onclick = function () { lancer(m); }; menuTemps.appendChild(x); }); barre.appendChild(menuTemps);
    horloge = el('div', 'mel-tb-temps'); horloge.hidden = true; horloge.title = 'Toucher pour arrêter'; horloge.onclick = arreterTemps; horloge.style.display = ''; toile = el('canvas', 'mel-tb-toile'); [toile, barre, horloge].forEach(function (x) { document.body.appendChild(x); });
    var t = null;
    toile.onpointerdown = function (e) { if (!outil) return; toile.setPointerCapture(e.pointerId); traits[n] = traits[n] || []; if (outil === 'stylo') { t = { c: couleur, p: [point(e)] }; traits[n].push(t); } else t = 'g'; toile.onpointermove(e); e.preventDefault(); };
    toile.onpointermove = function (e) { if (!t) return; (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(function (q) { var p = point(q); if (t === 'g') traits[n] = traits[n].filter(function (u) { return !u.p.some(function (a) { return Math.hypot(a[0] - p[0], a[1] - p[1]) < 12; }); }); else t.p.push(p); }); dessiner(); };
    toile.onpointerup = toile.onpointercancel = function () { t = null; };
    addEventListener('resize', function () { if (actif) { clearTimeout(defile); defile = setTimeout(function () { grandir(zoom); }, 120); } });
  }
  function lancerTout() {
    L = exercices(); if (!L.length) return false; if (!barre) construire(); actif = true; R.classList.add('mel-projete'); barre.hidden = false; zoom = innerWidth > 1700 ? 1.8 : innerWidth > 1250 ? 1.5 : 1.25; var k = 0; L.forEach(function (e, i) { if (e.getBoundingClientRect().top < innerHeight * .5) k = i; }); montrer(k);
    try { var q = R.requestFullscreen && R.requestFullscreen(); if (q && q.catch) q.catch(function () {}); } catch (e) {} return true;
  }
  function quitter() { if (!actif) return; var r = L[n]; actif = false; if (outil) choisir(outil); nettoyer(); arreterTemps(); R.classList.remove('mel-projete'); barre.hidden = true; toile.getContext('2d').clearRect(0, 0, toile.width, toile.height); toile.width = toile.height = 1; toile.style.width = toile.style.height = '0'; if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); dispatchEvent(new Event('resize')); r.scrollIntoView(); }

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('input,textarea,select,math-field,[contenteditable]'))) return;
    if (!actif) { mot = (mot + String(e.key).toLowerCase()).slice(-7); if (mot === 'tableau') { mot = ''; lancerTout(); } return; } var k = { ArrowRight: function () { montrer(n + 1); }, ArrowLeft: function () { montrer(n - 1); }, '+': function () { grandir(zoom + .15); }, '-': function () { grandir(zoom - .15); }, Escape: quitter, ' ': montre.length ? suite : null }[e.key]; if (k) { e.preventDefault(); e.stopPropagation(); k(); }
  }, true);
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && actif) quitter(); });
  function bouton0() { var ouvert = false; try { ouvert = localStorage.getItem('mel_espace_ouvert') === '1'; } catch (e) {} if (!ouvert || !exercices().length) return; if (!barre) construire(); var b = el('button', 'mel-tb-lance', ico('ecran')); b.type = 'button'; b.title = 'Projeter au tableau (mot « tableau »)'; b.setAttribute('aria-label', b.title); b.onclick = lancerTout; document.body.appendChild(b); }
  if (document.readyState === 'complete') bouton0(); else addEventListener('load', bouton0);
  window.MelTableau = { ouvrir: lancerTout, quitter: quitter, montrer: montrer, exercices: exercices, corriger: corriger, reste: function () { return montre.length; } };
})();
