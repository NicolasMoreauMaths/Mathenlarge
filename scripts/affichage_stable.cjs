// Exerciseurs : l'écran ne bouge plus pendant l'ouverture.
// Sans cela, la page s'affiche avec une police de secours, puis se décale quand les vraies polices arrivent :
// l'élève risque de cliquer à côté.
// Écrit dans chaque *_exerciseur*.html, entre <!--affichage-stable--> et <!--/affichage-stable--> :
//  - un script court qui garde le contenu caché tant que les polices du premier écran ne sont pas prêtes
//    (ATTENTE_MAX au plus : ensuite la page s'affiche de toute façon) ;
//  - la demande immédiate de ces polices, relevées en ouvrant la page dans un navigateur.
// À relancer après avoir créé un exerciseur ou changé ses polices (demande Playwright) :
//     node scripts/affichage_stable.cjs                 tous les exerciseurs
//     node scripts/affichage_stable.cjs 4eme_ch4        seulement ceux dont le nom contient « 4eme_ch4 »
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium, devices } = require('playwright');
const RACINE = path.join(__dirname, '..'), ATTENTE_MAX = 2000;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const RE = /<!--affichage-stable-->[\s\S]*?<!--\/affichage-stable-->\n?/;
const SCRIPT = `<style>html.polices-attendues body>*{visibility:hidden!important}</style>
<script>(function(h,d){h.classList.add('polices-attendues');function voir(){h.classList.remove('polices-attendues')}setTimeout(voir,${ATTENTE_MAX});
d.addEventListener('DOMContentLoaded',function(){requestAnimationFrame(function(){d.fonts?d.fonts.ready.then(voir,voir):voir()})})})(document.documentElement,document)</script>`;

const serveur = http.createServer((q, r) => {
  const f = path.join(RACINE, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); });
});

serveur.listen(0, async () => {
  const base = `http://localhost:${serveur.address().port}/`;
  const pages = fs.readdirSync(RACINE).filter(f => /_exerciseur.*\.html$/.test(f) && f.includes(process.argv[2] || ''));
  const nav = await chromium.launch(); let changees = 0, total = 0;
  async function ouvrier() {
    let f;
    while ((f = pages.shift())) {
      const c = await nav.newContext({ ...devices['Pixel 5'], serviceWorkers: 'block' }), p = await c.newPage();
      await p.route(u => !u.href.startsWith(base), r => r.abort());
      await p.goto(base + f, { waitUntil: 'load' });
      await p.waitForTimeout(400);
      const polices = await p.evaluate(b => performance.getEntriesByType('resource').map(r => r.name)
        .filter(u => u.startsWith(b) && /\.woff2$/.test(u)).map(u => u.slice(b.length)), base);
      await c.close();
      const L = [...new Set(polices)].sort();
      const bloc = `<!--affichage-stable-->\n${SCRIPT}\n${L.map(u => `<link rel="preload" as="font" type="font/woff2" href="${u}" crossorigin>\n`).join('')}<!--/affichage-stable-->\n`;
      const avant = fs.readFileSync(path.join(RACINE, f), 'utf8');
      // Juste après la balise viewport : avant les feuilles de style
      const apres = RE.test(avant) ? avant.replace(RE, () => bloc) : avant.replace(/<meta name="viewport"[^>]*>\s*?\n/, m => m + bloc);
      if (!RE.test(apres)) console.warn('⚠ balise viewport introuvable :', f);
      total++;
      if (apres !== avant) { fs.writeFileSync(path.join(RACINE, f), apres); changees++; }
    }
  }
  await Promise.all(Array.from({ length: 8 }, ouvrier));
  console.log(`${total} exerciseurs vus, ${changees} mis à jour`);
  await nav.close(); serveur.close();
});
