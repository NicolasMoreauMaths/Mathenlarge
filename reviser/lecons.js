/* ═══════════════════════════════════════════════════════════════
   reviser/lecons.js — Mathenlarge
   Prépare une leçon pour « Mes fiches » : l'essentiel, dans un ordre utile.
   Les encadrés viennent de la leçon elle-même (fiches-lecon.js) : si la leçon
   change, la fiche suit. Seules exceptions : les leçons de BLOCS, dont la mise
   en page n'a pas d'encadrés lisibles ; leur essentiel est recopié ici.

   MelFiche.chapitres(niveau)  → [{ nom, lecons:[{n,url}] }]
   MelFiche.trouver(url)       → { niv, chap, n, url } ou null
   MelFiche.lire(url)          → Promise<{ blocs:[{sorte,titre,html,…}], exemple }>
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var L = window.MelLecon;

  // Activités de découverte et pages de conseils : il n'y a pas de cours à mettre en fiche
  var SANS = ['6eme_ch2_lecon1.html', '6eme_ch5_lecon1.html', '6eme_ch8_lecon1.html', '6eme_ch15_lecon0.html', '4eme_ch3_lecon0.html',
    '3eme_ch26_lecon1.html', '3eme_ch20_lecon1.html', '3eme_ch20_lecon2.html', '1ere_ch2_lecon1.html', '1ere_ch5_lecon1.html',
    '2nde_ch13_lecon2.html', '1erespe_travailler_seul.html'];

  function f(tex) { return '<span class="mf" data-tex="' + L.echapper(tex) + '"></span>'; }
  function c(tex) { return '<p class="centre">' + f(tex) + '</p>'; }
  function R(x) { return '\\textcolor{#c0322b}{' + x + '}'; }     // grand triangle
  function V(x) { return '\\textcolor{#1b7a40}{' + x + '}'; }     // petit triangle
  function B(x) { return '\\textcolor{#1a5f9e}{' + x + '}'; }
  function b(sorte, titre, html) { return { sorte: sorte, titre: titre, html: html }; }
  function thales(p) { return p.map(function (x) { return '\\dfrac{' + R(x[0]) + '}{' + V(x[1]) + '}'; }).join(' = '); }

  var BLOCS = {
    '4eme_ch8_lecon1.html': function () { return [
      b('propriete', 'Théorème de Thalès', '<p>Dans un triangle ABC, M est un point de la droite (AB) et N est un point de la droite (AC). Si les droites (MN) et (BC) sont <strong>parallèles</strong>, alors :</p>' + c(thales([['AB', 'AM'], ['AC', 'AN'], ['BC', 'MN']]))),
      b('definition', 'Les deux configurations', '<p>Quand le petit triangle est à l\'intérieur du grand, les triangles sont <strong>emboîtés</strong>.</p><p>Quand les deux triangles sont de part et d\'autre du sommet commun, c\'est le <strong>papillon</strong>.</p>'),
      b('methode', 'Calculer une longueur avec Thalès', '<ol><li>Colorier le grand triangle en <strong>rouge</strong> et le petit triangle en <strong>vert</strong>.</li><li>On a : les points <strong>alignés</strong> et les droites parallèles.</li><li>Or : d\'après le théorème de Thalès, on écrit la proportion, grand triangle en <strong>haut</strong>, petit triangle en bas.</li><li>On remplace par les longueurs connues, puis <strong>produit en croix</strong>.</li><li>Donc : on conclut par une phrase, avec l\'unité.</li></ol>'),
      b('piege', 'Le piège', '<p>Les trois rapports se lisent dans le <strong>même sens</strong> : toujours grand triangle en haut, petit triangle en bas.</p>')
    ]; },
    '4eme_ch10_lecon1.html': function () { return [
      b('propriete', 'Un + devant la parenthèse', '<p>S\'il y a un + devant la parenthèse, on enlève les parenthèses <strong>sans rien changer</strong>.</p>' + c('a ' + V('+') + ' (b - c) = a + b - c')),
      b('propriete', 'Un − devant la parenthèse', '<p>S\'il y a un − devant la parenthèse, on enlève les parenthèses et on <strong>change les signes</strong> de tout ce qu\'il y a à l\'intérieur.</p>' + c('a ' + R('-') + ' (b - c) = a ' + R('-') + ' b ' + R('+') + ' c')),
      b('definition', 'Produire une expression littérale', '<p>C\'est <strong>traduire</strong> une situation par un calcul qui contient une <strong>lettre</strong>. Cette lettre désigne un nombre qui peut <strong>varier</strong>.</p>'),
      b('methode', 'Produire une expression', '<ol><li>On repère ce qui <strong>varie</strong> : c\'est ce que désigne la lettre.</li><li>On repère ce qui ne change pas (prix de départ, prix d\'une séance…).</li><li>On fait le calcul avec un <strong>nombre</strong> pour comprendre la situation.</li><li>On écrit le même calcul avec la lettre, puis on <strong>simplifie</strong>.</li></ol>'),
      b('piege', 'Le piège', '<p>Avec un − devant la parenthèse, on change le signe de <strong>tous</strong> les termes, pas seulement du premier.</p>')
    ]; },
    '4eme_ch11_lecon1.html': function () { return [
      b('propriete', 'Contraposée du théorème de Pythagore', '<p>Si le carré de la longueur du <strong>plus long côté</strong> n\'est pas égal à la <strong>somme des carrés</strong> des longueurs des deux autres côtés, alors ce triangle n\'est pas <strong>rectangle</strong>.</p>' + c('\\text{Si } ' + B('BC^2') + ' \\neq ' + V('AB^2 + AC^2') + '\\text{, ABC n\'est pas rectangle.}')),
      b('propriete', 'Réciproque du théorème de Pythagore', '<p>Si le carré de la longueur du plus long côté est <strong>égal</strong> à la <strong>somme des carrés</strong> des longueurs des deux autres côtés, alors ce triangle est <strong>rectangle</strong>.</p>' + c('\\text{Si } ' + B('BC^2') + ' = ' + V('AB^2 + AC^2') + '\\text{, ABC est rectangle en A.}')),
      b('methode', 'Un triangle est-il rectangle ?', '<ol><li>On a : on repère le <strong>plus long côté</strong>.</li><li><strong>Gauche</strong> : on calcule le carré du plus long côté.</li><li><strong>Droite</strong> : on calcule la somme des carrés des deux autres.</li><li>Or : on compare. C\'est égal, ou différent.</li><li>Donc : d\'après la <strong>réciproque</strong> (égal) ou la <strong>contraposée</strong> (différent), on conclut.</li></ol>'),
      b('piege', 'Le piège', '<p>On calcule Gauche et Droite <strong>séparément</strong>. On n\'écrit pas l\'égalité avant de l\'avoir vérifiée.</p>')
    ]; },
    '3eme_ch27_lecon1.html': function () { return [
      b('methode', 'Calculer une image', '<p>Pour calculer l\'image d\'un nombre par une fonction, on <strong>remplace</strong> ' + f(B('x')) + ' par ce nombre dans l\'expression de la fonction. Si le nombre est négatif, on met des <strong>parenthèses</strong>.</p>'),
      b('methode', 'Calculer un antécédent', '<p>Pour trouver le ou les antécédents d\'un nombre ' + f('b') + ' par une fonction ' + f('f') + ', on résout une <strong>équation</strong> :</p>' + c('f(' + B('x') + ') = b')),
      b('definition', 'Fonction carré', '<p>La <strong>fonction carré</strong> est la fonction qui, à un nombre, associe son carré :</p>' + c('x \\mapsto x^2')),
      b('propriete', 'Antécédents d\'un nombre a par la fonction carré', '<ul><li>Si ' + f('a > 0') + ', il y a <strong>deux antécédents</strong> : ' + f('\\sqrt{a}') + ' et ' + f('-\\sqrt{a}') + '.</li><li>Si ' + f('a = 0') + ', il y a un <strong>seul</strong> antécédent : 0.</li><li>Si ' + f('a < 0') + ', il n\'y a <strong>aucun</strong> antécédent.</li></ul>'),
      b('piege', 'Le piège', '<p>Un carré n\'est jamais <strong>négatif</strong> : ' + f('(-7)^2 = 49') + ', et pas ' + f('-49') + '.</p>')
    ]; },
    '3eme_ch5_lecon1.html': function () { return [
      b('methode', 'Théorème de Pythagore : calculer une longueur', '<ol><li>On a : le triangle est <strong>rectangle</strong>, et je nomme l\'<strong>hypoténuse</strong>.</li><li>Or : d\'après le théorème de Pythagore, ' + f('EG^2 = EF^2 + FG^2') + ' (rectangle en F).</li><li>Donc : je calcule, puis je prends la <strong>racine carrée</strong>.</li></ol>'),
      b('methode', 'Contraposée de Pythagore : pas rectangle', '<ol><li><strong>Gauche</strong> : le carré du plus long côté.</li><li><strong>Droite</strong> : la somme des carrés des deux autres côtés.</li><li>Gauche et Droite sont <strong>différents</strong>, donc le triangle n\'est pas rectangle.</li></ol>'),
      b('methode', 'Théorème de Thalès : calculer une longueur', '<p>On a : les points <strong>alignés</strong> et les droites <strong>parallèles</strong>. Grand triangle en rouge, petit triangle en vert. Or, d\'après le théorème de Thalès :</p>' + c(thales([['AB', 'BE'], ['DB', 'BC'], ['AD', 'CE']]))),
      b('methode', 'Réciproque de Thalès : droites parallèles', '<ol><li>Je calcule <strong>séparément</strong> les rapports : Gauche, puis Milieu.</li><li>Ils sont <strong>égaux</strong>, et les points sont alignés dans le <strong>même ordre</strong>.</li><li>Donc, d\'après la <strong>réciproque</strong> du théorème de Thalès, les droites sont parallèles.</li></ol>'),
      b('piege', 'Quel théorème choisir ?', '<p>Une longueur à calculer : le <strong>théorème</strong>. Prouver que c\'est rectangle ou parallèle : la <strong>réciproque</strong>. Prouver que ce n\'est pas rectangle : la <strong>contraposée</strong>.</p>')
    ]; },
    '3eme_ch10_lecon1.html': function () { return [
      b('definition', 'Les trois côtés d\'un triangle rectangle', '<ul><li>Face à l\'angle droit : l\'<strong>hypoténuse</strong>.</li><li>Face à l\'angle choisi : le côté <strong>opposé</strong>.</li><li>À côté de l\'angle choisi, sans être l\'hypoténuse : le côté <strong>adjacent</strong>.</li></ul>'),
      b('propriete', 'Cosinus (CAH)', '<p>Dans un triangle rectangle, pour un angle ' + f('a') + ' :</p>' + c('\\cos(a) = \\dfrac{\\text{adjacent}}{\\text{hypoténuse}}')),
      b('propriete', 'Sinus (SOH)', '<p>Dans un triangle rectangle, pour un angle ' + f('a') + ' :</p>' + c('\\sin(a) = \\dfrac{\\text{opposé}}{\\text{hypoténuse}}')),
      b('propriete', 'Tangente (TOA)', '<p>Dans un triangle rectangle, pour un angle ' + f('a') + ' :</p>' + c('\\tan(a) = \\dfrac{\\text{opposé}}{\\text{adjacent}}')),
      b('methode', 'Longueur ou angle ?', '<p>Je cherche une <strong>longueur</strong> : cos, sin ou tan, puis produit en croix.</p><p>Je cherche un <strong>angle</strong> : ' + f('\\arccos') + ', ' + f('\\arcsin') + ' ou ' + f('\\arctan') + ' (touche <strong>2nde</strong> de la calculatrice).</p>'),
      b('piege', 'Pour se vérifier', '<p>Le cosinus et le sinus d\'un angle aigu sont toujours compris entre <strong>0 et 1</strong>. Sinon, la fraction est à l\'envers.</p>')
    ]; },
    '2nde_ch13_lecon1.html': function () { return [
      b('definition', 'Le vocabulaire', '<ul><li>Le groupe étudié en entier : la <strong>population</strong>.</li><li>Ce qu\'on mesure sur chaque personne : le <strong>caractère</strong>.</li><li>Le nombre de personnes qui ont la même valeur : l\'<strong>effectif</strong>.</li><li>La part (en %) d\'une valeur dans l\'ensemble : la <strong>fréquence</strong>.</li></ul>'),
      b('methode', 'Moyenne et médiane', '<ul><li>Moyenne : on <strong>additionne</strong> toutes les valeurs, puis on divise par leur <strong>nombre</strong>.</li><li>Médiane : on <strong>trie</strong> la série. Nombre impair de valeurs : celle du milieu. Nombre pair : la moyenne des <strong>deux du milieu</strong>.</li></ul>'),
      b('methode', 'Quartiles', '<ol><li>On <strong>trie</strong> la série.</li><li>' + f('Q_1') + ' : on divise le nombre de valeurs par <strong>4</strong>. Si ce n\'est pas entier, on arrondit au-dessus. On lit la valeur à ce rang.</li><li>' + f('Q_3') + ' : pareil avec ' + f('3 \\times \\dfrac{n}{4}') + '.</li></ol>'),
      b('propriete', 'Étendue', '<p>L\'étendue mesure la dispersion, mais une seule valeur extrême suffit à la gonfler.</p>' + c('\\text{Étendue} = \\text{maximum} - \\text{minimum}')),
      b('propriete', 'Écart interquartile', '<p>Il ne regarde que les <strong>50 % centraux</strong> : il résiste aux valeurs extrêmes.</p>' + c('\\text{Écart interquartile} = Q_3 - Q_1')),
      b('definition', 'Écart-type', '<p>Il mesure à quel point les valeurs sont éparpillées autour de la <strong>moyenne</strong>. Petit écart-type : série <strong>homogène</strong>. Grand : série hétérogène.</p>'),
      b('piege', 'Le piège', '<p>Ne jamais chercher la médiane ou les quartiles sans avoir <strong>trié</strong> la série.</p>')
    ]; }
  };

  /* ---------- Liste des leçons ---------- */
  function estFichable(url) { return /^[\w-]+\.html$/.test(url) && SANS.indexOf(url) < 0; }
  function chapitres(niv) {
    var n = window.niveaux[niv]; if (!n) return [];
    return n.chaps.map(function (x) { return typeof x === 'string' ? x : x.nom || x.n; }).map(function (nom) {
      var d = window.dataChapitres[niv + ':' + nom] || {};
      return { nom: nom, lecons: (d.lecon || []).filter(function (l) { return estFichable(l.url); }) };
    }).filter(function (x) { return x.lecons.length; });
  }
  function trouver(url) {
    for (var cle in window.dataChapitres) {
      var l = (window.dataChapitres[cle].lecon || []).filter(function (x) { return x.url === url; })[0];
      if (l) { var i = cle.indexOf(':'); return { niv: cle.slice(0, i), chap: cle.slice(i + 1), n: l.n, url: url }; }
    }
    return null;
  }

  /* ---------- Mise au propre d'un encadré ---------- */
  var EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu;
  function corps(html) { return new DOMParser().parseFromString('<body>' + html, 'text/html').body; }
  function texte(h) { return corps(h).textContent.replace(/\s+/g, ' ').trim(); }
  function propre(html) {
    var r = corps(html), d = r.ownerDocument;
    var w = d.createTreeWalker(r, 4), n;
    while ((n = w.nextNode())) n.nodeValue = n.nodeValue.replace(EMOJI, '');
    // « 1 », « Titre », « texte… » dans des paragraphes séparés : c'est une liste d'étapes
    var liste = null, li = null;
    Array.prototype.slice.call(r.children).forEach(function (p) {
      var t = p.textContent.trim(), m = p.tagName === 'P' && !p.querySelector('.mf,img') && t.match(/^(?:étape\s*)?(\d)[.)]?$/i);
      if (p.tagName === 'P' && !p.querySelector('.mf,img,.trou') && /^[→↓|•\s]*$/.test(t)) { p.remove(); return; }
      if (m && (li || m[1] === '1')) {
        if (!liste || m[1] === '1') { liste = d.createElement('ol'); r.insertBefore(liste, p); }
        li = d.createElement('li'); liste.appendChild(li); p.remove(); return;
      }
      if (li && p.tagName === 'P') {
        if (li.firstChild) li.appendChild(d.createTextNode(li.dataset.t ? ' ' : ' : '));
        else if (t.length > 45 || /[.:]$/.test(t)) li.dataset.t = 1;
        else li.dataset.court = 1;
        while (p.firstChild) li.appendChild(p.firstChild);
        if (li.dataset.court) { delete li.dataset.court; } else li.dataset.t = 1;
        p.remove();
      } else { li = null; liste = null; }
    });
    r.querySelectorAll('li').forEach(function (x) { x.removeAttribute('data-t'); x.removeAttribute('data-court'); });
    return r.innerHTML;
  }

  var INUTILE = /^(pour (commencer|démarrer|info)|pourquoi|introduction|approche|activité|situation|exemples?\b|application|le savais|histoire|anecdote|un peu|rappels?$|remarques?$|objectif|dans ce chapitre|au programme|notation|vocabulaire de l|lien|culture|calculatrice|convention . calc)/i;
  var RECAP = /synth|récap|ce qu.il faut retenir|bilan|l.essentiel|en résumé/i;
  function titrePropre(t) {
    var avaitFormule = /\$[^$]+\$|\\\(/.test(t);
    t = t.replace(EMOJI, '').replace(/\$[^$]*\$/g, '').replace(/\\\([\s\S]*?\\\)/g, '').replace(/^\s*\d+\s*[.)]\s*/, '').replace(/\s+/g, ' ').trim();
    var m = t.match(/^(définitions?|propriétés?|théorèmes?|méthodes?|règles?|formules?|vocabulaire|convention|attention|remarques?|autre méthode|notation|piège)\s*(?:[—–:\-]|\bn°\s*\d+\s*[—–:\-]?)\s*(.+)$/i);
    var court = m ? m[2] : t;
    if (avaitFormule && (court.length < 16 || /\s(ou|et|de|par|que|sur|=)$/i.test(court))) return { genre: m ? m[1] : 'Propriété', sujet: '' };      // la formule du titre est partie : il ne veut plus rien dire
    return { genre: m ? m[1] : t, sujet: m ? court.charAt(0).toUpperCase() + court.slice(1) : (/^(définitions?|propriétés?|théorème|méthodes?|règles?|formules?|remarques?|attention|à retenir|vocabulaire|convention|piège|important|rappel|bon à savoir)\s*(\(?\d+\)?)?\s*!?$/i.test(t) ? '' : t) };
  }

  // Le mot que la phrase définit : « on l'appelle l'hypoténuse », « La médiatrice d'un segment est… »
  function defini(html, titre) {
    var r = corps(html), g = Array.prototype.slice.call(r.querySelectorAll('strong')).filter(function (s) {
      var t = s.textContent.trim(); return !s.querySelector('.mf') && t.length > 3 && t.length < 40 && t.split(' ').length < 6 && !/[=:?]/.test(t);
    }), ok = null;
    if (r.querySelectorAll('li').length > 2) return null;                       // plusieurs mots à la fois : on complète plutôt
    var dit = 0;
    g.forEach(function (s) {
      var av = '', n = s.previousSibling; while (n) { av = n.textContent + av; n = n.previousSibling; }
      if (/(appel(le|lée?s?|ons|lent)|se nomme|nommée?|on dit que? .{0,45}(est|sont))\s*(la|le|les|l['’]|un|une|des|:|«)?\s*«?\s*$/i.test(av)) { dit++; if (!ok) ok = s; }
    });
    if (dit > 1) return null;
    if (!ok && g[0]) {
      var p = g[0].closest('p,li') || r, debut = p.textContent.trim().indexOf(g[0].textContent.trim());
      var ap = p.textContent.slice(p.textContent.indexOf(g[0].textContent) + g[0].textContent.length);
      if (p === r.querySelector('p,li') && debut >= 0 && debut < 8 && /^\s*[^.]{0,60}\b(est|sont|correspond|désigne|mesure|représente)\b/.test(ap)) ok = g[0];
    }
    if (!ok) return null;
    var mot = ok.textContent.trim().replace(/^[«\s"]+|[»\s".,;]+$/g, '');
    return /^[A-Za-zÀ-ÿœŒ]/.test(mot) ? mot : null;
  }

  // Les réponses à cacher dans un encadré : mots en gras, petites égalités en gras, formules centrées
  function cacher(html, titre) {
    var r = corps(L.trouer(html, titre)), d = r.ownerDocument, n = r.querySelectorAll('.trou').length, k = 0;
    r.querySelectorAll('p.centre > .mf, p.centre > strong > .mf').forEach(function (m) {
      var tex = m.getAttribute('data-tex');
      var seule = tex.length > 8 && m.closest('p').textContent.trim() === '' && m.closest('p').querySelectorAll('.mf').length === 1;
      if (k >= 2 || tex.length < 5 || !seule && !/=|\\leq|\\geq|\\iff|\\neq|<|>|\\mapsto/.test(tex) || /^\\text\{(ex|exemple)/i.test(tex) || /^\s*ex\b/i.test(m.parentNode.textContent)) return;
      m.classList.add('cache'); k++;
    });
    if (n + k < 4) r.querySelectorAll('strong').forEach(function (s) {       // « MA = MB » en gras
      if (n + k >= 4 || s.closest('table') || s.querySelector('.cache')) return;
      var mf = s.querySelector('.mf'), t = s.textContent.trim();
      if (mf && s.children.length === 1 && !t && /=|\\leq|\\geq/.test(mf.getAttribute('data-tex')) ) { mf.classList.add('cache'); k++; }
      else if (!mf && /^[A-Za-z0-9²³ ]{1,12}[=≠][A-Za-z0-9²³×+\- ]{1,16}$/.test(t)) {
        var x = d.createElement('span'); x.className = 'trou'; x.setAttribute('data-mot', t); s.replaceWith(x); n++;
      }
    });
    return { html: r.innerHTML, trous: n, formules: k };
  }

  function preparer(bruts, donnes) {
    var vus = {}, out = [];
    bruts.forEach(function (x, i) {
      var t = titrePropre(x.titre), html = propre(x.html), brut = texte(html), long = brut.length + 14 * corps(html).querySelectorAll('.mf').length;
      var recap = RECAP.test(x.titre + ' ' + (x.section || ''));
      if (!donnes && (INUTILE.test(x.titre.replace(EMOJI, '').trim()) || x.sorte === 'remarque' && !/retenir|cas |formule|important|attention|astuce/i.test(x.titre))) return;
      if (/survol|touche |clique|bouton|curseur|ci-dessous|ci-contre|ci-dessus/i.test(brut) && !donnes) { if (/survol|clique|bouton|curseur/i.test(brut)) return; }
      if (long > 720 || long < 14 || corps(html).querySelectorAll('table').length > 1) return;
      var cle = L.simple(brut).slice(0, 90) + '|' + Array.prototype.map.call(corps(html).querySelectorAll('.mf'), function (m) { return m.getAttribute('data-tex'); }).join().slice(0, 120); if (cle && vus[cle]) return; vus[cle] = 1;
      var b = { sorte: x.sorte === 'remarque' ? 'propriete' : x.sorte, sujet: t.sujet, genre: t.genre, html: html, long: long, rang: i, recap: recap };
      var h = cacher(html, x.titre); b.trou = h.html; b.trous = h.trous; b.formules = h.formules;
      b.mot = b.sorte === 'definition' ? defini(html, x.titre) : null;
      if (!b.sujet && x.section) {       // « Propriété » tout court : on dit de quoi elle parle, sans donner la réponse
        var sec = x.section.replace(EMOJI, '').replace(/^\s*(?:[IVX]+|\d+|[a-zA-Z])\s*[.)—–:-]+\s*/, '').replace(/^\s*(?:\d+|[a-z])\s*[.)]\s*/, '').replace(/\\\(.*?\\\)|\$.*?\$/g, '').trim(), ss = ' ' + L.simple(sec) + ' ';
        var dit = Array.prototype.map.call(corps(h.html).querySelectorAll('.trou'), function (t) { return t.getAttribute('data-mot'); }).concat(b.mot || []).some(function (m) { return L.simple(m).split(' ').some(function (w) { return w.length > 4 && ss.indexOf(' ' + w.replace(/s$/, '')) >= 0; }); });
        if (!dit && sec.length > 3 && sec.length < 48 && !/^(définitions?|propriétés?|méthodes?|théorèmes?|vocabulaire|exemples?|règles?)$/i.test(sec) && !/:$|\?/.test(sec)) b.theme = sec;
      }
      b.poids = { definition: 5, propriete: 5, methode: 4, piege: 3 }[b.sorte] + (h.formules ? 2 : 0) + (h.trous ? 1 : 0) - (long > 420 ? 2 : 0) - (recap ? 6 : 0);
      out.push(b);
    });
    var autres = out.filter(function (b) { return !b.recap; });
    if (autres.length >= 3) out = autres;                                      // le récapitulatif répète le reste
    return out;
  }

  /* ---------- Un exemple de la leçon, avec sa correction ---------- */
  function exemple(url) {
    return fetch(url).then(function (r) { return r.text(); }).then(function (t) {
      var doc = new DOMParser().parseFromString(t, 'text/html'), o = { dollars: /left\s*:\s*['"]\$['"]|\[\s*['"]\$['"]\s*,/.test(t), page: url, figures: Array.prototype.slice.call(doc.querySelectorAll('svg,img')) };
      var c = [];
      doc.querySelectorAll('.ex-block').forEach(function (e, i) {
        var q = e.querySelector('.ex-prompt'), s = e.querySelector('.corr-body'); if (!q || !s || e.querySelectorAll('.corr-body').length > 1) return;
        var fig = Array.prototype.filter.call(e.querySelectorAll('svg,img'), function (x) { return !s.contains(x) && !x.closest('button'); });
        if (e.querySelector('canvas,iframe,input,select') || fig.length > 1) return;
        var h = propre(L.nettoyer(q, o)), rep = propre(L.nettoyer(s, o)), l = texte(h).length;
        if (l < 18 || l > 340 || !texte(rep) && !/mf/.test(rep) || /tableau|compl[ée]t|relie|figure (ci|suiv)|ci-(dessous|contre)/i.test(texte(h)) && !fig.length) return;
        if (/glisse|clique|survol/i.test(texte(h))) return;
        if (fig.length && !q.contains(fig[0])) h += '<p class="centre"><img class="fig" data-fig="' + url + '|' + o.figures.indexOf(fig[0]) + '"></p>';
        if ((rep.match(/<p[^>]*>[^<]{1,3}<\/p>/g) || []).length > 3 || texte(rep).length > 1400) return;      // arbre ou tableau dessiné, illisible à plat
        c.push({ html: h, rep: rep, note: i + (fig.length ? 3 : 0) + (texte(rep).length > 700 ? 4 : 0) });
      });
      return c.sort(function (a, b) { return a.note - b.note; })[0] || null;
    }).catch(function () { return null; });
  }

  function lire(url) {
    var p = BLOCS[url] ? Promise.resolve(preparer(BLOCS[url](), true)) : L.lire(url).then(function (b) { return preparer(b, false); });
    return Promise.all([p, exemple(url)]).then(function (r) { return { blocs: r[0], exemple: r[1] }; });
  }

  window.MelFiche = { chapitres: chapitres, trouver: trouver, lire: lire, fichable: estFichable };
})();
