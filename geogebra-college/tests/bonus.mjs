/* Le bonus de 4e et de 3e, de bout en bout, avec une fausse base : code de l'élève, reprise, envoi, puis espace professeur.
   Usage : node geogebra-college/tests/bonus.mjs [adresse du site] [dossier captures] */
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const require = createRequire(import.meta.url), { chromium } = require('playwright');
const [SITE = 'http://localhost:8123', CAP] = process.argv.slice(2);
let rates = 0; const dit = (ok, t) => { if (!ok) rates++; console.log(ok ? 'ok   ' : 'RATÉ ', t); };
/* L'espace de correction demande un mot de passe : même contournement que scripts/tests-dm/outils.js */
const ICI = path.dirname(new URL(import.meta.url).pathname), SRC = fs.readFileSync(path.join(ICI, '../../dm-prof-acces.js'), 'utf8'), SEL = '00112233445566778899aabbccddeeff', CLEF = require('../../scripts/mot_de_passe_prof').empreinte('essai', SEL, Number(/var TOURS = (\d+);/.exec(SRC)[1]));
const ACCES = `localStorage.setItem('mel_prof_acces','${CLEF.cle}');\n` + SRC.replace(/var SEL = '[^']*';/, `var SEL = '${SEL}';`).replace(/var EMPREINTE = '[^']*';/, `var EMPREINTE = '${CLEF.empreinte}';`);
const nav = await chromium.launch(), photo = (p, n) => CAP && p.screenshot({ path: `${CAP}/bonus-${n}.png`, fullPage: true });
const erreurs = p => p.on('pageerror', e => dit(false, 'erreur JS ' + e.stack.split('\n').slice(0, 3).join(' ')));
const BASE = { 'RENARD-1234-AB': {}, 'LOUTRE-5678-CD': {} }; let panne = false; const ecrits = [];
async function base(ctx) {
  await ctx.route(/firestore\.googleapis\.com/, async r => {
    const q = r.request(), u = q.url(), o = (s, j) => r.fulfill({ status: s, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(j) });
    if (panne) return r.abort();
    if (/:commit/.test(u)) {
      const w = JSON.parse(q.postData()).writes[0], code = w.update.name.split('/').pop(), id = w.update.fields.dmQui.stringValue, f = w.update.fields.dm.mapValue.fields[id]; ecrits.push(q.postData());
      if (!/^dm[0-9a-z_]{3,30}$/.test(id) || Object.keys(w.update.fields).sort().join() !== 'dm,dmQui') return o(403, { error: { message: 'règles' } });
      const n = +f.mapValue.fields.n.integerValue, a = BASE[code][id]; if (a && n <= +a.mapValue.fields.n.integerValue) return o(403, { error: { message: 'n' } });
      BASE[code][id] = f; return o(200, {});
    }
    const code = u.match(/eleves\/([\w-]+)/)[1]; if (!BASE[code]) return o(404, { error: { message: 'absent' } });
    return o(200, { fields: Object.keys(BASE[code]).length ? { dm: { mapValue: { fields: BASE[code] } } } : {} });
  });
}
const lu = (code, id) => JSON.parse(BASE[code][id].mapValue.fields.j.stringValue);
const pret = p => p.waitForFunction('window.__geo6&&__geo6.pret', null, { timeout: 60000 });
const entrer = async (p, code) => { await p.click('#bonusB'); await p.fill('#bonusC', code); await p.click('#bonusD .bleu'); };

