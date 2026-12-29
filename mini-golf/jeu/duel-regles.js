// Trou d'essai « duel » : les règles, sans affichage. Le terrain est quadrillé (1 carreau = 1 m), la balle part toujours d'un croisement.
import { simuler, dist, refleter, place } from './physique.js';
import { hasard } from './trous.js';
export const LARG = 17, HAUT = 9, LOIN = [1e6, 1e6], AU_BORD = .5, BUTTE = 1.8;
const rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]], dans = (p, r, m = 0) => p[0] > r[0] - m && p[0] < r[2] + m && p[1] > r[1] - m && p[1] < r[3] + m;

/** Le chemin complet d'une balle lancée avec cette force, tremplin compris. Dans les airs, un mètre compte comme au sol. */
export function chemin(T, p, angle, force) {
  let R = simuler({ ...T, trou: LOIN }, p, angle, force); const pas = [];
  for (let n = 0; n < 3; n++) {
    const roule = R.pas.filter(s => s.type === 'roule'), der = roule[roule.length - 1], t = T.tremplin; let l = 0; roule.forEach(s => { l += dist(s.de, s.a); }); force -= l;
    if (R.fin !== 'eau' || !der) return { pas: [...pas, ...R.pas], fin: R.fin, p: R.p };
    const L = dist(der.de, der.a), d = [(der.a[0] - der.de[0]) / L, (der.a[1] - der.de[1]) / L], q = R.p, r = T.eau[0];
    if (!(L > 1e-6 && Math.abs(q[0] - r[0]) < 1e-3 && d[0] > .2 && Math.abs(q[1] - t.p[1]) < t.l / 2)) return { pas: [...pas, ...R.pas], fin: 'eau', p: q };
    // au-dessus de l'eau : il faut assez d'élan pour atteindre l'autre rive
    const w = Math.min((r[2] - q[0]) / d[0], d[1] > 1e-9 ? (r[3] - q[1]) / d[1] : d[1] < -1e-9 ? (r[1] - q[1]) / d[1] : 1e9); pas.push(...R.pas.filter(s => s.type !== 'eau'));
    if (force < w + .02) { const a = [q[0] + d[0] * force, q[1] + d[1] * force]; pas.push({ type: 'saut', de: q, a, l: force, court: true }, { type: 'eau', p: a }); return { pas, fin: 'eau', p: a }; }
    const a = [q[0] + d[0] * (w + .01), q[1] + d[1] * (w + .01)]; pas.push({ type: 'saut', de: q, a, l: w + .01 }); force -= w + .01; R = simuler({ ...T, trou: LOIN }, a, Math.atan2(d[1], d[0]), force);
  }
  return { pas, fin: 'arret', p: R.p };
}
/** Les longueurs exactes qui mènent au trou dans cette direction : le chemin passe à moins de 30 cm du centre. */
export function longueurs(T, p, angle) {
  const R = chemin(T, p, angle, 60), out = []; let t = 0;
  for (const [i, s] of R.pas.entries()) { if (s.type !== 'roule' && s.type !== 'saut') continue; const l = dist(s.de, s.a); if (s.type === 'roule' && l > 1e-9) { const d = [(s.a[0] - s.de[0]) / l, (s.a[1] - s.de[1]) / l], v = [T.trou[0] - s.de[0], T.trou[1] - s.de[1]], x = v[0] * d[0] + v[1] * d[1], e = Math.abs(v[0] * d[1] - v[1] * d[0]); if (x > 0 && x <= l && e < .3) out.push({ L: Math.hypot(t + x, e), t: t + x, i, x, murs: R.pas.slice(0, i).filter(q => q.type === 'mur').length, saut: R.pas.slice(0, i).some(q => q.type === 'saut') }); } t += l; }
  return out;
}
/** Le coup joué. La longueur doit être juste au dixième, comme au calcul : 4,9 n'est pas 5. Sinon la balle s'arrête où elle s'arrête, ou reste au bord. */
export function tir(T, p, angle, v) {
  const bon = longueurs(T, p, angle).find(q => Math.abs(v - q.L) <= .0501);
  if (bon) { const R = chemin(T, p, angle, 60), pas = R.pas.slice(0, bon.i + 1), s = pas[bon.i], l = dist(s.de, s.a), d = [(s.a[0] - s.de[0]) / l, (s.a[1] - s.de[1]) / l]; pas[bon.i] = { ...s, a: [s.de[0] + d[0] * bon.x, s.de[1] + d[1] * bon.x] }; return { pas, fin: 'trou', p: [...T.trou], ...bon }; }
  const R = chemin(T, p, angle, v), s = R.pas[R.pas.length - 1];
  if (R.fin === 'arret' && s?.type === 'roule' && dist(R.p, T.trou) < .22) { const l = dist(s.de, s.a) || 1, u = [(s.a[0] - s.de[0]) / l, (s.a[1] - s.de[1]) / l], e = (R.p[0] - T.trou[0]) * u[0] + (R.p[1] - T.trou[1]) * u[1], k = e > 0 ? .42 : -.42; s.a = R.p = [T.trou[0] + u[0] * k, T.trou[1] + u[1] * k]; R.bord = Math.sign(k); }
  return R;
}
/** Le croisement libre le plus proche : on y repose la balle avant le coup suivant. */
export function croisement(T, p, pris = []) { let m = null; for (let x = 1; x < LARG; x++) for (let y = 1; y < HAUT; y++) { const q = [x, y]; if (T.eau.some(r => dans(q, r, .3)) || dist(q, T.trou) < .5 || pris.some(o => dist(o, q) < .5)) continue; const d = dist(p, q); if (!m || d < m[0]) m = [d, q]; } return m[1]; }
/** Le trou est au sommet d'une butte : une balle qui s'arrête sur la pente redescend, et la distance suivante est à calculer (jamais le long des lignes). */
export const surPente = (T, p) => dist(p, T.trou) < BUTTE && !auBord(T, p);
export function basDeButte(T, p, pris = []) { const l = dist(p, T.trou), u = [(p[0] - T.trou[0]) / l, (p[1] - T.trou[1]) / l], z = [T.trou[0] + u[0] * 2.4, T.trou[1] + u[1] * 2.4]; let m = null; for (let x = 1; x < LARG; x++) for (let y = 1; y < HAUT; y++) { const q = [x, y], d = dist(q, T.trou); if (d < 2 || d > 4 || x === T.trou[0] || y === T.trou[1] || T.eau.some(r => dans(q, r, .3)) || pris.some(o => dist(o, q) < .5) || !libre(T, q, T.trou)) continue; const e = dist(q, z); if (!m || e < m[0]) m = [e, q]; } return m ? m[1] : croisement(T, z, pris); }
/** Où se rejoue une balle arrêtée en p */
export const rejouer = (T, p, pris) => auBord(T, p) ? p : surPente(T, p) ? basDeButte(T, p, pris) : croisement(T, p, pris);
export const auBord = (T, p) => dist(p, T.trou) < AU_BORD;
const vers = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
/** Peut-on aller tout droit de a à b sans mur, ni eau, ni tremplin ? */
export function libre(T, a, b) { const R = chemin(T, a, vers(a, b), dist(a, b)); return R.fin === 'arret' && R.pas.length === 1 && dist(R.p, b) < .01; }
export const replie = T => refleter(T.trou, [0, HAUT], [LARG, HAUT]);

