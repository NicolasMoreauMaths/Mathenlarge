// Une année d'énigmes pour chaque classe : existe, se réussit, ne se devine pas. node tests/enigmes.mjs
import { enigme, CLASSES, parcourir, voisines } from '../moteur.js';
let pb = 0, n = 0; const dire = (...a) => { pb++; console.log('PROBLÈME', ...a); };
for (const c of CLASSES) { let tr = 0, ju = 0, t0 = performance.now(), pire = 0;
  for (let j = 0; j < 365; j++) { const d = new Date(Date.UTC(2027, 0, 1 + j, 12)).toISOString().slice(0, 10), t = performance.now(), e = enigme(d, c); pire = Math.max(pire, performance.now() - t); if (!e) { dire(d, c, 'pas d’énigme'); continue; } n++; tr += e.trajets; ju += e.justes;
    const S = e.solution, r = parcourir(e, S); if (r.rate || r.v !== e.arrivee) dire(d, c, 'solution fausse'); if (S[0] !== e.a || S[S.length - 1] !== e.b || S.some((x, i) => i && !voisines(x, S[i - 1])) || new Set(S).size !== S.length || S.some(x => e.obstacles.some(o => o.c === x))) dire(d, c, 'chemin impossible'); if (r.H.some(h => h.apres < 1 || !Number.isInteger(h.apres))) dire(d, c, 'voyageurs non entiers'); if (JSON.stringify(enigme(d, c)) !== JSON.stringify(e)) dire(d, c, 'change d’un appel à l’autre'); }
  console.log(c, 'trajets possibles', (tr / 365).toFixed(1), 'justes', (ju / 365).toFixed(2), 'plus lent', pire.toFixed(1) + ' ms'); }
console.log(n, 'énigmes,', pb, 'problème(s)');
