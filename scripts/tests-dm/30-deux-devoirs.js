/* Deux devoirs dans le même espace de correction.
   Le « devoir d'essai » (scripts/tests-dm/devoir-essai/) est ajouté à la liste des devoirs le temps du test.
   On vérifie : que le moteur fait tourner un autre devoir que le DM n°2 (page élève rangée dans un autre dossier,
   trois compétences seulement) ; le sélecteur de devoir ; le rangement des copies par devoir ; le suivi d'un
   devoir à l'autre ; la sauvegarde commune ; l'ancienne adresse 3emedm2-prof.html. */
const { chromium, devices } = require('playwright'); const fs = require('fs');
const { demarrer, sansCode, tmp, suivi, ESSAI, LISTE_AVEC_ESSAI, FAUX_EMAILJS } = require('./outils');
const NB_DM2 = require('./outils').nbQuestions('dm2_3eme_2027');   // nombre de questions du DM n°2

const LISTE = LISTE_AVEC_ESSAI;
const PAGE_ESSAI = '/' + ESSAI.page;
const bilal0 = p => p.locator('tr.sv-l td[data-dm]').first().isVisible();

(async () => {
  const { base, fermer } = await demarrer();
  const b = await chromium.launch(); const s = suivi();

  // ══ A. L'élève fait le devoir d'essai ══
  console.log('════ page élève du devoir d\'essai');
  let envoi = null;
  const ctxE = await b.newContext({ viewport: { width: 1100, height: 900 } }); const e = await ctxE.newPage(); s.ecoute(e);
  await e.exposeFunction('__capte', params => { envoi = params; });
  await e.route(/cdn\.jsdelivr\.net/, r => r.fulfill({ contentType: 'application/javascript', body: FAUX_EMAILJS }));
  await e.goto(base + PAGE_ESSAI); await e.waitForSelector('[data-q="e1"] .mf');
  s.dit(await e.locator('.exercice .ex-titre').allInnerTexts().then(t => t.join('|')) === 'Calculer|Vrai ou faux ?', 'les deux exercices sont construits à partir du fichier de contenu');
  s.dit(await e.locator('.ae-ligne').count() === 3 && /compétences travaillées dans ce devoir/i.test((await e.locator('.carte-titre').allInnerTexts()).join(' ')), 'auto-évaluation : seulement les 3 compétences déclarées par ce devoir');
  s.dit(/28 juin 2030/.test(await e.locator('#badgeLimite').innerText()), 'la date limite affichée vient du fichier de contenu (' + (await e.locator('#badgeLimite').innerText()).trim() + ')');
  s.dit(new URL(await e.locator('.haut a').first().evaluate(a => a.href)).pathname === '/index.html', 'le lien « ← Mathenlarge » mène à l\'accueil du site, même depuis un sous-dossier');
  s.dit(/sans calculatrice/i.test(await e.locator('#ex1').innerText()) && !/sans calculatrice/i.test(await e.locator('#ex2').innerText()), 'la mention « sans calculatrice » suit le réglage de chaque exercice');
  await e.fill('#id-nom', 'Exemple'); await e.fill('#id-prenom', 'Bilal'); await e.fill('#id-classe', '3e A');
  const tape = async txt => { for (const c of txt) { if (c === '>') await e.keyboard.press('Enter'); else await e.keyboard.type(c); } };
  await e.locator('[data-q="e1"] .mf').nth(0).click(); await tape('11');
  await e.locator('[data-q="e1"] .mf').nth(1).click(); await tape('10');
  await e.locator('[data-q="e2"] .mf').first().click(); await tape('20-3*6>20-18>2');
  await e.locator('[data-q="e3"] .choix-b[data-v="Faux"]').click(); await e.keyboard.type('le carré de 0,5 est 0,25 qui est plus petit.');
  await e.locator('[data-q="e4"] textarea').click(); await e.keyboard.press('End'); await e.keyboard.type('on le multiplie par lui-même.');
  for (const k of ['calculer', 'raisonner', 'communiquer']) await e.locator(`.ae-b[data-k="${k}"][data-n="3"]`).click();
  await e.waitForTimeout(500);
  const avant = await e.evaluate(() => JSON.parse(JSON.stringify(__dm.etat().r)));
  await e.reload(); await e.waitForSelector('[data-q="e1"] .mf');
  const apres = await e.evaluate(() => JSON.parse(JSON.stringify(__dm.etat().r)));
  s.dit(Object.keys(avant).length === 4 && JSON.stringify(avant) === JSON.stringify(apres), 'les 4 réponses sont enregistrées et retrouvées après rechargement');
  s.dit(await e.evaluate(() => Object.keys(localStorage).some(k => k.indexOf('dm_essai_') === 0) && !Object.keys(localStorage).some(k => k.indexOf('dm2_3eme') === 0)), 'chaque devoir a son propre enregistrement (clés « dm_essai_… »)');
  await e.locator('#btnEnvoi').scrollIntoViewIfNeeded();
  const m = (await e.locator('#verifQ').textContent()).match(/(\d+) × (\d+)/);
  await e.fill('#verifRep', String(m[1] * m[2])); await e.click('#btnEnvoi'); await sansCode(e); await e.waitForTimeout(1200);
  s.dit(!!envoi && /^https:\/\/mathenlarge\.fr\/dm-prof\.html#c=/.test(envoi.lien_correction), 'envoi : le lien de correction mène à l\'espace prof commun');
  s.dit(!!envoi && /DM d'essai|Devoir d'essai/.test(JSON.stringify(envoi)), 'le message envoyé nomme le bon devoir');
  await ctxE.close();
  // sur téléphone, puis après la date limite
  const ctxT = await b.newContext({ ...devices['iPhone SE'] }); const t = await ctxT.newPage(); s.ecoute(t);
  await t.route(/cdn\.jsdelivr\.net/, r => r.fulfill({ contentType: 'application/javascript', body: FAUX_EMAILJS }));
  await t.goto(base + PAGE_ESSAI); await t.waitForSelector('[data-q="e1"] .mf');
  let larg = await t.evaluate(() => ({ doc: document.documentElement.scrollWidth, ecran: innerWidth }));
  s.dit(larg.doc <= larg.ecran + 1, 'iPhone SE : aucun débordement horizontal (' + larg.doc + ' ≤ ' + larg.ecran + ')');
  s.dit(await t.locator('#corrige').isHidden(), 'avant la date limite : pas de corrigé');
  await t.route(/dm-moteur\.js\?h=/, r => r.fulfill({ status: 200, headers: { date: 'Mon, 01 Jul 2030 09:00:00 GMT', 'access-control-expose-headers': 'date' }, body: '' }));
  await t.reload(); await t.waitForSelector('#corrige .cor-q', { timeout: 15000 });
  s.dit(await t.locator('#corrige .cor-q').count() === 4, 'après la date limite : le corrigé du devoir d\'essai se charge depuis son propre dossier (4 questions)');
  await ctxT.close();
  if (!envoi) { s.fin(); await b.close(); fermer(); return; }

  // ══ B. L'espace de correction avec deux devoirs ══
  console.log('════ espace de correction, deux devoirs');
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  await ctx.route(/\/dm-liste\.js/, r => r.fulfill({ contentType: 'application/javascript', body: LISTE }));
  const p = await ctx.newPage(); s.ecoute(p);
  await p.goto(base + '/dm-prof.html'); await p.waitForSelector('[data-a="demo"]');
  s.dit(await p.locator('#choixDM').isVisible() && await p.locator('#choixDM option').count() === require('./outils').devoirs().length + 1, 'avec plusieurs devoirs : un sélecteur remplace le titre (les devoirs du site, plus le devoir d\'essai)');
  s.dit(await p.locator('#choixDM').inputValue() === 'dm2_3eme_2027', 'le devoir le plus récent de la liste s\'ouvre par défaut (DM n°2)');
  await p.click('[data-a="demo"]'); await p.waitForSelector('tr[data-h]');
  await p.locator('tr[data-h]', { hasText: 'Bilal' }).click(); await p.waitForSelector('.qb');
  await p.click('[data-a="suggestions"]'); await p.click('[data-a="generer"]'); await p.click('[data-statut="t"]'); await p.waitForTimeout(400);
  // le lien d'une copie d'un AUTRE devoir, collé ici : elle est rangée avec son devoir
  await p.click('[data-vue="donnees"]'); await p.fill('#zoneColler', envoi.lien_correction); await p.click('[data-a="importerTexte"]'); await p.waitForTimeout(500);
  s.dit(/1 copie rangée avec DM d'essai/.test(await p.locator('#toast').textContent()), 'copie d\'un autre devoir collée ici : « ' + (await p.locator('#toast').textContent()).trim() + ' »');
  s.dit(await p.evaluate(() => __prof.etat().copies.length === 5 && __prof.autres().length === 1), 'les copies restent rangées par devoir (5 ici, 1 ailleurs)');
  s.dit(/DM d'essai · 3e \(1\)/.test(await p.locator('#choixDM option').first().textContent()), 'le sélecteur indique le nombre de copies de chaque devoir (« ' + await p.locator('#choixDM option').first().textContent() + ' »)');

  // changer de devoir
  await Promise.all([p.waitForNavigation(), p.selectOption('#choixDM', 'dm_essai')]); await p.waitForSelector('tr[data-h]');
  s.dit(/dm=dm_essai/.test(p.url()) && await p.locator('tr[data-h]').count() === 1 && /BILAL|Bilal/.test(await p.locator('tr[data-h]').innerText()), 'devoir d\'essai : sa seule copie (Bilal) est là');
  s.dit(/DM d'essai/.test(await p.title()), 'le titre de la page suit le devoir (' + await p.title() + ')');
  await p.locator('tr[data-h]').click(); await p.waitForSelector('.qb');
  s.dit(await p.locator('.qb').count() === 4, 'la copie s\'affiche avec ses 4 questions');
  s.dit(await p.locator('.comp-l').count() === 3, 'trois compétences à évaluer pour ce devoir');
  const rappel = await p.locator('.comp-avant').allInnerTexts();
  s.dit(rappel.length === 3 && rappel.every(x => /DM n°2\s*[1-4]/.test(x)), 'à côté de chaque compétence : le niveau obtenu au DM n°2 (' + rappel.map(x => x.replace(/\s+/g, ' ').trim()).join(' · ') + ')');
  await p.screenshot({ path: tmp('copie_rappel_pc.png') });
  const etats = await p.evaluate(() => { const c = __prof.etat().copies[0], a = __prof.analyse(c); return { e1: a.q.e1.eff, e2: a.q.e2.eff, e3: a.q.e3.eff, taux: a.taux }; });
  s.dit(etats.e1 === 'part' && etats.e2 === 'ok', 'correction automatique du devoir d\'essai : calcul mental à moitié juste (« part »), calcul détaillé juste (« ok »)');
  // une seule compétence a assez de réponses vérifiées pour une suggestion : les deux autres sont choisies à la main
  await p.click('[data-a="suggestions"]');
  s.dit(await p.locator('.niv button.on').count() === 1, 'niveaux suggérés : seulement là où des réponses ont pu être vérifiées (1 compétence sur 3)');
  await p.click('.niv [data-comp="raisonner"][data-n="4"]'); await p.click('.niv [data-comp="communiquer"][data-n="3"]');
  await p.click('[data-a="generer"]'); await p.click('[data-statut="t"]'); await p.waitForTimeout(400);

  // le suivi d'un devoir à l'autre
  await p.click('[data-vue="suivi"]'); await p.waitForSelector('.tab-suivi');
  const tetes = await p.locator('.tab-suivi').nth(1).locator('th').allInnerTexts();
  s.dit(tetes.join('|').toUpperCase() === 'ÉLÈVE|DM D\'ESSAI|DM N°2|ÉVOLUTION' && await bilal0(p), 'suivi : une colonne par devoir (' + tetes.join(' · ') + ')');
  s.dit(await p.locator('tr.sv-l').count() === 5, 'suivi : les 5 élèves connus, tous devoirs confondus');
  const bilal = p.locator('tr.sv-l', { hasText: 'Bilal' });
  const nbPts = [await bilal.locator('td').nth(1).locator('.pt[class*=" n"]').count(), await bilal.locator('td').nth(2).locator('.pt[class*=" n"]').count()];
  s.dit(nbPts[0] === 3 && nbPts[1] === 6, 'Bilal : 3 compétences évaluées au devoir d\'essai, 6 au DM n°2 (' + nbPts.join(' et ') + ')');
  s.dit(/%/.test(await bilal.locator('td').nth(1).innerText()) && /%/.test(await bilal.locator('td').nth(2).innerText()), 'le taux de réussite de chaque devoir est rappelé');
  s.dit(/↗|→|↘/.test(await bilal.locator('td').nth(3).innerText()), 'évolution affichée : ' + (await bilal.locator('td').nth(3).innerText()).trim());
  s.dit(/non rendu/.test(await p.locator('tr.sv-l', { hasText: 'Alice' }).locator('td').nth(1).innerText()), 'Alice : « non rendu » pour le devoir d\'essai');
  s.dit(/\d,\d/.test(await p.locator('.tab-suivi.synth tr', { hasText: 'Calculer' }).innerText()), 'synthèse de la classe : niveau moyen par compétence et par devoir');
  await bilal.click(); await p.waitForSelector('.sv-detail');
  s.dit(await p.locator('.sv-detail .sv-c').count() === 6 && await p.locator('.sv-detail .sv-appr').count() === 2, 'détail de Bilal : les six compétences devoir par devoir, et les deux appréciations');
  await p.screenshot({ path: tmp('suivi_pc.png'), fullPage: true });
  // ouvrir, depuis le suivi, la copie d'un autre devoir
  await Promise.all([p.waitForNavigation(), p.locator('.sv-detail [data-autre-dm="dm2_3eme_2027"]').click()]); await p.waitForSelector('.qb');
  s.dit(/dm=dm2_3eme_2027/.test(p.url()) && await p.locator('#edPrenom').inputValue() === 'Bilal' && await p.locator('.qb').count() === NB_DM2, 'depuis le suivi : la copie de Bilal au DM n°2 s\'ouvre directement');

  // un lien de copie ouvert alors qu'un autre devoir est affiché : l'espace bascule sur le bon devoir
  await p.goto(base + '/dm-prof.html?dm=dm2_3eme_2027' + envoi.lien_correction.replace(/^[^#]*/, '')); await p.waitForSelector('.qb');
  s.dit(/DM d'essai/.test(await p.title()) && await p.locator('.qb').count() === 4, 'lien d\'une copie du devoir d\'essai : l\'espace bascule tout seul sur ce devoir et ouvre la copie');

  // la sauvegarde contient tous les devoirs
  await p.click('[data-vue="donnees"]');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-a="sauvegarde"]')]); await dl.saveAs(tmp('sauvegarde_deux.json'));
  const sauv = JSON.parse(fs.readFileSync(tmp('sauvegarde_deux.json'), 'utf8'));
  s.dit(sauv.copies.length === 6 && sauv.copies.filter(c => (c._fiche || c).dm === 'dm_essai').length === 1, 'la sauvegarde contient les copies des deux devoirs (6)');

  // l'ancienne adresse de l'espace prof du DM n°2 reste valable
  await p.goto(base + '/3emedm2-prof.html'); await p.waitForSelector('tr[data-h]');
  s.dit(/\/dm-prof\.html\?dm=dm2_3eme_2027/.test(p.url()) && await p.locator('tr[data-h]').count() === 5, 'ancienne adresse 3emedm2-prof.html : renvoie vers l\'espace commun, les 5 copies du DM n°2 sont là');
  s.dit(await p.locator('tr[data-h]', { hasText: 'Bilal' }).locator('.pastille.s-t').count() === 1, 'les corrections faites sont conservées');

  // la copie corrigée du devoir d'essai, côté élève (trois compétences)
  await Promise.all([p.waitForNavigation(), p.selectOption('#choixDM', 'dm_essai')]); await p.waitForSelector('tr[data-h]');
  const lien = await p.evaluate(() => __prof.lienRetour(__prof.etat().copies[0]));
  s.dit(lien.indexOf(base + PAGE_ESSAI + '#retour=') === 0, 'le lien de la copie corrigée mène à la page de ce devoir');
  // restaurer la sauvegarde sur un autre appareil : chaque copie retrouve son devoir ; suivi sur téléphone
  const tel = await b.newContext({ ...devices['Pixel 7'] });
  await tel.route(/\/dm-liste\.js/, r => r.fulfill({ contentType: 'application/javascript', body: LISTE }));
  const q = await tel.newPage(); s.ecoute(q);
  await q.goto(lien); await q.waitForSelector('body.mode-cc .cc-q');
  const ccE = [await q.locator('.cc-q').count(), await q.locator('.cc-bilan .rt-c').count(), /compétences travaillées/i.test(await q.locator('.cc-bilan').innerText())];
  s.dit(ccE[0] === 4 && ccE[1] === 3 && ccE[2], 'téléphone de l\'élève : copie corrigée du devoir d\'essai (4 réponses, 3 compétences) — ' + ccE.join(', '));
  await q.goto(base + '/dm-prof.html'); await q.waitForSelector('[data-a="demo"]');
  await q.setInputFiles('#fichiers', tmp('sauvegarde_deux.json')); await q.waitForTimeout(900);
  s.dit(await q.evaluate(() => __prof.etat().copies.length === 5 && __prof.autres().length === 1), 'sauvegarde restaurée sur un téléphone : 5 copies pour le DM n°2, 1 pour le devoir d\'essai');
  await q.locator('[data-vue="suivi"]').tap(); await q.waitForSelector('.tab-suivi');
  larg = await q.evaluate(() => ({ doc: document.documentElement.scrollWidth, ecran: innerWidth }));
  s.dit(larg.doc <= larg.ecran + 1, 'téléphone : la vue Suivi ne déborde pas (' + larg.doc + ' ≤ ' + larg.ecran + ')');
  await q.locator('tr.sv-l', { hasText: 'Bilal' }).tap(); await q.waitForSelector('.sv-detail');
  await q.locator('tr.sv-l', { hasText: 'Bilal' }).scrollIntoViewIfNeeded();
  await q.screenshot({ path: tmp('suivi_tel.png') });
  larg = await q.evaluate(() => ({ doc: document.documentElement.scrollWidth, ecran: innerWidth }));
  s.dit(larg.doc <= larg.ecran + 1, 'téléphone : le détail d\'un élève ne déborde pas (' + larg.doc + ' ≤ ' + larg.ecran + ')');
  const coupe = await q.evaluate(() => [...document.querySelectorAll('.tab-suivi.eleves .sv-c, .tab-suivi.eleves .sv-dm, .tab-suivi.eleves td[data-dm]')].filter(x => x.getBoundingClientRect().right > innerWidth + 1).length);
  s.dit(coupe === 0, 'téléphone : chaque élève est une fiche entièrement visible, rien n\'est coupé à droite (' + coupe + ' élément coupé)');
  const choix = await q.locator('#choixDM').boundingBox();
  s.dit(choix && choix.height >= 40 && choix.x + choix.width <= larg.ecran, 'téléphone : le sélecteur de devoir tient dans l\'en-tête (' + Math.round(choix.width) + ' × ' + Math.round(choix.height) + ' px)');
  await tel.close(); await ctx.close();

  // ══ C. Deux niveaux : chaque classe n'est concernée que par les devoirs de son niveau ══
  console.log('════ espace de correction, deux niveaux (3e et 4e)');
  const ctxN = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const n = await ctxN.newPage(); s.ecoute(n);
  const classesVues = async (dm) => {
    await n.goto(base + '/dm-prof.html?dm=' + dm); await n.waitForSelector('[data-a="demo"]');
    if (!(await n.locator('tr[data-h]').count())) { await n.click('[data-a="demo"]'); await n.waitForSelector('tr[data-h]'); }
    await n.evaluate(() => { const L = __prof.listes(); L['3e A'] = [{ n: 'DURAND', p: 'Élise' }]; L['4e C'] = [{ n: 'PETIT', p: 'Zoé' }]; L['Club maths'] = [{ n: 'ROUX', p: 'Noa' }]; });
    await n.click('[data-vue="classe"]'); await n.waitForSelector('.rendus');
    const rendus = (await n.locator('.rendus[data-classe]').evaluateAll(l => l.map(x => x.dataset.classe)))
      .concat(await n.locator('.rendus.invite [data-liste]').evaluateAll(l => l.map(x => x.dataset.liste + ' (liste à ajouter)')));
    await n.click('[data-vue="suivi"]'); await n.waitForSelector('.tab-suivi');
    return { rendus: rendus.join(' | '), suivi: (await n.locator('tr.sv-l td.nom').allInnerTexts()).join(' | ') };
  };
  const en4 = await classesVues('dm1_4eme_2027');
  s.dit(/4e A/.test(en4.rendus) && /4e C/.test(en4.rendus) && /Club maths/.test(en4.rendus) && !/3e/.test(en4.rendus), 'DM de 4e, « qui n\'a pas rendu » : les classes de 4e et la classe sans niveau, pas les 3e (' + en4.rendus + ')');
  s.dit(/PETIT/.test(en4.suivi) && /ROUX/.test(en4.suivi) && !/DURAND/.test(en4.suivi), 'DM de 4e, suivi : aucun élève de 3e dans la liste');
  const en3 = await classesVues('dm2_3eme_2027');
  s.dit(/3e A/.test(en3.rendus) && /Club maths/.test(en3.rendus) && !/4e/.test(en3.rendus), 'DM de 3e, « qui n\'a pas rendu » : les classes de 3e, pas la 4e C (' + en3.rendus + ')');
  s.dit(/DURAND/.test(en3.suivi) && !/PETIT/.test(en3.suivi), 'DM de 3e, suivi : aucun élève de 4e dans la liste');
  await ctxN.close();

  s.fin(); await b.close(); fermer();
})();
