/* ═══════════════════════════════════════════════════════════════
   editeur-fiches.js — Mathenlarge, « Mes fiches » (editeur-fiches.html)

   Une fiche = une suite de blocs posés sur des feuilles A4 :
     { id, t, w, col, tag, html, n, src, d, z }
       t    titre | sous | texte | cadre | trous (case à compléter) | dessin
       w    2 = toute la largeur, 1 = une moitié
       col  couleur du bloc        tag  étiquette (cadre, trous)
       n    nombre de lignes (trous)
       src  « page.html#4 » : encadré de leçon d'origine
       d, z  figure (voir dessin-fiches.js) et sa taille
   « Me tester » (#test-<id>) se fait à partir des mêmes blocs ; le dernier
   résultat est gardé dans la fiche : test { ok, n, d }.
   Les fiches restent dans le navigateur (localStorage « mel-fiches »),
   donc « Changer d'appareil » les emporte avec la progression.
   Aucun appel à l'IA, aucun compte.
   Leçons : fiches-lecon.js. Figures : dessin-fiches.js. Formules : KaTeX (affichage), MathLive (saisie).
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var CLE = 'mel-fiches';
  var MM = 96 / 25.4;
  var ECART = 26;                       // espace entre deux feuilles à l'écran (px)
  var HAUT = 297 * MM, UTILE = (297 - 14 - 15) * MM;
  var COULEURS_BLOC = ['bleu', 'vert', 'violet', 'orange', 'rouge', 'gris'];
  var SORTES = {
    definition: { nom: 'Définitions', col: 'bleu' },
    propriete: { nom: 'Propriétés', col: 'vert' },
    methode: { nom: 'Méthodes', col: 'violet' },
    piege: { nom: 'Pièges', col: 'orange' },
    remarque: { nom: 'Autres', col: 'gris' }
  };
  var CASES = {
    mots: { tag: 'Avec mes mots', col: 'violet', n: 3 },
    exemple: { tag: 'Mon exemple', col: 'bleu', n: 4 },
    piege: { tag: 'Le piège où je tombe', col: 'orange', n: 3 },
    question: { tag: 'Ma question pour le prof', col: 'gris', n: 2 },
    libre: { tag: '', col: 'gris', n: 3 }
  };
  var AIDES = { titre: 'Le titre de ta fiche', sous: 'Un titre', texte: 'Écris ici…', cadre: 'Écris ici…', trous: '', dessin: '' };
  var ZOOMS = [0.5, 0.7, 0.85, 1, 1.25, 1.5];      // tailles d'une figure
  var TAILLES = { petit: ['Petite', '13px'], normal: ['Normale', '15px'], grand: ['Grande', '17px'] };

  var $ = function (id) { return document.getElementById(id); };
  var L = window.MelLecon;
  var etroit = matchMedia('(max-width:760px)');

  var F = null;            // la fiche ouverte
  var encadres = [];       // encadrés de la leçon affichée à côté
  var actif = null;        // identifiant du bloc choisi
  var zoneTexte = null;    // dernière zone de texte utilisée
  var filtre = '';
  var echelle = 1;

  function ico(d) { return '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  var POIGNEE = '<svg viewBox="0 0 14 20" aria-hidden="true"><circle cx="4" cy="4" r="1.6"/><circle cx="10" cy="4" r="1.6"/><circle cx="4" cy="10" r="1.6"/><circle cx="10" cy="10" r="1.6"/><circle cx="4" cy="16" r="1.6"/><circle cx="10" cy="16" r="1.6"/></svg>';

  function el(nom, classe, texte) {
    var e = document.createElement(nom);
    if (classe) e.className = classe;
    if (texte != null) e.textContent = texte;
    return e;
  }
  function ident() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function inerte(html) { return new DOMParser().parseFromString('<body>' + html, 'text/html').body; }
  function texteDe(html) { return inerte(html || '').textContent.replace(/\s+/g, ' ').trim(); }

  /* ═════ Enregistrement ═════ */
  function toutes() {
    try { var d = JSON.parse(localStorage.getItem(CLE)); return d && Array.isArray(d.fiches) ? d.fiches : []; }
    catch (e) { return []; }
  }
  function ecrire(liste) {
    try { localStorage.setItem(CLE, JSON.stringify({ v: 1, fiches: liste })); return true; }
    catch (e) { return false; }
  }
  var minuterie = 0;
  function enregistrer() {
    clearTimeout(minuterie); minuterie = 0;
    if (!F) return;
    F.titre = titreDe(F); F.maj = Date.now();
    var liste = toutes().filter(function (x) { return x.id !== F.id; });   // relue : une autre fiche a pu changer dans un autre onglet
    liste.unshift(F);
    $('etat').textContent = ecrire(liste) ? 'Enregistré' : 'Impossible d\'enregistrer : la mémoire du navigateur est pleine ou bloquée.';
  }
  function aEnregistrer() { $('etat').textContent = 'Enregistrement…'; clearTimeout(minuterie); minuterie = setTimeout(enregistrer, 500); }
  function titreDe(f) {
    var b = f.blocs.find(function (x) { return x.t === 'titre' && texteDe(x.html); });
    return b ? texteDe(b.html) : 'Fiche sans titre';
  }

  /* ═════ Annuler / rétablir ═════ */
  var passe = [], futur = [], present = '', attenteFrappe = 0;
  function photo() { return JSON.stringify({ b: F.blocs, t: F.taille }); }
  function repartirHistorique() { passe = []; futur = []; present = photo(); boutonsHistorique(); }
  function noter() {
    clearTimeout(attenteFrappe); attenteFrappe = 0;
    var p = photo();
    if (p !== present) { if (messageAnnuler) $('message').hidden = true;       // « Annuler » viserait autre chose
      passe.push(present); if (passe.length > 100) passe.shift(); futur = []; present = p; aEnregistrer(); }
    boutonsHistorique();
  }
  function noterFrappe() { aEnregistrer(); clearTimeout(attenteFrappe); attenteFrappe = setTimeout(noter, 700); $('btnAnnuler').disabled = false; }
  function voyager(de, vers) {
    noter();
    if (!de.length) return;
    vers.push(present); present = de.pop();
    var p = JSON.parse(present); F.blocs = p.b; F.taille = p.t;
    rendre(); boutonsHistorique(); aEnregistrer();
  }
  function annuler() { voyager(passe, futur); }
  function retablir() { voyager(futur, passe); }
  function boutonsHistorique() { $('btnAnnuler').disabled = !passe.length; $('btnRetablir').disabled = !futur.length; }

  /* ═════ Blocs ═════ */
  function bloc(t, o) {
    var b = { id: ident(), t: t, w: 2, html: '' };
    if (t === 'titre' || t === 'sous') b.col = 'violet';
    if (t === 'cadre') { b.col = 'bleu'; b.tag = 'À retenir'; }
    if (t === 'trous') { b.col = 'violet'; b.tag = ''; b.n = 3; }
    if (t === 'dessin') b.z = 1;
    for (var k in o) b[k] = o[k];
    return b;
  }
  function trouver(id) { return F.blocs.find(function (b) { return b.id === id; }); }
  function elementDe(id) { return $('flux').querySelector('[data-id="' + id + '"]'); }

  // Affiche les formules, les dessins et les couleurs dans une zone (écran, encadrés de côté et papier)
  function habiller(zone) {
    var attentes = [];
    zone.querySelectorAll('[data-c],[data-s]').forEach(function (s) {
      if (s.dataset.c) s.style.color = L.COULEURS[s.dataset.c] || '';
      if (s.dataset.s) s.style.backgroundColor = L.SURLIGNEURS[s.dataset.s] || '';
      s.removeAttribute('data-c'); s.removeAttribute('data-s');
    });
    zone.querySelectorAll('.mf').forEach(function (m) {
      if (m.firstChild) return;
      m.contentEditable = 'false';
      try { katex.render(m.dataset.tex, m, { throwOnError: false, strict: false, trust: false }); } catch (e) { m.textContent = m.dataset.tex; }
      if (!m.nextSibling) m.after('\u200b');         // sinon on ne peut pas écrire après la formule
    });
    zone.querySelectorAll('.trou').forEach(function (t) {
      if (t.firstChild) return;
      t.contentEditable = 'false'; t.textContent = '\u00a0'; t.title = 'Un mot à retrouver';
      t.style.width = Math.max(5, Math.min(19, t.dataset.mot.length * 0.62 + 1.5)) + 'em';       // assez long pour l'écrire à la main
      if (!t.nextSibling) t.after('\u200b');
    });
    zone.querySelectorAll('img.fig:not([src])').forEach(function (i) {
      i.alt = 'Dessin de la leçon'; i.draggable = false;
      attentes.push(L.figure(i.dataset.fig).then(function (f) {
        return new Promise(function (ok) { i.onload = i.onerror = ok; if (f.l) i.style.width = Math.min(f.l, 420) + 'px'; i.src = f.src; });
      }).catch(function () { i.alt = '(dessin indisponible)'; i.removeAttribute('data-src'); }));
    });
    return Promise.all(attentes);
  }

  function dessinerBloc(b) {      // le même dessin sert à l'écran et sur le papier
    var s = el('section', 'bloc b-' + b.t + (b.w === 1 ? ' demi' : ''));
    s.dataset.id = b.id;
    if (b.col) s.dataset.col = b.col;
    if (b.t === 'trous') s.style.setProperty('--lignes', b.n || 3);
    if (b.t === 'cadre' || b.t === 'trous') s.appendChild(el('div', 'etiq', b.tag || ''));
    if (b.t === 'dessin') { var f = el('div', 'dessin'); f.appendChild(MelDessin.svg(b.d, b.z)); s.appendChild(f); return s; }
    var x = el('div', 'texte');
    x.innerHTML = b.html || '';
    if (b.t === 'trous') {          // de vraies lignes : elles sortent bien sur toutes les imprimantes
      var c = el('div', 'case'), r = el('div', 'reglure'); r.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < 30; i++) r.appendChild(el('i'));
      c.appendChild(r); c.appendChild(x); s.appendChild(c);
    } else s.appendChild(x);
    return s;
  }

  function rendreModifiable(s, b) {
    if (b.t === 'dessin') { s.addEventListener('dblclick', function () { modifierDessin(b); }); return; }
    var x = s.querySelector('.texte'), q = s.querySelector('.etiq');
    x.contentEditable = 'true'; x.spellcheck = true; x.lang = 'fr';
    x.setAttribute('role', 'textbox'); x.setAttribute('aria-multiline', 'true');
    x.setAttribute('aria-label', b.tag || AIDES[b.t] || 'Texte');
    x.dataset.aide = AIDES[b.t];
    if (!x.firstChild) x.innerHTML = '<p><br></p>';
    marquerVide(x);
    x.addEventListener('focus', function () { zoneTexte = x; choisir(b.id); });
    x.addEventListener('input', function () { lire(x, b); noterFrappe(); demanderMiseEnPage(); });
    x.addEventListener('blur', function () { if (attenteFrappe) noter(); });
    x.addEventListener('paste', function (e) { coller(e, x, b); });
    x.addEventListener('drop', function (e) { e.preventDefault(); });
    x.addEventListener('keydown', function (e) { clavier(e, x, b); });
    x.addEventListener('click', function (e) {
      var m = e.target.closest('.mf'), t = e.target.closest('.trou');
      if (m) { e.preventDefault(); ouvrirFormule(x, b, m); }
      else if (t) { e.preventDefault(); e.stopPropagation(); completer(b.id, Array.prototype.indexOf.call(x.querySelectorAll('.trou'), t)); }
    });
    if (q) {
      q.contentEditable = 'true'; q.dataset.aide = 'Étiquette'; q.spellcheck = false;
      q.setAttribute('role', 'textbox'); q.setAttribute('aria-label', 'Étiquette de l\'encadré');
      q.classList.toggle('vide', !b.tag);
      q.addEventListener('focus', function () { choisir(b.id); });
      q.addEventListener('input', function () { b.tag = q.textContent.replace(/\s+/g, ' ').slice(0, 90); q.classList.toggle('vide', !b.tag.trim()); noterFrappe(); demanderMiseEnPage(); });
      q.addEventListener('paste', function (e) { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain').replace(/\s+/g, ' ')); });
      q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); placerCurseur(x, false); } });
    }
  }
  function marquerVide(x) { x.classList.toggle('vide', !x.textContent.replace(/[\s\u200b]/g, '') && !x.querySelector('.mf,.trou,img,table,li')); }
  function lire(x, b) {
    if (!x.firstElementChild) {   // tout a été effacé : on garde un paragraphe pour que la frappe reste propre
      var t = x.textContent; x.innerHTML = '<p></p>'; x.firstChild.textContent = t; if (!t) x.firstChild.appendChild(el('br'));
      placerCurseur(x, true);
    }
    marquerVide(x);
    b.html = x.classList.contains('vide') ? '' : L.nettoyer(x, { saisie: true });
  }
  function placerCurseur(x, fin) {
    x.focus({ preventScroll: true });
    var r = document.createRange(), cible = fin ? x.lastElementChild || x : x.firstElementChild || x;
    r.selectNodeContents(cible); r.collapse(!fin);
    var s = getSelection(); s.removeAllRanges(); s.addRange(r);
  }

  function clavier(e, x, b) {
    if ((b.t === 'titre' || b.t === 'sous') && e.key === 'Enter') {
      e.preventDefault();
      if (!$('zoom').open) ajouter(bloc('texte'), F.blocs.indexOf(b) + 1, true);
    } else if (e.key === 'Backspace' && x.classList.contains('vide') && b.t !== 'trous' && !$('zoom').open) {
      e.preventDefault();
      var i = F.blocs.indexOf(b);
      supprimer(b, true);
      var avant = F.blocs[i - 1];
      if (avant && avant.t === 'dessin') choisir(avant.id);
      else if (avant) placerCurseur(elementDe(avant.id).querySelector('.texte'), true);
    }
  }
  function coller(e, x, b) {
    e.preventDefault();
    var d = e.clipboardData, html = d.getData('text/html'), t = d.getData('text/plain');
    if (b.t === 'titre' || b.t === 'sous' || !html) {
      if (b.t === 'titre' || b.t === 'sous') t = t.replace(/\s+/g, ' ');
      document.execCommand('insertText', false, t);
      return;
    }
    var propre = L.nettoyer(inerte(html), {});
    var s = getSelection();
    if (!propre || !s.rangeCount) return;
    var r = s.getRangeAt(0); r.deleteContents();
    var f = document.createElement('template'); f.innerHTML = propre;
    var seul = f.content.children.length === 1 && f.content.firstElementChild.tagName === 'P';
    if (seul) { var p = f.content.firstElementChild; while (p.firstChild) f.content.appendChild(p.firstChild); p.remove(); }
    var dernier = f.content.lastChild;
    r.insertNode(f.content);
    b.html = L.nettoyer(x, { saisie: true });
    if (seul) { habiller(x); r.setStartAfter(dernier); r.collapse(true); s.removeAllRanges(); s.addRange(r); marquerVide(x); }
    else { x.innerHTML = b.html; habiller(x).then(demanderMiseEnPage); marquerVide(x); placerCurseur(x, true); }
    noter(); demanderMiseEnPage();
  }

  /* ═════ La feuille ═════ */
  function rendre() {
    var flux = $('flux'), garde = actif;
    flux.textContent = '';
    $('feuilles').style.setProperty('--taille', '');
    flux.style.setProperty('--taille', TAILLES[F.taille || 'normal'][1]);
    F.blocs.forEach(function (b) { flux.appendChild(preparer(b)); });
    actif = null; choisir(trouver(garde || '') ? garde : null);
    miseEnPage(); marquerCartes();
  }
  function preparer(b) {
    var s = dessinerBloc(b);
    habiller(s).then(function (r) { if (r.length) demanderMiseEnPage(); });
    if (!etroit.matches) rendreModifiable(s, b);
    else {
      var x = s.querySelector('.texte'); if (x) x.dataset.aide = AIDES[b.t]; if (x && !b.html) { x.classList.add('vide'); x.innerHTML = '<p><br></p>'; }
      s.tabIndex = 0; s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Modifier : ' + (b.tag || texteDe(b.html) || AIDES[b.t] || (b.t === 'dessin' ? 'figure' : 'case')));
    }
    var croix = el('button', 'croix'); croix.type = 'button'; croix.title = 'Supprimer ce bloc'; croix.setAttribute('aria-label', 'Supprimer ce bloc');
    croix.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); });
    croix.addEventListener('keydown', function (e) { e.stopPropagation(); });
    croix.addEventListener('click', function (e) { e.stopPropagation(); supprimer(b); });
    s.appendChild(croix);
    return s;
  }
  function refaire(b) { var a = elementDe(b.id), n = preparer(b); a.replaceWith(n); if (actif === b.id) n.classList.add('actif'); miseEnPage(); return n; }

  // Range les blocs par lignes : deux moitiés qui se suivent sont côte à côte
  function lignes(elements) {
    var out = [];
    elements.forEach(function (e) {
      var d = out[out.length - 1], demi = e.classList.contains('demi');
      if (demi && d && d.length === 1 && d[0].classList.contains('demi')) d.push(e); else out.push([e]);
    });
    return out;
  }
  // Une ligne qui ne tient pas en bas d'une feuille passe en haut de la suivante. Renvoie les lignes de chaque feuille.
  function decouper(flux) {
    var elements = Array.prototype.slice.call(flux.children);
    elements.forEach(function (e) { e.style.marginTop = ''; });
    var gap = parseFloat(getComputedStyle(flux).rowGap) || 0, pages = [[]], y = 0;
    lignes(elements).forEach(function (l) {
      var h = Math.max.apply(null, l.map(function (e) { return e.offsetHeight; }));
      if (y > 0 && y + h > UTILE + 0.5) { pages.push([]); y = 0; }
      pages[pages.length - 1].push({ l: l, y: y, h: h });
      y += h + gap;
    });
    pages.gap = gap;
    return pages;
  }
  var nbPages = 1, demande = 0;
  function demanderMiseEnPage() { if (!demande) demande = requestAnimationFrame(function () { demande = 0; miseEnPage(); }); }
  function miseEnPage() {
    if (!F || $('editeur').hidden) return;
    var pages = decouper($('flux'));
    pages.forEach(function (p, i) {
      if (!i) return;
      var avant = pages[i - 1][pages[i - 1].length - 1];
      var saut = HAUT + ECART - (avant.y + avant.h + pages.gap);
      p[0].l.forEach(function (e) { e.style.marginTop = saut + 'px'; });
    });
    pages.forEach(function (p) { p.forEach(function (r) { r.l.forEach(function (e) { e.classList.toggle('trop', r.h > UTILE + 1); }); }); });
    nbPages = pages.length;
    var fonds = $('fonds'), titre = titreDe(F);
    while (fonds.children.length > nbPages) fonds.lastChild.remove();
    while (fonds.children.length < nbPages) { var f = el('div', 'fond'); f.appendChild(pied('', 0, 0)); fonds.appendChild(f); }
    Array.prototype.forEach.call(fonds.children, function (f, i) {
      f.style.top = i * (HAUT + ECART) + 'px';
      f.replaceChild(pied(titre, i + 1, nbPages), f.firstChild);
    });
    ajusterEchelle(); placerBarre(); conseiller();
  }
  function pied(titre, i, n) {
    var p = el('div', 'pied');
    p.appendChild(el('span', '', 'mathenlarge.fr'));
    p.appendChild(el('span', '', n > 1 ? (titre === 'Fiche sans titre' ? '' : titre + ' · ') + i + ' / ' + n : ''));
    return p;
  }
  function ajusterEchelle() {
    var place = $('bureau').clientWidth - (etroit.matches ? 20 : 56), large = 210 * MM;
    echelle = Math.min(1, place / large);
    var h = nbPages * HAUT + (nbPages - 1) * ECART;
    $('feuilles').style.transform = echelle < 1 ? 'scale(' + echelle + ')' : '';
    $('feuilles').style.setProperty('--loupe', 1 / echelle);       // la croix garde sa taille quand la feuille est réduite
    $('feuilles').style.height = h + 'px';
    $('feuilles').style.marginBottom = -(h * (1 - echelle)) + 'px';
    $('bureauInt').style.width = large * echelle + 'px';
  }

  // Encadré plus grand qu'une feuille : la fin passe dans un deuxième encadré, en haut de la feuille suivante
  function couperSiTropGrand(b) {
    for (var tour = 0; tour < 12 && b; tour++) {
      var s = elementDe(b.id);
      if (!s || s.offsetHeight <= UTILE || b.t === 'trous' || b.t === 'dessin') return;
      var x = s.querySelector('.texte'), max = UTILE - (s.offsetHeight - x.offsetHeight) - 4, morceaux = Array.prototype.slice.call(x.children);
      var i = morceaux.findIndex(function (c) { return c.offsetTop - x.offsetTop + c.offsetHeight > max; });
      if (i < 0) return;
      var reste = document.createElement('div'), m = morceaux[i];
      if (/^[UO]L$/.test(m.tagName) && m.children.length > 1) {
        var lis = Array.prototype.slice.call(m.children), haut = x.getBoundingClientRect().top;
        var j = lis.findIndex(function (c) { return (c.getBoundingClientRect().bottom - haut) / echelle > max; });
        if (j > 0) { var m2 = m.cloneNode(false); lis.slice(j).forEach(function (c) { m2.appendChild(c); }); reste.appendChild(m2); i++; }
      }
      if (!i) return;                                          // un seul très grand morceau : on prévient, sans couper
      morceaux.slice(i).forEach(function (c) { reste.appendChild(c); });
      if (!reste.firstChild) return;
      b.html = L.nettoyer(x, { saisie: true });
      var suite = bloc(b.t, { w: b.w, col: b.col, tag: b.tag ? b.tag.replace(/ \(suite\)$/, '') + ' (suite)' : b.tag, html: L.nettoyer(reste, { saisie: true }), src: b.src });
      F.blocs.splice(F.blocs.indexOf(b) + 1, 0, suite);
      s.after(preparer(suite)); refaire(b);
      b = suite;
    }
  }

  /* ═════ Actions sur les blocs ═════ */
  function ajouter(b, rang, curseur) {
    if (rang == null) { var i = F.blocs.findIndex(function (x) { return x.id === actif; }); rang = i < 0 ? F.blocs.length : i + 1; }
    // un bloc de texte resté vide laisse sa place
    var voisin = F.blocs[rang - 1];
    if (voisin && voisin.t === 'texte' && !voisin.html && b.t !== 'texte') { rang--; F.blocs.splice(rang, 1); elementDe(voisin.id).remove(); }
    F.blocs.splice(rang, 0, b);
    $('flux').insertBefore(preparer(b), $('flux').children[rang] || null);
    miseEnPage(); couperSiTropGrand(b); noter(); choisir(b.id); marquerCartes(); montrer(b.id);
    if (curseur) { if (etroit.matches) ouvrirZoom(b); else placerCurseur(elementDe(b.id).querySelector('.texte'), false); }
    return b;
  }
  function enlever(liste) {
    noter();
    liste.forEach(function (b) {
      F.blocs.splice(F.blocs.indexOf(b), 1);
      var e = elementDe(b.id); if (e) e.remove();
      if (actif === b.id) choisir(null);
    });
    miseEnPage(); noter(); marquerCartes();
  }
  function supprimer(b, silence) {
    enlever([b]);
    if (!silence) message('Bloc supprimé.', 'Annuler', annuler);
  }
  function deplacer(b, rang) {      // rang : place voulue dans la liste actuelle
    var de = F.blocs.indexOf(b);
    if (rang === de || rang === de + 1) return;
    F.blocs.splice(de, 1); if (rang > de) rang--;
    F.blocs.splice(rang, 0, b);
    var flux = $('flux'), e = elementDe(b.id); e.remove(); flux.insertBefore(e, flux.children[rang] || null);
    miseEnPage(); noter(); montrer(b.id);
  }
  function montrer(id) {
    var e = elementDe(id), z = $('bureau').getBoundingClientRect(); if (!e) return;
    var r = e.getBoundingClientRect();
    if (r.top < z.top + 50 || r.bottom > z.bottom - 20) $('bureau').scrollBy({ top: r.top - z.top - Math.max(60, (z.height - r.height) / 2), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }

  function choisir(id) {
    if (actif === id) return;
    var a = actif && elementDe(actif); if (a) a.classList.remove('actif');
    actif = id;
    var e = id && elementDe(id);
    if (e) { e.classList.add('actif'); remplirActions($('barreBloc'), trouver(id)); }
    placerBarre();
  }
  function placerBarre() {
    var e = actif && elementDe(actif), barre = $('barreBloc');
    barre.hidden = !e || etroit.matches;
    if (barre.hidden) return;
    var r = e.getBoundingClientRect(), z = $('bureauInt').getBoundingClientRect();
    barre.style.top = Math.max(2, r.top - z.top - 46) + 'px';
    barre.style.left = Math.max(0, Math.min(r.right - z.left - barre.offsetWidth, z.width - barre.offsetWidth)) + 'px';
  }
  function remplirActions(hote, b) {
    hote.textContent = '';
    var i = F.blocs.indexOf(b);
    function bouton(html, nom, action, inactif) {
      var x = el('button'); x.type = 'button'; x.innerHTML = html; x.title = nom; x.setAttribute('aria-label', nom); x.disabled = !!inactif;
      x.addEventListener('pointerdown', function (e) { e.preventDefault(); });
      x.addEventListener('click', function () { action(x); if (trouver(b.id) && hote.isConnected) { remplirActions(hote, b); placerBarre(); } });
      hote.appendChild(x);
    }
    var p = el('span', 'poignee'); p.innerHTML = POIGNEE; p.title = 'Glisser pour déplacer';
    p.addEventListener('pointerdown', function (e) { commencerGlisser(e, { bloc: b, nom: b.tag || texteDe(b.html) || (b.t === 'dessin' ? 'Figure' : 'Bloc') }, 0); });
    hote.appendChild(p);
    bouton(ico('M10 16V4M5 9l5-5 5 5'), 'Monter', function () { deplacer(b, F.blocs.indexOf(b) - 1); }, i === 0);
    bouton(ico('M10 4v12M5 11l5 5 5-5'), 'Descendre', function () { deplacer(b, F.blocs.indexOf(b) + 2); }, i === F.blocs.length - 1);
    if (b.t !== 'titre') bouton(b.w === 1 ? ico('M3 6h14v8H3z') : ico('M3 6h6v8H3zM11 6h6v8h-6z'), b.w === 1 ? 'Sur toute la largeur' : 'Sur une moitié', function () { b.w = b.w === 1 ? 2 : 1; changer(b); });
    if (b.col) bouton('<i class="rond" data-col="' + b.col + '"></i>', 'Changer la couleur', function () { b.col = COULEURS_BLOC[(COULEURS_BLOC.indexOf(b.col) + 1) % COULEURS_BLOC.length]; changer(b); });
    if (b.t === 'trous') {
      bouton('− ligne', 'Une ligne de moins', function () { b.n--; changer(b); }, b.n <= 1);
      bouton('+ ligne', 'Une ligne de plus', function () { b.n++; changer(b); }, b.n >= 25);
    }
    if (b.t === 'dessin') {
      var z = ZOOMS.indexOf(b.z);
      bouton('−', 'Figure plus petite', function () { b.z = ZOOMS[ZOOMS.indexOf(b.z) - 1]; redessiner(b); }, z <= 0);
      bouton('+', 'Figure plus grande', function () { b.z = ZOOMS[ZOOMS.indexOf(b.z) + 1]; redessiner(b); }, z >= ZOOMS.length - 1);
      bouton('Modifier', 'Modifier la figure', function () { modifierDessin(b); });
    }
    bouton(ico('M4 6h12M8 6V4h4v2M6 6l1 10h6l1-10') + '<span>Supprimer</span>', 'Supprimer ce bloc', function () { if ($('zoom').open) fermerZoom(); supprimer(b); });
  }
  function changer(b) {        // réglage d'un bloc, sans toucher à son texte (le curseur reste où il est)
    var e = elementDe(b.id);
    e.classList.toggle('demi', b.w === 1);
    if (b.col) e.dataset.col = b.col;
    e.style.setProperty('--lignes', b.n || 3);
    var z = $('zoomCorps').firstElementChild;
    if (z && $('zoom').open) { z.dataset.col = b.col; z.style.setProperty('--lignes', b.n || 3); }
    miseEnPage(); couperSiTropGrand(b); noter();
  }

  /* ═════ Glisser-déposer (souris et doigt) ═════ */
  function commencerGlisser(e, quoi, seuil) {
    if (e.button) return;
    e.preventDefault();
    var x0 = e.clientX, y0 = e.clientY, lance = false, fantome, but = null, x = x0, y = y0, defile = 0;
    function demarrer() {
      lance = true;
      fantome = el('div', 'fantome', quoi.nom); document.body.appendChild(fantome);
      document.body.classList.add('glisse');
      if (quoi.bloc) { elementDe(quoi.bloc.id).classList.add('bouge'); $('barreBloc').hidden = true; }
      (function tourne() {          // près du bord, la feuille défile
        var z = $('bureau').getBoundingClientRect();
        if (x > z.left && x < z.right) {
          if (y < z.top + 50) $('bureau').scrollTop -= 12; else if (y > z.bottom - 50) $('bureau').scrollTop += 12;
        }
        viser(); defile = requestAnimationFrame(tourne);
      })();
    }
    function viser() {
      var z = $('bureau').getBoundingClientRect(), r = $('repere');
      but = x > z.left && x < z.right && y > z.top && y < z.bottom ? place(x, y) : null;
      r.hidden = but == null;
      if (but == null) return;
      var k = $('bureauInt').getBoundingClientRect(), t = but.trait;
      r.style.left = t.x - k.left + 'px'; r.style.top = t.y - k.top + 'px'; r.style.width = t.l + 'px'; r.style.height = t.h + 'px';
    }
    function bouge(ev) {
      x = ev.clientX; y = ev.clientY;
      if (!lance && Math.hypot(x - x0, y - y0) > seuil) demarrer();
      if (lance) { fantome.style.left = x + 14 + 'px'; fantome.style.top = y + 10 + 'px'; }
    }
    function fin(ev) {
      removeEventListener('pointermove', bouge); removeEventListener('pointerup', fin); removeEventListener('pointercancel', fin);
      if (!lance) return;
      cancelAnimationFrame(defile); fantome.remove(); $('repere').hidden = true; document.body.classList.remove('glisse');
      if (quoi.bloc) elementDe(quoi.bloc.id).classList.remove('bouge');
      if (ev.type === 'pointerup' && but) { if (quoi.bloc) { deplacer(quoi.bloc, but.rang); (quoi.suite || []).reduce(function (avant, b) { deplacer(b, F.blocs.indexOf(avant) + 1); return b; }, quoi.bloc); } else ajouter(quoi.creer(), but.rang); }
      placerBarre();
      addEventListener('click', stopper, true); setTimeout(function () { removeEventListener('click', stopper, true); }, 0);
    }
    function stopper(ev) { ev.stopPropagation(); ev.preventDefault(); }
    addEventListener('pointermove', bouge); addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
    if (!seuil) bouge(e);
  }
  // Où tomberait le bloc : rang dans la liste, et trait à dessiner
  function place(x, y) {
    var flux = $('flux'), cadre = flux.getBoundingClientRect(), n = 0, dernier = null;
    var rangs = lignes(Array.prototype.slice.call(flux.children));
    for (var i = 0; i < rangs.length; i++) {
      var r = rangs[i].map(function (e) { return e.getBoundingClientRect(); });
      var haut = Math.min.apply(null, r.map(function (q) { return q.top; })), bas = Math.max.apply(null, r.map(function (q) { return q.bottom; }));
      if (rangs[i][0].classList.contains('demi') && y > haut && y < bas) {     // à côté d'un bloc en demi-largeur
        for (var j = 0; j < r.length; j++) if (x < (r[j].left + r[j].right) / 2) return { rang: n + j, trait: { x: r[j].left - 5, y: haut, l: 4, h: bas - haut } };
        return { rang: n + r.length, trait: { x: r[r.length - 1].right + 2, y: haut, l: 4, h: bas - haut } };
      }
      if (y < (haut + bas) / 2) return { rang: n, trait: { x: cadre.left, y: haut - 6, l: cadre.width, h: 4 } };
      n += rangs[i].length; dernier = bas;
    }
    return { rang: n, trait: { x: cadre.left, y: (dernier == null ? cadre.top : dernier + 3), l: cadre.width, h: 4 } };
  }

  /* ═════ Encadrés de la leçon ═════ */
  function depuisEncadre(i, liste, url) {
    var e = (liste || encadres)[i];
    return bloc('cadre', { col: SORTES[e.sorte].col, tag: e.titre, html: e.html, src: (url || F.lecon) + '#' + i });
  }
  function chargerLecon(url) {
    F.lecon = url || ''; encadres = []; filtre = '';
    $('selLecon').value = F.lecon;
    if (url) $('voirLecon').href = url; else $('voirLecon').removeAttribute('href');
    dessinerErreurs();
    $('filtres').textContent = '';
    $('cartes').textContent = '';
    if (!url) { info('Choisis une leçon : ses définitions, ses propriétés et ses méthodes apparaîtront ici.'); return Promise.resolve(); }
    info('Je lis la leçon…');
    return L.lire(url).then(function (liste) {
      if (!F || F.lecon !== url) return;
      encadres = liste; dessinerCartes(); dessinerErreurs();
    }).catch(function () { if (F && F.lecon === url) info('Je n\'arrive pas à ouvrir cette leçon. Vérifie ta connexion, puis choisis-la de nouveau.'); });
  }
  function info(t) { $('cartes').textContent = ''; $('cartes').appendChild(el('p', 'info', t)); }
  function dessinerCartes() {
    var hote = $('cartes'), fil = $('filtres'); hote.textContent = ''; fil.textContent = '';
    if (!encadres.length) { info('Cette leçon n\'a pas d\'encadrés à reprendre. Ouvre-la à côté et écris l\'essentiel avec tes mots.'); return; }
    var sortes = Object.keys(SORTES).filter(function (s) { return encadres.some(function (e) { return e.sorte === s; }); });
    if (filtre && sortes.indexOf(filtre) < 0) filtre = '';
    if (sortes.length > 1) [''].concat(sortes).forEach(function (s) {
      var b = el('button', '', s ? SORTES[s].nom : 'Tout'); b.type = 'button'; b.setAttribute('aria-pressed', filtre === s);
      b.addEventListener('click', function () { filtre = s; dessinerCartes(); }); fil.appendChild(b);
    });
    var section = null;
    encadres.forEach(function (e, i) {
      if (filtre && e.sorte !== filtre) return;
      if (e.section !== section) { section = e.section; if (section) hote.appendChild(el('h4', '', section)); }
      var c = el('article', 'carte'); c.dataset.rang = i; c.dataset.col = SORTES[e.sorte].col;
      var t = el('div', 'carte-tete'), p = el('span', 'poignee'), a = el('button', '', 'Ajouter'); a.type = 'button';
      p.innerHTML = POIGNEE;
      t.appendChild(p); t.appendChild(el('strong', '', e.titre)); t.appendChild(a);
      var x = el('div', 'carte-corps texte'); x.innerHTML = e.html;
      c.appendChild(t); c.appendChild(x); hote.appendChild(c);
      habiller(x);
      if (x.scrollHeight <= x.clientHeight + 4) x.classList.add('entier');
      a.addEventListener('click', function () {        // un clic pose l'encadré, un autre l'enlève
        var poses = blocsDe(i);
        if (poses.length) { enlever(poses); message('Enlevé de ta fiche.', 'Annuler', annuler); return; }
        ajouter(depuisEncadre(i));
        if (etroit.matches) message('Ajouté à ta fiche.', 'Voir', function () { $('panneau').classList.remove('ouvert'); montrer(actif); });
      });
      function glisser(seuil) { return function (ev) { if (ev.target === a) return; var poses = blocsDe(i); commencerGlisser(ev, poses.length ? { nom: e.titre, bloc: poses[0], suite: poses.slice(1) } : { nom: e.titre, creer: function () { return depuisEncadre(i); } }, seuil); }; }      // déjà posé : on le déplace, sans le doubler
      p.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); glisser(3)(ev); });
      c.addEventListener('pointerdown', function (ev) { if (ev.pointerType === 'mouse') glisser(6)(ev); });
    });
    marquerCartes();
  }
  function blocsDe(i) { return F.blocs.filter(function (b) { return b.src === F.lecon + '#' + i; }); }       // un encadré coupé en deux feuilles fait deux blocs
  function marquerCartes() {
    document.querySelectorAll('.carte').forEach(function (c) {
      var pose = blocsDe(c.dataset.rang).length > 0, b = c.querySelector('button');
      c.classList.toggle('posee', pose);
      b.textContent = pose ? 'Enlever' : 'Ajouter';
      b.setAttribute('aria-label', (pose ? 'Enlever de la fiche : ' : 'Ajouter à la fiche : ') + c.querySelector('strong').textContent);
    });
  }

  /* ═════ Pas à pas ═════ */
  var ETAPES = [
    { q: 'Qu\'est-ce qu\'il faut absolument savoir ?', a: 'Choisis la définition ou la propriété la plus importante de la leçon, et ajoute-la. Une ou deux suffisent.' },
    { q: 'Tu peux le dire avec tes mots ?', a: 'Comme si tu l\'expliquais à un camarade qui était absent. Ferme les yeux sur la leçon, puis vérifie.', cas: 'mots' },
    { q: 'Tu as un exemple à toi ?', a: 'Invente-le, ou reprends un exercice que tu as réussi. Mets d\'autres nombres que ceux de la leçon. Une figure aide souvent : bouton « Figure ».', cas: 'exemple' },
    { q: 'Il y a une méthode à connaître ?', a: 'Si la leçon en donne une, ajoute-la et garde seulement les étapes utiles.', filtre: 'methode' },
    { q: 'Où est-ce que tu te trompes ?', a: 'Repense à ton dernier exercice raté. Écris le piège, et comment l\'éviter.', cas: 'piege' },
    { q: 'Relis ta fiche.', a: 'Compare avec la leçon : tout est juste ? Surligne les mots importants, enlève ce qui ne sert pas, puis imprime.' }
  ];
  function dessinerGuide() {
    var g = $('guide'); g.hidden = F.guide == null; g.textContent = ''; $('btnLecon').textContent = g.hidden ? 'Leçon' : 'Guide';
    if (g.hidden) return;
    var i = F.guide, e = ETAPES[i];
    g.appendChild(el('small', '', 'Étape ' + (i + 1) + ' sur ' + ETAPES.length));
    g.appendChild(el('h3', '', e.q)); g.appendChild(el('p', '', e.a));
    var d = el('div');
    if (i) { var r = el('button', '', 'Retour'); r.type = 'button'; r.onclick = function () { etape(i - 1); }; d.appendChild(r); }
    if (e.cas && etroit.matches) {
      var w = el('button', 'plein', 'Écrire'); w.type = 'button';
      w.onclick = function () { $('panneau').classList.remove('ouvert'); ouvrirZoom(F.blocs.find(function (b) { return b.cas === e.cas; }) || ajouter(creerCase(e.cas), F.blocs.length)); };
      d.appendChild(w);
    }
    var s = el('button', e.cas && etroit.matches ? '' : 'plein', i < ETAPES.length - 1 ? 'Suite' : 'Terminé'); s.type = 'button'; s.onclick = function () { etape(i < ETAPES.length - 1 ? i + 1 : null); }; d.appendChild(s);
    if (i < ETAPES.length - 1) { var q = el('button', 'quitter', 'Continuer sans guide'); q.type = 'button'; q.onclick = function () { etape(null); }; d.appendChild(q); }
    g.appendChild(d);
  }
  function etape(i) {
    F.guide = i; dessinerGuide(); aEnregistrer();
    if (i != null && ETAPES[i].cas === 'piege') $('erreurs').open = true;
    if (etroit.matches) $('panneau').classList.toggle('ouvert', i != null);      // le guide est en haut de ce panneau
    if (i == null) return;
    var e = ETAPES[i];
    filtre = e.filtre && encadres.some(function (x) { return x.sorte === e.filtre; }) ? e.filtre : '';
    if (encadres.length) dessinerCartes();
    $('panneau').scrollTop = 0;
    if (e.cas) {
      var deja = F.blocs.find(function (b) { return b.cas === e.cas; });
      if (!deja) ajouter(creerCase(e.cas), F.blocs.length, !etroit.matches);
      else { choisir(deja.id); montrer(deja.id); if (!etroit.matches) placerCurseur(elementDe(deja.id).querySelector('.texte'), true); }
    }
  }
  function creerCase(k, o) {
    var b = bloc('trous', { tag: CASES[k].tag, col: CASES[k].col, n: CASES[k].n, cas: k });
    for (var c in o) b[c] = o[c];
    return b;
  }

  /* ═════ Mise en forme ═════ */
  // Zone à modifier : celle où se trouve le curseur (feuille ou fenêtre du téléphone)
  function zone() { return zoneTexte && zoneTexte.isConnected ? zoneTexte : null; }
  function mettreEnForme(cmd, valeur) {
    var z = zone();
    if (!z) { message('Touche d\'abord le texte à modifier.'); return; }
    if (document.activeElement !== z) z.focus({ preventScroll: true });
    document.execCommand('styleWithCSS', false, /Color/.test(cmd));
    document.execCommand(cmd, false, valeur);
    z.dispatchEvent(new Event('input', { bubbles: true })); noter(); etatBoutons();
  }
  function etatBoutons() {
    document.querySelectorAll('[data-cmd]').forEach(function (b) {
      var on = false; try { on = !!zone() && document.activeElement === zone() && document.queryCommandState(b.dataset.cmd); } catch (e) {}
      b.setAttribute('aria-pressed', on);
    });
  }

  /* ═════ Formules ═════ */
  var champ = null, formuleEn = null, mathlive = null;
  var TOUCHES = [
    ['<span class="fr"><i>a</i><i>b</i></span>', '\\frac{#@}{#?}', 'Fraction'], ['√', '\\sqrt{#0}', 'Racine carrée'], ['<i>x</i>²', '#@^2', 'Au carré'], ['<i>x</i>ⁿ', '#@^{#?}', 'Puissance'],
    ['( )', '\\left(#0\\right)', 'Parenthèses'], ['<i>x</i>₁', '#@_{#?}', 'Indice'], ['∠', '\\widehat{#0}', 'Angle'], ['→', '\\overrightarrow{#0}', 'Vecteur'],
    ['7'], ['8'], ['9'], ['÷', '\\div'], ['<i>x</i>', 'x', 'x'], ['<i>y</i>', 'y', 'y'], ['<i>a</i>', 'a', 'a'], ['<i>b</i>', 'b', 'b'],
    ['4'], ['5'], ['6'], ['×', '\\times'], ['A'], ['B'], ['C'], ['M'],
    ['1'], ['2'], ['3'], ['−', '-'], ['='], ['≠', '\\neq'], ['&lt;', '<', '<'], ['&gt;', '>', '>'],
    ['0'], [',', '{,}', 'virgule'], ['%', '\\%'], ['+'], ['π', '\\pi'], ['°', '^{\\circ}', 'degré'], ['≤', '\\leq'], ['≥', '\\geq'],
    ['cos', '\\cos\\left(#0\\right)'], ['sin', '\\sin\\left(#0\\right)'], ['tan', '\\tan\\left(#0\\right)'], ['≈', '\\approx'], ['←', '!moveToPreviousChar', 'Reculer'], ['→', '!moveToNextChar', 'Avancer'], ['⌫', '!deleteBackward', 'Effacer']
  ];
  function chargerMathlive() {
    return mathlive || (mathlive = new Promise(function (ok, ko) {
      var s = document.createElement('script'); s.src = 'mathlive/mathlive.min.js';
      s.onload = ok; s.onerror = function () { mathlive = null; s.remove(); ko(); };
      document.head.appendChild(s);
    }).then(function () {
      MathfieldElement.fontsDirectory = new URL('katex/fonts', location.href).href;
      MathfieldElement.soundsDirectory = null;
      MathfieldElement.decimalSeparator = ',';
      MathfieldElement.locale = 'fr';
    }));
  }
  function ouvrirFormule(z, b, existante) {
    var s = getSelection(), r = s.rangeCount && z.contains(s.anchorNode) ? s.getRangeAt(0).cloneRange() : null;
    formuleEn = { z: z, b: b, m: existante, r: r };
    $('formuleSuppr').hidden = !existante;
    $('dlgFormule').showModal();
    chargerMathlive().then(function () {
      if (!champ) {
        champ = new MathfieldElement();
        champ.mathVirtualKeyboardPolicy = 'manual';
        champ.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); validerFormule(); } });
        $('champFormule').textContent = ''; $('champFormule').appendChild(champ);
        champ.menuItems = [];
        champ.inlineShortcuts = Object.assign({}, champ.inlineShortcuts, { '*': '\\times', 'racine': '\\sqrt{#?}', '<=': '\\leq', '>=': '\\geq', '!=': '\\neq' });
        champ.setAttribute('aria-label', 'Formule');
      }
      champ.value = existante ? existante.dataset.tex.replace(/^\\displaystyle /, '') : '';
      champ.focus();
    }, function () { $('champFormule').innerHTML = '<p class="patience">Impossible de charger l\'outil. Vérifie ta connexion, puis recommence.</p>'; });
  }
  function validerFormule() {
    if (!champ) return $('dlgFormule').close();
    var tex = champ.getValue('latex').replace(/\\placeholder(\[[^\]]*\])?\{[^{}]*\}/g, '\\ldots ').replace(/\\differentialD/g, 'd').replace(/\\exponentialE/g, 'e').trim();
    if (/\\frac/.test(tex)) tex = '\\displaystyle ' + tex;          // fractions bien lisibles sur le papier
    var q = formuleEn; $('dlgFormule').close();
    if (!tex) { if (q.m) retirerFormule(q); return; }
    var m = el('span', 'mf'); m.dataset.tex = tex;
    if (q.m) q.m.replaceWith(m);
    else {
      var r = q.r;
      if (!r) { placerCurseur(q.z, true); r = getSelection().getRangeAt(0); }
      r.deleteContents(); r.insertNode(m);
      var p = m.parentNode; if (p.tagName === 'P') p.querySelectorAll(':scope>br:last-child').forEach(function (x) { x.remove(); });
    }
    if (!m.nextSibling || !/^[\u200b\s]/.test(m.nextSibling.textContent)) m.after('\u200b');
    habiller(q.z);
    var s = getSelection(), c = document.createRange(); q.z.focus({ preventScroll: true });
    c.setStart(m.nextSibling, 1); c.collapse(true); s.removeAllRanges(); s.addRange(c);
    lire(q.z, q.b); noter(); miseEnPage();
  }
  function retirerFormule(q) { q.m.remove(); lire(q.z, q.b); noter(); miseEnPage(); q.z.focus({ preventScroll: true }); }

  /* ═════ Téléphone : un bloc en grand ═════ */
  var blocZoom = null;
  function ouvrirZoom(b) {
    blocZoom = b; choisir(b.id);
    var s = dessinerBloc(b); s.classList.remove('demi'); habiller(s); rendreModifiable(s, b);
    $('zoomCorps').textContent = ''; $('zoomCorps').appendChild(s);
    $('zoomOutils').appendChild($('gTexte'));
    remplirActions($('zoomActions'), b);
    $('zoom').showModal();
    if (b.t === 'dessin') { $('zoomOutils').hidden = true; s.addEventListener('click', function () { modifierDessin(b); }); return; }
    $('zoomOutils').hidden = false;
    if (b.cas === 'piege') { var liste = listeErreurs(true); if (liste) $('zoomCorps').appendChild(liste); }
    if (s.querySelector('.trou')) return;        // le clavier cacherait la phrase à compléter
    placerCurseur(s.querySelector('.texte'), true);
  }
  function fermerZoom() { if ($('zoom').open) $('zoom').close(); }
  function apresZoom() {
    $('outils').insertBefore($('gTexte'), $('outils').querySelector('.g-fin'));
    var b = blocZoom; blocZoom = null; zoneTexte = null; $('zoomCorps').textContent = '';
    if (!F || !b || !trouver(b.id)) return;
    if (b.t === 'texte' && !b.html) { supprimer(b, true); return; }
    refaire(b); couperSiTropGrand(b); noter();
  }

  /* ═════ Figures ═════ */
  function redessiner(b) {
    refaire(b); noter();
    if ($('zoom').open && blocZoom === b) { var s = $('zoomCorps').querySelector('.dessin'); s.textContent = ''; s.appendChild(MelDessin.svg(b.d, b.z)); }
  }
  function modifierDessin(b) { MelDessin.ouvrir(b.d, function (d) { b.d = d; redessiner(b); }); }

  /* ═════ Mots à retrouver ═════ */
  var trouEn = null, trouvePrec = '';
  function trousDe(b) { return b.html && b.html.indexOf('class="trou"') >= 0 ? inerte(b.html).querySelectorAll('.trou') : []; }
  function tousLesTrous() { var r = []; F.blocs.forEach(function (b) { for (var i = 0; i < trousDe(b).length; i++) r.push({ id: b.id, i: i }); }); return r; }
  function completer(id, i) {
    fermerZoom();
    if (!$('dlgTrou').open) { trouvePrec = ''; $('dlgTrou').showModal(); }
    montrerTrou(id, i);
  }
  function montrerTrou(id, i) {
    var b = trouver(id), r = inerte(b.html), t = r.querySelectorAll('.trou')[i], h = $('trouPhrase');
    trouEn = { id: id, i: i, mot: t.dataset.mot, essais: 0, vu: false };
    var phrase = t.closest('p,li,td') || r, avant = phrase.previousElementSibling, reste = tousLesTrous().length;
    t.classList.add('vise');
    h.textContent = '';
    if (b.tag) h.appendChild(el('small', '', b.tag));
    // une phrase très courte se comprend mieux avec celle d'avant
    if (phrase.textContent.length < 25 && avant && /^(P|LI)$/.test(avant.tagName)) { var a = el('p'); a.innerHTML = avant.innerHTML; h.appendChild(a); }
    var p = el('p'); p.innerHTML = phrase.innerHTML; h.appendChild(p); habiller(h);
    $('trouOu').textContent = reste > 1 ? 'Encore ' + reste + ' mots' : 'Dernier mot';
    $('trouRetour').textContent = trouvePrec; $('trouRetour').className = 'trou-retour bon'; trouvePrec = '';
    $('trouMot').hidden = false; $('trouMot').value = ''; $('trouVoir').hidden = false; $('trouOk').textContent = 'Vérifier';
    $('trouMot').focus(); var v = h.querySelector('.vise'); h.scrollTop = Math.max(0, v.offsetTop - h.offsetTop - h.clientHeight / 2);
    if (!etroit.matches) { choisir(id); montrer(id); }
  }
  // Les fautes de frappe et les accents ne comptent pas : on écrit le mot comme il faut
  function sansArticle(t) { return L.simple(t).replace(/^(un|une|le|la|les|l'|des|du|de|d') ?/, '').replace(/ +/g, ' '); }
  function ecart(a, b) {
    var l = [], i, j; for (j = 0; j <= b.length; j++) l[j] = j;
    for (i = 1; i <= a.length; i++) { var d = l[0]; l[0] = i; for (j = 1; j <= b.length; j++) { var g = l[j]; l[j] = Math.min(l[j] + 1, l[j - 1] + 1, d + (a[i - 1] === b[j - 1] ? 0 : 1)); d = g; } }
    return l[b.length];
  }
  function juste(reponse, mot) {
    var a = sansArticle(reponse), b = sansArticle(mot);
    if (!a) return false;
    return a === b || ecart(a, b) <= (b.length < 5 ? 0 : b.length < 12 ? 1 : 2);
  }
  function verifierTrou() {
    if (trouEn.vu) return suivantTrou();
    var v = $('trouMot').value, r = $('trouRetour');
    if (!v.trim()) { $('trouMot').focus(); return; }
    if (juste(v, trouEn.mot)) { trouvePrec = 'Oui : « ' + trouEn.mot + ' ».'; boucher(); return suivantTrou(); }
    trouEn.essais++; r.className = 'trou-retour rate';
    r.textContent = trouEn.essais === 1 ? 'Ce n\'est pas ça. Retourne voir la leçon, ou essaie encore.' : 'Pas encore. Ça commence par « ' + trouEn.mot.slice(0, trouEn.essais > 2 ? 3 : 1) + '… ».';
    $('trouMot').select();
  }
  function voirTrou() {
    var m = el('strong', 'trouve', trouEn.mot), t = $('trouPhrase').querySelector('.vise'); if (t) t.replaceWith(m);
    boucher(); trouEn.vu = true;
    $('trouRetour').className = 'trou-retour'; $('trouRetour').textContent = 'C\'était « ' + trouEn.mot + ' ».';
    $('trouMot').hidden = true; $('trouVoir').hidden = true; $('trouOk').textContent = tousLesTrous().length ? 'Mot suivant' : 'Terminé'; $('trouOk').focus();
  }
  // Le mot retrouvé prend sa place, en gras ; le même mot ailleurs dans l'encadré aussi
  function boucher() {
    var b = trouver(trouEn.id), r = inerte(b.html), mot = L.simple(trouEn.mot);
    r.querySelectorAll('.trou').forEach(function (t, i) { if (i === trouEn.i || L.simple(t.dataset.mot) === mot) { var s = el('strong', '', t.dataset.mot); t.replaceWith(s); } });
    b.html = L.nettoyer(r, { saisie: true }); refaire(b); noter();
  }
  function suivantTrou() {
    var reste = tousLesTrous(), rang = F.blocs.indexOf(trouver(trouEn.id));
    if (!reste.length) { $('dlgTrou').close(); message('Tous les mots sont retrouvés. À toi d\'ajouter ton exemple\u00a0!'); return; }
    var n = reste.find(function (t) { var k = F.blocs.indexOf(trouver(t.id)); return k > rang || k === rang && t.i >= trouEn.i; }) || reste[0];
    montrerTrou(n.id, n.i);
  }
  function brancherTrous() {
    $('trouOk').onclick = verifierTrou; $('trouVoir').onclick = voirTrou; $('trouFermer').onclick = function () { $('dlgTrou').close(); };
    $('trouMot').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); verifierTrou(); } });
  }

  /* ═════ Conseils au-dessus de la feuille ═════ */
  var conseilAffiche = '';
  function conseiller() {
    var n = tousLesTrous().length, longue = nbPages > 1 && !F.longue, h = $('conseils'), c = n + '|' + (longue ? nbPages : 0) + '|' + F.id;
    if (c === conseilAffiche) return; conseilAffiche = c;
    h.textContent = ''; h.hidden = !n && !longue;
    if (n) {
      var a = el('p', '', n + (n > 1 ? ' mots à retrouver' : ' mot à retrouver')), b = el('button', '', 'Compléter'); b.type = 'button';
      b.onclick = function () { var t = tousLesTrous()[0]; if (t) completer(t.id, t.i); }; a.appendChild(b); h.appendChild(a);
    }
    if (longue) {
      var p = el('p', 'long', nbPages + ' pages : qu\'est-ce que tu peux enlever ?'), x = el('button', '', 'Je garde tout'); x.type = 'button';
      x.onclick = function () { F.longue = true; aEnregistrer(); conseiller(); }; p.appendChild(x); h.appendChild(p);
    }
  }

  /* ═════ Ses questions « À revoir » du même chapitre (voir corrections.js) ═════ */
  function erreurs() {
    var c = F && F.lecon && chapitreDe(F.lecon), d, out = []; if (!c) return out;
    try { d = JSON.parse(localStorage.getItem('mel-retravailler')) || {}; } catch (e) { return out; }
    var ch = window.dataChapitres[c.niv + ':' + c.chap] || {};
    (ch.exercices || []).concat(ch.exerciseurs || []).forEach(function (x) {
      var q = d[x.url] && d[x.url].q; if (!q || !/^[\w-]+\.html$/.test(x.url)) return;
      Object.keys(q).forEach(function (k) { out.push({ url: x.url + '#cq-' + encodeURIComponent(k), nom: 'Ex. ' + q[k].ex + (q[k].n ? ' · ' + q[k].n : ''), fiche: x.n, texte: String(q[k].texte || '') }); });
    });
    return out.slice(0, 12);
  }
  /* Texte d'une question : ce qui est entre \( et \) est affiché en formule */
  function texteFormules(t) {
    var s = el('span');
    t.split(/\\\((.*?)\\\)/).forEach(function (m, i) {
      if (i % 2 === 0) { s.appendChild(document.createTextNode(m)); return; }
      var f = el('span', '', m);
      try { katex.render(m, f, { throwOnError: false, strict: false, trust: false }); } catch (e) { f.textContent = m; }
      s.appendChild(f);
    });
    return s;
  }
  function listeErreurs(zoom) {
    var liste = erreurs(); if (!liste.length) return null;
    var u = el('ul', 'liste-erreurs');
    if (zoom) { var h = el('li', 'intro', 'Tu avais marqué « À revoir » :'); u.appendChild(h); }
    liste.forEach(function (e) {
      var li = el('li'), a = el('a', '', e.nom); a.href = e.url; a.target = '_blank'; a.rel = 'noopener'; a.title = e.fiche;
      li.appendChild(a); li.appendChild(texteFormules(e.texte.length > 110 ? e.texte.slice(0, 108) + '…' : e.texte)); u.appendChild(li);
    });
    return u;
  }
  function dessinerErreurs() {
    var h = $('erreurs'), u = F && listeErreurs(); h.textContent = ''; h.hidden = !u; if (!u) return;
    var n = u.children.length;
    h.appendChild(el('summary', '', n > 1 ? 'Tes ' + n + ' questions à revoir' : 'Ta question à revoir'));
    h.appendChild(el('p', '', 'C\'est là que tu te trompes dans ce chapitre. Qu\'est-ce qui t\'a piégé ?')); h.appendChild(u);
    var b = el('button', '', 'Écrire mon piège'); b.type = 'button';
    b.onclick = function () {
      $('panneau').classList.remove('ouvert');
      var c = F.blocs.find(function (x) { return x.cas === 'piege'; }) || ajouter(creerCase('piege'), F.blocs.length);
      if (etroit.matches) ouvrirZoom(c); else { choisir(c.id); montrer(c.id); placerCurseur(elementDe(c.id).querySelector('.texte'), true); }
    };
    h.appendChild(b);
  }

  /* ═════ Me tester ═════
     Une carte par encadré. Ce qui est caché :
       - les mots importants (gras, surligné, trous) quand il y en a et que le titre ne dit rien (« Définition ») ;
       - tout, si le titre suffit pour poser la question (« Propriété — Distributivité ») ;
       - sinon tout sauf le début de la phrase ou le premier membre de la formule. */
  var T = null;
  var VAGUE = /^(définition|propriété|méthode|règle|formule|remarque|convention|théorème|vocabulaire|rappel|attention|à retenir|à savoir|avec mes mots)s?(\s*\d+)?$/i;
  function cartesDe(f) {
    var out = [], section = '';
    f.blocs.forEach(function (b) {
      if (b.t === 'sous') { section = texteDe(b.html); return; }
      if (!/^(cadre|trous|texte)$/.test(b.t) || !b.html || b.cas === 'exemple' || b.cas === 'question') return;
      if (b.t === 'texte' && texteDe(b.html).length < 25 && b.html.indexOf('class="mf"') < 0) return;
      var tag = (b.tag || '').trim(), prec = out[out.length - 1];
      if (/ \(suite\)$/.test(tag) && prec && prec.tag === tag.replace(/ \(suite\)$/, '')) { prec.html += b.html; return; }
      out.push({ section: section, tag: tag, html: b.html, col: b.col || 'violet' });
    });
    return out;
  }
  function commencerTest(f) {
    F = null; actif = null; document.body.classList.remove('a-fiche'); $('message').hidden = true;
    $('accueil').hidden = true; $('editeur').hidden = true; $('tester').hidden = false;
    $('finTest').href = '#' + f.id; document.title = 'Me tester : ' + titreDe(f);
    T = { f: f, cartes: cartesDe(f), i: 0, ratees: [], tour: 1, ok: 0 };
    if (!T.cartes.length) {
      $('testOu').textContent = ''; $('testBarre').style.width = '0';
      var c = carteTest(); c.appendChild(el('h2', '', 'Rien à réviser pour l\'instant')); c.appendChild(el('p', '', 'Ajoute un encadré de la leçon ou écris une phrase dans ta fiche, puis reviens te tester.')); return;
    }
    carte();
  }
  function carteTest() { var h = $('testCorps'); h.textContent = ''; var c = el('div', 'test-carte'); h.appendChild(c); h.scrollTop = 0; return c; }
  function cacher(x, c) {        // renvoie la consigne
    var flou = !c.tag || VAGUE.test(c.tag), cles = [];
    if (flou) {
      cles = L.motsCles(x, c.tag).map(function (m) { return m.noeud; });
      x.querySelectorAll('[data-s],.trou').forEach(function (e) { if (!cles.some(function (k) { return k.contains(e) || e.contains(k); }) && e.textContent.length < 70) cles.push(e); });
    } else x.querySelectorAll('.trou').forEach(function (e) { var s = el('strong', '', e.dataset.mot); e.replaceWith(s); });
    cles.forEach(function (e) {
      if (e.classList.contains('trou')) { var s = el('strong', '', e.dataset.mot); e.replaceWith(s); e = s; }
      var k = el('span', 'cache'); e.replaceWith(k); k.appendChild(e);
    });
    if (cles.length) return cles.length > 1 ? 'Quels sont les mots cachés ?' : 'Quel est le mot caché ?';
    x.classList.add('tout-cache');
    return c.tag === 'Le piège où je tombe' ? 'Quel est ton piège, et comment tu l\'évites ?' : flou ? 'Comment ça continue ?' : 'Qu\'est-ce que tu sais là-dessus ?';
  }
  // Début de la phrase (cinq mots), ou formule jusqu'au signe =
  function amorce(html) {
    var r = inerte(html), p = r.querySelector('p,li,td') || r, m = p.querySelector('.mf'), out = '', mots = 0;
    (function suit(n) {
      for (var c = n.firstChild; c && mots < 5; c = c.nextSibling) {
        if (c.nodeType === 3) { c.nodeValue.split(/(\s+)/).forEach(function (w) { if (mots < 5) { out += L.echapper(w); if (/[A-Za-zÀ-ÿ]/.test(w)) mots++; } }); }
        else if (c.classList && c.classList.contains('mf')) { if (!out.trim() && c === m) return; out += c.outerHTML; }
        else suit(c);
      }
    })(p);
    if (mots >= 2 && texteDe(html).length > texteDe(out).length + 12) return '<p>' + out.trim() + ' …</p>';
    if (m) {
      var t = m.dataset.tex, n = 0;
      for (var i = 0; i < t.length; i++) { if (t[i] === '{') n++; else if (t[i] === '}') n--; else if (t[i] === '=' && !n && !/\\(begin|not)/.test(t)) return '<p class="centre"><span class="mf" data-tex="' + L.echapper(t.slice(0, i) + '= \\;?') + '"></span></p>'; }
    }
    return '';
  }
  function carte() {
    var c = T.cartes[T.i], h = carteTest(); h.dataset.col = c.col;
    $('testOu').textContent = (T.i + 1) + ' sur ' + T.cartes.length; $('testBarre').style.width = 100 * T.i / T.cartes.length + '%';
    h.appendChild(el('small', '', c.section || titreDe(T.f)));
    if (c.tag) h.appendChild(el('h2', '', c.tag));
    var x = el('div', 'texte corps'); x.innerHTML = c.html;
    var consigne = cacher(x, c), debut = x.classList.contains('tout-cache') && (!c.tag || VAGUE.test(c.tag)) ? amorce(c.html) : '';
    h.appendChild(el('p', 'consigne', debut || !x.classList.contains('tout-cache') || c.tag && !VAGUE.test(c.tag) ? consigne : 'Qu\'est-ce que tu avais écrit ici ?'));
    if (debut) { var d = el('div', 'texte corps amorce'); d.innerHTML = debut; h.appendChild(d); habiller(d); }
    h.appendChild(x); habiller(x);
    var b = el('div', 'test-boutons'), v = el('button', 'plein', 'Voir la réponse'); v.type = 'button';
    v.onclick = function () {
      h.classList.add('vu'); b.textContent = '';
      var n = el('button', 'non', 'À revoir'), o = el('button', 'oui', 'Je savais'); n.type = o.type = 'button';
      n.onclick = function () { T.ratees.push(c); suite(); }; o.onclick = function () { T.ok++; suite(); };
      b.appendChild(n); b.appendChild(o); o.focus({ preventScroll: true });
    };
    b.appendChild(v); $('testCorps').appendChild(b); v.focus({ preventScroll: true });
  }
  function suite() { if (++T.i < T.cartes.length) carte(); else bilan(); }
  function bilan() {
    var n = T.cartes.length, h = carteTest(); $('testBarre').style.width = '100%'; $('testOu').textContent = 'Terminé';
    if (T.tour === 1) {        // la première réponse compte ; la date de la fiche ne change pas
      T.f.test = { ok: T.ok, n: n, d: Date.now() };
      ecrire(toutes().map(function (x) { if (x.id === T.f.id) x.test = T.f.test; return x; }));
    }
    h.appendChild(el('h2', 'score', T.ok + ' sur ' + n));
    h.appendChild(el('p', '', !T.ratees.length ? 'Tu sais tout ! Refais le test dans quelques jours pour ne pas oublier.' : 'Relis ' + (T.ratees.length > 1 ? 'ces ' + T.ratees.length + ' encadrés' : 'cet encadré') + ' dans ta fiche, puis recommence avec ' + (T.ratees.length > 1 ? 'ceux-là' : 'celui-là') + '.'));
    if (T.ratees.length) { var u = el('ul'); T.ratees.forEach(function (c) { u.appendChild(el('li', '', [c.section, c.tag].filter(Boolean).join(' : ') || texteDe(c.html).slice(0, 50))); }); h.appendChild(u); }
    var b = el('div', 'test-boutons'), a = el('a', T.ratees.length ? 'second' : 'plein', 'Retour à ma fiche'); a.href = '#' + T.f.id; b.appendChild(a);
    if (T.ratees.length) { var r = el('button', 'plein', T.ratees.length > 1 ? 'Refaire les ' + T.ratees.length + ' à revoir' : 'Refaire celui à revoir'); r.type = 'button'; r.onclick = function () { T = { f: T.f, cartes: T.ratees, i: 0, ratees: [], tour: 2, ok: 0 }; carte(); }; b.appendChild(r); }
    $('testCorps').appendChild(b);
  }

  /* ═════ Impression ═════ */
  function preparerPapier(mode) {
    var papier = $('papier'), mesure = el('div', 'p-flux corps'), taille = TAILLES[F.taille || 'normal'][1];
    noter();
    papier.textContent = '';
    // mêmes dimensions et mêmes règles qu'à l'écran : on reprend le découpage de la feuille affichée
    var pages = decouper($('flux')), attentes = [], feuilles = [], titre = titreDe(F);
    pages.forEach(function (p, i) {
      var f = el('div', 'p-page'), flux = mesure.cloneNode(); flux.style.setProperty('--taille', taille);
      p.forEach(function (r) { r.l.forEach(function (e) { var d = dessinerBloc(trouver(e.dataset.id)); attentes.push(habiller(d)); flux.appendChild(d); }); });
      f.appendChild(flux); f.appendChild(pied(titre, i + 1, pages.length)); feuilles.push(f);
    });
    if (mode === 2) for (var i = 0; i < feuilles.length; i += 2) { var d = el('div', 'p-duo'); d.appendChild(feuilles[i]); if (feuilles[i + 1]) d.appendChild(feuilles[i + 1]); papier.appendChild(d); }
    else feuilles.forEach(function (f) { papier.appendChild(f); });
    var st = $('formatPapier') || document.head.appendChild(Object.assign(el('style'), { id: 'formatPapier' }));
    st.textContent = '@page{margin:0;size:A4 ' + (mode === 2 ? 'landscape' : 'portrait') + '}';
    miseEnPage();
    return Promise.all(attentes);
  }
  var papierPret = false;
  function imprimer(mode) {
    preparerPapier(mode).then(function () { return document.fonts.ready; }).then(function () { papierPret = true; window.print(); });
  }
  addEventListener('beforeprint', function () { if (F && !papierPret) preparerPapier(1); });      // Ctrl + P
  addEventListener('afterprint', function () { papierPret = false; });

  /* ═════ Menus et messages ═════ */
  var menuOuvert = null;
  function ouvrirMenu(m, bouton) {
    var meme = menuOuvert && menuOuvert.m === m; fermerMenu(); if (meme) return;
    ($('zoom').open ? $('zoom') : document.body).appendChild(m);
    m.hidden = false; bouton.setAttribute('aria-expanded', 'true'); menuOuvert = { m: m, b: bouton };
    var r = bouton.getBoundingClientRect(), h = m.offsetHeight, l = m.offsetWidth;
    m.style.left = Math.max(8, Math.min(r.left, innerWidth - l - 8)) + 'px';
    m.style.top = (r.bottom + h + 12 < innerHeight ? r.bottom + 6 : Math.max(8, r.top - h - 6)) + 'px';
  }
  function fermerMenu() { if (!menuOuvert) return; menuOuvert.m.hidden = true; menuOuvert.b.setAttribute('aria-expanded', 'false'); menuOuvert = null; }
  var finMessage = 0, messageAnnuler = false;
  function message(t, bouton, action) {
    var m = $('message'); clearTimeout(finMessage); messageAnnuler = action === annuler; m.textContent = t; m.hidden = false;
    if (bouton) { var b = el('button', '', bouton); b.type = 'button'; b.onclick = function () { m.hidden = true; action(); }; m.appendChild(b); }
    finMessage = setTimeout(function () { m.hidden = true; }, bouton ? 6000 : 3500);
  }
  function entree(menu, contenu, action, classeRetenir) {
    var b = el('button'); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.innerHTML = contenu;
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); });
    b.addEventListener('click', function () { fermerMenu(); action(); });
    $(menu).appendChild(b); return b;
  }

  /* ═════ Accueil ═════ */
  var choix = { niv: null, url: null, nom: '', chap: '' };
  function nomNiveau(n) { return n === '1erestc' ? '1ère' : n === '1erespe' ? '1ère spé' : n.replace('eme', 'ème'); }
  function leconsDe(niv) {
    var out = [];
    ((window.niveaux[niv] || {}).chaps || []).forEach(function (chap) {
      ((window.dataChapitres[niv + ':' + chap] || {}).lecon || []).forEach(function (l) {
        if (/^[\w-]+\.html$/.test(l.url)) out.push({ chap: chap, nom: l.n, url: l.url });
      });
    });
    return out;
  }
  function chapitreDe(url) {
    for (var niv in window.niveaux) { var l = leconsDe(niv).find(function (x) { return x.url === url; }); if (l) return { niv: niv, chap: l.chap, nom: l.nom }; }
    return null;
  }
  function accueil() {
    if (F) { noter(); enregistrer(); }
    F = null; actif = null; document.body.classList.remove('a-fiche');
    $('editeur').hidden = true; $('tester').hidden = true; $('accueil').hidden = false; document.title = 'Mes fiches de révision | Mathenlarge';
    var liste = toutes(), ul = $('listeFiches'); ul.textContent = ''; $('aucuneFiche').hidden = !!liste.length;
    if (window.MelReviser) MelReviser.maj();
    liste.sort(function (a, b) { return b.maj - a.maj; }).forEach(function (f) {
      var li = el('li'), a = el('a'); a.href = '#' + f.id;
      a.appendChild(el('strong', '', f.titre || 'Fiche sans titre'));
      a.appendChild(el('small', '', (f.niv ? nomNiveau(f.niv) + ' · ' : '') + 'modifiée le ' + new Date(f.maj).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) + (f.test && f.test.n > 0 ? ' · test : ' + (+f.test.ok) + ' sur ' + (+f.test.n) : '')));
      var q = el('a', 'tester-lien', 'Me tester'); q.href = '#test-' + f.id; q.setAttribute('aria-label', 'Me tester sur la fiche ' + f.titre);
      var c = el('button', '', 'Copier'), s = el('button', '', 'Supprimer'); c.type = s.type = 'button';
      c.setAttribute('aria-label', 'Copier la fiche ' + f.titre); s.setAttribute('aria-label', 'Supprimer la fiche ' + f.titre);
      c.onclick = function () { var n = JSON.parse(JSON.stringify(f)); n.id = ident(); n.maj = Date.now(); delete n.test; var t = n.blocs.find(function (b) { return b.t === 'titre'; }); if (t && t.html) t.html = t.html.replace(/<\/p>\s*$/, ' (copie)</p>'); n.titre = titreDe(n); if (!ecrire([n].concat(toutes()))) message('La mémoire du navigateur est pleine.'); accueil(); };
      s.onclick = function () {
        ecrire(toutes().filter(function (x) { return x.id !== f.id; })); accueil();
        message('Fiche supprimée.', 'Annuler', function () { ecrire([f].concat(toutes())); accueil(); });
      };
      li.appendChild(a); li.appendChild(q); li.appendChild(c); li.appendChild(s); ul.appendChild(li);
    });
  }
  function choisirNiveau(niv) {
    choix = { niv: niv, url: null }; try { localStorage.setItem('mel-fiches-niveau', niv); } catch (e) {}
    presser($('choixNiveau'), niv); $('etapeLecon').hidden = false; $('etapeDepart').hidden = true;
    var h = $('choixLecon'); h.textContent = ''; h.scrollTop = 0;
    leconsDe(niv).forEach(function (l) {
      var b = el('button'); b.type = 'button'; b.dataset.v = l.url; b.appendChild(el('strong', '', l.chap)); b.appendChild(el('span', '', l.nom)); b.setAttribute('aria-pressed', 'false');
      b.onclick = function () { choisirLecon(l); }; h.appendChild(b);
    });
  }
  function choisirLecon(l) {
    choix.url = l.url; choix.chap = l.chap; presser($('choixLecon'), l.url);
    $('leconChoisie').textContent = l.nom; $('etapeDepart').hidden = false;
    $('etapeDepart').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function presser(h, v) { h.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v); }); }

  // « 2) Règle de calcul » → « Règle de calcul » ; « 1) Définition » → rien (l'encadré le dit déjà)
  function sousTitre(s) {
    s = (s || '').replace(/^\s*(?:\d+(?:\.\d+)*|[IVX]+|[A-Za-z])\s*[.)–—-]+\s*/, '').trim();
    return /^(définitions?|propriétés?|méthodes?|règles?|remarques?|exemples?|vocabulaire|formules?)$/i.test(s) ? '' : s;
  }

  function nouvelle(depart) {
    var f = { id: ident(), niv: choix.url ? choix.niv : null, lecon: choix.url || '', taille: 'normal', guide: depart === 'guide' ? 0 : null, blocs: [], cree: Date.now(), maj: Date.now() };
    f.blocs.push(bloc('titre', { html: choix.url ? '<p>' + L.echapper(choix.chap) + '</p>' : '' }));
    var suite = depart !== 'trous' ? Promise.resolve([]) : L.lire(f.lecon).catch(function () { return []; });
    suite.then(function (liste) {
      if (depart === 'trous') {
        var section = '', gardes = liste.map(function (e, i) { return { e: e, i: i }; }).filter(function (x) { return /definition|propriete|methode/.test(x.e.sorte); });
        gardes.forEach(function (x) {
          var s = sousTitre(x.e.section);
          if (s && s !== section) { section = s; f.blocs.push(bloc('sous', { html: '<p>' + L.echapper(s) + '</p>' })); }
          var c = depuisEncadre(x.i, liste, f.lecon); c.html = L.trouer(c.html, c.tag); f.blocs.push(c);
        });
        f.blocs.push(creerCase('mots')); f.blocs.push(creerCase('exemple', { w: 1 })); f.blocs.push(creerCase('piege', { w: 1, n: 4 }));
        if (!gardes.length) message('Cette leçon n\'a pas d\'encadrés à reprendre : à toi d\'écrire l\'essentiel.');
      } else if (depart === 'vierge') f.blocs.push(bloc('texte'));
      ecrire([f].concat(toutes())); location.hash = f.id;
    });
  }

  // Fiche relue de la mémoire : on ne garde que ce que l'éditeur sait écrire
  function assainir(f) {
    if (!TAILLES[f.taille]) f.taille = 'normal';
    f.blocs = (f.blocs || []).filter(function (b) {
      if (!b || !/^\w+$/.test(b.id) || AIDES[b.t] == null) return false;
      if (b.t === 'dessin') { b.d = MelDessin.valider(b.d); if (ZOOMS.indexOf(b.z) < 0) b.z = 1; return b.d && b.d.p.length; }
      return true;
    });
    f.blocs.forEach(function (b) { b.html = b.html ? L.nettoyer(inerte(b.html), { saisie: true }) : ''; });
    return f;
  }

  function ouvrir(f) {
    F = assainir(f); actif = null; zoneTexte = null;
    document.body.classList.add('a-fiche'); $('accueil').hidden = true; $('tester').hidden = true; $('btnTester').href = '#test-' + F.id; $('editeur').hidden = false; $('panneau').classList.remove('ouvert');
    document.title = titreDe(F) + ' | Mes fiches'; $('etat').textContent = '';
    var sel = $('selLecon'), ou = F.lecon && chapitreDe(F.lecon), niv = F.niv || ou && ou.niv; sel.textContent = '';
    sel.appendChild(new Option('Choisir une leçon', ''));
    Object.keys(window.niveaux).sort(function (a, b) { return (b === niv) - (a === niv); }).forEach(function (n) {
      var g = document.createElement('optgroup'); g.label = nomNiveau(n);
      leconsDe(n).forEach(function (l) { g.appendChild(new Option(l.nom, l.url)); }); if (g.children.length) sel.appendChild(g);
    });
    rendre();
    F.blocs.slice().forEach(function (b) { if (b.t === 'cadre') couperSiTropGrand(b); });
    repartirHistorique(); dessinerGuide(); $('bureau').scrollTop = 0; $('panneau').scrollTop = 0;
    chargerLecon(F.lecon).then(function () { if (F === f && F.guide != null) etape(F.guide); });
  }
  function router() {
    if (!location.hash || location.hash[1] === '/') { if (F) { noter(); enregistrer(); } location.reload(); return; }   // retour à « Ma fiche » (reviser/ma-fiche.js)
    fermerMenu(); fermerZoom(); if ($('dlgTrou').open) $('dlgTrou').close();
    var id = location.hash.slice(1), test = /^test-/.test(id); if (test) id = id.slice(5);
    if (test) { if (F) { noter(); enregistrer(); F = null; actif = null; } var g = toutes().find(function (x) { return x.id === id; }); if (g) return commencerTest(assainir(g)); }
    var f = id && toutes().find(function (x) { return x.id === id; });
    if (F && F.id === id) return;
    if (F) { noter(); enregistrer(); }
    if (f && !test) ouvrir(f); else accueil();
  }

  /* ═════ Branchements ═════ */
  function demarrer() {
    try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) {}
    Object.keys(window.niveaux).forEach(function (n) {
      if (!leconsDe(n).length) return;
      var b = el('button', '', nomNiveau(n)); b.type = 'button'; b.dataset.v = n; b.setAttribute('aria-pressed', 'false'); b.onclick = function () { choisirNiveau(n); }; $('choixNiveau').appendChild(b);
    });
    var garde = null; try { garde = localStorage.getItem('mel-fiches-niveau'); } catch (e) {}
    if (garde && window.niveaux[garde]) choisirNiveau(garde);
    // editeur-fiches.html?lecon=4eme_ch6_lecon1.html : leçon déjà choisie
    var voulue = new URLSearchParams(location.search).get('lecon'), ou = voulue && chapitreDe(voulue);
    if (ou) { choisirNiveau(ou.niv); choisirLecon({ url: voulue, chap: ou.chap, nom: ou.nom }); }
    document.querySelectorAll('[data-depart]').forEach(function (b) { b.onclick = function () { nouvelle(b.dataset.depart); }; });
    $('sansLecon').onclick = function () { choix.url = null; nouvelle('vierge'); };

    document.querySelectorAll('.outils button,.zoom-outils button').forEach(function (b) { b.addEventListener('pointerdown', function (e) { e.preventDefault(); }); });   // le texte reste sélectionné
    document.querySelectorAll('[data-ajout]').forEach(function (b) {
      b.onclick = function () { var t = b.dataset.ajout; if (t === 'sous' && !F.blocs.some(function (x) { return x.t === 'titre'; })) ajouter(bloc('titre'), 0, true); else ajouter(bloc(t), null, true); };
    });
    document.querySelectorAll('[data-menu]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); b.onclick = function () { ouvrirMenu($(b.dataset.menu), b); }; });
    document.querySelectorAll('[data-cmd]').forEach(function (b) { b.onclick = function () { mettreEnForme(b.dataset.cmd); }; });
    Object.keys(CASES).forEach(function (k) { entree('menuCases', CASES[k].tag || 'Autre case', function () { ajouter(creerCase(k)); }); });
    Object.keys(L.COULEURS).forEach(function (k) { entree('menuCouleur', '<i style="background:' + L.COULEURS[k] + '"></i>', function () { mettreEnForme('foreColor', L.COULEURS[k]); }).setAttribute('aria-label', k === 'encre' ? 'noir' : k); });
    Object.keys(L.SURLIGNEURS).forEach(function (k) { entree('menuSurligneur', '<i style="background:' + L.SURLIGNEURS[k] + '"></i>', function () { mettreEnForme('hiliteColor', L.SURLIGNEURS[k]); }).setAttribute('aria-label', k); });
    entree('menuSurligneur', '<i>×</i>', function () { mettreEnForme('hiliteColor', 'transparent'); }).setAttribute('aria-label', 'Enlever le surligneur');
    Object.keys(TAILLES).forEach(function (k) { entree('menuTaille', TAILLES[k][0], function () { F.taille = k; rendre(); noter(); }); });

    $('btnDessin').onclick = function () { MelDessin.ouvrir(null, function (d) { ajouter(bloc('dessin', { d: d })); }); };
    brancherTrous();
    $('btnFormule').onclick = function () {
      var z = zone(); if (!z) return message('Touche d\'abord l\'endroit où tu veux la formule.');
      ouvrirFormule(z, blocZoom || trouver(z.closest('.bloc').dataset.id), null);
    };
    TOUCHES.forEach(function (t, i) {
      var b = el('button', i < 8 ? 'modele' : ''); b.type = 'button'; b.innerHTML = '<span>' + t[0] + '</span>'; b.setAttribute('aria-label', t[2] || t[0]); if (t[2]) b.title = t[2];
      if (t[2] === 'Effacer') b.classList.add('large');
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); });
      b.onclick = function () { if (!champ) return; var c = t[1] || t[0]; if (c[0] === '!') champ.executeCommand(c.slice(1)); else champ.insert(c, { selectionMode: 'placeholder', focus: true }); champ.focus(); };
      $('touches').appendChild(b);
    });
    $('formuleOk').onclick = validerFormule;
    $('formuleAnnuler').onclick = function () { $('dlgFormule').close(); };
    $('formuleSuppr').onclick = function () { $('dlgFormule').close(); retirerFormule(formuleEn); };

    $('btnAnnuler').onclick = annuler; $('btnRetablir').onclick = retablir;
    $('btnImprimer').onclick = function () { ouvrirMenu($('menuImprimer'), this); };
    document.querySelectorAll('[data-imprimer]').forEach(function (b) { b.onclick = function () { fermerMenu(); imprimer(+b.dataset.imprimer); }; });
    $('selLecon').onchange = function () { chargerLecon(this.value); aEnregistrer(); };
    $('btnLecon').onclick = function () { $('panneau').classList.add('ouvert'); };
    $('fermerPanneau').onclick = function () { $('panneau').classList.remove('ouvert'); };
    $('zoomOk').onclick = fermerZoom; $('zoom').addEventListener('close', apresZoom);

    $('flux').addEventListener('click', function (e) {
      var s = e.target.closest('.bloc'), t = e.target.closest('.trou'); if (!s) return;
      if (t && etroit.matches) return completer(s.dataset.id, Array.prototype.indexOf.call(s.querySelectorAll('.trou'), t));
      if (etroit.matches) ouvrirZoom(trouver(s.dataset.id)); else choisir(s.dataset.id);
    });
    $('flux').addEventListener('keydown', function (e) { if (etroit.matches && (e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('bloc')) { e.preventDefault(); ouvrirZoom(trouver(e.target.dataset.id)); } });
    // Clic dans le blanc de la feuille : on écrit à la suite
    $('fonds').addEventListener('click', function () {
      var d = F.blocs[F.blocs.length - 1];
      if (d && d.t === 'texte' && !d.html.includes('class="trou"')) { if (etroit.matches) ouvrirZoom(d); else placerCurseur(elementDe(d.id).querySelector('.texte'), true); }
      else ajouter(bloc('texte'), F.blocs.length, true);
    });
    $('bureau').addEventListener('pointerdown', function (e) { if (e.target === this || e.target === $('bureauInt')) choisir(null); });

    document.addEventListener('selectionchange', etatBoutons);
    document.addEventListener('pointerdown', function (e) { if (menuOuvert && !menuOuvert.m.contains(e.target) && !menuOuvert.b.contains(e.target)) fermerMenu(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') fermerMenu();
      if (!F || !(e.ctrlKey || e.metaKey) || $('dlgFormule').open || $('zoom').open || document.querySelector('dialog[open]')) return;
      var k = e.key.toLowerCase();
      if (k === 'z') { e.preventDefault(); e.shiftKey ? retablir() : annuler(); }
      else if (k === 'y') { e.preventDefault(); retablir(); }
      else if (k === 's') { e.preventDefault(); noter(); enregistrer(); }
    });
    $('flux').addEventListener('beforeinput', function (e) { if (/^history/.test(e.inputType)) { e.preventDefault(); e.inputType === 'historyUndo' ? annuler() : retablir(); } });
    addEventListener('resize', function () { fermerMenu(); demanderMiseEnPage(); });
    etroit.addEventListener('change', function () { fermerZoom(); if (F) rendre(); });
    if (document.fonts) document.fonts.addEventListener('loadingdone', demanderMiseEnPage);
    addEventListener('pagehide', function () { if (F) { noter(); enregistrer(); } });
    document.addEventListener('visibilitychange', function () { if (document.hidden && F) { noter(); enregistrer(); } });
    $('versFiches').onclick = function (e) { e.preventDefault(); location.hash = 'editeur'; };
    addEventListener('hashchange', router);
    router();
    if (ou && !F) $('etapeDepart').scrollIntoView({ block: 'center' });      // on arrive d'une leçon : il ne reste qu'à choisir le départ
  }
  demarrer();
})();
