// La balle suit des lignes droites : on calcule son chemin exact, sans approximation.
// Repère du terrain en mètres : x vers la droite, y vers le fond. La balle est un point.
export const R_TROU = .3;      // la balle tombe si elle passe à moins de 30 cm du centre du trou…
export const ELAN_MAX = .8;    // … avec au plus 80 cm d'élan en trop. Plus vite, elle passe par-dessus.
export const SABLE = 2;        // un mètre de sable use autant qu'une distance de 2 m
const EPS = 1e-7;
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const tourner = (p, c, deg) => { const t = deg * Math.PI / 180, x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(t) - y * Math.sin(t), c[1] + x * Math.sin(t) + y * Math.cos(t)]; };
export const refleter = (p, a, b) => { const ux = b[0] - a[0], uy = b[1] - a[1], k = ((p[0] - a[0]) * ux + (p[1] - a[1]) * uy) / (ux * ux + uy * uy), h = [a[0] + k * ux, a[1] + k * uy]; return [2 * h[0] - p[0], 2 * h[1] - p[1]]; };
export const cotes = poly => poly.map((p, i) => [p, poly[(i + 1) % poly.length]]);
const dansRect = (p, r) => p[0] > r[0] && p[0] < r[2] && p[1] > r[1] && p[1] < r[3];
export function dansPoly(p, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (yi > p[1] !== yj > p[1] && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) c = !c; } return c; }
function croise(p, d, a, b) {        // distance le long de d jusqu'au segment [ab], ou Infinity
  const ex = b[0] - a[0], ey = b[1] - a[1], D = d[0] * ey - d[1] * ex; if (Math.abs(D) < 1e-12) return Infinity;
  const t = ((a[0] - p[0]) * ey - (a[1] - p[1]) * ex) / D, s = ((a[0] - p[0]) * d[1] - (a[1] - p[1]) * d[0]) / D;
  return t > EPS && s >= -1e-9 && s <= 1 + 1e-9 ? t : Infinity;
}
export const murs = T => T.murs ??= [...cotes(T.salle), ...(T.blocs || []).flatMap(cotes)];
const rectCotes = r => cotes([[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]);

export function simuler(T, depart, angle, force) {
  let p = [...depart], d = [Math.cos(angle), Math.sin(angle)], e = force, vus = new Set(); const pas = []; let parcouru = 0, survol = null;
  const M = murs(T);
  for (let n = 0; n < 60; n++) {
    const q = [p[0] + d[0] * 1e-4, p[1] + d[1] * 1e-4], sable = (T.sable || []).some(r => dansRect(q, r)), k = sable ? SABLE : 1;
    let t = e / k, quoi = { type: 'arret' };
    const voir = (x, o) => { if (x < t - 1e-9) { t = x; quoi = o; } };
    for (const m of M) voir(croise(p, d, m[0], m[1]), { type: 'mur', m });
    for (const r of T.sable || []) for (const c of rectCotes(r)) voir(croise(p, d, c[0], c[1]), { type: 'lisiere' });
    for (const r of T.eau || []) for (const c of rectCotes(r)) voir(croise(p, d, c[0], c[1]), { type: 'eau' });
    (T.tunnels || []).forEach((u, i) => { if (!vus.has('t' + i)) voir(croise(p, d, u.a[0], u.a[1]), { type: 'tunnel', u, i }); });
    (T.plateaux || []).forEach((u, i) => { if (vus.has('p' + i)) return; const x = p[0] - u.c[0], y = p[1] - u.c[1], b = x * d[0] + y * d[1], D = b * b - (x * x + y * y - u.r * u.r); if (D > 1e-9) { const s = -b - Math.sqrt(D); if (s > -1e-6) voir(Math.max(s, 0), { type: 'plateau', u, i }); } });
    (T.souffles || []).forEach((u, i) => { if (!vus.has('s' + i)) voir(croise(p, d, u.a, u.b), { type: 'souffle', u, i }); });
    (T.virages || []).forEach((u, i) => { if (!vus.has('v' + i) && ((p[0] - u.c[0]) * d[1] - (p[1] - u.c[1]) * d[0]) * u.deg > 0) voir(croise(p, d, ...u.entree), { type: 'virage', u, i }); });
    // le trou se trouve-t-il sur ce bout de chemin ?
    const v = [T.trou[0] - p[0], T.trou[1] - p[1]], s0 = v[0] * d[0] + v[1] * d[1], ecart = Math.abs(v[0] * d[1] - v[1] * d[0]);
    const r0 = T.r ?? R_TROU; if (ecart < r0 && s0 > -r0 && s0 < t + r0) {
      const s = Math.max(0, Math.min(s0, t)), reste = e - s * k;
      if (reste <= ELAN_MAX + 1e-9 && (s0 <= t || quoi.type === 'arret')) { const a = [p[0] + d[0] * s, p[1] + d[1] * s]; pas.push({ type: 'roule', de: p, a, k }); return { pas, fin: 'trou', p: [...T.trou], parcouru: parcouru + s, survol }; }
      if (s0 > 0 && s0 <= t) survol = { reste };
    }
    const a = [p[0] + d[0] * t, p[1] + d[1] * t]; pas.push({ type: 'roule', de: p, a, k }); parcouru += t; e -= t * k; p = a;
    if (quoi.type === 'arret' || e <= 1e-9) return { pas, fin: 'arret', p, parcouru, survol };
    if (quoi.type === 'eau') { pas.push({ type: 'eau', p }); return { pas, fin: 'eau', p, parcouru, survol }; }
    if (quoi.type === 'mur') { const [m, o] = quoi.m, l = dist(m, o), u = [(o[0] - m[0]) / l, (o[1] - m[1]) / l], c = 2 * (d[0] * u[0] + d[1] * u[1]); d = [c * u[0] - d[0], c * u[1] - d[1]]; pas.push({ type: 'mur', p, m: quoi.m, d }); }
    if (quoi.type === 'tunnel') { vus.add('t' + quoi.i); const b = [p[0] + quoi.u.v[0], p[1] + quoi.u.v[1]]; pas.push({ type: 'tunnel', de: p, a: b }); p = b; }
    if (quoi.type === 'souffle') {    // le vent donne ou reprend de l'élan, selon le sens de passage
      vus.add('s' + quoi.i); const v = quoi.u.v * Math.sign(d[0] * quoi.u.sens[0] + d[1] * quoi.u.sens[1]); e += v; pas.push({ type: 'souffle', i: quoi.i, p, v }); if (e <= 1e-9) return { pas, fin: 'arret', p, parcouru, survol };
    }
    if (quoi.type === 'virage') {     // la piste courbe : la balle suit un arc de cercle, chaque mètre compte autant que tout droit
      vus.add('v' + quoi.i); const { c, deg } = quoi.u, L = dist(p, c) * Math.abs(deg) * Math.PI / 180, f = Math.min(1, e / L), b = tourner(p, c, deg * f); pas.push({ type: 'virage', de: p, a: b, c, deg: deg * f, l: L * f }); parcouru += L * f; e -= L * f; d = tourner(d, [0, 0], deg * f); p = b; if (f < 1 || e <= 1e-9) return { pas, fin: 'arret', p, parcouru, survol };
    }
    if (quoi.type === 'plateau') { vus.add('p' + quoi.i); const { c, deg } = quoi.u, b = tourner(p, c, deg); pas.push({ type: 'plateau', i: quoi.i, de: p, a: b, c, deg }); d = tourner(d, [0, 0], deg); p = b; }
  }
  return { pas, fin: 'arret', p, parcouru, survol };
}
/** Longueur à donner au coup pour suivre cette direction jusqu'au trou (sable compris) ; null si la balle n'y passe jamais. */
export function longueurVers(T, depart, angle, max = 45) {
  const r = simuler({ ...T, trou: [1e6, 1e6] }, depart, angle, max); let e = 0;
  for (const s of r.pas) if (s.type === 'virage') e += s.l; else if (s.type === 'souffle') e -= s.v; else if (s.type === 'roule') { const l = dist(s.de, s.a); if (l > 1e-9) { const d = [(s.a[0] - s.de[0]) / l, (s.a[1] - s.de[1]) / l], v = [T.trou[0] - s.de[0], T.trou[1] - s.de[1]], t = v[0] * d[0] + v[1] * d[1]; if (t > 0 && t <= l + 1e-6 && Math.abs(v[0] * d[1] - v[1] * d[0]) < R_TROU) return e + t * s.k; } e += l * s.k; }
  return null;
}

const versSegment = (p, a, b) => { const u = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2))); return dist(p, [a[0] + u[0] * t, a[1] + u[1] * t]); };
export const place = (T, p) => Math.min(...murs(T).map(m => versSegment(p, ...m)));   // distance au mur le plus proche

