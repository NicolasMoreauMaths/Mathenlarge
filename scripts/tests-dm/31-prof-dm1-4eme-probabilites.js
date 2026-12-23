/* L'exercice de probabilités du DM n°1 de 4e, de l'élève au professeur et retour : des élèves envoient leur devoir
   depuis la page (réponses justes, partielles, fausses, vides), le professeur ouvre les liens reçus par mail,
   corrige et rend une copie. Une copie envoyée avant l'ajout de l'exercice 5 doit aussi rester lisible. */
const { chromium, devices } = require('playwright'); const fs = require('fs');
const { demarrer, sansCode, tmp, suivi, charger, devoir, nbQuestions } = require('./outils');
const ID = 'dm1_4eme_2027', NB = nbQuestions(ID), EX5 = ['q51', 'q52', 'q53a', 'q53b', 'q54'];
const C = 'L\'évènement contraire de A est : ';
const PHRASE = C + '« obtenir une somme inférieure ou égale à 5 »';
const TAB = '2|3|4|5|3|4|5|6|4|5|6|7';
/* Chaque élève : ses réponses à l'exercice 5 et l'évaluation automatique attendue (null = à lire par le professeur). */
const ELEVES = [
  { n: 'Morel', p: 'Sacha', r: { q51: TAB, q52: '{3/12}={1/4}', q53a: PHRASE, q53b: '1−{1/4}={3/4}', q54: 'impossible|0|certain|1' }, v: ['ok', 'ok', null, 'ok', 'ok'] },
  { n: 'Petit', p: 'Inaya', r: { q51: TAB.replace(/7$/, '8'), q52: '{3/12}', q53a: PHRASE, q53b: '1−{3/12}\n{9/12}', q54: 'impossible|0|certain|7' }, v: ['part', 'part', null, 'part', 'part'] },
  { n: 'Roux', p: 'Noé', r: { q51: '2|3|4||||||||', q52: '{1/12}', q53a: C + 'une somme < 6 & "pas" 6', q53b: '{1/2}', q54: 'certain|1|impossible|0' }, v: ['ko', 'ko', null, 'ko', 'ko'] },
  { n: 'Vidal', p: 'Lou', r: {}, v: ['nf', 'nf', 'nf', 'nf', 'nf'] }
];

