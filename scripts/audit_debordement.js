#!/usr/bin/env node
/*
 * Audit des débordements horizontaux sur téléphone.
 *
 * Ouvre chaque page .html du site à plusieurs largeurs d'écran de téléphone
 * et signale celles qu'on peut faire glisser de gauche à droite (la page
 * est plus large que l'écran), avec les éléments responsables.
 *
 * Usage (depuis la racine du site) :
 *   npm install playwright      (une seule fois)
 *   npx playwright install chromium
 *   node scripts/audit_debordement.js                 # toutes les pages
 *   node scripts/audit_debordement.js 3eme_ch5*.html  # quelques pages
 *
 * Options :
 *   --largeurs=320,360,390,412   largeurs testées, en pixels
 *   --sans-corrections           ne pas déplier corrections et indices
 *   --json=rapport.json          enregistre aussi le rapport complet
 *   --sans-polices               n'utilise pas les polices Google Fonts
 *                                (comme un appareil hors connexion : la
 *                                police de secours peut être plus large)
 *   --miroir=dossier             sert les bibliothèques des CDN depuis un
 *                                dossier local (hors connexion)
 *
 * Le rapport lisible est écrit dans scripts/audit_debordement.txt.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const { chromium } = require('playwright');

const RACINE = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (nom, def) => {
  const a = args.find(x => x.startsWith('--' + nom + '='));
  return a ? a.split('=').slice(1).join('=') : def;
};
const LARGEURS = opt('largeurs', '320,360,390,412').split(',').map(Number);
const DEPLIER = !args.includes('--sans-corrections');
const POLICES = !args.includes('--sans-polices');
const JSON_SORTIE = opt('json', '');
const MIROIR = opt('miroir', '');
const PARALLELE = Number(opt('parallele', '6'));
const TOLERANCE = 1; // px

let pages = args.filter(a => !a.startsWith('--'));
if (pages.length === 0) pages = fs.readdirSync(RACINE).filter(f => f.endsWith('.html'));
else {
  // Petits jokers « * » acceptés même sans shell.
  pages = pages.flatMap(p => {
    if (!p.includes('*')) return [p];
    const re = new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$');
    return fs.readdirSync(RACINE).filter(f => re.test(f));
  });
}
pages = [...new Set(pages)].filter(p => !/template/i.test(p)).sort();

// --- Petit serveur statique ---------------------------------------------
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.mp3': 'audio/mpeg',
  '.wasm': 'application/wasm', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
function serveur() {
  return new Promise(ok => {
    const s = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(RACINE, p);
      if (!f.startsWith(RACINE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    s.listen(0, '127.0.0.1', () => ok(s));
  });
}

// Correspondances CDN -> dossier miroir (option --miroir).
function fichierMiroir(url) {
  if (!MIROIR) return null;
  const regles = [
    [/mathjax(?:@3|\/3\.2\.2)\/es5\/(.*)$/, 'mathjax/es5/$1'],
    [/react@18\/umd\/(.*)$/, 'react/umd/$1'],
    [/react-dom@18\/umd\/(.*)$/, 'react-dom/umd/$1'],
    [/@babel\/standalone\/(.*)$/, 'babel-standalone/$1'],
    [/three\.js\/r128\/(.*)$/, 'three/build/$1'],
  ];
  for (const [re, cible] of regles) {
    const m = url.match(re);
    if (!m) continue;
    const f = path.join(MIROIR, cible.replace('$1', m[1]));
    if (fs.existsSync(f)) return f;
  }
  return null;
}

// --- Mesure dans la page --------------------------------------------------
// Renvoie la largeur du document et les éléments « coupables » : ceux qui
// dépassent l'écran alors que leur parent, lui, tient dedans.
function mesurer(tol) {
  const W = document.documentElement.clientWidth;
  const largeur = Math.max(document.documentElement.scrollWidth, document.body ? document.body.scrollWidth : 0);
  const res = { W, largeur, coupables: [] };
  if (largeur <= W + tol) return res;
  const cache = new Map();
  const st = e => { let s = cache.get(e); if (!s) { s = getComputedStyle(e); cache.set(e, s); } return s; };
  // Un élément est « contenu » si un ancêtre le rogne ou le fait défiler,
  // ou s'il est en position fixe (il ne fait pas défiler la page).
  // Attention : un élément en position absolue n'est rogné que par les
  // ancêtres situés au niveau de son bloc conteneur ou au-dessus.
  function contenu(e) {
    let pos = st(e).position;
    if (pos === 'fixed') return true;
    for (let a = e.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) {
      const s = st(a);
      const conteneur = s.position !== 'static' || s.transform !== 'none';
      if (pos === 'absolute' && !conteneur) continue; // ne rogne pas l'élément
      if (s.overflowX !== 'visible') return true;
      if (s.position === 'fixed') return true;
      pos = s.position;
    }
    return false;
  }
  function decrire(e) {
    let d = e.tagName.toLowerCase();
    if (e.id) d += '#' + e.id;
    if (typeof e.className === 'string' && e.className.trim()) d += '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.');
    const parents = [];
    for (let a = e.parentElement; a && parents.length < 3 && a !== document.body; a = a.parentElement) {
      if (a.id) { parents.push('#' + a.id); break; }
      if (typeof a.className === 'string' && a.className.trim()) parents.push('.' + a.className.trim().split(/\s+/)[0]);
    }
    return (parents.length ? parents.reverse().join(' ') + ' > ' : '') + d;
  }
  const deborde = e => {
    const r = e.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return false;
    return r.right + window.scrollX > W + tol; // ce qui sort à gauche ne fait pas défiler
  };
  const tous = document.body.querySelectorAll('*');
  for (const e of tous) {
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'BR', 'OPTION'].includes(e.tagName)) continue;
    const s = st(e);
    if (s.display === 'none' || s.visibility === 'hidden') continue;
    if (!deborde(e)) continue;
    if (contenu(e)) continue;
    const p = e.parentElement;
    if (p && p !== document.body && deborde(p) && !contenu(p)) continue; // le parent est déjà signalé
    const r = e.getBoundingClientRect();
    const texte = (e.innerText || e.getAttribute('alt') || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    res.coupables.push({
      quoi: decrire(e),
      largeur: Math.round(r.width),
      droite: Math.round(r.right + window.scrollX),
      gauche: Math.round(r.left + window.scrollX),
      texte,
    });
    if (res.coupables.length >= 12) break;
  }
  // Texte qui sort de sa boîte (mot très long, ligne de code…).
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const rg = document.createRange(), vus = new Set();
  let t;
  while ((t = tw.nextNode()) && res.coupables.length < 12) {
    const pe = t.parentElement;
    if (!pe || vus.has(pe) || !/\S/.test(t.nodeValue) || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(pe.tagName)) continue;
    rg.selectNodeContents(t);
    if (rg.getBoundingClientRect().right + window.scrollX <= W + tol) continue;
    vus.add(pe);
    if (contenu(pe) || st(pe).display === 'none') continue;
    const q = decrire(pe) + ' (texte)';
    if (res.coupables.some(c => c.quoi === q)) continue;
    res.coupables.push({ quoi: q, largeur: Math.round(pe.getBoundingClientRect().width), texte: t.nodeValue.replace(/\s+/g, ' ').trim().slice(0, 60) });
  }
  return res;
}

// Ouvre corrections et indices comme le ferait un élève (tous à la fois).
function deplier() {
  document.querySelectorAll('.cq-panel').forEach(p => p.classList.add('open'));          // corrections.js
  document.querySelectorAll('.mi [hidden]').forEach(e => { e.hidden = false; });         // indices.js
  document.querySelectorAll('details').forEach(d => { d.open = true; });
  // Anciennes pages sans corrections.js / indices.js : blocs masqués en display:none.
  const st = document.createElement('style');
  st.textContent = ['.correction', '.correction-box', '.correction-content', '.hint-text', '.hint-content', '.solution']
    .map(c => c + ':not(.cq-on *):not(.mi *)').join(',') + '{display:block!important;}';
  document.head.appendChild(st);
}

async function auditer(contexte, base, nom) {
  const page = await contexte.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(String(e.message).slice(0, 120)));
  page.on('dialog', d => d.dismiss().catch(() => {}));
  const resultats = [];
  try {
    for (const W of LARGEURS) {
      await page.setViewportSize({ width: W, height: 800 });
      await page.goto(base + '/' + encodeURI(nom), { waitUntil: 'load', timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(800); // largeur-mobile.js agit aussi après le chargement
      // MathJax : attendre la fin de la mise en forme si présent.
      await page.evaluate(() => window.MathJax && MathJax.startup && MathJax.startup.promise).catch(() => {});
      await page.waitForTimeout(100);
      const etats = ['fermé'];
      if (DEPLIER) etats.push('corrections ouvertes');
      for (const etat of etats) {
        if (etat !== 'fermé') { await page.evaluate(deplier).catch(() => {}); await page.waitForTimeout(1000); }
        const m = await page.evaluate(mesurer, TOLERANCE).catch(e => ({ erreur: String(e) }));
        if (m.erreur) { resultats.push({ W, etat, erreur: m.erreur }); continue; }
        if (m.largeur > m.W + TOLERANCE) resultats.push({ W, etat, largeur: m.largeur, coupables: m.coupables });
      }
    }
  } finally {
    await page.close();
  }
  return { nom, resultats, erreurs };
}

(async () => {
  const s = await serveur();
  const base = 'http://127.0.0.1:' + s.address().port;
  const navigateur = await chromium.launch();
  const contexte = await navigateur.newContext({ hasTouch: true, deviceScaleFactor: 1, serviceWorkers: 'block' });
  // Rien d'extérieur ne doit ralentir l'audit (statistiques…), sauf les polices et le miroir.
  const POLICE = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
  await contexte.route(u => !u.href.startsWith(base) && !(POLICES && POLICE.test(u.href)), async route => {
    const f = fichierMiroir(route.request().url());
    if (f) return route.fulfill({ path: f });
    return route.abort();
  });
  // Pas de reprise de position ni d'état laissé par la page précédente.
  await contexte.addInitScript(() => { try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} });

  const rapport = [];
  let i = 0, fait = 0;
  async function ouvrier() {
    while (i < pages.length) {
      const nom = pages[i++];
      try { rapport.push(await auditer(contexte, base, nom)); }
      catch (e) { rapport.push({ nom, resultats: [{ erreur: String(e).slice(0, 200) }], erreurs: [] }); }
      fait++;
      if (fait % 25 === 0 || fait === pages.length) process.stderr.write(`  ${fait}/${pages.length} pages\n`);
    }
  }
  await Promise.all(Array.from({ length: Math.min(PARALLELE, pages.length) }, ouvrier));
  await navigateur.close();
  s.close();

  rapport.sort((a, b) => a.nom.localeCompare(b.nom));
  const fautifs = rapport.filter(r => r.resultats.length);
  const lignes = [];
  lignes.push(`Audit des débordements sur téléphone — ${new Date().toISOString().slice(0, 10)}`);
  lignes.push(`Largeurs testées : ${LARGEURS.join(', ')} px${DEPLIER ? ' (corrections et indices fermés puis ouverts)' : ''}, ${POLICES ? 'avec' : 'sans'} les polices Google Fonts`);
  lignes.push(`${pages.length} pages testées, ${fautifs.length} avec un débordement.`);
  lignes.push('');
  for (const r of fautifs) {
    lignes.push('■ ' + r.nom);
    // Regrouper par coupable pour un rapport court.
    const parCoupable = new Map();
    for (const x of r.resultats) {
      if (x.erreur) { lignes.push('    erreur : ' + x.erreur); continue; }
      for (const c of x.coupables) {
        const k = c.quoi;
        if (!parCoupable.has(k)) parCoupable.set(k, { c, cas: [] });
        parCoupable.get(k).cas.push(`${x.W}${x.etat === 'fermé' ? '' : '*'}`);
      }
      if (!x.coupables.length) {
        const k = '(aucun élément isolé : ' + x.largeur + ' px)';
        if (!parCoupable.has(k)) parCoupable.set(k, { c: { quoi: k, largeur: x.largeur, texte: '' }, cas: [] });
        parCoupable.get(k).cas.push(`${x.W}${x.etat === 'fermé' ? '' : '*'}`);
      }
    }
    for (const { c, cas } of parCoupable.values()) {
      lignes.push(`    ${c.quoi}  [${[...new Set(cas)].join(' ')}]  ${c.largeur} px${c.texte ? '  « ' + c.texte + ' »' : ''}`);
    }
  }
  lignes.push('');
  lignes.push('[320 360…] = largeurs d\'écran où ça dépasse ; * = seulement avec corrections/indices ouverts.');
  const sortie = path.join(__dirname, 'audit_debordement.txt');
  fs.writeFileSync(sortie, lignes.join('\n') + '\n');
  if (JSON_SORTIE) fs.writeFileSync(JSON_SORTIE, JSON.stringify(rapport, null, 1));
  console.log(`${pages.length} pages testées, ${fautifs.length} avec un débordement. Rapport : ${path.relative(process.cwd(), sortie)}`);
})();
