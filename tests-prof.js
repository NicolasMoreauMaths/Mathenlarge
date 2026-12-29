/* tests-prof.js : « Créer un test », le traitement de texte de l'espace professeur.
   On écrit directement sur la feuille A4 (moteur Tiptap, licence MIT). Un document contient au choix une bande à découper,
   des exercices, des questions avec leur correction, des lignes pour répondre, des tableaux, des figures et des formules.
   La version B suit la version A tant qu'on n'y touche pas. Tout reste sur cet ordinateur (IndexedDB « mel-tests ») ;
   l'impression et le fichier Word (test-word.js) sont fabriqués ici. Lecture des fiches et des Starters : tests-prof-fiches.js. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, W = MelWord, N = window.MelNotions, X = Tiptap, F = window.MelFiches;
  var MM = 96 / 25.4, PAGE = 297 * MM, ECART = 22, MARGE = 10 * MM;
  var COMP = ['Chercher', 'Modéliser', 'Représenter', 'Raisonner', 'Calculer', 'Communiquer'], NIVX = ['Insuffisant', 'Fragile', 'Satisfaisant', 'Très bon'];
  var CLASSES = [['6eme', '6e'], ['5eme', '5e'], ['4eme', '4e'], ['3eme', '3e'], ['2nde', '2nde'], ['1erestc', '1re TC'], ['1erespe', '1re spé']];
  var CHOIX = { decimaux: 1, diviseurs: 1, imagelire: 1, droite: 1, variations: 1, colineaires: 1, symetrie: 1 };   // sans les propositions, la question n'a pas de sens
  var ICO = {
    annuler: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3', retablir: 'M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3', gauche: 'M4 6h16M4 11h10M4 16h16M4 21h10', centre: 'M4 6h16M7 11h10M4 16h16M7 21h10', droite: 'M4 6h16M10 11h10M4 16h16M10 21h10', justifie: 'M4 6h16M4 11h16M4 16h16M4 21h16',
    puces: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01', lettres: 'M10 6h10M10 12h10M10 18h10M4 9l1.5-4L7 9M4.4 8h2.2M4 14h2a1 1 0 0 1 0 2H4zm0 2h2.4a1 1 0 0 1 0 2H4z', nombres: 'M10 6h10M10 12h10M10 18h10M4 5l1.5-1v5M4 14.5c0-2 3-2 3 0 0 1-3 2.5-3 3.500h3', couleur: 'M7 16l5-12 5 12M9 12h6', surligne: 'M5 20h14M8 16l-1-3 8-9 4 4-8 9z', gomme: 'M7 20h12M5 15l9-10 6 6-7 8H8z',
    tableau: 'M4 5h16v14H4zM4 10h16M4 15h16M10 5v14M15 5v14', image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01', formule: 'M18 5H7l6 7-6 7h11', figure: 'M4 19L12 5l8 14zM12 5v14', symbole: 'M12 4v7M8.500 7.500h7M8 18h8M12 15v.01M12 21v.01', fiche: 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7', starter: 'M13 3L5 14h6l-1 7 8-11h-6z', prete: 'M5 5h14v14H5zM9 9h.01M15 15h.01M12 12h.01M15 9h.01M9 15h.01',
    question: 'M5 5h.01M9 5h11M9 10h11M4 16h16M4 20h16', exo: 'M4 5h10M4 10h16M4 15h16M4 20h12', lignes: 'M4 7h16M4 12h16M4 17h16', cadre: 'M4 5h16v14H4z', carreaux: 'M4 4h16v16H4zM4 9.300h16M4 14.600h16M9.300 4v16M14.600 4v16', cols: 'M4 5h7v14H4zM14 5h6v14h-6z', comp: 'M4 5h16v14H4zM4 10h16M10 5v14M13 14l1.500 1.500L18 12.500', saut: 'M5 4h14v5H5zM5 20h14v-5H5zM3 12h2M8 12h2M14 12h2M19 12h2', nom: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-5 4-7 8-7s8 2 8 7', chercher: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5'
  };
  var svg = function (k) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICO[k] + '"/></svg>'; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var copie = function (x) { return JSON.parse(JSON.stringify(x)); };
  var el = function (t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  var nomClasse = function (c) { return (CLASSES.filter(function (x) { return x[0] === c; })[0] || ['', ''])[1]; };
  var nb = function (x) { return String(x).replace('.', ','); };
  var minut; function dit(t) { var d = $('#dit'); d.textContent = t; d.hidden = false; clearTimeout(minut); minut = setTimeout(function () { d.hidden = true; }, 3400); }
  function katexDans(e, tex) { try { katex.render(tex, e, { throwOnError: false, strict: false }); } catch (x) { e.textContent = tex; } }

  /* ═════ Les briques du document ═════ */
  var T = function (t, m) { return m ? { type: 'text', text: t, marks: m } : { type: 'text', text: t }; };
  var P = function () { var c = Array.prototype.slice.call(arguments).filter(Boolean); return c.length ? { type: 'paragraph', content: c } : { type: 'paragraph' }; };
  var LIGNES = function (n, g) { return { type: 'lignes', attrs: { n: n, genre: g || 'lignes' } }; };

  /* Le corps d'un bloc réutilise les blocs courants ; « bande », « exo » et « saut » restent au premier niveau. */
  var Doc = X.Node.create({ name: 'doc', topNode: true, content: 'bande? (block|exo|question|duo|saut|corrige)+' });
  var Bande = X.Node.create({ name: 'bande', content: '(block|exo|question|duo)+', isolating: true, defining: true, selectable: false, parseHTML: function () { return [{ tag: 'div.bande' }]; }, renderHTML: function () { return ['div', { class: 'bande' }, 0]; } });
  var Tete = X.Node.create({ name: 'tete', group: 'block', content: 'teteg teted', isolating: true, parseHTML: function () { return [{ tag: 'div.tete' }]; }, renderHTML: function () { return ['div', { class: 'tete' }, 0]; } });
  var TeteG = X.Node.create({ name: 'teteg', content: 'inline*', isolating: true, parseHTML: function () { return [{ tag: 'div.teteg' }]; }, renderHTML: function () { return ['div', { class: 'teteg' }, 0]; } });
  var TeteD = X.Node.create({ name: 'teted', content: 'inline*', isolating: true, parseHTML: function () { return [{ tag: 'div.teted' }]; }, renderHTML: function () { return ['div', { class: 'teted' }, 0]; } });
  var Auto = X.Node.create({ name: 'auto', group: 'inline', inline: true, atom: true, addAttributes: function () { return { k: { default: 'version', parseHTML: function (e) { return e.dataset.auto; }, renderHTML: function (a) { return { 'data-auto': a.k }; } } }; }, parseHTML: function () { return [{ tag: 'span[data-auto]' }]; },
    renderHTML: function (o) { var v = o.HTMLAttributes['data-auto']; return ['span', o.HTMLAttributes, v === 'total' ? nb(total()) : 'Version ' + lettre(this.editor)]; } });
  var Nom = X.Node.create({ name: 'nom', group: 'block', atom: true, parseHTML: function () { return [{ tag: 'div.nom' }]; }, renderHTML: function () { return ['div', { class: 'nom' }, 'Nom, prénom\u00a0:', ['span'], 'Classe\u00a0:', ['span', { class: 'c' }]]; } });
  var Comp = X.Node.create({ name: 'comp', group: 'block', atom: true, addAttributes: function () { return { l: { default: ['Raisonner', 'Calculer', 'Communiquer'], parseHTML: function (e) { return (e.dataset.l || '').split('|').filter(Boolean); }, renderHTML: function (a) { return { 'data-l': a.l.join('|') }; } } }; }, parseHTML: function () { return [{ tag: 'div.comp' }]; },
    renderHTML: function (o) { var l = o.node.attrs.l; return ['div', X.mergeAttributes(o.HTMLAttributes, { class: 'comp' }), ['table', ['tbody', ['tr', ['td', 'Compétences']].concat(NIVX.map(function (n) { return ['td', n]; }))].concat(l.map(function (x) { return ['tr', ['td', x]].concat(NIVX.map(function () { return ['td', '']; })); }))]]; },
    addNodeView: function () {
      return function (o) {
        var d = el('div'), n;
        function f(x) { n = x; d.className = 'comp' + (d.classList.contains('ProseMirror-selectednode') ? ' ProseMirror-selectednode' : ''); d.innerHTML = '<table><tbody><tr><td>Compétences</td>' + NIVX.map(function (k) { return '<td>' + k + '</td>'; }).join('') + '</tr>' + x.attrs.l.map(function (k, i) { return '<tr><td><button type="button" class="kc" tabindex="-1" data-i="' + i + '" title="Changer cette compétence">' + esc(k) + '</button></td><td></td><td></td><td></td><td></td></tr>'; }).join('') + '</tbody></table><button type="button" class="kp" tabindex="-1" data-i="-1">+ compétence</button>'; }
        f(o.node); d.onmousedown = function (e) { if (e.target.closest('button')) { e.preventDefault(); e.stopPropagation(); } };
        d.onclick = function (e) { var b = e.target.closest('button'); if (b) menuComp(b, o.editor, o.getPos(), +b.dataset.i); };
        return { dom: d, update: function (x) { if (x.type !== n.type) return false; if (x.attrs.l.join('|') !== n.attrs.l.join('|')) f(x); n = x; return true; }, stopEvent: function (e) { return !!(e.target.closest && e.target.closest('button')); }, ignoreMutation: function () { return true; } };
      };
    } });
  /* Menu d'une compétence : la remplacer, en écrire une, l'enlever. i = -1 : en ajouter une. */
  function menuComp(b, ed, pos, i) {
    var n = ed.state.doc.nodeAt(pos); if (!n || n.type.name !== 'comp') return; var l = n.attrs.l, libres = COMP.concat(COMPERSO).filter(function (k, j, t) { return l.indexOf(k) < 0 && t.indexOf(k) === j; });
    var mettre = function (v) { fermerMenu(); v = String(v || '').replace(/[|]/g, ' ').trim().slice(0, 70); var L = l.slice(); if (i < 0) { if (v) L.push(v); } else if (v) L[i] = v; else L.splice(i, 1); if (v && COMP.indexOf(v) < 0 && COMPERSO.indexOf(v) < 0) { COMPERSO = [v].concat(COMPERSO).slice(0, 8); try { localStorage.setItem('mel-test-comp', JSON.stringify(COMPERSO)); } catch (e) {} } ed.commands.command(function (c) { c.tr.setNodeAttribute(pos, 'l', L); return true; }); };
    var m = menu(b, libres.map(function (k) { return '<button type="button" class="mc" data-k="' + esc(k) + '">' + esc(k) + '</button>'; }).join('') + '<label class="ecrire">' + (i < 0 ? 'Ou écrire la vôtre' : 'Ou écrire') + '<span><input type="text" maxlength="70" value="' + (i < 0 ? '' : esc(l[i])) + '"><button type="button" class="ok">OK</button></span></label>' + (i < 0 ? '' : '<button type="button" class="mc sup" data-k="">Enlever cette compétence</button>')), z = m.querySelector('input');
    m.onclick = function (e) { var c = e.target.closest('button'); if (!c) return; if (c.className === 'ok') { if (z.value.trim()) mettre(z.value); } else mettre(c.dataset.k); }; z.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); if (z.value.trim()) mettre(z.value); } if (e.key === 'Escape') fermerMenu(); };
  }
  var COMPERSO = []; try { COMPERSO = JSON.parse(localStorage.getItem('mel-test-comp') || '[]').filter(function (x) { return typeof x === 'string'; }); } catch (e) {}
  var Saut = X.Node.create({ name: 'saut', atom: true, parseHTML: function () { return [{ tag: 'div.saut' }]; }, renderHTML: function () { return ['div', { class: 'saut' }]; } });
  var Lignes = X.Node.create({ name: 'lignes', group: 'block', atom: true,
    addAttributes: function () { return { n: { default: 6, parseHTML: function (e) { return +e.dataset.n || 6; }, renderHTML: function (a) { return { 'data-n': a.n }; } }, genre: { default: 'lignes', parseHTML: function (e) { return e.dataset.g || 'lignes'; }, renderHTML: function (a) { return { 'data-g': a.genre }; } } }; },
    parseHTML: function () { return [{ tag: 'div.lignes' }]; }, renderHTML: function (o) { return ['div', X.mergeAttributes(o.HTMLAttributes, { class: 'lignes ' + o.node.attrs.genre })]; },
    addNodeView: function () {
      return function (o) {
        var d = el('div'), n, reg = el('span', 'reg', '<button type="button" tabindex="-1" data-l="-1" title="Enlever une ligne" aria-label="Enlever une ligne">−</button><button type="button" tabindex="-1" data-l="1" title="Ajouter une ligne (Ctrl+Entrée)">+ ligne</button>'), tire = el('span', 'etire'); tire.title = 'Tirer pour ajouter ou enlever des lignes';
        function peindre(node, deco) {
          n = node; var g = d.classList.contains('ProseMirror-selectednode'); d.className = 'lignes ' + node.attrs.genre + (g ? ' ProseMirror-selectednode' : ''); compter(node.attrs.n);
          var c = {}; deco.forEach(function (x) { if (x.spec && x.spec.coupes) c = x.spec.coupes; });
          d.querySelectorAll('i').forEach(function (l, i) { l.style.marginTop = c[i] ? c[i] + 'px' : ''; });
        }
        function compter(k) { if (!reg.parentNode) { d.appendChild(tire); d.appendChild(reg); } while (d.childNodes.length - 2 > k) tire.previousSibling.remove(); while (d.childNodes.length - 2 < k) d.insertBefore(el('i'), tire); }
        function poserN(k) { o.editor.commands.command(function (c) { c.tr.setNodeAttribute(o.getPos(), 'n', Math.max(1, Math.min(60, k))); return true; }); }
        reg.onmousedown = function (e) { e.preventDefault(); e.stopPropagation(); }; reg.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (n.attrs.n + +b.dataset.l < 1) o.editor.commands.command(function (c) { var p = o.getPos(), f = c.tr.doc.resolve(p); if (f.parent.childCount < 2) return false; c.tr.delete(p, p + 1); return true; }); else poserN(n.attrs.n + +b.dataset.l); };
        tire.onpointerdown = function (e) { e.preventDefault(); e.stopPropagation(); var y0 = e.clientY, n0 = n.attrs.n, k = n0, h = (d.querySelector('i').offsetHeight || 30) * zoom; tire.setPointerCapture(e.pointerId); tire.onpointermove = function (v) { k = Math.max(1, Math.min(60, n0 + Math.round((v.clientY - y0) / h))); compter(k); }; tire.onpointerup = tire.onpointercancel = function () { tire.onpointermove = tire.onpointerup = tire.onpointercancel = null; if (k !== n0) poserN(k); }; };
        peindre(o.node, o.decorations);
        return { dom: d, stopEvent: function (e) { return reg.contains(e.target) || e.target === tire; }, update: function (node, deco) { if (node.type !== n.type) return false; peindre(node, deco); return true; }, ignoreMutation: function () { return true; } };
      };
    } });
  var Exo = X.Node.create({ name: 'exo', content: 'inline*', defining: true, addAttributes: function () { return { pts: { default: 0, parseHTML: function (e) { return +e.dataset.pts || 0; }, renderHTML: function (a) { return { 'data-pts': a.pts }; } } }; }, parseHTML: function () { return [{ tag: 'div.exo', contentElement: '.t' }]; }, renderHTML: function (o) { return ['div', X.mergeAttributes(o.HTMLAttributes, { class: 'exo' }), ['span', { class: 'n' }], ['span', { class: 't' }, 0]]; },
    addNodeView: function () { return function (o) { var d = el('div', 'exo', '<span class="n" contenteditable="false"></span><span class="t"></span><span class="p" contenteditable="false"></span>'), t = d.querySelector('.t'), n; function f(x) { n = x; t.classList.toggle('sansrien', !x.content.size); d.querySelector('.p').textContent = x.attrs.pts ? nb(x.attrs.pts) + (x.attrs.pts > 1 ? ' points' : ' point') : ''; } f(o.node); return { dom: d, contentDOM: t, update: function (x) { if (x.type !== n.type) return false; f(x); return true; }, ignoreMutation: function (m) { return m.type !== 'selection' && !t.contains(m.target); } }; }; } });
  var att = function (d) { return { default: d, rendered: false }; };
  var Question = X.Node.create({ name: 'question', content: 'block+ corrige?', defining: true, addAttributes: function () { return { pts: { default: 0, parseHTML: function (e) { return +e.dataset.pts || 0; }, renderHTML: function (a) { return { 'data-pts': a.pts }; } }, src: att(''), notion: att(null), b: att(null) }; },
    parseHTML: function () { return [{ tag: 'div.q', contentElement: '.q-c' }]; }, renderHTML: function (o) { return ['div', X.mergeAttributes(o.HTMLAttributes, { class: 'q' }), ['span', { class: 'n' }], ['div', { class: 'q-c' }, 0]]; },
    addNodeView: function () {
      return function (o) {
        var d = el('div', 'q', '<span class="n" contenteditable="false"></span><div class="q-c"></div><span class="p" contenteditable="false"></span><button type="button" class="plus" contenteditable="false" tabindex="-1">Ajouter la correction</button>'), c = d.querySelector('.q-c'), n;
        function f(x) { n = x; d.querySelector('.p').textContent = x.attrs.pts ? '/ ' + nb(x.attrs.pts) : ''; d.querySelector('.plus').style.display = x.lastChild.type.name === 'corrige' ? 'none' : ''; }
        f(o.node);
        d.querySelector('.plus').onmousedown = function (e) { e.preventDefault(); ajouterCorrection(o.editor, o.getPos()); };
        return { dom: d, contentDOM: c, update: function (x) { if (x.type !== n.type) return false; f(x); return true; }, ignoreMutation: function (m) { return m.type !== 'selection' && !c.contains(m.target); } };
      };
    } });
  /* Deux questions côte à côte, séparées par un trait. Quand il n'en reste qu'une, elle reprend toute la largeur. */
  var Duo = X.Node.create({ name: 'duo', content: 'question{1,2}', selectable: false, parseHTML: function () { return [{ tag: 'div.duo' }]; }, renderHTML: function () { return ['div', { class: 'duo' }, 0]; },
    addProseMirrorPlugins: function () {
      return [new X.Plugin({ key: new X.PluginKey('duo'), appendTransaction: function (T1, a, e) {
        if (!T1.some(function (t) { return t.docChanged; })) return null; var L = [], tr = e.tr; e.doc.descendants(function (n, p) { if (n.type.name === 'duo') { if (n.childCount < 2) L.push([p, n]); return false; } return n.type.name === 'bande'; });
        L.reverse().forEach(function (x) { var pt = e.selection.from; tr.replaceWith(x[0], x[0] + x[1].nodeSize, x[1].firstChild); if (pt > x[0] && pt < x[0] + x[1].nodeSize) try { tr.setSelection(X.TextSelection.near(tr.doc.resolve(Math.max(x[0] + 1, pt - 1)))); } catch (z) {} }); return L.length ? tr : null;
      } })];
    } });
  var Corrige = X.Node.create({ name: 'corrige', content: 'block+', isolating: true, defining: true, parseHTML: function () { return [{ tag: 'div.corrige' }]; }, renderHTML: function () { return ['div', { class: 'corrige' }, 0]; } });
  var Cols = X.Node.create({ name: 'cols', group: 'block', content: 'col col', isolating: true, addAttributes: function () { return { r: { default: 1, parseHTML: function (e) { return +e.dataset.r || 1; }, renderHTML: function (a) { return { 'data-r': a.r }; } } }; }, parseHTML: function () { return [{ tag: 'div.cols' }]; }, renderHTML: function (o) { return ['div', X.mergeAttributes(o.HTMLAttributes, { class: 'cols' }), 0]; } });
  var Col = X.Node.create({ name: 'col', content: 'block+', isolating: true, parseHTML: function () { return [{ tag: 'div.col' }]; }, renderHTML: function () { return ['div', { class: 'col' }, 0]; } });
  var Maths = X.Node.create({ name: 'maths', group: 'inline', inline: true, atom: true, addAttributes: function () { return { tex: { default: '', parseHTML: function (e) { return e.dataset.tex; }, renderHTML: function (a) { return { 'data-tex': a.tex }; } } }; }, parseHTML: function () { return [{ tag: 'span.m[data-tex]' }]; }, renderHTML: function (o) { return ['span', X.mergeAttributes(o.HTMLAttributes, { class: 'm' })]; }, renderText: function (o) { return '$' + o.node.attrs.tex + '$'; },
    addNodeView: function () { return function (o) { var d = el('span', 'm'), n; function f(x) { n = x; katexDans(d, grand(x.attrs.tex)); } f(o.node); d.title = 'Double-cliquez pour modifier'; d.ondblclick = function () { ouvrirFormule(o.node === n ? n : n, o.getPos()); }; return { dom: d, update: function (x) { if (x.type !== n.type) return false; if (x.attrs.tex !== n.attrs.tex) f(x); n = x; return true; }, ignoreMutation: function () { return true; } }; }; },
    addInputRules: function () { var t = this.type; return [new X.InputRule({ find: /\$([^$\s][^$]*)\$$/, handler: function (o) { o.state.tr.replaceWith(o.range.from, o.range.to, t.create({ tex: o.match[1].trim() })); } })]; } });
  var grand = function (t) { return /\\frac/.test(t) && !/displaystyle/.test(t) ? '\\displaystyle ' + t : t; };
  var Img = X.Node.create({ name: 'image', group: 'block', atom: true, draggable: true,
    addAttributes: function () { return { src: { default: '' }, mm: { default: 60, parseHTML: function (e) { return +e.dataset.mm || 60; }, renderHTML: function (a) { return { 'data-mm': a.mm }; } }, ratio: { default: 1, parseHTML: function (e) { return +e.dataset.ratio || 1; }, renderHTML: function (a) { return { 'data-ratio': a.ratio }; } }, al: { default: 'c' }, d: att(null) }; },
    parseHTML: function () { return [{ tag: 'img[src^="data:image/"]' }]; }, renderHTML: function (o) { return ['img', o.HTMLAttributes]; },
    addNodeView: function () {
      return function (o) {
        var d = el('div', 'img', '<span><img alt=""><i class="tire"></i></span>'), s = d.firstChild, n;
        function f(x) { n = x; d.className = 'img ' + x.attrs.al; if (s.firstChild.getAttribute('src') !== x.attrs.src) s.firstChild.src = x.attrs.src; s.style.width = x.attrs.mm + 'mm'; s.firstChild.style.aspectRatio = 1 / x.attrs.ratio; }
        f(o.node);
        s.lastChild.onpointerdown = function (e) {
          e.preventDefault(); e.stopPropagation(); var x0 = e.clientX, m0 = n.attrs.mm, k = (n.attrs.al === 'c' ? 2 : 1) / (MM * zoom), t = this; t.setPointerCapture(e.pointerId); var mm = m0;
          t.onpointermove = function (v) { mm = Math.max(10, Math.min(183, Math.round(m0 + (v.clientX - x0) * k * (n.attrs.al === 'd' ? -1 : 1)))); s.style.width = mm + 'mm'; };
          t.onpointerup = function () { t.onpointermove = t.onpointerup = null; o.editor.commands.command(function (c) { c.tr.setNodeAttribute(o.getPos(), 'mm', mm); return true; }); };
        };
        d.ondblclick = function () { if (n.attrs.d) modifierFigure(o.getPos(), n); };
        return { dom: d, update: function (x) { if (x.type !== n.type) return false; f(x); return true; }, stopEvent: function (e) { return e.target.className === 'tire'; }, ignoreMutation: function () { return true; } };
      };
    } });
  var Tab = X.Table.extend({ addAttributes: function () { return { sans: { default: false, parseHTML: function (e) { return e.classList.contains('sansbord'); }, renderHTML: function (a) { return a.sans ? { class: 'sansbord' } : {}; } } }; } });

  /* Typographie : espace insécable avant : ; ? ! », guillemets français, × entre deux nombres */
  var Typo = X.Extension.create({ name: 'typo', addInputRules: function () {
    var r = function (f, g) { return new X.InputRule({ find: f, handler: function (o) { o.state.tr.insertText(g(o.match), o.range.from, o.range.to); } }); };
    return [r(/ ([:;?!»%])$/, function (m) { return '\u00a0' + m[1]; }), r(/<<$/, function () { return '«\u00a0'; }), r(/«\u00a0 $/, function () { return '«\u00a0'; }), r(/[ \u00a0]?>>$/, function () { return '\u00a0»'; }), r(/\.\.\.$/, function () { return '…'; }), r(/(\d) [x*] (\d)$/, function (m) { return m[1] + ' × ' + m[2]; })];
  } });

  /* Touches : Entrée dans une question vide en sort, Retour arrière enlève un bloc, etc. */
  var Touches = X.Extension.create({ name: 'touches', priority: 1000, addKeyboardShortcuts: function () {
    var ed = this.editor;
    return {
      Enter: function () {
        var s = ed.state.selection, f = s.$from; if (!s.empty) return false;
        if (f.parent.type.name === 'exo') { return ed.chain().insertContentAt(f.after(), P()).setTextSelection(f.after() + 1).run(); }
        if (/^tete[gd]$/.test(f.parent.type.name)) return true;
        return false;
      },
      Tab: function () { if (ed.isActive('table')) return false; if (ed.can().sinkListItem('listItem')) return ed.commands.sinkListItem('listItem'); return ed.commands.insertContent('\u2003'); },
      'Shift-Tab': function () { if (ed.isActive('table')) return false; return ed.commands.liftListItem('listItem'); },
      Backspace: function () {
        var s = ed.state.selection, f = s.$from; if (!s.empty || f.parentOffset) return false;
        for (var d = f.depth; d > 0; d--) if (f.node(d).type.name === 'question') break;
        if (d > 0 && f.index(d) === 0 && f.node(d).childCount === 1 && !f.parent.content.size) return ed.commands.command(function (c) { var a = f.before(d); c.tr.delete(a, f.after(d)); c.tr.setSelection(X.TextSelection.near(c.tr.doc.resolve(Math.min(a, c.tr.doc.content.size)), -1)); return true; });
        return false;
      },
      'Mod-m': function () { ouvrirFormule(); return true; }, 'Mod-Enter': function () { ligne(1); return true; }, 'Mod-p': function () { imprimer(); return true; }, 'Mod-s': function () { garder(true); return true; }
    };
  } });

  /* ───── Pages : chaque bloc qui déborde est poussé sur la feuille suivante ───── */
  var clePages = new X.PluginKey('pages');
  var Pages = X.Extension.create({ name: 'pages', addProseMirrorPlugins: function () {
    return [new X.Plugin({ key: clePages, state: { init: function () { return X.DecorationSet.empty; }, apply: function (tr, v) { var m = tr.getMeta(clePages); return m || v.map(tr.mapping, tr.doc); } }, props: { decorations: function (s) { return clePages.getState(s); } } })];
  } });
  function paginer(ed) {
    var v = ed.view, racine = v.dom, corr = racine.closest('.enCorrige') != null, deco = [], pages = 1, poussee = 0, vide = 0, suite = false;
    var haut = function (k) { return k * (PAGE + ECART) + MARGE + (k === 1 ? vide : 0); }, bas = function (k) { return k * (PAGE + ECART) + PAGE - MARGE; };
    var R = racine.getBoundingClientRect(), ech = R.width / racine.offsetWidth || 1;
    var anciens = {}; clePages.getState(ed.state).find().forEach(function (d) { anciens[d.from] = d.spec; });
    var faits = 0;                                            // hauteur des poussées déjà en place avant le bloc mesuré
    var L = [];                                               // blocs insécables, dans l'ordre : {pos, node, y, h, titre}
    function voir(node, pos, bloc) {
      var d = v.nodeDOM(pos); if (!d || d.nodeType !== 1) return; var o = anciens[pos], dedans = 0;
      if (o && o.pousse) faits += o.pousse;
      if (node.type.name === 'question' || (node.type.name === 'corrige' && corr)) { var p = pos + 1, prem = true; L.push({ pos: pos, node: node, ouvre: 1 }); node.forEach(function (c, off) { voir(c, p + off, prem ? pos : null); prem = false; }); return; }
      if (node.type.name === 'corrige') return;
      if (corr && node.type.name === 'lignes') return;
      var b = d.getBoundingClientRect(), y = (b.top - R.top) / ech - faits;
      if (o && o.coupes) for (var k in o.coupes) dedans += o.coupes[k];
      L.push({ pos: pos, node: node, y: y, h: b.height / ech - dedans, de: bloc }); faits += dedans;
    }
    ed.state.doc.forEach(function (n, off) { voir(n, off, null); });
    if (ed.state.doc.firstChild.type.name === 'bande') { var B = L.filter(function (x) { return x.node.type.name === 'bande'; })[0]; if (B) vide = B.h; }
    var k = 0, poss = {}, debut = 0;                          // debut : rang du premier bloc de la page
    var ajoute = function (pos, px) { poss[pos] = (poss[pos] || 0) + px; poussee += px; };
    for (var i = 0; i < L.length; i++) {
      var x = L[i]; if (x.ouvre) continue; var y = x.y + poussee, nom = x.node.type.name, coupes = null;
      if (nom === 'saut') { suite = true; continue; }
      var ligne = nom === 'lignes' ? x.h / x.node.attrs.n : 0;
      if (suite || (y + (ligne ? Math.min(2, x.node.attrs.n) * ligne : x.h) > bas(k) + .5 && i > debut)) {
        var j = i;
        if (!suite) while (j - 1 > debut && !L[j - 1].ouvre ? colle(L[j - 1], L[j]) : j - 1 > debut && L[j - 1].ouvre) j--;        // un énoncé ne reste pas seul en bas de page
        while (L[j].ouvre && j < i) j++;
        var c = L[j], yc = c.y + poussee; k++; var cible = c.de != null ? premier(L, j) : c.pos;
        ajoute(cible, haut(k) - yc); debut = j; suite = false; if (j < i) { i = j - 1; continue; } y = x.y + poussee;
      }
      if (ligne) {
        var fin = x.node.attrs.n, acc = 0; coupes = {};
        for (var q = 0; q < fin; q++) { var yl = y + acc + q * ligne; if (yl + ligne > bas(k) + .5) { k++; var s = haut(k) - yl; coupes[q] = s; acc += s; } }
        if (acc) { deco.push([x.pos, x.node, { coupes: coupes }]); poussee += acc; }
      }
    }
    pages = k + 1;
    L.forEach(function (x) { if (poss[x.pos]) { deco.push([x.pos, x.node, { pousse: poss[x.pos] }]); } });
    var D = deco.map(function (d) { return X.Decoration.node(d[0], d[0] + d[1].nodeSize, d[2].pousse ? { style: '--pousse:' + d[2].pousse + 'px' } : {}, d[2]); });
    var sig = JSON.stringify(deco.map(function (d) { return [d[0], d[2]]; }));
    if (sig !== ed.sigPages) { ed.sigPages = sig; v.dispatch(v.state.tr.setMeta(clePages, X.DecorationSet.create(v.state.doc, D)).setMeta('addToHistory', false)); }
    ed.nbPages = pages; ed.vide = vide;
    return pages;
  }
  function premier(L, j) { while (j && L[j - 1].ouvre) j--; return L[j].pos; }                                                   // premier bloc d'une question : c'est la question qu'on pousse
  function colle(a, b) { return a.node.type.name === 'exo' || a.node.type.name === 'heading' || (a.node.type.name === 'paragraph' && /^(table|image|bulletList|orderedList)$/.test(b.node.type.name) && /[:.]\s*$/.test(a.node.textContent)) || (b.node.type.name === 'lignes' && /^(paragraph|image|table|bulletList|orderedList|cols)$/.test(a.node.type.name)); }

  /* ═════ Documents ═════ */
  var db = new Promise(function (ok) { try { var r = indexedDB.open('mel-tests', 1); r.onupgradeneeded = function () { r.result.createObjectStore('docs', { keyPath: 'id' }); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { ok(null); }; } catch (e) { ok(null); } });
  function base(mode, f) { return db.then(function (d) { return new Promise(function (ok, non) { if (!d) return non(); var t = d.transaction('docs', mode), r = f(t.objectStore('docs')); t.oncomplete = function () { ok(r && r.result); }; t.onerror = t.onabort = non; }); }); }
  var tous = function () { return base('readonly', function (s) { return s.getAll(); }).then(function (l) { return l.sort(function (a, b) { return b.maj - a.maj; }); }); };
  function teteDoc(g, d) { return { type: 'tete', content: [{ type: 'teteg', content: g ? [T(g)] : [] }, { type: 'teted', content: d }] }; }
  function modele(k, cl) {
    var c = nomClasse(cl), V = { type: 'auto', attrs: { k: 'version' } };
    var vide = function () { return { type: 'question', attrs: { pts: 0 }, content: [P(), LIGNES(6)] }; };
    var deux = function () { return { type: 'duo', content: [vide2(), vide2()] }; }, vide2 = function () { return { type: 'question', attrs: { pts: 0 }, content: [P(), LIGNES(2, 'serre')] }; };
    if (k === 'vide') return { type: 'doc', content: [P()] };
    if (k === 'feuille') return { type: 'doc', content: [teteDoc('Feuille d\'exercices', [T(c)]), { type: 'exo' }, P()] };
    var corps = [teteDoc('Test', [T(c + ' · '), V, T(' · calculatrice autorisée')]), { type: 'nom' }, { type: 'comp' }].concat(k === 'test' ? [deux()] : [], [vide()]);
    if (k === 'test') return { type: 'doc', content: corps };
    return { type: 'doc', content: [{ type: 'bande', content: [teteDoc('Test : questions courtes', [T(c + ' · '), V, T(' · calculatrice interdite')]), { type: 'nom' }, { type: 'comp', attrs: { l: ['Calculer'] } }, deux()] }].concat(corps) };
  }
  var D = null, ver = 'A', cor = false, zoom = 1, auto = true, ED = {};                    // D : { id, classe, ab, A, B (null : suit A), maj }
  function lettre(ed) { return ed && ed === ED.B ? 'B' : 'A'; }
  var E = function () { return ED[ver]; };
  function total() { var s = 0, d = ED.A && ED.A.state.doc; if (d) d.descendants(function (n) { if (n.type.name === 'question' || n.type.name === 'exo') s += n.attrs.pts || 0; return n.type.name !== 'question'; }); return s; }
  function texteDe(j) { return !j ? '' : j.text || (j.content || []).map(texteDe).join(''); }
  function nomDe(d) { var t = ''; (function va(j) { if (t) return; if (j.type === 'teteg' || j.type === 'exo' || j.type === 'heading' || j.type === 'paragraph') t = texteDe(j).trim(); (j.content || []).forEach(va); })({ content: (d.A.content || []).slice().sort(function (a, b) { return (a.type === 'bande') - (b.type === 'bande'); }) }); return (nomClasse(d.classe) + ' · ' + (t || 'Sans titre')).slice(0, 90); }

  /* Version B : la version A, avec d'autres nombres pour les questions qui en ont, et la bande dans l'autre sens */
  function versB(a) {
    a = copie(a);
    (function va(j) {
      if (!j.content) return;
      j.content = j.content.map(function (c) { return c.type === 'question' && c.attrs && c.attrs.b ? Object.assign({}, c, { content: garderLignes(c, copie(c.attrs.b)) }) : c; });
      if (j.type === 'bande') { var Q = []; j.content.forEach(function (c) { if (c.type === 'question') Q.push(c); if (c.type === 'duo') Q = Q.concat(c.content); }); Q.reverse(); j.content = j.content.map(function (c) { return c.type === 'question' ? Q.shift() : c.type === 'duo' ? { type: 'duo', content: c.content.map(function () { return Q.shift(); }), retourne: 1 } : c; }); }
      if (j.type === 'duo') { if (!j.retourne) j.content.reverse(); delete j.retourne; }
      j.content.forEach(va);
    })(a);
    return a;
  }
  function garderLignes(q, b) { var l = q.content.filter(function (c) { return c.type === 'lignes'; }), i = b.map(function (c) { return c.type; }).indexOf('corrige'); return i < 0 ? b.concat(l) : b.slice(0, i).concat(l, b.slice(i)); }

  /* ═════ Éditeurs ═════ */
  var plan = $('#feuilles');
  function fabriquer(v) {
    var c = el('div', 'cadre-f' + (v === 'B' ? ' horsvue' : '')), f = el('div', 'feuille'); c.dataset.v = v; c.appendChild(f); f.appendChild(el('div', 'fonds')); plan.appendChild(c);
    var hote = el('div'); f.appendChild(hote);
    var ed = new X.Editor({ element: hote, content: { type: 'doc', content: [P()] },
      extensions: [X.StarterKit.configure({ document: false, dropcursor: { color: '#6b3fa0', width: 2 }, trailingNode: false, codeBlock: false, horizontalRule: false, link: false, heading: { levels: [1, 2, 3] } }), Doc, Bande, Tete, TeteG, TeteD, Auto, Nom, Comp, Saut, Lignes, Exo, Question, Duo, Corrige, Cols, Col, Maths, Img,
        Tab.configure({ resizable: true, cellMinWidth: 30 }), X.TableRow, X.TableHeader, X.TableCell, X.TextStyle, X.Color, X.FontFamily, X.FontSize, X.Highlight.configure({ multicolor: true }), X.Subscript, X.Superscript, X.TextAlign.configure({ types: ['paragraph', 'heading'] }), Typo, Touches, Pages],
      editorProps: { attributes: { class: 'papier', spellcheck: 'true', lang: 'fr', role: 'textbox', 'aria-multiline': 'true', 'aria-label': 'Feuille, version ' + v }, handlePaste: coller, handleDrop: deposer, transformPastedHTML: function (h) { return F.nettoyerColle(h); } },
      onUpdate: function (o) { if (muet) return; if (v === 'B') D.B = 1; aFaire(); }, onSelectionUpdate: function () { if (!muet && ED[ver]) { barre(); } }, onFocus: function () { barre(); } });
    return ed;
  }
  var muet = false;
  function poser(ed, json) {                                   // un état neuf : « Annuler » ne remonte pas dans le document précédent
    muet = true; try { var s = ed.state; ed.view.updateState(s.constructor.create ? s.constructor.create({ schema: ed.schema, doc: ed.schema.nodeFromJSON(json), plugins: s.plugins }) : s); } finally { muet = false; } ed.sigPages = null;
  }
  var att1; function aFaire() { clearTimeout(att1); att1 = setTimeout(suivre, 60); }
  function suivre() { auB(); pages(); barre(); garder(); }
  function auB() { if (D.ab && !D.B) poser(ED.B, versB(ED.A.getJSON())); }
  function pages() {
    ['A', 'B'].forEach(function (v) {
      if (v === 'B' && !D.ab) return; var ed = ED[v], n = paginer(ed), c = ed.view.dom.closest('.cadre-f'), f = c.querySelector('.fonds');
      if (paginerEncore(ed)) n = paginer(ed);
      if (f.dataset.k !== n + '|' + Math.round(ed.vide)) { f.dataset.k = n + '|' + Math.round(ed.vide); f.innerHTML = ''; for (var i = 0; i < n; i++) { var p = el('div', 'fond'); p.style.top = i * (PAGE + ECART) + 'px'; if (i === 1 && ed.vide) p.innerHTML = '<div class="vide" style="height:' + (ed.vide + MARGE) + 'px">derrière la bande : laissé vide</div>'; f.appendChild(p); } }
      taille(c, ed);
    });
    var t = total(), n = E().nbPages; $('#compte').textContent = n + (n > 1 ? ' pages' : ' page') + (t ? ' · ' + nb(t) + (t > 1 ? ' points' : ' point') : '') + (E().vide > 215 * MM ? ' · la bande est trop haute' : '');
    document.querySelectorAll('[data-auto=total]').forEach(function (e) { e.textContent = nb(t); });
  }
  function paginerEncore(ed) { var a = ed.sigPages; paginer(ed); return a !== ed.sigPages; }
  function taille(c, ed) { var h = ed.nbPages * PAGE + (ed.nbPages - 1) * ECART; c.style.width = 210 * MM * zoom + 'px'; c.style.height = h * zoom + 'px'; c.querySelector('.feuille').style.transform = 'scale(' + zoom + ')'; }
  function zoomer(z) { auto = z == null; var l = plan.clientWidth - (innerWidth < 900 ? 16 : 36); zoom = auto ? Math.min(1.35, Math.max(.35, l / (210 * MM))) : Math.max(.35, Math.min(2.5, z)); $('#zV').textContent = Math.round(zoom * 100) + ' %'; ['A', 'B'].forEach(function (v) { if (ED[v] && ED[v].nbPages) taille(ED[v].view.dom.closest('.cadre-f'), ED[v]); }); }
  function montrer(v, c) {
    ver = v; cor = c; document.body.classList.toggle('enCorrige', c);
    $('#segV').hidden = !D.ab; $('#segV').innerHTML = ['A', 'B'].map(function (x) { return '<button type="button" data-ver="' + x + '" aria-pressed="' + (x === v) + '">Version ' + x + '</button>'; }).join('');
    document.querySelectorAll('#segC button').forEach(function (b) { b.setAttribute('aria-pressed', (b.dataset.c === '1') === c); });
    document.querySelectorAll('.cadre-f').forEach(function (e) { e.classList.toggle('horsvue', e.dataset.v !== v); });
    dessinInfoB(); pages(); barre();
  }
  function dessinInfoB() { var i = $('#infoB'); i.hidden = ver !== 'B'; if (ver === 'B') i.innerHTML = D.B ? 'La version B a été modifiée à part : elle ne suit plus la version A. <button type="button" id="bRefaire">Repartir de la version A</button>' : 'La version B suit la version A toute seule, avec d\'autres nombres quand la question le permet. Si vous écrivez ici, elle devient indépendante.'; }
  var att2; function garder(tout) {
    D.A = ED.A.getJSON(); if (D.B) D.B = ED.B.getJSON(); $('#nomDoc').textContent = nomDe(D); if (ver === 'B') dessinInfoB();
    clearTimeout(att2); att2 = setTimeout(function () { D.maj = Date.now(); D.nom = nomDe(D); base('readwrite', function (s) { return s.put(copie(D)); }).then(function () { $('#etat').textContent = 'Enregistré'; }, function () { $('#etat').textContent = 'Non enregistré : la mémoire du navigateur est pleine ou bloquée'; }); }, tout ? 0 : 500);
  }
  function ouvrir(d) { D = d; poser(ED.A, d.A); if (d.B) poser(ED.B, d.B); auB(); gauche(); montrer('A', false); $('#nomDoc').textContent = nomDe(D); $('#etat').textContent = ''; plan.scrollTop = 0; try { localStorage.setItem('mel-test-ouvert', d.id); } catch (e) {} }
  var ident = function () { return 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); };
  function creer(k, cl) { ouvrir({ id: ident(), classe: cl, ab: k === 'bande' || k === 'test', A: modele(k, cl), B: null, maj: Date.now() }); garder(true); }

  /* ═════ Insérer ═════ */
  /* Où poser un bloc : à la place d'un paragraphe vide, sinon après l'élément du premier niveau (ou de la bande) où est le curseur */
  function lieu(ed, dansQuestion) {
    var s = ed.state.selection, f = s.$from, d = 0, prof;
    if (s.node && s.node.isBlock && !f.depth) return { a: s.to, b: s.to };
    prof = f.depth && f.node(1).type.name === 'bande' ? 2 : 1;
    if (!f.depth || (prof === 2 && f.depth < 2)) return { a: s.to, b: s.to };
    if (dansQuestion) for (d = f.depth; d > 0; d--) { var p = f.node(d - 1).type.name; if (/^(question|corrige|col|tableCell|tableHeader|doc|bande)$/.test(p)) { var v = f.node(d).type.name === 'paragraph' && !f.node(d).content.size; if (f.node(d).type.name === 'question') continue; return v && /^(question|doc|bande|col|corrige|table.*)$/.test(p) ? { a: f.before(d), b: f.after(d) } : { a: f.after(d), b: f.after(d) }; } }
    var n = f.node(prof), seul = n.type.name === 'paragraph' && !n.content.size, qv = n.type.name === 'question' && !n.textContent && n.childCount <= 2 && n.firstChild.type.name === 'paragraph' && !n.firstChild.content.size;
    return seul || qv ? { a: f.before(prof), b: f.after(prof), qv: qv } : { a: f.after(prof), b: f.after(prof) };
  }
  function inserer(blocs, dansQuestion, entrer) {
    var ed = E(), l = lieu(ed, dansQuestion), tr = ed.state.tr; blocs = [].concat(blocs);
    var N0 = blocs.map(function (b) { return ed.schema.nodeFromJSON(b); });
    /* la feuille se termine toujours par un endroit où écrire */
    try { tr.replaceWith(l.a, l.b, N0); } catch (e) { dit('Impossible à cet endroit : cliquez d\'abord hors du tableau.'); return; }
    var fin = tr.mapping.map(l.b), dern = tr.doc.lastChild;
    if (/^(image|table|cols|lignes|saut|comp|nom)$/.test(dern.type.name)) tr.insert(tr.doc.content.size, ed.schema.nodes.paragraph.create());
    try { tr.setSelection(X.TextSelection.near(tr.doc.resolve(entrer ? l.a + 1 : fin), entrer ? 1 : -1)); } catch (e) {}
    ed.view.dispatch(tr.scrollIntoView()); ed.view.focus(); suivre();
    var n = ed.view.nodeDOM(l.a); if (n && n.scrollIntoView) { var r = n.getBoundingClientRect(), z = plan.getBoundingClientRect(); if (r.top < z.top || r.top > z.bottom - 120) n.scrollIntoView({ block: 'center' }); }
  }
  /* Les questions courtes (Starters, questions toutes prêtes, bande) se rangent toutes seules deux par deux.
     1. une question vide les attend : on la remplit ; 2. la précédente est seule : on se met à côté ; 3. sinon, à la suite. */
  var courte = function (n) { return n.type.name === 'question' && /^(Starter|Question toute)/.test(n.attrs.src || ''); };
  var vierge = function (n) { if (n.type.name !== 'question' || n.textContent) return false; var ok = true; n.descendants(function (x) { if (!/^(paragraph|lignes)$/.test(x.type.name)) ok = false; }); return ok; };
  function poserCourte(q, vide) {
    var ed = E(), doc = ed.state.doc, tr = ed.state.tr, S = ed.schema.nodes, sel = ed.state.selection.from, enBande = doc.firstChild.type.name === 'bande' && (!vide && memo.ou !== 'ici' || dansBande()), par = enBande ? doc.firstChild : doc, base0 = enBande ? 1 : 0, L = [];
    par.forEach(function (n, off) { var p = base0 + off; if (n.type.name === 'question') L.push({ n: n, p: p, seule: 1 }); if (n.type.name === 'duo') n.forEach(function (m, o2) { L.push({ n: m, p: p + 1 + o2, duo: p, fin: p + n.nodeSize }); }); });
    var ici = L.filter(function (x) { return sel > x.p && sel < x.p + x.n.nodeSize; })[0], N1 = ed.schema.nodeFromJSON(q), but, i = L.indexOf(ici);
    var libre = vide ? null : ici && vierge(ici.n) ? ici : L.filter(function (x, k) { return vierge(x.n) && x.duo != null && (!ici || k > i); })[0] || (enBande ? L.filter(function (x) { return vierge(x.n); })[0] : null);
    if (libre) { tr.replaceWith(libre.p, libre.p + libre.n.nodeSize, N1); but = libre.p; }
    else {
      var prec = ici || (enBande || !vide && !L.some(function (x) { return x.p > sel; }) ? L[L.length - 1] : null);
      if (prec && prec.seule && (enBande || courte(prec.n))) { tr.replaceWith(prec.p, prec.p + prec.n.nodeSize, S.duo.create(null, [prec.n, N1])); but = prec.p + 1 + prec.n.nodeSize; }
      else if (prec || enBande) { but = prec ? prec.fin || prec.p + prec.n.nodeSize : 1 + par.content.size; tr.insert(but, N1); }
      else return inserer(q, false, vide);
    }
    try { tr.setSelection(X.TextSelection.near(tr.doc.resolve(but + 1))); } catch (e) {}
    ed.view.dispatch(tr); if (!DL.open) ed.view.focus(); suivre(); var d = ed.view.nodeDOM(but); if (d && d.scrollIntoView) d.scrollIntoView({ block: 'nearest' });
  }
  /* Un test déjà commencé : ses questions de Starter se rangent deux par deux */
  function rangerParDeux() {
    var ed = E(), tr = ed.state.tr, doc = ed.state.doc, paires = [];
    var serre = function (q) { var g = []; q.forEach(function (x) { g.push(x.type.name === 'lignes' && /lignes|serre/.test(x.attrs.genre) ? x.type.create({ n: Math.min(3, x.attrs.n), genre: 'serre' }) : x); }); return q.type.create(q.attrs, g); };
    var faire = function (par, deb) { var attente = null; par.forEach(function (n, o) { if (!courte(n)) { attente = null; return; } if (attente) { paires.push([attente, { n: n, p: deb + o }]); attente = null; } else attente = { n: n, p: deb + o }; }); };
    if (doc.firstChild.type.name === 'bande') faire(doc.firstChild, 1); faire(doc, 0);
    paires.reverse().forEach(function (x) { tr.replaceWith(x[0].p, x[1].p + x[1].n.nodeSize, ed.schema.nodes.duo.create(null, [serre(x[0].n), serre(x[1].n)])); });
    if (paires.length) { ed.view.dispatch(tr); suivre(); dit('Les questions de Starter sont deux par deux.'); } else dit('Il n\'y a pas deux questions de Starter à la suite.');
  }
  /* Une ligne de pointillés de plus (ou de moins) là où est le curseur */
  function ligne(s) {
    var ed = E(), tr = ed.state.tr, c = choisi(), q = parent('question'), l = c && c.node.type.name === 'lignes' ? c : q ? lignesDe(q) : null, garde = c && l === c;
    if (!l && !q) { var f = ed.state.selection.$from, d; for (d = f.depth; d > 0 && !l; d--) { var i = f.index(d - 1), n = f.node(d - 1).maybeChild(i + 1); if (n && n.type.name === 'lignes') l = { node: n, pos: f.after(d) }; if (/^(col|bande|corrige|tableCell|tableHeader)$/.test(f.node(d - 1).type.name)) break; } }
    if (l) { var k = l.node.attrs.n + s; if (k < 1) { if (ed.state.doc.resolve(l.pos).parent.childCount < 2) return; tr.delete(l.pos, l.pos + 1); } else { tr.setNodeAttribute(l.pos, 'n', Math.min(60, k)); if (garde) reselec(tr, l.pos); } }
    else if (s < 0) return; else if (q) { var z = q.node.lastChild.type.name === 'corrige' ? q.node.lastChild.nodeSize : 0; tr.insert(q.pos + q.node.nodeSize - 1 - z, ed.schema.nodes.lignes.create({ n: 1, genre: dansBande() || parent('duo') ? 'serre' : 'lignes' })); }
    else return inserer(LIGNES(1), true);
    ed.view.dispatch(tr); ed.view.focus();
  }
  function allerComp() {
    var ed = E(), L = [], s = ed.state.selection.from, enB = dansBande(); ed.state.doc.descendants(function (n, p) { if (n.type.name === 'comp') L.push(p); return n.type.name === 'bande'; });
    if (!L.length) { inserer({ type: 'comp' }); return; } var f = ed.state.doc.firstChild, lim = f.type.name === 'bande' ? f.nodeSize : 0, p = L.filter(function (x) { return enB ? x < lim : x >= lim; })[0]; if (p == null) p = L[0];
    ed.view.dispatch(reselec(ed.state.tr, p)); ed.view.focus(); var d = ed.view.nodeDOM(p); if (d) d.scrollIntoView({ block: 'nearest' }); barre();
  }
  function ajouterCorrection(ed, pos) { var q = ed.state.doc.nodeAt(pos); if (!q || q.lastChild.type.name === 'corrige') return; var a = pos + q.nodeSize - 1; ed.chain().command(function (c) { c.tr.insert(a, ed.schema.nodes.corrige.create(null, ed.schema.nodes.paragraph.create())); c.tr.setSelection(X.TextSelection.near(c.tr.doc.resolve(a + 2))); return true; }).run(); ed.view.focus(); }

  /* Questions toutes prêtes (notions.js) : d'autres nombres en B */
  function depuisNotion(id, nl) {
    var un = function () { var q = N.question(id), b = q.choix.filter(function (c) { return c.bon; })[0].t; return { e: q.q, c: CHOIX[id] ? q.choix.map(function (c) { return c.t; }) : null, r: b + '. ' + q.ex }; };
    var A = un(), B = un(); for (var i = 0; i < 30 && B.e === A.e; i++) B = un();
    var bl = function (q) { return F.blocs(q.e + (q.c ? '<br>' + q.c.map(function (c) { return '☐\u00a0' + c; }).join(' \u2003 ') : '')).concat([{ type: 'corrige', content: F.blocs(q.r) }]); };
    var q = { type: 'question', attrs: { pts: 1, notion: id, src: 'Question toute prête : ' + N.liste[id].nom, b: bl(B) }, content: bl(A) }; if (nl) q.content = garderLignes({ content: [LIGNES(nl, nl < 3 ? 'serre' : 'lignes')] }, q.content); return q;
  }
  var dansBande = function () { var f = E().state.selection.$from; return f.depth > 0 && f.node(1).type.name === 'bande'; };

  /* ═════ Barre d'outils ═════ */
  var POL = ['Calibri', 'Arial', 'Verdana', 'Times New Roman', 'Cambria', 'Comic Sans MS', 'Consolas'], TAI = [8, 9, 10, 11, 12, 13, 14, 16, 18, 20, 24, 28, 36], coulT = '#c0322b', coulS = '#fff2a8';
  var COULT = ['#111111', '#5d6270', '#c0322b', '#b4560b', '#1b7a40', '#1a5f9e', '#6b3fa0', '#a1286f', '#0f766e', '#8a6d1d', '#3b4a8f', '#ffffff'], COULS = ['#fff2a8', '#cdebc8', '#cfe3fa', '#f9d2dd', '#ffd9b0', '#e2d3f5'];
  var SYM = '× ÷ ± ≈ ≠ ≤ ≥ < > ° % √ π ∞ ∈ ∉ ∩ ∪ ∅ ⊂ ℕ ℤ ℝ ℚ ⊥ ∥ ∠ → ⇒ ⇔ ² ³ ½ ¼ ¾ € α β θ Δ ☐ ☑ ✓ ✗ • … « » – œ É À Ç'.split(' ');
  function bt(a, i, t, x) { return '<button type="button" data-a="' + a + '" title="' + t + '" aria-label="' + t + '"' + (x || '') + '>' + i + '</button>'; }
  $('#outils').innerHTML = '<span class="g">' + bt('undo', svg('annuler'), 'Annuler (Ctrl+Z)') + bt('redo', svg('retablir'), 'Rétablir (Ctrl+Y)') + '</span><span class="g"><select id="sSty" aria-label="Style du paragraphe"><option value="p">Texte</option><option value="1">Grand titre</option><option value="2">Titre</option><option value="3">Sous-titre</option><option value="e">Encadré</option></select><select id="sPol" aria-label="Police" style="width:112px">' + POL.map(function (p) { return '<option style="font-family:\'' + p + '\'">' + p + '</option>'; }).join('') + '</select><select id="sTai" aria-label="Taille">' + TAI.map(function (t) { return '<option' + (t === 11 ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></span><span class="g">' +
    bt('bold', '<b>G</b>', 'Gras (Ctrl+B)') + bt('italic', '<i style="font-family:serif;font-size:18px">I</i>', 'Italique (Ctrl+I)') + bt('underline', '<u>S</u>', 'Souligné (Ctrl+U)') + bt('strike', '<s>ab</s>', 'Barré') + '<button type="button" data-a="coulT" class="coul" title="Couleur du texte" aria-label="Couleur du texte" style="--c:' + coulT + '">' + svg('couleur') + '</button><button type="button" data-a="coulS" class="coul" title="Surligner" aria-label="Surligner" style="--c:' + coulS + '">' + svg('surligne') + '</button>' + bt('sup', '<span>x²</span>', 'Exposant') + bt('sub', '<span>x₂</span>', 'Indice') + bt('gomme', svg('gomme'), 'Effacer la mise en forme') + '</span><span class="g">' +
    bt('left', svg('gauche'), 'Aligner à gauche') + bt('center', svg('centre'), 'Centrer') + bt('right', svg('droite'), 'Aligner à droite') + bt('justify', svg('justifie'), 'Justifier') + '</span><span class="g">' + bt('puces', svg('puces'), 'Liste à puces') + bt('nombres', svg('nombres'), 'Liste 1. 2. 3.') + bt('lettres', svg('lettres'), 'Liste a) b) c)') + '</span><span class="g">' + bt('formule', svg('formule'), 'Formule (Ctrl+M)') + bt('symbole', svg('symbole'), 'Symbole') + bt('chercher', svg('chercher'), 'Chercher et remplacer') + '</span><span class="g">' + '<button type="button" data-a="ligneP" class="mot" title="Ajouter une ligne de pointillés (Ctrl+Entrée)">' + svg('lignes') + '+ Ligne</button>' + bt('ligneM', '−', 'Enlever une ligne de pointillés') + '<button type="button" data-a="competences" class="mot" title="Changer les compétences évaluées">' + svg('comp') + 'Compétences</button></span>';
  function menu(b, html) { fermerMenu(); var m = el('div', 'menu', html); m.id = 'menu'; document.body.appendChild(m); var r = b.getBoundingClientRect(); m.style.left = Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8)) + 'px'; m.style.top = Math.min(r.bottom + 4, innerHeight - m.offsetHeight - 8) + 'px'; m.onmousedown = function (e) { if (!e.target.closest('input')) e.preventDefault(); }; m.de = b; return m; }
  function fermerMenu() { var m = $('#menu'); if (m) m.remove(); }
  function palette(b, L, choisir, rien) { var m = menu(b, '<div class="pal">' + L.map(function (c) { return '<button type="button" style="--c:' + c + '" data-coul="' + c + '" aria-label="Couleur"></button>'; }).join('') + '</div>'); var r = el('button', '', rien); r.type = 'button'; r.dataset.coul = ''; m.appendChild(r); m.onclick = function (e) { var k = e.target.closest('[data-coul]'); if (k) { fermerMenu(); choisir(k.dataset.coul); } }; }
  function choisirTableau(b) {
    var h = '<div class="tab">'; for (var i = 0; i < 64; i++) h += '<i data-i="' + i + '"></i>'; var m = menu(b, h + '</div><p>Choisissez la taille</p>'), I = m.querySelectorAll('i');
    m.onmouseover = m.onpointermove = function (e) { var i = e.target.dataset && e.target.dataset.i; if (i == null) return; var l = i >> 3, c = i & 7; I.forEach(function (x, k) { x.classList.toggle('on', (k >> 3) <= l && (k & 7) <= c); }); m.lastChild.textContent = (c + 1) + ' colonnes, ' + (l + 1) + ' lignes'; };
    m.onclick = function (e) { var i = e.target.dataset && e.target.dataset.i; if (i == null) return; fermerMenu(); var L = (i >> 3) + 1, C = (i & 7) + 1, r = []; for (var k = 0; k < L; k++) r.push({ type: 'tableRow', content: Array.from({ length: C }, function () { return { type: 'tableCell', content: [P()] }; }) }); inserer({ type: 'table', content: r }, true, true); };
  }
  var ACT = {
    undo: function (c) { return c.undo(); }, redo: function (c) { return c.redo(); }, bold: function (c) { return c.toggleBold(); }, italic: function (c) { return c.toggleItalic(); }, underline: function (c) { return c.toggleUnderline(); }, strike: function (c) { return c.toggleStrike(); }, sup: function (c) { return c.unsetSubscript().toggleSuperscript(); }, sub: function (c) { return c.unsetSuperscript().toggleSubscript(); }, gomme: function (c) { return c.unsetAllMarks(); },
    left: function (c) { return c.setTextAlign('left'); }, center: function (c) { return c.setTextAlign('center'); }, right: function (c) { return c.setTextAlign('right'); }, justify: function (c) { return c.setTextAlign('justify'); }, puces: function (c) { return c.toggleBulletList(); }, nombres: function (c) { return liste(c, null); }, lettres: function (c) { return liste(c, 'a'); }
  };
  function liste(c, t) { var a = E().getAttributes('orderedList'), dans = E().isActive('orderedList'); if (dans && (a.type || null) === t) return c.toggleOrderedList(); if (dans) return c.updateAttributes('orderedList', { type: t }); return c.toggleOrderedList().updateAttributes('orderedList', { type: t }); }
  function agir(a, b) {
    var ed = E(); if (ACT[a]) { ACT[a](ed.chain().focus()).run(); return; }
    if (a === 'coulT') return palette(b, COULT, function (c) { if (c) { coulT = c; b.style.setProperty('--c', c); } (c ? ed.chain().focus().setColor(c) : ed.chain().focus().unsetColor()).run(); }, 'Couleur automatique');
    if (a === 'coulS') return palette(b, COULS, function (c) { if (c) { coulS = c; b.style.setProperty('--c', c); } (c ? ed.chain().focus().setHighlight({ color: c }) : ed.chain().focus().unsetHighlight()).run(); }, 'Ne plus surligner');
    if (a === 'symbole') { var m = menu(b, '<div class="sym">' + SYM.map(function (s) { return '<button type="button">' + s + '</button>'; }).join('') + '</div>'); m.onclick = function (e) { if (e.target.closest('button')) ed.chain().focus().insertContent({ type: 'text', text: e.target.textContent }).run(); }; return; }
    if (a === 'ligneP') return ligne(1); if (a === 'ligneM') return ligne(-1); if (a === 'competences') return allerComp();
    if (a === 'formule') return ouvrirFormule(); if (a === 'chercher') return dlgChercher();
  }
  $('#outils').addEventListener('mousedown', function (e) { if (e.target.closest('button')) e.preventDefault(); });
  $('#outils').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var m = $('#menu'), meme = m && m.de === b; fermerMenu(); if (!meme) agir(b.dataset.a, b); });
  $('#sSty').onchange = function () { var c = E().chain().focus(), v = this.value; if (E().isActive('blockquote') && v !== 'e') c = c.lift('blockquote'); (v === 'p' ? c.setParagraph() : v === 'e' ? c.setParagraph().wrapIn('blockquote') : c.setHeading({ level: +v })).run(); };
  $('#sPol').onchange = function () { E().chain().focus().setFontFamily(this.value).run(); };
  $('#sTai').onchange = function () { E().chain().focus().setFontSize(this.value + 'pt').run(); };
  document.addEventListener('mousedown', function (e) { var m = $('#menu'); if (m && !m.contains(e.target) && !(m.de && m.de.contains(e.target))) fermerMenu(); });

  function parent(nom) { var f = E().state.selection.$from; for (var d = f.depth; d > 0; d--) if (f.node(d).type.name === nom) return { node: f.node(d), pos: f.before(d), prof: d }; return null; }
  function choisi() { var s = E().state.selection; return s.node ? { node: s.node, pos: s.from } : null; }
  function barre() {
    if (!D) return; var ed = E(), st = ed.getAttributes('textStyle');
    var on = { bold: ed.isActive('bold'), italic: ed.isActive('italic'), underline: ed.isActive('underline'), strike: ed.isActive('strike'), sup: ed.isActive('superscript'), sub: ed.isActive('subscript'), left: false, center: ed.isActive({ textAlign: 'center' }), right: ed.isActive({ textAlign: 'right' }), justify: ed.isActive({ textAlign: 'justify' }), puces: ed.isActive('bulletList'), nombres: ed.isActive('orderedList') && ed.getAttributes('orderedList').type !== 'a', lettres: ed.isActive('orderedList', { type: 'a' }) };
    Object.keys(on).forEach(function (k) { $('#outils [data-a=' + k + ']').setAttribute('aria-pressed', on[k]); });
    $('#outils [data-a=undo]').disabled = !ed.can().undo(); $('#outils [data-a=redo]').disabled = !ed.can().redo();
    if (document.activeElement !== $('#sPol')) $('#sPol').value = (st.fontFamily || 'Calibri').replace(/["']/g, '').split(',')[0]; if (document.activeElement !== $('#sTai')) $('#sTai').value = st.fontSize ? parseInt(st.fontSize, 10) : 11;
    $('#sSty').value = ed.isActive('blockquote') ? 'e' : ed.isActive('heading') ? String(ed.getAttributes('heading').level) : 'p';
    contexte();
  }
  /* Bandeau : les réglages de ce qui est choisi, toujours au même endroit */
  function pas(a, v, u) { return '<span class="pas"><button type="button" data-x="' + a + '-" aria-label="Moins">−</button><b>' + v + '</b>' + u + '<button type="button" data-x="' + a + '+" aria-label="Plus">+</button></span>'; }
  function cb(a, t, on, c) { return '<button type="button" data-x="' + a + '"' + (on == null ? '' : ' aria-pressed="' + !!on + '"') + (c ? ' class="' + c + '"' : '') + '>' + t + '</button>'; }
  var cadreC = null;
  function contexte() {
    var c = choisi(), q = parent('question'), t = parent('table'), x = parent('exo'), h = '', n; cadreC = c;
    if (c && c.node.type.name === 'lignes') { n = c.node.attrs; h = '<span class="ti">Place pour répondre</span>' + pas('n', n.n, n.genre === 'lignes' || n.genre === 'serre' ? (n.n > 1 ? 'lignes' : 'ligne') : '× 5 mm') + cb('g:lignes', 'Lignes', n.genre === 'lignes') + cb('g:serre', 'Lignes serrées', n.genre === 'serre') + cb('g:cadre', 'Cadre vide', n.genre === 'cadre') + cb('g:carreaux', 'Quadrillage', n.genre === 'carreaux') + cb('suppr', 'Supprimer', null, 'sup'); }
    else if (c && c.node.type.name === 'image') { n = c.node.attrs; h = '<span class="ti">' + (n.d ? 'Figure' : 'Image') + '</span>' + pas('mm', n.mm, 'mm') + cb('al:g', 'À gauche', n.al === 'g') + cb('al:c', 'Au centre', n.al === 'c') + cb('al:d', 'À droite', n.al === 'd') + (n.d ? cb('figure', 'Modifier la figure') : '') + cb('suppr', 'Supprimer', null, 'sup'); }
    else if (c && c.node.type.name === 'comp') h = '<span class="ti">Compétences évaluées</span>' + COMP.concat(c.node.attrs.l.filter(function (k) { return COMP.indexOf(k) < 0; })).map(function (k) { return cb('k:' + esc(k), esc(k), c.node.attrs.l.indexOf(k) >= 0); }).join('') + cb('kplus', 'Écrire une compétence…') + cb('suppr', 'Supprimer', null, 'sup');
    else if (c && c.node.type.name === 'maths') h = '<span class="ti">Formule</span>' + cb('formule', 'Modifier la formule') + cb('suppr', 'Supprimer', null, 'sup');
    else if (c && /^(nom|saut)$/.test(c.node.type.name)) h = '<span class="ti">' + (c.node.type.name === 'nom' ? 'Nom et classe' : 'Saut de page') + '</span>' + cb('suppr', 'Supprimer', null, 'sup');
    else if (t) h = '<span class="ti">Tableau</span>' + cb('t:addRowBefore', 'Ligne au-dessus') + cb('t:addRowAfter', 'Ligne en dessous') + cb('t:addColumnBefore', 'Colonne à gauche') + cb('t:addColumnAfter', 'Colonne à droite') + cb('t:toggleHeaderCell', 'En-tête', E().isActive('tableHeader')) + cb('t:mergeOrSplit', 'Fusionner ou séparer') + cb('sans', 'Sans bordures', t.node.attrs.sans) + cb('t:deleteRow', 'Enlever la ligne', null, 'sup') + cb('t:deleteColumn', 'Enlever la colonne', null, 'sup') + cb('t:deleteTable', 'Supprimer', null, 'sup');
    else if (x) h = '<span class="ti">Exercice</span>' + pas('pe', x.node.attrs.pts ? nb(x.node.attrs.pts) : '–', x.node.attrs.pts > 1 ? 'points' : 'point') + cb('hautE', 'Monter tout l\'exercice') + cb('basE', 'Descendre') + cb('supprE', 'Supprimer tout l\'exercice', null, 'sup');
    else if (q) { var l = lignesDe(q); h = '<span class="ti">Question</span>' + pas('pq', q.node.attrs.pts ? nb(q.node.attrs.pts) : '–', q.node.attrs.pts > 1 ? 'points' : 'point') + pas('lq', l ? l.node.attrs.n : 0, (l && l.node.attrs.n > 1 ? 'lignes' : 'ligne') + ' pour répondre') + (parent('duo') ? cb('separer', 'Séparer les deux') : cb('joindre', 'Mettre à côté de la suivante')) + (q.node.attrs.notion ? cb('des', 'Autres nombres') : '') + cb('haut', 'Monter') + cb('bas', 'Descendre') + cb('double', 'Dupliquer') + cb('supprQ', 'Supprimer', null, 'sup') + (q.node.attrs.src ? '<p>' + esc(q.node.attrs.src) + '</p>' : ''); }
    else if (parent('cols')) { var o = parent('cols'); h = '<span class="ti">Deux colonnes</span>' + cb('r:1', 'Égales', o.node.attrs.r === 1) + cb('r:2', 'Gauche plus large', o.node.attrs.r === 2) + cb('r:3', 'Droite plus large', o.node.attrs.r === 3) + cb('supprC', 'Supprimer', null, 'sup'); }
    else h = '<p>Écrivez directement sur la feuille. Cliquez sur une question, un tableau ou une image pour voir ses réglages ici.</p>';
    var z = $('#contexte'); if (z.dataset.h !== h) { z.dataset.h = h; z.innerHTML = h; }
  }
  function lignesDe(q) { var r = null; q.node.forEach(function (n, off) { if (n.type.name === 'lignes') r = { node: n, pos: q.pos + 1 + off }; }); return r; }
  function reselec(tr, pos) { try { tr.setSelection(X.NodeSelection.create(tr.doc, pos)); } catch (e) {} return tr; }
  function deplacer(q, sens) {
    var ed = E(), f = ed.state.doc.resolve(q.pos), i = f.index(), par = f.parent, tr = ed.state.tr, d0 = parent('duo');
    /* dans une paire, ou à côté d'une paire : les deux questions échangent leur place */
    var L = [], haut0 = d0 ? ed.state.doc.resolve(d0.pos) : f, im = haut0.index(); [im - 1, im, im + 1].forEach(function (k) { if (k < 0 || k >= haut0.parent.childCount) return; var n = haut0.parent.child(k), p = haut0.posAtIndex(k); if (n.type.name === 'question') L.push([p, n]); if (n.type.name === 'duo') n.forEach(function (m, o) { L.push([p + 1 + o, m]); }); });
    var r = L.map(function (x) { return x[0]; }).indexOf(q.pos), w = L[r + sens];
    if (w && (d0 || par.child(i + sens).type.name === 'duo')) { var A1 = sens < 0 ? w : L[r], B1 = sens < 0 ? L[r] : w; tr.replaceWith(B1[0], B1[0] + B1[1].nodeSize, A1[1]); tr.replaceWith(A1[0], A1[0] + A1[1].nodeSize, B1[1]); tr.setSelection(X.TextSelection.near(tr.doc.resolve((sens < 0 ? A1[0] : B1[0] + B1[1].nodeSize - A1[1].nodeSize) + 2))); ed.view.dispatch(tr.scrollIntoView()); return; }
    if (d0) return; if (sens < 0 ? !i : i >= par.childCount - 1) return;
    var v = par.child(i + sens); if (sens < 0 && /^(bande|tete|nom|comp)$/.test(v.type.name)) return;
    var but = sens < 0 ? q.pos - v.nodeSize : q.pos + v.nodeSize; tr.delete(q.pos, q.pos + q.node.nodeSize); tr.insert(but, q.node); tr.setSelection(X.TextSelection.near(tr.doc.resolve(but + 2))); ed.view.dispatch(tr.scrollIntoView());
  }
  function etendueExo(x) { var d = E().state.doc, f = d.resolve(x.pos), par = f.parent, i = f.index(), fin = x.pos + x.node.nodeSize; for (var k = i + 1; k < par.childCount && !/^(exo|saut)$/.test(par.child(k).type.name); k++) fin += par.child(k).nodeSize; return { a: x.pos, b: fin, par: par, i: i, k: k, debut: f.start() }; }
  $('#contexte').addEventListener('mousedown', function (e) { if (e.target.closest('button')) e.preventDefault(); });
  $('#contexte').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var a = b.dataset.x, ed = E(), v = ed.view, tr = ed.state.tr, c = choisi(), q = parent('question'), x = parent('exo'), s = /\+$/.test(a) ? 1 : -1, d2 = a.split(':');
    var fixe = function (nom, val) { v.dispatch(reselec(tr.setNodeAttribute(c.pos, nom, val), c.pos)); };
    if (d2[0] === 't') { ed.chain().focus()[d2[1]]().run(); return; }
    switch (d2[0]) {
      case 'n-': case 'n+': fixe('n', Math.max(1, Math.min(60, c.node.attrs.n + s))); break;
      case 'g': tr.setNodeAttribute(c.pos, 'genre', d2[1]); if (/cadre|carr/.test(d2[1]) && !/cadre|carr/.test(c.node.attrs.genre)) tr.setNodeAttribute(c.pos, 'n', Math.max(6, Math.round(c.node.attrs.n * 1.6))); else if (!/cadre|carr/.test(d2[1]) && /cadre|carr/.test(c.node.attrs.genre)) tr.setNodeAttribute(c.pos, 'n', Math.max(1, Math.round(c.node.attrs.n / 1.6))); v.dispatch(reselec(tr, c.pos)); break;
      case 'mm-': case 'mm+': fixe('mm', Math.max(10, Math.min(183, c.node.attrs.mm + 5 * s))); break;
      case 'al': fixe('al', d2[1]); break;
      case 'k': var nk = a.slice(2), la = c.node.attrs.l, ln = la.indexOf(nk) >= 0 ? la.filter(function (k) { return k !== nk; }) : la.concat([nk]); fixe('l', COMP.filter(function (k) { return ln.indexOf(k) >= 0; }).concat(ln.filter(function (k) { return COMP.indexOf(k) < 0; }))); break;
      case 'kplus': menuComp(b, ed, c.pos, -1); return;
      case 'suppr': ed.chain().focus().deleteSelection().run(); break;
      case 'formule': ouvrirFormule(c.node, c.pos); break;
      case 'figure': modifierFigure(c.pos, c.node); break;
      case 'sans': var t = parent('table'); v.dispatch(tr.setNodeAttribute(t.pos, 'sans', !t.node.attrs.sans)); break;
      case 'pq-': case 'pq+': v.dispatch(tr.setNodeAttribute(q.pos, 'pts', Math.max(0, Math.min(40, (q.node.attrs.pts || 0) + .5 * s)))); break;
      case 'pe-': case 'pe+': v.dispatch(tr.setNodeAttribute(x.pos, 'pts', Math.max(0, Math.min(40, (x.node.attrs.pts || 0) + .5 * s)))); break;
      case 'lq-': case 'lq+': var l = lignesDe(q); if (l) { if (l.node.attrs.n + s < 1) tr.delete(l.pos, l.pos + 1); else tr.setNodeAttribute(l.pos, 'n', Math.min(60, l.node.attrs.n + s)); } else if (s > 0) { var k = q.node.lastChild.type.name === 'corrige' ? q.node.lastChild.nodeSize : 0; tr.insert(q.pos + q.node.nodeSize - 1 - k, ed.schema.nodes.lignes.create({ n: 1, genre: dansBande() || parent('duo') ? 'serre' : 'lignes' })); } v.dispatch(tr); break;
      case 'des': var nq = depuisNotion(q.node.attrs.notion, 0); nq.attrs.pts = q.node.attrs.pts; nq.content = garderLignes(q.node.toJSON(), nq.content); tr.replaceWith(q.pos, q.pos + q.node.nodeSize, ed.schema.nodeFromJSON(nq)); tr.setSelection(X.TextSelection.near(tr.doc.resolve(q.pos + 2))); v.dispatch(tr); break;
      case 'separer': var u = parent('duo'); tr.replaceWith(u.pos, u.pos + u.node.nodeSize, u.node.content); tr.setSelection(X.TextSelection.near(tr.doc.resolve(q.pos + 1))); v.dispatch(tr); break;
      case 'joindre': var r0 = ed.state.doc.resolve(q.pos), sv = r0.parent.maybeChild(r0.index() + 1), av = r0.index() ? r0.parent.child(r0.index() - 1) : null; if (sv && sv.type.name === 'question') { tr.replaceWith(q.pos, q.pos + q.node.nodeSize + sv.nodeSize, ed.schema.nodes.duo.create(null, [q.node, sv])); tr.setSelection(X.TextSelection.near(tr.doc.resolve(q.pos + 3))); } else if (av && av.type.name === 'question') { tr.replaceWith(q.pos - av.nodeSize, q.pos + q.node.nodeSize, ed.schema.nodes.duo.create(null, [av, q.node])); tr.setSelection(X.TextSelection.near(tr.doc.resolve(q.pos + 3))); } else { dit('Il faut deux questions à la suite.'); break; } v.dispatch(tr); break;
      case 'haut': deplacer(q, -1); break; case 'bas': deplacer(q, 1); break;
      case 'double': var du = parent('duo'); tr.insert(du ? du.pos + du.node.nodeSize : q.pos + q.node.nodeSize, q.node); v.dispatch(tr); break;
      case 'supprQ': case 'supprC': var z = d2[0] === 'supprQ' ? q : parent('cols'); tr.delete(z.pos, z.pos + z.node.nodeSize); v.dispatch(tr); break;
      case 'r': v.dispatch(tr.setNodeAttribute(parent('cols').pos, 'r', +d2[1])); break;
      case 'supprE': var y = etendueExo(x); tr.delete(y.a, y.b); v.dispatch(tr); break;
      case 'hautE': case 'basE': var w = etendueExo(x), morceau = ed.state.doc.slice(w.a, w.b).content, but, g; if (s === -1 && a === 'hautE') { var pr = w.i - 1, taille1 = 0; while (pr >= 0 && !/^(bande|tete|nom|comp)$/.test(w.par.child(pr).type.name)) { taille1 += w.par.child(pr).nodeSize; if (w.par.child(pr).type.name === 'exo') break; pr--; } if (!taille1) return; but = w.a - taille1; } else { if (w.k >= w.par.childCount) return; var t2 = w.par.child(w.k).nodeSize; for (g = w.k + 1; g < w.par.childCount && w.par.child(g).type.name !== 'exo'; g++) t2 += w.par.child(g).nodeSize; but = w.a + t2; } tr.delete(w.a, w.b); tr.insert(but, morceau); tr.setSelection(X.TextSelection.near(tr.doc.resolve(but + 1))); v.dispatch(tr.scrollIntoView()); break;
    }
    v.focus(); barre();
  });

  /* ═════ Colonne de gauche ═════ */
  function gauche() {
    var g = function (a, i, t, s) { return '<button type="button" class="gros" data-i="' + a + '">' + svg(i) + '<span>' + t + '<small>' + s + '</small></span></button>'; }, p = function (a, i, t) { return '<button type="button" data-i="' + a + '">' + svg(i) + t + '</button>'; };
    $('#cote').innerHTML = '<h2>Reprendre du site</h2>' + g('fiche', 'fiche', 'Un exercice de mes fiches', 'Avec figures et correction') + g('starter', 'starter', 'Une question de Starter', 'Parmi tous les Starters') + g('notion', 'prete', 'Une question toute prête', 'D\'autres nombres en version B') +
      '<h2>Ajouter</h2><div class="pt">' + p('question', 'question', 'Question') + p('deux', 'cols', 'Deux questions côte à côte') + p('exo', 'exo', 'Exercice') + p('lignes', 'lignes', 'Lignes') + p('carreaux', 'carreaux', 'Quadrillage') + p('tableau', 'tableau', 'Tableau') + p('figure', 'figure', 'Figure') + p('image', 'image', 'Image') + p('formule', 'formule', 'Formule') + p('cols', 'cols', 'Texte en deux colonnes') + p('cadre', 'cadre', 'Cadre vide') + p('comp', 'comp', 'Compétences') + p('nom', 'nom', 'Nom et classe') + p('saut', 'saut', 'Saut de page') + '</div>' +
      '<h2>Le document</h2><label>Classe<select id="sCl">' + CLASSES.map(function (c) { return '<option value="' + c[0] + '"' + (c[0] === D.classe ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select></label><label><input type="checkbox" id="cAB"' + (D.ab ? ' checked' : '') + '>Deux versions, A et B</label><label><input type="checkbox" id="cBa"' + (aBande() ? ' checked' : '') + '>Bande à découper</label><button type="button" class="rang2" data-i="ranger">Ranger les Starters deux par deux</button>';
    $('#sCl').onchange = function () { D.classe = this.value; garder(); };
    $('#cAB').onchange = function () { D.ab = this.checked; if (!D.ab) D.B = null; auB(); montrer(D.ab ? ver : 'A', cor); garder(); };
    $('#cBa').onchange = function () { bande(this.checked); };
  }
  var aBande = function () { return ED.A.state.doc.firstChild.type.name === 'bande'; };
  function bande(oui) {
    if (oui === aBande()) return; if (ver === 'B') montrer('A', cor); var ed = ED.A, d = ed.state.doc;
    if (oui) { ed.commands.insertContentAt(0, modele('bande', D.classe).content[0]); } else { if (d.firstChild.textContent && !confirm('Supprimer la bande et ses questions ?')) { $('#cBa').checked = true; return; } ed.commands.deleteRange({ from: 0, to: d.firstChild.nodeSize }); }
    suivre();
  }
  $('#cote').addEventListener('mousedown', function (e) { if (e.target.closest('button')) e.preventDefault(); });
  $('#cote').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var B = dansBande();
    ({ fiche: dlgFiche, starter: dlgStarter, notion: dlgNotion, formule: function () { ouvrirFormule(); }, tableau: function () { choisirTableau(b); }, figure: function () { ouvrirDessin(null, function (d) { rendreFigure(d).then(function (i) { inserer(i, true); }); }); }, image: function () { var i = el('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = function () { Array.prototype.forEach.call(i.files, image); }; i.click(); },
      deux: function () { var v = function () { return { type: 'question', content: [P(), LIGNES(2, 'serre')] }; }; inserer({ type: 'duo', content: [v(), v()] }, false, true); }, ranger: rangerParDeux, question: function () { if (B) return poserCourte({ type: 'question', content: [P(), LIGNES(2, 'serre')] }, true); inserer({ type: 'question', content: [P(), LIGNES(6)] }, false, true); }, exo: function () { inserer([{ type: 'exo' }, P()], false, true); }, lignes: function () { inserer(LIGNES(4), true); }, carreaux: function () { inserer(LIGNES(12, 'carreaux'), true); }, cadre: function () { inserer(LIGNES(10, 'cadre'), true); }, cols: function () { inserer({ type: 'cols', content: [{ type: 'col', content: [P()] }, { type: 'col', content: [P()] }] }, true, true); }, comp: function () { inserer({ type: 'comp' }); }, nom: function () { inserer({ type: 'nom' }); }, saut: function () { if (B) return dit('Pas de saut de page dans la bande.'); inserer([{ type: 'saut' }, P()], false); }
    })[b.dataset.i]();
  });

  /* ───── Images, figures ───── */
  function image(f) { if (!/^image\//.test(f.type)) return; var u = URL.createObjectURL(f), i = new Image(); i.onload = function () { inserer(F.enImage(i, i.naturalWidth, i.naturalHeight, Math.min(120, i.naturalWidth / 6), /jpe?g|webp/.test(f.type)), true); URL.revokeObjectURL(u); }; i.onerror = function () { dit('Cette image n\'a pas pu être lue.'); }; i.src = u; }
  function coller(v, e) { var f = Array.prototype.filter.call(e.clipboardData && e.clipboardData.files || [], function (x) { return /^image\//.test(x.type); }); if (f.length && !/<table|<p/.test(e.clipboardData.getData('text/html'))) { f.forEach(image); return true; } return false; }
  function deposer(v, e) { var f = e.dataTransfer && e.dataTransfer.files; if (f && f.length) { e.preventDefault(); var c = v.posAtCoords({ left: e.clientX, top: e.clientY }); if (c) v.dispatch(v.state.tr.setSelection(X.TextSelection.near(v.state.doc.resolve(c.pos)))); Array.prototype.forEach.call(f, image); return true; } return false; }
  function rendreFigure(d, a) { var s = MelDessin.svg(d, 1), h = el('div', 'rendu'); h.appendChild(s); document.body.appendChild(h); return F.dessin(s, window).then(function (i) { h.remove(); i.attrs.d = d; i.attrs.mm = Math.max(12, Math.min(175, Math.round(i.attrs.mm * 1.32))); if (a) { i.attrs.al = a.al; i.attrs.mm = a.mm; } return i; }); }
  function ouvrirDessin(d, f) { MelDessin.ouvrir(d, f); document.querySelectorAll('[class^=des-] button').forEach(function (b) { if (b.textContent === 'Mettre dans la fiche') b.textContent = 'Mettre dans le test'; }); }
  function modifierFigure(pos, n) { ouvrirDessin(n.attrs.d, function (d) { rendreFigure(d, n.attrs).then(function (i) { var ed = E(); ed.view.dispatch(reselec(ed.state.tr.setNodeMarkup(pos, null, i.attrs), pos)); }); }); }

  /* ───── Formules : saisie visuelle (MathLive, comme dans « Mes fiches ») ───── */
  var champ = null, mlive = null, enF = null;
  var TOU = [['<span class="fr"><i>a</i><i>b</i></span>', '\\frac{#@}{#?}', 'Fraction'], ['√', '\\sqrt{#0}', 'Racine carrée'], ['<i>x</i>²', '#@^2', 'Au carré'], ['<i>x</i>ⁿ', '#@^{#?}', 'Puissance'], ['<i>x</i>₁', '#@_{#?}', 'Indice'], ['( )', '\\left(#0\\right)', 'Parenthèses'], ['∠', '\\widehat{#0}', 'Angle'], ['→', '\\overrightarrow{#0}', 'Vecteur'], ['×', '\\times', 'Fois'], ['÷', '\\div', 'Divisé'], ['≈', '\\approx', 'Environ'], ['≠', '\\neq', 'Différent'], ['≤', '\\leqslant', 'Inférieur ou égal'], ['≥', '\\geqslant', 'Supérieur ou égal'], ['π', '\\pi', 'Pi'], ['°', '^{\\circ}', 'Degré'], ['cos', '\\cos\\left(#0\\right)', 'Cosinus'], ['sin', '\\sin\\left(#0\\right)', 'Sinus'], ['tan', '\\tan\\left(#0\\right)', 'Tangente'], ['…', '\\ldots', 'Pointillés']];
  function chargerMathlive() { return mlive || (mlive = new Promise(function (ok, ko) { var s = el('script'); s.src = 'mathlive/mathlive.min.js'; s.onload = ok; s.onerror = function () { mlive = null; s.remove(); ko(); }; document.head.appendChild(s); }).then(function () { MathfieldElement.fontsDirectory = new URL('katex/fonts', location.href).href; MathfieldElement.soundsDirectory = null; MathfieldElement.decimalSeparator = ','; MathfieldElement.locale = 'fr'; })); }
  function ouvrirFormule(n, pos) {
    enF = { pos: n ? pos : null }; fen('petit', '<h2>Formule</h2><div id="champF"><p class="info">Chargement…</p></div><div class="touches">' + TOU.map(function (t, i) { return '<button type="button" data-t="' + i + '" title="' + t[2] + '" aria-label="' + t[2] + '">' + t[0] + '</button>'; }).join('') + '</div><p class="info" style="margin:12px 0 0">Au clavier : « / » pour une fraction, « ^ » pour une puissance, « * » pour ×, « racine » pour √.</p><div class="fin">' + (n ? '<div class="g"><button type="button" class="btn clair" id="fS">Supprimer</button></div>' : '') + '<button type="button" class="btn clair" data-fermer>Annuler</button><button type="button" class="btn" id="fO">' + (n ? 'Enregistrer' : 'Insérer') + '</button></div>');
    $('.touches').onmousedown = function (e) { e.preventDefault(); }; $('.touches').onclick = function (e) { var b = e.target.closest('button'); if (b && champ) { champ.insert(TOU[b.dataset.t][1], { focus: true, selectionMode: 'placeholder' }); champ.focus(); } };
    $('#fO').onclick = poserFormule; if (n) $('#fS').onclick = function () { DL.close(); E().chain().focus().deleteRange({ from: pos, to: pos + 1 }).run(); };
    chargerMathlive().then(function () {
      if (!champ) { champ = new MathfieldElement(); champ.mathVirtualKeyboardPolicy = 'manual'; champ.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); poserFormule(); } }); champ.setAttribute('aria-label', 'Formule'); }
      var z = $('#champF'); if (!z) return; z.textContent = ''; z.appendChild(champ); champ.menuItems = []; champ.inlineShortcuts = Object.assign({}, champ.inlineShortcuts, { '*': '\\times', 'racine': '\\sqrt{#?}', '<=': '\\leqslant', '>=': '\\geqslant', '!=': '\\neq' }); champ.value = n ? n.attrs.tex.replace(/^\\displaystyle /, '').replace(/\\dfrac/g, '\\frac') : ''; champ.focus();
    }, function () { var z = $('#champF'); if (z) z.innerHTML = '<p class="info">La saisie n\'a pas pu se charger. Vérifiez la connexion, puis recommencez.</p>'; });
  }
  function poserFormule() {
    if (!champ) return; var t = champ.getValue('latex').replace(/\\placeholder(\[[^\]]*\])?\{[^{}]*\}/g, '\\ldots ').replace(/\\differentialD/g, 'd').replace(/\\exponentialE/g, 'e').trim(), ed = E(); DL.close(); if (!t) return;
    if (enF.pos != null) ed.view.dispatch(ed.state.tr.setNodeMarkup(enF.pos, null, { tex: t })); else ed.chain().focus().insertContent({ type: 'maths', attrs: { tex: t } }).run(); ed.view.focus();
  }

  /* ═════ Fenêtres ═════ */
  var DL = $('#dlg');
  function fen(c, h) { DL.className = c || ''; DL.innerHTML = '<div class="dlg">' + h + '</div>'; if (!DL.open) DL.showModal(); }
  DL.addEventListener('click', function (e) { if (e.target === DL || e.target.closest('[data-fermer]')) DL.close(); });
  DL.addEventListener('close', function () { DL.innerHTML = ''; });
  var optClasses = function (v) { return CLASSES.map(function (c) { return '<option value="' + c[0] + '"' + (c[0] === v ? ' selected' : '') + '>' + c[1] + '</option>'; }).join(''); };
  function apercuJ(L) { var d = el('div', 'extrait'); L.forEach(function (j) { d.appendChild(domDe(j)); }); return d; }
  function domDe(j) {                                          // petit aperçu, sans l'éditeur
    if (j.type === 'text') { var t = document.createTextNode(j.text), e = t; (j.marks || []).forEach(function (m) { var k = el({ bold: 'b', italic: 'i', underline: 'u', superscript: 'sup', subscript: 'sub' }[m.type] || 'span'); k.appendChild(e); e = k; }); return e; }
    if (j.type === 'maths') { var s = el('span'); katexDans(s, grand(j.attrs.tex)); return s; } if (j.type === 'image') { var i = el('img'); i.src = j.attrs.src; i.style.width = j.attrs.mm * 2.6 + 'px'; return i; }
    if (j.type === 'lignes' || j.type === 'corrige') return el('span'); if (j.type === 'hardBreak') return el('br');
    var n = el({ paragraph: 'p', table: 'table', tableRow: 'tr', tableCell: 'td', tableHeader: 'th', bulletList: 'ul', orderedList: 'ol', listItem: 'li', heading: 'b' }[j.type] || 'div'); if (j.type === 'orderedList' && j.attrs && j.attrs.type) n.type = j.attrs.type; (j.content || []).forEach(function (c) { n.appendChild(domDe(c)); }); return n;
  }
  /* L'éditeur garde sa sélection pendant qu'une fenêtre est ouverte : on peut ajouter plusieurs éléments à la suite. */
  function listeAjout(L, items, corps, poserI) { L.textContent = ''; items.forEach(function (q, i) { var b = el('button'); b.type = 'button'; if (q.non) b.disabled = true; corps(b, q); b.onclick = function () { poserI(q, b); b.classList.add('mis'); setTimeout(function () { b.classList.remove('mis'); }, 1600); }; L.appendChild(b); }); L.scrollTop = 0; }
  var memo = {};
  function dlgFiche() {
    var cl = memo.cl || D.classe, tour = 0, B = dansBande();
    if (B) { var s = E().state.doc; E().commands.setTextSelection(s.content.size - 1); }
    fen('', '<h2>Reprendre un exercice de mes fiches</h2><div class="rang"><label style="flex:0 1 110px">Classe<select id="dC">' + optClasses(cl) + '</select></label><label style="flex:2 1 230px">Chapitre<select id="dH"></select></label><label style="flex:2 1 230px">Fiche<select id="dF"></select></label><label style="flex:0 1 170px">Lignes par question<select id="dL2">' + [0, 2, 3, 4, 6, 8, 10].map(function (n) { return '<option value="' + n + '"' + (n === (memo.nl == null ? 6 : memo.nl) ? ' selected' : '') + '>' + (n || 'Aucune') + '</option>'; }).join('') + '</select></label></div><div class="liste" id="dL"></div><div class="fin"><button type="button" class="btn" data-fermer>Terminé</button></div>');
    function chap() { var C = F.chapitres(cl); $('#dH').innerHTML = C.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join(''); if (memo.cl === cl && C.indexOf(memo.ch) >= 0) $('#dH').value = memo.ch; fiches(); }
    function fiches() { var L = F.fiches(cl, $('#dH').value); $('#dF').innerHTML = L.map(function (f) { return '<option value="' + f.url + '">' + esc(f.n) + '</option>'; }).join(''); if (L.some(function (f) { return f.url === memo.f; })) $('#dF').value = memo.f; charge(); }
    function charge() {
      var moi = ++tour, L = $('#dL'), u = $('#dF').value; memo.cl = cl; memo.ch = $('#dH').value; memo.f = u; if (!u) { L.innerHTML = '<p class="info">Pas de fiche d\'exercices dans ce chapitre.</p>'; return; }
      L.innerHTML = '<p class="info">Lecture de la fiche…</p>';
      F.lireFiche(u).then(function (X2) {
        if (moi !== tour || !$('#dL')) return; if (!X2.length) { L.innerHTML = '<p class="info">Les exercices de cette fiche ne peuvent pas être repris : elle se fait à l\'écran.</p>'; return; }
        listeAjout(L, X2, function (b, x) { b.innerHTML = '<b class="tt"></b> <small></small>'; b.firstChild.textContent = x.titre; b.querySelector('small').textContent = (x.nq ? x.nq + (x.nq > 1 ? ' questions' : ' question') : '') + (x.corr ? ' · avec la correction' : ''); b.appendChild(apercuJ(x.blocs)); }, function (x) { inserer(avecLignes(x, +$('#dL2').value, u)); dit('« ' + x.titre + ' » est dans le test.'); });
      }, function () { if (moi === tour && $('#dL')) L.innerHTML = '<p class="info">Cette fiche n\'a pas pu être lue.</p>'; });
    }
    $('#dC').onchange = function () { cl = this.value; chap(); }; $('#dH').onchange = fiches; $('#dF').onchange = charge; $('#dL2').onchange = function () { memo.nl = +this.value; }; chap();
  }
  function avecLignes(x, n, u) {
    var B = copie(x.blocs), src = 'Fiche : ' + (F.nomFiche(u) || u), aQ = false;
    B.forEach(function (q) { if (q.type !== 'question') return; aQ = true; q.attrs = Object.assign({ pts: 0 }, q.attrs, { src: src }); if (n) q.content = garderLignes({ content: [LIGNES(n)] }, q.content); });
    if (!aQ && n) { var i = B.map(function (b) { return b.type; }).indexOf('corrige'); B.splice(i < 0 ? B.length : i, 0, LIGNES(n)); }
    return [{ type: 'exo', attrs: { pts: x.pts || 0 }, content: x.nom ? [T(x.nom)] : undefined }].concat(B);
  }
  /* Réglages communs aux questions courtes : lignes pour répondre, et bande ou curseur */
  function nLC() { if (memo.lc == null) { try { memo.lc = localStorage.getItem('mel-test-lc'); } catch (e) {} memo.lc = memo.lc == null || memo.lc === '' ? 2 : +memo.lc; } return memo.lc; }
  function lignesCourtes(c) { return nLC() ? garderLignes({ content: [LIGNES(nLC(), 'serre')] }, c) : c; }
  function optCourtes() { return '<label>Lignes pour répondre<select id="dLc">' + [0, 1, 2, 3, 4, 5, 6].map(function (n) { return '<option value="' + n + '"' + (n === nLC() ? ' selected' : '') + '>' + (n || 'Aucune') + '</option>'; }).join('') + '</select></label>' + (E().state.doc.firstChild.type.name === 'bande' ? '<label>Où la mettre<select id="dOu"><option value="">Dans la bande à découper</option><option value="ici"' + (memo.ou === 'ici' ? ' selected' : '') + '>Là où est le curseur</option></select></label>' : ''); }
  function suivreOpt() { $('#dLc').onchange = function () { memo.lc = +this.value; try { localStorage.setItem('mel-test-lc', memo.lc); } catch (e) {} }; if ($('#dOu')) $('#dOu').onchange = function () { memo.ou = this.value; }; }
  function dlgStarter() {
    var cl = memo.scl || D.classe, tour = 0;
    fen('', '<h2>Reprendre une question de Starter</h2><div class="rang"><label>Classe<select id="dC">' + optClasses(cl) + '</select></label><label>Starter<select id="dN"></select></label>' + optCourtes() + '</div><div class="liste" id="dL"></div><div class="fin"><button type="button" class="btn" data-fermer>Terminé</button></div>');
    function nums() { var S = F.starters(cl); $('#dN').innerHTML = S.map(function (s) { return '<option value="' + s.url + '">n°' + s.n + '</option>'; }).join(''); if (memo.su && S.some(function (s) { return s.url === memo.su; })) $('#dN').value = memo.su; }
    function charge() {
      var moi = ++tour, L = $('#dL'), u = $('#dN').value; memo.scl = cl; memo.su = u; L.innerHTML = '<p class="info">Lecture du Starter…</p>';
      F.lireStarter(u).then(function (Q) { if (moi !== tour || !$('#dL')) return; listeAjout(L, Q, function (b, q) { b.innerHTML = '<small>' + q.q + ' · ' + esc(q.t) + '</small>'; b.appendChild(apercuJ(q.blocs)); }, function (q) { poserCourte({ type: 'question', attrs: { pts: 1, src: 'Starter n°' + q.n + ' de ' + nomClasse(cl) + ', question ' + q.q }, content: lignesCourtes(copie(q.blocs)) }); dit('Question ' + q.q + ' ajoutée' + (memo.ou !== 'ici' && aBande() ? ' dans la bande.' : '.')); }); }, function () { if (moi === tour && $('#dL')) L.innerHTML = '<p class="info">Ce Starter n\'a pas pu être lu.</p>'; });
    }
    nums(); suivreOpt(); $('#dC').onchange = function () { cl = this.value; nums(); charge(); }; $('#dN').onchange = charge; charge();
  }
  function dlgNotion() {
    var DOM = []; Object.keys(N.liste).forEach(function (x) { if (DOM.indexOf(N.liste[x].dom) < 0) DOM.push(N.liste[x].dom); });
    fen('', '<h2>Question toute prête</h2><p class="info">Les nombres sont tirés au hasard, différents en version B. La correction suit toute seule.</p><div class="rang"><label>Domaine<select id="dD">' + DOM.map(function (d) { return '<option>' + d + '</option>'; }).join('') + '</select></label>' + optCourtes() + '</div><div class="liste" id="dL"></div><div class="fin"><button type="button" class="btn" data-fermer>Terminé</button></div>');
    function charge() { memo.dom = $('#dD').value; listeAjout($('#dL'), Object.keys(N.liste).filter(function (x) { return N.liste[x].dom === memo.dom; }).map(function (id) { return { id: id, q: depuisNotion(id, 0) }; }), function (b, x) { b.innerHTML = '<small>' + esc(N.liste[x.id].nom) + '</small>'; b.appendChild(apercuJ(x.q.content)); }, function (x) { var q = copie(x.q); q.content = lignesCourtes(q.content); poserCourte(q); dit('Question ajoutée' + (memo.ou !== 'ici' && aBande() ? ' dans la bande.' : '.')); }); }
    suivreOpt(); if (memo.dom) $('#dD').value = memo.dom; $('#dD').onchange = charge; charge();
  }
  function dlgChercher() {
    fen('petit', '<h2>Chercher et remplacer</h2><div class="rang"><label>Chercher<input type="text" id="cA"></label><label>Remplacer par<input type="text" id="cP"></label></div><p class="info" id="cI"></p><div class="fin"><button type="button" class="btn clair" data-fermer>Fermer</button><button type="button" class="btn clair" id="cS">Trouver le suivant</button><button type="button" class="btn" id="cT">Tout remplacer</button></div>');
    var trouve = function () { var m = $('#cA').value, L = []; if (m) E().state.doc.descendants(function (n, p) { if (!n.isTextblock) return; var t = n.textBetween(0, n.content.size, '', '\ufffc').toLowerCase(), i = -1, k = m.toLowerCase(); while ((i = t.indexOf(k, i + 1)) >= 0) L.push(p + 1 + i); }); return L; };
    $('#cA').oninput = function () { var n = trouve().length; $('#cI').textContent = this.value ? (n ? n + (n > 1 ? ' endroits' : ' endroit') : 'Introuvable') : ''; };
    $('#cS').onclick = function () { var L = trouve(), s = E().state.selection.to, p = L.filter(function (x) { return x >= s; })[0]; if (p == null) p = L[0]; if (p == null) return; E().chain().setTextSelection({ from: p, to: p + $('#cA').value.length }).scrollIntoView().run(); $('#cI').textContent = 'Sélectionné dans la feuille, derrière cette fenêtre.'; };
    $('#cT').onclick = function () { var L = trouve(), m = $('#cA').value.length, r = $('#cP').value, tr = E().state.tr; L.reverse().forEach(function (p) { r ? tr.insertText(r, p, p + m) : tr.delete(p, p + m); }); E().view.dispatch(tr); $('#cI').textContent = L.length + (L.length > 1 ? ' remplacements' : ' remplacement') + ' faits.'; };
    $('#cA').focus();
  }
  function dlgNeuf() {
    var mini = function (d) { return '<svg viewBox="0 0 24 32" aria-hidden="true"><path d="M2 1.500h20v29H2z"/><path d="' + d + '"/></svg>'; };
    fen('petit', '<h2>Nouveau document</h2><div class="rang"><label>Classe<select id="nC">' + optClasses(D ? D.classe : '4eme') + '</select></label></div><div class="modeles"><button type="button" data-m="bande">' + mini('M5 5h9M5 8h14M1 12h2M5 12h2M9 12h2M13 12h2M17 12h2M21 12h2M5 16h9M5 19h14M5 22h14M5 25h14') + 'Test avec bande<small>Questions sans calculatrice à découper, puis le test</small></button><button type="button" data-m="test">' + mini('M5 5h9M5 9h14v5H5zM5 18h14M5 21h14M5 24h14') + 'Test simple<small>En-tête, compétences et questions</small></button><button type="button" data-m="feuille">' + mini('M5 5h9M5 9h5M5 12h14M5 15h14M5 19h5M5 22h14M5 25h14') + 'Feuille d\'exercices<small>Un titre et des exercices</small></button><button type="button" data-m="vide">' + mini('') + 'Page blanche<small>Comme dans Word</small></button></div>' + (D ? '<div class="fin"><button type="button" class="btn clair" data-fermer>Annuler</button></div>' : ''));
    $('.modeles').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; var cl = $('#nC').value; DL.close(); creer(b.dataset.m, cl); if (b.dataset.m !== 'vide') selTitre(); else E().commands.focus('start'); };
  }
  function selTitre() { var p = null; ED.A.state.doc.forEach(function (n, off) { if (p == null && n.type.name === 'tete') p = [off + 2, off + 2 + n.firstChild.content.size]; }); if (p) ED.A.chain().focus().setTextSelection({ from: p[0], to: p[1] }).run(); }
  function dlgDocs() {
    fen('', '<h2>Mes documents</h2><p class="info">Ils restent sur cet ordinateur, dans ce navigateur. Pour changer de poste ou garder une copie, enregistrez un fichier.</p><div class="liste" id="dL"></div><div class="fin"><div class="g"><button type="button" class="btn clair" id="dI">Ouvrir un fichier</button><button type="button" class="btn clair" id="dE">Tout enregistrer dans un fichier</button></div><button type="button" class="btn" data-fermer>Fermer</button></div>');
    function liste2() {
      tous().then(function (L) {
        var z = $('#dL'); if (!z) return; z.innerHTML = L.map(function (d) { return '<div class="ligne" data-id="' + d.id + '"><button type="button" class="nomd">' + esc(d.nom || nomDe(d)) + '<small>' + (d.id === D.id ? 'Ouvert' : 'Modifié le ' + new Date(d.maj).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })) + '</small></button><button type="button" data-o="copie">Dupliquer</button><button type="button" data-o="suppr" class="sup">Supprimer</button></div>'; }).join('');
        z.onclick = function (e) {
          var b = e.target.closest('button'), l = e.target.closest('.ligne'); if (!b) return; var d = L.filter(function (x) { return x.id === l.dataset.id; })[0];
          if (b.dataset.o === 'copie') { var n = copie(d); n.id = ident(); n.maj = Date.now(); n.nom = null; base('readwrite', function (s) { return s.put(n); }).then(liste2); }
          else if (b.dataset.o === 'suppr') { if (!confirm('Supprimer « ' + (d.nom || nomDe(d)) + ' » ? Ce document sera perdu.')) return; clearTimeout(att2); base('readwrite', function (s) { return s.delete(d.id); }).then(function () { if (d.id !== D.id) return liste2(); tous().then(function (R) { if (R.length) { ouvrir(R[0]); liste2(); } else { D = null; dlgNeuf(); } }); }); }
          else { DL.close(); ouvrir(d); }
        };
      });
    }
    liste2();
    $('#dE').onclick = function () { tous().then(function (L) { telecharger(new Blob([JSON.stringify({ mathenlarge: 'tests', docs: L })], { type: 'application/json' }), 'Mes tests ' + new Date().toLocaleDateString('fr-FR').replace(/\//g, '-') + '.json'); }); };
    $('#dI').onclick = function () { var i = el('input'); i.type = 'file'; i.accept = '.json,.docx'; i.onchange = function () { if (i.files[0]) ouvrirFichier(i.files[0], liste2); }; i.click(); };
  }
  function ouvrirFichier(f, suite) {
    if (/\.docx$/i.test(f.name)) return F.lireWord(f).then(function (c) { DL.close(); ouvrir({ id: ident(), classe: D.classe, ab: false, A: { type: 'doc', content: c }, B: null, maj: Date.now() }); garder(true); }, function () { dit('Ce fichier Word n\'a pas pu être lu.'); });
    f.text().then(function (t) { var j = JSON.parse(t); if (j.mathenlarge !== 'tests' || !Array.isArray(j.docs)) throw 0; j.docs.forEach(function (d) { ED.A.schema.nodeFromJSON(d.A); }); return tous().then(function (L) { return base('readwrite', function (s) { j.docs.forEach(function (d) { var a = L.filter(function (x) { return x.id === d.id; })[0]; if (!a || a.maj < d.maj) s.put(d); }); }); }); }).then(function () { dit('Documents ajoutés.'); suite(); }, function () { dit('Ce fichier ne vient pas de cette page.'); });
  }
  function telecharger(b, nom) { var a = el('a'); a.href = URL.createObjectURL(b); a.download = nom.replace(/[\\/:*?"<>|·]+/g, ' ').replace(/\s+/g, ' '); document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(a.href); }, 5000); }

  /* ═════ Imprimer : une copie exacte de chaque feuille ═════ */
  function imprimer() {
    pages(); var z = $('#impression'), V = D.ab ? ['A', 'B'] : ['A']; z.innerHTML = ''; z.className = cor ? 'enCorrige' : '';
    V.forEach(function (v, k) {
      var ed = ED[v], n = ed.nbPages; for (var i = 0; i < n; i++) { var p = el('div', 'pg'), d = el('div'), c = ed.view.dom.cloneNode(true); c.removeAttribute('contenteditable'); c.classList.add('nu'); c.querySelectorAll('.ProseMirror-selectednode').forEach(function (x) { x.classList.remove('ProseMirror-selectednode'); }); d.style.top = -i * (PAGE + ECART) + 'px'; d.appendChild(c); p.appendChild(d); z.appendChild(p); }
      if (n % 2 && k < V.length - 1) z.appendChild(el('div', 'pg'));      // recto verso : la version suivante commence sur une feuille neuve
    });
    Promise.all(Array.prototype.map.call(z.querySelectorAll('img'), function (i) { return i.decode ? i.decode().catch(function () {}) : 0; })).then(function () { window.print(); });
  }
  addEventListener('afterprint', function () { $('#impression').innerHTML = ''; });

  /* ═════ Word ═════ */
  var TW = 56.7, LARG = 10400;
  function marques(m) { var o = {}; (m || []).forEach(function (x) { var a = x.attrs || {}; if (x.type === 'bold') o.b = 1; if (x.type === 'italic') o.i = 1; if (x.type === 'underline') o.u = 1; if (x.type === 'strike') o.s = 1; if (x.type === 'superscript') o.sup = 1; if (x.type === 'subscript') o.sub = 1; if (x.type === 'code') o.police = 'Consolas'; if (x.type === 'highlight') o.fond = hexa(a.color || '#fff2a8'); if (x.type === 'textStyle') { if (a.color) o.c = hexa(a.color); if (a.fontFamily) o.police = a.fontFamily.replace(/["']/g, '').split(',')[0]; if (a.fontSize) o.sz = Math.round(parseFloat(a.fontSize) * 2); } }); return o; }
  function hexa(c) { var m = /rgba?\((\d+)\D+(\d+)\D+(\d+)/.exec(c); return m ? [1, 2, 3].map(function (i) { return ('0' + (+m[i]).toString(16)).slice(-2); }).join('').toUpperCase() : /^#[0-9a-f]{6}$/i.test(c) ? c.slice(1).toUpperCase() : '111111'; }
  function wIn(L, def, v) { return (L || []).map(function (j) { var o = Object.assign({}, def, marques(j.marks)); return j.type === 'text' ? W.r(j.text, o) : j.type === 'maths' ? W.mathml(grand(j.attrs.tex).replace(/^\\displaystyle /, ''), o.sz) : j.type === 'hardBreak' ? W.r('\n', o) : j.type === 'auto' ? W.r(j.attrs.k === 'total' ? nb(total()) : 'Version ' + v, o) : ''; }).join(''); }
  function wBloc(L, o, v) {                                      // o : { ind, large, pre, col, colle }
    var sortie = '', X1 = L || [];
    X1.forEach(function (j, i) {
      var a = j.attrs || {}, suiv = X1[i + 1], colle = o.colle || (suiv && (suiv.type === 'lignes' && !cor || j.type === 'paragraph' && /^(table|image)$/.test(suiv.type))), ind = o.ind || 0, large = o.large || LARG - ind, pre = ''; if (o.pre && !o.pre.mis) { pre = o.pre.x; o.pre.mis = 1; }
      var par = function (x, q) { return W.p(pre + x, Object.assign({ ap: 50, ind: ind, sus: pre ? o.sus || ind : 0, colle: colle, al: { center: 'center', right: 'right', justify: 'both' }[a.textAlign] }, q)); };
      var T0 = function () { return pre ? W.p(pre, { ap: 0, ind: ind, sus: o.sus || ind, colle: 1 }) : ''; };
      switch (j.type) {
        case 'paragraph': sortie += par(wIn(j.content, { c: o.col }, v)); break;
        case 'heading': sortie += par(wIn(j.content, { b: 1, sz: { 1: 36, 2: 28, 3: 24 }[a.level], c: o.col }, v), { av: 120, colle: 1 }); break;
        case 'blockquote': sortie += T0() + W.table([{ c: [{ w: large, haut: 1, x: wBloc(j.content, { large: large - 200, col: o.col }, v) }] }], { ind: ind }) + W.p('', { ap: 0, ligne: 80 }); break;
        case 'bulletList': case 'orderedList': (j.content || []).forEach(function (li, k) { var n = j.type === 'bulletList' ? '•' : a.type === 'a' ? String.fromCharCode(97 + k % 26) + ')' : (a.start || 1) + k + '.'; if (pre && !k) { sortie += T0(); } sortie += wBloc(li.content, { ind: ind + 380, sus: 380, pre: { x: W.r(n + '\t', { b: j.type !== 'bulletList', c: o.col }) }, large: large - 380, col: o.col, colle: colle }, v); }); break;
        case 'lignes': if (cor) { sortie += T0(); break; } if (/cadre|carr/.test(a.genre)) { sortie += T0() + W.table(a.genre === 'cadre' ? [{ h: Math.round(a.n * 5 * TW), exact: 1, c: [{ w: large, x: '' }] }] : Array.from({ length: a.n }, function () { return { h: Math.round(5 * TW), exact: 1, c: Array.from({ length: Math.floor(large / (5 * TW)) }, function () { return { w: Math.round(5 * TW), x: W.r('', {}) }; }) }; }), { ind: ind, trait: a.genre === 'carreaux' ? 'C3CAD6' : null, marge: 0 }) + W.p('', { ap: 0, ligne: 80 }); break; } sortie += T0(); for (var k = 0; k < a.n; k++) sortie += W.p('', { bord: 'bottom', suite: 1, ligne: a.genre === 'serre' ? 397 : 454, ap: 0, ind: ind, colle: k < a.n - 1 && (a.n < 13 || !k) }); break;
        case 'image': var im = W.octets(a.src); sortie += T0() + W.p(W.image(im, Math.min(a.mm, large / TW), Math.min(a.mm, large / TW) * a.ratio, /jpeg/.test(a.src.slice(0, 20)) ? 'jpeg' : 'png'), { al: { g: 'left', c: 'center', d: 'right' }[a.al], ap: 80, ind: a.al === 'g' ? ind : 0, colle: colle }); break;
        case 'table': sortie += T0() + wTable(j, ind, large, o, v) + W.p('', { ap: 0, ligne: 100 }); break;
        case 'cols': var r = a.r === 2 ? .64 : a.r === 3 ? .36 : .5, w1 = Math.round(large * r); sortie += T0() + W.table([{ c: [{ w: w1, bord: 0, haut: 1, x: wBloc(j.content[0].content, { large: w1 - 200, col: o.col }, v) }, { w: large - w1, bord: 0, haut: 1, x: wBloc(j.content[1].content, { large: large - w1 - 200, col: o.col }, v) }] }], { ind: ind }) + W.p('', { ap: 0, ligne: 80 }); break;
        case 'tete': sortie += W.p(wIn(j.content[0].content, { b: 1, sz: 25 }, v) + W.r('\t', {}) + wIn(j.content[1].content, { sz: 20 }, v), { tabs: [['right', 10380]], ap: 0 }); break;
        case 'nom': sortie += W.p(W.r('Nom, prénom : \t   Classe : \t'), { tabs: [['left', 7400, 'dot'], ['left', 10380, 'dot']], av: 90, ap: 110 }); break;
        case 'comp': sortie += W.table([{ h: 260, c: [{ w: 4200, x: W.r('Compétences', { b: 1, sz: 19 }) }].concat(NIVX.map(function (n) { return { w: 1550, al: 'center', x: W.r(n, { sz: 19 }) }; })) }].concat(a.l.map(function (x) { return { h: 260, c: [{ w: 4200, x: W.r(x, { b: 1, sz: 19 }) }].concat(NIVX.map(function () { return { w: 1550, x: '' }; })) }; }))) + W.p('', { ap: 0, ligne: 100 }); break;
        case 'saut': sortie += '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'; break;
        case 'exo': o.nq.q = 0; sortie += W.p(W.r('Exercice ' + ++o.nq.e + (j.content && j.content.length ? ' : ' : ''), { b: 1, sz: 24 }) + wIn(j.content, { b: 1, sz: 24 }, v) + (a.pts ? W.r('\t' + nb(a.pts) + (a.pts > 1 ? ' points' : ' point'), { sz: 20 }) : ''), { tabs: [['right', 10380]], av: 200, ap: 60, colle: 1 }); break;
        case 'duo': var wd = Math.round(large / 2), cel = j.content.map(function (x) { return wBloc([x], { nq: o.nq, dans: wd - 330 }, v); }); sortie += W.table([{ c: [{ w: wd, trait: 'right', haut: 1, x: cel[0] }, { w: large - wd, bord: 0, haut: 1, x: cel[1] || '' }] }], { ind: ind, marge: 150 }) + W.p('', { ap: 0, ligne: 80 }); break;
        case 'question': var lq = o.dans || LARG, q = wBloc(j.content, { ind: 380, sus: 380, pre: { x: W.r(++o.nq.q + '.\t', { b: 1 }) }, large: lq - 380 }, v); if (a.pts) q = q.replace('</w:p>', W.r('\t/ ' + nb(a.pts), { sz: 19, c: '444444' }) + '</w:p>').replace(/(<w:p><w:pPr>(?:<w:keepNext\/>)?<w:keepLines\/>)/, '$1<w:tabs><w:tab w:val="left" w:pos="380"/><w:tab w:val="right" w:pos="' + (lq - 20) + '"/></w:tabs>'); sortie += q + W.p('', { ap: 0, ligne: 80 }); break;
        case 'corrige': if (cor) sortie += T0() + wBloc(j.content, { ind: ind + 200, large: large - 200, col: '14552F' }, v); break;
      }
    });
    return sortie || W.p('', { ap: 0 });
  }
  function wTable(j, ind, large, o, v) {
    var L = j.content || [], nc = 0, w = [], occ = {}; L[0].content.forEach(function (c) { nc += (c.attrs && c.attrs.colspan) || 1; }); var fixe = false;
    L[0].content.forEach(function (c) { var s = (c.attrs && c.attrs.colspan) || 1, cw = c.attrs && c.attrs.colwidth; for (var i = 0; i < s; i++) { w.push(cw && cw[i] ? (fixe = true, cw[i] * 15) : 0); } });
    var libre = w.filter(function (x) { return !x; }).length, pris = w.reduce(function (a, b) { return a + b; }, 0); if (libre) { var m = Math.max(400, Math.floor((large - pris) / libre)); w = w.map(function (x) { return x || m; }); } var tot = w.reduce(function (a, b) { return a + b; }, 0); if (tot > large) w = w.map(function (x) { return Math.floor(x * large / tot); });
    return W.table(L.map(function (r, nl) {
      var c = [], k = 0, cel = (r.content || []).slice();
      while (k < nc) { var oc = occ[nl + ',' + k]; if (oc) { var wo = 0; for (var z = 0; z < oc; z++) wo += w[k + z]; c.push({ w: wo, plein: oc > 1 ? oc : 0, suite: 1, bord: j.attrs && j.attrs.sans ? 0 : 1, x: '' }); k += oc; continue; } var t = cel.shift(); if (!t) break; var a = t.attrs || {}, s = a.colspan || 1, wt = 0; for (var i = 0; i < s; i++) wt += w[k + i] || 0; for (var q = 1; q < (a.rowspan || 1); q++) occ[nl + q + ',' + k] = s; c.push({ w: wt, plein: s > 1 ? s : 0, debut: (a.rowspan || 1) > 1, bord: j.attrs && j.attrs.sans ? 0 : 1, fond: t.type === 'tableHeader' && !(j.attrs && j.attrs.sans) ? 'EEF1F5' : '', x: wBloc(t.type === 'tableHeader' ? gras(t.content) : t.content, { large: wt - 180, col: o.col }, v) }); k += s; }
      return { c: c };
    }), { ind: ind });
  }
  function gras(L) { return copie(L).map(function va(j) { if (j.type === 'text') j.marks = (j.marks || []).concat([{ type: 'bold' }]); if (j.content) j.content = j.content.map(va); return j; }); }
  function section(v) {
    var L = ED[v].getJSON().content.slice(), c = '', nq = { e: 0, q: 0 }, H = 0;
    if (L[0].type === 'bande') { var b = L.shift(); H = Math.round((ED[v].vide / MM - 7) * TW); c += W.table([{ h: H, c: [{ w: LARG, bord: 0, haut: 1, x: wBloc(b.content, { nq: { e: 0, q: 0 } }, v) }] }], { marge: 0 }) + W.p(W.r('à découper', { sz: 17, c: '666666' }), { al: 'center', bord: 'top', trait: 'dashed', gros: 8, cb: '777777', av: 60, ap: 120, ligne: 220 }); }
    return { corps: c + wBloc(L, { nq: nq }, v), verso: H && !cor ? H + 400 : 0 };
  }
  $('#bWord').onclick = function () { try { pages(); telecharger(W.fichier((D.ab ? ['A', 'B'] : ['A']).map(section), nomDe(D)), nomDe(D) + (cor ? ' corrigé' : '') + '.docx'); dit('Le fichier Word est dans vos téléchargements.'); } catch (e) { console.error(e); dit('Le fichier Word n\'a pas pu être fabriqué.'); } };

  /* ═════ Démarrage ═════ */
  $('#bImpr').onclick = imprimer; $('#bNeuf').onclick = dlgNeuf; $('#bDocs').onclick = dlgDocs;
  $('#zM').onclick = function () { zoomer(zoom / 1.15); }; $('#zP').onclick = function () { zoomer(zoom * 1.15); }; $('#zV').onclick = function () { zoomer(null); };
  $('.barre').addEventListener('click', function (e) { var b = e.target.closest('.seg button'); if (!b) return; if (b.dataset.ver) montrer(b.dataset.ver, cor); else montrer(ver, b.dataset.c === '1'); });
  $('#infoB').addEventListener('click', function (e) { if (e.target.id === 'bRefaire') { D.B = null; auB(); montrer('B', cor); garder(); } });
  document.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && /^[ps]$/i.test(e.key) && !e.defaultPrevented) { e.preventDefault(); e.key.toLowerCase() === 'p' ? imprimer() : garder(true); } });
  var att3; addEventListener('resize', function () { clearTimeout(att3); att3 = setTimeout(function () { if (auto) zoomer(null); }, 100); });
  addEventListener('pagehide', function () { if (D) garder(true); });
  ED.A = fabriquer('A'); ED.B = fabriquer('B'); zoomer(null);
  window.MelTest = { poserCourte: poserCourte, ligne: ligne, ED: ED, doc: function () { return D; }, inserer: inserer, paginer: pages, avecLignes: avecLignes };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (D) pages(); });
  tous().then(function (L) { var id; try { id = localStorage.getItem('mel-test-ouvert'); } catch (e) {} var d = L.filter(function (x) { return x.id === id; })[0] || L[0]; if (d) ouvrir(d); else dlgNeuf(); }, function () { dit('Ce navigateur ne garde pas les documents.'); dlgNeuf(); });
})();
