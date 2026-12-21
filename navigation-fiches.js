/* ═══════════════════════════════════════════════════════════
   navigation-fiches.js — Mathenlarge
   Ajoute, tout en bas d'une leçon, d'une fiche d'exercices ou d'un
   exerciseur, un bloc « Et maintenant ? » :
     - un lien vers l'activité suivante du chapitre ;
     - un lien « Retour au chapitre » (l'accueil se rouvre sur le chapitre).

   Rien à installer page par page : le script est chargé par
   largeur-mobile.js, présent sur toutes les pages.

   L'ordre des activités est celui du menu (data.js) : leçons, puis
   exercices, puis exerciseurs. L'activité ouverte par « suivante » est
   notée dans « mathenlarge_ouvertures_attente » ; l'accueil la compte
   dans la progression (et donne l'XP) à la prochaine visite.

   Une page peut refuser le bloc avec <html data-suite="non">.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__melSuite) return;
  window.__melSuite = true;

  var TYPES = ['lecon', 'exercices', 'exerciseurs'];
  var ICONES = { lecon: '📖', exercices: '📝', exerciseurs: '⚙️' };
  var CLE_CHAP = 'mathenlarge_chap_courant';
  var CLE_ATTENTE = 'mathenlarge_ouvertures_attente';

  try { if (window.top !== window.self) return; } catch (e) { return; }   // Mode Bureau : la fiche est dans un cadre
  if (document.documentElement.getAttribute('data-suite') === 'non') return;

  var fichier = decodeURIComponent(location.pathname.split('/').pop() || '').toLowerCase();
  if (!fichier || fichier === 'index.html' || fichier === 'bureau.html') return;
  var base = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');

  function quandPret(f) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', f);
    else f();
  }

  // data.js est lu puis exécuté à part, avec un faux « window » : la page garde ses propres
  // variables (certaines pages ont déjà une variable « niveaux »).
  var donnees = null;
  function chargerDonnees(suite) {
    if (!window.fetch) return;
    fetch(base + 'data.js').then(function (r) { return r.ok ? r.text() : Promise.reject(); }).then(function (code) {
      var faux = {};
      new Function('window', 'localStorage', code)(faux, { getItem: function () { return null; }, setItem: function () {} });
      if (faux.dataChapitres && faux.niveaux) { donnees = faux; suite(); }
    }).catch(function () {});
  }

  // Activités d'un chapitre, dans l'ordre du menu
  function activites(cle) {
    var c = donnees.dataChapitres[cle], liste = [];
    if (!c) return liste;
    (c.onlyExerciseurs ? ['exerciseurs'] : TYPES).forEach(function (type) {
      (c[type] || []).forEach(function (it) {
        if (it && it.url && it.n) liste.push({ type: type, n: it.n, url: it.url });
      });
    });
    return liste;
  }

  function position(cle) {
    var liste = activites(cle);
    for (var i = 0; i < liste.length; i++) {
      if (liste[i].url.toLowerCase() === fichier) return { cle: cle, liste: liste, i: i };
    }
    return null;
  }

  // Dans quel chapitre est-on ? D'abord celui d'où vient l'élève, sinon le premier qui contient la page
  // (une même page peut servir dans plusieurs chapitres ou niveaux).
  function trouver() {
    var p = null, courant = null;
    try { courant = sessionStorage.getItem(CLE_CHAP); } catch (e) {}
    if (courant) p = position(courant);
    if (p) return p;
    var niveaux = donnees.niveaux;
    for (var niv in niveaux) {
      var chaps = niveaux[niv].chaps || [];
      for (var j = 0; j < chaps.length; j++) {
        p = position(niv + ':' + chaps[j]);
        if (p) return p;
      }
    }
    return null;
  }

  function estSombre() {
    var el = document.body, c;
    for (var k = 0; k < 2 && el; k++, el = document.documentElement) {
      c = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
      if (c && (c.length < 4 || parseFloat(c[3]) > 0.5)) {
        return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) < 110;
      }
    }
    return false;
  }

  var STYLE =
    '.mel-suite-zone{all:initial;display:block;clear:both;padding:2.5rem 0 6rem;font-family:inherit;flex:0 0 100%;grid-column:1/-1}' +
    '.mel-suite{all:initial;display:block;box-sizing:border-box;width:min(820px,calc(100% - 2rem));margin:0 auto;padding:1.1rem 1.2rem 1.2rem;' +
      'border-radius:18px;background:#fff;border:2px solid #e6def7;box-shadow:0 8px 28px rgba(90,61,154,.10);' +
      'font-family:inherit;font-size:16px;line-height:1.4;color:#2d2d3a;position:relative;z-index:1;flex:0 0 auto;grid-column:1/-1;align-self:center}' +
    '.mel-suite *{box-sizing:border-box;font-family:inherit}' +
    '.mel-suite-titre{display:block;font-size:.78rem;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:#7c5cbf;margin:0 0 .7rem}' +
    '.mel-suite-liens{display:flex;flex-wrap:wrap;gap:.7rem}' +
    '.mel-suite a{display:flex;align-items:center;gap:.6rem;min-height:52px;padding:.7rem 1rem;border-radius:14px;text-decoration:none;font-weight:700;cursor:pointer;transition:transform .15s,box-shadow .15s}' +
    '.mel-suite a:hover{transform:translateY(-2px)}' +
    '.mel-suite a:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}' +
    '.mel-suite-suivant{flex:1 1 260px;background:#7c5cbf;color:#fff;box-shadow:0 6px 18px rgba(124,92,191,.35)}' +
    '.mel-suite-suivant small{display:block;font-size:.72rem;font-weight:700;opacity:.85;letter-spacing:.04em;text-transform:uppercase}' +
    '.mel-suite-suivant span.mel-suite-nom{display:block;font-size:1rem}' +
    '.mel-suite-fleche{margin-left:auto;font-size:1.3rem}' +
    '.mel-suite-retour{flex:0 1 auto;background:#f3effb;color:#5a3d9a;border:2px solid #e6def7}' +
    '.mel-suite-fin{display:block;margin:0 0 .7rem;font-weight:700}' +
    '.mel-suite-avance{display:block;margin-top:.7rem;font-size:.82rem;color:#6b6b7b}' +
    '.mel-suite.mel-sombre{background:#22222e;border-color:rgba(255,255,255,.12);color:#e8e6f0;box-shadow:0 8px 28px rgba(0,0,0,.35)}' +
    '.mel-sombre .mel-suite-titre{color:#b79cf0}' +
    '.mel-sombre .mel-suite-retour{background:rgba(255,255,255,.07);color:#d9ccf7;border-color:rgba(255,255,255,.14)}' +
    '.mel-sombre .mel-suite-avance{color:#a9a6b8}' +
    '@media (prefers-reduced-motion:reduce){.mel-suite a{transition:none}.mel-suite a:hover{transform:none}}' +
    '@media print{.mel-suite-zone{display:none!important}}';

  function el(nom, classe, texte) {
    var e = document.createElement(nom);
    if (classe) e.className = classe;
    if (texte != null) e.textContent = texte;
    return e;
  }

  function construire(p) {
    var suivant = p.liste[p.i + 1] || null;
    var nomChap = p.cle.slice(p.cle.indexOf(':') + 1);

    var style = document.createElement('style');
    style.textContent = STYLE;
    document.head.appendChild(style);

    var nav = el('nav', 'mel-suite');
    nav.setAttribute('aria-label', 'Suite du chapitre');
    nav.appendChild(el('span', 'mel-suite-titre', 'Et maintenant ?'));
    if (!suivant) nav.appendChild(el('span', 'mel-suite-fin', '🎉 C\'était la dernière activité de ce chapitre.'));

    var liens = el('div', 'mel-suite-liens');
    if (suivant) {
      var a = el('a', 'mel-suite-suivant');
      a.href = base + suivant.url;
      var ico = el('span', null, ICONES[suivant.type]); ico.setAttribute('aria-hidden', 'true');
      var txt = el('span');
      txt.appendChild(el('small', null, 'Activité suivante'));
      txt.appendChild(el('span', 'mel-suite-nom', suivant.n));
      var fl = el('span', 'mel-suite-fleche', '→'); fl.setAttribute('aria-hidden', 'true');
      a.appendChild(ico); a.appendChild(txt); a.appendChild(fl);
      a.addEventListener('click', function () {
        try {
          sessionStorage.setItem(CLE_CHAP, p.cle);
          var attente = JSON.parse(localStorage.getItem(CLE_ATTENTE) || '[]');
          if (!Array.isArray(attente)) attente = [];
          attente.push({ chap: p.cle, type: suivant.type, url: suivant.url });
          localStorage.setItem(CLE_ATTENTE, JSON.stringify(attente.slice(-60)));
        } catch (e) {}
      });
      liens.appendChild(a);
    }
    var r = el('a', 'mel-suite-retour');
    r.href = base + 'index.html?chapitre=' + encodeURIComponent(p.cle);
    var icr = el('span', null, '↩'); icr.setAttribute('aria-hidden', 'true');
    r.appendChild(icr);
    r.appendChild(el('span', null, 'Retour au chapitre « ' + nomChap + ' »'));
    liens.appendChild(r);
    nav.appendChild(liens);
    nav.appendChild(el('span', 'mel-suite-avance', 'Activité ' + (p.i + 1) + ' sur ' + p.liste.length + ' du chapitre'));

    function teinte() { nav.classList.toggle('mel-sombre', estSombre()); }
    teinte();
    // La zone laisse de la place sous le bloc pour les boutons flottants (Menu, calculatrice…)
    var zone = el('div', 'mel-suite-zone');
    zone.appendChild(nav);
    document.body.appendChild(zone);
    // Le thème sombre des pages se change par un attribut ou une classe sur <html> ou <body>
    try {
      var obs = new MutationObserver(function () { setTimeout(teinte, 50); });
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] });
      obs.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] });
    } catch (e) {}
  }

  quandPret(function () {
    chargerDonnees(function () {
      var p = trouver();
      if (p) construire(p);
    });
  });
})();
