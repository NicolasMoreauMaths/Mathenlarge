/* voyages.js — Le train du jour : un voyage différent chaque jour de la semaine. Aucun affichage ici.
   Comme dans moteur.js, tout vient de la date et de la classe. Lundi (tracer la voie) est dans moteur.js. */
import { L, H, hasard, enigme, plan, toutes, parcourir } from './moteur.js';

/* Dimanche d'abord, comme getDay(). Le dimanche, l'élève choisit son voyage. */
export const SEMAINE_TYPES = ['choix', 'voie', 'croisement', 'pont', 'triage', 'tunnel', 'record'];
export const NOMS = { voie: 'Tracer la voie', croisement: 'Le croisement', pont: 'Le pont', triage: 'Le triage', tunnel: 'Le tunnel', record: 'Le train bondé', choix: 'À toi de choisir' };
export const typeDuJour = date => SEMAINE_TYPES[new Date(date + 'T12:00:00').getDay()];

/* Ce que l'on travaille, avec les mots du cours */
export const NOTIONS = {
  voie: { '6e': 'quatre opérations, fraction d’un nombre', '5e': 'quatre opérations, fraction d’un nombre', '4e': 'fraction et pourcentage d’un nombre', '3e': 'évolutions en pourcentage' },
  record: { '6e': 'ordre des opérations, fraction d’un nombre', '5e': 'ordre des opérations, fraction d’un nombre', '4e': 'fraction et pourcentage d’un nombre', '3e': 'évolutions en pourcentage' },
  croisement: { '6e': 'proportionnalité et durées', '5e': 'proportionnalité et durées', '4e': 'vitesse, distance et durée', '3e': 'vitesse et équation' },
  pont: { '6e': 'additionner des nombres décimaux', '5e': 'additionner des fractions', '4e': 'additionner des fractions', '3e': 'théorème de Thalès' },
  triage: { '6e': 'comparer des décimaux et des fractions', '5e': 'comparer des nombres relatifs', '4e': 'puissances de 10 et écriture scientifique', '3e': 'racines carrées et fractions' },
  tunnel: { '6e': 'retrouver une opération, calculer à l’envers', '5e': 'programme de calcul à l’envers', '4e': 'mettre en équation', '3e': 'fonction affine' }
};

const pgcd = (a, b) => b ? pgcd(b, a % b) : Math.abs(a), ppcm = (a, b) => a / pgcd(a, b) * b;
export const reduire = (a, b) => { const d = pgcd(a, b); return [a / d, b / d]; };

/* ── Mardi : deux trains sur une seule voie. 6e à 4e : choisir l'heure de départ ; 3e : placer la voie d'évitement ── */
const VIT = { // km, minutes
  '6e': [[1, 1], [2, 1], [3, 1], [1, 2], [3, 2]], '5e': [[3, 2], [5, 4], [4, 5], [6, 5], [5, 3], [3, 4], [7, 5]],
  '4e': [[60, 60], [90, 60], [120, 60], [80, 60], [75, 60], [100, 60], [45, 60], [150, 60]], '3e': [[60, 60], [90, 60], [120, 60], [80, 60], [75, 60], [100, 60], [150, 60], [140, 60]]
};
function croisement(h, c) {
  const veut = h() < .5 ? 1 : 0; // tantôt la 2e voie d'évitement, tantôt la 1re
  for (let i = 0; i < 20000; i++) {
    const A = h.un(VIT[c]), B = h.un(VIT[c]), a = A[0] / A[1], b = B[0] / B[1]; if (a === b) continue;
    const D = c === '3e' ? h.ent(24, 110) : h.ent(c === '6e' ? 10 : 12, c === '6e' ? 30 : c === '5e' ? 35 : 45) * 2, ent = x => Math.abs(x - Math.round(x)) < 1e-9, tB = c === '6e' ? 0 : h.un([0, 0, 2, 4, 5, 6, 8, 10, 12, 15]);
    if (c === '3e') {
      const tA = h.un([0, 0, 3, 5, 6, 8, 10, 12, 14, 15, 18, 20]), t = h.ent(Math.max(tA, tB) + 6, 60), p = a * (t - tA); if (tA === tB || Math.min(tA, tB)) continue;
      if (!ent(p) || Math.abs(p + b * (t - tB) - D) > 1e-9 || p < .2 * D || p > .8 * D || Math.abs(p - D / 2) < 2) continue;
      return { A, B, D, tA, tB, p: Math.round(p), t };
    }
    const g = h.ent(Math.ceil(.18 * D), Math.floor(.5 * D)), d = h.ent(g + Math.ceil(.31 * D), Math.floor(.82 * D)); if (d > .82 * D) continue;
    const dep = [g, d].map(x => tB + (D - x) / b - x / a), arr = dep.map(x => x + D / a);
    if (![g / a, d / a, (D - g) / b, (D - d) / b, D / a].every(ent) || dep[0] < 2 || dep[0] > 59) continue;
    let bon, lim; if (dep[1] >= 1) { bon = 1; lim = Math.floor((arr[0] + arr[1]) / 2); if (lim <= arr[1] || lim >= arr[0] || arr[0] - arr[1] < 4) continue; } else if (dep[1] < -1) { bon = 0; lim = arr[0] + h.ent(1, 4); } else continue;
    if (bon !== veut && i < 19000 || c === '6e' && (tB + (D - g) / b > 60 || lim > 90)) continue;
    return { A, B, D, tB, loops: [g, d], bon, dep: Math.round(dep[bon]), autre: Math.round(dep[1 - bon]), lim: Math.round(lim) };
  }
}
/* Ce qui arrive pour un choix donné : où et quand les trains se retrouvent face à face */
export function rencontre(e, x) { // x : minute de départ (ou km de la voie d'évitement en 3e)
  const a = e.A[0] / e.A[1], b = e.B[0] / e.B[1], tA = e.p !== undefined ? e.tA : x; let t = (e.D + a * tA + b * e.tB) / (a + b), km;
  if (t < tA) { t = e.tB + e.D / b; km = 0; } else if (t < e.tB) { t = tA + e.D / a; km = e.D; } else km = a * (t - tA);
  const V = e.p !== undefined ? [x] : e.loops, i = V.findIndex(v => Math.abs(v - km) < 1e-6), arr = Math.round((tA + e.D / a) * 1e6) / 1e6;
  return { t, km, i, arr, ok: i >= 0 && (e.p !== undefined || arr <= e.lim), tard: i >= 0 && e.p === undefined && arr > e.lim };
}

