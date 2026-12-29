// Vérifie les tirages du duel, puis fait jouer des milliers de parties : qui calcule gagne-t-il vraiment plus que qui devine ?
import { creerDuel, tir, rejouer, auBord, rival, libre, replie, longueurs } from '../jeu/duel-regles.js'; import { dist } from '../jeu/physique.js';
const N = +process.argv[2] || 300, ar = x => Math.round(x * 10) / 10, vers = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random()); let faux = 0; const non = (...x) => { if (faux++ < 12) console.log('NON', ...x); }, vus = new Set();
for (let g = 1; g <= N; g++) { const T = creerDuel(g); vus.add(JSON.stringify([T.depart, T.trou, T.eau[0]])); const S = T.depart;
  for (const [n, a, L] of [['direct', T.angle, T.direct], ['rebond', T.angleRebond, T.rebond]]) { if (tir(T, S, a, ar(L)).fin !== 'trou') non(g, n, 'juste ne rentre pas'); for (const d of [-.1, .1]) if (tir(T, S, a, ar(L) + d).fin === 'trou') non(g, n, 'faux rentre'); for (const e of [-.012, .012]) if (tir(T, S, a + e, ar(L)).fin !== 'trou') non(g, n, 'visée trop serrée'); }
  for (const [n, L] of [['direct', T.direct], ['rebond', T.rebond]]) if (Math.abs(ar(L) - (T.trou[0] - S[0])) < .15) non(g, n, 'il suffit de compter'); const G = replie(T); if (Math.abs(dist(S, G) - T.rebond) > 1e-6 || Math.abs(dist(S, T.trou) - T.direct) > 1e-6) non(g, 'longueurs'); }
console.log(N, 'tirages', vus.size, 'différents', 'relais moyens', '| erreurs', faux);
const J = {
  'calcule, direct': (T, p) => libre(T, p, T.trou) || dist(p, T.depart) < .1 ? [vers(p, T.trou), ar(dist(p, T.trou))] : [vers(p, replie(T)), ar(dist(p, replie(T)))],
  'calcule, rebond': (T, p) => libre(T, p, T.trou) ? [vers(p, T.trou), ar(dist(p, T.trou))] : [vers(p, replie(T)), ar(dist(p, replie(T)))],
  'à deux coups, calcule le second': (T, p) => libre(T, p, T.trou) ? [vers(p, T.trou), ar(dist(p, T.trou))] : [vers(p, T.relais[0]), ar(dist(p, T.relais[0]) + gauss() * .7)],
  'devine, direct': (T, p) => { const L = dist(p, T.trou), d = libre(T, p, T.trou) || dist(p, T.depart) < .1 ? [T.trou, L] : [replie(T), dist(p, replie(T))]; return [vers(p, d[0]), ar(Math.max(.4, d[1] * (1 + gauss() * .1)))]; },
  'devine, à deux coups': (T, p) => { const c = libre(T, p, T.trou) ? T.trou : T.relais[0]; return [vers(p, c), ar(Math.max(.4, dist(p, c) * (1 + gauss() * .1)))]; },
  'au hasard': (T, p) => [vers(p, T.trou) + gauss() * .1, ar(1 + Math.random() * 17)]
};
const partie = (T, f) => { let p = T.depart, c = 0; while (c < 8) { c++; if (auBord(T, p)) return c; const s = f(T, p); if (s.pousse) return c; const R = tir(T, p, ...s); if (R.fin === 'trou') return c; if (R.fin === 'eau') c++; else p = rejouer(T, R.p); } return 8; };
for (const n in J) { let v = 0, e = 0, s = 0; const M = 1500; for (let k = 0; k < M; k++) { const g = 1 + k % 200, T = creerDuel(g), a = partie(T, J[n]), r = rival(T, k * 7 + 3), b = partie(T, (T, p) => { const c = r(p); return c.pousse ? c : [c.a, c.v]; }); s += a; if (a < b) v++; else if (a === b) e++; } console.log(n.padEnd(34), 'gagne', Math.round(v / M * 100) + ' %', 'égalité', Math.round(e / M * 100) + ' %', 'coups', (s / M).toFixed(2)); }
process.exit(faux ? 1 : 0);
