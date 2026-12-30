// Le labo (essai) : on construit à la craie, on pose ses miroirs et ses portails, puis on tire. Ici : les terrains, le coup, la géométrie. Rien d'affiché, tout se teste.
import { hasard } from './trous.js'; import { simuler, refleter, cotes, dist, dansPoly } from './physique.js';
export const MAX = 25, RAYON = .17, R_ETOILE = .26;   // 100 % de puissance : 25 m. Le trou et les étoiles sont petits : à l'œil, on les manque souvent.
const rad = d => d * Math.PI / 180, dir = a => [Math.cos(rad(a)), Math.sin(rad(a))], va = (p, a, l) => [p[0] + dir(a)[0] * l, p[1] + dir(a)[1] * l], rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export const angleDe = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
export const bouts = o => { const d = o.type === 'portail' ? 90 : o.deg; return [va(o.c, d, o.L / 2), va(o.c, d + 180, o.L / 2)]; };
export const image = (p, o) => refleter(p, ...bouts(o));
const entre = (h, a, b) => a + h() * (b - a), ent = (h, a, b) => a + Math.floor(h() * (b - a + 1)), signe = h => h() < .5 ? -1 : 1, dixieme = p => p.map(v => Math.round(v * 10) / 10);

/* ── Les quatre trous. sol : une façon de réussir (il y en a d'autres), pour les tests et l'indice. ── */
const T1 = h => {
  const m = { type: 'miroir', fixe: true, c: dixieme([entre(h, 7.6, 9.4), 7.7]), deg: signe(h) * ent(h, 5, 12), L: 9 }, depart = dixieme([entre(h, 1.4, 3.2), entre(h, 1.2, 3.6)]), trou = dixieme([entre(h, 13.4, 15.6), entre(h, 1.2, 3.6)]);
  const T = { nom: 'Le miroir', classe: '6e', salle: rect(0, 0, 17, 9), blocs: [rect(7.7, 0, 8.9, 4.6)], depart, trou, objets: [m], etoiles: [] }, i = image(trou, m);
  return { ...T, images: [[1, 0], [16, Math.max(i[1], image(depart, m)[1]) + .6]], sol: { objets: [], a: angleDe(depart, i), L: dist(depart, i) } };
};
const T2 = h => {
  const depart = dixieme([1.3, entre(h, 2, 7)]), a = signe(h) * ent(h, 10, 27), M = va(depart, a, 5.7 / dir(a)[0]), off = signe(h) * entre(h, .32, .52), A = [7, M[1] - off], B = [entre(h, 11, 12), entre(h, 1.6, 7.4)], N = [B[0], B[1] + off], S = va(N, a, (14.1 - N[0]) / dir(a)[0]), trou = va(N, a, (18.3 - N[0]) / dir(a)[0]);
  if ([M, S, trou, N].some(p => p[1] < .9 || p[1] > 8.1) || A[1] < 1.2 || A[1] > 7.8) return null; const y = B[1] > 4.5 ? entre(h, 1.3, B[1] - 1.8) : entre(h, B[1] + 1.8, 7.7);
  return { nom: 'Le portail', classe: '4e', salle: rect(0, 0, 20, 9), eau: [[8, 0, 9.9, 9]], depart, trou, etoiles: [S], objets: [{ type: 'portail', c: A, L: 1.8, fixe: true }, { type: 'portail', c: [11.4, y], L: 1.8, zone: [10.7, 1, 12.4, 8] }], sol: { objets: [, B], a, L: dist(depart, M) + dist(N, trou) } };
};
const T3 = h => {
  const a = ent(h, 0, 5), depart = dixieme([1.5, entre(h, 1.5, 2.2)]), P = va(depart, a, entre(h, 6, 7.4)), al = 2 * ent(h, 34, 55), b = a + 180 - al, Q = va(P, b, entre(h, 5, 5.8)), trou = va(Q, a, entre(h, 5, 6)), k = (180 - al) / 2; if (trou[0] > 16.2 || trou[1] > 9.2 || Q[1] > 8.6 || trou[0] < 11) return null;
  const y = 4.7, x = P[0] + (y - P[1]) / Math.tan(rad(b)), sx = Q[0] + 1.6 + h();
  return { nom: 'Le périscope', classe: '3e', salle: rect(0, 0, 17, 10), blocs: [rect(0, y - .35, x - 1.1, y + .35), rect(x + 1.1, y - .35, 17, y + .35)], sable: [[sx, 5.05, sx + 2, 10]], depart, trou, etoiles: [], objets: [{ type: 'miroir', c: P, deg: a, L: 1.9, zero: a, tourne: true }, { type: 'miroir', c: Q, deg: a, L: 1.9, zero: a, tourne: true }], lignes: [[depart, P], [Q, trou]], angle: al,
    sol: { objets: [], deg: [a + k, a + k], a, L: dist(depart, P) + dist(P, Q) + dist(Q, trou) + 2 / dir(a)[0] } };
};
const T4 = h => {
  const depart = dixieme([1.4, entre(h, 2.5, 8.5)]), a = signe(h) * ent(h, 6, 22), t = x => (x - depart[0]) / dir(a)[0], S1 = va(depart, a, t(entre(h, 3.4, 4.4))), M = va(depart, a, t(6.6)), off = signe(h) * entre(h, .25, .5), A = [6.6, M[1] - off], B = [entre(h, 10.6, 11.6), entre(h, 2, 9)], N = [B[0], B[1] + off], u = x => (x - N[0]) / dir(a)[0], S2 = va(N, a, u(entre(h, 13.2, 14))), P = va(N, a, u(16.8)), haut = P[1] > 5.5 ? -1 : 1, trou = [entre(h, 13.4, 15.4), P[1] + haut * entre(h, 3.4, 4.6)];
  if ([S1, M, N, S2, P, trou].some(p => p[1] < 1 || p[1] > 10) || A[1] < 1.2 || A[1] > 9.8) return null; const k = (a + angleDe(P, trou)) / 2;
  return { nom: 'La machine', classe: '3e', salle: rect(0, 0, 19, 11), eau: [[7.6, 0, 9.6, 11]], depart, trou, etoiles: [S1, S2], objets: [{ type: 'portail', c: A, L: 1.8, fixe: true }, { type: 'portail', c: [11, B[1] > 5.5 ? 2.2 : 8.8], L: 1.8, zone: [10.4, 1, 12.2, 10] }, { type: 'miroir', c: [15.4, 5.5], deg: 90, L: 1.9, zero: 0, tourne: true, zone: [12.8, .9, 18.2, 10.1] }], sol: { objets: [, B, P], deg: [, , k], a, L: dist(depart, M) + dist(N, P) + dist(P, trou) } };
};
export const TROUS = [T1, T2, T3, T4];

