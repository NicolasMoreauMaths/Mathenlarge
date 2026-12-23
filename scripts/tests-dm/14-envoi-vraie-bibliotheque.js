const { demarrer, sansCode, tmp, lireTmp, charger, devoir, EMAILJS, FAUX_EMAILJS, RACINE } = require('./outils');
const DEVOIR = devoir('dm2_3eme_2027');
let BASE, FERMER;
/* Envoi avec la VRAIE bibliothèque EmailJS (seul le serveur api.emailjs.com est simulé). */
const { chromium, devices } = require('playwright'); const fs = require('fs');
const LIB = EMAILJS;
(async () => {
  ({ base: BASE, fermer: FERMER } = await demarrer());
  const b = await chromium.launch(); let ko = 0; const ok = (c, m) => { console.log((c ? 'ok    ' : 'ECHEC ') + m); if (!c) ko++; };
  for (const cas of [{ nom: 'bibliothèque chargée normalement', retard: 0 }, { nom: 'bibliothèque lente (3 s)', retard: 3000 }, { nom: 'bibliothèque bloquée au 1er chargement', bloque: 1 }]) {
    console.log('════ ' + cas.nom);
    const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage(); const errs = []; let recu = null, nLib = 0;
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
    await p.route(/cdn\.jsdelivr\.net/, async r => { nLib++; if (cas.bloque && nLib === 1) return r.abort(); if (cas.retard) await new Promise(s => setTimeout(s, cas.retard)); r.fulfill({ contentType: 'application/javascript', body: LIB }); });
    await p.route(/api\.emailjs\.com/, r => { let j = {}; try { j = JSON.parse(r.request().postData()); } catch (e) {} recu = j; if (!j.user_id) return r.fulfill({ status: 400, contentType: 'text/plain', body: 'The public key is required' }); r.fulfill({ status: 200, contentType: 'text/plain', body: 'OK' }); });
    await p.goto(BASE + '/3emedm2-eleve.html', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(500);
    await p.fill('#id-nom', 'Essai'); await p.fill('#id-prenom', 'Test'); await p.fill('#id-classe', '3e B');
    const mf = p.locator('[data-q="q11"] .mf').first(); await mf.tap(); await p.keyboard.type('-12'); await p.locator('#clFermer').tap();
    const q = await p.locator('#verifQ').textContent(); const m = q.match(/(\d+) × (\d+)/); await p.fill('#verifRep', String(m[1] * m[2]));
    await p.locator('#btnEnvoi').tap(); await sansCode(p); await p.waitForTimeout(300);
    if (await p.locator('#confirme').isVisible()) await p.locator('#confirmeOui').tap();
    await p.waitForFunction(() => { const t = document.querySelector('#envoiMsg').textContent; return t && !/Envoi en cours/.test(t); }, null, { timeout: 30000 }).catch(() => {});
    await p.waitForTimeout(600);
    const msg = (await p.locator('#envoiMsg').innerText()).slice(0, 300);
    console.log('      message affiché : ' + msg);
    ok(recu && recu.user_id === '1YKIi4or8eaRiVBZb', 'la requête part avec la clé publique (user_id=' + (recu && recu.user_id) + ')');
    ok(recu && recu.service_id === 'service_ze2yuu9' && recu.template_id === 'template_3talbpa', 'service et modèle corrects');
    ok(recu && recu.template_params && /dm-prof\.html#c=/.test(recu.template_params.lien_correction) && recu.template_params.nom === 'Essai', 'paramètres du mail présents (nom, lien de correction…)');
    if (recu) console.log('      taille de la requête : ' + Buffer.byteLength(JSON.stringify(recu)) + ' octets');
    ok(/bien envoyé/.test(msg), 'l\'élève voit « Devoir bien envoyé »');
    ok(await p.evaluate(() => __dm.etat().env.length) === 1, 'envoi compté une fois');
    console.log(errs.length ? errs.join('\n') : '      aucune erreur JS'); await ctx.close();
  }
  console.log(ko ? 'ECHECS : ' + ko : 'TOUT EST BON'); await b.close(); FERMER();
})();
