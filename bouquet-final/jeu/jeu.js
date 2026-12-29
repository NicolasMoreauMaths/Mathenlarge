// Bouquet final : démarrage, boucle, port (accueil), et tout ce dont une mission a besoin (paroles, pupitre, tirs).
import { Monde, Courbe, deLaVille } from './scene.js';
import { COULEURS as C } from './feux.js';
import { Son } from './son.js';
import { icone } from './icones.js';
import { $, el, bouton, riche, tex, Molette, Poignee } from './ui.js';
import { lire, garder, effacer, gagnees, PIECES, CLASSES, ordre, ouverte, suivante, crediter } from './etat.js';
import { racines, sommet } from './maths.js';
import { MISSIONS } from './missions.js';
import { nuitBlanche } from './direct.js';
import { dansTonCahier, monCahier } from './cahier.js';

const ROBOT = new URLSearchParams(location.search).has('robot');
const QUI = { salome: ['Salomé', 'cheffe artificière'], maud: ['Maud', 'capitaine du port'], elio: ['Elio', 'à la régie'] };
class Parti extends Error {}

class Jeu {
  constructor() { this.x = lire(); this.m = new Monde($('#toile')); this.son = new Son(this.x.reglages); this.fils = new Set(); this.choses = []; this.C = C; this.t = 0; }

  /* ---- Temps et abandon ---- */
  p(f) { return new Promise((ok, ko) => { const fil = { ko }; this.fils.add(fil); const fin = g => v => { this.fils.delete(fil); g(v); }; f(fin(ok), fin(ko)); }); }
  suivre(pr) { return this.p((ok, ko) => pr.then(ok, ko)); }
  att(s) { return this.p(ok => { let t = 0; this.m.animer(dt => { t += dt; if (t >= s) { ok(); return false; } }); }); }
  toutArreter() { const L = [...this.fils]; this.fils.clear(); L.forEach(f => f.ko(new Parti())); }

