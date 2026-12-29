/* ═══════════════════════════════════════════════════════════════
   Mission Oral — des réponses de l'élève aux éléments de la diapo

   1. mission-oral.js dit CE QUE raconte la diapo (« contenu » : titre, cartes, étapes, images…).
   2. Ce fichier la met en page avec le style choisi (styles.js) : il en sort une liste d'éléments libres.
   3. MO.accorder() rapproche cette liste de ce que l'élève a déjà retouché : une retouche n'est jamais
      écrasée ; si une réponse change sous un texte réécrit à la main, l'ancien texte reste et on propose le nouveau.
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const MO = window.MO, A = Object.assign;
const esc = s => MO.esc(s).replace(/&#39;/g, "'").replace(/&quot;/g, '"'); // texte simple → texte de diapo
const pareil = s => MO.brut(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const maj = s => { s = String(s || '').trim(); return s ? s[0].toUpperCase() + s.slice(1) : ''; };

/* ══════════════ Les plans de page (où vont le titre, le corps, l'image) ══════════════ */
const PLANS = MO.PLANS = {
  /* titre en haut, corps dessous, image sur le côté */
  haut(im, o) { o = A({ g: 78, y: 46, ht: 92, imL: 372, imY: 60, imH: 580, bas: 646, esp: 18 }, o); const gauche = im === 'gauche', L = 1280 - 2 * o.g, b = o.bord ? 0 : o.g, li = im ? 1280 - b - o.imL - 46 - o.g : L, x = im && gauche ? b + o.imL + 46 : o.g;
    return { part: { x, y: o.y, l: li, h: 34 }, titre: { x, y: o.y + 34, l: li, h: o.ht, vert: 'milieu' }, sous: { x, y: o.y + 36 + o.ht, l: li, h: 34 }, corps: { x, y: o.y + 34 + o.ht + o.esp, l: li, h: o.bas - (o.y + 34 + o.ht + o.esp) }, img: im && { x: gauche ? b : 1280 - b - o.imL, y: o.imY, l: o.imL, h: o.imH }, sousH: 28 }; },
  /* titre dans une colonne à gauche, corps à droite */
  gauche(im, o) { o = A({ x: 64, y: 70, l: 350, h: 570, cx: 468, cl: 744, cy: 70, ch: 570 }, o);
    return { part: { x: o.x, y: o.y, l: o.l, h: 34 }, titre: { x: o.x, y: o.y + 40, l: o.l, h: im ? 200 : o.h - 130, vert: 'haut' }, sous: { x: o.x, y: im ? o.y + 246 : o.y + o.h - 76, l: o.l, h: im ? 34 : 60 }, corps: { x: o.cx, y: o.cy, l: o.cl, h: o.ch }, img: im && { x: o.x, y: o.y + 292, l: o.l, h: o.h - 292 }, sousH: 0 }; },
  /* titre géant en bas, corps au-dessus */
  bas(im, o) { o = A({ g: 70, y: 60, ty: 520, th: 116, imL: 400 }, o); const li = 1280 - 2 * o.g - (im ? o.imL + 44 : 0), x = im === 'gauche' ? o.g + o.imL + 44 : o.g;
    return { part: { x, y: o.ty - 36, l: li, h: 34 }, titre: { x, y: o.ty, l: li, h: o.th, vert: 'milieu' }, sous: { x, y: o.ty + o.th, l: li, h: 34 }, corps: { x, y: o.y, l: li, h: o.ty - 58 - o.y }, img: im && { x: im === 'gauche' ? o.g : 1280 - o.g - o.imL, y: o.y, l: o.imL, h: 580 }, sousH: 0 }; }
};

