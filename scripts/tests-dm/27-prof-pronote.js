/* « Copier vers Pronote » : les niveaux validés par le professeur sont préparés comme des cellules de tableur
   (une ligne par élève dans l'ordre de la liste, une colonne par compétence) pour être collés dans Pronote.
   Les touches collées (1 à 4, N…) sont modifiables et retenues. */
const { chromium, devices } = require('playwright');
const { demarrer, tmp, suivi } = require('./outils');

const LISTE_3A = [{ n: 'DURAND', p: 'Élise' }, { n: 'EXEMPLE', p: 'Alice' }, { n: 'EXEMPLE', p: 'Bilal' }, { n: 'EXEMPLE', p: 'Enzo' }, { n: 'MARTIN', p: 'Léo' }];

/* Charge les copies d'exemple, la liste de la 3e A et quelques niveaux validés. */
async function preparer(p, base) {
  await p.goto(base + '/dm-prof.html'); await p.waitForSelector('main');
  if (await p.locator('[data-a="demo"]').count()) { await p.click('[data-a="demo"]'); }
  await p.waitForSelector('tr[data-h]');
  return p.evaluate(liste => {
    const E = __prof.etat(), K = MelDM.COMPETENCES.map(k => k.k), de = pr => E.copies.find(c => c.p === pr);
    __prof.listes()['3e A'] = liste;
    K.forEach(k => { de('Alice').cor.comp[k] = 4; });
    de('Bilal').cor.comp = {}; de('Bilal').cor.comp[K[0]] = 1; de('Bilal').cor.comp[K[1]] = 2;
    de('Enzo').cor.comp = {};
    de('Dorian').cor.comp = {}; de('Dorian').cor.comp[K[0]] = 3;
    return K;
  }, LISTE_3A);
}
const presse = p => p.evaluate(() => navigator.clipboard.readText());

