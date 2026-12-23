const { demarrer, sansCode, tmp, lireTmp, charger, devoir, EMAILJS, FAUX_EMAILJS, RACINE } = require('./outils');
const NB_DM2 = require('./outils').nbQuestions('dm2_3eme_2027');   // nombre de questions du DM n°2
const DEVOIR = devoir('dm2_3eme_2027');
let BASE, FERMER;
const { chromium, devices } = require('playwright'); const fs = require('fs');
(async () => {
  ({ base: BASE, fermer: FERMER } = await demarrer());
  const b = await chromium.launch(); let ko = 0; const ok = (c, m) => { console.log((c ? 'ok    ' : 'ECHEC ') + m); if (!c) ko++; };
  const errs = [];
  const nouveau = async (opts, emailOk, dateServeur) => {
    const ctx = await b.newContext(Object.assign({ viewport: { width: 1200, height: 900 }, acceptDownloads: true }, opts || {}));
    const p = await ctx.newPage(); p._envois = [];
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    p.on('dialog', d => d.accept());
    await p.exposeFunction('__capte', (x) => { p._envois.push(x); });
    await p.route(/cdn\.jsdelivr\.net/, r => r.fulfill({ contentType: 'application/javascript', body: 'window.emailjs={init(){},send(s,t,x){window.__capte(x);return ' + (emailOk === false ? 'Promise.reject(new Error("panne"))' : 'Promise.resolve({status:200})') + '}};' }));
    if (dateServeur) await p.route(/dm-moteur\.js\?h=/, r => r.fulfill({ status: 200, headers: { date: dateServeur, 'access-control-expose-headers': 'date' }, body: '' }));
    return p;
  };
  const etat = (p) => p.evaluate(() => JSON.parse(JSON.stringify(__dm.etat())));
  const remplir = async (p) => {
    await p.fill('#id-nom', 'Petit'); await p.fill('#id-prenom', 'Noé'); await p.fill('#id-classe', '3A');
    await p.locator('[data-q="q11"] .mf').first().click(); await p.keyboard.type('-12'); await p.keyboard.press('Enter'); await p.keyboard.type('-3,5');
    await p.locator('[data-q="q12a"] .mf').first().click(); await p.keyboard.type('-3+8-5-9'); await p.keyboard.press('Enter'); await p.keyboard.type('-9');
    await p.locator('[data-q="q22a"] .choix-b[data-v="Vrai"]').click(); await p.keyboard.type('on ajoute deux nombres négatifs.');
    await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  };
  const envoyer = async (p) => {
    await p.locator('#btnEnvoi').scrollIntoViewIfNeeded();
    const m = (await p.locator('#verifQ').textContent()).match(/(\d+) × (\d+)/); await p.fill('#verifRep', String(m[1] * m[2]));
    await p.click('#btnEnvoi'); await sansCode(p); await p.waitForTimeout(300);
    if (await p.locator('#confirme').isVisible()) { await p.click('#confirmeOui'); }
    await p.waitForTimeout(1200);
  };

  // ── A. Avant la date limite : pas de corrigé, le fichier des réponses n'est pas chargé ──
  let p = await nouveau();
  const demandes = []; p.on('request', r => demandes.push(r.url()));
  await p.goto(BASE + '/3emedm2-eleve.html'); await p.waitForTimeout(700);
  ok(!demandes.some(u => /corrige/.test(u)), 'avant la date limite : le fichier du corrigé n\'est pas téléchargé');
  ok(await p.locator('#corrige').isHidden(), 'corrigé masqué');
  const source = await p.content();
  ok(!/Soustraire un nombre négatif revient/.test(source) && !/\batt\s*:/.test(fs.readFileSync(RACINE + '/3emedm2-contenu.js', 'utf8')), 'aucune réponse dans le code de la page élève');
  // envoi impossible sans identité
  await p.locator('#btnEnvoi').scrollIntoViewIfNeeded(); await p.click('#btnEnvoi'); await sansCode(p); await p.waitForTimeout(200);
  ok(/Il manque ton nom/.test(await p.locator('#envoiMsg').textContent()), 'identité exigée : « ' + await p.locator('#envoiMsg').textContent() + ' »');
  await remplir(p);
  // mauvaise réponse à la vérification
  await p.fill('#verifRep', '1'); await p.click('#btnEnvoi'); await sansCode(p); await p.waitForTimeout(200);
  ok(/vérification/.test(await p.locator('#envoiMsg').textContent()), 'vérification anti-robot exigée');
  // confirmation car incomplet
  const m = (await p.locator('#verifQ').textContent()).match(/(\d+) × (\d+)/); await p.fill('#verifRep', String(m[1] * m[2]));
  await p.click('#btnEnvoi'); await sansCode(p); await p.waitForTimeout(300);
  ok(await p.locator('#confirme').isVisible(), 'devoir incomplet → confirmation : « ' + (await p.locator('#confirmeTxt').textContent()).slice(0, 110) + '… »');
  await p.click('#confirmeNon'); await p.waitForTimeout(200);
  ok(p._envois.length === 0 && await p.locator('#confirme').isHidden(), '« Je continue » n\'envoie rien');
  // leurre rempli (comme le ferait un outil automatique) + photo
  await p.evaluate(() => { document.querySelector('#lx-bonus_a').value = 'réponse de robot'; });
  const vis = await p.evaluate(() => [...document.querySelectorAll('.q-bonus')].every(e => { const r = e.getBoundingClientRect(); return r.right <= 0 || r.bottom <= 0 || r.width <= 1 || getComputedStyle(e).opacity === '0'; }));
  ok(vis, 'champs-leurres invisibles à l\'écran');
  await p.screenshot({ path: tmp('photo.png') }); await p.setInputFiles('#photoFichier', tmp('photo.png')); await p.waitForTimeout(1500);
  console.log('      photo :', await p.locator('#photoEtat').textContent());
  await p.reload(); await p.waitForTimeout(600);
  ok(await p.locator('#photoApercu img').count() === 1, 'photo conservée après rechargement');
  await envoyer(p);
  ok(p._envois.length === 1, 'envoi n°1 parti');
  if (p._envois[0]) {
    const e = p._envois[0], tot = Object.values(e).reduce((a, v) => a + Buffer.byteLength(String(v)), 0);
    ok(tot < 45000, 'taille avec photo : ' + tot + ' octets (limite 45 000)');
    fs.writeFileSync(tmp('envoi_photo.json'), JSON.stringify(e));
  }
  // renvoi unique
  await p.locator('[data-q="q11"] .mf').nth(2).click(); await p.keyboard.type('7'); await p.keyboard.press('Escape');
  await envoyer(p);
  ok(p._envois.length === 2, 'un renvoi est possible');
  ok(await p.locator('#btnEnvoi').isDisabled() && /Devoir envoyé/.test(await p.locator('#btnEnvoi').textContent()), 'puis le bouton est bloqué : « ' + await p.locator('#btnEnvoi').textContent() + ' »');
  await p.reload(); await p.waitForTimeout(500);
  ok(await p.locator('#btnEnvoi').isDisabled(), 'toujours bloqué après rechargement');
  // sauvegarde pour changer d'appareil
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#btnExport')]); await dl.saveAs(tmp('en_cours.json'));
  const avant = await etat(p);
  await p.context().close();

  // ── B. Autre appareil : reprise de la copie téléchargée ──
  p = await nouveau(devices['iPhone 13']);
  await p.goto(BASE + '/3emedm2-eleve.html'); await p.waitForTimeout(600);
  await p.setInputFiles('#importFichier', tmp('en_cours.json')); await p.waitForTimeout(600);
  const apres = await etat(p);
  ok(JSON.stringify(apres.r) === JSON.stringify(avant.r) && apres.id.nom === 'Petit' && await p.locator('#photoApercu img').count() === 1, 'copie reprise à l\'identique sur un autre appareil (téléphone)');
  await p.screenshot({ path: tmp('m1.png') });
  await p.locator('#ex6').scrollIntoViewIfNeeded(); await p.locator('[data-q="q61"] svg').scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await p.screenshot({ path: tmp('m2.png') });
  await p.locator('[data-q="q4b"] .mf').first().tap(); await p.waitForTimeout(400); await p.screenshot({ path: tmp('m3.png') });
  const large = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(large <= 0, 'pas de débordement horizontal sur téléphone (' + large + ' px)');
  await p.context().close();

  // ── C. Panne d'envoi : fichier de secours ──
  p = await nouveau(null, false);
  await p.goto(BASE + '/3emedm2-eleve.html'); await p.waitForTimeout(500);
  await remplir(p); await envoyer(p);
  ok(/n'a pas fonctionné/.test(await p.locator('#envoiMsg').textContent()) && await p.locator('#envoiSecours').isVisible(), 'panne d\'envoi → message clair + fichier de secours');
  ok((await etat(p)).env.length === 0 && !(await p.locator('#btnEnvoi').isDisabled()), 'l\'envoi raté ne consomme pas l\'essai');
  const [dl2] = await Promise.all([p.waitForEvent('download'), p.click('#btnFichier')]); await dl2.saveAs(tmp('secours.json'));
  const sec = JSON.parse(lireTmp('secours.json'));
  ok(sec.d === 'dm2_3eme_2027' && sec.n === 'Petit' && sec.r.q12a, 'fichier de secours « ' + dl2.suggestedFilename() + ' » lisible par la page prof');
  await p.context().close();

  // ── D. Horloge de l'appareil avancée : le corrigé reste verrouillé ──
  p = await nouveau();
  await p.clock.install({ time: new Date('2027-03-02T10:00:00+01:00') });
  await p.goto(BASE + '/3emedm2-eleve.html'); await p.clock.runFor(4000); await p.waitForTimeout(500); await p.clock.runFor(3000);
  ok(await p.locator('#corrige').isHidden() && !/dépassée/.test(await p.locator('#reboursVal').textContent()), 'horloge de l\'appareil avancée après la date limite → corrigé toujours verrouillé (« ' + await p.locator('#reboursVal').textContent() + ' »)');
  await p.context().close();

  // ── E. Après la date limite (heure du site) : corrigé affiché, envoi signalé en retard ──
  p = await nouveau(null, true, 'Sat, 27 Feb 2027 09:00:00 GMT');
  await p.goto(BASE + '/3emedm2-eleve.html'); await p.waitForTimeout(800);
  await remplir(p); await p.waitForTimeout(2500);
  ok(await p.locator('#corrige').isVisible(), 'après la date limite : corrigé affiché');
  const nbCor = await p.locator('#corrigeCorps .cor-q').count();
  ok(nbCor === NB_DM2, 'corrigé complet : ' + nbCor + ' questions');
  await p.locator('#corrige').scrollIntoViewIfNeeded(); await p.screenshot({ path: tmp('c1.png') });
  await envoyer(p);
  ok(p._envois[0] && /APRÈS LA DATE LIMITE/.test(p._envois[0].reponses_texte), 'envoi tardif signalé au professeur');
  // mode sombre
  await p.click('#btnSombre'); await p.waitForTimeout(200); await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: tmp('s1.png') });
  await p.locator('#ex6').scrollIntoViewIfNeeded(); await p.screenshot({ path: tmp('s2.png') });
  await p.reload(); await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.body.classList.contains('dark')), 'mode sombre mémorisé');
  await p.context().close();

  // ── F. Deux onglets ouverts en même temps ──
  const ctx = await b.newContext(); const a1 = await ctx.newPage(), a2 = await ctx.newPage();
  for (const x of [a1, a2]) { await x.route(/cdn\.jsdelivr\.net/, r => r.fulfill({ contentType: 'application/javascript', body: 'window.emailjs={init(){},send(){return Promise.resolve()}};' })); await x.goto(BASE + '/3emedm2-eleve.html'); }
  await a1.bringToFront(); await a1.waitForTimeout(300);
  await a1.locator('[data-q="q11"] .mf').first().click(); await a1.keyboard.type('-12'); await a1.keyboard.press('Escape'); await a1.waitForTimeout(700);
  await a2.bringToFront();
  await a2.locator('[data-q="q51"] .mf').first().click(); await a2.keyboard.type('3'); await a2.keyboard.press('Escape'); await a2.waitForTimeout(700);
  await a1.bringToFront(); await a1.fill('#id-nom', 'Deux'); await a1.waitForTimeout(600);
  await a2.bringToFront(); await a2.locator('.ae-b[data-k="chercher"][data-n="4"]').click(); await a2.waitForTimeout(600);
  await a1.waitForTimeout(16000);   // laisse passer l'enregistrement périodique des deux onglets
  const r1 = (await a1.evaluate(() => __dm.etat())), r2 = (await a2.evaluate(() => __dm.etat()));
  const st = await a1.evaluate(() => JSON.parse(localStorage.getItem('dm2_3eme_2027_copie')));
  const bon = x => /^−12/.test(x.r.q11 || '') && /^3/.test(x.r.q51 || '') && x.id.nom === 'Deux' && x.ae.chercher === 4;
  ok(bon(r1) && bon(r2) && bon(st), 'deux onglets : rien n\'est écrasé, chacun suit l\'autre (' + JSON.stringify(st.r) + ' ' + st.id.nom + ' ' + JSON.stringify(st.ae) + ')');
  ok(await a1.evaluate(() => document.querySelector('[data-q="q51"] .mf')._champ.val()) === '3' && await a2.inputValue('#id-nom') === 'Deux', 'deux onglets : l\'affichage suit aussi');
  await ctx.close();

  console.log(errs.length ? errs.join('\n') : 'aucune erreur JS'); console.log(ko ? 'ECHECS : ' + ko : 'TOUT EST BON');
  await b.close(); FERMER();
})();
