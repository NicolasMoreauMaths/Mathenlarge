// Ça rentre ! — le joueur, le tir, les matchs, l'histoire et les écrans.
import * as T from 'three';
import * as S from './scene.js';
import { V, RAYON } from './scene.js';
import { NOMBRES, LIGNES, LETTRES, UNI, NOMS, COULEURS, dedans } from './donnees.js';
import { peindreBallon, medaillon, PEAU, toile, tex, etiquette } from './dessin.js';
import { son } from './son.js';
import { base, Perso, GAIN } from './perso.js';
import { DISTRI } from './distribution.js';
import * as H_ from './histoire.js';
import { epreuves, ligneAuSort } from './epreuves.js';
import { duels } from './duel.js';
import { ralenti } from './video.js';
import { sports, SPORTS, DEFIS, medaille } from './sport.js';
import { prechauffer } from './terrains.js';
import * as RG from './rangs.js';
const VIENT = new URLSearchParams(location.search).get('sport'), RETOUR = () => { location.href = 'index.html#' + VIENT; }; if (!RG.SPORTS[VIENT]) location.replace('index.html');   // cette page ne sert plus qu'aux sports pas encore refaits
const { MATCHS, SUCCES, MAILLOTS, BALLONS, PISTES, NOMP, REJOINT, TUTO } = H_;

