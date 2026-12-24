// Un dialogue du chef attend toujours l'élève :  node tests/dialogues.mjs tel|petit|couche|pc [dossier des captures]
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const quoi = process.argv[2] || 'tel', vues = process.argv[3], R = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const T = { html: 'text/html', css: 'text/css', js: 'text/javascript', webp: 'image/webp', mp3: 'audio/mpeg', woff2: 'font/woff2', svg: 'image/svg+xml' };
const srv = http.createServer((q, r) => fs.readFile(path.join(R, q.url.split('?')[0].replace(/\/$/, '/index.html')), (e, d) => { r.setHeader('content-type', T[q.url.split('.').pop()] || 'text/html'); if (e) r.statusCode = 404; r.end(d); })).listen(0);
const E = { tel: [390, 760], petit: [360, 560], couche: [800, 360], pc: [1366, 650] }[quoi], doigt = quoi !== 'pc', nav = await chromium.launch(); let ko = 0; const verif = (ok, n) => { if (!ok) ko++; console.log(ok ? '  oui' : '  NON', n); };
// Une partie ouverte à la première commande de chaque service, plus une du milieu
await Promise.all([[0, 0], [1, 1], [2, 0], [3, 0], [4, 0], [4, 2]].map(async ([service, rang]) => {
  const page = await nav.newPage({ viewport: { width: E[0], height: E[1] }, hasTouch: doigt, isMobile: doigt }), n = `service ${service + 1}, commande ${rang + 1} :`; page.on('pageerror', e => verif(false, n + e.message)); page.setDefaultTimeout(9000);
  const toucher = (s, o) => doigt ? page.locator(s).first().tap(o) : page.locator(s).first().click(o), dit = () => page.textContent('#dit'), coin = { position: { x: 14, y: 14 } };
  await page.addInitScript(x => localStorage.setItem('cantine-des-monstres-1', JSON.stringify(x)), { service, rang, graine: 5 });
  await page.goto(`http://localhost:${srv.address().port}/cantine-des-monstres/`); await toucher('#go'); await page.waitForSelector('#suite:visible'); const t = await dit(); await page.waitForTimeout(500); if (vues) await page.screenshot({ path: `${vues}/dialogue-${quoi}-${service}${rang}.png` });
  verif(await page.evaluate(() => { const b = document.querySelector('#suite').getBoundingClientRect(), l = [], w = document.createTreeWalker(document.querySelector('#dit'), 4); while (w.nextNode()) { const r = document.createRange(); r.selectNodeContents(w.currentNode); l.push(...r.getClientRects()); } return b.right <= innerWidth && b.bottom <= innerHeight && b.width > 20 && l.length > 0 && ![...document.querySelectorAll('#suite > *')].map(e => e.getBoundingClientRect()).some(v => v.width && l.some(x => x.right > v.left && x.left < v.right && x.bottom - 4 > v.top)); }), `${n} triangle dans l'écran, sans cacher le texte`);
  await page.waitForTimeout(6000); verif(await dit() === t && !await page.locator('.trou').count(), `${n} six secondes plus tard, le dialogue est toujours là`);
  if (await page.locator('#dit .mot').count()) { await toucher('#dit .mot'); verif(await page.locator('#motBulle').isVisible() && await dit() === t, `${n} toucher un mot l'explique sans passer à la suite`); await toucher('#motBulle'); verif(!await page.locator('#motBulle').isVisible() && await dit() === t, `${n} le toucher suivant ferme l'explication`); }
  if (!doigt && rang) await page.keyboard.press('Enter'); else { await toucher('.bulle', coin); await toucher('.bulle', coin); }
  await page.waitForSelector('.trou'); const u = await dit(); verif(u !== t && !await page.locator('#suite').isVisible() && !await page.evaluate(() => document.querySelector('#poste').inert), `${n} ${!doigt && rang ? 'touche Entrée' : 'bulle touchée'} : la suite arrive`);
  await page.waitForTimeout(500); await toucher('.bulle', coin); verif(await dit() === u && await page.locator('.trou.plein').count() === 0, `${n} hors dialogue, toucher la bulle ne fait rien`); await page.close();
}));
console.log(quoi, ko ? ko + ' problème(s)' : 'tout va bien'); await nav.close(); srv.close(); process.exit(ko ? 1 : 0);
