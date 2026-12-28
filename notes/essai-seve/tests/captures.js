// Ouvre le vrai jeu dans le navigateur, capture chaque salle, puis fait rejouer au robot toute la montée.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), D = process.argv[2] || '/tmp';
const M = { html: 'text/html', js: 'text/javascript', png: 'image/png', mp3: 'audio/mpeg' };
const s = http.createServer((q, r) => { const f = path.join(R, q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[f.split('.').pop()] || 'text/plain' }); r.end(fs.readFileSync(f)); }).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 736 } }), err = []; p.on('pageerror', e => err.push(e.message)); p.on('console', m => m.type() === 'error' && err.push(m.text()));
  await p.goto('http://localhost:' + s.address().port); await p.waitForFunction(() => window.seve?.pret, null, { timeout: 20000 }); await p.screenshot({ path: D + '/titre.png' });
  await p.click('#go'); await p.waitForTimeout(500);
  // vraies touches : courir, sauter, élan
  await p.keyboard.down('ArrowRight'); await p.waitForTimeout(250); await p.keyboard.down('KeyC'); await p.waitForTimeout(160); await p.keyboard.press('KeyX'); await p.waitForTimeout(70); await p.screenshot({ path: D + '/touches.png' }); await p.keyboard.up('KeyC'); await p.keyboard.up('ArrowRight');
  console.log('touches :', JSON.stringify(await p.evaluate(() => [Math.round(seve.e.p.x), seve.e.p.elans, seve.e.morts])));
  for (let i = 0; i < 8; i++) { await p.evaluate(i => seve.aller(i), i); await p.waitForTimeout(400); await p.screenshot({ path: `${D}/salle${i}.png` }); }
  // montée complète avec les chemins trouvés par le robot, enchaînés depuis un repère à l'autre
  const ch = JSON.parse(fs.readFileSync(__dirname + '/chemins.json'));
  const ok = await p.evaluate(async ch => { const res = []; for (let i = 0; i < 8; i++) { seve.aller(i); let l = ch[i + ':0'].slice(), k = 0; await new Promise(r => { const t0 = performance.now(); const v = setInterval(() => { if (seve.e.salle !== i || seve.e.fini || performance.now() - t0 > 12000) { clearInterval(v); r(); } }, 5); seve.robot(() => { if (!l.length || seve.e.salle !== i) return { x: 0, y: 0 }; const [x, y, a, d] = l[0], c = { x, y, saut: a.includes('s'), prise: a.includes('p'), sautP: !k && a.includes('s'), elanP: !k && a === 'e' }; if (++k >= d) { l.shift(); k = 0; } return c; }); }); res.push(seve.e.salle === i + 1 || seve.e.fini); seve.robot(null); } return res; }, ch);
  console.log('montée rejouée dans le navigateur :', JSON.stringify(ok)); await p.waitForTimeout(3000); await p.screenshot({ path: D + '/fin.png' });
  const m = await b.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }); await m.goto('http://localhost:' + s.address().port); await m.waitForFunction(() => window.seve?.pret); await m.screenshot({ path: D + '/mobile0.png' }); await m.tap('#go'); await m.waitForTimeout(500); await m.screenshot({ path: D + '/mobile.png' });
  console.log('erreurs :', err); await b.close(); s.close(); process.exit(err.length || ok.includes(false) ? 1 : 0);
});
