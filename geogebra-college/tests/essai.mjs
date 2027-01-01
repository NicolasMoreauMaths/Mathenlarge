/* Joue tout comme un élève : les tutos au doigt, puis chaque mission au clic. Vérifie aussi que les figures posées à l'œil
   sont refusées, que rien ne déborde et que le renard garde sa taille, avec et sans animations.
   Usage : node geogebra-college/tests/essai.mjs [adresse du site] [niveaux, ex. 6,5] [dossier captures] [module qui sert GeoGebra hors ligne] [appareils, ex. pc,tel,tab,tabl,mini,couche] */
import { createRequire } from 'module';
const require = createRequire(import.meta.url), { chromium } = require('playwright');
const [SITE = 'http://localhost:8123', NIV = '6,5,4,3', CAP, ROUTE, APP = 'pc,tel'] = process.argv.slice(2);
const PAGE = { 6: k => `6eme_ch20_exerciseur${k}`, 5: k => `5eme_ch20_exerciseur${k + 2}`, 4: k => `4eme_ch22_exerciseur${k + 2}`, 3: k => `3eme_ch19_exerciseur${k + 2}` };
/* gestes : [mode, [x,y]…] clics ; ['glisse', de, vers] ; une chaîne est tapée dans la boîte de GeoGebra (« h » à la fin : sens horaire) ; ['regle', curseur, valeur] */
const S = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = (a, b, t) => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
const ang = (c, r, d) => [c[0] + r * Math.cos(d * Math.PI / 180), c[1] + r * Math.sin(d * Math.PI / 180)];
const X = (A, B, C, D) => { const r = [B[0] - A[0], B[1] - A[1]], s = [D[0] - C[0], D[1] - C[1]], t = ((C[0] - A[0]) * s[1] - (C[1] - A[1]) * s[0]) / (r[0] * s[1] - r[1] * s[0]); return L(A, B, t); };
const perp = (A, B, P, t) => [P[0] - t * (B[1] - A[1]), P[1] + t * (B[0] - A[0])];
const plus = (P, v, k = 1) => [P[0] + k * v[0], P[1] + k * v[1]], dif = (A, B) => [B[0] - A[0], B[1] - A[1]], cen = (P, O) => [2 * O[0] - P[0], 2 * O[1] - P[1]], dist = (A, B) => Math.hypot(A[0] - B[0], A[1] - B[1]);
const axi = (P, A, B) => { const v = dif(A, B), k = ((P[0] - A[0]) * v[0] + (P[1] - A[1]) * v[1]) / (v[0] ** 2 + v[1] ** 2); return cen(P, plus(A, v, k)); };
const inter = (P, r, Q, s, k) => { const d = dist(P, Q), a = (r * r - s * s + d * d) / 2 / d, h = Math.sqrt(r * r - a * a), u = dif(P, Q).map(x => x / d); return [P[0] + a * u[0] - k * h * u[1], P[1] + a * u[1] + k * h * u[0]]; };
const surC = (A, B, L0, r, k) => { const v = dif(A, B), l = Math.hypot(...v), u = v.map(x => x / l), t = (L0[0] - A[0]) * u[0] + (L0[1] - A[1]) * u[1], H = plus(A, u, t); return plus(H, u, k * Math.sqrt(r * r - dist(H, L0) ** 2)); };
const SOL = {
 6: {
  1: [p => [['glisse', p.B, p.P]], () => [[1, [4.5, 7.8], [11.5, 5]]], p => [[15, p.A, p.B]], p => [[2, p.A, p.B, p.C, p.D]],
    p => [[5, L(p.A, p.B, .5), L(p.C, p.D, .5)]], p => [[19, p.E, p.F]],
    p => { const m = S(p.A, p.B), n = S(p.C, p.D); return [[19, p.A, p.B, p.C, p.D], [2, m, n, p.E, p.F], [5, L(m, n, .5), L(p.E, p.F, .8)]]; }],
  2: [p => [0, 60, 120, 180, 240, 300].map((a, k) => ['glisse', k ? ang(p.O, 4, a - 60) : p.B, ang(p.O, 4, a)]), p => [[34, p.L, '3']], p => [[10, p.M, p.P]],
    p => { const F = [2 * p.O[0] - p.A[0], 2 * p.O[1] - p.A[1]]; return [[2, p.A, p.O], [5, F], [15, p.A, F]]; },
    p => [[34, p.L, '5'], [34, p.M, '4'], [5, ang(p.L, 5, 150), ang(p.M, 4, 20)]],
    p => { const r = Math.hypot(p.B[0] - p.A[0], p.B[1] - p.A[1]), b = Math.atan2(p.B[1] - p.A[1], p.B[0] - p.A[0]) * 180 / Math.PI, C = ang(p.A, r, b + 60); return [[10, p.A, p.B, p.B, p.A], [5, C], [16, p.A, p.B, C, p.A]]; }],
  3: [p => { const u = [14, 2.8], k = ((p.C[0] - 1) * u[0] + (p.C[1] - 2.6) * u[1]) / (u[0] ** 2 + u[1] ** 2); return [['glisse', p.M, [1 + k * u[0], 2.6 + k * u[1]]]]; },
    p => [[4, p.C, L(p.A, p.B, .8)]], p => [[3, p.C, L(p.A, p.B, .8)]], p => [['glisse', p.A, [3, 5]]],
    p => { const D = perp(p.A, p.B, p.A, .7), C = perp(p.A, p.B, p.B, .7); return [[4, p.A, L(p.A, p.B, .5), p.B, L(p.A, p.B, .5)], [1, D], [3, D, L(p.A, p.B, .5)], [5, C], [16, p.A, p.B, C, D, p.A]]; },
    p => { const D = perp(p.A, p.B, p.A, 1), C = perp(p.A, p.B, p.B, 1); return [[4, p.A, L(p.A, p.B, .6), p.B, L(p.A, p.B, .6)], [10, p.A, p.B], [5, D], [3, D, L(p.A, p.B, .6)], [5, C], [16, p.A, p.B, C, D, p.A]]; }]
},
 5: {
  1: [p => [['glisse', p.B, [3.4, 4.2]], ['glisse', p.T, [12.6, 4.4]]], p => [[1, [8.4, 9]], [15, p.A, p.B, p.A, [8.4, 9], p.B, [8.4, 9]]],
    p => [[2, p.A, p.B, p.C, p.D], [5, L(p.A, p.B, .5), L(p.C, p.D, .5)]], p => [[19, p.A, p.B], [10, S(p.A, p.B), p.A]],
    p => [[4, p.C, L(p.A, p.B, .8)], [3, p.C, L(p.A, p.B, .8)]], p => [[34, p.L, '5'], [5, surC(p.A, p.B, p.L, 5, 1)], [5, surC(p.A, p.B, p.L, 5, -1)]]],
  2: [p => [['glisse', p.B, axi(p.A, [6, .6], [9.4, 11.6])]], p => { const m = S(p.A, p.B); return [[8, p.A, p.B], [5, X(m, perp(p.A, p.B, m, 1), [1, 2.4], [15, 4])]]; },
    p => [[30, [5.6, 7.6], [8.1, 1.7]]], p => { const q = cen(p.A, [8.2, 5.6]); return [[19, p.A, q]]; }, p => [[29, [11, 8.5], p.O]],
    p => { const B = p["A'"], m = S(p.A, B); return [[8, p.A, B], [30, [5, 4.8], perp(p.A, B, m, -.5)]]; }],
  3: [p => [['glisse', p.B, [9, 5]]], p => { const C = inter(p.A, 6, p.B, 5, 1); return [[34, p.A, '6', p.B, '5'], [5, C], [16, p.A, p.B, C, p.A]]; },
    p => [[36, [7.6, 5.6]], ['glisse', p.C, [8.4, 10.4]]], p => { const C = plus(p.B, dif(p.A, p.D)); return [[3, p.D, L(p.A, p.B, .5), p.B, L(p.A, p.D, .5)], [5, C], [16, p.A, p.B, C, p.D, p.A]]; },
    p => { const C = cen(p.A, p.E), D = cen(p.B, p.E); return [[29, p.A, p.E, p.B, p.E], [16, p.A, p.B, C, D, p.A]]; },
    p => { const m = S(p.A, p.C), B = perp(p.A, p.C, m, .4), D = cen(B, m); return [[8, p.A, p.C], [19, p.A, p.C], [1, B], [29, B, m], [16, p.A, B, p.C, D, p.A]]; }] },
 4: {
  1: [p => [['glisse', p.D, S(p.A, p.B)]], p => [[2, p.A, p.C, p.B, p.D], [5, X(p.A, p.C, p.B, p.D)]], p => [[19, p.A, p.B], [10, S(p.A, p.B), p.A]],
    p => { const U = [1, 2], V = [15, 4.4], v = dif(U, V); return [[3, p.A, L(U, V, .8)], [4, p.B, L(U, V, .9)], [5, X(p.A, plus(p.A, v), p.B, perp(U, V, p.B, 1))]]; },
    p => [[34, p.A, '5', p.B, '4'], [5, inter(p.A, 5, p.B, 4, 1)]], p => { const m = S(p.A, p.B), n = S(p.A, p.C), T = X(m, perp(p.A, p.B, m, 1), n, perp(p.A, p.C, n, 1)); return [[8, p.A, p.B, p.A, p.C], [5, T]]; }],
  2: [p => [[30, [5, 7.6], [7.54, 1.9]]], p => [[19, p.A, cen(p.A, [8.3, 5.8])]], p => [[31, [4, 7.6], [6.3, 2.8]]], p => [[7, p.A, p["A'"]]],
    p => { const a = P => axi(P, [5.2, .6], [5.8, 11.6]), g = [2.9, 5.7]; return [[30, g, [5.3, 2.4], a(g), [9.5, 2.4]]]; },
    p => { const U = [1, 3.4], V = [15, 4.6], B = axi(p.B, U, V); return [[30, p.B, L(U, V, .1)], [15, p.A, B], [5, X(p.A, B, U, V)]]; }],
  3: [p => [['glisse', p.C, [8, 6.8]]], p => { const C = perp(p.A, p.B, p.A, 5 / dist(p.A, p.B)); return [[4, p.A, L(p.A, p.B, .6)], [34, p.A, '5'], [5, C], [16, p.A, p.B, C, p.A]]; },
    p => [[38, p.A, p.B, p.A, p.C]], p => { const r = Math.sqrt(64 - dist(p.A, p.B) ** 2), C = perp(p.A, p.B, p.A, r / dist(p.A, p.B)); return [[4, p.A, L(p.A, p.B, .6)], [34, p.B, '8'], [5, C], [16, p.A, p.B, C, p.A]]; },
    p => { const C = perp(p.A, p.B, p.B, 1), D = perp(p.A, p.B, p.A, 1), E = perp(p.A, C, C, 1), F = perp(p.A, C, p.A, 1), G = X(p.A, D, E, F); return [[2, p.A, C], [4, p.A, L(p.A, C, .5), C, L(p.A, C, .5)], [10, p.A, C, C, p.A], [5, F], [5, E], [16, p.A, C, E, F, p.A]]; }] },
 3: {
  1: [p => [['glisse', p.R, perp(p.A, p.B, S(p.A, p.B), .3)]], p => [[2, p.A, p.C, p.B, p.D], [5, X(p.A, p.C, p.B, p.D)]], p => [[19, p.A, p.B], [4, S(p.A, p.B), L(p.A, p.B, .8)]],
    p => { const C = plus(p.B, dif(p.A, p.D)); return [[3, p.D, L(p.A, p.B, .5), p.B, L(p.A, p.D, .5)], [5, C], [16, p.A, p.B, C, p.D, p.A]]; },
    p => [[34, p.L, '5', p.M, '4'], [5, inter(p.L, 5, p.M, 4, 1)], [5, inter(p.L, 5, p.M, 4, -1)]],
    p => { const r = dist(p.O, p.A), b = Math.atan2(p.A[1] - p.O[1], p.A[0] - p.O[0]) * 180 / Math.PI, P = k => ang(p.O, r, b + 60 * k); return [[10, p.O, p.A, p.A, p.O], [5, P(1)], [5, P(5)], [10, P(1), p.O], [5, P(2)], [10, P(2), p.O], [5, P(3)], [10, P(3), p.O], [5, P(4)], [16, p.A, P(1), P(2), P(3), P(4), P(5), p.A]]; }],
  2: [p => [[32, [10.8, 4.9], p.O, '70']], p => [[32, [7.8, 8.6], p.O, '120'], [32, [7.8, 8.6], p.O, '120h']], () => [['regle', 'k', -2]], p => [[33, [5.6, 4.4], p.O, '2']],
    p => { const h = P => [2 + 2.2 * (P[0] - 2), 4.6 + 2.2 * (P[1] - 4.6)]; return [[2, p.A, h(p.A), p.C, h(p.C)], [5, [2, 4.6]]]; }, p => [[8, p.A, p["A'"], p.B, p["B'"]], [5, [8.6, 3.4]]]],
  3: [p => [['glisse', p.N, [5, 6.8]]], p => { const N = X(p.A, p.C, p.M, plus(p.M, dif(p.B, p.C))); return [[3, p.M, L(p.B, p.C, .5)], [5, N], [15, p.M, N]]; }, () => [['regle', 'a', .5], ['regle', 'b', 3]],
    () => { const r = Math.sqrt(12); return [[4, [0, 6], [0, 8]], [5, [6 - r, 6]], [5, [6 + r, 6]]]; },
    p => { const P = [3.9, 6.2], Q = cen(p.A, P), R = cen(P, Q), v = dif(R, p.B), t = k => X(p.A, p.B, k, plus(k, v)); return [[1, P], [2, p.A, P], [10, P, p.A], [5, Q], [10, Q, P], [5, R], [2, R, p.B], [3, P, L(R, p.B, .7), Q, L(R, p.B, .7)], [5, t(P)], [5, t(Q)]]; }] }
};
/* Figures justes en apparence, mais posées à l'œil ou fausses : tout doit être refusé */
const FAUX = { 6: [[1, 2, 'Segment((4,4),(11.5,7.5))'], [1, 3, 'Segment(A,B)', 'Segment(C,D)'], [1, 3, 'Line(A,B)'], [1, 4, 'T=(9.5,6.6)'], [1, 5, 'T=(7.65,6.25)'],
  [2, 1, 'Circle(L,4)'], [2, 1, 'Circle((8,6),3)'], [2, 2, 'Circle(M,sqrt(12.17))'], [2, 3, 'Segment(A,O)'], [2, 4, 'u=Circle(L,5)', 'v=Circle(M,4)', 'T=Intersect(u,v,1)'],
  [2, 5, 'Polygon(A,B,(8,7.8))'], [3, 1, 'Line(C,(7.4,6.6))'], [3, 1, 'Line(C,d_1)'], [3, 2, 'PerpendicularLine(C,d_1)'], [3, 4, 'Polygon(A,B,(10.2,10.6),(3.8,9.8))'], [3, 5, 'Polygon(A,B,(10,8),(5.6,7.6))'],
  [3, 5, 'e=PerpendicularLine(A,s_1)', 'D=Point(e)', 'f=Line(D,s_1)', 'g=PerpendicularLine(B,s_1)', 'C=Intersect(f,g)', 'Polygon(A,B,C,D)']],
 5: [[1, 1, 'Segment(A,B)', 'Segment(A,(8.4,9))', 'Segment(B,(8.4,9))'], [1, 2, 'T=(8.55,5.9)'], [1, 3, 'Circle((7.9,5.8),A)'], [1, 4, 'PerpendicularLine(C,d_1)'], [1, 5, 'u=Circle(L,5)', 'T=Intersect(u,d_1,1)'],
  [2, 1, 'Midpoint(A,B)'], [2, 2, 'Reflect(f_1,(8,6))'], [2, 2, 'Polygon((8.8,9.4),(12.6,8),(11,5.8),(13,3),(9.8,3.4))'], [2, 3, 'T=(8.2,5.6)'], [2, 4, 'Reflect(f_1,Line(O,(8,9)))'], [2, 5, 'Reflect(f_1,Line((8,2),(8,10)))'],
  [3, 1, 'Polygon(A,B,(9,8))'], [3, 2, 'Angle(f_1)'], [3, 3, 'Polygon(A,B,(11.6,9),D)'], [3, 3, 'T=Translate(B,Vector(A,D))', 'Polygon(A,B,D,T)'], [3, 4, 'Polygon(A,B,(12.4,8.4),(6.6,9.4))'], [3, 5, 'Polygon(A,(6.4,8),C,(8.6,3.6))'], [3, 5, 'Polygon(A,C,4)']],
 4: [[1, 1, 'T=(8.63,6.3)'], [1, 2, 'Midpoint(A,B)'], [1, 3, 'T=(12,6.5)'], [1, 4, 'u=Circle(A,5)', 'v=Circle(B,4)', 'Intersect(u,v)'], [1, 5, 'PerpendicularBisector(A,B)'],
  [2, 0, 'Reflect(f_1,(8,6))'], [2, 1, 'T=(8.3,5.8)'], [2, 2, 'Reflect(f_1,Midpoint(D,E))'], [2, 3, "Vector(A',A)"], [2, 4, 'g=Reflect(f_1,d_1)'], [2, 5, 'T=PerpendicularLine(A,d_1)', 'Intersect(T,d_1)'],
  [3, 1, 'Polygon(A,B,(4.2,8.3))'], [3, 1, 'T=Rotate(B,90°,A)', 'Polygon(A,B,T)'], [3, 2, 'Distance(A,B)'], [3, 3, 'T=Intersect(PerpendicularLine(A,s_1),Circle(A,8),1)', 'Polygon(A,B,T)'], [3, 4, 'Polygon(B,A,4)'], [3, 4, 'Polygon(A,(8.6,6.8),4)']],
 3: [[1, 1, 'T=(6.5,7.5)'], [1, 2, 'PerpendicularLine(A,s_1)'], [1, 3, 'Polygon(A,B,(11.4,9.6),D)'], [1, 4, 'u=Circle(L,5)', 'v=Circle(M,4)', 'Intersect(u,v,1)'], [1, 5, 'Polygon(O,A,6)'],
  [2, 0, 'Rotate(f_1,-70°,O)'], [2, 1, 'Rotate(f_1,120°,O)'], [2, 2, 'SetValue(k,2)'], [2, 3, 'Dilate(f_1,3,O)'], [2, 4, 'T=(2,4.6)'], [2, 5, 'T=(8.6,3.4)'],
  [3, 1, 'Segment(M,(4.8,7.4))'], [3, 2, 'SetValue(a,0)', 'SetValue(b,4)'], [3, 3, 'Intersect(f,y=6,1)'], [3, 4, 'T=(6.33,4.53)', 'V=(9.67,5.07)']]
};
let rates = 0; const dit = (ok, t) => { if (!ok) rates++; console.log(ok ? 'ok   ' : 'RATÉ ', t); };
const nav = await chromium.launch();
async function ouvrir(ctx, niv, n) { const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => dit(false, `erreur JS ${niv}e ${n} ` + e.message)); await p.goto(`${SITE}/${PAGE[niv](n)}.html`); await p.waitForFunction('window.__geo6&&__geo6.pret', null, { timeout: 60000 }); return p; }
const calme = async p => { await p.waitForFunction('!__geo6.occupe'); };
const repere = async p => { const r = await p.locator('#decor').boundingBox(); return P => [r.x + P[0] / 16 * r.width, r.y + (1 - P[1] / 12) * r.height]; };
const stable = p => p.evaluate(async () => { let y = -1; while (y !== (y = scrollY)) await new Promise(r => setTimeout(r, 120)); });
async function glisse(p, a, b) { await p.evaluate(() => __geo6.tuto || __geo6.api.setMode(0)); await p.mouse.move(...a); await p.waitForTimeout(60); await p.mouse.down(); for (let j = 1; j <= 8; j++) { await p.mouse.move(...L(a, b, j / 8)); await p.waitForTimeout(25); } await p.mouse.up(); await p.waitForTimeout(450); } // moins, et deux gestes de suite comptent pour un double clic
async function tape(p, c) { await p.waitForTimeout(300); const h = c.endsWith('h'); const D = p.locator('.dialogComponent'); await p.keyboard.press('Control+a'); await p.keyboard.type(h ? c.slice(0, -1) : c); if (h) await D.getByText('Sens horaire', { exact: true }).click(); await D.getByText('OK', { exact: true }).click(); await p.waitForTimeout(250); }
/* Tout doit tenir dans l'écran, et le renard garder sa taille */
async function cadre(p, t) {
  const r = await p.evaluate(() => { const b = e => e.getBoundingClientRect(), R = document.querySelector('#parole>:not(p)'), d = b(document.querySelector('#dit')); return { w: b(R).width, h: b(R).height, g: d.left, dr: d.right, l: d.width, plus: document.documentElement.scrollWidth - innerWidth, iw: innerWidth }; });
  if (r.w > 100 || r.h > 100 || r.w < 40 || r.g < 0 || r.dr > r.iw || r.l < 150 || r.plus > 0) dit(false, `${t} mise en page ${JSON.stringify(r)}`);
}
/* Suit les bulles d'un tuto, au doigt ou à la souris */
async function tutos(p, t, doigt) {
  let fait = 0;
  for (let tours = 0; tours < 40; tours++) {
    const e = await p.evaluate(() => __geo6.tuto); if (!e) return fait;
    await p.waitForTimeout(250);
    const b = await p.evaluate(() => { const r = document.querySelector('#bulle').getBoundingClientRect(), h = document.querySelector('#halo'), g = h.hidden ? null : h.getBoundingClientRect(); return { x: r.left, d: r.right, y: r.top, b: r.bottom, iw: innerWidth, ih: innerHeight, sur: g && !(g.right < r.left || g.left > r.right || g.bottom < r.top || g.top > r.bottom), hy: g && (g.top + g.bottom) / 2, hx: g && (g.left + g.right) / 2 }; });
    if (b.x < 0 || b.y < 0 || b.d > b.iw || b.b > b.ih || b.sur || (b.hy != null && (b.hy < 0 || b.hy > b.ih))) dit(false, `${t} bulle mal placée ${JSON.stringify(b)}`);
    const cache = await p.evaluate(() => { // la bulle ne cache ni la cible, ni un point à toucher, ni un point de la figure
      const r = document.querySelector('#bulle').getBoundingClientRect(), D = document.querySelector('#decor').getBoundingClientRect(), T = __geo6.tuto.T, L = T.pas.filter(e => e.xy).map(e => e.xy); if (T.cible) L.push(T.cible);
      for (const n of __geo6.api.getAllObjectNames('point')) if (__geo6.api.getVisible(n)) L.push(__geo6.G.p(n));
      return L.filter(P => { const x = D.left + P[0] / 16 * D.width, y = D.top + (1 - P[1] / 12) * D.height; return y > D.top && x > r.left - 6 && x < r.right + 6 && y > r.top - 6 && y < r.bottom + 6; }).map(P => P.map(v => +v.toFixed(1)).join()).join(' ; '); });
    if (cache) { dit(false, `${t} la bulle cache ${cache} — ${await p.locator('#bulle').innerText()}`); if (CAP) await p.screenshot({ path: `${CAP}/cache-${t.replace(/\W+/g, '-')}-${tours}.png` }); }
    const fini = (await p.evaluate(() => __geo6.tuto)).fini;
    if (fini) { fait++; if (CAP && fait === 1) await p.screenshot({ path: `${CAP}/tuto-${t.replace(/\W+/g, '-')}-fin.png` }); await p.click('#bulle .fort'); await p.waitForTimeout(150); continue; }
    const pas = e.pas; const R = await repere(p);
    const clic = async P => doigt ? p.touchscreen.tap(...P) : (await p.mouse.move(...P), await p.mouse.click(...P));
    if (pas.boite) { if (CAP) await p.screenshot({ path: `${CAP}/tuto-${t.replace(/\W+/g, '-')}-boite.png` }); await tape(p, pas.dit.match(/tape <b>(.*?)<\/b>/)[1].replace(',', '.') + (/horaire/.test(pas.dit) ? 'h' : '')); }
    else if (pas.outil != null) await clic([b.hx, b.hy]);
    else if (pas.ecran) await glisse(p, [b.hx, b.hy], [b.hx + 90, b.hy]);
    else if (/fais-le glisser/.test(pas.dit)) { const d = R([11.5, 7.5]); await glisse(p, [b.hx, b.hy], d); }
    else await clic([b.hx, b.hy]);
    await p.waitForTimeout(150);
  }
  dit(false, t + ' tuto sans fin : ' + await p.locator('#bulle').innerText()); await p.evaluate(() => __geo6.sauter()); return fait;
}
const taches = [];
for (const niv of NIV.split(',')) for (const [nom, w, h] of [['pc', 1366, 768], ['tel', 390, 844], ['tab', 820, 1180], ['tabl', 1180, 820], ['mini', 360, 640], ['couche', 844, 390]].filter(a => APP.split(',').includes(a[0]))) {
  const doigt = nom !== 'pc';
  const ctx = await nav.newContext({ viewport: { width: w, height: h }, hasTouch: doigt, isMobile: doigt, reducedMotion: nom === 'tel' ? 'no-preference' : 'reduce', serviceWorkers: 'block' }); if (ROUTE) await require(ROUTE)(ctx);
  for (const n of [1, 2, 3]) taches.push(async () => {
    const p = await ouvrir(ctx, niv, n), SO = SOL[niv][n];
    for (let k = 0; k < SO.length; k++) {
      const t = `${nom} ${niv}e ${n}.${k + 1}`, nt = await tutos(p, t, doigt); if (nt) dit(true, `${t} — ${nt} tuto(s) suivi(s)`);
      await p.click('#verifier'); await calme(p); if (await p.evaluate(() => __geo6.reussi || !!document.querySelector('#choix button'))) dit(false, t + ' accepté sans rien faire');
      if (await p.evaluate(k => !!ACTIVITES[document.documentElement.dataset.activite].missions[k].plan, k)) { // bloqué deux fois : les étapes sont proposées
        if (await p.locator('#etapesB').isVisible()) dit(false, t + ' étapes proposées trop tôt');
        await p.click('#verifier'); await calme(p); await p.click('#etapesB'); await p.waitForTimeout(900); /* la page glisse vers les étapes : on attend, comme un élève qui lit */ const n = await p.locator('#pas.plan li').count(); if (n < 2) dit(false, t + ' étapes absentes'); await cadre(p, t + ' étapes');
      }
      await p.locator('#carte').scrollIntoViewIfNeeded(); await stable(p);
      const pts = await p.evaluate(() => Object.fromEntries(__geo6.G.noms('point').map(x => [x, __geo6.G.p(x)])));
      const o = await p.evaluate(k => ACTIVITES[document.documentElement.dataset.activite].missions[k].origine || [0, 0], k), vise = async () => { const f = await repere(p); return P => f([P[0] + o[0], P[1] + o[1]]); }; let e;
      for (const g of SO[k](pts)) { e = await vise(); // un message plus court peut faire remonter la page
        if (g[0] === 'glisse') { await glisse(p, e(g[1]), e(g[2])); continue; }
        if (g[0] === 'regle') { await p.evaluate(([c, v]) => __geo6.api.setValue(c, v), g.slice(1)); continue; }
        await p.evaluate(m => __geo6.api.setMode(m), g[0]);
        e = await vise(); for (const c of g.slice(1)) { if (typeof c === 'string') await tape(p, c); else { await p.mouse.move(...e(c)); await p.mouse.click(...e(c)); await p.waitForTimeout(60); } }
      }
      await p.evaluate(() => __geo6.api.setMode(0)); await p.waitForTimeout(60);
      const reste = await p.locator('#pas:not(.plan) li:not(.fait)').count(); if (reste && await p.locator('#pas').isVisible()) dit(false, t + ' étapes non cochées : ' + reste);
      if (CAP) await p.screenshot({ path: `${CAP}/${nom}-${niv}e-${n}-${k + 1}.png`, fullPage: doigt });
      await p.click('#verifier'); await p.waitForTimeout(50); await calme(p);
      const q = await p.evaluate(k => { const m = ACTIVITES[document.documentElement.dataset.activite].missions[k]; return m.question ? m.question.bon : -1; }, k);
      if (q >= 0 && await p.locator('#choix button').count()) { await p.locator('#choix button').nth((q + 1) % 3).click(); await p.locator('#choix button').nth(q).click(); }
      const ok = await p.evaluate(() => __geo6.reussi);
      dit(ok, t + (ok ? '' : ' — ' + await p.locator('#dit').innerText())); await cadre(p, t);
      if (!ok) { await p.evaluate(a => { if (a < 99) __geo6.charger(a); }, k + 1 < SO.length ? k + 1 : 99); continue; }
      await p.click('#suite');
    }
    dit(await p.locator('#bilan').isVisible(), `${nom} ${niv}e ${n} bilan`); if (CAP) await p.screenshot({ path: `${CAP}/${nom}-${niv}e-${n}-bilan.png` }); await p.close();
  });
  if (nom === 'pc') taches.push(async () => {
    for (const n of [1, 2, 3]) { const p = await ouvrir(ctx, niv, n);
      for (const [, k, ...c] of FAUX[niv].filter(f => f[0] === n)) {
        await p.evaluate(([k, c]) => { __geo6.charger(k); __geo6.sauter(); c.forEach(x => __geo6.api.evalCommand(x)); return __geo6.verifier(); }, [k, c]);
        const [bad, txt] = await p.evaluate(() => [__geo6.reussi || !!document.querySelector('#choix button'), document.querySelector('#dit').innerText]);
        dit(!bad, `refusé ${niv}e ${n}.${k + 1} ${c.join(' ; ')} — ${txt}`);
      } await p.close(); }
  });
}
/* 4 pages à la fois */
await Promise.all([0, 1, 2, 3].map(async () => { for (let f; (f = taches.shift());) await f().catch(e => dit(false, e.message.split('\n').slice(0, 4).join(' ') + (e.stack.match(/essai.mjs:\d+:\d+/g) || []).join(' '))); }));
await nav.close(); console.log(rates ? rates + ' raté(s)' : 'Tout est bon'); process.exit(rates ? 1 : 0);