/** Un tirage : même trou, autres mesures, et toujours trois façons de jouer. */
export function creerDuel(graine) {
  const h = hasard(graine);
  for (let n = 0; n < 40000; n++) {
    const S = [h.e(1, 4), h.e(1, 7)], trou = [h.e(9, 13), h.e(2, 6)], x0 = S[0] + 3, x1 = trou[0] - h.e(4, 6) / 2, y0 = h.e(3, 11) / 2, y1 = y0 + h.e(4, 9) / 2, a = vers(S, trou), yt = S[1] + (x0 - S[0]) * Math.tan(a), ys = S[1] + (x1 - S[0]) * Math.tan(a);
    if (dist(S, trou) - (trou[0] - S[0]) < .16 || x1 - x0 < 2 || y1 > 7.5 || yt < y0 + .6 || yt > y1 - .6 || Math.min(yt, ys) < y0 + .3 || Math.max(yt, ys) > y1 - .2) continue;
    // (compter les carreaux dans un seul sens ne doit jamais donner la bonne longueur)
    const T = { salle: rect(0, 0, LARG, HAUT), eau: [[x0, y0, x1, y1], [trou[0] + 2.4, trou[1] - 1.5, LARG, trou[1] + 2]], tremplin: { p: [x0, yt], l: 1.7, a }, depart: S, trou, grille: true, vise: 'fixe', classe: '4e', graine, nom: 'La crique', blocs: [], miroirs: [{ a: [0, HAUT], b: [LARG, HAUT] }], decor: ['bateau', 'tonneaux'], cotes: [], points: [] };
    const D = longueurs(T, S, a).find(q => q.saut), g = replie(T), ar = vers(S, g), B = longueurs(T, S, ar).find(q => q.murs === 1 && !q.saut); if (!D || !B) continue;
    const entier = L => Math.abs(L - Math.round(L)) < .02; if (entier(D.L) || entier(B.L)) continue;
    // au rebond, la balle passe à plus de 40 cm de l'eau
    const R = chemin(T, S, ar, B.L); if (R.pas.some(s => s.type === 'roule' && [...Array(30)].some((_, i) => T.eau.some(r => dans([s.de[0] + (s.a[0] - s.de[0]) * i / 29, s.de[1] + (s.a[1] - s.de[1]) * i / 29], r, .4))))) continue;
    T.relais = []; for (let x = x0 + 2; x < LARG; x++) for (let y = 1; y < HAUT; y++) { const q = [x, y]; if (place(T, q) >= 1 && !T.eau.some(r => dans(q, r, .3)) && dist(q, trou) > BUTTE + .3 && libre(T, S, q) && libre(T, q, trou)) T.relais.push(q); } if (!T.relais.length) continue;
    const m = R.pas[0].a, c = [S[0] + (m[0] - S[0]) * .55, S[1] + (m[1] - S[1]) * .55]; T.mobiles = [{ type: 'traverse', qui: h.p(['parrot', 'monkey', 'pig']), c, u: [Math.cos(ar), Math.sin(ar)], A: 1.25, T: 5, f: h() * 6 }];
    T.angle = a; T.force = D.L; T.direct = D.L; T.rebond = B.L; T.angleRebond = ar; return T;
  }
  throw Error('tirage impossible');
}

