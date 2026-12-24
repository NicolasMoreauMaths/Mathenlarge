const test = require('node:test'), assert = require('node:assert'), C = require('../commandes.js');
const toutes = []; C.SERVICES.forEach((s, i) => s.commandes.forEach((_, r) => { for (let g = 1; g <= 400; g++) toutes.push(C.tirer(i, r, g)); }));
const uniques = [...new Map(toutes.map(c => [JSON.stringify([c.service, c.matiere, c.taux, c.connus, c.table]), c])).values()];

test('chaque commande tirée est faisable, avec des nombres simples', () => {
  for (const c of uniques) {
    assert.ok(!c.connus.includes(c.table)); if (!c.service || c.service === 1) assert.ok(c.table <= 12);
    const p = C.solution(c); assert.ok(p, JSON.stringify(c));
    for (const q of C.chaine(p)) assert.ok(C.decimales(q.valeur) <= 2, q.n + ' ' + q.valeur);
    assert.strictEqual(C.premiereErreur(c, p), null);
  }
});
test('le premier service se fait sans + ni −, le second en a besoin', () => {
  for (const c of uniques.filter(c => c.service < 2)) assert.strictEqual(!!C.solution({ ...c, outils: c.outils.filter(o => 'x/'.includes(o.op)) }), c.service === 0, JSON.stringify(c));
});
test('exemple de la leçon : 10 monstres avec 8 et 2', () => {
  const c = { ...C.tirer(0, 0, 1), table: 10 }, a = C.connu(c, 4), l = [a];
  const h = C.appliquer(C.outil('x2'), [a], l, c); h.valeur = 600; const d = C.appliquer(C.outil('/2'), [a], l, c); d.valeur = 150;
  const f = C.appliquer(C.outil('+'), [h, d], [a, h, d], c); f.valeur = 750;
  assert.deepStrictEqual(C.lignesCalcul(c, f).map(x => x.replace(/\u00a0/g, ' ')), ['On obtient 10 monstres avec 8 monstres et 2 monstres.', '4 monstres : 300 g', '8 monstres : 300 × 2 = 600 g', '2 monstres : 300 ÷ 2 = 150 g', '10 monstres : 600 + 150 = 750 g']);
  assert.strictEqual(C.etape4(c, 750).replace(/\u00a0/g, ' '), 'Donc, pour 10 monstres, il faut 750 g de ragoût.');
});
test('erreurs : la première fausse est trouvée, l\'erreur additive est reconnue', () => {
  const c = C.tirer(0, 0, 1), a = C.connu(c, 4), p = C.appliquer(C.outil('x2'), [a], [a], c); p.valeur = 304;
  assert.strictEqual(C.premiereErreur(c, p), p);
  assert.match(C.diagnostic(c, p, 1), /ce n'est pas 4.g de plus/);
  assert.match(C.diagnostic(c, p, 3), /300 × 2 = 600/);
  const q = C.appliquer(C.outil('x2'), [p], [a, p], c); q.valeur = 1200; assert.strictEqual(C.premiereErreur(c, q), p);
});
test('refus : couper un monstre, plat vide, trop grand, déjà prêt', () => {
  const c = C.tirer(0, 0, 1), p = n => C.connu(c, n);
  assert.strictEqual(C.appliquer(C.outil('/2'), [p(5)], [], c).refus, 'moitie');
  assert.strictEqual(C.appliquer(C.outil('-'), [p(5), p(5)], [], c).refus, 'vide');
  assert.strictEqual(C.appliquer(C.outil('x3'), [p(12)], [], c).refus, 'grand');
  assert.strictEqual(C.appliquer(C.outil('x2'), [p(4)], [p(8)], c).refus, 'deja');
  assert.deepStrictEqual(C.appliquer(C.outil('-'), [p(2), p(10)], [], c).parents.map(x => x.n), [10, 2]);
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
test('étape 2 : la bonne étiquette suit le chemin ; services 1 et 2, toujours la linéarité', () => {
  for (const c of uniques) {
    const p = C.solution(c), l = C.etiquettesMethode(c, p, C.alea(c.table)), bonnes = l.filter(e => e.ok).map(e => e.cle).sort();
    assert.strictEqual(l.length, 4); assert.deepStrictEqual(bonnes, C.methodes(p).slice().sort());
    assert.ok(l.every(e => e.p && e.mot && !/ à le | de le /.test(e.p)));
    if (c.service < 2) { assert.deepStrictEqual(bonnes, ['linearite']); assert.ok(!c.outils.some(o => o.op === 'x' && o.k === c.table)); }
  }
});
test('« 100 g, puis × » : linéarité et passage à l\'unité sont acceptés, avec leur rédaction', () => {
  const c = { ...C.tirer(2, 3, 1), taux: .015, connus: [400], table: 700 }, a = C.connu(c, 400), net = l => l.map(x => x.replace(/\u00a0/g, ' '));
  const cent = C.appliquer(C.outil('/4'), [a], [], c); cent.valeur = 1.5; const p = C.appliquer(C.outil('x7'), [cent], [], c); p.valeur = 10.5;
  assert.deepStrictEqual(C.methodes(p), ['linearite', 'unite']);
  assert.deepStrictEqual(net(C.lignesCalcul(c, p, 'unite')), ['On cherche le prix pour 100 g, puis pour 700 g.', 'Pour 100 g : 6 ÷ 4 = 1,50 €', 'Pour 700 g : 1,50 × 7 = 10,50 €']);
  const deux = C.appliquer(C.outil('/2'), [a], [], c); assert.deepStrictEqual(C.methodes(C.appliquer(C.outil('x3'), [deux], [], c)), ['linearite']);
  const un = { ...c, taux: 2, connus: [10], matiere: 'carottes' }; assert.deepStrictEqual(C.methodes(C.appliquer(C.outil('x2'), [C.connu(un, 10)], [], un)), ['linearite'], 'le lot connu n\'est pas une unité choisie');
});
test('livraison : la question change de sens, les phrases suivent', () => {
  const net = s => s.replace(/\u00a0/g, ' ').replace(/<\/?b>/g, ''), cas = (r, taux, k, n) => { const c = { ...C.tirer(3, r, 1), taux, connus: [k], table: n }, m = C.MATIERES[c.matiere]; return [net(m.connu(C.compte(c, k), C.quantite(C.vrai(c, k), m))), net(m.question(C.compte(c, n))), net(C.etape4(c, C.vrai(c, n)))]; };
  assert.deepStrictEqual(cas(0, .3, 20, 50), ['La charrette roule toujours à la même allure : en 20 min, elle parcourt 6 km.', 'La charrette roule 50 min. Quelle distance ?', 'Donc, en 50 min, la charrette parcourt 15 km.']);
  assert.deepStrictEqual(cas(1, 5, 12, 9), ['La charrette roule toujours à la même allure : en 1 h, elle parcourt 12 km.', 'Distance à parcourir : 9 km. Quelle durée ?', 'Donc, pour parcourir 9 km, il faut 45 min.']);
  assert.deepStrictEqual(cas(2, 2.5, 2, 7), ['Sur la carte, 2 cm représentent 5 km en réalité.', 'Sur la carte : 7 cm. Quelle distance réelle ?', 'Donc, 7 cm sur la carte représentent 17,5 km en réalité.']);
  assert.deepStrictEqual(cas(3, .4, 5, 8), ['Sur la carte, 2 cm représentent 5 km en réalité.', 'Distance réelle : 8 km. Quelle distance sur la carte ?', 'Donc, 8 km en réalité sont représentés par 3,2 cm sur la carte.']);
  for (const c of uniques.filter(c => c.service === 3)) { const l = C.etiquettesPhrase(c, C.vrai(c, c.table), C.alea(2)); assert.strictEqual(new Set(l.map(e => e.t)).size, 4); if (c.matiere === 'duree') { assert.strictEqual(C.vrai(c, c.connus[0]), 60); assert.ok(C.vrai(c, c.table) < 60); } }
});
test('marché : passage à l\'unité et linéarité donnent le même prix, dans la rédaction de la leçon', () => {
  const c = { ...C.tirer(2, 0, 1), taux: 1.5, connus: [6], table: 9 }, a = C.connu(c, 6), f = (code, l, v) => { const p = C.appliquer(C.outil(code), l, [], c); p.valeur = v; return p; }, net = l => l.map(x => x.replace(/\u00a0/g, ' '));
  const un = f('/6', [a], 1.5), u = f('x9', [un], 13.5), trois = f('/2', [a], 4.5), l = f('+', [a, trois], 13.5);
  assert.strictEqual(C.methode(u), 'unite'); assert.strictEqual(C.methode(l), 'linearite');
  assert.deepStrictEqual(net(C.lignesCalcul(c, u, 'unite')), ['On cherche le prix pour 1 kg, puis pour 9 kg.', 'Pour 1 kg : 9 ÷ 6 = 1,50 €', 'Pour 9 kg : 1,50 × 9 = 13,50 €']);
  assert.deepStrictEqual(net(C.lignesCalcul(c, l, 'linearite')), ['On obtient 9 kg avec 6 kg et 3 kg.', '6 kg : 9 €', '3 kg : 9 ÷ 2 = 4,50 €', '9 kg : 9 + 4,50 = 13,50 €']);
  assert.ok(!/unité|cherche/.test(C.lignesCalcul(c, u).join()), 'avant l\'étape 2, les calculs ne nomment pas la méthode');
  assert.strictEqual(net([C.etape4(c, 13.5)])[0], 'Donc, 9 kg de citrouilles coûtent 13,50 €.');
});
test('marché : partages impossibles refusés, erreur additive et division inversée reconnues', () => {
  const c = { ...C.tirer(2, 0, 1), taux: 4, connus: [3], table: 7 }, a = C.connu(c, 3);
  assert.strictEqual(C.appliquer(C.outil('/7'), [a], [a], c).refus, 'juste');
  assert.strictEqual(C.appliquer(C.outil('/2'), [a], [a], c).n, 1.5);
  const g = { ...C.tirer(2, 3, 1), taux: .015 }, x = C.connu(g, 5); assert.strictEqual(C.appliquer(C.outil('/5'), [x], [], g).refus, 'centimes');
  const p = C.appliquer(C.outil('/3'), [a], [a], c); p.valeur = 10; assert.match(C.diagnostic(c, p, 1), /ce n'est pas 2.€ de moins/); p.valeur = .25; assert.match(C.diagnostic(c, p, 1), /l'ordre de ta division/);
});
