/* Invente des terrains au hasard pour un niveau « poser » et ne garde que ceux où la nouveauté est obligatoire.
   node inventer.mjs <niveau> [secondes] */
import { plan, P, C, E, T, fois } from '../niveaux.js'; import { lire, jouer, cle, DIRS } from '../moteur.js'; import { toutes, jouerEnDetail, NOTION } from './solutions.mjs'; import { dit, solutions } from './chercher.mjs';
const f = n => ({ t: 'fleche', n }), b = n => ({ t: 'bascule', n });
const FICHES = {
  a4: { w: 6, h: 5, files: [fois(3, 'x'), fois(3, 'x')], maisons: 'M', arbres: 3, trous: 6, stock: [f(2)], bien: (n, L) => L.every(x => !Object.keys(x.chocs).length) },
  b3: { w: 6, h: 5, files: [fois(3, 'x')], maisons: 'M', arbres: 3, trous: 7, sauts: 1, stock: [f(1)], bien: (n, L) => L.every(x => x.chocs[0] === 1) },
  b3b: { niveau: 'b3', w: 6, h: 5, files: [fois(3, 'x')], maisons: 'M', arbres: 3, trous: 7, sauts: 1, stock: [f(2)], bien: (n, L) => L.every(x => x.chocs[0] <= 2) },
  b2: { w: 6, h: 5, files: [fois(3, E), fois(3, P)], maisons: 'M', arbres: 2, trous: 6, stock: [f(3)], plus: { baignade: [E] }, bien: (n, L, nu) => nu.s.betes.every(q => (q.e === E) === (q.etat !== 'eau')) },
  b5: { w: 6, h: 6, files: [[P], [C]], maisons: 'M', arbres: 3, trous: 7, stock: [f(3)], plus: { ordre: [P, C] }, bien: (n, L) => { if (L.some(x => x.nb < 3)) return false; const l = toutes({ ...n, ordre: null }, 4000).L; return l.some(x => x.nb <= 2 && x.s.ordre[0] === C && Object.keys(x.chocs).length === 0); } },
  d1: { w: 6, h: 5, files: [fois(4, 'x')], maisons: 'MM', lits: [2, 2], arbres: 3, trous: 7, stock: [b(1)], bien: (n, L) => L.every(x => !Object.keys(x.chocs).length) && !toutes({ ...n, stock: [f(1)] }, 4000).L.length },
  e2: { w: 6, h: 5, files: [fois(5, 'x')], maisons: 'M', arbres: 3, trous: 6, stock: [f(3)], bouton: 1, barriere: 7, bien: () => true },
  e3: { w: 6, h: 6, files: [['x']], maisons: 'M', arbres: 3, trous: 8, stock: [b(1), f(2)], bouton: 1, barriere: 2, bien: () => true },
};
// le couloir du tigre est donné, à gauche ; on cherche un terrain où le chemin le plus court des poussins évite le bouton (le tigre resterait enfermé)
FICHES.e5 = { w: 5, h: 5, couloir: ['v ', '. ', '2 ', 'T ', '. '], files: [[T], fois(4, P)], tuyaux: 1, maisons: 'M', arbres: 3, trous: 4, stock: [f(3)], bouton: 1, plus: { interdit: { e: T } }, large: 6000, iles: 1, bien: (n, L) => L.every(x => x.nb === 3) && toutes({ ...n, barrieres: [] }, 6000).L.some(x => x.nb <= 2 && x.appuis === 0) };
FICHES.e6 = { w: 7, h: 7, files: [fois(15, 'x')], maisons: 'M', arbres: 4, trous: 15, stock: [f(3), { t: 'saut', n: 1 }], bouton: 1, barriere: 9, large: 9000, iles: 1, bien: (n, L) => L.every(x => Object.values(x.p).some(q => q.t === 'saut')) };
/* niveaux « réparer » : on part d'une solution où chaque panneau sert, on en tourne un ; une seule réparation possible */
const c = (e, n) => ({ t: 'couleur', e, n });
FICHES.c6 = { w: 6, h: 5, files: [[P, C, P, C]], maisons: 'PC', arbres: 3, trous: 6, stock: [c(P, 2), c(C, 2)], reparer: 1 };
FICHES.d5 = { w: 6, h: 6, files: [fois(4, 'x')], maisons: 'MM', lits: [2, 2], arbres: 4, trous: 8, stock: [b(1), f(3)], reparer: 1, garde: x => Object.keys(x.p).some(k => x.p[k].t === 'bascule' && x.lus[k] === 4) && !x.plein };
const ri = (a, z) => a + Math.floor(Math.random() * (z - a + 1)), id = process.argv[2], X = FICHES[id], fin = Date.now() + 1000 * (process.argv[3] || 30), tot = X.stock.reduce((a, q) => a + q.n, 0), bons = []; let vus = 0;
while (Date.now() < fin) {
  const g = Array.from({ length: X.h }, () => Array(X.w).fill('.')), met = k => { for (let i = 0; i < 50; i++) { const r = ri(0, X.h - 1), c = ri(0, X.w - 1); if (g[r][c] === '.') { g[r][c] = k; return; } } };
  for (let i = 0; i < X.trous; i++) met(' '); for (let i = 0; i < X.arbres; i++) met('A'); X.files.slice(0, X.tuyaux || 9).forEach(() => met('^>v<'[ri(0, 3)])); [...X.maisons].forEach(met); if (!X.reparer) met('*'); for (let i = 0; i < (X.sauts || 0); i++) met('s'); if (X.bouton) { met('b'); if (X.barriere) met(String(X.barriere)); }
  if (X.couloir) g.forEach((l, r) => l.unshift(...X.couloir[r]));
  const n = plan({ plan: g.map(l => l.join('')), files: X.files, lits: X.lits, stock: X.stock, ...(X.plus || {}) }), m = lire(n); vus++;
  if (n.tuyaux.some(t => { const k = (g[t.r + DIRS[t.d][0]] || [])[t.c + DIRS[t.d][1]], sud = (g[t.r + 1] || [])[t.c]; return k !== '.' || sud === 'A' || sud === 'M'; })) continue; // on voit sortir les animaux, sur une case libre
  if ([...n.maisons, ...n.etoiles].some(q => (g[q.r + 1] || [])[q.c] === 'A')) continue; // rien de haut devant la maison ou l'étoile
  const S = Object.keys(m.sol), v = new Set([S[0]]), F = [S[0]]; while (F.length) { const [r, c] = F.pop().split(',').map(Number); DIRS.forEach(([a, z]) => { const q = cle(r + a, c + z); if (m.sol[q] && !v.has(q)) { v.add(q); F.push(q); } }); } if (v.size < S.length && !X.iles) continue;
  if (jouer(n, {}, m).ok) continue;
  if (X.reparer) {
    const a = solutions(n, { plafond: 1200, max: tot }); if (a.court !== tot || a.abandon) continue; const x = jouerEnDetail(n, m, a.trouve[0]), p = x.p, rep = []; if (Object.keys(x.lus).length < tot || (X.garde && !X.garde(x))) continue;
    for (const q in p) for (const d of [1, 2, 3]) { const faux = { ...p, [q]: { ...p[q], d: (p[q].d + d) % 4 } }; if (jouer(n, faux, m).ok) continue; let nb = 0; for (const z in p) for (const e of [0, 1, 2, 3]) if (e !== faux[z].d && jouer(n, { ...faux, [z]: { ...faux[z], d: e } }, m).ok) nb++; if (nb === 1) rep.push([faux, q]); }
    if (!rep.length) continue; const [depart, q] = rep[ri(0, rep.length - 1)]; bons.push({ score: x.pas.size, plan: g.map(l => l.join('')), t: x.t, L: [dit(p), 'faussé ' + q, JSON.stringify(depart)], nu: '' }); bons.sort((x, y) => y.score - x.score); bons.length = Math.min(bons.length, 3); continue;
  }
  if (X.large) { const a = solutions(n, { plafond: 1500, max: tot }); if (a.court !== tot || a.abandon || !NOTION[id][1](jouerEnDetail(n, m, a.trouve[0]), n)) continue; }
  const nu = jouerEnDetail(n, m, {}), { L, abandon } = toutes(n, X.large || (id === 'e3' ? 12000 : 2500)), et = L.filter(x => x.etoile); if (abandon || !et.length || Math.min(...et.map(x => x.nb)) !== tot) continue;
  if (!L.every(x => NOTION[X.niveau || id][1](x, n)) || !X.bien(n, L, nu)) continue;
  const e = et[0], score = e.pas.size * 1.5 - L.length * 2 - Math.abs(e.t - 16) * .2;
  bons.push({ score, plan: g.map(l => l.join('')), t: e.t, L: L.map(x => (x.etoile ? '*' : '') + dit(x.p)), nu: nu.cause }); bons.sort((x, y) => y.score - x.score); bons.length = Math.min(bons.length, 3);
}
console.log('== ' + id + ' (' + vus + ' essais)'); for (const o of bons) console.log(o.plan.map(l => '   |' + l + '|').join('\n') + '\n  ', o.L.slice(0, 5).join('  /  '), '| durée', o.t, '| sans rien :', o.nu);
