import { NIVEAUX as N, juger, simplifier } from './regles.js';
const e = (n, C) => { const r = juger(N[n], C); console.log(n + 1, JSON.stringify(C), r.ok ? 'OK à ' + r.t : r.dit.join(' ')); return r.ok; };
e(0, [[0,0]]); e(0, [[0,0],[6,10]]); e(0, [[0,0],[2,4],[3,4],[6,10]]); e(0, [[0,0],[2,4.5],[5,4.5],[8,10]]); e(0, [[0,0],[1,8]]); e(0, [[0,0],[3,4]]); e(0, [[0,0],[2,4],[5,4],[8,9]]); e(0, [[0,0],[2,4],[4,4],[8,10]]);
e(1, [[0,0],[6,10]]); e(1, [[0,0],[3,3],[6,3],[12,10]]); e(1, [[0,0],[3,3.5],[9,3.5],[12,10]]); e(1, [[0,0],[3,3],[8.5,3],[12,10]]); e(1,[[0,0],[12,10]]); e(1,[[0,0],[7,7],[9,7],[12,10]]);
e(2, [[0,10],[12,0]]); e(2, [[0,10],[2,7],[10.5,7],[12,0]]); e(2, [[0,10],[2,7],[11,7],[12,3]]); e(2, [[0,10],[2,7],[4.5,7],[7.5,3],[9,3],[11,0]]); e(2, [[0,10],[2,7],[4.5,7],[7.5,0]]); e(2,[[0,10],[2,7],[4.5,7],[9,2]]);
console.log(JSON.stringify(simplifier(Array.from({ length: 60 }, (_, i) => [i / 8, Math.min(4, i / 4) + Math.sin(i) * .08]))));
// Tracés au hasard : deviner ne doit pas suffire.
for (const n of [0, 1, 2]) { let g = 0; for (let k = 0; k < 20000; k++) { const C = [[0, N[n].depart]]; let t = 0; while (t < 12) { t = Math.min(12, t + .5 * (1 + Math.floor(Math.random() * 8))); C.push([t, Math.random() < .35 ? C.at(-1)[1] : Math.floor(Math.random() * 21) / 2]); } if (juger(N[n], C).ok) g++; } console.log('hasard', n + 1, (g / 200).toFixed(2) + ' %'); }