/** Le réglage est-il le bon ? Au golf comme en calcul, 4,9 n'est pas 5 : seul l'arrondi au dixième demandé est admis. */
export const exact = (T, v) => Math.abs(v - T.force) <= (T.virages ? .057 : .0501);
/**
 * Le coup joué. Réglage exact : la balle tombe dans le trou. Sinon le trou n'attrape rien : la balle roule de la
 * longueur réglée, et si elle s'arrête tout près, on la voit au bord, du côté où elle a manqué.
 */
export function coup(T, depart, angle, force, bon) {
  if (bon) { const R = simuler(T, depart, angle, force + .5); return R.fin === 'trou' ? R : simuler(T, depart, angle, force); }
  const R = simuler({ ...T, trou: [1e6, 1e6] }, depart, angle, force), s = R.pas[R.pas.length - 1];
  if (R.fin === 'arret' && s?.type === 'roule' && dist(R.p, T.trou) < .55) {
    const l = dist(s.de, s.a) || 1, u = [(s.a[0] - s.de[0]) / l, (s.a[1] - s.de[1]) / l], e = (R.p[0] - T.trou[0]) * u[0] + (R.p[1] - T.trou[1]) * u[1], k = (e > 0 ? 1 : -1) * (.46 + Math.abs(e) * .2);
    s.a = R.p = [T.trou[0] + u[0] * k, T.trou[1] + u[1] * k]; R.bord = Math.sign(k);
  }
  return R;
}
