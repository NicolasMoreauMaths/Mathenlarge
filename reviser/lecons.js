/* ═══════════════════════════════════════════════════════════════
   reviser/lecons.js — Mathenlarge
   Prépare une leçon pour « Mes fiches » : l'essentiel, dans un ordre utile.
   Les encadrés viennent de la leçon elle-même (fiches-lecon.js) : si la leçon
   change, la fiche suit. Les réglages de chaque leçon (et l'exemple guidé) sont
   dans reviser/guides.js.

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

  /* Les réglages par leçon sont dans reviser/guides.js (chargé avec la première fiche) :
       oui  : encadrés qui passent en premier      non  : encadrés sans intérêt sur une fiche
       nom  : titre plus clair                     plus : morceaux de la leçon écrits hors encadré, recopiés mot pour mot
       tout : la fiche entière, quand la leçon n'a pas d'encadrés lisibles
       ex   : un exemple de la leçon avec d'autres nombres, étape par étape, selon la méthode de la leçon */
  var attente = null;
  function guides() {
    if (window.MelGuides) return Promise.resolve(window.MelGuides);
    return attente || (attente = new Promise(function (ok) {
      var s = document.createElement('script'); s.src = 'reviser/guides.js';
      s.onload = function () { ok(window.MelGuides || {}); }; s.onerror = function () { attente = null; ok({}); };
      document.head.appendChild(s);
    }));
  }
  function contient(x, liste) {      // le réglage vise l'encadré par un bout de son titre ou de son texte
    var t = L.simple(x.titre + ' ' + texte(x.html)) + ' ' + L.simple((x.html.match(/data-tex="[^"]*"/g) || []).join(' ').replace(/data-tex=/g, ''));
    return (liste || []).some(function (m) { return t.indexOf(L.simple(m)) >= 0; });
  }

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

  var INUTILE = /^(pour (commencer|démarrer|info)|pourquoi|introduction|approche|activité|situation|exemples?\b|application|le savais|histoire|anecdote|un peu|rappels?$|remarques?$|objectif|dans ce chapitre|au programme|notation|vocabulaire de l|lien\b|culture|calculatrice|convention . calc)/i;
  var RECAP = /synth|récap|ce qu.il faut retenir|bilan|l.essentiel|en résumé/i;
  function titrePropre(t) {
    var avaitFormule = /\$[^$]+\$|\\\(/.test(t);
    t = t.replace(EMOJI, '').replace(/\$[^$]*\$/g, '').replace(/\\\([\s\S]*?\\\)/g, '').replace(/^\s*[①-⑳]\s*/, '').replace(/^\s*\d+(?:\.\d+)*\s*[.)]?\s+(?=[A-ZÀ-Ý])|^\s*\d+\s*[.)]\s*/, '').replace(/\(\s*\)/g, '').replace(/\s*[—–:-]\s*$/, '').replace(/\s+/g, ' ').trim();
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
  function cacher(html, titre, sorte) {
    var r = corps(L.trouer(html, titre)), d = r.ownerDocument, n = r.querySelectorAll('.trou').length, k = 0;
    r.querySelectorAll('p.centre > .mf, p.centre > strong > .mf').forEach(function (m) {
      var tex = m.getAttribute('data-tex');
      var seule = tex.length > 8 && m.closest('p').textContent.trim() === '' && m.closest('p').querySelectorAll('.mf').length === 1;
      if (sorte === 'piege' || /faux|erreur|❌|✗/i.test(m.closest('p').textContent)) return;       // jamais une égalité fausse à retrouver
      if (k >= 2 || tex.length < 5 || !seule && !/=|\\leq|\\geq|\\iff|\\neq|<|>|\\mapsto/.test(tex) || /^\\text\{(ex|exemple)/i.test(tex) || /^\s*ex\b/i.test(m.parentNode.textContent)) return;
      m.classList.add('cache'); k++;
    });
    if (n + k < 4 && sorte !== 'piege') r.querySelectorAll('strong').forEach(function (s) {       // « MA = MB » en gras
      if (n + k >= 4 || s.closest('table') || s.querySelector('.cache')) return;
      var mf = s.querySelector('.mf'), t = s.textContent.trim();
      if (mf && s.children.length === 1 && !t && /=|\\leq|\\geq/.test(mf.getAttribute('data-tex')) ) { mf.classList.add('cache'); k++; }
      else if (!mf && /^[A-Za-z0-9²³ ]{1,12}[=≠][A-Za-z0-9²³×+\- ]{1,16}$/.test(t)) {
        var x = d.createElement('span'); x.className = 'trou'; x.setAttribute('data-mot', t); s.replaceWith(x); n++;
      }
    });
    return { html: r.innerHTML, trous: n, formules: k };
  }

  function preparer(bruts, donnes, g) {
    g = g || {};
    var vus = {}, out = [];
    bruts.forEach(function (x, i) {
      var oui = x.oui || contient(x, (g.oui || []).filter(function (m) { return m[0] === '!' || !RECAP.test(x.titre + ' ' + (x.section || '')); })), nom = null;      // « ! » : même dans un récapitulatif
      if (contient(x, g.non)) return;
      Object.keys(g.nom || {}).forEach(function (k) { if (contient(x, [k])) nom = g.nom[k]; });
      var t = nom ? { genre: '', sujet: nom } : titrePropre(x.titre), html = propre(x.html), brut = texte(html), long = brut.length + 14 * corps(html).querySelectorAll('.mf').length;
      var recap = RECAP.test(x.titre + ' ' + (x.section || ''));
      if (!donnes && !oui && (INUTILE.test(x.titre.replace(EMOJI, '').trim()) || x.sorte === 'remarque' && !/retenir|cas |formule|important|attention|astuce/i.test(x.titre))) return;
      if (/survol|touche |clique|bouton|curseur|ci-dessous|ci-contre|ci-dessus/i.test(brut) && !donnes && !oui) { if (/survol|clique|bouton|curseur/i.test(brut)) return; }
      if (!oui && (long > 720 || corps(html).querySelectorAll('table').length > 1) || long < 14) return;
      if (!oui && /:\s*$/.test(brut) && !/<(table|img)|<p class="centre"/.test(html) && !/<(li|p)[^>]*>[^:]*<\/(li|p)>\s*$/.test(html)) return;      // la suite est restée hors de l'encadré
      var cle = L.simple(brut) + '|' + Array.prototype.map.call(corps(html).querySelectorAll('.mf'), function (m) { return m.getAttribute('data-tex'); }).join(); if (cle && vus[cle]) return; vus[cle] = 1;
      var b = { sorte: x.sorte === 'remarque' ? 'propriete' : x.sorte, sujet: t.sujet, genre: t.genre, html: html, long: long, rang: i, recap: recap };
      var h = cacher(html, nom || x.titre, b.sorte); b.trou = h.html; b.trous = h.trous; b.formules = h.formules;
      b.mot = b.sorte === 'definition' ? defini(html, x.titre) : null;
      if (!b.sujet && x.section) {       // « Propriété » tout court : on dit de quoi elle parle, sans donner la réponse
        var sec = x.section.replace(EMOJI, '').replace(/^\s*(?:[IVX]+|\d+|[a-zA-Z])\s*[.)—–:-]+\s*/, '').replace(/^\s*(?:\d+|[a-z])\s*[.)]\s*/, '').replace(/\\\(.*?\\\)|\$.*?\$/g, '').trim(), ss = ' ' + L.simple(sec) + ' ';
        var dit = Array.prototype.map.call(corps(h.html).querySelectorAll('.trou'), function (t) { return t.getAttribute('data-mot'); }).concat(b.mot || []).some(function (m) { return L.simple(m).split(' ').some(function (w) { return w.length > 4 && ss.indexOf(' ' + w.replace(/s$/, '')) >= 0; }); });
        if (!dit && sec.length > 3 && sec.length < 48 && !/^(définitions?|propriétés?|méthodes?|théorèmes?|vocabulaire|exemples?|règles?)$/i.test(sec) && !/:$|\?/.test(sec)) b.theme = sec;
      }
      b.poids = { definition: 5, propriete: 5, methode: 4, piege: 3 }[b.sorte] + (h.formules ? 2 : 0) + (h.trous ? 1 : 0) - (long > 420 ? 2 : 0) - (recap ? 6 : 0) + (oui ? 12 : 0);
      b.oui = !!oui;
      out.push(b);
    });
    var autres = out.filter(function (b) { return !b.recap || b.oui || b.sorte === 'piege'; });      // « Erreurs fréquentes » est souvent rangé dans le bilan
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

  // Les morceaux ajoutés se rangent à leur place dans la leçon : apres = un bout de l'encadré qui les précède
  function melanger(blocs, plus) {
    var out = blocs.slice();
    (plus || []).forEach(function (x) {
      var i = out.length;
      if (x.apres === '') i = 0;
      else if (x.apres) out.forEach(function (b, k) { if (contient(b, [x.apres])) i = k + 1; });
      out.splice(i, 0, { sorte: x.sorte, titre: x.titre, html: x.html, section: '', oui: true });
    });
    return out;
  }
  function lire(url) {
    return guides().then(function (tous) {
      var g = tous[url] || {};
      var p = g.tout ? Promise.resolve(preparer(g.tout, true, g)) : L.lire(url).then(function (b) { return preparer(melanger(b, g.plus), false, g); });
      return Promise.all([p, g.ex ? Promise.resolve(g.ex) : exemple(url)]).then(function (r) { return { blocs: r[0], exemple: r[1] }; });
    });
  }

  window.MelFiche = { chapitres: chapitres, trouver: trouver, lire: lire, fichable: estFichable };
})();
