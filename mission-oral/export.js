/* ═══════════════════════════════════════════════════════════════
   Mission Oral — emporter la présentation (chargé seulement quand l'élève le demande)

   pptx : chaque élément de la diapo devient un élément PowerPoint natif (texte, forme, image) : tout reste modifiable.
          Fonds recadrés et images découpées sont des images ; le CV et la lettre aussi. Bibliothèque : PptxGenJS (MIT).
          Les transitions passent ; les apparitions d'éléments, non (l'élève en est prévenu).
   html : un seul fichier, avec le même lecteur que le site, images et polices comprises.
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const MO = window.MO, P = 96, hex = c => String(c || '#000000').slice(1).toUpperCase(), pouces = v => v / P, pt = v => Math.round(v * 75) / 100;
const enData = b => new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); });
const lire = async u => enData(await (await fetch(u)).blob());
function livrer(blob, nom) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nom; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); }
const charge = u => new Promise(ok => { if (!u) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
const ardoise = (l, h, z) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(l * z)); c.height = Math.max(1, Math.round(h * z)); const x = c.getContext('2d'); x.scale(c.width / l, c.height / h); return [c, x]; };
/* Dessine une image dans une boîte, comme object-fit */
function poser(x, i, X, Y, l, h, mode, px, py) { let w = i.naturalWidth || 300, g = i.naturalHeight || 300; if (mode === 'etire') return x.drawImage(i, X, Y, l, h); const k = Math[mode === 'contient' ? 'min' : 'max'](l / w, h / g); w *= k; g *= k; x.drawImage(i, X + (l - w) * (px == null ? .5 : px / 100), Y + (h - g) * (py == null ? .5 : py / 100), w, g); }

