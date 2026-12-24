/* L'espace de correction est protégé par un mot de passe : tant qu'il n'est pas donné, rien n'est affiché
   et le corrigé n'est même pas téléchargé. Le test se fait avec un mot de passe d'essai (voir outils.js) :
   le vrai n'est écrit nulle part, seule son empreinte est dans dm-prof-acces.js. */
const { demarrer, tmp, MOT_ESSAI, RACINE } = require('./outils');
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const { base, fermer } = await demarrer(); const b = await chromium.launch();
  let ko = 0; const ok = (c, m) => { console.log((c ? 'ok    ' : 'ECHEC ') + m); if (!c) ko++; };
  const errs = [];
  const visibles = p => p.evaluate(() => [...document.body.children].filter(e => e.id !== 'melVerrou' && e.offsetParent !== null && getComputedStyle(e).display !== 'none').length);

  // ── Le dépôt ne contient pas le mot de passe, seulement son empreinte ──
  const source = fs.readFileSync(path.join(RACINE, 'dm-prof-acces.js'), 'utf8');
  ok(/var SEL = '[0-9a-f]{32}';/.test(source) && /var EMPREINTE = '[0-9a-f]{64}';/.test(source), 'dm-prof-acces.js contient une empreinte (et non un mot de passe)');
  ok(source.indexOf(MOT_ESSAI) < 0, 'le mot de passe d\'essai des tests n\'est pas celui du site');

  for (const [nom, opts] of [['ordinateur', { viewport: { width: 1280, height: 800 } }], ['téléphone', { ...devices['iPhone SE'] }]]) {
    console.log('════ ' + nom);
    const ctx = await b.newContext(opts); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(nom + ' : ' + e.message));
    const vus = []; p.on('request', r => vus.push(r.url()));
    await p.goto(base + '/dm-prof.html?verrou=1'); await p.waitForSelector('#melVerrou');
    await p.waitForTimeout(500);
    ok(await visibles(p) === 0, 'sans mot de passe : seul l\'écran de verrouillage est visible');
    ok(!vus.some(u => /-corrige\.js|contenu\.js/.test(u)), 'sans mot de passe : ni le devoir ni le corrigé ne sont téléchargés');
    ok(await p.evaluate(() => !window.__prof), 'sans mot de passe : l\'espace de correction n\'a pas démarré');
    const taille = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('#mvMot')).fontSize));
    ok(taille >= 16 && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'champ lisible (' + taille + ' px), aucun débordement');
    await p.screenshot({ path: tmp('verrou_' + nom + '.png') });

    await p.fill('#mvMot', 'pas-le-bon'); await p.click('.mv-ok');
    await p.waitForFunction(() => /incorrect/.test(document.querySelector('.mv-dit').textContent), null, { timeout: 15000 });
    ok(await p.locator('#melVerrou').isVisible() && await visibles(p) === 0, 'mauvais mot de passe : « Mot de passe incorrect. », la page reste masquée');
    ok(await p.locator('.mv-ok').isDisabled() && /Réessayer dans/.test(await p.locator('.mv-ok').textContent()), 'après une erreur, il faut patienter : « ' + await p.locator('.mv-ok').textContent() + ' »');
    ok(await p.evaluate(() => !localStorage.getItem('mel_prof_acces') && !sessionStorage.getItem('mel_prof_acces')), 'rien n\'est retenu après une erreur');
    await p.waitForFunction(() => !document.querySelector('.mv-ok').disabled, null, { timeout: 8000 });

    await p.click('.mv-voir'); ok(await p.getAttribute('#mvMot', 'type') === 'text', 'le bouton 👁 affiche ce qu\'on tape');
    await p.fill('#mvMot', '  ' + MOT_ESSAI + ' '); await p.keyboard.press('Enter');
    await p.waitForSelector('[data-a="demo"]', { timeout: 20000 });
    ok(await p.locator('#melVerrou').count() === 0 && await p.evaluate(() => !!window.__prof), 'bon mot de passe (espaces autour ignorés) : l\'espace de correction s\'ouvre');
    ok(vus.some(u => /-corrige\.js/.test(u)), 'le corrigé n\'est téléchargé qu\'à ce moment-là');

    await p.goto(base + '/dm-prof.html?verrou=1'); await p.waitForSelector('[data-a="demo"]', { timeout: 20000 });
    ok(await p.locator('#melVerrou').count() === 0, '« Rester connecté » : à la visite suivante, pas de mot de passe à retaper');
    await p.goto(base + '/prof.html?verrou=1&dm=dm1_3eme_2027'); await p.waitForURL(/dm-prof\.html/); await p.waitForSelector('[data-a="demo"]', { timeout: 20000 });
    ok(true, 'adresse courte /prof avec un devoir : espace de correction, même accès');
    await p.goto(base + '/prof.html'); await p.waitForURL(/espace-prof\.html/); ok(true, 'adresse courte /prof : espace professeur commun');

    // ── L'ancienne page de correction (copies de 2026) est protégée par le même mot de passe ──
    await p.goto(base + '/3emedm1-prof-2026.html?verrou=1'); await p.waitForLoadState('load'); await p.waitForTimeout(400);
    ok(await p.locator('#melVerrou').count() === 0 && await visibles(p) > 0, 'page d\'archive 2026 : ouverte, puisque le professeur est déjà entré');

    // ── Verrouiller cet appareil ──
    await p.goto(base + '/dm-prof.html?verrou=1'); await p.waitForSelector('[data-a="demo"]');
    await p.click('[data-vue="donnees"]'); await p.locator('[data-a="verrouiller"]').scrollIntoViewIfNeeded(); await p.click('[data-a="verrouiller"]');
    await p.waitForSelector('#melVerrou', { timeout: 15000 }); await p.waitForTimeout(300);
    ok(await visibles(p) === 0 && await p.evaluate(() => !localStorage.getItem('mel_prof_acces')), '« Verrouiller cet appareil » : le mot de passe est redemandé');
    await p.goto(base + '/3emedm1-prof-2026.html?verrou=1'); await p.waitForSelector('#melVerrou'); await p.waitForTimeout(300);
    ok(await visibles(p) === 0, 'page d\'archive 2026 : masquée elle aussi tant que le mot de passe n\'est pas donné');

    // ── Sans « Rester connecté » : l'accès s'arrête à la fermeture de l'onglet ──
    await p.goto(base + '/dm-prof.html?verrou=1'); await p.waitForSelector('#melVerrou');
    await p.uncheck('#mvGarde'); await p.fill('#mvMot', MOT_ESSAI); await p.click('.mv-ok'); await p.waitForSelector('[data-a="demo"]', { timeout: 20000 });
    ok(await p.evaluate(() => !localStorage.getItem('mel_prof_acces') && !!sessionStorage.getItem('mel_prof_acces')), 'case décochée : l\'accès n\'est gardé que pour cet onglet');
    const p2 = await ctx.newPage(); await p2.goto(base + '/dm-prof.html?verrou=1'); await p2.waitForSelector('#melVerrou');
    ok(await visibles(p2) === 0, 'un nouvel onglet redemande le mot de passe');
    // ── Une clé inventée ou l'empreinte recopiée depuis le fichier n'ouvrent rien ──
    const servi = await (await ctx.request.get(base + '/dm-prof-acces.js')).text(), empreinte = /var EMPREINTE = '([0-9a-f]{64})'/.exec(servi)[1];
    await p2.evaluate(e => localStorage.setItem('mel_prof_acces', e), empreinte); await p2.reload(); await p2.waitForSelector('#melVerrou'); await p2.waitForTimeout(300);
    ok(await visibles(p2) === 0 && await p2.evaluate(() => !window.__prof), 'recopier l\'empreinte du fichier dans le navigateur n\'ouvre pas la page');
    // ── Un lien de copie reçu par mail survit au mot de passe ──
    const p3 = await ctx.newPage(); await p3.goto(base + '/dm-prof.html?verrou=1&dm=dm1_3eme_2027'); await p3.waitForSelector('#melVerrou');
    await p3.fill('#mvMot', MOT_ESSAI); await p3.click('.mv-ok'); await p3.waitForSelector('[data-a="demo"]', { timeout: 20000 });
    ok(await p3.evaluate(() => MelDM.ID) === 'dm1_3eme_2027', 'l\'adresse demandée (ici ?dm=…) est respectée une fois le mot de passe donné');
    await ctx.close();
  }
  // ── La page de l'élève, elle, ne demande rien ──
  const ctx = await b.newContext({ ...devices['iPhone SE'] }); const e = await ctx.newPage();
  await e.route(/cdn\.jsdelivr\.net/, r => r.fulfill({ contentType: 'application/javascript', body: '' }));
  await e.goto(base + '/3emedm2-eleve.html'); await e.waitForFunction(() => window.__dm);
  ok(await e.locator('#melVerrou').count() === 0 && await e.evaluate(() => ![...document.scripts].some(s => /dm-prof-acces/.test(s.src))), 'la page de l\'élève n\'est pas concernée');
  await ctx.close();

  console.log(errs.length ? errs.join('\n') : '      aucune erreur JS'); if (errs.length) ko++;
  console.log(ko ? 'ECHECS : ' + ko : 'TOUT EST BON'); await b.close(); fermer();
})();
