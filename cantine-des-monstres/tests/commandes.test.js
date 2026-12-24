const test = require('node:test'), assert = require('node:assert'), C = require('../commandes.js');
const toutes = []; C.SERVICES.forEach((s, i) => s.commandes.forEach((_, r) => { for (let g = 1; g <= 400; g++) toutes.push(C.tirer(i, r, g)); }));
const decimales = v => (String(C.net(v)).split('.')[1] || '').length;

// Cherche tous les plats possibles, en remplissant les ardoises juste
function chercher(cmd) {
  let plats = cmd.connus.map(n => C.connu(cmd, n)), bouge = true, tours = 0;
  while (bouge && tours++ < 6) {
    bouge = false;
    for (const o of cmd.outils) for (const a of plats.slice()) for (const b of (o.op === '+' || o.op === '-') ? plats.slice() : [null]) {
      const r = C.appliquer(o, b ? [a, b] : [a], plats);
      if (r.refus) continue; r.valeur = C.vrai(cmd, r.n); plats.push(r); bouge = true;
    }
  }
  return plats;
}
test('chaque commande tirée est faisable, avec des nombres simples', () => {
  for (const c of toutes) {
    assert.ok(c.table <= 12 && !c.connus.includes(c.table));
    const p = chercher(c).find(p => p.n === c.table); assert.ok(p, JSON.stringify(c));
    for (const q of C.chaine(p)) assert.ok(decimales(q.valeur) <= 2, q.n + ' ' + q.valeur);
    assert.strictEqual(C.premiereErreur(c, p), null);
  }
});
test('le premier service se fait sans + ni −, le second en a besoin', () => {
  for (const c of toutes) {
    const seuls = chercher({ ...c, outils: c.outils.filter(o => 'x/'.includes(o.op)) }).some(p => p.n === c.table);
    assert.strictEqual(seuls, c.service === 0, JSON.stringify(c));
  }
});
test('exemple de la leçon : 10 monstres avec 8 et 2', () => {
  const c = { ...C.tirer(0, 0, 1), table: 10 }, a = C.connu(c, 4), l = [a];
  const h = C.appliquer(C.outil('x2'), [a], l); h.valeur = 600; const d = C.appliquer(C.outil('/2'), [a], l); d.valeur = 150;
  const f = C.appliquer(C.outil('+'), [h, d], [a, h, d]); f.valeur = 750;
  assert.deepStrictEqual(C.lignesCalcul(c, f).map(x => x.replace(/\u00a0/g, ' ')), ['On obtient 10 monstres avec 8 monstres et 2 monstres.', '4 monstres : 300 g', '8 monstres : 300 × 2 = 600 g', '2 monstres : 300 ÷ 2 = 150 g', '10 monstres : 600 + 150 = 750 g']);
  assert.strictEqual(C.etape4(c, 750).replace(/\u00a0/g, ' '), 'Donc, pour 10 monstres, il faut 750 g de ragoût.');
});
test('erreurs : la première fausse est trouvée, l\'erreur additive est reconnue', () => {
  const c = C.tirer(0, 0, 1), a = C.connu(c, 4), p = C.appliquer(C.outil('x2'), [a], [a]); p.valeur = 304;
  assert.strictEqual(C.premiereErreur(c, p), p);
  assert.match(C.diagnostic(c, p, 1), /ce n'est pas 4 g de plus/);
  assert.match(C.diagnostic(c, p, 3), /300 × 2 = 600/);
  const q = C.appliquer(C.outil('x2'), [p], [a, p]); q.valeur = 1200; assert.strictEqual(C.premiereErreur(c, q), p);
});
test('refus : couper un monstre, plat vide, trop grand, déjà prêt', () => {
  const c = C.tirer(0, 0, 1), p = n => C.connu(c, n);
  assert.strictEqual(C.appliquer(C.outil('/2'), [p(5)], []).refus, 'moitie');
  assert.strictEqual(C.appliquer(C.outil('-'), [p(5), p(5)], []).refus, 'vide');
  assert.strictEqual(C.appliquer(C.outil('x3'), [p(12)], []).refus, 'grand');
  assert.strictEqual(C.appliquer(C.outil('x2'), [p(4)], [p(8)]).refus, 'deja');
  assert.deepStrictEqual(C.appliquer(C.outil('-'), [p(2), p(10)], []).parents.map(x => x.n), [10, 2]);
});
test('nombres à la française', () => {
  assert.strictEqual(C.lire('4,5'), 4.5); assert.strictEqual(C.lire('4.5'), 4.5); assert.strictEqual(C.lire('1 200'), 1200);
  for (const x of ['', ',5', '4,', 'a']) assert.strictEqual(C.lire(x), null);
  assert.strictEqual(C.nombre(4.5), '4,5'); assert.strictEqual(C.nombre(1200), '1\u202f200');
});
test('étiquettes : deux bonnes sur quatre, sans doublon', () => {
  for (const c of toutes) { const h = C.alea(c.taux * 100 + c.table);
    for (const l of [C.etiquettesGrandeurs(c, h), C.etiquettesPhrase(c, C.vrai(c, c.table), h)]) { assert.strictEqual(l.length, 4); assert.strictEqual(new Set(l.map(e => e.t)).size, 4); assert.strictEqual(l.filter(e => e.ok).length, 2); assert.ok(l.every(e => e.ok || e.p)); } }
});
test('étape 2 : la linéarité est la seule bonne étiquette, et le chemin de l\'élève en est toujours', () => {
  for (const c of toutes) {
    const p = chercher(c).find(p => p.n === c.table), l = C.etiquettesMethode(c, p, C.alea(c.table));
    assert.deepStrictEqual(l.filter(e => e.ok).map(e => e.t), ['la linéarité']); assert.strictEqual(l.length, 4);
    assert.ok(l.every(e => e.ok || (e.p && e.mot && !/linéarité/.test(e.p) && !/ à le /.test(e.p))));
    // Sinon, « 1 monstre, puis × » serait un passage à l'unité : il faudrait accepter cette réponse
    assert.ok(!c.outils.some(o => o.op === 'x' && o.k === c.table));
  }
});
