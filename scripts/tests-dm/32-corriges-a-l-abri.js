/* Les corrigés rangés dans la base du professeur (dm-corriges.js), avec une base simulée :
     • côté élève, un devoir dont le corrigé n'est plus sur le site le demande à la base, et seulement après la date limite ;
     • côté professeur, la base reçoit toute seule les corrigés encore sur le site, avec leur date d'ouverture ;
       un corrigé absent du site se lit dans la base, ou se dépose ; « Verrouiller » efface la copie de l'appareil.
   Les vraies règles Firebase (mission-cv-firestore.rules) ne sont pas testées ici : il faut l'émulateur Firebase. */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const { RACINE, demarrer, charger, devoir, devoirs, ESSAI, suivi } = require('./outils');
const lire = f => fs.readFileSync(path.join(RACINE, f), 'utf8');

/* Fausse base : gardée dans localStorage pour survivre à un rechargement. « prof » : connecté ou non ; « regles » : refusé tant que faux. */
const FAUSSE_BASE = `window.MCVFB = (() => {
  const B = () => JSON.parse(localStorage.getItem('faux_base') || '{}'), refus = () => { if (localStorage.getItem('faux_refus')) throw Object.assign(new Error('refus'), { code: 'permission-denied' }); };
  return { EMULATEUR: false, horodatage: () => 0, effacerChamp: () => null,
    surEtatProf: async r => { setTimeout(() => localStorage.getItem('faux_prof') ? r({ uid: 'p' }, true) : r(null, false), 20); return () => {}; },
    ecouterDevoirs: r => { setTimeout(() => r([]), 20); return () => {}; }, ecouterCorrections: r => { setTimeout(() => r({}), 20); return () => {}; },
    lireCorriges: async () => { refus(); return B(); },
    poserCorrige: async (id, j, ouvre) => { refus(); const b = B(); b[id] = { j, ouvre }; localStorage.setItem('faux_base', JSON.stringify(b)); localStorage.setItem('faux_ecrits', +(localStorage.getItem('faux_ecrits') || 0) + 1); } };
})();`;
const JS = body => ({ contentType: 'application/javascript', body });

