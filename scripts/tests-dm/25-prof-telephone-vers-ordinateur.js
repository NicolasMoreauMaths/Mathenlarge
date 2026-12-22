const { demarrer, tmp, lireTmp, charger, devoir, EMAILJS, FAUX_EMAILJS, RACINE } = require('./outils');
const DEVOIR = devoir('dm2_3eme_2027');
let BASE, FERMER;
/* Corriger sur le téléphone, puis reprendre sur l'ordinateur grâce à la sauvegarde (et retour). */
const { chromium, devices } = require('playwright'); const fs = require('fs');
(async () => {
  ({ base: BASE, fermer: FERMER } = await demarrer());
  const b = await chromium.launch(); let ko = 0; const ok = (c, m) => { console.log((c ? 'ok    ' : 'ECHEC ') + m); if (!c) ko++; };
  const envoi = JSON.parse(lireTmp('envoi.json'));
  const lien = envoi.lien_correction.replace('https://mathenlarge.fr', BASE);
  const errs = [];
  // ── ordinateur : la copie arrive par le lien du mail
  const pcCtx = await b.newContext({ viewport: { width: 1366, height: 800 }, acceptDownloads: true }); const pc = await pcCtx.newPage();
  pc.on('pageerror', e => errs.push('PC ' + e.message)); pc.on('dialog', d => d.accept());
  await pc.goto(lien); await pc.waitForTimeout(700);
  ok(await pc.evaluate(() => __prof.etat().copies.length) === 1, 'ordinateur : copie reçue par le lien du mail');
  // ── téléphone : même lien ouvert depuis l'appli mail
  const telCtx = await b.newContext({ ...devices['Pixel 7'], acceptDownloads: true }); const tel = await telCtx.newPage();
  tel.on('pageerror', e => errs.push('TEL ' + e.message)); tel.on('dialog', d => d.accept());
  await tel.goto(lien); await tel.waitForTimeout(700);
  ok(await tel.evaluate(() => __prof.etat().vue) === 'copie' && !/#c=/.test(tel.url()), 'téléphone : le lien du mail ouvre directement la copie');
  // correction complète au doigt : toutes les réponses à lire
  let n = 0;
  for (let i = 0; i < 20; i++) {
    const lab = await tel.locator('#navLire').textContent(); if (/Tout est lu/.test(lab)) break;
    await tel.locator('#navLire').tap(); await tel.waitForTimeout(1600);
    const q = await tel.evaluate(() => { const h = document.querySelector('.barre').offsetHeight; const e = [...document.querySelectorAll('#questions .qb.m-lire')].find(x => Math.abs(x.getBoundingClientRect().top - h - 12) < 40); return e && e.dataset.q; });
    if (!q) { console.log('      pas de question trouvée, libellé = ' + lab); break; }
    await tel.locator(`[data-q="${q}"] [data-n="${n % 3 === 0 ? 'part' : 'ok'}"]`).tap(); await tel.waitForTimeout(200);
    if (n === 0) { await tel.locator(`[data-q="${q}"] .com`).tap(); await tel.locator(`[data-q="${q}"] .banque button`).first().tap(); await tel.waitForTimeout(200); }
    n++;
  }
  ok(n >= 5 && /Tout est lu/.test(await tel.locator('#navLire').textContent()), 'téléphone : ' + n + ' réponses lues et notées au doigt, bouton « ✓ Tout est lu »');
  await tel.locator('[data-a="versBilan"]').tap(); await tel.waitForTimeout(900);
  await tel.locator('[data-a="suggestions"]').tap(); await tel.waitForTimeout(200);
  await tel.locator('[data-a="generer"]').tap(); await tel.waitForTimeout(200);
  await tel.locator('[data-statut="t"]').tap(); await tel.waitForTimeout(600);
  const corTel = await tel.evaluate(() => { const c = __prof.etat().copies[0]; return JSON.stringify([c.cor.m, c.cor.com, c.cor.comp, c.cor.appr, c.cor.statut]); });
  ok(/"t"\]$/.test(corTel) && JSON.parse(corTel)[3].length > 20 && Object.keys(JSON.parse(corTel)[2]).length === 6, 'téléphone : compétences validées, appréciation proposée, correction terminée');
  await tel.screenshot({ path: tmp('tp_fin.png') });
  // sauvegarde téléchargée sur le téléphone
  await tel.locator('.onglet[data-vue="donnees"]').tap(); await tel.waitForTimeout(300);
  const [dl] = await Promise.all([tel.waitForEvent('download'), tel.locator('main [data-a="sauvegarde"]').first().tap()]);
  await dl.saveAs(tmp('sauv_tel.json'));
  ok(fs.statSync(tmp('sauv_tel.json')).size > 1000, 'téléphone : sauvegarde téléchargée (' + dl.suggestedFilename() + ')');
  // ── ordinateur : import de la sauvegarde du téléphone
  await pc.click('[data-vue="donnees"]'); await pc.setInputFiles('#fichiers', tmp('sauv_tel.json')); await pc.waitForTimeout(700);
  const toast = await pc.locator('#toast').textContent(); console.log('      message sur l\'ordinateur : ' + toast);
  ok(/1 correction mise à jour/.test(toast), 'ordinateur : le message dit que la correction a été mise à jour');
  const corPc = await pc.evaluate(() => { const c = __prof.etat().copies[0]; return JSON.stringify([c.cor.m, c.cor.com, c.cor.comp, c.cor.appr, c.cor.statut]); });
  ok(corPc === corTel && await pc.evaluate(() => __prof.etat().copies.length) === 1, 'ordinateur : correction du téléphone retrouvée à l\'identique, sans doublon');
  await pc.reload(); await pc.waitForTimeout(600);
  ok(await pc.evaluate(() => __prof.etat().copies[0].cor.statut) === 't', 'ordinateur : toujours là après rechargement');
  // une sauvegarde plus ancienne n'écrase pas une correction plus récente
  await pc.click('tr[data-h]'); await pc.waitForTimeout(300); await pc.fill('textarea.appr', 'Appréciation retouchée sur l\'ordinateur.'); await pc.waitForTimeout(700);
  await pc.click('[data-vue="donnees"]'); await pc.setInputFiles('#fichiers', tmp('sauv_tel.json')); await pc.waitForTimeout(700);
  ok(await pc.evaluate(() => __prof.etat().copies[0].cor.appr) === 'Appréciation retouchée sur l\'ordinateur.', 'une sauvegarde plus ancienne n\'écrase pas la correction plus récente');
  console.log(errs.length ? errs.join('\n') : '      aucune erreur JS'); console.log(ko ? 'ECHECS : ' + ko : 'TOUT EST BON');
  await b.close(); FERMER();
})();