const $ = i => document.getElementById(i), TV = 1, NB_BALLONS = 14, calmeSys = matchMedia('(prefers-reduced-motion: reduce)').matches;
const parle = () => !$('dialogue').hidden || !$('video').hidden;
const melange = l => { l = [...l]; for (let i = l.length; i > 1;) { const j = Math.random() * i-- | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
const echap = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])), lisse = x => (x = Math.min(1, Math.max(0, x)), x * x * (3 - 2 * x)), pause_ = t => new Promise(r => setTimeout(r, t));
const nb = s => { const m = s[0] === '−' ? '−' : '', c = m ? s.slice(1) : s, f = c.split('/'); return `<span class="nb">${m}${f[1] ? `<span class="fr"><i>${f[0]}</i><i>${f[1]}</i></span>` : c[0] === '√' ? `<span class="rac">√<i>${c.slice(1)}</i></span>` : c}</span>`; };
const mots = s => echap(s).replace(/[ℕℤ𝔻ℚℝ]/gu, c => `<i class="ens">${LETTRES[UNI.indexOf(c)]}</i>`).replace(/\{(.+?)\}/g, (_, x) => nb(x)).replace(/ ([:?!»;])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

// --- sauvegarde
const vide = { v: 3, niv: { basket: 1, tennis: 1, foot: 1, bowling: 1, arc: 1 }, vu: {}, etape: 0, etoiles: [0, 0, 0, 0, 0, 0, 0], perdu: [0, 0, 0, 0, 0, 0, 0], mem: {}, rec: {}, succes: {}, st: { paniers: 0, piles: 0, masques: 0, bornes: 0, contres: 0, traces: 0, inters: 0, ralentis: 0, pistes: {} }, tuto: {}, rev: [], look: { tete: 'sam', maillot: 'rouge', num: 7, ballon: 'orange' }, regl: { vm: .6, vf: .8, chrono: 'normal', niveau: 'normal', q: 'auto', calme: calmeSys, piste: 0, marche: true } };
let P = structuredClone(vide);
try { const x = JSON.parse(localStorage.getItem('ca_rentre')); if (x && !(x.v >= 2)) { const o = [0, 2, 3, 6], e = Array(7).fill(0), d = Array(7).fill(0); (x.etoiles || []).forEach((k, i) => e[o[i]] = k); (x.perdu || []).forEach((k, i) => d[o[i]] = k); x.etape = [0, 1, 3, 4, 7][x.etape] || 0; x.etoiles = e; x.perdu = d; const v = x.rec || {}; x.rec = { e0: v.e0, e1: v.e1, e2: v.e2 }; delete x.succes?.etoiles; x.v = 2; }
  if (x?.v === 2) { const e = x.etoiles || [], fini = x.etape > 6; x.etoiles = [e[0] || 0, 0, 0, 0, e[3] || 0, 0, 0]; x.perdu = Array(7).fill(0); x.etape = Math.min(1, x.etape || 0); x.mem = {}; if (fini) x.vu = { basket: 1 }; const t = {}; for (const k in x.tuto || {}) t[k] = 1; x.tuto = t; x.v = 3; }
  if (x) P = { ...P, ...x, niv: { ...P.niv, ...x.niv }, st: { ...P.st, ...x.st }, look: { ...P.look, ...x.look }, regl: { ...P.regl, ...x.regl } }; } catch (e) {}
const garder = () => { try { localStorage.setItem('ca_rentre', JSON.stringify(P)); } catch (e) {} };
function succes(k) { if (P.succes[k]) return; P.succes[k] = 1; garder(); const s = SUCCES.find(x => x[0] === k), e = document.createElement('div'); e.className = 'toast'; e.innerHTML = `<i>${s[1]}</i><div><small>Succès débloqué</small><b>${s[2]}</b></div>`; $('toasts').append(e); setTimeout(() => e.remove(), 4000); son.jouer('swish', .5, 1.3); }

// --- état
let L = 1, H = 1, horloge = 0, etat = 'menu', pause = false, chrono = false, temps = 75, points = 0, serie = 0, meilleure = 0, mode = -1, phase = 0, match = -1, duree = 75, adv = 0, plan = [];
let sportQui = null, finale = null, defiB = null;
let paniers = [], decor = null, tas = [], n = null, essai = 1, erreurs = [], reussis = 0, justes = 0, tirs = 0, tuto = 0, secousse = 0, vise = null, tenu = false, tTenu = 0, doigt = [0, 0], tenir = null, volants = [], suivantDans = 0, clavier = -1, attente = null, tMob = 0, lent = 1, cadreur = 'menu', carton = 0, dernierB = 0, cine = 0, avantAdv = V(0, 0, 0);
const calme = () => P.regl.calme, total = () => (match >= 0 ? MATCHS[match].tours : [0, 0, 0, 0, 6, 8, 8, 8][libreMode]) || (P.regl.chrono === 'sans' ? NB_BALLONS : 0), sansChrono = () => !!total();

// --- personnages
const P0 = V(0, 0, 4.6), porteur = () => etat === 'jeu' && (mode === 3 || (mode > 5 && E[mode].lui)) ? pnjAdv() : J, rival = () => sportQui ? sportQui : match >= 0 ? MATCHS[match].qui : mode === 7 || (mode < 0 && libreMode === 7) ? 'noor' : 'malik', pnjAdv = () => pnj[rival()], enTour = () => mode === 0 || mode === 6, feu = () => serie >= (mode > 5 ? 3 : 5), H1 = V(.4, 1.5, 2.1), H2 = V(0, 1.75, -.3); let J, pnj = {}, jet = 'dribble', dunk = null, cap = Math.PI, capV = Math.PI, dernierContact = V(0, 1, 4), lisseB = 0;
const lookJoueur = () => { const m = MAILLOTS.find(x => x[0] === P.look.maillot) || MAILLOTS[0]; return { ...DISTRI[P.look.tete], c1: m[2], c2: m[3], num: String(P.look.num), nom: 'LA CAGE' }; };
async function vestir() { const l = lookJoueur(); if (J && J.l.tete === l.tete) J.habiller(l); else { const x = await Perso.creer(l); if (J) J.retirer(); J = x; S.scene.add(J.o); J.jouer('dribble', { fondu: 0 }); mesurer(); } const b = BALLONS.find(x => x[0] === P.look.ballon) || BALLONS[0]; PEAU.a = b[2]; PEAU.b = b[3]; $('tMoi').src = `portraits/${P.look.tete}.webp`; J.o.position.copy(P0); }
let mainDunk = V(0, 2, -1);
function mesurer() { const p = J.o.position.clone(), r = J.o.rotation.y; J.o.position.set(0, 0, 0); J.o.rotation.y = 0; J.jouer('dunk', { fondu: 0, debut: 1.4 }); J.maj(0); J.paume(1, mainDunk); J.o.position.copy(p); J.o.rotation.y = r; J.jouer('dribble', { fondu: 0 }); J.maj(0); }
const vers = (p, x, z) => Math.atan2(p.x - x, p.z - z);   // un personnage regarde vers -z quand son angle est nul
const equipe = () => Object.keys(REJOINT).filter(k => P.etape >= REJOINT[k]);
function placer(quoi) {   // qui est sur le terrain, et où
  const po = L / H < .8, et = L / H < 1.15, a = match >= 0 ? MATCHS[match].qui : null, mis = {}, pose = (k, x, z, cx = 0, cz = 4.6, g) => { const o = pnj[k]; if (!o || mis[k]) return; mis[k] = 1; o.o.visible = true; o.o.position.set(x, 0, z); o.o.rotation.y = vers({ x, z }, cx, cz); const voulu = g || { nadia: 'fier', malik: 'attente', lya: 'timide', noor: 'fier', sacha: 'attente' }[k]; if (o.nom !== voulu) o.jouer(voulu, { fondu: 0, debut: Math.random() * 2 }); };
  J.o.visible = true; if (quoi === 'histoire') { J.o.visible = !et; pose('nadia', et ? -.5 : -.35, 2.3); if (a) pose(a, et ? .44 : 1.0, et ? 2.2 : 1.9); const e = equipe().filter(k => k !== a); e.forEach((k, i) => et ? pose(k, [0, 1.15, -1.2, .8][i], [1, .9, .8, .6][i]) : pose(k, 2.1 + i * .7, 1.1 - i * .3)); }
  if (quoi === 'match' && mode === 3) { const q = E[3].places(); pose(match >= 0 ? a : 'malik', q.o.x, q.o.z, q.b.x, 0, 'dribble'); if (!po) { pose('nadia', 3.4, .3); equipe().forEach((k, i) => pose(k, [2.4, 4.2, 3.5][i], [-1.2, -.6, -1.3][i])); } }
  else if (quoi === 'match' && mode > 5) { const q = E[mode].places(); pose(rival(), q.o.x, q.o.z, 0, 0); if (!po) { pose('nadia', -3.5, .4); if (S.qualite) equipe().filter(k => k !== rival()).forEach((k, i) => pose(k, [-2.5, 3.6, -4.3, 4.3][i], [-1.2, -.9, -.6, -1.2][i])); } }
  else if (quoi === 'match' && !(po && [2, 4, 5].includes(mode))) { if (a) pose(a, po ? 1.75 : 2.9, po ? -1.5 : .9); pose('nadia', po ? -1.75 : -3.5, po ? -1.5 : .4); const e = equipe().filter(k => k !== a); if (!po && S.qualite) e.forEach((k, i) => pose(k, [-2.35, 2.35, -4.3, 4.3][i], [-1.2, -1.2, -1.2, -.6][i])); }
  if (quoi === 'fin') { ['nadia', 'malik', 'lya', 'noor', 'sacha'].forEach((k, i) => pose(k, (po ? [-.95, 1, -1.5, 1.55, .42] : [-1.6, 1.65, -2.8, 2.8, .6])[i], [2.4, 2.4, 1.5, 1.5, 2.9][i], 0, 12, i % 2 ? 'danse' : 'danse2')); }
  for (const k in pnj) if (!mis[k]) pnj[k].o.visible = false;
}
const reagir = (k, g, o) => { const p = pnj[k]; if (p && p.o.visible) { p.jouer(g, { fondu: .3, ...o }); p.retour = p.clip.b ? 3 : p.duree - .3; } };

// --- ballons
const geo = new T.SphereGeometry(RAYON, 40, 28);
function ballon(txt) { const [c, g] = toile(1024, 512); peindreBallon(c, g, txt); const t = tex(c), o = new T.Mesh(geo, new T.MeshStandardMaterial({ map: t, roughness: .62, emissive: '#fff', emissiveMap: t, emissiveIntensity: .22 })); o.castShadow = true; S.scene.add(o); return { o, v: V(0, 0, 0), rot: V(0, 0, 0), age: 0 }; }
const jeter = b => { S.scene.remove(b.o); b.o.material.map.dispose(); b.o.material.dispose(); };
let points3, flammes = [];
function outils() {
  points3 = Array.from({ length: 16 }, (_, i) => { const m = new T.Mesh(new T.SphereGeometry(.036 - i * .001, 10, 8), new T.MeshBasicMaterial({ color: '#fff', transparent: true, depthWrite: false, opacity: .95 - i * .035 })); m.visible = false; S.scene.add(m); return m; });
  flammes = Array.from({ length: 40 }, () => { const h = S.halo('#ff7a1f', 0, -9, 0, .3); h.vie = 0; return h; });
}
function flamme(p, c, t = 1) { const h = flammes.find(f => f.vie <= 0); if (!h) return; h.vie = 1; h.t = t; h.position.copy(p); h.position.x += (Math.random() - .5) * .12; h.position.y += (Math.random() - .5) * .1; h.material.color.set(c); }

// --- caméra
const cible = V(0, 1.4, 4), oeil = V(1, 1.5, 8.5), cibleV = cible.clone(), oeilV = oeil.clone(), A = V(), B = V(), C3 = V();
function cadrer(net) {
  const tn = Math.tan(S.camera.fov * Math.PI / 360), a = L / H, po = a < .8, et = a < 1.15;
  if (cadreur === 'menu') { if (et) { oeil.set(0, 1.25, po ? 10.4 : 9.4); cible.set(0, po ? .45 : .5, 4.6); } else if (H < 480) { oeil.set(1.2, 1.3, 8.2); cible.set(1.0, 1.0, 4.6); } else { oeil.set(1.35, 1.35, 8.6); cible.set(1.05, 1.02, 4.6); } }
  else if (cadreur === 'histoire') { if (et) { oeil.set(0, 1.6, po ? 7.7 : 7.2); cible.set(0, po ? .72 : .85, 2); } else { oeil.set(1.0, 1.65, 7.7); cible.set(-.1, 1.12, 2.2); } }
  else if (cadreur === 'fin') { oeil.set(0, 1.9, po ? 12.5 : 9.6); cible.set(0, po ? 1.2 : 1.1, 2); }
  else { const w = [2.25, 2.05, 2.55, 1.95, 2.55, 2.55, po ? 2.1 : 2.6, 2.6][mode] || 2.3, y = 2.3, ht = [4.75, 4.85, 5.05, 4.2, po ? 4.6 : 4.5, po ? 5.2 : 5.35, 4.8, 5.75][mode] || 4.75, cote = H < 480 && !po && (mode === 1 || mode > 5), haut = cote ? .66 : Math.max(.42, 1 - (mode > 5 ? (po ? 300 : 262) : mode === 1 ? 262 : mode > 3 ? 265 : 176) / H), pied = cote ? (mode === 7 ? 1.75 : mode === 6 ? 1.35 : .96) : po ? .68 : H < 480 ? 1.32 : 1.06; let cz = Math.max(8.2, w / (tn * a) + 1); while ((ht - y) / cz + y / (cz - 4.6) > (haut + pied) * tn && cz < 16) cz += .05; const dp = cz - 4.6, yp = pied * dp * tn; oeil.set(0, y, cz); cible.set(0, y + (yp - y) * cz / dp, 0); }
  S.agencer(po, oeil.z, 0, (oeil.z - 1.5) * tn * a); if (net) { cibleV.copy(cible); oeilV.copy(oeil); }
}
function taille() { L = innerWidth; H = innerHeight; S.taille(L, H); if (etat === 'sport') return Sp.retailler(); cadrer(true); if (J) placer(etat === 'menu' ? 'rien' : etat === 'histoire' ? 'histoire' : etat === 'final' ? 'fin' : 'match'); }
const ecran = p => { const q = p.clone().project(S.camera); return [(q.x + 1) / 2 * L, (1 - q.y) / 2 * H, q.z]; };
function coupe() { if (calme()) return; const c = $('coupe'); c.classList.remove('va'); void c.offsetWidth; c.classList.add('va'); son.jouer('swish', .4, .7); }

// --- affichage
function pop(txt, x, y, coul, cl = '') { const e = document.createElement('div'); e.className = 'pop ' + cl; e.innerHTML = txt; e.style.color = coul; $('pops').append(e); const w = e.offsetWidth / 2 + 6; e.style.left = Math.max(w, Math.min(L - w, x)) + 'px'; e.style.top = Math.max(110, y) + 'px'; setTimeout(() => e.remove(), cl === 'phrase' ? 1700 : 1100); }
const multi = () => serie >= 6 ? 3 : serie >= 3 ? 2 : 1;
function tableau() { $('points').textContent = points; $('ptsLui').textContent = adv; $('temps').textContent = sansChrono() ? Math.max(0, total() - Math.max(0, tirs - 1)) : Math.ceil(temps); $('nomManche').textContent = mode > 5 ? 'Tours' : sansChrono() ? 'Ballons' : 'Temps'; document.querySelector('.temps').classList.toggle('vite', temps <= 10 && chrono && !sansChrono()); $('voile').classList.toggle('feu', feu()); const s = $('serieB'); s.hidden = serie < 3 || etat !== 'jeu' || mode > 3; s.textContent = `${serie} de suite, points ×${multi()}`; s.classList.toggle('feu', serie >= 5); }
function placerCarte() {
  const c = $('carte'), on = etat === 'jeu' && n && mode < 4 && mode !== 1 && cine < .2 && (tenir || attente || parle()); c.hidden = !on; if (!on) return; const t = Math.round(Math.max(84, Math.min(132, Math.min(L, H) * .17))); c.style.setProperty('--t', t + 'px'); let x, y;
  if (mode === 3) { const [a, b] = ecran(A.copy(pnjAdv().o.position).setY(1.25)); if (L < H) { const [u, w] = ecran(A.copy(pnjAdv().o.position).setY(1.85)); x = Math.max(8, u - t * .75); y = w - t - 4; } else { x = Math.max(8, a - t * 1.3); y = Math.min(H - t - 90, b - t * .5); } } else if (parle() || attente) { x = 12; y = 88; } else { const [a, b] = ecran(A.copy(P0).setY(1.3)), [r] = ecran(C3.copy(P0).setX(.52)); x = Math.min(L - t - 10, r); y = Math.min(H - t - 12, b - t * .3); } c.style.transform = `translate(${x}px,${y}px)`;
}

// --- dialogues : portrait, nom, texte qui s'écrit, réponses
const TEINTE = { nadia: '#ffd23f', malik: '#ffb21f', lya: '#ff4d8d', noor: '#35d9e6', sacha: '#a884ff' }; let sauter = null, passerTout = false;
async function replique([qui, hum, texte], boutons = ['Suite'], enScene = false) {
  const D = $('dialogue'), sp = $('sprite'), html = mots(texte); son.sourdine(true); D.hidden = false; $('boite').style.setProperty('--c', TEINTE[qui]); $('qui').textContent = NOMP[qui]; $('passer').hidden = !enScene; const src = `portraits/${qui}_${hum}.webp`;
  if (sp.dataset.q !== qui || D.dataset.neuf !== '0') { sp.classList.remove('entre'); void sp.offsetWidth; sp.classList.add('entre'); } sp.dataset.q = qui; D.dataset.neuf = '0'; sp.src = src; sp.alt = NOMP[qui]; $('rep').innerHTML = ''; $('rep').className = boutons.length > 1 ? 'choix' : '';
  if (enScene && pnj[qui]?.o.visible) { const g = { joie: 'salut', vexe: 'fier', surpris: 'attente', neutre: null }[hum]; if (g) reagir(qui, g); }
  // le texte entier est posé tout de suite (lecteurs d'écran), puis dévoilé
  const m = $('mots'); m.innerHTML = html; const N_ = [], w = document.createTreeWalker(m, NodeFilter.SHOW_TEXT); while (w.nextNode()) N_.push(w.currentNode); const pleins = N_.map(x => x.data); let fini = calme();
  if (!fini) { m.style.minHeight = m.offsetHeight + 'px'; const spans = []; N_.forEach((x, i) => { const f = document.createDocumentFragment(); for (const c of pleins[i]) { const s = document.createElement('span'); s.textContent = c; s.style.opacity = 0; f.append(s); spans.push(s); } x.replaceWith(f); }); sp.classList.add('parle'); let k = 0; await new Promise(r => { sauter = () => { fini = true; r(); }; const pas = () => { if (fini || D.hidden) return r(); for (let i = 0; i < 2 && k < spans.length; i++) spans[k++].style.opacity = 1; if (k % 8 === 2) son.jouer('parole', .18, { nadia: 1.15, malik: .8, lya: 1.4, noor: 1.05, sacha: .92 }[qui]); k < spans.length ? setTimeout(pas, 24) : r(); }; pas(); }); m.innerHTML = html; m.style.minHeight = ''; sp.classList.remove('parle'); }
  sauter = null; if (passerTout) return 0;
  return new Promise(r => { const fin = i => { sauter = null; son.jouer('clic', .4); r(i); }; boutons.forEach((t, i) => { const b = document.createElement('button'); b.textContent = t.replace(/ ([?!:;])/g, '\u00a0$1'); b.onclick = e => { e.stopPropagation(); fin(i); }; $('rep').append(b); }); if (boutons.length < 2) sauter = () => fin(0); liberer = () => fin(0); if (matchMedia('(pointer:fine)').matches) $('rep').firstChild.focus({ preventScroll: true }); });
}
let liberer = null;
function fermer() { $('dialogue').hidden = true; $('dialogue').dataset.neuf = '1'; son.sourdine(false); sauter = liberer = null; }
$('boite').onclick = () => sauter && sauter(); $('passer').onclick = e => { e.stopPropagation(); passerTout = true; const s = sauter, l = liberer; if (l) l(); else if (s) s(); };
async function dire(txt, bouton = 'Compris', hum = 'neutre', qui = 'nadia') { passerTout = false; const g = garde; await replique([qui, hum, txt], [bouton]); if (g === garde) fermer(); }
let garde = 0;   // change dès qu'on quitte la partie : les suites en attente s'arrêtent
const garderChoix = (l, i) => { if (!l.cle) return; P.mem[l.cle] = i; garder(); const e = document.createElement('div'); e.className = 'toast souvenir'; e.innerHTML = `<b>${NOMP[l.qui]} s’en souviendra.</b>`; $('toasts').append(e); setTimeout(() => e.remove(), 4000); };
async function scene(brut) { passerTout = false; const g = garde, lignes = brut.filter(l => !l.si || P.mem[l.si[0]] === l.si[1]).map(l => l.si ? l.l : l); for (const l of lignes) { if (passerTout || g !== garde) break; if (l.choix) { const i = await replique(derniere, l.choix.map(c => c[0]), true); if (passerTout || g !== garde) break; garderChoix(l, i); for (const x of l.choix[i][1]) { if (passerTout) break; derniere = x; await replique(x, ['Suite'], true); } } else { derniere = l; const suiv = lignes[lignes.indexOf(l) + 1]; if (suiv?.choix) continue; await replique(l, ['Suite'], true); } } if (g === garde) fermer(); return g === garde; }
let derniere = null;

// --- matchs
function outilsHtml() { $('prochain').classList.toggle('bord', mode === 7); $('main').hidden = $('prochain').hidden = $('defi').hidden = true; $('enonce').hidden = $('craie').hidden = $('viseur').hidden = $('bContre').hidden = true; }
function vider() { garde++; Sp.quitter(); sportQui = null; $('vs').hidden = true; J.o.rotation.z = 0; J.arret = Infinity; video.fermer(); if (E[mode]?.sortie) E[mode].sortie(); outilsHtml(); lent = 1; dernierB = 0; cine = 0; if (decor) decor.fin(); if (mode > 0 && mode !== 6) paniers.forEach(p => p.retirer()); decor = null; paniers = []; volants.forEach(jeter); volants = []; if (tenir) jeter(tenir); tenir = null; n = null; vise = null; tenu = false; points3.forEach(p => p.visible = false); attente = null; suivantDans = 0; dunk = null; fermer(); J.o.position.copy(P0); }
function decorer(m) { if (decor) decor.fin(); if (mode > 0 && mode !== 6) paniers.forEach(p => p.retirer()); if (E[mode]?.sortie) E[mode].sortie(); outilsHtml(); J.o.position.copy(P0); cap = 0; mode = m; paniers = []; tas = []; if (m === 0 || m === 6) { decor = S.tour(); paniers = decor; } if (m === 1) decor = S.mobiles(); if (m === 2 || m === 4 || m === 5 || m === 7) decor = S.droite(); if (m === 3) decor = { fin() {} }; cadrer(); if (m > 2) { E[m].entree(); if (m === 6) decor.fin = (f => () => { f(); paniers = []; })(decor.fin); $('bContre').hidden = m !== 3; $('bContre').disabled = true; } }
let libreMode = 0;
function lancer(i, entr = 0) {   // i : numéro du match, ou -1 pour l'entraînement
  J.o.position.copy(P0); vider(); match = i; libreMode = entr; etat = 'jeu'; pause = false; chrono = false; duree = (i < 0 ? 60 : MATCHS[i].duree) * (P.regl.chrono === 'long' ? 1.5 : 1); temps = duree; points = serie = meilleure = adv = reussis = justes = tirs = tuto = phase = 0; erreurs = []; clavier = -1;
  if (i >= 0) { const k = Math.round(MATCHS[i].cible * ({ tranquille: .7, costaud: 1.4 }[P.regl.niveau] || 1) * Math.max(.5, 1 - .12 * P.perdu[i]) / 50), t = []; let r = k; while (r > 0) { const c = r > 2 && Math.random() < .5 ? 3 : Math.min(2, r); t.push(c * 50); r -= c; } plan = t.map((v, j) => ({ v, t: (j + .5 + Math.random() * .4) / t.length })); $('nomLui').textContent = NOMP[MATCHS[i].qui]; $('tLui').src = `portraits/${MATCHS[i].qui}_neutre.webp`; } else plan = []; if ((i < 0 ? [entr] : MATCHS[i].modes).some(m => m > 5)) plan = []; main1 = null; if (entr > 5) { $('nomLui').textContent = NOMP[rival()]; $('tLui').src = `portraits/${rival()}_neutre.webp`; }
  if (i === 6 && !finale) finale = { moi: 0, lui: 0, k: 0 }; if (i !== 6) finale = null; P.vu.basket = 1; document.querySelector('.cote.lui').hidden = i < 0 && entr < 6; $('menu').hidden = $('panneau').hidden = true; $('tableau').hidden = false; cadreur = 'jeu'; decorer(i < 0 ? entr : MATCHS[i].modes[0]); placer('match'); cadrer(); if (mode !== 3) cap = 0; tableau(); S.soiree(i < 0 ? ['soir', 'neon', 'froid', 'soir', 'nuit', 'panne', 'couchant', 'froid'][entr] : MATCHS[i].soir); S.venir(i < 0 ? P.etape : i * 2 + (i === 6 ? 2 : 0)); affiche(i);
}
async function versus(qui, titre, sous) { const v = $('vs'); $('vMoi').src = `portraits/${P.look.tete}.webp`; $('vLui').src = `portraits/${qui}_vexe.webp`; $('vNom').textContent = NOMP[qui]; $('vTitre').textContent = titre; $('vSous').textContent = sous; v.hidden = false; son.jouer('swish', .5, .7); await pause_(window.sansRendu ? 0 : 1900); }
async function affiche(i) {   // présentation du match, puis coup d'envoi
  const g = garde; jet = 'attend'; if (i >= 0 && !window.sansRendu) { if (!calme()) oeilV.set(4.2, 1.1, 7.2); await versus(MATCHS[i].qui, ...(i === 6 ? ['Basket', 'Première discipline : la tour'] : [MATCHS[i].titre, MATCHS[i].sous])); if (g !== garde) return; $('vs').hidden = true; }
  son.jouer('buzzer', .22); suivant();
}
const avance = () => sansChrono() ? (tirs - 1) / NB_BALLONS : 1 - temps / duree;
function piocher() {
  if (mode === 2) { if (!tas.length) tas = P.tuto[2] ? [] : [LIGNES[0], LIGNES[1], LIGNES[2]]; return tas.shift() || ligneAuSort(); }
  if (!tas.length) { const par = [0, 1, 2, 3, 4].map(e => melange(NOMBRES.filter(x => x.ens === e))); for (let i = 0; i < 7; i++) tas.push(...melange(par.map(p => p[i]))); if (!P.tuto[0]) { tas = tas.filter(x => x.t !== '7' && x.t !== '−4'); tas.unshift(NOMBRES[0], NOMBRES.find(x => x.t === '−4')); } }
  return tas.shift();
}
async function suivant() {
  if (match >= 0 && MATCHS[match].phases) { let k = 0, s = 0; for (const [, c] of MATCHS[match].phases) { s += c; if (tirs < s) break; k++; } k = Math.min(k, MATCHS[match].phases.length - 1); if (k !== phase) { phase = k; coupe(); await pause_(260); if (etat !== 'jeu') return; decorer(MATCHS[match].modes[k]); placer('match'); pop(['La tour !', 'Ça bouge !', 'La ligne !', 'Le mur !', 'La craie !', 'La panne !', 'La tour !', 'La ligne !'][mode], L / 2, H * .35, '#ffd23f', 'grand'); } }
  essai = 1; tirs++; const ici = garde;
  if (mode > 2) { n = null; tableau(); const neuf = tuto === 0 && TUTO[mode] && !P.tuto[mode] && match !== 6; if (tuto === 0) { tuto = neuf ? 1 : 2; chrono = !neuf; } E[mode].tour(); if (neuf) for (const t of TUTO[mode][0]) { await dire(t, 'D’accord', 'neutre', guide()); if (ici !== garde) return; } return; }
  if (mode === 1) return tourMobile(ici);
  n = piocher();
  if (mode === 2) { paniers.forEach(p => p.retirer()); paniers = n.paniers.map((iv, k) => S.couloir(iv, [4.3, 3.5, 2.7][k], ['#ffd23f', '#ff4d8d', '#35d9e6'][k])); }
  recevoir(); tableau();
  if (tuto === 0) {
    if (P.tuto[mode] || match === 6) { tuto = 2; chrono = true; return; } tuto = 1;
    if (mode === 0) { await dire('Regarde le nombre écrit sur ton ballon. Il a sa place dans un ou plusieurs de ces cinq paniers.'); if (ici !== garde) return; await dire('Appuie sur un panier, puis relâche pour tirer. Cherche le plus petit ensemble qui contient ton nombre.', 'À moi'); }
    if (mode === 2) await dire('Les paniers sont au-dessus de la droite graduée. Lis ton nombre : dans quel panier va-t-il tomber ?', 'À moi');
  }
}
// Paniers mobiles : trois ballons en main, trois paniers, et c'est le joueur qui fait les paires
const occupe = () => tenu || ['tir', 'suit', 'dunk'].includes(jet) || !!attente || suivantDans > 0 || volants.some(b => b.phase === 'vol');   // un tir est en cours
let main1 = null; const PRIX = [200, 150, 100, 70, 40];
function tourMobile(ici) {
  n = null; main1 ??= [null, null, null]; const faire = k => { const w = Math.min(1.5, Math.max(.35, largeur() - .6)), pris = paniers.map(p => p?.i), i = melange([0, 0, 1, 1, 2, 2, 3, 4].filter(x => !pris.includes(x)))[0], p = S.mobile(i, decor[k].y); p.amp = w * (k === 1 ? 1 : .85); p.vit = (.7 + Math.min(.5, tirs * .03)) * (k % 2 ? -1 : 1) * (1 + k * .12); p.ph = Math.random() * 6.28; return p; };
  for (let k = 0; k < 3; k++) if (!paniers[k] || paniers[k].use) { paniers[k]?.retirer(); paniers[k] = null; paniers[k] = faire(k); } for (let k = 0; k < 3; k++) main1[k] ??= tirer1(); const max = Math.max(...paniers.map(p => p.i)); if (!main1.some(x => x.ens <= max)) main1[2] = melange(NOMBRES.filter(x => x.ens <= Math.min(max, 2)))[0];
  jet = 'attend'; barre1(); tableau(); if (tuto === 0) { if (P.tuto[1] || match === 6) { tuto = 2; chrono = true; } else { tuto = 1; dire('Trois ballons, trois paniers : à toi de faire les paires. Plus l’ensemble est petit, plus il rapporte. Choisis un ballon, puis un panier.', 'À moi', 'neutre', 'nadia').then(() => ici === garde && barre1()); } }
}
const tirer1 = () => { const vus = main1.filter(Boolean).map(x => x.t), rev = revanches.findIndex(r => r.quand <= tirs && !vus.includes(r.n.t)); if (rev >= 0) return { ...revanches.splice(rev, 1)[0].n, revanche: 1 }; let x; do x = piocher(); while (vus.includes(x.t)); return x; }; let revanches = [];
function barre1() { if (mode !== 1 || !main1) return; $('main').hidden = false; $('main').classList.remove('attend'); $('coups').innerHTML = $('energie').innerHTML = ''; $('bAnnonce').hidden = true; $('consigne').textContent = n ? 'Vise un panier' : 'Choisis un ballon'; $('ballons').innerHTML = ''; main1.forEach((x, i) => { if (!x) return; const b = document.createElement('button'), c = document.createElement('canvas'); b.className = (x === n ? 'pris' : '') + (x.revanche ? ' rev' : ''); b.setAttribute('aria-label', `Ballon ${x.t}`); c.width = c.height = 176; medaillon(c, x.t); b.append(c); if (x.revanche) b.insertAdjacentHTML('beforeend', '<em>Revanche</em>'); b.onclick = () => { if (parle() || pause || occupe()) return; son.jouer('clic', .4); if (tenir) jeter(tenir); n = x; recevoir(); barre1(); }; $('ballons').append(b); }); }
const largeur = () => oeil.z * Math.tan(S.camera.fov * Math.PI / 360) * L / H;
function recevoir() {   // une passe arrive du bord du terrain
  tenir = ballon(n.t); medaillon($('med'), n.t); const c = $('carte'); c.classList.remove('neuf'); void c.offsetWidth; c.classList.add('neuf'); const q = pnj.nadia?.o.visible ? pnj.nadia.o.position : V(-3.4, 0, 1); tenir.a = V(q.x + .3, 1.2, q.z + .3); tenir.o.position.copy(tenir.a); tenir.passe = 0; jet = 'recoit'; cap = 0; J.o.position.copy(P0); if (J.nom !== 'dribble') J.jouer('dribble', { fondu: .32, vitesse: 1 }); son.jouer('tir', .3, 1.2);
}
const bon = p => mode === 2 ? dedans(n.v, p.iv) : p.i >= n.ens, mieux = p => mode === 0 && paniers.some(q => q.i >= n.ens && q.i < p.i), posMobile = (p, t) => Math.sin(t * p.vit + p.ph) * p.amp;
function arrivee(p, d = TV) {
  if (enTour()) { const r = S.TOUR.r, k = p.i; return V(0, p.o.position.y, k ? (r[k] + r[k - 1]) / 2 : 0); }
  if (mode === 1) return V(posMobile(p, tMob + d), p.o.position.y, 0);
  return V(Math.max(-S.BOUT, Math.min(S.BOUT, n.v)) * S.PAS, p.o.position.y, 0);
}
const arc = (a, b, s, h, o = V(0, 0, 0)) => o.lerpVectors(a, b, s).setY(a.y + (b.y - a.y) * s + 4 * h * s * (1 - s)), hauteur = b => .85 + Math.max(0, 3.3 - b.y) * .42;
const jaugeA = t => (t / .95) % 1, dansVert = t => t > .15 && jaugeA(t) > .6 && jaugeA(t) < .84;

// --- geste du joueur : armer, tirer, smasher
function armer() { if (jet !== 'dribble') return; jet = 'arme'; lisseB = 0; J.jouer('tir', { fondu: .15, vitesse: 1.15, arret: .27 }); }
function desarmer() { if (jet !== 'arme') return; jet = 'dribble'; lisseB = 0; J.jouer('dribble', { fondu: .2 }); cap = 0; }
function pile() { son.jouer('swish', .35); if (etat !== 'sport') pop('Pile !', ...ecran(A.copy(P0).setY(2.5)).slice(0, 2), '#3dff8a'); P.st.piles++; succes('pile'); if (P.st.piles >= 25) succes('pile25'); }
function tirer(p) {
  if (!tenir || !p || jet === 'tir' || jet === 'dunk') return; if (jet !== 'arme') { jet = 'dribble'; tenir.passe = 1; armer(); } const b = tenir; b.panier = p; b.parfait = dansVert(tTenu); b.ok = bon(p); b.mieux = b.ok && mieux(p); b.n = n; b.essai = essai;
  if (b.parfait) pile();
  if (b.parfait && feu() && b.ok && !b.mieux) { jet = 'dunk'; J.jouer('dunk', { fondu: .14, vitesse: 1 }); const but = arrivee(p, 1.43); dunk = { b, p, t: 0, but, r: but.clone().add(V(0, .16, 0)).sub(mainDunk), fait: false }; dunk.r.y = Math.max(.1, dunk.r.y); cap = 0; son.jouer('feu', .7); return; }
  jet = 'tir'; J.arret = Infinity; J.vit = 1.25;
}
function tirerVers(c, fin) { const b = tenir; if (!b || jet === 'tir' || jet === 'dunk') return; if (jet !== 'arme') { jet = 'dribble'; b.passe = 1; armer(); } b.cible = c; b.fin = fin; b.parfait = dansVert(tTenu); if (b.parfait) pile(); jet = 'tir'; J.arret = Infinity; J.vit = 1.25; }
function lacher_() { const b = tenir; tenir = null; b.a = b.o.position.clone(); b.b = b.cible || arrivee(b.panier); b.h = hauteur(b.b); b.s = 0; b.phase = 'vol'; b.age = 0; b.rot.set(9, 0, 0); volants.push(b); jet = 'suit'; son.jouer('tir', .55); }
function majJoueur(dt) {
  if (jet === 'tir' && J.t >= .58 && tenir) lacher_(); if (jet === 'suit' && J.fini) { jet = 'attend'; J.jouer('attente', { fondu: .4, debut: 1 }); }
  if (dunk) { const d = dunk, t = d.t += dt, m = lisse(t / 1.38); J.o.position.set(P0.x + (d.r.x - P0.x) * m, 0, P0.z + (d.r.z - P0.z) * m); J.o.position.y = t < .98 ? 0 : t < 1.42 ? d.r.y * Math.sin((t - .98) / .44 * Math.PI / 2) : t < 1.56 ? d.r.y : d.r.y * Math.max(0, 1 - ((t - 1.56) / .5) ** 2); lent = calme() ? 1 : t > 1.12 && t < 1.5 ? .45 : 1;
    if (tenir && t < 1.43 && t > .5) flamme(tenir.o.position, '#ff7a1f'); if (!d.fait && t >= 1.43) { d.fait = true; const b = tenir; tenir = null; b.o.position.copy(d.but); b.b = d.but; b.dunk = true; b.age = 0; b.rot.set(3, 0, 0); volants.push(b); secousse = calme() ? 0 : .5; son.jouer('arceau', 1, .7); entre(b); succes('dunk'); suivantDans = 0; }
    if (t > 2.05) { coupe(); dunk = null; jet = 'attend'; lent = 1; const g = garde; setTimeout(() => { if (g !== garde) return; J.o.position.copy(P0); J.jouer('attente', { fondu: 0, debut: 1 }); suivantDans = .12; }, 260); } }
  if (tenir?.cible && jet === 'tir') cap = vers(P0, tenir.cible.x, tenir.cible.z); else if (vise && (jet === 'arme' || jet === 'tir')) { const a = arrivee(vise); cap = vers(P0, a.x, a.z); } let e = cap - capV; e = Math.atan2(Math.sin(e), Math.cos(e)); capV += e * (1 - Math.exp(-dt * 10)); J.o.rotation.y = capV; J.regard = etat === 'menu' ? S.camera.position : etat === 'histoire' ? H1 : (jet === 'arme' || jet === 'tir') && vise ? vise.o.position : jet === 'attend' && mode > 5 && porteur() !== J ? pnjAdv().o.position.clone().setY(1.5) : null; J.poing = jet === 'attend' ? .5 : .18; J.maj(dt);
}
function tenirBallon(dt) {   // le ballon suit les mains : passe, dribble, armé
  const adverse = porteur() !== J, J_ = adverse ? pnjAdv() : J, jet_ = adverse ? (J_.nom === 'tir' ? 'tir' : 'dribble') : jet, capV_ = adverse ? J_.o.rotation.y : capV, b = tenir, p = b.o.position, d = J_.paume(1, A), g = J_.paume(0, B); b.age += dt; lisseB += dt; let but = C3;
  if (jet_ === 'dribble' || jet_ === 'recoit' || jet_ === 'menu') {
    const ph = J_.nom === 'dribble' ? (J_.t / J_.duree) % 1 : 0;
    if (jet_ === 'recoit') { b.passe += dt / .42; const s = Math.min(1, b.passe); arc(b.a, d, s, .35, p); if (s >= 1 && (ph > .8 || ph < .12)) { jet = 'dribble'; lisseB = 1; } else if (s >= 1) p.copy(d).y -= .1; b.o.rotation.x += dt * 9; return; }
    if (ph >= .8 || ph < .22) { but.copy(d); but.y -= .13; dernierContact.copy(but); b.sol = false; } else { const u = (ph - .22) / .58, uf = .46; if (u < uf) { const s = u / uf; but.copy(dernierContact); but.y = dernierContact.y + (RAYON - dernierContact.y) * s * (.65 + .35 * s); } else { if (!b.sol) { b.sol = true; if (etat !== 'menu' || son.enMarche) son.jouer('rebond', .22); } const s = (u - uf) / (1 - uf); but.lerpVectors(dernierContact, d, s); but.y = RAYON + (d.y - .13 - RAYON) * (1 - (1 - s) ** 1.7); } b.o.rotation.x += dt * 5; }
  } else { but.addVectors(d, g).multiplyScalar(.5); if (jet_ === 'dunk' && dunk.t > 1.1) but.lerp(d, lisse((dunk.t - 1.1) / .15)); const av = V(-Math.sin(capV_), 0, -Math.cos(capV_)); but.addScaledVector(av, jet_ === 'dunk' ? .1 : .05); but.y += jet_ === 'dunk' ? .08 : .04; b.o.rotation.set(0, capV_ + Math.PI, 0); }
  p.lerp(but, lisseB > .16 ? 1 : Math.min(1, dt * 26));
}

// --- résultat d'un tir
const saute = q => { const c = document.querySelector('.cote.' + q); c.classList.remove('marque'); void c.offsetWidth; c.classList.add('marque'); };
function marquer(base, premier, parfait, x, y, bonus = 0) {
  const m = multi(); reussis++; if (premier) { serie++; justes++; meilleure = Math.max(meilleure, serie); }
  let g = premier ? (base + (parfait ? 50 : 0) + bonus) * m : base / 2; if (dernierB === 1) g = Math.max(g, adv - points + 50); points += g; pop('+' + g, x, y, parfait ? '#3dff8a' : '#ffd23f', 'grand'); saute('moi');
  if (premier) {
    if (mode > 5) { if (serie === 3) { son.jouer('feu', .8); pop(mode === 6 ? 'En feu ! Vise le vert pour smasher' : 'En feu !', L / 2, H * .3, '#ff9a4c', 'phrase'); } if (serie === 5) succes('serie5'); if (serie === 10) succes('serie10'); }
    else if (serie === 5) { son.jouer('feu', .8); pop(mode < 3 ? 'En feu ! Vise le vert pour smasher' : 'En feu !', L / 2, H * .3, '#ff9a4c', 'phrase'); succes('serie5'); } if (mode < 6 && serie === 10) succes('serie10'); if (mode < 6 && serie === 3) pop('Points doublés', L / 2, H * .3, '#35d9e6'); if (mode < 6 && serie === 6) pop('Points triplés', L / 2, H * .3, '#ff9a4c');
    if ((serie % 3 === 0 || bonus) && (mode < 6 || !E[mode].lui)) { S.acclamer(); for (const k of ['nadia', ...equipe()]) if (match < 0 || k !== MATCHS[match].qui) reagir(k, Math.random() < .5 ? 'danse' : 'danse2'); if (match >= 0) { if (mode !== 3) reagir(MATCHS[match].qui, 'colere'); figure('surpris'); } }
  }
  if (mode > 2) { P.st.paniers++; if (P.st.paniers >= 100) succes('cent'); } garder(); tableau();
}
function riposte() { if (match < 0) return; const g = mode === 3 ? 100 : 50; adv += g; pop('+' + g, ...ecran(A.copy(pnjAdv().o.position).setY(1.9)).slice(0, 2), '#ff8fb6'); saute('lui'); figure('joie'); }
function punir(x, special) { serie = 0; erreurs.push({ n: x }); if (special) { P.rev = [{ t: x.cle, m: mode, txt: x.txt }, ...P.rev.filter(r => r.t !== x.cle)].slice(0, 14); } else retenir(x); riposte(); garder(); son.jouer('refus', .5); jet = 'attend'; J.jouer('colere', { fondu: .35, debut: .8, vitesse: 1.1 }); tableau(); }
const guide = () => match === 4 || (match < 0 && mode === 7) ? 'noor' : 'nadia';
function entre(b) {
  if (mode === 1 && b.ok) { b.panier.use = 1; main1[main1.indexOf(n)] = null; if (n.revanche) setTimeout(() => pop('Revanche réussie !', L / 2, H * .3, '#ffd23f', 'phrase'), 300); $('main').querySelector('.pris')?.remove(); }
  const p = b.panier; if (!b.ok) return refuser(b); b.phase = 'chute'; b.v.set(0, b.dunk ? -4.2 : -2.6, 0); b.filets = 0; if (mode === 1) b.suit = p; if (!b.parfait) son.jouer('arceau', .3, .9 + Math.random() * .25); if (mode !== 0) { p.touche(); son.jouer('filet', .8); son.note(2); }
  const [x, y] = ecran(p.o.position.clone().setZ(.6)), m = multi(); P.st.paniers++; succes('premier'); if (P.st.paniers >= 100) succes('cent');
  if (mode === 6) { E[6].reussi(b); P.rev = P.rev.filter(r => r.t !== b.n.t); if (b.n.e && b.n.ens < 2 && ++P.st.masques >= 5) succes('masque'); if (b.n.t === 'π') succes('pi'); }
  else if (b.mieux) { points += 30; pop('+30', x, y, '#fff'); setTimeout(() => pop(mots(`Oui, {${b.n.t}} ∈ ${UNI[p.i]}. Mais il y a plus petit !`), L / 2, H * .6, '#ffd23f', 'phrase'), 160); erreurs.push({ n: b.n, plusPetit: true }); retenir(b.n); }
  else {
    if (b.essai === 1) P.rev = P.rev.filter(r => r.t !== b.n.t || r.m !== mode2()); marquer(mode === 1 ? PRIX[p.i] + (n.revanche ? 50 : 0) : 100, b.essai === 1, b.parfait, x, y, b.dunk ? 100 : 0);
    if (b.essai === 1) {
      if (mode !== 2 && b.n.e && b.n.ens < 2 && ++P.st.masques >= 5) succes('masque'); if (b.n.t === 'π') succes('pi'); if (mode === 2 && b.n.paniers.some(i => i.a === b.n.v || i.b === b.n.v) && ++P.st.bornes >= 5) succes('borne'); }
  }
  garder(); tableau(); if (!b.dunk) suivantDans = mode === 6 ? 1.1 : mode === 0 ? .7 : .55;
}
const mode2 = () => mode === 2 ? 2 : 0, retenir = x => { P.rev = [{ t: x.t, m: mode2(), txt: x.txt ? x.txt : x.paniers ? revoir(x) : undefined }, ...P.rev.filter(r => r.t !== x.t || r.m !== mode2())].slice(0, 14); };
let tFig; function figure(h) { const q = rival(), i = $('tLui'); i.src = `portraits/${q}_${h}.webp`; clearTimeout(tFig); tFig = setTimeout(() => i.src = `portraits/${q}_neutre.webp`, 1800); }
async function refuser(b) {
  const p = b.panier, ici = garde; b.phase = 'libre'; b.rate = p; serie = 0; secousse = calme() ? 0 : .3; tableau(); son.jouer('refus', .55); erreurs.push({ n: b.n, p }); retenir(b.n); garder(); jet = 'attend'; J.jouer('colere', { fondu: .35, debut: .8, vitesse: 1.1 }); if (match >= 0) reagir(MATCHS[match].qui, 'salut'); if (mode < 6) riposte(); lent = calme() ? 1 : .4; $('voile').classList.add('ralenti'); const suiteV = mode === 6 ? E[6].rate(b) : () => mode === 2 ? video.intervalle(b.n.t, b.n.v, p.iv) : video.ensemble(b.n, p.i, false); if (mode === 1) { revanches.push({ n: melange(NOMBRES.filter(x => x.ens === b.n.ens && x.t !== b.n.t))[0], quand: tirs + 2 }); main1[main1.indexOf(b.n)] = null; }
  if (mode === 2) { const iv = p.iv, borne = b.n.v === iv.a ? 0 : b.n.v === iv.b ? 1 : -1; if (borne >= 0) { son.jouer('arceau', .8); b.v.set(borne ? 1.5 : -1.5, 2.4, .9); p.bornes[borne].choc = 1; } else b.v.set(0, -3, .5); }
  else { son.jouer('arceau', .6, .8); p.refus.material.opacity = .85; p.vise = 0; b.v.set((Math.random() < .5 ? -1 : 1) * (1.2 + Math.random()), 3.2, 1.8); b.panier = null; }
  const e2 = b.essai; attente = { t: calme() ? .7 : .55, f: async () => { lent = 1; $('voile').classList.remove('ralenti'); await suiteV(); if (ici !== garde) return; if (mode > 5) return suivantDans = .15; if (e2 === 1 && mode !== 1 && !dernierB && (temps > 0 || sansChrono())) { essai = 2; recevoir(); } else suivantDans = .05; } };
}
async function apresTir() {
  const ici = garde; if (mode > 5 && E[mode].encore()) return; if (dernierB) return finMatch();
  if (sansChrono() ? tirs >= total() && tuto !== 1 : temps <= 0) {
    const retard = adv + plan.reduce((a, p) => a + p.v, 0) - points; if (match < 0 || mode > 3 || retard < 0 || retard > 400 || dernierB) return finMatch();
    dernierB = 1; while (plan.length) adv += plan.shift().v; tableau(); son.jouer('buzzer', .35); pop('Dernier ballon !', L / 2, H * .3, '#ff9a4c', 'grand'); S.acclamer(); await dire('Il reste un seul ballon, et il peut te faire gagner. Le chrono est arrêté : prends ton temps.', 'Je le prends', 'surpris', 'nadia'); if (ici !== garde) return; return suivant();
  }
  if (tuto === 1) { tuto = 2; P.tuto[mode] = 1; garder(); if (mode === 0) { await dire('Bien joué ! Tu as vu ? Il traverse aussi tous les paniers du dessous : tout ce qui est dans un ensemble est dans les suivants.', 'Suite', 'joie'); if (ici !== garde) return; await dire('Garde appuyé, puis relâche quand l’aiguille passe dans le vert : tu gagnes 50 points de plus.', 'C’est parti'); } if (mode === 1) await dire('Voilà ! Et souviens-toi : les petits ensembles rapportent plus, mais moins de ballons peuvent y rentrer.', 'C’est parti', 'joie'); if (mode === 2) await dire('Bien lu ! Attention aux bornes : le sens du crochet change tout.', 'C’est parti', 'joie'); if (ici !== garde) return; if (mode > 2) for (const t of TUTO[mode][1]) { await dire(t, 'C’est parti', 'joie', guide()); if (ici !== garde) return; } chrono = true; tirs = 0; son.jouer('buzzer', .2); }
  suivant();
}
function majAdverse() { const a = avance(); while (plan.length && chrono && a >= plan[0].t) { adv += plan.shift().v; tableau(); const c = document.querySelector('.cote.lui'); c.classList.remove('marque'); void c.offsetWidth; c.classList.add('marque'); if (adv > points) figure('joie'); son.jouer('filet', .25, .8); } }

// --- fin de match
async function finMatch() {
  const rv = rival();
  if (etat !== 'jeu') return; etat = 'fin'; chrono = false; outilsHtml(); if (tenir) { jeter(tenir); tenir = null; } while (plan.length && match >= 0) adv += plan.shift().v; tableau(); $('serieB').hidden = true; son.jouer('buzzer', .5); const i = match, g0 = garde, total = justes + new Set(erreurs.map(e => e.n)).size, prec = total ? justes / total : 0, duo = i >= 0 || mode > 5, gagne = !duo || points > adv; $('voile').classList.remove('feu'); jet = 'attend'; J.jouer(gagne ? 'danse' : 'colere', { fondu: .4 }); cap = gagne ? Math.PI : 0;
  const err = erreurs.map(e => e.n); garder(); await pause_(window.sansRendu ? 0 : 1300); if (g0 !== garde) return; if (i === 6 && finale) return epreuveFinie(gagne);
  if (i >= 0) return conclure(i, gagne, points, adv, prec, i === 0 || i === 4 ? meilleure >= 5 : false, err);
  const d = DEFIS.basket.find(x => x.m === libreMode); if (d && !(libreMode > 5 && !gagne)) return finDefi('basket', d, points, err, () => lancer(-1, libreMode)); finLibre('basket', gagne, points, adv, err, () => lancer(-1, libreMode));
}
const listeErr = err => { const vus = new Set(), l = err.filter(n => !vus.has(n.t) && vus.add(n.t)).slice(0, 5).map(n => `<li>${revoir(n)}</li>`).join(''); return l ? `<h3>À revoir</h3><ul>${l}</ul>` : ''; }, tabScore = (a, b, q) => `<div class="score"><div><small>Toi</small><b>${a}</b></div><b>–</b><div><small>${NOMP[q]}</small><b>${b}</b></div></div>`;
// fin d'un match de l'histoire, quel que soit le sport : retour à la Cage, étoiles et dialogue
async function conclure(i, gagne, moi, lui, prec, trois, err) {
  const m = MATCHS[i]; let crit = ''; if (gagne) { const cr = [['Match gagné', true], ['Huit réponses sur dix justes', prec >= .8], [m.trois, trois]], e = cr.filter(c => c[1]).length; P.etoiles[i] = Math.max(P.etoiles[i], e); crit = `<div class="grandes etoiles">${'★'.repeat(e)}<i>${'★'.repeat(3 - e)}</i></div><ul class="criteres">${cr.map(c => `<li>${c[1] ? '★' : '☆'} ${c[0]}</li>`).join('')}</ul>`; succes(m.succes); if (P.perdu[i]) succes('revanche'); if (!err.length) succes('propre'); if (P.etoiles.every(x => x === 3)) succes('etoiles'); } else P.perdu[i]++;
  const premiere = gagne && P.etape === i; coupe(); await pause_(calme() ? 0 : 200); vider(); match = i; finale = null; const g = garde; etat = 'histoire'; mode = -1; $('tableau').hidden = $('serieB').hidden = true; cadreur = 'histoire'; S.soiree(m.soir); S.venir(i * 2 + 2); placer('histoire'); J.o.position.set(L / H < .8 ? .35 : -1.35, 0, 4); cap = capV = L / H < .8 ? 0 : -.45; jet = 'attend'; J.jouer('attente', { fondu: .2 }); cadrer(true); garder();
  if (premiere || !gagne) { if (!await scene(gagne ? H_.GAGNE[i] : H_.PERDU[i])) return; if (premiere) { P.etape = i + 1; garder(); } } if (premiere && i === 6) return grandeFin(); if (g !== garde) return;
  panneau(gagne ? 'Victoire !' : 'Raté de peu', tabScore(moi, lui, m.qui) + crit + listeErr(err), gagne ? (i < 6 ? [[`Match suivant : ${MATCHS[i + 1].titre}`, () => histoire(i + 1)], ['Menu', menu]] : [['Menu', menu], ['Rejouer la finale', () => jouer(6)]]) : [['Demander la revanche', () => jouer(i)], ['Menu', menu]]);
}
const GRADES = [[1, 'Débutant'], [3, 'Confirmé'], [5, 'Expert'], [8, 'Pro']], grade = n => GRADES.filter(x => n >= x[0]).pop()[1];
function finLibre(sp, gagne, a, b, err, encore) {
  const r = RG.resultat(sp, gagne, gagne && !err.length ? 20 : 0), m = r.ap.e - r.av.e; P.niv[sp] = 1 + r.ap.e; garder(); etat = 'fin';
  panneau(m > 0 ? 'Tu montes !' : gagne ? 'Victoire !' : m < 0 ? 'Tu descends' : 'Raté de peu', `${tabScore(a, b, rival())}<div style="display:flex;align-items:center;justify-content:center;gap:14px">${RG.badge(r.ap.e, 70)}<p class="monte"><b>${RG.nomRang(r.ap.e)}</b><br>${r.gain > 0 ? '+' : '−'}${Math.abs(r.gain)} points, ${r.ap.p} sur 100</p></div>${listeErr(err)}`, [[gagne ? 'Continuer' : 'Revanche', encore], ['Menu', RETOUR]]);
}
const MED = ['', 'bronze', 'argent', 'or'], pieces = (k, m) => `<span class="meds" aria-label="${m ? `Médaille : ${MED[m]}` : 'Pas encore de médaille'}">${[1, 2, 3].map(i => `<i class="${m >= i ? MED[i] : ''}"></i>`).join('')}</span>`, recD = d => d.m !== undefined ? P.rec['e' + d.m] : P.rec[d.k], accord = (u, x) => x < 2 && u.endsWith('s') ? u.slice(0, -1) : u;
function finDefi(sp, d, x, err, encore) {
  const c = d.m !== undefined ? 'e' + d.m : d.k, av = recD(d), neuf = av === undefined || (d.moins ? x < av : x > av); if (neuf) P.rec[c] = x; const m = medaille(d, x), vaut = { b3: 'mur', b4: 'craie', b5: 'panne' }[d.k]; if (m > 1 && vaut) succes(vaut); if (m === 3) succes('or1'); const tous = Object.values(DEFIS).flat(); if (tous.every(y => medaille(y, recD(y)) > 0)) succes('medailles'); garder(); etat = 'fin'; if (m) S.acclamer();
  panneau(m ? `Médaille ${m === 1 ? 'de bronze' : m === 2 ? 'd’argent' : 'd’or'} !` : neuf && x && !(d.moins && x > 90) ? 'Nouveau record !' : 'Encore un essai ?', `<div class="chiffres centre"><div>${pieces(d.k, m)}<b>${d.moins && x > 90 ? '–' : x}</b>${accord(d.u, x)}</div></div>${m < 3 ? `<p class="monte">Pour ${['le bronze', 'l’argent', 'l’or'][m]} : ${d.p[m]} ${d.u}${d.moins ? ' au plus' : ''}</p>` : ''}${!neuf ? `<p class="monte">Ton record : ${av} ${accord(d.u, av)}</p>` : ''}` + listeErr(err), [['Rejouer', encore], ['Autres défis', () => { menu(); ECRANS.sport(sp); }], ['Menu', menu]]);
}
const revoir = n => n.txt ? n.txt : n.paniers ? `<b>${nb(n.t)}</b> est dans ${n.paniers.find(i => dedans(n.v, i)).texte}` : `<b>${nb(n.t)}</b>${n.e ? ` = ${n.e}` : ''} : son plus petit ensemble est ${mots(UNI[n.ens])}, les ${NOMS[n.ens]}`;
async function histoire(i) { vider(); match = i; etat = 'histoire'; mode = -1; $('menu').hidden = $('panneau').hidden = $('tableau').hidden = true; $('voile').classList.remove('feu'); coupe(); S.soiree(MATCHS[i].soir); S.venir(i * 2 + (i === 6 ? 2 : 0)); const g = garde; await pause_(calme() ? 0 : 240); if (g !== garde) return; cadreur = 'histoire'; placer('histoire'); cadrer(true); J.o.position.set(L / H < .8 ? .35 : -1.35, 0, 4); cap = capV = L / H < .8 ? 0 : -.45; jet = 'attend'; J.jouer('attente', { fondu: .2 }); if (await scene(H_.AVANT[i])) { coupe(); await pause_(calme() ? 0 : 240); if (g === garde) jouer(i); } }
const jouer = i => { finale = null; i === 6 || MATCHS[i].sport === 'basket' ? lancer(i) : sport({ match: i, sport: MATCHS[i].sport, qui: MATCHS[i].qui, niveau: MATCHS[i].niveau, foule: 2 + i * 2 }); };
const cran = n => Math.max(1, Math.min(4, n + ({ tranquille: -1, costaud: 1 }[P.regl.niveau] || 0)));
// une partie d'un autre sport : présentation pendant le chargement, puis le match ou le défi
async function sport(o) {
  vider(); const g = garde, X = SPORTS[o.sport]; match = o.match ?? -1; mode = -1; etat = 'sport'; pause = false; sportQui = o.qui || X.qui; erreurs = []; $('menu').hidden = $('panneau').hidden = $('serieB').hidden = true; $('tableau').hidden = true; jet = 'attend';
  await Promise.all([versus(sportQui, o.titre || (o.defi ? o.defi.nom : match >= 0 ? MATCHS[match].titre : X.nom), o.sous || (o.defi ? 'Défi : bats ton record' : X.lieu)), prechauffer(o.sport)]); if (g !== garde) return;
  setTimeout(() => { $('vs').hidden = true; }, 60); P.vu[o.sport] = 1; if (['basket', 'tennis', 'foot', 'bowling', 'arc'].every(k => P.vu[k])) succes('touche'); garder(); const facile = match >= 0 && P.perdu[match] > 1 ? 1 : 0, r = await Sp.lancer({ ...o, qui: sportQui, niveau: cran(o.niveau - facile) }); if (!r || g !== garde) return;
  const prec = r.justes / Math.max(1, r.justes + r.erreurs.length); if (match === 6) return epreuveFinie(r.gagne); if (match >= 0) return conclure(match, r.gagne, r.moi, r.lui, prec, r.net, r.erreurs); if (o.defi) return finDefi(o.sport, o.defi, r.valeur, r.erreurs, () => sport(o)); finLibre(o.sport, r.gagne, r.moi, r.lui, r.erreurs, () => libreS(o.sport));
}
const libreS = sp => sp === 'basket' ? lancer(-1, 6) : sport({ sport: sp, niveau: 1 + Math.floor((P.niv[sp] - 1) / 2) }), defi = (sp, d) => d.m !== undefined ? lancer(-1, d.m) : sport({ sport: sp, defi: d, niveau: 2 });
// la finale : cinq disciplines, le premier à trois l'emporte
const ORDRE = ['basket', 'tennis', 'foot', 'bowling', 'arc'];
async function epreuveFinie(gagne) {
  const f = finale; if (!f) return; gagne ? f.moi++ : f.lui++; f.k++; etat = 'fin'; if (f.moi > 2 || f.lui > 2) { const ok = f.moi > 2; return conclure(6, ok, f.moi, f.lui, ok ? 1 : 0, ok && f.lui === 0, []); }
  const s = ORDRE[f.k]; panneau(gagne ? 'Discipline gagnée !' : 'Sacha prend celle-ci', `${tabScore(f.moi, f.lui, 'sacha')}<div class="disc">${ORDRE.map((x, i) => `<span class="${i < f.k ? 'fait' : i === f.k ? 'ici' : ''}">${SPORTS[x].nom}</span>`).join('')}</div><p class="monte">Le premier à trois disciplines gagne le tournoi.</p>`, [[`Suite : ${SPORTS[s].nom}`, () => { const garder_ = f; sport({ match: 6, sport: s, qui: 'sacha', niveau: 3, court: true, foule: 14, titre: SPORTS[s].nom, sous: `${f.moi} – ${f.lui}, le premier à trois` }); finale = garder_; }], ['Abandonner', menu]]);
}
function grandeFin() { etat = 'final'; coupe(); S.soiree('finale'); S.venir(14); S.acclamer(); cadreur = 'fin'; placer('fin'); J.o.position.set(L / H < .8 ? -.35 : -.5, 0, 3.4); cap = capV = Math.PI; J.jouer('danse', { fondu: 0 }); cadrer(true); const g = garde; setTimeout(() => { if (g === garde) panneau('La Cage est ouverte', `<p>${H_.FINS[P.mem.fin || 0]}</p><p><b>${P.etoiles.reduce((a, b) => a + b)} étoiles sur 21.</b> Tu peux rejouer chaque match depuis le tournoi pour gagner celles qui manquent.</p>`, [['Menu', menu]], true); }, 5200); }

// --- écrans
function panneau(t, corps, act, cote) { $('panneau').classList.remove('large'); $('pTitre').textContent = t; $('pCorps').innerHTML = corps; $('pActions').innerHTML = ''; for (const [x, f] of act) { const b = document.createElement('button'); b.textContent = x; b.onclick = () => { son.jouer('clic', .5); $('panneau').hidden = true; f(); }; $('pActions').append(b); } $('panneau').classList.toggle('cote-d', !!cote); $('panneau').hidden = false; $('panneau').scrollTop = 0; $('pActions').firstChild.focus({ preventScroll: true }); }
let parti = false;
function menu() {
  if (parti) return RETOUR();
  vider(); mode = -1; match = -1; etat = 'menu'; pause = false; lent = 1; $('voile').classList.remove('feu'); $('tableau').hidden = $('panneau').hidden = $('serieB').hidden = true; $('menu').hidden = false; placer('rien'); S.soiree(P.etape < 7 ? MATCHS[P.etape].soir === 'panne' ? 'nuit' : MATCHS[P.etape].soir : 'finale'); S.venir(P.etape * 2); cadreur = 'menu'; cap = Math.PI + (L / H < 1.15 ? 0 : .35); jet = 'menu'; J.jouer('dribble', { fondu: .2 }); tenir = ballon(''); lisseB = 0; cadrer();
  const e = P.etape; $('hTitre').textContent = e === 0 ? 'Commencer l’histoire' : e < 7 ? 'Continuer l’histoire' : 'Rejouer la finale'; $('nMed').textContent = `${Object.values(DEFIS).flat().reduce((a, d) => a + medaille(d, recD(d)), 0)} médailles sur ${Object.values(DEFIS).flat().length * 3}`; $('hSous').textContent = e < 7 ? `Match ${e + 1} sur 7 : ${MATCHS[e].titre}, contre ${NOMP[MATCHS[e].qui]}` : 'La Cage est à toi'; $('nSucces').textContent = `${Object.keys(P.succes).length}/${SUCCES.length}`;
}
const seg = (nom, opts, v) => `<div class="seg" data-r="${nom}">${opts.map(([k, t]) => `<button data-v="${k}" aria-pressed="${k === String(v)}" class="${k === String(v) ? 'oui' : ''}">${t}</button>`).join('')}</div>`;
const MEMO = () => `<dl class="memo">${UNI.map((u, i) => `<dt style="color:${['#b98500', '#c94f00', '#d61567', '#6a3fe0', '#007f8c'][i]}">${LETTRES[i]}</dt><dd><b>${NOMS[i]}</b> : ${['0, 1, 2, 3…', 'avec les négatifs : −2, −1, 0, 1…', 'la virgule s’arrête : 0,25', `toutes les fractions d’entiers : ${nb('1/3')}`, `tous les nombres, même ${nb('√2')} et π`][i]}</dd>`).join('')}</dl><h3>Les crochets</h3><p>Tourné <b>vers l’intérieur</b>, le crochet garde la borne. Tourné <b>vers l’extérieur</b>, il la laisse dehors. Exemple : 2 est dans [2\u00a0;\u00a05], mais pas dans ]2\u00a0;\u00a05].</p><h3>Le milieu</h3><p>Le <b>centre</b> de [1 ; 5] est 3, et son <b>rayon</b> est 2. On écrit aussi |x − 3| ≤ 2 : la distance entre x et 3 ne dépasse pas 2.</p><h3>Encadrer</h3><p>2,6 × 2,6 = 6,76 et 2,7 × 2,7 = 7,29, donc 2,6 &lt; ${nb('√7')} &lt; 2,7.</p>${P.etape >= 4 ? '<h3>Deux intervalles</h3><p><b>I ∩ J</b> (« I inter J ») : les nombres qui sont dans I <b>et</b> dans J. <b>I ∪ J</b> (« I union J ») : ceux qui sont dans I <b>ou</b> dans J, ou dans les deux.</p>' : ''}`;
const ECRANS = {
  tournoi() { panneau('Le tournoi', MATCHS.map((m, i) => { const ouvert = i <= P.etape, e = P.etoiles[i]; return `<div class="match ${ouvert ? '' : 'ferme'}"><img src="portraits/${m.qui}_neutre.webp" alt=""><div><b>${ouvert ? m.titre : '???'}</b>${ouvert ? `Contre ${NOMP[m.qui]}. ${m.sous}` : 'Gagne le match précédent pour l’ouvrir'}<div class="etoiles" aria-label="${e} étoiles sur 3">${'★'.repeat(e)}<i>${'★'.repeat(3 - e)}</i></div></div><button class="petit" data-j="${i}" ${ouvert ? '' : 'disabled'}>${ouvert ? (e ? 'Rejouer' : 'Jouer') : 'Fermé'}</button></div>`; }).join(''), [['Retour', menu]]); $('pCorps').querySelectorAll('[data-j]').forEach(b => b.onclick = () => { const i = +b.dataset.j; P.etape > i ? jouer(i) : histoire(i); }); },
  sports() { panneau('Les sports', `<div class="cartes">${ORDRE.map(k => { const X = SPORTS[k], n = P.niv[k], md = DEFIS[k].reduce((a, d) => a + medaille(d, recD(d)), 0); return `<button data-s="${k}"><img src="images/s_${k}.webp" alt=""><b>${X.nom}</b><span>${X.idee}</span><small>Niveau ${n} · ${grade(n)}</small><em>${md}/${DEFIS[k].length * 3}</em></button>`; }).join('')}</div>`, [['Retour', menu]]); $('panneau').classList.add('large'); $('pCorps').querySelectorAll('[data-s]').forEach(b => b.onclick = () => { son.jouer('clic', .5); ECRANS.sport(b.dataset.s); }); },
  sport(k) { const X = SPORTS[k], n = P.niv[k], ok = P.vu[k]; panneau(X.nom, `<div class="une"><img src="images/s_${k}.webp" alt=""><div><p>${X.lieu}</p><p><b>Niveau ${n}</b>, ${grade(n)}</p><button class="petit grand" id="jMatch">Match contre ${NOMP[X.qui]}</button></div></div><h3>Défis</h3>${ok ? '' : '<p>Joue un premier match pour ouvrir les défis.</p>'}${DEFIS[k].map((d, i) => { const r = recD(d); return `<div class="ligneR defiL"><div><b>${d.nom}</b><br>${d.sous}<br>${pieces(d.k, medaille(d, r))}<small>${r !== undefined && r < 90 || r > 98 ? `Record : ${r} ${accord(d.u, r)}` : `Bronze : ${d.p[0]} ${d.u}${d.moins ? ' au plus' : ''}`}</small></div><button class="petit" data-d="${i}" ${ok ? '' : 'disabled'}>${ok ? 'Jouer' : 'Fermé'}</button></div>`; }).join('')}`, [['Tous les sports', () => ECRANS.sports()], ['Menu', menu]]); $('jMatch').onclick = () => { son.jouer('clic', .5); libreS(k); }; $('pCorps').querySelectorAll('[data-d]').forEach(b => b.onclick = () => { son.jouer('clic', .5); defi(k, DEFIS[k][+b.dataset.d]); }); },
  succes() { panneau(`Succès : ${Object.keys(P.succes).length} sur ${SUCCES.length}`, `<div class="badges">${SUCCES.map(s => `<div class="badge ${P.succes[s[0]] ? 'ok' : ''}"><i>${s[1]}</i><div><b>${s[2]}</b>${s[3]}</div></div>`).join('')}</div>`, [['Retour', menu]]); },
  carnet() { const l = P.rev.map(r => r.txt ? { txt: r.txt } : r.m === 2 ? LIGNES.find(x => x.t === r.t) : NOMBRES.find(x => x.t === r.t)).filter(Boolean); panneau('Carnet', MEMO() + `<h3>Tes nombres à revoir</h3>${l.length ? `<ul>${l.map(n => `<li>${revoir(n)}</li>`).join('')}</ul><p>Un nombre quitte cette liste quand tu le réussis du premier coup.</p>` : '<p>Rien pour l’instant. Les nombres que tu rates viendront se ranger ici.</p>'}`, [['Retour', menu]]); },
  radio(retour = menu) { const dess = () => { $('pCorps').innerHTML = `<div class="poste"><button data-d="-1" aria-label="Morceau précédent"><svg viewBox="0 0 24 24"><path d="M6 5h3v14H6zM20 5v14L9 12z"/></svg></button><p aria-live="polite">${son.marche ? 'En ce moment' : 'Radio éteinte'}<b>${PISTES[son.piste][0]}</b>${son.piste + 1} sur ${PISTES.length}</p><button data-d="1" aria-label="Morceau suivant"><svg viewBox="0 0 24 24"><path d="M15 5h3v14h-3zM4 5v14l11-7z"/></svg></button><button class="stop">${son.marche ? 'Éteindre la radio' : 'Allumer la radio'}</button></div><div class="ligneR"><label for="vm">Volume de la musique</label><input id="vm" type="range" min="0" max="1" step=".05" value="${P.regl.vm}"></div>`; $('pCorps').querySelectorAll('[data-d]').forEach(b => b.onclick = () => { son.changer(+b.dataset.d); dess(); }); $('pCorps').querySelector('.stop').onclick = () => { son.arreter(); dess(); }; $('vm').oninput = e => { P.regl.vm = son.vm = +e.target.value; son.regler(); garder(); }; }; panneau('Radio de la Cage', '', [[retour === menu ? 'Retour' : 'Reprendre', retour]]); dess(); },
  reglages(retour = menu) {
    panneau('Réglages', `<div class="ligneR"><label for="vm">Musique</label><input id="vm" type="range" min="0" max="1" step=".05" value="${P.regl.vm}"><label for="vf">Bruitages</label><input id="vf" type="range" min="0" max="1" step=".05" value="${P.regl.vf}"></div><div class="ligneR"><span>Temps de jeu</span>${seg('chrono', [['normal', 'Normal'], ['long', 'Plus long'], ['sans', 'Sans chrono']], P.regl.chrono)}</div><div class="ligneR"><span>Adversaires</span>${seg('niveau', [['tranquille', 'Tranquilles'], ['normal', 'Normaux'], ['costaud', 'Costauds']], P.regl.niveau)}</div><div class="ligneR"><span>Image</span>${seg('q', [['auto', 'Auto'], ['0', 'Légère'], ['2', 'Belle']], P.regl.q)}</div><div class="ligneR"><span>Mouvements de caméra</span>${seg('calme', [['false', 'Oui'], ['true', 'Réduits']], P.regl.calme)}</div><div class="ligneR"><span>Plein écran</span><button class="petit" id="plein">Basculer</button></div>${retour === menu ? '<div class="ligneR"><span>Recommencer à zéro (histoire, étoiles, succès)</span><button class="petit" id="raz">Effacer</button></div>' : ''}`, [[retour === menu ? 'Retour' : 'Reprendre', retour]]);
    $('vm').oninput = e => { P.regl.vm = son.vm = +e.target.value; son.regler(); garder(); }; $('vf').oninput = e => { P.regl.vf = son.vf = +e.target.value; son.regler(); garder(); }; $('vf').onchange = () => son.jouer('rebond');
    $('pCorps').querySelectorAll('.seg button').forEach(b => b.onclick = () => { const k = b.parentNode.dataset.r, v = b.dataset.v; P.regl[k] = k === 'calme' ? v === 'true' : v; b.parentNode.querySelectorAll('button').forEach(x => { x.classList.toggle('oui', x === b); x.setAttribute('aria-pressed', x === b); }); garder(); if (k === 'q') { S.baisser(v === 'auto' ? 2 : +v); fige = v !== 'auto'; S.taille(L, H); } });
    $('plein').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); if ($('raz')) $('raz').onclick = e => { if (e.target.dataset.sur) { const r = P.regl; P = structuredClone(vide); P.regl = r; garder(); vestir().then(menu); } else { e.target.dataset.sur = 1; e.target.textContent = 'Sûr ? Tout effacer'; } };
  },
  vestiaire() {
    $('menu').hidden = true; const ouvert = x => !x[4] || P.succes[x[4]], dess = () => {
      $('pCorps').innerHTML = `<h3>Joueur</h3><div class="nuancier tetes">${['sam', 'zoe', 'kim', 'ema'].map((k, i) => `<button data-t="${k}" aria-label="Personnage ${i + 1}" class="${P.look.tete === k ? 'oui' : ''}"><img src="portraits/${k}.webp" alt=""></button>`).join('')}</div><h3>Numéro</h3><div class="numero"><button data-n="-1" aria-label="Moins">−</button><b>${P.look.num}</b><button data-n="1" aria-label="Plus">+</button></div><h3>Maillot</h3><div class="nuancier">${MAILLOTS.map(m => `<button data-k="${m[0]}" aria-label="${m[1]}${ouvert(m) ? '' : ', fermé'}" class="${P.look.maillot === m[0] ? 'oui' : ''} ${ouvert(m) ? '' : 'ferme'}" style="--a:${m[2]};--b:${m[3]}"></button>`).join('')}</div><h3>Ballon</h3><div class="nuancier">${BALLONS.map(m => { const x = [m[0], m[1], m[2], m[3], m[4]]; return `<button data-b="${m[0]}" aria-label="${m[1]}${ouvert(x) ? '' : ', fermé'}" class="${P.look.ballon === m[0] ? 'oui' : ''} ${ouvert(x) ? '' : 'ferme'}" style="--a:${m[2]};--b:${m[3]};border-radius:50%"></button>`; }).join('')}</div><p id="aide">Les tenues pâles se débloquent avec les succès.</p>`;
      const manque = m => { $('aide').textContent = `${m[1]} : à débloquer avec le succès « ${SUCCES.find(s => s[0] === m[4])[2]} ».`; }, change = async () => { garder(); await vestir(); jeter(tenir); tenir = ballon(''); lisseB = 0; J.jouer('dribble', { fondu: .1 }); dess(); };
      $('pCorps').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { P.look.tete = b.dataset.t; change(); }); $('pCorps').querySelectorAll('[data-n]').forEach(b => b.onclick = () => { P.look.num = (P.look.num + +b.dataset.n + 100) % 100; change(); }); $('pCorps').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const m = MAILLOTS.find(x => x[0] === b.dataset.k); if (!ouvert(m)) return manque(m); P.look.maillot = m[0]; change(); }); $('pCorps').querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const m = BALLONS.find(x => x[0] === b.dataset.b); if (!ouvert(m)) return manque(m); P.look.ballon = m[0]; change(); });
    }; panneau('Vestiaire', '', [['Terminé', menu]], true); dess();
  }
};
$('bHist').onclick = () => { son.jouer('clic', .5); histoire(Math.min(6, P.etape)); }; document.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { son.jouer('clic', .5); ECRANS[b.dataset.e](); });
const reprendre = () => { pause = false; };
function mettrePause(quoi) { if ((etat !== 'jeu' && etat !== 'sport') || !$('vs').hidden || pause || parle()) return; pause = true; tenu = false; vise = null; if (etat === 'jeu') desarmer(); if (quoi === 'radio') return ECRANS.radio(reprendre); panneau('Pause', MEMO(), [['Reprendre', reprendre], ['Réglages', () => ECRANS.reglages(reprendre)], ['Quitter le match', menu]]); }
$('bPause').onclick = () => mettrePause(); $('bRadio').onclick = () => mettrePause('radio');
son.vm = P.regl.vm; son.vf = P.regl.vf; son.piste = P.regl.piste % PISTES.length; son.marche = P.regl.marche; son.onchange = () => { P.regl.piste = son.piste; P.regl.marche = son.marche; if (son.marche) { P.st.pistes[son.piste] = 1; if (Object.keys(P.st.pistes).length >= PISTES.length) succes('dj'); } garder(); };
addEventListener('pointerdown', () => son.lancer(), true); addEventListener('keydown', () => son.lancer(), true); document.addEventListener('visibilitychange', () => { son.veille(document.hidden); if (document.hidden) mettrePause(); });