/** La piste telle que la balle la voit : murs, miroirs et portails à leur place du moment */
export function piste(T) {
  const M = T.objets.flatMap((o, i) => o.type === 'miroir' ? [Object.assign(bouts(o), { miroir: i })] : []), P = T.objets.filter(o => o.type === 'portail');
  return { ...T, r: RAYON, murs: [...cotes(T.salle), ...(T.blocs || []).flatMap(cotes), ...M], tunnels: P.length === 2 ? [{ a: bouts(P[0]), v: [P[1].c[0] - P[0].c[0], P[1].c[1] - P[0].c[1]] }] : [] };
}
const surSegment = (p, a, b) => { const L = dist(a, b) || 1e-9, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], t = (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]; return { t, e: Math.abs((p[0] - a[0]) * u[1] - (p[1] - a[1]) * u[0]), L }; };
/** Les étoiles touchées le long du chemin, dans l'ordre des morceaux du trajet */
export const touchees = (T, R) => T.etoiles.map(p => R.pas.findIndex(s => { if (s.type !== 'roule') return false; const q = surSegment(p, s.de, s.a); return q.e < R_ETOILE && q.t > -.05 && q.t < q.L + .05; }));
/** Le coup. a en degrés, L en mètres. Tant qu'il manque une étoile, le trou reste fermé et la balle passe dessus. */
export function tirer(T, a, L) { const Q = piste(T); let R = simuler(Q, T.depart, rad(a), L + .12), e = touchees(T, R); if (R.fin === 'trou' && e.some(i => i < 0)) { R = simuler({ ...Q, trou: [1e6, 1e6] }, T.depart, rad(a), L); e = touchees(T, R); R.ferme = true; } R.etoiles = e; return R; }
/** Le laser : ce qu'il touche en premier, et ce qu'il lui reste de portée au-delà */
export function laser(T, a, L) { const R = simuler({ ...piste(T), trou: [1e6, 1e6] }, T.depart, rad(a), L), s = []; let l = 0, bout = [...T.depart], use = 0; for (const q of R.pas) { if (q.type !== 'roule') break; s.push(q); const d = dist(q.de, q.a); l += d; use += d * q.k; bout = q.a; } const arret = R.pas.find(q => q.type !== 'roule'); return { bout, l, reste: Math.max(0, L - use), arret: arret && L - use > .02 ? arret.type : null }; }
/** Met les pièces à la place de la solution */
export function poserSolution(T) { T.objets.forEach((o, i) => { if (T.sol.objets[i]) o.c = [...T.sol.objets[i]]; if (T.sol.deg?.[i] != null) o.deg = T.sol.deg[i]; }); }
export function creer(n, graine) { for (let g = graine; ; g = (g * 16807 + 11) % 2147483647) { const T = TROUS[n](hasard(g)); if (!T) continue; const Q = { ...T, objets: T.objets.map(o => ({ ...o })) }; if (tirer(Q, Q.sol.a, Q.sol.L).fin === 'trou' && n) continue; poserSolution(Q); const R = tirer(Q, Q.sol.a, Q.sol.L); if (R.fin !== 'trou' || n === 0 && R.pas.filter(s => s.type === 'mur').length !== 1 || [T.depart, T.trou].some(p => !dansPoly(p, T.salle))) continue; return { ...T, graine, n }; } }

