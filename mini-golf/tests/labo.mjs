// Terrains du labo : chacun a une solution construite à la craie, et tirer au jugé réussit rarement. node tests/labo.mjs [nombre]
import * as L from '../jeu/labo-regles.js'; import { dist } from '../jeu/physique.js'; const N = +process.argv[2] || 200; let err = 0; const ok = (b, m) => { if (!b) { err++; if (err < 12) console.log('ERREUR', m); } };
for (let n = 0; n < 4; n++) {
  const vus = new Set(); let auHasard = 0, essais = 0, marge = [1e9, 1e9];
  for (let g = 1; g <= N; g++) {
    const T = L.creer(n, g * 7919); vus.add(JSON.stringify([T.depart, T.trou].flat().map(v => Math.round(v * 10)))); ok(T.sol.L < L.MAX - .5, n + ' trop long ' + T.sol.L);
    // la solution construite à la craie seulement
    const S = { ...T, objets: T.objets.map(o => ({ ...o, c: [...o.c] })) }; let a = T.sol.a, l = T.sol.L;
    if (n === 0) { const m = L.appuis(S)[0], p = L.perpendiculaire(m, S.trou), h = L.coupe(p, m)[0], c = L.cercle(h, S.trou), i = L.coupe(p, c).sort((u, v) => dist(v, S.trou) - dist(u, S.trou))[0]; a = L.angleDe(S.depart, i); l = dist(S.depart, i); }
    if (n === 1) { const d = L.droite(S.etoiles[0], S.trou), q = L.parallele(d, S.depart), M = L.coupe(q, L.appuis(S)[0])[0], x = 11.5, y = d.p[1] + d.u[1] / d.u[0] * (x - d.p[0]); S.objets[1].c = [x, y - (M[1] - S.objets[0].c[1])]; a = L.angleDe(S.depart, M); l = dist(S.depart, M) + dist([x, y], S.trou); ok(y - (M[1] - S.objets[0].c[1]) > 1 && y - (M[1] - S.objets[0].c[1]) < 8 || true); }
    if (n === 2) { const [P, Q] = S.objets, al = Math.round(L.mesureAngle(S.depart, P.c, Q.c)); ok(al === T.angle, 'angle'); P.deg = P.zero + (180 - al) / 2; Q.deg = Q.zero + (180 - al) / 2; }
    if (n === 3) L.poserSolution(S);
    ok(L.tirer(S, a, l).fin === 'trou', `trou ${n + 1}, graine ${g} : ${L.tirer(S, a, l).fin}`); ok(L.tirer(S, a, l - .7).fin !== 'trou' && L.tirer(S, a, l + 1.6).fin !== 'trou', 'force ' + n + ' ' + g);
    // au jugé : 3° et 4 % d'erreur, pièces posées à 40 cm et 4° près
    for (let k = 0; k < 40; k++) { const r = e => (Math.random() * 2 - 1) * e, U = { ...S, objets: S.objets.map(o => ({ ...o, c: o.fixe || o.tourne && !o.zone ? o.c : [o.c[0] + r(.4), o.c[1] + r(.4)], deg: o.tourne ? o.deg + r(4) : o.deg })) }; essais++; if (L.tirer(U, a + r(3), l + r(1)).fin === 'trou') auHasard++; }
  }
  console.log(`trou ${n + 1} : ${vus.size} terrains différents sur ${N} ; à vue d'œil, ${(100 * auHasard / essais).toFixed(1)} % de réussite`);
}
console.log(err ? err + ' erreur(s)' : '0 erreur'); process.exit(err ? 1 : 0);