async function eleve() {
  const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); await base(ctx);
  const p = await ctx.newPage(); erreurs(p); p.setDefaultTimeout(9000);
  await p.goto(SITE + '/4eme_ch22_exerciseur3.html'); await pret(p);
  /* déjà deux missions réussies sans code */
  await p.evaluate(() => localStorage.setItem('mathenlarge_geogebra4', '{"1":[0,1]}'));
  await p.click('#bonusB'); dit(!/prénom/i.test(await p.locator('#bonusD').innerText()) && await p.locator('#bonusD input').count() === 1, 'un seul champ : le code'); await photo(p, 'eleve-code'); { const x = await p.locator('#bonusD').innerText(); dit(/Une activité réussie, c'est un bleu/.test(x) && !/17/.test(x), 'consigne : un bleu par activité'); }
  await p.fill('#bonusC', 'toto'); await p.click('#bonusD .bleu'); dit(/bonne forme/.test(await p.locator('#bonusD').innerText()), 'code mal écrit : expliqué');
  await p.fill('#bonusC', 'TIGRE-1111-AA'); await p.click('#bonusD .bleu'); await p.getByText('n\'existe pas').waitFor(); dit(true, 'code inconnu : expliqué');
  await p.fill('#bonusC', 'renard 1234 ab'); await p.click('#bonusD .bleu'); await p.getByText('C\'était toi').waitFor(); await photo(p, 'eleve-moi');
  await p.click('[data-b=moi]'); dit(await p.locator('[data-b=envoyer]').count() === 0, 'pas d\'envoi tant que l\'activité n\'est pas réussie');
  await p.waitForTimeout(700); dit(lu('RENARD-1234-AB', 'dmgeo_4eme').p[1].join() === '0,1', 'les missions déjà faites sont rangées sous le code'); dit(await p.evaluate(() => !localStorage.getItem('mathenlarge_geogebra4')), 'et retirées de l\'appareil');
  await p.click('[data-b=fermer]'); dit(/Bonus 2\/6/.test(await p.locator('#bonusB').innerText()), 'le bouton compte les missions');
  /* toutes les autres, réussies ailleurs */
  await p.evaluate(() => BONUS.ecrire({ 1: [0, 1, 2, 3, 4, 5], 2: [0, 1, 2], 3: [0, 1, 2, 3] })); await p.waitForTimeout(700);
  await p.goto(SITE + '/4eme_ch22_exerciseur5.html'); await pret(p); dit(await p.evaluate(() => document.querySelectorAll('#etapes .faite, #etapes button.fait').length || BONUS.lire()[3].length) === 4, 'page suivante : le code reste ouvert, la progression suit');
  /* dernière mission vraiment jouée */
  await p.evaluate(async () => { __geo6.charger(4); __geo6.sauter(); ['E_1=Rotate(A,-90°,C)', 'F_1=Rotate(C,90°,A)', 'Polygon(A,C,E_1,F_1)'].forEach(x => __geo6.api.evalCommand(x)); await __geo6.verifier(); }); dit(await p.evaluate(() => __geo6.reussi), 'dernière mission réussie ' + await p.locator('#dit').innerText());
  await p.click('#suite'); await p.locator('#bilan').waitFor(); await photo(p, 'eleve-bilan'); await p.click('#bilan [data-bonus]');
  panne = true; await p.click('#bonusD [data-k="3"]'); await p.getByText('pas encore parti').waitFor(); dit(true, 'coupure Internet : l\'élève est prévenu'); panne = false;
  await p.click('#bonusD [data-k="3"]'); await p.getByText('Activité envoyée le').waitFor(); await photo(p, 'eleve-envoye'); const o = lu('RENARD-1234-AB', 'dmgeo_4eme'); dit(Object.keys(o.c).join() === '3' && !isNaN(Date.parse(o.c[3].t)), 'une seule activité envoyée, datée, les autres pas finies ou pas envoyées');
  await p.click('#bonusD [data-k="1"]'); await p.waitForFunction(() => document.querySelectorAll('#bonusD li .b-oui, #bonusD li b.b-oui').length === 2); dit(Object.keys(lu('RENARD-1234-AB', 'dmgeo_4eme').c).join() === '1,3', 'deuxième activité envoyée à part'); await photo(p, 'eleve-deux');
  dit(!ecrits.some(e => /nom|prenom/i.test(e)), 'aucun nom dans ce qui part');
  await p.click('[data-b=quitter]'); await p.waitForTimeout(400); dit(/mon code/.test(await p.locator('#bonusB').innerText()) && await p.evaluate(() => !COMPTE.code() && !Object.keys(localStorage).some(k => /RENARD/.test(k + localStorage[k]))), 'code fermé : plus rien sur l\'appareil');
  await p.reload(); await pret(p); await entrer(p, 'RENARD-1234-AB'); await p.getByText('Activité envoyée le').waitFor(); dit(await p.evaluate(() => BONUS.lire()[2].length) === 3, 'rouvert avec le code : tout est retrouvé');
  await ctx.close();
  /* 3e, sur ordinateur, autre élève */
  const c2 = await nav.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: 'block' }); await base(c2); const q = await c2.newPage(); erreurs(q);
  await q.goto(SITE + '/3eme_ch19_exerciseur3.html'); await pret(q); await entrer(q, 'LOUTRE-5678-CD'); await q.getByText('Encore 6 missions').waitFor(); await photo(q, 'eleve-3e');
  await q.evaluate(() => BONUS.ecrire({ 1: [0, 1, 2], 2: [99, 'x', 0], 3: [] })); await q.waitForTimeout(700); dit(lu('LOUTRE-5678-CD', 'dmgeo_3eme').p[2].join() === '0', 'numéros impossibles écartés'); await c2.close();
}

