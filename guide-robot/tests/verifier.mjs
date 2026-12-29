/* node guide-robot/tests/verifier.mjs — chaque niveau est-il faisable, avec les blocs et les limites donnés ? */
import { NIVEAUX } from '../niveaux.js';
import { N5 } from '../niveaux5.js';
import { jouer, lireTerrain, compter, visiter, trous, labyrinthe, erreurClassique } from '../moteur.js';
import SOL from './solutions.mjs';
let ko = 0, n = 0; const err = (id, m) => { ko++; console.log('✗', id, m); };
const J = JSON.stringify, ids = new Set();
const noms = p => { const s = new Set(), val = x => { if (!x || typeof x !== 'object') return; s.add(x.t === 'var' ? x.v : x.t); val(x.a); val(x.b); }; visiter(p, b => { s.add(b.t); val(b.c); val(b.n); val(b.x); }); return s; };
/* la solution ne diffère-t-elle du départ que dans les cases vides ? */
function complete(d, s) {
  if (d === null) return s != null;
  if (d && d.t === 'trou') return !!s;
  if (Array.isArray(d)) return Array.isArray(s) && d.length === s.length && d.every((x, i) => complete(x, s[i]));
  if (typeof d === 'object') return s && typeof s === 'object' && Object.keys(d).every(k => complete(d[k], s[k])) && Object.keys(s).length === Object.keys(d).length;
  return d === s;
}
/* corriger : recherche en largeur sur les gestes (supprimer, insérer, déplacer, changer un nombre) */
const copie = o => JSON.parse(J(o));
function* gestes(p, blocs) {
  const listes = q => { const L = [q]; visiter(q, b => { if (b.body) L.push(b.body); if (b.sinon) L.push(b.sinon); }); return L; };
  const nl = listes(p).length;
  for (let i = 0; i < nl; i++) for (let j = 0; j < listes(p)[i].length; j++) {
    const q = copie(p), l = listes(q), [b] = l[i].splice(j, 1); yield q;
    const m = listes(q).length; for (let k = 0; k < m; k++) for (let z = 0; z <= listes(q)[k].length; z++) { const r = copie(q); listes(r)[k].splice(z, 0, copie(b)); yield r; }
  }
  for (let i = 0; i < nl; i++) for (let j = 0; j <= listes(p)[i].length; j++) for (const t of blocs.filter(b => ['av', 'ga', 'dr'].includes(b))) { const q = copie(p); listes(q)[i].splice(j, 0, { t }); yield q; }
  const L = []; visiter(p, () => L.push(1));
  for (let i = 0; i < L.length; i++) for (const k of ['n', 'x']) for (let v = -3; v <= 10; v++) { const q = copie(p); let z = 0, fait = false; visiter(q, b => { if (z++ === i && typeof b[k] === 'number' && b[k] !== v) { b[k] = v; fait = true; } }); if (fait) yield q; }
}
const reussit = (p, T) => T.every(t => jouer(p, t).issue === 'gagne');
for (const [cl, chs] of Object.entries({ '5e': N5, ...NIVEAUX })) for (const ch of chs) for (const l of ch.niveaux) {
  n++; if (ids.has(l.id)) err(l.id, 'identifiant en double'); ids.add(l.id);
  if (l.manche) {
    for (let i = 0; i < 150; i++) {
      const x = l.manche(), m = lireTerrain(x.terrain), s = jouer(x.prog, m);
      if (trous(x.prog)) err(l.id, 'case vide dans une manche');
      if (l.mode === 'boite') { if (s.issue !== 'fin' || !Number.isInteger(s.boites[x.v])) err(l.id, 'boîte ' + J(s.boites)); }
      else if (!['fin', 'gagne'].includes(s.issue)) err(l.id, s.issue);
      if (x.champs && (x.champs.length < 2 || !x.champs.every(Number.isInteger))) err(l.id, 'cases ' + J(x.champs));
      if (x.calcul && x.progs) { const f = p => [2, 3, 7, 11].map(k => jouer(p, { g: ['v'], n: [[0, 0, k]] }).dit).join(), F = x.progs.map(f); if (F.filter(y => y === F[x.bon]).length > 1) err(l.id, 'deux bonnes réponses'); const t = x.calcul.slice(1, 3).reduce((v, s) => { const k = +s.match(/\d+/)[0]; return s.startsWith('Mul') ? v * k : v + k; }, 11); if (t !== +F[x.bon].split(',')[3]) err(l.id, 'le programme ne fait pas le calcul'); }
      else if (l.mode === 'choix') { const fins = x.progs.map(p => J(jouer(p, m).chemin) + jouer(p, m).d); if (x.progs.length !== 4) err(l.id, 'pas 4 programmes'); if (fins.filter(f => f === fins[x.bon]).length > 1) err(l.id, 'deux bonnes réponses'); }
    }
    continue;
  }
  const s = SOL[l.id]; if (!s) { err(l.id, 'pas de solution'); continue; }
  const T = l.hasard ? Array.from({ length: 60 }, () => labyrinthe(l.hasard.taille)) : l.terrains;
  T.forEach((t, i) => { const r = jouer(s, t); if (r.issue !== 'gagne') err(l.id, `terrain ${i + 1} : ${r.issue} en ${r.r},${r.c} dit ${r.dit}`); });
  if (l.max && compter(s) > l.max) err(l.id, 'solution trop longue ' + compter(s));
  if (l.mode === 'ecrire') {
    if (l.court !== compter(s)) err(l.id, `court ${l.court} ≠ ${compter(s)}`);
    const pal = new Set([...l.blocs, ...(l.offre || [])]); noms(s).forEach(k => { if (!pal.has(k)) err(l.id, 'bloc absent de la palette : ' + k); });
  }
  if (l.mode === 'completer') { if (!complete(l.depart, s)) err(l.id, 'la solution change autre chose que les trous'); }
  if (l.mode === 'corriger') {
    if (reussit(l.depart, T)) err(l.id, 'le programme de départ marche déjà');
    let front = [l.depart], vu = new Set(), ok = 0;
    for (let g = 1; g <= l.gestes && !ok; g++) { const nv = []; for (const p of front) for (const q of gestes(p, l.blocs)) { const k = J(q); if (vu.has(k)) continue; vu.add(k); if (reussit(q, T)) { ok = g; break; } nv.push(q); } front = nv.slice(0, 1500); }
    console.log(l.id, 'réparable en', ok || '?', 'geste(s) sur', l.gestes); if (!ok) console.log('   (recherche tronquée, à vérifier à la main)');
  }
}
console.log(`${n} niveaux, ${ko} problème(s)`); process.exit(ko ? 1 : 0);
