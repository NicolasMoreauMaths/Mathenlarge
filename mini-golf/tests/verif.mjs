// node tests/verif.mjs : chaque trou, sur 300 tirages, se réussit avec la réponse juste, et jamais à un dixième près ni avec une erreur prévue.
import { PARCOURS, creer, ENVOL } from '../jeu/trous.js'; import { simuler, dist, longueurVers, coup, exact, place } from '../jeu/physique.js';
let ko = 0; const N = +process.argv[2] || 300;
for (const c in PARCOURS) PARCOURS[c].trous.forEach((_, i) => {
  let T0 = 0, bad = {}, dims = [0, 0], t0 = Date.now(), lm = [99, 0]; const note = k => { bad[k] = (bad[k] || 0) + 1; };
  for (let g = 1; g <= N; g++) { let T; try { T = creer(c, i, g * 7919); } catch (e) { note('création : ' + e.message); continue; }
    const por = T.portee || (x => x), tir = f => simuler(T, T.depart, T.angle, por(f));
    for (const p of T.salle) dims = [Math.max(dims[0], p[0]), Math.max(dims[1], p[1])]; T0 = Math.max(T0, por(T.force)); lm = [Math.min(lm[0], T.force), Math.max(lm[1], T.force)];
    if (tir(T.force).fin !== 'trou') note('juste refusé'); const arrondi = Math.round(T.force * 10) / 10;
    if (T.long === 'calcul' && tir(arrondi).fin !== 'trou') note('arrondi refusé');
    if (coup(T, T.depart, T.angle, por(T.force), true).fin !== 'trou') note('coup juste manqué'); if (place(T, T.trou) < .6) note('trou contre un mur');
    if (T.long === 'calcul') { if (!exact(T, arrondi)) note('arrondi refusé par la jauge'); for (const d of [-1, 1]) { const v = (Math.round(arrondi * 10) + d) / 10; if (!T.virages && exact(T, v)) note('dixième voisin accepté'); if (coup(T, T.depart, T.angle, por(v), false).fin === 'trou') note('faux rentré'); } }
    if (T.vise === 'angle') { for (const e of T.erreurs) if (Math.abs(e.v - T.angle * 180 / Math.PI) < 5) note('erreur trop proche'); for (const e of T.erreurs) if (simuler(T, T.depart, e.v * Math.PI / 180, T.force).fin === 'trou') note('angle faux accepté'); if (T.tol > 1) note('angle trop large'); }
    else if (T.long === 'calcul') for (const e of T.erreurs) if (por(e.v) <= ENVOL && tir(e.v).fin === 'trou') note('erreur acceptée : ' + e.m.slice(0, 40));
    // la dernière ligne de la rédaction annonce bien le coup juste
    const fin = T.methode[T.methode.length - 1].match(/(\d+(?:,\d+)?) ?(m|°)?( sur le club)?\.$/); if (T.long === 'calcul' || T.vise === 'angle') { const juste = T.vise === 'angle' ? T.angle * 180 / Math.PI : T.force; if (!fin || Math.abs(parseFloat(fin[1].replace(',', '.')) - juste) > .0501) note('rédaction : ' + T.methode[T.methode.length - 1]); }
    // sous la neige ou jumelle : chaque point faux prévu porte son explication et n'est pas la réponse
    for (const f of T.fauxImages || []) if (T.images.length === 1 && dist(f.p, T.images[0]) < .01) note('point faux égal au juste');
    if (JSON.stringify(T).match(/NaN|undefined|null/)) note('NaN'); if (T.images?.some(p => p.some(x => !Number.isInteger(x)))) note('fantôme hors quadrillage');
  }
  const k = Object.keys(bad); if (k.length) ko++; if (T0 > ENVOL) ko++; console.log(c, i + 1, PARCOURS[c].trous[i].nom.padEnd(24), 'max', dims.map(x => x.toFixed(1)).join('×'), 'force', lm.map(x => x.toFixed(1)).join('–'), Date.now() - t0 + ' ms', k.length ? JSON.stringify(bad) : 'ok');
}); process.exit(ko ? 1 : 0);
