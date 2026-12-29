/* ══════════════════════════════════════════════════════════════════════
   APPRÉCIATION GÉNÉRALE, 3 / 3 : lire une capture du bulletin, sur l'appareil.
   Tout vient du site (appreciations/tesseract/) : l'image n'est ni envoyée, ni enregistrée.
   1. on repère le tableau (traits, bandes de couleur, blancs entre les colonnes) ;
   2. on nettoie chaque colonne (texte noir sur blanc, traits effacés, agrandi) ;
   3. Tesseract lit chaque colonne ; 4. on reconnaît les colonnes et on range par discipline.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APG, ici = new URL('.', document.currentScript.src).href;
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const ctx = c => c.getContext('2d', { willReadFrequently: true });
const mediane = L => { const s = [...L].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0; };

/* ── Tesseract : chargé seulement à la première capture ── */
let moteur = null;
A.preparer = function () {
  if (moteur) return moteur;
  moteur = (async () => {
    if (!window.Tesseract) await new Promise((ok, non) => { const s = document.createElement('script'); s.src = ici + 'tesseract/tesseract.min.js'; s.onload = ok; s.onerror = () => non(new Error('Le lecteur n’a pas pu se charger.')); document.head.append(s); });
    const o = { workerPath: ici + 'tesseract/worker.min.js', corePath: ici + 'tesseract/tesseract-core-simd-lstm.wasm.js', langPath: ici + 'tesseract', workerBlobURL: false, cacheMethod: 'none', gzip: true, logger: () => {}, errorHandler: () => {} };
    const un = async () => { const w = await window.Tesseract.createWorker('fra', 1, o, { load_system_dawg: '1', load_freq_dawg: '1' }); await w.setParameters({ user_defined_dpi: '300', preserve_interword_spaces: '0' }); return w; };
    const n = (navigator.hardwareConcurrency || 2) >= 4 && innerWidth > 700 ? 2 : 1, W = [await un()]; if (n > 1) W.push(await un().catch(() => null)); return W.filter(Boolean);
  })();
  moteur.catch(() => { moteur = null; });
  return moteur;
};
async function lireLot(taches, avance) {      // taches : [{ c, psm, blanc }]
  const W = await A.preparer(), R = new Array(taches.length); let i = 0, faits = 0; const poids = taches.map(t => t.c.width * t.c.height), tot = poids.reduce((a, b) => a + b, 0) || 1; let fait = 0;
  await Promise.all(W.map(async w => { while (i < taches.length) { const k = i++, t = taches[k]; await w.setParameters({ tessedit_pageseg_mode: String(t.psm || 6), tessedit_char_whitelist: t.blanc || '' }); const r = await w.recognize(t.c, {}, { blocks: true, text: true }); R[k] = r.data; faits++; fait += poids[k]; avance && avance(fait / tot); } }));
  return R;
}

/* ── L'image : gris, fond, inclinaison ── */
function platitude(d, W, H) { let p = 0, n = 0; for (let y = 2; y < H - 2; y += 3) for (let x = 2; x < W - 2; x += 3) { const i = (y * W + x) * 4; n++; if (d[i] === d[i + 4] && d[i + 1] === d[i + 5] && d[i] === d[i + W * 4] && d[i + 2] === d[i + 6]) p++; } return p / n; }
/* Photo : on ramène l'éclairage à un blanc uniforme. */
function eclairage(d, W, H) {
  const g = new Float32Array(W * H); for (let i = 0; i < g.length; i++) g[i] = .3 * d[i * 4] + .59 * d[i * 4 + 1] + .11 * d[i * 4 + 2];
  const T = Math.max(16, Math.round(W / 60)), cw = Math.ceil(W / T), ch = Math.ceil(H / T), B = new Float32Array(cw * ch);
  for (let cy = 0; cy < ch; cy++) for (let cx = 0; cx < cw; cx++) { const L = []; for (let y = cy * T; y < Math.min(H, cy * T + T); y += 2) for (let x = cx * T; x < Math.min(W, cx * T + T); x += 2) L.push(g[y * W + x]); L.sort((a, b) => a - b); B[cy * cw + cx] = L[Math.floor(L.length * .8)] || 1; }
  const B2 = B.slice(); for (let cy = 0; cy < ch; cy++) for (let cx = 0; cx < cw; cx++) { const L = []; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = cx + i, b = cy + j; if (a >= 0 && b >= 0 && a < cw && b < ch) L.push(B[b * cw + a]); } B2[cy * cw + cx] = mediane(L); }
  const out = new Uint8ClampedArray(W * H);
  for (let y = 0; y < H; y++) { const fy = Math.min(ch - 1.001, Math.max(0, (y + .5) / T - .5)), y0 = fy | 0, ty = fy - y0; for (let x = 0; x < W; x++) { const fx = Math.min(cw - 1.001, Math.max(0, (x + .5) / T - .5)), x0 = fx | 0, tx = fx - x0, k = y0 * cw + x0, y1 = Math.min(ch - 1, y0 + 1) - y0, x1 = Math.min(cw - 1, x0 + 1) - x0; const b = (B2[k] * (1 - tx) + B2[k + x1] * tx) * (1 - ty) + (B2[k + y1 * cw] * (1 - tx) + B2[k + y1 * cw + x1] * tx) * ty; out[y * W + x] = 255 * Math.min(1, g[y * W + x] / Math.max(20, b * .97)); } }
  return out;
}
function inclinaison(n, W, H) {
  const P = [], pas = Math.max(1, Math.round(W / 900)); for (let y = Math.round(H * .05); y < H * .95; y += pas) for (let x = Math.round(W * .05); x < W * .95; x += pas) if (n[y * W + x] < 165) P.push(x, y);
  const note = a => { const t = Math.tan(a * Math.PI / 180), h = new Float32Array(Math.ceil(H / pas) + 200); for (let i = 0; i < P.length; i += 2) { const y = Math.round((P[i + 1] - P[i] * t) / pas) + 60; if (y >= 0 && y < h.length) h[y]++; } let s = 0; for (let i = 1; i < h.length; i++) s += (h[i] - h[i - 1]) ** 2; return s; };
  let m = 0, ms = note(0) * 1.02; for (let a = -6; a <= 6; a += .25) { const s = note(a); if (s > ms) { ms = s; m = a; } } const c = m; for (let a = c - .25; a <= c + .25; a += .05) { const s = note(a); if (s > ms) { ms = s; m = a; } } return m;
}
/* Longues suites de points d'un trait. f(x, y) : « point de trait ». Renvoie [{ p, l: longueur totale }] */
function traits(f, N, M, min, trou) {
  const R = []; for (let p = 0; p < N; p++) { let run = 0, vide = 0, tot = 0, deb = 0, a = -1, b = -1; for (let q = 0; q <= M; q++) { if (q < M && f(p, q)) { if (!run) deb = q; run = q - deb + 1; vide = 0; } else if (run && (++vide > trou || q === M)) { if (run >= min) { tot += run; if (a < 0) a = deb; b = deb + run; } run = 0; vide = 0; } } if (tot) R.push({ p, l: tot, a, b }); } return R;
}
const groupes = (L, ecart, fin) => { const G = [], m = Math.max(0, ...L.map(t => t.l)) * .3; L = L.filter(t => t.l > m);      // un bord de texte n'est pas un trait
  L.forEach(t => { const g = G[G.length - 1]; if (g && t.p - g.f <= ecart) { g.f = t.p; g.l = Math.max(g.l, t.l); g.a = Math.min(g.a, t.a); g.b = Math.max(g.b, t.b); } else G.push({ d: t.p, f: t.p, l: t.l, a: t.a, b: t.b }); }); return G.flatMap(g => { if (g.f - g.d < 9 || fin) return [g]; const D = L.filter(t => t.p >= g.d && t.p <= g.f && t.l > .6 * g.l); return groupes(D, 2, 1); }); };

