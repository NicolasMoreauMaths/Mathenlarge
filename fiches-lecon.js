/* ═══════════════════════════════════════════════════════════════
   fiches-lecon.js — Mathenlarge
   Pour « Mes fiches » (editeur-fiches.html) : lit une leçon du site et en
   sort les encadrés (définitions, propriétés, méthodes…).

   Rien n'est recopié à l'avance : la page de la leçon est lue au moment où
   l'élève la choisit. Si la leçon est modifiée, l'éditeur suit tout seul.

   MelLecon.lire(url)      → Promise<[{ sorte, titre, section, html }]>
   MelLecon.nettoyer(noeud, options) → HTML simple et sûr (aussi utilisé pour
                             ce que l'élève tape ou colle)
   MelLecon.figure(ref)    → Promise<adresse d'image> d'un dessin de leçon
   MelLecon.motsCles(noeud) → les mots en gras qui valent la peine d'être retenus
   MelLecon.trouer(html, titre) → le même HTML, avec ces mots remplacés par des trous

   Le HTML obtenu ne contient que du texte, des listes, des tableaux, et :
     <span class="mf" data-tex="…"></span>   une formule
     <span class="trou" data-mot="…"></span>  un mot à retrouver
     <img class="fig" data-fig="page.html|3"> un dessin (4e image de la page)
     <span data-c="bleu"> / <span data-s="jaune">  couleur / surligneur
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var BOITES = '.block,.blk,.methode-box,.methode-card,.method-block';
  var TITRES = '.block-tag,.btag,.method-tag,.methode-title,.methode-titre,.block-label';
  var SECTIONS = '.section-title,.sec-title,.sub-title,.subsection-title,h2,h3';
  // Parties qui n'ont pas de sens sur du papier (boutons, corrections repliées, animations)
  var IGNORER = 'script,style,button,input,select,textarea,canvas,iframe,video,audio,noscript,template,link,meta,' +
    '.corr-body,.corr-btn,.chev,.delta-buttons';

  var COULEURS = {   // clé → couleur à l'écran (les mêmes que dans editeur-fiches.css)
    encre: '#22252e', bleu: '#1a5f9e', vert: '#1b7a40', violet: '#6b3fa0', rouge: '#c0322b', orange: '#b4560b'
  };
  var SURLIGNEURS = { jaune: '#fff19a', vert: '#c9f2c7', rose: '#ffd0e2', bleu: '#c9e6ff' };
  var MOTS_COULEUR = { blue: 'bleu', bleu: 'bleu', green: 'vert', vert: 'vert', purple: 'violet', violet: 'violet', red: 'rouge', accent: 'rouge', rouge: 'rouge', orange: 'orange' };

  function echapper(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function formule(tex) {
    tex = String(tex).replace(/\s+/g, ' ').trim()
      .replace(/\\(textcolor|color)\[RGB\]\{(\d+),\s*(\d+),\s*(\d+)\}/g, function (t, c, r, v, b) {   // écriture que KaTeX ne connaît pas
        return '\\' + c + '{' + hexa('rgb(' + r + ',' + v + ',' + b + ')') + '}';
      });
    return tex ? '<span class="mf" data-tex="' + echapper(tex) + '"></span>' : '';
  }

  function trou(mot) {
    mot = String(mot).replace(/\s+/g, ' ').trim().slice(0, 60);
    return mot ? '<span class="trou" data-mot="' + echapper(mot) + '"></span>' : '';
  }

  // Texte brut → texte échappé, avec les formules \( … \), \[ … \] (et $ … $ si la page s'en sert)
  function texteAvecFormules(t, dollars) {
    var re = dollars ? /\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]|\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g
                     : /\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g;
    var out = '', i = 0, m;
    while ((m = re.exec(t))) {
      out += echapper(t.slice(i, m.index));
      var grand = m[2] || m[3];
      out += grand ? formule('\\displaystyle ' + grand) : formule(m[1] || m[4]);
      i = re.lastIndex;
    }
    return out + echapper(t.slice(i));
  }

  function hexa(c) {
    var m = String(c).match(/^rgba?\((\d+)[ ,]+(\d+)[ ,]+(\d+)/);
    if (m) return '#' + [1, 2, 3].map(function (k) { return ('0' + (+m[k]).toString(16)).slice(-2); }).join('');
    return String(c).trim().toLowerCase();
  }
  function cle(table, valeur) {
    var h = hexa(valeur);
    for (var k in table) if (table[k] === h) return k;
    return null;
  }
  // Couleur d'un élément : les nôtres (data-c), celles de l'éditeur (style, <font>) ou celles des leçons (hl-blue, var(--blue))
  function couleurDe(e) {
    var c = e.getAttribute('data-c');
    if (c && COULEURS[c]) return c;
    var s = (e.style && e.style.color) || (e.tagName === 'FONT' && e.getAttribute('color')) || '';
    if (s && cle(COULEURS, s)) return cle(COULEURS, s);
    var m = s.match(/--([a-z]+)/) || String(e.getAttribute('class') || '').match(/\bhl-([a-z]+)\b/);
    return m && MOTS_COULEUR[m[1]] || null;
  }
  function surligneurDe(e) {
    var s = e.getAttribute('data-s');
    if (s && SURLIGNEURS[s]) return s;
    return e.style && e.style.backgroundColor ? cle(SURLIGNEURS, e.style.backgroundColor) : null;
  }

  var BLOCS = /^(P|DIV|UL|OL|LI|TABLE|THEAD|TBODY|TFOOT|TR|TD|TH|SECTION|ARTICLE|FIGURE|FIGCAPTION|BLOCKQUOTE|PRE|H1|H2|H3|H4|H5|H6|DL|DT|DD|HEADER|FOOTER)$/;
  var ENLIGNE = { STRONG: 'strong', B: 'strong', EM: 'em', I: 'em', U: 'u', SUP: 'sup', SUB: 'sub', CODE: 'code' };

  /* options : { dollars, page, figures } — page et figures seulement pour une leçon */
  function nettoyer(racine, o) {
    o = o || {};

    function enfants(n) {
      var r = '';
      for (var c = n.firstChild; c; c = c.nextSibling) r += noeud(c);
      return r;
    }
    function contientBloc(n) {
      for (var c = n.firstElementChild; c; c = c.nextElementSibling) {
        if (BLOCS.test(c.tagName) || contientBloc(c)) return true;
      }
      return false;
    }
    function vide(h) { return !/<(span class="(mf|trou)"|img|br|table)/.test(h) && !h.replace(/<[^>]*>|&nbsp;|\s|\u200b/g, ''); }

    function figure(e) {
      if (e.classList && e.classList.contains('fig') && /^[\w-]+\.html\|\d+$/.test(e.getAttribute('data-fig') || '')) {
        return '<img class="fig" data-fig="' + e.getAttribute('data-fig') + '">';
      }
      var i = o.figures ? o.figures.indexOf(e) : -1;
      return i < 0 ? '' : '<img class="fig" data-fig="' + o.page + '|' + i + '">';
    }

    // Suite d'éléments mélangés : le texte qui n'est pas dans un paragraphe en reçoit un
    function flux(n, classe) {
      var out = '', ligne = '';
      var ouvre = classe ? '<p class="' + classe + '">' : '<p>';
      function finir() { if (!vide(ligne)) out += ouvre + ligne.trim() + '</p>'; ligne = ''; }
      for (var c = n.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 1 && (BLOCS.test(c.tagName) || (!ENLIGNE[c.tagName] && contientBloc(c)))) { finir(); out += noeud(c, classe); }
        else ligne += noeud(c);
      }
      finir();
      return out;
    }

    function noeud(n, classe) {
      if (n.nodeType === 3) return texteAvecFormules(n.nodeValue.replace(/\u200b/g, '').replace(/[ \t\r\n]+/g, ' '), o.dollars);
      if (n.nodeType !== 1) return '';
      if (n.matches(IGNORER)) return '';
      var T = n.tagName.toUpperCase();

      if (n.classList.contains('trou') && n.hasAttribute('data-mot')) return trou(n.getAttribute('data-mot'));
      if (n.classList.contains('mf')) return formule(n.getAttribute('data-tex') || '');
      if (T === 'MATH' || n.classList.contains('katex')) {
        var a = n.querySelector('annotation[encoding="application/x-tex"]');
        return a ? formule(a.textContent) : echapper(n.textContent.replace(/\s+/g, ' '));
      }
      if (n.classList.contains('frac')) {       // fraction dessinée en HTML dans certaines leçons
        var h = n.querySelector('.fn,.num'), b = n.querySelector('.fd,.den');
        if (h && b) return formule('\\dfrac{' + h.textContent.trim() + '}{' + b.textContent.trim() + '}');
      }
      if (T === 'SVG' || T === 'IMG') return figure(n);
      // Étiquette collée au texte dans la leçon (« Retenir », « Raisonnement faux ») : on les sépare
      if (T === 'SPAN' && /label/.test(n.className) && !contientBloc(n)) {
        var et = enfants(n).trim(), su = n.nextSibling;
        if (et && su && /[\wÀ-ÿ»)]\s*$/.test(n.textContent) && !(su.nodeType === 3 && /^\s*[:.,;–—-]/.test(su.nodeValue)) && !(su.nodeType === 1 && BLOCS.test(su.tagName))) return et + ' : ';
      }
      if (T === 'SPAN' && n.className === 'e' && n.previousElementSibling && n.previousElementSibling.tagName === 'CODE') return ' : ' + enfants(n);
      if (T === 'BR') return '<br>';

      if (T === 'UL' || T === 'OL') {
        var numerotee = T === 'OL' || !!n.querySelector('li > .step-num, li > .step-label');
        var lis = '';
        for (var c = n.firstElementChild; c; c = c.nextElementSibling) {
          var li = c.tagName === 'LI' ? enfantsListe(c) : noeud(c);
          if (!vide(li)) lis += '<li>' + li + '</li>';
        }
        return lis ? (numerotee ? '<ol>' + lis + '</ol>' : '<ul>' + lis + '</ul>') : '';
      }
      if (T === 'LI') return '<p>' + enfantsListe(n) + '</p>';
      if (T === 'TABLE') {
        var lignes = '';
        Array.prototype.forEach.call(n.rows, function (tr) {
          lignes += '<tr>';
          Array.prototype.forEach.call(tr.cells, function (td) {
            var g = td.tagName.toLowerCase(), att = '';
            if (td.colSpan > 1) att += ' colspan="' + Math.min(td.colSpan, 20) + '"';
            if (td.rowSpan > 1) att += ' rowspan="' + Math.min(td.rowSpan, 20) + '"';
            lignes += '<' + g + att + '>' + sansParagraphe(flux(td)) + '</' + g + '>';
          });
          lignes += '</tr>';
        });
        return lignes ? '<table><tbody>' + lignes + '</tbody></table>' : '';
      }
      if (BLOCS.test(T)) {
        var cl = n.getAttribute('class') || '', st = n.getAttribute('style') || '';
        var centre = classe || (/\bformula|\bformule|\bcentre\b/.test(cl) || /text-align:\s*center/.test(st) ? 'centre' : '');
        // Petite grille de mots ou de nombres : on garde un écart entre eux
        if (/display:\s*(inline-)?(grid|flex)/.test(st) && !contientBloc(n) && n.children.length > 1) {
          var morceaux = Array.prototype.map.call(n.children, function (x) { return noeud(x); }).filter(function (x) { return !vide(x); });
          return morceaux.length ? '<p' + (centre ? ' class="centre"' : '') + '>' + morceaux.join(' \u00a0 ') + '</p>' : '';
        }
        if (contientBloc(n)) return flux(n, centre);
        var dedans = enfants(n).trim();
        if (/^H[1-6]$/.test(T) && dedans) dedans = '<strong>' + dedans + '</strong>';
        if (vide(dedans)) return o.saisie ? '<p><br></p>' : '';
        return '<p' + (centre ? ' class="centre"' : '') + '>' + dedans + '</p>';
      }

      var r = enfants(n);
      if (vide(r)) return r;
      if (ENLIGNE[T]) r = '<' + ENLIGNE[T] + '>' + r + '</' + ENLIGNE[T] + '>';
      else if (/bold|[6-9]00/.test(n.style && n.style.fontWeight || '')) r = '<strong>' + r + '</strong>';
      var couleur = couleurDe(n), fond = surligneurDe(n);
      if (couleur) r = '<span data-c="' + couleur + '">' + r + '</span>';
      if (fond) r = '<span data-s="' + fond + '">' + r + '</span>';
      return r;
    }
    function sansParagraphe(h) { return h.replace(/<\/p><p[^>]*>/g, '<br>').replace(/<\/?p[^>]*>/g, ''); }
    function enfantsListe(li) {
      var out = '';
      for (var c = li.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 1 && c.matches('.step-num,.step-label') && /^\W*(é?tape\s*)?\d+\W*$/i.test(c.textContent)) continue;
        var h = noeud(c);
        if (/^<p/.test(h)) h = (vide(out) ? '' : '<br>') + sansParagraphe(h);
        out += h;
      }
      return out.trim();
    }

    return flux(racine).replace(/(<br>\s*)+<\/(p|li|td)>/g, function (t, b, g) { return o.saisie && g === 'p' && t.indexOf('<br>') === 0 ? t : '</' + g + '>'; });
  }

  /* ---------- Mots importants ----------
     Dans les leçons, ils sont en gras. On écarte ce qui n'est pas un mot à retenir : petits mots,
     intertitres (« Exemple : »), phrases entières, gras qui contient une formule. */
  var SANS_INTERET = /^(exemples?|contre-exemples?|attention|remarques?|étapes?|méthodes?|définitions?|propriétés?|théorème|astuce|clé|avec|sans|sont|dont|donc|alors|pour|dans|entre|chaque|chacune?|toujours|jamais|tous|toute?s?|même|mêmes|seule?|deux|trois|quatre|uniquement|seulement|aussi|ainsi|puis|ensuite|enfin|pourquoi|comment|combien|quand|dépend|autre|autres|ceci|cela|rien|vrai|faux|lire|sinon|sauf|plus|moins|leur|leurs|cette|elle|elles|est|n'est|être|avoir|dois|doit|peut|faut|suffit|impérativement|exactement|vraiment|calculer|calcule|simplement|directement|d'abord|obligatoire|important|obligatoirement|non|oui|suivante?s?|premi[eè]re?|deuxième|comme|parce que|car|or|attendu|plusieurs|certaine?s?|beaucoup)$/i;
  function simple(t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'").replace(/œ/g, 'oe').replace(/[^a-z0-9²³'%]+/g, ' ').trim(); }
  function motsCles(racine, titre) {
    var out = [], dansTitre = ' ' + simple(titre || '') + ' ';
    racine.querySelectorAll('strong').forEach(function (g) {
      if (g.querySelector('.mf,.trou,img,strong') || g.closest('table')) return;
      var t = g.textContent.replace(/\s+/g, ' ').trim(), mot = t.replace(/^[\s«»"(]+|[\s.,;:!»")]+$/g, '');
      if (!/^[A-Za-zÀ-ÿœŒ]/.test(mot) || /:$/.test(t) || /[?=→←≠×+/<>;:•—–…]|\.\s/.test(mot)) return;
      if (mot.replace(/[^A-Za-zÀ-ÿœŒ]/g, '').length < 4 || mot.length > 34 || mot.split(' ').length > 4 || SANS_INTERET.test(mot)) return;
      if (/^(ne|n['’]|pas|et|ou|si|que|qui|étape|notation|à|de|du|en|pour|sans|dans)(?![a-zà-ÿ])/i.test(mot) && !/^(en haut|en bas|à la|du même|de même|sans )/i.test(mot) || /\(|\b(rouge|bleu|vert)\b/i.test(mot)) return;
      if (dansTitre.indexOf(' ' + simple(mot) + ' ') >= 0) return;          // le titre de l'encadré donne la réponse
      var phrase = g.closest('p,li,td') || racine;
      if (phrase.textContent.replace(t, '').replace(/[^A-Za-zÀ-ÿ]/g, '').length < 8 && !phrase.querySelector('.mf')) return;
      if (/^\s*[:→]/.test(g.nextSibling && g.nextSibling.nodeType === 3 ? g.nextSibling.nodeValue : '')) return;   // « Rapport : … »
      out.push({ noeud: g, mot: mot, avant: t.slice(0, t.indexOf(mot)), apres: t.slice(t.indexOf(mot) + mot.length) });
    });
    return out;
  }
  var MAX_TROUS = 4;                 // par encadré : au-delà, on ne comprend plus la phrase
  function trouer(html, titre) {
    var r = new DOMParser().parseFromString('<body>' + html, 'text/html').body, n = 0;
    motsCles(r, titre).forEach(function (m) {
      if (n >= MAX_TROUS) return; n++;
      var t = r.ownerDocument.createElement('span'); t.className = 'trou'; t.setAttribute('data-mot', m.mot);
      m.noeud.replaceWith(m.avant, t, m.apres);
    });
    return n ? nettoyer(r, {}) : html;
  }

  /* ---------- Lecture d'une leçon ---------- */
  var pages = {};
  function page(url) {
    if (!/^[\w-]+\.html$/.test(url)) return Promise.reject(new Error('adresse refusée'));
    if (!pages[url]) {
      pages[url] = fetch(url).then(function (r) {
        if (!r.ok) throw new Error('leçon introuvable');
        return r.text();
      }).then(function (t) {
        var doc = new DOMParser().parseFromString(t, 'text/html');   // document inerte : aucun script ne s'exécute
        return { doc: doc, dollars: /left\s*:\s*['"]\$['"]|\[\s*['"]\$['"]\s*,/.test(t), figures: Array.prototype.slice.call(doc.querySelectorAll('svg,img')) };
      });
      pages[url].catch(function () { delete pages[url]; });
    }
    return pages[url];
  }

  // « 📗 Propriété — Points remarquables » → « Propriété — Points remarquables »
  function sansEmoji(t) {
    return t.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu, '').replace(/\s+/g, ' ').trim();
  }
  function sorteDe(boite, titre) {
    var t = titre.toLowerCase(), c = boite.className;
    if (/attention|erreur|piège|danger/.test(t)) return 'piege';
    if (/méthode|étape/.test(t)) return 'methode';
    if (/définition|vocabulaire/.test(t)) return 'definition';
    if (/propri|théor|règle|formule|équival|retenir|récap|convention/.test(t)) return 'propriete';
    if (/\bwarn\b/.test(c)) return 'piege';
    if (/\bmeth|\bm\d\b/.test(c)) return 'methode';
    if (/\bdef\b/.test(c)) return 'definition';
    if (/\b(prop|rule|key)\b/.test(c)) return 'propriete';
    return 'remarque';
  }

  function lire(url) {
    return page(url).then(function (p) {
      var out = [], section = '';
      p.doc.querySelectorAll(SECTIONS + ',' + BOITES).forEach(function (e) {
        if (!e.matches(BOITES)) {
          if (!e.closest(BOITES) && !e.closest('.corr-body')) section = sansEmoji(e.textContent);
          return;
        }
        if (e.parentElement.closest(BOITES) || e.closest('.corr-body')) return;
        // Encadré qui ne vit que par ses boutons : rien à en faire sur du papier
        if (e.querySelector('button:not(.corr-btn)') && /cliqu/i.test(e.textContent)) return;
        var b = e.querySelector(TITRES), titre = b ? sansEmoji(b.textContent) : '';
        var place = b && b.nextSibling, parent = b && b.parentNode;
        if (b) b.remove();                         // le titre est rangé à part…
        var html = nettoyer(e, { dollars: p.dollars, page: url, figures: p.figures });
        if (b) parent.insertBefore(b, place);      // … puis remis : la page reste en mémoire
        if (!html) return;
        out.push({ sorte: sorteDe(e, titre), titre: titre || 'À retenir', section: section, html: html });
      });
      return out;
    });
  }

  /* ---------- Dessins ----------
     On ne garde que leur référence dans la fiche : elle reste légère. Un dessin SVG
     devient une image, avec les couleurs de sa leçon ; une image ne peut rien exécuter. */
  var images = {};
  function figure(ref) {
    if (images[ref]) return images[ref];
    var m = ref.split('|');
    return (images[ref] = page(m[0]).then(function (p) {
      var f = p.figures[+m[1]];
      if (!f) throw new Error('dessin introuvable');
      if (f.tagName.toUpperCase() === 'IMG') return { src: f.getAttribute('src'), l: 0 };
      var s = f.cloneNode(true), vb = (s.getAttribute('viewBox') || '').trim().split(/[ ,]+/).map(Number);
      var l = parseFloat(s.getAttribute('width')), h = parseFloat(s.getAttribute('height'));
      if (vb.length === 4) { if (!l || /%/.test(s.getAttribute('width'))) l = vb[2]; h = l * vb[3] / vb[2]; }
      s.setAttribute('width', l || 300); s.setAttribute('height', h || 200);
      s.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      s.removeAttribute('style');
      var css = Array.prototype.map.call(p.doc.querySelectorAll('style'), function (x) { return x.textContent; }).join('\n')
        .replace(/@import[^;]+;/g, '').replace(/:root/g, 'svg');
      var st = p.doc.createElementNS('http://www.w3.org/2000/svg', 'style');
      st.textContent = css;
      s.insertBefore(st, s.firstChild);
      return { src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s)), l: l || 300 };
    }));
  }

  window.MelLecon = { lire: lire, nettoyer: nettoyer, figure: figure, motsCles: motsCles, trouer: trouer, simple: simple, echapper: echapper, COULEURS: COULEURS, SURLIGNEURS: SURLIGNEURS };
})();
