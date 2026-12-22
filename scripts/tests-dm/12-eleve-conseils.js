const { demarrer, tmp, lireTmp, charger, devoir, EMAILJS, FAUX_EMAILJS, RACINE } = require('./outils');
const DEVOIR = devoir('dm2_3eme_2027');
let BASE, FERMER;
const { chromium, devices } = require('playwright');
(async () => {
  ({ base: BASE, fermer: FERMER } = await demarrer());
  const b = await chromium.launch(); let ko = 0; const ok = (c, m) => { console.log((c ? 'ok    ' : 'ECHEC ') + m); if (!c) ko++; };
  const p = await (await b.newContext({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 })).newPage(); const errs = [];
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await p.route(/cdn\.jsdelivr\.net/, r => r.fulfill({ contentType: 'application/javascript', body: 'window.emailjs={init(){},send(){return Promise.resolve()}};' }));
  await p.goto(BASE + '/3emedm2-eleve.html'); await p.waitForTimeout(500);
  const aide = (q) => p.locator(`[data-q="${q}"] .calc-aide`);
  const tape = async (txt) => { for (const c of txt) { if (c === '>') await p.keyboard.press('Enter'); else if (c === '}') await p.keyboard.press('ArrowRight'); else await p.keyboard.type(c); } };
  // B : dernière ligne = fraction réductible
  await p.locator('[data-q="q4b"] .mf').first().click(); await tape('-18/12');
  ok(await aide('q4b').isHidden(), 'pas de conseil pendant que l\'élève écrit la ligne');
  await p.keyboard.press('Escape'); await p.locator('h1').click(); await p.waitForTimeout(200);
  ok(await aide('q4b').isVisible() && /simplifier/.test(await aide('q4b').textContent()), 'fraction réductible en dernière ligne → « ' + await aide('q4b').textContent() + ' »');
  await p.locator('[data-q="q4b"]').scrollIntoViewIfNeeded(); await p.screenshot({ path: tmp('a1.png') });
  // on ajoute la ligne simplifiée : le conseil disparaît
  await p.locator('[data-q="q4b"] .mf').first().click(); await p.keyboard.press('Enter'); await tape('-3/2'); await p.locator('h1').click(); await p.waitForTimeout(200);
  ok(await aide('q4b').isHidden(), 'fraction irréductible → plus de conseil');
  // une fraction FAUSSE mais irréductible ne déclenche rien (on ne dit pas si c'est juste)
  await p.locator('[data-q="q4c"] .mf').first().click(); await tape('7/9'); await p.locator('h1').click(); await p.waitForTimeout(200);
  ok(await aide('q4c').isHidden(), 'résultat faux mais bien écrit → aucun message (le site ne dit pas si c\'est juste)');
  // ligne incomplète : parenthèse non fermée
  await p.locator('[data-q="q12a"] .mf').first().click(); await tape('-3+(8-5-9>-9'); await p.locator('h1').click(); await p.waitForTimeout(200);
  ok(await aide('q12a').isVisible() && /Ligne 1/.test(await aide('q12a').textContent()), 'parenthèse non fermée → « ' + await aide('q12a').textContent() + ' »');
  // relatifs : pas de conseil « simplifier » hors fractions
  await p.locator('[data-q="q12b"] .mf').first().click(); await tape('22'); await p.locator('h1').click(); await p.waitForTimeout(200);
  ok(await aide('q12b').isHidden(), 'calcul correct et complet → aucun message');
  // après rechargement, les conseils reviennent
  await p.waitForTimeout(500); await p.reload(); await p.waitForTimeout(600);
  ok(await aide('q12a').isVisible() && await aide('q4b').isHidden(), 'conseils cohérents après rechargement');
  console.log(errs.length ? errs.join('\n') : 'aucune erreur JS'); console.log(ko ? 'ECHECS : ' + ko : 'TOUT EST BON');
  await b.close(); FERMER();
})();
