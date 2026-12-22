/* Le même devoir ouvert dans deux onglets (cela arrive souvent sur téléphone) :
   ce qui est saisi dans l'un apparaît dans l'autre, et aucun des deux n'écrase le travail de l'autre. */
const { chromium } = require('playwright');
const { demarrer, suivi, devoir } = require('./outils');
const DEVOIR = devoir('dm2_3eme_2027');

(async () => {
  const { base, fermer } = await demarrer();
  const b = await chromium.launch(); const s = suivi();
  const ctx = await b.newContext(); const a1 = await ctx.newPage(), a2 = await ctx.newPage();
  for (const x of [a1, a2]) {
    s.ecoute(x);
    await x.route(/cdn\.jsdelivr\.net/, r => r.fulfill({ contentType: 'application/javascript', body: '' }));
    await x.goto(base + '/' + DEVOIR.page); await x.waitForSelector('[data-q="q11"] .mf');
  }
  const etat = x => x.evaluate(() => JSON.parse(JSON.stringify(__dm.etat().r)));
  const affiche = (x, q) => x.evaluate(q => document.querySelector('[data-q="' + q + '"] .mf')._champ.val(), q);

  await a1.bringToFront(); await a1.waitForTimeout(300);
  await a1.locator('[data-q="q11"] .mf').first().click(); await a1.keyboard.type('-12'); await a1.keyboard.press('Escape'); await a1.waitForTimeout(900);
  s.dit(/^−12/.test((await etat(a2)).q11 || ''), 'une réponse saisie dans le premier onglet arrive dans le second (' + JSON.stringify((await etat(a2)).q11) + ')');
  s.dit(await affiche(a2, 'q11') === '−12', 'et elle s\'y affiche dans la case');

  await a2.bringToFront(); await a2.waitForTimeout(300);
  await a2.locator('[data-q="q51"] .mf').first().click(); await a2.keyboard.type('3'); await a2.keyboard.press('Escape'); await a2.waitForTimeout(900);
  const r1 = await etat(a1), r2 = await etat(a2);
  s.dit(/^−12/.test(r2.q11 || '') && /^3/.test(r2.q51 || ''), 'le second onglet garde la réponse du premier et y ajoute la sienne');
  s.dit(JSON.stringify(r1) === JSON.stringify(r2), 'les deux onglets ont exactement le même travail');
  const garde = await a1.evaluate(id => JSON.parse(localStorage.getItem(id + '_copie')).r, DEVOIR.id);
  s.dit(JSON.stringify(garde) === JSON.stringify(r2), 'et c\'est bien ce travail complet qui est enregistré sur l\'appareil');

  s.fin(); await b.close(); fermer();
})();
