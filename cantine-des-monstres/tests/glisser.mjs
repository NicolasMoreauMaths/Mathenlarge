// Le geste de glisser, au doigt ou à la souris, en visant mal exprès :  node tests/glisser.mjs tel|petit|couche|pc [dossier des captures]
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const quoi = process.argv[2] || 'tel', vues = process.argv[3], R = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const T = { html: 'text/html', css: 'text/css', js: 'text/javascript', webp: 'image/webp', mp3: 'audio/mpeg', woff2: 'font/woff2', svg: 'image/svg+xml' };
const srv = http.createServer((q, r) => fs.readFile(path.join(R, q.url.split('?')[0].replace(/\/$/, '/index.html')), (e, d) => { r.setHeader('content-type', T[q.url.split('.').pop()] || 'text/html'); if (e) r.statusCode = 404; r.end(d); })).listen(0);
const E = { tel: [390, 760], petit: [360, 560], couche: [800, 360], pc: [1366, 650] }[quoi], doigt = quoi !== 'pc';
const nav = await chromium.launch(), page = await nav.newPage({ viewport: { width: E[0], height: E[1] }, hasTouch: doigt, isMobile: doigt }), cdp = await page.context().newCDPSession(page);
let ko = 0; const verif = (ok, n) => { if (!ok) ko++; console.log(ok ? '  oui' : '  NON', n); }; page.on('pageerror', e => verif(false, e.message)); page.setDefaultTimeout(9000);
const vue = async n => { if (vues) await page.screenshot({ path: `${vues}/geste-${quoi}-${n}.png` }); };
const tact = (type, x, y) => doigt ? cdp.send('Input.dispatchTouchEvent', { type: { bas: 'touchStart', bouge: 'touchMove', haut: 'touchEnd' }[type], touchPoints: type === 'haut' ? [] : [{ x, y }] }) : type === 'bas' ? page.mouse.move(x, y).then(() => page.mouse.down()) : type === 'bouge' ? page.mouse.move(x, y) : page.mouse.up();
const boite = l => l.first().boundingBox();
// Glisse a vers (x, y), photo avant de lâcher
const glisser = async (a, x, y, photo) => { const p = await boite(a), x0 = p.x + p.width / 2, y0 = p.y + p.height / 2; await tact('bas', x0, y0); for (let i = 1; i <= 8; i++) await tact('bouge', x0 + (x - x0) * i / 8, y0 + (y - y0) * i / 8); await page.waitForTimeout(200); if (photo) await vue(photo); await tact('haut'); await page.waitForTimeout(450); };
const etq = t => page.locator('.etiquette', { hasText: t }), pleins = () => page.locator('.trou.plein').count(), restes = () => page.locator('.fantome:not(.demo), .parti').count();
await page.addInitScript(() => localStorage.setItem('cantine-des-monstres-1', JSON.stringify({ service: 2, rang: 1 })));
await page.goto(`http://localhost:${srv.address().port}/cantine-des-monstres/`); await page.click('#go'); await page.click('#suite'); await page.waitForSelector('.trou'); await page.waitForTimeout(400);
const e = await boite(etq('le prix (en')), t = await boite(page.locator('.trou')); verif(Math.abs(e.width - t.width) < 1 && Math.abs(e.height - t.height) < 1, `case ${Math.round(t.width)} × ${Math.round(t.height)}, étiquette ${Math.round(e.width)} × ${Math.round(e.height)}`);
await glisser(etq('le prix (en'), e.x + e.width / 2 + 14, e.y + e.height / 2 + 12); 
await page.evaluate(() => document.querySelectorAll('.demo').forEach(x => x.remove()));
verif(await pleins() === 0, 'petit mouvement sur place : rien ne se remplit');
const p = await boite(page.locator('.papier'));
await glisser(etq('le prix (en'), p.x + 40, p.y + 25, '1-tient'); verif(await pleins() === 1, 'lâchée en haut de la feuille, loin de la case : elle y va quand même');
const v = page.locator('.trou:not(.plein)'), b = await boite(v); const faux = etq(await page.evaluate(() => [...document.querySelectorAll('.etiquette:not(.usee)')].map(x => x.textContent).find(x => !x.startsWith('le volume de jus')))); await glisser(faux, b.x + 10, b.y + b.height); verif(await pleins() === 1, 'mauvaise étiquette : la case reste vide'); verif(await restes() === 0 && +await faux.evaluate(x => getComputedStyle(x).opacity) === 1, 'elle est revenue à sa place');
await vue('2-une-case'); await glisser(etq('le volume de jus'), b.x + b.width / 2, b.y + b.height / 2 + 25, '3-case'); verif(await pleins() === 2, 'bonne étiquette lâchée au bord de la case');
await page.waitForSelector('.plats'); await page.waitForTimeout(400);
const o = await boite(page.locator('.outil').nth(2)), plat = page.locator('.plat'); await glisser(plat, o.x + o.width / 2, o.y + o.height + (doigt ? 32 : 10), '4-lot'); verif(await page.locator('.dedans').count() === 1, 'lot lâché sous le panier : il y entre'); await vue('5-panier'); verif(await restes() === 0, 'rien ne traîne à l\'écran');
const q = await boite(plat); await glisser(plat, q.x + q.width / 2 + 90, Math.min(E[1] - 8, q.y + q.height + 60)); verif(await page.locator('.saisie').count() === 0 && await restes() === 0, 'lot lâché dans le vide : il revient');
console.log(quoi, ko ? ko + ' problème(s)' : 'tout va bien'); await nav.close(); srv.close(); process.exit(ko ? 1 : 0);
