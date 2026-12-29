// Joue les 36 trous dans le vrai navigateur : bonne réponse du premier coup, puis réponse fausse et putter.
// node tests/partie.mjs <classe> <pc|tel> [premier] [dernier]   (serveur du site sur le port 8123)
import { createRequire } from 'module'; const { chromium } = createRequire('/')('playwright');
const [, , c, ecran, i0 = 1, i1 = 9] = process.argv, tel = ecran === 'tel', b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: tel ? { width: 375, height: 760 } : { width: 1280, height: 720 }, hasTouch: !!tel, isMobile: !!tel, deviceScaleFactor: tel ? 1 : .5 }); let err = 0;
p.on('pageerror', e => { err++; console.log('ERREUR', e.message); }); p.on('console', m => m.type() === 'error' && !/404/.test(m.text()) && console.log('console', m.text()));
await p.goto('http://localhost:8123/mini-golf/?essai'); await p.waitForFunction(() => !document.querySelector('#charge'), null, { timeout: 60000 });
const poser = async pts => { for (let i = 0; i < pts.length; i++) { await p.waitForTimeout(tel ? 1300 : 700); await p.click(`[data-f="${i}"]`); const q = await p.evaluate(g => jeu.scene.projeter(g, 0), pts[i]); await p.mouse.click(q[0], q[1]); const f = await p.evaluate(i => jeu.fantomes[i], i); if (!f || f[0] !== pts[i][0] || f[1] !== pts[i][1]) console.log('  fantôme posé en', f, 'au lieu de', pts[i]); } };
const taper = async v => { if (tel) for (const k of v) await p.click(`[data-t="${k}"]`); else await p.fill('#v', v); };
await p.evaluate(c => { jeu.partir(c, 'parcours'); jeu.scene.vite = 6; }, c);
for (let i = i0 - 1; i < i1; i++) for (const bon of [false, true]) {
  await p.evaluate(i => { jeu.P.k = i; jeu.trou(); }, i);
  const T = await p.evaluate(() => { const t = jeu.T; return { vise: t.vise, long: t.long, images: t.images, force: t.force, angle: t.angle * 180 / Math.PI, erreurs: t.erreurs, nom: t.nom }; });
  const deborde = await p.evaluate(() => { const q = document.querySelector('#pupitre'); return q.scrollWidth > q.clientWidth + 1 || q.scrollHeight > q.clientHeight + 1 ? `déborde ${q.scrollWidth - q.clientWidth} / ${q.scrollHeight - q.clientHeight}` : ''; }); if (deborde) console.log('  ', T.nom, deborde);
  if (T.vise === 'image') await poser(bon || T.long === 'calcul' ? T.images : T.images.map(q => [q[0] - 1, q[1]]));
  const ch = await p.evaluate(() => !!jeu.champ()); if (ch) await taper(String(Math.round((bon ? (T.vise === 'angle' ? T.angle : T.force) : (T.erreurs[0]?.v ?? T.force / 2)) * 10) / 10).replace('.', ','));
  await p.click('#b-frapper'); await p.waitForFunction(() => jeu.phase === 'putt' || jeu.phase === 'fini', null, { timeout: 30000 });
  const e = await p.evaluate(() => ({ f: jeu.fini, m: jeu.message, ph: jeu.phase }));
  if (bon) console.log(e.f === 3 ? 'ok  ' : 'NON ', T.nom, e.f === 3 ? '' : JSON.stringify(e));
  else { console.log('faux', T.nom, '→', e.m); if (e.ph !== 'putt') { console.log(e.f === 1 ? '  (coup de chance)' : '  NON : le faux est rentré'); continue; }
    if (i % 3 === 0) { const q = await p.evaluate(() => { const s = jeu.scene, a = Math.atan2(jeu.T.trou[1] - jeu.pos[1], jeu.T.trou[0] - jeu.pos[0]); return [s.projeter(jeu.pos, .1), s.projeter([jeu.pos[0] - Math.cos(a) * 1.5, jeu.pos[1] - Math.sin(a) * 1.5], 0)]; }); await p.mouse.move(...q[0]); await p.mouse.down(); await p.mouse.move(...q[1], { steps: 4 }); await p.mouse.up(); await p.waitForFunction(() => jeu.phase !== 'roule', null, { timeout: 30000 }); const n = await p.evaluate(() => jeu.coups); if (n !== 2) console.log('  NON : putt non compté', n); }
    else { await p.click('#b-refaire'); if (await p.evaluate(() => jeu.phase) !== 'calcul') console.log('  NON : refaire'); } }
}
console.log(c, ecran, 'étoiles', await p.evaluate(c => jeu.x.etoiles[c].join(''), c), 'erreurs', err); await b.close();