/* ══════════════ Mise en page du corps ══════════════ */
const txt = (id, R, p) => A({ id, t: 'texte', forme: 'rect' }, R, p);
function monter(c, S, Z, C) { // c : contenu, S : style prêt, Z : plan, C : liste des éléments
  let R = A({}, Z.corps); const T = S.corps, k = c.corps || {}, dit = (x, i) => (x.v ? { v: true } : {}), un = S.espace || 24;
  if (c.sous && c.sous.txt && Z.sousH) { R.y += Z.sousH; R.h -= Z.sousH; }
  if (c.chapo) { const lc = S.sous.fond ? Math.min(R.l, 40 + c.chapo.length * 16) : R.l; C.push(txt('chapo', { x: S.titre.align === 'center' ? R.x + (R.l - lc) / 2 : R.x, y: R.y, l: lc, h: 44 }, A({}, S.corps, S.sous, { txt: esc(c.chapo), taille: 30, vert: 'milieu', align: S.titre.align }, S.chapo))); R.y += 56; R.h -= 56; }
  if (c.ruban && c.ruban.length) { const h = 78, n = c.ruban.length, l = Math.min(n > 1 ? (R.l - 20) / n : R.l, 560); R.h -= h + 16; const x0 = S.titre.align === 'center' ? R.x + (R.l - n * l - (n - 1) * 20) / 2 : R.x;
    c.ruban.forEach((x, i) => C.push(txt('ruban' + i, { x: x0 + i * (l + 20), y: R.y + R.h + 16, l, h }, A({ taille: 27, tailleT: 18, gras: true, ecart: .1, vert: 'milieu', gt: 'ruban', marge: [18, 8] }, T, S.ruban, { tt: esc(x.h), txt: esc(x.t), lien: x.lien })))); }
  const carte = (id, B, x, i, n, plus) => { const s = S.carte(i, n, !!x.fort, B) || {}; const o = txt(id, B, A({ taille: 36, tailleT: 25, grasT: true, gt: 'c', marge: [28, 24], ecart: .45 }, T, S.tt, plus, s, { tt: x.h ? esc(x.h) : '', txt: x.txt, lien: x.lien, lienT: x.lienT, puces: x.puces || undefined }, dit(x))); if (x.puces) o.align = 'left'; if (Array.isArray(o.marge)) o.marge = [o.marge[0], Math.min(o.marge[1], Math.round(B.h * .1))]; C.push(o); };
  const num = (id, B, t, p) => C.push(txt(id, B, A({ taille: 62, align: 'center', vert: 'milieu', marge: 4, inter: 1.05, gt: 'n' }, S.titre, { ombre: undefined, trait: undefined, r: undefined, fond: undefined, fimg: undefined, bord: undefined, ombreB: undefined, marge: 4 }, S.num, p, { txt: esc(t) })));
  const L = (k.L || []).map((x, i) => Object.assign({ i }, x)).filter((x, i, T) => !c.final || !x.v || T.every(y => y.v)), n = L.length;
  switch (k.type) {
  case 'cartes': {
    const pile = k.sens === 'pile' || R.l / n < 300 || S.pile && n < 4 && R.l < 900, poids = L.map(x => x.poids || 1), som = poids.reduce((a, b) => a + b, 0);
    if (pile) { const H = (R.h - un * .7 * (n - 1)); let y = R.y; const P = L.map(x => .55 + Math.min(1.3, MO.brut(x.txt).length / 42) + (x.txt.split('\n').length - 1) * .4), sp = P.reduce((a, b) => a + b, 0); L.forEach((x, i) => { const h = H * P[i] / sp; carte('c' + x.i, { x: R.x, y, l: R.l, h }, x, i, n, { taille: 40, tailleT: 23, ecart: .16, marge: [26, 12], vert: 'milieu' }); y += h + un * .7; }); }
    else { let x0 = R.x; const W = R.l - un * (n - 1); L.forEach((x, i) => { const l = W * poids[i] / som, e = S.escalier && n > 2 ? [26, 0, 26][i % 3] : 0; carte('c' + x.i, { x: x0, y: R.y + e, l, h: R.h - (S.escalier && n > 2 ? 26 : 0) }, x, i, n, { taille: n < 2 ? 60 : n < 3 ? 54 : 46, tailleT: 28 }); x0 += l + un; }); } break; }
  case 'marches': { const W = (R.l - un * (n - 1)) / n; if (W < 250) return monter(A({}, c, { corps: A({}, k, { type: 'cartes' }), ruban: null, chapo: null }), S, A({}, Z, { corps: R, sousH: 0 }), C);
    L.forEach((x, i) => { const d = (n - 1 - i) * R.h * .15; carte('c' + x.i, { x: R.x + i * (W + un), y: R.y + d, l: W, h: R.h - d }, x, i, n, { taille: 50, tailleT: 28 }); }); break; }
  case 'numeros': { const h = Math.min(150, (R.h - 16 * (n - 1)) / n), y0 = R.y + (R.h - h * n - 16 * (n - 1)) / 2, d = Math.min(h, 104); L.forEach((x, i) => { const y = y0 + i * (h + 16); num('n' + x.i, { x: R.x, y: y + (h - d) / 2, l: d, h: d }, String(i + 1)); carte('c' + x.i, { x: R.x + d + 18, y, l: R.l - d - 18, h }, x, i, n, { taille: 38, gras: true, vert: 'milieu', marge: [24, 10] }); }); break; }
  case 'frise': { const pile = R.l < 640 || R.l / n < 190, coulR = S.rail || S.titre.coul;
    if (pile) { const h = (R.h - 14 * (n - 1)) / n; L.forEach((x, i) => { const y = R.y + i * (h + 14); C.push(txt('q' + x.i, { x: R.x, y, l: 160, h }, A({}, S.titre, S.annee, { r: undefined, align: 'left', vert: 'milieu', taille: 46, gt: 'q', txt: esc(x.q), lien: x.lienQ }, dit(x)))); carte('c' + x.i, { x: R.x + 176, y, l: R.l - 176, h }, x, i, n, { vert: 'milieu', taille: 32, marge: [22, 8] }); }); break; }
    const W = (R.l - un * (n - 1)) / n, hq = 84, yr = R.y + hq + 26; C.push({ id: 'rail', t: 'texte', forme: 'ligne', x: R.x, y: yr - 4, l: R.l, h: 8, fond: coulR, txt: '', deco: 1 });
    L.forEach((x, i) => { const x0 = R.x + i * (W + un), d = x.fort ? 46 : 32; C.push(txt('q' + x.i, { x: x0, y: R.y, l: W, h: hq }, A({ taille: 54 }, S.titre, S.annee, { r: undefined, align: 'left', vert: 'milieu', taille: n > 4 ? 40 : 54, gt: 'q', txt: esc(x.q), lien: x.lienQ, inter: 1.05 }, dit(x))));
      C.push(A({ id: 'pt' + x.i, t: 'texte', forme: 'rond', x: x0 + 6, y: yr - d / 2, l: d, h: d, fond: S.point || S.accent, bord: 5, bordC: S.pointB || coulR, txt: '', deco: 1 }, S.puce)); carte('c' + x.i, { x: x0, y: yr + 40, l: W, h: R.y + R.h - yr - 40 }, x, i, n, { taille: 46, gras: !!x.fort, marge: [22, 18] }); }); break; }
  case 'reseau': { const petit = R.l < 700, D = Math.min(petit ? 210 : 330, R.h), xc = R.x, yc = R.y + (R.h - D) / 2, xr = R.x + D + (petit ? 60 : 120), h = Math.min(130, (R.h - 14 * (n - 1)) / n), y0 = R.y + (R.h - h * n - 14 * (n - 1)) / 2;
    L.forEach((x, i) => { const x1 = xc + D / 2, y1 = yc + D / 2, x2 = xr + 10, y2 = y0 + i * (h + 14) + h / 2, d = Math.hypot(x2 - x1, y2 - y1); C.push({ id: 'l' + x.i, t: 'texte', forme: 'ligne', x: (x1 + x2) / 2 - d / 2, y: (y1 + y2) / 2 - 3, l: d, h: 6, r: Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, fond: S.rail || S.titre.coul, txt: '', deco: 1 }); });
    C.push(txt('centre', { x: xc, y: yc, l: D, h: D }, A({ taille: 46 }, S.titre, { r: undefined, align: 'center', vert: 'milieu', taille: 46, ombre: undefined, trait: undefined, fimg: undefined, inter: 1.1 }, S.carte(0, 1, true, { l: D, h: D }), { forme: 'rond', fimg: undefined, r: undefined, marge: 4 }, S.centre, { txt: esc(k.centre.txt), lien: k.centre.lien }, dit(k.centre))));
    L.forEach((x, i) => carte('c' + x.i, { x: xr, y: y0 + i * (h + 14), l: R.x + R.l - xr, h }, x, i, n, { taille: 32, tailleT: 32, ecart: .08, vert: 'milieu', marge: [26, 8] })); break; }
  case 'galerie': { const l = (R.l - un * 2) / 3, h = R.h - 84; L.forEach((x, i) => { const B = { x: R.x + i * (l + un), y: R.y, l, h }; C.push(A({ id: 'im' + (x.i || ''), t: 'image', slot: x.slot, ref: x.ref || '' }, B, S.image(i, B), x.ref ? {} : { v: true })); C.push(txt('c' + x.i, { x: B.x, y: R.y + h + 10, l, h: 74 }, A({ taille: 28, gras: true, vert: 'milieu', align: 'center', gt: 'c', marge: [14, 6] }, T, S.legende, { txt: x.txt, lien: x.lien }, dit(x)))); }); break; }
  case 'docs': { const h = R.h, l = h * 794 / 1123; let x = R.x; k.docs.forEach((q, i) => { C.push({ id: 'doc' + i, t: 'doc', q, x, y: R.y, l, h, bord: 1 }); x += l + 26; }); if (!k.docs.length) { [0, 1].forEach(i => { C.push({ id: 'doc' + i, t: 'doc', q: '', x, y: R.y, l, h, v: true }); x += l + 26; }); } if (n) carte('c0', { x, y: R.y, l: Math.max(200, R.x + R.l - x), h: Math.min(220, R.h) }, L[0], 0, 1, { taille: 34 }); break; }
  }
}

