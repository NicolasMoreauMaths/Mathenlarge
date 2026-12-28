// Règles du combat : 60 pas par seconde, aucun affichage ici (testable sans navigateur).
import { COMBATTANTS } from './donnees.js';

export const T = { G: 1, D: 2, H: 4, B: 8, P: 16, K: 32, L: 64, S: 128, X: 256, GARDE: 512, U: 1024 }; // P léger, K moyen, L lourd, S spécial, X ultime, U projection
export const GEL = [0, 8, 12, 16]; // arrêt sur image à l'impact, selon la force
const DT = 1 / 60, BORD = 6.2, GRAV = 21, TAMPON = 10, ECART = .84;
const ECHELLE = [1, 1, .85, .75, .65, .55, .45, .38, .32];

function creer(id, x, face) {
  const f = COMBATTANTS[id];
  return { id, fiche: f, x, y: 0, vx: 0, vy: 0, face, etat: 'libre', f: 0, coup: null, nomCoup: '', touche: false, pv: f.pv, pvMax: f.pv, energie: 0, bouclier: 100,
    etour: 0, bas: false, garde: false, tGarde: 99, combo: 0, comboDeg: 0, jongle: 0, inv: 0, tampon: {}, tap: { dir: 0, t: 99 }, avant: 0, marche: 0, reac: 'ventre', vol: 'leve', pousse: 0, rebondSol: 0, victoires: 0, airs: 0, rafale: null, dizzy: 0, compte: {} };
}