// --- viser
const libre = () => etat === 'jeu' && (mode < 3 || (mode === 6 && E[6].monTour)) && !pause && tenir && !attente && (jet === 'dribble' || jet === 'arme' || jet === 'recoit') && !parle();
function plusProche(x, y) { let m = Math.max(85, Math.min(L, H) * .14), r = null; for (const p of paniers) for (const q of p.ecran()) { const [a, b] = ecran(q), d = Math.hypot(a - x, b - y); if (d < m) { m = d; r = p; } } return r; }
const surRadio = (x, y) => { const [a, b] = ecran(A.copy(S.enceinte.position).setY(.35)); return S.enceinte.visible && Math.hypot(a - x, b - y) < 62; }, C = $('jeu');
C.addEventListener('pointerdown', e => { doigt = [e.clientX, e.clientY]; if (etat === 'sport') { try { C.setPointerCapture(e.pointerId); } catch (x) {} return Sp.appui(...doigt); } if (etat === 'jeu' && mode > 2 && mode !== 6 && !pause && !surRadio(...doigt)) { if (mode === 3) E[3].contrer(); else if (E[mode].appui(...doigt)) try { C.setPointerCapture(e.pointerId); } catch (x) {} return; } const p = libre() && plusProche(...doigt); if (!p) { if (surRadio(...doigt)) { if (etat === 'menu' && $('panneau').hidden) ECRANS.radio(); else mettrePause('radio'); } return; } tenu = true; tTenu = 0; vise = p; clavier = -1; if (jet === 'recoit') { tenir.passe = 1; jet = 'dribble'; } armer(); try { C.setPointerCapture(e.pointerId); } catch (x) {} });
C.addEventListener('pointermove', e => { doigt = [e.clientX, e.clientY]; if (etat === 'sport') return Sp.glisse(...doigt, e.pointerType === 'mouse'); if (mode > 3 && mode < 6 && etat === 'jeu') return E[mode].glisse(e.clientX); if (e.pointerType === 'mouse' && !tenu) { vise = libre() ? plusProche(...doigt) : null; C.style.cursor = vise || surRadio(...doigt) ? 'pointer' : ''; } });
const lacher = () => { if (etat === 'sport') return Sp.lache(...doigt); if (mode > 3 && etat === 'jeu' && E[mode].lache) E[mode].lache(); if (!tenu) return; if (mode === 5) return tirerPanne(); if (mode === 7) { tenu = false; if (E[7].peut()) E[7].tirer(); else desarmer(); return; } tenu = false; if (libre() && vise) tirer(vise); else { desarmer(); vise = null; } };
C.addEventListener('pointerup', lacher); C.addEventListener('pointercancel', () => { if (etat === 'sport') return Sp.lache(...doigt); tenu = false; vise = null; desarmer(); }); C.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (e.key === 'Escape' || e.key === 'p') return mettrePause(); if (parle() && (e.key === ' ' || e.key === 'Enter') && sauter && !$('rep').contains(document.activeElement)) { e.preventDefault(); return sauter(); } if (etat === 'sport') { if (e.target.closest?.('button') && (e.code === 'Space' || e.code === 'Enter')) e.target.blur(); return Sp.touche(e); } if (etat === 'jeu' && (mode === 1 || mode > 5) && !pause && !parle()) { const q = 'azertyqwe'.indexOf(e.key.toLowerCase()), i = { a: 0, q: 0, z: 1, w: 1, e: 2 }[e.key.toLowerCase()]; if (q >= 0 && i !== undefined) { $('ballons').children[i]?.click(); return; } if (mode === 7) { const c = /^(Digit|Numpad)([1-4])$/.exec(e.code); if (c) E[7].annonce(c[2] - 1); if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) appuiLigne(); } return; } }
  if (etat === 'jeu' && mode > 2 && mode !== 6 && !pause && !parle()) { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (mode === 3 && e.code === 'Space') { e.preventDefault(); if (!e.repeat) E[3].contrer(); } if (mode === 5) { if (s) { e.preventDefault(); E[5].regle(E.etat().d.v + s / 2); } if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) appuiPanne(); } } return; } if (!libre()) return; const k = paniers.length;
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { clavier = clavier < 0 ? 0 : (clavier + (e.key === 'ArrowUp' ? k - 1 : 1)) % k; e.preventDefault(); } const c = /^(Digit|Numpad)([1-5])$/.exec(e.code); if (c && +c[2] <= k) clavier = c[2] - 1; if (clavier >= 0) vise = paniers[clavier];
  if (e.code === 'Space' && !e.repeat && vise) { tenu = true; tTenu = 0; if (jet === 'recoit') { tenir.passe = 1; jet = 'dribble'; } armer(); e.preventDefault(); }
}); addEventListener('keyup', e => { if (etat === 'sport') return Sp.relache(e); if (e.code === 'Space') lacher(); });