/* ── Mercredi : réparer le pont. Choisir les poutres dont la somme fait exactement la largeur ── */
function pont(h, c) {
  for (let i = 0; i < 20000; i++) {
    let u, P, releve = null; // u : unités par mètre ; P : longueurs en unités
    const n = 6, k = c === '6e' ? h.un([3, 3, 4]) : 3;
    if (c === '6e') { u = 100; P = Array.from({ length: n }, () => h.un([h.ent(4, 24) * 10, h.ent(2, 9) * 25, h.ent(40, 240), 100 * h.ent(1, 2)])); }
    else if (c === '3e') { u = 10; P = Array.from({ length: n }, () => h.ent(14, 62)); }
    else { const F = h.un(c === '5e' ? [[2, 4, 8], [3, 6, 12], [2, 6, 3], [2, 5, 10]] : [[3, 4, 6], [4, 6, 8], [3, 5, 2], [4, 10, 5], [3, 9, 2]]); u = F.reduce(ppcm); P = Array.from({ length: n }, (_, j) => { const b = F[j % 3]; let a; do a = h.ent(1, 2 * b - 1); while (pgcd(a, b) > 1); return a * u / b; }); }
    if (new Set(P).size < n) continue;
    const I = h.mele([...P.keys()]).slice(0, k).sort((a, b) => a - b), G = I.reduce((s, j) => s + P[j], 0);
    let ok = 0, pres = 0; for (let m = 1; m < 1 << n; m++) { let s = 0; for (let j = 0; j < n; j++) if (m >> j & 1) s += P[j]; if (s === G) ok++; else if (Math.abs(s - G) < G * .07) pres++; }
    if (ok !== 1 || pres < 2) continue;
    if (c === '6e' && (G < 300 || G > 900 || P.filter(x => x % 10).length < 2)) continue; if (c === '5e' || c === '4e') { const [, b] = reduire(G, u); if (b === 1 || G / u > 4) continue; }
    if (c === '3e') { // largeur mesurée depuis la rive avec Thalès : OA / OC = AB / CD
      const r = h.un([1.5, 2.5, 3, 4, 5, 1.2]), CD = G / 10 / r, OC = h.ent(2, 9), OA = OC * r; if (Math.abs(CD * 10 - Math.round(CD * 10)) > 1e-9 || Math.abs(OA * 10 - Math.round(OA * 10)) > 1e-9 || G < 80) continue;
      releve = { OA: Math.round(OA * 10) / 10, OC, CD: Math.round(CD * 10) / 10 };
    }
    return { u, P, G, sol: I, releve };
  }
}