export class Combat {
  constructor(a, b, opt = {}) {
    this.opt = { temps: 90, manches: 2, entrainement: false, ...opt };
    this.j = [creer(a, -1.6, 1), creer(b, 1.6, -1)];
    this.manche = 0; this.ev = []; this.nouvelleManche();
  }
  geler(n) { this.gel = this.gelMax = n; }
  dire(type, d = {}) { this.ev.push({ type, ...d }); }
  nouvelleManche() {
    this.manche++;
    this.j.forEach((p, i) => {
      const garde = { victoires: p.victoires, energie: Math.min(p.energie, 100), compte: p.compte };
      Object.assign(p, creer(p.id, i ? 1.6 : -1.6, i ? -1 : 1), garde);
    });
    this.tirs = []; this.gel = this.gelMax = 0; this.noir = 0; this.temps = this.opt.temps * 60; this.phase = 'annonce'; this.tPhase = 0;
    this.dire('manche', { n: this.manche, finale: this.j.every(p => p.victoires === this.opt.manches - 1) });
  }
  // entrees : [masque joueur 1, masque joueur 2]
  pas(entrees) {
    this.tPhase++;
    if (this.phase === 'annonce') { for (const p of this.j) { p.f++; p.avant = 0; } if (this.tPhase === (this.opt.entrainement ? 40 : 130)) { this.phase = 'combat'; this.dire('combat'); } return; }
    if (this.noir > 0) { this.noir--; this.j.forEach((p, i) => this.lire(p, entrees[i])); return; }
    this.j.forEach((p, i) => this.lire(p, this.phase === 'combat' ? entrees[i] : 0));
    if (this.gel > 0) { this.gel--; return; }
    const [a, b] = this.j;
    for (const p of this.j) this.agir(p, p === a ? b : a);
    this.separer(a, b); for (const p of this.j) p.x = Math.max(-BORD, Math.min(BORD, p.x));
    this.coups(a, b); this.coups(b, a); this.projectiles();
    if (this.phase === 'combat') {
      if (!this.opt.entrainement && --this.temps <= 0) { this.dire('temps'); this.finManche(a.pv / a.pvMax === b.pv / b.pvMax ? null : a.pv / a.pvMax > b.pv / b.pvMax ? a : b); }
    } else if (this.phase === 'ko' && this.tPhase > 150) {
      for (const p of this.j) if (p === this.gagnant && p.etat === 'libre') { p.etat = 'victoire'; p.f = 0; }
      if (this.tPhase > 300) {
        if (this.j.some(p => p.victoires >= this.opt.manches)) { this.phase = 'fin'; this.dire('fin', { gagnant: this.j[0].victoires >= this.opt.manches && this.j[1].victoires >= this.opt.manches ? -1 : this.j.findIndex(p => p.victoires >= this.opt.manches) }); }
        else this.nouvelleManche();
      }
    }
  }
  finManche(g) {
    if (this.phase !== 'combat') return;
    this.phase = 'ko'; this.tPhase = 0; this.gagnant = g;
    if (g) g.victoires++; else this.j.forEach(p => p.victoires++);
    this.dire('finManche', { gagnant: g ? this.j.indexOf(g) : -1, parfait: g && g.pv === g.pvMax });
  }
  lire(p, m) {
    const neuf = m & ~p.avant; p.m = m;
    if (this.gel <= 0) for (const k in p.tampon) if (--p.tampon[k] <= 0) delete p.tampon[k]; // un appui pendant l'arrêt sur image compte toujours
    for (const [k, b] of [['P', T.P], ['K', T.K], ['H', T.L], ['S', T.S], ['X', T.X], ['U', T.U], ['saut', T.H]]) if (neuf & b) p.tampon[k] = TAMPON;
    if (neuf & T.GARDE) p.tGarde = 0; else p.tGarde++;
    p.tap.t++;
    for (const [b, d] of [[T.G, -1], [T.D, 1]]) if (neuf & b) {
      if (p.tap.dir === d && p.tap.t < 14) { p.tampon.dash = 6; p.dashDir = d; p.tap.t = 99; } else p.tap = { dir: d, t: 0 };
    }
    p.avant = m;
  }
  changer(p, etat) { p.etat = etat; p.f = 0; p.coup = null; p.nomCoup = ''; p.touche = false; p.rafale = null; }
  lancer(p, nom, o = this.j[1 - this.j.indexOf(p)]) {
    const c = p.fiche.coups[nom], suit = p.etat === 'attaque'; this.changer(p, 'attaque'); p.coup = c; p.nomCoup = nom; p.bas = !!c.bas; p.tampon = {};
    if (!c.air) {
      p.vx = 0; p.face = o.x >= p.x ? 1 : -1; p.pousse = 0;
      // Le coup va chercher l'adversaire : juste ce qu'il faut pour toucher, bien plus loin au milieu d'un enchaînement.
      const e = Math.abs(o.x - p.x) - (c.portee || 0) * .78; if (c.zone && !c.passe && e > 0 && e < (suit && p.combo ? 2.6 : .45)) p.pousse = e / Math.max(3, c.d - 1);
    }
    if (c.inv) p.inv = c.inv;
    if (c.ultime) { p.energie = 0; this.noir = 52; this.dire('ultime', { p: this.j.indexOf(p), nom: c.nom }); }
    else if (c.special) { p.energie = Math.min(100, p.energie + 1.5); this.dire('special', { p: this.j.indexOf(p), nom: c.nom, coup: nom }); }
    this.dire('elan', { p: this.j.indexOf(p), force: c.force });
  }
  // Choisit le coup demandé selon les directions tenues.
  choix(p) {
    const t = p.tampon, dev = p.m & (p.face > 0 ? T.D : T.G), bas = p.m & T.B;
    if (t.X && p.energie >= 100) return 'X';
    if (t.U || t.P && p.m & T.GARDE) return 'proj';
    if (t.S) return bas ? 'bS' : dev ? 'aS' : 'S';
    if (t.H) return bas ? 'bH' : 'H';
    if (t.K) return bas ? 'bK' : 'K';
    if (t.P) return 'P';
    return null;
  }
  agir(p, o) {
    p.f++; if (p.inv > 0) p.inv--;
    const c = p.coup;
    if (p.etat !== 'bloque' && p.bouclier < 100 && p.tGarde > 30) p.bouclier = Math.min(100, p.bouclier + .28);
    switch (p.etat) {
      case 'libre': {
        p.face = o.x >= p.x ? 1 : -1; p.y = 0; p.vy = 0;
        p.combo = p.combo; const nom = this.phase === 'combat' && this.choix(p);
        if (nom) { this.lancer(p, nom); break; }
        p.bas = !!(p.m & T.B);
        const rec = p.m & (p.face > 0 ? T.G : T.D), dev = p.m & (p.face > 0 ? T.D : T.G);
        p.garde = !!(p.m & T.GARDE);
        if (p.tampon.dash && !p.bas) { const av = p.dashDir === p.face; this.changer(p, av ? 'dash' : 'esquive'); if (!av) p.inv = 9; delete p.tampon.dash; this.dire('dash', { p: this.j.indexOf(p) }); break; }
        if (p.m & T.H && !p.garde) { this.changer(p, 'presaut'); p.dirSaut = dev ? 1 : rec ? -1 : 0; break; }
        let v = 0; if (!p.bas && !p.garde) v = dev ? p.fiche.marche : rec ? -p.fiche.recule : 0;
        p.vx += (v * p.face - p.vx) * .35; p.marche += p.vx * p.face * DT; p.x += p.vx * DT;
        break;
      }
      case 'presaut': if (p.f >= 4) { this.changer(p, 'saut'); p.vy = 7.5; p.vx = p.dirSaut * 3.5 * p.face; p.airs = 0; this.dire('saut', { p: this.j.indexOf(p) }); } break;
      case 'saut': {
        if (this.airs(p)) break;
        this.voler(p); if (p.y <= 0) this.atterrir(p); break;
      }
      case 'atterri': p.vx *= .7; if (p.f >= 5) this.changer(p, 'libre'); break;
      case 'dash': {
        p.vx = p.fiche.dash * p.face * Math.min(1, 1.35 - p.f / 20); p.x += p.vx * DT;
        const nom = p.f > 4 && this.choix(p); if (nom) { const v = p.vx; this.lancer(p, nom); p.elan = v * .35; break; }
        if (p.f >= 17 || o.y < .5 && Math.abs(o.x - p.x) < ECART + .1) { this.changer(p, 'libre'); p.vx *= .5; } break;
      }
      case 'esquive': p.vx = -p.fiche.dash * .95 * p.face * Math.max(0, 1 - p.f / 20); p.x += p.vx * DT; if (p.f >= 21) this.changer(p, 'libre'); break;
      case 'attaque': {
        const { d, a, r } = c, fin = d + a + r;
        if (c.air) {
          if (p.combo && o.etat === 'air' && p.f <= d) { p.x += (o.x - p.face * .95 - p.x) * .22; p.y += (Math.max(.25, o.y) - p.y) * .2; }
          this.voler(p); if (p.y <= 0) { this.atterrir(p); break; } }
        else if (p.rafale) { this.rafale(p, o); break; }
        else {
          const av = c.avance || 0, on = c.tout ? p.f > d * .35 && p.f <= d + a : p.f <= d + a * .5;
          let v = on ? av * p.face : 0;
          if (on && !c.passe && Math.abs(o.x - p.x) < ECART + .12 && (o.x - p.x) * p.face > 0 && o.y < 1) v *= .15;
          if (p.elan) { v += p.elan; p.elan *= .86; if (Math.abs(p.elan) < .05) p.elan = 0; }
          p.vx += (v - p.vx) * .45; p.x += p.vx * DT; if (p.pousse && p.f <= d) p.x += p.pousse * p.face * (Math.abs(o.x - p.x) > ECART ? 1 : 0);
        }
        if (c.tir && p.f === d) { this.tirs.push({ p: this.j.indexOf(p), x: p.x + p.face * .6, y: c.tir.y, v: c.tir.v * p.face, c, vie: c.tir.vie, id: (this.nTir = (this.nTir || 0) + 1) }); this.dire('tir', { p: this.j.indexOf(p), x: p.x + p.face * .6, y: c.tir.y }); }
        if (p.f === d && (c.sol || c.membre)) this.dire('frappe', { p: this.j.indexOf(p), sol: !!c.sol, special: !!(c.special || c.ultime), force: c.force });
        // Annulations : un coup qui touche (ou qui est gardé) s'enchaîne avec le suivant.
        // Marteler le même bouton déroule un enchaînement complet ; changer de bouton le fait bifurquer.
        if (!c.ultime && (p.touche && p.f > d || c.force === 1 && !c.air && p.f > d + a)) {
          const t = p.tampon, b = t.H ? 'H' : t.K ? 'K' : t.P ? 'P' : null; let n = this.choix(p);
          if (c.air) { n = b && c.suite[b]; if (n) { this.lancer(p, n); break; } }
          else {
            const nor = n && !p.fiche.coups[n].special && !p.fiche.coups[n].ultime && n !== 'proj'; if (nor) n = c.suite[n] || c.suite[b];
            const m = n && p.fiche.coups[n];
            if (n === 'saut' || c.suite.P === 'saut' && t.saut) { if (p.touche === 'net') { this.changer(p, 'saut'); p.vy = 8.4; p.vx = 1.5 * p.face; p.airs = 0; p.tampon = b ? { [b]: 12 } : {}; this.dire('saut', { p: this.j.indexOf(p) }); break; } }
            else if (m && (nor ? p.touche || n === 'P2' || n === 'P3' && c.force === 1 : p.touche && ((c.sp || c.special) && m.ultime || c.sp && m.special))) { this.lancer(p, n); break; }
          }
        }
        if (p.f >= fin) { if (c.air) { const f = p.y; this.changer(p, 'saut'); p.airs++; p.y = f; } else { this.changer(p, 'libre'); p.vx = 0; } }
        break;
      }
      case 'touche': case 'bloque':
        p.vx *= .88; p.x += p.vx * DT;
        if (p.etat === 'touche' && this.rupture(p, o)) break;
        if (--p.etour <= 0) { this.changer(p, 'libre'); if (this.phase === 'combat') this.finCombo(o); } break;
      case 'air':
        if (this.rupture(p, o)) break;
        this.voler(p, .92); p.vx *= .992; if (Math.abs(p.x) >= BORD && !p.rebond && Math.abs(p.vx) > 4) { p.rebond = 1; p.y = Math.max(p.y, .3); p.vx *= -.28; p.vy = 6; p.vol = 'mur'; this.dire('mur', { x: p.x, y: p.y + 1 }); this.geler(12); }
        if (p.y <= 0 && p.vy < -6 && p.vol === 'rabattu' && !p.rebondSol) { p.rebondSol = 1; p.y = .02; p.vy = 5.6; p.vx *= .5; p.vol = 'rebond'; this.dire('rebond', { x: p.x }); this.geler(8); break; }
        if (p.y <= 0 && p.vy <= 0) { p.y = 0; this.changer(p, 'sol'); this.dire('chute', { x: p.x }); if (p.pv > 0) this.finCombo(o); } break;
      case 'sol': p.vx *= .86; p.x += p.vx * DT; p.inv = 3; if (p.pv > 0 && p.f > (this.opt.entrainement ? 14 : 20)) { this.changer(p, 'releve'); p.inv = 34; } break;
      case 'releve': p.face = o.x >= p.x ? 1 : -1; if (p.f >= 26) { this.changer(p, 'libre'); p.inv = 5; } break;
      case 'etourdi': p.vx *= .9; if (p.f > 95) { this.changer(p, 'libre'); p.bouclier = 100; } break;
      case 'tenu': break;
    }
    p.x = Math.max(-BORD, Math.min(BORD, p.x));
  }
  airs(p) {
    if (p.airs > 1) return false;
    const t = p.tampon, n = t.H ? 'aH' : t.K ? 'aK' : t.P ? 'aP' : null;
    if (n && this.phase === 'combat') { const vx = p.vx; this.lancer(p, n); p.vx = vx; return true; } return false;
  }
  voler(p, k = 1) { p.vy -= GRAV * k * DT; p.y += p.vy * DT; p.x += p.vx * DT; }
  atterrir(p) { p.y = 0; p.vy = 0; this.changer(p, 'atterri'); this.dire('atterri', { x: p.x }); }
  // Rupture : la moitié de l'énergie pour sortir d'un enchaînement.
  rupture(p, o) {
    if (!p.tampon.X || p.energie < 50 || this.phase !== 'combat' || o.rafale || p.pv <= 0) return false;
    p.energie -= 50; p.tampon = {}; p.y = Math.max(0, p.y);
    this.dire('rupture', { p: this.j.indexOf(p), x: p.x, y: p.y + 1 });
    this.finCombo(o); this.changer(p, p.y > .05 ? 'saut' : 'libre'); p.airs = 2; p.inv = 24; p.vx = 0; p.vy = 0;
    this.changer(o, 'touche'); o.etour = 26; o.reac = 'ventre'; o.vx = -o.face * 9; o.y = 0; this.geler(12); return true;
  }
  finCombo(o) { if (o.combo > 1) this.dire('finCombo', { p: this.j.indexOf(o), n: o.combo, deg: o.comboDeg }); o.combo = 0; o.comboDeg = 0; }
  separer(a, b) {
    if ([a, b].some(p => p.etat === 'sol' || p.etat === 'air' || p.coup?.passe || p.inv > 12 && p.etat === 'esquive')) return;
    const dx = b.x - a.x, e = Math.abs(dx); if (e >= ECART || Math.abs(a.y - b.y) > 1.1) return;
    const s = dx === 0 ? (a.face) : Math.sign(dx), m = (ECART - e) / 2;
    a.x -= s * m; b.x += s * m;
    if (Math.abs(a.x) > BORD) { const k = Math.abs(a.x) - BORD; a.x -= Math.sign(a.x) * k; b.x += s * k; }
    if (Math.abs(b.x) > BORD) { const k = Math.abs(b.x) - BORD; b.x -= Math.sign(b.x) * k; a.x -= s * k; }
  }
  corps(o) { // zone vulnérable
    if (o.etat === 'air') return [o.y + .1, o.y + 1.5];
    const bas = o.bas && ['libre', 'bloque', 'attaque'].includes(o.etat) && !(o.etat === 'attaque' && o.nomCoup === 'bH');
    return [o.y, o.y + (bas ? 1.08 : 1.66)];
  }
  coups(p, o) {
    const c = p.coup; if (p.etat !== 'attaque' || !c.zone || p.touche || p.rafale || p.f <= c.d || p.f > c.d + c.a) return;
    if (o.inv > 0 || o.pv <= 0 && this.phase !== 'combat') return;
    const dx = (o.x - p.x) * p.face; if (c.passe ? Math.abs(dx) > c.portee : dx < -.25 || dx > c.portee + .22) return;
    const [l, h] = this.corps(o), y0 = p.y + c.zone[0], y1 = p.y + c.zone[1]; if (y1 < l || y0 > h) return;
    if (c.type === 'saisie') {
      if (o.y > 0 || !['libre', 'bloque', 'attaque', 'dash'].includes(o.etat)) return;
      if (o.etat === 'attaque' && o.nomCoup === 'proj' && o.f < o.coup.d + 4) { p.touche = 'garde'; for (const q of [p, o]) { this.changer(q, 'bloque'); q.etour = 20; q.vx = -q.face * 5; } this.dire('parade', { p: -1, x: (p.x + o.x) / 2, y: 1.2 }); return; }
    } else if (o.jongle >= 9 && o.etat === 'air') return;
    this.toucher(p, o, c, Math.max(l + .15, Math.min(h - .1, (y0 + y1) / 2)));
  }
  peutGarder(o, c, dir) {
    if (o.y > 0 || c.type === 'saisie') return false;
    if (o.etat === 'bloque') return c.type === 'bas' ? !!(o.m & T.B) : c.type === 'saute' ? !(o.m & T.B) : true;
    if (o.etat !== 'libre') return false;
    const recule = o.m & (dir > 0 ? T.D : T.G); // tenir l'arrière garde aussi
    if (!(o.m & T.GARDE) && !recule) return false;
    return c.type === 'bas' ? !!(o.m & T.B) : c.type === 'saute' ? !(o.m & T.B) : true;
  }
  toucher(p, o, c, y, tir) {
    const i = this.j.indexOf(p), dir = tir ? Math.sign(tir.v) : c.passe ? (Math.sign(p.vx) || p.face) : p.face, x = tir ? tir.x : o.x - dir * .22;
    if (!tir) p.touche = 'garde';
    if (this.peutGarder(o, c, dir)) {
      if (o.tGarde < 8 && o.m & T.GARDE && !c.ultime && !o.sansParade) { // parade au bon moment
        o.energie = Math.min(100, o.energie + 16); o.compte.parade = (o.compte.parade || 0) + 1; this.geler(16);
        if (!tir) { this.changer(p, 'touche'); p.reac = 'tete'; p.etour = 28; p.vx = -p.face * 2.5; }
        this.changer(o, 'libre'); o.inv = 6; o.tGarde = 99; this.dire('parade', { p: 1 - i, x, y }); return;
      }
      const deg = c.special || c.ultime || tir ? Math.round((tir ? c.tir.deg : c.deg) * .14) : 0;
      o.pv = Math.max(1, o.pv - deg); o.bouclier -= [0, 6, 10, 17][c.force] + (c.ultime ? 18 : 0); const bas = !!(o.m & T.B);
      this.changer(o, 'bloque'); o.bas = bas; o.etour = c.garde; o.vx = dir * c.recul * 1.1; this.geler(5 + c.force * 2); o.energie = Math.min(100, o.energie + 2); p.energie = Math.min(100, p.energie + 2);
      if (Math.abs(o.x) > BORD - .2 && !tir) p.vx = -dir * c.recul * 1.3;
      this.dire('garde', { p: 1 - i, x, y, force: c.force });
      if (o.bouclier <= 0) { o.bouclier = 0; this.changer(o, 'etourdi'); this.geler(20); this.dire('brise', { p: 1 - i, x, y }); }
      return;
    }
    if (!tir) p.touche = 'net';
    const contre = o.etat === 'attaque' && !o.rafale && o.f <= (o.coup?.d || 0) + (o.coup?.a || 0);
    if (!['touche', 'air', 'etourdi'].includes(o.etat)) { p.combo = 0; p.comboDeg = 0; o.jongle = 0; o.rebond = o.rebondSol = 0; }
    p.combo++;
    const ech = ECHELLE[Math.min(p.combo, ECHELLE.length) - 1] * (contre ? 1.2 : 1);
    this.blesser(p, o, Math.round((tir ? c.tir.deg : c.deg) * ech));
    p.compte[p.nomCoup] = (p.compte[p.nomCoup] || 0) + 1; p.compte.combo = Math.max(p.compte.combo || 0, p.combo);
    p.energie = Math.min(100, p.energie + (c.ultime ? 0 : 1.6 + c.force * 1.2)); o.energie = Math.min(100, o.energie + 1.2 + c.force * .8);
    const enAir = o.y > .05 || o.etat === 'air', mort = o.pv <= 0;
    if (c.ultime && !tir && !enAir && !mort) {
      p.rafale = { i: 0, f: 0 }; this.changer(o, 'tenu'); o.f = 0; o.reac = 'ventre'; this.geler(16); o.face = -p.face; this.dire('touche', { p: i, x, y, force: 3, special: 1, coup: 'X' }); return;
    }
    const cote = dir;
    if (c.lance || enAir || mort || contre && c.force === 3) {
      this.changer(o, 'air'); o.jongle++; const [lx, ly] = c.lance || (enAir ? [1.6, 4.6] : [4, 3.4]);
      const pes = Math.max(.55, 1 - .07 * (o.jongle - 1));
      o.vx = cote * (enAir && !c.chute ? Math.min(lx, 2.2) : lx); o.vy = mort && !enAir ? Math.max(ly, 5) : enAir ? Math.max(ly, 4.8) * pes : ly; if (c.chute && enAir) o.vy = -9.5; o.rebond = c.chute ? 1 : o.rebond;
      o.vol = c.chute && enAir ? 'rabattu' : lx > 5 ? 'projete' : ly > 7 ? 'leve' : 'air';
      o.y = Math.max(o.y, .02);
      if (enAir && p.coup?.air) { p.vy = Math.max(p.vy, 3.6 * pes); p.vx = o.vx * .8; }
    } else {
      const bas = o.bas; this.changer(o, 'touche'); o.bas = bas; o.etour = Math.max(9, c.etour + (contre ? 6 : 0) - Math.floor(p.combo / 4)); o.vx = cote * c.recul; o.reac = c.reac || 'ventre';
      if (Math.abs(o.x) > BORD - .25 && !tir) { p.vx = -cote * c.recul; p.elan = -cote * c.recul * .8; }
    }
    o.face = -cote; this.geler(mort ? 28 : GEL[c.force] + (contre ? 6 : 0));
    this.dire('touche', { p: i, x, y, force: c.force, special: c.special || c.ultime ? 1 : 0, coup: p.nomCoup, contre, dir: cote, tir: !!tir });
    if (contre) this.dire('contre', { p: i });
  }
  blesser(p, o, deg) {
    p.comboDeg += deg; o.pv = Math.max(0, o.pv - deg);
    if (this.opt.entrainement) o.pv = Math.max(1, o.pv);
    if (o.pv <= 0 && this.phase === 'combat') { this.dire('ko', { p: this.j.indexOf(o) }); this.finManche(p); }
  }
  rafale(p, o) {
    const r = p.rafale, L = p.coup.rafale, e = L[r.i]; r.f++;
    p.vx = 0; const but = o.x - p.face * 1.12; p.x += (but - p.x) * .25;
    if (r.f === e[1]) {
      const fin = r.i === L.length - 1; p.combo++;
      const deg = Math.round(e[2] * (fin ? 1 : .9)); if (!fin) { p.comboDeg += deg; o.pv = Math.max(1, o.pv - deg); } else this.blesser(p, o, deg);
      this.dire('touche', { p: this.j.indexOf(p), x: o.x - p.face * .2, y: 1 + (r.i % 3) * .2, force: fin ? 3 : 2, special: 1, coup: 'X', dir: p.face, final: fin, i: r.i });
      o.f = 0; o.y = 0; o.reac = ['tete', 'ventre', 'tete', 'ventre', 'tete', 'vrille', 'ventre'][r.i % 7]; this.geler(fin ? 26 : 6); o.x = Math.max(-BORD, Math.min(BORD, o.x + p.face * .06));
      if (fin) { this.changer(o, 'air'); o.y = .05; o.vx = p.face * 8; o.vy = 6; o.jongle = 9; o.vol = 'ultime'; o.rebond = 0; p.fin = 1; p.compte.X = (p.compte.X || 0) + 1; }
    }
    if (r.f >= e[1] + (r.i === L.length - 1 ? 26 : 3)) { r.i++; r.f = 0; if (r.i >= L.length) { this.changer(p, 'libre'); p.vx = 0; } }
  }
  projectiles() {
    for (const t of this.tirs) {
      t.x += t.v * DT; t.vie--; const o = this.j[1 - t.p], p = this.j[t.p];
      for (const u of this.tirs) if (u !== t && u.p !== t.p && u.vie > 0 && t.vie > 0 && Math.abs(u.x - t.x) < .5) { u.vie = t.vie = 0; this.dire('annule', { x: (u.x + t.x) / 2, y: 1.1 }); }
      if (t.vie > 0 && Math.abs(o.x - t.x) < .38 + t.c.tir.r * .5 && o.inv <= 0 && o.pv > 0) { const [l, h] = this.corps(o); if (t.y - t.c.tir.r < h && t.y + t.c.tir.r > l) { t.vie = 0; this.toucher(p, o, t.c, t.y, t); } }
      if (Math.abs(t.x) > BORD + 3) t.vie = 0;
      if (t.vie <= 0) this.dire('finTir', { x: t.x, y: t.y, p: t.p });
    }
    this.tirs = this.tirs.filter(t => t.vie > 0);
  }
}