/* ══════════════ Diapos dont la composition est particulière ══════════════ */
const SPECIAL = {
  une(c, S, C) { // première diapo
    const Z = S.une(c), im = c.img; if (im && Z.img) C.push(A({ id: 'img', t: 'image', slot: 'img', ref: im.ref }, Z.img, S.image(0, Z.img), Z.imgS));
    C.push(txt('titre', Z.titre, A({ inter: 1.02, vert: 'milieu' }, S.titre, { r: undefined, taille: 118 }, Z.titreS, { txt: esc(c.titre.txt), base: c.titre.base }, c.titre.v ? { v: true } : {})));
    C.push(txt('sujet', Z.sous, A({ taille: 40, vert: 'milieu' }, S.corps, S.sujet, Z.sousS, { txt: esc(c.sous.txt), lien: c.sous.lien })));
    if (c.pied) C.push(txt('lieu', Z.pied, A({ taille: 22, vert: 'milieu' }, S.corps, S.pied, Z.piedS, { txt: esc(c.pied) })));
  },
  photo(c, S, C) {
    C.push(A({ id: 'img', t: 'image', slot: 'img', ref: c.img && c.img.ref || '', x: 0, y: 0, l: 1280, h: 720 }, c.img ? {} : { v: true }));
    const n = MO.brut(c.titre.txt).length, h = 190; C.push(txt('titre', { x: 56, y: 660 - h, l: Math.min(1000, 460 + n * 11), h }, A({}, S.titre, { taille: 52, inter: 1.12, vert: 'milieu', marge: [36, 20] }, S.carte(0, 1, true, { l: 800, h }), S.legendeP, { txt: esc(c.titre.txt), lien: c.titre.lien }, c.titre.v ? { v: true } : {})));
    if (c.sous && c.sous.txt) C.push(txt('sous', { x: 56, y: 664, l: 900, h: 36 }, A({ taille: 20, vert: 'milieu' }, S.corps, { coul: '#FFFFFF', ombre: 'douce:#000000', txt: esc(c.sous.txt), lien: c.sous.lien })));
  },
  chiffre(c, S, C) {
    const f = S.chiffre || {}; C.push(txt('titre', A({ x: 90, y: 110, l: 1100, h: 290 }, f.R), A({}, S.titre, { taille: 300, inter: 1, vert: 'milieu', r: undefined }, f.n, { txt: esc(c.titre.txt), lien: c.titre.lien }, c.titre.v ? { v: true } : {})));
    if (c.unite.txt) C.push(txt('unite', A({ x: 90, y: 396, l: 1100, h: 76 }, f.U), A({}, S.titre, { taille: 62, inter: 1.1, vert: 'milieu', r: undefined }, f.u, { txt: esc(c.unite.txt), lien: c.unite.lien })));
    C.push(txt('c0', A({ x: 90, y: 496, l: 1100, h: 130 }, f.P), A({ taille: 42, vert: 'milieu', marge: [30, 14] }, S.corps, S.carte(1, 1, false, { l: 1100, h: 130 }), { align: f.n && f.n.align || S.titre.align }, f.p, { txt: esc(c.phrase.txt), lien: c.phrase.lien }, c.phrase.v ? { v: true } : {})));
  },
  citation(c, S, C) {
    const im = c.img && c.img.ref, l = im ? 700 : 1080, x = 100, f = S.citation || {}; if (im) { const B = { x: 860, y: 80, l: 340, h: 560 }; C.push(A({ id: 'img', t: 'image', slot: 'img', ref: im }, B, S.image(0, B))); }
    C.push(txt('guil', { x: x - 14, y: 56, l: 190, h: 150 }, A({}, S.titre, { taille: 230, inter: .9, align: 'left', r: undefined, fond: undefined, fimg: undefined, bord: undefined, ombreB: undefined, coul: S.accent, txt: '«', deco: 1, marge: 0 }, f.g)));
    C.push(txt('titre', { x, y: 200, l, h: 330 }, A({}, S.titre, { taille: 66, inter: 1.16, vert: 'milieu', align: 'left', r: undefined }, f.t, { txt: esc(c.titre.txt), lien: c.titre.lien }, c.titre.v ? { v: true } : {})));
    C.push(txt('sous', { x, y: 552, l, h: 60 }, A({ taille: 30, vert: 'milieu' }, S.corps, S.sous, { align: f.t && f.t.align || 'left', txt: esc(c.sous.txt), lien: c.sous.lien }, c.sous.v ? { v: true } : {})));
  }
};

