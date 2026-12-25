/* Outils communs aux tests des devoirs maison (voir LISEZMOI.md). */
const fs = require('fs'), path = require('path'), http = require('http');

const RACINE = path.resolve(__dirname, '..', '..');
const TMP = path.join(__dirname, '.tmp');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };

/* L'espace de correction est protégé par un mot de passe (dm-prof-acces.js), que les tests ne connaissent pas :
   seule son empreinte est dans le dépôt. Le serveur des tests sert donc ce fichier avec l'empreinte d'un mot de
   passe d'essai, et « entre » d'avance pour que les autres suites arrivent directement dans l'espace de correction.
   Pour voir l'écran du mot de passe (suite 28), on ajoute ?verrou=1 à l'adresse. */
const MOT_ESSAI = 'essai-des-tests';
function accesEssai(texte) {
  const sel = '00112233445566778899aabbccddeeff', tours = Number(/var TOURS = (\d+);/.exec(texte)[1]);
  const e = require('../mot_de_passe_prof').empreinte(MOT_ESSAI, sel, tours);
  const sorti = texte.replace(/var SEL = '[^']*';/, "var SEL = '" + sel + "';").replace(/var EMPREINTE = '[^']*';/, "var EMPREINTE = '" + e.empreinte + "';");
  if (sorti === texte) throw new Error('dm-prof-acces.js : lignes SEL / EMPREINTE introuvables');
  return "if (!/[?&]verrou=1/.test(location.search)) { try { localStorage.setItem('mel_prof_acces', '" + e.cle + "'); } catch (e) {} }\n" + sorti;
}

/* Les corrigés des vrais devoirs ne sont ni sur le site ni dans le dépôt (public) : ils sont dans la base du professeur.
   Les tests les lisent dans scripts/tests-dm/corriges/ (jamais versionné) ; un corrigé qui y manque est repris, si possible,
   de la dernière version connue de git. Sinon : bouton « Copie » de l'espace de correction (Import · sauvegarde → Corrigés). */
