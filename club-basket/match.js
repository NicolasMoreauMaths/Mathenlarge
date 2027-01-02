// Règles du match dirigé depuis le banc, sans affichage : la page les dessine, et atelier/essais.mjs y fait jouer des robots.
export const PANIER = { x: 0, z: 1.575 }, L3 = 6.75;
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), lim = (x, a, b) => Math.min(b, Math.max(a, x));
export const points = p => (p.z < 2.99 ? Math.abs(p.x) > 6.6 : dist(p, PANIER) > L3) ? 3 : 2;
// s2, s3 : tirs réussis et tirés avant le match ; v2, v3 : ce qu'il vaut vraiment (on ne le sait pas quand il a peu tiré)
export const EFFECTIF = {
  moussa: { nom: 'Moussa', num: 7, s2: [21, 30], s3: [2, 10], v2: .7, v3: .2, vit: 4.7, lieux: [[-2.4, 2.6], [2.4, 2.6], [1.9, 4.6], [-1.9, 4.6]] },
  ines: { f: 1, nom: 'Inès', num: 10, s2: [18, 40], s3: [24, 60], v2: .45, v3: .4, vit: 5.1, lieux: [[-6.3, 5], [6.3, 5], [-4.2, 7.9], [4.2, 7.9]] },
  tom: { nom: 'Tom', num: 23, s2: [22, 50], s3: [14, 40], v2: .44, v3: .35, vit: 4.9, lieux: [[-5.9, 6.2], [5.9, 6.2], [-3, 3.6], [3, 3.6]] },
  naim: { nom: 'Naïm', num: 4, s2: [33, 60], s3: [6, 20], v2: .55, v3: .3, vit: 5, lieux: [[-3.4, 3.6], [3.4, 3.6], [0, 5.6], [5, 7.2]] },
  awa: { f: 1, nom: 'Awa', num: 15, s2: [4, 5], s3: [2, 3], v2: .5, v3: .32, vit: 5.2, neuve: true, lieux: [[-4.6, 7.4], [4.6, 7.4], [-2.8, 3.4], [2.8, 3.4]] },
  hugo: { nom: 'Hugo', num: 9, s2: [30, 50], s3: [3, 20], v2: 0.6, v3: 0.15, vit: 4.6, lieux: [[-2.3, 2.8], [2.3, 2.8], [0, 4.9]] },
  yanis: { nom: 'Yanis', num: 31, s2: [14, 40], s3: [26, 60], v2: 0.35, v3: 0.43, vit: 5, lieux: [[-6.2, 5.2], [6.2, 5.2], [3.6, 8.1]] },
  mei: { f: 1, nom: 'Mei', num: 12, s2: [20, 40], s3: [8, 40], v2: 0.5, v3: 0.2, vit: 5.1, lieux: [[-3.6, 4], [3.6, 4], [-4.4, 7.9]] },
  ilyes: { nom: 'Ilyes', num: 8, s2: [18, 40], s3: [21, 50], v2: 0.45, v3: 0.42, vit: 5, lieux: [[-6.2, 5.2], [6.2, 5.2], [3.6, 8.1]] },
  sarah: { f: 1, nom: 'Sarah', num: 21, s2: [16, 40], s3: [24, 60], v2: 0.4, v3: 0.4, vit: 5.1, lieux: [[-6.2, 5.2], [6.2, 5.2], [3.6, 8.1]] },
  leo: { nom: 'Léo', num: 5, s2: [24, 40], s3: [6, 30], v2: 0.6, v3: 0.2, vit: 4.7, lieux: [[-2.3, 2.8], [2.3, 2.8], [0, 4.9]] },
  karim: { nom: 'Karim', num: 14, s2: [42, 60], s3: [2, 20], v2: 0.7, v3: 0.1, vit: 4.6, lieux: [[-2.3, 2.8], [2.3, 2.8], [0, 4.9]] },
  jade: { f: 1, nom: 'Jade', num: 6, s2: [22, 40], s3: [18, 50], v2: 0.55, v3: 0.36, vit: 5.2, lieux: [[-3.6, 4], [3.6, 4], [-4.4, 7.9]] },
  enzo: { nom: 'Enzo', num: 33, s2: [33, 60], s3: [10, 40], v2: 0.55, v3: 0.25, vit: 4.8, lieux: [[-2.3, 2.8], [2.3, 2.8], [0, 4.9]] },
  malik: { nom: 'Malik', num: 11, s2: [7, 10], s3: [2, 10], v2: 0.74, v3: 0.15, vit: 4.8, lieux: [[-2.3, 2.8], [2.3, 2.8], [0, 4.9]] },
  lou: { f: 1, nom: 'Lou', num: 18, s2: [4, 10], s3: [4, 10], v2: 0.45, v3: 0.44, vit: 5.1, lieux: [[-6.2, 5.2], [6.2, 5.2], [3.6, 8.1]] },
  theo: { nom: 'Théo', num: 27, s2: [6, 10], s3: [3, 10], v2: 0.6, v3: 0.3, vit: 4.8, lieux: [[-3.6, 4], [3.6, 4], [-4.4, 7.9]] },
  nora: { f: 1, nom: 'Nora', num: 13, s2: [5, 10], s3: [5, 10], v2: 0.5, v3: 0.46, vit: 5.1, lieux: [[-6.2, 5.2], [6.2, 5.2], [3.6, 8.1]] },
  victor: { nom: 'Victor', num: 20, s2: [6, 10], s3: [2, 10], v2: 0.62, v3: 0.25, vit: 4.8, lieux: [[-3.6, 4], [3.6, 4], [-4.4, 7.9]] },
  samir: { nom: 'Samir', num: 44, s2: [7, 10], s3: [1, 10], v2: 0.68, v3: 0.1, vit: 4.8, lieux: [[-2.3, 2.8], [2.3, 2.8], [0, 4.9]] },
  rose: { f: 1, nom: 'Rose', num: 3, s2: [5, 10], s3: [5, 10], v2: 0.5, v3: 0.5, vit: 5.1, lieux: [[-6.2, 5.2], [6.2, 5.2], [3.6, 8.1]] },
  jin: { nom: 'Jin', num: 22, s2: [7, 10], s3: [4, 10], v2: 0.66, v3: 0.42, vit: 4.8, lieux: [[-3.6, 4], [3.6, 4], [-4.4, 7.9]] },
  paul: { nom: 'Paul', num: 41, s2: [8, 10], s3: [2, 10], v2: 0.76, v3: 0.2, vit: 4.8, lieux: [[-2.3, 2.8], [2.3, 2.8], [0, 4.9]] },
  eva: { f: 1, nom: 'Eva', num: 17, s2: [6, 10], s3: [5, 10], v2: 0.55, v3: 0.48, vit: 5.1, lieux: [[-6.2, 5.2], [6.2, 5.2], [3.6, 8.1]] },
  clara: { f: 1, nom: 'Clara', num: 28, s2: [7, 10], s3: [3, 10], v2: 0.7, v3: 0.3, vit: 4.8, lieux: [[-3.6, 4], [3.6, 4], [-4.4, 7.9]] },
  diego: { nom: 'Diego', num: 55, s2: [7, 10], s3: [4, 10], v2: 0.74, v3: 0.35, vit: 4.8, lieux: [[-2.3, 2.8], [2.3, 2.8], [0, 4.9]] },
  lina: { f: 1, nom: 'Lina', num: 2, s2: [5, 10], s3: [3, 10], v2: 0.5, v3: 0.3, vit: 4.8, lieux: [[-3.6, 4], [3.6, 4], [-4.4, 7.9]] },
  alix: { f: 1, nom: 'Alix', num: 16, s2: [5, 10], s3: [3, 10], v2: 0.5, v3: 0.3, vit: 5.1, lieux: [[-6.2, 5.2], [6.2, 5.2], [3.6, 8.1]] },
  marius: { nom: 'Marius', num: 24, s2: [5, 10], s3: [3, 10], v2: 0.5, v3: 0.3, vit: 4.8, lieux: [[-2.3, 2.8], [2.3, 2.8], [0, 4.9]] },
  zoe: { f: 1, nom: 'Zoé', num: 19, s2: [5, 10], s3: [3, 10], v2: 0.5, v3: 0.3, vit: 4.8, lieux: [[-3.6, 4], [3.6, 4], [-4.4, 7.9]] },
  nathan: { nom: 'Nathan', num: 30, s2: [5, 10], s3: [3, 10], v2: 0.5, v3: 0.3, vit: 5.1, lieux: [[-6.2, 5.2], [6.2, 5.2], [3.6, 8.1]] },
  julie: { f: 1, nom: 'Julie', num: 35, s2: [5, 10], s3: [3, 10], v2: 0.5, v3: 0.3, vit: 4.8, lieux: [[-3.6, 4], [3.6, 4], [-4.4, 7.9]] }
};
export const RECRUES = ['lina', 'alix', 'marius', 'zoe', 'nathan', 'julie'];
export const NOUS = ['moussa', 'ines', 'tom', 'naim', 'awa'];
export const EQUIPES = { nous: { nom: 'Comètes', coul: '#e2521f', j: NOUS }, faucons: { nom: 'Faucons', coul: '#2547c9', j: ['yanis', 'hugo', 'mei'] }, cobras: { nom: 'Cobras', coul: '#14805a', j: ['ilyes', 'sarah', 'leo'] }, orages: { nom: 'Orages', coul: '#7a35a5', j: ['karim', 'jade', 'enzo'] },
  requins: { nom: 'Requins', coul: '#0c7686', j: ['malik', 'lou', 'theo'] }, lynx: { nom: 'Lynx', coul: '#96700a', j: ['nora', 'victor', 'samir'] }, pumas: { nom: 'Pumas', coul: '#ad2463', j: ['rose', 'jin', 'paul'] }, viperes: { nom: 'Vipères', coul: '#55760f', j: ['eva', 'clara', 'diego'] } };