// --- commandes des nouvelles épreuves
$('bContre').onpointerdown = e => { e.preventDefault(); E[3].contrer(); }; $('bContre').onclick = () => E[3].contrer();
for (const [id, q, s] of [['aM', 'a', -1], ['aP', 'a', 1], ['bM', 'b', -1], ['bP', 'b', 1]]) $(id).onclick = () => E[4].pas(q, s); $('cA').onclick = () => E[4].tourner('a'); $('cB').onclick = () => E[4].tourner('b'); $('bRafale').onclick = () => E[4].rafale();
const appuiPanne = () => { if (!E[5].peut() || !tenir || tenu) return; tenu = true; tTenu = 0; if (jet === 'recoit') { tenir.passe = 1; jet = 'dribble'; } armer(); }, tirerPanne = () => { tenu = false; if (E[5].peut()) E[5].tire(); else desarmer(); };
$('vM').onclick = () => E[5].peut() && E[5].regle(E.etat().d.v - .5); $('vP').onclick = () => E[5].peut() && E[5].regle(E.etat().d.v + .5); $('bTir').onpointerdown = e => { e.preventDefault(); try { $('bTir').setPointerCapture(e.pointerId); } catch (x) {} appuiPanne(); }; $('bTir').onpointerup = () => lacher(); $('bTir').onpointercancel = () => { tenu = false; desarmer(); }; $('bTir').oncontextmenu = e => e.preventDefault(); $('bTir').onkeydown = e => { if (e.key === 'Enter' && !e.repeat) { appuiPanne(); tirerPanne(); } };

