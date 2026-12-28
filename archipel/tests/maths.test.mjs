import test from 'node:test'; import assert from 'node:assert/strict';
import { releve, ILES, calcule, diagnostic, cle, f } from '../src/maths.js';
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const lit = t => parseFloat(t.replace(/\u202f/g, '').replace('−', '-').replace(',', '.'));
for (const n of [4, 3]) for (const I of ILES) for (const e of [1, 2, 3]) test(`${I.id} ${e} en ${n}e : 400 tirages`, () => {
  const vus = new Set();
  for (let g = 1; g <= 400; g++) {
    const R = releve(I.id, e, n, g), ou = `${I.id}-${e}-${n}e graine ${g}`;
    vus.add(JSON.stringify(R.rep));
    assert(R.rep.every(Number.isFinite), ou); assert(R.juste(R.rep), ou);
    // La réponse arrondie comme on le demande doit être acceptée
    if (!R.choix && !R.deux) { const c = /unité|degré/.test(R.q) ? 0 : /dixième/.test(R.q) ? 1 : 3; assert(R.juste([+R.rep[0].toFixed(c)]), ou + ' arrondi'); assert.equal(R.juste([R.rep[0] * 1.05 + 1]), false, ou); }
    // Les mesures de la corde sont celles de la vraie scène
    for (const [k, v] of Object.entries(R.mes)) { assert(R.pts[k[0]] && R.pts[k[1]], ou + ' ' + k); assert.equal(k, cle(k[0], k[1])); assert(Math.abs(dist(R.pts[k[0]], R.pts[k[1]]) - v) < 1e-6, `${ou} ${k} : ${v} / ${dist(R.pts[k[0]], R.pts[k[1]])}`); assert(Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-6, `${ou} ${k} mesure illisible ${v}`); }
    for (const [k, a] of Object.entries(R.angles || {})) { const [s, p, q] = [k, a.de, a.a].map(x => R.pts[x]), u = p.map((x, i) => x - s[i]), w = q.map((x, i) => x - s[i]); const th = Math.acos((u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (Math.hypot(...u) * Math.hypot(...w))) * 180 / Math.PI; assert(Math.abs(th - a.v) < 0.06, ou + ' angle'); }
    // La longueur cherchée existe vraiment dans la scène
    const c = R.fig?.cible; if (c && c[0] != '^' && R.u == 'm') assert(Math.abs(dist(R.pts[c[0]], R.pts[c[1]]) - (I.id == 'falaises' && e == 2 ? dist(R.pts.A, R.pts.B) : R.rep[0])) < 1e-6, ou + ' cible');
    if (c && c[0] != '^') assert(R.mes[cle(c[0], c[1])] === undefined, ou + ' la cible est mesurable');
    // Aucun nombre non défini, ni dans l'énoncé, ni dans la rédaction ; la rédaction finit sur la réponse
    const tout = JSON.stringify([R.q, R.faits, R.red, R.pistes, R.pieges.map(p => p.m)]); assert(!/undefined|NaN|null|Infinity|\+ −|− −/.test(tout), ou + tout);
    if (!R.choix && !R.deux) { const fin = R.red.filter(l => !/Autre chemin/.test(l)).at(-1).replace(/<[^>]+>/g, ''); assert((fin.match(/−?\d[\d\u202f]*(,\d+)?/g) || []).some(x => R.juste([lit(x)])), ou + ' fin de rédaction : ' + fin); }
    for (const p of R.pistes) assert(!/[=×÷²√]/.test(p), ou + ' formule dans un indice');
    for (const p of R.pieges) if (p.v.every(x => x != null)) assert(!R.juste(p.v), ou);
    assert.equal(diagnostic(R, R.rep.map(x => x * 7 + 3.3)) === undefined, false);
  }
  assert(vus.size >= (I.id == 'phare' && n == 4 ? 3 : 4), `trop peu de réponses différentes : ${vus.size}`);
});
test('égalités numériques des rédactions', () => {
  for (const n of [4, 3]) for (const I of ILES) for (const e of [1, 2, 3]) for (let g = 1; g < 120; g++) for (const l of releve(I.id, e, n, g).red) {
    const t = l.replace(/<[^>]+>/g, '§'); if (/ et |, soit|^1 m³/.test(t)) continue; if (/§|[A-Zn]{1,3}²? [=≈]|x|km|max/.test(t) && !/^[A-Z]{2}²? =|^V =|^t =/.test(t)) continue;
    const M = t.split(/ [=≈] /).map(s => calcule(s.replace(/^.*: /, '').replace(/ (m³|m\/s|m|cm|L|s|h|kg)\b.*$/, '').replace(/ (m³|m\/s)$/, '').replace(/\.$/, ''))).filter(x => x != null);
    for (let k = 1; k < M.length; k++) assert(Math.abs(M[k] - M[0]) <= Math.max(M[k] % 1 == 0 && t.includes('≈') ? 0.5001 : 0.06, Math.abs(M[0]) * 0.012), `${I.id}-${e}-${n}e g${g} : ${t} → ${M}`);
  }
});
test('calculatrice', () => {
  for (const [t, v] of [['√(3²+4²)', 5], ['2,5×4', 10], ['−3+5', 2], ['2(3+4)', 14], ['π', 3.1415926536], ['12÷4×3', 9], ['cos(60)', 0.5], ['arctan(1)', 45], ['−2²', -4], ['√9+1', 4], ['1−−2', 3], ['3×−2', -6], ['2π', 6.2831853072], ['(1+2', 3], ['1 250', 1250], ['6π÷(2π)', 3], ['6π÷2π', 3], ['12÷2(3)', 2], ['3√16', 12]]) assert.equal(calcule(t), v, t);
  for (const t of ['', '3+', '×4', '1÷0', '√(−4)', 'abc', '3)4']) assert.equal(calcule(t), null, t);
  assert.equal(f(1250.5), '1\u202f250,5'); assert.equal(f(-3), '−3');
});
