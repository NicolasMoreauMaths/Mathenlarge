// Adversaire géré par l'ordinateur : il voit avec un temps de retard et se trompe, selon le niveau.
import { T } from './moteur.js';
export const NIVEAUX = {
  1: { nom: 'Tranquille', retard: 24, garde: .22, parade: 0, combo: .2, agress: .35, special: .2, punir: .15 },
  2: { nom: 'Relevé', retard: 15, garde: .52, parade: .06, combo: .6, agress: .6, special: .45, punir: .5 },
  3: { nom: 'Sans pitié', retard: 9, garde: .8, parade: .2, combo: .93, agress: .8, special: .7, punir: .85 },
};
export class IA {
  constructor(niveau, alea = Math.random) { this.n = NIVEAUX[niveau]; this.r = alea; this.plan = []; this.hist = []; this.pause = 20; this.decGarde = null; }
  // Renvoie le masque de touches pour cette image.
  jouer(c, moi) {
    const p = c.j[moi], o = c.j[1 - moi], n = this.n, r = this.r;
    this.hist.push({ etat: o.etat, nom: o.nomCoup, f: o.f, x: o.x, y: o.y, type: o.coup?.type, tir: c.tirs.find(t => t.p !== moi)?.x });
    if (this.hist.length > n.retard) this.hist.shift();
    if (c.phase !== 'combat') { this.plan = []; return 0; }
    const v = this.hist[0], av = p.face > 0 ? T.D : T.G, ar = p.face > 0 ? T.G : T.D, dist = Math.abs(o.x - p.x);
    if ((p.etat === 'touche' || p.etat === 'air') && p.energie >= 50 && p.energie < 100 && o.combo > 3 && r() < .01 * n.special) return T.X;
    // Défense
    const menace = v.etat === 'attaque' && dist < 2.6 || v.tir !== undefined && Math.abs(v.tir - p.x) < 2.6;
    p.sansParade = this.decGarde !== 'parade';
    if (menace) {
      if (this.decGarde === null) { this.decGarde = r() < n.garde ? (r() < n.parade ? 'parade' : 'garde') : 'non'; this.tG = 0; }
      if (this.decGarde !== 'non' && (p.etat === 'libre' || p.etat === 'bloque')) {
        this.plan = []; this.tG++; const m = T.GARDE | (v.type === 'bas' ? T.B : 0);
        return this.decGarde === 'parade' && this.tG % 9 === 0 ? 0 : m;
      }
    } else this.decGarde = null;
    if (this.plan.length) { const e = this.plan[0]; if (e.si && !e.si(p, o)) { if (--e.att <= 0) this.plan = []; return e.tient || 0; } if (--e.n <= 0) this.plan.shift(); return e.m; }
    if (p.etat === 'attaque' && p.touche) {
      if (r() < n.combo) this.enchainer(p, o, av); else this.plan.push({ m: 0, n: 14 }); return 0;
    }
    if (p.etat !== 'libre') return 0;
    if (this.pause > 0) { this.pause--; return this.dir || 0; }
    const tape = (m, k = 0) => this.plan.push({ m: 0, n: 1 }, { m: m | k, n: 3 }), x = r();
    // Punir un coup raté
    if (v.etat === 'attaque' && dist < 1.7 && r() < n.punir) { tape(r() < .5 ? T.K : T.P); return 0; }
    if (v.etat === 'etourdi') { if (dist > 1.2) return av; tape(p.energie >= 100 ? T.X : T.L, p.energie >= 100 ? 0 : T.B); return 0; }
    if (o.y > .6 && dist < 1.8 && r() < n.punir * .5) { tape(p.id === 'nyx' ? T.S : T.L, T.B); this.pause = 12; return 0; }
    if (p.energie >= 100 && dist < 2.2 && x < .25 * n.special) { tape(T.X); return 0; }
    if (dist > 3.2) {
      if (x < .3 * n.special) { tape(T.S); this.pause = 25; } else if (x < .55) { this.plan.push({ m: av, n: 3 }, { m: 0, n: 3 }, { m: av, n: 4 }); } else if (x < .65) { this.plan.push({ m: T.H | av, n: 6 }, { m: 0, n: 22 }, { m: T.K, n: 3 }); } else { this.dir = av; this.pause = 14; }
    } else if (dist > 1.5) {
      if (x < .16 * n.special) tape(T.S, av); else if (x < .28) this.plan.push({ m: T.H | av, n: 6 }, { m: 0, n: 16 }, { m: r() < .5 ? T.L : T.K, n: 3 }); else if (x < .4) { tape(T.L); } else if (x < .5) tape(T.K, T.B); else if (x < .5 + n.agress * .45) { this.dir = av; this.pause = 7; } else { this.dir = r() < .6 ? ar : 0; this.pause = 13; }
    } else {
      if (x < n.agress) { const y = r(); if (y < .42) tape(T.P); else if (y < .62) tape(T.K); else if (y < .74) tape(T.K, T.B); else if (y < .84) tape(T.L, T.B); else if (y < .94) tape(T.U); else tape(T.S, T.B); this.dir = 0; this.pause = r() < n.agress ? 3 : 16; }
      else if (x < n.agress + .12) this.plan.push({ m: ar, n: 3 }, { m: 0, n: 3 }, { m: ar, n: 4 }); else { this.dir = ar; this.pause = 10; }
    }
    return 0;
  }
  // Déroule un enchaînement : au poing, au pied vers les airs, ou au lourd vers le mur.
  enchainer(p, o, av) {
    const r = this.r, k = p.nomCoup, t = (m, d = 0) => this.plan.push({ m: 0, n: 1 }, { m: m | d, n: 2 });
    if (p.touche === 'garde' && r() < .5) { this.plan.push({ m: 0, n: 16 }); return; }
    if (p.combo <= 1) this.voie = r() < .4 ? T.P : r() < .65 ? T.K : T.L;
    if (p.coup.air) return t(k === 'aP' || k === 'aK' && r() < .7 ? T.K : T.L);
    if (k === 'bH') return t(T.K);
    if (p.energie >= 100 && p.touche === 'net' && p.combo >= 2 && r() < this.n.special) return t(T.X);
    if (k === 'P' && r() < .7) return t(T.P); if (k === 'K2' && r() < .8) return t(T.K);
    if (Object.keys(p.coup.suite).length) return t(this.voie); if (p.coup.sp && r() < this.n.special) t(T.S, r() < .7 ? av : T.B); else this.plan.push({ m: 0, n: 10 });
  }
}