  /* ---- Mise en page ---- */
  mesurer() {
    const W = innerWidth, H = innerHeight, couche = W > H; this.couche = couche; const lp = couche ? (H < 521 ? Math.min(336, W * .45) : Math.min(430, W * .32)) : 0; document.documentElement.style.setProperty('--lp', lp + 'px');
    this.m.taille(W, H); this.cadre(0);
  }
  /** Réserve la place des panneaux et recadre le ciel dans ce qui reste. */
  cadre(duree = .6) {
    const m = this.m; if (!this.enJeu) { m.marges = { h: 0, b: 0, g: 0, d: 0 }; const z = this.couche ? [-46, 58, -9, 38] : [-22, 24, -16, 46]; m.cadrer(...z, duree); return; }
    if (this.plein) { m.marges = { h: 10, b: 10, g: 0, d: 0 }; m.cadrer(...(this.zone || [-24, 24, -5, 42]), duree); return; }
    const o = $('#ordre'), bas = Math.max($('#pupitre').offsetHeight, $('#parole').querySelector('.carte')?.offsetHeight || 0, 236);
    if (this.couche) m.marges = { h: innerHeight < 521 ? 6 : 58, b: 4, g: innerHeight < 521 ? 58 : 4, d: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--lp')) + 14 };
    else m.marges = { h: 66 + (o.hidden ? 0 : o.offsetHeight), b: Math.min(bas, innerHeight * .52) + 4, g: 2, d: 2 };
    m.cadrer(...(this.zone || [-22.4, 23, -4, 41.8]), duree);
  }
  ordre(html, neuf = true) { const o = $('#ordre'); o.hidden = !html; if (html) o.innerHTML = riche(html); if (html && neuf) { o.classList.remove('neuf'); void o.offsetWidth; o.classList.add('neuf'); } this.cadre(); }

  /* ---- Paroles ---- */
  dire(qui, humeur, texte, { suite = 'Suite', options = null, notion = '' } = {}) {
    return this.p(ok => {
      const z = $('#parole'), deja = !z.hidden && z.dataset.qui === qui; $('#pupitre').hidden = true; z.hidden = false; z.dataset.qui = qui; z.innerHTML = `<img class="buste" alt="" src="images/${qui}-${humeur}.webp"><div class="carte"><h3>${QUI[qui][0]}<small>${QUI[qui][1]}</small></h3>${notion ? `<p class="notion">Ce que tu vas apprendre : <b>${riche(notion)}</b></p>` : ''}<p>${riche(texte)}</p></div>`; z.classList.remove('entre'); if (!deja) { void z.offsetWidth; z.classList.add('entre'); }
      const c = z.querySelector('.carte'), fin = v => { z.onclick = null; this.son.clic(); z.hidden = true; ok(v); };
      if (options) { const d = el('div', 'choix' + (options.court ? ' ligne' : '')); options.forEach((o, i) => d.append(bouton(riche(o), '', ev => { ev.stopPropagation(); fin(i); }))); c.append(d); }
      else { c.append(bouton(suite + icone('suite'), 'suite', ev => { ev.stopPropagation(); fin(); })); z.onclick = () => fin(); }
      this.cadre();
    });
  }
  annonce(petit, grand, d = 2.4) { const a = $('#annonce'); a.hidden = false; a.style.setProperty('--d', d + 's'); a.innerHTML = `<small>${petit}</small><b>${grand}</b>`; a.classList.remove('la'); void a.offsetWidth; a.classList.add('la'); this.m.animer((() => { let t = 0; return dt => { t += dt; if (t > d) { if (a.innerHTML.includes(grand)) a.hidden = true; return false; } }; })()); }

  /* ---- Pupitre ---- */
  /** pieces : morceaux de formule, fixes (TeX) ou molettes { id, L, tex, v }. Rend les valeurs quand l'élève tire. */
  regler({ lignes, feu = 'Feu', indice, change, note, pret }) {
    return this.p(ok => {
      const z = $('#pupitre'); $('#parole').hidden = true; z.hidden = false; z.innerHTML = ''; z.classList.remove('entre'); void z.offsetWidth; z.classList.add('entre'); const M = this.molettes = {}, V = () => Object.fromEntries(Object.entries(M).map(([k, m]) => [k, m.v]));
      if (note) z.append(el('p', 'note', riche(note)));
      for (const l of lignes || []) { const d = el('div', 'formule'); if (l.nom) d.append(el('span', 'nom', l.nom)); if (l.fx) { const h = el('div', 'fx', tex('f(x)=')); z.append(h); } for (const q of l.pieces) { if (typeof q === 'string') d.append(el('span', '', tex(q))); else { const w = M[q.id] = new Molette({ L: q.L, tex: q.tex, v: q.v, nom: q.nom, aise: q.aise, role: q.role, change: () => { change?.(V(), q.id); pret && (b.disabled = !pret(V())); } }); d.append(w.el); } } z.append(d); }
      const r = el('div', 'rang'), b = el('button', 'tirer', feu); b.id = 'tirer'; b.setAttribute('aria-label', 'Mettre à feu'); if (indice) { const i = el('button', 'rond', icone('indice')); i.id = 'indice'; i.setAttribute('aria-label', 'Un indice'); i.onclick = () => { this.son.clic(); this.fenetre('Indice', d => { d.append(el('p', '', riche(indice))); }); }; r.append(i); } r.append(b); if (indice) r.append(el('span', 'vide')); z.append(r);
      b.onclick = () => { b.onclick = null; const v = V(); this.son.fx('meche', { v: .5 }); b.classList.add('bas'); b.disabled = true; ok(v); }; change?.(V()); if (pret) b.disabled = !pret(V()); if (matchMedia('(hover: hover)').matches) z.querySelector('.molette')?.focus({ preventScroll: true }); this.cadre();
    });
  }
  /** Des boutons à la place des molettes. */
  choisir({ note, options, court, indice }) { return this.p(ok => { const z = $('#pupitre'); $('#parole').hidden = true; z.hidden = false; z.innerHTML = ''; if (note) z.append(el('p', 'note', riche(note))); const d = el('div', 'choix' + (court ? ' ligne' : '')); options.forEach((o, i) => { const b = bouton(riche(o), '', () => { d.querySelectorAll('button').forEach(q => { q.disabled = q !== b; }); b.onclick = null; d.classList.add('fait'); this.son.fx('choix'); ok(i); }); d.append(b); }); z.append(d); if (indice) { const i = el('button', 'rond', icone('indice')); i.id = 'indice'; i.setAttribute('aria-label', 'Un indice'); i.onclick = () => this.fenetre('Indice', w => w.append(el('p', '', riche(indice)))); z.append(i); } this.cadre(); }); }

  /* ---- Objets de la manche (retirés tout seuls) ---- */
  sprite(o, groupe = this.choses) { const D = deLaVille(o.nom) ? this.m.ville : this.m.port, e = D.poser({ z: -.6, roulis: .5, ...o }); groupe.push(() => D.oter(e)); return e; }
  lueur(x, y, c = [2, 1.2, .4], t = 2.4, z = -.4) { const e = this.m.lueurs.poser(x, y, z, c, t, 'manche'); this.m.lueurs.sale = true; this.choses.push(() => { const L = this.m.lueurs.L, i = L.indexOf(e); if (i >= 0) L.splice(i, 1); this.m.lueurs.sale = true; }); return e; }
  ecrit(txt, x, y, h = 1.7, c = [1.2, .95, .55], a = 1) { const e = this.m.enseignes.texte(txt, x, y, h, c, a); this.choses.push(() => this.m.enseignes.oter(e)); return e; }
  trait(x, y, l, h, c = [1.2, .9, .5], a = .8) { const e = this.m.enseignes.trait(x, y, l, h, c, a); this.choses.push(() => this.m.enseignes.oter(e)); return e; }
  courbe(f, x0, x1, c, o) { const e = new Courbe(this.m, f, x0, x1, c, o); this.choses.push(() => e.oter()); return e; }
  /** Un point visé dans le ciel : un anneau de lumière qui bat. */
  cible(x, y, c = [.5, 1.7, 1.2]) { const E = this.m.enseignes, e = E.aj({ x, y, l: 3.4, h: 3.4, fixe: 0, u: E.anneau().u, c, a: 1 }), p = E.trait(x, y, .34, .34, c, 1); let vit = true; this.m.animer((dt, t) => { if (!vit) return false; const s = 3.2 + Math.sin(t * 4) * .45; e.l = e.h = s; E.sale = true; }); this.choses.push(() => { vit = false; E.oter(e, p); }); return e; }
  pointilles(x, y, c = [.5, 1.7, 1.2], vers = 'xy') { if (vers.includes('x')) for (let k = 0; k < y; k += 1.4) this.trait(x, k + .4, .06, .7, c, .55); if (vers.includes('y')) { const s = Math.sign(x); for (let k = 0; k < Math.abs(x); k += 1.4) this.trait(s * (k + .4), y, .7, .06, c, .55); } }
  /** Un petit écriteau posé dans la scène, qui peut suivre un objet : changer x, y, ou ecrire(html). */
  bulle(html, x, y, cls = '') { const e = el('div', 'bulle ' + cls), o = { x, y, ecrire: h => { if (h !== o.h) { o.h = h; e.innerHTML = riche(h); o.w = 0; } }, placer: () => { const w = o.w ||= e.offsetWidth, X = this.m.ecranX(o.x); e.style.left = Math.max(w / 2 + 4, Math.min(innerWidth - w / 2 - 4, X)) + 'px'; e.style.top = this.m.ecranY(o.y) + 'px'; } }; o.ecrire(html); $('#calque').append(e); o.placer(); this.bulles.add(o); this.choses.push(() => { e.remove(); this.bulles.delete(o); }); return o; }
  bulles = new Set();
  /** Fait battre dans la formule les nombres qu'on vient de voir agir sur la courbe. */
  allume(...ids) { for (const id of ids) { const e = this.molettes?.[id]?.el; if (e?.isConnected) { e.classList.remove('vif'); void e.offsetWidth; e.classList.add('vif'); } } }
  menage() { this.choses.splice(0).forEach(f => f()); this.oterTrace(); }
  poignee(o) { const p = new Poignee(this.m, o); this.poignees.push(p); this.choses.push(() => { p.oter(); this.poignees = this.poignees.filter(q => q !== p); }); return p; }
  poignees = [];
  /** Descend le cadre pour laisser la place des pinces sous la ligne de bouées. */
  avecPinces() { this.zone = [-22.4, 23, this.couche ? (innerHeight > 520 ? -9.6 : -12.6) : -15.5, 41.8]; this.choses.push(() => { this.zone = null; }); this.cadre(); }

  /* ---- Radeau et tirs ---- */
  radeau(x, d = .5) { const b = this.barge; if (!b) { this.barge = this.m.port.poser({ nom: 'barge', x, y: -.35, z: -.3, e: .95, roulis: .4, teinte: [2.4, 2.2, 2] }); return Promise.resolve(); } const x0 = b.x; if (Math.abs(x0 - x) < .05) return Promise.resolve(); return this.p(ok => { let t = 0; this.m.animer(dt => { t = Math.min(1, t + dt / d); b.x = x0 + (x - x0) * (t * t * (3 - 2 * t)); this.m.port.sale = true; if (t >= 1) { ok(); return false; } }); }); }
  oterRadeau() { if (this.barge) { this.m.port.oter(this.barge); this.barge = null; } }
  /** Garde la trajectoire à l'écran ; la précédente s'efface doucement. */
  tracer(f, x0, x1, c, { a = .5, tirets = 0, e = .12 } = {}) { this.oterTrace(); const t = this.trace = new Courbe(this.m, f, x0, x1, c, { a, e, tirets }); return t; }
  oterTrace() { const t = this.trace; if (!t) return; this.trace = null; const a0 = t.alpha; let u = 0; this.m.animer(dt => { u += dt / .5; t.alpha = a0 * Math.max(0, 1 - u); if (u >= 1) { t.oter(); return false; } }); }
  depart(f) { const r = racines(f); if (!r.length) return null; return r[0] >= -21.5 ? r[0] : r[1] <= 21.5 ? r[1] : r[0]; }
  /** Fusée qui éclate à son sommet. */
  async tirSommet(f, { type = 'pivoine', c = C.or, c2 = null, t = 1, duree = 1.5, radeau = true, x0 = this.depart(f), trace = true } = {}) {
    const [xs, ys] = sommet(f); if (x0 === null) return this.rate(); if (radeau) await this.radeau(Math.max(-23, Math.min(23, x0)), .45); const tr = trace ? this.tracer(f, x0, xs, c) : null; if (tr) tr.fini = 0; this.m.feux.gerbe(x0, .6, c, 40);
    await this.suivre(this.m.feux.voler(f, x0, xs, { c, duree, suivi: (x, y, u) => { if (tr) tr.fini = u; } })); this.m.feux.eclater(type, xs, ys, c, c2, t); this.son.eclat(xs, ys, t); this.joie(.5); return [xs, ys];
  }
  /** Comète qui garde sa flamme jusqu'à l'eau. */
  async tirComete(f, x0, x1, { c = C.or, duree = 2, radeau = true, suivi } = {}) { if (radeau) await this.radeau(x0, .45); const tr = this.tracer(f, x0, x1, c); tr.fini = 0; this.m.feux.gerbe(x0, .6, c, 40); await this.suivre(this.m.feux.voler(f, x0, x1, { c, duree, suivi: (x, y, u) => { tr.fini = u; suivi?.(x, y, u); } })); }
  async rate() { const x = this.barge?.x || 0; this.m.feux.eclater('ratee', x, 1.5); this.son.fx('faux', { v: .8 }); await this.att(.8); }
  joie(v) { this.liesse = Math.min(1, (this.liesse || 0) + v); }

  /* ---- Bilan d'une manche ---- */
  async reussi(x = 0) { this.son.fx('juste', { v: .7 }); this.son.fx('ooh', { v: .5, retard: .25 }); this.joie(.8); await this.att(1.1); }
  faute() { this.net = false; }

  /* ---- Fenêtres ---- */
  fenetre(titre, remplir) { const d = $('#fenetre'); d.innerHTML = `<h2>${titre}</h2>`; const f = el('button', 'rond fermer', icone('fermer')); f.setAttribute('aria-label', 'Fermer'); f.onclick = () => d.close(); d.append(f); remplir(d); if (!d.open) d.showModal(); d.onclick = e => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } }; f.blur(); }
  reglages() {
    const R = this.x.reglages, garde = () => garder(this.x);
    this.fenetre('Réglages', d => {
      const g = el('div', 'regl'); for (const [k, i, n] of [['musique', 'musique', 'Musique'], ['bruits', 'bruit', 'Bruitages']]) { const l = el('label', '', `${icone(i)}<span>${n}</span><input type="range" min="0" max="1" step="0.05" value="${R[k]}">`); l.querySelector('input').oninput = e => { R[k] = +e.target.value; this.son.volumes(); garde(); }; g.append(l); }
      const seg = (nom, L, v, f) => { const w = el('div', '', `<p style="margin:0 0 6px">${nom}</p>`), s = el('div', 'seg'); L.forEach(([k, n]) => { const b = el('button', '', n); b.setAttribute('aria-pressed', k === v); b.onclick = () => { s.querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', q === b)); f(k); garde(); }; s.append(b); }); w.append(s); g.append(w); };
      seg('Finesse de l\u2019image', [['auto', 'Automatique'], ['legere', 'Légère'], ['fine', 'Fine']], R.image, k => { R.image = k; this.finesse(); });
      seg('Ma classe (pour les leçons)', CLASSES, this.x.classe, k => { this.x.classe = k; if (!this.enJeu) this.port(); });
      const r = bouton('Recommencer la soirée', 'sombre', () => { if (r.dataset.sur) { effacer(this.x); d.close(); this.retour(); } else { r.dataset.sur = 1; r.textContent = 'Tout effacer ? Toucher encore'; } }); g.append(r); const p = el('p', 'note', '<a href="licences.txt" target="_blank">Images, musiques et auteurs</a>'); g.append(p); d.append(g);
    });
  }
  finesse() { const i = this.x.reglages.image, m = this.m; m.qualiteFixe = i !== 'auto' || ROBOT; m.qualite = i === 'legere' ? 0 : i === 'fine' ? 2 : matchMedia('(pointer: coarse)').matches ? 1 : 2; if (ROBOT) m.qualite = +(new URLSearchParams(location.search).get('q') || 0); m.bloque = 0; if (m.rt) m.taille(innerWidth, innerHeight); }
  programme() {
    this.fenetre('Le programme', d => {
      const l = el('div', 'prog'); ordre(this.x).forEach((n, k) => { const M = MISSIONS[n], b = el('button', suivante(this.x) === n ? 'cours' : '', `<span class="n">${k + 1}</span><span>${M.titre}<small>${riche(M.notion)}</small></span>${this.x.finis[n] ? icone('fait') : '<i></i>'}`); b.disabled = !ouverte(this.x, n); b.onclick = () => { d.close(); this.lancer(n); }; l.append(b); });
      if (this.x.finis[6]) { const b = el('button', '', `<span class="n">${icone('nuit')}</span><span>Nuit blanche<small>Le direct sans fin. Record : ${this.x.record}</small></span><i></i>`); b.onclick = () => { d.close(); this.lancer('libre'); }; l.append(b); }
      if (this.x.spectacle.length && this.x.finis[7]) { const b = el('button', '', `<span class="n">${icone('jouer')}</span><span>Revoir mon spectacle<small>Ton bouquet final, en entier</small></span><i></i>`); b.onclick = () => { d.close(); this.lancer('spectacle'); }; l.append(b); } d.append(l);
    });
  }

  /* ---- Le port ---- */
  port() {
    const x = this.x, n = Object.keys(x.finis).length; this.enJeu = false; this.zone = null; this.plein = false; this.menage(); this.oterRadeau(); this.m.effacerRepere(); this.m.bouee.alpha = 0; this.m.port.sale = true; document.body.classList.remove('cinema');
    for (const s of ['#ordre', '#pupitre', '#parole', '#cahier', '#b-port', '#jauge', '#annonce']) $(s).hidden = true; this.m.soiree(n / 7); this.gens(); this.son.musique('soiree'); this.cadre(1.4); $('#b-site').innerHTML = icone('maison') + '<span>Accueil du site</span>';
    const a = $('#accueil'), s = suivante(x), k = ordre(x).indexOf(s) + 1, cours = x.cours && x.cours.m === s && x.cours.i > 0; a.hidden = false; a.innerHTML = '<h1>Bouquet final</h1>';
    a.append(el('p', '', !n && !cours ? 'Ce soir, c\u2019est toi qui tires le feu d\u2019artifice du port.' : s ? `${icone('public').replace('class="ic"', 'class="ic" style="display:inline-block;vertical-align:-4px;color:var(--or)"')} ${nombre(x.public * 10)} spectateurs sur le quai` : 'Le quai est plein. Merci, artificier.'));
    const g = bouton(!n && !cours ? 'Commencer' : s ? `${k}. ${MISSIONS[s].titre}` : 'Nuit blanche', 'grand', () => this.lancer(s || 'libre')); g.id = 'jouer'; a.append(g);
    if (n || cours) { const r = el('div', 'rang'); r.append(bouton(icone('liste') + 'Programme', 'sombre', () => this.programme())); if (n) r.append(bouton(icone('fait') + 'Mon cahier', 'sombre', () => monCahier(this))); if (x.finis[6] && s) r.append(bouton(icone('nuit') + 'Nuit blanche', 'sombre', () => this.lancer('libre'))); a.append(r); }
  }
  gens() { this.m.public(Math.min(190, this.x.public * .55), this.liesse || 0); }
  retour() { this.toutArreter(); this.port(); }
  async lancer(n) {
    this.toutArreter(); this.menage(); this.son.demarrer(); this.son.fx('ouvre', { v: .7 }); await 0; $('#accueil').hidden = true; this.enJeu = true; this.plein = false; $('#b-port').hidden = false; $('#b-site').innerHTML = icone('maison') + '<span class="court">Site</span>'; $('#jauge').hidden = false; this.jauge();
    try { if (!this.x.classe) { const r = await this.dire('salome', 'calme', 'Bienvenue sur le quai. Moi, c\u2019est Salomé. Avant d\u2019allumer quoi que ce soit : tu es en quelle classe ?', { options: CLASSES.map(c => c[1]) }); this.x.classe = CLASSES[r][0]; garder(this.x); } if (n === 'libre') await nuitBlanche(this); else if (n === 'spectacle') { await MISSIONS[7].spectacle(this); } else await this.mission(n); this.port(); } catch (e) { if (!(e instanceof Parti)) throw e; }
  }
  jauge() { $('#jauge').innerHTML = icone('public') + `<span>${nombre(this.x.public * 10)}</span>`; }
  async mission(n) {
    const M = MISSIONS[n], x = this.x; this.zone = null; this.m.bouee.alpha = 1; this.m.tracerRepere({}); if (this.son.voulue !== 'soiree') this.son.musique('soiree'); this.ordre(''); let i = x.cours?.m === n ? x.cours.i : 0; if (i >= M.manches.length) i = 0;
    this.annonce(`Mission ${ordre(x).indexOf(n) + 1}`, M.titre, 2); await this.att(1.7); if (i === 0) for (const [k, p] of M.intro.entries()) await this.dire(...p, { notion: k ? '' : M.notion });
    for (; i < M.manches.length; i++) { x.cours = { m: n, i }; garder(x); this.menage(); this.net = true; await M.manches[i](this); const k = `${n}-${i}`; if (!x.faits[k]) { x.faits[k] = 1; x.public += this.net ? 9 : 4; } if (this.net) x.propres[k] = 1; crediter(x); this.gens(); this.jauge(); garder(x); }
    await this.finMission(n);
  }
  async finMission(n) {
    const x = this.x, M = MISSIONS[n], neuf = !x.finis[n]; x.finis[n] = 1; x.cours = null; crediter(x); garder(x); this.ordre(''); $('#pupitre').hidden = true; this.menage(); this.m.effacerRepere(); this.m.soiree(Object.keys(x.finis).length / 7); const p = PIECES.find(q => q[2] === n); this.son.fx('bravo', { v: .7 }); this.joie(1);
    if (n !== 7) { if (p && neuf) this.annonce('Nouvelle fusée', p[1], 4); const L = Object.values(C); for (let k = 0; k < 5; k++) { const X = [0, -13, 12, -6, 7][k], Y = [27, 22, 24, 33, 32][k]; this.m.feux.eclater(p ? p[0] : 'pivoine', X, Y, L[(k * 2 + n) % 9], L[(k * 3 + 1) % 9], 1); this.son.eclat(X, Y); await this.att(k ? .55 : 1.3); } }
    await this.att(.5); for (const q of M.fin || []) await this.dire(...q); await dansTonCahier(this, n); if (n === 7) await this.p(ok => { monCahier(this, 'Tout ce que tu sais faire'); $('#fenetre').addEventListener('close', () => ok(), { once: true }); });
    const s = suivante(x); if (s && n !== 7) { const r = await this.choisir({ note: 'Et maintenant ?', options: [`${icone('jouer')} ${MISSIONS[s].titre}`, 'Retour au port'] }); if (r === 0) { this.menage(); return this.mission(s); } }
  }

  /* ---- Boucle ---- */
  image(dt) { this.liesse = Math.max(0, (this.liesse || 0) - dt * .35); if (((this.im = (this.im | 0) + 1) & 7) === 0 && this.liesse !== this.lj) { this.lj = this.liesse; this.gens(); } this.m.image(dt); if (this.poignees.length) for (const p of this.poignees) p.placer(); for (const b of this.bulles) b.placer(); for (const f of this.colles || []) f(); if (!this.enJeu && !$('#accueil').hidden) { this.prochain = (this.prochain ?? 2.5) - dt; if (this.prochain < 0) { this.prochain = 2.2 + Math.random() * 3; const L = gagnees(this.x), T = L[Math.random() * L.length | 0][0], K = Object.values(C), X = (this.couche ? -28 : -14) + Math.random() * (this.couche ? 62 : 30), Y = 21 + Math.random() * 9; this.tirLibre(T, X, Y, K[Math.random() * 9 | 0], K[Math.random() * 9 | 0]); } } }
  async tirLibre(type, X, Y, c, c2, d = 1.3) { const w = 2 + Math.random() * 3, a = -Y / (w * w), f = { a, b: -2 * a * X, c: a * X * X + Y }, x0 = X + (Math.random() < .5 ? -w : w); await this.m.feux.voler(f, x0, X, { c, duree: d }); this.m.feux.eclater(type, X, Y, c, c2, .95); this.son.eclat(X, Y, .8); this.joie(.4); }
  async demarrer() {
    const b = $('#charge i i'); await Promise.all([document.fonts.load('500 40px Outfit'), document.fonts.load('40px Limelight'), this.m.charger(k => { b.style.width = k * 100 + '%'; })]); this.finesse(); this.m.son = this.son; Molette.son = () => this.son.clic();
    $('#b-port').innerHTML = icone('gauche') + '<span>Port</span>'; $('#b-port').onclick = () => { this.son.clic(); this.retour(); }; $('#b-reglages').innerHTML = icone('reglages'); $('#b-reglages').onclick = () => this.reglages();
    const son = () => this.son.demarrer(); addEventListener('pointerdown', son); addEventListener('keydown', son); window.mlSonAuLancement?.(son); document.addEventListener('visibilitychange', () => { const c = this.son.c; if (c) document.hidden ? c.suspend() : c.resume(); });
    addEventListener('resize', () => this.mesurer()); addEventListener('pointermove', e => { if (e.pointerType === 'mouse') this.m.regard = { x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2 }; });
    addEventListener('keydown', e => { if ($('#fenetre').open || e.repeat) return; if (e.key === 'Enter' || (e.key === ' ' && !(e.target.closest?.('button')))) { if (e.target.closest?.('button, a')) return; const q = [...document.querySelectorAll('#parole .suite, #tirer, #jouer')].find(k => k.offsetParent && !k.disabled); if (q) { e.preventDefault(); q.click(); } } else if (/^[1-4]$/.test(e.key)) { const L = [...document.querySelectorAll('#parole .choix .bouton, #pupitre .choix .bouton, .mortier')].filter(k => k.offsetParent); L[+e.key - 1]?.click(); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { if (e.target.closest?.('.poignee')) return; const L = [...document.querySelectorAll('#pupitre .molette')]; if (L.length) { const i = L.indexOf(document.activeElement); L[Math.max(0, Math.min(L.length - 1, i + (e.key === 'ArrowRight' ? 1 : -1)))].focus(); } } });
    crediter(this.x); this.mesurer(); this.port(); this.cadre(0); this.image(.03); const ch = $('#charge'); ch.style.opacity = 0; setTimeout(() => ch.remove(), 700); let av = performance.now(); const tour = t => { requestAnimationFrame(tour); const dt = t - av; av = t; if (document.hidden) return; if (ROBOT) { if (window.fige) return; for (let k = 0; k < (window.vite ?? 1); k++) this.m.anims.forEach(a => { if (a(.05, this.m.t) === false) this.m.anims.delete(a); }); } this.image(Math.min(.1, dt / 1000)); this.m.veiller(dt); }; requestAnimationFrame(tour);
  }
}
export const nombre = v => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, '\u202f');
const j = new Jeu(); if (ROBOT) window.j = j; j.demarrer();
