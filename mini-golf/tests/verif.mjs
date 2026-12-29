// node tests/verif.mjs : chaque trou, sur 300 tirages, se réussit en un coup avec la réponse juste, et jamais avec une erreur prévue.
import { PARCOURS, creer, ENVOL } from '../jeu/trous.js'; import { simuler, dist, longueurVers } from '../jeu/physique.js';
let ko = 0; const N = +process.argv[2] || 300;
for (const c in PARCOURS) PARCOURS[c].trous.forEach((_, i) => {
  let T0 = 0, bad = {}, dims = [0, 0], t0 = Date.now(), lm = [99, 0]; const note = k => { bad[k] = (bad[k] || 0) + 1; };
  for (let g = 1; g <= N; g++) { let T; try { T = creer(c, i, g * 7919); } catch (e) { note('création : ' + e.message); continue; }
    const por = T.portee || (x => x), tir = f => simuler(T, T.depart, T.angle, por(f));
    for (const p of T.salle) dims = [Math.max(dims[0], p[0]), Math.max(dims[1], p[1])]; T0 = Math.max(T0, por(T.force)); lm = [Math.min(lm[0], T.force), Math.max(lm[1], T.force)];
    if (tir(T.force).fin !== 'trou') note('juste refusé'); const arrondi = Math.round(T.force * 10) / 10;
    if (T.long === 'calcul' && tir(arrondi).fin !== 'trou') note('arrondi refusé');
    if (T.vise === 'angle') { for (const e of T.erreurs) if (Math.abs(e.v - T.angle * 180 / Math.PI) < 5) note('erreur trop proche'); for (const e of T.erreurs) if (simuler(T, T.depart, e.v * Math.PI / 180, T.force).fin === 'trou') note('angle faux accepté'); if ([-1, 1].some(d => simuler(T, T.depart, T.angle + d * Math.PI / 180, T.force).fin !== 'trou')) note('1° refusé'); }
    else if (T.long === 'calcul') for (const e of T.erreurs) if (por(e.v) <= ENVOL && tir(e.v).fin === 'trou') note('erreur acceptée : ' + e.m.slice(0, 40));
    if (JSON.stringify(T).match(/NaN|undefined|null/)) note('NaN'); if (T.images?.some(p => p.some(x => !Number.isInteger(x)))) note('fantôme hors quadrillage');
  }
  const k = Object.keys(bad); if (k.length) ko++; if (T0 > ENVOL) ko++; console.log(c, i + 1, PARCOURS[c].trous[i].nom.padEnd(24), 'max', dims.map(x => x.toFixed(1)).join('×'), 'force', lm.map(x => x.toFixed(1)).join('–'), Date.now() - t0 + ' ms', k.length ? JSON.stringify(bad) : 'ok');
}); process.exit(ko ? 1 : 0);
