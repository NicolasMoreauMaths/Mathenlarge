/* Joue des parties entières avec de vrais clics.
   node jouer.js <adresse du dépôt servi> [port de l'émulateur] [dossier des captures]
   Sans émulateur : la page des trois écrans. Avec : trois navigateurs séparés, en direct puis sans le direct. */
const { chromium } = require('playwright'), M = require('../monde.js');
const [BASE, PORT, VUES] = [process.argv[2] || 'http://127.0.0.1:8790', process.argv[3], process.argv[4]], assez = t => new Promise(r => setTimeout(r, t));
const exige = (c, t) => { if (!c) throw new Error('RATÉ : ' + t); };
async function partie(nom, J, lire, photo) {   /* J : { zone, page } par joueur */
  const nb = J.length, B = (i, t) => J[i].zone.getByRole('button', { name: t, exact: false }), clic = async (i, t) => { await B(i, t).first().click({ timeout: 15000 }); };
  const toucher = async (i, x, y, x2, y2) => {
    const t = J[i].zone.locator('canvas'); await t.scrollIntoViewIfNeeded(); const b = await t.boundingBox(), w = b.width, MG = w < 420 ? 20 : 28, U = (w - MG - 4) / (M.NX + 2 * M.BORD), P = (x, y) => [b.x + MG + (x + M.BORD) * U, b.y + (M.NY + M.BORD - y) * U + 4], m = J[i].page.mouse;
    await m.move(...P(x, y)); await m.down(); if (x2 !== undefined) await m.move(...P(x2, y2), { steps: 4 }); await m.up();
  };
  const texte = (i, t) => J[i].zone.getByText(t, { exact: false }).first().waitFor({ timeout: 15000 });
  const F0 = await lire(), g = F0.graine, comp = M.complice(g, nb); let faux = null;
  for (let i = 0; i < nb; i++) { await clic(i, 'Ouvrir mon enveloppe'); if (i === comp) await texte(i, 'complice du pirate'); else exige(!(await J[i].zone.innerText()).includes('complice'), 'un innocent lit la mission du complice'); if (i === 0) await photo(J, 'enveloppe'); await clic(i, 'J’accepte'); }
  for (let k = 0; k < 3; k++) {
    const s = M.manche(g, k), r = M.roles(nb, k), autres = [...Array(nb).keys()].filter(i => i !== r.lampe), viser = async (x, y) => { await toucher(r.lampe, x, y); await clic(r.lampe, 'Proposer ' + M.nom(x, y)); };
    await texte(r.miroir, 'n’y a que toi'); await texte(r.lampe, 'Tu tiens la lampe'); if (k === 0) { await toucher(r.miroir, 2, 2, 6, 5); await photo(J, 'debut'); }
    if (k === 0) {   /* viser l'ampoule tout droit : l'encre */
      await viser(...s.ampoule); await clic(autres[0], 'Attends'); await texte(r.lampe, 'pas d’accord'); await clic(autres[0], 'D’accord, on tire'); if (autres[1] !== undefined) await clic(autres[1], 'D’accord, on tire'); await texte(r.lampe, 'l’ampoule reste éteinte'); await texte(r.plan, 'L’encre a avalé'); await texte(r.miroir, 'jusqu’à ton miroir'); await photo(J, 'encre');
      let q = null; for (let x = 0; x <= 10 && !q; x++) for (let y = 0; y <= 8; y++) if (Math.hypot(x - s.reflet[0], y - s.reflet[1]) < 2.2 && M.tirer(s, x, y).fin === 'rate' && !M.tirer(s, x, y).frole) { q = [x, y]; break; }
      if (q) { await viser(...q); for (const i of autres) await clic(i, 'D’accord, on tire'); await texte(r.miroir, 'il a rebondi'); await texte(r.plan, 'à côté de l’ampoule'); await photo(J, 'rate'); }
    }
    await viser(...s.reflet); if (k === 1) await photo(J, 'accord'); for (const i of autres) await clic(i, 'D’accord, on tire'); for (let i = 0; i < nb; i++) await texte(i, 'L’ampoule est rallumée'); if (k !== 2) await photo(J, 'gagne' + k);
    for (let i = 0; i < nb; i++) await clic(i, k < 2 ? 'Échanger les rôles' : 'Continuer');
  }
  for (let i = 0; i < nb; i++) await texte(i, 'Moment secret'); await photo(J, 'secret'); const mo = M.morceau(g, 0);
  { const f = M.truquer(g, mo, 5), q = mo.images[f.k]; await toucher(comp, q[0], q[1], f.x, f.y); faux = f; } for (let i = 0; i < nb; i++) await clic(i, 'J’ai fini');
  const r = M.roles(nb, 3), autres = [...Array(nb).keys()].filter(i => i !== r.lampe), dac = async () => { for (const i of autres) await J[i].zone.getByRole('button', { name: 'D’accord', exact: true }).click({ timeout: 15000 }); };
  await clic(r.lampe, 'Proposer « Tout est juste'); await dac(); await texte(r.lampe, 'une goutte n’est pas à sa place'); await photo(J, 'verif');
  const F1 = await lire(); exige(F1.faux === `${faux.k}.${faux.x}.${faux.y}`, 'le complice a truqué : ' + F1.faux);
  const v = mo.images[faux.k]; await toucher(r.lampe, faux.x, faux.y, v[0], v[1]); await clic(r.lampe, `Proposer ${faux.k + 1}′ en ${M.nom(...v)}`); await dac(); for (let i = 0; i < nb; i++) await texte(i, 'Trace corrigée'); await photo(J, 'corrigee'); for (let i = 0; i < nb; i++) await clic(i, 'Voir la fin');
  await clic(comp, 'Dévoiler ma mission'); for (let i = 0; i < nb; i++) await texte(i, 'c’était ici'); await photo(J, 'fin'); console.log('ok  ', nom);
}
(async () => {
  const b = await chromium.launch(), err = [], suivre = p => { p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) err.push(m.text()); }); }, large = async p => exige(await p.evaluate(() => [...document.querySelectorAll('.eq *')].every(e => { const r = e.getBoundingClientRect(), z = e.closest('.eq').getBoundingClientRect(); return !r.width || (r.left >= z.left - 1 && r.right <= z.right + 1); })), 'un élément déborde de son écran');
  try {
    if (!PORT) {
      for (const [w, h] of [[1440, 900], [1200, 800]]) { const p = await b.newPage({ viewport: { width: w, height: h } }); suivre(p); await p.goto(BASE + '/semaine-maths/trois-ecrans.html'); const Z = [0, 1, 2].map(i => ({ page: p, zone: p.locator('.ecrans > div').nth(i) })); await partie(`trois écrans ${w}`, Z, () => p.evaluate(() => __salon.fiche), async (J, n) => { await large(p); if (VUES && w === 1440) { await p.waitForTimeout(150); await p.screenshot({ path: `${VUES}/a-${n}.png` }); } }); await p.close(); }
    } else await Promise.all([['direct 3', 3, ''], ['sans direct 2', 2, '&sansdirect'], ['direct 2', 2, '']].map(async ([nom, nb, plus], z) => {
      const J = []; for (let i = 0; i < nb; i++) { const c = await b.newContext(i === 1 ? { viewport: { width: 390, height: 780 }, hasTouch: true } : { viewport: { width: 1366, height: 768 } }), p = await c.newPage(); suivre(p); await p.route('https://www.gstatic.com/**', async r => { const x = await SDK(r.request().url()); r.fulfill({ body: x, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }); }); await p.goto(`${BASE}/semaine-maths/equipe/?emulateur=${PORT}${plus}`); J.push({ page: p, zone: p.locator('#jeu') }); }
      await J[0].page.getByRole('button', { name: 'Équipe de ' + nb }).click(); const code = (await J[0].page.locator('.eq-code').innerText()).trim();
      await Promise.all(J.slice(1).map(async j => { await j.page.fill('#code', code.toLowerCase()); await j.page.getByRole('button', { name: 'Rejoindre' }).click(); })); /* en même temps : deux joueurs ne doivent pas prendre la même place */
      for (const j of J) await j.page.locator('.eq-code').waitFor(); await assez(400); const q = await Promise.all(J.map(j => j.page.locator('.eq-qui').innerText())); exige(new Set(q).size === nb, 'une place chacun : ' + q);
      const O = q.map((n, i) => [['Jaune', 'Bleu', 'Rose'].indexOf(n), J[i]]).sort((a, b) => a[0] - b[0]).map(x => x[1]); if (VUES && z === 0) for (let i = 0; i < nb; i++) await O[i].page.screenshot({ path: `${VUES}/b-salon-${i}.png` });
      for (const j of O) await j.page.getByRole('button', { name: 'C’est bon pour moi' }).click({ timeout: 15000 });
      await partie(nom, O, () => O[0].page.evaluate(() => __partie.etat().F), async (_, n) => { for (let i = 0; i < nb; i++) { await large(O[i].page); if (n === 'encre' && i === 1) { await O[i].page.reload(); await O[i].page.locator('canvas').waitFor(); } if (VUES && z === 0) { await O[i].page.waitForTimeout(150); await O[i].page.screenshot({ path: `${VUES}/b-${n}-${i}.png`, fullPage: true }); } } });
      const l = await O[0].page.evaluate(() => document.querySelector('#jeu').dataset.liaison); console.log('     liaison :', l);
    }));
  } catch (e) { console.log(e.message); process.exitCode = 1; } console.log('erreurs :', err.length ? err : 'aucune'); if (err.length) process.exitCode = 1; await b.close();
})();
const cache = {}; function SDK(u) { return cache[u] || (cache[u] = require('child_process').execFileSync('curl', ['-sfL', '-m', '40', u], { encoding: 'utf8', maxBuffer: 1e8 })); }
