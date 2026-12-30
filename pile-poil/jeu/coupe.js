// La découpe. Un gâteau est un ensemble de cases convexes ; un coup de couteau partage les cases ; une part est un groupe de cases qui se touchent encore.
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), aire = c => { let s = 0; for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length]; s += a[0] * b[1] - a[1] * b[0]; } return s / 2; };
export const centre = c => { let s = 0, x = 0, y = 0; for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length], k = a[0] * b[1] - a[1] * b[0]; s += k; x += (a[0] + b[0]) * k; y += (a[1] + b[1]) * k; } return [x / 3 / s, y / 3 / s]; };
const E = 1e-6, cle = p => Math.round(p[0] * 1e4) + ',' + Math.round(p[1] * 1e4);
/** Un trait de a vers b, prolongé des deux côtés ; demi : seulement à partir de a (les parts d'une tarte) */
export const trait = (a, b, demi = false) => { const L = dist(a, b); return { p: [...a], u: [(b[0] - a[0]) / L, (b[1] - a[1]) / L], demi }; };
const cote = (p, t) => (p[0] - t.p[0]) * t.u[1] - (p[1] - t.p[1]) * t.u[0], avance = (p, t) => (p[0] - t.p[0]) * t.u[0] + (p[1] - t.p[1]) * t.u[1];
export const ecart = (p, t) => { const s = avance(p, t); return t.demi && s < 0 ? dist(p, t.p) : Math.abs(cote(p, t)); };
/** Partage les cases le long du trait */
export function couper(cases, t) {
  const S = []; for (const c of cases) {
    const d = c.map(p => { const v = cote(p, t); return Math.abs(v) < E ? 0 : v; }); if (!d.some(v => v > 0) || !d.some(v => v < 0)) { S.push(c); continue; }
    const g = [], h = [], X = []; for (let i = 0; i < c.length; i++) { const j = (i + 1) % c.length; if (d[i] >= 0) g.push(c[i]); if (d[i] <= 0) h.push(c[i]); if (d[i] === 0) X.push(c[i]); if (d[i] * d[j] < 0) { const k = d[i] / (d[i] - d[j]), p = [c[i][0] + (c[j][0] - c[i][0]) * k, c[i][1] + (c[j][1] - c[i][1]) * k]; g.push(p); h.push(p); X.push(p); } }
    if (t.demi && !X.some(p => avance(p, t) > E * 10)) { S.push(c); continue; } S.push(...[g, h].filter(q => q.length > 2 && Math.abs(aire(q)) > 1e-7));
  } return S;
}
/** Les parts : cases reliées par un bord qu'aucun trait n'a coupé */
export function parts(cases, traits) {
  const bord = {}, g = cases.map((_, i) => i), racine = i => g[i] === i ? i : g[i] = racine(g[i]); cases.forEach((c, i) => { for (let k = 0; k < c.length; k++) { const a = c[k], b = c[(k + 1) % c.length], n = [cle(a), cle(b)].sort().join('|'); (bord[n] ??= []).push([i, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]]); } });
  for (const n in bord) { const B = bord[n]; if (B.length === 2 && !traits.some(t => ecart(B[0][1], t) < 1e-4)) g[racine(B[0][0])] = racine(B[1][0]); }
  const P = {}; cases.forEach((c, i) => { (P[racine(i)] ??= []).push(c); }); return Object.values(P).map(cs => { const A = cs.reduce((s, c) => s + aire(c), 0), m = [0, 0]; cs.forEach(c => { const q = centre(c), a = aire(c); m[0] += q[0] * a / A; m[1] += q[1] * a / A; }); return { cases: cs, aire: A, m }; }).sort((a, b) => a.m[0] - b.m[0]);
}
export const dansCase = (p, c) => c.every((a, i) => { const b = c[(i + 1) % c.length]; return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > -1e-6; }), dansPart = (p, q) => q.cases.some(c => dansCase(p, c));
/** Le contour d'une part, sans les points alignés (pour reconnaître un triangle) */
export function contour(q) {
  const n = {}, B = {}; q.cases.forEach(c => c.forEach((a, k) => { const b = c[(k + 1) % c.length], i = [cle(a), cle(b)].sort().join('|'); n[i] = (n[i] || 0) + 1; B[i] = [a, b]; })); const s = {}; let d = null; for (const i in B) if (n[i] === 1) { s[cle(B[i][0])] = B[i]; d ??= B[i]; } const C = []; let e = d; for (let k = 0; k < 400 && e; k++) { C.push(e[0]); e = s[cle(e[1])]; if (e === d) break; }
  return C.filter((p, i) => { const a = C[(i + C.length - 1) % C.length], b = C[(i + 1) % C.length]; return Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) > 1e-4; });
}
export function semblables(A, B) { if (A.length !== B.length) return false; const L = C => { const l = C.map((p, i) => dist(p, C[(i + 1) % C.length])).sort((a, b) => a - b); return l.map(v => v / l.at(-1)); }, a = L(A), b = L(B); return a.every((v, i) => Math.abs(v - b[i]) < .02); }

/** Qui reçoit quoi ? Une façon de contenter tout le monde si elle existe ; sinon la plus proche. Une part peut aller avec d'autres dans la même assiette. */
export function servir(P, clients, total, cerises, tol, forme) {
  const A = P.map(p => p.aire / total), K = P.map(p => cerises.filter(c => dansPart(c, p)).length), n = clients.length, O = P.map((_, i) => i).sort((a, b) => A[b] - A[a]), vus = P.length > 14 ? 14 : P.length, R = Array(P.length).fill(-1), bon = (j, a, k) => Math.abs(a - clients[j].q) <= tol && (clients[j].cer == null || clients[j].cer === k);
  const f = P.map(p => clients.map(c => !c.forme || semblables(contour(p), forme))); let tours = 0;
  const va = (i, a, k) => { if (++tours > 60000) return false; if (i === P.length) return clients.every((_, j) => bon(j, a[j], k[j])); const q = O[i], essai = {}; for (let j = 0; j < n; j++) { const s = a[j].toFixed(5) + clients[j].q + clients[j].cer + clients[j].forme; if (essai[s]) continue; essai[s] = 1; if (!f[q][j] || a[j] + A[q] > clients[j].q + tol || clients[j].cer != null && k[j] + K[q] > clients[j].cer) continue; a[j] += A[q]; k[j] += K[q]; R[q] = j; if (va(i + 1, a, k)) return true; a[j] -= A[q]; k[j] -= K[q]; } return false; };
  const a = Array(n).fill(0), k = Array(n).fill(0), juste = P.length >= n && vus === P.length && va(0, a, k);
  if (!juste) { a.fill(0); k.fill(0); for (const q of O) { let m = 0; for (let j = 1; j < n; j++) if (clients[j].q - a[j] > clients[m].q - a[m] + 1e-6) m = j; R[q] = m; a[m] += A[q]; k[m] += K[q]; } }
  return { juste, a: R, recu: clients.map((c, j) => ({ q: a[j], cer: k[j], ok: bon(j, a[j], k[j]) && P.every((_, i) => R[i] !== j || f[i][j]) })) };
}
