/* Cohérence de CHAQUE devoir de la liste (dm-liste.js) — et du devoir d'essai.
   C'est le test à lancer quand on vient d'écrire un nouveau devoir : il vérifie que les trois fichiers
   (énoncé, contenu, corrigé) vont bien ensemble, sans rien connaître du devoir lui-même.
     • le fichier de contenu ne contient aucune réponse ;
     • chaque question de l'énoncé existe dans le contenu, et inversement ;
     • le corrigé répond à toutes les questions et la réponse du corrigé est jugée juste ;
     • la page de l'élève se charge sur téléphone, sans erreur et sans débordement ;
     • l'espace de correction ouvre le devoir et affiche une copie. */
const { chromium, devices } = require('playwright'); const fs = require('fs'), path = require('path');
const { RACINE, demarrer, charger, listeDuSite, devoirs, ESSAI, LISTE_AVEC_ESSAI, suivi } = require('./outils');

(async () => {
  const { base, fermer } = await demarrer();
  const b = await chromium.launch(); const s = suivi();

  // ── Aucun corrigé lisible par les élèves : ni sur le site, ni dans le dépôt, qui est public ──
  const suivis = require('child_process').execFileSync('git', ['ls-files', '--', '*-corrige.js'], { cwd: RACINE, encoding: 'utf8' }).split('\n').filter(f => f && fs.existsSync(path.join(RACINE, f)));
  s.dit(suivis.join() === ESSAI.corrige && !listeDuSite().some(d => d.corrige), 'aucun corrigé dans le dépôt, sauf celui du devoir d\'essai' + (suivis.length > 1 ? ' — À RETIRER : ' + suivis : ''));

  for (const dv of devoirs().concat([ESSAI])) {
    console.log('════ ' + dv.nom + ' · ' + dv.niveau + '  (' + dv.id + ')');
    for (const f of [dv.page, dv.contenu, dv.corrige]) s.ok(fs.existsSync(path.join(RACINE, f)), 'fichier introuvable : ' + f);

    // ── 1. Le contenu seul : pas une seule réponse dedans ──
    let DM = charger(dv, false);
    s.dit(DM.defini && DM.ID === dv.id, 'le fichier de contenu déclare bien le devoir « ' + dv.id + ' »');
    s.dit(DM.PAGE_ELEVE === dv.page && (dv === ESSAI || !DM.CORRIGE), 'page de l\'élève : même fichier dans le contenu et dans dm-liste.js ; aucun corrigé annoncé sur le site');
    s.dit(!isNaN(Date.parse(DM.DEADLINE)) && /\d{4}/.test(DM.DEADLINE_TEXTE), 'date limite lisible : ' + DM.DEADLINE_TEXTE);
    const ids = DM.QUESTIONS.map(q => q.id);
    s.dit(ids.length > 0 && new Set(ids).size === ids.length, ids.length + ' questions, identifiants tous différents');
    const exos = DM.EXERCICES.map(e => e.n), comps = DM.COMPETENCES.map(c => c.k);
    const malEx = DM.QUESTIONS.filter(q => exos.indexOf(q.ex) < 0).map(q => q.id);
    s.dit(!malEx.length && exos.every(n => DM.QUESTIONS.some(q => q.ex === n)), 'chaque question appartient à un exercice déclaré, chaque exercice a des questions' + (malEx.length ? ' — à revoir : ' + malEx : ''));
    const malComp = DM.QUESTIONS.filter(q => !q.comp || !q.comp.length || q.comp.some(k => comps.indexOf(k) < 0)).map(q => q.id);
    s.dit(!malComp.length && comps.every(k => DM.QUESTIONS.some(q => q.comp.indexOf(k) >= 0)), 'chaque question évalue des compétences déclarées, chaque compétence déclarée est évaluée (' + comps.join(', ') + ')' + (malComp.length ? ' — à revoir : ' + malComp : ''));
    s.dit(DM.COMPETENCES.every(c => c.eleve && c.ou), 'chaque compétence a sa phrase d\'auto-évaluation pour l\'élève');
    const fuites = DM.QUESTIONS.filter(q => q.rep !== undefined || q.corr !== undefined || q.expl !== undefined || q.script !== undefined || q.vals !== undefined || q.essai !== undefined || (q.trous || []).some(t => t.r !== undefined)).map(q => q.id)
      .concat(Object.keys(DM.PLANCHES || {}).filter(k => DM.PLANCHES[k].att !== undefined).map(k => 'planche ' + k)).concat(DM.MOSA && DM.MOSA.att !== undefined ? ['mosaïque'] : []);
    s.dit(!fuites.length && !DM.corrigeCharge, 'aucune réponse dans le fichier de contenu (celui que la page de l\'élève charge)' + (fuites.length ? ' — FUITE : ' + fuites.join(', ') : ''));
    s.dit(DM.QUESTIONS.every(q => DM.verifier(q, 'x').note === null), 'sans le corrigé, le moteur ne peut juger aucune réponse');

    // ── 2. Avec le corrigé ──
    DM = charger(dv, true);
    const juste = DM.reponsesJustes();
    const sans = DM.QUESTIONS.filter(q => !juste[q.id] || !String(DM.attendu(q) || '').trim()).map(q => q.id);
    s.dit(DM.corrigeCharge && !sans.length, 'le corrigé répond à toutes les questions' + (sans.length ? ' — il manque : ' + sans.join(', ') : ''));
    const incompl = DM.QUESTIONS.filter(q => DM.etat(q, juste[q.id]) !== 'complet').map(q => q.id);
    s.dit(!incompl.length, 'la réponse du corrigé est une réponse complète pour chaque question' + (incompl.length ? ' — à revoir : ' + incompl.join(', ') : ''));
    const autos = DM.QUESTIONS.filter(q => DM.verifier(q, juste[q.id]).auto);
    const refus = DM.QUESTIONS.filter(q => { const v = DM.verifier(q, juste[q.id]); return v.note !== null && v.note !== 'ok'; }).map(q => q.id + ' (' + DM.verifier(q, juste[q.id]).note + ')');
    s.dit(!refus.length, 'la réponse du corrigé est jugée juste par la correction automatique (' + autos.length + ' questions vérifiées seules, ' + (DM.QUESTIONS.length - autos.length) + ' à lire par le professeur)' + (refus.length ? ' — REFUSÉES : ' + refus.join(', ') : ''));
    s.dit(DM.QUESTIONS.every(q => DM.verifier(q, '').vide), 'une réponse vide est reconnue comme « non faite »');
    const nbQ = DM.QUESTIONS.length, planches = Object.keys(DM.PLANCHES || {});

    // ── 3. La page de l'élève, sur téléphone ──
    for (const [nom, appareil] of [['iPhone SE', devices['iPhone SE']], ['Pixel 7', devices['Pixel 7']]]) {
      const ctx = await b.newContext({ ...appareil }); const p = await ctx.newPage(); s.ecoute(p);
      await p.route(/cdn\.jsdelivr\.net/, r => r.fulfill({ contentType: 'application/javascript', body: '' }));
      await p.goto(base + '/' + dv.page); await p.waitForFunction(() => window.__dm, null, { timeout: 15000 }).catch(() => {});
      if (!s.dit(await p.evaluate(() => !!window.__dm), nom + ' : la page de l\'élève démarre')) { await ctx.close(); continue; }
      if (nom === 'iPhone SE') {
        const page = await p.evaluate(() => ({
          q: [...document.querySelectorAll('#enonce [data-q]')].map(e => e.dataset.q),
          vides: [...document.querySelectorAll('#enonce [data-q]')].filter(e => !e.children.length).map(e => e.dataset.q),
          ex: [...document.querySelectorAll('#enonce section.exercice')].map(e => +e.dataset.ex),
          planches: [...document.querySelectorAll('#enonce [data-fixe],#enonce [data-anime]')].map(e => e.dataset.fixe || e.dataset.anime),
          plVides: [...document.querySelectorAll('#enonce [data-fixe],#enonce [data-anime]')].filter(e => !e.querySelector('svg')).length,
          cond: [...document.querySelectorAll('#enonce [data-apres],#enonce [data-avant]')].flatMap(e => (e.dataset.apres || e.dataset.avant).split(/\s+/)),
          ae: document.querySelectorAll('.ae-ligne').length, limite: document.querySelector('#badgeLimite').textContent
        }));
        const enTrop = page.q.filter(x => ids.indexOf(x) < 0), absentes = ids.filter(x => page.q.indexOf(x) < 0), doubles = page.q.filter((x, i) => page.q.indexOf(x) !== i);
        s.dit(!enTrop.length && !absentes.length && !doubles.length, 'énoncé et contenu : les ' + nbQ + ' questions se correspondent une à une' + (enTrop.length ? ' — dans l\'énoncé mais pas dans le contenu : ' + enTrop : '') + (absentes.length ? ' — dans le contenu mais pas dans l\'énoncé : ' + absentes : '') + (doubles.length ? ' — en double : ' + doubles : ''));
        s.dit(!page.vides.length, 'chaque question a sa zone de réponse construite' + (page.vides.length ? ' — vides : ' + page.vides : ''));
        s.dit(JSON.stringify(page.ex) === JSON.stringify(exos), 'les exercices de l\'énoncé sont ceux du contenu, dans le même ordre (' + exos.join(', ') + ')');
        s.dit(page.planches.every(k => planches.indexOf(k) >= 0) && !page.plVides, page.planches.length ? 'les ' + page.planches.length + ' figures de l\'énoncé existent et sont dessinées' : 'pas de figure dans cet énoncé');
        s.dit(page.cond.every(x => ids.indexOf(x) >= 0), 'les encadrés conditionnels (data-apres / data-avant) désignent des questions qui existent');
        s.dit(page.ae === comps.length, 'auto-évaluation : une ligne par compétence du devoir (' + page.ae + ')');
        s.dit(page.limite.indexOf(DM.DEADLINE_TEXTE.replace(' à ', ', ')) >= 0 || /\d{4}/.test(page.limite), 'la date limite est affichée dans l\'en-tête : « ' + page.limite.trim() + ' »');
      }
      const larg = await p.evaluate(() => ({ doc: document.documentElement.scrollWidth, ecran: innerWidth }));
      s.dit(larg.doc <= larg.ecran + 1, nom + ' : aucun débordement horizontal (' + larg.doc + ' ≤ ' + larg.ecran + ')');
      await ctx.close();
    }

    // ── 4. L'espace de correction ouvre ce devoir ──
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.route(/\/dm-liste\.js/, r => r.fulfill({ contentType: 'application/javascript', body: LISTE_AVEC_ESSAI }));
    const p = await ctx.newPage(); s.ecoute(p);
    await p.goto(base + '/dm-prof.html?dm=' + dv.id); await p.waitForSelector('[data-a="demo"]');
    s.dit((await p.title()).indexOf(DM.TITRE_COURT) === 0, 'espace de correction : le devoir s\'ouvre (' + await p.title() + ')');
    await p.click('[data-a="demo"]'); await p.waitForSelector('tr[data-h]');
    const nbCopies = await p.locator('tr[data-h]').count();
    await p.locator('tr[data-h]').first().click(); await p.waitForSelector('.qb');
    s.dit(nbCopies >= 2 && await p.locator('.qb').count() === nbQ, 'copies d\'exemple : ' + nbCopies + ' copies, la première s\'affiche avec ses ' + nbQ + ' questions');
    const parfaite = await p.evaluate(() => { const E = __prof.etat(); return E.copies.map(c => __prof.analyse(c)).some(a => Object.keys(a.q).every(k => a.q[k].auto !== 'ko' && a.q[k].auto !== 'part')); });
    s.dit(parfaite, 'une copie d\'exemple entièrement juste ne reçoit aucun « faux » de la correction automatique');
    for (const vue of ['question', 'bilan', 'suivi', 'donnees', 'classe']) { await p.click('[data-vue="' + vue + '"]'); await p.waitForTimeout(150); }
    s.dit(await p.locator('tr[data-h]').count() === nbCopies, 'toutes les vues de l\'espace de correction s\'affichent sans erreur');
    await ctx.close();
  }

  s.fin(); await b.close(); fermer();
})();
