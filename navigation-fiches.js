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

  // Bloc volontairement compact : sur téléphone, il ne doit pas rallonger le défilement.
  var STYLE =
    '.mel-suite-zone{all:initial;display:block;clear:both;padding:.9rem 0 0;font-family:inherit;flex:0 0 100%;grid-column:1/-1}' +
    '.mel-suite-zone.mel-suite-place{padding-bottom:4.6rem}' +
    '.mel-suite{all:initial;display:block;box-sizing:border-box;width:min(820px,calc(100% - 1.5rem));margin:0 auto;padding:.7rem .8rem .8rem;' +
      'border-radius:16px;background:#fff;border:2px solid #e6def7;box-shadow:0 6px 20px rgba(90,61,154,.10);' +
      'font-family:inherit;font-size:16px;line-height:1.3;color:#2d2d3a;position:relative;z-index:1}' +
    '.mel-suite *{box-sizing:border-box;font-family:inherit}' +
    '.mel-suite-titre{display:flex;justify-content:space-between;gap:.6rem;font-size:.72rem;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:#7c5cbf;margin:0 .2rem .5rem}' +
    '.mel-suite-avance{font-weight:700;letter-spacing:0;text-transform:none;color:#6b6b7b}' +
    '.mel-suite-liens{display:flex;flex-wrap:wrap;gap:.5rem}' +
    '.mel-suite a{display:flex;align-items:center;gap:.5rem;min-height:44px;padding:.5rem .8rem;border-radius:12px;text-decoration:none;font-weight:700;cursor:pointer;transition:transform .15s}' +
    '.mel-suite a:hover{transform:translateY(-2px)}' +
    '.mel-suite a:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}' +
    '.mel-suite-suivant{flex:1 1 100%;background:#7c5cbf;color:#fff;box-shadow:0 4px 14px rgba(124,92,191,.3)}' +
    '.mel-suite-suivant small{display:block;font-size:.68rem;font-weight:700;opacity:.85;letter-spacing:.04em;text-transform:uppercase}' +
    '.mel-suite-nom{display:block;font-size:.95rem}' +
    '.mel-suite-fleche{margin-left:auto;font-size:1.2rem}' +
    '.mel-suite-autre{flex:1 1 0;min-width:0;justify-content:center;background:#f3effb;color:#5a3d9a;border:2px solid #e6def7;font-size:.88rem}' +
    '.mel-suite-autre span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.mel-suite-fin{display:block;margin:0 .2rem .5rem;font-weight:700;font-size:.92rem}' +
    '.mel-suite.mel-sombre{background:#22222e;border-color:rgba(255,255,255,.12);color:#e8e6f0;box-shadow:0 6px 20px rgba(0,0,0,.35)}' +
    '.mel-sombre .mel-suite-titre{color:#b79cf0}' +
    '.mel-sombre .mel-suite-autre{background:rgba(255,255,255,.07);color:#d9ccf7;border-color:rgba(255,255,255,.14)}' +
    '.mel-sombre .mel-suite-avance{color:#a9a6b8}' +
    '@media (min-width:700px){.mel-suite-suivant{flex:2 1 0}.mel-suite-autre{flex:1 1 0}}' +
    '@media (prefers-reduced-motion:reduce){.mel-suite a{transition:none}.mel-suite a:hover{transform:none}}' +
    '@media print{.mel-suite-zone{display:none!important}}';

  function el(nom, classe, texte) {
    var e = document.createElement(nom);
    if (classe) e.className = classe;
    if (texte != null) e.textContent = texte;
    return e;
  }

  // Note l'activité ouverte : l'accueil la comptera dans la progression
  function noter(p, act) {
    try {
      sessionStorage.setItem(CLE_CHAP, p.cle);
      var attente = JSON.parse(localStorage.getItem(CLE_ATTENTE) || '[]');
      if (!Array.isArray(attente)) attente = [];
      attente.push({ chap: p.cle, type: act.type, url: act.url });
      localStorage.setItem(CLE_ATTENTE, JSON.stringify(attente.slice(-60)));
    } catch (e) {}
  }

  function lien(classe, href, icone, textes) {
    var a = el('a', classe);
    a.href = href;
    var ico = el('span', null, icone); ico.setAttribute('aria-hidden', 'true');
    a.appendChild(ico);
    a.appendChild(textes);
    return a;
  }

  function construire(p) {
    var suivant = p.liste[p.i + 1] || null, precedent = p.liste[p.i - 1] || null;
    var nomChap = p.cle.slice(p.cle.indexOf(':') + 1);

    var style = document.createElement('style');
    style.textContent = STYLE;
    document.head.appendChild(style);

    var nav = el('nav', 'mel-suite');
    nav.setAttribute('aria-label', 'Suite du chapitre « ' + nomChap + ' »');
    var titre = el('span', 'mel-suite-titre');
    titre.appendChild(el('span', null, 'Et maintenant ?'));
    titre.appendChild(el('span', 'mel-suite-avance', 'Activité ' + (p.i + 1) + ' sur ' + p.liste.length));
    nav.appendChild(titre);
    if (!suivant) nav.appendChild(el('span', 'mel-suite-fin', '🎉 C\'était la dernière activité du chapitre.'));

    var liens = el('div', 'mel-suite-liens');
    if (suivant) {
      var txt = el('span');
      txt.appendChild(el('small', null, 'Activité suivante'));
      txt.appendChild(el('span', 'mel-suite-nom', suivant.n));
      var a = lien('mel-suite-suivant', base + suivant.url, ICONES[suivant.type], txt);
      var fl = el('span', 'mel-suite-fleche', '→'); fl.setAttribute('aria-hidden', 'true');
      a.appendChild(fl);
      a.addEventListener('click', function () { noter(p, suivant); });
      liens.appendChild(a);
    }
    if (precedent) {
      var pr = lien('mel-suite-autre', base + precedent.url, '←', el('span', null, 'Précédente'));
      pr.setAttribute('aria-label', 'Activité précédente : ' + precedent.n);
      pr.title = precedent.n;
      pr.addEventListener('click', function () { noter(p, precedent); });
      liens.appendChild(pr);
    }
    var r = lien('mel-suite-autre', base + 'index.html?chapitre=' + encodeURIComponent(p.cle), '↩', el('span', null, 'Chapitre'));
    r.setAttribute('aria-label', 'Retour au chapitre « ' + nomChap + ' »');
    r.title = 'Retour au chapitre « ' + nomChap + ' »';
    liens.appendChild(r);
    nav.appendChild(liens);

    function teinte() { nav.classList.toggle('mel-sombre', estSombre()); }
    teinte();
    // La zone laisse de la place sous le bloc pour les boutons flottants (Menu, calculatrice…)
    var zone = el('div', 'mel-suite-zone');
    // …seulement s'il y en a en bas de l'écran et si la page ne leur laisse pas déjà de place
    // (sinon on ne ferait que rallonger le défilement sur téléphone).
    function place() {
      var besoin = false;
      if (parseFloat(getComputedStyle(document.body).paddingBottom) < 60) {
        var tous = document.body.querySelectorAll('a,button,div');
        for (var k = 0; k < tous.length && !besoin; k++) {
          var e = tous[k];
          if (zone.contains(e)) continue;
          var cs = getComputedStyle(e);
          if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') continue;
          var r = e.getBoundingClientRect();
          besoin = r.width > 0 && r.width < 260 && r.height > 0 && r.height < 110 && r.bottom > innerHeight - 110 && r.bottom <= innerHeight + 2;
        }
      }
      zone.classList.toggle('mel-suite-place', besoin);
    }
    setTimeout(place, 0); setTimeout(place, 1500);   // les boutons (calculatrice, impression) arrivent après coup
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