/* ── Jeudi : ranger les wagons. Deux voies de garage de deux places, tout entre et sort par la droite ── */
const S = (a, b) => ({ f: [a, b], v: a / b }), D1 = (v, n) => ({ d: v, n, v });
function nombres(h, c) {
  const u = h.ent(1, 8), R = [];
  if (c === '6e') { const d = h.ent(2, 8); R.push(D1(u + d / 10, 1), D1(u + d / 100, 2), D1(u + d / 10 + h.ent(1, 9) / 100, 2), D1(u + (d - 1) / 10 + h.ent(1, 9) / 100, 2), D1(u + d / 1000 + d / 100, 3), h.un([S(2 * u + 1, 2), S(4 * u + 1, 4), S(4 * u + 3, 4), S(10 * u + d + 1, 10)])); }
  if (c === '5e') { const d = h.ent(2, 8), w = h.ent(1, 4); R.push(D1(-w - d / 10, 1), D1(-w - d / 100, 2), D1(-w - 1, 0), D1(-w, 0), h.un([D1(d / 10, 1), S(1, 2), S(3, 4)]), h.un([S(-1, 2), S(-1, 4), S(-3, 4), D1(-d / 10, 1)])); }
  if (c === '4e') { // mêmes ordres de grandeur, écrits autrement, et des exposants négatifs
    const P = (m, e) => ({ m, e, v: Number(m + 'e' + e) }), e = h.ent(2, 5), m = h.ent(2, 7), k = h.ent(2, 5); R.push(P(m, e), h.un([P((m + 1) / 10, e + 1), P((m + 1) * 10, e - 1)]), h.un([P(m * 10 + 5, e - 1), P((m * 10 + 5) / 100, e + 1), P(m + .5, e)]), P(h.ent(6, 9), e - 1), P(9, -k), h.un([P(2, 1 - k), P(h.ent(1, 5), -k), P(1.5, 2 - k), D1(h.un([-1, -5, -20]), 0)])); }
  if (c === '3e') { const k = h.ent(2, 6); R.push({ r: k * k + 1, v: Math.sqrt(k * k + 1) }, { r: k * k - 2, v: Math.sqrt(k * k - 2) }, { r: (k + 1) ** 2 - 2, v: Math.sqrt((k + 1) ** 2 - 2) }, D1(k, 0), h.un([S(2 * k + 1, 2), S(3 * k + 1, 3), D1(k + .3, 1), { r: k * k + 2 * k - 1, v: Math.sqrt(k * k + 2 * k - 1) }]), h.un([S(4 * k - 1, 4), S(3 * k - 1, 3), D1(k + 1, 0)])); }
  return R;
}
/* Le nombre écrit en texte, pour les phrases et les lecteurs d'écran */
export const enTexte = w => w.f ? `${w.f[0] < 0 ? '−' : ''}${Math.abs(w.f[0])}/${w.f[1]}` : w.r ? `√${w.r}` : w.m !== undefined ? `${String(w.m).replace('.', ',')} × 10${String(w.e).replace(/./g, x => '⁰¹²³⁴⁵⁶⁷⁸⁹'[x] || '⁻')}` : w.d.toFixed(w.n).replace('.', ',').replace('-', '−');
export const PLACES = 2, peut = (e, s, de, a) => { const n = s[de].length; return de !== a && n > 0 && de !== 3 && a !== 0 && (a === 3 || s[a].length < PLACES); };
function trier(ordre) { // le plus court : 0 arrivée, 1 et 2 garages, 3 départ. ordre = rangs, le dernier est à droite
  const n = ordre.length, c = s => s.map(x => x.join('')).join('|'), d = [ordre.slice(), [], [], []], F = [[d, []]], V = new Set([c(d)]);
  while (F.length) { const [s, m] = F.shift(); if (s[3].length === n) return m; for (let de = 0; de < 3; de++) for (let a = 1; a < 4; a++) { if (!peut(0, s, de, a)) continue; const x = s[de][s[de].length - 1]; if (a === 3 && x !== s[3].length) continue; const q = s.map(y => y.slice()); q[de].pop(); q[a].push(x); const k = c(q); if (!V.has(k)) { V.add(k); F.push([q, [...m, [de, a]]]); } } }
  return null;
}
function triage(h, c) {
  for (let i = 0; i < 5000; i++) {
    const N = nombres(h, c), t = N.map(x => x.v).sort((a, b) => a - b), ecart = c === '3e' ? .045 : 1e-9; if (t.some((v, j) => j && v - t[j - 1] < ecart)) continue;
    const baisse = h() < .5, W = h.mele(N), rang = W.map(w => baisse ? t.length - 1 - t.indexOf(w.v) : t.indexOf(w.v)), sol = trier(rang); if (!sol || sol.length < 9) continue;
    return { W, rang, baisse, sol };
  }
}

