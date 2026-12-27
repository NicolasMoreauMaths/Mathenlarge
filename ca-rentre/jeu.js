// Ça rentre ! — déroulé du jeu : tir, manches, coach, écrans.
import * as T from 'three';
import * as S from './scene.js';
import { V, RAYON } from './scene.js';
import { NOMBRES, LIGNES, LETTRES, UNI, NOMS, COULEURS, pourquoi, pourquoiLigne, dedans } from './donnees.js';
import { peindreBallon, toile, tex } from './dessin.js';
import { son } from './son.js';

const $ = i => document.getElementById(i), DUREE = 60, TV = .72, calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const melange = l => { l = [...l]; for (let i = l.length; i > 1;) { const j = Math.random() * i-- | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
const echap = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const nb = s => { const m = s[0] === '−' ? '−' : '', c = m ? s.slice(1) : s, f = c.split('/'); return `<span class="nb">${m}${f[1] ? `<span class="fr"><i>${f[0]}</i><i>${f[1]}</i></span>` : c[0] === '√' ? `<span class="rac">√<i>${c.slice(1)}</i></span>` : c}</span>`; };
const mots = s => echap(s).replace(/[ℕℤ𝔻ℚℝ]/gu, c => `<i class="ens">${LETTRES[UNI.indexOf(c)]}</i>`).replace(/\{(.+?)\}/g, (_, x) => nb(x)).replace(/ ([:?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

let L = 1, H = 1, horloge = 0, manche = -1, enMatch = false, etat = 'menu', pause = false, chrono = false, temps = DUREE, points = 0, serie = 0, total = 0, rec = {};
let paniers = [], decor = null, tas = [], n = null, essai = 1, erreurs = [], reussis = 0, tirs = 0, tuto = 0, secousse = 0, lent = 1;
let vise = null, tenu = false, tTenu = 0, doigt = [0, 0], tenir = null, volants = [], suivantDans = 0, clavier = -1, veutFin = false;
try { rec = JSON.parse(localStorage.getItem('ca_rentre_record')) || {}; } catch (e) {}

// --- ballons
const geo = new T.SphereGeometry(RAYON, 40, 28);
function ballon(txt) {
  const [c, g] = toile(1024, 512); peindreBallon(c, g, txt); const t = tex(c);
  const o = new T.Mesh(geo, new T.MeshStandardMaterial({ map: t, roughness: .62, emissive: '#fff', emissiveMap: t, emissiveIntensity: .2 })); o.castShadow = true; S.scene.add(o); return { o, v: V(0, 0, 0), rot: V(0, 0, 0), age: 0 };
}
const jeter = b => { S.scene.remove(b.o); b.o.material.map.dispose(); b.o.material.dispose(); };
let points3, flammes = [], ombre;
function outils() {
  points3 = Array.from({ length: 15 }, (_, i) => { const m = new T.Mesh(new T.SphereGeometry(.028 - i * .0008, 10, 8), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .9 - i * .035 })); m.visible = false; S.scene.add(m); return m; });
  flammes = Array.from({ length: 26 }, () => { const h = S.halo('#ff7a1f', 0, -9, 0, .3); h.vie = 0; return h; });
}

// --- cadrage
const cible = V(0, 2.2, 0), oeil = V(0, 2.2, 9), cibleV = V(0, 2.2, 0), oeilV = V(0, 2.2, 9);
function cadrer(net) {
  const vf = Math.tan(S.camera.fov * Math.PI / 360), a = L / H, po = a < .8, bas = po ? .1 : H < 480 ? -2 : -1, cadre = manche < 0 ? { w: po ? 2.35 : 4.9, y0: -.3, y1: 5.5, z: -2.7, cy: 2.75 } : [{ w: 2.12, y0: bas, y1: 4.15, z: 1 }, { w: 1.95, y0: bas, y1: 4.55, z: 0 }, { w: 2.45, y0: bas - .1, y1: 4.05, z: 0 }][manche];
  const haut = 78 / H, h = (cadre.y1 - cadre.y0) / (1 - haut) / 2, d = Math.max(h / vf, cadre.w / (vf * a)), vis = d * vf; let cy = cadre.y0 + h;
  if (vis > h) cy = manche < 0 ? cadre.cy - (vis - h) * .3 : cadre.y0 + h - (vis - h) * .15;
  S.agencer(po, d + cadre.z, manche, d * vf * a); cible.set(0, cy, cadre.z); oeil.set(0, cy + (manche < 0 ? -.3 : .5), cadre.z + d); if (net) { cibleV.copy(cible); oeilV.copy(oeil); }
}
function taille() { L = innerWidth; H = innerHeight; S.taille(L, H); cadrer(true); }
const ecran = p => { const q = p.clone().project(S.camera); return [(q.x + 1) / 2 * L, (1 - q.y) / 2 * H, q.z]; };
let rpx = 60;
function placeTenu() {   // le ballon en main garde la même taille à l'écran
  rpx = Math.max(46, Math.min(92, Math.min(L, H) * (L < H ? .15 : .1))); const vf = Math.tan(S.camera.fov * Math.PI / 360), d = RAYON * H / 2 / (rpx * vf), ny = -1 + (rpx + (L < H ? 40 : 18)) * 2 / H;
  const p = V(0, ny * d * vf, -d).applyMatrix4(S.camera.matrixWorld); return p;
}

// --- affichage
function pop(txt, x, y, coul, cl = '') { const e = document.createElement('div'); e.className = 'pop ' + cl; e.innerHTML = txt; e.style.color = coul; $('pops').append(e); const w = e.offsetWidth / 2 + 6; e.style.left = Math.max(w, Math.min(L - w, x)) + 'px'; e.style.top = y + 'px'; setTimeout(() => e.remove(), cl === 'phrase' ? 1700 : 1100); }
function tableau() { $('points').textContent = points; $('temps').textContent = Math.ceil(temps); $('serie').textContent = serie; document.querySelector('.temps').classList.toggle('vite', temps <= 10 && chrono); $('voile').classList.toggle('feu', serie >= 5); }
let finBulle = null, parle = 0;
function dire(txt, bouton = 'Compris') {
  parle = .5; son.jouer('parole', .7); son.sourdine(true); $('mots').innerHTML = mots(txt); $('ok').textContent = bouton; $('bulle').hidden = false; placerBulle(); if (matchMedia('(pointer:fine)').matches) $('ok').focus({ preventScroll: true });
  return new Promise(r => finBulle = () => { finBulle = null; $('bulle').hidden = true; son.sourdine(false); r(); });
}
function placerBulle() { if ($('bulle').hidden) return; const b = $('bulle'), [x, y] = ecran(S.enceinte.position.clone().add(V(0, 1.05, 0))), w = b.offsetWidth, h = b.offsetHeight, g = Math.max(12, Math.min(L - w - 12, x - (L > 900 ? w * .6 : 60))), bas = L < 700 && L < H && !tenir && etat === 'jeu', yb = ecran(S.enceinte.position)[1] + 34, t = bas ? Math.min(H - h - 16, yb) : Math.max(84, Math.min(H - h - 34, y - h - 18)); b.classList.toggle('dessous', bas); b.style.left = g + 'px'; b.style.top = t + 'px'; b.style.setProperty('--q', Math.max(16, Math.min(w - 44, x - g - 12)) + 'px'); }
$('ok').onclick = () => { son.jouer('clic', .5); finBulle && finBulle(); };

// --- manches
const TITRES = ['La tour', 'Ça bouge', 'La ligne'];
function vider() { if (decor) decor.fin(); if (manche === 2 || manche === 1) paniers.forEach(p => p.retirer()); decor = null; paniers = []; volants.forEach(jeter); volants = []; if (tenir) jeter(tenir); tenir = null; n = null; vise = null; tenu = false; points3.forEach(p => p.visible = false); }
function lancer(m) {
  vider(); manche = m; etat = 'jeu'; pause = false; chrono = false; veutFin = false; temps = DUREE; points = 0; serie = 0; erreurs = []; reussis = 0; tirs = 0; tuto = 0; clavier = -1; tas = [];
  $('menu').hidden = true; $('panneau').hidden = true; $('tableau').hidden = false; $('nomManche').textContent = TITRES[m];
  if (m === 0) { decor = S.tour(); paniers = decor; } if (m === 1) decor = S.mobiles(); if (m === 2) decor = S.droite();
  cadrer(); tableau(); son.jouer('buzzer', .25); suivant();
}
function piocher() {
  if (manche === 2) { if (!tas.length) tas = tirs ? melange(LIGNES) : [LIGNES[0], LIGNES[1], ...melange(LIGNES.slice(2))]; return tas.shift(); }
  if (!tas.length) { const par = [0, 1, 2, 3, 4].map(e => melange(NOMBRES.filter(x => x.ens === e))); for (let i = 0; i < 7; i++) tas.push(...melange(par.map(p => p[i]))); if (!tirs) { tas = tas.filter(x => x.t !== '7' && x.t !== '−4'); tas.unshift(NOMBRES[0], NOMBRES.find(x => x.t === '−4')); } }
  return tas.shift();
}
async function suivant() {
  n = piocher(); essai = 1; tirs++;
  if (manche === 1) {   // trois ensembles, dont au moins un contient le nombre
    paniers.forEach(p => p.retirer()); let e; do e = melange([0, 1, 2, 3, 4]).slice(0, 3); while (!e.some(i => i >= n.ens)); const w = Math.min(1, Math.max(.35, (cadreLargeur() - .55) / 1.45)) * 1.45;
    paniers = e.map((i, k) => { const p = S.mobile(i, decor[k].y); p.amp = w * (k === 1 ? 1 : .85); p.vit = (.75 + Math.min(.55, tirs * .035)) * (k % 2 ? -1 : 1) * (1 + k * .12); p.ph = Math.random() * 6.28; return p; });
  }
  if (manche === 2) { paniers.forEach(p => p.retirer()); paniers = n.paniers.map((iv, k) => S.couloir(iv, [3.2, 2.35, 1.5][k], ['#ffd23f', '#ff4d8d', '#35d9e6'][k])); }
  reprendre();
  if (tuto === 0) {
    tuto = 1;
    if (manche === 0) { await dire('Yo ! Chaque ballon porte un nombre, chaque panier est un ensemble.'); await dire('Appuie sur un panier, puis relâche pour tirer. Cherche le plus petit ensemble qui contient ton nombre.', 'À moi'); }
    if (manche === 1) await dire('Trois paniers seulement, et ils bougent. Vise le plus petit des trois qui contient ton nombre. Tu n’as pas besoin de viser devant : le ballon suit son panier.', 'À moi');
    if (manche === 2) await dire('Maintenant, les paniers sont des intervalles posés sur la droite graduée. Lis ton nombre : dans quel panier va-t-il tomber ?', 'À moi');
  }
}
const cadreLargeur = () => { const d = oeil.z, vf = Math.tan(S.camera.fov * Math.PI / 360); return d * vf * L / H; };
function reprendre() { tenir = ballon(n.t); tenir.age = 0; }

function bon(p) { return manche === 2 ? dedans(n.v, p.iv) : p.i >= n.ens; }
const mieux = p => manche !== 2 && paniers.some(q => q.i >= n.ens && q.i < p.i);
const posMobile = (p, t) => Math.sin(t * p.vit + p.ph) * p.amp;
let tMob = 0;
function arrivee(p) {
  if (manche === 0) { const r = S.TOUR.r, k = p.i; return V(k ? .0 : 0, p.o.position.y, k ? (r[k] + r[k - 1]) / 2 : 0); }
  if (manche === 1) return V(posMobile(p, tMob + TV), p.o.position.y, 0);
  return V(Math.max(-S.BOUT, Math.min(S.BOUT, n.v)) * S.PAS, p.o.position.y, 0);
}
const arc = (a, b, s, h) => a.clone().lerp(b, s).setY(a.y + (b.y - a.y) * s + 4 * h * s * (1 - s));
const hauteur = (a, b) => .75 + Math.max(0, b.y - a.y) * .12 + Math.max(0, 2.6 - b.y) * .28;
const jaugeA = t => (t / .95) % 1, dansVert = t => t > .15 && jaugeA(t) > .6 && jaugeA(t) < .84;

function tirer(p) {
  if (!tenir || !p) return; const b = tenir; tenir = null; b.panier = p; b.parfait = dansVert(tTenu); b.a = b.o.position.clone(); b.b = arrivee(p); b.h = hauteur(b.a, b.b); b.s = 0; b.phase = 'vol'; b.ok = bon(p); b.mieux = b.ok && mieux(p); b.n = n; b.essai = essai; b.rot.set(-7, .6, 0); volants.push(b);
  son.jouer('tir', .5); if (b.parfait) { son.jouer('swish', .35); const [x, y] = ecran(b.a); pop('Pile !', x, y - rpx - 24, '#3dff8a'); }
}
function entre(b) {   // le ballon passe l'arceau visé
  const p = b.panier; if (!b.ok) return refuser(b); b.phase = 'chute'; b.v.set(0, -2.6, 0); b.filets = 0; b.dernier = p.o.position.y + .01; if (manche === 1) b.suit = p; if (!b.parfait) son.jouer('arceau', .3, .9 + Math.random() * .25); if (manche !== 0) { p.touche(); son.jouer('filet', .8); son.note(2); }
  const [x, y] = ecran(p.o.position.clone().setZ(.6)), mult = serie >= 6 ? 3 : serie >= 3 ? 2 : 1;
  if (b.mieux) { points += 30; pop('+30', x, y, '#fff'); setTimeout(() => pop(mots(`Oui, {${b.n.t}} ∈ ${UNI[p.i]}. Mais il y a plus petit !`), L / 2, H * .6, '#ffd23f', 'phrase'), 160); erreurs.push({ n: b.n, plusPetit: true }); }
  else { reussis++; const g = b.essai === 1 ? (100 + (b.parfait ? 50 : 0)) * mult : 50; if (b.essai === 1) serie++; points += g; pop('+' + g, x, y, b.parfait ? '#3dff8a' : '#ffd23f', 'grand'); if (serie === 5 && b.essai === 1) { son.jouer('feu', .8); pop('En feu !', L / 2, H * .3, '#ff7a3c', 'grand'); } else if (serie === 3 && b.essai === 1) pop('Points doublés', L / 2, H * .3, '#35d9e6'); }
  tableau(); suivantDans = manche === 0 ? .85 : .7;
}
async function refuser(b) {
  const p = b.panier; b.phase = 'libre'; serie = 0; secousse = calme ? 0 : .35; tableau(); son.jouer('refus', .55); erreurs.push({ n: b.n, p });
  if (manche === 2) { const iv = p.iv, borne = b.n.v === iv.a ? 0 : b.n.v === iv.b ? 1 : -1; if (borne >= 0) { son.jouer('arceau', .8); b.v.set(borne ? 1.5 : -1.5, 2.4, .9); p.bornes[borne].choc = 1; } else b.v.set(0, -3, .5); }
  else { son.jouer('arceau', .6, .8); p.refus.material.opacity = .85; p.vise = 0; b.v.set((Math.random() - .5) * 1.6, 3.4, 3.1); b.panier = null; }
  const err = manche === 2 ? pourquoiLigne(b.n, p.iv) : pourquoi(b.n, p.i), e2 = b.essai; attente = { t: .75, f: async () => { await dire(err, e2 === 1 ? 'Je retente' : 'Ballon suivant'); if (etat !== 'jeu') return; if (e2 === 1 && temps > 0) { essai = 2; reprendre(); } else suivantDans = .05; } };
}
let attente = null;
async function apresTir() {   // appelé quand le ballon suivant doit arriver
  if (temps <= 0) return finManche();
  if (tuto === 1 && etat === 'jeu') { tuto = 2; if (manche === 0) await dire('Bien joué ! Tu as vu ? Il traverse aussi tous les paniers du dessous : tout ce qui est dans un ensemble est dans les suivants.'); if (manche !== 2) await dire('Garde appuyé, puis relâche quand l’aiguille passe dans le vert : tu gagnes 50 points de plus. Le chrono démarre !', 'C’est parti'); else await dire('Bien lu ! Attention aux bornes : le sens du crochet change tout. Le chrono démarre !', 'C’est parti'); if (etat !== 'jeu') return; chrono = true; son.jouer('buzzer', .2); }
  suivant();
}

// --- écrans
function finManche() {
  etat = 'fin'; chrono = false; son.jouer('buzzer', .55); total += points; const m = manche, neuf = points > (rec[m] || 0); if (neuf) rec[m] = points; const fin = !enMatch || m === 2; let ligneT = '';
  if (enMatch && m === 2) { const nt = total > (rec.t || 0); if (nt) rec.t = total; ligneT = `<p><b>Total du match : ${total} points${nt ? ', nouveau record !' : ''}</b></p>`; } try { localStorage.setItem('ca_rentre_record', JSON.stringify(rec)); } catch (e) {}
  const vus = new Set(), revoir = erreurs.filter(e => !vus.has(e.n.t) && vus.add(e.n.t)).slice(0, 5), li = revoir.map(({ n }) => { if (m === 2) { const iv = n.paniers.find(i => dedans(n.v, i)); return `<li><b>${nb(n.t)}</b> est dans ${iv.texte}</li>`; } return `<li><b>${nb(n.t)}</b>${n.e ? ` = ${n.e}` : ''} : son plus petit ensemble est ${mots(UNI[n.ens])}, les ${NOMS[n.ens]}</li>`; }).join('');
  panneau(neuf ? 'Nouveau record !' : 'Buzzer !', `<div class="chiffres"><div><b>${points}</b>points</div><div><b>${reussis}</b>${reussis > 1 ? 'paniers réussis' : 'panier réussi'}</div></div>${ligneT}${li ? `<h3>À revoir</h3><ul>${li}</ul>` : reussis ? '<p>Aucune erreur, chapeau.</p>' : ''}`, fin ? [['Rejouer', () => { total = 0; lancer(enMatch ? 0 : m); }], ['Menu', menu]] : [[`Manche suivante : ${TITRES[m + 1]}`, () => lancer(m + 1)], ['Menu', menu]]);
}
function panneau(t, corps, act) { $('pTitre').textContent = t; $('pCorps').innerHTML = corps; $('pActions').innerHTML = ''; for (const [x, f] of act) { const b = document.createElement('button'); b.textContent = x; b.onclick = () => { son.jouer('clic', .5); $('panneau').hidden = true; f(); }; $('pActions').append(b); } $('panneau').hidden = false; $('pActions').firstChild.focus({ preventScroll: true }); }
function menu() { vider(); manche = -1; etat = 'menu'; pause = false; attente = null; finBulle = null; suivantDans = 0; $('bulle').hidden = true; son.sourdine(false); $('voile').classList.remove('feu'); $('tableau').hidden = true; $('panneau').hidden = true; $('menu').hidden = false; $('record').textContent = rec.t ? `Ton record sur le match : ${rec.t} points` : ''; cadrer(); }
function mettrePause() {
  if (etat !== 'jeu' || pause) return; pause = true; tenu = false; vise = null;
  panneau('Pause', manche === 2 ? '<p>Un crochet tourné <b>vers l’intérieur</b> garde la borne. Tourné <b>vers l’extérieur</b>, il la laisse dehors.</p><p>Exemple : 2 est dans [2 ; 5], mais pas dans ]2 ; 5].</p>'.replace(/ ; /g, '\u00a0;\u00a0') : `<dl class="memo">${UNI.map((u, i) => `<dt style="color:${['#b98500', '#c94f00', '#d61567', '#6a3fe0', '#007f8c'][i]}">${LETTRES[i]}</dt><dd><b>${NOMS[i]}</b> : ${['0, 1, 2, 3…', 'avec les négatifs : −2, −1, 0, 1…', 'la virgule s’arrête : 0,25', `toutes les fractions d’entiers : ${nb('1/3')}`, `tous les nombres, même ${nb('√2')} et π`][i]}</dd>`).join('')}</dl>`, [['Reprendre', () => { pause = false; }], ['Menu', menu]]);
}
$('bPause').onclick = mettrePause; $('bSon').onclick = () => { son.couper(!son.muet); $('bSon').classList.toggle('muet', son.muet); $('bSon').setAttribute('aria-label', son.muet ? 'Remettre le son' : 'Couper le son'); };
$('match').onclick = () => { enMatch = true; total = 0; lancer(0); }; document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { enMatch = false; total = 0; lancer(+b.dataset.m); });
addEventListener('pointerdown', () => son.lancer(), true); addEventListener('keydown', () => son.lancer(), true);
document.addEventListener('visibilitychange', () => { son.veille(document.hidden); if (document.hidden) mettrePause(); });

// --- viser : appuyer sur un panier (ou glisser depuis le ballon), relâcher pour tirer
const libre = () => etat === 'jeu' && !pause && tenir && tenir.age > .12 && $('bulle').hidden;
function plusProche(x, y) { let m = Math.max(85, Math.min(L, H) * .14), r = null; for (const p of paniers) for (const q of p.ecran()) { const [a, b] = ecran(q), d = Math.hypot(a - x, b - y); if (d < m) { m = d; r = p; } } return r; }
const C = $('jeu');
C.addEventListener('pointerdown', e => { if (!libre()) return; doigt = [e.clientX, e.clientY]; const p = plusProche(...doigt), [bx, by] = ecran(tenir.o.position); if (!p && Math.hypot(bx - doigt[0], by - doigt[1]) > rpx * 1.6) return; tenu = true; tTenu = 0; vise = p; clavier = -1; try { C.setPointerCapture(e.pointerId); } catch (x) {} });
C.addEventListener('pointermove', e => { doigt = [e.clientX, e.clientY]; if (e.pointerType === 'mouse' && !tenu) { vise = libre() ? plusProche(...doigt) : null; C.style.cursor = vise ? 'pointer' : ''; } });
const lacher = () => { if (!tenu) return; tenu = false; if (libre() && vise) tirer(vise); vise = null; };
C.addEventListener('pointerup', lacher); C.addEventListener('pointercancel', () => { tenu = false; vise = null; }); C.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (e.key === 'Escape' || e.key === 'p') return mettrePause(); if (!libre()) return; const k = paniers.length;
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { clavier = clavier < 0 ? 0 : (clavier + (e.key === 'ArrowUp' ? k - 1 : 1)) % k; e.preventDefault(); }
  const c = /^(Digit|Numpad)([1-5])$/.exec(e.code); if (c && +c[2] <= k) clavier = c[2] - 1; if (clavier >= 0) vise = paniers[clavier];
  if (e.code === 'Space' && !e.repeat && vise) { tenu = true; tTenu = 0; e.preventDefault(); }
}); addEventListener('keyup', e => { if (e.code === 'Space') lacher(); });