/** Le rival : il finit le plus souvent en deux coups, parfois en un, parfois en trois. */
export function rival(T, graine) {
  const h = hasard(graine + 991), but = [1, 2, 2, 2, 2, 2, 2, 3, 3, 3][h.e(0, 9)], relais = h.p(T.relais); let n = 0;
  return p => {
    n++; if (auBord(T, p)) return { pousse: true }; const L = dist(p, T.trou), direct = libre(T, p, T.trou), a = vers(p, T.trou), faux = v => Math.round((v + (h() < .5 ? -.2 : .2)) * 10) / 10;
    if (direct) return { a, v: n >= but ? L : faux(L) };
    if (but === 1 && n === 1) return h() < .5 ? { a: T.angleRebond, v: T.rebond } : { a, v: L };
    const q = n === 1 ? relais : T.relais.filter(r => libre(T, p, r)).sort((u, w) => dist(p, u) - dist(p, w))[0]; if (q) return { a: vers(p, q), v: dist(p, q) };
    const g = replie(T); return { a: vers(p, g), v: dist(p, g) };
  };
}
/** La rédaction du coup gagnant. */
export function redaction(T, p, R) {
  const g = R.murs === 1 ? replie(T) : R.murs ? null : T.trou; if (!g) return null; const a = Math.abs(g[0] - p[0]), b = Math.abs(g[1] - p[1]), L = Math.hypot(a, b), t = x => x.toFixed(1).replace('.', ',').replace(',0', ''), c = a * a + b * b;
  if (!a || !b) return [`Le chemin suit les carreaux : ${a + b} m.`];
  return [...(R.murs ? [`On déplie le rebond : ${Math.abs(HAUT - p[1])} + ${HAUT - T.trou[1]} = ${b} m vers le mur, ${a} m le long du mur.`] : [`Les côtés de l'angle droit mesurent ${a} m et ${b} m.`]), `D'après le théorème de Pythagore :`, `L² = ${a}² + ${b}² = ${c}`, `L = √${c} ${Number.isInteger(L) ? '=' : '≈'} ${t(L)}`, `Donc : la balle doit rouler ${t(L)} m.`];
}
