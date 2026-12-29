/* vues.js — des façons de montrer une feuille dans le décor */
import { foule, pile, mot, objet, nb } from './scene.js';
import { nombre, plage } from './formules.js';
export { foule, pile, mot, objet, nb };
export const n1 = v => nombre(Math.round(v * 10) / 10);
export const COUL = ['bleu', 'orange', 'vert', 'violet', 'rose', 'jaune', 'gris'];
const place = (i, n, x0, x1) => n === 1 ? (x0 + x1) / 2 : x0 + (x1 - x0) * i / (n - 1);
const estN = v => typeof v === 'number' && isFinite(v);
export const eur = v => nombre(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 2) + '\u00a0€';
/* des colonnes de blocs, une par cellule ; l'objet est posé dessus, sa valeur au-dessus */
export function colonnes(g, z, { s = [], max = 40, z: zz = .9, x0 = -2.45, x1 = 2.45, k = .8, etages = 7, txt, coul, ton, fixe } = {}) {
  const R = plage(z), n = R.length, kb = n > 7 ? .72 : n > 5 ? .9 : 1, r = [];
  R.forEach((c, i) => {
    const v = g(c), x = place(i, n, x0, x1), ok = estN(v), e = ok ? Math.max(v > 0 ? 1 : 0, Math.min(etages, Math.round(v / max * etages))) : 0, z1 = zz + (fixe ? 0 : 0);
    for (let j = 0; j < e; j++) r.push({ id: `c${i}-${j}`, s: 'b-' + (coul ? coul(i, v) : COUL[i % 7]), x, z: z1, y: j * .3 * kb, k: kb });
    if (s.length) r.push({ id: 'o' + i, s: s[i % s.length], x, z: z1, y: e * .3 * kb, k: k * (n > 7 ? .75 : 1), a: ok ? 1 : .55, saut: .5 });
    if (n < 9 || (ok && ton && ton(v, i))) r.push(mot('v' + i, ok ? (txt ? txt(v, i) : nombre(v)) : '?', x, z1, e * .3 * kb + (s.length ? .95 * k * (n > 7 ? .75 : 1) + .22 : .3), ton && ok ? ton(v, i) : undefined));
  }); return r;
}
/* des piles d'objets (pièces, cartons…) */
export function piles(g, z, { s = 'piece', par = 1, max = 12, h = .12, z: zz = .8, x0 = -2.3, x1 = 2.3, k = 1, noms, txt, ton } = {}) {
  const R = plage(z), r = []; R.forEach((c, i) => { const v = g(c), x = place(i, R.length, x0, x1), n = estN(v) ? Math.min(max, Math.max(0, Math.round(v / par))) : 0, S = Array.isArray(s) ? s[i % s.length] : s; r.push(...pile('p' + i + '-', n, S, x, zz, { h, max, k })); r.push(mot('v' + i, estN(v) ? (txt ? txt(v, i) : nombre(v)) : '?', x, zz, n * h + .55, ton && estN(v) ? ton(v, i) : undefined)); if (noms) r.push(mot('n' + i, noms[i], x + .55, zz + .55)); }); return r;
}
/* un podium : l = [[nom, valeur, image], …] */
export function podium(l, txt = v => nombre(v)) {
  const o = l.map((x, i) => [...x, i]).filter(x => estN(x[1])), t = [...o].sort((a, b) => b[1] - a[1]), P = [[0, .4, 1.1], [-1.35, .4, .75], [1.35, .4, .45]], r = [];
  P.forEach(([x, z, h], i) => r.push(objet('pod' + i, 'podium' + (i + 1), x, z)));
  l.forEach((x, i) => { const rg = o.length === l.length ? t.findIndex(y => y[3] === i) : 9 + i, p = rg < 3 ? [P[rg][0], P[rg][1], P[rg][2]] : [-2.5 + (o.length === l.length ? rg - 3 : i) * (5 / Math.max(1, l.length - (o.length === l.length ? 4 : 1))), 2.3, 0]; r.push(objet('j' + i, x[2], p[0], p[1], { y: p[2], k: .95 })); if (estN(x[1]) && rg < 3) r.push(mot('v' + i, txt(x[1]), p[0], p[1], p[2] + 1.15)); }); return r;
}
/* une course : chaque ligne avance selon sa valeur */
export function course(g, z, { max = 100, s, txt, ton, avance } = {}) {
  const R = plage(z), r = []; R.forEach((c, i) => { const v = g(c), ok = estN(v), x = -2.55 + Math.max(0, Math.min(1.02, (ok ? avance ? avance(v) : v / max : 0))) * 5, zz = -2.05 + i * 1.1; r.push(objet('v' + i, s ? s[i] : 'v' + i, x, zz, { k: 1.05, dur: 900 }), mot('v' + i, ok ? (txt ? txt(v) : nombre(v)) : '?', x, zz, .85, ton && ok ? ton(v, i) : undefined)); }); return r;
}
/* un groupe d'objets rangés en carré, au plus max */
export function tapis(cle, n, s, { x0 = -2.4, x1 = 2.5, z0 = -.6, dx = .6, dz = .6, max = 60, k = 1 } = {}) {
  const c = Math.floor((x1 - x0) / dx + 1e-6) + 1, r = []; n = Math.min(max, Math.max(0, Math.round(nb(n)))); for (let i = 0; i < n; i++) r.push({ id: cle + i, s: Array.isArray(s) ? s[i % s.length] : s, x: x0 + (i % c) * dx, z: z0 + Math.floor(i / c) * dz, k }); return r;
}
export const gens = i => 'p' + (i % 12);
export const bete = i => 'z' + (i % 8);
