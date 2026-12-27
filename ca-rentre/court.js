// Un match de tennis : une seule zone par échange, et la balle ne s'arrête jamais.
import * as T from 'three';
import * as D from './stade.js';
import { Hero } from './hero.js';
import { PALIERS, zoneNeuve, dans, viser, raison, ecr } from './regles.js';
import { son } from './bruit.js';
const V = D.V, U = D.PAS, lim = (x, a, b) => Math.min(b, Math.max(a, x)), $ = i => document.getElementById(i), am = (l, dt) => 1 - Math.exp(-l * dt), ZM = D.BORD + .55, ZL = -D.BORD - .35, VM = 8.8;
let M = null, balle, ombre, traine = [], cercle, mire, eclats = [], anneaux = [], moi, lui, sec = 0, cam = { x: 0, k: 0 };
export const enJeu = () => !!M, etat = () => M;
export function preparer() {
  balle = new T.Mesh(new T.SphereGeometry(.105, 24, 16), new T.MeshStandardMaterial({ color: '#e4ff2e', emissive: '#c8f000', emissiveIntensity: .45, roughness: .6 })); balle.castShadow = true; balle.visible = false; D.scene.add(balle);
  const tg = new T.SphereGeometry(.1, 10, 8); for (let i = 0; i < 18; i++) { const m = new T.Mesh(tg, new T.MeshBasicMaterial({ color: '#f2ff8a', transparent: true, opacity: .5 * (1 - i / 18) ** 1.4, depthWrite: false })); m.scale.setScalar(1 - i / 20); m.visible = false; traine.push(m); D.scene.add(m); }
  const an = (a, b, c, o = 1) => { const m = new T.Mesh(new T.RingGeometry(a, b, 48), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.y = .03; m.visible = false; m.renderOrder = 3; D.scene.add(m); return m; };
  cercle = new T.Group(); const c1 = an(.30, .38, '#ffe600'), c2 = an(.9, .96, '#ffe600', .9), c3 = an(0, .12, '#ffe600'); for (const c of [c1, c2, c3]) { c.visible = true; c.position.set(0, 0, 0); cercle.add(c); } cercle.position.y = .035; cercle.visible = false; D.scene.add(cercle);
  mire = new T.Group(); for (const [a, b, c] of [[.34, .46, '#ffffff'], [0, .13, '#ffffff'], [.46, .53, '#17224f']]) { const m = an(a, b, c); m.visible = true; m.position.set(0, 0, 0); mire.add(m); } const fl = new T.Mesh(new T.ConeGeometry(.2, .5, 4), new T.MeshBasicMaterial({ color: '#fff', toneMapped: false })); fl.rotation.x = Math.PI; fl.position.y = .95; mire.add(fl); mire.userData.fl = fl; mire.position.y = .04; mire.visible = false; D.scene.add(mire);
  const eg = new T.TetrahedronGeometry(.08); for (let i = 0; i < 70; i++) { const m = new T.Mesh(eg, new T.MeshBasicMaterial({ toneMapped: false })); m.visible = false; m.userData = { v: V(), k: 0 }; eclats.push(m); D.scene.add(m); } for (let i = 0; i < 6; i++) { const m = an(.8, 1, '#ffffff'); m.userData.k = 0; anneaux.push(m); }
}
const gerbe = (p, n, c, f = 3) => { for (const e of eclats) { if (!n) return; if (e.visible) continue; n--; e.visible = true; e.position.copy(p); e.material.color.set(Array.isArray(c) ? c[n % c.length] : c); e.userData.k = 1; e.userData.v.set((Math.random() - .5) * f, Math.random() * f * .9 + .6, (Math.random() - .5) * f); } }, onde = (p, c, t = 1) => { const a = anneaux.find(x => !x.visible); if (!a) return; a.visible = true; a.position.copy(p); a.position.y = Math.max(.04, p.y); a.rotation.x = p.y > .3 ? 0 : -Math.PI / 2; a.material.color.set(c); a.userData.k = 0; a.userData.t = t; };
// --- petits mots accrochés à un point du stade
const pt = V(); export function mot(txt, p, cl = '', dur = 1.1) { const e = document.createElement('span'); e.className = 'mot ' + cl; e.textContent = txt; $('mots').append(e); pt.copy(p).project(D.camera); const w = innerWidth, h = innerHeight, l = e.offsetWidth / 2 + 8; e.style.left = lim((pt.x * .5 + .5) * w, l, w - l) + 'px'; e.style.top = lim((-pt.y * .5 + .5) * h, 150, h - 60) + 'px'; e.style.animationDuration = dur + 's'; setTimeout(() => e.remove(), dur * 1000); return e; }
function grand(t, c = '') { const e = $('grand'); e.className = ''; e.textContent = t; void e.offsetWidth; e.className = 'va ' + c; }
const nb = x => V(x * U, .1, D.AXE);

export function lancer(o) {   // o : palier, moi, lui (tenues), but (points), noms, fin, debut
  finir(); const p = PALIERS[o.palier]; M = { ...o, p, pm: 0, pl: 0, t: 0, etat: 'attente', dt: 0, feu: 0, serie: 0, best: 0, bilan: [], coups: 0, gagnants: 0, vues: 0, echange: 0, record: 0, sert: 1, r: null, lent: o.debut ? .7 : 1, px: 0, prep: null, v: 0 };
  moi = new Hero(o.moi); lui = new Hero(o.lui); D.scene.add(moi.o, lui.o); M.moiH = moi; M.luiH = lui; moi.poser(0, ZM, Math.PI); lui.poser(0, ZL, 0); moi.jouer('pret', 0); lui.jouer('pret', 0); D.graduer(p.grad || null); $('hud').hidden = false; $('nbBalle').hidden = true; points(); feu(); cam.k = 0; cam.x = 0; engager(1.0); return M;
}
export function finir() { if (!M) return; for (const h of [moi, lui]) h.o.removeFromParent(); M = null; balle.visible = cercle.visible = mire.visible = false; traine.forEach(t => { t.visible = false; }); $('hud').hidden = true; $('nbBalle').hidden = true; $('zone').className = ''; $('mots').innerHTML = ''; $('aide').hidden = true; D.eteindre(); }
const aide = t => { const e = $('aide'); if (!t) { e.hidden = true; return; } if (e.innerHTML !== t || e.hidden) { e.innerHTML = t; e.hidden = false; } };
function points() { $('sM').textContent = M.pm; $('sL').textContent = M.pl; for (const [i, n, c] of [['pM', M.pm, 'm'], ['pL', M.pl, 'l']]) $(i).innerHTML = Array.from({ length: M.but }, (_, k) => `<i class="${k < n ? c : ''}"></i>`).join(''); }
function feu() { $('feu').dataset.n = M.feu; $('feu').setAttribute('aria-label', `Énergie ${M.feu} sur 3`); moi.r.traverse(() => {}); }
function regle(pop = true) { M.r = zoneNeuve(M.p.g, M.r?.txt); const z = $('zone'); z.className = ''; $('zTxt').textContent = M.r.txt; z.dataset.l = M.r.txt.length > 15 ? 'long' : ''; void z.offsetWidth; if (pop) z.className = 'neuve'; son.jouer('neuf', .5); }
function engager(att = 0) {   // nouvel échange
  M.etat = 'pause'; M.dt = att; M.suite = () => { D.eteindre(); regle(); M.echange = 0; M.prep = null; M.sert = -M.sert; moi.ex = lui.ex = 'neutre'; moi.jouer('pret'); lui.jouer('pret'); moi.regard = lui.regard = balle.position; balle.visible = false; cercle.visible = false; if (M.sert < 0) { M.etat = 'service'; M.dt = M.debut && !M.pl && !M.pm ? 1.9 : 1.35; M.jet = false; lui.but = 0; } else { M.etat = 'monservice'; M.dt = 0; M.jet = false; M.ax = 0; } };
}
// --- vols de la balle
const vol = (a, b, h, T) => ({ a: a.clone(), b: b.clone(), h, T }), ou = (s, t, out) => { const u = t / s.T; out.lerpVectors(s.a, s.b, u); out.y += s.h * 4 * u * (1 - u); return out; };
function tirAdv() {
  const p = M.p, port = (VM * p.T * .8 + .5) / U; let dedans = Math.random() >= (M.echange < 2 ? p.o * .45 : p.o); if ((M.derDedans || 0) >= p.long) dedans = false; if (M.lob) dedans = true; M.derDehors = dedans ? 0 : (M.derDehors || 0) + 1; M.derDedans = dedans ? (M.derDedans || 0) + 1 : 0;
  if (M.p.ch && M.echange && M.echange % 4 === 0) { regle(); mot('La zone change !', V(0, 2.2, 0), 'info', 1.1); }
  const [x, t] = viser(M.r, p, dedans, moi.pos.x / U, Math.min(port, 7), M.lob ? 0 : p.nb), T0 = p.T / M.lent * (M.lob ? 1.25 : 1) * Math.max(.86, 1 - M.echange * .012), dep = balle.position.clone(), ch = V(x * U, .1, D.AXE), k = (ZM - .35 - D.AXE) / (D.AXE - dep.z), fin = V(ch.x + (ch.x - dep.x) * k, M.lob ? 2.35 : .98, ZM - .35);
  M.b = { vers: 1, x, t, dedans: dans(M.r, x), s: [vol(dep, ch, M.lob ? 4.6 : dep.y > 2 ? .35 : .95, T0 * .69), vol(ch, fin, M.lob ? .55 : .42, T0 * .31)], i: 0, t0: 0, lob: M.lob, fin }; M.prep = null; M.vues++; M.lob = false; M.etat = 'jeu'; const nbr = p.nb && !M.b.lob; $('nbBalle').hidden = !nbr; if (nbr) $('nbBalle').textContent = t; cercle.position.x = ch.x; cercle.position.z = ch.z; cercle.visible = !nbr; frappeSon(.9); onde(dep, '#ffffff', .6); if (M.b.lob) mot('Smash !', V(ch.x, 2.4, D.AXE), 'or', 1.1);
}
function monTir() {
  const smash = M.b?.lob, x0 = lim(M.ax, -5.6, 5.6), x1 = Math.abs(x0 - Math.round(x0 * 2) / 2) < .1 ? Math.round(x0 * 2) / 2 : Math.round(x0 * 10) / 10, brule = M.feu >= 3, serv = !M.b, T0 = (serv ? 1.35 : smash ? .78 : 1.42 - .22 * (M.prep?.q || 0)) * (brule ? .66 : 1), dep = balle.position.clone(), ch = V(x1 * U, .1, -D.AXE), k = (-ZL - .35 - D.AXE) / (D.AXE + dep.z), fin = V(ch.x + (ch.x - dep.x) * k, .98, ZL + .35);
  if (brule) { M.feu = 0; feu(); } M.b = { vers: -1, x: x1, dedans: dans(M.r, x1), s: [vol(dep, ch, smash ? .05 : brule ? .5 : serv ? .6 : .95, T0 * .69), vol(ch, fin, .4, T0 * .31)], i: 0, t0: 0, fin, brule }; M.coups++; M.echange++; M.record = Math.max(M.record, M.echange); M.prep = null; M.etat = 'jeu'; mire.visible = false; frappeSon(1.1, brule); sec = brule || smash ? .22 : .07; onde(dep, brule ? '#ff8a1f' : '#ffffff', brule ? 1.6 : .8); gerbe(dep, brule ? 22 : 7, brule ? ['#ff5a1f', '#ffd23f', '#ff9a1f'] : ['#ffffff', '#e4ff2e'], brule ? 6 : 3); if (brule) grand('Coup de feu !', 'feu');
  const d = Math.abs(fin.x - lui.pos.x) - .85, tot = T0 - .16, port = M.p.v * (M.lent < 1 ? .8 : 1) * tot; M.adv = { ok: M.b.dedans && d < port && !(brule && Math.random() < .6) && !(smash && Math.random() < .55), tendu: d > port * .62, x: fin.x, att: .16 }; if (!M.b.dedans) M.adv.x = lui.pos.x + (fin.x - lui.pos.x) * .3;
}
const frappeSon = (v, f) => { son.jouer('raquette', v, .94 + Math.random() * .12); if (f) son.jouer('feu', .8); };
function point(pourMoi, titre, cl) {
  for (const e of document.querySelectorAll('.mot.nb')) e.remove();
  const b = M.b; M.etat = 'point'; $('nbBalle').hidden = true; cercle.visible = false; pourMoi ? M.pm++ : M.pl++; M.serie = pourMoi ? M.serie + 1 : 0; M.best = Math.max(M.best, M.serie); points(); grand(titre, cl || (pourMoi ? 'bon' : 'non')); const r = M.r; D.zone(r.z); if (b) mot(raison(r, b.x, b.t), V(b.x * U, .9, b.vers * D.AXE), b.dedans ? 'bon' : 'non', 1.9);
  if (r.cr !== r.txt) { $('zTxt').textContent = r.cr; $('zone').dataset.l = r.cr.length > 15 ? 'long' : ''; }
  const g = pourMoi ? moi : lui, d = pourMoi ? lui : moi; setTimeout(() => { if (!M) return; g.jouer('joie0', .16); g.ex = 'joie'; g.fete = 1; d.jouer('peine', .3); d.ex = 'peine'; }, 220); D.acclamer(pourMoi ? .55 + .15 * Math.min(3, M.serie) : .28); son.jouer(pourMoi ? 'gagne' : 'perdu', .55); son.jouer('foule', pourMoi ? .5 : .22); if (pourMoi) gerbe(V(moi.pos.x, 1.6, ZM - .6), 16, ['#ffd23f', '#ff5a6b', '#2fa8ff', '#38d39a'], 5);
  if (M.pm >= M.but || M.pl >= M.but) { M.etat = 'fini'; M.dt = 1.7; const ok = M.pm > M.pl; if (ok) { D.acclamer(1.6); son.jouer('foule', .9); } } else { if (M.pm === M.but - 1 || M.pl === M.but - 1) son.musique('tennis2'); engager(1.55); }
}
function noter(genre) { M.bilan.push({ genre, x: M.b.x, t: M.b.t || ecr(M.b.x), r: M.r }); }
// --- commandes
export const cde = { gauche: false, droite: false, vise: null, suit: null };   // vise : abscisse pointée en face ; suit : abscisse pointée de notre côté
export function frapper() { if (!M) return; if (M.etat === 'monservice' && !M.jet) { M.jet = true; M.dt = 0; M.ax = cde.vise ?? M.ax; return; } if (M.etat !== 'jeu' || M.b.vers < 0 || M.prep) return; const reste = duree() - ecoule(); if (reste < .1) return; M.prep = { q: lim(reste / duree(), 0, 1) }; M.ax = cde.vise ?? lim(moi.pos.x / U, -5, 5); const dx = M.b.fin.x - moi.pos.x; M.prep.cote = Math.abs(dx) < .15 ? 1 : Math.sign(dx); son.jouer('arme', .35); }
const duree = () => M.b.s[0].T + M.b.s[1].T, ecoule = () => M.b.t0 + (M.b.i ? M.b.s[0].T : 0);

export function maj(dt) {
  if (!M) return; M.t += dt; let b = M.b; sec = Math.max(0, sec - dt);
  // déplacement du joueur
  let vx = 0; const court = M.etat === 'jeu' && b.vers > 0; if (M.prep) { const im = b.lob ? .2 : .74, xi = b.fin.x - M.prep.cote * im, r = duree() - ecoule(), d = xi - moi.pos.x; vx = lim(d / Math.max(.06, Math.min(r, .22)), -VM * 1.05, VM * 1.05); M.ax = lim(M.ax + ((cde.droite ? 1 : 0) - (cde.gauche ? 1 : 0)) * 8.5 * dt, -5.6, 5.6); if (cde.vise !== null) M.ax += (lim(cde.vise, -5.6, 5.6) - M.ax) * am(26, dt); }
  else if (M.etat === 'monservice') { if (!M.jet) { M.ax = lim(M.ax + ((cde.droite ? 1 : 0) - (cde.gauche ? 1 : 0)) * 7 * dt, -5.6, 5.6); if (cde.vise !== null) M.ax += (lim(cde.vise, -5.6, 5.6) - M.ax) * am(26, dt); } vx = lim(-moi.pos.x * 5, -4, 4); }
  else if (M.etat === 'jeu' || M.etat === 'service') { const k = (cde.droite ? 1 : 0) - (cde.gauche ? 1 : 0); if (k) { vx = k * VM; cde.suit = null; } else if (cde.suit !== null) { const d = lim(cde.suit, -6.6, 6.6) - moi.pos.x; vx = Math.abs(d) < .12 ? 0 : lim(d * 9, -VM, VM); } }
  M.v += (vx - M.v) * am(M.etat === 'point' ? 6 : 18, dt); if (M.etat === 'point' || M.etat === 'pause' || M.etat === 'fini') M.v *= 1 - am(7, dt); moi.v.set(M.v, 0, 0); moi.pos.x = lim(moi.pos.x + M.v * dt, -7.2, 7.2); moi.capV = Math.PI - lim(M.v * .09, -.75, .75) * (moi.coup ? .3 : 1);
  // adversaire
  let vl = 0; const A = M.adv; if (M.etat === 'jeu' && b.vers < 0 && A) { A.att -= dt; if (A.att <= 0) { const im = .74 * (A.cote ??= Math.sign(A.x - lui.pos.x) || 1), d = A.x - im - lui.pos.x, r = Math.max(.08, duree() - ecoule() - .06); vl = lim(d / Math.min(r, .25), -M.p.v * 1.35, M.p.v * 1.35); } } else if (M.etat !== 'point' && M.etat !== 'fini') vl = lim(-lui.pos.x * 2.2, -3, 3); M.vl = (M.vl || 0) + (vl - (M.vl || 0)) * am(14, dt); lui.v.set(M.vl, 0, 0); lui.pos.x += M.vl * dt; lui.capV = lim(M.vl * .09, -.7, .7) * (lui.coup ? .3 : 1);
  if (moi.fete > 0 || lui.fete > 0) for (const h of [moi, lui]) if (h.fete > 0) { h.fete -= dt * .8; h.saut = Math.max(0, Math.sin(h.fete * Math.PI * 4)) * .32 * (h.fete > .2); if (h.fete <= 0) h.saut = 0; }
  // --- phases
  if (M.etat === 'pause') { M.dt -= dt; if (M.dt <= 0) M.suite(); }
  else if (M.etat === 'fini') { M.dt -= dt; if (M.dt <= 0) { const f = M.fin, r = { gagne: M.pm > M.pl, pm: M.pm, pl: M.pl, bilan: M.bilan, best: M.best, coups: M.coups, record: M.record, gagnants: M.gagnants, bienVu: M.bienVu || 0 }; M.etat = 'arret'; f(r); } }
  else if (M.etat === 'service' || M.etat === 'monservice') {
    const h = M.etat === 'service' ? lui : moi, s = M.etat === 'service' ? 1 : -1; balle.visible = true; if (M.etat === 'monservice' && !M.jet) { M.dt += dt; mire.visible = true; if (M.dt > 6) frapper(); } else if (M.etat === 'service') M.dt -= dt;
    if (M.etat === 'service' ? !M.jet && M.dt < .75 : M.jet && !M.toss) { M.jet = M.toss = true; M.tj = 0; h.but = V(h.pos.x - s * .18, 2.42, h.pos.z + s * .32); h.frapper('service', .75, h.but); h.ex = 'effort'; }
    if (M.toss) { M.tj += dt; const u = M.tj / .75; h.b.mainG.getWorldPosition(pt); if (u < .32) balle.position.set(pt.x, pt.y + .1, pt.z); else { const k = (u - .32) / .68; M.dj ??= balle.position.clone(); balle.position.lerpVectors(M.dj, h.but, k); balle.position.y += Math.sin(k * Math.PI) * .75; } if (u >= 1) { M.toss = false; M.dj = null; balle.position.copy(h.but); if (s > 0) tirAdv(); else { M.b = null; monTir(); } } }
    else { h.b.mainG.getWorldPosition(pt); const k = Math.abs(Math.sin(M.t * 5.2)); balle.position.set(pt.x, .11 + (pt.y - .11) * k, pt.z + s * .06); if (k < .12 && !M.reb) { M.reb = 1; son.jouer('rebond', .22, 1.5); } if (k > .5) M.reb = 0; }
  }
  b = M.b; if (M.b && (M.etat === 'jeu' || M.etat === 'point' || M.etat === 'fini')) {
    b.t0 += dt; const s = b.s[b.i];
    if (b.i < 2 && b.t0 >= s.T) { b.t0 -= s.T; b.i++; if (b.i === 1) rebond(b); else arrivee(b); }
    if (M.b === b) { if (b.i < 2) ou(b.s[b.i], b.t0, balle.position); else { b.vl ??= V((b.s[1].b.x - b.s[1].a.x) / b.s[1].T, .8, (b.s[1].b.z - b.s[1].a.z) / b.s[1].T); b.vl.y -= 9 * dt; balle.position.addScaledVector(b.vl, dt); if (balle.position.y < .1) { balle.position.y = .1; b.vl.y = Math.abs(b.vl.y) * .55; b.vl.x *= .8; b.vl.z *= .8; } if (balle.position.z < -11.7) { balle.position.z = -11.7; b.vl.z = Math.abs(b.vl.z) * .3; } } }
    if (M.etat === 'jeu' && M.b === b && b.vers > 0 && M.prep && !M.prep.lance) { const r = duree() - ecoule(); if (r < .5) { M.prep.lance = true; const dx = Math.abs(b.fin.x - M.prep.cote * .74 - moi.pos.x) - r * VM; M.prep.loin = dx > 0; moi.but = b.fin; moi.frapper(b.lob ? 'smash' : dx > .1 && M.prep.cote > 0 ? 'plonge' : M.prep.cote > 0 ? 'droit' : 'revers', Math.max(.06, r), b.fin); moi.ex = 'effort'; moi.apres = 'pret'; } }
    if (M.etat === 'jeu' && M.b === b && b.vers < 0 && M.adv && !M.adv.lance) { const r = duree() - ecoule(); if (r < .46 && (M.adv.ok || b.dedans && Math.abs(b.fin.x - lui.pos.x) < 4)) { M.adv.lance = true; lui.apres = 'pret'; lui.frapper(M.adv.ok && !M.adv.tendu ? (M.adv.cote < 0 ? 'revers' : 'droit') : M.adv.cote < 0 ? 'revers' : 'plonge', Math.max(.06, r), M.adv.ok ? b.fin : null); lui.ex = 'effort'; } }
  }
  // --- aides visuelles
  b = M.b;
  if (cercle.visible && M.etat === 'jeu' && b.vers > 0) { const k = lim(ecoule() / b.s[0].T, 0, 1); cercle.children[1].scale.setScalar(2.1 - 1.7 * k); if (b.i) cercle.visible = false; } if (M.prep && court) mire.visible = true; else if (M.etat !== 'monservice') mire.visible = false;
  if (mire.visible) { mire.position.x = M.ax * U; mire.position.z = -D.AXE; mire.userData.fl.position.y = 1.0 + Math.sin(M.t * 9) * .12; mire.userData.fl.rotation.y += dt * 3; }
  const nbe = $('nbBalle'); if (!nbe.hidden) { pt.copy(balle.position); pt.y += .55; pt.project(D.camera); nbe.style.transform = `translate(${(pt.x * .5 + .5) * innerWidth}px,${(-pt.y * .5 + .5) * innerHeight}px) translate(-50%,-100%)`; }
  // traînée, éclats
  for (let i = traine.length - 1; i > 0; i--) { traine[i].position.copy(traine[i - 1].position); traine[i].visible = traine[i - 1].visible; traine[i].material.color.copy(traine[i - 1].material.color); } traine[0].position.copy(balle.position); traine[0].visible = balle.visible && M.etat !== 'service' && M.etat !== 'monservice'; traine[0].material.color.set(b?.brule ? '#ff7a1f' : '#f2ff8a');
  moi.maj(dt); lui.maj(dt); bouts(dt); if (M.debut) conseils();
}
function rebond(b) { son.jouer('rebond', .5, 1.25); balle.position.copy(b.s[0].b); onde(b.s[0].b, b.vers > 0 ? '#ffe600' : '#ffffff', .7); gerbe(b.s[0].b, 5, '#dfe8ff', 2); $('nbBalle').hidden = true;
  if (b.vers < 0) { mot(ecr(b.x), V(b.x * U, .5, -D.AXE), 'nb', .9); if (!b.dedans) { noter('envoi'); point(false, 'Dehors !'); } else if (M.adv.ok === false && b.brule) gerbe(b.s[0].b, 16, ['#ff5a1f', '#ffd23f'], 5); } else if (!M.p.grad) mot(b.t, V(b.x * U, .3, D.AXE), 'nb', .75); }
function arrivee(b) {
  if (M.etat !== 'jeu') return; if (b.vers < 0) { if (M.adv.ok) { balle.position.copy(b.fin); M.lob = M.adv.tendu && Math.random() < .75; tirAdv(); } else { M.gagnants++; energie(); point(true, b.brule ? 'Imparable !' : 'Point gagnant !'); } return; }
  const pr = M.prep, d = pr ? Math.abs(b.fin.x - pr.cote * .74 - moi.pos.x) : 9; if (pr && d < (b.lob ? 1.5 : 1.35)) { balle.position.copy(b.fin); if (!b.dedans) { noter('frappe'); son.jouer('raquette', .6, .7); b.i = 2; b.vl = V((Math.random() - .5) * 5, 5, -5); point(false, 'Elle était dehors !'); return; } if (d < .25 && pr.q > .45) { mot('Parfait', V(moi.pos.x, 2.2, ZM), 'or', .8); energie(); } monTir(); return; }
  if (b.dedans) { if (!pr) noter('laisse'); point(false, pr ? 'Trop loin !' : 'Elle était dedans !'); } else { M.bienVu = (M.bienVu || 0) + 1; energie(); point(true, 'Bien vu !'); }
}
function energie() { if (M.feu >= 3) return; M.feu++; feu(); if (M.feu === 3) { son.jouer('feu', .5); mot('Prochain coup en feu', V(moi.pos.x, 2.6, ZM), 'or', 1.3); } }
function bouts(dt) { for (const e of eclats) if (e.visible) { const u = e.userData; u.k -= dt * 1.5; u.v.y -= 9 * dt; e.position.addScaledVector(u.v, dt); e.rotation.x += dt * 9; e.rotation.y += dt * 7; e.scale.setScalar(Math.max(.01, u.k * 1.3)); if (u.k <= 0) e.visible = false; } for (const a of anneaux) if (a.visible) { a.userData.k += dt * 2.6; const k = a.userData.k; a.scale.setScalar(.15 + k * a.userData.t); a.material.opacity = 1 - k; if (k >= 1) a.visible = false; } }
const tact = matchMedia('(pointer:coarse)').matches; function conseils() {
  const n = M.vues, t = M.etat; if (t === 'monservice' && !M.jet) aide(tact ? 'Touche le terrain d’en face <b>dans la zone</b>' : 'Vise <b>dans la zone</b>, puis clique ou appuie sur Espace'); else if (t === 'jeu' && M.b.vers > 0 && n <= 4) aide(M.prep ? 'Vise en face, <b>dans la zone</b>' : tact ? 'Dedans : touche en face pour frapper. <b>Dehors : laisse passer.</b>' : 'Dedans : clique pour frapper. <b>Dehors : laisse passer.</b>'); else aide(null); }
// --- caméra
const oeil = V(), vise = V(0, .6, -3); export function camera(dt, mode, t) {
  const c = D.camera, a = c.aspect; if (mode === 'menu') { const k = Math.sin(t * .12) * .16, por = a < .9; oeil.set(por ? .3 : -1.6 + k * 3, 1.55, por ? 13.4 : 12.4); vise.set(por ? 0 : 1.25 + k, por ? .15 : 1.12, 7.2); c.fov = por ? 46 : 32; c.position.copy(oeil); c.lookAt(vise); c.updateProjectionMatrix(); return; }
  const por = a < 1, larg = por ? 5.3 : 6.7, fov = por ? 47 : 40, th = Math.tan(fov * Math.PI / 360) * a, d = Math.max(por ? 13 : 9.6, larg / th), el = por ? .55 : .40; cam.x += (lim(moi.pos.x, -5.5, 5.5) * (por ? .42 : .3) - cam.x) * am(4, dt); cam.k = Math.min(1, cam.k + dt * 1.1); const e = 1 - (1 - cam.k) ** 3; oeil.set(cam.x, .7 + d * Math.sin(el), 5.6 + d * Math.cos(el)); vise.set(cam.x * .75, por ? 0 : .35, por ? -4.6 : -2.6); if (e < 1) { oeil.lerp(pt.set(5.5, 2, 15), 1 - e); vise.lerp(pt.set(0, 1.2, 4), 1 - e); }
  c.fov = fov; c.position.copy(oeil); if (sec > 0) { c.position.x += (Math.random() - .5) * sec * .9; c.position.y += (Math.random() - .5) * sec * .9; } c.lookAt(vise); c.updateProjectionMatrix();
}
const rai = new T.Raycaster(), pl = new T.Plane(V(0, 1, 0), 0), v2 = new T.Vector2(), it = V();
export function pointer(x, y) { v2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); rai.setFromCamera(v2, D.camera); const loin = rai.ray.intersectPlane(pl, it) ? it.z < 0 : true, c = D.camera, col = z => { pt.set(0, 0, z).project(c); const g = pt.x; pt.set(1, 0, z).project(c); return (v2.x - g) / (pt.x - g); }; return { loin, vise: col(-D.AXE) / U, suit: col(ZM) }; }
