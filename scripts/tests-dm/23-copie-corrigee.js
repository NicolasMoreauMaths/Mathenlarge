/* Du professeur à l'élève : le professeur termine une correction, ouvre « Rendre les copies », copie le lien ;
   l'élève l'ouvre sur son téléphone (un autre appareil, sans rien d'enregistré) et retrouve sa copie corrigée
   complète : ses réponses, les évaluations, les commentaires, l'appréciation, puis le corrigé après la date limite. */
const { chromium, devices } = require('playwright'); const fs = require('fs');
const { demarrer, tmp, suivi } = require('./outils');
const NB_DM2 = require('./outils').nbQuestions('dm2_3eme_2027');   // nombre de questions du DM n°2

(async () => {
  const { base, fermer } = await demarrer();
  const b = await chromium.launch(); const s = suivi();

  // ── 1. Le professeur corrige et rend les copies ──
  const ctxProf = await b.newContext({ viewport: { width: 1280, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const prof = await ctxProf.newPage(); s.ecoute(prof);
  await prof.goto(base + '/dm-prof.html'); await prof.waitForSelector('[data-a="demo"]');
  await prof.click('[data-a="demo"]'); await prof.waitForSelector('tr[data-h]');
  // la copie de Bilal : une évaluation à la main, un commentaire, les compétences, l'appréciation, puis « Terminée »
  await prof.locator('tr[data-h]', { hasText: 'Bilal' }).click(); await prof.waitForSelector('.qb');
  await prof.locator('.qb[data-q="q22b"] .note[data-n="ko"]').click();
  await prof.locator('.qb[data-q="q22b"] .com').fill('Cherche un contre-exemple : que se passe-t-il si on soustrait −3 ?');
  await prof.click('[data-a="suggestions"]'); await prof.click('[data-a="generer"]');
  await prof.click('[data-statut="t"]'); await prof.waitForTimeout(500);
  const appr = await prof.locator('#appr').inputValue();
  await prof.click('[data-vue="classe"]');
  // le panneau « Rendre les copies »
  await prof.click('[data-a="remise"]'); await prof.waitForSelector('#dlg.remise .remise-l');
  s.dit(await prof.locator('.remise-l').count() === 1, 'panneau « Rendre les copies » : une ligne par correction terminée (1)');
  s.dit(/0 \/ 1/.test(await prof.locator('#remiseNb').innerText()), 'compteur : 0 / 1 copie remise');
  s.dit(/Correction non terminée/.test(await prof.locator('.remise-reste').innerText()) && await prof.locator('.remise-reste [data-ouvrir]').count() === 4, 'les 4 corrections non terminées sont listées à part, sans lien');
  await prof.screenshot({ path: tmp('remise_pc.png') });
  await prof.locator('.remise-l [data-remise="copier"]').click(); await prof.waitForTimeout(300);
  const lien = await prof.evaluate(() => navigator.clipboard.readText());
  s.dit(/\/3emedm2-eleve\.html#retour=[A-Za-z0-9_-]+$/.test(lien), 'le lien copié mène à la page du devoir (' + lien.length + ' caractères)');
  s.dit(lien.length < 6000, 'le lien reste d\'une taille raisonnable pour un message (' + lien.length + ' < 6000)');
  s.dit(/1 \/ 1/.test(await prof.locator('#remiseNb').innerText()) && await prof.locator('.remise-l.fait').count() === 1, 'après la copie du lien : la copie est pointée « remise »');
  await prof.check('#remiseMsg'); await prof.locator('.remise-l [data-remise="copier"]').click(); await prof.waitForTimeout(200);
  const msg = await prof.evaluate(() => navigator.clipboard.readText());
  s.dit(msg.startsWith('Bonjour Bilal, voici ta copie corrigée du DM n°2 : ') && msg.endsWith(lien), 'avec la phrase d\'accompagnement : « ' + msg.slice(0, 52) + '… »');
  await prof.locator('.remise-l [data-remise="coche"]').click(); await prof.waitForTimeout(200);
  s.dit(/0 \/ 1/.test(await prof.locator('#remiseNb').innerText()), 'la coche permet de dépointer une copie');
  await prof.locator('.remise-l [data-remise="coche"]').click();
  const apercu = await prof.locator('.remise-l a.btn').getAttribute('href');
  s.dit(apercu === lien, 'le bouton « Aperçu » ouvre le même lien que celui de l\'élève');
  const [dl] = await Promise.all([prof.waitForEvent('download'), prof.click('#dlg [data-a="liens"]')]); await dl.saveAs(tmp('liens_remise.csv'));
  s.dit(fs.readFileSync(tmp('liens_remise.csv'), 'utf8').split('\r\n').length === 2, 'le tableau de tous les liens reste disponible (' + dl.suggestedFilename() + ')');
  await prof.keyboard.press('Escape'); await prof.waitForTimeout(200);
  s.dit(await prof.locator('#dlg').count() === 0, 'Échap ferme le panneau');
  s.dit(await prof.locator('tr[data-h]', { hasText: 'Bilal' }).locator('.pastille.rendue').count() === 1, 'dans la liste de la classe, la copie porte la pastille « remise »');
  await prof.reload(); await prof.waitForSelector('tr[data-h]');
  s.dit(await prof.locator('tr[data-h]', { hasText: 'Bilal' }).locator('.pastille.rendue').count() === 1, 'le pointage « remise » est conservé après rechargement');
  await ctxProf.close();

  // ── 2. L'élève ouvre le lien sur son téléphone : un appareil où rien n'est enregistré ──
  for (const [nom, appareil] of [['Pixel 7', devices['Pixel 7']], ['iPhone SE', devices['iPhone SE']]]) {
    console.log('════ ' + nom);
    const ctx = await b.newContext({ ...appareil }); const p = await ctx.newPage(); s.ecoute(p);
    const demandes = []; p.on('request', r => demandes.push(r.url()));
    await p.goto(lien); await p.waitForSelector('body.mode-cc .cc-q');
    s.dit(await p.locator('.cc-q').count() === NB_DM2, 'la copie corrigée affiche toutes les réponses, dans l\'énoncé du devoir');
    s.dit(await p.locator('#enonce').isHidden() && await p.locator('#envoi').isHidden(), 'le formulaire du devoir est masqué pendant la lecture de la copie corrigée');
    s.dit((await p.locator('.cc-bilan .rt-appr').innerText()).trim() === appr.trim(), 'l\'appréciation du professeur est affichée');
    s.dit(/Bilal EXEMPLE · 3e A · devoir rendu le/.test(await p.locator('.cc-bilan .rt-pour').innerText()), 'nom, classe et date de rendu rappelés');
    s.dit(await p.locator('.cc-bilan .rt-c').count() === 6 && /toi : \d\/4/.test(await p.locator('.cc-bilan .rt-comp').innerText()), 'les six compétences, avec l\'auto-évaluation de l\'élève à côté');
    const bloc = p.locator('#cc-q-q22b');
    s.dit(/À revoir/.test(await bloc.locator('.cc-tete').innerText()) && /contre-exemple/.test(await bloc.locator('.cc-com').innerText()), 'question évaluée à la main : « À revoir » + le commentaire du professeur');
    s.dit(/on a forcément moins/.test(await bloc.locator('.cc-rep').innerText()), 'la réponse de l\'élève est celle de la copie rendue (elle vient du lien, pas de l\'appareil)');
    s.dit(/Réussi/.test(await p.locator('#cc-q-q12c .cc-tete').innerText()), 'question vérifiée automatiquement : « Réussi »');
    s.dit(/Non fait/.test(await p.locator('#cc-q-q35 .cc-tete').innerText()) && /rien répondu/.test(await p.locator('#cc-q-q35 .cc-rep').innerText()), 'question laissée vide : « Non fait »');
    const nbRevoir = await p.locator('.cc-bilan .rt-puce').count();
    s.dit(nbRevoir >= 8, 'liste « À revoir en priorité » : ' + nbRevoir + ' questions');
    s.dit(!demandes.some(u => /corrige\.js/.test(u)) && await p.locator('.cc-q .cor-bloc.att').count() === 0 && await p.locator('.cc-info').first().isVisible(), 'avant la date limite : le corrigé n\'est ni téléchargé ni affiché, un bandeau l\'annonce');
    // aller à une question depuis la liste
    await p.locator('.cc-bilan .rt-puce[data-cc-vers="q22b"]').tap(); await p.waitForTimeout(900);
    const haut = await bloc.evaluate(e => e.getBoundingClientRect().top);
    s.dit(haut >= 0 && haut < 200, 'toucher une question de la liste y fait défiler (' + Math.round(haut) + ' px du haut)');
    await p.screenshot({ path: tmp('cc_' + nom.replace(' ', '') + '_question.png') });
    // pas de débordement, cibles assez grandes
    const larg = await p.evaluate(() => ({ doc: document.documentElement.scrollWidth, ecran: innerWidth }));
    s.dit(larg.doc <= larg.ecran + 1, 'aucun débordement horizontal (' + larg.doc + ' ≤ ' + larg.ecran + ')');
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200);
    await p.screenshot({ path: tmp('cc_' + nom.replace(' ', '') + '_haut.png') });
    // le bouton « retour » du téléphone ramène au devoir
    await p.goBack(); await p.waitForTimeout(400);
    s.dit(!(await p.evaluate(() => document.body.classList.contains('mode-cc'))) && await p.locator('#enonce').isVisible(), 'le bouton « retour » du téléphone ramène au devoir sans quitter la page');
    s.dit(await p.locator('#retour').isVisible() && await p.locator('#btnCopieCorrigee').isVisible(), 'en haut du devoir : la carte « Ta copie corrigée est arrivée »');
    await p.screenshot({ path: tmp('cc_' + nom.replace(' ', '') + '_carte.png') });
    // plus tard, sans le lien : la copie corrigée est toujours là
    await p.goto(base + '/3emedm2-eleve.html'); await p.waitForTimeout(500);
    s.dit(await p.locator('#btnCopieCorrigee').isVisible(), 'en revenant plus tard sur la page du devoir (sans le lien) : la copie corrigée est toujours proposée');
    await p.locator('#btnCopieCorrigee').tap(); await p.waitForSelector('body.mode-cc .cc-q');
    s.dit(await p.locator('.cc-q').count() === NB_DM2, 'elle se rouvre complète');
    await p.locator('.cc-haut [data-cc="fermer"]').tap(); await p.waitForTimeout(400);
    s.dit(await p.locator('#enonce').isVisible(), '« Revenir au devoir » referme la copie corrigée');
    await ctx.close();
  }

  // ── 3. Après la date limite (heure du site) : le corrigé complète la copie corrigée ──
  {
    console.log('════ après la date limite');
    const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage(); s.ecoute(p);
    await p.route(/dm-moteur\.js\?h=/, r => r.fulfill({ status: 200, headers: { date: 'Sat, 27 Feb 2027 09:00:00 GMT', 'access-control-expose-headers': 'date' }, body: '' }));
    await p.goto(lien); await p.waitForSelector('body.mode-cc .cc-q .cor-bloc.att', { timeout: 15000 });
    s.dit(await p.locator('.cc-q .cor-bloc.att').count() === NB_DM2, 'après la date limite : le corrigé apparaît sous chacune des réponses');
    s.dit(await p.locator('.cc-info').count() === 0, 'le bandeau « corrigé après la date limite » a disparu');
    s.dit(await p.locator('#cc-q-q22b .cor-expl').count() === 1 || await p.locator('#cc-q-q22b .cor-bloc.att').count() === 1, 'la question ratée montre la réponse attendue');
    s.dit(await p.locator('#cc-q-q11 .rt-ko, #cc-q-q11 .rt-ok').count() > 0, 'les réponses fausses sont repérées dans la réponse de l\'élève (calcul mental)');
    await p.locator('#cc-q-q22b').scrollIntoViewIfNeeded(); await p.waitForTimeout(200);
    await p.screenshot({ path: tmp('cc_apres_limite.png') });
    const larg = await p.evaluate(() => ({ doc: document.documentElement.scrollWidth, ecran: innerWidth }));
    s.dit(larg.doc <= larg.ecran + 1, 'toujours aucun débordement horizontal avec le corrigé (' + larg.doc + ' ≤ ' + larg.ecran + ')');
    await ctx.close();
  }

  // ── 4. Sur l'appareil où l'élève a fait son devoir : son travail en cours n'est pas touché ──
  {
    console.log('════ sur l\'appareil de l\'élève');
    const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage(); s.ecoute(p);
    await p.goto(base + '/3emedm2-eleve.html'); await p.waitForTimeout(400);
    await p.fill('#id-nom', 'Exemple'); await p.fill('#id-prenom', 'Bilal'); await p.fill('#id-classe', '3e A');
    await p.locator('[data-q="q11"] .mf').first().tap(); await p.keyboard.type('-99'); await p.locator('#clFermer').tap(); await p.waitForTimeout(400);
    await p.goto(lien); await p.waitForSelector('body.mode-cc .cc-q');
    const q11 = (await p.locator('#cc-q-q11 .cc-rep').innerText()).replace(/\s/g, '');
    s.dit(/=−12b\)/.test(q11) && !/99/.test(q11), 'la copie corrigée montre la copie rendue, pas le brouillon en cours');
    await p.locator('.cc-haut [data-cc="fermer"]').tap(); await p.waitForTimeout(400);
    s.dit((await p.evaluate(() => __dm.etat().r.q11)).startsWith('−99'), 'le travail en cours de l\'élève est intact');
    await ctx.close();
  }

  // ── 5. Le professeur rend les copies depuis son téléphone : bouton « Partager… » (messagerie, mail, ENT…) ──
  {
    console.log('════ le professeur sur son téléphone');
    const ctx = await b.newContext({ ...devices['Pixel 7'] });
    await ctx.addInitScript(() => { window.__partages = []; navigator.share = d => { window.__partages.push(d); return Promise.resolve(); }; });
    const p = await ctx.newPage(); s.ecoute(p);
    await p.goto(base + '/dm-prof.html'); await p.waitForSelector('[data-a="demo"]');
    await p.locator('[data-a="demo"]').tap(); await p.waitForSelector('tr[data-h]');
    for (const nom of ['Alice', 'Bilal']) {
      await p.locator('tr[data-h]', { hasText: nom }).tap(); await p.waitForSelector('.qb');
      await p.locator('[data-statut="t"]').first().tap(); await p.waitForTimeout(300);
      await p.locator('[data-vue="classe"]').tap(); await p.waitForSelector('tr[data-h]');
    }
    await p.locator('[data-a="remise"]').tap(); await p.waitForSelector('#dlg.remise .remise-l');
    const ecran = await p.evaluate(() => innerWidth), boite = await p.locator('.dlg-boite').boundingBox();
    s.dit(boite.width >= ecran - 1 && await p.locator('.remise-l').count() === 2, 'le panneau « Rendre les copies » occupe tout l\'écran (2 copies terminées)');
    const petits = await p.evaluate(() => [...document.querySelectorAll('#dlg .btn:not(.mini), #dlg a.btn')].filter(e => e.getBoundingClientRect().height < 40).map(e => e.textContent.trim()));
    s.dit(petits.length === 0, 'tous les boutons du panneau sont assez grands pour le doigt' + (petits.length ? ' — trop petits : ' + petits.join(', ') : ''));
    const deb = await p.evaluate(() => ({ doc: document.documentElement.scrollWidth, dlg: document.querySelector('#dlg').scrollWidth, ecran: innerWidth }));
    s.dit(deb.doc <= deb.ecran + 1 && deb.dlg <= deb.ecran + 1, 'aucun débordement horizontal (' + deb.dlg + ' ≤ ' + deb.ecran + ')');
    await p.screenshot({ path: tmp('remise_tel.png') });
    const ligne = p.locator('.remise-l', { hasText: 'Bilal' });
    s.dit(await ligne.locator('[data-remise="partager"]').isVisible(), 'sur téléphone, un bouton « Partager… » est proposé');
    await ligne.locator('[data-remise="partager"]').tap(); await p.waitForTimeout(400);
    const partage = (await p.evaluate(() => window.__partages))[0];
    s.dit(!!partage && /3emedm2-eleve\.html#retour=/.test(partage.url) && /^Bonjour Bilal, voici ta copie corrigée du DM n°2/.test(partage.text), 'le partage transmet le lien de Bilal et une phrase d\'accompagnement');
    s.dit(await p.locator('.remise-l.fait').count() === 1 && /1 \/ 2/.test(await p.locator('#remiseNb').innerText()), 'une fois partagée, la copie est pointée « remise » (1 / 2)');
    await p.screenshot({ path: tmp('remise_tel_apres.png') });
    await p.locator('#dlg [data-a="fermerDlg"]').tap(); await p.waitForTimeout(300);
    s.dit(await p.locator('#dlg').count() === 0 && await p.locator('.pastille.rendue').count() === 1, 'panneau refermé : la pastille « remise » apparaît dans la liste');
    await ctx.close();
  }

  s.fin(); await b.close(); fermer();
})();