/* ── Vendredi : le tunnel. Une gare cachée ; avec combien de voyageurs partir pour en avoir assez à la sortie ? ── */
function tunnel(h, c) {
  for (let i = 0; i < 5000; i++) {
    let av = 0, a = 1, b = 0, ap = 0, den = 1; // sortie = (x + av) × a + b + ap
    if (c === '6e') { if (h() < .75) a = h.ent(2, 6); else b = h.ent(6, 25); ap = h.un([-9, -7, -5, -4, 3, 5, 6, 8, 9, 12]); }
    if (c === '5e') { a = h.ent(2, 6); av = h.un([-4, -3, -2, 2, 3, 4, 5, 6, 7]); ap = h.un([-11, -9, -7, -5, 4, 6, 8, 9, 13]); }
    if (c === '4e') { a = h.ent(2, 7); b = h.un([-17, -13, -11, -8, -6, 5, 7, 9, 12, 16, 19]); }
    if (c === '3e') { [a, den] = h.un([[3, 2], [5, 2], [3, 4], [5, 4], [4, 3], [2, 3], [7, 5], [6, 5]]); a /= den; b = h.un([-15, -12, -7, -5, 6, 8, 11, 14, 20]); }
    const f = x => (x + av) * a + b + ap, pas = c === '6e' ? h.ent(2, 4) : den * h.ent(c === '3e' ? 2 : 3, 6), x1 = den * h.ent(2, c === '3e' ? 8 : 9), x2 = x1 + pas, x = den * h.ent(4, c === '3e' ? 20 : 30);
    if (Math.abs(x - x1) < 4 || Math.abs(x - x2) < 4 || x < x2) continue;
    if ([x1, x2, x].some(q => q + av < 1 || (q + av) * a + b < 1 || f(q) < 1 || Math.abs(f(q) - Math.round(f(q))) > 1e-9) || f(x) > 199) continue;
    return { av, m: a, den, p: b, ap, f, vus: [[x1, Math.round(f(x1))], [x2, Math.round(f(x2))]], sol: x, arrivee: Math.round(f(x)) };
  }
}

/* ── Samedi : arriver avec le plus de voyageurs possible ── */
function record(h, c) {
  for (let i = 0; i < 3000; i++) {
    const e = plan(h, c, 6); if (!e) continue; const V = toutes(e, 12000); if (!V || V.size < 20) continue; e.depart = h.un([12, 18, 20, 24, 30, 36]);
    const R = []; for (const ch of V.values()) { const r = parcourir(e, ch); if (!r.rate) R.push([r.v, ch, r.H.length]); } if (R.length < 14) continue;
    R.sort((p, q) => q[0] - p[0] || p[1].length - q[1].length); const T = [...new Set(R.map(r => r[0]))], max = T[0]; if (max > 400 || T.length < 8 || R[0][2] < 3) continue;
    const seuil = T[h.ent(1, 2)], court = Math.min(...R.map(r => r[1].length)); if (R.some(r => r[1].length === court && r[0] >= seuil) || R.filter(r => r[0] >= seuil).length > R.length * .16 || seuil < e.depart * 1.3) continue; e.max = max; e.seuil = seuil; e.solution = R[0][1]; return e;
  }
}

/* La maquette des voyages en ligne droite : la voie est sur la rangée du milieu, le décor autour */
function ligne(h, e, interdit) {
  e.a = 2 * L; e.b = 3 * L - 1; e.gares = e.gares || {}; const C = h.mele([...Array(L * H).keys()].filter(c => { const x = c % L, y = c / L | 0; return y !== 2 && !interdit(x, y); }));
  e.obstacles = C.slice(0, Math.min(C.length, h.ent(9, 12))).map(c => ({ c, t: h.ent(0, 99) })); return e;
}
const DECOR = {
  croisement: (h, e) => ligne(h, e, (x, y) => y === 3),
  pont: (h, e) => ligne(h, e, x => x > 1 && x < 5),
  tunnel: (h, e) => { const R = 2 * L, signe = n => n > 0 ? { k: '+', n } : { k: '-', n: -n }; e.gares = { [R + 3]: { k: 'cache' } }; if (e.av) e.gares[R + 1] = signe(e.av); if (e.ap) e.gares[R + 5] = signe(e.ap); return ligne(h, e, (x, y) => x > 1 && x < 5 && y > 0 && y < 4 || y === 3 && (x === 1 || x === 5)); },
  triage: (h, e) => { e.a = e.b = -1; e.gares = {}; e.obstacles = [L, L + 1, 2 * L, 2 * L + 1, 2 * L + 2, L + 2].map(c => ({ c, t: h.ent(0, 99) })); return e; }
};

export function voyage(date, classe, type = typeDuJour(date)) {
  if (type === 'voie') return Object.assign(enigme(date, classe), { type });
  const h = hasard(type + ' ' + date + ' ' + classe), e = { croisement, pont, triage, tunnel, record }[type](h, classe);
  if (DECOR[type]) DECOR[type](h, e); return Object.assign(e, { type, date, classe });
}
