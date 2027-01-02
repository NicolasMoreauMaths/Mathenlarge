/* tests-prof-fiches.js : lit ce qui existe déjà et le transforme en blocs pour « Créer un test » (tests-prof.js).
   MelFiches.lireFiche(url)    exercices d'une fiche du site : énoncés, questions, tableaux, figures, corrections
   MelFiches.lireStarter(url)  les dix questions d'un Starter
   MelFiches.lireWord(fichier) un ancien test .docx : textes, tableaux, images et équations
   MelFiches.blocs(html)       petit HTML avec des $formules$ → blocs
   Une page du site est ouverte dans un cadre caché, puis lue comme elle s'affiche : aucune fiche n'a besoin d'être adaptée. */
(function () {
  'use strict';
  var T = function (t, m) { return m && m.length ? { type: 'text', text: t, marks: m.map(function (x) { return typeof x === 'string' ? { type: x } : x; }) } : { type: 'text', text: t }; };
  var EMOJI = /(?:\p{Extended_Pictographic}(?![©®™↔→←✓✗☐☑▲△])[\u{1F3FB}-\u{1F3FF}]?(?:\u200d\p{Extended_Pictographic})*\ufe0f?|[\u{1F1E6}-\u{1F1FF}]{2})[ \u00a0]?/gu;
  var sansEmoji = function (t) { return t.replace(/([0-9])\ufe0f?\u20e3[ \u00a0]?/g, '$1. ').replace(/[⬜◻◽□▢]\ufe0f?/g, ' …… ').replace(EMOJI, function (m) { return /^[©®™↔↕✓✔✗☐☑▲△▶◀0-9]/.test(m) ? m : ''; }); };
  var classe = function (e) { return typeof e.className === 'string' ? e.className : (e.getAttribute && e.getAttribute('class')) || ''; };

  /* ───── Figures → images nettes ───── */
  function enImage(im, l, h, mm, photo, trait) {              // trait : dessin vectoriel, agrandi sans perte
    var z = photo ? Math.min(1, 1500 / l) : Math.max(1, Math.min(trait ? 80 : 4, 1100 / l)), k = document.createElement('canvas'); k.width = Math.round(l * z); k.height = Math.round(h * z);
    var x = k.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, k.width, k.height); x.drawImage(im, 0, 0, k.width, k.height);
    if (!photo) { k = rogner(k, z); mm *= k.width / (l * z); l = k.width; h = k.height; } mm = Math.max(12, Math.min(175, mm, 95 * l / h));
    return { type: 'image', attrs: { src: photo ? k.toDataURL('image/jpeg', .88) : k.toDataURL('image/png'), mm: Math.round(mm), ratio: h / l, al: 'c', d: null } };
  }
  function rogner(k, z) {                                      // enlève le blanc autour du dessin
    var W = k.width, H = k.height, d = k.getContext('2d').getImageData(0, 0, W, H).data, a = W, b = H, c = 0, e = 0; for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { var i = (y * W + x) * 4; if (d[i] + d[i + 1] + d[i + 2] < 750) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y; } } if (c <= a || e <= b) throw 0;             // rien de visible
    var m = Math.round(4 * z); a = Math.max(0, a - m); b = Math.max(0, b - m); c = Math.min(W, c + m); e = Math.min(H, e + m); var n = document.createElement('canvas'); n.width = c - a; n.height = e - b; n.getContext('2d').drawImage(k, -a, -b); return n;
  }
  function charger(src) { return new Promise(function (ok, non) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = non; i.src = src; }); }
  var PROP = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'fill-opacity', 'stroke-opacity', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'dominant-baseline', 'display', 'visibility'];
  function dessin(g, w) {                                     // un svg, une image ou un canvas de la page
    if (g.localName !== 'svg') { var L = g.naturalWidth || g.width, H = g.naturalHeight || g.height; return L && H ? new Promise(function (ok) { ok(enImage(g, L, H, (g.getBoundingClientRect().width || L) * .2, /jpe?g|webp/.test(g.src || ''))); }) : Promise.reject(); }
    var r = g.getBoundingClientRect(), vb = (g.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number); if (!(vb[2] > 0 && vb[3] > 0)) vb = [0, 0, parseFloat(g.getAttribute('width')) || r.width, parseFloat(g.getAttribute('height')) || r.height]; if (!(vb[2] > 0 && vb[3] > 0)) return Promise.reject();
    var c = g.cloneNode(true), a = g.querySelectorAll('*'), b = c.querySelectorAll('*');
    Array.prototype.forEach.call(a, function (x, k) { var s = w.getComputedStyle(x); PROP.forEach(function (p) { var v = s.getPropertyValue(p); if (v) b[k].style.setProperty(p, v); }); if (/^t(ext|span)$/.test(x.localName)) b[k].style.fontFamily = 'Calibri, Carlito, Arial, sans-serif'; });
    encrer(b);
    var s0 = w.getComputedStyle(g); c.removeAttribute('style'); ['fill', 'stroke', 'stroke-width', 'color'].forEach(function (p) { c.style.setProperty(p, s0.getPropertyValue(p)); });
    c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', vb[2]); c.setAttribute('height', vb[3]); if (!c.getAttribute('viewBox')) c.setAttribute('viewBox', vb.join(' '));
    var inclus = Promise.all(Array.prototype.map.call(c.querySelectorAll('image'), function (i) {      // images posées dans le dessin
      var u = i.getAttribute('href') || i.getAttribute('xlink:href') || ''; i.removeAttribute('xlink:href'); if (/^data:/.test(u)) return i.setAttribute('href', u);
      return fetch(new URL(u, w.document.baseURI)).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return new Promise(function (ok) { var l = new FileReader(); l.onload = function () { i.setAttribute('href', l.result); ok(); }; l.readAsDataURL(b); }); }).catch(function () { i.remove(); });
    }));
    var affiche = Math.min(r.width || vb[2], 900);
    return inclus.then(function () { return charger('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c))); }).then(function (i) { return enImage(i, vb[2], vb[3], affiche * .2, 0, 1); });
  }
  /* Figure tracée en clair sur fond sombre : on la repasse à l'encre */
  function clarte(c) { var m = /rgba?\((\d+)\D+(\d+)\D+(\d+)(?:\D+([\d.]+))?/.exec(c); return !m || m[4] === '0' ? null : (.3 * m[1] + .59 * m[2] + .11 * m[3]) / 255; }
  function encrer(L) {
    var cl = 0, so = 0, T2 = function (x) { return /^t(ext|span)$/.test(x.localName); }; Array.prototype.forEach.call(L, function (x) { if (!/^(line|path|polygon|polyline|circle|rect|ellipse|text|tspan)$/.test(x.localName)) return; var v = clarte(T2(x) ? x.style.fill : x.style.stroke); if (v != null) v > .62 ? cl++ : so++; }); if (cl <= so) return;
    Array.prototype.forEach.call(L, function (x) { var a = clarte(x.style.stroke), b = clarte(x.style.fill); if (T2(x)) { if (b > .55) x.style.fill = '#111'; if (a != null) x.style.stroke = 'none'; return; } if (a > .62) x.style.stroke = '#111'; if (b != null && b < .35) x.style.fill = '#fff'; else if (b > .8 && a == null && /^(circle|path)$/.test(x.localName)) x.style.fill = '#111'; });
  }
  /* Blocs Scratch et autres habillages : on photographie le morceau de page */
  var STY = ['display', 'position', 'left', 'top', 'right', 'bottom', 'width', 'height', 'min-width', 'min-height', 'margin', 'padding', 'border', 'border-radius', 'background-color', 'background-image', 'color', 'font-size', 'font-weight', 'font-style', 'font-family', 'line-height', 'text-align', 'white-space', 'flex-direction', 'flex-wrap', 'align-items', 'justify-content', 'gap', 'flex', 'grid-template-columns', 'box-sizing', 'overflow', 'clip-path', 'transform', 'vertical-align', 'fill', 'stroke', 'stroke-width', 'border-collapse', 'opacity', 'z-index', 'float', 'letter-spacing'];
  function photo(g, w) {
    var scr = g.matches(SCR); if (scr) g = g.querySelector('.block-stack') || g; var r = g.getBoundingClientRect(); if (r.width < 20 || r.height < 12) return Promise.reject(); var c = g.cloneNode(true), a = [g].concat(Array.prototype.slice.call(g.querySelectorAll('*'))), b = [c].concat(Array.prototype.slice.call(c.querySelectorAll('*')));
    a.forEach(function (x, k) {
      var s = w.getComputedStyle(x), t = ''; STY.forEach(function (p) { if (scr && !/^svg$/.test(x.localName) && x.textContent.trim() && /^(width|height|white-space|font-family)$/.test(p)) return; var v = s.getPropertyValue(p); if (v && !/url\(/.test(v)) t += p + ':' + v + ';'; }); if (scr) t += 'white-space:nowrap;font-family:Arial,sans-serif;'; b[k].removeAttribute('class'); b[k].setAttribute('style', t);
      ['::before', '::after'].forEach(function (ps) { var q = w.getComputedStyle(x, ps), v = q.getPropertyValue('content'); if (!v || v === 'none' || v === 'normal' || q.display === 'none') return; var e = document.createElement('span'), u = ''; STY.forEach(function (p) { var z = q.getPropertyValue(p); if (z && !/url\(/.test(z)) u += p + ':' + z + ';'; }); e.setAttribute('style', u); e.textContent = v.replace(/^"|"$/g, ''); ps === '::before' ? b[k].insertBefore(e, b[k].firstChild) : b[k].appendChild(e); });
      if (/^(input|select)$/.test(x.localName)) { var z = document.createElement('span'); z.setAttribute('style', t + 'display:inline-block;'); z.textContent = x.localName === 'select' ? '\u00a0' : x.value || '\u00a0'; b[k].replaceWith(z); }
    });
    Array.prototype.forEach.call(c.querySelectorAll('script,button'), function (x) { x.remove(); });
    c.style.margin = '0'; c.style.boxShadow = 'none'; var L = Math.ceil(r.width) + 4, H = Math.ceil(r.height) + 4, d = document.createElement('div'); d.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml'); d.appendChild(c);
    return charger('data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + L + '" height="' + H + '"><foreignObject width="100%" height="100%">' + new XMLSerializer().serializeToString(d) + '</foreignObject></svg>')).then(function (i) { return enImage(i, L, H, L * .2); });
  }

  /* ───── Une page affichée → blocs ─────
     c : { w (fenêtre), att (promesses des images), corr (vrai si on lit une correction) } */
  var SAUTER = /(^|[\s_-])(hints?|hints?-.*|indices?|indice\d?|mi-goto|lieu|btn|btn-.*|boutons?|actions?|reveal.*|mi|mi-.*|cq-.*|atelier|lids|mots|side|stage|console|tour-badge|no|seen.*|memory|journal|tag|tags|tag-row|etag|exercise-tag|exo-tag|tr|score.*|exo-score|feedback|etat|progress.*|barre|jalons|chrono.*|compteur|no-?print|retour.*|toggle.*|verif.*|star.*|aide|aides|coup-de-pouce|lecteur|sr-only|rb|sb|header-right|hr2)(?=\s|$)/i;
  var CORR = /(^|\s)(correction|correction-box|corr|corrige|corrigé|solution|answer|reponse-prof)(?=\s|$)/i;
  var SCR = '.scratch-workspace,.block-stack,.scratch,.scratchblocks,.sb3,.s-block,.blocs-scratch,.s-script';
  function visible(e, c) { if (!c.w) return true; var s = c.w.getComputedStyle(e); return !(s.display === 'none' || (s.visibility === 'hidden' && !c.corr)); }
  var BLOC = /^(address|article|aside|blockquote|dd|details|div|dl|dt|fieldset|figcaption|figure|footer|form|h[1-6]|header|hr|li|main|nav|ol|p|pre|section|table|ul|summary)$/;
  function enRang(e, c) {                                       // morceaux courts posés côte à côte : une seule ligne de texte
    var p = e.parentElement, s = p && c.w.getComputedStyle(p); if (!s || s.display !== 'flex' || /column/.test(s.flexDirection) || p.children.length < 2 || longueur(p) > 80 || p.querySelector('table,ul,ol,p+p,svg:not(.katex svg)')) return false;
    var h = p.getBoundingClientRect(), hm = 0; Array.prototype.forEach.call(p.children, function (x) { hm = Math.max(hm, x.getBoundingClientRect().height); }); return h.height < hm * 1.6 + 24;
  }
  function estBloc(e, c) { if (!c.w) return BLOC.test(e.localName); if (enRang(e, c)) return false; var d = c.w.getComputedStyle(e).display; if (d === 'inline-block' || d === 'inline-flex' || d === 'inline-grid' || d === 'inline') return false; if (d === 'contents') return BLOC.test(e.localName); return true; }
  function tex(k) { var a = k.querySelector('annotation'); return a ? a.textContent.trim() : ''; }
  function mathml(n) {
    var k = n.localName, E = Array.prototype.map.call(n.children, mathml), t = function () { return n.textContent.trim().replace(/′|'/g, "'").replace(/[→×÷≤≥≠≈]/g, function (c) { return { '→': '\\to ', '×': '\\times ', '÷': '\\div ', '≤': '\\leqslant ', '≥': '\\geqslant ', '≠': '\\neq ', '≈': '\\approx ' }[c]; }); };
    if (!n.children.length) return k === 'mspace' ? '\\;' : t(); if (k === 'mfrac') return '\\dfrac{' + E[0] + '}{' + E[1] + '}'; if (k === 'msup') return '{' + E[0] + '}^{' + E[1] + '}'; if (k === 'msub') return '{' + E[0] + '}_{' + E[1] + '}'; if (k === 'msqrt') return '\\sqrt{' + E.join('') + '}';
    if (k === 'mover') return (/to/.test(E[1]) ? '\\overrightarrow{' : '\\widehat{') + E[0] + '}'; if (k === 'annotation') return ''; return E.join('');
  }
  function formules(t, m) {                                    // texte brut avec $…$, \(…\) ou \[…\]
    return t.split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\])/).map(function (s) { var f = /^(\$\$|\$|\\\(|\\\[)([\s\S]+?)(\$\$|\$|\\\)|\\\])$/.exec(s); if (f) return { type: 'maths', attrs: { tex: f[2].trim() } }; s = sansEmoji(s); return s ? T(s, m) : null; }).filter(Boolean);
  }
  function lire(racine, c) {
    var sortie = [], cour = [], num = null, let1 = '';
    function fin() {
      while (cour.length && cour[0].type === 'text' && !/\S/.test(cour[0].text)) cour.shift(); while (cour.length && ((cour[cour.length - 1].type === 'text' && !/\S/.test(cour[cour.length - 1].text)) || cour[cour.length - 1].type === 'hardBreak')) cour.pop();
      if (cour.length) { if (cour[0].type === 'text') cour[0].text = cour[0].text.replace(/^[ \n]+/, ''); var d = cour[cour.length - 1]; if (d.type === 'text') d.text = d.text.replace(/[ \n]+$/, ''); cour = cour.filter(function (x) { return x.type !== 'text' || x.text; }); }
      if (cour.length === 1 && cour[0].type === 'text' && /^[→↓⇒▶•·\s]*$/.test(cour[0].text)) cour = [];
      if (cour.length && let1) { cour.unshift(T(let1 + ')\u00a0', ['bold'])); let1 = ''; }
      if (cour.length) { var p = { type: 'paragraph', content: fondre(cour) }; if (num != null) { p.num = num; num = null; } sortie.push(p); } cour = [];
    }
    function pousse(j) { fin(); if (num != null) { j.num = num; num = null; } sortie.push(j); }
    function attendre(p) { var j = { type: 'image', attrs: {} }; pousse(j); c.att.push(p.then(function (i) { j.attrs = i.attrs; }, function () { j.vide = 1; })); }
    (function va(n, m) {
      Array.prototype.forEach.call(n.childNodes, function (e) {
        if (e.nodeType === 3) { var t = e.nodeValue.replace(/[ \n\t\r]+/g, ' '), avant = cour[cour.length - 1]; if ((!avant || avant.type === 'hardBreak' || (avant.type === 'text' && / $/.test(avant.text))) && t[0] === ' ') t = t.slice(1); if (t) formules(t, m).forEach(function (x) { cour.push(x); }); return; }
        if (e.nodeType !== 1) return; var k = e.localName, cl = classe(e);
        if (/^(script|style|button|template|noscript|audio|video|iframe|math-field)$/.test(k) && !/(^|\s)marq(\s|$)/.test(cl) || e.getAttribute('aria-hidden') === 'true' && k !== 'svg' && !/katex/.test(cl)) return;
        if (e.matches('.katex,.katex-display,.katex-error')) { var tx = tex(e); if (k === 'span' && /katex-display/.test(cl)) { fin(); cour.push({ type: 'maths', attrs: { tex: tx } }); fin(); sortie[sortie.length - 1].attrs = { textAlign: 'center' }; } else if (tx) cour.push({ type: 'maths', attrs: { tex: tx } }); return; }
        if (k === 'math') { cour.push({ type: 'maths', attrs: { tex: mathml(e) } }); return; }
        if (!c.corr && CORR.test(cl) && !/input|button/.test(k)) { fin(); c.corrections.push({ e: e, i: sortie.length }); return; }
        if (!c.corr && /(^|[\s_-])badges?(?=\s|$)/.test(cl) && e.textContent.length < 40) return;
        if (SAUTER.test(cl) && !(k === 'table' || k === 'tr' || k === 'td')) return; if (k === 'a' && /mi-goto/.test(cl)) return;
        if (!visible(e, c)) return;
        if (e.dataset && /^(\d+|[a-h])$/.test(e.dataset.num || '') && /question|qi|q-item/.test(cl)) { fin(); num = /\d/.test(e.dataset.num) ? +e.dataset.num : e.dataset.num.charCodeAt(0) - 96; }
        if (k === 'details') { var su = e.querySelector('summary'), ts = su ? su.textContent : ''; if (/indice|aide|coup de pouce/i.test(ts)) return; if (!c.corr && /corr|solution|r[ée]ponse/i.test(ts)) { fin(); c.corrections.push({ e: e, i: sortie.length }); return; } }
        if (k === 'summary' && c.corr) return;
        if (k === 'br') { fin(); return; }
        if (/^(input|select|textarea)$/.test(k)) { if (/checkbox|radio/.test(e.type)) cour.push(T('☐\u00a0')); else cour.push(T(' …………… ')); return; }
        if (/(^|\s)(blank|trou|vide|case)(\s|$)/.test(cl) && !e.textContent.trim() && cour.length) { cour.push(T(' …………… ')); return; }
        if (c.w && !e.children.length && !e.textContent.trim() && !/^(hr|i|em|b|circle)$/.test(k) && !barreAutour(e)) { var rv = e.getBoundingClientRect(), sv = c.w.getComputedStyle(e); if (rv.width > 14 && rv.height > 6 && rv.height < 70 && (parseFloat(sv.borderBottomWidth) || clarte(sv.backgroundColor) != null)) { cour.push(T(' …… ')); return; } }
        if (/(^|\s)(frac|fraction|fr)(\s|$)/.test(cl) && e.children.length >= 2 && e.textContent.length < 40) { var F0 = Array.prototype.filter.call(e.children, function (x) { return x.textContent.trim(); }); if (F0.length === 2) { cour.push({ type: 'maths', attrs: { tex: '\\dfrac{' + enTex(F0[0].textContent) + '}{' + enTex(F0[1].textContent) + '}' } }); return; } }
        if (c.w && e.matches(SCR)) { attendre(photo(e, c.w)); return; }
        if (k === 'svg' || k === 'img' || k === 'canvas') { if (!c.w) { if (k === 'img') return; } var r = e.getBoundingClientRect(); if (r.width < 45 || r.height < 24 || (k === 'img' && (!e.getAttribute('alt') || /photo|deco|illus|vignette|margot|perso/.test(cl)))) return; attendre(dessin(e, c.w)); return; }
        if (k === 'table') { var t2 = tableau(e, c); if (t2) pousse(t2); return; }
        if (k === 'ul' || k === 'ol') { fin(); var it = Array.prototype.filter.call(e.children, function (x) { return x.localName === 'li' && visible(x, c); }).map(function (li) { return { li: li, b: lire(li, c) }; }).filter(function (x) { return x.b.length; });
          if (k === 'ol' && !(e.type === 'a') && !dansListe(e, racine) && it.length && !/^\s*(On )?(choisi|prend|pens)/i.test(it[0].li.textContent)) { it.forEach(function (x, i) { x.b[0].num = i + 1; sortie = sortie.concat(x.b); }); return; }
          if (it.length) pousse({ type: k === 'ul' ? 'bulletList' : 'orderedList', attrs: k === 'ol' ? { type: e.type === 'a' ? 'a' : null } : undefined, content: it.map(function (x) { return { type: 'listItem', content: x.b[0].type === 'paragraph' ? x.b : [{ type: 'paragraph' }].concat(x.b) }; }) }); return; }
        if (k === 'pre') { fin(); e.textContent.replace(/\n$/, '').split('\n').forEach(function (l) { sortie.push({ type: 'paragraph', content: l ? [T(l, [{ type: 'textStyle', attrs: { fontFamily: 'Consolas' } }])] : undefined }); }); return; }
        var m2 = m, s = c.w ? c.w.getComputedStyle(e) : null, gr = s ? +s.fontWeight >= 600 : /^(b|strong|h[1-6]|th)$/.test(k), it2 = s ? s.fontStyle === 'italic' : /^(i|em)$/.test(k);
        if (gr && m.indexOf('bold') < 0) m2 = m2.concat('bold'); if (it2 && m.indexOf('italic') < 0) m2 = m2.concat('italic'); if (k === 'u') m2 = m2.concat('underline'); if (k === 'sup') m2 = m2.concat('superscript'); if (k === 'sub') m2 = m2.concat('subscript'); if (k === 'code') m2 = m2.concat({ type: 'textStyle', attrs: { fontFamily: 'Consolas' } });
        if (!cour.length && /^\s*\d{1,2}\s*[.)°]?\s*$/.test(e.textContent) && /num|(^|[\s-])q?n(\s|$)|rang|puce/.test(cl)) { num = parseInt(e.textContent, 10); return; }
        if (!cour.length && cl && e.children.length < 2 && /^\s*[a-n]\s*[.)]?\s*$/.test(e.textContent)) { fin(); if (num == null) let1 = e.textContent.trim()[0]; return; }
        if (c.w && barreDeParts(e, c)) { attendre(photo(e, c.w)); return; }
        if (estBloc(e, c)) { fin(); var g = c.w && grille(e, s, c); if (g) { pousse(g); return; } va(e, m2); fin(); } else { va(e, m2); if (s && (/^inline-(block|flex)/.test(s.display) || (BLOC.test(k) || c.w && c.w.getComputedStyle(e.parentElement).display === 'flex')) && cour.length && !/^(b|strong|i|em)$/.test(k)) cour.push(T(' ')); }
      });
    })(racine, []);
    fin(); return sortie;
  }
  var barreAutour = function (e) { return e.parentElement.children.length > 3 && Array.prototype.every.call(e.parentElement.children, function (x) { return !x.textContent.trim(); }); };
  /* « a) … b) … c) … » courts à la suite : rangés en colonnes pour gagner de la place */
  function mesure(p) { return (p.content || []).reduce(function (n, x) { return n + (x.type === 'text' ? x.text.length : x.attrs && x.attrs.tex ? x.attrs.tex.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, function (m, a, b) { return a.length > b.length ? a : b; }).replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}^_\s]/g, '').length : 1); }, 0); }
  function colonnes(L) {
    var o = [], i = 0, let2 = function (p) { var t = p && p.type === 'paragraph' && p.num == null && p.content && p.content[0]; return t && t.type === 'text' && t.marks && /^[a-n]\)/.test(t.text) ? t.text.charCodeAt(0) : 0; };
    while (i < L.length) {
      var j = i, m = 0; while (let2(L[j]) && let2(L[j]) === let2(L[i]) + j - i) { m = Math.max(m, mesure(L[j])); j++; } var n = m < 19 ? 4 : m < 27 ? 3 : m < 44 ? 2 : 1; if (j - i < 3 || n < 2) { if (j > i) { while (i < j) o.push(L[i++]); } else o.push(L[i++]); continue; }
      if ((j - i) % n === 1 && n > 2) n--; var R = []; for (; i < j; i += n) { var r = L.slice(i, Math.min(j, i + n)).map(function (p) { return { type: 'tableCell', content: [p] }; }); while (r.length < n) r.push({ type: 'tableCell', content: [{ type: 'paragraph' }] }); R.push({ type: 'tableRow', content: r }); } i = j; o.push({ type: 'table', attrs: { sans: true }, content: R });
    }
    return o;
  }
  /* Barre ou grille de parts coloriées, faite de petites cases sans texte */
  function barreDeParts(e, c) {
    if (e.textContent.trim().length > 40 || e.children.length < 1 || e.querySelector('svg,img,table,input,.katex,button')) return false; var r = e.getBoundingClientRect(); if (r.width < 60 || r.height < 12) return false;
    return [e].concat(Array.prototype.slice.call(e.querySelectorAll('*'))).some(function (x) { var k = Array.prototype.filter.call(x.children, function (y) { return !y.textContent.trim() && y.getBoundingClientRect().width > 3; }); return k.length > 1 && k.length === x.children.length && k.some(function (y) { var s = c.w.getComputedStyle(y); return clarte(s.backgroundColor) != null && clarte(s.backgroundColor) < .97; }); });
  }
  var dansListe = function (e, r) { for (var p = e.parentElement; p && p !== r; p = p.parentElement) if (/^(ul|ol|td)$/.test(p.localName)) return true; return r.localName === 'li'; };
  var enTex = function (t) { return t.trim().replace(/−/g, '-').replace(/×/g, '\\times ').replace(/(\d),(\d)/g, '$1{,}$2').replace(/%/g, '\\%'); };
  function fondre(L) { var o = []; L.forEach(function (x) { var d = o[o.length - 1]; if (d && d.type === 'text' && x.type === 'text' && JSON.stringify(d.marks) === JSON.stringify(x.marks)) d.text += x.text; else o.push(x); }); return o.map(function (x) { if (x.type === 'text') x.text = x.text.replace(/ {2,}/g, ' '); return x; }); }
  /* Petites cases côte à côte (a) … b) … c) …) → tableau sans bordures */
  function grille(e, s, c) {
    if (!/^(grid|flex)$/.test(s.display) || (s.display === 'flex' && /column/.test(s.flexDirection))) return null; var E = Array.prototype.filter.call(e.children, function (x) { return visible(x, c) && !SAUTER.test(classe(x)) && x.textContent.trim(); }); if (E.length < 2 || E.some(function (x) { return x.textContent.trim().length < 3 && !x.querySelector('.katex'); }) || e.querySelector('table,svg,img,canvas,ul,ol,.question,' + SCR)) return null;
    if (E.some(function (x) { return longueur(x) > 46; })) return null; var B = E.map(function (x) { return lire(x, { w: c.w, att: c.att, corr: 1, corrections: [] }); }).filter(function (b) { return b.length; }); if (B.length < 2 || B.some(function (b) { return b.length > 3 || b[0].num != null || (b[0].content && b[0].content[0].type === 'text' && /^\d+\s*[.)]\s/.test(b[0].content[0].text)); })) return null;
    var h = E[0].getBoundingClientRect().top, n = E.filter(function (x) { return Math.abs(x.getBoundingClientRect().top - h) < 6; }).length || 3, mx = Math.max.apply(null, E.map(longueur)); n = Math.max(1, Math.min(n, mx > 30 ? 2 : mx > 20 ? 3 : 4)); if (n < 2) return null;
    var R = []; B = B.map(function (b) { return b.length > 1 && b.every(function (p) { return p.type === 'paragraph'; }) ? [{ type: 'paragraph', content: fondre([].concat.apply([], b.map(function (p, i) { return (i ? [T(' ')] : []).concat(p.content); }))) }] : b; });
    for (var i = 0; i < B.length; i += n) { var r = B.slice(i, i + n).map(function (b) { return { type: 'tableCell', content: b }; }); while (r.length < n) r.push({ type: 'tableCell', content: [{ type: 'paragraph' }] }); R.push({ type: 'tableRow', content: r }); }
    return { type: 'table', attrs: { sans: true }, content: R };
  }
  function longueur(e) { var t = e.textContent.length, k = e.querySelectorAll('.katex'); Array.prototype.forEach.call(k, function (x) { var v = x.querySelector('.katex-html'); t += (v ? v.textContent.length : 0) - x.textContent.length; }); return t; }
  function tableau(t, c) {
    var R = Array.prototype.map.call(t.rows, function (l) { return Array.prototype.map.call(l.cells, function (d) { var b = lire(d, { w: c.w, att: c.att, corr: 1, corrections: [] }).filter(function (x) { return x.type !== 'table'; }); b.forEach(function (x) { delete x.num; if (x.content && !c.corr) x.content.forEach(function (y) { if (y.type === 'text' && /^\s*(\?|[.…_\s]{2,})\s*$/.test(y.text)) y.text = ' '; }); x.attrs = Object.assign({ textAlign: 'center' }, x.attrs); }); var th = d.localName === 'th'; if (th) b.forEach(function (x) { (x.content || []).forEach(function (y) { if (y.marks) { y.marks = y.marks.filter(function (m) { return m.type !== 'bold'; }); if (!y.marks.length) delete y.marks; } }); }); return { type: th ? 'tableHeader' : 'tableCell', attrs: { colspan: d.colSpan || 1, rowspan: d.rowSpan || 1 }, content: b.length ? b : [{ type: 'paragraph' }] }; }); }).filter(function (l) { return l.length; });
    return R.length ? { type: 'table', content: R.map(function (l) { return { type: 'tableRow', content: l }; }) } : null;
  }
  function blocs(html) { var d = document.createElement('div'); d.innerHTML = String(html).replace(/(<br\s*\/?>\s*){2,}/g, '<br>'); var L = propre(lire(d, { w: null, att: [], corr: 1, corrections: [] })); return L.length ? L : [{ type: 'paragraph' }]; }
  function propre(L) { return L.filter(function (x) { return !x.vide; }).map(function (x) { var y = Object.assign({}, x); delete y.num; delete y.vide; if (y.content) y.content = propre(y.content); return y; }); }

  /* ───── Ranger en questions ───── */
  function numero(b) {                                         // « 1. », « 2) » en tête de paragraphe : on l'enlève, le test numérote lui-même
    if (b.num != null) return b.num; if (b.type !== 'paragraph' || !b.content) return null; var t = b.content[0]; if (t.type !== 'text') return null; var m = /^\s*(?:Question\s+)?(\d{1,2})\s*(?:[.)°]|[–-]\s)\s*/i.exec(t.text); if (!m || (/^\d/.test(t.text.slice(m[0].length)) && m[0].slice(-1) !== ' ') || (m[0].length === t.text.length && b.content.length === 1)) return null;
    return +m[1];
  }
  function sansNumero(b) { b = Object.assign({}, b); if (b.num != null) { delete b.num; return b; } var t = b.content[0]; b.content = b.content.slice(); var r = t.text.replace(/^\s*(?:Question\s+)?\d{1,2}\s*(?:[.)°]|[–-]\s)\s*/i, ''); if (r) b.content[0] = Object.assign({}, t, { text: r }); else { b.content.shift(); if (b.content[0] && b.content[0].type === 'text') { b.content[0] = Object.assign({}, b.content[0], { text: b.content[0].text.replace(/^\s+/, '') }); if (!b.content[0].text) b.content.shift(); } } if (!b.content.length) delete b.content; return b; }
  function couper(L) {                                         // → { avant, q: [[n, blocs]] }
    var o = { avant: [], q: [] }, d = null; L.forEach(function (b) { var n = numero(b); if (n != null && n === (d ? d[0] + 1 : 1)) { d = [n, [sansNumero(b)]]; o.q.push(d); } else { if (b.num != null) { b = Object.assign({}, b); delete b.num; } (d ? d[1] : o.avant).push(b); } }); return o;
  }
  var TIT = /^[^\p{L}\d]*(?:exercice|exo|probl[eè]me|défi)\s*(?:n°\s*)?(\d{1,2})\b\s*(?:[/sur]*\s*\d+)?\s*[:.—–·-]*\s*/iu;
  var ID = /^(?:card-?)?(?:ex|exo|exercice)-?(\d{1,2})$/i;
  var ID2 = /^(?:card-?)?(?:defi|d[ée]fi|q|question|probleme|pb|e|enigme)-?(\d{1,2})$/i;
  function exercices(doc) { var L = [trouver(doc, ID), trouver(doc, null), trouver(doc, ID2)].filter(Boolean); return L.filter(function (l) { return l.length > 1; })[0] || L[0] || []; }
  function trouver(doc, ID) {                                    // [{ r : cadre, h : titre, n : numéro }]
    if (ID) { var R = Array.prototype.filter.call(doc.body.querySelectorAll('[id]'), function (e) { return ID.test(e.id) && !CORR.test(classe(e)) && !e.closest('.correction,.corr,nav') && e.children.length; });
    R = R.filter(function (e) { return !R.some(function (f) { return f !== e && f.contains(e); }); });
    return R.length ? R.map(function (r) { return { r: r, h: r.querySelector('h1,h2,h3') || r.querySelector('[class*=title],[class*=titre],summary'), n: ID.exec(r.id)[1] }; }) : null; }
    var H = Array.prototype.filter.call(doc.body.querySelectorAll('h1,h2,h3,h4,[class*=title],[class*=tag],[class*=tit],[class*=num],.et,.entete,.tete span,strong,summary'), function (e) { return TIT.test(e.textContent.trim()) && e.textContent.length < 160 && !e.closest('nav,.toc,.sommaire,.hints-section,.correction,.corr,footer,.header,.jalons'); });
    H = H.filter(function (e) { return !H.some(function (f) { return f !== e && f.contains(e); }); });
    H = H.map(function (h) { var r = h; while (r.parentElement && r.parentElement !== doc.body && !H.some(function (f) { return f !== h && r.parentElement.contains(f); }) && !/(^|\s)(container|page|contenu|wrap)(\s|$)/.test(classe(r.parentElement)) && r.parentElement.localName !== 'main') r = r.parentElement; return { h: h, r: r, n: TIT.exec(h.textContent.trim())[1] }; }).filter(function (x) { return x.r !== x.h; }); return H.length ? H : null;
  }
  function lireFicheDoc(w) {
    var doc = w.document, vus = {};
    return Promise.all(exercices(doc).map(function (x) {
      var c = { w: w, att: [], corrections: [] }, n = x.n; if (vus[n]) return null; vus[n] = 1;
      var tk = x.h && x.h.cloneNode(true); if (tk) Array.prototype.forEach.call(tk.querySelectorAll('[class*=score],[class*=badge],[class*=diff],[class*=tag],button,.katex,svg'), function (e) { e.remove(); });
      var brut = tk ? sansEmoji(tk.textContent.trim().replace(/\s+/g, ' ')) : '', nom = brut.replace(TIT, '').replace(/^\d{1,2}\s*[.)–:-]\s*/, '').replace(/^[\s:.—–-]+/, '').trim(); if (/^(\/?\s*\d*|questions?\s*\d+(\s*(?:\/|à|et)\s*\d+)?|scène)$/i.test(nom)) nom = ''; var pt = /\(?\s*(\d+(?:[.,]\d)?)\s*points?\s*\)?/i.exec(brut), pts = pt ? parseFloat(pt[1].replace(',', '.')) : 0; if (pt) nom = nom.replace(pt[0], '').trim(); var et = x.r.querySelector('.exercise-tag,.tag,.etag,.exo-tag'); if (et) { et = et.cloneNode(true); Array.prototype.forEach.call(et.querySelectorAll('.katex'), function (e) { e.replaceWith(tex(e).replace(/\\[a-z]+/g, '')); }); } et = et ? sansEmoji(et.textContent).trim().replace(TIT, '') : '';
      var cach = x.h && x.h.getAttribute('style'); if (x.h) x.h.style.setProperty('display', 'none', 'important'); var L = lire(x.r, c); if (x.h) cach == null ? x.h.removeAttribute('style') : x.h.setAttribute('style', cach);
      var C = c.corrections.map(function (k) { var a = { w: w, att: c.att, corr: 1, corrections: [] }, e = k.e, st = []; if (e.localName === 'details') e.open = true; for (var p = e; p && p !== x.r.parentElement; p = p.parentElement) if (w.getComputedStyle(p).display === 'none' || w.getComputedStyle(p).maxHeight === '0px') { st.push([p, p.getAttribute('style')]); p.style.setProperty('display', 'block', 'important'); p.style.setProperty('max-height', 'none', 'important'); } var b = lire(e, a); st.forEach(function (s) { s[1] == null ? s[0].removeAttribute('style') : s[0].setAttribute('style', s[1]); }); return { b: b, i: k.i }; });
      return Promise.all(c.att).then(function () {
        L.forEach(function (b, i) { b.rang = i; }); var o = couper(L), corr = false, sans = function (l) { l.forEach(function (b) { delete b.rang; }); return propre(colonnes(l)); };
        var bornes = o.q.map(function (q) { return q[1][q[1].length - 1].rang; }), R = o.q.map(function () { return []; }), reste = [];
        C.forEach(function (k) { var i = -1; if (C.length > 1) o.q.forEach(function (q, z) { if (k.i > (z ? bornes[z - 1] : -1) + 1 || (z === 0 && k.i > o.avant.length)) i = z; }); var d = couper(k.b); if (C.length > 1 && i >= 0) R[i] = R[i].concat(k.b); else if (d.q.length && o.q.length && d.q.length <= o.q.length) { d.q.forEach(function (q) { R[q[0] - 1] = R[q[0] - 1].concat(q[1]); }); if (d.avant.length) R[0] = d.avant.concat(R[0]); } else reste = reste.concat(k.b); });
        if (reste.length && o.q.length === 1) { R[0] = R[0].concat(reste); reste = []; }
        var B = sans(o.avant).concat(o.q.map(function (q, i) { var z = sans(q[1]), r = sans(R[i]); if (!z.length) z = [{ type: 'paragraph' }]; if (r.length) { corr = true; z.push({ type: 'corrige', content: r }); } return { type: 'question', content: z }; })); reste = sans(reste); if (reste.length) { corr = true; B.push({ type: 'corrige', content: reste }); }
        var plein = JSON.stringify(sans(o.avant).concat(o.q)).replace(/"[a-z]+":/gi, ''); if (!B.length || !/[\p{L}\d]{3}/u.test(plein.replace(/paragraph|text|bold/g, ''))) return null;
        return { titre: 'Exercice ' + n + (nom || et ? ' : ' + (nom || et) : ''), nom: nom, pts: pts, nq: o.q.length, corr: corr, blocs: B };
      });
    })).then(function (l) { return l.filter(Boolean); });
  }

  /* ───── Ouvrir une page du site en caché ───── */
  var lus = {};
  function ouvrirCache(url, prete, faire) {
    if (lus[url]) return lus[url];
    var p = lus[url] = new Promise(function (ok, non) {
      var i = document.createElement('iframe'), fini = 0; i.className = 'cache'; i.src = url + '?lecture=1'; i.setAttribute('aria-hidden', 'true'); i.tabIndex = -1;
      var stop = function (f, v) { if (fini) return; fini = 1; clearTimeout(t); setTimeout(function () { i.remove(); }, 0); f(v); }, t = setTimeout(function () { stop(non); }, 15000);
      i.onload = function () { var n = 0; (function voir() { if (fini) return; try { if (!prete(i.contentWindow) && n++ < 40) return setTimeout(voir, 100); i.contentWindow.document.documentElement.removeAttribute('data-theme'); i.contentWindow.document.body.classList.remove('dark', 'dark-mode'); } catch (e) { return stop(non, e); } setTimeout(function () { try { faire(i.contentWindow).then(function (v) { stop(ok, v); }, function (e) { stop(non, e); }); } catch (e) { stop(non, e); } }, 200); })(); };
      document.body.appendChild(i);
    });
    p.catch(function () { delete lus[url]; }); return p;
  }
  var formulesPretes = function (w) { return w.document.readyState === 'complete' && !(/\\\(|\\dfrac/.test(w.document.body.innerText || '')); };
  function imagesPretes(w) {                                   // les images « paresseuses » ne se chargent pas dans un cadre caché
    return Promise.race([Promise.all(Array.prototype.map.call(w.document.images, function (i) { i.loading = 'eager'; return i.complete && i.naturalWidth ? 0 : i.decode().catch(function () {}); })), new Promise(function (ok) { setTimeout(ok, 5000); })]);
  }
  /* Les fiches ont un habillage d'impression, noir sur blanc : on les lit comme si on les imprimait */
  function habitImpression(w) {
    Array.prototype.forEach.call(w.document.styleSheets, function (f) { try { (function va(R) { Array.prototype.forEach.call(R, function (r) { if (r.media && /(^|[\s,])print/.test(r.media.mediaText)) r.media.mediaText = 'all'; else if (r.media && r.media.mediaText === 'screen') r.media.mediaText = 'not all'; if (r.cssRules) va(r.cssRules); }); })(f.cssRules); } catch (e) {} });
    w.dispatchEvent(new w.Event('beforeprint')); var s = w.document.createElement('style'); s.textContent = 'html.mel-print body,body{zoom:1!important}*,*::before,*::after{transition:none!important;animation:none!important}'; w.document.head.appendChild(s);
  }
  function lireFiche(url) { return ouvrirCache(url, formulesPretes, function (w) { habitImpression(w); return new Promise(function (ok) { setTimeout(ok, 120); }).then(function () { return imagesPretes(w); }).then(function () { return lireFicheDoc(w); }); }); }
  function lireStarter(url) {
    return ouvrirCache(url, function (w) { return w.document.querySelector('#grid > *'); }, function (w) {
      var Q = w.eval('typeof Q!=="undefined"?Q:QUESTIONS'), C = w.document.querySelectorAll('#grid > *'), n = +(/starter(\d+)/.exec(url) || [])[1];
      return Promise.all(Array.prototype.map.call(Q, function (q, k) {
        var brut = String(q.e).replace(/<svg[\s\S]*?<\/svg>|<img[^>]*>/g, ''), o = { q: k + 1, n: n, t: q.t || '' }, B = blocs(brut), carte = C[k], z = carte && carte.querySelector('.fig, .figure'), en = carte && carte.querySelector('.enonce, .q-enonce') || carte, att = [], fig = [];
        if (/scratch|s-block|spreadsheet|tableur|<table/.test(brut + (q.f || '')) && carte) { var c = { w: w, att: att, corrections: [], corr: 1 }; if (/scratch|s-block/.test(brut)) B = lire(en, c); else if (z) fig = lire(z, c); }
        else if (carte) { var g = Array.prototype.filter.call(carte.querySelectorAll('.fig svg, .enonce svg, .fig img, .enonce img, .fig canvas'), function (x) { return !x.closest('.katex') && !x.closest('.rep,.reponse,.answer'); })[0]; if (g) { var j = { type: 'image', attrs: {} }; fig.push(j); att.push(dessin(g, w).then(function (i) { j.attrs = i.attrs; }, function () { j.vide = 1; })); } }
        return Promise.all(att).then(function () { var r = blocs(q.a); B = propre(B); o.blocs = (B.length ? B : [{ type: 'paragraph' }]).concat(propre(fig)); if (r.length) o.blocs.push({ type: 'corrige', content: r }); return o; });
      }));
    });
  }

  /* ───── Ce que contient le site (data.js) ───── */
  var cles = function (cl) { return ((window.niveaux[cl] || {}).chaps || []); };
  function fiches(cl, ch) { var d = (window.dataChapitres[cl + ':' + ch] || {}).exercices || []; return d.filter(function (f) { return /_exercice|exercice|feuille|probleme/i.test(f.url) && !/exerciseur|starter/i.test(f.url) && !/^https?:/.test(f.url); }); }
  function chapitres(cl) { return cles(cl).filter(function (c) { return !/starter/i.test(c) && fiches(cl, c).length; }); }
  function nomFiche(u) { for (var k in window.dataChapitres) { var f = (window.dataChapitres[k].exercices || []).filter(function (x) { return x.url === u; })[0]; if (f) return k.split(':')[1] + ', ' + f.n; } return ''; }
  function starters(cl) { return ((window.dataChapitres[cl + ':Le Starter'] || {}).exercices || []).map(function (f) { var m = /starter(\d+)\.html$/.exec(f.url); return m ? { url: f.url, n: +m[1] } : null; }).filter(Boolean); }

  /* ───── Texte collé depuis Word ou une page : on garde la structure, pas l'habillage ───── */
  function nettoyerColle(h) {
    if (/data-pm-slice/.test(h)) return h; var d = new DOMParser().parseFromString(h, 'text/html');
    Array.prototype.forEach.call(d.querySelectorAll('style,script,meta,link,title,xml,o\\:p'), function (e) { if (e.localName === 'o:p' && e.textContent.trim()) e.replaceWith(e.textContent); else e.remove(); });
    Array.prototype.forEach.call(d.querySelectorAll('.katex'), function (k) { var t = tex(k), s = d.createElement('span'); if (!t) return; s.className = 'm'; s.dataset.tex = t; k.replaceWith(s); });
    Array.prototype.forEach.call(d.body.querySelectorAll('[style]'), function (e) { var s = e.style, g = ''; if (/^(bold|[6-9]00)$/.test(s.fontWeight)) g += 'font-weight:bold;'; if (s.fontStyle === 'italic') g += 'font-style:italic;'; if (/underline/.test(s.textDecoration + s.textDecorationLine)) g += 'text-decoration:underline;'; if (/center|right|justify/.test(s.textAlign)) g += 'text-align:' + s.textAlign + ';'; g ? e.setAttribute('style', g) : e.removeAttribute('style'); });
    return d.body.innerHTML;
  }

  /* ───── Ancien test Word (.docx) ───── */
  function dezip(b) {
    var v = new DataView(b), u = new Uint8Array(b), i = b.byteLength - 22, F = {}, L = []; while (i >= 0 && v.getUint32(i, true) !== 0x06054b50) i--; if (i < 0) return Promise.reject(); var n = v.getUint16(i + 10, true), p = v.getUint32(i + 16, true);
    for (var k = 0; k < n; k++) { var m = v.getUint16(p + 10, true), t = v.getUint32(p + 20, true), ln = v.getUint16(p + 28, true), nom = new TextDecoder().decode(u.subarray(p + 46, p + 46 + ln)), o = v.getUint32(p + 42, true), deb = o + 30 + v.getUint16(o + 26, true) + v.getUint16(o + 28, true); L.push([nom, m, u.subarray(deb, deb + t)]); p += 46 + ln + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); }
    return Promise.all(L.filter(function (f) { return /^word\/(document|numbering)\.xml$|^word\/_rels\/document\.xml\.rels$|^word\/media\//.test(f[0]); }).map(function (f) { return (f[1] ? new Response(new Blob([f[2]]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer() : Promise.resolve(f[2])).then(function (d) { F[f[0]] = new Uint8Array(d); }); })).then(function () { return F; });
  }
  function omml(n) {                                           // équation Word → LaTeX
    var f = function (nom) { var e = Array.prototype.filter.call(n.children, function (x) { return x.localName === nom; })[0]; return e ? tousO(e) : ''; }, val = function (s, d) { var e = n.querySelector(':scope > *Pr > ' + s) || Array.prototype.filter.call(n.querySelectorAll('*'), function (x) { return x.localName === s && x.parentElement.parentElement === n; })[0]; return e ? (e.getAttribute('m:val') || '') : d; };
    switch (n.localName) {
      case 'r': var t = Array.prototype.filter.call(n.children, function (x) { return x.localName === 't'; }).map(function (x) { return x.textContent; }).join(''); return t.replace(/[\u202f\u00a0\u2009]/g, '\\,').replace(/([%#&_{}])/g, '\\$1').replace(/(\d),(\d)/g, '$1{,}$2').replace(/−/g, '-').replace(/[×÷≤≥≠≈π∈∉∪∩∞→°√αβθ…]/g, function (c) { return { '×': '\\times ', '÷': '\\div ', '≤': '\\leqslant ', '≥': '\\geqslant ', '≠': '\\neq ', '≈': '\\approx ', 'π': '\\pi ', '∈': '\\in ', '∉': '\\notin ', '∪': '\\cup ', '∩': '\\cap ', '∞': '\\infty ', '→': '\\to ', '°': '^\\circ ', '√': '\\surd ', 'α': '\\alpha ', 'β': '\\beta ', 'θ': '\\theta ', '…': '\\ldots ' }[c]; }).replace(/\p{L}{3,}/gu, function (m) { return /^(times|div|leqslant|geqslant|neq|approx|notin|cup|cap|infty|circ|surd|alpha|beta|theta|ldots)$/.test(m) ? m : '\\text{' + m + '}'; });
      case 'f': return '\\dfrac{' + f('num') + '}{' + f('den') + '}'; case 'sSup': return '{' + f('e') + '}^{' + f('sup') + '}'; case 'sSub': return '{' + f('e') + '}_{' + f('sub') + '}'; case 'sSubSup': return '{' + f('e') + '}_{' + f('sub') + '}^{' + f('sup') + '}';
      case 'rad': return f('deg') ? '\\sqrt[' + f('deg') + ']{' + f('e') + '}' : '\\sqrt{' + f('e') + '}'; case 'd': var a = val('begChr', '('), b = val('endChr', ')'), q = function (c) { return c === '{' || c === '}' ? '\\' + c : c || '.'; }; return '\\left' + q(a) + Array.prototype.filter.call(n.children, function (x) { return x.localName === 'e'; }).map(tousO).join(';') + '\\right' + q(b);
      case 'acc': var c = val('chr', '\u0302'); return (/[\u20d7→]/.test(c) ? '\\overrightarrow{' : '\\widehat{') + f('e') + '}'; case 'bar': return (val('pos', 'top') === 'bot' ? '\\underline{' : '\\overline{') + f('e') + '}'; case 'func': return f('fName').replace(/\\text\{(cos|sin|tan)\}/, '\\$1 ') + f('e');
      case 'm': return '\\begin{matrix}' + Array.prototype.filter.call(n.children, function (x) { return x.localName === 'mr'; }).map(function (r) { return Array.prototype.map.call(r.children, tousO).join('&'); }).join('\\\\') + '\\end{matrix}';
    }
    return /Pr$/.test(n.localName) ? '' : tousO(n);
  }
  function tousO(n) { return Array.prototype.map.call(n.children, omml).join(''); }
  function lireWord(fichier) {
    return fichier.arrayBuffer().then(dezip).then(function (F) {
      var xml = function (k) { return F[k] ? new DOMParser().parseFromString(new TextDecoder().decode(F[k]), 'application/xml') : null; }, doc = xml('word/document.xml'), rel = {}, num = xml('word/numbering.xml'), att = [], enf = function (n, k) { return Array.prototype.filter.call(n.children, function (x) { return x.localName === k; }); }, un = function (n, k) { return n ? enf(n, k)[0] : null; }, v = function (e, a) { return e ? e.getAttribute('w:' + (a || 'val')) : null; };
      Array.prototype.forEach.call((xml('word/_rels/document.xml.rels') || { getElementsByTagName: function () { return []; } }).getElementsByTagName('Relationship'), function (r) { rel[r.getAttribute('Id')] = r.getAttribute('Target'); });
      function puces(id, niv) { if (!num) return true; var a = Array.prototype.filter.call(num.getElementsByTagName('w:num'), function (x) { return v(x, 'numId') === id; })[0], b = a && v(un(a, 'abstractNumId')), c = Array.prototype.filter.call(num.getElementsByTagName('w:abstractNum'), function (x) { return v(x, 'abstractNumId') === b; })[0], l = c && enf(c, 'lvl').filter(function (x) { return v(x, 'ilvl') === niv; })[0]; return l ? v(un(l, 'numFmt')) : 'bullet'; }
      function image(d) { var b = d.getElementsByTagName('a:blip')[0], e = d.getElementsByTagName('wp:extent')[0], t = b && rel[b.getAttribute('r:embed')], o = t && F['word/' + t.replace(/^\/?(word\/)?/, '')]; if (!o || !/\.(png|jpe?g|gif|webp|bmp)$/i.test(t)) return { type: 'paragraph', content: [T('[figure à refaire : format non lisible]', ['italic'])] }; var j = { type: 'image', attrs: {} }, u = URL.createObjectURL(new Blob([o])); att.push(charger(u).then(function (i) { j.attrs = enImage(i, i.naturalWidth, i.naturalHeight, e ? +e.getAttribute('cx') / 36000 : 60, /jpe?g/i.test(t)).attrs; URL.revokeObjectURL(u); }, function () { j.vide = 1; })); return j; }
      function para(p) {
        var pr = un(p, 'pPr'), cour = [], apres = [], al = v(un(pr, 'jc'));
        (function va(n) { Array.prototype.forEach.call(n.children, function (r) {
          var k = r.localName; if (k === 'hyperlink' || k === 'ins' || k === 'smartTag' || k === 'sdt' || k === 'sdtContent') return va(r); if (k === 'oMath') { var x = tousO(r).trim(); if (x) cour.push({ type: 'maths', attrs: { tex: x } }); return; } if (k === 'oMathPara') return va(r); if (k !== 'r') return;
          var q = un(r, 'rPr'), m = [], on = function (z) { var e = un(q, z); return e && !/^(0|false|none)$/.test(v(e) || ''); }; if (on('b')) m.push('bold'); if (on('i')) m.push('italic'); if (on('u')) m.push('underline'); if (on('strike')) m.push('strike'); var va2 = v(un(q, 'vertAlign')); if (va2 === 'superscript') m.push('superscript'); if (va2 === 'subscript') m.push('subscript');
          var st = {}, sz = v(un(q, 'sz')), co = v(un(q, 'color')); if (sz && sz !== '22') st.fontSize = sz / 2 + 'pt'; if (co && /^[0-9a-f]{6}$/i.test(co) && co !== '000000') st.color = '#' + co.toLowerCase(); if (Object.keys(st).length) m.push({ type: 'textStyle', attrs: st });
          Array.prototype.forEach.call(r.children, function va3(e) { var z = e.localName; if (z === 't') { if (e.textContent) cour.push(T(e.textContent, m)); } else if (z === 'tab') cour.push(T('\u2003', m)); else if (z === 'br') { if (v(e, 'type') === 'page') apres.push({ type: 'saut' }); else cour.push({ type: 'hardBreak' }); } else if (z === 'drawing') { var tx = e.getElementsByTagName('w:txbxContent')[0]; if (tx) apres = apres.concat(corps(tx)); else apres.push(image(e)); } else if (z === 'AlternateContent') { var c = un(e, 'Choice'); if (c) Array.prototype.forEach.call(c.children, va3); } });
        }); })(p);
        var pp = { type: 'paragraph' }; if (/^(center|right|both)$/.test(al || '')) pp.attrs = { textAlign: al === 'both' ? 'justify' : al }; if (cour.length) pp.content = fondre(cour); var o = cour.length || !apres.length ? [pp].concat(apres) : apres, np = un(pr, 'numPr'); if (np && cour.length) { var id = v(un(np, 'numId')), f = puces(id, v(un(np, 'ilvl')) || '0'); if (id !== '0') o[0] = { liste: f === 'bullet' ? 'bulletList' : 'orderedList', lettre: /Letter/.test(f), p: pp }; } return o;
      }
      function corps(n) {
        var o = []; Array.prototype.forEach.call(n.children, function (e) { if (e.localName === 'p') o = o.concat(para(e)); else if (e.localName === 'tbl') o.push(tbl(e)); else if (e.localName === 'sdt') o = o.concat(corps(un(e, 'sdtContent') || e)); });
        var s = [], d; o.forEach(function (b) { if (b.liste) { d = s[s.length - 1]; if (!d || d.type !== b.liste || !!(d.attrs && d.attrs.type) !== b.lettre) s.push(d = { type: b.liste, attrs: b.liste === 'orderedList' ? { type: b.lettre ? 'a' : null } : undefined, content: [] }); d.content.push({ type: 'listItem', content: [b.p] }); } else s.push(b); }); return s;
      }
      function tbl(t) {
        var haut = {}, L = enf(t, 'tr').map(function (r) { var k = 0; return { type: 'tableRow', content: enf(r, 'tc').map(function (c) { var p = un(c, 'tcPr'), g = +(v(un(p, 'gridSpan')) || 1), vm = un(p, 'vMerge'), x = { type: 'tableCell', attrs: { colspan: g, rowspan: 1 }, content: null }, i = k; k += g; if (vm && v(vm) !== 'restart') { if (haut[i]) haut[i].attrs.rowspan++; return null; } haut[i] = x; var b = corps(c).filter(function (y) { return y.type !== 'saut'; }); x.content = b.length ? b : [{ type: 'paragraph' }]; return x; }).filter(Boolean) }; }); return { type: 'table', content: L.filter(function (r) { return r.content.length; }) };
      }
      var R = corps(un(doc.documentElement, 'body')); return Promise.all(att).then(function () { R = propre(R); return R.length ? R : [{ type: 'paragraph' }]; });
    });
  }
  window.MelFiches = { lireFiche: lireFiche, lireStarter: lireStarter, lireWord: lireWord, blocs: blocs, dessin: dessin, enImage: enImage, nettoyerColle: nettoyerColle, chapitres: chapitres, fiches: fiches, nomFiche: nomFiche, starters: starters };
})();
