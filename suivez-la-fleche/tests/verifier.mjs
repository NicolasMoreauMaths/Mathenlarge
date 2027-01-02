/* Vérifie les 30 niveaux : node suivez-la-fleche/tests/verifier.mjs
   - poser    : rien posé = raté ; le plus court chemin (étoile comprise) fait exactement « court » panneaux
   - poser    : la nouveauté du niveau est obligatoire dans TOUTES les solutions (voir NOTION), et les animaux sortent sur une case libre
   - reparer  : raté au départ, et un seul panneau à tourner, d'une seule façon
   - deviner  : 60 manches ; la réponse est une maison, et il y en a au moins trois à l'écran */
import { MONDES, plan } from '../niveaux.js'; import { lire, jouer, posable } from '../moteur.js'; import { toutes, NOTION } from '../atelier/solutions.mjs'; import { DIRS } from '../moteur.js'; import { solutions, dit } from '../atelier/chercher.mjs';
let faux = 0; const rate = (id, t) => { faux++; console.log('✗', id, t); }, ids = new Set();
for (const M of MONDES) { if (M.niveaux.length !== 6) rate(M.nom, M.niveaux.length + ' niveaux'); for (const o of M.niveaux) {
  if (ids.has(o.id)) rate(o.id, 'identifiant en double'); ids.add(o.id);
  if (o.mode === 'deviner') { const d = [0, 0, 0, 0]; let t = Date.now(); for (let i = 0; i < 60; i++) { const n = o.manche(), m = lire(n), r = jouer(n, {}, m); if (!m.maisons[n.reponse] || !r.ok) rate(o.id, 'mauvaise manche'); if (n.maisons.length < 3) rate(o.id, 'trop peu de maisons'); } console.log('✓', o.id, 'deviner,', Math.round((Date.now() - t) / 60), 'ms par manche'); continue; }
  const n = plan(o), m = lire(n);
  for (const t of n.tuyaux) { const k = (t.r + DIRS[t.d][0]) + ',' + (t.c + DIRS[t.d][1]); if (!m.sol[k] || m.obstacles[k] || m.maisons[k]) rate(o.id, 'tuyau bouché en ' + k); if (o.mode === 'poser' && m.obstacles[(t.r + 1) + ',' + t.c]) rate(o.id, 'tuyau caché par un arbre'); }
  if (o.mode === 'direct') { const D = o.direct; for (const [r, c] of D.maison || []) if (!posable(m, r + ',' + c)) rate(o.id, 'maison mal placée ' + r + ',' + c); console.log('✓', o.id, 'direct'); continue; }
  if (o.mode === 'reparer') {
    if (jouer(n, o.depart, m).ok) rate(o.id, 'réussi sans rien faire'); const rep = []; for (const k in o.depart) { if (!posable(m, k)) rate(o.id, 'panneau mal placé ' + k); if (o.depart[k].t !== 'saut') for (const d of [0, 1, 2, 3]) if (d !== o.depart[k].d && jouer(n, { ...o.depart, [k]: { ...o.depart[k], d } }, m).ok) rep.push(k + '^>v<'[d]); }
    if (rep.length !== 1) rate(o.id, 'réparations : ' + rep); else console.log('✓', o.id, 'réparer', rep[0]); continue;
  }
  if (jouer(n, {}, m).ok) rate(o.id, 'réussi sans rien poser'); const a = solutions(n, { plafond: 60000 }); if (a.court !== o.court || a.abandon) rate(o.id, `court ${o.court}, trouvé ${a.court}`); else console.log('✓', o.id, a.court, dit(a.trouve[0]));
  const Z = toutes(n), q = NOTION[o.id]; if (Z.abandon) rate(o.id, 'trop de solutions à examiner'); if (q) for (const x of Z.L) if (!q[1](x, n)) rate(o.id, `on peut se passer de « ${q[0]} » : ${dit(x.p)}`);
} }
console.log(faux ? faux + ' problème(s)' : 'Tout est bon.'); process.exit(faux ? 1 : 0);
