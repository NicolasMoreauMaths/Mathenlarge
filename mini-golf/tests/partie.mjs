// Joue les 36 trous dans le vrai navigateur, à la main : jauge à un cran près (doit rater), puis réglage juste (doit rentrer).
// node tests/partie.mjs <classe> <pc|tel> [premier] [dernier]   (serveur du site sur le port 8123)
import { createRequire } from 'module'; const { chromium } = createRequire('/')('playwright');
const [, , c, ecran, i0 = 1, i1 = 9] = process.argv, tel = ecran === 'tel', b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: tel ? { width: 375, height: 700 } : { width: 1280, height: 720 }, hasTouch: !!tel, isMobile: !!tel, deviceScaleFactor: tel ? 1 : .5 }); let err = 0, barres = 0, frappes = 0;
p.on('pageerror', e => { err++; console.log('ERREUR', e.message); }); p.on('console', m => m.type() === 'error' && !/404/.test(m.text()) && console.log('console', m.text()));
await p.goto('http://localhost:8123/mini-golf/?essai'); await p.waitForFunction(() => !document.querySelector('#charge'), null, { timeout: 60000 });
const poser = async pts => { for (let i = 0; i < pts.length; i++) { await p.waitForTimeout(tel ? 1100 : 600); await p.click(`[data-f="${i}"]`); const q = await p.evaluate(g => jeu.scene.projeter(g, 0), pts[i]); await p.mouse.click(q[0], q[1]); const f = await p.evaluate(i => jeu.fantomes[i], i); if (!f || f[0] !== pts[i][0] || f[1] !== pts[i][1]) console.log('  NON fantôme posé en', f, 'au lieu de', pts[i]); } };
const lire = () => p.evaluate(() => jeu.v), regler = async v => {   // un premier geste sur la jauge, puis les boutons
  const z = await p.locator('.defile').boundingBox(), d = Math.max(-140, Math.min(140, v * 9)); await p.mouse.move(z.x + z.width / 2, z.y + 40); await p.mouse.down(); await p.mouse.move(z.x + z.width / 2 - d, z.y + 40, { steps: 5 }); await p.waitForTimeout(110); await p.mouse.up(); await p.waitForTimeout(60);
  if (!await lire()) console.log('  NON : la jauge ne glisse pas'); await p.evaluate(v => jeu.regle.poser(v), v + (v > .3 ? .2 : 0)); };
const juste = (T, d = 0) => T.vise === 'angle' ? Math.round(T.angle) + d * 3 : Math.round(T.force * 10 + d) / 10;
const fin = () => p.waitForFunction(() => jeu.phase !== 'roule', null, { timeout: 20000 });
await p.evaluate(c => { jeu.partir(c, 'parcours'); jeu.scene.vite = 5; }, c);
for (let i = i0 - 1; i < i1; i++) for (const bon of [false, true]) {
  await p.evaluate(i => { jeu.P.k = i; jeu.trou(); }, i);
  const T = await p.evaluate(() => { const t = jeu.T; return { vise: t.vise, long: t.long, images: t.images, force: t.force, angle: t.angle * 180 / Math.PI, nom: t.nom }; });
  if (T.vise === 'image') await poser(bon || T.long === 'calcul' ? T.images : T.images.map(q => [q[0] - 1, q[1]]));
  const deborde = await p.evaluate(() => { const q = document.querySelector('#pupitre'); return q.scrollWidth > q.clientWidth + 1 || q.scrollHeight > q.clientHeight + 1 ? `déborde ${q.scrollWidth - q.clientWidth} / ${q.scrollHeight - q.clientHeight}` : ''; }); if (deborde) console.log('  ', T.nom, deborde);
  if (await p.evaluate(() => !!jeu.champ())) { const v = juste(T, bon ? 0 : i & 1 ? 1 : -1); await regler(v); for (let k = 0; k < 9 && Math.abs(await lire() - v) > .01; k++) await p.click(`.cran[data-d="${await lire() > v ? -1 : 1}"]`); if (Math.abs(await lire() - v) > .01) console.log('  NON réglage', await lire(), v); }
  let n = 0; for (; n < 15; n++) { await p.waitForTimeout(Math.random() * 500); if (T.vise === 'fixe' && n % 2) { const q = await p.evaluate(() => jeu.scene.projeter(jeu.pos, .2)); await p.mouse.click(...q); } else await p.click('#b-frapper'); await fin(); frappes++; if (await p.evaluate(() => jeu.phase) !== 'calcul') break; barres++; }
  const e = await p.evaluate(() => ({ f: jeu.fini, m: jeu.message, ph: jeu.phase, v: jeu.v }));
  if (bon) console.log(e.f >= 2 ? 'ok  ' : 'NON ', T.nom, n + 1, 'frappe(s)', e.f >= 2 ? '' : JSON.stringify(e));
  else { console.log(e.ph === 'putt' ? 'raté' : 'NON : le faux est rentré', T.nom, '→', e.m); if (e.ph !== 'putt') continue;
    if (i % 3 === 0) { const q = await p.evaluate(() => { const s = jeu.scene, a = Math.atan2(jeu.T.trou[1] - jeu.pos[1], jeu.T.trou[0] - jeu.pos[0]); return [s.projeter(jeu.pos, .1), s.projeter([jeu.pos[0] - Math.cos(a) * .6, jeu.pos[1] - Math.sin(a) * .6], 0)]; }); await p.mouse.move(...q[0]); await p.mouse.down(); await p.mouse.move(...q[1], { steps: 4 }); await p.mouse.up(); await fin(); console.log('  au putter :', await p.evaluate(() => jeu.phase + ' ' + jeu.fini)); }
    else { await p.click('#b-refaire'); if (await p.evaluate(() => jeu.phase) !== 'calcul') console.log('  NON : refaire'); } }
}
console.log(c, ecran, 'étoiles', await p.evaluate(c => jeu.x.etoiles[c].join(''), c), 'frappes arrêtées', barres, 'sur', frappes, 'erreurs', err); await b.close();
