/* Le DM n°1 de 4e d'un bout à l'autre, sur téléphone : calcul mental, calcul rédigé, fractions au clavier
   du site, schéma à colorier, choix justifié, script Scratch à lire, calcul littéral ; puis rechargement,
   envoi, arrivée de la copie dans l'espace de correction, et corrigé après la date limite. */
const { demarrer, sansCode, tmp, charger, devoir, RACINE } = require('./outils');
const { chromium, devices } = require('playwright');
const fs = require('fs');
const DEVOIR = devoir('dm1_4eme_2027');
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
  /* « / » ouvre une fraction, « > » passe à la case suivante (touche Suivant). */
  const ecrire = async (p, texte) => { for (const c of texte) await touche(p, c === '/' ? 'frac' : c === '>' ? 'suiv' : c); };
  const ouvrirChamp = async (p, sel) => { const l = p.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await l.tap(); await p.waitForTimeout(450); };

  let p = await ouvrir();
  const demandes = []; p.on('request', r => demandes.push(r.url()));
  await p.goto(BASE + '/4emedm1-eleve.html'); await p.waitForFunction(() => window.__dm); await p.waitForTimeout(400);
  ok(!demandes.some(u => /corrige/.test(u)), 'avant la date limite : le fichier du corrigé n\'est pas téléchargé');
  ok(/26 février 2027/.test(await p.locator('#badgeLimite').textContent()), 'date limite affichée : « ' + (await p.locator('#badgeLimite').textContent()).trim() + ' »');
  ok(await p.getAttribute('#id-classe', 'placeholder') === 'exemple : 4e B', 'l\'exemple de classe est une classe de 4e');
  ok(await p.locator('section.exercice').count() === 5 && /Nombres relatifs/i.test(await p.locator('#ex1').textContent()) && /Fractions/i.test(await p.locator('#ex3').textContent()) && /Calcul littéral/i.test(await p.locator('#ex4').textContent()) && /Probabilités/i.test(await p.locator('#ex5').textContent()),
    'cinq exercices : deux de nombres relatifs, un de fractions, un de calcul littéral, un de probabilités');
  await p.fill('#id-nom', 'Morel'); await p.fill('#id-prenom', 'Sacha'); await p.fill('#id-classe', '4B');

  // ── Exercice 1 : calcul mental (nombre à virgule compris) et calcul rédigé ──
  await ouvrirChamp(p, '[data-q="q11"] .mf');
  ok(!(await p.locator('#clLettres').isVisible()), 'calcul mental : clavier simple, sans lettre');
  await ecrire(p, '−5>−7>−15>−11>10>3,5'); await p.waitForTimeout(100);
  ok(await rep(p, 'q11') === '−5|−7|−15|−11|10|3,5', 'les six résultats du calcul mental : « ' + await rep(p, 'q11') + ' »');
  await ouvrirChamp(p, '[data-q="q12b"] .mf');
  ok((await p.locator('#clLettres .cl-k').allTextContents()).join() === '=', 'calcul rédigé : le clavier propose le signe =, pas de lettre');
  await ecrire(p, '(+4)+(+9)+(−6)+(−2)>4+9−6−2>5'); await p.waitForTimeout(100);
  ok(await rep(p, 'q12b') === '(+4)+(+9)+(−6)+(−2)\n4+9−6−2\n5', 'calcul B rédigé sur trois lignes, parenthèses et signes + compris');
  await p.locator('#clFermer').tap(); await p.waitForTimeout(300);

  // ── Exercice 3 : fractions ──
  await ouvrirChamp(p, '[data-q="q31"] .mf');
  await ecrire(p, '5>5>5>20>4>4>8>20'); await p.waitForTimeout(100);
  ok(await rep(p, 'q31') === '5|5|5|20|4|4|8|20', 'mise au même dénominateur : les huit cases sont remplies dans l\'ordre');
  await p.locator('[data-q="q32"] .pal[data-c="b"]').scrollIntoViewIfNeeded();
  for (const i of [0, 1, 2, 3, 4]) await p.locator('[data-q="q32"] .mosa-c[data-i="' + i + '"]').tap();
  await p.locator('[data-q="q32"] .pal[data-c="j"]').tap();
  for (const i of [5, 6, 7, 8, 9, 10, 11, 12]) await p.locator('[data-q="q32"] .mosa-c[data-i="' + i + '"]').tap();
  ok(await rep(p, 'q32') === 'bbbbbjjjjjjjj.......' && /Bleu : 5 · Jaune : 8 · Blanc : 7/.test(await p.locator('[data-q="q32"] .mosa-compte').textContent()), 'schéma du potager colorié au doigt : 5 bleues, 8 jaunes, 7 blanches');
  await p.locator('[data-q="q32"]').screenshot({ path: tmp('dm4e_potager.png') });
  const ch = p.locator('[data-q="q33"] .choix-b', { hasText: 'Les salades' }); await ch.scrollIntoViewIfNeeded(); await ch.tap(); await p.waitForTimeout(250);
  ok(await p.locator('[data-q="q33"] textarea').inputValue() === 'Les salades occupent la plus grande partie car ', 'choix « Les salades » : la phrase commence toute seule');
  await p.locator('[data-q="q33"] textarea').type('8/20 est plus grand que 5/20.'); await p.keyboard.press('Escape');
  await ouvrirChamp(p, '[data-q="q34"] .mf');
  await ecrire(p, '/5>20>+/8>20>>/13>20>'); await p.waitForTimeout(100);
  ok(await rep(p, 'q34') === '{5/20}+{8/20}\n{13/20}', 'somme de fractions écrite au clavier du site : « ' + (await rep(p, 'q34')).replace('\n', ' ↵ ') + ' »');
  await p.locator('#clFermer').tap(); await p.waitForTimeout(300);

  // ── Exercice 4 : le script Scratch à lire, puis le calcul littéral ──
  const script = p.locator('figure.script'); await script.scrollIntoViewIfNeeded();
  const sc = await p.evaluate(() => { const f = document.querySelector('figure.script'), r = f.getBoundingClientRect();
    return { blocs: f.querySelectorAll('.sc > .sc-b').length, dedans: [...f.querySelectorAll('.sc-b')].every(e => e.getBoundingClientRect().right <= r.right + 1), nom: f.getAttribute('aria-label') }; });
  ok(sc.blocs === 5 && sc.dedans && /mettre résultat à réponse plus 2/.test(sc.nom), 'script d\'Inès : 5 blocs, lisibles sans dépasser, décrits pour un lecteur d\'écran');
  await p.locator('.deux-prog').screenshot({ path: tmp('dm4e_programmes.png') });
  await ouvrirChamp(p, '[data-q="q45"] .mf');
  ok((await p.locator('#clLettres .cl-k').allTextContents()).join() === 'x,=', 'programme de Léo avec x : le clavier propose la lettre x et le signe =');
  await ecrire(p, 'x+3>4(x+3)>4(x+3)+2x'); await p.waitForTimeout(100);
  ok(await rep(p, 'q45') === 'x+3|4(x+3)|4(x+3)+2x', 'expressions écrites au doigt : « ' + await rep(p, 'q45') + ' »');
  await p.locator('#clFermer').tap(); await p.waitForTimeout(300);
  /* l'énoncé seul : on met de côté les zones de réponse, où l'élève vient d'écrire */
  const fuite = await p.evaluate(() => { const c = document.querySelector('#ex4').cloneNode(true); c.querySelectorAll('[data-q]').forEach(e => { e.textContent = ''; }); return /6x\+12|6\(x\+2\)|4\(x\+3\)/.test(c.textContent.replace(/\s/g, '')); });
  const contenu = fs.readFileSync(RACINE + '/4emedm1-contenu.js', 'utf8');
  ok(!fuite && !/6x\+12|6\(x\+2\)|4\(x\+3\)/.test(contenu), 'l\'énoncé ne souffle ni l\'expression du programme, ni sa forme réduite, ni sa forme factorisée');
  ok(await p.locator('[data-q="q46"] .calc-donne').count() === 0 && await p.locator('[data-q="q41c"] .calc-donne').count() === 1, 'questions 8 et 9 : l\'élève repart de son expression (rien de donné) ; partie A : l\'expression est donnée');

  // ── Exercice 5 : tableau à double entrée et probabilités ──
  await ouvrirChamp(p, '[data-q="q51"] .mf');
  await ecrire(p, '2>3>4>5>3>4>5>6>4>5>6>7'); await p.waitForTimeout(100);
  ok(await rep(p, 'q51') === '2|3|4|5|3|4|5|6|4|5|6|7', 'tableau à double entrée rempli au doigt, case après case : « ' + await rep(p, 'q51') + ' »');
  const tab = await p.evaluate(() => { const t = document.querySelector('[data-q="q51"] table'), z = t.closest('.exercice').getBoundingClientRect(), c = [...t.querySelectorAll('.mf')].map(e => e.getBoundingClientRect());
    return { dedans: t.getBoundingClientRect().right <= z.right, l: Math.min(...c.map(r => r.width)), h: Math.min(...c.map(r => r.height)) }; });
  ok(tab.dedans && tab.l >= 38 && tab.h >= 38, 'le tableau tient dans l\'écran, cases assez grandes pour un doigt (' + Math.round(tab.l) + ' × ' + Math.round(tab.h) + ' px)');
  await ouvrirChamp(p, '[data-q="q52"] .mf');
  await ecrire(p, '/3>12>>/1>4>'); await p.waitForTimeout(100);
  ok(await rep(p, 'q52') === '{3/12}\n{1/4}', 'probabilité écrite en fraction puis simplifiée');
  await p.locator('#clFermer').tap(); await p.waitForTimeout(300);
  await p.locator('#ex5').screenshot({ path: tmp('dm4e_probabilites.png') });

  // ── Tout le reste : on range des réponses justes dans la sauvegarde, puis on recharge ──
  await p.waitForTimeout(700);
  await p.evaluate(j => { Object.assign(__dm.etat().r, j); __dm.enregistrer(); }, JUSTE);
  await p.waitForTimeout(500); await p.reload(); await p.waitForFunction(() => window.__dm); await p.waitForTimeout(500);
  const relu = await p.evaluate(() => JSON.parse(JSON.stringify(__dm.etat().r)));
  ok(Object.keys(JUSTE).every(k => relu[k] === JUSTE[k]) && await p.inputValue('#id-nom') === 'Morel', 'page rechargée : les ' + NB + ' réponses et l\'identité sont toujours là');
  const etats = await p.evaluate(() => MelDM.QUESTIONS.map(q => MelDM.etat(q, __dm.etat().r[q.id])));
  ok(etats.every(e => e === 'complet'), 'toutes les questions sont comptées complètes (' + etats.filter(e => e === 'complet').length + ' / ' + NB + ')');
  const relus = await p.evaluate(() => ({
    bleues: document.querySelectorAll('[data-q="q32"] .mosa-b').length, jaunes: document.querySelectorAll('[data-q="q32"] .mosa-j').length,
    cases: [...document.querySelectorAll('[data-q="q45"] .mf')].map(e => e.textContent.replace(/\s/g, '')).join('|'),
    lignes: document.querySelectorAll('[data-q="q46"] .mf').length, sel: [...document.querySelectorAll('[data-q="q22"] select')].map(s => s.value).join('|'),
    texte: document.querySelector('[data-q="q48"] textarea').value.slice(0, 60) }));
  ok(relus.bleues === 5 && relus.jaunes === 8 && relus.cases === 'x+3|4(x+3)|4(x+3)+2x' && relus.lignes >= 4 && relus.sel === 'positif|négatif|positif' && /^Oui, ils donnent toujours le même résultat car/.test(relus.texte),
    'chaque type de question se réaffiche tel qu\'il a été laissé : ' + JSON.stringify(relus).slice(0, 200));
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
    ok(/DM n°1/.test(JSON.stringify(envoi)) && /4ème|4e/.test(JSON.stringify(envoi)) && /6\(x\+2\)/.test(envoi.reponses_texte.replace(/\s/g, '')) && /13\/20/.test(envoi.reponses_texte), 'le mail contient les réponses en clair (calcul littéral, fractions) et le niveau');
    ok(/^https:\/\/mathenlarge\.fr\/dm-prof\.html#[cj]=/.test(envoi.lien_correction), 'le lien du mail ouvre l\'espace de correction commun');
    // ── La copie arrive dans l'espace de correction ──
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const prof = await ctx.newPage();
    prof.on('pageerror', e => errs.push('PAGEERROR prof ' + e.message)); prof.on('dialog', d => d.accept());
    await prof.goto(envoi.lien_correction.replace('https://mathenlarge.fr', BASE)); await prof.waitForSelector('.qb[data-q="q32"]', { timeout: 15000 });
    const vu = await prof.evaluate(() => { const E = __prof.etat(), c = E.copies[0]; return { dm: MelDM.ID, n: E.copies.length, nom: c.n + ' ' + c.p, cl: c.c,
      notes: MelDM.QUESTIONS.map(q => MelDM.verifier(q, c.r[q.id]).note) }; });
    ok(vu.dm === 'dm1_4eme_2027' && vu.n === 1 && /Morel Sacha/i.test(vu.nom), 'le lien ouvre le DM n°1 de 4e avec la copie de l\'élève (' + vu.nom + ', ' + vu.cl + ')');
    ok(vu.notes.filter(n => n === 'ok').length === 28 && vu.notes.filter(n => n === null).length === 6, 'correction automatique : 28 questions justes, 6 rédactions à lire (' + vu.notes.map(n => n === 'ok' ? '✓' : n === null ? '?' : '✗').join('') + ')');
    ok(await prof.locator('.qb[data-q="q32"] .mosa-b').count() >= 5 && /4e/.test(await prof.locator('#choixDM option:checked').textContent()), 'le professeur voit le schéma colorié ; le devoir affiché est bien celui de 4e');
    ok(await prof.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'espace de correction : aucun débordement');
    await ctx.close();
  }
  await p.context().close();

  // ── Après la date limite : le corrigé ──
  p = await ouvrir('Sat, 27 Feb 2027 09:00:00 GMT');
  await p.goto(BASE + '/4emedm1-eleve.html'); await p.waitForFunction(() => window.__dm); await p.waitForSelector('#corrige:not([hidden])', { timeout: 15000 }).catch(() => {});
  ok(await p.locator('#corrige').isVisible(), 'après la date limite : le corrigé s\'affiche');
  const cor = await p.evaluate(() => { const c = document.querySelector('#corrige'); return { bleues: c.querySelectorAll('.mosa-b').length, jaunes: c.querySelectorAll('.mosa-j').length, txt: c.textContent.replace(/\s/g, '') }; });
  ok(cor.bleues === 5 && cor.jaunes === 8 && /6\(x\+2\)/.test(cor.txt) && /21\/60/.test(cor.txt) && /Contre-exemple/i.test(cor.txt), 'corrigé : schéma colorié, expression factorisée, comparaison de fractions, contre-exemple');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'corrigé : aucun débordement horizontal');
  await p.locator('#corrige').screenshot({ path: tmp('dm4e_corrige.png') }).catch(() => {});
  await p.context().close();

  console.log(errs.length ? errs.join('\n') : '      aucune erreur JS'); if (errs.length) ko++;
  console.log(ko ? 'ECHECS : ' + ko : 'TOUT EST BON'); await b.close(); FERMER();
})();
