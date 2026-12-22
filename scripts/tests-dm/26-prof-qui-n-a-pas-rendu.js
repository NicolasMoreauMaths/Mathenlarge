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

  // ── nom de classe : la lettre E ne doit pas être confondue avec le « e » de « 4e » ──
  console.log('════ nom de classe');
  const attendus = { '4E': '4e E', '4 E': '4e E', '4eE': '4e E', '4e E': '4e E', '4ème E': '4e E', '4EME E': '4e E', '4ee': '4e E', '4-E': '4e E', '3E': '3e E',
    '4e': '4e', '4ème': '4e', '4eme': '4e', '4EME': '4e', '4': '4e', '4 e': '4e',
    '3b': '3e B', '3B': '3e B', '3e b': '3e B', '3ème B': '3e B', '3e-B': '3e B', '3°B': '3e B', '3eB': '3e B', '3EB': '3e B', '3A': '3e A', '6e2': '6e 2', '5 d': '5e D',
    'ULIS': 'ULIS', '3e SEGPA': '3E SEGPA', '': '?' };
  const obtenus = await p.evaluate(l => l.map(x => __prof.classeNorm(x)), Object.keys(attendus));
  const faux = Object.keys(attendus).filter((k, i) => obtenus[i] !== attendus[k]).map((k, i) => '« ' + k + ' » → ' + obtenus[Object.keys(attendus).indexOf(k)] + ' (attendu ' + attendus[k] + ')');
  s.dit(!faux.length, Object.keys(attendus).length + ' écritures de classe reconnues, dont « 4E » → 4e E et « 4e » → 4e' + (faux.length ? ' — ERREURS : ' + faux.join(' ; ') : ''));
  await p.click('[data-vue="donnees"]'); await p.click('[data-liste=""]'); await p.waitForSelector('#listeTexte');
  await p.fill('#listeClasse', '4E'); await p.fill('#listeTexte', 'MARTIN Léa\nPETIT Tom'); await p.click('[data-a="listeEnregistrer"]'); await p.waitForTimeout(300);
  s.dit(/Liste de la 4e E enregistrée : 2 élèves/.test(await p.locator('#toast').textContent()), 'liste saisie sous « 4E » : « ' + (await p.locator('#toast').textContent()).trim() + ' »');
  // une liste enregistrée par erreur sous « 4e » se renomme en retapant « 4E »
  await p.evaluate(() => { const L = __prof.listes(); L['4e'] = L['4e E']; delete L['4e E']; });
  await p.click('[data-vue="classe"]'); await p.click('[data-vue="donnees"]');
  await p.click('[data-liste="4e"]'); await p.waitForSelector('#listeTexte');
  await p.fill('#listeClasse', '4E'); await p.click('[data-a="listeEnregistrer"]'); await p.waitForTimeout(300);
  const apres4 = await p.evaluate(() => Object.keys(__prof.listes()).filter(k => k[0] === '4').join(','));
  s.dit(apres4 === '4e E', 'une liste rangée par erreur sous « 4e » se renomme en « 4e E » (' + apres4 + ')');
  await p.evaluate(() => { delete __prof.listes()['4e E']; });
  await p.click('[data-vue="classe"]');

  // ── import d'un fichier CSV ──
  console.log('════ import d\'un fichier CSV');
  // 1. un export « à la Pronote » : colonne Élève, colonne Classe, codage Windows, plusieurs classes
  const pronote = ['"Élève";"Né(e) le";"Classe"', '"EXEMPLE Alice";"02/03/2012";"3A"', '"EXEMPLE Bilal";"11/07/2012";"3A"', '"DURAND Élise";"30/01/2012";"3A"',
    '"EXEMPLE Chloé";"05/05/2012";"3B"', '"EXEMPLE Dorian";"19/09/2012";"3B"', '"MARTIN Léo";"23/12/2012";"3B"', '"PETIT Zoé";"14/02/2013";"4C"', '"SANSCLASSE Jo";"01/01/2012";""'].join('\r\n');
  fs.writeFileSync(tmp('pronote.csv'), Buffer.from(pronote, 'latin1'));
  s.dit(await p.locator('.carte [data-a="listeFichier"]').first().isVisible(), 'un bouton « Importer un fichier CSV » est proposé dans Import · sauvegarde');
  await p.setInputFiles('#fichierListe', tmp('pronote.csv')); await p.waitForSelector('#dlg .listes-lues');
  const lues = await p.locator('.listes-lues label').allInnerTexts();
  s.dit(lues.length === 3 && /3e A\s*3 élèves/.test(lues[0]) && /3e B\s*3 élèves/.test(lues[1]) && /4e C\s*1 élève/.test(lues[2]), 'fichier à plusieurs classes : 3 classes trouvées (' + lues.map(x => x.replace(/\s+/g, ' ').trim()).join(' | ') + ')');
  s.dit(/remplace la liste actuelle \(6\)/.test(lues[0]) && !/remplace/.test(lues[1]), 'la classe qui a déjà une liste est signalée : elle sera remplacée');
  const coches = await p.locator('.listes-lues input').evaluateAll(l => l.map(x => x.checked));
  s.dit(JSON.stringify(coches) === '[true,true,false]', 'vos classes (celles qui ont des copies) sont cochées d\'avance, pas les autres');
  s.dit(/1 élève sans classe/.test(await p.locator('#dlg').innerText()), 'un élève sans classe dans le fichier : signalé, non repris');
  await p.screenshot({ path: tmp('csv_classes_pc.png') });
  await p.click('[data-a="listesEnregistrer"]'); await p.waitForTimeout(300);
  s.dit(/2 listes enregistrées : 3e A \(3\), 3e B \(3\)/.test(await p.locator('#toast').textContent()), 'enregistrement : « ' + (await p.locator('#toast').textContent()).trim() + ' »');
  const noms3A = await p.evaluate(() => __prof.listes()['3e A'].map(e => e.n + ' ' + e.p));
  s.dit(noms3A.join('|') === 'DURAND Élise|EXEMPLE Alice|EXEMPLE Bilal', 'accents du fichier Windows bien lus, nom et prénom séparés (' + noms3A.join(', ') + ')');
  await p.click('[data-vue="classe"]'); await p.waitForSelector('.rendus[data-classe="3e B"]');
  s.dit(/2 devoirs rendus sur 3 élèves/.test(await carte.locator('.rendus-t').innerText()) && /1 devoir rendu sur 3 élèves/.test(await p.locator('.rendus[data-classe="3e B"] .rendus-t').innerText()), 'le pointage suit les listes importées (3e A : 2 sur 3 ; 3e B : 1 sur 3)');
  // 2. un fichier de tableur (virgules, UTF-8 avec marque d'ordre, sans colonne Classe), depuis la boîte de la liste
  fs.writeFileSync(tmp('tableur.csv'), '\ufeffNom,Prénom\r\n"De La Fontaine",Jean\r\nMartin,Léa\r\n');
  await p.click('[data-vue="donnees"]'); await p.click('[data-liste=""]'); await p.waitForSelector('#listeTexte');
  s.dit(await p.locator('#dlg [data-a="listeFichier"]').isVisible(), 'le bouton d\'import est aussi dans la boîte de la liste');
  await p.setInputFiles('#fichierListe', tmp('tableur.csv')); await p.waitForTimeout(400);
  s.dit(await p.locator('#listeTexte').inputValue() === 'DE LA FONTAINE Jean\nMARTIN Léa', 'fichier sans colonne Classe : les élèves sont versés dans la boîte, à vérifier');
  s.dit(/2 élèves lus dans « tableur\.csv »/.test(await p.locator('#listeAvis').innerText()) && /indiquez la classe/.test(await p.locator('#listeAvis').innerText()), 'message : « ' + (await p.locator('#listeAvis').innerText()).trim() + ' »');
  await p.fill('#listeClasse', '5B'); await p.click('[data-a="listeEnregistrer"]'); await p.waitForTimeout(300);
  const l5 = await p.evaluate(() => __prof.listes()['5e B']);
  s.dit(!!l5 && l5.length === 2 && l5[0].n === 'DE LA FONTAINE' && l5[0].p === 'Jean', 'liste de la 5e B enregistrée, nom à particule conservé');
  // 3. un classeur Excel : refusé avec une explication
  fs.writeFileSync(tmp('classe.xlsx'), Buffer.from([0x50, 0x4B, 3, 4, 0, 0]));
  await p.setInputFiles('#fichierListe', tmp('classe.xlsx')); await p.waitForSelector('#dlg .avis-liste');
  s.dit(/n'est pas un fichier CSV/.test(await p.locator('#dlg .avis-liste').innerText()) && await p.locator('#dlg [data-a="listeFichier"]').isVisible(), 'un classeur .xlsx est refusé avec une explication et la marche à suivre');
  // 4. un fichier où rien n'est reconnu
  fs.writeFileSync(tmp('vide.csv'), ';;\r\n;;\r\n');
  await p.setInputFiles('#fichierListe', tmp('vide.csv')); await p.waitForTimeout(400);
  s.dit(/Aucun élève reconnu/.test(await p.locator('#dlg .avis-liste').innerText()), 'fichier sans élève : message clair');
  await p.keyboard.press('Escape');
  const avantCSV = await p.evaluate(() => Object.keys(__prof.listes()).sort().join(','));
  s.dit(avantCSV === '3e A,3e B,5e B', 'les fichiers refusés n\'ont rien modifié (' + avantCSV + ')');
  // remettre la liste de la 3e A telle que la suite du test l'attend
  await p.evaluate(() => { const L = __prof.listes(); delete L['3e B']; delete L['5e B']; });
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
