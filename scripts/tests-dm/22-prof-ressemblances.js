const { demarrer, tmp, lireTmp, charger, devoir, EMAILJS, FAUX_EMAILJS, RACINE } = require('./outils');
const NB_DM2 = require('./outils').nbQuestions('dm2_3eme_2027');   // nombre de questions du DM n°2
const DEVOIR = devoir('dm2_3eme_2027');
let BASE, FERMER;
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  ({ base: BASE, fermer: FERMER } = await demarrer());
  const b = await chromium.launch(); let ko = 0; const ok = (c, m) => { console.log((c ? 'ok    ' : 'ECHEC ') + m); if (!c) ko++; };
  const ctx = await b.newContext({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 2, acceptDownloads: true }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  p.on('dialog', d => d.accept());
  await p.goto(BASE + '/dm-prof.html'); await p.waitForTimeout(400);
  await p.click('[data-a="demo"]'); await p.waitForTimeout(400);
  const envoi = JSON.parse(lireTmp('envoi.json'));
  await p.click('[data-vue="donnees"]'); await p.fill('#zoneColler', envoi.lien_correction); await p.click('[data-a="importerTexte"]'); await p.waitForTimeout(500);
  await p.screenshot({ path: tmp('q1.png') });
  const paires = await p.evaluate(() => { const E = __prof.etat(); return __prof.ressemblances().paires.map(x => x.a.p + '⇄' + x.b.p + ' textes=' + x.textes.join(',') + ' erreurs=' + x.erreurs.join(',') + ' score=' + x.score); });
  console.log('      paires :', paires.join(' | '));
  ok(paires.length === 1 && /Bilal⇄Enzo|Enzo⇄Bilal/.test(paires[0]), 'une seule paire signalée : Bilal ⇄ Enzo (les autres copies, même justes, ne sont pas signalées)');
  await p.click('tr:has-text("Enzo")'); await p.waitForTimeout(300);
  await p.locator('#cote').evaluate(e => e.scrollTop = 700); await p.waitForTimeout(150);
  ok(await p.locator('#cote [data-compare]').count() === 1, 'copie d\'Enzo : indice « ressemble à » avec bouton Comparer');
  console.log('      ' + (await p.locator('#cote .ind:has([data-compare])').innerText()).replace(/\n/g, ' '));
  await p.locator('#cote [data-compare]').click(); await p.waitForTimeout(300);
  ok(await p.locator('#compare .cmp-q').count() >= 5, 'comparaison côte à côte : ' + await p.locator('#compare .cmp-q').count() + ' réponses concordantes');
  await p.screenshot({ path: tmp('q2.png') });
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  ok(await p.locator('#compare').count() === 0, 'Échap ferme la comparaison');
  await p.click('[data-vue="bilan"]'); await p.waitForTimeout(200);
  ok(await p.locator('.paire').count() === 1, 'bilan : la paire est listée');
  await p.locator('.paire').scrollIntoViewIfNeeded(); await p.screenshot({ path: tmp('q3.png') });
  await p.locator('.paire [data-compare]').click(); await p.waitForTimeout(200); await p.locator('#compare [data-ouvrir]').first().click(); await p.waitForTimeout(300);
  ok(await p.evaluate(() => __prof.etat().vue) === 'copie' && await p.locator('#compare').count() === 0, 'depuis la comparaison, « ouvrir » mène à la copie');
  // filtre de classe : la paire (3e A) n'apparaît pas en 3e B
  await p.selectOption('#filtreClasse', '3e B'); await p.click('[data-vue="bilan"]'); await p.waitForTimeout(200);
  ok(await p.locator('.paire').count() === 0, 'classe 3e B : aucune paire');
  await p.selectOption('#filtreClasse', ''); 
  // suppression d'une copie → la paire disparaît
  // liens des copies corrigées, en lot (panneau « Rendre les copies »)
  await p.click('[data-vue="classe"]'); await p.click('[data-a="remise"]'); await p.waitForSelector('#dlg.remise');
  ok(/Aucune correction/.test(await p.locator('#dlg .remise-vide').textContent()) && await p.locator('#dlg [data-a="liens"]').count() === 0, 'rendre les copies sans correction terminée : message clair, pas de lien');
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  for (const nom of ['Alice', 'Bilal']) { await p.click('tr:has-text("' + nom + '")'); await p.waitForTimeout(150); await p.locator('[data-statut="t"]').click(); await p.click('[data-vue="classe"]'); await p.waitForTimeout(150); }
  await p.click('[data-a="remise"]'); await p.waitForSelector('#dlg.remise .remise-l');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#dlg [data-a="liens"]')]); await dl.saveAs(tmp('liens.csv')); await p.waitForTimeout(300);
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  const csv = lireTmp('liens.csv').split('\r\n');
  console.log('      ' + dl.suggestedFilename() + ' — ' + await p.locator('#toast').textContent()); console.log('      ' + csv[0] + '\n      ' + csv[1].slice(0, 90) + '…');
  ok(csv.length === 3 && csv[1].indexOf('3e A;EXEMPLE;Alice;' + BASE + '/3emedm2-eleve.html#retour=') === 0, 'tableau des liens : 2 lignes, une par correction terminée');
  // le lien du tableau s'ouvre bien côté élève
  const p2 = await ctx.newPage(); await p2.route(/cdn\.jsdelivr\.net/, r => r.fulfill({ contentType: 'application/javascript', body: 'window.emailjs={init(){},send(){return Promise.resolve()}};' }));
  await p2.goto(csv[2].split(';')[3]); await p2.waitForSelector('body.mode-cc .cc-q');
  ok(/Bilal/.test(await p2.locator('.cc-bilan .rt-pour').textContent()) && await p2.locator('.cc-q').count() === NB_DM2, 'un lien du tableau ouvre la copie corrigée de l\'élève');
  ok(/vendredi 26 février 2027, 20 h/.test(await p2.locator('#badgeLimite').textContent()), 'badge de la date limite fabriqué à partir du réglage : « ' + await p2.locator('#badgeLimite').textContent() + ' »');
  await p2.close();
  await p.click('tr:has-text("Enzo")'); await p.waitForTimeout(200); await p.click('[data-a="supprimer"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => __prof.ressemblances().paires.length) === 0, 'copie d\'Enzo supprimée → plus de paire');
  console.log(errs.length ? errs.join('\n') : 'aucune erreur JS'); console.log(ko ? 'ECHECS : ' + ko : 'TOUT EST BON');
  await b.close(); FERMER();
})();
