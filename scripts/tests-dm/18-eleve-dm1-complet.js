/* Le DM n°1 d'un bout à l'autre, sur téléphone : calcul littéral au clavier du site, cases « petit calcul »,
   construction d'un symétrique, choix justifié, programme Scratch ; puis rechargement, envoi, arrivée de la
   copie dans l'espace de correction, et corrigé après la date limite. */
const { demarrer, sansCode, tmp, charger, devoir } = require('./outils');
const { chromium, devices } = require('playwright');
const DEVOIR = devoir('dm1_3eme_2027');
let BASE, FERMER;
(async () => {
  ({ base: BASE, fermer: FERMER } = await demarrer());
  const JUSTE = charger(DEVOIR, true).reponsesJustes(), NB = Object.keys(JUSTE).length;
  const b = await chromium.launch(); let ko = 0; const ok = (c, m) => { console.log((c ? 'ok    ' : 'ECHEC ') + m); if (!c) ko++; };
  const errs = [];
  const ouvrir = async (dateServeur) => {
    const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage(); p._envois = [];
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('dialog', d => d.accept());
    await p.exposeFunction('__capte', (x) => { p._envois.push(x); });
    await p.route(/cdn\.jsdelivr\.net/, r => r.fulfill({ contentType: 'application/javascript', body: 'window.emailjs={init(){},send(s,t,x){window.__capte(x);return Promise.resolve({status:200});}};' }));
    if (dateServeur) await p.route(/dm-moteur\.js\?h=/, r => r.fulfill({ status: 200, headers: { date: dateServeur, 'access-control-expose-headers': 'date' }, body: '' }));
    return p;
  };
  const rep = (p, id) => p.evaluate(i => __dm.etat().r[i] || '', id);
  const touche = async (p, k) => { await p.locator('#clavier [data-k="' + k + '"]').first().tap(); };
  const ecrire = async (p, texte) => { for (const c of texte) await touche(p, c); };

  let p = await ouvrir();
  const demandes = []; p.on('request', r => demandes.push(r.url()));
  await p.goto(BASE + '/3emedm1-eleve.html'); await p.waitForFunction(() => window.__dm); await p.waitForTimeout(400);
  ok(!demandes.some(u => /corrige/.test(u)), 'avant la date limite : le fichier du corrigé n\'est pas téléchargé');
  ok(/12 novembre 2027/.test(await p.locator('#badgeLimite').textContent()), 'date limite affichée : « ' + (await p.locator('#badgeLimite').textContent()).trim() + ' »');
  await p.fill('#id-nom', 'Martin'); await p.fill('#id-prenom', 'Léa'); await p.fill('#id-classe', '3B');

  // ── Calcul littéral au clavier du site ──
  const l1 = p.locator('[data-q="q1a"] .mf').first(); await l1.scrollIntoViewIfNeeded(); await l1.tap(); await p.waitForTimeout(450);
  ok(await p.locator('#clLettres').isVisible() && (await p.locator('#clLettres .cl-k').allTextContents()).join() === 'x,=', 'exercice 1, expression A : le clavier propose la lettre x et le signe =');
  await ecrire(p, '3x²+4x+5'); await p.waitForTimeout(100);
  ok(await rep(p, 'q1a') === '3x²+4x+5', 'expression écrite au doigt : « ' + await rep(p, 'q1a') + ' »');
  ok(await p.locator('[data-q="q1a"] .mf .mv').count() === 2, 'la lettre x s\'affiche en italique dans la ligne');
  await p.screenshot({ path: tmp('dm1_clavier_lettres.png') });
  const l2 = p.locator('[data-q="q1b"] .mf').first(); await l2.scrollIntoViewIfNeeded(); await l2.tap(); await p.waitForTimeout(450);
  ok((await p.locator('#clLettres .cl-k').allTextContents()).join() === 'a,=', 'expression B : le clavier propose la lettre a');
  const l3 = p.locator('[data-q="q3a"] .mf').first(); await l3.scrollIntoViewIfNeeded(); await l3.tap(); await p.waitForTimeout(450);
  ok((await p.locator('#clLettres .cl-k').allTextContents()).join() === '=', 'exercice 3 (calcul numérique) : pas de lettre sur le clavier, seulement le signe =');
  // ── Cases « petit calcul » du programme de calcul ──
  const c1 = p.locator('[data-q="q42"] .mf').first(); await c1.scrollIntoViewIfNeeded(); await c1.tap(); await p.waitForTimeout(450);
  ok((await p.locator('#clLettres .cl-k').allTextContents()).join() === 'x,=', 'case d\'un programme de calcul : le clavier propose x et le signe =');
  await ecrire(p, 'x×5=5x'); await touche(p, 'suiv'); await ecrire(p, '5x+12'); await p.waitForTimeout(100);
  ok(await rep(p, 'q42') === 'x×5=5x|5x+12||', 'programme de calcul avec x : « ' + await rep(p, 'q42') + ' »');
  await p.locator('#clFermer').tap(); await p.waitForTimeout(350);
  // ── Symétrique sur quadrillage ──
  const svg = p.locator('[data-q="q51"] svg.bd'); await svg.scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, -140)); await p.waitForTimeout(200);
  for (const [x, y] of [[11, 6], [10, 2], [7, 1], [8, 5]]) { const bb = await svg.boundingBox(); const u = bb.width / (12 * 40 + 52); await p.touchscreen.tap(bb.x + (26 + x * 40) * u, bb.y + (26 + y * 40) * u); await p.waitForTimeout(120); }
  ok(await rep(p, 'q51') === JUSTE.q51, 'symétrique de ABCD construit au doigt : « ' + await rep(p, 'q51') + ' »');
  await p.locator('[data-q="q51"]').screenshot({ path: tmp('dm1_symetrie.png') });
  // ── Choix justifié, avec une amorce propre à chaque choix ──
  const ch = p.locator('[data-q="q53"] .choix-b', { hasText: 'Symétrie centrale' }); await ch.scrollIntoViewIfNeeded(); await ch.tap(); await p.waitForTimeout(250);
  ok(/^C'est une symétrie centrale car $/.test(await p.locator('[data-q="q53"] textarea').inputValue()), 'choix « Symétrie centrale » : la phrase commence toute seule');
  await p.locator('[data-q="q53"] textarea').type('la figure a fait un demi-tour.'); await p.keyboard.press('Escape');
  await p.locator('[data-q="q53"] .choix-b', { hasText: 'Symétrie axiale' }).tap(); await p.waitForTimeout(250);
  ok(/^C'est une symétrie axiale car la figure a fait un demi-tour\.$/.test(await p.locator('[data-q="q53"] textarea').inputValue()), 'changement de choix : l\'amorce change, le texte de l\'élève est gardé');
  // ── Menus de l'exercice 8 ──
  await p.locator('[data-q="q81"] select').first().scrollIntoViewIfNeeded();
  await p.locator('[data-q="q81"] select').nth(0).selectOption('B'); await p.locator('[data-q="q81"] select').nth(1).selectOption({ index: 1 });
  ok(/^B\|\|.+\|\|\|$/.test(await rep(p, 'q81')), 'exercice 8 : centre et sens choisis dans les menus (« ' + await rep(p, 'q81') + ' »)');

  // ── Tout le reste : on range des réponses justes dans la sauvegarde, puis on recharge ──
  await p.waitForTimeout(700);
  await p.evaluate(j => { Object.assign(__dm.etat().r, j); __dm.enregistrer(); }, JUSTE);
  await p.waitForTimeout(500); await p.reload(); await p.waitForFunction(() => window.__dm); await p.waitForTimeout(500);
  const relu = await p.evaluate(() => JSON.parse(JSON.stringify(__dm.etat().r)));
  ok(Object.keys(JUSTE).every(k => relu[k] === JUSTE[k]) && await p.inputValue('#id-nom') === 'Martin', 'page rechargée : les ' + NB + ' réponses et l\'identité sont toujours là');
  const etats = await p.evaluate(() => MelDM.QUESTIONS.map(q => MelDM.etat(q, __dm.etat().r[q.id])));
  ok(etats.every(e => e === 'complet'), 'toutes les questions sont comptées complètes (' + etats.filter(e => e === 'complet').length + ' / ' + NB + ')');
  const relus = await p.evaluate(() => ({
    calc: document.querySelectorAll('[data-q="q1a"] .mf').length, cases: [...document.querySelectorAll('[data-q="q43"] .mf')].map(e => e.textContent.replace(/\s/g, '')).join('|'),
    pts: document.querySelectorAll('[data-q="q52"] svg .bd-pe').length, blocs: document.querySelectorAll('[data-q="q61"] .sc-script .sc-prise').length,
    dansBoucle: document.querySelectorAll('[data-q="q71"] .sc-dans .sc-prise').length, sel: [...document.querySelectorAll('[data-q="q81"] select')].map(s => s.value).join('|'),
    texte: document.querySelector('[data-q="q44"] textarea').value.slice(0, 40) }));
  ok(relus.calc >= 2 && relus.cases === '4x+8|5x+10|3x+6|12x+24' && relus.pts === 4 && relus.blocs === 6 && relus.dansBoucle === 2 && /^B\|.+\|B\|/.test(relus.sel) && /^Le résultat du programme/.test(relus.texte),
    'chaque type d\'exercice se réaffiche tel qu\'il a été laissé : ' + JSON.stringify(relus).slice(0, 190));
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'aucun débordement horizontal, devoir rempli');
  const petits = await p.evaluate(() => [...document.querySelectorAll('input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]),textarea,select')].filter(e => e.offsetParent && parseFloat(getComputedStyle(e).fontSize) < 16).length);
  ok(!petits, 'aucun champ de saisie sous 16 px (sinon l\'iPhone zoome tout seul)');

  // ── Auto-évaluation puis envoi ──
  await p.evaluate(() => document.querySelectorAll('.ae-b[data-n="3"]').forEach(b => b.click()));
  await p.locator('#btnEnvoi').scrollIntoViewIfNeeded();
  const m = (await p.locator('#verifQ').textContent()).match(/(\d+) × (\d+)/); await p.fill('#verifRep', String(m[1] * m[2]));
  await p.locator('#btnEnvoi').tap(); await sansCode(p); await p.waitForTimeout(400);
  if (await p.locator('#confirme').isVisible()) { console.log('      confirmation : ' + (await p.locator('#confirmeTxt').textContent()).slice(0, 120)); await p.locator('#confirmeOui').tap(); }
  await p.waitForTimeout(1500);
  const envoi = p._envois[0];
  ok(!!envoi && await p.locator('#bandeauEnvoye').isVisible(), 'devoir envoyé, bandeau de confirmation affiché');
  if (envoi) {
    const tot = Object.values(envoi).reduce((a, v) => a + Buffer.byteLength(String(v)), 0);
    ok(tot < 45000, 'taille de l\'envoi : ' + tot + ' octets (limite du service d\'envoi : 50 000)');
    ok(/DM n°1/.test(JSON.stringify(envoi)) && /répéter \[3\] fois \{ avancer de \[50\] pas/.test(envoi.reponses_texte) && /3x²\+4x\+5/.test(envoi.reponses_texte), 'le mail contient les réponses en clair (calcul littéral, programme Scratch)');
    ok(/^https:\/\/mathenlarge\.fr\/dm-prof\.html#[cj]=/.test(envoi.lien_correction), 'le lien du mail ouvre l\'espace de correction commun');
    // ── La copie arrive dans l'espace de correction ──
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const prof = await ctx.newPage();
    prof.on('pageerror', e => errs.push('PAGEERROR prof ' + e.message)); prof.on('dialog', d => d.accept());
    await prof.goto(envoi.lien_correction.replace('https://mathenlarge.fr', BASE)); await prof.waitForSelector('.qb[data-q="q61"]', { timeout: 15000 });
    const vu = await prof.evaluate(() => { const E = __prof.etat(), c = E.copies[0]; return { dm: MelDM.ID, n: E.copies.length, nom: c.n + ' ' + c.p, cl: c.c,
      notes: MelDM.QUESTIONS.map(q => MelDM.verifier(q, c.r[q.id]).note) }; });
    ok(vu.dm === 'dm1_3eme_2027' && vu.n === 1 && /Martin Léa|MARTIN Léa/i.test(vu.nom), 'le lien ouvre le DM n°1 avec la copie de l\'élève (' + vu.nom + ', ' + vu.cl + ')');
    ok(vu.notes.filter(n => n === 'ok').length === 21 && vu.notes.filter(n => n === null).length === 4, 'correction automatique : 21 questions justes, 4 rédactions à lire (' + vu.notes.map(n => n === 'ok' ? '✓' : n === null ? '?' : '✗').join('') + ')');
    ok(await prof.locator('.qb[data-q="q61"] .rd-scene .sc-trait').count() >= 3 && await prof.locator('.qb[data-q="q51"] svg.bd').count() >= 1, 'le professeur voit le programme, son dessin et la figure construite');
    ok(await prof.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'espace de correction : aucun débordement');
    await ctx.close();
  }
  await p.context().close();

  // ── Ancienne adresse de l'espace prof du DM n°1 ──
  const ctx2 = await b.newContext(); const r = await ctx2.newPage();
  await r.goto(BASE + '/3emedm1-prof.html'); await r.waitForURL(/dm-prof\.html\?dm=dm1_3eme_2027/, { timeout: 8000 }).catch(() => {});
  ok(/dm-prof\.html\?dm=dm1_3eme_2027/.test(r.url()), 'ancienne adresse 3emedm1-prof.html → espace de correction commun, sur le DM n°1');
  await r.goto(BASE + '/3emedm1-prof.html#data=%7B%22meta%22%3A%7B%7D%7D'); await r.waitForURL(/3emedm1-prof-2026\.html#data=/, { timeout: 8000 }).catch(() => {});
  ok(/3emedm1-prof-2026\.html#data=/.test(r.url()), 'un lien reçu par mail en 2026 (#data=…) s\'ouvre dans la page d\'archive');
  await ctx2.close();

  // ── Après la date limite : le corrigé ──
  p = await ouvrir('Sat, 13 Nov 2027 09:00:00 GMT');
  await p.goto(BASE + '/3emedm1-eleve.html'); await p.waitForFunction(() => window.__dm); await p.waitForSelector('#corrige:not([hidden])', { timeout: 15000 }).catch(() => {});
  ok(await p.locator('#corrige').isVisible(), 'après la date limite : le corrigé s\'affiche');
  const cor = await p.evaluate(() => { const c = document.querySelector('#corrige'); return { scenes: c.querySelectorAll('.rd-scene .sc-trait').length, planches: c.querySelectorAll('svg.bd').length, txt: c.textContent }; });
  ok(cor.scenes >= 39 && cor.planches >= 2 && /angle extérieur/.test(cor.txt) && /12x\s*\+\s*24/.test(cor.txt.replace(/\u2009|\u00a0/g, ' ')), 'corrigé : programmes et dessins Scratch, figures de symétrie, explications');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'corrigé : aucun débordement horizontal');
  await p.locator('#corrige').screenshot({ path: tmp('dm1_corrige.png') }).catch(() => {});
  await p.context().close();

  console.log(errs.length ? errs.join('\n') : '      aucune erreur JS'); if (errs.length) ko++;
  console.log(ko ? 'ECHECS : ' + ko : 'TOUT EST BON'); await b.close(); FERMER();
})();
