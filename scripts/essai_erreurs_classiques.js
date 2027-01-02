/* Essai de erreurs-classiques.js : node scripts/essai_erreurs_classiques.js
   Sur des milliers de tirages : jamais d'explication pour une réponse juste (formes équivalentes comprises),
   jamais la bonne réponse dans le texte ; puis les erreurs classiques attendues, une par une. */
'use strict';
const assert = require('assert');
const EC = require('../erreurs-classiques.js');
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const sg = () => Math.random() < .5 ? 1 : -1;
const R = x => Math.round(x * 1000) / 1000;
const pgcd = (a, b) => b ? pgcd(b, a % b) : a;
const T = 20000;
let textes = new Set(), juges = 0, nuls = 0;

const nombres = t => (t.match(/\d+(,\d+)?/g) || []).map(x => parseFloat(x.replace(',', '.')));
/* mot : la fonction et ses arguments, pour le message ; secrets : les nombres à ne jamais écrire */
function controle(nom, args, secrets) {
  const t = EC[nom](...args); juges++;
  if (t === null) { nuls++; return t; }
  assert(typeof t === 'string' && /^(Tu as|Ta fraction)/.test(t) && /\.$/.test(t), nom + JSON.stringify(args) + t);
  assert(!/undefined|NaN|\bnull\b|\/\//.test(t), t);
  nombres(t).forEach(n => secrets.forEach(s => assert(Math.abs(n - Math.abs(s)) > 1e-9, `réponse visible : ${nom} ${JSON.stringify(args)} → ${t}`)));
  textes.add(nom + ' | ' + t.replace(/\([^)]*\)/g, '(…)'));
  return t;
}
const juste = (nom, args) => assert.strictEqual(EC[nom](...args), null, 'réponse juste expliquée : ' + nom + JSON.stringify(args));