async function prof() {
  const t = new Date().toISOString(), plein = { j: JSON.stringify({ p: { 1: [0, 1, 2, 3, 4, 5], 2: [0, 1, 2, 3, 4, 5], 3: [0] }, c: { 1: { t }, 2: { t } } }), n: 9 }, demi = { j: JSON.stringify({ p: { 1: [0, 1], 2: [], 3: [] }, c: { 1: { t } } }), n: 2 }, faux = { j: '{"p":"<img src=x onerror=alert(1)>","c":{"t":"<b>"}}', n: 1 };
  const E = [['RENARD-1234-AB', 'Essai', 'Alix', { dmgeo_4eme: plein }], ['LOUTRE-5678-CD', 'Modele', 'Sacha', { dmgeo_4eme: demi }], ['TIGRE-1111-AA', 'Test', 'Lou', { dmgeo_4eme: faux }]].map(([code, n, p, dm]) => ({ code, n, p, nom: n, prenom: p, dm, dmRetour: {} }));
  const FB = `window.MCVFB=(()=>{const L=JSON.parse(localStorage.getItem('fb')||${JSON.stringify(JSON.stringify(E))}),S=[];const B={EMULATEUR:false,horodatage:()=>0,effacerChamp:()=>null,nomsEnLigne:async()=>({eleves:[],classes:[],codes:[]}),
    surEtatProf:async r=>{setTimeout(()=>r({uid:'p',email:'x'},true),20);return()=>{}},ecouterClasses:r=>{setTimeout(()=>r([{id:'c1',nom:'4e B'}]),20);return()=>{}},
    ecouterEleves:(c,r)=>{const f=()=>r(L.map(e=>({...e,classe:'c1'})));S.push(f);setTimeout(f,20);return()=>{}},ecouterDevoirs:r=>{const f=()=>r(L.map(e=>({...e,classe:'4e B'})));S.push(f);setTimeout(f,20);return()=>{}},ecouterCorrections:r=>{setTimeout(()=>r({}),20);return()=>{}},
    majEleve:async(c,m)=>{const e=L.find(x=>x.code===c);for(const k in m){const[a,b]=k.split('.');if(m[k]===null)delete e[a][b];else e[a][b]=m[k]}localStorage.setItem('fb',JSON.stringify(L));setTimeout(()=>S.forEach(f=>f()),30)}};
    return new Proxy(B,{get:(o,k)=>k in o?o[k]:/^ecouter/.test(k)?(...a)=>{const r=a.find(x=>typeof x==='function');setTimeout(()=>r&&r([]),20);return()=>{}}:async()=>[]})})();`;
  const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'block' });
  await ctx.route(/\/mission-cv-firebase\.js/, r => r.fulfill({ contentType: 'application/javascript', body: FB })); await ctx.route(/\/dm-prof-acces\.js/, r => r.fulfill({ contentType: 'application/javascript', body: ACCES }));
  const p = await ctx.newPage(); erreurs(p); p.setDefaultTimeout(9000);
  await p.goto(SITE + '/dm-prof.html?dm=dmgeo_4eme'); const c = p.locator('#carteBonus'); await c.waitFor().catch(async e => { await photo(p, 'prof-dm'); throw e; }); await photo(p, 'prof-dm');
  const x = await c.innerText(); dit(/Essai/.test(x) && !/Modele|Test/.test(x), 'page Devoirs maison : seules les activités réussies et envoyées apparaissent'); dit(/rien à corriger, c'est un bleu par activité/.test(x) && await c.locator('li').count() === 2, 'rien à corriger, un bleu par activité');
  await p.goto(SITE + '/espace-prof.html'); await p.getByText('bonus GeoGebra à noter').waitFor(); await photo(p, 'prof-espace'); const y = await p.locator('#vue').innerText(); dit(/2 bonus GeoGebra à noter/.test(y) && /Bonus reçu/.test(y) && /En cours 2\/6/.test(y), 'espace professeur : à noter, reçu, en cours');
  dit(!/onerror/.test(await p.locator('#vue').innerHTML()), 'texte trafiqué : rien ne passe'); dit((await p.locator('.onglet').allInnerTexts()).every(o => !/GeoGebra|Bonus/i.test(o)), 'pas d\'onglet en plus');
  /* la même carte quand l'espace de correction s'ouvre normalement (devoir d'essai, avec son corrigé) */
  const D = 'scripts/tests-dm/devoir-essai/', ESSAI = { id: 'dm_essai', nom: 'DM d\'essai', niveau: '3e', theme: 'Essai', page: D + 'essai-eleve.html', contenu: D + 'essai-contenu.js', corrige: D + 'essai-corrige.js' }, liste = fs.readFileSync(path.join(ICI, '../../dm-liste.js'), 'utf8');
  await ctx.route(/\/dm-liste\.js/, r => r.fulfill({ contentType: 'application/javascript', body: liste + `\nwindow.MEL_DEVOIRS = ${JSON.stringify([ESSAI])};` }));
  const cadre = p.frameLocator('#cadres iframe.vu').locator('#carteBonus'); // la page s'ouvre dans l'espace professeur
  /* on la trouve dans le menu des devoirs, même quand on corrigeait autre chose */
  const fr = p.frameLocator('#cadres iframe.vu'), menu = fr.locator('#choixDM'), noms = () => menu.locator('option').allInnerTexts();
  await p.goto(SITE + '/dm-prof.html?dm=dm_essai'); await fr.locator('[data-a="demo"]').waitFor(); await fr.locator('#choixDM option', { hasText: '(2 à noter)' }).waitFor({ state: 'attached' });
  const M = await noms(); dit(M.length === 3 && M[1] === 'Bonus GeoGebra · 4e (2 à noter)' && M[2] === 'Bonus GeoGebra · 3e', 'menu des devoirs : ' + M.join(' | '));
  dit(await cadre.count() === 0, 'la page d\'un devoir ne mélange plus les bonus');
  await menu.selectOption('dmgeo_3eme'); await fr.getByText('Aucun bonus reçu pour l\'instant').waitFor(); await photo(p, 'prof-vide'); dit(await fr.locator('.bonus-act a').count() === 3 && await fr.locator('.onglet').first().isHidden(), '3e : rien reçu, c\'est dit, et les trois activités sont là');
  for (const h of await fr.locator('.bonus-act a').evaluateAll(L => L.map(a => a.href))) dit((await p.request.get(h)).ok(), 'lien : ' + h.split('/').pop());
  await menu.selectOption('dmgeo_4eme'); await cadre.waitFor(); await photo(p, 'prof-menu');
  await p.setViewportSize({ width: 390, height: 844 }); await photo(p, 'prof-tel'); dit(await fr.locator('body').evaluate(b => b.scrollWidth <= innerWidth), 'téléphone : rien ne dépasse'); await p.setViewportSize({ width: 1366, height: 900 });
  await menu.selectOption('dm_essai'); await fr.locator('[data-a="demo"]').waitFor(); await menu.selectOption('dmgeo_4eme');
  await cadre.getByText('C\'est noté').first().click().catch(async e => { await photo(p, 'prof-note'); throw e; }); await cadre.getByText('Déjà notés (1)').waitFor(); dit(await cadre.locator('[data-bonus-note="1"]').count() === 1, 'chaque activité se note à part'); await photo(p, 'prof-note'); await cadre.getByText('C\'est noté').click(); await cadre.getByText('Déjà notés (2)').waitFor(); dit(true, 'noté');
  await p.goto(SITE + '/espace-prof.html'); await p.locator('.onglet', { hasText: 'Élèves' }).click(); await p.locator('#vue .pst', { hasText: 'Noté' }).first().waitFor().catch(async e => { await photo(p, 'prof-fin'); throw e; }); dit(!/à noter/.test(await p.locator('#vue').innerText()), 'plus rien à noter');
  await p.locator('.onglet', { hasText: 'Devoirs maison' }).click(); await menu.selectOption('dmgeo_4eme'); await cadre.locator('summary').click(); await cadre.getByText('Annuler').first().click(); await cadre.getByText('C\'est noté').waitFor(); dit(true, 'annulé');
  await ctx.close();
}
await Promise.all([eleve(), prof()].map(x => x.catch(e => dit(false, e.stack.split('\n').slice(0, 6).join(' ')))));
await nav.close(); console.log(rates ? rates + ' raté(s)' : 'Tout est bon'); process.exit(rates ? 1 : 0);