const P0 = (S, c) => S.plan('', c).titre;
/* contenu + style → { fond, els } */
MO.generer = (d, c) => {
  const S = MO.style(d.st, d.pal, c), C = []; const im = c.img && c.img.cote && (c.img.ref || c.img.toujours && !c.final) ? c.img.cote : '';
  if (c.type === 'blanche') { if (c.titre.txt) { const Z = P0(S, c); C.push(txt('titre', Z, A({ taille: 66, inter: 1.08, vert: 'milieu' }, S.titre, { txt: esc(c.titre.txt), lien: c.titre.lien }))); } }
  else if (SPECIAL[c.type]) SPECIAL[c.type](c, S, C);
  else {
    const Z = S.plan(im, c), a = S.titre.align;
    if (im) C.push(A({ id: 'img', t: 'image', slot: 'img', ref: c.img.ref || '' }, Z.img, S.image(0, Z.img), c.img.ref ? {} : { v: true }));
    if (c.part && S.part !== null) C.push(txt('part', Z.part, A({ taille: 22, vert: 'milieu', align: a }, S.corps, S.part, { txt: esc(c.part) })));
    C.push(txt('titre', Z.titre, A({ taille: 66, inter: 1.08 }, { vert: Z.titre.vert }, S.titre, { txt: esc(c.titre.txt), lien: c.titre.lien })));
    if (c.sous && c.sous.txt) C.push(txt('sous', Z.sous, A({ taille: 24, vert: 'milieu', align: a }, S.corps, S.sous, { txt: esc(c.sous.txt), lien: c.sous.lien })));
    monter(c, S, Z, C);
  }
  if (c.img && c.img.credit && c.img.ref) { const i = C.find(e => e.id === 'img'); if (i) C.push(txt('credit', { x: i.x, y: i.y + i.h - 30, l: i.l, h: 30 }, A({}, S.corps, { taille: 15, coul: '#FFFFFF', fond: '#14161F', fondA: .72, vert: 'milieu', marge: [10, 2], txt: esc('Photo : ' + c.img.credit) }))); }
  if (c.type !== 'une' && c.type !== 'photo' && S.pied !== null) { const y = S.piedY || 672; if (c.nom) C.push(txt('pied', { x: 78, y, l: S.pied && S.pied.ajuste ? 40 + c.nom.length * 10 : 560, h: 30 }, A({ taille: 17, vert: 'milieu' }, S.corps, S.pied, { txt: esc(c.nom) }))); C.push(txt('num', { x: S.pied && S.pied.ajuste ? 1092 : 1040, y, l: S.pied && S.pied.ajuste ? 110 : 162, h: 30 }, A({ taille: 17, vert: 'milieu' }, S.corps, S.pied, { align: 'right' }, S.numero, { txt: esc((S.numTexte || '{n}').replace('{n}', c.n)) }))); }
  C.forEach(e => { if (e.t === 'image' && e.slot && /^[di]:/.test(e.ref)) { if (e.ref[0] === 'i') e.mode = 'contient'; if (S.clair === undefined) S.clair = MO.contraste(S.fondRef || '#FFFFFF', '#1B2541') > 4; if (e.bord || !S.clair) e.fondI = '#FFFFFF'; } });
  const D = S.deco ? S.deco(c, im, C) || [] : [];
  const tt = C.find(e => e.id === 'titre'), coin = D.filter(e => e.id && /^(d1|boum|v0)$/.test(e.id) && e.x > 1000 && e.y < 80).map(e => e.x)[0]; if (coin && tt && c.type === 'normal' && tt.align !== 'center' && !tt.fond) tt.l = Math.min(tt.l, coin - 14 - tt.x); // le titre laisse la place au dessin du coin
  const els = D.filter(e => !e.dessus).concat(C, D.filter(e => e.dessus)).map(e => { const o = { id: e.id, g: 1 }; Object.keys(e).forEach(q => { if (e[q] !== undefined && q !== 'dessus') o[q] = e[q]; }); ['x', 'y', 'l', 'h', 'r'].forEach(q => { if (o[q]) o[q] = Math.round(o[q] * 10) / 10; }); if (!o.r) delete o.r; if (o.deco && (o.l >= 700 || o.h >= 480 || /^(perfo|ligne|filet|voile)/.test(o.id))) o.verrou = 1; return o; });
  return { fond: S.fond(c), els };
};

