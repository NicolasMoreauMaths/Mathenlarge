// Trou d'essai « duel ». On vise à la main, on recule le club, on relâche à la bonne longueur. La balle se rejoue de là où elle s'arrête, contre un rival.
import { SceneDuel } from './duel-scene.js'; import { Son } from './son.js'; import { icone } from './icones.js'; import { lire, garder } from './etat.js'; import { dist } from './physique.js'; import { Golfeur } from './golfeur.js';
import { creerDuel, tir, chemin, croisement, rejouer, surPente, auBord, rival, replie, longueurs, redaction, libre, HAUT } from './duel-regles.js';
const $ = s => document.querySelector(s), pause = ms => new Promise(r => setTimeout(r, ms)), tactile = matchMedia('(pointer: coarse)').matches, dixieme = v => Math.round(v * 10) / 10, ecrit = v => v.toFixed(1).replace('.', ','), MAX = 6;
class Duel {
  async demarrer() {
    this.x = lire(); this.son = new Son(this.x.reglages); this.scene = new SceneDuel($('#toile')); this.scene.tenue = { ...this.x.tenue }; if (this.scene.tenue.perso === 'k') this.scene.tenue.perso = 'b'; this.scene.fx.trace = this.scene.tenue.trace;
    await this.scene.charger(k => { $('#charge i i').style.width = k * 100 + '%'; }); this.perso = this.scene.tenue.perso;
    $('#b-indice').innerHTML = icone('indice') + '<span>Indice</span>'; $('#b-indice').setAttribute('aria-label', 'Indice'); $('#b-dessus').innerHTML = icone('dessus'); $('#b-son').innerHTML = icone('bruit');
    $('#b-indice').onclick = () => this.indice(); $('#b-dessus').onclick = () => { const S = this.scene; S.haut = !S.haut; $('#b-dessus').setAttribute('aria-pressed', S.haut); S.cadrer(); this.clic(); }; $('#b-son').onclick = () => { const b = $('#b-son'), oui = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', oui); this.son.reg = oui ? this.x.reglages : { musique: 0, bruits: 0 }; this.son.volumes(); };
    addEventListener('pointerdown', () => this.son.demarrer(), { capture: true }); addEventListener('keydown', e => { this.son.demarrer(); this.touche(e); }); document.querySelectorAll('#outils button').forEach(b => b.addEventListener('click', () => b.blur())); this.toucher(); addEventListener('resize', () => this.marges());
    this.graine = +new URLSearchParams(location.search).get('graine') || 1 + Math.random() * 1e9 | 0; this.manche(true); $('#charge').remove(); $('#entree').hidden = false; $('#b-jouer').onclick = () => { this.clic(); $('#entree').hidden = true; this.commencer(); };
  }
  clic() { this.son.fx('clic', .6); }
  marges() { const S = this.scene, etroit = innerWidth < 720; S.marges = { h: 74, b: etroit ? 150 : 78, g: 14, d: 14 }; S.cadrer(true); this.placerForce(); }
  annoncer(t, c = '') { const a = $('#annonce'); a.innerHTML = `<b class="${c}">${t}</b>`; a.classList.remove('on'); void a.offsetWidth; a.classList.add('on'); }
  guide(t, alerte = false) { const g = $('#guide'); g.innerHTML = t; g.classList.toggle('alerte', alerte); }
  score() { $('#score').innerHTML = [['un', 'perso-' + this.perso, 'Toi'], ['deux', 'perso-k', 'Rival']].map(([c, i, n], j) => `<div class="camp ${c} ${this.tour === j && this.phase !== 'fini' ? 'actif' : ''}"><img src="images/vestiaire/${i}.webp" alt="${n}"><span>${n}</span><b>${this.C[j]}</b></div>`).join(''); }

  manche(fond) {
    this.jeton = {}; const T = this.T = creerDuel(this.graine); this.C = [0, 0]; this.fini = [false, false]; this.pos = [[...T.depart], [...T.depart]]; this.tour = 0; this.v = 0; this.a = T.angle; this.phase = 'attente'; this.dernier = null; this.IA = rival(T, this.graine); this.scene.libre = true;
    this.scene.monter(T); this.scene.montrerBalles([true, false]); this.marges(); $('#bilan').hidden = true; if (!fond) this.commencer();
  }
  commencer() { $('#score').hidden = $('#outils').hidden = false; this.son.musique('plage'); this.a = Math.PI / 5; this.annoncer('À toi !'); this.moi(true); }

  /* ── Mon tour ── */
  moi(debut) {
    const S = this.scene; S.passer(0); this.tour = 0; this.v = 0; S.poserBalle(0, this.pos[0]); this.bord = auBord(this.T, this.pos[0]); this.phase = 'vise'; this.score(); $('#b-indice').disabled = this.bord; if (!debut) this.a = Math.atan2(this.T.trou[1] - this.pos[0][1], this.T.trou[0] - this.pos[0][0]) + (this.bord ? 0 : .25);
    this.guide(this.bord ? 'Au bord ! Touche la balle pour la pousser : cela compte un coup.' : debut ? `Un carreau mesure 1 m. Saute l'eau, rebondis sur le mur bleu, ou joue en deux coups.` : `Nouvelle distance à calculer. Choisis ton chemin.`); this.viser();
    if (debut) { const j = this.jeton; setTimeout(() => { if (j === this.jeton && this.phase === 'vise') this.conseil(); }, 6500); }
  }
  conseil() { this.guide(tactile ? 'Fais glisser ton doigt sur le terrain pour viser, puis tire en arrière depuis la balle.' : 'Vise avec la souris. Reste appuyé et recule pour armer ton coup.'); }
  viser() {
    const S = this.scene, p = this.pos[0], R = chemin(this.T, p, this.a, 60), P = []; let reste = 1e9; if (this.bord) { S.ligne(null); S.armer(p, this.a, .05); return; }
    for (const s of R.pas) { if (s.type === 'mur') { reste = Math.min(reste, 2.4); continue; } if (s.type === 'eau') break; if (reste <= 0) break; const l = Math.hypot(s.a[0] - s.de[0], s.a[1] - s.de[1]), k = Math.min(1, reste / Math.max(l, 1e-6)); if (!P.length) P.push(s.de); P.push([s.de[0] + (s.a[0] - s.de[0]) * k, s.de[1] + (s.a[1] - s.de[1]) * k]); if (reste < 1e8) reste -= l; }
    S.ligne(P); S.armer(p, this.a, Math.min(1, this.v / 17));
  }
  placerForce() { const f = $('#force'); if (this.phase !== 'tire') { f.hidden = true; return; } const [x, y] = this.scene.projeter(this.pos[0], 1.3); f.hidden = false; f.innerHTML = `${ecrit(this.v)}<small>m</small>`; f.style.transform = `translate(${Math.max(12, Math.min(innerWidth - 190, x - 60))}px,${Math.max(66, y - 78)}px)`; }
  regler(v) { v = Math.max(0, Math.min(25, v)); const a = dixieme(this.v), b = dixieme(v); this.v = v; if (a !== b) { if (Math.floor(a) !== Math.floor(b)) this.son.fx('clic', .4, .8 + b * .03); this.placerForce(); this.scene.armer(this.pos[0], this.a, Math.min(1, v / 17)); } }
  toucher() {
    const c = $('#toile'); let t = null; const vers = e => { const p = this.scene.pointVu(e.clientX, e.clientY), b = this.pos[0]; if (!p || dist(p, b) < .35) return; this.a = Math.atan2(p[1] - b[1], p[0] - b[0]); this.viser(); };
    c.addEventListener('pointerdown', e => {
      if (this.phase !== 'vise' || e.button) return; const b = this.scene.projeter(this.pos[0], .2), pres = Math.hypot(b[0] - e.clientX, b[1] - e.clientY) < 70; if (this.bord) { if (pres || e.pointerType === 'mouse') this.pousser(); return; }
      c.setPointerCapture(e.pointerId); if (e.pointerType !== 'mouse' && !pres) { t = { vise: true }; vers(e); return; }
      const q = this.scene.projeter([this.pos[0][0] + Math.cos(this.a), this.pos[0][1] + Math.sin(this.a)], .2), l = Math.hypot(q[0] - b[0], q[1] - b[1]) || 1; t = { u: [(b[0] - q[0]) / l, (b[1] - q[1]) / l], x: e.clientX, y: e.clientY, h: performance.now(), vit: .3, trace: [] }; this.phase = 'tire'; this.v = 0; document.body.classList.add('tire'); this.placerForce(); this.guide('Relâche quand tu lis la bonne longueur. Un geste lent est plus précis.');
    });
    c.addEventListener('pointermove', e => {
      if (!t) { if (this.phase === 'vise' && e.pointerType === 'mouse' && !this.bord) vers(e); return; } if (t.vise) return vers(e); if (this.phase !== 'tire') return;
      // comme une souris : un geste rapide avance de plusieurs mètres, un geste lent règle les dixièmes
      const h = performance.now(), dt = Math.max(4, h - t.h), dx = e.clientX - t.x, dy = e.clientY - t.y, d = dx * t.u[0] + dy * t.u[1]; t.vit = t.vit * .7 + Math.abs(d) / dt * .3; t.x = e.clientX; t.y = e.clientY; t.h = h; const k = Math.max(0, Math.min(1, (t.vit - .04) / .3)); t.trace.push([h, this.v]); if (t.trace.length > 40) t.trace.shift(); this.regler(this.v + d * (.015 + .06 * k));
    });
    const fin = e => { if (!t) return; const q = t; t = null; document.body.classList.remove('tire'); if (q.vise || this.phase !== 'tire') return; const h = performance.now(), av = q.trace.filter(o => h - o[0] > 0 && h - o[0] < 110)[0]; if (av && Math.abs(av[1] - this.v) < .25) this.v = av[1];   // le tremblement du doigt qui se lève ne compte pas
      if (e.type === 'pointercancel' || this.v < .4) return this.annuler(); this.frapper(); };
    c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', fin); c.addEventListener('wheel', e => { if (this.phase === 'tire') this.regler(dixieme(this.v) + (e.deltaY > 0 ? .1 : -.1)); }, { passive: true }); this.lacher = () => { t = null; document.body.classList.remove('tire'); };
  }
  annuler() { this.lacher(); this.phase = 'vise'; this.v = 0; this.placerForce(); this.viser(); this.conseil(); }
  touche(e) {
    if (e.key === 'Escape' && this.phase === 'tire') return this.annuler(); if (e.target.closest?.('button') || !['vise', 'tire'].includes(this.phase)) return; const f = e.shiftKey ? 5 : 1;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (this.bord) this.pousser(); else if (this.phase === 'tire' && this.v >= .4) this.frapper(); return; } if (this.bord) return; const g = { ArrowLeft: 1, ArrowRight: -1 }[e.key], v = { ArrowUp: .1, ArrowDown: -.1 }[e.key];
    if (g && this.phase === 'vise') { e.preventDefault(); this.a += g * f * .006; this.viser(); } if (v) { e.preventDefault(); if (this.phase === 'vise') { this.phase = 'tire'; this.v = 0; } this.regler(dixieme(this.v) + v * f * (e.repeat ? 2 : 1)); this.placerForce(); }
  }
  async frapper() {
    const T = this.T, S = this.scene, j = this.jeton, p = [...this.pos[0]], v = dixieme(this.v); this.lacher(); this.phase = 'roule'; this.placerForce(); S.ligne(null); S.effacerTriangle(); this.guide(`Coup de ${ecrit(v)} m`); this.C[0]++; this.score(); const R = tir(T, p, this.a, v); const r = await this.coup(0, R, p, this.a, v); if (j !== this.jeton) return;
    if (R.fin === 'trou' && r !== 'barre') { this.dernier = { p, R }; this.fini[0] = true; this.annoncer(this.C[0] === 1 ? 'Trou en un !' : 'Dans le trou !'); await pause(1500); } else await this.suite(0, R, r, v); if (j === this.jeton) this.apres(0);
  }
  /** L'élan, la balle qui part, et ce qui l'arrête en route */
  async coup(j, R, p, a, v) { const S = this.scene; await S.elan(p, a, Math.min(1, v / 17)); this.son.fx('putt', .9); return S.lancer(R, v + (R.fin === 'trou' ? .5 : 0), (q, f = 1) => this.son.fx(q, f)); }
  async suite(j, R, r, v) {
    const T = this.T, S = this.scene, moi = j === 0; if (r === 'barre') { this.pos[j] = croisement(T, S.ou(j), [this.pos[1 - j]]); if (moi) this.guide(`La balle a été arrêtée en route.`); }
    else if (R.fin === 'eau') { this.C[j]++; this.score(); this.son.fx('faux', .4); this.annoncer('Dans l\'eau, +1 coup', moi ? 'rouge' : 'bleu'); await pause(1300); S.poserBalle(j, this.pos[j]); return; }
    else if (auBord(T, R.p)) { this.pos[j] = [...R.p]; S.golfeur.decu(); if (moi) this.son.fx('faux', .4); await pause(900); return; } else if (surPente(T, R.p)) { this.pos[j] = rejouer(T, R.p, [this.pos[1 - j]]); await pause(250); if (moi) { S.golfeur.decu(); this.guide('La balle redescend la butte.'); } S.focus = null; S.cadrer(); await S.redescendre(j, this.pos[j]); await pause(moi ? 700 : 200); return; } else this.pos[j] = croisement(T, R.p, [this.pos[1 - j]]);
    if (moi && r !== 'barre') { if (!S.golfeur.pose) S.golfeur.calme(); } await pause(450); if (moi) this.guide('La balle se pose sur le croisement le plus proche.'); await S.reposer(j, this.pos[j]); this.son.fx('pose', .7); await pause(moi ? 650 : 200);
  }
  async pousser() {
    const j = this.jeton; this.phase = 'roule'; this.guide(''); this.C[0]++; this.score(); await this.rentrer(0); if (j !== this.jeton) return; this.fini[0] = true; this.annoncer('Dans le trou'); await pause(1300); if (j === this.jeton) this.apres(0);
  }
  async rentrer(j) { const p = this.pos[j], T = this.T, a = Math.atan2(T.trou[1] - p[1], T.trou[0] - p[0]); await this.coup(j, { pas: [{ type: 'roule', de: p, a: T.trou, k: 1 }], fin: 'trou', p: [...T.trou] }, p, a, dist(p, T.trou)); }

