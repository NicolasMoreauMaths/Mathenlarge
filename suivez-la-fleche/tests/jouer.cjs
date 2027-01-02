/* Un robot joue les 30 niveaux dans la vraie page.  node suivez-la-fleche/tests/jouer.cjs [adresse] [pc|mobile]
   Demande playwright et un serveur ouvert à la racine du site. */
const { chromium } = require('playwright'); const [, , base = 'http://localhost:8124', taille = 'pc', part = ''] = process.argv;
(async () => {
  const { MONDES, plan } = await import('../niveaux.js'), { solutions } = await import('../atelier/chercher.mjs'), { jouer, lire } = await import('../moteur.js');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: taille === 'pc' ? { width: 480, height: 400 } : { width: 390, height: 760 } }), err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(() => { const vu = {}; ['file', 'deviner', 'cogne', 'reparer', 'direct', 'saut', 'baignade', 'tri', 'couleur', 'tigre', 'bascule', 'bouton'].forEach(k => vu[k] = 1); localStorage.setItem('mathenlarge_suivez_la_fleche', JSON.stringify({ e: {}, bete: 'cow', vu, vite: true })); });
  await p.goto(base + '/6eme_ch20_exerciseur4.html'); await p.waitForFunction('window.__fleche', null, { timeout: 60000 }); let mal = 0, i = -1;
  const pt = (r, c) => p.evaluate(([r, c]) => __fleche.S.versEcran(r, c), [r, c]);
  for (const o of MONDES.flatMap(M => M.niveaux)) {
    i++; await p.evaluate(() => { __fleche.turbo = 1; }); if (part && !part.split(',').includes(o.id)) continue; await p.evaluate(i => __fleche.ouvrir(i), i); let note = '';
    if (o.mode === 'poser') { // de vrais gestes : choisir le panneau, toucher la case, toucher encore pour tourner
      const s = solutions(plan(o)).trouve[0];
      for (const k in s) { const q = s[k], j = o.stock.findIndex(z => z.t === q.t && z.e === q.e), [x, y] = await pt(...k.split(',').map(Number)); await p.locator(`[data-o="${j}"]`).click(); await p.mouse.click(x, y); if (q.t !== 'saut') for (let d = 1; d !== q.d; d = (d + 1) % 4) await p.mouse.click(x, y); }
      await p.click('#go');
    } else if (o.mode === 'reparer') { const n = plan(o), m = lire(n); for (const k in o.depart) for (const d of [1, 2, 3]) if (o.depart[k].t !== 'saut' && jouer(n, { ...o.depart, [k]: { ...o.depart[k], d: (o.depart[k].d + d) % 4 } }, m).ok) { const [x, y] = await pt(...k.split(',').map(Number)); for (let q = 0; q < d; q++) await p.mouse.click(x, y); } await p.click('#go'); }
    else if (o.mode === 'deviner') for (let q = 0; q < 3; q++) { await p.waitForFunction(q => __fleche.N.serie === q && __fleche.N.etat === 'pose' && __fleche.N.pret, q); const k = await p.evaluate(() => __fleche.N.n.reponse), [r, c] = k.split(',').map(Number), [x, y] = await p.evaluate(([r, c]) => __fleche.S.versEcran(r, c, .7), [r, c]); await p.mouse.click(x, y); if (await p.evaluate(() => __fleche.N.choix) !== k) note += ' clic à côté de ' + k; await p.waitForFunction(q => __fleche.N.serie === q + 1, q, { timeout: 30000 }); }
    else p.evaluate(() => { __fleche.turbo = 3; const F = __fleche, N = F.N, D = N.o.direct, t = setInterval(() => { if (F.N !== N || N.etat === 'fini') return clearInterval(t); if (N.etat !== 'court') return;
      if (D.aiguille) { const a = D.aiguille, l = N.s.betes.filter(b => b.etat === 'marche' && b.r === 2 && b.c <= 4).sort((x, y) => y.c - x.c)[0]; if (l && !(l.c === 4 && l.lu)) { const d = l.e === 'pig' ? 0 : 2; if (N.s.panneaux[a.k].d !== d) F.aiguiller(); } return; }
      for (const b of N.s.betes) { if (b.etat !== 'marche') continue; const [mr, mc] = N.maison.split(',').map(Number), v = [[-1, 0], [0, 1], [1, 0], [0, -1]][b.d];
        for (const [r, c] of b.lu ? [[b.r + v[0], b.c + v[1]]] : [[b.r, b.c], [b.r + v[0], b.c + v[1]]]) { const d = c === mc && r !== mr ? (mr < r ? 0 : 2) : r === mr && c !== mc ? (mc < c ? 3 : 1) : -1, k = r + ',' + c; if (d >= 0 && (N.s.panneaux[k] ? N.s.panneaux[k].d : b.d) !== d) { F.poserDirect(k, d); break; } } } }, 60); });
    try { await p.waitForFunction(id => __fleche.sv.e[id] || (__fleche.N.etat === 'fini' && __fleche.N.vies <= 0), o.id, { timeout: o.mode === 'direct' ? 170000 : 30000 }); } catch (e) { const m = await p.locator('#message').textContent(); note += ' ÉCHEC ' + m; }
    const e = await p.evaluate(id => __fleche.sv.e[id] || 0, o.id); if (e < 3 && o.mode !== 'direct' || !e || note) mal++; console.log(e >= 3 ? '✓' : '•', o.id, e + ' étoiles', note);
  }
  err.forEach(e => console.log('ERREUR', e)); await b.close(); console.log(mal || err.length ? 'À revoir' : 'Tout est joué.'); process.exit(mal || err.length ? 1 : 0);
})();
