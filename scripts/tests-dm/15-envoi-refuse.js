const { demarrer, sansCode, tmp, lireTmp, charger, devoir, EMAILJS, FAUX_EMAILJS, RACINE } = require('./outils');
const DEVOIR = devoir('dm2_3eme_2027');
let BASE, FERMER;
const { chromium, devices } = require('playwright'); const fs = require('fs');
const LIB = EMAILJS;
(async () => {
  ({ base: BASE, fermer: FERMER } = await demarrer()); const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['Pixel 7'] })).newPage();
  await p.route(/cdn\.jsdelivr\.net/, r => r.fulfill({ contentType: 'application/javascript', body: LIB }));
  await p.route(/api\.emailjs\.com/, r => r.fulfill({ status: 426, contentType: 'text/plain', body: 'The quota has been reached' }));
  await p.goto(BASE + '/3emedm2-eleve.html'); await p.waitForTimeout(500);
  await p.fill('#id-nom', 'Essai'); await p.fill('#id-prenom', 'Test'); await p.fill('#id-classe', '3e B');
  const m = (await p.locator('#verifQ').textContent()).match(/(\d+) × (\d+)/); await p.fill('#verifRep', String(m[1] * m[2]));
  await p.locator('#btnEnvoi').tap(); await sansCode(p); await p.waitForTimeout(300); if (await p.locator('#confirme').isVisible()) await p.locator('#confirmeOui').tap();
  await p.waitForTimeout(1500);
  const t = await p.locator('#envoiMsg').innerText(); console.log(t);
  console.log(/426 · The quota has been reached/.test(t) && await p.locator('#envoiSecours').isVisible() && await p.evaluate(() => __dm.etat().env.length) === 0 ? 'TOUT EST BON' : 'ECHEC');
  await p.locator('#envoiMsg').scrollIntoViewIfNeeded(); await p.screenshot({ path: tmp('refus.png') });
  await b.close(); FERMER();
})();