  /* ── Le tour suivant ── */
  apres(j) {
    const [a, b] = this.fini; for (const i of [0, 1]) if (!this.fini[i] && this.C[i] >= MAX) this.fini[i] = 'max'; if (this.fini[0] && this.fini[1]) return this.bilan();
    // rentrer d'abord ne suffit pas : l'autre finit s'il peut encore égaliser
    if (this.fini[0] && !this.fini[1] && this.C[1] >= this.C[0]) return this.bilan(); if (this.fini[1] === true && !this.fini[0] && this.C[0] >= this.C[1]) return this.bilan(); if (this.fini[j ^ 1]) return j ? this.lui() : this.moi(); return j ? this.moi() : this.lui();
  }
  async lui() {
    const S = this.scene, T = this.T, j = this.jeton; this.phase = 'rival'; this.tour = 1; S.passer(1); S.poserBalle(1, this.pos[1]); this.score(); this.guide(this.fini[0] ? 'Ton rival peut encore égaliser.' : 'Au tour de ton rival.'); const p = [...this.pos[1]], c = this.IA(p), a = c.pousse ? Math.atan2(T.trou[1] - p[1], T.trou[0] - p[0]) : c.a; S.armer(p, a, .05); await pause(700); if (j !== this.jeton) return; await S.anime(.7, k => { S.armer(p, a, .05 + k * Math.min(1, (c.v || 1) / 17)); }); if (j !== this.jeton) return; this.C[1]++; this.score();
    if (c.pousse) { await this.rentrer(1); this.fini[1] = true; } else { const v = dixieme(c.v), R = tir(T, p, a, v), r = await this.coup(1, R, p, a, v); if (j !== this.jeton) return; if (R.fin === 'trou' && r !== 'barre') this.fini[1] = true; else await this.suite(1, R, r, v); } if (j !== this.jeton) return;
    if (this.fini[1]) { this.annoncer('Ton rival a rentré sa balle', 'bleu'); await pause(1200); } if (j === this.jeton) this.apres(1);
  }
  indice() {
    if (!['vise'].includes(this.phase) || this.bord) return; this.clic(); const S = this.scene; if (S.triangle.length) { S.effacerTriangle(); return this.conseil(); } const p = this.pos[0], T = this.T, L = longueurs(T, p, this.a)[0], mur = L ? L.murs === 1 : Math.sin(this.a) > .3 && chemin(T, p, this.a, 40).pas.find(s => s.type === 'mur')?.p[1] > HAUT - .01; const g = mur ? replie(T) : T.trou;
    S.montrerTriangle(p, g, mur); this.guide(mur ? 'Déplie le rebond : le drapeau bleu est le symétrique du trou. Le chemin est l\'hypoténuse du triangle jaune.' : Math.abs(g[0] - p[0]) < .1 || Math.abs(g[1] - p[1]) < .1 ? 'Le chemin suit les carreaux : tu peux les compter.' : 'Le chemin jusqu\'au trou est l\'hypoténuse du triangle jaune. Compte les carreaux de ses deux autres côtés.');
  }
  bilan() {
    this.phase = 'fini'; this.score(); this.guide(''); const S = this.scene, [a, b] = this.C, moi = this.fini[0] === true, gagne = moi && (a < b || this.fini[1] !== true), nul = moi && !gagne && a === b, t = gagne ? 'Duel gagné !' : nul ? 'Égalité' : 'Duel perdu'; this.son.fx(gagne ? 'bravo' : 'pose', .7); S.passer(0); S.focus = null; S.cadrer(); if (gagne) { S.golfeur.joie(); S.joueurs[1].decu(); S.confettis(this.T.trou); } else if (!nul) { S.golfeur.decu(); S.joueurs[1].joie(); }
    const d = this.dernier || { p: this.T.depart, R: longueurs(this.T, this.T.depart, this.T.angle)[0] }, L = redaction(this.T, d.p, d.R), carre = s => s.replace(/²/g, '<sup>2</sup>');
    $('#bilan').innerHTML = `<h2 class="${gagne || nul ? '' : 'perdu'}">${t}</h2><p class="texte">Toi : ${a} coup${a > 1 ? 's' : ''}. Ton rival : ${b}${this.fini[1] === true || b >= MAX ? '' : ', sans rentrer sa balle'}.</p>${L ? `<div class="cahier"><h2>${icone('cahier')}${this.dernier ? 'Ton coup gagnant' : 'Le trou en un'}</h2>${L.map(l => `<p>${carre(l)}</p>`).join('')}</div>` : ''}<div class="bas"><button type="button" class="frapper" id="b-revanche">Revanche</button></div>`; $('#bilan').hidden = false; $('#b-revanche').onclick = () => { this.clic(); this.graine = 1 + Math.random() * 1e9 | 0; this.manche(); }; $('#b-revanche').focus({ preventScroll: true });
  }
}
const d = new Duel(); d.demarrer(); if (/graine|essai/.test(location.search)) window.duel = d;
