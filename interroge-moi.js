/* ═══════════════════════════════════════════════════════════
   interroge-moi.js — Mathenlarge
   « Interroge-moi » : sur chaque leçon, un bouton cache les mots
   importants et les formules des encadrés. L'élève les retrouve de tête,
   touche pour vérifier, puis dit s'il savait. Les encadrés ratés peuvent
   être refaits tout de suite.

   Rien à installer page par page : chargé par largeur-mobile.js sur les
   leçons. Les mots à cacher sont ceux de « Mes fiches » (MelLecon.motsCles,
   fiches-lecon.js) : les mots en gras de la leçon. Si la leçon change, le
   mode suit tout seul. Rien n'est enregistré.
   Une page peut le refuser avec <html data-interroge="non">.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__melInterroge || document.documentElement.dataset.interroge === 'non') return;
  window.__melInterroge = true;
  var moi = document.currentScript && document.currentScript.src || 'interroge-moi.js';
  var BOITES = '.block,.blk,.methode-box,.methode-card,.method-block';
  var TITRES = '.block-tag,.btag,.method-tag,.methode-title,.methode-titre,.block-label';
  var MAX = 5, boites = [], barre, bouton, racine = document.documentElement;

  function el(tag, cl, texte) { var e = document.createElement(tag); if (cl) e.className = cl; if (texte) e.textContent = texte; return e; }

  function chercher() {
    var L = window.MelLecon;
    document.querySelectorAll(BOITES).forEach(function (b) {
      if (b.parentElement.closest(BOITES) || b.closest('.corr-body')) return;
      if (b.querySelector('button:not(.corr-btn)') && /cliqu/i.test(b.textContent)) return;   // encadré interactif
      var t = b.querySelector(TITRES), titre = t ? t.textContent : '', caches = [];
      if (/pourquoi|pour (commencer|démarrer)|introduction|situation|exemple|le savais-tu|histoire|anecdote/i.test(titre)) return;   // rien à apprendre par cœur
      L.motsCles(b, titre).forEach(function (m) {
        var n = m.noeud;
        if (caches.length >= MAX || n.querySelector('.katex,button,a') || n.closest('.corr-body,button,a,.formula-box,.formule-box,' + TITRES.split(',').join(','))) return;
        caches.push({ e: n, quoi: 'mot' });
      });
      b.querySelectorAll('.formula-box,.formule-box').forEach(function (f) {
        if (f.closest('.corr-body') || !f.querySelector('.katex') || f.querySelector('button')) return;
        caches.push({ e: f, quoi: 'formule' });
      });
      if (caches.length) boites.push({ b: b, caches: caches, etat: '' });
    });
  }

  /* ---------- Style ---------- */
  function style() {
    var s = el('style');
    s.textContent =
      '#imBouton{display:inline-flex;align-items:center;gap:9px;min-height:46px;padding:9px 18px;border-radius:13px;border:0;background:#5b3fa8;color:#fff;font-family:inherit;font-weight:700;font-size:1rem;line-height:1.2;cursor:pointer;box-shadow:0 2px 8px rgba(60,40,120,.22)}' +
      '#imBouton svg{width:20px;height:20px;flex:none}#imBouton:hover{background:#4c3392}#imBouton:focus-visible,.im-c:focus-visible,.im-b button:focus-visible,#imBarre button:focus-visible{outline:3px solid #a996e6;outline-offset:2px}' +
      '.im-place{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;text-align:center;padding:0 14px;gap:8px 14px;margin:14px 0 20px}.im-place p{margin:0;font-size:.95rem;opacity:.8}' +
      'html.im-on .im-place{display:none}' +
      'html.im-on .im-c{cursor:pointer;border-radius:7px;transition:background .15s}' +
      'html.im-on .im-mot:not(.im-vu){color:transparent!important;background:#e4ddf8!important;box-shadow:inset 0 -2px 0 #8d76d0;-webkit-user-select:none;user-select:none;padding:1px 6px;-webkit-text-fill-color:transparent}' +
      'html.im-on .im-mot:not(.im-vu) *{color:transparent!important}' +
      'html.im-on .im-mot.im-vu{background:#efeaff;color:#43288f!important}' +
      'html.im-on .im-formule{position:relative;min-height:54px}' +
      'html.im-on .im-formule:not(.im-vu){background:#e4ddf8!important;border-color:#8d76d0!important;overflow:hidden!important}' +
      'html.im-on .im-formule:not(.im-vu)>*{visibility:hidden!important}html.im-on .im-formule:not(.im-vu){color:transparent!important}' +
      'html.im-on .im-formule:not(.im-vu)::after{content:"Écris la formule sur ton brouillon, puis touche ici";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:4px 12px;color:#43288f;font-family:inherit;font-weight:700;font-size:.95rem;line-height:1.25;visibility:visible}' +
      '.im-b{display:none}html.im-on .im-b.im-pret{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:14px;padding-top:12px;border-top:1.5px dashed #c5b8ec}' +
      '.im-b button{min-height:44px;padding:7px 16px;border-radius:11px;border:1.5px solid #b8a9e4;background:#fff;color:#2c2350;font-family:inherit;font-weight:700;font-size:.95rem;line-height:1.2;cursor:pointer}' +
      '.im-b .oui[aria-pressed=true]{background:#2f7d5b;border-color:#2f7d5b;color:#fff}.im-b .non[aria-pressed=true]{background:#a8571a;border-color:#a8571a;color:#fff}' +
      '#imBarre{display:none}html.im-on #imBarre{display:flex;position:fixed;left:10px;right:10px;margin:0 auto;width:-moz-fit-content;width:fit-content;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:900;align-items:center;gap:8px 12px;justify-content:space-between;box-sizing:border-box;padding:9px 10px 9px 16px;border-radius:16px;background:#2c2350;color:#fff;box-shadow:0 8px 26px rgba(30,20,70,.35);font-size:.96rem;line-height:1.25}' +
      '#imBarre button{min-height:44px;padding:7px 14px;border-radius:11px;border:0;background:#fff;color:#2c2350;font-family:inherit;font-weight:700;font-size:.92rem;line-height:1.2;cursor:pointer;white-space:nowrap}#imBarre .refaire{background:#ffd98a}#imBarre [hidden]{display:none}' +
      'html.im-on body{padding-bottom:96px}@media(max-width:760px){html.im-on #imBarre{width:auto}html.im-on .btn-retour-flottant,html.im-on .menu-btn{visibility:hidden}}' +
      '@media print{.im-place,#imBarre,.im-b{display:none!important}}';
    document.head.appendChild(s);
  }

  function maj() {
    var vus = 0, rates = 0;
    boites.forEach(function (x) { if (x.etat) vus++; if (x.etat === 'non') rates++; });
    var t = barre.firstChild, fini = vus === boites.length;
    t.textContent = !vus ? 'Retrouve chaque mot, puis touche-le.' : fini
      ? (rates ? (boites.length - rates) + ' encadrés sus sur ' + boites.length : 'Leçon sue, bravo !')
      : vus + ' encadré' + (vus > 1 ? 's' : '') + ' sur ' + boites.length;
    barre.children[1].hidden = !(fini && rates);
    barre.children[1].textContent = rates > 1 ? 'Refaire les ' + rates + ' ratés' : 'Refaire le raté';
  }
  function cacher(x) {
    x.etat = '';
    x.caches.forEach(function (c) { c.e.classList.remove('im-vu'); c.e.setAttribute('aria-label', c.quoi === 'mot' ? 'Mot caché, toucher pour voir' : 'Formule cachée, toucher pour voir'); });
    x.pied.classList.remove('im-pret');
    x.pied.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
  }
  function voir(x, c) {
    if (c.e.classList.contains('im-vu')) return;
    c.e.classList.add('im-vu'); c.e.removeAttribute('aria-label');
    if (x.caches.every(function (k) { return k.e.classList.contains('im-vu'); })) x.pied.classList.add('im-pret');
  }
  function activer(oui) {
    racine.classList.toggle('im-on', oui);
    boites.forEach(function (x) {
      cacher(x);
      x.caches.forEach(function (c) {
        if (oui) { c.e.setAttribute('role', 'button'); c.e.tabIndex = 0; }
        else { c.e.removeAttribute('role'); c.e.removeAttribute('tabindex'); c.e.removeAttribute('aria-label'); }
      });
    });
    maj();
    if (oui) boites[0].b.scrollIntoView({ behavior: 'smooth', block: 'center' });
    else bouton.scrollIntoView({ block: 'center' });
  }

  function installer() {
    chercher();
    var total = boites.reduce(function (s, x) { return s + x.caches.length; }, 0);
    if (total < 4) return;
    style();
    boites.forEach(function (x) {
      x.pied = el('div', 'im-b mel-save-ui');
      x.pied.innerHTML = '<button type="button" class="oui" aria-pressed="false">Je savais</button><button type="button" class="non" aria-pressed="false">À revoir</button>';
      x.pied.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        x.etat = b.className; [].forEach.call(x.pied.children, function (k) { k.setAttribute('aria-pressed', k === b); });
        maj();
      });
      x.b.appendChild(x.pied);
      x.caches.forEach(function (c) {
        c.e.classList.add('im-c', 'im-' + c.quoi);
        function f(e) {
          if (!racine.classList.contains('im-on') || c.e.classList.contains('im-vu')) return;
          if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault(); e.stopPropagation(); voir(x, c);
        }
        c.e.addEventListener('click', f); c.e.addEventListener('keydown', f);
      });
    });
    var place = el('div', 'im-place mel-save-ui');
    bouton = el('button'); bouton.type = 'button'; bouton.id = 'imBouton';
    bouton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10.6 10.6 0 0 1 12 5c6 0 9.5 7 9.5 7a17 17 0 0 1-2.7 3.5M6.6 6.6A16.6 16.6 0 0 0 2.5 12S6 19 12 19a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>Interroge-moi';
    bouton.addEventListener('click', function () { activer(true); });
    place.appendChild(bouton); place.appendChild(el('p', '', 'Les mots importants se cachent : à toi de les retrouver.'));
    var haut = document.querySelector('.controls-bar') || document.querySelector('.container header, header.header, .header, header, h1');
    if (haut) haut.insertAdjacentElement('afterend', place); else boites[0].b.insertAdjacentElement('beforebegin', place);
    barre = el('div', 'mel-save-ui'); barre.id = 'imBarre'; barre.setAttribute('role', 'status');
    barre.appendChild(el('span'));
    var r = el('button', 'refaire'); r.type = 'button'; r.hidden = true;
    r.addEventListener('click', function () {
      var p = null; boites.forEach(function (x) { if (x.etat === 'non') { cacher(x); p = p || x; } });
      maj(); if (p) p.b.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    var q = el('button', '', 'Terminer'); q.type = 'button'; q.addEventListener('click', function () { activer(false); });
    barre.appendChild(r); barre.appendChild(q); document.body.appendChild(barre);
    window.__melInterrogeInfo = { boites: boites.length, caches: total };
  }

  function pret() {
    if (window.MelLecon) return installer();
    var s = el('script'); s.src = moi.replace(/interroge-moi\.js(\?.*)?$/, 'fiches-lecon.js'); s.onload = installer; document.head.appendChild(s);
  }
  // après KaTeX : les formules des encadrés sont alors en place
  if (document.readyState === 'complete') setTimeout(pret, 60); else addEventListener('load', function () { setTimeout(pret, 60); });
})();