/* ---------- nombres relatifs ---------- */
for (let i = 0; i < T; i++) {
  const dec = i % 4 === 0, n = () => sg() * (dec ? rnd(5, 159) / 10 : rnd(1, 45));
  const t = Array.from({ length: i % 2 ? 2 : rnd(2, 6) }, n), s = R(t.reduce((a, b) => a + b, 0));
  juste('somme', [t, s]); juste('somme', [t, R(s + 1e-12)]);
  const d = t.map(Math.abs);
  [-s, R(d.reduce((a, b) => a + b, 0)), -R(d.reduce((a, b) => a + b, 0)), R(d[0] - d[1]), R(d[1] - d[0]), R(s - t[0]), R(s - 2 * t[1]), R(t[0] * t[1]), rnd(-60, 60)]
    .forEach(u => { if (Math.abs(u - s) > 1e-9) controle('somme', [t, u], [s]); });
  const a = rnd(-18, 18), b = sg() * rnd(1, 15);
  juste('soustraction', [a, b, a - b]);
  for (const u of [a + b, b - a, Math.abs(a) + Math.abs(b), Math.abs(a) - Math.abs(b), rnd(-40, 40)]) if (u !== a - b) controle('soustraction', [a, b, u], [a - b]);
}
/* calcul : les quatre opérations, entiers et relatifs, toutes les réponses autour de la bonne */
for (let i = 0; i < T; i++) {
  const o = '+−×÷'[i % 4], z = i % 3 ? sg : () => 1;
  let a = z() * rnd(0, 30), b = z() * rnd(2, 12);
  if (o === '÷') a = b * z() * rnd(1, 12);
  const r = o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : a / b;
  juste('calcul', [a, o, b, r]);
  const ecrit = x => x < 0 ? `(−${-x})` : i % 5 ? String(x) : `(+${x})`;
  juste('ecriture', [`${ecrit(a)} ${o} ${ecrit(b)}`, r]);
  for (const u of [-r, a + b, a - b, a * b, r + 10, r - 10, r + 1, r - 1, Math.abs(a) * (Math.abs(b) + 1), rnd(-90, 90)]) if (u !== r) {
    const t = controle('calcul', [a, o, b, u], [r]);
    assert.strictEqual(EC.ecriture(`${ecrit(a)} ${o} <b>${ecrit(b)}</b>`, u), t);
  }
}
/* ---------- fractions ---------- */
for (let i = 0; i < T; i++) {
  const b = rnd(2, 9), d = rnd(2, 9), a = rnd(1, 9), c = rnd(1, 9), D = b * d / pgcd(b, d) * rnd(1, 2), A = a * D / b, C = c * D / d;
  const k = rnd(2, 7); juste('facteur', [b, b * k, k]); for (let u = 1; u < 40; u++) if (u !== k) controle('facteur', [b, b * k, u], [k]);
  juste('numerateur', [a, b, D, A]); for (const u of [a, a + D - b, D / b, A + D / b, rnd(0, 90)]) if (u !== A) controle('numerateur', [a, b, D, u], [A]);
  juste('denominateurCommun', [[b, d], D]); juste('denominateurCommun', [[b, d], b * d]);
  for (const u of [b + d, b, d, 2 * b, 1, 2, rnd(1, 60)]) if (u % b || u % d) controle('denominateurCommun', [[b, d], u], [b * d / pgcd(b, d)]);
  const o = A > C && i % 2 ? '−' : '+', N = o === '+' ? A + C : A - C, g = pgcd(N, D), m = rnd(1, 5);
  juste('sommeFractions', [A, C, D, o, [a, b, c, d], N / g * m, D / g * m]); juste('sommeFractions', [A, C, D, o, [a, b, c, d], N * m, D * m]);
  for (const [x, y] of [[a + c, b + d], [N, 2 * D], [N, D * D], [A + C, D], [A - C, D], [a + c, D], [a - c, D], [D, N], [rnd(1, 90), rnd(1, 90)]]) if (x * D !== y * N) controle('sommeFractions', [A, C, D, o, [a, b, c, d], x, y], [N, D]);
  const P = a * c, Q = b * d, h = pgcd(P, Q);
  juste('produitFractions', [a, b, c, d, P / h * m, Q / h * m]); juste('fractionSimplifiee', [P, Q, P / h * m, Q / h * m]);
  for (const [x, y] of [[a + c, b + d], [a + c, Q], [P, b + d], [a * d, b * c], [Q, P], [h, h], [P / h, Q], [P, Q / h], [rnd(1, 90), rnd(1, 90)]]) if (x * Q !== y * P) {
    controle('produitFractions', [a, b, c, d, x, y], [P / h, Q / h]); controle('fractionSimplifiee', [P, Q, x, y], [P / h, Q / h]); }
  juste('barreProduit', [a, b, c, d, [c, a], [b, d]]); juste('inverseDiviseur', [a, b, c, d, d, c]); juste('inverseDiviseur', [a, b, c, d, d * m, c * m]);
  for (const v of [[a, b, c, d], [c, d, a, b], [a, d, b, c], [b, d, a, c]]) { const z = [a, c].sort().join() === v.slice(0, 2).sort().join() && [b, d].sort().join() === v.slice(2).sort().join(); if (!z) controle('barreProduit', [a, b, c, d, v.slice(0, 2), v.slice(2)], [P, Q]); }
  for (const [x, y] of [[c, d], [b, a], [a, b]]) if (x * c !== y * d) controle('inverseDiviseur', [a, b, c, d, x, y], [d, c]);
  const n1 = a * k * m, d1 = b * k * m; juste('simplification', [n1, d1, k, n1 / k, d1 / k]);
  for (const [x, y] of [[n1 - k, d1 - k], [n1 / k, d1], [n1, d1 / k], [n1, d1], [d1 / k, n1 / k], [a, b], [rnd(1, 90), rnd(1, 90)]]) if (x !== n1 / k || y !== d1 / k) controle('simplification', [n1, d1, k, x, y], [n1 / k, d1 / k]);
  const F = [[1, 2], [a, b + 1], [c, d + 2]], ordre = [...F].sort((p, q) => p[0] / p[1] - q[0] / q[1]), v = ordre.map(f => f[0] / f[1]);
  if (v[0] < v[1] && v[1] < v[2]) { juste('rangement', [ordre]); [[2, 1, 0], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1]].forEach(p => controle('rangement', [p.map(j => ordre[j])], [])); }
}
/* ---------- calcul littéral ---------- */
for (let i = 0; i < T; i++) {
  const t = Array.from({ length: rnd(2, 4) }, () => rnd(1, 9)), s = t.reduce((a, b) => a + b, 0);
  juste('total', [t, s]); for (let u = 0; u < 30; u++) if (u !== s) controle('total', [t, u], [s]);
  const M = (c, v) => ({ c, v: v || {} }), f = i % 3 ? M(rnd(2, 7)) : M(1, { x: 1 }), q = i % 2 ? M(rnd(1, 9)) : M(rnd(1, 5), { [i % 5 ? 'x' : 'y']: 1 });
  const v = { ...f.v }; for (const k in q.v) v[k] = (v[k] || 0) + q.v[k]; const r = M(f.c * q.c, v);
  juste('produitLitteral', [f, q, r]); juste('produitLitteral', [q, f, M(r.c, { ...v, z: 0 })]);
  for (const u of [q, f, M(+('' + f.c + q.c), q.v), M(1, { x: f.c }), M(1, { x: q.c }), M(rnd(1, 50), v)]) if (JSON.stringify(u) !== JSON.stringify(r) && !(u.c === r.c && JSON.stringify(u.v) === JSON.stringify(r.v))) controle('produitLitteral', [f, q, u], [r.c]);
}

