// Vignettes des six voyages (choix du dimanche), prises dans le jeu. Serveur à la racine du site, port 8765 ; node voyages.cjs <dossier du jeu>
const { chromium } = require('playwright'), fs = require('fs'), J = { voie: '2027-04-05', croisement: '2027-07-06', pont: '2027-10-13', triage: '2027-01-14', tunnel: '2027-10-08', record: '2027-07-10' };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  await Promise.all(Object.keys(J).map(async t => {
    const p = await b.newPage({ viewport: { width: 620, height: 560 } }); await p.route(/firebase|googleapis|emailjs|groq/, r => r.abort()); await p.clock.setFixedTime(new Date(J[t] + 'T12:00:00')); await p.goto('http://localhost:8765/train-du-jour/?classe=5e'); await p.waitForFunction('window.__train', null, { timeout: 40000 });
    const u = await p.evaluate(async t => { const g = __train.G(), E = __train.E(), { sc } = __train, { cam, rendu } = sc._; if (t === 'voie' || t === 'record') g.resoudre(); if (t === 'pont') await sc.poutres(E.sol.map(j => E.P[j] / E.G), () => {}); if (t === 'croisement') sc.placerDeux(E.D * .24, E.D * .7); if (t === 'triage') sc.ranger([[0, 1], [2], [3], [4, 5]]); await new Promise(r => setTimeout(r, 1500));
      const v = new (sc._.T.Vector3)(0, 0, .1); rendu.setSize(480, 320, false); cam.aspect = 1.5; cam.fov = 24; cam.position.set(0, 9.4, 7.6); cam.lookAt(v); sc._.monde.rotation.y = 0; cam.updateProjectionMatrix(); sc._.dessiner(0); return rendu.domElement.toDataURL('image/webp', .86); }, t);
    fs.writeFileSync(`${process.argv[2]}/images/voyage-${t}.webp`, Buffer.from(u.split(',')[1], 'base64'));
  })); await b.close();
})();
