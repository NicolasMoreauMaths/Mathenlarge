// Photographie les habitants et Plan A pour images/gens/ et images/plana.webp, à partir des modèles du jeu.
//   node src/scripts/build.ts --essai --serve, puis : node atelier/portraits.mjs (Playwright requis)
import { createRequire } from 'node:module'; import sharp from 'sharp'; import { HABITANTS, ROLES } from '../src/moteur/ville.ts';
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? '/opt/')('playwright'), ici = new URL('../images/', import.meta.url).pathname;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 600, height: 400 } }); p.on('pageerror', (e) => console.log('ERREUR', e.message));
await p.goto('http://localhost:4181/plan-b/.tmp/'); await p.waitForFunction('window.__jeu&&!document.querySelector("#charge:not(.parti)")', null, { timeout: 60000 });
const ecrire = async (u, f, c) => sharp(Buffer.from(u.split(',')[1], 'base64')).resize(c, c).webp({ quality: 88 }).toFile(ici + f);
for (const q of HABITANTS) {
  const u = await p.evaluate(([t, c]) => __jeu.monde.portrait(__jeu.monde.foule.modele(t, c), 512, t === 'jumelles' ? .43 : .47, t === 'jumelles' ? 2.75 : 2.1, t === 'jumelles' ? 0 : -.35), [ROLES[q.id], q.couleur]);
  await ecrire(u, `gens/${q.id}.webp`, 168);
}
await ecrire(await p.evaluate(() => __jeu.monde.portrait(__jeu.monde.buste(), 512, .05, 7.4, -.22)), 'plana.webp', 256); await b.close();
