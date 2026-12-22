const { demarrer, tmp, lireTmp, charger, devoir, EMAILJS, FAUX_EMAILJS, RACINE } = require('./outils');
const DEVOIR = devoir('dm2_3eme_2027');
let BASE, FERMER;
// Parcours de correction complet : notes, clavier, commentaires, compétences, appréciation, persistance, sauvegarde/restauration.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  ({ base: BASE, fermer: FERMER } = await demarrer());
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 2, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await ctx.newPage();
  const errs = []; let ko = 0; const ok = (c, m) => { if (!c) { ko++; console.log('ECHEC', m); } };
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack));
  p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  p.on('dialog', d => d.accept(d.type() === 'prompt' ? 'EFFACER' : undefined));
  await p.goto(BASE + '/dm-prof.html'); await p.waitForTimeout(500);
  await p.click('[data-a="demo"]'); await p.waitForTimeout(300);
  { const envoi = JSON.parse(lireTmp('envoi.json')); await p.goto(BASE + '/dm-prof.html' + envoi.lien_correction.slice(envoi.lien_correction.indexOf('#'))); await p.waitForTimeout(400);
    ok(await p.evaluate(() => __prof.etat().vue) === 'copie' && /Durand|DURAND/.test(await p.locator('.copie-tete h2').textContent()), 'le lien du mail ouvre directement la copie');
    ok(!/#c=/.test(p.url()), 'adresse nettoyée après import'); }
  await p.reload(); await p.waitForTimeout(600);
  ok(await p.evaluate(() => __prof.etat().copies.length) === 6, '6 copies retrouvées au rechargement (IndexedDB)');
  await p.click('[data-vue="classe"]');
  await p.click('tr:has-text("Bilal")'); await p.waitForTimeout(300);
  await p.screenshot({ path: tmp('p2.png') });
  // clavier : 1 = réussi sur la 1re question (auto = partiel) puis la question suivante prend le focus
  await p.keyboard.press('1'); await p.waitForTimeout(100);
  let c = await p.evaluate(() => { const E = __prof.etat(); const c = E.copies.find(x => x.id === E.id); return { m: c.cor.m, s: c.cor.statut, f: E.qFocus }; });
  ok(c.m.q11 === 'ok' && c.s === 'c' && c.f === 1, 'touche 1 : ' + JSON.stringify(c));
  await p.keyboard.press('ArrowUp'); await p.keyboard.press('0'); await p.waitForTimeout(100);
  c = await p.evaluate(() => { const E = __prof.etat(); return E.copies.find(x => x.id === E.id).cor.m; });
  ok(!c.q11, 'touche 0 : évaluation manuelle retirée');
  // clic sur une note + commentaire de la banque + commentaire tapé
  const q22b = p.locator('.qb[data-q="q22b"]');
  await q22b.scrollIntoViewIfNeeded(); await q22b.locator('.note[data-n="ko"]').click();
  await p.locator('.qb[data-q="q22b"] .banque button', { hasText: 'Un contre-exemple suffisait.' }).click();
  await p.locator('.qb[data-q="q22b"] .com').click(); await p.keyboard.type(' Cherche avec un nombre négatif.'); await p.keyboard.press('Enter');
  await p.waitForTimeout(200);
  await p.screenshot({ path: tmp('p5.png') });
  // toutes les questions « à lire » : notées au clavier depuis la vue Par question
  await p.click('[data-vue="question"]'); await p.waitForTimeout(200);
  await p.click('[data-a="qlire"]'); await p.waitForTimeout(300);
  await p.screenshot({ path: tmp('p6.png') });
  const titre = await p.locator('#vue .carte h3').first().textContent();
  const nbCartes = await p.locator('.pq-grille .qb').count();
  console.log('par question :', titre, '|', nbCartes, 'réponses à lire');
  for (let i = 0; i < nbCartes; i++) await p.keyboard.press('1');
  await p.waitForTimeout(200);
  ok(await p.locator('.pq-grille .qb.m-ok').count() === nbCartes, 'toutes notées au clavier, restent visibles');
  // retour copie de Bilal, compétences + appréciation
  await p.click('[data-vue="classe"]'); await p.click('tr:has-text("Bilal")'); await p.waitForTimeout(200);
  await p.click('[data-a="suggestions"]'); await p.click('[data-comp="communiquer"][data-n="3"]');
  await p.click('[data-a="generer"]'); await p.waitForTimeout(150);
  const appr = await p.locator('#appr').inputValue(); console.log('appréciation :', appr);
  await p.locator('#appr').click(); await p.keyboard.press('Control+End'); await p.keyboard.type(' Bravo pour le sérieux.');
  await p.waitForTimeout(200);
  await p.screenshot({ path: tmp('p7.png') });
  const lien = await p.evaluate(() => { const E = __prof.etat(); return __prof.lienRetour(E.copies.find(x => x.id === E.id)); });
  console.log('lien de retour :', lien.length, 'caractères —', lien.slice(0, 70)); fs.writeFileSync(tmp('retour.txt'), lien);
  await p.click('[data-a="terminer"]'); await p.waitForTimeout(300);
  // persistance : rechargement immédiat
  await p.reload(); await p.waitForTimeout(600);
  c = await p.evaluate(() => { const c = __prof.etat().copies.find(x => x.p === 'Bilal'); return c.cor; });
  ok(c.statut === 't' && c.m.q22b === 'ko' && /contre-exemple suffisait\. Cherche avec un nombre négatif\./.test(c.com.q22b) && c.comp.communiquer === 3 && c.comp.calculer === 3 && /Bravo pour le sérieux\.$/.test(c.appr), 'correction conservée après rechargement : ' + JSON.stringify(c).slice(0, 300));
  await p.screenshot({ path: tmp('p8.png') });
  // bilan
  await p.click('[data-vue="bilan"]'); await p.waitForTimeout(200); await p.screenshot({ path: tmp('p9.png'), fullPage: true });
  // sauvegarde, tout effacer, restaurer
  await p.click('[data-vue="donnees"]'); await p.waitForTimeout(300); await p.screenshot({ path: tmp('p10.png') });
  console.log('stockage :', await p.locator('#infoStock').textContent());
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-a="sauvegarde"]')]);
  await dl.saveAs(tmp('sauvegarde.json')); console.log('sauvegarde :', dl.suggestedFilename(), fs.statSync(tmp('sauvegarde.json')).size, 'octets');
  const [dl2] = await Promise.all([p.waitForEvent('download'), p.click('[data-a="csv"]')]);
  await dl2.saveAs(tmp('resultats.csv')); console.log(lireTmp('resultats.csv').split('\r\n').slice(0, 3).join('\n'));
  await p.click('[data-a="toutEffacer"]'); await p.waitForTimeout(300);
  await p.reload(); await p.waitForTimeout(500);
  ok(await p.evaluate(() => __prof.etat().copies.length) === 0, 'tout effacé');
  await p.screenshot({ path: tmp('p0.png') });
  await p.setInputFiles('#fichiers', tmp('sauvegarde.json')); await p.waitForTimeout(500);
  c = await p.evaluate(() => { const E = __prof.etat(); const c = E.copies.find(x => x.p === 'Bilal'); return { n: E.copies.length, cor: c && c.cor }; });
  ok(c.n === 6 && c.cor.statut === 't' && c.cor.m.q22b === 'ko' && c.cor.comp.communiquer === 3, 'sauvegarde restaurée avec les corrections');
  // import par collage de plusieurs liens + fichier de secours élève + doublon
  const envoi = JSON.parse(lireTmp('envoi.json'));
  const autre = JSON.parse(envoi.donnees_json); autre.n = 'Martin'; autre.p = 'Léo'; autre.c = '3EME b'; fs.writeFileSync(tmp('DM2_Martin_Leo.json'), JSON.stringify(autre));
  await p.click('[data-vue="donnees"]');
  await p.fill('#zoneColler', 'Bonjour,\nvoici ma copie ' + envoi.lien_correction + '\n\nEt encore : ' + envoi.lien_correction);
  await p.click('[data-a="importerTexte"]'); await p.waitForTimeout(400);
  console.log('collage :', await p.locator('#toast').textContent());
  await p.setInputFiles('#fichiers', tmp('DM2_Martin_Leo.json')); await p.waitForTimeout(400);
  console.log('fichier :', await p.locator('#toast').textContent());
  c = await p.evaluate(() => __prof.etat().copies.map(c => c.n + ' ' + c.p + ' [' + c.c + ']').join(', '));
  console.log(c);
  // fiche imprimable
  await p.click('tr:has-text("Bilal")'); await p.waitForTimeout(200);
  await p.evaluate(() => { window.print = () => {}; }); await p.click('[data-a="fiche"]'); await p.waitForTimeout(200);
  await p.emulateMedia({ media: 'print' }); await p.screenshot({ path: tmp('p11.png'), fullPage: true }); await p.emulateMedia({ media: 'screen' });
  // Dorian : indices
  await p.click('[data-vue="classe"]'); await p.click('tr:has-text("Dorian")'); await p.waitForTimeout(300);
  await p.locator('#cote').evaluate(e => e.scrollTop = 900); await p.waitForTimeout(200);
  await p.screenshot({ path: tmp('p12.png') });
  console.log(errs.length ? errs.join('\n') : 'aucune erreur JS'); console.log(ko ? 'ECHECS : ' + ko : 'TOUT EST BON');
  await b.close(); FERMER();
})();
