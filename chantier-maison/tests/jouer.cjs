// Joue les 12 chantiers dans le navigateur : node chantier-maison/tests/jouer.cjs [maison 0-2] [largeur] [hauteur] [dossier de captures]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '../..'), [mai = 0, W = 390, H = 780, cap] = process.argv.slice(2);
const srv = http.createServer((q, r) => { const f = path.join(R, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.webp':'image/webp', '.svg':'image/svg+xml' }[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport:{ width:+W, height:+H }, hasTouch:+W < 900 }), pb = []; let n = 0;
  p.on('pageerror', e => pb.push('JS : ' + e.message)); p.on('response', r => r.status() >= 400 && !/favicon/.test(r.url()) && pb.push('404 : ' + r.url()));
  await p.addInitScript(m => { if (!localStorage.getItem('chantier-maison')) localStorage.setItem('chantier-maison', JSON.stringify({ v:1, plan:m, fini:0, n:0, k:0, clous:{}, pose:[] })); }, +mai);
  const url = `http://localhost:${srv.address().port}/4eme_ch11_exerciseur3.html`; await p.goto(url); await p.waitForTimeout(400);
  const photo = async nom => { const d = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (d > 0) pb.push(`déborde de ${d}px : ${nom}`); if (cap) { await p.waitForTimeout(250); await p.screenshot({ path:`${cap}/${nom}.png` }); } };
  await photo('00-accueil'); await p.click('#go');
  for (let c = 0; c < 12; c++) {
    const Q = await p.evaluate(([m, c]) => CHANTIERS.chantiers(m)[c].q.map(q => ({ t:q.t, bon:q.t === 'choix' && q.opts.find(o => o[1])[0], ch:q.champs && q.champs.map(f => [f[1], (f[3].find(e => e[0] > 0) || [])[0], (f[3].find(e => e[0] > 0) || [])[1]]) })), [+mai, c]);
    await photo(`${String(c + 1).padStart(2, '0')}-debut`);
    for (let k = 0; k < Q.length; k++) { const q = Q[k]; n++;
      if (q.t === 'choix') { // une erreur d'abord dans les chantiers pairs
        const T = p.locator('#carte .choix button'), i = await T.evaluateAll((e, h) => { const d = document.createElement('i'); d.innerHTML = h; return e.findIndex(x => x.innerHTML === d.innerHTML); }, q.bon);
        if (c % 2) { await T.nth((i + 1) % 3).click(); if (!(await p.locator('.avis.non').innerText()).trim()) pb.push('erreur muette'); }
        await T.nth(i).click();
      } else { const I = p.locator('#carte input');
        if (c % 2 && q.ch[0][1]) { await I.nth(0).fill(String(q.ch[0][1]).replace('.', ',')); for (let j = 1; j < q.ch.length; j++) await I.nth(j).fill('999'); await p.click('#ok'); const a = await p.locator('.avis').innerHTML(), t = s => s.replace(/<[^>]+>|\s/g, ''); if (t(a) !== t(q.ch[0][2])) pb.push(`${c + 1}.${k + 1} : attendu « ${q.ch[0][2]} », lu « ${a} »`); if (k === 1) await photo(`${String(c + 1).padStart(2, '0')}-erreur`); }
        for (let j = 0; j < q.ch.length; j++) if (await I.nth(j).isEnabled()) await I.nth(j).fill(String(q.ch[j][0]).replace('.', ','));
        if (await p.locator('#ok').count()) await p.locator('#ok').click({ timeout:1500 }).catch(() => {});
      }
      if (!await p.locator('#suite').count()) { pb.push(`bloqué ${c + 1}.${k + 1}`); break; }
      if (k === 0 && c === 4) { await p.reload(); await p.click('#go'); if (await p.locator('.ligne').count() !== 1) pb.push('reprise perdue'); continue; }
      if (k === Q.length - 1 && cap) await p.locator('#cahier').screenshot({ path:`${cap}/${String(c + 1).padStart(2, '0')}-carnet.png` });
      if (k === Q.length - 1) await photo(`${String(c + 1).padStart(2, '0')}-fin`);
      await p.click('#suite');
    }
    await p.waitForTimeout(cap ? 1500 : 50); await photo(`${String(c + 1).padStart(2, '0')}-pose`); await p.click('#apresok');
  }
  await photo('99-fini'); await p.click('#neuf'); await p.click('#oui'); const s = await p.evaluate(() => JSON.parse(localStorage.getItem('chantier-maison'))); if (s.fini || s.plan !== (+mai + 1) % 3) pb.push('nouvelle maison');
  console.log(`maison ${mai}, ${W}×${H} : ${n} questions jouées, ${pb.length} problème(s)`); [...new Set(pb)].forEach(x => console.log(' ✗', x)); await b.close(); srv.close(); process.exit(pb.length ? 1 : 0);
})();