function analyserImage(src) {
  const max = 3400, r0 = Math.min(1, max / Math.max(src.width, src.height)); let c = toile(src.width * r0, src.height * r0); let x = ctx(c); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(src, 0, 0, c.width, c.height);
  let W = c.width, H = c.height, d = x.getImageData(0, 0, W, H).data; const photo = platitude(d, W, H) < .25; let n = null;
  if (photo) {
    if (W > 2300) { const k = 2300 / W, c2 = toile(W * k, H * k); ctx(c2).imageSmoothingQuality = 'high'; ctx(c2).drawImage(c, 0, 0, c2.width, c2.height); c = c2; W = c.width; H = c.height; d = ctx(c).getImageData(0, 0, W, H).data; }
    n = eclairage(d, W, H); const a = inclinaison(n, W, H);
    if (Math.abs(a) > .08) { const c2 = toile(W, H), y = ctx(c2); y.imageSmoothingQuality = 'high'; y.fillStyle = '#888'; y.fillRect(0, 0, W, H); y.translate(W / 2, H / 2); y.rotate(-a * Math.PI / 180); y.drawImage(c, -W / 2, -H / 2); c = c2; d = ctx(c).getImageData(0, 0, W, H).data; n = eclairage(d, W, H); }
  }
  const min = Math.max(48, Math.min(photo ? 90 : 64, H * .12)), dif = (i, j) => Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]);
  const fv = photo ? (p, q) => { const k = q * W + p; return p > 1 && p < W - 2 && Math.min(n[k - 1], n[k], n[k + 1]) < 226; } : (p, q) => p < W - 1 && dif((q * W + p) * 4, (q * W + p + 1) * 4) > 14;
  const fh = photo ? (p, q) => { const k = p * W + q; return p > 1 && p < H - 2 && Math.min(n[k - W], n[k], n[k + W]) < 226; } : (p, q) => p < H - 1 && dif((p * W + q) * 4, ((p + 1) * W + q) * 4) > 14;
  let V = groupes(traits(fv, W, H, min, photo ? 3 : W > 1400 ? 4 : 2), photo ? 6 : 4), Hz = groupes(traits(fh, H, W, Math.max(60, W * .06), photo ? 4 : W > 1400 ? 4 : 2), photo ? 5 : 4);
  /* Une longue ligne de texte serré ressemble à un trait, mais elle a des trous : un vrai trait est plein. On ne garde que ses rangées pleines, pour ne pas effacer le texte voisin. */
  if (!photo) Hz = Hz.flatMap(g => { const P = []; for (let p = g.d; p <= g.f; p++) { let n = 0; for (let q = g.a; q < g.b; q++) if (fh(p, q)) n++; if (n > .955 * (g.b - g.a)) P.push(p); } return P.length ? [{ ...g, d: P[0], f: P[P.length - 1] }] : []; });
  if (photo) { V = V.filter(g => g.f - g.d < 14); Hz = Hz.filter(g => g.f - g.d < 14); }
  const lv = Math.max(...V.map(g => g.l), 0), lh = Math.max(...Hz.map(g => g.l), 0); V = V.filter(g => g.l > .5 * lv && g.l > .18 * H); Hz = Hz.filter(g => g.l > (photo ? .45 : .68) * lh && g.l > .25 * W);
  /* L'encre : distance à la couleur la plus fréquente de la case */
  const encre = new Uint8ClampedArray(W * H), xs = [0, ...V.map(g => (g.d + g.f + 1) >> 1), W], ys = [0, ...Hz.map(g => (g.d + g.f + 1) >> 1), H];
  if (photo) for (let i = 0; i < encre.length; i++) encre[i] = Math.max(0, (238 - n[i]) * 1.75);
  else for (let a = 0; a + 1 < xs.length; a++) for (let b = 0; b + 1 < ys.length; b++) {
    const x0 = xs[a], x1 = xs[a + 1], y0 = ys[b], y1 = ys[b + 1]; if (x1 - x0 < 3 || y1 - y0 < 3) continue; const M = new Map(); let mm = 0, mc = 0;
    for (let y = y0 + 1; y < y1 - 1; y += 1) for (let X = x0 + 1; X < x1 - 1; X += 2) { const i = (y * W + X) * 4, k = (d[i] >> 2) << 12 | (d[i + 1] >> 2) << 6 | d[i + 2] >> 2, v = (M.get(k) || 0) + 1; M.set(k, v); if (v > mm) { mm = v; mc = i; } }
    const R = d[mc], G = d[mc + 1], Bl = d[mc + 2], h = new Uint32Array(256); let tot = 0; for (let y = y0; y < y1; y++) for (let X = x0; X < x1; X++) { const i = (y * W + X) * 4, v = Math.min(255, Math.round(Math.max(Math.abs(d[i] - R), Math.abs(d[i + 1] - G), Math.abs(d[i + 2] - Bl)))); encre[y * W + X] = v; if (v > 40) { h[v]++; tot++; } }
    let q = 0, seuil = 255; for (let v = 255; v > 40; v--) { q += h[v]; if (q > tot * .12) { seuil = v; break; } } const f = tot ? 255 / Math.max(70, seuil) : 0; for (let y = y0; y < y1; y++) for (let X = x0; X < x1; X++) { const k = y * W + X; encre[k] = Math.max(0, (encre[k] - 8) * f); }
  }
  const libre = photo ? encre.slice() : encre; const e = photo ? 3 : 2; V.forEach(g => { for (let X = Math.max(0, g.d - e + 1); X <= Math.min(W - 1, g.f + e); X++) for (let y = 0; y < H; y++) encre[y * W + X] = 0; }); Hz.forEach(g => { for (let y = Math.max(0, g.d - e + 1); y <= Math.min(H - 1, g.f + e); y++) for (let X = 0; X < W; X++) encre[y * W + X] = 0; });
  /* Haut et bas du tableau */
  let haut = 0, bas = H; if (V.length >= 2) { haut = Math.min(...V.map(g => g.a)); bas = Math.max(...V.map(g => g.b)); } else if (Hz.length >= 3) { haut = Math.max(0, Hz[0].d - 4); bas = H; }
  /* Colonnes : traits verticaux, puis blancs */
  let bords = V.length >= 2 ? V.map(g => (g.d + g.f + 1) >> 1) : [0, W]; if (V.length >= 2) { if (bords[0] > W * .06) bords.unshift(0); if (W - bords[bords.length - 1] > W * .06) bords.push(W); }
  const hl = hauteurLigne(encre, W, haut, bas), cols = [];
  for (let i = 0; i + 1 < bords.length; i++) { const x0 = bords[i], x1 = bords[i + 1]; if (x1 - x0 < hl * 1.2) continue; decouper(encre, W, x0, x1, haut, bas, hl, V.length < 2).forEach(z => cols.push(z)); }
  const lignes = Hz.filter(g => g.d >= haut - 6 && g.f <= bas + 6).map(g => (g.d + g.f + 1) >> 1); if (lignes.length) { if (lignes[0] - haut > hl) lignes.unshift(haut); if (bas - lignes[lignes.length - 1] > hl) lignes.push(bas); }
  return { c, W, H, encre, libre, cols, lignes: lignes.length >= 3 ? lignes : [], haut, bas, hl, photo };
}
/* Hauteur habituelle d'une ligne de texte */
function hauteurLigne(E, W, y0, y1) { const L = []; const pas = Math.round(W / 6); for (let b = 0; b < 6; b++) { let run = 0; for (let y = y0; y < y1; y++) { let n = 0; for (let x = b * pas; x < (b + 1) * pas; x++) if (E[y * W + x] > 110) n++; if (n > 1) run++; else { if (run >= 6 && run < 90) L.push(run); run = 0; } } } return Math.max(8, mediane(L) || 14); }
/* Cherche les bandes blanches entre deux colonnes sans trait */
function decouper(E, W, x0, x1, y0, y1, hl, large) {
  const L = [], n = new Uint32Array(x1 - x0), bandes = Math.max(1, Math.floor((y1 - y0) / hl)), plein = new Uint8Array(bandes);
  for (let b = 0; b < bandes; b++) for (let x = x0; x < x1; x++) { let a = 0; for (let y = y0 + Math.floor(b * hl); y < y0 + (b + 1) * hl && y < y1; y++) if (E[y * W + x] > 110) { a = 1; break; } if (a) { n[x - x0]++; plein[b] = 1; } }
  const N = plein.reduce((a, b) => a + b, 0); let deb = -1, d = 0; const tol = large ? Math.max(1, N * .05) : 0, Z = []; if (!N) return [];
  for (let i = 0; i <= n.length; i++) { const v = i === n.length || n[i] <= tol; if (v && deb < 0) deb = i; if (!v && deb >= 0) { Z.push([deb, i]); deb = -1; } if (i === n.length && deb >= 0) Z.push([deb, i]); }
  const bon = Z.filter(z => z[0] > 0 && z[1] < n.length && z[1] - z[0] >= hl * (large ? .95 : 1.3)); d = x0;
  const pris = (a, b) => { let m = 0; for (let i = a - x0; i < b - x0; i++) m = Math.max(m, n[i]); return m; };
  bon.forEach(z => { const m = x0 + ((z[0] + z[1]) >> 1); if (pris(d, m) >= Math.max(2, N * .16) && pris(m, x1) >= Math.max(2, N * .16)) { L.push([d, m]); d = m; } }); L.push([d, x1]); return L;
}
const FONCE = Uint8ClampedArray.from({ length: 256 }, (_, v) => 255 * (v / 255) ** .75);      // les traits fins des petites lettres ressortent (« b » n'est plus lu « D »)
function extrait(I, x0, x1, y0, y1, f, m = 12) {
  const w = x1 - x0, h = y1 - y0, c = toile(w, h), x = ctx(c), im = x.createImageData(w, h); for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) { const v = 255 - FONCE[I.encre[(y + y0) * I.W + X + x0]], k = (y * w + X) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; } x.putImageData(im, 0, 0);
  const g = toile(w * f + 2 * m, h * f + 2 * m), y = ctx(g); y.fillStyle = '#fff'; y.fillRect(0, 0, g.width, g.height); y.imageSmoothingQuality = 'high'; y.drawImage(c, m, m, w * f, h * f); return { c: g, f, x0, y0, m };
}
const motsDe = (data, z) => { const M = []; (data.blocks || []).forEach(b => b.paragraphs.forEach(p => p.lines.forEach((l, li) => { const L = l.words.map(w => ({ t: w.text, c: w.confidence, x0: z.x0 + (w.bbox.x0 - z.m) / z.f, x1: z.x0 + (w.bbox.x1 - z.m) / z.f, y0: z.y0 + (w.bbox.y0 - z.m) / z.f, y1: z.y0 + (w.bbox.y1 - z.m) / z.f })).filter(w => /\S/.test(w.t)); if (L.length) { const y0 = Math.min(...L.map(w => w.y0)), y1 = Math.max(...L.map(w => w.y1)); L.forEach(w => { w.ly = (y0 + y1) / 2; w.ln = M.n = (M.n || 0); }); M.n = (M.n || 0) + 1; M.push(...L); } }))); return M; };

