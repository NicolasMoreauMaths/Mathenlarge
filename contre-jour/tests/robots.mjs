// Des combats entre robots, sans affichage : blocages, durées, équilibre. Usage : node tests/robots.mjs [combats]
import { Combat } from '../js/moteur.js'; import { IA } from '../js/ia.js';
let g = 7; const alea = () => ((g = (g * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const N = +process.argv[2] || 60;
for (const [na, nb] of [[1, 1], [2, 2], [3, 3], [3, 1], [1, 3]]) {
  let ko = 0, t = 0, v = [0, 0], combo = 0, coups = {}, blocs = 0, ev = {}, par = 0, manches = 0;
  for (let i = 0; i < N; i++) {
    const inv = i % 2, c = new Combat(inv ? 'nyx' : 'kael', inv ? 'kael' : 'nyx'), ias = [new IA(inv ? nb : na, alea), new IA(inv ? na : nb, alea)]; let n = 0, im = 0, pt = '';
    while (c.phase !== 'fin' && n < 60 * 600) {
      c.pas([ias[0].jouer(c, 0), ias[1].jouer(c, 1)]); n++;
      for (const e of c.ev) { ev[e.type] = (ev[e.type] || 0) + 1; if (e.type === 'finCombo') combo = Math.max(combo, e.n); if (e.type === 'touche') coups[e.coup] = (coups[e.coup] || 0) + 1; if (e.type === 'ko') ko++; if (e.type === 'fin' && e.gagnant >= 0) v[c.j[e.gagnant].id === 'kael' ? 0 : 1]++; if (e.type === 'manche') manches++; }
      c.ev.length = 0;
      for (const p of c.j) { if (![p.x, p.y, p.vx, p.vy, p.pv, p.energie].every(Number.isFinite)) throw Error('NaN ' + JSON.stringify(p)); if (Math.abs(p.x) > 6.21 || p.y < -.01) throw Error('hors terrain ' + [p.id, p.etat, p.nomCoup, p.x, p.y, p.vy]); }
      const s = c.j.map(p => p.etat + p.f).join(); im = s === pt ? im + 1 : 0; pt = s; if (im > 90) throw Error('figé ' + s);
    }
    if (c.phase !== 'fin') blocs++; t += n / 60;
  }
  console.log(`niveau Kael ${na} / Nyx ${nb} : victoires ${v}, manche ${(t / manches).toFixed(0)} s, K.O. ${(100 * ko / manches).toFixed(0)} %, combo max ${combo}, inachevés ${blocs}`);
  if (na === 3 && nb === 3) console.log(' coups', JSON.stringify(coups), '\n évén.', JSON.stringify(ev));
}
