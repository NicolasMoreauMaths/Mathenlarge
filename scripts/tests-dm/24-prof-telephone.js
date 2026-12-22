const { demarrer, tmp, lireTmp, charger, devoir, EMAILJS, FAUX_EMAILJS, RACINE } = require('./outils');
const DEVOIR = devoir('dm2_3eme_2027');
let BASE, FERMER;
const { chromium, devices } = require('playwright'); const fs = require('fs');
(async () => {
  ({ base: BASE, fermer: FERMER } = await demarrer());
  const b = await chromium.launch(); let ko = 0; const ok = (c, m) => { console.log((c ? 'ok    ' : 'ECHEC ') + m); if (!c) ko++; };
  for (const nom of (process.argv[2] ? [process.argv[2]] : ['Pixel 7', 'iPhone SE'])) {
    console.log('════ ' + nom + ' (' + devices[nom].viewport.width + '×' + devices[nom].viewport.height + ')');
    const ctx = await b.newContext({ ...devices[nom] }); const p = await ctx.newPage(); const errs = []; const tag = nom.replace(/\s/g, '');
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('dialog', d => d.accept());
    const mesure = async (vue) => {
      const r = await p.evaluate(() => {
        const large = document.documentElement.scrollWidth > innerWidth + 1;
        const petitsChamps = [...document.querySelectorAll('input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]),textarea,select')].filter(e => e.offsetParent && parseFloat(getComputedStyle(e).fontSize) < 16).map(e => (e.id || e.className || e.tagName) + ' ' + getComputedStyle(e).fontSize);
        const cibles = {}; [...document.querySelectorAll('button,select,summary,a[href],[data-compare],tr[data-h],[data-vue]')].forEach(e => { if (!e.offsetParent) return; const r = e.getBoundingClientRect(); if (r.width < 1) return; if (r.height < 36 || r.width < 32) { const k = (e.dataset.a || e.dataset.m || (e.className && String(e.className).split(' ').slice(0, 2).join('.')) || e.id || e.tagName); cibles[k] = Math.round(r.width) + '×' + Math.round(r.height); } });
        const horsEcran = [...document.querySelectorAll('main *')].filter(e => { if (!e.offsetParent) return false; const r = e.getBoundingClientRect(); if (r.right <= innerWidth + 2 || r.width < 2) return false; let a = e.parentElement; while (a && a !== document.body) { const o = getComputedStyle(a).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') return false; a = a.parentElement; } return true; }).slice(0, 4).map(e => e.tagName + '.' + String(e.className).split(' ')[0]);
        return { large, petitsChamps: [...new Set(petitsChamps)], cibles, horsEcran };
      });
      ok(!r.large && !r.horsEcran.length, vue + ' : rien ne dépasse de l\'écran ' + (r.horsEcran.join(',') || ''));
      ok(!r.petitsChamps.length, vue + ' : aucun champ sous 16 px ' + r.petitsChamps.slice(0, 5).join(' | '));
      console.log('      ' + vue + ' — cibles de moins de 36 px : ' + JSON.stringify(r.cibles));
    };
    await p.goto(BASE + '/dm-prof.html'); await p.waitForTimeout(500);
    await p.screenshot({ path: tmp(`tp_${tag}_0.png`) });
    await mesure('accueil vide');
    await p.locator('[data-a="demo"]').tap(); await p.waitForTimeout(500);
    await p.screenshot({ path: tmp(`tp_${tag}_1.png`) }); await mesure('classe');
    // ouvrir une copie au doigt
    await p.locator('tr:has-text("Bilal")').tap(); await p.waitForTimeout(400);
    ok(await p.evaluate(() => __prof.etat().vue) === 'copie', 'toucher une ligne ouvre la copie');
    await p.screenshot({ path: tmp(`tp_${tag}_2.png`) }); await mesure('copie');
    // noter au doigt une réponse à lire
    
    const nb = await p.locator(".note").count(); console.log('      boutons de note : ' + nb);
    const bq = p.locator('[data-q="q22a"]').first(); await bq.scrollIntoViewIfNeeded(); await p.waitForTimeout(150);
    await bq.locator('[data-n="part"]').tap(); await p.waitForTimeout(250);
    ok(await p.evaluate(() => { const E = __prof.etat(); const c = E.copies.find(x => x.id === E.id); return c.cor.m.q22a; }) === 'part', 'note « partiel » posée au doigt sur une justification');
    await p.evaluate(() => { const e = document.querySelector('[data-q="q22a"]'); scrollTo(0, e.getBoundingClientRect().top + scrollY - 70); }); await p.waitForTimeout(200);
    await p.screenshot({ path: tmp(`tp_${tag}_3.png`) });
    // commentaire
    const com = p.locator('[data-q="q22a"] .com').first(); await com.tap(); await com.fill('Donne un exemple.'); await p.waitForTimeout(500);
    await p.screenshot({ path: tmp(`tp_${tag}_4.png`) });
    // bas de la copie : compétences, appréciation
    await p.locator('#cote').scrollIntoViewIfNeeded(); await p.waitForTimeout(200); await p.screenshot({ path: tmp(`tp_${tag}_5.png`) });
    await p.locator('[data-a="proposer"], [data-a="apprecier"]').first().scrollIntoViewIfNeeded().catch(() => {});
    await p.screenshot({ path: tmp(`tp_${tag}_6.png`) });
    // comparaison
    await p.locator('#cote [data-compare]').scrollIntoViewIfNeeded(); await p.locator('#cote [data-compare]').tap(); await p.waitForTimeout(300);
    await p.screenshot({ path: tmp(`tp_${tag}_7.png`) });
    ok(await p.evaluate(() => { const r = document.querySelector('.cmp-boite').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; }), 'comparaison : tient dans l\'écran');
    await p.locator('[data-a="fermerCompare"]').tap(); await p.waitForTimeout(200);
    for (const v of ['question', 'bilan', 'donnees']) { await p.locator(`.onglet[data-vue="${v}"]`).tap(); await p.waitForTimeout(350); await p.screenshot({ path: tmp(`tp_${tag}_${v}.png`) }); await mesure(v); }
    console.log(errs.length ? errs.join('\n') : '      aucune erreur JS'); await ctx.close();
  }
  console.log(ko ? 'ECHECS : ' + ko : 'TOUT EST BON'); await b.close(); FERMER();
})();