// --- boucle
const G = 9.8, cercleArc = (a, b, r = 44) => { const p = x => [Math.sin(x * 6.2832) * r, -Math.cos(x * 6.2832) * r]; const [x, y] = p(a), [u, v] = p(b); return `M${x} ${y}A${r} ${r} 0 0 1 ${u} ${v}`; };
$('vert').setAttribute('d', cercleArc(.62, .82));
function majBallons(dt) {
  for (const b of volants) { b.age += dt; const p = b.o.position;
    if (b.phase === 'vol') { b.s += dt / TV; if (b.s >= 1) { p.copy(b.b); entre(b); } else p.copy(arc(b.a, b.b, b.s, b.h)); if (serie >= 5 || b.parfait) flamme(p, serie >= 5 ? '#ff7a1f' : '#3dff8a'); }
    else { const av = p.y; b.v.y -= G * dt * (b.phase === 'chute' ? .55 : 1); if (b.phase === 'chute') b.v.y = Math.max(b.v.y, -4.4); if (b.suit) { p.x = b.suit.o.position.x; if (p.y < b.suit.o.position.y - .5) b.suit = null; } p.addScaledVector(b.v, dt);
      if (b.phase === 'chute' && manche === 0) for (const q of paniers) { const y = q.o.position.y; if (av >= y && p.y < y || (q === b.panier && !b.filets && p.y < y)) { q.touche(); son.jouer('filet', .75, 1 + b.filets * .09); son.note(b.filets); const [x, yy] = ecran(V(-S.TOUR.r[q.i] - .2, y, .2)); pop(LETTRES[q.i], x, yy, COULEURS[q.i], 'bb'); b.filets++; } }
      if (manche === 2 && !b.vu && av > .9 && p.y <= .9 && b.v.y < 0 && Math.abs(p.z) < .35) { b.vu = 1; const [x, y] = ecran(V(p.x, .86, 0)); pop(nb(b.n.t), x, y - 30, '#fff'); }
      if (p.y < RAYON && b.v.y < 0) { p.y = RAYON; if (b.v.y < -1) son.jouer('rebond', Math.min(.8, -b.v.y * .13)); b.v.y *= -.6; if (b.phase === 'chute') { b.phase = 'libre'; b.v.x = (Math.random() - .5) * 1.6; b.v.z = 1.1; } b.v.x *= .85; b.v.z *= .85; } }
    b.o.rotation.x += b.rot.x * dt * (b.phase === 'libre' ? .5 : 1); b.o.rotation.z += b.rot.y * dt; }
  volants = volants.filter(b => { const vieux = b.age > 3.1; if (vieux) jeter(b); else if (b.age > 2.7) b.o.scale.setScalar((3.1 - b.age) / .4); return !vieux; });
}
function flamme(p, c) { const h = flammes.find(f => f.vie <= 0); if (!h) return; h.vie = 1; h.position.copy(p); h.position.x += (Math.random() - .5) * .12; h.material.color.set(c); }
let dernier = 0, mes = [], fige = false;
function image(ms) {
  requestAnimationFrame(image); let dt = Math.min(.05, (ms - dernier) / 1000 || 0); const brut = ms - dernier; dernier = ms; horloge += dt;
  if (!fige && brut < 400) { mes.push(brut); if (mes.length === 50) { const m = [...mes].sort((a, b) => a - b)[25]; mes = []; if (m > 25 && S.qualite) { S.baisser(S.qualite - 1); S.taille(L, H); } } }
  const bat = calme ? 0 : son.battement(horloge), actif = etat === 'jeu' && !pause, parlant = !$('bulle').hidden; parle = Math.max(0, parle - dt);
  S.enceinte.scale.set(2.1 * (1 + bat * .035), 2.1 * (1 + bat * .05 + Math.sin(parle * 40) * parle * .12), 2.1);
  cibleV.lerp(cible, 1 - Math.exp(-dt * 4)); oeilV.lerp(oeil, 1 - Math.exp(-dt * 4)); secousse = Math.max(0, secousse - dt); S.camera.position.copy(oeilV); if (manche < 0 && !calme) S.camera.position.x += Math.sin(horloge * .35) * .5; S.camera.position.x += Math.sin(horloge * 71) * secousse * .16; S.camera.position.y += Math.cos(horloge * 57) * secousse * .12; S.camera.lookAt(cibleV); S.camera.updateMatrixWorld();
  if (actif) {
    if (!parlant) tMob += dt; if (chrono && !parlant && !attente) { const av = temps; temps = Math.max(0, temps - dt); if (Math.ceil(av) !== Math.ceil(temps)) { tableau(); if (temps < 5 && temps > 0) son.jouer('clic', .6); } }
    if (manche === 1) for (const p of paniers) p.o.position.x = posMobile(p, tMob);
    majBallons(dt); if (attente && (attente.t -= dt) <= 0) { const f = attente.f; attente = null; f(); }
    if (suivantDans > 0 && !parlant && (suivantDans -= dt) <= 0) { suivantDans = 0; apresTir(); }
    if (chrono && temps <= 0 && tenir && !parlant && !attente) finManche();
    if (tenu) { tTenu += dt; const p = plusProche(...doigt); if (clavier < 0) vise = p || (Math.hypot(...ecran(tenir ? tenir.o.position : V(0, 0, 0)).slice(0, 2).map((v, i) => v - doigt[i])) > rpx * 1.6 ? vise : null); if (!tenir) tenu = false; }
  }
  for (const p of paniers) { p.vise += ((p === vise ? 1 : 0) - p.vise) * Math.min(1, dt * 16); let b = null; if (actif) for (const v of volants) if (v.phase === 'chute' && (manche === 0 || v.panier === p)) b = v.o.position; p.maj(dt, b); if (p.bornes) for (const k of p.bornes) if (k.choc) { k.choc = Math.max(0, k.choc - dt * 1.5); k.scale.setScalar(1 + k.choc * .7); k.rotation.z = Math.sin(k.choc * 30) * k.choc * .25; } }
  if (tenir) { tenir.age += dt; const p = placeTenu(), e = Math.min(1, tenir.age / .22), r = 1 - (1 - e) ** 3; tenir.o.position.copy(p).y -= (1 - r) * .5; tenir.o.position.y += Math.abs(Math.sin(horloge * 3)) * .008; tenir.o.lookAt(S.camera.position); if (serie >= 5 && Math.random() < .4) flamme(tenir.o.position.clone().add(V(0, .05, -.12)), '#ff7a1f'); }
  const montre = tenir && vise && actif && !parlant; if (montre) { const a = tenir.o.position, b = arrivee(vise); if (manche === 2) b.x = vise.o.position.x; const h = hauteur(a, b); points3.forEach((m, i) => { m.visible = true; m.position.copy(arc(a, b, .08 + (i + (horloge * 3) % 1) / 16.5, h)); }); } else points3.forEach(m => m.visible = false);
  const J = $('jauge'); if (tenu && tenir && vise && tTenu > .12) { const [x, y] = ecran(tenir.o.position), k = (rpx + 15) / 44, g = jaugeA(tTenu); J.style.opacity = 1; J.style.transform = `translate(${x - 50 * k}px,${y - 50 * k}px) scale(${k})`; $('aig').setAttribute('d', cercleArc(Math.max(0, g - .03), g + .001, 44)); $('aig').style.strokeWidth = dansVert(tTenu) ? 15 : 10; } else J.style.opacity = 0;
  for (const h of flammes) if (h.vie > 0) { h.vie -= dt * 2.4; h.position.y += dt * .5; h.scale.setScalar(.12 + h.vie * .32); h.material.opacity = Math.max(0, h.vie * .75); }
  placerBulle(); S.fondre(manche >= 0, dt); S.rendre(bat);
}
async function demarrer() {
  await Promise.all(['900 40px Rubik', '40px "Wet Paint"', '40px Sedgwick', '40px AMS', '40px Mono1'].map(f => document.fonts.load(f, 'NÇ1'))).catch(() => {});
  try { await S.monter(C, p => $('pc').textContent = Math.round(p * 100) + ' %'); } catch (e) { console.error(e); $('chargement').textContent = 'Le terrain n’a pas pu s’afficher sur cet appareil. Recharge la page ou essaie un autre navigateur.'; return; }
  outils(); const q = new URLSearchParams(location.search).get('q'); if (q) { S.baisser(+q); fige = true; } taille(); addEventListener('resize', taille); menu(); $('chargement').hidden = true; $('choix').hidden = false; requestAnimationFrame(image);
  if (location.hostname === 'localhost') window.essai = { get e() { return { etat, manche, n, points, serie, temps, tenir: !!tenir, bulle: !$('bulle').hidden, paniers: paniers.map((p, i) => ({ i: p.i, iv: p.iv, bon: n && bon(p), mieux: n && mieux(p), xy: ecran(p.ecran()[0]) })), erreurs: erreurs.length, vol: volants.map(v => v.phase) }; }, temps: t => temps = t, serie: s => { serie = s; tableau(); }, piocher: f => { tas = [NOMBRES.concat(LIGNES).find(f)]; }, tirer: i => tirer(paniers[i]) };
}
demarrer();