/* ── Petites erreurs de lecture ── */
const COURANTS = 'bon bonne bons bonnes très trimestre semestre travail élève résultats participation participe classe sérieux sérieuse attention bavardages il elle faut et est en à la le les des du de un une mais trop plus pas peut mieux faire doit efforts continuez continuer ainsi ensemble satisfaisant satisfaisants attitude'.split(' ');
function reparer(m) {
  let t = m.t.replace(/[|]/g, 'l').replace(/^[_~°*¤•]+|[_~*¤•]+$/g, '').replace(/[‘’´`]/g, "'").replace(/“|”|„/g, '"');
  t = t.replace(/^I'(?=[a-zà-ÿ])/, "l'").replace(/^1l\b/, 'Il').replace(/^[l1]l(?=$|[,.])/, 'Il').replace(/^ll(?=$|[,.])/, 'Il')
    .replace(/^[lI1]!$/, 'Il').replace(/^0(?=[a-z])/, 'O').replace(/([a-zà-ÿ])0(?=[a-zà-ÿ])/g, '$1o').replace(/([a-zà-ÿ])1(?=[a-zà-ÿ])/g, '$1l').replace(/([a-zà-ÿ])I(?=[a-zà-ÿ])/g, '$1l').replace(/^A$/, 'À').replace(/^a$/, 'a').replace(/ﬁ/g, 'fi').replace(/ﬂ/g, 'fl');
  let doute = m.c < 62 || /[0-9][a-zà-ÿ]|[a-zà-ÿ][0-9]|[a-zà-ÿ][A-ZÉÈ]|[#$%=<>{}\\\]\[§£€©®]/.test(t) || /^[^\wà-ÿÀ-Ÿ.,;:!?'"()+-]+$/.test(t);
  if (doute && m.c < 75) { const n = A.norme(t).replace(/[^a-z']/g, ''); if (n.length >= 4) { const p = COURANTS.find(c => A.norme(c) !== n && c.length >= 4 && A.dist(A.norme(c), n, 1) <= 1); if (p) { const fin = /[.,;:!?]+$/.exec(t); t = (/^[A-ZÉ]/.test(t) ? p[0].toUpperCase() + p.slice(1) : p) + (fin ? fin[0] : ''); } } }
  return { t, doute };
}
/* Lettres confondues dans les petites polices : on corrige seulement quand l'autre lecture n'existe pas à cet endroit. */
const B_LU_D = /^D(avard|ien(?!nal)|eaucoup|ilan|rillant|esoin|ulletin|ruyant)/, B_AU_MILIEU = /^D(on|ons|onne|onnes)(?=$|[,.;:!?])/, AUTRES = { ia: 'la', ie: 'le', ies: 'les', trés: 'très', grôce: 'grâce', aprés: 'après', progrés: 'progrès', succés: 'succès', éléve: 'élève' };
const DEBUTS = /^(Pour|En|Je|Tu|Il|Elle|Mes|Ton|Tes|Des|Ne|Vous|C'est|Continue|Continuez|Attention|Investissez|Investis)$/;
function situer(r, avant) {
  const debut = !avant || /[.!?:»"]$/.test(avant), a = r.t; let t = a.replace(B_LU_D, debut ? 'B$1' : 'b$1'); if (!debut) t = t.replace(B_AU_MILIEU, 'b$1');
  if (/^(Tu|t'|en)$/i.test(avant.split(' ').pop()) && /^[àa][5s]$/.test(t)) t = 'as'; const n = t.replace(/[.,;:!?]+$/, ''); if (Object.hasOwn(AUTRES, n)) t = AUTRES[n] + t.slice(n.length);
  if (t === 'à' && /(^|\s)(n'y|y|l'a|il|elle|on|qui)$/i.test(avant)) t = 'a';
  if (t !== a) r = { t, doute: false }; return { ...r, point: !debut && /[a-zà-ÿ]$/.test(avant) && DEBUTS.test(t) };      // point : la phrase d'avant a perdu le sien
}
const joindre = M => { let t = ''; const D = []; M.forEach(m => { const r = situer(reparer(m), t.trim()); if (!r.t) return; if (r.point) t += '.'; else if (/[a-zà-ÿ],\s*$/.test(t) && /^(Tu|Je|Il|Elle|Vous)$/.test(r.t)) t = t.replace(/,\s*$/, '. '); if (t && !/^[,.]/.test(r.t)) t += ' '; if (/-$/.test(t.trim()) && /[a-zà-ÿ]-\s*$/.test(t) && m.debut) t = t.trim(); const a = t.length; t += r.t; if (r.doute) D.push(r.t.replace(/^[^\wà-ÿÀ-Ÿ]+|[^\wà-ÿÀ-Ÿ]+$/g, '') || r.t); void a; }); return { t: t.replace(/\s+([,.])/g, '$1').replace(/([a-zà-ÿ],?) Un (?=[a-zà-ÿ])/g, '$1 un ').replace(/([a-zà-ÿ])\s*'\s*(?=[a-zà-ÿ])/gi, "$1'").replace(/\s+/g, ' ').trim(), doutes: [...new Set(D)] }; };
const PROF = /^(m\.?|mme\.?|mlle|mr\.?|mm\.?|melle|madame|monsieur)$/i;
A.nombre = t => { const s = String(t || '').replace(/\s/g, '').replace(/[oO]/g, '0').replace(/[lI|]/g, '1'); let m = /(\d{1,2})[.,](\d{1,2})/.exec(s); if (m) { const v = +(m[1] + '.' + m[2]); return v <= 20 ? { v } : { v: null }; } m = /^\D*(\d{1,4})\D*$/.exec(s); if (!m) return { v: null }; const k = m[1]; if (+k <= 20) return { v: +k, doute: false }; if (k.length === 3) return { v: +(k.slice(0, 2)) <= 20 ? +(k.slice(0, 2) + '.' + k[2]) : +(k[0] + '.' + k.slice(1)), doute: true }; if (k.length === 4 && +k.slice(0, 2) <= 20) return { v: +(k.slice(0, 2) + '.' + k.slice(2)), doute: true }; if (k.length === 2) return { v: +(k[0] + '.' + k[1]), doute: true }; return { v: null }; };
const T_APP = /appreciat|acquisition|progres|difficult|conseil|observation|commentaire|avis/, T_PROG = /element|programme|travailles|competence|connaissance|contenu|notions/, T_ELE = /eleve|moy|note|resultat/, T_CLA = /classe|groupe|gr\b|min|max|coef|\bcl\b|mini|maxi|inf|sup/, T_DIS = /matiere|discipline|enseignement/;

/* ── Le prénom de l'élève : dans la barre au-dessus du tableau (« NOM Prénom »), sinon dans les appréciations ── */
const HORS_NOM = /^(pole|trimestre|semestre|periode|classe|eleve|bulletin|sera|publie|matieres?|disciplines?|appreciations?|moyennes?|professeurs?|enseignants?|college|lycee|annee|conseil|pronote|litteraire|scientifique|artistique|sportif|releve|note|notes|programme|elements|suivi|acquis)$/;
function nomDans(L, hl) {
  const maj = t => /^[A-ZÀ-Ý][A-ZÀ-Ý'’!-]+$/.test(t) && t.length > 1, pre = t => /^[A-ZÀ-Ý][a-zà-ÿ]+(?:-[A-ZÀ-Ý]?[a-zà-ÿ]+)?$/.test(t), T = [];
  L.forEach(l => { const m = [...l.m].sort((a, b) => a.x0 - b.x0).map(w => ({ ...w, t: w.t.replace(/^[^A-Za-zÀ-ÿ]+|[^A-Za-zÀ-ÿ!]+$/g, '') })).filter(w => w.t), pres = (a, b) => b && b.x0 - a.x1 < hl * 1.6, non = w => HORS_NOM.test(A.norme(w.t)) || PROF.test(w.t);
    m.forEach((w, i) => { if (!pre(w.t) || w.t.length < 3 || non(w) || w.c < 40) return; const a = m[i - 1], b = m[i + 1], c = m[i + 2];
      if (a && maj(a.t) && !non(a) && pres(a, w) && !(m[i - 2] && PROF.test(m[i - 2].t))) T.push({ p: w.t + (b && pre(b.t) && !non(b) && pres(w, b) ? ' ' + b.t : ''), n: 2 }); else if (b && maj(b.t) && !non(b) && pres(w, b) && !(a && (PROF.test(a.t) || pre(a.t) && pres(a, w))) && !(c && pre(c.t) && pres(b, c))) T.push({ p: w.t, n: 1 }); }); });
  return T;
}
async function chercherEleve(I, r) {
  const y = r.debut == null ? 0 : Math.min(I.H, Math.round(r.debut)), textes = r.lignes.map(l => l.texte); let T = [];
  if (y > I.hl * 1.5) { const f = Math.max(1, Math.min(4, 36 / I.hl)), z = extrait({ encre: I.libre, W: I.W }, 0, I.W, 0, y, f), [d] = await lireLot([{ c: z.c, psm: 11 }]); T = nomDans(lignesDe(motsDe(d, z)), I.hl); }
  T.forEach(o => { o.p1 = o.p.split(' ')[0]; if (textes.some(t => new RegExp('(^|[^\\wà-ÿ])' + o.p1 + '(?![\\wà-ÿ])').test(t))) o.n += 5; if (A.estPrenom(o.p1)) o.n += 3; }); T.sort((a, b) => b.n - a.n);
  const p = T[0] ? T[0].p : A.prenomDesTextes(textes); if (!p) return '';
  r.lignes.forEach(l => { l.texte = l.texte.split(p + ' à ').map((x, i, T) => i < T.length - 1 ? x + p + (/^(de|du|des|su|un|une|fait|été|bien|encore|toujours|[a-zà-ÿ]+é)(?![\wà-ÿ])/.test(T[i + 1]) ? ' a ' : ' à ') : x).join(''); });
  /* le prénom mal lu dans une appréciation (« Ellas ») */
  const n = A.norme(p); if (n.length > 3) r.lignes.forEach(l => { l.texte = l.texte.replace(/[A-ZÀ-Ý][a-zà-ÿ]+/g, m => { if (Math.abs(m.length - p.length) > 1 || A.norme(m) === n || A.estPrenom(m) || A.dist(A.norme(m), n, 1) > 1 || COURANTS.includes(A.norme(m))) return m; l.doutes = l.doutes.filter(d => d !== m); return p; }); l.doutes = l.doutes.filter(d => d !== p); });
  return p;
}

/* ═══ Lire une capture ═══ → { lignes: [{ nom, d, moyenne, autres, texte, doutes, zone }], image, texteBrut } */
A.lireImage = async function (source, avance) {
  const dire = (p, t) => avance && avance(p, t); dire(.02, 'Je cherche le tableau');
  const I = analyserImage(source), r = await lireTableau(I, dire); r.eleve = await chercherEleve(I, r).catch(() => ''); return r;
};
async function lireTableau(I, dire) {
  I.past = A.chercherPastilles(I); const a = await parColonnes(I, I.photo ? (p, t) => dire(p * .7, t) : dire); if (!I.photo) return a;
  /* Une photo prise de biais n'a pas de colonnes droites : on lit aussi rangée par rangée, et on garde le plus complet. */
  const b = await parRangees(I, p => dire(.7 + .3 * p, 'Je vérifie la photo')), points = r => r.lignes.filter(l => l.d && l.texte).length * 2 + r.lignes.filter(l => l.moyenne != null).length + r.lignes.filter(l => l.couleur).length; return b && points(b) > points(a) + 1 ? b : a;
}
async function parRangees(I, dire) {
  const z = extrait({ encre: I.libre, W: I.W }, 0, I.W, 0, I.H, Math.max(1, Math.min(3, 38 / I.hl))), [t] = await lireLot([{ c: z.c, psm: 11 }], dire), S = lignesDe(motsDe(t, z)).map(l => ({ y: l.y, x: (l.m[0].x0 + l.m[l.m.length - 1].x1) / 2, a: l.m[0].x0, b: l.m[l.m.length - 1].x1, m: l.m, t: l.t.replace(/^\W+/, '').replace(/^[\dA-Za-z] (?=\S{3})/, '') }));
  const D = []; S.forEach(s => { if (s.a < I.W * .35 && s.b < I.W * .6) { const d = A.trouverDiscipline(s.t); if (d) D.push({ ...s, d, s }); } }); if (D.length < 2) return null;
  /* une rangée de notes sans discipline reconnue : on la garde, à vérifier */
  const G = []; S.filter(s => s.y > D[0].y && s.m.every(m => /^[\d.,]+$/.test(m.t))).sort((a, b) => a.y - b.y).forEach(s => { const g = G[G.length - 1]; if (g && s.y - g.y < I.hl) g.n++; else G.push({ y: s.y, n: 1 }); });
  G.filter(g => g.n > 1 && !D.some(d => g.y - d.y > -I.hl * .8 && g.y - d.y < I.hl * 2)).forEach(g => { const s = S.find(s => s.a < I.W * .3 && s.y < g.y && g.y - s.y < I.hl * 1.6 && /[A-Za-z]{2}/.test(s.t)); D.push({ y: g.y - I.hl * .6, a: s ? s.a : 0, d: null, s, t: s ? s.t : '' }); }); D.sort((a, b) => a.y - b.y);
  const T_N = /coef|moy|eleve|classe|groupe|min|max/, tete = S.filter(s => s.y < D[0].y - I.hl * .5).flatMap(s => s.m).filter(m => T_N.test(A.norme(m.t))).sort((a, b) => a.x0 - b.x0), quel = Math.max(0, tete.findIndex(m => /eleve|moy/.test(A.norme(m.t)))), out = [];
  D.forEach((o, i) => {
    const pas = (D[Math.min(D.length - 1, i + 1)].y - D[Math.max(0, i - 1)].y) / (i && i < D.length - 1 ? 2 : 1), y0 = o.y - I.hl * .9, y1 = i + 1 < D.length ? D[i + 1].y - I.hl * .9 : o.y + pas * .9, L = S.filter(s => s !== o.s && s.y >= y0 && s.y < y1), N = [], X = [];
    L.sort((a, b) => a.x - b.x).forEach(s => { if (s.m.every(m => /^[\d.,]+$/.test(m.t))) s.m.forEach(m => N.push({ v: A.nombre(m.t), x: (m.x0 + m.x1) / 2 })); else if (s.a > o.a + I.hl * 4 && !PROF.test(s.m[0].t)) X.push(s); });
    X.sort((a, b) => a.y - b.y); const M = X.flatMap(s => { let k = 0; while (k < s.m.length - 1 && /^[\d.,|]+$/.test(s.m[k].t)) k++; return s.m.slice(k); }), J = joindre(M), n = N.length === tete.length ? N[quel] : tete.length ? N.slice().sort((a, b) => Math.abs(a.x - tete[quel].x0) - Math.abs(b.x - tete[quel].x0))[0] : N[0];
    out.push({ nom: o.d ? o.d.nom : o.t, d: o.d, nomDoute: !o.d, moyenne: n ? n.v.v : null, moyDoute: !n || !!n.v.doute || n.v.v == null, autres: [], texte: J.t, doutes: J.doutes, zone: { x0: 0, x1: I.W, y0, y1 } });
  }); A.poserPastilles(I.past, out, null); return { lignes: out.filter(l => l.texte || l.moyenne != null || l.couleur), image: I.c, tableau: true, debut: D[0].y - I.hl };
}
async function parColonnes(I, dire) {
  await new Promise(r => setTimeout(r)); dire(.06, 'Je prépare le lecteur');
  await A.preparer(); dire(.2, 'Je lis le bulletin');
  const f = Math.max(1, Math.min(4.5, 38 / I.hl)), y0 = Math.max(0, I.haut - 2), y1 = Math.min(I.H, I.bas + 2);
  let Z = I.cols.map(([a, b]) => extrait(I, a, b, y0, y1, f)); const L1 = Z.length > 1 ? await lireLot(Z.map(z => ({ c: z.c, psm: 6 })), p => dire(.2 + .6 * p)) : []; const C = L1.map((d, i) => ({ i, x: I.cols[i], M: motsDe(d, Z[i]) })).filter(c => c.M.length);
  C.forEach(c => { c.num = c.M.filter(m => /^[\dA-Za-z.]{0,1}\d*[.,]?\d+[.,]?$/.test(m.t) || /^(abs|disp|n\.?n|dnf|n\.?e|non)\.?$/i.test(m.t)).length / c.M.length; });
  /* rangées */
  let bornes = I.lignes; const nomsDe = c => lignesDe(c.M).map(l => ({ y: l.y, d: A.trouverDiscipline(l.t) })).filter(l => l.d);
  C.forEach(c => { c.disc = nomsDe(c); c.nd = new Set(c.disc.map(d => d.d.nom)).size; }); const cd = [...C].sort((a, b) => b.nd - a.nd || a.i - b.i)[0];
  if (!cd || cd.nd < 2 || C.length < 2 && !I.past.length) return entier(I, f, dire);
  if (!bornes.length || bornes.length < cd.nd * .7) bornes = sansTraits(C, cd, I);
  const R = []; for (let i = 0; i + 1 < bornes.length; i++) R.push({ a: bornes[i], b: bornes[i + 1], cel: C.map(c => c.M.filter(m => m.ly >= bornes[i] && m.ly < bornes[i + 1])) });
  /* rôle des colonnes, d'après l'en-tête puis le contenu */
  const k = C.indexOf(cd), prem = R.findIndex(r => A.trouverDiscipline(r.cel[k].map(m => m.t).join(' ')));      // l'en-tête est au-dessus de la première discipline (« Pas d'enseignement… » n'en est pas un)
  const tete = R.findIndex((r, i) => (prem < 0 || i < prem) && r.cel.some(ce => ce.length < 8 && ce.some(m => T_DIS.test(A.norme(m.t)))) || (prem < 0 || i < prem) && r.cel.filter((ce, j) => j !== k && ce.some(m => /apprec|acquis|classe|eleve/.test(A.norme(m.t)))).length > 1 && !A.trouverDiscipline(r.cel[k].map(m => m.t).join(' '))), titre = j => A.norme(tete >= 0 ? R[tete].cel[j].map(m => m.t).join(' ') : '');
  const corps = R.filter((r, i) => tete >= 0 ? i > tete : i >= prem || r.cel[k].some(m => PROF.test(m.t)));      // sans en-tête : la barre de menus au-dessus du tableau n'est pas une discipline
  C.forEach((c, j) => { c.titre = titre(j); c.long = corps.reduce((n, r) => n + r.cel[j].length, 0) / Math.max(1, corps.length); c.faits = j === k ? 0 : corps.reduce((n, r) => { const t = r.cel[j].map(m => m.t).join(' '); return n + (t.length > 6 ? A.analyser(t).faits.length : 0); }, 0); });
  const texte = C.map((c, j) => j).filter(j => j !== k && C[j].num < .5 && C[j].long > .8).sort((a, b) => note(b) - note(a)); function note(j) { const c = C[j]; return (T_APP.test(c.titre) && !/^\W*element/.test(c.titre) ? 60 : 0) - (T_PROG.test(c.titre) && !T_APP.test(c.titre) ? 60 : 0) + c.faits * 2 + c.long * .3; }
  const ka = texte[0]; if (ka == null && !I.past.length) return entier(I, f, dire);
  const nums = C.map((c, j) => j).filter(j => j !== k && j !== ka && (C[j].num >= .4 || T_ELE.test(C[j].titre) || T_CLA.test(C[j].titre)) && C[j].long < 3.5 && !/coef|min|max/.test(C[j].titre));
  /* les moyennes, relues une par une avec les chiffres seulement */
  const cases = []; corps.forEach((r, ri) => nums.forEach(j => { if (!r.cel[j].length && !encreDans(I, C[j].x, r)) return; cases.push({ ri, j, z: extrait(I, C[j].x[0], C[j].x[1], Math.max(0, Math.round(r.a) + 1), Math.min(I.H, Math.round(r.b) - 1), f, 20) }); }));
  const L2 = cases.length ? await lireLot(cases.map(c => ({ c: c.z.c, psm: 7, blanc: '0123456789,.AbsDipNnotéEe' })), p => dire(.8 + .19 * p)) : [];
  const val = corps.map(() => ({})); cases.forEach((c, i) => { const a = A.nombre(L2[i].text), b = A.nombre(corps[c.ri].cel[c.j].map(m => m.t).join('')), lu = a.v != null ? a : b; val[c.ri][c.j] = { v: lu.v, doute: lu.v != null && (lu.doute || (a.v != null && b.v != null && a.v !== b.v) || L2[i].confidence < 55) }; });
  let ordre = nums.filter(j => corps.filter((r, ri) => val[ri][j] && val[ri][j].v != null).length >= Math.max(1, corps.length * .25)); const el = ordre.find(j => /eleve/.test(C[j].titre)) ?? ordre.find(j => T_ELE.test(C[j].titre) && !T_CLA.test(C[j].titre)) ?? ordre.find(j => !T_CLA.test(C[j].titre)) ?? -1; ordre = [el, ...ordre.filter(j => j !== el)].filter(j => j != null);      // seulement la moyenne de la classe : l'élève n'en a pas
  const out = [];
  corps.forEach((r, ri) => {
    const LD = lignesDe(r.cel[k]), noms = []; for (const l of LD) { if (noms.length && PROF.test(l.m[0].t) || PROF.test(l.m[0].t)) break; if (noms.length && !/[-&]$/.test(noms[noms.length - 1]) && A.trouverDiscipline(noms.join(' ')) && !A.trouverDiscipline(l.t)) break; noms.push(l.t); }
    const brut = noms.join(' ').replace(/- /g, '-').replace(/[|_]/g, '').trim(), d = A.trouverDiscipline(brut), M = r.cel[ka] || []; marquer(M); const J = joindre(M), moy = val[ri][ordre[0]] || {};
    if (!brut && !J.t) return; const zone = { x0: 0, x1: I.W, y0: r.a, y1: r.b };
    if (!d && !noms.length && out.length && J.t && moy.v == null) { const p = out[out.length - 1]; p.texte = (p.texte + ' ' + J.t).trim(); p.doutes.push(...J.doutes); p.zone.y1 = r.b; return; }
    if (!d && !J.t && moy.v == null) return; if (/moyenne|total|ensemble des/.test(A.norme(brut)) && !d) return;
    out.push({ nom: d ? d.nom : brut, d, nomDoute: !d, moyenne: moy.v == null ? null : moy.v, moyDoute: !!moy.doute, autres: ordre.slice(1).map(j => val[ri][j] ? val[ri][j].v : null), texte: J.t, doutes: J.doutes, zone });
  });
  A.poserPastilles(I.past, out, I.cols.map(([a, b]) => { const c = C.find(c => c.x[0] === a); return [a, b, c ? c.titre : '']; }));
  dire(1, ''); return { lignes: out.filter(l => l.texte || l.moyenne != null || l.couleur), image: I.c, tableau: true, debut: R[Math.max(0, tete >= 0 ? tete : prem)].a };
};
const encreDans = (I, x, r) => { let n = 0; for (let y = Math.round(r.a) + 2; y < r.b - 2; y++) for (let X = x[0] + 2; X < x[1] - 2; X++) if (I.encre[y * I.W + X] > 150 && ++n > 12) return true; return false; };
const marquer = M => { let y = null; M.forEach(m => { m.debut = y !== null && m.ln !== y; y = m.ln; }); };
function lignesDe(M) { const L = []; M.forEach(m => { const l = L.find(x => x.ln === m.ln); if (l) l.m.push(m); else L.push({ ln: m.ln, y: m.ly, m: [m] }); }); L.forEach(l => { l.t = l.m.map(m => m.t).join(' '); }); return L.sort((a, b) => a.y - b.y); }
/* Pas de traits : une rangée par discipline, coupée au plus grand blanc entre deux */
function sansTraits(C, cd, I) {
  const D = []; cd.disc.sort((a, b) => a.y - b.y).forEach(x => { const p = D[D.length - 1]; if (!p || p.d !== x.d || x.y - p.y > I.hl * 6) D.push(x); }); const T = C.flatMap(c => lignesDe(c.M).map(l => ({ a: Math.min(...l.m.map(m => m.y0)), b: Math.max(...l.m.map(m => m.y1)) })));
  const B = [Math.max(I.haut, D[0].y - I.hl * 1.6)]; const prem = T.filter(t => t.b < D[0].y - I.hl * .4); if (prem.length) B.unshift(I.haut);
  for (let i = 0; i + 1 < D.length; i++) { const y0 = D[i].y, y1 = D[i + 1].y; let m = null, s = -1, deb = null; for (let y = y0; y <= y1 + 1; y++) { const libre = y <= y1 && !T.some(t => y > t.a - 1 && y < t.b + 1); if (libre && deb == null) deb = y; if (!libre && deb != null) { const l = y - deb, c = (y + deb) / 2, n = l - Math.abs(c - (y0 + (y1 - y0) * .6)) * .05; if (n > s) { s = n; m = c; } deb = null; } } B.push(m == null ? (y0 + y1) / 2 : m); }
  B.push(I.bas + 2); return B;
}
/* Pas de tableau reconnu : on lit toute la page, puis on range le texte. */
async function entier(I, f, dire) { const z = extrait(I, 0, I.W, 0, I.H, Math.min(f, 3)); const [d] = await lireLot([{ c: z.c, psm: 4 }], p => dire(.3 + .65 * p)); const M = motsDe(d, z), t = lignesDe(M).map(l => joindre(l.m).t).join('\n'), D = [...new Set(M.map(reparer).filter(r => r.doute).map(r => r.t))]; dire(1, ''); const L = A.lireTexte(t); L.forEach(l => { l.doutes = D.filter(x => x.length > 1 && l.texte.includes(x)); }); return { lignes: L, image: I.c, tableau: false, texteBrut: t }; }

/* ═══ Lire du texte collé (Pronote, École Directe, mail, tableur…) ═══ */
A.lireTexte = function (t) {
  t = String(t || '').replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' ');
  const L = []; let c = null; const nouveau = (d, nom) => { c = { nom: d ? d.nom : nom, d, nomDoute: !d, moyenne: null, autres: [], texte: '', doutes: [] }; L.push(c); return c; };
  const prof = s => /^(m\.|mme|mlle|mr\.?|monsieur|madame)\s+[A-ZÉÈ' -]{2,}[A-Za-zÀ-ÿ' .-]*$/i.test(s.trim()) && s.trim().split(/\s+/).length <= 5 && !/[.!?]\s*$/.test(s.replace(/^m\./i, '')) || /^[A-ZÉÈ][A-ZÉÈ' -]+ [A-ZÉÈ]\.?$/.test(s.trim());
  const nombres = s => [...s.matchAll(/(?:^|[\s\t:(])(\d{1,2}(?:[.,]\d{1,2})?)(?=$|[\s\t);/])/g)].map(m => +m[1].replace(',', '.')).filter(v => v <= 20);
  const ajoute = s => { s = s.trim(); if (!s) return; if (/^[\d\s.,/;:-]+$/.test(s)) { const n = nombres(s); if (c && c.moyenne == null && n.length) { c.moyenne = n[0]; c.autres = n.slice(1); } else if (c) c.autres.push(...n); return; } if (prof(s) || /^(abs|disp|n\.?not|non not)/i.test(s) && s.length < 9) return; if (c) c.texte = (c.texte + ' ' + s).trim(); };
  t.split('\n').forEach(l => {
    if (!l.trim()) return; const n = A.norme(l); if (/^\W*(matieres?|disciplines?)\b.*(appreciation|moyenne|eleve|classe)/.test(n) || /^\W*(appreciations?|moyennes?|eleve|classe|matieres?|disciplines?)\W*$/.test(n)) return;
    if (/\t/.test(l)) { const K = l.split('\t').map(s => s.trim()), i = K.findIndex(s => s && A.disciplineAuDebut(s)); if (i >= 0) { nouveau(A.disciplineAuDebut(K[i]).d); K.slice(i + 1).forEach(ajoute); return; } K.forEach(ajoute); return; }
    const a = A.disciplineAuDebut(l), reste = a ? l.slice(a.long) : ''; const maj = a && l.slice(0, a.long).replace(/[^A-Za-zÀ-ÿ]/g, ''), titre = a && (/^\s*($|[:;|\t–—-]|\(|\d|lv|\/)/i.test(reste) || maj.length > 2 && maj === maj.toUpperCase() || prof(reste) || /^\s*(m\.|mme|mlle)\s/i.test(reste));
    if (titre && !(c && c.d === a.d && !c.texte && c.moyenne == null)) {
      nouveau(a.d); let r = reste.replace(/^\s*(lv\s?\w|[:;|–—-])+\s*/i, ''); r = r.replace(/^\s*\(?(m\.|mme|mlle|mr)\s+(?:de |le |la )?[A-ZÉÈ][A-ZÉÈa-zà-ÿ'-]*(?:\s[A-ZÉÈ][A-ZÉÈ'-]+)*\)?\s*[:;|–-]?\s*/, ''); const m = /^\s*((?:\(?\d{1,2}(?:[.,]\d{1,2})?(?:\s*\/\s*20)?\)?[\s;|:–-]*)+)/.exec(r); if (m) { ajoute(m[1].replace(/\/\s*20/g, '').replace(/[()|;:–-]/g, ' ')); r = r.slice(m[0].length); } ajoute(r);
    } else if (!c && !a && l.trim().length > 25 && A.analyser(l).faits.length) { nouveau(null, ''); ajoute(l); c = null; } else ajoute(l);
  });
  return L.filter(x => x.texte || x.moyenne != null);
};
/* Un tableau copié depuis une page web garde ses cases : on les remet en colonnes. */
A.htmlEnTexte = h => { const d = new DOMParser().parseFromString(h, 'text/html'), T = [...d.querySelectorAll('tr')]; if (T.length < 2) return ''; return T.map(r => [...r.querySelectorAll('td,th')].filter(c => !c.querySelector('td,th')).map(c => { c.querySelectorAll('br,div,p').forEach(b => b.before(' ')); return c.textContent.replace(/\s+/g, ' ').trim(); }).join('\t')).join('\n'); };

/* ═══ Plusieurs captures à la suite : une discipline lue deux fois ne compte qu'une fois ═══ */
A.fusionner = function (avant, neuf) {
  const R = [...avant]; neuf.forEach(l => { const i = l.d ? R.findIndex(x => x.d === l.d) : -1; if (i < 0) { R.push(l); return; } const x = R[i], a = A.norme(x.texte), b = A.norme(l.texte), meme = !a || !b || a.includes(b.slice(0, 18)) || b.includes(a.slice(0, 18)) || A.dist(a.slice(0, 40), b.slice(0, 40), 40) < 14; if (meme) { if (b.length > a.length) R[i] = { ...l, moyenne: l.moyenne ?? x.moyenne, couleur: l.couleur || x.couleur, coulDoute: l.couleur ? l.coulDoute : x.coulDoute }; else { if (x.moyenne == null) x.moyenne = l.moyenne; if (!x.couleur && l.couleur) { x.couleur = l.couleur; x.coulDoute = l.coulDoute; } } } else R.push(l); }); return R;
};
A.oublierLecteur = async () => { if (moteur) { const w = await moteur.catch(() => []); moteur = null; await Promise.all(w.map(x => x.terminate())); } };
})();
