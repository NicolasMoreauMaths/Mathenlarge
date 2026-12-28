import test from 'node:test'; import assert from 'node:assert/strict';
import { tirer, problemes, calcule, f, arr, POIDS, CAISSES, MOI } from '../src/maths.js';
const N = 600, deg = Math.PI / 180;
import { chantiers } from '../src/maths.js';
for (const niv of [4, 3]) test(`${niv}e : les nombres tirés sont cohérents`, () => {
  for (let g = 0; g < N; g++) { const T = tirer(niv, g), P = problemes(T), ok = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-6, `${m} ${a} ${b}`);
    if (niv == 4) { ok(T.L ** 2, T.h ** 2 + T.d ** 2, 'échelle'); assert.ok(T.gue.length == 3 && T.gue.every(([x, y]) => x < 0 && -x <= T.W / 2 && y && Math.abs(y) < 3), 'gué'); assert.ok(new Set(T.gue.map(p => p[0])).size == 3); ok(P.bassin.rep, T.lo * T.la * T.r * 1000, 'bassin'); ok(T.t, T.dist / (T.kmh / 3.6), 'phare'); ok(T.ea * T.x + T.eb, T.ec * T.x + T.ed, 'balance'); }
    else { ok(Math.sin(T.a * deg), T.h / T.L, 'échelle'); ok(T.W / T.de, T.ob / T.od, 'pont'); ok(T.d1, T.dist - T.vs * T.t1, 'phare'); ok(T.vs * T.t, T.dist, 'phare'); assert.ok(T.d1 > 0); ok(T.ea * (T.x + T.eb), T.ec * T.x + T.ed, 'balance'); }
    ok(T.H / T.mh, T.so / T.ms, 'géant'); assert.ok(T.so >= 2.5 && T.so <= 3.5, 'socle ' + T.so); ok(T.so, arr(T.so, 1), 'socle au dixième');
    assert.ok(T.W >= 7.5 && T.W <= 13.5, 'largeur ' + T.W); assert.ok(T.H >= 7 && T.H <= 10, 'H ' + T.H); assert.ok(T.ed > 0 && Number.isInteger(T.ed)); assert.ok(T.cab >= 10, 'cabine ' + T.cab);
    // le contrepoids est faisable avec les caisses et les poids disponibles
    const S = new Set([0]); for (const p of [...POIDS, ...Array(CAISSES).fill(T.x)]) for (const s of [...S]) S.add(s + p); assert.ok(S.has(T.N), 'contrepoids ' + T.N + ' x ' + T.x);
    for (const k in P) { const p = P[k]; assert.ok(p.juste(p.rep)); assert.ok(p.juste(arr(p.rep, p.u == 's' || p.u == 'L' ? 0 : 1)), k + ' arrondi'); assert.equal(p.dit(p.rep), null); for (const x of p.pieges) assert.ok(!p.juste(x.v), k + ' piège juste ' + x.m); assert.ok(p.piste && p.coup && p.ex.length > 2); assert.ok(!/undefined|NaN/.test(JSON.stringify(p)), k + JSON.stringify(p)); assert.ok(!p.ex.join(' ').includes(' ' + f(p.rep, 1) + ' m'), k + ' : la méthode donne la réponse'); }
    if (niv == 4) assert.ok(!/thal[eè]s|trigo|cosinus|sinus|tangente/i.test(JSON.stringify([P, chantiers(T, g)])), 'hors programme en 4e');
  }
});
test('la calculatrice', () => { const c = { '3+4×2': 11, '√(9+16)': 5, '2π÷2π': 1, '6÷2(1+2)': 1, '3²+4²': 25, '−2²': -4, '6÷sin(30)': 12, 'arctan(1)': 45, '0,1+0,2': .3, '(1+2)×3': 9 }; for (const k in c) assert.ok(Math.abs(calcule(k) - c[k]) < 1e-9, k + ' → ' + calcule(k)); for (const k of ['', '3+', '÷2', '1,2,3']) assert.equal(calcule(k), null); assert.equal(calcule('√(Rép)', 56.25), 7.5); assert.equal(calcule('2Rép+1', 4), 9); assert.equal(calcule('Rép'), null); });
test('les chantiers : réponses positives, atteignables, erreurs prévues distinctes', () => {
  for (const niv of [4, 3]) for (let g = 1; g <= 600; g++) { const T = tirer(niv, g), C = chantiers(T, g); assert.equal(Object.keys(C).length, 8); for (const k in C) { const c = C[k]; assert.ok(c.rep > 0 && c.juste(c.rep) && c.juste(arr(c.rep, 1)), k); for (const [v, m] of c.pieges) { assert.ok(m && isFinite(v), k + v); assert.ok(!c.juste(v), k + ' ' + v); } assert.ok(!/undefined|NaN/.test(JSON.stringify([c.dit, c.red, c.piste])), k); if (['trampoline', 'lance', 'kiosque', 'feux', 'alpagas'].includes(k)) assert.ok(Math.abs(c.rep - arr(c.rep, 1)) < 1e-9, k + c.rep); } }
});
import { jumeau } from '../src/maths.js';
test('les jumeaux : autres nombres, énoncé complet, réponse différente de la vraie', () => {
  for (const niv of [4, 3]) for (let g = 1; g <= 25; g++) { const T = tirer(niv, g), P = problemes(T), C = chantiers(T, g); for (const l of [...Object.keys(P), ...Object.keys(C)]) for (let e = 0; e < 6; e++) { const J = jumeau(l, niv, T, e), vrai = l == 'lift' ? T.x : (P[l] || C[l]).rep; assert.ok(J.t && J.u && J.red.length, l); assert.ok(!/undefined|NaN/.test(JSON.stringify([J.t, J.red])), l + J.t); assert.ok(J.juste(J.rep) && J.juste(arr(J.rep, 2)), l); assert.ok(Math.abs(J.rep - vrai) > .04 * vrai, l + ' ' + J.rep + ' ' + vrai); if (P[l] && l != 'lift') assert.ok(!P[l].juste(J.rep), l + ' : le jumeau donne la vraie réponse'); } }
});
test("rien n'est mal écrit dans les textes", () => {
  const FAUX = [[/\d\.\d/, 'point décimal'], [/(?<![\d,])\d{4,}/, 'milliers collés'], [/undefined|NaN|Infinity|\[object/, 'valeur vide'], [/\*/, 'signe ×'], [/ -\d|\(-\d/, 'signe moins']];
  const lit = (o, c) => { if (typeof o == 'string') { const t = o.replace(/<[^>]+>/g, '|'); for (const [r, n] of FAUX) assert.ok(!r.test(t), `${n}, ${c} : ${t}`); assert.equal((o.match(/<b>/g) || []).length, (o.match(/<\/b>/g) || []).length, c + ' : gras mal fermé'); } else if (o && typeof o == 'object') for (const k in o) lit(o[k], c + '.' + k); };
  for (const n of [4, 3]) for (let g = 1; g <= 200; g++) { const T = tirer(n, g); lit(problemes(T), n + 'e'); lit(chantiers(T, g), n + 'e chantier'); }
});
