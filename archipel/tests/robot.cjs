// Le robot joue tous les relevés comme un élève : il mesure avec les piquets, se trompe une fois, puis répond juste.
// node tests/robot.cjs [bureau|tel] [4|3] [île,île…] [dossier pour les captures]     (site servi sur le port 4300)
const { chromium, devices } = require('playwright'); const [, , app = 'bureau', niv = '4', iles = '', dossier = ''] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), c = await b.newContext(app == 'tel' ? { ...devices['Pixel 5'], viewport: { width: 320, height: 568 } } : { viewport: { width: 1000, height: 600 } }), p = await c.newPage(); let ko = 0; const rate = t => { ko++; console.log('RATÉ', t); };
  p.on('pageerror', e => rate('erreur de page ' + e.message.slice(0, 200))); p.on('console', m => m.type() == 'error' && rate('console ' + m.text().slice(0, 200))); p.on('response', r => r.status() >= 400 && rate(r.status() + ' ' + r.url()));
  await p.goto('http://localhost:4300/archipel/'); await p.waitForFunction(() => window.__archipel); await p.click(`[data-n="${niv}"]`); const G = await p.evaluate(() => { const A = __archipel; A.ratio = .6; A.vite = 6; A.S.bouge = 1; A.P().vus.push('intro'); return A.PLAN.length; }); const NOMS = ['port', 'falaises', 'geants', 'phare', 'citernes', 'marees', 'balance', 'feux', 'dernier'];
  const photo = async n => dossier && p.screenshot({ path: `${dossier}/${n}.png` });
  for (let k = 0; k < G; k++) { if (iles && !iles.split(',').includes(NOMS[k])) continue; for (const e of [1, 2, 3]) {
    const id = `${NOMS[k]}-${e}-${niv}e-${app}`; await p.evaluate(([k, e]) => { const A = __archipel; if (k == 8) A.P().ouvert = 1; A.commencer(k, e); A.direct(); }, [k, e]); await p.waitForTimeout(500); await photo(id + '-a');
    const R = await p.evaluate(() => { const R = __archipel.act.R; return { mes: Object.keys(R.mes || {}), ang: Object.keys(R.angles || {}), hauts: Object.keys(R.hauts || {}), rep: R.rep, choix: !!R.choix, manip: R.manip, k: R.p.k, pts: Object.keys(R.pts) }; });
    const pq = k => p.click(`#piquets button[aria-label="Piquet ${k}"]`, { timeout: 4000 }); const sert = R.mes.length + R.hauts.length;
    try {
      for (const h of R.hauts) { await pq(h); if (!/Impossible/.test(await p.textContent('.outil p'))) rate(id + ' piquet haut muet'); }
      for (const m of R.mes) { await pq(m[0]); await pq(m[1]); } for (const a of R.ang) { await p.click('text=Sextant'); await pq(a); }
      const manque = await p.evaluate(() => { const A = __archipel.act; return [...Object.keys(A.R.mes || {}), ...Object.keys(A.R.angles || {}).map(a => '^' + a)].filter(m => A.connus[m] == null); }); if (manque.length) rate(id + ' pas mesuré : ' + manque); await photo(id + '-b');
      if (R.manip) { if (R.k) await p.click('text=Ouvrir les filets'); for (let i = 0; i < 6; i++) { await p.click('text=Retirer une caisse'); await p.waitForTimeout(140); } await p.click('text=Retirer autant'); await p.waitForTimeout(250); const q = await p.textContent('.eq'); if (!/x/.test(q)) rate(id + ' équation ' + q); }
      const repond = async v => { if (R.choix) return p.click(`.choix button:nth-child(${v[0] + 1})`); const ch = await p.$$('.champ input'); for (let i = 0; i < v.length; i++) await ch[i].fill(String(+v[i].toFixed(4)).replace('.', ',')); await p.click('.rep .gros'); }, libre = () => p.waitForFunction(() => !__archipel.act.occupe, null, { timeout: 25000 });
      const faux = R.choix ? [(R.rep[0] + 1) % 3] : R.rep.map((x, i) => i ? x : x > 3 ? Math.round(x * .6) : x + 2); await repond(faux); await libre(); await photo(id + '-c'); if (!(await p.$('.zdit .dit'))) rate(id + ' pas de message après une erreur'); if (await p.$('.bravo')) rate(id + ' erreur acceptée');
      let rep = R.rep; if (R.choix) { await p.click('text=Mesurer les nouveaux'); await p.waitForTimeout(300); const Q = await p.evaluate(() => { const R = __archipel.act.R; return { m: Object.keys(R.mes), r: R.rep }; }); for (const m of Q.m) { await pq(m[0]); await pq(m[1]); } rep = Q.r; }
      await repond(rep); await libre(); await p.waitForSelector('.bravo', { timeout: 5000 }); await p.waitForTimeout(500); await photo(id + '-d');
      const large = await p.evaluate(() => { const c = document.querySelector('#carnet'); return c.scrollWidth - c.clientWidth; }); if (large > 1) rate(id + ' carnet trop large de ' + large);
    } catch (x) { rate(id + ' ' + x.message.split('\n').slice(0, 3).join(' | ')); }
  } }
  console.log(app, niv, iles || 'tout', ko ? ko + ' problème(s)' : 'sans problème'); await b.close(); process.exit(ko ? 1 : 0);
})();
