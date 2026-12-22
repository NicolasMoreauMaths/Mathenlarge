#!/usr/bin/env node
/* Lance tous les tests des devoirs maison, dans l'ordre, et donne un verdict par suite.

     node scripts/tests-dm/lancer.js            toutes les suites
     node scripts/tests-dm/lancer.js 02         seulement les suites dont le nom commence par 02
     node scripts/tests-dm/lancer.js 23 26      plusieurs suites
     node scripts/tests-dm/lancer.js --detail   affiche aussi chaque contrôle réussi

   Une suite est réussie quand elle se termine par « TOUT EST BON » sans aucune ligne « ECHEC ».
   Voir LISEZMOI.md pour le détail. */
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { demarrer } = require('./outils');

const ICI = __dirname;
const args = process.argv.slice(2), detail = args.indexOf('--detail') >= 0, filtres = args.filter(a => a[0] !== '-');
const toutes = fs.readdirSync(ICI).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const suites = toutes.filter(f => !filtres.length || filtres.some(x => f.indexOf(x) === 0));
/* Certaines suites réutilisent un fichier produit par une suite précédente (un devoir envoyé, par exemple) :
   quand on n'en lance qu'une partie, on garde le dossier de travail tel quel. */
if (!filtres.length) fs.rmSync(path.join(ICI, '.tmp'), { recursive: true, force: true });

function lancer(fichier, base) {
  return new Promise(function (fini) {
    const debut = Date.now(); let sortie = '';
    const p = spawn(process.execPath, [path.join(ICI, fichier)], { env: Object.assign({}, process.env, { DM_BASE: base }) });
    const minuterie = setTimeout(function () { sortie += '\nECHEC : la suite ne répond plus après 8 minutes, elle a été arrêtée.'; p.kill('SIGKILL'); }, 8 * 60 * 1000);
    p.stdout.on('data', d => { sortie += d; }); p.stderr.on('data', d => { sortie += d; });
    p.on('close', function (code) {
      clearTimeout(minuterie);
      const lignes = sortie.split('\n').filter(l => !/agent-proxy|cdn\.jsdelivr\.net|api\.emailjs\.com|If a host that you know|Use the Read tool/.test(l));
      const echecs = lignes.filter(l => /^\s*(ECHEC|ECHECS|PAGEERROR|CONSOLE|NOTE)\b|Error:/.test(l));
      const bon = code === 0 && /TOUT EST BON/.test(sortie) && !lignes.some(l => /^\s*ECHEC\b/.test(l));
      fini({ fichier, bon, echecs, lignes, duree: Math.round((Date.now() - debut) / 1000) });
    });
  });
}

(async function () {
  if (!suites.length) { console.log('Aucune suite ne correspond à : ' + filtres.join(', ') + '\nSuites disponibles :\n  ' + toutes.join('\n  ')); process.exit(1); }
  const { base, fermer } = await demarrer();
  console.log('Tests des devoirs maison — ' + suites.length + ' suite' + (suites.length > 1 ? 's' : '') + ' (site servi sur ' + base + ')\n');
  const bilan = [];
  for (const f of suites) {
    if (process.stdout.isTTY) process.stdout.write('  … ' + f + '\r');
    const r = await lancer(f, base); bilan.push(r);
    console.log((r.bon ? '  ✓ ' : '  ✗ ') + f.padEnd(42) + String(r.duree).padStart(4) + ' s');
    if (detail) console.log(r.lignes.map(l => '        ' + l).join('\n'));
    else if (!r.bon) console.log((r.echecs.length ? r.echecs : r.lignes.slice(-12)).map(l => '        ' + l.slice(0, 400)).join('\n'));
  }
  fermer();
  const rates = bilan.filter(r => !r.bon), total = bilan.reduce((t, r) => t + r.duree, 0);
  console.log('\n' + (rates.length ? rates.length + ' suite' + (rates.length > 1 ? 's' : '') + ' en échec : ' + rates.map(r => r.fichier).join(', ')
    : 'TOUT EST BON — ' + bilan.length + ' suite' + (bilan.length > 1 ? 's' : '')) + ' (' + Math.floor(total / 60) + ' min ' + (total % 60) + ' s)');
  process.exit(rates.length ? 1 : 0);
})();
