// Règles du match, sans affichage : la page les dessine, et atelier/essais.mjs y fait jouer des robots.
export const PANIER = { x: 0, z: 1.575 }, L3 = 6.75;
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), lim = (x, a, b) => Math.min(b, Math.max(a, x));
export const points = p => (p.z < 2.99 ? Math.abs(p.x) > 6.6 : dist(p, PANIER) > L3) ? 3 : 2;
// s2, s3 : tirs réussis et tirés avant le match ; v2, v3 : ce qu'il vaut vraiment (on ne le sait pas quand il a peu tiré)
export const EFFECTIF = {
  moussa: { nom: 'Moussa', num: 7, s2: [21, 30], s3: [2, 10], v2: .7, v3: .2, vit: 4.7, lieux: [[-2.4, 2.6], [2.4, 2.6], [1.9, 4.6], [-1.9, 4.6]] },
  ines: { nom: 'Inès', num: 10, s2: [18, 40], s3: [24, 60], v2: .45, v3: .4, vit: 5.1, lieux: [[-6.3, 5], [6.3, 5], [-4.2, 7.9], [4.2, 7.9]] },
  tom: { nom: 'Tom', num: 23, s2: [25, 50], s3: [12, 40], v2: .5, v3: .3, vit: 4.9, lieux: [[-5.9, 6.2], [5.9, 6.2], [-3, 3.6], [3, 3.6]] },
  naim: { nom: 'Naïm', num: 4, s2: [36, 60], s3: [5, 20], v2: .6, v3: .25, vit: 5, lieux: [[-3.4, 3.6], [3.4, 3.6], [0, 5.6], [5, 7.2]] },
  awa: { nom: 'Awa', num: 15, s2: [4, 5], s3: [2, 3], v2: .5, v3: .32, vit: 5.2, neuve: true, lieux: [[-4.6, 7.4], [4.6, 7.4], [-2.8, 3.4], [2.8, 3.4]] },
  hugo: { nom: 'Hugo', num: 9, s2: [32, 50], s3: [3, 20], v2: .64, v3: .15, vit: 4.6, lieux: [[-2.3, 2.8], [2.3, 2.8], [0, 4.9]] },
  yanis: { nom: 'Yanis', num: 31, s2: [14, 40], s3: [27, 60], v2: .35, v3: .45, vit: 5, lieux: [[-6.2, 5.2], [6.2, 5.2], [3.6, 8.1]] },
  mei: { nom: 'Mei', num: 12, s2: [20, 40], s3: [8, 40], v2: .5, v3: .2, vit: 5.1, lieux: [[-3.6, 4], [3.6, 4], [-1, 6]] }
};
export const EUX = ['yanis', 'hugo', 'mei'];
// le défenseur proche coûte une part des chances
export const ETATS = { libre: { k: 1, nom: 'Libre' }, gene: { k: .75, nom: 'Gêné' }, colle: { k: .5, nom: 'Collé' } };
const DEPART = [[0, 8.6], [-5.2, 6.4], [5.2, 6.4]];
export class Match {
  constructor(nous, { alea = Math.random, mi = 5, dit = () => {} } = {}) {
    this.alea = alea; this.dit = dit; this.mi = mi; const f = (id, eq) => ({ id, eq, ...EFFECTIF[id], x: 0, z: 6, vx: 0, vz: 0, but: null, j2: [0, 0], j3: [0, 0], suite: 0, retard: 0 });
    this.nous = nous.map(i => f(i, 0)); this.eux = EUX.map(i => f(i, 1)); this.score = [0, 0]; this.tour = 0; this.total = mi * 4; this.phase = 'pause'; this.tirs = []; this.ecran = null; this.ecranOuvert = false; this.presse = null; this.chrono = 18; this.prolong = false;
  }
  get att() { return this.cote ? this.eux : this.nous; } get def() { return this.cote ? this.nous : this.eux; }
  changer(i, id) { const a = this.nous[i]; this.nous[i] = { ...a, id, eq: 0, ...EFFECTIF[id], j2: [0, 0], j3: [0, 0], suite: 0, ...(this.banc?.[id] || {}) }; (this.banc ??= {})[a.id] = { j2: a.j2, j3: a.j3 }; }
  commencer(cote) {
    this.cote = cote; this.phase = 'place'; this.t = 0; this.chrono = 18; this.ecran = null; const P = this.alea() < .5 ? 1 : -1, ordre = [0, 1, 2].sort(() => this.alea() - .5);
    this.porteur = this.att[ordre[0]]; ordre.forEach((o, i) => { const a = this.att[o], d = this.def[o]; a.home = { x: DEPART[i][0] * P, z: DEPART[i][1] }; a.but = { ...a.home }; a.garde = d; d.garde = a; a.repos = 1 + this.alea() * 1.4; a.libre = 0; }); this.changes = 2; this.passes = 0; this.pense = 1.3 + this.alea() * .5; this.presse = cote ? null : this.presse; if (cote) this.presse = this.att[ordre[0]];
  }
  ecart(a) { let m = 99; for (const d of this.def) { if (d.saute) continue; m = Math.min(m, dist(a, d)); } return m; }
  etat(a) { const e = this.ecart(a); return e < 1.15 ? 'colle' : e < 1.95 ? 'gene' : 'libre'; }
  stat(a, n) { const s = a['s' + n], j = a['j' + n]; return [s[0] + j[0], s[1] + j[1]]; }
  surveille(a) { return a.eq === 0 && a.suite >= 2; }
  couloir(a) { const p = this.porteur, L = dist(p, a); if (L < .5) return false; for (const d of this.def) { const t = ((d.x - p.x) * (a.x - p.x) + (d.z - p.z) * (a.z - p.z)) / (L * L); if (t > .12 && t < .93 && Math.hypot(p.x + (a.x - p.x) * t - d.x, p.z + (a.z - p.z) * t - d.z) < .55) return d; } return false; }
  // --- gestes du joueur
  courir(x, z) { if (this.phase !== 'jeu' || this.cote) return; this.porteur.but = { x: lim(x, -7.1, 7.1), z: lim(z, .5, 10.4) }; }
  passer(a) {
    if (this.phase !== 'jeu' || a === this.porteur || a.eq !== this.porteur.eq) return false; const d = this.couloir(a), p = this.porteur; this.passes++; this.phase = 'passe'; this.vol = { de: p, a: d || a, t: 0, d: .2 + dist(p, d || a) / 15, perdu: !!d, pour: a }; p.but = null; if (this.ecran) this.ecran = null; a.but = null; a.vx *= .3; a.vz *= .3; this.dit('passe', this.vol); return true;
  }
  bloquer() { if (!this.ecranOuvert || this.ecran || this.phase !== 'jeu' || this.cote) return false; const g = this.porteur.garde, a = this.nous.filter(x => x !== this.porteur).sort((x, y) => dist(x, g) - dist(y, g))[0]; this.ecran = { a, g, t: 0, pris: 0 }; this.dit('ecran', this.ecran); return true; }
  presser(a) { if (!this.cote || this.presse === a || !['place', 'jeu', 'passe'].includes(this.phase)) return; if (this.phase !== 'place') { if (!this.changes) return this.dit('plus'); this.changes--; } this.presse = a; this.dit('presse', a); }
  option(a) { const n = points(a), e = this.etat(a), s = this.stat(a, n); return { a, id: a.id, nom: a.nom, n, e, s: s.slice(), p: a['v' + n] * ETATS[e].k, vu: s[0] / s[1] * ETATS[e].k }; }
  tirer() {
    if (this.phase !== 'jeu') return null; const a = this.porteur, o = this.option(a); o.autres = this.att.filter(x => x !== a && !this.couloir(x)).map(x => this.option(x)); o.cote = this.cote; o.pres = dist(a, PANIER) < 2.7; o.chrono = this.chrono; o.avant = this.score.slice(); o.tour = this.tour; o.dernier = this.tour >= this.total - 2;
    o.ok = this.alea() < o.p; a['j' + o.n][1]++; if (o.ok) { a['j' + o.n][0]++; a.suite++; } else a.suite = 0; for (const b of this.att) if (b !== a) b.suite = 0; this.tirs.push(o); this.phase = 'tir'; this.tir = o; for (const p of [...this.att, ...this.def]) { p.vx *= .3; p.vz *= .3; } this.dit('tir', o); return o;
  }
  // la page appelle « conclure » quand le ballon a fini son vol
  conclure() { const o = this.tir; if (o.ok) this.score[this.cote] += o.n; this.phase = 'fini'; this.dit('fin', { tir: o }); }
  perdre(raison) { this.phase = 'fini'; this.att.forEach(a => { a.suite = 0; }); this.dit('fin', { perdu: raison }); }
  suivant() {   // null : match terminé ; 'mi' : mi-temps
    this.tour++; if (this.tour >= this.total) { if (this.score[0] === this.score[1]) { this.total += 2; this.prolong = true; } else return null; } return this.tour === this.mi * 2 ? 'mi' : this.tour % 2;
  }
  // --- une image
  maj(dt) {
    this.t += dt; const P = this.porteur; if (this.phase === 'place') { let ok = true; for (const a of this.att) { this.vers(a, a.home, a.vit * 1.05, dt); if (dist(a, a.home) > .45) ok = false; } this.defendre(dt, 1.25); if (ok && this.t > .8 || this.t > 3.2) { this.phase = 'jeu'; this.t = 0; this.dit('jeu'); } return; }
    if (this.phase === 'passe') { const v = this.vol; v.t += dt; this.bouger(dt); this.defendre(dt); if (v.t >= v.d) { if (v.perdu) return this.perdre('coupe'); this.porteur = v.a; v.a.but = null; this.phase = 'jeu'; this.pense = .4 + this.alea() * .6; this.dit('recu', v.a); } return; }
    if (this.phase === 'tir' || this.phase === 'fini') { for (const a of [...this.att, ...this.def]) this.frein(a, dt); return; }
    if (this.phase !== 'jeu') return; this.chrono -= dt; if (this.chrono <= 0) return this.perdre('temps');
    if (this.cote) this.robot(dt); else if (P.but) { if (dist(P, P.but) < .2) P.but = null; } if (this.phase !== 'jeu') return; if (P.but) this.vers(P, P.but, P.vit * .92, dt); else this.frein(P, dt); this.bouger(dt); this.defendre(dt);
  }
  vers(a, b, v, dt) { const d = dist(a, b), w = Math.min(v, d * 4.5), k = 1 - Math.exp(-7 * dt), ux = d ? (b.x - a.x) / d : 0, uz = d ? (b.z - a.z) / d : 0; a.vx += (ux * w - a.vx) * k; a.vz += (uz * w - a.vz) * k; this.pas(a, dt); }
  frein(a, dt) { const k = Math.exp(-9 * dt); a.vx *= k; a.vz *= k; this.pas(a, dt); }
  pas(a, dt) { a.x = lim(a.x + a.vx * dt, -7.3, 7.3); a.z = lim(a.z + a.vz * dt, .4, 10.7); for (const b of [...this.nous, ...this.eux]) { if (b === a) continue; const dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz) || .01; if (d < .62) { const k = (.62 - d) * .5; a.x += dx / d * k; a.z += dz / d * k; } } }
  bouger(dt) {   // démarquages des joueurs sans ballon
    for (const a of this.att) { if (a === this.porteur || this.phase === 'passe' && a === this.vol.a) { if (a !== this.porteur) this.frein(a, dt); continue; }
      if (this.ecran?.a === a) { const E = this.ecran, g = E.g, p = this.porteur; E.t += dt; const dx = g.x - p.x, dz = g.z - p.z, d = Math.hypot(dx, dz) || 1, c = { x: g.x - dz / d * .55, z: g.z + dx / d * .55 }; if (!E.pris) { this.vers(a, c, a.vit * 1.1, dt); if (dist(a, g) < .85 || E.t > 2.2) { E.pris = 1; E.t = 0; g.bloque = 1.5; this.dit('pris', E); } } else { this.frein(a, dt); if (E.t > 1.3) { this.ecran = null; a.repos = .3; } } continue; }
      a.repos -= dt; if (a.repos <= 0) { const o = a.lieux.filter(l => dist({ x: l[0], z: l[1] }, a) > 1.6 && this.att.every(b => b === a || dist(b.but || b, { x: l[0], z: l[1] }) > 2.6)); const l = (o.length ? o : a.lieux)[this.alea() * (o.length || a.lieux.length) | 0]; a.but = { x: l[0], z: l[1] }; a.repos = 1.9 + this.alea() * 1.6; } if (a.but) this.vers(a, a.but, a.vit * .88, dt); else this.frein(a, dt); }
  }
  defendre(dt, f = 1) {   // chaque défenseur reste entre son joueur et le panier, avec un temps de retard
    for (const d of this.def) { const a = d.garde; if (d.bloque > 0) { d.bloque -= dt; this.frein(d, dt); continue; } const balle = a === this.porteur; let e; if (this.cote) e = a === this.presse ? .85 : balle ? 2.15 : 2.35; else e = this.surveille(a) ? .8 : balle ? 1.25 : 1.75;
      d.vu ??= { x: a.x, z: a.z }; const r = this.cote && a === this.presse ? 5 : 3.6, k = 1 - Math.exp(-r * dt); d.vu.x += (a.x - d.vu.x) * k; d.vu.z += (a.z - d.vu.z) * k; const q = d.vu, L = dist(q, PANIER) || 1, m = Math.min(e, L * .6), b = { x: q.x + (PANIER.x - q.x) / L * m, z: q.z + (PANIER.z - q.z) / L * m }; this.vers(d, b, d.vit * (this.cote && a === this.presse ? 1.08 : .96) * f, dt); }
  }
  robot(dt) {   // l'attaque adverse : il lit le jeu comme un bon joueur, avec un peu de flou
    const P = this.porteur; this.pense -= dt; if (this.pense > 0) return; const val = a => { const o = this.option(a); return o.p * o.n + (this.alea() - .5) * .22; }, moi = val(P), autres = this.att.filter(a => a !== P && !this.couloir(a)).map(a => [val(a), a]).sort((x, y) => y[0] - x[0]), m = autres[0]; if (this.passes < 3 && this.chrono > 4 && m && m[0] > moi + .08) { this.passer(m[1]); return; } if (moi < .75 && this.chrono > 5 && !P.essai) { P.essai = 1; P.but = { x: P.x * .6, z: Math.max(2.4, P.z - 2) }; this.pense = .8; return; } P.essai = 0; this.tirer();
  }
}
// rejoue les mêmes tirs : les mêmes choix, d'autres hasards
export function rejouer(tirs, n = 100, alea = Math.random) { const R = []; for (let i = 0; i < n; i++) { const s = [0, 0]; for (const t of tirs) if (alea() < t.p) s[t.cote] += t.n; R.push(s); } return R; }