const appuiLigne = () => { if (!E[7].peut() || !tenir || tenu || $('bAnnonce').disabled) return; tenu = true; tTenu = 0; if (jet === 'recoit') { tenir.passe = 1; jet = 'dribble'; } armer(); }, bA = $('bAnnonce');
bA.onpointerdown = e => { e.preventDefault(); try { bA.setPointerCapture(e.pointerId); } catch (x) {} appuiLigne(); }; bA.onpointerup = () => lacher(); bA.onpointercancel = () => { tenu = false; desarmer(); }; bA.oncontextmenu = e => e.preventDefault(); bA.onkeydown = e => { if (e.key === 'Enter' && !e.repeat) { appuiLigne(); lacher(); } };

// --- boucle
const G = 9.8, cercleArc = (a, b, r = 44) => { const p = x => [Math.sin(x * 6.2832) * r, -Math.cos(x * 6.2832) * r]; const [x, y] = p(a), [u, v] = p(b); return `M${x} ${y}A${r} ${r} 0 0 1 ${u} ${v}`; }; $('vert').setAttribute('d', cercleArc(.62, .82));
function majBallons(dt) {
  for (const b of volants) { b.age += dt; const p = b.o.position;
    if (b.phase === 'vol') { b.s += dt / (b.tv || TV); if (b.s >= 1) { p.copy(b.b); b.fin ? b.fin(b) : entre(b); } else arc(b.a, b.b, b.s, b.h, p); if (feu() && porteur() === J || b.parfait) flamme(p, feu() ? '#ff7a1f' : '#3dff8a'); else if (Math.random() < .6) flamme(p, '#fff', .5); }
    else { const av = p.y; b.v.y -= G * dt * (b.phase === 'chute' ? .55 : 1); if (b.phase === 'chute') b.v.y = Math.max(b.v.y, -4.6); if (b.suit) { p.x = b.suit.o.position.x; if (p.y < b.suit.o.position.y - .5) b.suit = null; } p.addScaledVector(b.v, dt); if (b.croise) for (const c of b.croise) if (!c.f && av >= c.y && p.y < c.y) { c.f = 1; c.fn(); }
      if (b.phase === 'chute' && enTour()) for (const q of paniers) { const y = q.o.position.y; if (av >= y && p.y < y || (q === b.panier && !b.filets && p.y < y)) { if (b.vus?.has(q)) continue; (b.vus ??= new Set()).add(q); q.touche(); son.jouer('filet', .75, 1 + b.filets * .09); son.note(b.filets); const [x, yy] = ecran(V(-S.TOUR.r[q.i] - .2, y, .2)); pop(LETTRES[q.i], x, yy, COULEURS[q.i], 'bb'); b.filets++; } }
      const yl = S.LIGNE; if (mode === 2 && !b.vu && av > yl + .04 && p.y <= yl + .04 && b.v.y < 0 && Math.abs(p.z) < .35) { b.vu = 1; const [x, y] = ecran(V(p.x, yl, 0)); pop(nb(b.n.t), x, y - 30, '#fff'); }
      if (p.y < RAYON && b.v.y < 0) { p.y = RAYON; if (b.v.y < -1) son.jouer('rebond', Math.min(.8, -b.v.y * .13)); b.v.y *= -.6; if (b.phase === 'chute') { b.phase = 'libre'; b.v.x = (Math.random() < .5 ? -1 : 1) * (1 + Math.random()); b.v.z = .5; } b.v.x *= .85; b.v.z *= .85; } }
    b.o.rotation.x += b.rot.x * dt * (b.phase === 'libre' ? .5 : 1); b.o.rotation.z += b.rot.y * dt; }
  volants = volants.filter(b => { const vieux = b.age > 3.4; if (vieux) jeter(b); else if (b.age > 3) b.o.scale.setScalar((3.4 - b.age) / .4); return !vieux; });
}
let dernier = 0, mes = [], fige = false, trame = 0; const suiviV = V(0, 0, 0), suivi = V(0, 0, 0);
function image(ms) {
  if (window.pasAPas) ms = dernier + (window.pasAPas-- > 1 ? 1000 / 30 : 0); else requestAnimationFrame(image); const brut = ms - dernier; dernier = ms; let vrai = Math.min(.05, brut / 1000 || 0); horloge += vrai; trame++; const dt = vrai * lent;
  if (!fige && brut < 400 && !document.hidden) { mes.push(brut); if (mes.length === 60) { const m = [...mes].sort((a, b) => a - b)[30]; mes = []; if (m > 26 && S.qualite) { S.baisser(S.qualite - 1); S.taille(L, H); if (etat === 'jeu') placer('match'); } } }
  const bat = calme() ? 0 : son.battement(), actif = etat === 'jeu' && !pause, parlant = parle(); S.enceinte.scale.set(2.1 * (1 + bat * .05), 2.1 * (1 + bat * .08), 2.1);
  if (actif) {
    if (!parlant) tMob += dt; if (chrono && !parlant && !attente && !sansChrono()) { const av = temps; temps = Math.max(0, temps - dt); if (Math.ceil(av) !== Math.ceil(temps)) { tableau(); if (temps < 5 && temps > 0) son.jouer('clic', .6); } } if (!parlant && match >= 0) majAdverse();
    if (mode === 1) for (const p of paniers) p.o.position.x = posMobile(p, tMob); if (mode > 2) E[mode].maj?.(dt); if (attente && !$('video').hidden) attente.t += dt; if (attente && (attente.t -= dt) <= 0) { const f = attente.f; attente = null; f(); }
    if (suivantDans > 0 && !parlant && (suivantDans -= dt) <= 0) { suivantDans = 0; apresTir(); } if (chrono && !sansChrono() && temps <= 0 && !dernierB && !tenu && !occupe() && ((tenir && mode < 3 && (jet === 'dribble' || jet === 'recoit')) || (mode === 1 && !tenir)) && !parlant && !attente) { if (tenir) jeter(tenir); n = null; tenir = null; jet = 'attend'; suivantDans = .05; }
    if (tenu) { tTenu += dt; if (clavier < 0) vise = plusProche(...doigt) || vise; if (!tenir) tenu = false; }
  }
  if (etat === 'sport' || Sp.actif) Sp.maj(vrai, vrai, pause); else {
  if (!pause) { majJoueur(dt); if (tenir) tenirBallon(dt); if (etat === 'jeu' || etat === 'fin') majBallons(dt); }
  // les autres : chacun regarde le ballon ou le joueur
  const vu = tenir ? tenir.o.position : volants.length ? volants[volants.length - 1].o.position : null; let k = 0; for (const q in pnj) { const p = pnj[q]; if (!p.o.visible || pause) continue; k++; if (!S.qualite && (trame + k) % 2) continue; const d = S.qualite ? dt : dt * 2; p.regard = p === porteur() ? null : etat === 'histoire' ? C3.copy(J.o.position).setY(1.5).clone() : etat === 'jeu' ? vu : null; if (p.retour > 0 && (p.retour -= d) <= 0 && etat !== 'final') p.jouer({ nadia: 'fier', malik: 'attente', lya: 'timide', noor: 'fier', sacha: 'attente' }[q], { fondu: .4, debut: Math.random() * 3 }); p.maj(d); }
  // caméra
  suivi.set(0, 0, 0); let zoom = 0; if (!calme()) { const b = volants.find(b => b.phase === 'vol'); if (b) { suivi.set(b.o.position.x * .16, 0, 0); zoom = .5; } if (dunk) { suivi.set(dunk.but.x * .4, dunk.t > .9 ? .3 : 0, 0); zoom = 1.6; } if (tenu && jet === 'arme') zoom = Math.min(.45, tTenu * .5); } suiviV.lerp(suivi, 1 - Math.exp(-vrai * 5)); carton += (zoom - carton) * (1 - Math.exp(-vrai * 4));
  cibleV.lerp(cible, 1 - Math.exp(-vrai * 4)); oeilV.lerp(oeil, 1 - Math.exp(-vrai * 4)); secousse = Math.max(0, secousse - vrai); S.camera.position.copy(oeilV).addScaledVector(suiviV, .5); S.camera.position.z -= carton; if (cadreur !== 'jeu' && !calme()) S.camera.position.x += Math.sin(horloge * .4) * .1; S.camera.position.x += Math.sin(horloge * 71) * secousse * .16; S.camera.position.y += Math.cos(horloge * 57) * secousse * .12; S.camera.lookAt(A.copy(cibleV).add(suiviV)); cine += ((dunk && dunk.t > .3 && !calme() ? 1 : 0) - cine) * (1 - Math.exp(-vrai * 7)); if (!dunk) cine = Math.min(cine, .02); if (cine > .03) { S.camera.position.lerp(B.set(J.o.position.x + (L < H ? 1.9 : 2.9), .75 + J.o.position.y * .5, J.o.position.z + (L < H ? 4.2 : 3)), cine); S.camera.lookAt(A.lerp(C3.copy(J.o.position).add(H2), cine)); } S.camera.updateMatrixWorld();
  for (const p of paniers) { p.vise += ((p === vise || p.dit ? 1 : 0) - p.vise) * Math.min(1, dt * 16); let b = null; if (actif) for (const v of volants) if (v.phase === 'chute' && (mode !== 1 && mode !== 2 || v.panier === p)) b = v.o.position; p.maj(dt, b); if (p.bornes) for (const k of p.bornes) if (k.choc) { k.choc = Math.max(0, k.choc - dt * 1.5); k.scale.setScalar(1 + k.choc * .7); k.rotation.z = Math.sin(k.choc * 30) * k.choc * .25; } }
  if (jet === 'suit' || jet === 'attend') vise = tenu ? vise : null; if (tenir && feu() && porteur() === J && etat === 'jeu' && Math.random() < .5) flamme(tenir.o.position, '#ff7a1f', .8);
  const montre = tenir && vise && actif && !parlant && jet !== 'dunk'; if (montre) { const a = A.copy(P0).setY(2.35).setZ(4.3), b = arrivee(vise); if (mode === 2) b.x = vise.o.position.x; const h = hauteur(b); points3.forEach((m, i) => { m.visible = true; arc(a, b, .06 + (i + (horloge * 3) % 1) / 17.2, h, m.position); }); } else points3.forEach(m => m.visible = false);
  const Jg = $('jauge'); if (tenu && tenir && (vise || mode === 5 || mode === 7) && tTenu > .12) { const [x, y] = ecran(A.copy(P0).setY(1.35)), r = Math.max(40, Math.min(84, H * .1, L * .125)) / 44, g = jaugeA(tTenu); Jg.style.opacity = 1; Jg.style.transform = `translate(${x - 50 * r}px,${y - 50 * r}px) scale(${r})`; $('aig').setAttribute('d', cercleArc(Math.max(0, g - .03), g + .001, 44)); $('aig').style.strokeWidth = dansVert(tTenu) ? 15 : 10; } else Jg.style.opacity = 0;
  }
  for (const h of flammes) if (h.vie > 0) { h.vie -= dt * 2.4; h.position.y += dt * .5; h.scale.setScalar((.12 + h.vie * .32) * h.t); h.material.opacity = Math.max(0, h.vie * .75 * h.t); }
  if (etat !== 'sport') placerCarte(); S.fondre(etat === 'jeu', dt); if (!window.sansRendu) S.rendre(bat);
}
const video = ralenti({ $, son, mots, nb, court: () => etat === 'sport', get garde() { return garde; }, compris() { if (++P.st.ralentis >= 5) succes('arbitre'); garder(); if (mode > 5 && E[mode].etat) { E[mode].etat.en = Math.min(4, E[mode].etat.en + 1); pop('Bien analysé : +1 énergie', L / 2, H * .4, '#ffd23f', 'phrase'); } } });
const K7 = {
  $, S, V, son, pop, mots, nb, ecran, dire, guide, garder, plusProche, succes, arrivee, pause_, video, P: () => P,
  get L() { return L; }, get H() { return H; }, get J() { return J; }, get tenir() { return tenir; }, set tenir(x) { tenir = x; }, get paniers() { return paniers; }, set paniers(x) { paniers = x; }, get garde() { return garde; }, get volants() { return volants; }, get occupe() { return occupe(); },
  bloque: () => parle() || pause, nomLui: () => NOMP[rival()], photoMoi: () => photo(P.look.tete), photoLui: () => photo(`${rival()}_neutre`), niveau: () => P.regl.niveau, force: () => (match === 6 ? 3 : match === 4 ? 2 : match < 0 ? Math.min(3, 1 + P.niv.basket / 3 | 0) : 1) + (P.regl.niveau === 'costaud' ? 1 : 0), bluff: () => match < 0 || !!MATCHS[match].bluff, tours: () => match >= 0 && MATCHS[match].phases ? MATCHS[match].phases[phase][1] : total(), equipe: k => equipe().includes(k), adversaire: pnjAdv, tirerVers, secouer(x) { secousse = calme() ? 0 : x; }, suite(t) { suivantDans = t; }, attendre(t, f) { attente = { t, f }; }, jeterTenu() { if (tenir) jeter(tenir); tenir = null; n = null; jet = 'attend'; if (J.nom !== 'attente') J.jouer('attente', { fondu: .3, debut: 1 }); },
  prendreBallon(x) { if (tenir) jeter(tenir); n = x; recevoir(); }, auPoste() { if (tenir) jeter(tenir); tenir = null; n = null; jet = 'attend'; if (J.o.position.distanceTo(P0) > .1) coupe(); J.o.position.copy(P0); cap = 0; J.jouer('attente', { fondu: .35, debut: 1 }); const o = pnjAdv(); if (o.nom === 'dribble') o.jouer('attente', { fondu: .3 }); cap = 0; },
  ballonLui(x) { if (tenir) jeter(tenir); const o = pnjAdv(); tenir = ballon(x.t); tenir.passe = 1; o.retour = 0; o.jouer('dribble', { fondu: .25 }); tenir.o.position.copy(o.o.position).setY(1); lisseB = 0; jet = 'attend'; J.jouer('attente', { fondu: .3, debut: 1 }); },
  enDefense(q) { coupe(); const g = garde; setTimeout(() => { if (g !== garde || !(mode > 5)) return; J.o.position.set(q.x * .6, 0, q.z * .62); cap = capV = vers(J.o.position, q.x, q.z); }, calme() ? 0 : 260); },
  gagner(g, [x, y]) { points += g; pop('+' + g, x, y, '#ffd23f', 'grand'); saute('moi'); tableau(); }, encaisser(a, b) { points += a; adv += b; if (a) saute('moi'); if (b) saute('lui'); if (match >= 0) figure(b > a ? 'joie' : 'surpris'); garder(); tableau(); },
  juste(bonus) { reussis++; serie++; justes++; meilleure = Math.max(meilleure, serie); P.st.paniers++; succes('premier'); if (bonus) points += bonus; if (serie === 3) { son.jouer('feu', .8); pop(mode === 6 ? 'En feu ! Vise le vert pour smasher' : 'En feu !', L / 2, H * .3, '#ff9a4c', 'phrase'); } if (serie === 5) succes('serie5'); if (serie === 10) succes('serie10'); if (P.st.paniers >= 100) succes('cent'); if (serie % 3 === 0) S.acclamer(); garder(); tableau(); },
  erreur(x, defense) { serie = 0; erreurs.push({ n: x }); retenir(x); garder(); son.jouer('refus', .5); if (!defense) { jet = 'attend'; J.jouer('colere', { fondu: .35, debut: .8, vitesse: 1.1 }); } figureSi('joie'); tableau(); },
  compter(k, but, nom) { P.st[k]++; if (k === 'contres') succes('contre'); if (P.st[k] >= but) succes(nom); }
};
const Sp = sports({
  $, son, pop, mots, nb, ecran, video, succes, dire, coupe, calme, garder, pile, flamme, etiquette: (t, c) => etiquette(t, c), P: () => P, get L() { return L; }, get H() { return H; }, get J() { return J; }, pnj, bloque: () => parle() || pause, curseur: c => { C.style.cursor = c; }, visage: h => figure(h), retenir: n => retenir(n), nom: q => NOMP[q], nomMur: q => q === 'malik' ? 'Lya' : 'Malik',
  compter: (k, n) => { P.st[k] = (P.st[k] || 0) + n; if (k === 'justes') { succes('premier'); if (P.st.justes >= 100) succes('cent'); } }, adversaire: q => { document.querySelector('.cote.lui').hidden = !q; if (q) { $('nomLui').textContent = NOMP[q]; $('tLui').src = `portraits/${q}_neutre.webp`; } },
  score: (a, b, nom, val, ma, mb) => { $('points').textContent = a; if (b !== null) $('ptsLui').textContent = b; $('nomManche').textContent = nom; $('temps').textContent = val; document.querySelector('.temps').classList.remove('vite'); if (ma) saute('moi'); if (mb) saute('lui'); }
});
const PH = {}, photo = k => { if (!PH[k]) { PH[k] = new Image(); PH[k].src = `portraits/${k}.webp`; } return PH[k]; };
const figureSi = h => { if (match >= 0) figure(h); };
const E = epreuves({
  $, S, V, son, pop, mots, nb, ecran, dire, video, pause_, P: () => P, ballon, vers, marquer, punir, guide, tirerVers, P0,
  get L() { return L; }, get H() { return H; }, get J() { return J; }, get n() { return n; }, set n(x) { n = x; }, get tenir() { return tenir; }, set tenir(x) { tenir = x; }, get paniers() { return paniers; }, set paniers(x) { paniers = x; }, get jet() { return jet; }, set jet(x) { jet = x; }, set cap(x) { cap = x; }, get serie() { return serie; }, get garde() { return garde; }, get volants() { return volants; }, get parle() { return parle(); }, get pause() { return pause; }, get attend() { return suivantDans > 0 || !!attente; }, get tuto() { return tuto === 1; },
  adversaire: pnjAdv, capNet() { capV = cap; }, lisser(x) { lisseB = x; }, montrer(t) { medaillon($('med'), t); const c = $('carte'); c.classList.remove('neuf'); void c.offsetWidth; c.classList.add('neuf'); }, secouer(x) { secousse = calme() ? 0 : x; }, suite(t) { suivantDans = t; }, attendre(t, f) { attente = { t, f }; }, jeterTenu() { if (tenir) jeter(tenir); tenir = null; },
  recevoirVide() { if (tenir) jeter(tenir); n = { t: '' }; recevoir(); }, valeur(x) { const [a] = ecran(A.set(-5 * S.PAS, S.LIGNE, 0)), [b] = ecran(A.set(5 * S.PAS, S.LIGNE, 0)); return -5 + (x - a) / (b - a) * 10; },
  compter(k, but, nom) { P.st[k]++; if (k === 'contres') succes('contre'); if (P.st[k] >= but) succes(nom); }
});
Object.assign(E, duels(K7));
async function demarrer() {
  GAIN.value = .56;
  await Promise.all(['900 40px Rubik', '40px "Wet Paint"', '40px Sedgwick', '40px AMS', '40px Mono1'].map(f => document.fonts.load(f, 'NÇ1'))).catch(() => {});
  try { await Promise.all([S.monter(C, p => $('pc').textContent = Math.round(p * 90) + ' %'), base()]); await vestir(); for (const [k, p] of await Promise.all(['nadia', 'malik', 'lya', 'noor', 'sacha'].map(async k => [k, await Perso.creer(DISTRI[k])]))) { p.o.visible = false; S.scene.add(p.o); pnj[k] = p; } } catch (e) { console.error(e); $('chargement').textContent = 'Le terrain n’a pas pu s’afficher sur cet appareil. Recharge la page ou essaie un autre navigateur.'; return; }
  outils(); const q = new URLSearchParams(location.search).get('q') ?? (P.regl.q !== 'auto' ? P.regl.q : null); if (q !== null) { S.baisser(+q); fige = true; } taille(); addEventListener('resize', taille); menu(); capV = cap; $('chargement').hidden = true; $('choix').hidden = false; for (const k of Object.keys(NOMP)) for (const h of ['neutre', 'joie', 'surpris', 'vexe']) new Image().src = `portraits/${k}_${h}.webp`; requestAnimationFrame(image); parti = true; P.niv[VIENT] = 1 + RG.donnees.s[VIENT].e; if (VIENT === 'foot') son.piste = 6; $('menu').hidden = true; libreS(VIENT);
  if (location.hostname === 'localhost') window.essai = { epreuveFinie, Sp, sport, defi, libreS, jouer, DEFIS, ECRANS, conclure, get e() { return { occupe: occupe(), video: !$('video').hidden, attente: !!attente, sd: suivantDans, main1, etat, match, mode, n, points, adv, serie, temps, jet, dunk: !!dunk, tirs, tenir: !!tenir, libre: !!libre(), dial: parle(), texte: $('mots').textContent, paniers: paniers.map(p => ({ i: p.i, iv: p.iv, bon: n && bon(p), mieux: n && mieux(p), xy: ecran(p.ecran()[0]) })), erreurs: erreurs.length, vol: volants.map(v => v.phase), P, balle: (b => b && ecran(b.o.position))(tenir || volants[volants.length - 1]) }; }, temps: t => temps = t, serie: s => { serie = s; tableau(); }, piocher: f => { tas = [NOMBRES.concat(LIGNES).find(f)]; }, tirer: (i, pile) => { tTenu = pile ? .7 : 0; vise = paniers[i]; tirer(vise); }, etape: i => { P.etape = i; for (let k = 0; k < 6; k++) if (i) { P.tuto[k] = 1; for (const c of ['d1', 'd2', 'd3', 'd4', 'd5', 'c_oppose', 'c_main', 'c_mur', 'c_double', 'c_carre', 'v_mur', 'v_double', 'v_carre']) P.tuto[c] = 1; } menu(); }, lancer, histoire, menu, mur: v => tTenu = v, J: () => J, S, grandeFin, volants: () => volants, E, tuto: () => { P.tuto = {}; }, presque: () => { temps = .2; plan = []; adv = points + 180; }, image, lent: v => lent = v };
}
demarrer();
