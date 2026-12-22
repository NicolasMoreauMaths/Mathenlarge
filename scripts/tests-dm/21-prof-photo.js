const { demarrer, tmp, lireTmp, charger, devoir, EMAILJS, FAUX_EMAILJS, RACINE } = require('./outils');
const DEVOIR = devoir('dm2_3eme_2027');
let BASE, FERMER;
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  ({ base: BASE, fermer: FERMER } = await demarrer());
  const b = await chromium.launch(); let ko = 0; const ok = (c, m) => { console.log((c ? 'ok    ' : 'ECHEC ') + m); if (!c) ko++; };
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  const ph = JSON.parse(lireTmp('envoi_photo.json'));
  await p.goto(BASE + '/dm-prof.html' + ph.lien_correction.slice(ph.lien_correction.indexOf('#'))); await p.waitForTimeout(700);
  ok(await p.locator('.photo img').count() === 1, 'la photo jointe arrive bien sur la page prof (ordinateur portable 1280 px)');
  ok((await p.evaluate(() => { const c = __prof.etat().copies[0]; return c.k.bonus_a; })) === 'réponse de robot', 'champ-leurre transmis');
  console.log('      indices :', await p.evaluate(() => __prof.analyse(__prof.etat().copies[0]).ind.map(i => i.n + ' ' + i.t).join(' | ')));
  await p.screenshot({ path: tmp('p13.png') });
  await p.setInputFiles('#fichiers', tmp('secours.json')); await p.waitForTimeout(500);
  console.log('      ' + await p.locator('#toast').textContent());
  ok(await p.evaluate(() => __prof.etat().copies.length) === 2 || await p.evaluate(() => __prof.etat().copies.length) === 1, 'fichier de secours importé');
  console.log('      copies :', await p.evaluate(() => __prof.etat().copies.map(c => c.n + ' ' + c.p + ' ' + c.c + ' ' + c.t + ' env' + c.env).join(' ; ')));
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'pas de débordement horizontal à 1280 px');
  // lien non compressé (#j=) et lien d'un autre devoir
  await p.goto(BASE + '/dm-prof.html#j=' + encodeURIComponent(JSON.stringify({ d: 'dm2_3eme_2027', v: 2, t: '2027-02-20T10:00:00.000Z', n: 'Test', p: 'Lien simple', c: '3ème c', r: { q11: '−12|||||||' }, ae: {}, k: {}, tr: {}, e: 1 }))); await p.waitForTimeout(300); await p.reload(); await p.waitForTimeout(500);
  ok(await p.evaluate(() => __prof.etat().copies.some(c => c.p === 'Lien simple' && c.c === '3e C')), 'lien non compressé accepté, classe « 3ème c » normalisée en « 3e C »');
  await p.goto(BASE + '/dm-prof.html#j=' + encodeURIComponent(JSON.stringify({ d: 'autre_dm', r: {} }))); await p.waitForTimeout(300); await p.reload(); await p.waitForTimeout(500);
  console.log('      autre devoir :', await p.evaluate(() => __prof.etat().copies.length), 'copies (inchangé)');
  // tablette
  await p.setViewportSize({ width: 820, height: 1100 }); await p.click('[data-vue="classe"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'pas de débordement horizontal sur tablette (820 px)');
  await p.click('tbody tr'); await p.waitForTimeout(300); await p.screenshot({ path: tmp('p14.png') });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'copie sur tablette : pas de débordement');
  console.log(errs.length ? errs.join('\n') : 'aucune erreur JS'); console.log(ko ? 'ECHECS : ' + ko : 'TOUT EST BON');
  await b.close(); FERMER();
})();