/* ══════════════ Rapprocher la mise en page et les retouches de l'élève ══════════════
   e.m = { propriété: 1 } : ce que l'élève a touché. e.base : le texte proposé au moment où il l'a réécrit. */
const ROLE = (e, S, fc) => { const lis = c => !fc || S.titre.fond && e.role === 'titre' || MO.contraste(c, fc) >= 3 ? c : MO.lisibleSur(fc);
  if (e.role === 'titre') { const T = {}; ['police', 'gras', 'maj', 'esp', 'inter', 'ombre', 'trait', 'fond', 'forme', 'coin', 'fimg', 'marge', 'bord', 'bordC'].forEach(k => { T[k] = S.titre[k]; }); T.coul = S.titre.trait ? S.titre.coul : lis(S.titre.coul); return T; }
  if (e.role === 'corps') return { police: S.corps.police, coul: lis(S.corps.coul) };
  if (e.role === 'forme') return { fond: S.accent, coul: MO.lisibleSur(S.accent), police: S.corps.police };
  if (e.role === 'icone') return { encre: lis(S.corps.coul), accent: S.accent }; return {}; };
MO.accorder = (d, c) => {
  const G = MO.generer(d, c), vus = new Map((d.els || []).map(e => [e.id, e])), S = MO.style(d.st, d.pal, c), sup = d.sup || [];
  d.fond = d.fd || G.fond; const fc = d.fd ? d.fd.ton || d.fd.c || (d.fd.deg ? MO.melange(d.fd.deg[0], d.fd.deg[d.fd.deg.length - 1], .5) : '') : S.fondRef;
  if (d.fd && fc) G.els.forEach(e => { if (e.t === 'texte' && e.txt && !e.fond && !e.fimg && !e.trait && !e.bord) { if (MO.contraste(e.coul, fc) < 3.2) e.coul = MO.lisibleSur(fc); if (e.coulT && MO.contraste(e.coulT, fc) < 3.2) e.coulT = e.coul; } });
  const R = []; const faits = new Set();
  G.els.forEach(g => { faits.add(g.id); if (sup.includes(g.id)) return; const o = vus.get(g.id);
    if (o) { if (o.an) g.an = o.an; if (o.m) { g.m = o.m; const neuf = g.txt, neufT = g.tt; Object.keys(o.m).forEach(p => { if (o[p] === undefined) delete g[p]; else g[p] = o[p]; });
      if (o.m.txt) { const creux = g.v; g.base = o.base; delete g.v; if (o.base !== undefined && neuf !== undefined && neuf !== o.base && !g.lien) g.neuf = neuf; else if (g.lien && neuf !== undefined && pareil(neuf) !== pareil(o.txt)) g.neuf = neuf; if (creux || o.m.txt === 2 && !neuf) delete g.neuf; }
      if (o.m.tt && neufT !== undefined) delete g.v; } }
    R.push(g); });
  (d.els || []).forEach(e => { if (faits.has(e.id)) return; if (!e.g) { const T = ROLE(e, S, fc), m = e.m || {}; Object.keys(T).forEach(p => { if (!m[p]) { if (T[p] === undefined) delete e[p]; else e[p] = T[p]; } }); R.push(e); } else if (e.m || e.an) { e.hors = 1; R.push(e); } }); // retouche gardée en réserve si l'élément n'existe pas dans ce style
  R.forEach(e => { if (faits.has(e.id)) delete e.hors; });
  if (d.ordre) { const P = new Map(d.ordre.map((x, i) => [x, i])); let der = -1; R.forEach(e => { if (P.has(e.id)) der = P.get(e.id); else P.set(e.id, der + .5); }); R.sort((a, b) => P.get(a.id) - P.get(b.id)); }
  d.els = R; return d;
};
/* Ce qu'on enregistre : seulement les ajouts et les retouches ; le reste se recalcule (sauvegarde légère) */
MO.alleger = d => { const o = { id: d.id, t: d.t, f: d.f, st: d.st, pal: d.pal }; ['fd', 'sup', 'ordre', 'fixe'].forEach(k => { if (d[k] && (!Array.isArray(d[k]) || d[k].length)) o[k] = d[k]; });
  const E = (d.els || []).filter(e => !e.g || e.m || e.an).map(e => { const r = {}; if (e.g) { r.id = e.id; r.g = 1; ['m', 'an', 'base'].forEach(p => { if (e[p] !== undefined) r[p] = e[p]; }); Object.keys(e.m || {}).forEach(p => { if (e[p] !== undefined) r[p] = e[p]; }); } else Object.keys(e).forEach(p => { if (e[p] !== undefined && p[0] !== '_' && p !== 'neuf' && p !== 'k') r[p] = e[p]; }); return r; }); if (E.length) o.els = E; return o; };
/* L'élève change de style : ses textes, ses images, ses déplacements et ses tailles restent ; la police et les fonds suivent le style ;
   une couleur choisie à la main reste si on la lit encore. */
MO.changerStyle = (d, st, pal, c) => {
  d.st = st; d.pal = pal || 0; delete d.fd; const S = MO.style(st, d.pal, c), f = S.fondRef || '#FFFFFF';
  (d.els || []).forEach(e => { if (!e.m) return; ['police', 'policeT', 'fond', 'fondA', 'fondI', 'fimg', 'bord', 'bordC', 'forme', 'ombre', 'ombreB', 'trait', 'maj'].forEach(p => { if (e.g) delete e.m[p]; }); if (e.m.coul && !e.fond && MO.contraste(e.coul, f) < 3) delete e.m.coul; if (!Object.keys(e.m).length) delete e.m; });
  return MO.accorder(d, c);
};
MO.maj1 = maj;
})();