/* ─────────── Fond ─────────── */
async function fondImage(f) {
  const [c, x] = ardoise(1280, 720, 1.5); if (f.deg) { const a = (f.ang == null ? 135 : f.ang) * Math.PI / 180, s = Math.sin(a), k = -Math.cos(a), L = Math.abs(1280 * s) + Math.abs(720 * k), g = x.createLinearGradient(640 - s * L / 2, 360 - k * L / 2, 640 + s * L / 2, 360 + k * L / 2); f.deg.forEach((d, i) => g.addColorStop(i / (f.deg.length - 1), d)); x.fillStyle = g; } else x.fillStyle = f.c || '#FFFFFF';
  x.fillRect(0, 0, 1280, 720); const i = await charge(f.ref && MO.url(f.ref)); if (i) poser(x, i, 0, 0, 1280, 720, 'couvre'); if (f.voile) { x.globalAlpha = f.voileA == null ? .5 : f.voileA; x.fillStyle = f.voile; x.fillRect(0, 0, 1280, 720); } return c.toDataURL('image/jpeg', .84);
}
/* ─────────── Image avec son cadre et sa découpe ─────────── */
const estPhoto = e => e.op == null && !/^[idk]:/.test(e.ref) && (e.mode || 'couvre') === 'couvre' && !(e.ref[0] === 'm' && MO.url(e.ref).includes('image/png'));
async function imageFinie(e) {
  const i = await charge(MO.url(e.ref, e)); if (!i) return ''; const b = e.bord || 0, bas = e.bas || 0, l = e.l - 2 * b, h = e.h - 2 * b - bas, z = Math.min(1.75, 1700 / Math.max(e.l, e.h)), [c, x] = ardoise(e.l, e.h, z);
  const libre = e.forme && e.forme !== 'rect'; if (b || e.fond) { x.fillStyle = e.fond || e.bordC || '#FFFFFF'; x.fill(new Path2D(MO.trace(e.forme || 'rect', e.l, e.h, e))); }
  x.save(); x.translate(b, b); if (libre) x.clip(new Path2D(MO.trace(e.forme, l, h, e))); else { x.beginPath(); x.rect(0, 0, l, h); x.clip(); } if (e.fondI) { x.fillStyle = e.fondI; x.fillRect(0, 0, l, h); } if (e.op != null) x.globalAlpha = e.op; poser(x, i, 0, 0, l, h, e.mode, e.px, e.py); x.restore();
  return !libre && estPhoto(e) ? c.toDataURL('image/jpeg', .85) : c.toDataURL('image/png');
}
/* ─────────── CV et lettre : une page A4 en image ─────────── */
async function pageImage(page, css) {
  try { const bo = document.createElement('div'), st = document.createElement('style'), mcv = document.getElementById('mcv-css'); bo.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml'); st.textContent = css + (mcv ? mcv.textContent : ''); bo.appendChild(st); const c = page.cloneNode(true); c.style.transform = 'none'; c.style.position = 'static'; bo.appendChild(c); for (const i of c.querySelectorAll('img')) if (!/^data:/.test(i.src)) i.src = await lire(i.src);
    const u = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="794" height="1123"><foreignObject width="100%" height="100%">${new XMLSerializer().serializeToString(bo)}</foreignObject></svg>`), i = await charge(u); if (!i) return ''; await new Promise(ok => setTimeout(ok, 150)); const [cv, x] = ardoise(794, 1123, 2); x.fillStyle = '#fff'; x.fillRect(0, 0, 794, 1123); x.drawImage(i, 0, 0, 794, 1123); return cv.toDataURL('image/png'); } catch (e) { return ''; }
}
/* Polices du CV (feuilles du dossier polices/google), en data: */
async function policesCV(noms) { try { const U = [...document.querySelectorAll('link[rel=stylesheet][href*="polices/google/"]')].map(l => l.href), B = (await Promise.all(U.map(async u => ((await (await fetch(u)).text()).match(/@font-face\s*\{[^}]*\}/g) || []).map(b => b.replace(/url\(([^)]+)\)/, (m, a) => 'url(' + new URL(a.replace(/["']/g, ''), u).href + ')'))))).flat().filter(b => noms.some(n => n && b.includes("'" + n + "'")) && (!/unicode-range/.test(b) || /U\+0000/i.test(b))), vu = {}; return (await Promise.all([...new Set(B)].map(async b => { const u = /url\(([^)]+)\)/.exec(b)[1]; return b.replace(u, await (vu[u] = vu[u] || lire(u))); }))).join('\n'); } catch (e) { return ''; } }

/* ─────────── PowerPoint ─────────── */
const ombreBoite = o => { if (!o) return undefined; const [q, c] = o.split(':'); if (q === 'douce') return { type: 'outer', color: '0A0C1E', opacity: .28, blur: 10, offset: 6, angle: 90 }; if (q === 'dure') return { type: 'outer', color: hex(c || '#111111'), opacity: 1, blur: 0, offset: 9.5, angle: 45 }; return { type: 'outer', color: hex(c), opacity: .9, blur: 16, offset: 0, angle: 0 }; };
const ombreTexte = (o, t) => { if (!o) return undefined; const [q, c] = o.split(':'); if (q === 'dure') return { type: 'outer', color: hex(c), opacity: 1, blur: 0, offset: Math.max(1, pt(t * .07 * 1.41)), angle: 45 }; if (q === 'douce') return { type: 'outer', color: hex(c || '#000000'), opacity: .55, blur: 7, offset: 2, angle: 90 }; };
const points = (forme, l, h, e) => { const T = (MO.FORMES[forme] || MO.FORMES.rect).d(l, h, e); return T.map(c => c[0] === 'Z' ? { close: true } : c[0] === 'C' ? { x: pouces(c[5]), y: pouces(c[6]), curve: { type: 'cubic', x1: pouces(c[1]), y1: pouces(c[2]), x2: pouces(c[3]), y2: pouces(c[4]) } } : { x: pouces(c[1]), y: pouces(c[2]), moveTo: c[0] === 'M' }); };
const DECOUPES = [], emu = v => Math.round(v * 9525);
const geometrie = (forme, l, h, e) => `<a:custGeom><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="l" t="t" r="r" b="b"/><a:pathLst><a:path w="${emu(l)}" h="${emu(h)}">${(MO.FORMES[forme] || MO.FORMES.rect).d(l, h, e).map(c => { const q = i => `<a:pt x="${emu(c[i])}" y="${emu(c[i + 1])}"/>`; return c[0] === 'Z' ? '<a:close/>' : c[0] === 'C' ? `<a:cubicBezTo>${q(1)}${q(3)}${q(5)}</a:cubicBezTo>` : `<a:${c[0] === 'M' ? 'moveTo' : 'lnTo'}>${q(1)}</a:${c[0] === 'M' ? 'moveTo' : 'lnTo'}>`; }).join('')}</a:path></a:pathLst></a:custGeom>`;
/* Lignes de texte → morceaux PowerPoint */
function runs(e) {
  const R = [], k = e.k || 1, H = e.tt ? MO.propre(e.tt).split('\n') : [], C = e.txt || !e.tt ? MO.propre(e.txt).split('\n') : [], neon = (e.ombre || '').startsWith('neon:') ? hex(e.ombre.slice(5)) : '', tr = e.trait ? e.trait.split(':') : null;
  const ligne = (x, T, apres) => { const px = (T ? e.tailleT || e.taille * .7 : e.taille) * k, police = MO.POLICES[T ? e.policeT || e.police : e.police] || MO.POLICES.jakarta, esp = T ? e.espT : e.esp, M = MO.morceaux(x), o = { fontFace: police.nom, fontSize: pt(px), lineSpacingMultiple: Math.round((T ? 1.15 : e.inter || 1.25) / police.n * 1000) / 1000, paraSpaceAfter: apres ? pt(apres * k) : 0, align: e.align || 'left' };
    if (!M.length) M.push({ t: '' }); M.forEach((m, i) => { const q = Object.assign({}, o, { color: hex(m.c || (T ? e.coulT || e.coul : e.coul)), bold: !!(m.b || (T ? e.grasT : e.gras)), italic: !!(m.i || !T && e.ital) }); if (m.u || !T && e.soul) q.underline = { style: 'sng' }; if (esp) q.charSpacing = pt(esp * px); if (!T && neon) q.glow = { size: 9, opacity: .55, color: neon }; if (!T && tr) q.glow = { size: Math.max(2, pt(tr[0] * .62)), opacity: 1, color: hex(tr[1]) }; if (!T && e.puces) q.bullet = { indent: Math.max(8, pt(px * .8)) }; if (i === M.length - 1) q.breakLine = true; R.push({ text: (T ? e.majT : e.maj) ? m.t.toLocaleUpperCase('fr') : m.t, options: q }); }); };
  H.forEach((x, i) => ligne(x, true, C.length && i === H.length - 1 ? (e.ecart == null ? .3 : e.ecart) * (e.tailleT || e.taille * .7) : 0)); C.forEach((x, i) => ligne(x, false, e.puces && i < C.length - 1 ? .32 * e.taille : 0)); if (R.length) R[R.length - 1].options.breakLine = false; return R;
}
async function element(s, e, dp, css) {
  const boite = (x, y, l, h) => { const o = { x: pouces(x), y: pouces(y), w: pouces(l), h: pouces(h) }; if (e.r) o.rotate = ((e.r % 360) + 360) % 360; return o; };
  if (e.t === 'image' && e.forme && e.forme !== 'rect' && !e.bas && estPhoto(e)) { // photo découpée : l'image entière, et sa découpe native (fichier bien plus léger)
    const b = e.bord || 0, l = e.l - b, h = e.h - b, u = await imageFinie(Object.assign({}, e, { l, h, bord: 0, fond: '', forme: 'rect' })); if (!u) return; DECOUPES.push(geometrie(e.forme, l, h, e) + (b ? `<a:ln w="${Math.round(b * 9525)}"><a:solidFill><a:srgbClr val="${hex(e.fond || e.bordC || '#FFFFFF')}"/></a:solidFill><a:round/></a:ln>` : '')); s.addImage(Object.assign(boite(e.x + b / 2, e.y + b / 2, l, h), { data: u, shadow: ombreBoite(e.ombreB), altText: 'decoupe-' + (DECOUPES.length - 1) + '-' })); return; }
  if (e.t === 'image') { const u = await imageFinie(e); if (u) s.addImage(Object.assign(boite(e.x, e.y, e.l, e.h), { data: u, shadow: ombreBoite(e.ombreB), altText: ' ' })); return; }
  if (e.t === 'doc') { const n = dp.querySelector(`[data-e="${CSS.escape(e.id)}"] .pg > *`), u = n && await pageImage(n, css); if (u) s.addImage(Object.assign(boite(e.x, e.y, e.l, e.h), { data: u, altText: e.q === 'cv' ? 'Mon CV' : 'Ma lettre', shadow: ombreBoite('douce') })); return; }
  if (e.fimg) { const i = await charge(MO.url(e.fimg)); if (i) { const [c, x] = ardoise(e.l, e.h, Math.min(1.6, 1500 / Math.max(e.l, e.h))); x.drawImage(i, 0, 0, e.l, e.h); s.addImage(Object.assign(boite(e.x, e.y, e.l, e.h), { data: c.toDataURL('image/png'), altText: ' ' })); } }
  const plein = MO.brut((e.txt || '') + (e.tt || '')).trim(), forme = e.fond || e.bord; if (!plein && !forme) return; const b = forme ? e.bord || 0 : 0, l = Math.max(1, e.l - b), h = Math.max(1, e.h - b), o = boite(e.x + b / 2, e.y + b / 2, l, h);
  if (forme) { if (!e.forme || e.forme === 'rect' || e.forme === 'ligne') o.shape = 'rect'; else { o.shape = 'custGeom'; o.points = points(e.forme, l, h, e); } if (e.fond) o.fill = { color: hex(e.fond), transparency: e.fondA != null ? Math.round((1 - e.fondA) * 100) : 0 }; if (b) o.line = { color: hex(e.bordC || '#111111'), width: pt(b) }; o.shadow = ombreBoite(e.ombreB); } else o.shadow = ombreTexte(e.ombre && !/^neon/.test(e.ombre) ? e.ombre : e.trait ? 'dure:' + e.trait.split(':')[1] : '', e.taille * (e.k || 1)); // le liseré des lettres n'existe pas dans LibreOffice : une ombre nette garde le titre lisible partout
  if (!o.shadow) delete o.shadow; if (!plein) { const F = o.shape; delete o.shape; s.addShape(F, o); return; }
  const m = MO.marges(e).map(v => Math.max(0, pt(v - b / 2))); o.margin = [m[3], m[1], m[2], m[0]]; o.valign = { haut: 'top', milieu: 'middle', bas: 'bottom' }[e.vert || 'haut']; o.fit = 'shrink'; o.wrap = true; s.addText(runs(e), o);
}
/* Une police TTF dans l'enveloppe attendue par PowerPoint (EOT non compressé, extension .fntdata) */
function eot(ttf, famille, gras) {
  const v = new DataView(ttf), n = v.getUint16(4), T = {}; for (let i = 0; i < n; i++) { const o = 12 + i * 16; T[String.fromCharCode(v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2), v.getUint8(o + 3))] = v.getUint32(o + 8); }
  const os = T['OS/2'], S = [famille, gras ? 'Bold' : 'Regular', 'Version 1.0', famille + (gras ? ' Bold' : '')], taille = 82 + S.reduce((t, s) => t + 4 + s.length * 2, 0) - 2 + 4, r = new Uint8Array(taille + ttf.byteLength + 2), d = new DataView(r.buffer);
  d.setUint32(4, ttf.byteLength, true); d.setUint32(8, 0x00020001, true); for (let i = 0; i < 10; i++) r[16 + i] = v.getUint8(os + 32 + i); r[26] = 1; r[27] = 0; d.setUint32(28, gras ? 700 : 400, true); d.setUint16(32, 0, true); d.setUint16(34, 0x504C, true); for (let i = 0; i < 4; i++) d.setUint32(36 + i * 4, v.getUint32(os + 42 + i * 4), true); if (v.getUint16(os) > 0) { d.setUint32(52, v.getUint32(os + 78), true); d.setUint32(56, v.getUint32(os + 82), true); } d.setUint32(60, v.getUint32(T.head + 8), true);
  let p = 80; S.forEach(s => { p += 2; d.setUint16(p, s.length * 2, true); p += 2; for (let i = 0; i < s.length; i++) { d.setUint16(p, s.charCodeAt(i), true); p += 2; } }); p += 2; d.setUint16(p, 0, true); p += 2; const R = new Uint8Array(p + ttf.byteLength); R.set(r.subarray(0, p)); R.set(new Uint8Array(ttf), p); new DataView(R.buffer).setUint32(0, R.length, true); return R;
}
const TRANS = { fondu: ['<p:fade/>', 350], glisse: ['<p:push dir="l"/>', 440], balaye: ['<p:wipe dir="l"/>', 440], zoom: ['<p:zoom dir="in"/>', 440], rond: ['<p:circle/>', 560] };
/* Ce que PptxGenJS ne sait pas écrire : transitions et polices intégrées */
async function completer(blob, o, polices) {
  const z = await window.JSZip.loadAsync(blob), T = TRANS[o.transition]; if (T) { const x = `<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"><mc:Choice xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" Requires="p14"><p:transition spd="fast" p14:dur="${T[1]}">${T[0]}</p:transition></mc:Choice><mc:Fallback><p:transition spd="fast">${T[0]}</p:transition></mc:Fallback></mc:AlternateContent>`; for (const f of Object.keys(z.files).filter(f => /^ppt\/slides\/slide\d+\.xml$/.test(f))) z.file(f, (await z.file(f).async('string')).replace(/<\/p:clrMapOvr>/, m => m + x)); }
  if (DECOUPES.length) for (const f of Object.keys(z.files).filter(f => /^ppt\/slides\/slide\d+\.xml$/.test(f))) { const x = await z.file(f).async('string'); if (x.includes('decoupe-')) z.file(f, x.replace(/<p:pic>.*?<\/p:pic>/gs, m => { const n = /descr="decoupe-(\d+)-"/.exec(m); return n ? m.replace(n[0], 'descr=" "').replace(/<a:prstGeom prst="rect">.*?<\/a:prstGeom>/s, DECOUPES[n[1]]) : m; })); }
  for (const f of Object.keys(z.files).filter(f => /^ppt\/media\/FOND-.*\.png$/.test(f))) { z.file(f.replace(/png$/, 'jpeg'), await z.file(f).async('uint8array')); z.remove(f); } // ces fonds sont des JPEG
  for (const f of Object.keys(z.files).filter(f => /_rels\/slideLayout\d+\.xml\.rels$/.test(f))) { const x = await z.file(f).async('string'); if (x.includes('media/FOND-')) z.file(f, x.replace(/(media\/FOND-[^"]*)\.png/g, '$1.jpeg')); }
  try { let L = '', R = '', n = 0; for (const p of polices) { const nom = MO.POLICES[p].nom; let q = ''; for (const g of MO.POLICES[p].gras ? [false, true] : [false]) { const rep = await fetch(MO.BASE + 'polices/' + p + (g ? '-gras' : '') + '.ttf'); if (!rep.ok) continue; n++; z.file(`ppt/fonts/font${n}.fntdata`, eot(await rep.arrayBuffer(), nom, g)); R += `<Relationship Id="rIdPol${n}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="fonts/font${n}.fntdata"/>`; q += `<p:${g ? 'bold' : 'regular'} r:id="rIdPol${n}"/>`; } if (q) L += `<p:embeddedFont><p:font typeface="${nom}"/>${q}</p:embeddedFont>`; }
    if (L) { const A = 'ppt/presentation.xml', B = 'ppt/_rels/presentation.xml.rels', C = '[Content_Types].xml', a = await z.file(A).async('string'), b = await z.file(B).async('string'), c = await z.file(C).async('string'); z.file(A, a.replace(/<p:notesSz[^>]*\/>/, m => m + `<p:embeddedFontLst>${L}</p:embeddedFontLst>`)); z.file(B, b.replace('</Relationships>', R + '</Relationships>')); z.file(C, c.replace(/<Types[^>]*>/, m => m + '<Default Extension="fntdata" ContentType="application/x-fontdata"/>')); } } catch (e) { console.warn('Polices non intégrées', e); }
  return z.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
}
async function pptx(o) {
  if (!window.PptxGenJS) await o.chargerScript('pptxgenjs/pptxgen.bundle.js'); const E = o.M.E, p = new window.PptxGenJS(), fonds = new Map(), css = E.some(d => d.els.some(e => e.t === 'doc')) ? await policesCV(o.policesCV.concat('Source Sans 3')) : ''; p.layout = 'LAYOUT_WIDE'; p.title = o.sujet; p.author = o.auteur || 'Élève'; p.company = 'Mathenlarge — Mission Oral'; // 13,33 × 7,5 pouces : 1280 × 720 à 96 px par pouce
  const pol = new Set(); DECOUPES.length = 0;
  for (let i = 0; i < E.length; i++) { const d = E[i], f = d.fond || {}, c = JSON.stringify(f); let s; if (f.ref || f.deg) { if (!fonds.has(c)) { const n = 'FOND ' + (fonds.size + 1); fonds.set(c, n); p.defineSlideMaster({ title: n, background: { data: await fondImage(f) } }); } s = p.addSlide({ masterName: fonds.get(c) }); } else { s = p.addSlide(); s.background = { color: hex(f.c || '#FFFFFF') }; }
    for (const e of d.els) { if (e.t === 'texte' && (e.txt || e.tt)) { pol.add(e.police); if (e.tt && e.policeT) pol.add(e.policeT); } await element(s, e, o.M.D[i], css); } if (o.notes[i]) s.addNotes(o.notes[i]); }
  livrer(await completer(await p.write({ outputType: 'blob' }), o, [...pol].filter(x => MO.POLICES[x])), o.nom);
}

