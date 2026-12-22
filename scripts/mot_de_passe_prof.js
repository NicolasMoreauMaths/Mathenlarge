/* Change le mot de passe de l'espace de correction (dm-prof.html).

       node scripts/mot_de_passe_prof.js

   Le script demande le nouveau mot de passe, puis réécrit dans dm-prof-acces.js
   les deux lignes SEL et EMPREINTE. Le mot de passe lui-même n'est écrit nulle part.
   Après la mise en ligne, chaque appareil redemandera le nouveau mot de passe. */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), readline = require('readline');
const FICHIER = path.resolve(__dirname, '..', 'dm-prof-acces.js');

/* Le même calcul que dans la page : PBKDF2/SHA-256 → clé, puis SHA-256(clé) → empreinte. */
function empreinte(motDePasse, sel, tours) {
  const cle = crypto.pbkdf2Sync(Buffer.from(motDePasse, 'utf8'), Buffer.from(sel, 'hex'), tours, 32, 'sha256');
  return { cle: cle.toString('hex'), empreinte: crypto.createHash('sha256').update(cle).digest('hex') };
}
function reglages(texte) {
  const tours = /var TOURS = (\d+);/.exec(texte);
  if (!tours) throw new Error('ligne « var TOURS = … » introuvable dans dm-prof-acces.js');
  return { tours: Number(tours[1]) };
}
function ecrire(motDePasse) {
  let texte = fs.readFileSync(FICHIER, 'utf8');
  const sel = crypto.randomBytes(16).toString('hex'), e = empreinte(motDePasse, sel, reglages(texte).tours);
  const avant = texte;
  texte = texte.replace(/var SEL = '[^']*';/, "var SEL = '" + sel + "';").replace(/var EMPREINTE = '[^']*';/, "var EMPREINTE = '" + e.empreinte + "';");
  if (texte === avant || !texte.includes(sel) || !texte.includes(e.empreinte)) throw new Error('lignes SEL / EMPREINTE introuvables dans dm-prof-acces.js');
  fs.writeFileSync(FICHIER, texte);
}

module.exports = { empreinte };
if (require.main === module) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: false });
  process.stdout.write('Nouveau mot de passe de l\'espace de correction : ');
  rl.once('line', function (ligne) {
    rl.close();
    const mot = ligne.trim();
    if (mot.length < 6) { console.log('\nMot de passe trop court (6 caractères au moins) : rien n\'a été changé.'); process.exit(1); }
    ecrire(mot);
    console.log('\nC\'est fait : dm-prof-acces.js est à jour (' + mot.length + ' caractères). Il reste à mettre le site en ligne.');
  });
}
