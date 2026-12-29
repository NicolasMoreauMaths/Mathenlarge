/* scene.js — le décor qui réagit à la feuille.
   Les images viennent des kits 3D de Kenney (licences.txt) ; elles sont posées dans un petit monde en perspective isométrique.
   Une vue est une liste d'objets { id, s (image), x, y, z, k (taille), a (opacité), txt } calculée à partir des cellules. */
import { SPRITES, DECORS, PXS, PXD } from './planche.js';

const ICI = new URL('.', import.meta.url).href;
const R2 = Math.SQRT1_2, SY = Math.sin(33 * Math.PI / 180) * R2, CY = Math.cos(33 * Math.PI / 180);
const px = (x, z) => (x - z) * R2, py = (x, y, z) => (x + z) * SY - y * CY;
const image = src => { const i = new Image(); i.decoding = 'async'; i.src = src; return i; };
let planche = null; const decors = {};
const chargee = i => i.complete && i.naturalWidth > 0;
const attendre = i => chargee(i) ? Promise.resolve() : new Promise(r => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); });
export const FONDS = { concert: ['#3d3470', '#7d5fc0'], arcade: ['#43307e', '#9a63d8'], boutique: ['#bfe3e6', '#8fcad0'], skate: ['#ffd9a8', '#ffb37a'], salle: ['#4a3b6e', '#8a6cb0'], chambre: ['#cfe0ff', '#a9c3f2'], circuit: ['#c4ecf5', '#8ed3e6'], arene: ['#ffe2b5', '#f9b97e'], snack: ['#fff0c2', '#ffd27d'], parc: ['#cdeffa', '#97d8ee'], atelier: ['#cdd3ef', '#a3abd9'], quartier: ['#cbeefb', '#97d3ec'], neige: ['#e3f1fb', '#b5d3ea'], vide: ['#dce8f6', '#b9cee8'] };
const BLEU = '#2f6fe0', COULEURS = ['#2f6fe0', '#f07f1a', '#1f9d5f', '#8457dd', '#e04f86', '#c69400', '#5d6b85'];
const POLICE = "'Baloo 2','Nunito',sans-serif";