/* ─────────── Fichier autonome ─────────── */
async function html(o) {
  const H = o.M.D.map(d => d.outerHTML), I = [], ou = new Map(), page = document.createElement('template'); page.innerHTML = o.htmlLecteur(H, true, o.sujet);
  for (const i of page.content.querySelectorAll('.dp img')) { const u = i.getAttribute('src'); if (!u) continue; if (!ou.has(u)) { let d = u; try { if (!/^data:/.test(u)) d = await lire(u); } catch (e) {} ou.set(u, I.length); I.push(d); } i.removeAttribute('src'); i.dataset.i = ou.get(u); }
  const noms = new Set(['fraunces', 'jakarta']); H.join('').replace(/mo-([a-z]+)/g, (m, n) => { noms.add(n); return m; }); const base = new URL(MO.BASE + 'polices/', location.href).href, F = ((await (await fetch(base + 'polices.css')).text()).match(/@font-face\{[^}]*\}/g) || []).filter(b => noms.has(/'mo-(\w+)'/.exec(b)[1])), pol = (await Promise.all(F.map(async b => { const u = /url\(([^)]+)\)/.exec(b)[1]; return b.replace(u, await lire(new URL(u, base).href)); }))).join('\n');
  const cv = H.some(h => h.includes('dp-page')) ? await policesCV(o.policesCV.concat('Source Sans 3')) : '', mcv = document.getElementById('mcv-css'), css = (await (await fetch(document.getElementById('css-diapos').href)).text()).replace(/'Plus Jakarta Sans'/g, "'mo-jakarta'"), js = x => JSON.stringify(x).replace(/</g, '\\u003c');
  livrer(new Blob([`<!DOCTYPE html>
<html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${MO.esc(o.sujet)}</title>
<style>${pol}${cv}
html,body{margin:0;height:100%;background:#0B1022}${css}${mcv ? mcv.textContent : ''}</style></head>
<body>${page.innerHTML}
<script>(function(I){document.querySelectorAll('img[data-i]').forEach(function(i){i.src=I[i.getAttribute('data-i')];});})(${js(I)});
(${MO.lecteur.toString()})(document.querySelector('.lect'), ${js({ notes: o.notes, autonome: true, transition: o.transition })}, ${MO.passage.toString()}, ${MO.apparition.toString()});<\/script>
</body></html>`], { type: 'text/html;charset=utf-8' }), o.nom);
}
MO.exporter = { pptx, html };
})();
