/* Joue toutes les missions au clic, comme un élève, puis vérifie que les figures posées à l'œil sont refusées.
   Usage : node geogebra-6e/tests/essai.mjs [adresse du site] [dossier captures] [module qui sert GeoGebra hors ligne] */
import { createRequire } from 'module';
const require = createRequire(import.meta.url), { chromium } = require('playwright');
const [SITE = 'http://localhost:8123', CAP, ROUTE] = process.argv.slice(2);
/* gestes : [mode, [x,y]…] clics ; ['glisse', de, vers] ; [34, centre, rayon] ; fonctions des points de départ */
const S = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = (a, b, t) => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
const ang = (c, r, d) => [c[0] + r * Math.cos(d * Math.PI / 180), c[1] + r * Math.sin(d * Math.PI / 180)];
const X = (A, B, C, D) => { const r = [B[0] - A[0], B[1] - A[1]], s = [D[0] - C[0], D[1] - C[1]], t = ((C[0] - A[0]) * s[1] - (C[1] - A[1]) * s[0]) / (r[0] * s[1] - r[1] * s[0]); return L(A, B, t); };
const perp = (A, B, P, t) => [P[0] - t * (B[1] - A[1]), P[1] + t * (B[0] - A[0])];
const SOL = {
  1: [p => [['glisse', p.B, p.P]], () => [[1, [4.5, 7.8], [11.5, 5]]], p => [[15, p.A, p.B]], p => [[2, p.A, p.B, p.C, p.D]],
    p => [[5, L(p.A, p.B, .5), L(p.C, p.D, .5)]], p => [[19, p.E, p.F]],
    p => { const m = S(p.A, p.B), n = S(p.C, p.D); return [[19, p.A, p.B, p.C, p.D], [2, m, n, p.E, p.F], [5, L(m, n, .5), L(p.E, p.F, .8)]]; }],
  2: [p => [0, 60, 120, 180, 240, 300].map((a, k) => ['glisse', k ? ang(p.O, 4, a - 60) : p.B, ang(p.O, 4, a)]), p => [[34, p.L, '3']], p => [[10, p.M, p.P]],
    p => { const F = [2 * p.O[0] - p.A[0], 2 * p.O[1] - p.A[1]]; return [[2, p.A, p.O], [5, F], [15, p.A, F]]; },
    p => [[34, p.L, '5'], [34, p.M, '4'], [5, ang(p.L, 5, 150), ang(p.M, 4, 20)]],
    p => { const r = Math.hypot(p.B[0] - p.A[0], p.B[1] - p.A[1]), b = Math.atan2(p.B[1] - p.A[1], p.B[0] - p.A[0]) * 180 / Math.PI, C = ang(p.A, r, b + 60); return [[10, p.A, p.B, p.B, p.A], [5, C], [16, p.A, p.B, C, p.A]]; }],
  3: [p => { const u = [14, 2.8], k = ((p.C[0] - 1) * u[0] + (p.C[1] - 2.6) * u[1]) / (u[0] ** 2 + u[1] ** 2); return [['glisse', p.M, [1 + k * u[0], 2.6 + k * u[1]]]]; },
    p => [[4, p.C, L(p.A, p.B, .8)]], p => [[3, p.C, L(p.A, p.B, .8)]], p => [['glisse', p.A, [3, 5]]],
    p => { const D = perp(p.A, p.B, p.A, .7), C = perp(p.A, p.B, p.B, .7); return [[4, p.A, L(p.A, p.B, .5), p.B, L(p.A, p.B, .5)], [1, D], [3, D, L(p.A, p.B, .5)], [5, C], [16, p.A, p.B, C, D, p.A]]; },
    p => { const D = perp(p.A, p.B, p.A, 1), C = perp(p.A, p.B, p.B, 1); return [[4, p.A, L(p.A, p.B, .6), p.B, L(p.A, p.B, .6)], [10, p.A, p.B], [5, D], [3, D, L(p.A, p.B, .6)], [5, C], [16, p.A, p.B, C, D, p.A]]; }]
};
/* Figures justes en apparence, mais posées à l'œil ou fausses : tout doit être refusé */
const FAUX = [[1, 2, 'Segment((4,4),(11.5,7.5))'], [1, 3, 'Segment(A,B)', 'Segment(C,D)'], [1, 3, 'Line(A,B)'], [1, 4, 'T=(9.5,6.6)'], [1, 5, 'T=(7.65,6.25)'],
  [2, 1, 'Circle(L,4)'], [2, 1, 'Circle((8,6),3)'], [2, 2, 'Circle(M,sqrt(12.17))'], [2, 3, 'Segment(A,O)'], [2, 4, 'u=Circle(L,5)', 'v=Circle(M,4)', 'T=Intersect(u,v,1)'],
  [2, 5, 'Polygon(A,B,(8,7.8))'], [3, 1, 'Line(C,(7.4,6.6))'], [3, 1, 'Line(C,d_1)'], [3, 2, 'PerpendicularLine(C,d_1)'], [3, 4, 'Polygon(A,B,(10.2,10.6),(3.8,9.8))'], [3, 5, 'Polygon(A,B,(10,8),(5.6,7.6))'],
  [3, 5, 'e=PerpendicularLine(A,s_1)', 'D=Point(e)', 'f=Line(D,s_1)', 'g=PerpendicularLine(B,s_1)', 'C=Intersect(f,g)', 'Polygon(A,B,C,D)']];