export function creerScene(boite) {
  const cv = document.createElement('canvas'), x = cv.getContext('2d'), ecran = document.createElement('div');
  ecran.className = 'led'; ecran.setAttribute('aria-live', 'off'); cv.setAttribute('aria-hidden', 'true'); boite.append(cv, ecran);
  let W = 0, H = 0, dpr = 1, spec = null, objets = new Map(), graphe = null, anime = 0, t0 = 0, vivante = true, levee = null;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (!planche) planche = image(ICI + 'images/sprites.webp');
  const taille = () => { const r = boite.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); peindre(); };
  const ro = new ResizeObserver(taille); ro.observe(boite);

  function sprite(n, cx, cy, u, k = 1, a = 1, miroir) {
    const s = SPRITES[n]; if (!s || !chargee(planche)) return; const f = u / PXS * k; x.globalAlpha = a;
    x.drawImage(planche, s[0], s[1], s[2], s[3], cx - s[4] * f, cy - s[5] * f, s[2] * f, s[3] * f); x.globalAlpha = 1;
  }
  function etiquette(txt, cx, cy, u, o) {
    const h = Math.max(11, Math.min(17, u * .26)) * (o.g || 1); x.font = `700 ${h}px ${POLICE}`; const l = x.measureText(txt).width + h * .9, H2 = h * 1.45;
    x.globalAlpha = o.a ?? 1; x.fillStyle = o.ton === 'ok' ? '#12753e' : o.ton === 'non' ? '#b92c2c' : o.ton === 'nuit' ? '#1f2a44' : '#fff';
    x.beginPath(); x.roundRect(cx - l / 2, cy - H2 / 2, l, H2, H2 * .32); x.shadowColor = 'rgba(20,30,60,.28)'; x.shadowBlur = 5 * dpr; x.shadowOffsetY = 1.5 * dpr; x.fill(); x.shadowColor = 'transparent';
    x.fillStyle = o.ton ? '#fff' : '#1f2a44'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, cx, cy + h * .07); x.globalAlpha = 1;
  }
  function peindre() {
    if (!spec || !W) return; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    if (graphe) { dessinerGraphe(); return; }
    const d = spec.decor || 'vide', im = decors[d], m = DECORS[d]; if (!m) return;
    const c = spec.cadre || {}, base = Math.max(m[3] / PXD, c.haut || 0); let voulu = base; for (const o of objets.values()) if (!o.sort) voulu = Math.max(voulu, -py(o.x1 ?? o.x, o.y1 ?? o.y, o.z1 ?? o.z) + (o.txt !== undefined ? .32 : .85 * (o.k1 ?? o.k ?? 1))); /* les grandes piles restent dans l'image */
    levee = calme || levee === null ? voulu : levee + (voulu - levee) * .14; if (Math.abs(levee - voulu) < .01) levee = voulu; const dessus = levee, haut = dessus + (m[1] - m[3]) / PXD + .2, u = Math.min(W / 9.3, H / haut) * (c.zoom || 1);
    const ox = W / 2 + (c.dx || 0) * u, oy = (H - haut * u) / 2 + (dessus + .1 + (c.dy || 0)) * u;
    if (im && chargee(im)) x.drawImage(im, ox - m[2] / PXD * u, oy - m[3] / PXD * u, m[0] / PXD * u, m[1] / PXD * u);
    const L = [...objets.values()].sort((a, b) => (a.plan || 0) - (b.plan || 0) || Math.round((a.x + a.z - b.x - b.z) * 40) || a.y - b.y || a.n - b.n);
    for (const o of L) if (o.s) { if (o.rond) { x.fillStyle = 'rgba(255,214,64,.85)'; x.beginPath(); x.ellipse(ox + px(o.x, o.z) * u, oy + py(o.x, 0, o.z) * u, u * .55, u * .3, 0, 0, 7); x.fill(); } sprite(o.s, ox + px(o.x, o.z) * u, oy + py(o.x, o.y, o.z) * u, u, o.k, o.a); }
    for (const o of L) if (o.trait) { x.globalAlpha = o.a; x.fillStyle = o.coul; x.strokeStyle = o.bord || 'rgba(31,42,68,.55)'; x.lineWidth = Math.max(1, u * .025); x.beginPath(); o.trait.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](ox + px(p[0], p[2]) * u, oy + py(...p) * u)); x.closePath(); x.fill(); x.stroke(); x.globalAlpha = 1; }
    for (const o of L) if (o.txt !== undefined && o.txt !== '') etiquette(String(o.txt), ox + px(o.x, o.z) * u, oy + py(o.x, o.y, o.z) * u, u, o);
  }

  /* ── Graphiques ── */
  function dessinerGraphe() {
    const G = graphe, p = G.p, M = 10, tel = W < 480; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(M, M, W - 2 * M, H - 2 * M, 16); x.fill();
    const X0 = M, Y0 = M, w = W - 2 * M, h = H - 2 * M; x.textBaseline = 'middle'; x.fillStyle = '#1f2a44'; x.textAlign = 'left'; const ft = tel ? 13 : 16; x.font = `700 ${ft}px ${POLICE}`;
    let haut = Y0 + 10; if (G.titre) { x.fillText(G.titre, X0 + 16, Y0 + 18); haut += 18; }
    if (G.vide) { x.textAlign = 'center'; x.fillStyle = '#56627d'; x.font = `600 ${ft}px 'Nunito',sans-serif`; x.fillText(G.vide, W / 2, H / 2 + 6); return; }
    const fin = "600 " + (tel ? 11 : 13) + "px 'Nunito',sans-serif", img = !!G.images;
    if (G.type === 'circulaire') {
      const V = G.vals.map((v, i) => Math.max(0, inter(G.avant && G.avant[i], v, p))), S = V.reduce((a, b) => a + b, 0) || 1, r = Math.min(h - (haut - Y0) - 16, w * .46) / 2, cx = X0 + 16 + r, cy = haut + (h - (haut - Y0)) / 2 - 4; let a = -Math.PI / 2;
      V.forEach((v, i) => { const b = a + v / S * 2 * Math.PI; x.fillStyle = COULEURS[i % 7]; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, r, a, b); x.closePath(); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 2; x.stroke(); a = b; });
      const lx = cx + r + (tel ? 14 : 30), n = V.length, lh = Math.min(28, (h - (haut - Y0) - 10) / n); V.forEach((v, i) => { const y = cy + (i - (n - 1) / 2) * lh; x.fillStyle = COULEURS[i % 7]; x.beginPath(); x.roundRect(lx, y - 6, 13, 13, 4); x.fill(); x.fillStyle = '#1f2a44'; x.textAlign = 'left'; x.font = fin; x.fillText(`${G.noms[i]} : ${G.ecrit ? G.ecrit(G.vals[i]) : Math.round(v / S * 100) + ' %'}`, lx + 20, y + 1); }); return;
    }
    const series = G.series || [G.vals], tous = series.flat().filter(v => typeof v === 'number'), max0 = Math.max(G.max || 0, ...tous, G.seuil || 0, 1e-9), min0 = Math.min(0, ...tous), pas = joli((max0 - min0) / (h < 190 ? 3 : 5)), max = Math.ceil(max0 / pas - 1e-9) * pas, min = Math.floor(min0 / pas + 1e-9) * pas;
    x.font = fin; let gl = 0; for (let v = min; v <= max + pas / 2; v += pas) gl = Math.max(gl, x.measureText(fr(v)).width);
    const L = X0 + 14 + gl, R = X0 + w - (G.type === 'courbe' && series.length > 1 ? 14 : 14), B = Y0 + h - (img ? (tel ? 40 : 52) : 26) - (G.axeX ? 14 : 0), T = haut + (series.length > 1 ? G.type === 'barres' ? 42 : 26 : 14), Y = v => B - (v - min) / (max - min) * (B - T);
    x.strokeStyle = '#e3e9f1'; x.lineWidth = 1; x.fillStyle = '#56627d'; x.textAlign = 'right'; for (let v = min; v <= max + pas / 2; v += pas) { const y = Math.round(Y(v)) + .5; x.beginPath(); x.moveTo(L, y); x.lineTo(R, y); x.stroke(); x.fillText(fr(v), L - 6, y); }
    const n = Math.max(...series.map(s => s.length)), cw = (R - L) / n, xs = G.xs, x0 = xs && Math.min(0, ...xs), x1 = xs && Math.max(...xs), X_ = i => xs ? L + 12 + (R - L - 24) * (xs[i] - x0) / (x1 - x0 || 1) : L + cw * (i + .5);
    if (series.length > 1 && G.legende) { let lx = L; x.textAlign = 'left'; G.legende.forEach((t, i) => { x.fillStyle = COULEURS[i]; x.beginPath(); x.roundRect(lx, haut + 5, 12, 12, 4); x.fill(); x.fillStyle = '#1f2a44'; x.fillText(t, lx + 17, haut + 12); lx += 17 + x.measureText(t).width + 18; }); }
    const saut = Math.max(1, Math.ceil(Math.max(tel ? 24 : 30, ...(G.noms || []).filter(t => /^[\d,\s−-]+$/.test(t)).map(t => x.measureText(t).width + 7)) / cw));
    x.textAlign = 'center'; for (let i = 0; i < n; i++) { const c = X_(i); if (img && G.images[i]) { const s = SPRITES[G.images[i]], k = Math.min((tel ? 24 : 34) / s[3], cw * .8 / s[2]) * PXS; sprite(G.images[i], c + (s[4] - s[2] / 2) * k / PXS, B + 5 + s[5] * k / PXS, k); x.fillStyle = '#56627d'; x.font = fin; if (!tel || cw > 46) coupe(G.noms[i], c, Y0 + h - 11, cw); } else if (G.noms && (xs ? !xs.some((v, j) => j > i && Math.abs(X_(j) - c) < 17) : i % saut === 0)) { x.fillStyle = '#56627d'; coupe(String(G.noms[i] ?? ''), c, B + 13, xs ? 60 : cw * saut); } }
    if (G.axeX) { x.fillStyle = '#56627d'; x.textAlign = 'right'; x.fillText(G.axeX, R, Y0 + h - 10); }
    if (G.type === 'barres') {
      const ns = series.length, e = Math.min(54, cw * .7 / ns); series.forEach((S, k) => S.forEach((v, i) => {
        if (typeof v !== 'number') return; const a = ns === 1 ? inter(G.avant && G.avant[i], v, p) : v, y = Y(Math.max(0, a)), b = Y(Math.min(0, a)), cx = L + cw * (i + .5) + (k - (ns - 1) / 2) * (e + 2); x.fillStyle = ns > 1 ? COULEURS[k] : G.fort && G.fort.includes(i) ? '#f07f1a' : BLEU; x.beginPath(); x.roundRect(cx - e / 2, y, e, Math.max(1, b - y), [Math.min(6, e / 4), Math.min(6, e / 4), 0, 0]); x.fill();
        if (e > (ns > 1 ? 21 : 16) && G.valeurs !== false) { x.fillStyle = '#1f2a44'; x.textAlign = 'center'; x.font = `700 ${tel || ns > 1 ? 12 : 14}px ${POLICE}`; x.fillText(G.ecrit ? G.ecrit(v) : fr(v), cx, y - 9); x.font = fin; }
      }));
    } else series.forEach((s, k) => {
      x.strokeStyle = x.fillStyle = COULEURS[k]; x.lineWidth = 2.5; x.lineJoin = 'round'; x.beginPath(); let d = false; (xs ? s.map((v, i) => [v, i]).sort((a, b) => xs[a[1]] - xs[b[1]]) : s.map((v, i) => [v, i])).forEach(([v, i]) => { if (typeof v !== 'number') { d = false; return; } const X = X_(i), y = Y(v); x[d ? 'lineTo' : 'moveTo'](X, y); d = true; }); if (G.type === 'courbe') x.stroke();
      if (n <= 40) s.forEach((v, i) => { if (typeof v === 'number') { x.beginPath(); x.arc(X_(i), Y(v), G.type === 'points' || n < 16 ? 4.5 : 2.5, 0, 7); x.fill(); } });
    });
    if (G.seuil !== undefined) { x.strokeStyle = '#c93030'; x.setLineDash([6, 5]); x.lineWidth = 2; x.beginPath(); x.moveTo(L, Y(G.seuil)); x.lineTo(R, Y(G.seuil)); x.stroke(); x.setLineDash([]); if (G.seuilNom) { x.textAlign = 'right'; const l = x.measureText(G.seuilNom).width; x.fillStyle = 'rgba(255,255,255,.92)'; x.beginPath(); x.roundRect(R - l - 6, Y(G.seuil) - 21, l + 10, 18, 5); x.fill(); x.fillStyle = '#b92c2c'; x.fillText(G.seuilNom, R - 1, Y(G.seuil) - 11); } }
  }
  const coupe = (t, cx, y, l) => { let s = String(t); while (s.length > 2 && x.measureText(s).width > l - 2) s = s.slice(0, -2) + '…'; x.fillText(s, cx, y); };
  const fr = v => String(Math.round(v * 1000) / 1000).replace('.', ',').replace('-', '−').replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
  const inter = (a, b, p) => typeof a === 'number' ? a + (b - a) * p : b * p;
  const joli = v => { const e = 10 ** Math.floor(Math.log10(v)), m = v / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e; };

  /* ── Mise à jour ── */
  const doux = t => 1 - (1 - t) ** 3, rebond = t => t < .72 ? (t / .72) ** 2 : 1 - .09 * Math.sin((t - .72) / .28 * Math.PI);
  function image1(t) {
    anime = 0; let encore = false;
    for (const [id, o] of objets) {
      const p = Math.max(0, Math.min(1, (t - o.t0) / o.dur)); if (p < 1) encore = true;
      if (o.sort) { o.a = o.a1 * (1 - p); o.k = o.k1 * (1 - .4 * p); if (p >= 1) objets.delete(id); continue; }
      if (o.entre) { const q = rebond(p); o.a = o.a1 * Math.min(1, p * 4); o.y = o.y1 + (1 - q) * (o.saut ?? .9); if (p >= 1) { o.entre = false; for (const c of ['x', 'y', 'z', 'k', 'a']) o[c] = o[c + 0] = o[c + 1]; } }
      else { const q = doux(p); for (const c of ['x', 'y', 'z', 'k', 'a']) o[c] = o[c + 0] + (o[c + 1] - o[c + 0]) * q; }
    }
    if (graphe) { graphe.p = doux(Math.min(1, (t - graphe.t0) / 600)); if (graphe.p < 1) encore = true; }
    const l0 = levee; peindre(); if (encore || levee !== l0) bouger();
  }
  const bouger = () => { if (!anime && vivante) anime = requestAnimationFrame(image1); };
  function maj(g, vite) {
    if (!spec) return; const t = performance.now(), nv = spec.graphe && spec.graphe(g);
    if (nv) { graphe = { ...nv, avant: graphe && graphe.type === nv.type && graphe.vals && nv.vals && graphe.vals.length === nv.vals.length ? graphe.vals : null, t0: vite || calme ? -1e4 : t, p: 0 }; if (graphe.avant && JSON.stringify(graphe.avant) === JSON.stringify(nv.vals)) graphe.t0 = -1e4; } else graphe = null;
    const liste = spec.vue && !nv ? spec.vue(g).filter(Boolean).slice(0, 420) : [], vus = new Set(); let n = 0, entrees = 0; const nbE = liste.filter(o => !objets.has(o.id)).length;
    for (const v of liste) {
      const c = { x: 0, y: 0, z: 0, k: 1, a: 1, ...v }; vus.add(c.id); let o = objets.get(c.id);
      if (!o || o.sort) { o = { ...c, n: n++, entre: true, x1: c.x, y1: c.y, z1: c.z, k1: c.k, a1: c.a, t0: t + Math.min(entrees++ * 45, 900 * entrees / Math.max(20, nbE)), dur: 420, a: 0 }; if (vite || calme) { o.entre = false; for (const q of ['x', 'y', 'z', 'k', 'a']) o[q] = o[q + 0] = o[q + 1] = c[q]; } objets.set(c.id, o); }
      else { let change = false; for (const q of ['x', 'y', 'z', 'k', 'a']) if (Math.abs(o[q + 1] - c[q]) > 1e-6) change = true; if (change || o.entre) { for (const q of ['x', 'y', 'z', 'k', 'a']) { o[q + 0] = o[q]; o[q + 1] = c[q]; } o.t0 = t; o.dur = c.dur || 520; o.entre = false; if (vite || calme) for (const q of ['x', 'y', 'z', 'k', 'a']) o[q] = o[q + 0] = c[q]; } Object.assign(o, { s: c.s, txt: c.txt, ton: c.ton, rond: c.rond, plan: c.plan, trait: c.trait, coul: c.coul, n: n++ }); }
    }
    for (const [id, o] of objets) if (!vus.has(id) && !o.sort) { if (vite || calme) objets.delete(id); else Object.assign(o, { sort: true, t0: t, dur: 260, k1: o.k, a1: o.a }); }
    ecran.classList.toggle('coin', !!nv); const e = spec.ecran ? spec.ecran(g).filter(Boolean) : [];
    while (ecran.children.length > e.length) ecran.lastChild.remove();
    e.forEach(([nom, val, ton], i) => { let d = ecran.children[i]; if (!d) { d = document.createElement('div'); d.append(document.createElement('span'), document.createElement('b')); ecran.append(d); } const v = val === '' || val === undefined || val === null ? '– – –' : String(val); d.className = ton || ''; if (d.firstChild.textContent !== nom) d.firstChild.textContent = nom; if (d.lastChild.textContent !== v) { d.lastChild.textContent = v; if (!vite) { d.classList.remove('bat'); void d.offsetWidth; d.classList.add('bat'); } } });
    if (vite || calme) image1(t + 1e5); else bouger();
  }
  return {
    async poser(s, g, vite) {
      spec = s; levee = null; objets.clear(); graphe = null; ecran.replaceChildren(); const d = s.decor || 'vide', f = FONDS[d]; boite.style.background = `radial-gradient(120% 90% at 50% 35%,${f[0]},${f[1]})`;
      if (!decors[d]) decors[d] = image(ICI + `images/decor-${d}.webp`); taille(); await Promise.all([attendre(planche), attendre(decors[d])]); if (spec === s) maj(g, vite);
    },
    maj, spec: () => spec, vivre(v) { vivante = v; if (v) bouger(); }, repeindre: peindre,
  };
}

