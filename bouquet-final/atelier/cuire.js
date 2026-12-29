// node atelier/cuire.js <page> <dossier de sortie> nom nom… : photographie les décors (voir cuire.mod.js)
const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const [, , page, sortie, ...noms] = process.argv; fs.mkdirSync(sortie, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); p.on('console', m => m.type() === 'error' && console.log(m.text())); p.on('pageerror', e => console.log('' + e));
  await p.goto(page); await p.waitForFunction('window.pret');
  for (const n of noms) {
    const t = Date.now(); try { const s = await p.evaluate(n => window.faire(n), n);
      for (const k of ['c', 'n']) fs.writeFileSync(`${sortie}/${n}_${k}.png`, Buffer.from(s[k].split(',')[1], 'base64'));
      delete s.c; delete s.n; fs.writeFileSync(`${sortie}/${n}.json`, JSON.stringify(s)); console.log(n, s.l.toFixed(1), s.h.toFixed(1), (Date.now() - t) / 1000 + ' s'); } catch (e) { console.log(n, String(e).slice(0, 400)); }
  }
  await b.close();
})();
