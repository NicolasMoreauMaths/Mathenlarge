/* node semaine-maths/equipe/tests/monde.js : vérifie les tirages sur 1 500 parties, avec un calcul indépendant de la réflexion. */
const M = require('../monde.js'), ok = (c, t) => { if (!c) { console.log('RATÉ', t); process.exit(1); } };
const t0 = Date.now(), types = {}, fins = {}; let complices = [0, 0, 0], agit = 0, pire = 0; const parBons = [0, 0, 0, 0];
/* angle d'arrivée = angle de départ, mesurés sur la direction du miroir */
const angle = (a, b, u) => Math.acos(Math.min(1, Math.abs((b[0] - a[0]) * u[0] + (b[1] - a[1]) * u[1]) / Math.hypot(b[0] - a[0], b[1] - a[1])));
for (let g = 1; g <= 1500; g++) {
  const graine = g * 7919 % 2147483647;
  for (let k = 0; k < 3; k++) {
    const d = Date.now(), s = M.manche(graine, k); pire = Math.max(pire, Date.now() - d); types[k + s.miroir.t] = (types[k + s.miroir.t] || 0) + 1;
    const [x, y] = s.reflet, B = s.ampoule, mid = [(x + B[0]) / 2, (y + B[1]) / 2], b = M.bouts(s.miroir), n = Math.hypot(b[1][0] - b[0][0], b[1][1] - b[0][1]), u = [(b[1][0] - b[0][0]) / n, (b[1][1] - b[0][1]) / n];
    ok(b.length === 2 && n > 3, 'miroir visible ' + graine); ok(Math.abs(M.cote(s.miroir, mid[0], mid[1])) < 1e-9, 'le miroir passe par le milieu'); ok(Math.abs((x - B[0]) * u[0] + (y - B[1]) * u[1]) < 1e-9, 'perpendiculaire au miroir');
    const t = M.tirer(s, x, y); ok(t.fin === 'gagne', 'viser le reflet allume'); ok(Math.abs(angle(t.leg1[0], t.leg1[1], u) - angle(t.leg2[0], t.leg2[1], u)) < 1e-6, 'angles égaux');
    ok(M.tirer(s, B[0], B[1]).fin === 'encre1', 'viser l’ampoule tout droit échoue');
    let bons = 0; for (let i = 0; i <= 10; i++) for (let j = 0; j <= 8; j++) if (i !== s.lampe[0] || j !== s.lampe[1]) { const f = M.tirer(s, i, j).fin; fins[f] = (fins[f] || 0) + 1; if (f === 'gagne') bons++; } ok(bons >= 1 && bons <= 3, 'trois points au plus'); parBons[bons]++;
  }
  ok(M.manche(graine, 1).miroir.t !== M.manche(graine, 2).miroir.t, 'miroirs différents');
  for (const sorte of [0, 1, 2, 3]) { const m = M.morceau(graine, sorte), f = M.truquer(graine, m, sorte), i = M.avecFaux(m, f); ok(m.gouttes.length === 4, '4 gouttes'); ok(i.filter((q, k) => q + '' !== M.reflet(m.miroir, ...m.gouttes[k]) + '').length === 1, 'un seul faux'); ok(new Set([...m.gouttes, ...i].map(String)).size === 8, 'aucune goutte l’une sur l’autre'); }
  complices[M.complice(graine, 3)]++; agit += M.pirateAgit(graine); ok(new Set(M.missions(graine)).size === 3, 'missions différentes');
}
for (const nb of [2, 3]) for (let k = 0; k < 4; k++) { const r = M.roles(nb, k); ok(new Set(Object.values(r)).size === nb, 'chacun a un rôle'); }
for (const role of ['lampe', 'plan', 'miroir']) ok(new Set([0, 1, 2].map(k => M.roles(3, k)[role])).size === 3, 'chacun tient chaque rôle une fois');
console.log('OK', { types, fins, parBons, complices, pirate: agit, pireTirage: pire + ' ms', duree: Date.now() - t0 + ' ms' });
