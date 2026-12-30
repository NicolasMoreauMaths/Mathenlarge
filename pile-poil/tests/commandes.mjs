// node tests/commandes.mjs [nombre] : toutes les commandes se réussissent, et couper au jugé ou au hasard ne marche presque jamais
import * as C from '../jeu/commandes.js'; import { trait, ecart, dist } from '../jeu/coupe.js'; const N = +process.argv[2] || 150; let err = 0;
for (const id in C.COMMANDES) for (const d of [0, 1]) {
  const t0 = Date.now(), vus = new Set(); let ha = 0, n = 0; for (let g = 1; g <= N; g++) { const T = C.creer(id, g * 7919 + d, d), R = C.juger(T, T.sol); vus.add(JSON.stringify([T.clients, T.points.length, T.contour, T.cerises])); if (!R.juste) { err++; console.log('ERREUR', id, g); } if (Math.abs(T.clients.reduce((s, c) => s + c.q, 0) - 1) > 1e-6) { err++; console.log('ERREUR somme', id); } if (T.sol.length > T.coups) { err++; console.log('ERREUR coups', id); }
    // au hasard, mais sans bêtise : le bon nombre de coups, entre deux points de crème éloignés
    for (let k = 0; k < 20; k++) { const h = C.hasard(g * 100 + k), S = []; for (let i = 0; i < T.coups; i++) { let t = null; for (let e = 0; e < 60 && !t; e++) { const a = T.plante || T.milieu || (id === 'sommet' ? T.contour[2] : h.p(T.points)), b = h.p(T.points); if (dist(a, b) > 4) { t = trait(a, b, !!T.milieu); if (T.cerises.some(c => ecart(c, t) < .42)) t = null; } } if (t) S.push(t); } n++; if (C.juger(T, S).juste) ha++; } }
  console.log(`${id.padEnd(10)} ${d}  ${String(vus.size).padStart(3)} différentes  au hasard ${(100 * ha / n).toFixed(1).padStart(4)} %  ${Date.now() - t0} ms`);
} console.log(err ? err + ' erreur(s)' : '0 erreur'); process.exit(err ? 1 : 0);