/* ---------- les erreurs classiques attendues ---------- */
[['somme', [[-3, 5], -8], /additionné les distances à zéro \(3 \+ 5\)/], ['somme', [[-3, 5], -2], /plus grande distance à zéro/], ['somme', [[-3, -5], 8], /perdu le signe/],
 ['somme', [[-3, -5], -2], /différence des distances à zéro/], ['somme', [[3.5, 2.7], 5.12], /dix dixièmes/],
 ['soustraction', [-4, -6, -10], /sans prendre son opposé.*Ou alors/], ['calcul', [-4, '×', -6, -24], /nombre pair.*positif/], ['calcul', [-4, '×', 6, 24], /oublié le signe/],
 ['calcul', [3, '×', 4, 7], /additionné au lieu/], ['calcul', [7, '×', 8, 49], /table/], ['calcul', [32, '−', 17, 25], /retenue/], ['calcul', [56, '÷', 8, 6], /ligne d’à côté/],
 ['sommeFractions', [3, 2, 6, '+', [1, 2, 1, 3], 2, 5], /dénominateurs entre eux/], ['sommeFractions', [3, 2, 6, '+', [1, 2, 1, 3], 2, 6], /numérateurs de départ/],
 ['numerateur', [1, 2, 6, 1], /seulement le dénominateur/], ['numerateur', [1, 2, 6, 5], /ajouté le même nombre/], ['denominateurCommun', [[2, 3], 5], /additionné les dénominateurs/],
 ['simplification', [12, 18, 6, 6, 9], /bien égale/], ['simplification', [12, 18, 6, 6, 12], /soustrait au lieu de diviser/],
 ['rangement', [[[1, 2], [1, 3], [1, 5]]], /plus grande à la plus petite/],
 ['produitLitteral', [{ c: 3, v: {} }, { c: 5, v: {} }, { c: 5, v: {} }], /recopié/], ['produitLitteral', [{ c: 3, v: {} }, { c: 2, v: { x: 1 } }, { c: 32, v: { x: 1 } }], /collé/]
].forEach(([nom, args, attendu]) => { const t = EC[nom](...args); assert(t && attendu.test(t.replace(/\u00a0/g, ' ')), nom + JSON.stringify(args) + ' → ' + t); });

if (process.argv.includes('-v')) [...textes].sort().forEach(t => console.log(t));
console.log(`OK : ${juges} réponses fausses jugées (${nuls} sans explication), ${textes.size} textes différents, aucune réponse juste expliquée, aucune réponse donnée.`);