const CORRIGES = 'scripts/tests-dm/corriges/';
function corrigeDe(dv) {
  if (dv.corrige) return dv.corrige;
  const nom = path.basename(dv.contenu).replace('-contenu.js', '-corrige.js'), f = path.join(RACINE, CORRIGES, nom);
  if (!fs.existsSync(f)) {
    const git = a => require('child_process').execFileSync('git', a, { cwd: RACINE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    try {
      const retrait = git(['log', '-1', '--format=%H', '--diff-filter=D', '--', nom]).trim(), texte = git(['show', retrait + '^:' + nom]);
      fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, texte);
    } catch (e) { throw new Error('corrigé introuvable : copier ' + nom + ' dans ' + CORRIGES + ' (espace de correction → Import · sauvegarde → Corrigés → Copie)'); }
  }
  return CORRIGES + nom;
}
/* Côté élève, la fausse base ouvre toujours les corrigés : c'est la page qui ne doit rien demander avant la date limite. */
const FAUSSE_BASE = '/fausse-base';
function corrigeEnBase(url) {
  const id = (/\/corriges\/([\w-]+)/.exec(url) || [])[1], dv = id && devoirs().filter(d => d.id === id)[0];
  return dv ? [200, { fields: { j: { stringValue: fs.readFileSync(path.join(RACINE, dv.corrige), 'utf8') } } }] : [404, { error: { code: 404, message: 'absent' } }];
}

/* Sert le dépôt sur un port libre. Trois fichiers sont adaptés : dm-prof-acces.js (voir ci-dessus), dm-liste.js (l'espace de
   correction trouve les corrigés sans base) et compte-eleve.js (branché sur la fausse base). Rend { base, fermer }.
   Si DM_BASE est défini (c'est le cas quand on passe par lancer.js), on réutilise ce serveur. */
function demarrer() {
  if (process.env.DM_BASE) return Promise.resolve({ base: process.env.DM_BASE, fermer: function () {} });
  return new Promise(function (oui) {
    const srv = http.createServer(function (req, res) {
      let chemin = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
      if (chemin.endsWith('/')) chemin += 'index.html';
      if (chemin.indexOf(FAUSSE_BASE) === 0) { const r = corrigeEnBase(chemin); res.writeHead(r[0], { 'Content-Type': 'application/json' }); return res.end(JSON.stringify(r[1])); }
      const f = path.join(RACINE, chemin);
      if (f.indexOf(RACINE) !== 0) { res.writeHead(403); return res.end(); }
      fs.readFile(f, function (err, data) {
        if (err) { res.writeHead(404); return res.end('introuvable'); }
        if (path.basename(f) === 'dm-prof-acces.js') data = Buffer.from(accesEssai(data.toString('utf8')));
        if (chemin === '/dm-liste.js') data = Buffer.from('window.MEL_DEVOIRS = ' + JSON.stringify(devoirs()) + ';');
        if (chemin === '/compte-eleve.js') data = Buffer.from(data.toString('utf8').replace("'https://firestore.googleapis.com'", "location.origin + '" + FAUSSE_BASE + "'"));
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        res.end(req.method === 'HEAD' ? undefined : data);
      });
    });
    srv.listen(0, '127.0.0.1', function () {
      oui({ base: 'http://127.0.0.1:' + srv.address().port, fermer: function () { srv.close(); } });
    });
  });
}

/* Fichier de travail partagé entre deux tests (dossier .tmp, jamais versionné). */
function tmp(nom) { fs.mkdirSync(TMP, { recursive: true }); return path.join(TMP, nom); }
function lireTmp(nom) {
  const f = tmp(nom);
  if (!fs.existsSync(f)) {
    console.log('ECHEC : le fichier ' + nom + ' manque. Ce test réutilise le résultat d\'un test précédent :\n        lance toute la série avec « node scripts/tests-dm/lancer.js ».');
    process.exit(1);
  }
  return fs.readFileSync(f, 'utf8');
}

/* Charge, côté Node, le moteur + le contenu d'un devoir (+ son corrigé si demandé). Rend l'objet DM. */
function charger(devoir, avecCorrige) {
  ['dm-moteur.js', devoir.contenu, devoir.corrige].forEach(function (f) { delete require.cache[path.join(RACINE, f)]; });
  delete globalThis.MelDM;
  require(path.join(RACINE, 'dm-moteur.js'));
  require(path.join(RACINE, devoir.contenu));
  if (avecCorrige) require(path.join(RACINE, devoir.corrige));
  return globalThis.MelDM;
}

/* La liste des devoirs du site (dm-liste.js), lue côté Node ; devoirs() y ajoute où trouver chaque corrigé. */
function listeDuSite() {
  const bac = {};
  new Function('window', fs.readFileSync(path.join(RACINE, 'dm-liste.js'), 'utf8'))(bac);
  return bac.MEL_DEVOIRS;
}
function devoirs() { return listeDuSite().map(d => Object.assign({}, d, { corrige: corrigeDe(d) })); }
function devoir(id) { return devoirs().filter(function (d) { return d.id === id; })[0]; }
/* Nombre de questions d'un devoir : les tests ne le recopient pas, ils le lisent dans le devoir. */
function nbQuestions(id) { return charger(devoir(id)).QUESTIONS.length; }

/* Le « devoir d'essai » : un tout petit devoir rangé avec les tests (dossier devoir-essai/), jamais publié.
   Il prouve que le moteur fait tourner autre chose que le DM n°2 et sert de second devoir dans les tests. */
const ESSAI = { id: 'dm_essai', nom: 'DM d\'essai', niveau: '3e', theme: 'Priorités et carrés',
  page: 'scripts/tests-dm/devoir-essai/essai-eleve.html', contenu: 'scripts/tests-dm/devoir-essai/essai-contenu.js', corrige: 'scripts/tests-dm/devoir-essai/essai-corrige.js' };
/* À servir à la place de dm-liste.js pour que l'espace de correction connaisse aussi le devoir d'essai :
     await contexte.route(/\/dm-liste\.js/, r => r.fulfill({ contentType: 'application/javascript', body: LISTE_AVEC_ESSAI })); */
const LISTE_AVEC_ESSAI = 'window.MEL_DEVOIRS = ' + JSON.stringify([ESSAI].concat(devoirs())) + ';';

/* La vraie bibliothèque EmailJS (copie jointe aux tests) : seul le serveur api.emailjs.com est simulé. */
const EMAILJS = fs.readFileSync(path.join(__dirname, 'vendor', 'emailjs-browser-4.4.1.min.js'), 'utf8');
/* Fausse bibliothèque : capte les paramètres de l'envoi sans rien envoyer. */
const FAUX_EMAILJS = 'window.emailjs={init(){},send(s,t,params){window.__capte(params);return Promise.resolve({status:200,text:"OK"});}};';

/* Au premier « Envoyer » sans code personnel, la page demande le code : ces tests répondent « Je n'ai pas mon code ». */
async function sansCode(page) { if (await page.locator('#rappelCode').isVisible()) await page.click('#rappelSans'); }

/* Compteur d'échecs + conclusion normalisée (« TOUT EST BON » ou « ECHECS : n »). */
function suivi() {
  const s = { ko: 0, errs: [] };
  s.ok = function (cond, message) { if (!cond) { s.ko++; console.log('ECHEC ' + message); } return !!cond; };
  s.dit = function (cond, message) { console.log((cond ? 'ok    ' : 'ECHEC ') + message); if (!cond) s.ko++; return !!cond; };
  s.ecoute = function (page) {
    page.on('pageerror', function (e) { s.errs.push('PAGEERROR ' + e.message); });
    page.on('console', function (m) { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) s.errs.push('CONSOLE ' + m.text()); });
  };
  s.fin = function () {
    if (s.errs.length) { console.log(s.errs.join('\n')); s.ko += s.errs.length; } else console.log('aucune erreur JavaScript');
    console.log(s.ko ? 'ECHECS : ' + s.ko : 'TOUT EST BON');
    process.exitCode = s.ko ? 1 : 0;
  };
  return s;
}

module.exports = { RACINE, MOT_ESSAI, demarrer, sansCode, tmp, lireTmp, charger, listeDuSite, devoirs, devoir, nbQuestions, ESSAI, LISTE_AVEC_ESSAI, EMAILJS, FAUX_EMAILJS, suivi };
