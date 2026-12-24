// Joue tous les services dans un vrai navigateur :  node tests/robot.mjs tel|pc|petit|couche [dossier des captures] [tables, ex. 0-3 ; le marché : 7-11 ; la livraison : 11-15 ; les pièges : 15-19] [graine]
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const quoi = process.argv[2] || 'tel', vues = process.argv[3], [DE, A] = (process.argv[4] || '0-19').split('-').map(Number), R = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
if (!(A > DE)) { console.log('aucune table à jouer : la dernière est exclue (pour la table 3 seule : 3-4)'); process.exit(2); }
const T = { html: 'text/html', css: 'text/css', js: 'text/javascript', webp: 'image/webp', mp3: 'audio/mpeg', woff2: 'font/woff2', svg: 'image/svg+xml' };
const srv = http.createServer((q, r) => fs.readFile(path.join(R, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, d) => { r.setHeader('content-type', T[q.url.split('.').pop().replace(/\/$/, '')] || 'text/html'); if (e) { r.statusCode = 404; console.log('404', q.url); } r.end(d); })).listen(0);
const E = { tel: [390, 760, true], petit: [360, 560, true], pc: [1366, 650, false], couche: [800, 360, true] }[quoi];
const nav = await chromium.launch(), page = await nav.newPage({ viewport: { width: E[0], height: E[1] }, hasTouch: E[2], isMobile: E[2], deviceScaleFactor: 1 });
let erreurs = 0; page.on('pageerror', e => { erreurs++; console.log('ERREUR', e.message); }); page.on('console', m => m.type() === 'error' && console.log('console', m.text()));
page.setDefaultTimeout(9000);
const vue = async n => { if (vues) await page.screenshot({ path: `${vues}/${quoi}-${n}.png` }); };
const toucher = s => E[2] ? page.locator(s).first().tap() : page.locator(s).first().click();
// Attend une case à remplir, en touchant la bulle du chef chaque fois que le triangle « suite » apparaît
const caseVide = async (s, { timeout = 9000 } = {}) => { for (const fin = Date.now() + timeout; ;) { if (await page.locator('#suite').isVisible()) { await vue('bulle-' + nb); await debord('bulle' + nb++); await toucher(nb % 2 ? '#suite' : '#suite img'); } else if (await page.locator(s).first().isVisible()) return; if (Date.now() > fin) throw new Error('pas de ' + s); await page.waitForTimeout(80); } };
let nb = 0;
const glisser = async (a, b) => { const p = await page.locator(a).first().boundingBox(), q = await page.locator(b).first().boundingBox(); await page.mouse.move(p.x + p.width / 2, p.y + p.height / 2); await page.mouse.down(); await page.mouse.move(q.x + q.width / 2, q.y + q.height / 2, { steps: 8 }); await page.mouse.up(); };
// La case à remplir ne doit jamais être cachée par le bord de la feuille
const caseVisible = async n => { const ok = await page.evaluate(() => [...document.querySelectorAll('.trou')].every(t => { const r = t.getBoundingClientRect(), p = t.closest('.papier').getBoundingClientRect(); return r.top >= p.top && r.bottom <= p.bottom; })); if (!ok) { erreurs++; console.log('CASE CACHÉE', n); } };
const debord = async n => { const d = await page.evaluate(() => { const w = innerWidth, l = []; document.querySelectorAll('#poste *, .bulle *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > w + 1 || r.left < -1)) l.push(e.className); }); const p = document.querySelector('#poste'), f = p.querySelector('.deux .papier'); return { l: l.slice(0, 4), cache: p.scrollHeight - p.clientHeight, feuille: f ? f.scrollHeight - f.clientHeight : 0, poste: p.clientHeight }; }); if (d.l.length || d.cache > 2 || d.feuille > 2) console.log('  mise en page', n, JSON.stringify(d)); };
if (DE) await page.addInitScript(([s, r, g]) => { if (!localStorage.getItem('cantine-des-monstres-1')) localStorage.setItem('cantine-des-monstres-1', JSON.stringify({ service: s, rang: r, ...(g && { graine: g }) })); }, [...(DE < 3 ? [0, DE] : DE < 7 ? [1, DE - 3] : DE < 11 ? [2, DE - 7] : DE < 15 ? [3, DE - 11] : [4, DE - 15]), +process.argv[5] || 0]);
await page.goto(`http://localhost:${srv.address().port}/cantine-des-monstres/`); await page.waitForTimeout(1500); await vue('00-accueil'); await debord('accueil');
await toucher('#go');
const ecrire = async (v, clavier) => { for (const c of String(v).replace('.', ',')) clavier ? await page.keyboard.press(c) : await toucher(`.touches button:text-is("${c}")`); clavier ? await page.keyboard.press('Enter') : await toucher('.touches .ok'); };
const etiquettes = async (n, i) => { await caseVide('.trou'); if (i === 0 && n === 'phrase0') await page.waitForTimeout(300); await page.waitForTimeout(500);
  const bonnes = await page.evaluate(ph => { const P = __cantine.partie(), C = Commandes; return ph === 'methode' ? [C.methode(P.servi) === 'unite' ? 'le passage à l\'unité' : 'la linéarité'] : ph === 'phrase' ? [C.compte(P.cmd, P.cmd.table), C.quantite(P.servi.valeur, C.MATIERES[P.cmd.matiere])] : [C.premiere(P.cmd).grandeur, C.MATIERES[P.cmd.matiere].grandeur]; }, n.replace(/\d+/, ''));
  if (i === 0) { const f = await page.evaluate(b => [...document.querySelectorAll('.etiquette')].findIndex(e => !b.includes(e.textContent)), bonnes); await page.locator('.etiquette').nth(f).click(); await page.waitForTimeout(400); await vue(n + '-faux'); await debord(n); }
  for (const [k, b] of bonnes.entries()) { const s = `.etiquette:text-is("${b}")`; (i + k) % 2 ? await toucher(s) : await glisser(s, '.trou:not(.plein)'); await page.waitForTimeout(120); }
  await page.waitForTimeout(800); };
let k = 0; const C2 = v => Math.round(v * 40) / 100;
// Service 5 : une erreur de quotient à la première commande, un mauvais tampon à la deuxième
const pieger = async i => {
  await caseVide('.trou', { timeout: 14000 });
  const D = await page.evaluate(() => { const c = __cantine.partie().cmd, X = Commandes.pieges, bons = l => l.filter(e => e.ok).map(e => e.t), h = Commandes.alea(1); return { type: c.piege, prop: c.prop, q: c.s.map(X.quotient), v: X.naif(c), g: bons(X.etiquettesGrandeurs(c, h)), c: bons(X.etiquettesConclusion(c, h)).sort((a, b) => a.includes('égaux') ? -1 : 1), k: bons(X.etiquettesCalcul(c, h)), r: c.prop ? [X.type(c).x.ecrit(c.q), X.ecritY(c, X.naif(c))] : bons(X.etiquettesReponse(c, h)), o: X.etiquettesOrdre(c, h).sort((a, b) => a.g < b.g ? 1 : -1).map(e => e.t) }; });
  console.log('table', i, JSON.stringify(D));
  const mettre = async (n, l) => { await caseVide('.trou:not(.plein)', { timeout: 14000 }); await page.waitForTimeout(400); await vue(n + i); await debord(n + i); await caseVisible(n + i); for (const [j, b] of l.entries()) { const s = `.etiquette:not(.usee):text-is("${b}")`; (i + j) % 2 ? await toucher(s) : await glisser(s, '.trou:not(.plein)'); await page.waitForTimeout(420); } await page.waitForTimeout(700); };
  await mettre('01-grandeurs', D.g); if (i === 15) await mettre('02-ordre', D.o);
  await page.waitForSelector('.tampon'); await page.waitForTimeout(400); await vue('02-comptoir' + i); await debord('comptoir' + i);
  if (i === 15) { await toucher('.tampon'); await page.waitForTimeout(300); if (await page.locator('.marque').count()) { erreurs++; console.log('TAMPON TROP TÔT'); } }
  await toucher('.sit'); for (const [j, q] of D.q.entries()) { await page.waitForSelector('.touches'); await page.waitForTimeout(300); if (!j) { await vue('03-quotient' + i); await debord('quotient' + i); } await ecrire(i === 15 && j === 1 ? q + 7 : q, !E[2] || j % 2); await page.waitForTimeout(j < 2 ? 700 : 300); }
  await page.waitForTimeout(400); await vue('04-tampons' + i); await debord('tampons' + i);
  const tamponner = async oui => { const s = `.tampon[data-oui="${oui ? 1 : 0}"]`; i % 2 ? await toucher(s) : await glisser(s, '.a-servir'); };
  const rate = i === 15 || i === 16 || i === 17; if (rate) { await tamponner(!D.prop); await page.waitForTimeout(2400); await vue('05-effet' + i); await page.waitForSelector('.actions .btn', { timeout: 9000 }); await page.waitForTimeout(300); await vue('05-rate' + i); await debord('rate' + i); await toucher('.actions .btn');
    if (i === 15) { await page.waitForSelector('.touches'); await page.waitForTimeout(300); await ecrire(D.q[1], true); } await page.waitForTimeout(700); }
  await tamponner(D.prop); await mettre('06-conclusion', D.c);
  if (D.prop) { await mettre('06-calcul', i % 2 ? D.k : D.k.reverse()); await page.waitForSelector('.touches'); await page.waitForTimeout(300); await vue('06-resultat' + i); await debord('resultat' + i);
    if (i === 16) { await ecrire(D.v * 10, true); await page.waitForTimeout(400); await vue('06-resultat-faux' + i); await toucher('.actions .btn'); await page.waitForSelector('.touches'); await page.waitForTimeout(200); } await ecrire(D.v, true); await page.waitForTimeout(1500); await mettre('06-methode', [i % 2 ? 'le passage à l\'unité' : 'le coefficient de proportionnalité']); }
  await mettre('06-reponse', D.r); await page.waitForSelector('.gagne'); await page.waitForTimeout(900); await vue('07-bilan' + i); await debord('bilan' + i); await toucher('.actions .btn');
};
for (let i = DE; i < A; i++) {
  if (i > 14) { await pieger(i); continue; }
  await caseVide('.trou', { timeout: 9000 }); await page.waitForTimeout(150); if (i === 0 || i > 6) await vue('01-grandeurs' + i); await debord('grandeurs' + i); await etiquettes('grandeurs' + i, i);
  await page.waitForSelector('.plats'); await page.waitForTimeout(300); await vue(`02-cuisine${i}`); await debord('cuisine' + i);
  // Le plus court chemin, trouvé avec la logique du jeu
  const plan = await page.evaluate(() => { const { cmd } = __cantine.partie(), C = Commandes; return C.chaine(C.solution(cmd)).filter(p => !p.connu).map(p => [cmd.outils.findIndex(o => o.op === p.op.op && (o.libre || o.k === p.op.k)), C.compte(cmd, p.parents[0].n), p.parents[1] ? C.compte(cmd, p.parents[1].n) : null, p.n, p.valeur, cmd.outils.some(o => o.libre && o.op === p.op.op) ? p.op.k : 0]); });
  console.log('table', i, JSON.stringify(plan));
  const plat = n => `.plat:has(.ard:text-matches("^${n.replace(/\s/g, '\\\\s')}"))`, faux = i === 0 || i === 4 || i === 7 || i === 11 || i === 12;
  for (const [j, [o, a, b, n, v, nb]] of plan.entries()) {
    const O = `.outil >> nth=${o}`; for (const x of b === null ? [a] : [a, b]) { (k++ % 2) ? await glisser(plat(x), O) : (await toucher(plat(x)), await toucher(O)); await page.waitForTimeout(150); }
    if (nb) { await page.waitForSelector('.choix'); await page.waitForTimeout(300); if (j === 0) { await vue('03-choix' + i); await debord('choix' + i); } await toucher(`.nombres button >> nth=${nb - 2}`); }
    await page.waitForSelector('.touches'); await page.waitForTimeout(300); if (j === 0 && (i < 2 || i === 3 || i === 7 || i > 10)) { await vue(`03-ardoise${i}`); await debord('ardoise' + i); }
    await ecrire(faux && j === 0 ? (i === 0 ? v / 2 + 4 : i === 12 ? C2(v) : v * 2) : v, !E[2] || j % 2); await page.waitForTimeout(250);
  }
  if (i === 0) await vue('04-pret'); await page.waitForTimeout(100);
  const T1 = await page.evaluate(() => { const c = __cantine.partie().cmd; return Commandes.compte(c, c.table); }); i % 2 ? await glisser(plat(T1), '.scene') : await toucher('.btn.vert');
  if (i > 10) { await page.waitForTimeout(1900); await vue('05-roule' + i); }
  if (faux) { await page.waitForSelector('.btn:text-matches("^Corriger")', { timeout: 9000 }); await vue(`05-rate${i}`); await debord('rate' + i); await toucher('.btn:text-matches("^Corriger")'); await page.waitForTimeout(300);
    const [, , , , v] = plan[0]; await ecrire(v); await page.waitForTimeout(300); for (const p of plan.slice(1)) { await toucher(plat(T1)); await page.waitForSelector('.touches'); await page.waitForTimeout(250); await ecrire(p[4]); await page.waitForTimeout(300); } await toucher('.btn.vert'); }
  await caseVide('.trou', { timeout: 16000 }); await page.waitForTimeout(350); await vue('06-methode' + i); await debord('methode' + i); await caseVisible('methode' + i); await etiquettes('methode' + i, i);
  await caseVide('.e4 .trou'); await page.waitForTimeout(350); await vue('06-phrase' + i); await debord('phrase' + i); await caseVisible('phrase' + i); await etiquettes('phrase' + i, i);
  await page.waitForSelector('.gagne'); await page.waitForTimeout(900); await vue(`07-bilan${i}`); await debord('bilan' + i);
  if (i === 2) { await page.reload(); await page.waitForSelector('#go'); await page.waitForTimeout(300); console.log('reprise :', await page.textContent('#go')); await toucher('#go'); } else await toucher('.actions .btn');
}
if (A < 19) { console.log('fin de la partie demandée · erreurs JS :', erreurs); await nav.close(); process.exit(erreurs ? 1 : 0); }
await page.waitForSelector('#go'); await page.waitForTimeout(1600); await vue('08-fin'); console.log(await page.textContent('#poste h2'), '· erreurs JS :', erreurs);
await nav.close(); srv.close(); process.exit(erreurs ? 1 : 0);
