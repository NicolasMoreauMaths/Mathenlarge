// Les trajectoires : trois écritures de la même fonction, et leurs lettres en écriture mathématique.
const r9 = v => Math.round(v * 1e9) / 1e9;
export const canonique = (a, al, be) => ({ a, b: r9(-2 * a * al), c: r9(a * al * al + be) });
export const factorisee = (a, r, s) => ({ a, b: r9(-a * (r + s)), c: r9(a * r * s) });
export const val = (f, x) => r9((f.a * x + f.b) * x + f.c);
export const sommet = f => { const x = -f.b / (2 * f.a); return [r9(x), val(f, x)]; };
/** Les deux points à la hauteur k (dans l'ordre), ou []. */
export const racines = (f, k = 0) => { const d = f.b * f.b - 4 * f.a * (f.c - k); if (d < -1e-9) return []; const q = Math.sqrt(Math.max(0, d)); return [(-f.b - q) / (2 * f.a), (-f.b + q) / (2 * f.a)].map(r9).sort((u, v) => u - v); };
/** Nombre en TeX : virgule décimale, vrai signe moins. */
export const nb = v => String(r9(v)).replace('.', '{,}');
/** Nombre en texte simple. */
export const nt = v => String(r9(v)).replace('.', ',').replace('-', '\u2212');
export const coef = a => a === 1 ? '' : a === -1 ? '-' : nb(a);
export const xMoins = s => s === 0 ? 'x' : s > 0 ? `x-${nb(s)}` : `x+${nb(-s)}`;
export const plus = v => v === 0 ? '' : v > 0 ? `+${nb(v)}` : `-${nb(-v)}`;
export const texCan = (a, al, be) => `${coef(a)}${al === 0 ? 'x^2' : `(${xMoins(al)})^2`}${plus(be)}`;
const fac = s => s === 0 ? 'x' : `(${xMoins(s)})`;
export const texFac = (a, r, s) => r === s ? `${coef(a)}${r ? fac(r) : 'x'}^2` : s === 0 ? `${coef(a)}x${fac(r)}` : `${coef(a)}${fac(r)}${fac(s)}`;
export const texDev = f => `${coef(f.a)}x^2${f.b ? (Math.abs(f.b) === 1 ? (f.b > 0 ? '+x' : '-x') : `${plus(f.b)}x`) : ''}${plus(f.c)}`;
export const suite = (d, f, p = 1) => { const L = []; for (let v = d; p > 0 ? v <= f + 1e-9 : v >= f - 1e-9; v += p) L.push(r9(v)); return L; };
