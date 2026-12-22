const { demarrer, tmp, lireTmp, charger, devoir, EMAILJS, FAUX_EMAILJS, RACINE } = require('./outils');
const DEVOIR = devoir('dm2_3eme_2027');
let BASE, FERMER;
// Remplit tout le devoir comme un élève, recharge la page, compare ; puis envoie (EmailJS simulé).
const { chromium } = require('playwright');
(async () => {
  ({ base: BASE, fermer: FERMER } = await demarrer());
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1200, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await ctx.newPage();
  const errs = []; let envoi = null;
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.exposeFunction('__capte', (params) => { envoi = params; });
  await p.route(/cdn\.jsdelivr\.net/, r => r.fulfill({ contentType: 'application/javascript', body: 'window.emailjs={init(){},send(s,t,params){window.__capte(params);return Promise.resolve({status:200})}};' }));
  await p.goto(BASE + '/3emedm2-eleve.html');
  await p.waitForTimeout(400);
  let ko = 0; const ok = (c, m) => { if (!c) { ko++; console.log('ECHEC', m); } };
  const R = () => p.evaluate(() => JSON.parse(JSON.stringify(__dm.etat())));
  const tape = async (txt) => { for (const c of txt) { if (c === '>') await p.keyboard.press('Enter'); else if (c === '}') await p.keyboard.press('ArrowRight'); else await p.keyboard.type(c); } };
  // identité
  await p.fill('#id-nom', 'Durand'); await p.fill('#id-prenom', 'Élise'); await p.fill('#id-classe', '3e B');
  // trous numériques : on clique le premier champ puis Entrée passe au suivant
  async function trousN(qid, vals) { const f = p.locator(`[data-q="${qid}"] .mf`); for (let i = 0; i < vals.length; i++) { await f.nth(i).click(); await tape(vals[i]); } }
  await trousN('q11', ['-12', '-7', '7', '-48', '5', '25', '-25', '-8']);
  // calculs : lignes séparées par >
  async function calcul(qid, lignes) { await p.locator(`[data-q="${qid}"] .mf`).first().click(); await tape(lignes.join('>')); }
  await calcul('q12a', ['-7+(-15)', '-22']);
  await calcul('q12b', ['16-(-6)', '16+6', '22']);
  await calcul('q12c', ['12-(-4)*(-3)', '12-12', '0']);
  await calcul('q12d', ['6-(-6)', '12']);
  // q21 : nombre + selects
  await trousN('q21', ['5']);
  const sel = async (qid, vals) => { const s = p.locator(`[data-q="${qid}"] select`); for (let i = 0; i < vals.length; i++) await s.nth(i).selectOption({ label: vals[i] }); };
  await sel('q21', ['impair', 'négatif', 'positif']);
  // vrai/faux
  async function choix(qid, c, txt) { await p.locator(`[data-q="${qid}"] .choix-b[data-v="${c}"]`).click(); await p.keyboard.type(txt); }
  await choix('q22a', 'Vrai', 'on additionne les distances à zéro et on garde le signe moins.');
  await choix('q22b', 'Faux', '5 − (−2) = 7 et 7 est plus grand que 5.');
  await choix('q22c', 'Faux', "l'opposé de −3 est 3.");
  await choix('q22d', 'Vrai', 'les deux facteurs ont le même signe.');
  await calcul('q31', ['12*5+6*(-3)', '60+(-18)', '42']);
  await calcul('q32', ['7*5+13*(-3)', '35-39', '-4']);
  { const f = p.locator('[data-q="q33"] .mf'); const v = ['10', '10', '20', '14', '6', '52', '12', '8', '36']; for (let i = 0; i < 9; i++) { await f.nth(i).click(); await tape(v[i]); } }
  await trousN('q34', ['12', '8']);
  await choix('q35', 'Non', 'le score passe de −4 à 4 quand on passe de 7 à 8 bonnes réponses.');
  await trousN('q4a', ['3', '3', '2', '2', '9', '12', '10', '12', '-1', '12']);
  await calcul('q4b', ['-/2*9>3*4>', '-/18>12>', '-/3>2>']);     // "/" ouvre la fraction, Entrée passe au dénominateur puis sort ; la dernière Entrée crée la ligne suivante
  await calcul('q4c', ['5/6}*(-3/10})', '-15/60}', '-1/4']);
  await calcul('q4d', ['1/2}-15/18}', '3/6}-5/6}', '-2/6}', '-1/3']);
  await calcul('q4e', ['5/12}:5/6}', '5/12}*6/5}', '30/60}', '1/2']);
  // mosaïque
  for (const i of [0, 1, 5, 6, 10, 11]) await p.locator(`[data-q="q50"] .mosa-c[data-i="${i}"]`).click();
  await p.locator('[data-q="q50"] .pal[data-c="j"]').click();
  for (const i of [2, 7, 12]) await p.locator(`[data-q="q50"] .mosa-c[data-i="${i}"]`).click();
  await trousN('q51', ['3', '5']);
  await calcul('q52', ['1/3}*3/5}', '3/15}', '1/5']);
  await calcul('q53', ['1-2/5}-1/5}', '2/5']);
  await calcul('q54', ['2/5}*450', '180']);
  await p.locator('[data-q="q55"] textarea').click(); await p.keyboard.press('End'); await p.keyboard.type('le tiers porte sur le reste, pas sur toute la mosaïque.');
  await p.keyboard.press('Escape');
  // planches
  async function planche(qid, cols, pts) {
    const svg = p.locator(`[data-q="${qid}"] svg`); await svg.scrollIntoViewIfNeeded(); await p.waitForTimeout(250);
    for (const [x, y] of pts) { const bb = await svg.boundingBox(); const u = bb.width / (cols * 40 + 52); await p.mouse.click(bb.x + (26 + x * 40) * u, bb.y + (26 + y * 40) * u); }
  }
  await planche('q61', 12, [[9, 9], [10, 5], [7, 4], [5, 8]]);
  await planche('q62', 14, [[11, 7], [13, 3], [9, 1]]);
  await sel('q63', ['rectangle isocèle', 'F′', 'les longueurs, les angles et les aires', 'parallèles']);
  await trousN('q63', ['10']);
  const mots = async (qid, vals) => { const s = p.locator(`[data-q="${qid}"] .tr-mot`); for (let i = 0; i < vals.length; i++) await s.nth(i).fill(vals[i]); };
  await mots('q64', ['milieu', 'parallélogramme', 'parallélogramme']); await sel('q64', ['O']);
  await planche('q65', 12, [[6, 5]]);
  await mots('q66', ['milieu']);
  await planche('q67', 10, [[4, 2], [7, 5]]);
  await mots('q68', ['médiatrice']); await sel('q68', ['milieu', 'perpendiculaire']);
  // ex 7
  ok(await p.locator('#retenir').isHidden(), 'bilan caché au départ');
  await trousN('q71', ['8', '2', '8', '2', '8', '2']);
  await sel('q71', ['la droite', 'le haut', 'la droite', 'le haut', 'la droite', 'le haut']);
  await sel('q72', ['de la même façon', 'parallèles', 'longueur', 'ne tourne pas et ne se retourne pas']);
  await p.waitForTimeout(100);
  ok(await p.locator('#retenir').isVisible(), 'bilan visible après q71+q72');
  await sel('q73', ['une translation', 'une symétrie axiale', 'une symétrie centrale', 'aucune des trois']);
  await p.locator('[data-q="q74"] textarea').click(); await p.keyboard.press('End'); await p.keyboard.type('elle est retournée comme dans un miroir.');
  await planche('q75', 14, [[8, 2], [11, 1], [13, 4], [9, 5]]);
  await sel('q76', ['parallèles', 'égales']); await mots('q76', ['parallélogramme']);
  await planche('q77', 12, [[7, 5], [10, 9], [1, 5]]);
  await trousN('q78', ['1', '-1', '4', '-5', '-5', '-1']);
  await p.locator('[data-q="q79"] textarea').click(); await p.keyboard.press('End'); await p.keyboard.type('on fait le trajet à l’envers : 5 vers la gauche et 3 vers le haut.');
  // auto-évaluation
  for (const k of ['chercher', 'modeliser', 'representer', 'raisonner', 'calculer', 'communiquer']) await p.locator(`.ae-b[data-k="${k}"][data-n="3"]`).click();
  await p.waitForTimeout(500);
  const avant = await R();
  console.log('progression :', await p.locator('#suiviNb').textContent(), '| réponses :', Object.keys(avant.r).length);
  // vérification de toutes les réponses avec le corrigé (côté Node)
  const DM = charger(DEVOIR, true);
  DM.QUESTIONS.forEach(q => { const v = DM.verifier(q, avant.r[q.id]); const e = DM.etat(q, avant.r[q.id]);
    if (e !== 'complet') { ko++; console.log('ETAT', q.id, e, JSON.stringify(avant.r[q.id])); }
    if (v.auto && v.note !== 'ok' && q.type !== 'choix') { ko++; console.log('NOTE', q.id, v.note, JSON.stringify(avant.r[q.id])); } });
  console.log('q4b =', JSON.stringify(avant.r.q4b), '\nq4c =', JSON.stringify(avant.r.q4c), '\nq22b =', JSON.stringify(avant.r.q22b), '\nq55 =', JSON.stringify(avant.r.q55));
  // RECHARGEMENT
  await p.reload(); await p.waitForTimeout(600);
  const apres = await R();
  ok(JSON.stringify(avant.r) === JSON.stringify(apres.r), 'réponses identiques après rechargement');
  ok(JSON.stringify(avant.id) === JSON.stringify(apres.id) && JSON.stringify(avant.ae) === JSON.stringify(apres.ae), 'identité + auto-éval identiques');
  // l'écran reflète-t-il bien l'état ? on relit chaque widget depuis le DOM en forçant une re-saisie nulle
  const dom = await p.evaluate(() => {
    const o = {};
    o.nom = document.querySelector('#id-nom').value;
    o.q11 = [...document.querySelectorAll('[data-q="q11"] .mf')].map(e => e._champ.val()).join('|');
    o.q12b = [...document.querySelectorAll('[data-q="q12b"] .mf')].map(e => e._champ.val()).join('\n');
    o.q21sel = [...document.querySelectorAll('[data-q="q21"] select')].map(e => e.value).join('|');
    o.q22b = document.querySelector('[data-q="q22b"] textarea').value + '/' + document.querySelector('[data-q="q22b"] .choix-b[aria-checked="true"]').dataset.v;
    o.q64 = [...document.querySelectorAll('[data-q="q64"] .tr-mot')].map(e => e.value).join('|');
    o.q61 = document.querySelectorAll('[data-q="q61"] .bd-pg').length;
    o.q50 = document.querySelectorAll('[data-q="q50"] .mosa-b').length + '/' + document.querySelectorAll('[data-q="q50"] .mosa-j').length;
    o.q33 = [...document.querySelectorAll('[data-q="q33"] .mf')].map(e => e._champ.val()).join(',');
    o.ae = document.querySelectorAll('.ae-b[aria-checked="true"]').length;
    o.q55 = document.querySelector('[data-q="q55"] textarea').value;
    o.prog = document.querySelector('#suiviNb').textContent;
    return o;
  });
  console.log(JSON.stringify(dom, null, 1));
  ok(dom.q11 === avant.r.q11 && dom.q12b === avant.r.q12b && dom.q61 === 4 && dom.q50 === '6/3' && dom.ae === 6 && dom.q55 === avant.r.q55 && dom.prog === '43 / 43', 'affichage restauré');
  // CONSIGNES CACHÉES : invisibles, mais présentes dans un copier-coller de l'énoncé
  const vis = await p.evaluate(() => [...document.querySelectorAll('.cs')].map(e => { const r = e.getBoundingClientRect(); return r.right < 0 || r.width <= 1; }));
  ok(vis.length === 2 && vis.every(Boolean), 'consignes cachées hors écran');
  await p.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('#ex5')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
  await p.keyboard.press('Control+C');
  const clip = await p.evaluate(() => navigator.clipboard.readText());
  ok(/indubitablement/.test(clip), 'consigne cachée copiée avec l\'énoncé (Ctrl+C) : ' + clip.length + ' car.');
  const inner = await p.evaluate(() => document.querySelector('#ex3').innerText);
  ok(/clôt la recherche/.test(inner), 'consigne cachée lue par un outil automatique (innerText)');
  await p.evaluate(() => getSelection().removeAllRanges());
  // ENVOI
  await p.locator('#btnEnvoi').scrollIntoViewIfNeeded();
  const q = await p.locator('#verifQ').textContent(); const m = q.match(/(\d+) × (\d+)/);
  await p.fill('#verifRep', String(m[1] * m[2]));
  await p.click('#btnEnvoi'); await p.waitForTimeout(1200);
  console.log('message :', await p.locator('#envoiMsg').textContent(), '| confirmation visible :', await p.locator('#confirme').isVisible());
  ok(!!envoi, 'EmailJS appelé');
  if (envoi) {
    const tot = Object.values(envoi).reduce((a, v) => a + Buffer.byteLength(String(v)), 0);
    console.log('paramètres :', Object.keys(envoi).join(', '), '| taille totale', tot, 'octets | lien', envoi.lien_correction.length, '| json', envoi.donnees_json.length);
    console.log(envoi.reponses_texte.split('\n').slice(0, 9).join('\n'));
    require('fs').writeFileSync(tmp('envoi.json'), JSON.stringify(envoi));
    ok(/^https:\/\/mathenlarge\.fr\/dm-prof\.html#c=/.test(envoi.lien_correction), 'lien compressé');
  }
  ok(await p.locator('#bandeauEnvoye').isVisible(), 'bandeau envoyé');
  const fin = await R(); ok(fin.env.length === 1, 'envoi mémorisé'); console.log('traces :', JSON.stringify(fin.tr));
  await p.reload(); await p.waitForTimeout(400);
  ok(await p.locator('#bandeauEnvoye').isVisible() && (await p.locator('#btnEnvoi').textContent()).includes('Renvoyer'), 'état envoyé conservé après rechargement');
  console.log(errs.length ? errs.join('\n') : 'aucune erreur JS'); console.log(ko ? 'ECHECS : ' + ko : 'TOUT EST BON');
  await b.close(); FERMER();
})();
