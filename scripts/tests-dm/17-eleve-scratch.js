/* Les exercices Scratch du DM n°1 : on assemble le programme à la souris (glisser), au doigt (toucher, ou
   appui prolongé puis glisser) et au clavier ; on le teste ; rien ne se perd quand on recharge la page. */
const { demarrer, tmp } = require('./outils');
const { chromium, devices } = require('playwright');
let BASE, FERMER;
(async () => {
  ({ base: BASE, fermer: FERMER } = await demarrer());
  const b = await chromium.launch(); let ko = 0; const ok = (c, m) => { console.log((c ? 'ok    ' : 'ECHEC ') + m); if (!c) ko++; };
  const errs = [];
  const ouvrir = async (opts) => {
    const ctx = await b.newContext(opts); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
    await p.route(/cdn\.jsdelivr\.net/, r => r.fulfill({ contentType: 'application/javascript', body: 'window.emailjs={init(){},send(){return Promise.resolve()}};' }));
    await p.goto(BASE + '/3emedm1-eleve.html'); await p.waitForFunction(() => window.__dm);
    return p;
  };
  const rep = (p, id) => p.evaluate(i => __dm.etat().r[i] || '', id);
  const milieu = async (loc) => { const r = await loc.boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const bloc = (p, q, k) => p.locator(`[data-q="${q}"] .sc-prise[data-k="${k}"]`);
  const BORD = { position: { x: 14, y: 14 } };     // on touche le bloc par son bord, pas dans sa case blanche
  const repere = (p, q, l, i) => p.locator(`[data-q="${q}"] .sc-gap[data-l="${l}"][data-i="${i}"]`);
  const zone = (p, q, c) => p.locator(`[data-q="${q}"] ${c}`);

  // ══ A. Ordinateur : glisser à la souris ══
  console.log('════ Ordinateur (souris)');
  let p = await ouvrir({ viewport: { width: 1200, height: 900 } });
  const glisser = async (q, k, cible) => {            // cible = un repère, ou une zone
    const src = bloc(p, q, k); await src.scrollIntoViewIfNeeded();
    const box = await src.boundingBox(); const a = [box.x + 14, box.y + box.height / 2];   // on attrape le bloc par son bord gauche, hors de la case blanche
    await p.mouse.move(a[0], a[1]); await p.mouse.down(); await p.mouse.move(a[0] + 10, a[1] + 10, { steps: 3 });
    const z = await milieu(cible);
    await p.mouse.move(z[0], z[1], { steps: 8 }); await p.waitForTimeout(60);
    const vise = await p.evaluate(() => { const v = document.querySelector('.sc-gap.vise, .sc-reserve.vise'); return v ? (v.dataset.l !== undefined ? v.dataset.l + '#' + v.dataset.i : 'reserve') : null; });
    await p.mouse.up(); await p.waitForTimeout(80);
    return vise;
  };
  await zone(p, 'q61', '.scratch').scrollIntoViewIfNeeded();
  ok(await p.locator('[data-q="q61"] .sc-pool .sc-prise').count() === 6 && await p.locator('[data-q="q61"] .sc-script .sc-prise').count() === 0, 'au départ : 6 blocs dans la réserve, programme vide');
  await glisser('q61', 'drapeau', repere(p, 'q61', '', 0));
  await glisser('q61', 'repeter', repere(p, 'q61', '', 1));
  ok(await rep(p, 'q61') === 'drapeau,repeter[]|', 'deux blocs glissés dans le programme : « ' + await rep(p, 'q61') + ' »');
  ok(await p.locator('.sc-fantome').count() === 0 && await p.locator('.sc-leve').count() === 0, 'après le geste : plus d\'image flottante ni de bloc grisé');
  await glisser('q61', 'avancer', repere(p, 'q61', 'repeter', 0));
  await glisser('q61', 'tourner', repere(p, 'q61', 'repeter', 1));
  ok(await rep(p, 'q61') === 'drapeau,repeter[avancer,tourner]|', 'deux blocs glissés dans la boucle : « ' + await rep(p, 'q61') + ' »');
  await glisser('q61', 'stylo', repere(p, 'q61', '', 1));
  await glisser('q61', 'effacer', repere(p, 'q61', '', 1));
  ok(await rep(p, 'q61') === 'drapeau,effacer,stylo,repeter[avancer,tourner]|', 'blocs insérés entre deux autres : « ' + await rep(p, 'q61') + ' »');
  ok(await p.locator('[data-q="q61"] .sc-fini').isVisible(), 'réserve vide : « Tous les blocs sont dans ton programme »');
  // les valeurs, au clavier de l'ordinateur
  for (const [k, v] of [['repeter', '3'], ['avancer', '50'], ['tourner', '120']]) { await bloc(p, 'q61', k).locator('.mf').click(); await p.keyboard.type(v); }
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  ok(await rep(p, 'q61') === 'drapeau,effacer,stylo,repeter[avancer,tourner]|avancer:50,repeter:3,tourner:120', 'valeurs écrites dans les blocs : « ' + await rep(p, 'q61') + ' »');
  ok(await p.evaluate(() => MelDM.etat(MelDM.Q_PAR_ID.q61, __dm.etat().r.q61)) === 'complet', 'question comptée comme complète');
  // tester
  await zone(p, 'q61', '.sc-go').click(); await p.waitForTimeout(900);
  ok(await p.locator('[data-q="q61"] .sc-scene .sc-trait').count() === 3, 'bouton « Tester » : 3 traits tracés sur la scène');
  const dit = await zone(p, 'q61', '.sc-dit').textContent();
  ok(/Voilà ce que trace/.test(dit) && !/juste|bravo|correct|faux/i.test(dit), 'la scène montre le dessin sans dire si c\'est juste : « ' + dit + ' »');
  await zone(p, 'q61', '.scratch').screenshot({ path: tmp('scratch_ordi_1.png') });
  // changer le programme efface la scène
  await bloc(p, 'q61', 'tourner').locator('.mf').click(); for (let i = 0; i < 3; i++) await p.keyboard.press('ArrowRight'); await p.keyboard.press('Backspace'); await p.keyboard.press('Backspace'); await p.keyboard.press('Backspace'); await p.keyboard.type('60'); await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  ok(await p.locator('[data-q="q61"] .sc-scene .sc-trait').count() === 0, 'programme modifié : la scène est remise à zéro');
  await zone(p, 'q61', '.sc-go').click(); await p.waitForTimeout(700);
  ok(await p.locator('[data-q="q61"] .sc-scene .sc-trait').count() === 3 && /Voilà/.test(await zone(p, 'q61', '.sc-dit').textContent()), 'avec 60° : un autre dessin, toujours sans verdict');
  // déplacer la boucle entière, avec son contenu
  let v = await glisser('q61', 'repeter', repere(p, 'q61', '', 1));
  ok(await rep(p, 'q61') === 'drapeau,repeter[avancer,tourner],effacer,stylo|avancer:50,repeter:3,tourner:60', 'la boucle se déplace avec ses blocs : « ' + await rep(p, 'q61') + ' »');
  // sortir un bloc de la boucle, retirer un bloc
  await glisser('q61', 'tourner', repere(p, 'q61', '', 4));
  ok(/repeter\[avancer\],effacer,stylo,tourner\|/.test(await rep(p, 'q61')), 'un bloc sort de la boucle : « ' + await rep(p, 'q61') + ' »');
  v = await glisser('q61', 'effacer', zone(p, 'q61', '.sc-pool'));
  ok(v === 'reserve' && /^drapeau,repeter\[avancer\],stylo,tourner\|/.test(await rep(p, 'q61')) && await p.locator('[data-q="q61"] .sc-pool .sc-prise[data-k="effacer"]').count() === 1, 'un bloc lâché sur la réserve quitte le programme');
  // lâcher n'importe où ailleurs ne change rien
  const avant = await rep(p, 'q61');
  await bloc(p, 'q61', 'stylo').scrollIntoViewIfNeeded(); const bb = await bloc(p, 'q61', 'stylo').boundingBox();
  await p.mouse.move(bb.x + 14, bb.y + 10); await p.mouse.down(); await p.mouse.move(bb.x + 40, bb.y + 30, { steps: 3 }); await p.mouse.move(20, 20, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(80);
  ok(await rep(p, 'q61') === avant, 'bloc lâché en dehors : rien ne change');
  // retirer la boucle : son contenu retourne dans la réserve
  await glisser('q61', 'repeter', zone(p, 'q61', '.sc-pool'));
  ok(/^drapeau,stylo,tourner\|/.test(await rep(p, 'q61')) && await p.locator('[data-q="q61"] .sc-pool .sc-prise').count() === 3, 'boucle retirée : ses blocs retournent dans la réserve, les valeurs sont gardées (« ' + await rep(p, 'q61') + ' »)');
  // clavier seul
  await bloc(p, 'q61', 'effacer').focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(60);
  ok(/^drapeau,stylo,tourner,effacer\|/.test(await rep(p, 'q61')), 'clavier : Entrée sur un bloc de la réserve l\'ajoute au programme');
  await p.keyboard.press('Tab');
  const actif = await p.evaluate(() => document.activeElement.className);
  ok(/sc-x/.test(actif), 'clavier : la tabulation atteint la croix du bloc choisi (' + actif + ')');
  await bloc(p, 'q61', 'effacer').focus(); await p.keyboard.press('Delete'); await p.waitForTimeout(60);
  ok(/^drapeau,stylo,tourner\|/.test(await rep(p, 'q61')), 'clavier : Suppr retire le bloc du programme');
  // rechargement
  await p.waitForTimeout(700); const garde = await rep(p, 'q61'); await p.reload(); await p.waitForFunction(() => window.__dm); await p.waitForTimeout(300);
  ok(await rep(p, 'q61') === garde && await p.locator('[data-q="q61"] .sc-script .sc-prise').count() === 3 && (await bloc(p, 'q61', 'tourner').locator('.mf').textContent()).trim() === '60',
    'page rechargée : le programme et ses valeurs sont toujours là (« ' + garde + ' »)');
  await p.context().close();

  // ══ B. Téléphone : toucher ══
  for (const nom of ['iPhone SE', 'Pixel 7']) {
    console.log('════ ' + nom + ' (toucher)');
    p = await ouvrir({ ...devices[nom] });
    const touche = async (t) => { await p.locator('#clavier .cl-k', { hasText: new RegExp('^' + t + '$') }).first().tap(); };
    await zone(p, 'q71', '.sc-reserve').scrollIntoViewIfNeeded();
    for (const k of ['drapeau', 'stylo', 'repeter']) { await bloc(p, 'q71', k).tap(BORD); await p.waitForTimeout(60); }
    ok(await rep(p, 'q71') === 'drapeau,stylo,repeter[]|', 'toucher un bloc l\'ajoute à la fin du programme : « ' + await rep(p, 'q71') + ' »');
    await bloc(p, 'q71', 'triangle').tap(BORD); await p.waitForTimeout(80);
    ok(await rep(p, 'q71') === 'drapeau,stylo,repeter[],triangle|' && await p.locator('[data-q="q71"] .sc-choix').count() === 1, 'le bloc ajouté reste choisi, les repères « ici » apparaissent');
    const visibles = await p.locator('[data-q="q71"] .sc-gap:not(.non)').count();
    ok(visibles === 4, 'repères proposés : partout sauf là où le bloc est déjà (' + visibles + ')');
    const ici = repere(p, 'q71', 'repeter', 0); await ici.scrollIntoViewIfNeeded(); await ici.tap(); await p.waitForTimeout(80);
    ok(await rep(p, 'q71') === 'drapeau,stylo,repeter[triangle]|', 'toucher « ici » dans la boucle y déplace le bloc : « ' + await rep(p, 'q71') + ' »');
    await bloc(p, 'q71', 'tourner').tap(BORD); await p.waitForTimeout(80);
    const ici2 = repere(p, 'q71', 'repeter', 1).locator('.sc-ici'); await ici2.scrollIntoViewIfNeeded();
    const r = await ici2.boundingBox();
    ok(r.width >= 40 && r.height >= 30, 'repère « ici » assez grand pour un doigt (' + Math.round(r.width) + ' × ' + Math.round(r.height) + ' px)');
    await zone(p, 'q71', '.scratch').screenshot({ path: tmp('scratch_' + nom.replace(/\s/g, '') + '_1.png') });
    await ici2.tap(); await p.waitForTimeout(80);
    ok(await rep(p, 'q71') === 'drapeau,stylo,repeter[triangle,tourner]|', 'second bloc dans la boucle : « ' + await rep(p, 'q71') + ' »');
    // valeurs au clavier du site
    await bloc(p, 'q71', 'repeter').locator('.mf').tap(); await p.waitForTimeout(400); await touche('1'); await touche('2');
    await bloc(p, 'q71', 'tourner').locator('.mf').tap(); await p.waitForTimeout(400); await touche('3'); await touche('0');
    await p.locator('#clFermer').tap(); await p.waitForTimeout(350);
    ok(await rep(p, 'q71') === 'drapeau,stylo,repeter[triangle,tourner]|repeter:12,tourner:30', 'valeurs écrites au clavier du site : « ' + await rep(p, 'q71') + ' »');
    await zone(p, 'q71', '.sc-go').scrollIntoViewIfNeeded(); await zone(p, 'q71', '.sc-go').tap(); await p.waitForTimeout(2800);
    ok(await p.locator('[data-q="q71"] .sc-scene .sc-trait').count() === 36, 'rosace tracée sur la scène (36 traits)');
    await zone(p, 'q71', '.scratch').screenshot({ path: tmp('scratch_' + nom.replace(/\s/g, '') + '_2.png') });
    // retirer avec la croix
    await bloc(p, 'q71', 'stylo').tap(BORD); await p.waitForTimeout(60);
    const croix = p.locator('[data-q="q71"] .sc-x[data-k="stylo"]'); const rc = await croix.boundingBox();
    ok(rc && rc.width >= 36 && rc.height >= 36, 'croix « retirer » assez grande (' + (rc ? Math.round(rc.width) : 0) + ' px)');
    await croix.tap(); await p.waitForTimeout(80);
    ok(await rep(p, 'q71') === 'drapeau,repeter[triangle,tourner]|repeter:12,tourner:30', 'la croix retire le bloc du programme');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'aucun débordement horizontal');

    // ══ C. Appui prolongé puis glisser (vrais événements tactiles) ══
    const cdp = await p.context().newCDPSession(p);
    const doigt = async (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: Math.round(x), y: Math.round(y) }] });
    await zone(p, 'q71', '.sc-reserve').scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, -120)); await p.waitForTimeout(150);
    const src = await bloc(p, 'q71', 'stylo').boundingBox(), dst = await milieu(repere(p, 'q71', '', 1));
    const y0 = await p.evaluate(() => scrollY);
    await doigt('touchStart', src.x + 12, src.y + src.height / 2); await p.waitForTimeout(420);
    ok(await p.locator('.sc-fantome').count() === 1, 'appui prolongé : le bloc se soulève');
    for (let i = 1; i <= 8; i++) { await doigt('touchMove', src.x + 12 + (dst[0] - src.x - 12) * i / 8, src.y + src.height / 2 + (dst[1] - src.y - src.height / 2) * i / 8); await p.waitForTimeout(25); }
    ok(Math.abs(await p.evaluate(() => scrollY) - y0) < 2, 'pendant le glissement, la page ne défile pas');
    await doigt('touchEnd'); await p.waitForTimeout(150);
    ok(await rep(p, 'q71') === 'drapeau,stylo,repeter[triangle,tourner]|repeter:12,tourner:30', 'bloc glissé au doigt à sa place : « ' + await rep(p, 'q71') + ' »');
    ok(await p.locator('.sc-fantome').count() === 0, 'après le geste : plus d\'image flottante');
    // un balayage rapide qui part d'un bloc fait défiler la page, sans rien déplacer
    const s2 = await bloc(p, 'q71', 'stylo').boundingBox(); const y1 = await p.evaluate(() => scrollY);
    await doigt('touchStart', s2.x + 12, s2.y + s2.height / 2);
    for (let i = 1; i <= 6; i++) { await doigt('touchMove', s2.x + 12, s2.y + s2.height / 2 - i * 25); await p.waitForTimeout(16); }
    await doigt('touchEnd'); await p.waitForTimeout(400);
    const y2 = await p.evaluate(() => scrollY);
    ok(y2 > y1 + 40 && await rep(p, 'q71') === 'drapeau,stylo,repeter[triangle,tourner]|repeter:12,tourner:30' && await p.locator('.sc-fantome').count() === 0, 'balayage rapide sur un bloc : la page défile (' + Math.round(y2 - y1) + ' px), aucun bloc ne bouge');
    // rechargement
    await p.waitForTimeout(700); await p.reload(); await p.waitForFunction(() => window.__dm); await p.waitForTimeout(300);
    ok(await rep(p, 'q71') === 'drapeau,stylo,repeter[triangle,tourner]|repeter:12,tourner:30' && await p.locator('[data-q="q71"] .sc-dans .sc-prise').count() === 2, 'page rechargée : le programme est toujours là');
    await p.context().close();
  }
  console.log(errs.length ? errs.join('\n') : '      aucune erreur JS'); if (errs.length) ko++;
  console.log(ko ? 'ECHECS : ' + ko : 'TOUT EST BON'); await b.close(); FERMER();
})();