/* ── La craie : droites, cercles, et les points où ils se coupent ── */
export const droite = (a, b) => { const L = dist(a, b); return { g: 'droite', p: [...a], u: [(b[0] - a[0]) / L, (b[1] - a[1]) / L], a: [...a], b: [...b] }; };
export const perpendiculaire = (d, p) => ({ g: 'droite', p: [...p], u: [-d.u[1], d.u[0]] }), parallele = (d, p) => ({ g: 'droite', p: [...p], u: [...d.u] }), cercle = (c, p) => ({ g: 'cercle', c: [...c], r: dist(c, p) });
export const projete = (p, d) => { const t = (p[0] - d.p[0]) * d.u[0] + (p[1] - d.p[1]) * d.u[1]; return [d.p[0] + d.u[0] * t, d.p[1] + d.u[1] * t]; };
export const ecart = (p, o) => o.g === 'cercle' ? Math.abs(dist(p, o.c) - o.r) : dist(p, projete(p, o));
export function coupe(a, b) {
  if (a.g === 'cercle' && b.g === 'droite') return coupe(b, a);
  if (a.g === 'droite' && b.g === 'droite') { const D = a.u[0] * b.u[1] - a.u[1] * b.u[0]; if (Math.abs(D) < 1e-6) return []; const t = ((b.p[0] - a.p[0]) * b.u[1] - (b.p[1] - a.p[1]) * b.u[0]) / D; return [[a.p[0] + a.u[0] * t, a.p[1] + a.u[1] * t]]; }
  if (a.g === 'droite') { const h = projete(b.c, a), e = b.r ** 2 - dist(h, b.c) ** 2; if (e < 0) return []; const t = Math.sqrt(e); return [t, -t].map(k => [h[0] + a.u[0] * k, h[1] + a.u[1] * k]); }
  const d = dist(a.c, b.c); if (d < 1e-6 || d > a.r + b.r || d < Math.abs(a.r - b.r)) return []; const x = (d * d + a.r ** 2 - b.r ** 2) / 2 / d, y = Math.sqrt(Math.max(0, a.r ** 2 - x * x)), u = [(b.c[0] - a.c[0]) / d, (b.c[1] - a.c[1]) / d]; return [y, -y].map(k => [a.c[0] + u[0] * x - u[1] * k, a.c[1] + u[1] * x + u[0] * k]);
}
/** Les droites déjà là : les miroirs, les portails */
export const appuis = T => T.objets.map((o, i) => ({ ...droite(...bouts(o)), objet: i }));
/** Les points sur lesquels la craie s'accroche */
export function reperes(T, craie) {
  const P = [T.depart, T.trou, ...T.etoiles, ...T.objets.flatMap(o => o.type === 'miroir' && o.fixe ? bouts(o) : [o.c]), ...craie.flatMap(c => c.a ? [c.a, c.b] : c.c ? [c.c] : [])].map(p => ({ p, donne: true })), L = [...craie.filter(c => c.g !== 'angle'), ...appuis(T)], V = T.vue || [-3, -3, 23, 20];
  for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) { if (L[i].objet != null && L[j].objet != null) continue; for (const p of coupe(L[i], L[j])) { if ([L[i], L[j]].some(d => d.objet != null && dist(p, T.objets[d.objet].c) > T.objets[d.objet].L / 2 + (T.objets[d.objet].fixe && d.g ? 9 : 0))) continue; if (p[0] > V[0] && p[0] < V[2] && p[1] > V[1] && p[1] < V[3]) P.push({ p }); } }
  return P;
}
export const mesureAngle = (a, s, b) => { let d = Math.abs(angleDe(s, a) - angleDe(s, b)) % 360; return d > 180 ? 360 - d : d; };
