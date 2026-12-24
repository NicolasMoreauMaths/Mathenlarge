const test = require('node:test'), assert = require('node:assert'), C = require('../pieges.js'), X = C.pieges;
const net = t => t.replace(/[\u00a0\u202f]/g, ' ').replace(/<\/?b>/g, ''), toutes = [];
for (let g = 1; g <= 600; g++) for (let r = 0; r < 4; r++) toutes.push(C.tirer(X.PIEGES, r, g));
const uniques = [...new Map(toutes.map(c => [JSON.stringify(c), c])).values()];

test('proportionnelle quand les trois quotients sont égaux, et seulement là', () => {
  assert.ok(uniques.length > 25);
  for (const c of uniques) {
    const q = c.s.map(X.quotient); assert.strictEqual(new Set(q).size === 1, c.prop, JSON.stringify(c));
    assert.ok(q.every(v => C.decimales(v) <= 2 && C.egal(v * 1, v)), JSON.stringify(q)); c.s.forEach(([x, y]) => assert.ok(C.egal(X.quotient([x, y]) * x, y)));
    assert.ok(!c.s.some(([x]) => x === c.q)); assert.ok(C.decimales(X.naif(c)) <= 2); assert.strictEqual(C.lieu(c), 'reserve');
  }
});
test('chaque partie a une ou deux commandes proportionnelles, jamais toujours au même endroit', () => {
  const vus = new Set(); for (let g = 1; g <= 300; g++) { const l = [0, 1, 2, 3].map(r => C.tirer(X.PIEGES, r, g).prop); const n = l.filter(Boolean).length; assert.ok(n === 1 || n === 2); vus.add(l.join()); }
  assert.strictEqual(vus.size, 3);
});
test('étiquettes : sans doublon, chaque fausse a son explication', () => {
  for (const c of toutes) { const h = C.alea(c.q + c.s[0][1]);
    for (const [l, n] of [[X.etiquettesGrandeurs(c, h), 2], [X.etiquettesOrdre(c, h), 2], [X.etiquettesConclusion(c, h), 2], [X.etiquettesReponse(c, h), c.prop ? 2 : 1], ...(c.prop ? [[X.etiquettesCalcul(c, h), 2], [X.etiquettesMethode(c, h), 2]] : [])]) {
      assert.strictEqual(new Set(l.map(e => net(e.t))).size, l.length, JSON.stringify(l.map(e => e.t))); assert.strictEqual(l.filter(e => e.ok).length, n); assert.ok(l.every(e => e.ok || e.p)); } }
});
test('rédaction de la leçon', () => {
  const de = (type, prop, s, q, r = {}) => ({ piege: type, prop, s, q, ...r });
  const t = de('taille', false, [[2, 60], [5, 100], [10, 150]], 20);
  assert.strictEqual(net(X.etape1(t)), 'Les deux grandeurs sont l\'âge du monstre (en années) et la taille du monstre (en cm).'); assert.strictEqual(X.nomQuotient(t), 'taille ÷ âge');
  assert.strictEqual(X.conclusion(t), 'Les quotients ne sont pas tous égaux, donc la taille n\'est pas proportionnelle à l\'âge du monstre.');
  assert.strictEqual(net(X.phraseReponse(t)), 'Donc, avec ces mesures, on ne peut pas calculer sa taille à 20 ans.');
  const a = de('affiche', true, [[2, 3], [5, 7.5], [10, 15]], 8);
  assert.strictEqual(X.conclusion(a), 'Les quotients sont tous égaux, donc le prix est proportionnel au nombre de donuts.');
  assert.deepStrictEqual(X.lignesCalcul(a, 12, 'coefficient').map(net), ['On multiplie le nombre de donuts par le coefficient.', 'Coefficient : 3 ÷ 2 = 1,5', '8 × 1,5 = 12 €']);
  assert.deepStrictEqual(X.lignesCalcul(a, 12, 'unite').map(net), ['On cherche le prix pour 1 donut, puis pour 8 donuts.', 'Pour 1 donut : 3 ÷ 2 = 1,50 €', 'Pour 8 donuts : 1,50 × 8 = 12 €']);
  assert.strictEqual(net(X.phraseReponse(a)), 'Donc, un sachet de 8 donuts coûte 12 €.');
  const f = de('frais', false, [[1, 7], [2, 10], [4, 16]], 10, { fixe: 4, bol: 3 }); assert.strictEqual(net(X.phraseReponse(f)), 'Donc, 10 bols de soupe livrés coûtent 34 €.');
  assert.strictEqual(net(X.phraseReponse(de('cuisson', false, [[1, 60], [2, 60], [5, 60]], 10))), 'Donc, pour 10 citrouilles, il faut 60 min.');
  assert.strictEqual(net(X.phraseReponse(de('tonneau', true, [[2, 9], [4, 18], [10, 45]], 12))), 'Donc, en 12 min, il coule 54 L de jus.');
});
test('les frais de livraison donnent bien les prix affichés', () => { for (const c of uniques.filter(c => c.piege === 'frais')) for (const [x, y] of c.s) assert.strictEqual(c.fixe + x * c.bol, y); });
test('erreurs de quotient : l\'aide se précise', () => {
  const t = { piege: 'taille', prop: false, s: [[2, 60], [5, 100], [10, 150]], q: 20 };
  assert.match(X.diagnosticQuotient(t, 0, 120, 1), /multiplié/); assert.match(X.diagnosticQuotient(t, 0, 25, 1), /2 × 25 donne-t-il 60/); assert.match(X.diagnosticQuotient(t, 0, 25, 3), /60 ÷ 2 = 30/);
});
