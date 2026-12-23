/* Rien ne se perd : la page est rechargée ou fermée aussitôt après une saisie, sans aucune attente. */
const { chromium } = require('playwright'); const { demarrer } = require('./outils');
(async () => {
  const { base, fermer } = await demarrer(); const b = await chromium.launch();
  let ko = 0; const errs = []; const ok = (c, m) => { console.log(c ? '  ok ' : 'ECHEC', m); if (!c) ko++; };
  const ctx = await b.newContext({ viewport: { width: 1440, height: 950 } });
  const suivre = p => { p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('dialog', d => d.accept(d.type() === 'prompt' ? 'EFFACER' : undefined)); };
  let p = await ctx.newPage(); suivre(p);
  const pret = async () => { await p.waitForFunction(() => window.__prof && __prof.etat().copies.length > 0); };
  const cor = nom => p.evaluate(n => { const c = __prof.etat().copies.find(x => x.p === n); return c && JSON.parse(JSON.stringify(c.cor)); }, nom);
  const ouvrir = async nom => { await p.click('[data-vue="classe"]'); await p.click('tr:has-text("' + nom + '")'); await p.waitForSelector('#appr'); };
  const secours = () => p.evaluate(() => Object.keys(localStorage).filter(k => k.indexOf('mel_dm_prof:secours:') === 0).length);
  await p.goto(base + '/dm-prof.html'); await p.waitForSelector('[data-a="demo"]'); await p.click('[data-a="demo"]'); await pret(); await p.waitForTimeout(500);

  let perdus = 0;
  for (let i = 0; i < 8; i++) { await ouvrir('Bilal'); await p.fill('#appr', 'Essai ' + i); await p.reload(); await pret(); if ((await cor('Bilal')).appr !== 'Essai ' + i) perdus++; }
  ok(perdus === 0, '8 appréciations tapées puis page rechargée aussitôt (perdues : ' + perdus + ')');

  perdus = 0;
  for (let i = 0; i < 8; i++) {
    await ouvrir('Bilal'); await p.fill('#appr', 'Fin ' + i); await p.click('[data-a="terminer"]'); await p.reload(); await pret();
    const c = await cor('Bilal'); if (c.appr !== 'Fin ' + i || c.statut !== 't') perdus++;
    await ouvrir('Bilal'); await p.click('[data-statut="c"]').catch(() => {}); await p.waitForTimeout(450);
  }
  ok(perdus === 0, '8 fois « Terminer » puis page rechargée aussitôt (perdues : ' + perdus + ')');

  await ouvrir('Bilal'); await p.fill('#appr', 'Onglet fermé'); await p.close({ runBeforeUnload: true });
  p = await ctx.newPage(); suivre(p); await p.goto(base + '/dm-prof.html'); await pret();
  ok((await cor('Bilal')).appr === 'Onglet fermé', 'onglet fermé aussitôt après la saisie');

  // le navigateur abandonne l'écriture dans IndexedDB : le filet de secours prend le relais
  await ouvrir('Bilal');
  await p.evaluate(() => { IDBObjectStore.prototype.put = function () { this.transaction.abort(); throw new Error('écriture abandonnée'); }; });
  await p.fill('#appr', 'Sauvée par le filet'); await p.reload(); await pret();
  ok((await cor('Bilal')).appr === 'Sauvée par le filet', 'écriture abandonnée par le navigateur : la saisie est reprise');
  await p.waitForTimeout(400); ok(await secours() === 0, 'la note de secours est retirée une fois la copie enregistrée');
  await p.reload(); await pret(); ok((await cor('Bilal')).appr === 'Sauvée par le filet', 'la saisie reprise est bien enregistrée pour de bon');

  // longue saisie sans pause : enregistrée au fur et à mesure
  await ouvrir('Bilal'); await p.fill('#appr', ''); await p.locator('#appr').click();
  await p.keyboard.type('Une appréciation tapée sans jamais faire de pause.', { delay: 40 });
  const enBase = await p.evaluate(() => new Promise(r => { const q = indexedDB.open('mel_dm_prof'); q.onsuccess = () => { const g = q.result.transaction('copies').objectStore('copies').getAll(); g.onsuccess = () => { r(g.result.find(x => x.p === 'Bilal').cor.appr); q.result.close(); }; }; }));
  ok(enBase.length > 10, 'une longue saisie est enregistrée sans attendre la fin (' + enBase.length + ' caractères)');

  // tout effacer juste après une saisie : rien ne revient
  await p.click('[data-vue="donnees"]'); await p.waitForSelector('[data-a="toutEffacer"]'); await p.click('[data-a="toutEffacer"]'); await p.waitForTimeout(500);
  await p.reload(); await p.waitForFunction(() => window.__prof); await p.waitForTimeout(400);
  ok(await p.evaluate(() => __prof.etat().copies.length) === 0 && await secours() === 0, 'après « Tout effacer », aucune copie ni note ne revient');

  console.log(errs.length ? errs.join('\n') : '      aucune erreur JS'); if (errs.length) ko++;
  console.log(ko ? 'ECHECS : ' + ko : 'TOUT EST BON'); await b.close(); fermer();
})();
