/* Fabrique la page d'essai : une copie figée de l'accueil (sans aucun script du site) + le calque.
   node semaine-maths/essai/fabriquer.js <dossier de sortie>     (Playwright doit être installé)            */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const ICI = path.resolve(__dirname, '..'), SITE = path.resolve(ICI, '..'), SORTIE = path.resolve(process.argv[2] || 'essai-calque');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };
(async () => {
  const serveur = http.createServer((q, r) => { const f = path.join(SITE, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(SITE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(ok => serveur.listen(0, '127.0.0.1', ok)); const base = `http://127.0.0.1:${serveur.address().port}/`;
  const nav = await chromium.launch(), vus = new Set(); let copie;
  for (const vue of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    const p = await (await nav.newContext({ viewport: vue })).newPage();
    p.on('response', r => { if (r.url().startsWith(base) && r.ok()) vus.add(decodeURIComponent(new URL(r.url()).pathname.slice(1))); });
    await p.clock.install({ time: new Date('2027-03-08T10:00:00+01:00') });   /* pas de déco de saison */
    await p.goto(base + 'index.html'); await p.clock.runFor(4000);
    for (let i = 0; i < 9; i++) { await p.mouse.wheel(0, 700); await p.clock.runFor(300); await p.waitForTimeout(150); }
    copie = await p.evaluate(() => {
      const c = document.body.cloneNode(true), m = c.querySelector('canvas.hero-margot-img');
      if (m) { const i = document.createElement('img'); i.className = 'hero-margot-img'; i.src = 'margot.webp'; i.alt = 'Margot, la renarde de Mathenlarge'; m.replaceWith(i); }
      c.querySelectorAll('script, link, style, noscript, canvas').forEach(x => x.remove());
      for (const e of c.querySelectorAll('*')) { for (const a of [...e.attributes]) if (/^on/i.test(a.name)) e.removeAttribute(a.name); if (e.href) e.setAttribute('href', '#'); if (e.matches('input, textarea, select')) e.disabled = true; }
      return { css: [...document.head.querySelectorAll('style')].map(s => s.textContent).join('\n'), feuilles: [...document.querySelectorAll('link[rel=stylesheet]')].map(l => l.getAttribute('href')), corps: c.innerHTML, classe: document.body.className, style: document.documentElement.getAttribute('style') || '', deco: document.documentElement.dataset.deco || '' };
    });
  }
  copie = JSON.parse(JSON.stringify(copie).split(base).join(''));   /* aucune adresse du serveur local */
  await nav.close(); serveur.close();
  fs.rmSync(SORTIE, { recursive: true, force: true });
  const poser = (de, vers) => { const f = path.join(SORTIE, vers); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.copyFileSync(de, f); };
  /* les images et les polices de la copie sont rangées dans la page elle-même */
  const integrer = (adresse, dossier) => { const f = path.posix.normalize(path.posix.join(dossier, adresse.split(/[?#]/)[0])); return vus.has(f) ? `data:${TYPES[path.extname(f)]};base64,${fs.readFileSync(path.join(SITE, f)).toString('base64')}` : adresse; };
  const feuille = (css, dossier) => css.replace(/url\((['"]?)([^'")]+)\1\)/g, (t, q, a) => /^(data:|#|https?:)/.test(a) ? t : `url("${integrer(a, dossier)}")`);
  const styles = copie.feuilles.map(f => feuille(fs.readFileSync(path.join(SITE, f), 'utf8'), path.posix.dirname(f))).concat(feuille(copie.css, '.')).join('\n');
  const corps = copie.corps.replace(/ src="([^"]+)"/g, (t, a) => a.startsWith('data:') ? t : ` src="${integrer(a, '.')}"`).replace(/url\((&quot;|')?([^'")&]+)(&quot;|')?\)/g, (t, q, a) => /^(data:|#|https?:)/.test(a) ? t : `url(${integrer(a, '.')})`);
  for (const d of ['images', 'polices']) for (const f of fs.readdirSync(path.join(ICI, d))) poser(path.join(ICI, d, f), `${d}/${f}`);
  for (const f of ['calque.js', 'calque.css', 'essai/essai.js', 'essai/essai.css']) poser(path.join(ICI, f), path.basename(f));
  fs.writeFileSync(path.join(SORTIE, 'index.html'), `<!DOCTYPE html>
<html lang="fr" data-deco="${copie.deco}" style="${copie.style.replace(/"/g, '&quot;')}">
<head>
<meta charset="utf-8">
<title>Essai du calque piraté</title>
<meta name="claude:search" content="Page d'essai en français pour la Semaine des maths : une copie de l'accueil d'un site de maths se fait pirater. L'image se déchire, le noir recouvre tout, une ombre aux yeux lumineux parle, puis on éclaire la page avec une lampe torche, on suit des traces de pattes et on règle un miroir pour rallumer une ampoule. Des boutons permettent de sauter à chaque étape. Escape game, hacker, enquête.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>${styles}</style>
<link rel="stylesheet" href="calque.css">
<link rel="stylesheet" href="essai.css">
</head>
<body class="${copie.classe}">
<div id="site">${corps}</div>
<div id="essai"><button type="button" class="ouvrir" aria-expanded="false" aria-controls="essaiListe">Étapes<i> de l’essai</i></button>
<div id="essaiListe" hidden><button type="button" data-a="arrivee">8 mars : le piratage</button><button type="button" data-a="lampe">La lampe torche</button><button type="button" data-a="enigme">L’énigme du miroir</button><button type="button" data-a="j1">9 mars</button><button type="button" data-a="j2">11 mars</button><button type="button" data-a="j3">15 mars</button><button type="button" data-a="fin">18 mars : la fin</button></div></div>
<div id="essaiMot" role="status" hidden></div>
<script src="calque.js"></script>
<script src="essai.js"></script>
</body>
</html>
`);
  console.log(SORTIE, fs.readdirSync(SORTIE).length, 'éléments');
})();
