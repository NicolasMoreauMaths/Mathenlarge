/* node tableur/tests/progression.mjs [5e|4e|3e] — compte, mission par mission, les idées et les gestes jamais rencontrés avant.
   Règle : jamais plus d'une nouveauté par mission, et celle-ci est annoncée par le champ « neuf ». */
import { modeleComplet } from '../controle.js';
import { plage, lire, estFormule, nom } from '../formules.js';
globalThis.document = { createElement: () => ({ append() {}, setAttribute() {}, getContext: () => ({}), classList: { toggle() {} } }) }; globalThis.Image = class { addEventListener() {} };
/* ce qu'une formule montre à l'élève */
function dansFormule(f, S) {
  const t = f.replace(/"[^"]*"/g, '""'); S.add('formule'); const sans = t.slice(1).replace(/(ALEA\.ENTRE\.BORNES|NB\.SI)/g, s => s.replace(/\./g, '_')); let n = 0;
  for (const [k, r] of [['+', /\+/g], ['−', /-/g], ['*', /\*/g], ['/', /\//g], ['^', /\^/g]]) { const c = (sans.match(r) || []).length; if (c) S.add(k); if (c) n++; }
  if (n > 1) S.add('deux opérations'); if (/(^|[^A-Z_])\(/.test(sans)) S.add('parenthèses'); for (const m of sans.matchAll(/([A-Z_]{2,})\(/g)) S.add(['MAX', 'MIN'].includes(m[1]) ? 'MAX et MIN' : m[1]);
  if (/\$[A-Z]\$\d/.test(t)) S.add('$'); if (/\$[A-Z]\d|(^|[^$A-Z])[A-Z]\$\d/.test(t)) S.add('$ à moitié');
}
/* les prérequis de même famille : on ne compte pas deux fois « lire SOMME » et « la fonction SOMME » */
export function gestes(m) {
  const S = new Set(); let cel = {}; const poser = f => { cel = {}; f.l.forEach((lg, i) => lg.forEach((v, j) => { if (v !== '' && v != null) cel[nom(j + 1, i + 1)] = v; })); if (!(f.cachees || []).length) montrer(); }, montrer = () => m.nu || Object.values(cel).filter(estFormule).forEach(f => dansFormule(f, S));
  if (m.feuille) poser(m.feuille);
  const E = m.etapes.flatMap(e => e.t === 'serie' ? Array.from({ length: e.n * 4 }, (_, k) => e.cree(k % e.n)) : [{ etape: e }]);
  for (const { feuille, etape: e } of E) {
    if (feuille) poser(feuille); if (e.depart) { Object.assign(cel, e.depart); Object.values(e.depart).filter(estFormule).filter(f => !/[×;,²]/.test(f)).forEach(f => dansFormule(f, S)); }
    if (typeof e.q === 'string') for (const f of e.q.match(/=[A-Z$\d(][A-Z$\d(.,)+\-*/;:^<>="a-z]*[A-Z\d)]/g) || []) dansFormule(f, S);
    if (e.t === 'clic') S.add(e.confirme ? 'boîte du nom' : 'choisir une case');
    if (e.t === 'tete') S.add(/\d/.test(e.bon) ? 'ligne' : 'colonne'); if (e.t === 'nom') S.add('écrire un nom de case');
    if (e.t === 'remplir') for (const [r, v] of Object.entries(e.en)) S.add(cel[r] !== undefined ? 'corriger une case' : typeof v === 'string' ? 'écrire un mot' : [].concat(e.libre).flatMap(z => plage(z)).filter(c => cel[c] === undefined).length > Object.keys(e.en).length ? 'choisir la case à remplir' : 'écrire un nombre');
    if (e.t === 'donnee') S.add('corriger une case'); if (e.t === 'trous') { S.add('compléter une formule'); dansFormule(Object.values(e.en)[0], S); }
    if (e.t === 'prevoir') S.add('écrire la formule recopiée'); if (e.t === 'plage') S.add('sélectionner une plage'); if (e.t === 'graphique') S.add('graphique').add('graphique ' + e.sorte);
    if (e.t === 'formule') { const Z = Object.keys(e.en).map(plage); if (!e.glisse && !Object.keys(e.en).every(z => [].concat(e.libre || []).flatMap(x => plage(x)).some(s => cel[s] !== undefined))) S.add('écrire une formule'); Object.values(e.en).forEach(f => dansFormule(f, S));
      for (const P of Z) { const a = lire(P[0]), b = lire(P[P.length - 1]), src = e.source || [].concat(e.libre || [])[0]; if (a.l !== b.l && a.c === b.c || (src && lire(src.split(':')[0]).l < a.l && lire(src.split(':')[0]).c === a.c)) S.add('recopier en colonne'); if (a.c !== b.c && a.l === b.l || (src && lire(src.split(':')[0]).c < a.c && lire(src.split(':')[0]).l === a.l)) S.add('recopier en ligne'); if (a.c !== b.c && a.l !== b.l) S.add('recopier en bloc'); }
      Object.assign(cel, modeleComplet(e.en)); }
    if (e.t === 'remplir') Object.assign(cel, e.en); if (e.apres) { Object.assign(cel, e.apres); Object.values(e.apres).filter(estFormule).forEach(f => dansFormule(f, S)); }
  }
  return S;
}
/* ce qui va toujours ensemble : une seule nouveauté */
const ENSEMBLE = [['formule', '+'], ['deux opérations', 'parenthèses'], ['écrire un nombre', 'choisir la case à remplir', 'corriger une case'], ['écrire une formule', 'compléter une formule'], ['graphique', 'graphique barres', 'graphique courbe']];
let ko = 0; const voulues = process.argv[2] ? [process.argv[2]] : ['5e', '4e', '3e'];
for (const cl of voulues) {
  const { CHAPITRES } = await import(`../missions-${cl}.js`), vus = new Set(); let i = 0, avec = 0;
  for (const ch of CHAPITRES) { console.log(`\n${cl} — ${ch.titre}`); for (const m of ch.missions) { i++; const g = [...gestes(m)], n = g.filter(x => !vus.has(x)); g.forEach(x => vus.add(x));
    const fam = (ENSEMBLE.find(e => n.length > 1 && n.every(x => e.includes(x))) ? n.slice(0, 1) : n), trop = fam.length > 1, tu = n.length && !m.neuf; if (m.neuf) avec++; if (trop || tu) ko++;
    console.log(`${String(i).padStart(3)} ${m.id} ${trop ? 'TROP ' : tu ? 'MUET ' : '     '}${m.titre.padEnd(34)} ${(m.neuf || '— entraînement').padEnd(52)} ${n.join(' | ')}`); } }
  console.log(`${cl} : ${i} missions, ${avec} avec une nouveauté, ${i - avec} d'entraînement`);
}
console.log(ko ? `\n${ko} à revoir` : '\nprogression : une nouveauté au plus par mission'); process.exitCode = ko ? 1 : 0;