(async () => {
  const { base, fermer } = await demarrer();
  const b = await chromium.launch(); const s = suivi();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await ctx.newPage(); s.ecoute(p);
  const K = await preparer(p, base), nb = K.length;
  const rang = v => Array(nb).fill(v).join('\t');

  console.log('════ ordinateur');
  s.dit(await p.locator('.outils [data-a="pronote"]').isVisible(), 'le bouton « Copier vers Pronote » est dans la vue Classe');
  await p.click('[data-a="pronote"]'); await p.waitForSelector('#dlg.pronote .pn-tab');
  s.dit(await p.locator('#pnClasse').inputValue() === '3e A', 'le panneau s\'ouvre sur la première classe (3e A), avec un choix de classe');
  const noms = (await p.locator('.pn-tab tbody td:first-child').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim());
  s.dit(noms.join('|') === 'DURAND Élise non rendu|EXEMPLE Alice|EXEMPLE Bilal|EXEMPLE Enzo|MARTIN Léo non rendu', 'une ligne par élève, dans l\'ordre de la liste, absents compris (' + noms.join(' · ') + ')');
  s.dit(await p.locator('.pn-tab thead th').count() === nb + 1, 'une colonne par compétence du devoir (' + nb + ')');
  const codes = await p.locator('.pn-codes input').evaluateAll(l => l.map(x => x.value).join(' '));
  s.dit(codes === '1 2 3 4 N N', 'touches proposées : 1 à 4 du rouge au bleu, N pour « pas évaluée » et « non rendu » (' + codes + ')');
  s.dit(/2 élèves ont rendu leur devoir mais n'ont pas tous leurs niveaux validés/.test(await p.locator('.pn-note').innerText()), 'les élèves dont les niveaux ne sont pas tous validés sont signalés');
  await p.screenshot({ path: tmp('pronote_pc.png') });

  await p.click('[data-a="pnTout"]'); await p.waitForTimeout(200);
  const attendu = [rang('N'), rang('4'), ['1', '2'].concat(Array(nb - 2).fill('N')).join('\t'), rang('N'), rang('N')].join('\n');
  s.dit(await presse(p) === attendu, '« Copier tout le tableau » : 5 lignes × ' + nb + ' colonnes séparées par des tabulations, sans noms ni titres');
  s.dit(new RegExp('Tableau copié : 5 lignes × ' + nb + ' colonnes').test(await p.locator('#toast').textContent()), 'message : « ' + (await p.locator('#toast').textContent()).trim() + ' »');

  await p.click('[data-pn-col="' + K[0] + '"]'); await p.waitForTimeout(200);
  s.dit(await presse(p) === 'N\n4\n1\nN\nN', 'bouton « Copier » d\'une compétence : une seule colonne (N, 4, 1, N, N)');

  // décocher une compétence l'écarte du tableau copié
  await p.uncheck('[data-pn-comp="' + K[1] + '"]'); await p.waitForTimeout(150);
  await p.click('[data-a="pnTout"]'); await p.waitForTimeout(200);
  const l3 = (await presse(p)).split('\n')[2].split('\t');
  s.dit(l3.length === nb - 1 && l3[0] === '1' && l3[1] === 'N', 'une compétence décochée n\'est plus copiée (' + (nb - 1) + ' colonnes)');
  s.dit(await p.locator('.pn-tab thead th.off').count() === 1, 'elle reste visible, grisée, dans l\'aperçu');
  await p.check('[data-pn-comp="' + K[1] + '"]'); await p.waitForTimeout(150);
  await p.click('[data-a="pnTout"]'); await p.waitForTimeout(200);
  s.dit(await presse(p) === attendu, 'recochée, elle reprend sa place d\'origine parmi les colonnes');

  // les touches se modifient
  await p.fill('.pn-codes input[data-pn="nr"]', 'Abs'); await p.press('.pn-codes input[data-pn="nr"]', 'Tab'); await p.waitForTimeout(200);
  await p.fill('.pn-codes input[data-pn="3"]', 'A+'); await p.press('.pn-codes input[data-pn="3"]', 'Tab'); await p.waitForTimeout(200);
  await p.fill('.pn-codes input[data-pn="ne"]', ''); await p.press('.pn-codes input[data-pn="ne"]', 'Tab'); await p.waitForTimeout(200);
  await p.click('[data-a="pnTout"]'); await p.waitForTimeout(200);
  const attendu2 = [rang('Abs'), rang('A+'), ['1', '2'].concat(Array(nb - 2).fill('')).join('\t'), rang(''), rang('Abs')].join('\n');
  s.dit(await presse(p) === attendu2, 'touches modifiées (« Abs », « A+ », case vide pour « pas évaluée ») : le tableau copié les suit');

  // classe sans liste
  await p.selectOption('#pnClasse', '3e B'); await p.waitForTimeout(200);
  s.dit(/Pas de liste pour la 3e B/.test(await p.locator('#dlg .avis-liste').innerText()) && await p.locator('#dlg .avis-liste [data-liste="3e B"]').isVisible(), 'classe sans liste : avertissement et bouton pour ajouter la liste');
  await p.click('[data-pn-col="' + K[0] + '"]'); await p.waitForTimeout(200);
  s.dit(await presse(p) === '\n3', 'sans liste : seuls les élèves qui ont rendu (Chloé sans niveau, Dorian 3)');
  await p.keyboard.press('Escape');
  s.dit(await p.locator('#dlg').count() === 0, 'Échap ferme le panneau');

  // les touches sont retenues d'une visite à l'autre
  await p.waitForTimeout(400); await p.reload(); await p.waitForSelector('tr[data-h]');
  await p.click('[data-a="pronote"]'); await p.waitForSelector('.pn-codes');
  const codes2 = await p.locator('.pn-codes input').evaluateAll(l => l.map(x => x.value).join('|'));
  s.dit(codes2 === '1|2|3|A+||Abs', 'après rechargement, les touches choisies sont toujours là (' + codes2 + ')');
  await ctx.close();

  // ── téléphone ──
  console.log('════ téléphone');
  const tel = await b.newContext({ ...devices['Pixel 7'], permissions: ['clipboard-read', 'clipboard-write'] });
  const t = await tel.newPage(); s.ecoute(t);
  await preparer(t, base);
  await t.locator('[data-a="pronote"]').tap(); await t.waitForSelector('#dlg.pronote .pn-tab');
  const larg = await t.evaluate(() => [document.documentElement.scrollWidth, innerWidth, document.querySelector('.dlg-boite').getBoundingClientRect().width]);
  s.dit(larg[0] <= larg[1] && larg[2] <= larg[1], 'téléphone : le panneau tient dans l\'écran, le tableau défile dans son cadre (' + larg[0] + ' ≤ ' + larg[1] + ')');
  const petits = await t.evaluate(() => Array.from(document.querySelectorAll('#dlg button, #dlg .pn-codes input, #dlg select')).filter(e => e.getBoundingClientRect().height < 38).map(e => (e.textContent || e.dataset.pn || e.id).trim()));
  s.dit(!petits.length, 'téléphone : boutons et champs assez grands pour le doigt' + (petits.length ? ' — trop petits : ' + petits.join(', ') : ''));
  await t.locator('[data-a="pnTout"]').scrollIntoViewIfNeeded(); await t.locator('[data-a="pnTout"]').tap(); await t.waitForTimeout(200);
  s.dit((await presse(t)).split('\n').length === 5, 'téléphone : le tableau se copie aussi');
  await t.screenshot({ path: tmp('pronote_tel.png') });
  await tel.close();

  await b.close(); fermer(); s.fin();
})();
