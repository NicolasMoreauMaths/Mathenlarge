/* ═══════════════════════════════════════════════════════════════
   test-word.js — Mathenlarge
   Fabrique un vrai fichier Word (.docx) dans le navigateur : textes, tableaux, images
   et formules que Word sait modifier (les $…$ deviennent des équations Word).
   Utilisé par tests-prof.html. Rien n'est envoyé en ligne.

   MelWord.mathml(latex)        formule → équation Word (OMML)
   MelWord.html(html, opts)     petit HTML d'énoncé → blocs Word (promesse)
   MelWord.fichier(corps, opts) corps → Blob .docx
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';
  var x = function (s) { return String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ───────── Formules : KaTeX → MathML → équation Word ───────── */
  var TAILLE = 22, FRAC = 3;                           // demi-points ; FRAC : ce qu'on ajoute aux fractions
  var COUL = '';                                       // couleur de la formule en cours
  function mr(t, droit, sz, gras) { if (t === '') return ''; return '<m:r><m:rPr>' + (droit === 'nor' ? '<m:nor/>' : '<m:sty m:val="' + (gras ? (droit ? 'b' : 'bi') : droit ? 'p' : 'i') + '"/>') + '</m:rPr><w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/>' + (gras ? '<w:b/>' : '') + COUL + '<w:sz w:val="' + sz + '"/></w:rPr><m:t xml:space="preserve">' + x(t) + '</m:t></m:r>'; }
  function enfants(n) { return Array.prototype.filter.call(n.childNodes, function (c) { return c.nodeType === 1 && c.localName !== 'annotation'; }); }
  function aplat(n) {                                  // rangées et styles sans effet : on les ouvre
    var o = [];
    enfants(n).forEach(function (c) { if (/^(mrow|mstyle|mpadded|semantics)$/.test(c.localName) && !cloture(c) && !gras(c)) o = o.concat(aplat(c)); else o.push(c); });
    return o;
  }
  function gras(n) { return /bold/.test(n.getAttribute('mathvariant') || ''); }
  function cloture(n) { var e = enfants(n), a = e[0], b = e[e.length - 1]; return n.localName === 'mrow' && e.length > 2 && a.localName === 'mo' && b.localName === 'mo' && a.getAttribute('fence') === 'true' && b.getAttribute('fence') === 'true'; }
  function rangee(liste, sz, g) {
    var o = '', i = 0;
    while (i < liste.length) {
      var c = liste[i];
      if (c.localName === 'mn') {                      // 1{,}5 et 12\,000 restent d'un seul tenant
        var t = c.textContent, j = i + 1, b = gras(c);
        while (j + 1 < liste.length && liste[j + 1].localName === 'mn' && ((liste[j].localName === 'mo' && liste[j].textContent === ',') || (liste[j].localName === 'mspace' && /0\.16/.test(liste[j].getAttribute('width') || '')))) { t += (liste[j].localName === 'mo' ? ',' : '\u202f') + liste[j + 1].textContent; j += 2; }
        o += mr(t, true, sz, g || b); i = j; continue;
      }
      o += noeud(c, sz, g); i++;
    }
    return o;
  }
  var dans = function (n, sz, g) { return n ? (/^(mrow|mstyle|mpadded|math|semantics)$/.test(n.localName) && !cloture(n) ? rangee(aplat(n), sz, g || gras(n)) : noeud(n, sz, g)) : ''; };
  function noeud(n, sz, g) {
    var e = enfants(n), t = n.textContent, k = n.localName; g = g || gras(n);
    var E = function (tag, c, s) { return '<m:' + tag + '>' + dans(c, s || sz, g) + '</m:' + tag + '>'; };
    switch (k) {
      case 'mi': return mr(t, t.length > 1 || n.getAttribute('mathvariant') === 'normal', sz, g);
      case 'mn': return mr(t, true, sz, g);
      case 'mtext': return mr(t.replace(/\u00a0/g, ' '), 'nor', sz, g);
      case 'mo': return mr(t === '\u2061' ? '' : t, true, sz, g);
      case 'mspace': return mr(parseFloat(n.getAttribute('width') || 0) > .5 ? '\u2003' : '\u2009', 'nor', sz);
      case 'mfrac': return '<m:f>' + (n.getAttribute('linethickness') === '0px' ? '<m:fPr><m:type m:val="noBar"/></m:fPr>' : '') + E('num', e[0], sz + FRAC) + E('den', e[1], sz + FRAC) + '</m:f>';
      case 'msup': return '<m:sSup>' + E('e', e[0]) + E('sup', e[1]) + '</m:sSup>';
      case 'msub': return '<m:sSub>' + E('e', e[0]) + E('sub', e[1]) + '</m:sSub>';
      case 'msubsup': return '<m:sSubSup>' + E('e', e[0]) + E('sub', e[1]) + E('sup', e[2]) + '</m:sSubSup>';
      case 'msqrt': return '<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>' + rangee(aplat(n), sz, g) + '</m:e></m:rad>';
      case 'mroot': return '<m:rad>' + E('deg', e[1]) + E('e', e[0]) + '</m:rad>';
      case 'mover': case 'munder': {
        var s = e[1].textContent, haut = k === 'mover';
        var ac = { 'ˊ': '\u0301', '´': '\u0301', 'ˋ': '\u0300', '`': '\u0300', 'ˆ': '\u0302', '^': '\u0302', '¨': '\u0308', '¸': '\u0327' }[s];      // é, è, ê… dans un \text{}
        if (haut && ac && e[0].localName === 'mtext') return mr((e[0].textContent + ac).normalize('NFC'), 'nor', sz, g);
        if (haut && /[→⃗]/.test(s)) return '<m:acc><m:accPr><m:chr m:val="\u20D7"/></m:accPr>' + E('e', e[0]) + '</m:acc>';
        if (haut && /[\^ˆ̂]/.test(s)) return '<m:acc><m:accPr><m:chr m:val="\u0302"/></m:accPr>' + E('e', e[0]) + '</m:acc>';
        if (/^[‾¯ˉ_\u0332]$/.test(s)) return '<m:bar><m:barPr><m:pos m:val="' + (haut ? 'top' : 'bot') + '"/></m:barPr>' + E('e', e[0]) + '</m:bar>';
        if (/[⏞⏟]/.test(s)) return '<m:groupChr><m:groupChrPr><m:chr m:val="' + s + '"/><m:pos m:val="' + (haut ? 'top' : 'bot') + '"/></m:groupChrPr>' + E('e', e[0]) + '</m:groupChr>';
        return haut ? '<m:limUpp>' + E('e', e[0]) + E('lim', e[1]) + '</m:limUpp>' : '<m:limLow>' + E('e', e[0]) + E('lim', e[1]) + '</m:limLow>';
      }
      case 'mtable': return '<m:m>' + e.map(function (r) { return '<m:mr>' + enfants(r).map(function (d) { return '<m:e>' + rangee(aplat(d), sz, g) + '</m:e>'; }).join('') + '</m:mr>'; }).join('') + '</m:m>';
      case 'mrow': if (cloture(n)) return '<m:d><m:dPr><m:begChr m:val="' + x(e[0].textContent) + '"/><m:endChr m:val="' + x(e[e.length - 1].textContent) + '"/></m:dPr><m:e>' + rangee([].concat.apply([], e.slice(1, -1).map(function (c) { return /^(mrow|mstyle)$/.test(c.localName) && !cloture(c) ? aplat(c) : [c]; })), sz, g) + '</m:e></m:d>';
    }
    return rangee(aplat(n), sz, g);
  }
  function mathml(latex, sz, o) {                      // o : { b (gras), c (couleur) }
    o = o || {}; COUL = o.c ? '<w:color w:val="' + o.c + '"/>' : '';
    try {
      var h = katex.renderToString(latex.replace(/\\boldsymbol\{/g, '\\mathbf{'), { output: 'mathml', throwOnError: true, strict: false });
      var d = new DOMParser().parseFromString(h.replace(/^[\s\S]*?(<math[\s\S]*<\/math>)[\s\S]*$/, '$1'), 'application/xml'), m = d.documentElement;
      if (m.localName !== 'math') throw 0;
      return '<m:oMath>' + rangee(aplat(m), sz || TAILLE, !!o.b) + '</m:oMath>';
    } catch (e) { return r(latex, o); } finally { COUL = ''; }
  }

  /* ───────── Textes ───────── */
  function r(t, o) {
    o = o || {}; if (t === '') return '';
    return '<w:r><w:rPr>' + (o.police ? '<w:rFonts w:ascii="' + o.police + '" w:hAnsi="' + o.police + '" w:cs="' + o.police + '"/>' : '') + (o.b ? '<w:b/>' : '') + (o.i ? '<w:i/>' : '') + (o.s ? '<w:strike/>' : '') + (o.c ? '<w:color w:val="' + o.c + '"/>' : '') + '<w:sz w:val="' + (o.sz || TAILLE) + '"/><w:szCs w:val="' + (o.sz || TAILLE) + '"/>' + (o.u ? '<w:u w:val="single"/>' : '') + (o.fond ? '<w:shd w:val="clear" w:color="auto" w:fill="' + o.fond + '"/>' : '') + (o.sup || o.sub ? '<w:vertAlign w:val="' + (o.sup ? 'superscript' : 'subscript') + '"/>' : '') + '</w:rPr>' + String(t).split('\n').map(function (l, i) { return (i ? '<w:br/>' : '') + String(l).split('\t').map(function (u, k) { return (k ? '<w:tab/>' : '') + '<w:t xml:space="preserve">' + x(u) + '</w:t>'; }).join(''); }).join('') + '</w:r>';
  }
  function texte(t, o) {                                // texte avec des $formules$
    return String(t).split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/).map(function (s) { return /^\$[\s\S]+\$$/.test(s) && s.length > 2 ? mathml(s.replace(/^\$+|\$+$/g, ''), o && o.sz) : r(s, o); }).join('');
  }
  function p(dedans, o) {
    o = o || {};
    return '<w:p><w:pPr>' + (o.colle ? '<w:keepNext/>' : '') + '<w:keepLines/>' + (o.page ? '<w:pageBreakBefore/>' : '') + (o.num ? '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="' + o.num + '"/></w:numPr>' : '') + (o.bord ? '<w:pBdr>' + [o.bord].concat(o.suite ? ['between'] : []).map(function (cote) { return '<w:' + cote + ' w:val="' + (o.trait || 'dotted') + '" w:sz="' + (o.gros || 6) + '" w:space="1" w:color="' + (o.cb || '8A8F98') + '"/>'; }).join('') + '</w:pBdr>' : '') + (o.tabs ? '<w:tabs>' + o.tabs.map(function (t) { return '<w:tab w:val="' + t[0] + '" w:pos="' + t[1] + '"' + (t[2] ? ' w:leader="' + t[2] + '"' : '') + '/>'; }).join('') + '</w:tabs>' : '') +
      '<w:spacing w:before="' + (o.av || 0) + '" w:after="' + (o.ap == null ? 60 : o.ap) + '"' + (o.ligne ? ' w:line="' + o.ligne + '" w:lineRule="exact"' : o.inter ? ' w:line="' + o.inter + '" w:lineRule="auto"' : '') + '/>' + (o.ind && !o.num ? '<w:ind w:left="' + o.ind + '"' + (o.sus ? ' w:hanging="' + o.sus + '"' : '') + '/>' : '') + (o.al ? '<w:jc w:val="' + o.al + '"/>' : '') + '</w:pPr>' + dedans + '</w:p>';
  }
  /* o : page (commence une page), num (numéro de liste), inter (interligne, 240 = simple), ligne (hauteur exacte) */
  /* rangees : [{h, exact, c:[{w, x, bord, fond, al}]}] ; w en twips */
  function table(rangs, o) {
    o = o || {}; var b = function (v, c) { return ['top', 'left', 'bottom', 'right'].map(function (s) { return '<w:' + s + ' w:val="' + v + '" w:sz="' + (o.gros || 6) + '" w:space="0" w:color="' + (c || o.trait || '9AA3AE') + '"/>'; }).join(''); }, cols = rangs[0].c;
    return '<w:tbl><w:tblPr><w:tblW w:w="' + cols.reduce(function (s, c) { return s + c.w; }, 0) + '" w:type="dxa"/>' + (o.al ? '<w:jc w:val="' + o.al + '"/>' : '') + (o.ind ? '<w:tblInd w:w="' + o.ind + '" w:type="dxa"/>' : '') + '<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="' + (o.marge == null ? 90 : o.marge) + '" w:type="dxa"/><w:right w:w="' + (o.marge == null ? 90 : o.marge) + '" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>' + cols.map(function (c) { return '<w:gridCol w:w="' + c.w + '"/>'; }).join('') + '</w:tblGrid>' +
      rangs.map(function (l, nl) { return '<w:tr><w:trPr><w:cantSplit/>' + (l.h ? '<w:trHeight w:val="' + l.h + '" w:hRule="' + (l.exact ? 'exact' : 'atLeast') + '"/>' : '') + (o.titre && !nl ? '<w:tblHeader/>' : '') + '</w:trPr>' + l.c.map(function (c) { return '<w:tc><w:tcPr><w:tcW w:w="' + c.w + '" w:type="dxa"/>' + (c.plein ? '<w:gridSpan w:val="' + c.plein + '"/>' : '') + (c.debut ? '<w:vMerge w:val="restart"/>' : c.suite ? '<w:vMerge/>' : '') + '<w:tcBorders>' + (c.trait ? '<w:' + c.trait + ' w:val="single" w:sz="6" w:space="0" w:color="' + (o.trait || '6D7480') + '"/>' : b(c.bord === 0 ? 'nil' : 'single')) + '</w:tcBorders>' + (c.fond ? '<w:shd w:val="clear" w:color="auto" w:fill="' + c.fond + '"/>' : '') + '<w:vAlign w:val="' + (c.haut ? 'top' : 'center') + '"/></w:tcPr>' + (/<w:p[ >]/.test(c.x) ? c.x : p(c.x, { ap: 0, al: c.al })) + '</w:tc>'; }).join('') + '</w:tr>'; }).join('') + '</w:tbl>';
  }

  /* ───────── Images ───────── */
  var images = [];
  function image(png, lmm, hmm, type) {                 // png : Uint8Array ; type : png (défaut) ou jpeg
    var id = images.push({ d: png, t: type || 'png' }), cx = Math.round(lmm * 36000), cy = Math.round(hmm * 36000);
    return '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:docPr id="' + id + '" name="Figure ' + id + '"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="' + id + '" name="Figure ' + id + '"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdImg' + id + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
  }
  /* Image à côté du texte : cote « left » ou « right », le texte passe de l'autre côté */
  function flottante(png, lmm, hmm, type, cote) {
    return image(png, lmm, hmm, type).replace(/<wp:inline[^>]*>(<wp:extent[^>]*>)/, '<wp:anchor distT="0" distB="0" distL="' + (cote === 'left' ? 0 : 114300) + '" distR="' + (cote === 'left' ? 114300 : 0) + '" simplePos="0" relativeHeight="' + (251658240 + images.length) + '" behindDoc="0" locked="0" layoutInCell="1" allowOverlap="0"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="margin"><wp:align>' + cote + '</wp:align></wp:positionH><wp:positionV relativeFrom="paragraph"><wp:posOffset>60000</wp:posOffset></wp:positionV>$1<wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapSquare wrapText="' + (cote === 'left' ? 'right' : 'left') + '"/>').replace('</wp:inline>', '</wp:anchor>');
  }
  function octets(dataUrl) { var b = atob(dataUrl.split(',')[1]), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }

  /* ───────── Énoncé HTML (Starters) → Word ─────────
     o.img(dataURL) : dimensions, o.pre : début du premier paragraphe */
  function html(h, o) {
    o = o || {}; var d = document.createElement('div'); d.innerHTML = String(h).replace(/&nbsp;/g, '\u00a0');
    var blocs = [], cour = o.pre || '', un = 0;
    /* une formule peut être coupée par des balises : on la garde dans le même nœud de texte */
    function fin() { if (cour) { blocs.push(p(cour, Object.assign({}, o.par, un ? { sus: 0 } : {}))); un = 1; } cour = ''; }
    (function va(n, st) {
      Array.prototype.forEach.call(n.childNodes, function (c) {
        if (c.nodeType === 3) { cour += texte(c.nodeValue.replace(/[ \n\t]+/g, ' '), st); return; }
        if (c.nodeType !== 1) return;
        var k = c.localName, s = Object.assign({}, st);
        if (k === 'br') { fin(); return; }
        if (k === 'table') { fin(); blocs.push(tableau(c, o)); blocs.push(p('', { ap: 40, ligne: 80 })); return; }
        if (k === 'img') { var l = +c.dataset.mm || 60, ht = l * (+c.dataset.ratio || 1); fin(); blocs.push(p(image(octets(c.src), l, ht), { al: 'center', ap: 60 })); return; }
        if (k === 'b' || k === 'strong') s.b = 1; if (k === 'i' || k === 'em') s.i = 1; if (k === 'sup') s.sup = 1; if (k === 'code' || k === 'pre') s.police = 'Consolas';
        if (k === 'pre') { fin(); c.textContent.replace(/\n$/, '').split('\n').forEach(function (l) { blocs.push(p(r(l, s), { ap: 0, ind: 300 })); }); return; }
        if (k === 'div' || k === 'p') { fin(); va(c, s); fin(); return; }
        va(c, s);
      });
    })(d, { sz: o.sz });
    fin();
    return blocs.join('');
  }
  function tableau(t, o) {
    var R = Array.prototype.map.call(t.rows, function (l) { return Array.prototype.slice.call(l.cells); }), nc = Math.max.apply(null, R.map(function (l) { return l.reduce(function (s, c) { return s + (c.colSpan || 1); }, 0); })), L = o.large || 9600;
    var w = []; for (var i = 0; i < nc; i++) w.push(Math.max.apply(null, R.map(function (l) { return l[i] ? l[i].textContent.replace(/\\[a-z]+|[${}]/g, '').length : 1; })) * 130 + 420);
    var s = w.reduce(function (a, b) { return a + b; }, 0); if (s > L) w = w.map(function (v) { return Math.floor(v * L / s); });
    return table(R.map(function (l) { while (l.length < nc) l.push(null); return { c: l.map(function (c, k) { return { w: w[k], x: c ? texte(c.textContent.trim(), { b: c.localName === 'th', sz: o.sz }) : '', al: 'center', fond: c && c.localName === 'th' ? 'EEF1F5' : '' }; }) }; }), { al: 'center' });
  }

  /* ───────── Fichier .docx (zip sans compression) ───────── */
  var CRC = (function () { var t = []; for (var i = 0; i < 256; i++) { var c = i; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; } return t; })();
  function crc(u) { var c = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(F) {
    var enc = new TextEncoder(), parts = [], cen = [], pos = 0;
    F.forEach(function (f) {
      var n = enc.encode(f[0]), d = typeof f[1] === 'string' ? enc.encode(f[1]) : f[1], c = crc(d), h = new DataView(new ArrayBuffer(30)), q = new DataView(new ArrayBuffer(46));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 0x21, true); h.setUint32(14, c, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
      q.setUint32(0, 0x02014b50, true); q.setUint16(4, 20, true); q.setUint16(6, 20, true); q.setUint16(8, 0x800, true); q.setUint16(14, 0x21, true); q.setUint32(16, c, true); q.setUint32(20, d.length, true); q.setUint32(24, d.length, true); q.setUint16(28, n.length, true); q.setUint32(42, pos, true);
      parts.push(h, n, d); cen.push(q, n); pos += 30 + n.length + d.length;
    });
    var t = cen.reduce(function (s, b) { return s + (b.byteLength); }, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, F.length, true); e.setUint16(10, F.length, true); e.setUint32(12, t, true); e.setUint32(16, pos, true);
    return new Blob(parts.concat(cen, [e]), { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }
  var NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
  var TETE = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  /* sections : [{corps, verso, tete}] ; verso : hauteur (twips) laissée vide en haut des pages paires.
     copie : { nums: [premier numéro de chaque liste] } → mise en page des tests du professeur (Arial 12, interligne 1,5, marges 1 cm et 1,27 cm)
     copie.style (version aménagée) : { police, sz (demi-points), ligne (240 = simple), ttf : [normal, gras], rangés dans le fichier pour s'afficher partout } */
  function fichier(sections, titre, copie) {
    var heads = [], corps = '', M = copie ? [720, 283] : [753, 567], num = copie && copie.nums.length, S = copie && copie.style || { police: 'Arial', sz: 24, ligne: 360 }, ttf = S.ttf || [];
    function entete(contenu) { heads.push(TETE + '<w:hdr ' + NS + '>' + contenu + '</w:hdr>'); return heads.length; }
    var rien = p('', { ap: 0, ligne: 20 });
    sections.forEach(function (s, i) {
      var a = entete(s.tete || rien), b = entete(s.verso ? table([{ h: s.verso, exact: true, c: [{ w: 10400, bord: 0, x: '' }] }]) + rien : s.tete || rien);
      var sp = '<w:sectPr><w:headerReference w:type="default" r:id="rIdH' + a + '"/><w:headerReference w:type="even" r:id="rIdH' + b + '"/><w:type w:val="' + (i ? 'oddPage' : 'nextPage') + '"/>' + (s.paysage ? '<w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/>' : '<w:pgSz w:w="11906" w:h="16838"/>') + '<w:pgMar w:top="567" w:right="' + M[0] + '" w:bottom="567" w:left="' + M[0] + '" w:header="' + M[1] + '" w:footer="300" w:gutter="0"/><w:pgNumType w:start="1"/></w:sectPr>';
      corps += s.corps + (i < sections.length - 1 ? '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/>' + sp + '</w:pPr></w:p>' : sp);
    });
    var F = [
      ['[Content_Types].xml', TETE + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' + heads.map(function (h, i) { return '<Override PartName="/word/header' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>'; }).join('') + (num ? '<Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>' : '') + (ttf.length ? '<Default Extension="odttf" ContentType="application/vnd.openxmlformats-officedocument.obfuscatedFont"/><Override PartName="/word/fontTable.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.fontTable+xml"/>' : '') + '</Types>'],
      ['_rels/.rels', TETE + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>'],
      ['docProps/core.xml', TETE + '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>' + x(titre || 'Test') + '</dc:title></cp:coreProperties>'],
      ['word/_rels/document.xml.rels', TETE + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdT" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>' + (num ? '<Relationship Id="rIdN" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>' : '') + (ttf.length ? '<Relationship Id="rIdP" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/fontTable" Target="fontTable.xml"/>' : '') + heads.map(function (h, i) { return '<Relationship Id="rIdH' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header' + (i + 1) + '.xml"/>'; }).join('') + images.map(function (h, i) { return '<Relationship Id="rIdImg' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image' + (i + 1) + '.' + h.t + '"/>'; }).join('') + '</Relationships>'],
      ['word/styles.xml', copie ? TETE + '<w:styles ' + NS + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="' + S.police + '" w:hAnsi="' + S.police + '" w:cs="' + S.police + '" w:eastAsia="' + S.police + '"/><w:sz w:val="' + S.sz + '"/><w:szCs w:val="' + S.sz + '"/><w:lang w:val="fr-FR"/></w:rPr></w:rPrDefault><w:pPrDefault/></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:spacing w:before="0" w:after="0" w:line="' + S.ligne + '" w:lineRule="auto"/></w:pPr></w:style></w:styles>' : TETE + '<w:styles ' + NS + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri" w:eastAsia="Calibri"/><w:sz w:val="22"/><w:lang w:val="fr-FR"/></w:rPr></w:rPrDefault><w:pPrDefault/></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>'],
      ['word/settings.xml', TETE + '<w:settings ' + NS + '>' + (ttf.length ? '<w:embedTrueTypeFonts/>' : '') + '<w:evenAndOddHeaders/><m:mathPr><m:mathFont m:val="Cambria Math"/><m:smallFrac m:val="0"/><m:dispDef/></m:mathPr><w:themeFontLang w:val="fr-FR"/></w:settings>'],
      ['word/document.xml', TETE + '<w:document ' + NS + '><w:body>' + corps + '</w:body></w:document>']
    ];
    heads.forEach(function (h, i) { F.push(['word/header' + (i + 1) + '.xml', h]); });
    if (num) F.push(['word/numbering.xml', TETE + '<w:numbering ' + NS + '>' + copie.nums.map(function (n, i) { return '<w:abstractNum w:abstractNumId="' + i + '"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="' + n + '"/><w:numFmt w:val="decimal"/><w:lvlText w:val="%1."/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="720" w:hanging="360"/></w:pPr></w:lvl></w:abstractNum>'; }).join('') + copie.nums.map(function (n, i) { return '<w:num w:numId="' + (i + 1) + '"><w:abstractNumId w:val="' + i + '"/></w:num>'; }).join('') + '</w:numbering>']);
    if (ttf.length) {                                    // polices rangées dans le fichier, brouillées comme Word le demande (32 premiers octets)
      var cle = ['4D454C31-5445-5354-414D-454E41474531', '4D454C32-5445-5354-414D-454E41474532'];
      F.push(['word/fontTable.xml', TETE + '<w:fonts ' + NS + '><w:font w:name="' + S.police + '"><w:altName w:val="Arial"/><w:charset w:val="00"/><w:family w:val="swiss"/><w:pitch w:val="variable"/>' + ttf.map(function (t, i) { return '<w:' + ['embedRegular', 'embedBold'][i] + ' r:id="rIdP' + i + '" w:fontKey="{' + cle[i] + '}"/>'; }).join('') + '</w:font></w:fonts>']);
      F.push(['word/_rels/fontTable.xml.rels', TETE + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + ttf.map(function (t, i) { return '<Relationship Id="rIdP' + i + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="fonts/police' + i + '.odttf"/>'; }).join('') + '</Relationships>']);
      ttf.forEach(function (t, i) { var h = cle[i].replace(/-/g, '').match(/../g).reverse(), u = t.slice(); for (var k = 0; k < 32; k++) u[k] ^= parseInt(h[k % 16], 16); F.push(['word/fonts/police' + i + '.odttf', u]); });
    }
    images.forEach(function (d, i) { F.push(['word/media/image' + (i + 1) + '.' + d.t, d.d]); });
    images = [];
    return zip(F);
  }
  global.MelWord = { mathml: mathml, texte: texte, r: r, p: p, table: table, taille: function (n, f) { TAILLE = n; FRAC = f || 0; }, image: image, flottante: flottante, octets: octets, html: html, fichier: fichier };
})(window);
