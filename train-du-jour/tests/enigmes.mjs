// Une année d'énigmes pour chaque classe et chaque voyage : existe, se réussit, une seule réponse. node tests/enigmes.mjs
import { CLASSES, parcourir, voisines } from '../moteur.js';
import { voyage, typeDuJour, rencontre, peut } from '../voyages.js';
let pb = 0, n = 0; const dire = (...a) => { pb++; if (pb < 30) console.log('PROBLÈME', ...a); }, ent = Number.isInteger, TYPES = ['voie', 'croisement', 'pont', 'triage', 'tunnel', 'record'];
const chemin = (e, S) => S[0] === e.a && S[S.length - 1] === e.b && S.every((x, i) => !i || voisines(x, S[i - 1])) && new Set(S).size === S.length && !S.some(x => e.obstacles.some(o => o.c === x));
const ESSAI = {
  voie(e) { const r = parcourir(e, e.solution); return !r.rate && r.v === e.arrivee && chemin(e, e.solution) && r.H.every(h => ent(h.apres) && h.apres > 0); },
  record(e) { const r = parcourir(e, e.solution); return !r.rate && r.v === e.max && e.seuil < e.max && e.seuil > e.depart && chemin(e, e.solution); },
  croisement(e) { const R = []; if (e.p !== undefined) { for (let x = 1; x < e.D; x++) if (rencontre(e, x).ok) R.push(x); return R.length === 1 && R[0] === e.p; } for (let x = 0; x < 90; x++) if (rencontre(e, x).ok) R.push(x); return R.length === 1 && R[0] === e.dep; },
  pont(e) { const r = e.releve; return e.sol.reduce((s, j) => s + e.P[j], 0) === e.G && (!r || Math.abs(r.OA / r.OC * r.CD - e.G / 10) < 1e-9); },
  triage(e) { const s = [e.rang.slice(), [], [], []]; for (const [d, a] of e.sol) { if (!peut(e, s, d, a)) return false; s[a].push(s[d].pop()); } return s[3].join() === '0,1,2,3,4,5' && new Set(e.W.map(w => w.v)).size === 6; },
  tunnel(e) { const S = (e.sol + e.av) * e.m + e.p + e.ap; return Math.abs(S - e.arrivee) < 1e-9 && e.sol > 0 && e.vus.every(([x, y]) => Math.abs(e.f(x) - y) < 1e-9); }
};
for (const c of CLASSES) for (const t of TYPES) { let pire = 0, vus = new Set();
  for (let j = 0; j < 365; j++) { const d = new Date(Date.UTC(2027, 0, 1 + j, 12)).toISOString().slice(0, 10), jt = typeDuJour(d); if (jt !== t && jt !== 'choix') continue; const t0 = performance.now(); let e; try { e = voyage(d, c, t); } catch (x) { dire(d, c, t, x.message); continue; } pire = Math.max(pire, performance.now() - t0); n++;
    if (!ESSAI[t](e)) dire(d, c, t, JSON.stringify(e)); const s = JSON.stringify(e, (k, v) => k === 'date' || k === 'obstacles' ? undefined : v); vus.add(s); }
  if (vus.size < 100) dire(c, t, 'trop de doublons');
  console.log(c, t, vus.size, 'différentes, plus lent', pire.toFixed(0) + ' ms'); }
console.log(n, 'énigmes,', pb, 'problème(s)');
