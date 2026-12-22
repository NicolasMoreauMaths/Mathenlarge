/* « Qui n'a pas rendu ? » : le professeur colle une fois la liste de sa classe ; l'espace de correction
   montre les élèves qui manquent, reconnaît un nom mal orthographié, signale une copie hors liste
   ou rangée dans une autre classe. La liste est gardée, sauvegardée et restaurée. */
const { chromium, devices } = require('playwright'); const fs = require('fs');
const { demarrer, tmp, suivi } = require('./outils');

const LISTE = ['Nom;Prénom', '1. EXEMPLE Alice', '2. EXEMPLE Bilale', '3. MARTIN Léo', 'DURAND\tÉlise', 'Exemple, Chloé', '', 'EXEMPLE Alice'].join('\n');

(async () => {
  const { base, fermer } = await demarrer();
  const b = await chromium.launch(); const s = suivi();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await ctx.newPage(); s.ecoute(p);
  await p.goto(base + '/dm-prof.html'); await p.waitForSelector('[data-a="demo"]');

  // la lecture d'une liste collée
  const lue = await p.evaluate(t => __prof.lireListe(t), LISTE);
  s.dit(lue.length === 5, 'liste collée : 5 élèves reconnus (titres, numéros, ligne vide et doublon écartés) — ' + lue.map(e => e.n.toUpperCase() + ' ' + e.p).join(', '));
  s.dit(lue.some(e => e.n === 'DURAND' && e.p === 'Élise') && lue.some(e => /^exemple$/i.test(e.n) && e.p === 'Chloé'), 'colonnes de tableur et « Nom, Prénom » compris');
  const lue2 = await p.evaluate(() => __prof.lireListe('Élise DURAND\nLéo MARTIN-DUPUIS\nDE LA FONTAINE Jean'));
  s.dit(lue2.some(e => e.n === 'DURAND' && e.p === 'Élise') && lue2.some(e => e.n === 'DE LA FONTAINE' && e.p === 'Jean'), '« Prénom NOM » et les noms à particule sont compris');

  await p.click('[data-a="demo"]'); await p.waitForSelector('tr[data-h]');
  // sans liste : une invitation, pas de fausse alerte
  s.dit(await p.locator('.rendus.invite [data-liste]').count() === 2, 'sans liste : une invitation à ajouter la liste de chaque classe (3e A, 3e B)');
  s.dit(await p.locator('tr.absent').count() === 0, 'sans liste : aucun élève n\'est déclaré absent');

  // ── la liste de la 3e A ──
  await p.click('.rendus.invite [data-liste="3e A"]'); await p.waitForSelector('#dlg #listeTexte');
  s.dit(await p.locator('#listeClasse').inputValue() === '3e A', 'la boîte s\'ouvre sur la bonne classe');
  await p.fill('#listeTexte', LISTE);
  s.dit(/5 élèves reconnus/.test(await p.locator('#listeInfo').innerText()), 'le nombre d\'élèves reconnus s\'affiche pendant la saisie');
  await p.screenshot({ path: tmp('liste_saisie_pc.png') });
  await p.click('[data-a="listeEnregistrer"]'); await p.waitForTimeout(300);
  s.dit(await p.locator('#dlg').count() === 0, 'la liste est enregistrée, la boîte se ferme');

  const carte = p.locator('.rendus[data-classe="3e A"]');
  s.dit(/2 devoirs rendus sur 5 élèves/.test(await carte.locator('.rendus-t').innerText()), 'carte de la 3e A : « 2 devoirs rendus sur 5 élèves »');
  const manq = await carte.locator('.absent-n').allInnerTexts();
  s.dit(manq.length === 3 && /DURAND Élise/.test(manq[0]) && /EXEMPLE Chloé/.test(manq[1]) && /MARTIN Léo/.test(manq[2]), '3 élèves n\'ont pas rendu : ' + manq.map(x => x.split('\n')[0].trim()).join(' · '));
  s.dit(/une copie à ce nom en 3e B/.test(manq[1]), 'Chloé : sa copie est signalée dans une autre classe (3e B)');
  s.dit(/« EXEMPLE Bilal » → EXEMPLE Bilale/.test(await carte.innerText()), 'nom mal orthographié reconnu et signalé : Bilal → Bilale');
  s.dit(/1 copie dont le nom n'est pas dans la liste/.test(await carte.innerText()) && /Enzo/.test(await carte.locator('.rendus-note [data-ouvrir]').innerText()), 'copie hors liste signalée : Enzo');
  await carte.locator('[data-absents]').click(); await p.waitForTimeout(200);
  s.dit(await p.evaluate(() => navigator.clipboard.readText()) === 'DURAND Élise\nEXEMPLE Chloé\nMARTIN Léo', '« Copier ces noms » : la liste des absents est dans le presse-papiers');
  s.dit(await p.locator('.rendus.invite [data-liste]').count() === 1, 'l\'invitation ne reste que pour la 3e B');

  // filtre sur la classe : compteur « reçues / attendues », lignes « Non rendu »
  await p.selectOption('#filtreClasse', '3e A'); await p.waitForTimeout(200);
  s.dit(/3 \/ 6/.test(await p.locator('.chiffre').first().innerText()), 'compteur de la 3e A : 3 copies reçues sur 6 attendues (5 de la liste + 1 hors liste)');
  s.dit(await p.locator('tr.absent').count() === 3 && /Non rendu/.test(await p.locator('tr.absent').first().innerText()), 'dans le tableau : 3 lignes grises « Non rendu »');
  await p.screenshot({ path: tmp('rendus_pc.png') });
  await p.fill('#cherche', 'martin'); await p.waitForTimeout(300);
  s.dit(await p.locator('tr.absent').count() === 1 && await p.locator('tr[data-h]').count() === 0, 'la recherche filtre aussi les absents');
  await p.fill('#cherche', ''); await p.waitForTimeout(300);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-a="csv"]')]); await dl.saveAs(tmp('resultats_absents.csv'));
  const csv = fs.readFileSync(tmp('resultats_absents.csv'), 'utf8').split('\r\n');
  s.dit(csv.length === 7 && csv.filter(l => /^3e A;[^;]+;[^;]+;Non rendu;/.test(l)).length === 3, 'le tableau des résultats contient aussi les 3 élèves « Non rendu »');

  // corriger la classe de Chloé : elle n'est plus absente
  await carte.locator('.absent-n [data-ouvrir]').click(); await p.waitForSelector('#edClasse');
  s.dit(/Chloé/.test(await p.locator('#edPrenom').inputValue()), 'le bouton ouvre la copie de Chloé');
  await p.fill('#edClasse', '3e A'); await p.locator('#edClasse').blur(); await p.waitForTimeout(300);
  await p.click('[data-vue="classe"]'); await p.waitForTimeout(200);
  s.dit(/3 devoirs rendus sur 5 élèves/.test(await carte.locator('.rendus-t').innerText()) && await carte.locator('.absent-n').count() === 2, 'après correction de sa classe : 3 rendus sur 5, plus que 2 absents');

  // ajouter Enzo à la liste : plus de copie hors liste
  await carte.locator('[data-liste]').click(); await p.waitForSelector('#listeTexte');
  s.dit((await p.locator('#listeTexte').inputValue()).split('\n').length === 5, '« Modifier la liste » rouvre la liste enregistrée (5 lignes)');
  await p.locator('#listeTexte').press('Control+End'); await p.keyboard.type('\nEXEMPLE Enzo');
  await p.click('[data-a="listeEnregistrer"]'); await p.waitForTimeout(300);
  s.dit(/4 devoirs rendus sur 6 élèves/.test(await carte.locator('.rendus-t').innerText()) && !/pas dans la liste/.test(await carte.innerText()), 'Enzo ajouté : 4 rendus sur 6, plus de copie hors liste');

  // conservée après rechargement, visible dans « Import · sauvegarde », présente dans la sauvegarde
  await p.reload(); await p.waitForSelector('.rendus[data-classe="3e A"]');
  s.dit(/4 devoirs rendus sur 6 élèves/.test(await carte.locator('.rendus-t').innerText()), 'la liste est conservée après rechargement de la page');
  await p.click('[data-vue="donnees"]');
  s.dit(/3e A\s*6 élèves/.test(await p.locator('.listes-l').innerText()), 'carte « Listes de classes » dans Import · sauvegarde : 3e A, 6 élèves');
  const [dl2] = await Promise.all([p.waitForEvent('download'), p.click('[data-a="sauvegarde"]')]); await dl2.saveAs(tmp('sauvegarde_listes.json'));
  const sauv = JSON.parse(fs.readFileSync(tmp('sauvegarde_listes.json'), 'utf8'));
  s.dit(sauv.listes && sauv.listes['3e A'] && sauv.listes['3e A'].length === 6, 'la sauvegarde contient la liste (' + dl2.suggestedFilename() + ')');
  await ctx.close();

  // ── sur un autre appareil : la sauvegarde restaure les copies ET la liste ; affichage sur téléphone ──
  const tel = await b.newContext({ ...devices['Pixel 7'] }); const t = await tel.newPage(); s.ecoute(t);
  await t.goto(base + '/dm-prof.html'); await t.waitForSelector('[data-a="demo"]');
  await t.setInputFiles('#fichiers', tmp('sauvegarde_listes.json')); await t.waitForTimeout(800);
  await t.locator('[data-vue="classe"]').tap(); await t.waitForSelector('.rendus[data-classe="3e A"]');
  s.dit(/4 devoirs rendus sur 6 élèves/.test(await t.locator('.rendus[data-classe="3e A"] .rendus-t').innerText()), 'téléphone : la sauvegarde a restauré les copies et la liste (4 rendus sur 6)');
  await t.selectOption('#filtreClasse', '3e A'); await t.waitForTimeout(200);
  s.dit(await t.locator('tr.absent').count() === 2 && await t.locator('tr.absent .pastille').first().isVisible(), 'téléphone : les lignes « Non rendu » sont visibles');
  let larg = await t.evaluate(() => ({ doc: document.documentElement.scrollWidth, ecran: innerWidth }));
  s.dit(larg.doc <= larg.ecran + 1, 'téléphone : aucun débordement horizontal (' + larg.doc + ' ≤ ' + larg.ecran + ')');
  await t.screenshot({ path: tmp('rendus_tel.png') });
  await t.locator('.rendus[data-classe="3e A"] [data-liste]').tap(); await t.waitForSelector('#listeTexte');
  const boite = await t.locator('.dlg-boite').boundingBox();
  s.dit(boite.width >= larg.ecran - 1 && await t.locator('[data-a="listeEnregistrer"]').isVisible(), 'téléphone : la boîte de la liste occupe tout l\'écran');
  const petits = await t.evaluate(() => [...document.querySelectorAll('#dlg button, #dlg input, #dlg textarea')].filter(e => { const r = e.getBoundingClientRect(); return r.height < 40; }).map(e => e.textContent.trim() || e.id));
  s.dit(petits.length === 0, 'téléphone : boutons et champs de la boîte assez grands pour le doigt' + (petits.length ? ' — trop petits : ' + petits.join(', ') : ''));
  await t.screenshot({ path: tmp('liste_tel.png') });
  // supprimer la liste
  t.on('dialog', d => d.accept());
  await t.locator('[data-a="listeSupprimer"]').tap(); await t.waitForTimeout(300);
  s.dit(await t.locator('.rendus[data-classe="3e A"]').count() === 0 && await t.locator('tr.absent').count() === 0, 'liste supprimée : plus d\'absents affichés, les copies restent (' + await t.locator('tr[data-h]').count() + ')');
  await tel.close();

  s.fin(); await b.close(); fermer();
})();