/* ═════════ Outils pour composer une vue ═════════ */
const hasard = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const nb = (v, d = 0) => typeof v === 'number' && isFinite(v) ? v : d;
/* n personnages qui remplissent une zone, du fond vers l'avant */
export function foule(n, { zone = [-2.7, 2.7, -.6, 2.7], pas = .62, de = 'd', nbSortes = de === 'p' ? 12 : 8, k = 1, cle = 'f', max = 80, saute } = {}) {
  const [x0, x1, z0, z1] = zone, c = Math.floor((x1 - x0) / pas) + 1, r = []; n = Math.min(max, Math.max(0, Math.round(n)));
  const places = []; for (let j = 0; z0 + j * pas <= z1 + 1e-6; j++) for (let i = 0; i < c; i++) places.push([x0 + i * pas + (j % 2) * pas / 2 * (i < c - 1 ? 1 : 0), z0 + j * pas, i, j]);
  places.sort((a, b) => a[3] - b[3] || Math.abs(a[2] - c / 2 + .2) - Math.abs(b[2] - c / 2 + .2));
  for (let i = 0; i < Math.min(n, places.length); i++) { const q = places[i], h = hasard(i + 3); r.push({ id: cle + i, s: (saute && i % 3 === 0 ? 'j' : de) + Math.floor(h * nbSortes), x: q[0] + (hasard(i + 50) - .5) * .14, z: q[1] + (hasard(i + 90) - .5) * .14, k }); }
  return r;
}
/* une ligne d'objets par ligne de la feuille */
export function rangee(cle, n, s, { x0 = -2.6, z = 0, y = 0, pas = .55, k = 1, max = 11, par = 1 } = {}) { const r = []; n = Math.min(max, Math.ceil(nb(n) / par - 1e-9)); for (let i = 0; i < n; i++) r.push({ id: cle + i, s: Array.isArray(s) ? s[i % s.length] : s, x: x0 + i * pas, y, z, k }); return r; }
export function pile(cle, n, s, x, z, { h = .3, max = 14, k = 1, y = 0 } = {}) { const r = []; n = Math.min(max, Math.max(0, Math.round(nb(n)))); for (let i = 0; i < n; i++) r.push({ id: cle + i, s, x, z, y: y + i * h, k }); return r; }
/* un carré d'objets : lignes × colonnes */
export function carre(cle, l, c, s, { x0 = -2.4, z0 = -1.5, dx = .6, dz = .6, k = 1 } = {}) { const r = []; for (let i = 0; i < l; i++) for (let j = 0; j < c; j++) r.push({ id: `${cle}${i}_${j}`, s, x: x0 + j * dx, z: z0 + i * dz, k }); return r; }
export const mot = (id, txt, x, z, y = 0, ton, g) => ({ id: 'mot-' + id, txt, x, z, y, ton, g, saut: 0, plan: 9 });
export const objet = (id, s, x, z, o = {}) => ({ id, s, x, z, ...o });
