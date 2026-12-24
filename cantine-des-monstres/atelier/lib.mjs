// Ouvre Chromium sur l'atelier et rend une page prête à dessiner.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { execFileSync } from 'child_process';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
export const TRAVAIL = process.env.TRAVAIL;   // dossier qui contient dl/ (kits téléchargés) et outil/ (three, esbuild)
const ICI = path.dirname(new URL(import.meta.url).pathname);
export async function ouvrir() {
  const js = path.join(TRAVAIL, 'outil/rendu-' + process.pid + '.js');
  execFileSync(path.join(TRAVAIL, 'outil/node_modules/.bin/esbuild'), [path.join(ICI, 'rendu.js'), '--bundle', '--format=iife', '--outfile=' + js, '--log-level=error'], { env: { ...process.env, NODE_PATH: path.join(TRAVAIL, 'outil/node_modules') } });
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]);
    if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end('<!doctype html><body></body>'); }
    fs.readFile(path.join(TRAVAIL, u), (e, d) => { if (e) { r.statusCode = 404; r.end(); } else r.end(d); });
  }).listen(0);
  const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await nav.newPage();
  page.on('pageerror', e => console.log('ERREUR', e.message)); page.on('console', m => m.type() === 'error' && console.log('console', m.text()));
  await page.goto(`http://localhost:${srv.address().port}/`);
  await page.addScriptTag({ path: js }); await page.waitForFunction(() => window.pret);
  return { page, fermer: async () => { await nav.close(); srv.close(); fs.unlinkSync(js); } };
}
export const png = d => Buffer.from(d.split(',')[1], 'base64');