// le défenseur proche coûte une part des chances
export const ETATS = { libre: { k: 1, nom: 'Libre' }, gene: { k: .75, nom: 'Gêné' }, colle: { k: .5, nom: 'Collé' } };
// lieux de tir selon la consigne
export const LIEUX = { 2: [[-2.5, 2.7], [2.5, 2.7], [-3.5, 4.2], [3.5, 4.2], [0, 5.2]], 3: [[-6.2, 5.2], [6.2, 5.2], [-4.4, 7.9], [4.4, 7.9], [0, 8.9]] };
// boosts : un de chaque par mi-temps
export const BOOSTS = { confiance: { nom: 'Confiance', txt: '+20 % de réussite à un joueur pour 3 tirs : 40 % devient 60 %', cible: true }, mur: { nom: 'Mur', txt: 'Un quart en moins pour les 3 prochains tirs adverses' }, souffle: { nom: 'Souffle', txt: 'Un joueur retrouve toute son énergie', cible: true } };
export const FATIGUE = 40;
const DEPART = [[0, 8.6], [-5.2, 6.4], [5.2, 6.4]];
export class Match {
  constructor(nous, { alea = Math.random, mi = 8, dit = () => {}, adv = 'faucons', fiches = {}, presse = null, effectif = NOUS, boosts = 1 } = {}) {
    this.alea = alea; this.dit = dit; this.mi = mi; this.adv = adv; const f = (id, eq) => ({ id, eq, ...EFFECTIF[id], ...(fiches[id] || {}), presse: id === presse, x: 0, z: 6, vx: 0, vz: 0, but: null, j2: [0, 0], j3: [0, 0], suite: 0, energie: 100, zone: 0, confiance: 0 });
    this.tous = effectif.map(i => f(i, 0)); this.nous = nous.map(i => this.tous.find(a => a.id === i)); this.eux = EQUIPES[adv].j.map(i => f(i, 1)); this.score = [0, 0]; this.tour = 0; this.total = mi * 4; this.phase = 'pause'; this.tirs = []; this.choix = []; this.prolong = false; this.chrono = 16;
    this.prio = null; this.colle = null; this.vise = null; this.mur = 0; this.boosts = { confiance: boosts, mur: boosts, souffle: boosts }; this.avecBoosts = boosts; this.entrees = []; this.calme = [1, 1]; this.moment = null;
  }
  get att() { return this.cote ? this.eux : this.nous; } get def() { return this.cote ? this.nous : this.eux; } get banc() { return this.tous.filter(a => !this.nous.includes(a)); }
  // --- consignes, possibles à tout moment
  tirerA(a, n) { a.zone = n; a.repos = 0; }
  priorite(a) { this.prio = this.prio === a ? null : a; }
  coller(a) { this.colle = a; }
  remplacer(sort, entre) {   // se fait au prochain arrêt de jeu
    if (!this.nous.includes(sort) || this.nous.includes(entre)) return; this.entrees = this.entrees.filter(e => e[0] !== sort && e[1] !== entre); this.entrees.push([sort, entre]); if (this.phase === 'fini' || this.phase === 'pause') this.echanger();
  }
  echanger() { for (const [s, e] of this.entrees) { const i = this.nous.indexOf(s); if (i < 0) continue; this.nous[i] = e; Object.assign(e, { x: -7.2, z: 5 + i, vx: 0, vz: 0, suite: 0, vu: null }); if (this.prio === s) this.prio = null; if (this.vise === s) this.vise = null; this.dit('entre', { s, e }); } this.entrees = []; }
  booster(b, a) { if (!this.boosts[b] || BOOSTS[b].cible && !a) return false; this.boosts[b]--; if (b === 'confiance') a.confiance = 3; if (b === 'souffle') a.energie = 100; if (b === 'mur') this.mur = 3; this.dit('boost', { b, a }); return true; }
  // --- déroulement
  commencer() {   // eux d'abord : la dernière action est pour nous
    this.echanger(); const cote = this.cote = 1 - this.tour % 2; this.phase = 'place'; this.t = 0; this.chrono = 16; this.moment = null; this.force = null; this.serre = null; this.passes = 0; const P = this.alea() < .5 ? 1 : -1, ordre = [0, 1, 2].sort(() => this.alea() - .5);
    for (const a of this.tous) a.energie = lim(a.energie + (this.nous.includes(a) ? -3.4 : 5), 0, 100);
    this.porteur = this.att[ordre[0]]; ordre.forEach((o, i) => { const a = this.att[o], d = this.def[o]; a.home = { x: DEPART[i][0] * P, z: DEPART[i][1] }; a.but = { ...a.home }; a.garde = d; d.garde = a; a.repos = .6 + this.alea(); a.essai = 0; }); this.pense = 1 + this.alea() * .5; this.viser();
    const k = this.calme[cote]++, dern = this.tour >= this.total - 1 && Math.abs(this.score[0] - this.score[1]) <= 3 && this.score[0] <= this.score[1]; this.chaud = !cote && dern ? 'dernier' : k >= 2 && this.alea() < .55 || k >= 4 ? 'qui' : null; if (this.chaud) this.calme[cote] = 0; this.quand = 1.3 + this.alea() * 1.4;
  }
  viser() { const p = this.prio && this.nous.includes(this.prio) ? this.prio : null; this.cible = p && this.alea() < .75 ? p : this.nous[this.alea() * 3 | 0]; }
  ecart(a) { let m = 99; for (const d of this.def) m = Math.min(m, dist(a, d)); return m; }
  etat(a) { const e = this.ecart(a); return e < 1.15 ? 'colle' : e < 1.95 ? 'gene' : 'libre'; }
  stat(a, n) { return a['s' + n]; }   // la fiche d'entraînement ; les tirs du soir (j2, j3) sont affichés à part
  fatigue(a) { return !this.sansFatigue && a.eq === 0 && a.energie < FATIGUE; }
  couloir(a) { const p = this.porteur, L = dist(p, a); if (L < .5) return false; for (const d of this.def) { const t = ((d.x - p.x) * (a.x - p.x) + (d.z - p.z) * (a.z - p.z)) / (L * L); if (t > .12 && t < .93 && Math.hypot(p.x + (a.x - p.x) * t - d.x, p.z + (a.z - p.z) * t - d.z) < .55) return d; } return false; }
  // ce que vaut un tir : p est la vraie chance, vu celle qu'on peut calculer avec les chiffres affichés
  option(a, e = this.etat(a)) { const n = points(a), s = this.stat(a, n), plus = (a.confiance > 0 ? .2 : 0) + (a.presse ? .1 : 0), las = this.fatigue(a), mur = a.eq === 1 && this.mur > 0, k = ETATS[e].k * (las ? .75 : 1) * (mur ? .75 : 1), c = x => Math.min(.95, x + plus) * k; return { a, id: a.id, nom: a.nom, n, e, las, plus: Math.round(plus * 100), mur, s: s.slice(), p: c(a['v' + n]), vu: c(s[0] / s[1]) }; }
  passer(a) { const p = this.porteur; this.passes++; this.phase = 'passe'; this.vol = { de: p, a, t: 0, d: .2 + dist(p, a) / 15, pour: a }; p.but = null; a.but = null; a.vx *= .3; a.vz *= .3; this.dit('passe', this.vol); }
  tirer() {
    const a = this.porteur, o = this.force ? { ...this.force } : this.option(a); this.force = null; o.autres = this.att.filter(x => x !== a).map(x => this.option(x)); o.cote = this.cote; o.pres = dist(a, PANIER) < 2.9; o.avant = this.score.slice(); o.tour = this.tour; o.dernier = this.tour >= this.total - 1;
    o.ok = this.alea() < o.p; a['j' + o.n][1]++; if (o.ok) { a['j' + o.n][0]++; a.suite++; } else a.suite = 0; if (a.confiance > 0) a.confiance--; if (o.mur) this.mur--; this.tirs.push(o); this.phase = 'tir'; this.tir = o; for (const p of [...this.att, ...this.def]) { p.vx *= .3; p.vz *= .3; } this.dit('tir', o); return o;
  }
  conclure() {   // la page l'appelle quand le ballon a fini son vol
    const o = this.tir; if (o.ok) this.score[this.cote] += o.n; this.phase = 'fini'; if (!o.cote && o.a.suite >= 2 && this.vise !== o.a) { this.vise = o.a; this.neuf = true; } this.dit('fin', o);
  }
  suivant() { this.tour++; if (this.tour >= this.total) { if (this.score[0] === this.score[1]) { this.total += 2; this.prolong = true; } else return null; } if (this.tour === this.mi * 2) { if (this.avecBoosts) for (const b in this.boosts) this.boosts[b]++; for (const a of this.tous) a.energie = Math.min(100, a.energie + 20); return 'mi'; } return 1; }
  // --- moments chauds : le jeu se fige, on tranche
  figer(type) { const o = this.att.map(a => this.cote ? this.option(a, 'libre') : this.option(a)); this.moment = { type, o, cote: this.cote, avant: this.score.slice(), tour: this.tour }; this.phase = 'moment'; this.dit('moment', this.moment); }
  repondre(i) {   // i = null : trop tard, l'équipe se débrouille
    const M = this.moment; if (!M) return; this.moment = null; M.i = i; this.choix.push(M); this.phase = 'jeu'; let o;
    if (this.cote) { const v = x => x.vu * x.n + (this.alea() - .5) * .1, c = i ?? (this.alea() * 3 | 0); this.serre = M.o[c].a; o = M.o.filter((x, j) => j !== c).sort((x, y) => v(y) - v(x))[0]; } else o = M.o[i ?? (this.alea() * 3 | 0)];
    M.tir = o; this.force = o; if (o.a === this.porteur) this.tirer(); else this.passer(o.a);
  }
  // --- une image
  maj(dt) {
    this.t += dt; const P = this.porteur; if (this.phase === 'place') { let ok = true; for (const a of this.att) { this.vers(a, a.home, a.vit * 1.05, dt); if (dist(a, a.home) > .45) ok = false; } this.defendre(dt, 1.25); if (ok && this.t > .8 || this.t > 3.2) { this.phase = 'jeu'; this.t = 0; this.dit('jeu'); } return; }
    if (this.phase === 'passe') { const v = this.vol; v.t += dt; if (!this.force) this.bouger(dt); else for (const a of this.att) this.frein(a, dt); this.defendre(dt); if (v.t >= v.d) { this.porteur = v.a; v.a.but = null; this.phase = 'jeu'; this.pense = .35 + this.alea() * .5; this.dit('recu', v.a); if (this.force) this.tirer(); } return; }
    if (this.phase === 'tir' || this.phase === 'fini') { for (const a of [...this.att, ...this.def]) this.frein(a, dt); return; }
    if (this.phase !== 'jeu') return; this.chrono -= dt;
    if (this.chaud && this.t > this.quand) { const c = this.chaud; this.chaud = null; return this.figer(c); }
    if (this.cote) this.adverse(dt); else this.equipe(dt); if (this.phase !== 'jeu') return; if (P.but && dist(P, P.but) < .25) P.but = null; if (P.but) this.vers(P, P.but, P.vit * .92, dt); else this.frein(P, dt); this.bouger(dt); this.defendre(dt);
  }
  vers(a, b, v, dt) { const d = dist(a, b), w = Math.min(v, d * 4.5) * (this.fatigue(a) ? .85 : 1), k = 1 - Math.exp(-7 * dt), ux = d ? (b.x - a.x) / d : 0, uz = d ? (b.z - a.z) / d : 0; a.vx += (ux * w - a.vx) * k; a.vz += (uz * w - a.vz) * k; this.pas(a, dt); }
  frein(a, dt) { const k = Math.exp(-9 * dt); a.vx *= k; a.vz *= k; this.pas(a, dt); }
  pas(a, dt) { a.x = lim(a.x + a.vx * dt, -7.3, 7.3); a.z = lim(a.z + a.vz * dt, .4, 10.7); for (const b of [...this.nous, ...this.eux]) { if (b === a) continue; const dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz) || .01; if (d < .62) { const k = (.62 - d) * .5; a.x += dx / d * k; a.z += dz / d * k; } } }
  lieu(a) { const L = a.eq ? a.lieux : LIEUX[a.zone || (this.alea() < .5 ? 2 : 3)], o = L.filter(l => this.att.every(b => b === a || dist(b.but || b, { x: l[0], z: l[1] }) > 2.4) && dist({ x: l[0], z: l[1] }, a) > 1), l = (o.length ? o : L)[this.alea() * (o.length || L.length) | 0]; return { x: l[0], z: l[1] }; }
  bouger(dt) { for (const a of this.att) { if (a === this.porteur || this.phase === 'passe' && a === this.vol.a) { if (a !== this.porteur) this.frein(a, dt); continue; } a.repos -= dt; if (a.repos <= 0) { a.but = this.lieu(a); a.repos = 1.9 + this.alea() * 1.6; } if (a.but) this.vers(a, a.but, a.vit * .88, dt); else this.frein(a, dt); } }
  defendre(dt, f = 1) {   // chaque défenseur reste entre son joueur et le panier, avec un temps de retard
    for (const d of this.def) { const a = d.garde, serre = this.cote ? a === (this.serre || this.colle) : a === this.vise, e = serre ? .8 : this.cote ? 2.2 : 1.85;
      d.vu ??= { x: a.x, z: a.z }; const k = 1 - Math.exp(-(serre ? 6.5 : 3.6) * dt); d.vu.x += (a.x - d.vu.x) * k; d.vu.z += (a.z - d.vu.z) * k; const q = d.vu, L = dist(q, PANIER) || 1, m = Math.min(e, L * .6), b = { x: q.x + (PANIER.x - q.x) / L * m, z: q.z + (PANIER.z - q.z) / L * m }; this.vers(d, b, d.vit * (serre ? 1.08 : .96) * f, dt); }
  }
  equipe(dt) {   // notre attaque suit les consignes : chercher le joueur visé, dans sa zone
    const P = this.porteur; this.pense -= dt; if (this.pense > 0) return; const C = this.cible; if (P !== C) { if (!this.couloir(C) && (!C.zone || points(C) === C.zone || this.chrono < 7)) return this.passer(C); if (this.chrono < 5) this.cible = P; this.pense = .25; return; }
    const bon = !P.zone || points(P) === P.zone; if (!bon && this.chrono > 2) { if (!P.but) P.but = this.lieu(P); this.pense = .2; return; } if (this.etat(P) !== 'libre' && this.chrono > 9 && P.essai < 2) { P.essai++; P.but = this.lieu(P); this.pense = .9; return; } this.tirer();
  }
  adverse(dt) {   // l'attaque adverse lit le jeu comme un bon joueur, avec un peu de flou
    const P = this.porteur; this.pense -= dt; if (this.pense > 0) return; const val = a => { const o = this.option(a); return o.p * o.n + (this.alea() - .5) * .3; }, moi = val(P), m = this.att.filter(a => a !== P && !this.couloir(a)).map(a => [val(a), a]).sort((x, y) => y[0] - x[0])[0]; if (this.passes < 3 && this.chrono > 4 && m && m[0] > moi + .08) return this.passer(m[1]); if (moi < .75 && this.chrono > 5 && !P.essai) { P.essai = 1; P.but = this.lieu(P); this.pense = .8; return; } this.tirer();
  }
}
// rejoue les mêmes tirs : les mêmes choix, d'autres hasards
export function rejouer(tirs, n = 100, alea = Math.random) { const R = []; for (let i = 0; i < n; i++) { const s = [0, 0]; for (const t of tirs) if (alea() < t.p) s[t.cote] += t.n; R.push(s); } return R; }
// points attendus : ce que valaient les tirs en moyenne
export const attendus = (tirs, c) => tirs.reduce((s, t) => s + (t.cote === c ? t.p * t.n : 0), 0);
// ce que vaut un tir pour celui qui choisit : des points en moyenne, ou les chances de recoller à la dernière action
export const valeur = (M, o) => { if (M.type !== 'dernier') return o.vu * o.n; const r = M.avant[1] - M.avant[0]; return o.n > r ? o.vu : o.n === r ? o.vu * .5 : 0; };
// les mêmes tirs, mais deux fois plus ou deux fois moins nombreux
export function autreDuree(tirs, n, fois = 400) { const P = [0, 1].map(c => tirs.filter(t => t.cote === c)); let g = 0; for (let i = 0; i < fois; i++) { const s = [0, 0]; for (const c of [0, 1]) for (let k = 0; k < n; k++) { const t = P[c][Math.random() * P[c].length | 0]; if (Math.random() < t.p) s[c] += t.n; } g += s[0] > s[1] ? 1 : s[0] === s[1] ? .5 : 0; } return Math.round(g / fois * 100); }
