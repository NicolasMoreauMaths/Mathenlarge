/* ═══════════════════════════════════════════════════════════
   navigation-fiches.js — Mathenlarge
   Ajoute, tout en bas d'une leçon, d'une fiche d'exercices ou d'un
   exerciseur, une barre discrète :
     - un lien vers l'activité suivante du chapitre ;
     - un lien « Chapitre » (l'accueil se rouvre sur le chapitre) ;
     - sur une leçon, « Faire ma fiche » (editeur-fiches.html), ou « Ma fiche »
       si l'élève en a déjà une pour cette leçon.

   La barre ne s'affiche que si elle peut se ranger sous le contenu, en
   bas d'une page qui défile. Sur une page qui occupe tout l'écran
   (ateliers de géométrie, jeux, exerciseurs en plein écran…), elle
   recouvrirait le travail de l'élève : elle n'est pas affichée.

   Rien à installer page par page : le script est chargé par
   largeur-mobile.js, présent sur toutes les pages.

   L'ordre des activités est celui du menu (data.js) : leçons, puis
   exercices, puis exerciseurs. L'activité ouverte par « suivante » est
   notée dans « mathenlarge_ouvertures_attente » ; l'accueil la compte
   dans la progression (et donne l'XP) à la prochaine visite.

   Une page peut refuser la barre avec <html data-suite="non">.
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
        if (it && it.url && it.n && !it.direct) liste.push({ type: type, n: it.n, url: it.url });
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

  // Barre volontairement basse : une ligne sur ordinateur, deux petites sur téléphone.
  var STYLE =
    '.mel-suite-zone{all:initial;display:block;clear:both;padding:.6rem 0 .75rem;font-family:inherit;flex:0 0 100%;grid-column:1/-1}' +
    '.mel-suite-zone.mel-suite-place{padding-bottom:4.6rem}' +
    '.mel-suite{all:initial;display:flex;align-items:center;gap:.35rem;box-sizing:border-box;width:min(760px,calc(100% - 1.5rem));margin:0 auto;padding:.35rem;' +
      'border-radius:12px;background:#fff;border:1px solid #e6def7;' +
      'font-family:inherit;font-size:14px;line-height:1.2;color:#2d2d3a;position:relative;z-index:1}' +
    '.mel-suite *{box-sizing:border-box;font-family:inherit}' +
    '.mel-suite a{display:flex;align-items:center;gap:.4rem;min-height:36px;padding:.3rem .7rem;border-radius:9px;text-decoration:none;font-weight:700;font-size:.9rem;cursor:pointer;min-width:0}' +
    '.mel-suite a:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}' +
    '.mel-suite-autre{flex:0 0 auto;justify-content:center;background:transparent;color:#5a3d9a}' +
    '.mel-suite-autre:hover{background:#f3effb}' +
    '.mel-suite-avance{flex:0 0 auto;margin:0 .3rem;font-size:.78rem;font-weight:600;color:#6b6b7b;white-space:nowrap}' +
    '.mel-suite-suivant{flex:0 1 auto;margin-left:auto;max-width:100%;background:#7c5cbf;color:#fff}' +
    '.mel-suite-suivant:hover{background:#6a4bab}' +
    '.mel-suite-nom{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}' +
    '.mel-suite-nom small{font-size:inherit;font-weight:600;opacity:.97}' +
    '.mel-suite-fin{flex:0 1 auto;margin-left:auto;padding:0 .5rem;font-size:.85rem;font-weight:600;color:#6b6b7b}' +
    '.mel-suite.mel-sombre{background:#22222e;border-color:rgba(255,255,255,.14);color:#e8e6f0}' +
    '.mel-sombre .mel-suite-autre{color:#d9ccf7}' +
    '.mel-sombre .mel-suite-autre:hover{background:rgba(255,255,255,.08)}' +
    '.mel-sombre .mel-suite-avance,.mel-sombre .mel-suite-fin{color:#a9a6b8}' +
    // Téléphone : « suivante » sur toute la largeur, puis « Précédente » et « Chapitre » côte à côte
    '.mel-suite-petit{display:none}' +
    '@media (max-width:640px){' +
      '.mel-suite-petit{display:inline}.mel-suite-grand{display:none}' +
      '.mel-suite{flex-wrap:wrap}' +
      '.mel-suite-suivant,.mel-suite-fin{order:-1;flex:1 1 100%;margin-left:0}' +
      '.mel-suite a{min-height:40px}' +
      '.mel-suite-fin{padding:.35rem .5rem .1rem;text-align:center}' +
      '.mel-suite a.mel-suite-autre{flex:1 1 auto;padding:.3rem .2rem;gap:.3rem;font-size:.86rem}' +
      '.mel-suite-avance{display:none}' +
      '.mel-suite-suivant .mel-suite-fleche{margin-left:auto}' +
    '}' +
    '.mel-suite-zone.mel-suite-cache,.mel-suite-cache .mel-suite{visibility:hidden}' +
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

  // Chapitres ouverts dernièrement, sur cet appareil seulement : « Ce soir » (reviser/bureau.js) les propose en premier.
  // mel-ouverts : { "4eme:Chapitre": instant de la dernière ouverture }
  function retenirChapitre(cle) {
    try {
      var o = JSON.parse(localStorage.getItem('mel-ouverts') || '{}'), n = {};
      o[cle] = Date.now();
      Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }).slice(0, 30).forEach(function (k) { n[k] = o[k]; });
      localStorage.setItem('mel-ouverts', JSON.stringify(n));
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

  // Dernière fiche de l'élève sur cette leçon (voir editeur-fiches.js), sinon null
  function ficheDe(url) {
    try {
      return JSON.parse(localStorage.getItem('mel-fiches')).fiches.filter(function (f) { return f.lecon === url && /^\w+$/.test(f.id); })
        .sort(function (a, b) { return b.maj - a.maj; })[0] || null;
    } catch (e) { return null; }
  }

  function construire(p) {
    var suivant = p.liste[p.i + 1] || null, precedent = p.liste[p.i - 1] || null;
    var nomChap = p.cle.slice(p.cle.indexOf(':') + 1);

    var nav = el('nav', 'mel-suite');
    nav.setAttribute('aria-label', 'Suite du chapitre « ' + nomChap + ' »');
    var position = 'Activité ' + (p.i + 1) + ' sur ' + p.liste.length;
    nav.title = position;

    if (precedent) {
      var pr = lien('mel-suite-autre', base + precedent.url, '←', el('span', null, 'Précédente'));
      pr.setAttribute('aria-label', 'Activité précédente : ' + precedent.n);
      pr.title = precedent.n;
      pr.addEventListener('click', function () { noter(p, precedent); });
      nav.appendChild(pr);
    }
    var r = lien('mel-suite-autre', base + 'index.html?chapitre=' + encodeURIComponent(p.cle), '↩', el('span', null, 'Chapitre'));
    r.setAttribute('aria-label', 'Retour au chapitre « ' + nomChap + ' »');
    r.title = 'Retour au chapitre « ' + nomChap + ' »';
    nav.appendChild(r);
    // Leçon avec des encadrés (définitions, propriétés…) : l'élève peut en faire sa fiche de révision
    var act = p.liste[p.i];
    if (act.type === 'lecon' && document.querySelector('.block,.blk,.methode-box,.methode-card,.method-block')) {
      var fiche = ficheDe(act.url);
      var fi = lien('mel-suite-autre', base + 'editeur-fiches.html' + (fiche ? '#' + fiche.id : '?lecon=' + encodeURIComponent(act.url)), '🗂️', el('span', null, 'Ma fiche'));
      if (!fiche) {       // « Faire ma fiche » ; sur téléphone « Ma fiche », pour tenir sur la même ligne
        fi.lastChild.className = 'mel-suite-petit';
        fi.appendChild(el('span', 'mel-suite-grand', 'Faire ma fiche'));
      }
      fi.setAttribute('aria-label', fiche ? 'Ma fiche' : 'Faire ma fiche');
      fi.title = fiche ? 'Rouvrir ma fiche de révision' : 'Fabriquer ma fiche de révision avec cette leçon';
      nav.appendChild(fi);
    }
    nav.appendChild(el('span', 'mel-suite-avance', position));

    if (suivant) {
      var txt = el('span', 'mel-suite-nom');
      txt.appendChild(el('small', null, 'Suite : '));
      txt.appendChild(document.createTextNode(suivant.n));
      var a = lien('mel-suite-suivant', base + suivant.url, ICONES[suivant.type], txt);
      a.setAttribute('aria-label', 'Activité suivante : ' + suivant.n);
      a.title = suivant.n;
      var fl = el('span', 'mel-suite-fleche', '→'); fl.setAttribute('aria-hidden', 'true');
      a.appendChild(fl);
      a.addEventListener('click', function () { noter(p, suivant); });
      nav.appendChild(a);
    } else {
      nav.appendChild(el('span', 'mel-suite-fin', '🎉 Dernière activité du chapitre'));
    }

    function teinte() { nav.classList.toggle('mel-sombre', estSombre()); }
    // La zone laisse de la place sous la barre pour les boutons flottants (Menu, calculatrice…)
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
    zone.appendChild(nav);

    // Beaucoup de pages gardent une grande marge vide sous leur dernière carte : la barre est
    // remontée juste sous la fin de la feuille, sinon elle est trop loin pour servir.
    var ATOMES = /^(IMG|SVG|CANVAS|VIDEO|IFRAME|INPUT|BUTTON|SELECT|TEXTAREA|TABLE|HR|MATH)$/i;
    var IGNORES = /^(SCRIPT|STYLE|LINK|TEMPLATE|NOSCRIPT|BR)$/i;
    function alpha(c) { var m = c.match(/[\d.]+/g); return !m ? 0 : m.length < 4 ? 1 : parseFloat(m[3]); }
    // Un élément « plein » se voit jusqu'en bas (fond, bordure, ombre, image, texte) : la feuille s'arrête là.
    function plein(e, cs, fondPage) {
      if (ATOMES.test(e.tagName) || !e.children.length) return true;
      if (cs.backgroundImage !== 'none' || cs.boxShadow !== 'none') return true;
      if (parseFloat(cs.borderBottomWidth) > 0 && cs.borderBottomStyle !== 'none') return true;
      if (alpha(cs.backgroundColor) > 0.05 && cs.backgroundColor !== fondPage) return true;
      for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && /\S/.test(n.nodeValue)) return true;
      return false;
    }
    // Dernier élément visible avant la barre : son bas, et le vide « fixe » qui le sépare de la barre
    // (marges et marges intérieures basses des cadres qui l'entourent). On ne récupère que ce vide-là :
    // il ne dépend pas du contenu, donc un exercice qui s'allonge ne passera jamais sous la barre.
    function finFeuille(limite) {
      var fondPage = getComputedStyle(document.body).backgroundColor;
      var parent = document.body, bas = null, vide = 0;
      for (var tour = 0; parent && tour < 14; tour++) {
        var meilleur = null, mcs = null, mb = -Infinity;
        for (var e = parent.firstElementChild; e; e = e.nextElementSibling) {
          if (e === zone) { if (parent === document.body) break; continue; }
          if (IGNORES.test(e.tagName)) continue;
          var cs = getComputedStyle(e);
          if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') continue;
          var r = e.getBoundingClientRect();
          if (!r.height || !r.width) continue;
          if (parent === document.body && r.bottom > limite + 2) continue;   // calque de fond plus grand que la page
          if (r.bottom > mb) { mb = r.bottom; meilleur = e; mcs = cs; }
        }
        if (!meilleur) break;
        bas = mb;
        if (mcs.position !== 'absolute') vide += Math.max(0, parseFloat(mcs.marginBottom) || 0);
        if (plein(meilleur, mcs, fondPage)) break;
        vide += parseFloat(mcs.paddingBottom) || 0;
        parent = meilleur;
      }
      return bas == null ? null : { bas: bas, vide: vide };
    }
    function rapprocher() {
      if (!posee) return;
      var tire = parseFloat(zone.style.marginTop) || 0;                // ce dont la barre est déjà remontée
      var haut = zone.getBoundingClientRect().top - tire;                // sa place sans remontée
      var fin = finFeuille(haut);
      var ecart = fin ? Math.min(haut - fin.bas, fin.vide) : 0;
      var voulu = ecart > 14 ? -Math.min(ecart - 6, 400) : 0;
      if (Math.abs(voulu - tire) > 1) zone.style.marginTop = voulu ? Math.round(voulu) + 'px' : '';
    }

    // Page en plein écran (atelier de géométrie, jeu…) : rien ne défile, la barre se poserait
    // par-dessus le travail de l'élève. Elle n'est pas posée ; et si une page passe en plein
    // écran après coup, la barre est masquée le temps que ça dure (sans faire bouger la page).
    function pleinEcran() {
      var bloque = /hidden|clip/;
      return bloque.test(getComputedStyle(document.documentElement).overflowY) || bloque.test(getComputedStyle(document.body).overflowY);
    }
    var posee = false;
    function ajuster() {
      var plein = pleinEcran();
      if (!posee) {
        if (plein) return;
        posee = true;
        var style = document.createElement('style');
        style.textContent = STYLE;
        document.head.appendChild(style);
        document.body.appendChild(zone);
        teinte();
        var suivre = function () { place(); rapprocher(); };
        setTimeout(suivre, 0); setTimeout(suivre, 1500);   // les boutons (calculatrice, impression) arrivent après coup
        window.addEventListener('load', function () { setTimeout(suivre, 100); });
        var bientot = function () { clearTimeout(suivre.t); suivre.t = setTimeout(suivre, 250); };
        window.addEventListener('resize', bientot);
        // Une correction qui s'ouvre, un exercice généré : la fin de la feuille a pu changer
        document.addEventListener('click', bientot, true);
        document.addEventListener('change', bientot, true);
      }
      zone.classList.toggle('mel-suite-cache', plein);
    }
    ajuster();
    setTimeout(ajuster, 1500);
    // Le thème sombre et le blocage du défilement se changent par un attribut ou une classe sur <html> ou <body>
    try {
      var obs = new MutationObserver(function () { setTimeout(function () { teinte(); ajuster(); }, 50); });
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] });
      obs.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] });
    } catch (e) {}
  }

  quandPret(function () {
    chargerDonnees(function () {
      var p = trouver();
      if (p) retenirChapitre(p.cle);
      if (p) construire(p);
    });
  });
})();