(async () => {
  const { base, fermer } = await demarrer();
  const JUSTE = charger(devoir(ID), true).reponsesJustes();
  const b = await chromium.launch(); const s = suivi();

  // ── 1. Les élèves envoient leur devoir depuis la page ──
  const envois = await Promise.all(ELEVES.map(async e => {
    const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage(); s.ecoute(p); p.on('dialog', d => d.accept());
    let envoi = null; await p.exposeFunction('__capte', x => { envoi = x; });
    await p.route(/cdn\.jsdelivr\.net/, r => r.fulfill({ contentType: 'application/javascript', body: 'window.emailjs={init(){},send(s,t,x){window.__capte(x);return Promise.resolve({status:200});}};' }));
    await p.goto(base + '/4emedm1-eleve.html'); await p.waitForFunction(() => window.__dm);
    await p.fill('#id-nom', e.n); await p.fill('#id-prenom', e.p); await p.fill('#id-classe', '4B');
    const rep = Object.assign({}, JUSTE); EX5.forEach(k => { delete rep[k]; }); Object.assign(rep, e.r);
    /* des rédactions différentes d'un élève à l'autre : seule la phrase de la question 3 est la même */
    ['q23', 'q25', 'q33', 'q37', 'q48'].forEach((k, i) => { rep[k] = JUSTE[k].split('|')[0] + '|' + e.p + ' explique ' + (i + 1); });
    await p.evaluate(r => { Object.assign(__dm.etat().r, r); __dm.enregistrer(); }, rep);
    await p.waitForTimeout(400); await p.reload(); await p.waitForFunction(() => window.__dm);
    await p.evaluate(() => document.querySelectorAll('.ae-b[data-n="3"]').forEach(x => x.click()));
    const m = (await p.locator('#verifQ').textContent()).match(/(\d+) × (\d+)/); await p.fill('#verifRep', String(m[1] * m[2]));
    await p.locator('#btnEnvoi').tap(); await sansCode(p); await p.waitForTimeout(400);
    if (await p.locator('#confirme').isVisible()) await p.locator('#confirmeOui').tap();
    for (let i = 0; i < 40 && !envoi; i++) await p.waitForTimeout(100);
    await ctx.close(); return envoi;
  }));
  s.dit(envois.every(Boolean), 'les ' + ELEVES.length + ' devoirs partent, même incomplets');
  s.dit(/P\(A\) = 3\/12 = 1\/4/.test(envois[0].reponses_texte.replace(/[  ]/g, ' ').replace(/(\S)=(\S)/g, '$1 = $2')), 'le mail reçu donne aussi les probabilités en clair');

  // ── 2. Le professeur ouvre les liens, l'un après l'autre ──
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const prof = await ctx.newPage(); s.ecoute(prof); prof.on('dialog', d => d.accept());
  for (const e of envois) { await prof.goto('about:blank'); await prof.goto(e.lien_correction.replace('https://mathenlarge.fr', base)); await prof.waitForSelector('.qb[data-q="q51"]'); await prof.waitForTimeout(700); }
  /* une copie envoyée avant l'ajout de l'exercice 5 */
  const vieille = JSON.parse(envois[0].donnees_json); vieille.n = 'Ancien'; vieille.p = 'Tom'; EX5.forEach(k => { delete vieille.r[k]; }); if (vieille.tr && vieille.tr.e) delete vieille.tr.e[5];
  fs.writeFileSync(tmp('dm4_ancienne.json'), JSON.stringify(vieille));
  await prof.click('[data-vue="donnees"]'); await prof.setInputFiles('#fichiers', tmp('dm4_ancienne.json')); await prof.waitForTimeout(600);
  const vu = await prof.evaluate(ids => __prof.etat().copies.map(c => { const a = __prof.analyse(c); return { n: c.n, r: ids.map(k => c.r[k] || ''), v: ids.map(k => a.q[k].auto || null), autres: Object.keys(a.q).filter(k => ids.indexOf(k) < 0 && a.q[k].auto && a.q[k].auto !== 'ok') }; }), EX5);
  s.dit(vu.length === ELEVES.length + 1, 'les ' + vu.length + ' copies sont dans l\'espace de correction');
  const de = n => vu.find(x => x.n.toLowerCase() === n.toLowerCase());
  ELEVES.forEach(e => {
    const x = de(e.n);
    s.dit(x && JSON.stringify(x.r) === JSON.stringify(EX5.map(k => e.r[k] || '')), e.p + ' : les réponses arrivent telles qu\'elles ont été écrites');
    s.dit(x && JSON.stringify(x.v) === JSON.stringify(e.v), e.p + ' : évaluation automatique de l\'exercice 5 — ' + (x && x.v.map(y => y || 'à lire').join(', ')));
    s.dit(x && !x.autres.length, e.p + ' : les quatre autres exercices sont évalués comme avant' + (x && x.autres.length ? ' — ' + x.autres : ''));
  });
  s.dit(de('Ancien').v.every(v => v === 'nf'), 'copie envoyée avant l\'ajout de l\'exercice 5 : lisible, exercice 5 « non fait »');
  /* Petit et Morel : même phrase juste à la question 3 → aucune alerte. « Ancien » recopie Morel : on l'écarte. */
  const paires = await prof.evaluate(() => __prof.ressemblances().paires.map(p => [p.a.n, p.b.n, p.textes.join()]));
  s.dit(!paires.some(p => /q53a/.test(p[2])) && !paires.some(p => /petit/i.test(p[0] + p[1])), 'deux élèves qui écrivent la même phrase juste ne sont pas signalés comme copies qui se ressemblent (' + JSON.stringify(paires) + ')');

  // ── 3. Corriger, consulter toutes les vues, rendre la copie ──
  await prof.click('[data-vue="classe"]'); await prof.locator('tr[data-h]', { hasText: 'Inaya' }).first().click(); await prof.waitForSelector('.qb[data-q="q53a"]');
  s.dit(await prof.locator('.qb').count() === NB && await prof.locator('.qb[data-q="q51"] .rt-ko').count() === 1, 'copie affichée en entier, la seule case fausse du tableau est repérée');
  await prof.locator('.qb[data-q="q53a"] .note[data-n="ok"]').click(); await prof.locator('.qb[data-q="q53a"] .com').fill('Très bien formulé.');
  await prof.click('[data-a="suggestions"]'); await prof.click('[data-a="generer"]'); await prof.click('[data-statut="t"]'); await prof.waitForTimeout(500);
  s.dit((await prof.locator('#appr').inputValue()).length > 20, 'compétences et appréciation proposées');
  for (const vue of ['question', 'bilan', 'suivi', 'donnees', 'classe']) { await prof.click('[data-vue="' + vue + '"]'); await prof.waitForTimeout(150); }
  s.dit(await prof.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'toutes les vues s\'ouvrent, sans débordement');
  await prof.click('[data-a="remise"]'); await prof.waitForSelector('#dlg.remise .remise-l');
  const lien = await prof.locator('.remise-l a.btn').first().getAttribute('href');
  s.dit(lien.length < 6000, 'lien de la copie corrigée : ' + lien.length + ' caractères');

  // ── 4. L'élève lit sa copie corrigée, avant puis après la date limite ──
  await Promise.all([false, true].map(async apres => {
    const c2 = await b.newContext({ ...devices['iPhone SE'] }); const p = await c2.newPage(); s.ecoute(p);
    if (apres) await p.route(/dm-moteur\.js\?h=/, r => r.fulfill({ status: 200, headers: { date: 'Sat, 27 Feb 2027 09:00:00 GMT', 'access-control-expose-headers': 'date' }, body: '' }));
    await p.goto(lien.replace('https://mathenlarge.fr', base)); await p.waitForSelector('body.mode-cc .cc-q' + (apres ? ' .cor-bloc.att' : ''), { timeout: 15000 });
    const x = await p.evaluate(() => ({ q: document.querySelectorAll('.cc-q').length, att: document.querySelectorAll('.cc-q .cor-bloc.att').length, tab: document.querySelectorAll('#cc-q-q51 .tab-double').length,
      com: document.querySelector('#cc-q-q53a').textContent, large: document.documentElement.scrollWidth - innerWidth }));
    s.dit(x.q === NB && /Très bien formulé/.test(x.com) && x.att === (apres ? NB : 0) && x.tab === (apres ? 2 : 1) && x.large <= 1, 'copie rendue, ' + (apres ? 'après' : 'avant') + ' la date limite : ' + x.q + ' réponses, commentaire, tableau' + (apres ? ' et corrigé' : ', pas de corrigé') + ', sans débordement');
    await p.locator('#cc-q-q51').screenshot({ path: tmp('dm4_rendue_' + (apres ? 'apres' : 'avant') + '.png') });
    await c2.close();
  }));
  s.fin(); await b.close(); fermer();
})();
