/* Invente des terrains au hasard pour une fiche donnée et garde les plus intéressants.
   node inventer.mjs <fiche> [secondes]     Fiches : voir FICHES. */
import { plan, P, C, E, K, Q, T, fois } from '../niveaux.js'; import { lire, neuf, battre, bilan, jouer, cle } from '../moteur.js'; import { solutions, dit } from './chercher.mjs';
const f = n => ({ t: 'fleche', n }), s = n => ({ t: 'saut', n }), b = n => ({ t: 'bascule', n }), k = (e, n = 1) => ({ t: 'couleur', e, n });
const FICHES = {
  a4: { w: 6, h: 5, tuyaux: 1, files: [fois(3, 'x')], maisons: 'M', etoile: 1, arbres: 5, trous: 5, stock: [f(1)], chocs: 2 },
  a5: { w: 6, h: 5, tuyaux: 1, files: [fois(4, 'x')], maisons: 'M', arbres: 4, trous: 5, stock: [f(4)], reparer: 1 },
  b2: { w: 6, h: 5, tuyaux: 2, files: [fois(3, E), fois(3, P)], maisons: 'M', etoile: 1, arbres: 2, trous: 5, stock: [f(3)], plus: { baignade: [E] } },
  b3: { w: 6, h: 5, tuyaux: 2, files: [fois(3, 'x'), fois(3, 'x')], maisons: 'M', etoile: 1, arbres: 2, trous: 8, stock: [f(2), s(1)] },
  b5: { w: 6, h: 5, tuyaux: 2, files: [[P], [C]], maisons: 'M', etoile: 1, arbres: 3, trous: 5, stock: [f(3)], plus: { ordre: [P, C] } },
  b6: { w: 7, h: 6, tuyaux: 1, files: [fois(5, 'x')], maisons: 'M', etoile: 1, arbres: 3, trous: 20, stock: [f(2), s(3)] },
  c2: { w: 6, h: 5, tuyaux: 1, files: [[P, C, C, P, C, P]], maisons: 'PC', etoile: 1, arbres: 3, trous: 5, stock: [k(P), k(C)] },
  c4: { w: 6, h: 6, tuyaux: 1, files: [[P, E, C, C, P, E]], maisons: 'PCE', etoile: 1, arbres: 2, trous: 6, stock: [k(P), k(C), k(E)], },
  c5: { w: 6, h: 5, tuyaux: 1, files: [['x', 'x', T, 'x', 'x']], maisons: 'MT', etoile: 1, arbres: 3, trous: 5, stock: [k(T), f(2)], plus: { interdit: { e: T } } },
  c6: { w: 6, h: 5, tuyaux: 1, files: [[P, C, P, C]], maisons: 'PC', arbres: 3, trous: 5, stock: [k(P, 2), k(C, 2)], reparer: 1 },
  d1: { w: 6, h: 5, tuyaux: 1, files: [fois(4, 'x')], maisons: 'MM', lits: [2, 2], etoile: 1, arbres: 3, trous: 5, stock: [b(1)] },
  d3: { w: 7, h: 6, tuyaux: 1, files: [fois(4, 'x')], maisons: 'MMMM', lits: [1, 1, 1, 1], arbres: 2, trous: 6, stock: [b(3)], ecart: 2, etoile: 1 },
  d4: { w: 6, h: 6, tuyaux: 1, files: [fois(4, 'x')], maisons: 'MM', lits: [2, 2], etoile: 1, arbres: 3, trous: 8, stock: [b(1), s(1), f(1)] },
  d5: { w: 6, h: 6, tuyaux: 1, files: [fois(4, 'x')], maisons: 'MM', lits: [2, 2], arbres: 4, trous: 6, stock: [b(1), f(3)], reparer: 1 },
  e1: { w: 6, h: 5, tuyaux: 1, files: [['x']], maisons: 'M', etoile: 1, arbres: 3, trous: 6, stock: [f(2)], bouton: 1, barriere: 3 },
  e2: { w: 6, h: 5, tuyaux: 1, files: [fois(5, 'x')], maisons: 'M', etoile: 1, arbres: 3, trous: 6, stock: [f(3)], bouton: 1, barriere: 7 },
  e3: { w: 6, h: 6, tuyaux: 1, files: [['x']], maisons: 'M', etoile: 1, arbres: 2, trous: 6, stock: [b(1), f(2)], bouton: 1, barriere: 2 },
  e4: { w: 6, h: 6, tuyaux: 1, files: [fois(2, 'x')], maisons: 'M', arbres: 3, trous: 6, stock: [f(3), s(1)], bouton: 1, barriere: 5, reparer: 1 },
  e5: { w: 7, h: 6, tuyaux: 2, files: [[T], fois(4, P)], maisons: 'MT', etoile: 1, arbres: 3, trous: 7, stock: [f(3)], bouton: 1, barriere: 2, plus: { interdit: { e: T } } },
  e6: { w: 7, h: 7, tuyaux: 1, files: [fois(15, 'x')], maisons: 'M', etoile: 1, arbres: 4, trous: 14, stock: [f(3), s(1)], bouton: 1, barriere: 9 },
};
const ri = (a, z) => a + Math.floor(Math.random() * (z - a + 1)), id = process.argv[2], X = FICHES[id], fin = Date.now() + 1000 * (process.argv[3] || 30), tot = X.stock.reduce((a, q) => a + q.n, 0), bons = [];
let vus = 0;
while (Date.now() < fin) {
  const g = Array.from({ length: X.h }, () => Array(X.w).fill('.')), met = (k, l) => { for (let i = 0; i < 50; i++) { const r = ri(0, X.h - 1), c = ri(0, X.w - 1); if (g[r][c] === '.') { g[r][c] = k; return; } } };
  for (let i = 0; i < X.trous; i++) met(' '); for (let i = 0; i < X.arbres; i++) met('A');
  for (let i = 0; i < X.tuyaux; i++) met('^>v<'[ri(0, 3)]); [...X.maisons].forEach(x => met(x)); if (X.etoile) met('*'); if (X.bouton) { met('b'); met(String(X.barriere)); }
  if (g[0].every(x => x === ' ') || g[X.h - 1].every(x => x === ' ')) continue;
  const n = plan({ plan: g.map(l => l.join('')), files: X.files.map(q => X.ecart ? { file: q, ecart: X.ecart } : q), lits: X.lits, stock: X.stock, ...(X.plus || {}) }), m = lire(n); vus++;
  // tout le sol doit être d'un seul tenant, à un saut près
  if (!(X.stock.some(q => q.t === 'saut'))) { const S = Object.keys(m.sol), v = new Set([S[0]]), L = [S[0]]; while (L.length) { const [r, c] = L.pop().split(',').map(Number); [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(([a, z]) => { const q = cle(r + a, c + z); if (m.sol[q] && !v.has(q)) { v.add(q); L.push(q); } }); } if (v.size < S.length) continue; }
  if (jouer(n, {}, m).ok) continue;
  const a = solutions(n, { plafond: 1500, max: tot }); if (a.court !== tot || a.abandon) continue;
  const p = a.trouve[0], st = neuf(m, p); let chocs = 0, t = 0, fait = null, app = 0; const lus = new Set(), pas = new Set(); while (!fait) { for (const q of battre(m, st)) { if (q.k === 'cogne') chocs++; if (q.k === 'avance' || q.k === 'saute') pas.add(q.a.join()); if (q.k === 'bouton') app++; } fait = bilan(n, m, st); t++; }
  if (X.chocs && chocs < X.chocs * X.files[0].length) continue; if (X.bouton && app < X.barriere) continue;
  let depart = null;
  if (X.reparer) { // on tourne un seul panneau ; il ne doit y avoir qu'une réparation
    const K = Object.keys(p), rep = [];
    for (const q of K) if (p[q].t !== 'saut') for (const d of [1, 2, 3]) {
      const faux = { ...p, [q]: { ...p[q], d: (p[q].d + d) % 4 } }; if (jouer(n, faux, m).ok) continue; let nb = 0;
      for (const z of K) if (p[z].t !== 'saut') for (const e of [0, 1, 2, 3]) if (e !== faux[z].d && jouer(n, { ...faux, [z]: { ...faux[z], d: e } }, m).ok) nb++;
      const atteints = K.length; if (nb === 1) rep.push([faux, q]);
    }
    if (!rep.length) continue; depart = rep[ri(0, rep.length - 1)];
  }
  const sans = X.etoile ? solutions(n, { etoile: false, plafond: 1500 }).court : tot;
  const c = solutions(n, { toutes: true, plafond: 3000, max: tot }).trouve.length;
  const score = pas.size * 1.5 + Math.min(chocs / X.files[0].length, 4) * 2 - c * 1.5 + (sans < tot ? 3 : 0) + Math.min(t, 30) * .2;
  bons.push({ score, g: n, plan: g.map(l => l.join('')), p: dit(p), c, sans, t, chocs, depart });
  bons.sort((x, y) => y.score - x.score); bons.length = Math.min(bons.length, 2);
}
console.log('== ' + id + ' (' + vus + ' essais)'); for (const o of bons) console.log(JSON.stringify(o.plan), '\n   ', o.p, '| solutions', o.c, 'sans étoile', o.sans, 'durée', o.t, 'chocs', o.chocs, o.depart ? '| départ ' + JSON.stringify(o.depart) : '');