let rates = 0; const dit = (ok, t) => { if (!ok) rates++; console.log(ok ? 'ok   ' : 'RATÉ ', t); };
const nav = await chromium.launch();
async function ouvrir(ctx, n) { const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => dit(false, 'erreur JS ' + n + ' ' + e.message)); await p.goto(`${SITE}/6eme_ch20_exerciseur${n}.html`); await p.waitForFunction('window.__geo6&&__geo6.api', null, { timeout: 40000 }); return p; }
const calme = async p => { await p.waitForFunction('!__geo6.occupe'); };
const taches = [];
for (const [nom, w, h] of [['pc', 1366, 768], ['tel', 390, 844]]) {
  const ctx = await nav.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', serviceWorkers: 'block' }); if (ROUTE) await require(ROUTE)(ctx);
  for (const n of [1, 2, 3]) taches.push((async () => {
    const p = await ouvrir(ctx, n);
    for (let k = 0; k < SOL[n].length; k++) {
      const t = `${nom} ${n}.${k + 1}`;
      await p.click('#verifier'); await calme(p); if (await p.evaluate(() => __geo6.reussi || !!document.querySelector('#choix button'))) dit(false, t + ' accepté sans rien faire');
      await p.locator('#carte').scrollIntoViewIfNeeded();
      const pts = await p.evaluate(() => Object.fromEntries(__geo6.G.noms('point').map(x => [x, __geo6.G.p(x)]))), r = await p.locator('#decor').boundingBox();
      const e = P => [r.x + P[0] / 16 * r.width, r.y + (1 - P[1] / 12) * r.height];
      for (const g of SOL[n][k](pts)) {
        if (g[0] === 'glisse') { await p.mouse.move(...e(g[1])); await p.waitForTimeout(60); await p.mouse.down(); for (let j = 1; j <= 8; j++) { await p.mouse.move(...e(L(g[1], g[2], j / 8))); await p.waitForTimeout(25); } await p.mouse.up(); await p.waitForTimeout(150); continue; }
        await p.evaluate(m => __geo6.api.setMode(m), g[0]);
        for (const c of g.slice(1)) {
          if (typeof c === 'string') { await p.waitForTimeout(300); await p.keyboard.type(c); await p.keyboard.press('Enter'); await p.waitForTimeout(200); }
          else { await p.mouse.move(...e(c)); await p.mouse.click(...e(c)); await p.waitForTimeout(60); }
        }
      }
      await p.evaluate(() => __geo6.api.setMode(0));
      await p.click('#verifier'); await p.waitForTimeout(50); await calme(p);
      const q = await p.evaluate(() => { const m = ACTIVITES[document.documentElement.dataset.activite].missions; const k = [...document.querySelectorAll('#etapes button')].findIndex(b => b.ariaCurrent); return m[k].question ? m[k].question.bon : -1; });
      if (q >= 0 && await p.locator('#choix button').count()) { await p.locator('#choix button').nth((q + 1) % 3).click(); await p.locator('#choix button').nth(q).click(); }
      const ok = await p.evaluate(() => __geo6.reussi);
      dit(ok, t + (ok ? '' : ' — ' + await p.locator('#dit').innerText()));
      if (CAP) await p.screenshot({ path: `${CAP}/${nom}-${n}-${k + 1}.png` });
      const deb = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (deb > 0) dit(false, t + ' déborde de ' + deb);
      if (!ok) { await p.evaluate(a => __geo6.charger(a), Math.min(k + 1, SOL[n].length - 1)); continue; }
      await p.click('#suite');
    }
    dit(await p.locator('#bilan').isVisible(), `${nom} ${n} bilan`); if (CAP) await p.screenshot({ path: `${CAP}/${nom}-${n}-bilan.png` });
  })().catch(e => dit(false, nom + n + ' ' + e.message.split('\n')[0])));
  if (nom === 'pc') taches.push((async () => {
    for (const n of [1, 2, 3]) { const p = await ouvrir(ctx, n);
      for (const [, k, ...c] of FAUX.filter(f => f[0] === n)) {
        await p.evaluate(([k, c]) => { __geo6.charger(k); c.forEach(x => __geo6.api.evalCommand(x)); return __geo6.verifier(); }, [k, c]);
        const [bad, txt] = await p.evaluate(() => [__geo6.reussi || !!document.querySelector('#choix button'), document.querySelector('#dit').innerText]);
        dit(!bad, `refusé ${n}.${k + 1} ${c.join(' ; ')} — ${txt}`);
      } }
  })());
}
await Promise.all(taches); await nav.close(); console.log(rates ? rates + ' raté(s)' : 'Tout est bon'); process.exit(rates ? 1 : 0);