(async () => {
  const { base, fermer } = await demarrer(); const b = await chromium.launch(); const s = suivi();
  const dm4 = devoir('dm1_4eme_2027'), limite = Date.parse(charger(dm4).DEADLINE), corrige4 = lire(dm4.corrige);

  console.log('════ Côté élève : corrigé retiré du site');
  for (const [nom, heure, statut] of [['avant la date limite', limite - 864e5, 403], ['après la date limite', limite + 6e4, 200], ['après la date limite, base en panne', limite + 6e4, 503]]) {
    const ctx = await b.newContext({ serviceWorkers: 'block' }), p = await ctx.newPage(); let demandes = 0; s.ecoute(p);
    await p.clock.install({ time: heure });
    await ctx.route(/\/dm-moteur\.js\?h=/, r => r.fulfill({ status: 200, headers: { date: new Date(heure).toUTCString() } }));
    await ctx.route(/4emedm1-corrige\.js/, r => r.fulfill({ status: 404, body: 'introuvable' }));
    await ctx.route(/firestore\.googleapis\.com/, r => { demandes += /\/corriges\/dm1_4eme_2027\?/.test(r.request().url()); return r.fulfill({ status: statut, contentType: 'application/json', body: JSON.stringify(statut === 200 ? { fields: { j: { stringValue: corrige4 } } } : { error: { code: statut, message: 'non' } }) }); });
    await p.goto(base + '/' + dm4.page); await p.clock.runFor(3000); await p.waitForTimeout(400); await p.clock.runFor(1500);
    const visible = await p.locator('#corrige').isVisible();
    if (statut === 403) s.dit(!demandes && !visible, nom + ' : la page ne demande rien et n\'affiche rien');
    if (statut === 200) s.dit(demandes === 1 && visible && /11|−7/.test(await p.locator('#corrigeCorps').innerText()), nom + ' : le corrigé arrive de la base et s\'affiche');
    if (statut === 503) { s.dit(demandes === 1 && !visible, nom + ' : pas de corrigé, pas d\'erreur'); await p.clock.runFor(32000); await p.waitForTimeout(300); s.dit(demandes === 2, 'la page réessaie 30 secondes plus tard'); }
    await ctx.close();
  }

  console.log('════ Côté professeur : corrigés encore sur le site');
  const ouvrir = async (faux, liste) => {
    const ctx = await b.newContext({ serviceWorkers: 'block' }), p = await ctx.newPage(); s.ecoute(p);
    await ctx.route(/\/mission-cv-firebase\.js/, r => r.fulfill(JS(FAUSSE_BASE)));
    if (liste) await ctx.route(/\/dm-liste\.js/, r => r.fulfill(JS('window.MEL_DEVOIRS = ' + JSON.stringify(liste) + ';')));
    await ctx.addInitScript(f => { if (!sessionStorage.getItem('faux')) { sessionStorage.setItem('faux', 1); Object.keys(f).forEach(k => localStorage.setItem(k, f[k])); } }, faux);
    return { ctx, p };
  };
  const lu = (p, k) => p.evaluate(x => localStorage.getItem(x), k), carte = async p => { await p.click('.onglet[data-vue=donnees]'); return p.locator('#carteCorriges'); };
  {
    const { ctx, p } = await ouvrir({ faux_prof: '1' }); await p.goto(base + '/dm-prof.html?dm=dm1_4eme_2027');
    const c = await carte(p); await c.getByText('copié dans votre base').nth(devoirs().length - 1).waitFor();
    const B = JSON.parse(await lu(p, 'faux_base'));
    s.dit(devoirs().every(d => B[d.id] && B[d.id].j === lire(d.corrige) && B[d.id].ouvre === Date.parse(charger(d).DEADLINE)), 'les ' + devoirs().length + ' corrigés sont copiés tels quels, avec la bonne date d\'ouverture');
    await p.reload(); await (await carte(p)).getByText('copié dans votre base').nth(devoirs().length - 1).waitFor();
    s.dit(+(await lu(p, 'faux_ecrits')) === devoirs().length, 'rien n\'est réécrit à la visite suivante');
    await p.evaluate(() => { const b = JSON.parse(localStorage.getItem('faux_base')); b.dm1_4eme_2027.ouvre = 5; localStorage.setItem('faux_base', JSON.stringify(b)); });
    await p.reload(); await (await carte(p)).getByText('copié dans votre base').nth(devoirs().length - 1).waitFor();
    s.dit(JSON.parse(await lu(p, 'faux_base')).dm1_4eme_2027.ouvre === limite, 'une date limite déplacée est corrigée dans la base'); await ctx.close();
  }
  {
    const { ctx, p } = await ouvrir({ faux_prof: '1', faux_refus: '1' }); await p.goto(base + '/dm-prof.html?dm=dm1_4eme_2027');
    await (await carte(p)).getByText('publiez les nouvelles règles').first().waitFor(); s.dit(true, 'règles pas encore publiées : c\'est dit, et l\'espace de correction marche quand même'); await ctx.close();
  }

  console.log('════ Côté professeur : corrigé retiré du site');
  const seul = Object.assign({}, dm4); delete seul.corrige;
  {
    const { ctx, p } = await ouvrir({}, [seul]); await p.goto(base + '/dm-prof.html');
    await p.getByText('Connectez-vous pour ouvrir').waitFor(); s.dit(/espace-prof\.html\?page=dm-prof\.html/.test(await p.locator('#vue a.btn').getAttribute('href')), 'pas connecté : la page propose de se connecter');
    await p.evaluate(() => localStorage.setItem('faux_prof', '1')); await p.reload();
    await p.getByText('pas encore déposé').waitFor();
    await p.setInputFiles('#vue input[type=file]', { name: 'x.js', mimeType: 'text/javascript', buffer: Buffer.from('<html>non</html>') });
    await p.getByText('n\'est pas un corrigé').waitFor(); s.dit(!(await lu(p, 'faux_base')), 'un mauvais fichier est refusé');
    await p.setInputFiles('#vue input[type=file]', { name: 'x.js', mimeType: 'text/javascript', buffer: Buffer.from(corrige4) });
    await (await p.waitForSelector('.onglet[data-vue=donnees]')); await p.locator('[data-a=demo]').first().waitFor();
    s.dit(JSON.parse(await lu(p, 'faux_base')).dm1_4eme_2027.ouvre === limite, 'le bon fichier est déposé, et le devoir s\'ouvre');
    const c = await carte(p); await c.getByText('à l\'abri, ouvert aux élèves le 26 février 2027 à 20:00').waitFor();
    const [f] = await Promise.all([p.waitForEvent('download'), c.locator('[data-corrige-copie]').click()]);
    s.dit(f.suggestedFilename() === '4emedm1-corrige.js' && fs.readFileSync(await f.path(), 'utf8') === corrige4, '« Copie » rend le fichier d\'origine');
    s.dit(!!(await lu(p, 'mel_corrige:dm1_4eme_2027')), 'une copie reste sur l\'appareil');
    await p.click('[data-a=verrouiller]'); await p.waitForLoadState(); s.dit(!(await lu(p, 'mel_corrige:dm1_4eme_2027')), '« Verrouiller » efface cette copie'); await ctx.close();
  }
  s.fin(); await b.close(); fermer();
})().catch(e => { console.log('ECHEC ' + e.stack); process.exit(1); });
