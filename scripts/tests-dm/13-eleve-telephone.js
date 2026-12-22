const { demarrer, tmp, lireTmp, charger, devoir, EMAILJS, FAUX_EMAILJS, RACINE } = require('./outils');
const DEVOIR = devoir('dm2_3eme_2027');
let BASE, FERMER;
const { chromium, devices } = require('playwright');
(async () => {
  ({ base: BASE, fermer: FERMER } = await demarrer());
  const b = await chromium.launch(); let ko = 0; const ok = (c, m) => { console.log((c ? 'ok    ' : 'ECHEC ') + m); if (!c) ko++; };
  for (const nom of ['iPhone SE', 'Pixel 7']) {
    console.log('════ ' + nom + ' (' + devices[nom].viewport.width + '×' + devices[nom].viewport.height + ')');
    const ctx = await b.newContext({ ...devices[nom] }); const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
    await p.route(/cdn\.jsdelivr\.net/, r => r.fulfill({ contentType: 'application/javascript', body: 'window.emailjs={init(){},send(){return Promise.resolve()}};' }));
    await p.goto(BASE + '/3emedm2-eleve.html'); await p.waitForTimeout(600);
    const tag = nom.replace(/\s/g, '');
    await p.screenshot({ path: tmp(`tel_${tag}_0.png`) });
    // 1. champs de texte : police < 16 px = zoom automatique sur iPhone
    const petits = await p.evaluate(() => [...document.querySelectorAll('input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]),textarea,select')].filter(e => e.offsetParent && parseFloat(getComputedStyle(e).fontSize) < 16).map(e => (e.id || e.className || e.tagName) + ' ' + getComputedStyle(e).fontSize));
    ok(!petits.length, 'aucun champ de saisie sous 16 px (sinon l\'iPhone zoome tout seul) ' + petits.slice(0, 6).join(' | '));
    // 2. cibles tactiles trop petites
    const cibles = await p.evaluate(() => { const vus = {}; [...document.querySelectorAll('button,summary,select,a[href],.mf,.choix-b,.pt-puce,.ae-b,.puce')].forEach(e => { if (!e.offsetParent) return; if (e.closest('.q-bonus,.cs,#clavier')) return; const r = e.getBoundingClientRect(); if (r.width < 1) return; if (r.height < 36 || r.width < 36) { const k = (e.className && String(e.className).split(' ')[0]) || e.id || e.tagName; vus[k] = Math.round(r.width) + '×' + Math.round(r.height); } }); return vus; });
    console.log('      cibles de moins de 36 px :', JSON.stringify(cibles));
    // 3. calcul mental : clavier ouvert, le champ reste visible
    const mf = p.locator('[data-q="q11"] .mf').first(); await mf.scrollIntoViewIfNeeded(); await mf.tap(); await p.waitForTimeout(450);
    const vis = async (loc) => { const r = await loc.boundingBox(); const c = await p.locator('#clavier').boundingBox(); const h = await p.evaluate(() => innerHeight); return r && r.y > 50 && r.y + r.height <= (c ? c.y : h) + 1; };
    ok(await vis(mf), 'calcul mental : la case touchée reste visible au-dessus du clavier');
    const touche = async (t) => { await p.locator('#clavier .cl-k', { hasText: new RegExp('^' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }).first().tap(); };
    await touche('−'); await touche('1'); await touche('2'); await p.waitForTimeout(100);
    ok(await p.evaluate(() => __dm.etat().r.q11.split('|')[0]) === '−12', 'saisie au clavier du site (tactile) : −12');
    await p.screenshot({ path: tmp(`tel_${tag}_1.png`) });
    const clav = await p.evaluate(() => { const k = [...document.querySelectorAll('#clavier .cl-k')].map(e => e.getBoundingClientRect()); return { n: k.length, minL: Math.round(Math.min(...k.map(r => r.width))), minH: Math.round(Math.min(...k.map(r => r.height))), h: Math.round(document.querySelector('#clavier').getBoundingClientRect().height), ecran: innerHeight }; });
    console.log('      clavier :', JSON.stringify(clav));
    ok(clav.minL >= 30 && clav.minH >= 40 && clav.h < clav.ecran * 0.5, 'touches du clavier assez grandes, clavier sous la moitié de l\'écran');
    // 4. calcul en fractions + conseil
    const l1 = p.locator('[data-q="q4b"] .mf').first(); await l1.scrollIntoViewIfNeeded(); await l1.tap(); await p.waitForTimeout(450);
    ok(await vis(l1), 'calcul B : la ligne touchée reste visible au-dessus du clavier');
    await touche('−'); await p.locator('#clavier [data-k="frac"]').tap(); await touche('1'); await touche('8'); await p.locator('#clavier [data-k="suiv"]').tap(); await touche('1'); await touche('2'); await p.waitForTimeout(100);
    await p.screenshot({ path: tmp(`tel_${tag}_2.png`) });
    ok(/−\{18\/12\}/.test(await p.evaluate(() => __dm.etat().r.q4b)), 'fraction saisie au doigt : ' + await p.evaluate(() => __dm.etat().r.q4b));
    await p.locator('#clFermer').tap(); await p.waitForTimeout(350);
    const aide = p.locator('[data-q="q4b"] .calc-aide');
    ok(await aide.isVisible(), 'conseil « fraction simplifiable » affiché une fois la ligne quittée');
    await aide.scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, -200)); await p.waitForTimeout(150); await p.screenshot({ path: tmp(`tel_${tag}_3.png`) });
    // 5. rédaction
    const ta = p.locator('[data-q="q22a"] textarea'); await ta.scrollIntoViewIfNeeded(); await p.locator('[data-q="q22a"] .choix-b').first().tap(); await p.waitForTimeout(250);
    await p.evaluate(() => scrollBy(0, 120)); await p.screenshot({ path: tmp(`tel_${tag}_4.png`) });
    // 6. planche : toucher un nœud
    const svg = p.locator('[data-q="q61"] svg').first(); await svg.scrollIntoViewIfNeeded(); await p.waitForTimeout(200);
    const bb = await svg.boundingBox(); const u = bb.width / (12 * 40 + 52);
    console.log('      planche : ' + Math.round(bb.width) + ' px de large, un carreau = ' + Math.round(40 * u) + ' px');
    await p.touchscreen.tap(bb.x + (26 + 9 * 40) * u, bb.y + (26 + 9 * 40) * u); await p.waitForTimeout(200);
    await p.touchscreen.tap(bb.x + (26 + 10 * 40) * u + 6, bb.y + (26 + 5 * 40) * u - 5); await p.waitForTimeout(200);
    ok(/A′:9,9;B′:10,5/.test(await p.evaluate(() => __dm.etat().r.q61 || '')), 'planche : deux points posés au doigt (dont un toucher imprécis de 6 px) → ' + await p.evaluate(() => __dm.etat().r.q61));
    await p.evaluate(() => scrollBy(0, -60)); await p.screenshot({ path: tmp(`tel_${tag}_5.png`) });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'aucun débordement horizontal');
    // 7. bas de page : envoi
    await p.locator('#btnEnvoi, .btn-envoi').first().scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, -250)); await p.waitForTimeout(200); await p.screenshot({ path: tmp(`tel_${tag}_6.png`) });
    console.log(errs.length ? errs.join('\n') : '      aucune erreur JS');
    await ctx.close();
  }
  console.log(ko ? 'ECHECS : ' + ko : 'TOUT EST BON'); await b.close(); FERMER();
})();
