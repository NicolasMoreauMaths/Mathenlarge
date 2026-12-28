// L'Archipel effacé : la partie, la navigation, le carnet et les panneaux.
import { THREE, C, Tas, PLAN, SOL, MER, vague, mer, ciel, ile as faireIle, hauteur, plat } from './monde.js';
import { ILES, releve, diagnostic, calcule, f, cle, hasard } from './maths.js';
import { site, bateau, bouteille, mouette } from './sites.js';
import { figure, grandeCarte } from './dessins.js';
import { INTRO, ACCUEIL, MERCI, OUVERTURE, DERNIER_MOT, FIN, JOURNAL, CORDES } from './recit.js';
import { son } from './son.js';
const $ = s => document.querySelector(s), { min, max, abs, PI, sin, cos, hypot, atan2 } = Math, borne = (x, a, b) => max(a, min(b, x)), B = document.body;
const typo = t => t.replace(/ ([?!:;»])(?=[\s<]|$)/g, '\u00a0$1').replace(/« /g, '«\u00a0');   // jamais un « ? » seul à la ligne
const el = (tag, cl, html) => { const e = document.createElement(tag); if (cl) e.className = cl; if (html != null) e.innerHTML = typo(html); return e; };
const bouton = (txt, cl, fn) => { const b = el('button', cl, txt); b.onclick = fn; return b; };
const DOUX = matchMedia('(prefers-reduced-motion: reduce)').matches, TACTILE = matchMedia('(pointer: coarse)').matches;

// ── La partie enregistrée ──────────────────────────────────────────────────
const CLE = 'archipel-efface';
let S = { v: 1, n: 0, p: {}, son: 1, voile: 0 }; try { S = { ...S, ...JSON.parse(localStorage.getItem(CLE)) }; } catch { }
const neuf = () => ({ faits: {}, graines: {}, err: 0, vus: [], bout: [], bat: null, fin: 0, ouvert: 0 });
const P = () => S.p[S.n || 4] ||= neuf();                                    // la partie de la classe choisie
for (const n in S.p) S.p[n] = { ...neuf(), ...S.p[n] };                      // une partie incomplète reste jouable
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch { } };
const note = (k, e) => P().faits[ILES[k].id]?.[e - 1] || 0;                 // 0 : à faire, 1 : juste, 2 : juste du premier coup
const faits = k => [1, 2, 3].filter(e => note(k, e)).map(e => ({ e, or: note(k, e) == 2 }));
const enCarte = k => faits(k).length >= (k == 8 ? 3 : 2), nbCarte = () => ILES.filter((_, k) => enCarte(k)).length, nbOr = () => ILES.reduce((s, _, k) => s + faits(k).filter(x => x.or).length, 0);
const ouverte = k => k < 8 || P().ouvert;
const graine = (k, e) => P().graines[ILES[k].id + (k == 8 ? '' : e)] ||= 1 + Math.floor(Math.random() * 9000);
const nouvelles = (k, e) => { P().graines[ILES[k].id + (k == 8 ? '' : e)] = 1 + Math.floor(Math.random() * 9000); garder(); };
function xp(q) { try { const g = window.mlXpAteliers?.crediter('archipel', Object.fromEntries(Object.entries(q).map(([k, v]) => [`${S.n}e-${k}`, v]))) || 0; if (g) setTimeout(() => mot(`+${g} XP`), 900); } catch { } }
const toutXp = () => { ILES.forEach((I, k) => { faits(k).forEach(q => { xpT[`${S.n}e-${I.id}-${q.e}`] = 5; if (q.or) xpT[`${S.n}e-${I.id}-${q.e}-or`] = 3; }); }); P().bout.forEach(b => xpT[`${S.n}e-bouteille-${b}`] = 3); if (P().fin) xpT[`${S.n}e-fin`] = 30; try { window.mlXpAteliers?.crediter('archipel', xpT); } catch { } }, xpT = {};

// ── La scène ───────────────────────────────────────────────────────────────
let rendu; try { rendu = new THREE.WebGLRenderer({ canvas: $('#toile'), antialias: (window.devicePixelRatio || 1) < 2, powerPreference: 'high-performance' }); } catch { $('#accueil').innerHTML = '<a class="site" href="../">← Mathenlarge</a><p class="acc">Ce navigateur n\'arrive pas à afficher la 3D. Essaie avec un autre navigateur, ou un autre appareil.</p>'; throw new Error('WebGL absent'); }
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 1, .5, 2600), CIEL = ciel(scene); mer(scene); PLAN.forEach(I => { scene.add(faireIle(I)); I.sites = []; I.rang = [-10, -10, -10, -10]; });
const VOILES = [[0, C.rouge], [2, C.jaune], [5, 0x3f8fd0], [9, 0x59a86a], [13, 0x9470c4], [18, 0xfbf6ea], [24, 0x2f2a33]].map(([o, c]) => ({ o, c })), BAT = bateau(VOILES[S.voile]?.c); scene.add(BAT.g);
const bat = { x: 40, z: 112, a: 2.8, v: 0, cap: null };
const BOUT = [[120, 60], [-95, 70], [150, -190], [-60, -230], [215, 235], [-20, 330], [-265, 30], [265, -230]].map(([x, z], n) => { const m = bouteille(); m.position.set(x, 0, z); scene.add(m); return { x, z, n, m }; });
// les lumières de la nuit, et le grand faisceau
const pl = [], rl = hasard(8); PLAN.forEach(I => { for (let k = 0, q = 0; k < 200 && q < 9; k++) { const a = rl() * 6.28, d = rl() * I.R * .85, x = cos(a) * d, z = sin(a) * d, y = hauteur(I, x, z); if (y > 1 && y < 9) { pl.push(I.x + x, y + 2.2, I.z + z); q++; } } }); const gl = new THREE.BufferGeometry(); gl.setAttribute('position', new THREE.Float32BufferAttribute(pl, 3)); const LUM = new THREE.Points(gl, new THREE.PointsMaterial({ color: 0xffd27a, size: 5, sizeAttenuation: false, transparent: true, opacity: 0, fog: false })); LUM.visible = false; scene.add(LUM);
const FAIS = new THREE.Group(); for (const s of [0, PI]) { const g = new THREE.ConeGeometry(30, 520, 20, 12, true); g.translate(0, -260, 0); g.rotateX(-PI / 2 - .02); const pc = g.attributes.position, cc = []; for (let i = 0; i < pc.count; i++) { const k = max(0, 1 - hypot(pc.getX(i), pc.getY(i), pc.getZ(i)) / 515) ** 1.5; cc.push(k, k, k); } g.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); const m = new THREE.Mesh(g, plat(0xffe9a8, .3, { vertexColors: true, fog: false, blending: THREE.AdditiveBlending })); m.rotation.y = s; FAIS.add(m); } FAIS.visible = false; scene.add(FAIS);
const ECUME = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 9).rotateX(-PI / 2), plat(0xffffff, .33), 26), ec = Array.from({ length: 26 }, () => ({ x: 0, z: 0, t: 9 })), M = new THREE.Matrix4(); ECUME.frustumCulled = false; scene.add(ECUME); let iec = 0, tec = 0;
const vol = mouette(); vol.scale.setScalar(1.6); scene.add(vol);

let mode = 'titre', ici = -1, act = null, nuit = 0, nuitC = 0, T = 0, vite = 1, taches = [], tour = 0;
const temps = (s, fn) => new Promise(ok => taches.push({ t: 0, s: max(.001, s), fn, ok })), attendre = s => temps(s, () => { });

// ── Les relevés posés sur les îles ─────────────────────────────────────────
function batir(k, e) {
  const I = PLAN[k]; oter(k, e); const R = releve(ILES[k].id, e, S.n || 4, graine(k, e)), pl = I.places[e - 1], g = new THREE.Group(); g.position.set(I.x + pl.x, pl.eau ? 0 : SOL, I.z + pl.z); g.rotation.y = PI / 2 - pl.a; scene.add(g);
  const A = { g, mat: I.matS, temps, attendre, son: n => { if (act?.s?.g == g) son.jouer(n); }, chrono: (v, u = 's') => { if (act?.s?.g != g && v !== '') return; $('#chrono').hidden = v === ''; if (v !== '') $('#chrono').textContent = f(Math.floor(v * (u == 's' ? 10 : 1)) / (u == 's' ? 10 : 1), 1) + (u == 's' && v % 1 < .1 ? ',0' : '') + ' ' + u; } };
  const s = site(R, A); s.R = R; s.g = g; I.sites[e - 1] = s; ranger(k, e); return s;
}
function ranger(k, e) { const s = PLAN[k].sites[e - 1]; if (note(k, e)) s.finir(); else { s.remettre?.(); s.g.traverse(o => { if (o.userData.toi) o.visible = false; }); } }
function oter(k, e) { const s = PLAN[k].sites[e - 1]; if (!s) return; s.g.traverse(o => { o.geometry?.dispose(); if (o.material && o.material != PLAN[k].matS && !o.material.vertexColors) { o.material.map?.dispose(); o.material.dispose(); } }); s.g.removeFromParent(); PLAN[k].sites[e - 1] = null; }
const viderSites = () => PLAN.forEach((_, k) => [1, 2, 3].forEach(e => oter(k, e)));
function onde(I, k, dt) {   // la couleur avance à partir de chaque place, puis de toute l'île
  const O = I.mat.ondes.value; for (let j = 0; j < 4; j++) { const but = j < 3 ? note(k, j + 1) ? 27 : -10 : enCarte(k) ? I.R * 1.75 : -10; I.rang[j] = but < 0 || dt > 9 ? but : min(but, I.rang[j] + dt * (j < 3 ? 14 : 34)); const p = I.places[j]; O[j].set(I.x + (p?.x || 0), 0, I.z + (p?.z || 0), I.rang[j]); }
  const w = MER.iles.value[k]; w.w = enCarte(k) ? dt > 9 ? 1 : min(1, w.w + dt * .3) : 0;
}
const repeindre = () => { PLAN.forEach((I, k) => onde(I, k, 10)); BOUT.forEach(b => b.m.visible = !P().bout.includes(b.n)); };

// ── Caméra ─────────────────────────────────────────────────────────────────
const cp = new THREE.Vector3(60, 40, 180), cv = new THREE.Vector3(), bp = cp.clone(), bv = new THREE.Vector3(); let bf = 45, dec = [0, 0], bd = [0, 0], tourne = { a: 0, e: 0 }, rapide = 3;
const L = { w: 1, h: 1 }; let ratio = min(window.devicePixelRatio || 1, 1.75), lent = 0, nb = 0, bien = 0, monte = 0, plafond = min(window.devicePixelRatio || 1, 1.75);
function taille() { const r = $('#scene').getBoundingClientRect(); L.w = max(1, r.width); L.h = max(1, r.height); rendu.setPixelRatio(ratio); rendu.setSize(L.w, L.h, false); cam.aspect = L.w / L.h; cam.updateProjectionMatrix(); }
new ResizeObserver(taille).observe($('#scene'));
function viser(dt) {
  bd = [0, 0]; bf = 45;
  if (mode == 'titre') { const a = T * .025 + .9; bp.set(cos(a) * 150, 52, sin(a) * 150); bv.set(0, L.w > L.h ? 6 : 2, 0); bd = L.w > L.h ? [-L.w * .16, 0] : [0, L.h * .02]; }
  if (mode == 'mer') { const d = L.w > L.h ? 13.5 : 18; bp.set(bat.x - sin(bat.a) * d, 7.2, bat.z - cos(bat.a) * d); bv.set(bat.x + sin(bat.a) * 9, 3.2, bat.z + cos(bat.a) * 9); bf = L.w > L.h ? 52 : 62; }
  if (mode == 'ile') { const I = PLAN[ici], a = tour + sin(T * .12) * .35, d = I.R * (L.w > L.h ? 2.2 : 3); bp.set(I.x + cos(a) * d, I.R * .95, I.z + sin(a) * d); bv.set(I.x, 3, I.z); bd = L.w > L.h ? [-205, 0] : [0, L.h * .25]; }
  if (mode == 'releve' && act) {
    const { cadre: [x0, x1, y0, y1], vue, g } = act.s, haut = vue == 'haut', as = L.w / L.h; bf = 36; const k = Math.tan(bf * PI / 360), W = (x1 - x0) / 2 * 1.07, H = (y1 - y0) / 2 * (haut ? 1.02 : 1.12) * L.h / (L.h - 46), d = max(H / k, W / (k * as)) + (haut ? 1 : 3), e = haut ? 1.13 + min(0, tourne.e) : borne(.17 + tourne.e, .04, .9), a = (haut ? 0 : -.09) + tourne.a; bd = [0, -23];   // la bande du haut reste libre pour le bouton de retour
    const c = new THREE.Vector3((x0 + x1) / 2, haut ? .2 : (y0 + y1) / 2, haut ? (y0 + y1) / 2 : 0); bv.copy(c); bp.set(c.x + sin(a) * cos(e) * d, c.y + sin(e) * d, c.z + cos(a) * cos(e) * d); g.updateMatrixWorld(); g.localToWorld(bv); g.localToWorld(bp);
  }
  const q = DOUX ? 1 : 1 - Math.exp(-dt * rapide); if (mode != 'film') { rapide = min(mode == 'mer' ? 3 : 5, rapide + dt * 1.6); cp.lerp(bp, q); cv.lerp(bv, q); cam.fov += (bf - cam.fov) * q; dec[0] += (bd[0] - dec[0]) * q; dec[1] += (bd[1] - dec[1]) * q; }
  cam.position.copy(cp); if (!DOUX && mode == 'mer') cam.position.y += sin(T * .9) * .12; cam.lookAt(cv); if (abs(dec[0]) + abs(dec[1]) > .5) cam.setViewOffset(L.w, L.h, dec[0], dec[1], L.w, L.h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}

// ── Naviguer ───────────────────────────────────────────────────────────────
const touches = {}, stick = { on: 0, x: 0, y: 0, ox: 0, oy: 0 };
function naviguer(dt) {
  let tourner = 0, pousser = 0; const g = touches.ArrowLeft || touches.KeyA, d = touches.ArrowRight || touches.KeyD, h = touches.ArrowUp || touches.KeyW, b = touches.ArrowDown || touches.KeyS;
  if (g || d || h || b || stick.on && hypot(stick.x, stick.y) > .2) { if (bat.cap != null) mettreCap(null); if (!S.bouge) { S.bouge = 1; $('#aide').hidden = true; garder(); } }
  if (g) tourner = 1; if (d) tourner = -1; if (h) pousser = 1; if (b) pousser = -.4; if ((g || d) && !h && !b) pousser = .35;
  if (stick.on) { const n = min(1, hypot(stick.x, stick.y)); if (n > .2) { const e = atan2(stick.x, -stick.y); tourner = borne(-e * 1.1, -1, 1); pousser = n * (abs(e) > 2.2 ? .25 : 1); } }
  let vmax = 21; if (bat.cap != null) {
    const I = PLAN[bat.cap]; let dx = I.x - bat.x, dz = I.z - bat.z; const D = hypot(dx, dz); if (D < I.R * 1.3 + 14) { mettreCap(null); bat.v *= .5; accosterVu(); } else {
      // on contourne la première île qui gêne, par le côté le plus court (sa tangente)
      dx /= D; dz /= D; for (let q0 = 0; q0 < 3; q0++) { let J = null, m = 1e9; for (const K of PLAN) if (K != I) { const x = K.x - bat.x, z = K.z - bat.z, av = x * dx + z * dz, lim = K.R * 1.3 + 12; if (av > 0 && av < D + 20 && abs(x * dz - z * dx) < lim * .985 && hypot(x, z) < m) { m = hypot(x, z); J = K; } } if (!J) break;
        const x = J.x - bat.x, z = J.z - bat.z, s = x * dz - z * dx > 0 ? -1 : 1, a = atan2(x, z) + (bat.tour == J.n && q0 == 0 ? bat.cote : s) * (m > J.R * 1.3 + 12 ? Math.asin((J.R * 1.3 + 12) / m) + .02 : PI / 2 + .25); if (q0 == 0 && bat.tour != J.n) { bat.tour = J.n; bat.cote = s; } dx = sin(a); dz = cos(a); }
      const e = atan2(sin(atan2(dx, dz) - bat.a), cos(atan2(dx, dz) - bat.a)); tourner = borne(e * 2.2, -1, 1); pousser = abs(e) > 1.2 ? .3 : 1; vmax = 32; } }
  bat.v += ((pousser * vmax) - bat.v) * min(1, dt * (pousser ? .9 : .7)); bat.vr = (bat.vr || 0) + (tourner * 1.15 - (bat.vr || 0)) * min(1, dt * 5); bat.a += bat.vr * dt;
  let nx = bat.x + sin(bat.a) * bat.v * dt, nz = bat.z + cos(bat.a) * bat.v * dt;
  for (const I of PLAN) { const dx = nx - I.x, dz = nz - I.z, q = hypot(dx, dz); if (q < I.R * 1.6 && q > .1) { const lim = (I.n == 8 && !P().ouvert ? I.R * 1.55 : 0), p = 3.2; if (q < lim || hauteur(I, dx - dx / q * p, dz - dz / q * p) > -2.1 || q < I.R * .92) { nx += dx / q * (abs(bat.v) * dt * 1.15 + dt * 2); nz += dz / q * (abs(bat.v) * dt * 1.15 + dt * 2); bat.v *= 1 - dt * 2.5; } } }
  nx = borne(nx, -400, 540); nz = borne(nz, -520, 440); bat.x = nx; bat.z = nz;
  tec += abs(bat.v) * dt; if (tec > 1.9) { tec = 0; const q = ec[iec++ % 26]; q.x = bat.x - sin(bat.a) * 2 + (Math.random() - .5) * 1.2; q.z = bat.z - cos(bat.a) * 2 + (Math.random() - .5) * 1.2; q.t = 0; }
  if (mode == 'mer') { for (const b of BOUT) if (b.m.visible && hypot(b.x - bat.x, b.z - bat.z) < 8.5) { ouvrirBouteille(b); break; } }
}
function poserBateau(dt) {
  const y = DOUX ? 0 : vague(bat.x, bat.z, T); BAT.g.position.set(bat.x, y + .1, bat.z); BAT.g.rotation.set(DOUX ? 0 : sin(T * 1.1) * .035 - bat.v * .0022, bat.a, (DOUX ? 0 : sin(T * .8) * .045) - (bat.vr || 0) * .13); BAT.voile.scale.x = 1 + sin(T * 2.3) * .12 + min(1, abs(bat.v) / 18) * .5; BAT.g.visible = mode != 'releve'; MER.bateau.value.set(bat.x, bat.z, 0);
  ec.forEach((q, i) => { q.t += dt; const s = q.t < 2.6 ? (.5 + q.t * .8) * (1 - q.t / 2.6) ** .6 : .0001; M.makeScale(s, 1, s).setPosition(q.x, vague(q.x, q.z, T) + .08, q.z); ECUME.setMatrixAt(i, M); }); ECUME.instanceMatrix.needsUpdate = true;
  BAT.mouette.position.y = 4.62 + (sin(T * .7) > .97 && !DOUX ? abs(sin(T * 14)) * .12 : 0); BAT.mouette.rotation.y = sin(T * .33) * 1.3;
  const a = T * .5, fx = mode == 'titre' ? 0 : bat.x, fz = mode == 'titre' ? 40 : bat.z; vol.position.set(fx + cos(a) * 26, 15 + sin(a * 1.7) * 2.5, fz + sin(a) * 26); vol.rotation.y = -a; vol.ailes.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * (.12 + sin(T * 7) * .38 * (sin(T * .6) > -.2 ? 1 : .1))); vol.visible = mode != 'releve';
  for (const b of BOUT) if (b.m.visible) { b.m.position.y = vague(b.x, b.z, T) - .2; b.m.rotation.set(sin(T + b.n) * .15, b.n, .3 + sin(T * 1.3 + b.n) * .15); }
}
function mettreCap(k) { bat.cap = k; bat.tour = -1; $('#cap').hidden = k == null; }
let etiq = []; function faireEtiquettes() { const z = $('#etiquettes'); z.innerHTML = ''; etiq = ILES.map((I, k) => { const b = bouton('', '', () => { if (mode == 'mer') { mettreCap(bat.cap == k ? null : k); son.jouer('ecrit'); if (!S.bouge) { S.bouge = 1; $('#aide').hidden = true; } } }); b.innerHTML = `${I.nom}<small></small>`; z.append(b); return { b, s: b.lastChild, t: '' }; }); }
const v3 = new THREE.Vector3(), ecran = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * L.w, (1 - v3.y) / 2 * L.h, v3.z < 1]; };
function poserEtiquettes() {
  let pres = -1, pd = 1e9; const vus = [];
  PLAN.forEach((I, k) => { const e = etiq[k], D = hypot(I.x - bat.x, I.z - bat.z), bord = max(0, D - I.R); if (bord < pd && ouverte(k)) { pd = bord; pres = k; } if (!ouverte(k)) { e.b.hidden = true; return; } const [x, y, v] = ecran(I.x, min(I.haut + 9, 30), I.z); e.b.hidden = !(v && x > -20 && x < L.w + 20); if (e.b.hidden) return; vus.push([D, e, x, y, k, bord]); });
  vus.sort((a, b) => a[0] - b[0]).reduce((pris, [, e, x, y, k, bord]) => { const w = (e.w ||= e.b.offsetWidth / 2 + 4); x = borne(x, w, L.w - w); y = max(76, y); while (pris.some(p => abs(p[0] - x) < p[2] + w && abs(p[1] - y) < 38)) y -= 39; if (y < 60) e.b.hidden = true; e.b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; const t = Math.round(bord / 5) * 5 + ' m'; if (t != e.t) { e.t = t; e.s.textContent = t; e.w = 0; } e.b.className = (enCarte(k) ? 'ok' : '') + (bat.cap == k ? ' vise' : ''); pris.push([x, y, w]); return pris; }, []);
  if (bat.cap != null) $('#cap').textContent = `Cap sur ${ILES[bat.cap].nom}`;
  const b = $('#accoster'), I = PLAN[pres], ok = mode == 'mer' && I && hypot(I.x - bat.x, I.z - bat.z) < I.R * 1.3 + 22; if (ok) { if (b.dataset.k != pres) { b.dataset.k = pres; b.textContent = `Accoster : ${ILES[pres].nom}`; } } b.hidden = !ok || B.classList.contains('panneau');
  if (ok && !(S.criees ||= []).includes(pres)) { S.criees.push(pres); son.jouer('mouette'); mot(`Environ : « ${['Terre à environ douze kilomètres !', 'Falaise d\'environ mille mètres !', 'Environ trente géants !', 'Il penche d\'environ quatre-vingts degrés !', 'Environ zéro goutte !', 'Marée dans environ une heure ! Ou une semaine !', 'Ça pèse environ lourd !', 'Environ boum !', 'Je… je ne dis rien.'][pres]} »`); }
}
const accosterVu = () => { son.jouer('cloche'); };

// ── Bulles, mots, panneaux ─────────────────────────────────────────────────
let tm; function mot(t) { const m = $('#mot'); m.textContent = typo(t); m.classList.add('vu'); clearTimeout(tm); tm = setTimeout(() => m.classList.remove('vu'), 3200); }
let suivante; function dire(lignes) { return new Promise(ok => { const b = $('#bulle'), L = [...lignes]; B.classList.add('panneau'); suivante = () => { const l = L.shift(); if (!l) { b.hidden = true; B.classList.remove('panneau'); suivante = null; ok(); return; } b.hidden = false; b.querySelector('b').textContent = l[0]; b.querySelector('p').textContent = typo(l[1]); son.jouer(l[0] == 'Environ' ? 'mouette' : 'page'); b.querySelector('.suite').focus({ preventScroll: true }); }; suivante(); }); }
$('#bulle').onclick = () => { suivante?.(); };
let surFermer; function feuille(html, cl = '', fermer, sans) { const F = $('#feuille'); F.className = cl; $('#mot').classList.remove('vu'); F.hidden = false; B.classList.add('panneau'); const d = F.querySelector('.dedans'); d.innerHTML = ''; typeof html == 'string' ? d.innerHTML = html : d.append(...html); d.scrollTop = 0; surFermer = fermer; F.querySelector('.fermer').hidden = !!sans; stick.on = 0; $('#manche').hidden = true; return d; }
function fermer() { $('#feuille').hidden = true; if ($('#bulle').hidden) B.classList.remove('panneau'); const s = surFermer; surFermer = null; s?.(); }
$('#feuille .fermer').onclick = fermer; $('#feuille').onclick = e => { if (e.target.id == 'feuille' && !$('#feuille .fermer').hidden) fermer(); };
async function rideau(fn) { $('#voile').classList.add('vu'); await new Promise(r => setTimeout(r, vite > 1 ? 1 : 360)); fn(); rapide = 99; viser(1); rapide = 3; $('#voile').classList.remove('vu'); }
function passer(m) { mode = m; $('#mot').classList.remove('vu'); B.className = m; rapide = 1.2; $('#carnet').hidden = m != 'releve'; $('#retour').hidden = m != 'releve'; $('#accoster').hidden = true; if (m != 'mer') { $('#cap').hidden = true; bat.cap = null; stick.on = 0; $('#manche').hidden = true; } $('#aide').hidden = m != 'mer' || !!S.bouge; $('#ile')?.remove(); if (m != 'releve') { $('#piquets').innerHTML = ''; $('#chrono').hidden = true; } taille(); }

// ── À terre : le panneau d'une île ─────────────────────────────────────────
async function accoster(k) {
  ici = k; tour = atan2(bat.z - PLAN[k].z, bat.x - PLAN[k].x); bat.v = 0; [1, 2, 3].forEach(e => PLAN[k].sites[e - 1] || batir(k, e)); passer('ile'); son.jouer('cloche');
  const id = ILES[k].id; if (!P().vus.includes(id)) { await attendre(.7); await dire(ACCUEIL[id]); P().vus.push(id); garder(); } if (mode == 'ile') panneauIle();
}
const sceau = v => `<span class="sceau${v ? v == 2 ? ' or' : ' sc' : ''}">${v ? v == 2 ? '★' : '✓' : ''}</span>`, TITRES = { port: ['Le premier ponton', 'Une carte plus petite', 'La balise à dessiner'], falaises: ["L'échelle sur mesure", 'Une seule échelle', 'La tyrolienne'], geants: ['Un chapeau pour le géant', 'La rivière des géants', 'Le géant susceptible'], phare: { 4: ['Trois mâts, un seul droit', 'Redresser le mât', 'La dernière tempête'], 3: ['Monter à la lampe', 'Le hauban', 'Le miroir'] }, citernes: { 4: ['Le bassin de Rosalba', 'La citerne ronde', 'Seau par seau'], 3: ['La citerne ronde', 'Seau par seau', 'La maquette'] }, marees: ['La porte', 'La grande écluse', 'Le courrier'], balance: { 4: ['Les caisses sans étiquette', 'Des caisses partout', 'Les filets'], 3: ['Des caisses partout', 'Les filets', 'La barge'] }, feux: { 4: ['Premier feu', 'Suivre la flèche', 'De l\'autre côté'], 3: ["L'anneau", 'Deux anneaux', 'Le croisement'] }, dernier: ['La tour', 'La lampe', 'La nuit'] };
const titre = (k, e) => { const t = TITRES[ILES[k].id]; return (t[S.n] || t)[e - 1]; };
async function panneauIle() {
  const k = ici, I = ILES[k], V = P().vus;   // d'abord ce que l'histoire doit encore dire (même si la page a été fermée entre-temps)
  if (enCarte(k) && MERCI[I.id] && !V.includes('merci-' + I.id)) { await attendre(2.4); await dire(MERCI[I.id]); V.push('merci-' + I.id); garder(); mot(`${I.nom} est de retour sur la carte !`); }
  if (nbCarte() >= 5 && !P().ouvert) { P().ouvert = 1; garder(); faireEtiquettes(); await dire(OUVERTURE); }
  if (k == 8 && faits(8).length == 3 && !P().fin) return finale();
  if (mode != 'ile' || ici != k) return; $('#ile')?.remove(); const d = el('div'); d.id = 'ile'; d.innerHTML = `<h2>${I.nom}</h2><p>${I.theme[S.n]}</p>`; const r = el('div', 'rels'); let bloque = 0;
  [1, 2, 3].forEach(e => { const v = note(k, e), b = bouton(`${sceau(v)}<span>${titre(k, e)}<small>${v == 2 ? 'Juste du premier coup' : v ? 'Relevé juste. Le refaire sans erreur ?' : bloque ? "D'abord le relevé d'avant" : e == 3 && k < 8 ? 'Pour aller plus loin' : 'À mesurer'}</small></span>`, '', () => commencer(k, e)); b.disabled = !!bloque; if (!v) bloque = 1; r.append(b); }); d.append(r);
  const l = el('div', 'liens'); l.append(bouton('Reprendre la mer', 'gros', partir)); if (I.lecon[S.n]) { const a = el('a', 'lien', 'Relire la leçon'); a.href = `../${I.lecon[S.n]}.html`; a.target = '_blank'; a.rel = 'noopener'; l.append(a); } d.append(l); B.append(d);
}
function partir() { const I = PLAN[ici]; let dx = bat.x - I.x, dz = bat.z - I.z; const q = hypot(dx, dz) || 1; bat.a = atan2(dx, dz); if (q < I.R * 1.25) { bat.x = I.x + dx / q * I.R * 1.3; bat.z = I.z + dz / q * I.R * 1.3; } bat.v = 9; ici = -1; P().bat = [Math.round(bat.x), Math.round(bat.z), +bat.a.toFixed(2)]; garder(); passer('mer'); }

// ── Le carnet : mesurer, calculer, essayer ─────────────────────────────────
function commencer(k, e) {
  if (note(k, e)) nouvelles(k, e); if (k == 8) [1, 2, 3].forEach(j => batir(8, j)); else if (note(k, e)) batir(k, e);
  const s = PLAN[k].sites[e - 1] || batir(k, e); s.remettre?.(); s.g.traverse(o => { if (o.userData.toi) o.visible = true; }); s.remettre?.(); if (k == 8 && e == 3) nuitC = .75;
  act = { k, e, s, R: s.R, connus: { ...s.R.connus }, essais: 0, aide: 0, outil: 'corde', pris: null, occupe: 0, champ: 0, val: ['', ''], fini: 0 }; tourne = { a: 0, e: 0 }; tour = PLAN[k].places[e - 1].a; passer('releve'); if (k != 8 || e < 3) $('#chrono').hidden = true; faireCarnet(); fairePiquets(); $('#carnet').scrollTop = 0;
}
function quitter() { if (!act) return; if (act.suite) return act.suite(); const { k, e } = act; corde(null); act = null; nuitC = nuit = S.nuit || 0; taches = []; ranger(k, e); $('#chrono').hidden = true; passer('ile'); panneauIle(); }
$('#retour').onclick = quitter;

let filin; function corde(a, b, texte) { filin?.m.removeFromParent(); filin?.m.geometry.dispose(); filin = null; $('#piquets .lg')?.remove(); if (!a) return; const pa = new THREE.Vector3(...a), pb = new THREE.Vector3(...b), t = new Tas(); t.barre([pa.x, pa.y + .1, pa.z + .12], [pb.x, pb.y + .1, pb.z + .12], .055, C.orange, 6); const m = t.fin(); act.s.g.add(m); const l = el('span', 'lg', texte); $('#piquets').append(l); filin = { m, l, c: pa.add(pb).multiplyScalar(.5) }; }
function fairePiquets() { const z = $('#piquets'); z.innerHTML = ''; const R = act.R, sert = Object.keys(R.mes || {}).length + Object.keys(R.hauts || {}).length + Object.keys(R.angles || {}).length; act.piq = Object.entries(R.pts).map(([k, p]) => { const b = bouton(`<b>${k}</b>`, '', () => piquet(k)); b.setAttribute('aria-label', `Piquet ${k}`); if (!sert) { b.style.pointerEvents = 'none'; b.tabIndex = -1; } z.append(b); return { k, p, b }; }); }
function poserPiquets() {
  if (!act?.piq) return; const g = act.s.g, m = new THREE.Vector3(), pris = []; for (const q of act.piq) { m.set(...q.p); g.localToWorld(m); let [x, y] = ecran(m.x, m.y, m.z); for (let i = 0; i < 4 && pris.some(p => hypot(p[0] - x, p[1] - y) < 27); i++) { const p = pris.find(p => hypot(p[0] - x, p[1] - y) < 27); if (x >= p[0]) x = p[0] + 29; else x = p[0] - 29; } pris.push([x, y]); q.b.style.transform = `translate(${borne(x, 16, L.w - 16).toFixed(1)}px,${borne(y, 16, L.h - 16).toFixed(1)}px)`; }
  if (filin) { m.copy(filin.c); g.localToWorld(m); const [x, y] = ecran(m.x, m.y, m.z); filin.l.style.transform = `translate(${borne(x, 34, L.w - 34).toFixed(1)}px,${borne(y - 18, 14, L.h - 14).toFixed(1)}px) translate(-50%,-50%)`; }
}
function piquet(k) {
  if (act.occupe || act.fini) return; const R = act.R, dis = t => { act.info = t; majOutil(); };
  if (act.outil == 'sextant') { const a = R.angles?.[k]; if (!a) return dis(`Depuis ${k}, le sextant ne voit rien d'utile.`); act.connus['^' + k] = a.v; corde(R.pts[k], R.pts[a.a], f(a.v) + '°'); son.jouer('mesure'); act.info = `En ${k}, l'angle mesure ${f(a.v)}°.`; act.pris = null; return maj(); }
  if (R.hauts?.[k]) { act.pris = null; return dis(/Impossible/.test(R.hauts[k]) ? R.hauts[k] : `Impossible de tendre la corde jusqu'à ${k}. ${R.hauts[k]}`); }
  if (!act.pris || act.pris == k) { act.pris = act.pris == k ? null : k; son.jouer('touche'); return dis(act.pris ? `Corde attachée en ${k}. Choisis l'autre piquet.` : null); }
  const c = cle(act.pris, k); act.pris = null; if (R.non?.[c]) return dis(R.non[c]); if (R.mes?.[c] == null) return dis('La corde ne passe pas en ligne droite ici. Essaie deux autres piquets.');
  act.connus[c] = R.mes[c]; corde(R.pts[c[0]], R.pts[c[1]], f(R.mes[c]) + ' m'); son.jouer('mesure'); act.info = `De ${c[0]} à ${c[1]} : ${f(R.mes[c])} m.`; maj();
}
const TRIG = ['cos', 'sin', 'tan', 'arccos', 'arcsin', 'arctan'];
function faireCarnet() {
  const { R, k, e } = act, z = $('#carnet'), sert = Object.keys(R.mes || {}).length + Object.keys(R.hauts || {}).length; z.innerHTML = ''; z.className = ''; z.append(el('h2', '', titre(k, e)), el('p', 'q', R.q), el('div', 'zdit'));
  if (R.faits.length && !R.manip) z.append(el('ul', '', R.faits.map(t => `<li>${t.replace(/[fg]\(x\) = [^.]*/, m => `<span class="nb">${m}</span>`)}</li>`).join('')));
  if (sert || Object.keys(R.angles || {}).length) { const o = el('div', 'outil'); act.bo = {}; if (Object.keys(R.angles || {}).length) for (const [n, t] of [['corde', 'Corde'], ['sextant', 'Sextant']]) { const b = act.bo[n] = bouton(t, '', () => { act.outil = n; act.pris = null; act.info = null; majOutil(); }); o.append(b); } o.append(act.info0 = el('p')); z.append(o); }
  z.append(act.fig = el('div'));
  if (R.manip) { z.append(act.eq = el('p', 'eq')); if (R.p.k) z.append(el('ul', '', `<li>${R.faits[2]}</li>`)); const d = el('div', 'bal'); const geste = (t, q) => bouton(t, '', async ev => { if (act.occupe) return; const s = act.s, E = s.etat(); if (!E.a && !E.c) return; if (q != 'filets' && E.filets) return dit("Les poids sont pris dans les filets. Ouvre-les d'abord.", 'ind'); if (await s.retirer(q)) { if (q == 'filets') ev.target.hidden = true; act.touche = 1; maj(); } else dit(q == 'x' ? "Il n'y a plus de caisse à retirer des deux côtés à la fois." : "Il n'y a plus de kilos à retirer des deux côtés à la fois.", 'ind'); }); if (R.p.k) d.append(geste('Ouvrir les filets', 'filets')); d.append(geste('Retirer une caisse de chaque côté', 'x'), geste('Retirer autant de kg de chaque côté', 'kg')); z.append(d); }
  z.append(act.liens = el('div', 'liens')); const r = act.zr = el('div', 'zr' + (R.choix ? ' choisir' : '')); z.append(r);
  if (R.choix) { const c = el('div', 'choix'); act.bc = R.choix.map((t, j) => { const b = bouton(`Accrocher la lampe au ${t.toLowerCase()}`, '', () => { const g = Object.keys(R.pts).slice(j * 3, j * 3 + 3), ok = [[0, 1], [1, 2], [0, 2]].every(([a, b]) => act.connus[cle(g[a], g[b])] != null); if (!ok) return dit(`Mesure d'abord les trois côtés du triangle ${g.join('')}. La lampe est lourde, on ne parie pas.`, 'ind'); essayer([j]); }); c.append(b); return b; }); r.append(c); }
  else {
    const l = el('form', 'rep'), n = R.deux ? 2 : 1; act.ch = []; for (let j = 0; j < n; j++) { const c = el('label', 'champ'), i = el('input'); i.type = 'text'; i.autocomplete = 'off'; i.inputMode = 'none'; i.spellcheck = false; i.enterKeyHint = 'go'; i.setAttribute('aria-label', R.deux ? R.lab[j] : 'Ta réponse, ou ton calcul'); if (R.deux) c.append(el('span', '', R.lab[j] + ' =')); c.append(i); if (R.u && !R.deux) c.append(el('span', '', R.u)); i.onfocus = () => { act.champ = j; r.classList.add('ouvert'); act.ch.forEach((q, x) => q.parentNode.classList.toggle('actif', x == j)); }; i.oninput = () => majVal(); act.ch.push(i); l.append(c); }
    act.go = el('button', 'gros', 'Essayer'); l.append(act.go); l.onsubmit = ev => { ev.preventDefault(); const v = act.ch.map(i => calcule(i.value)); if (v.some(x => x == null)) return dit(act.ch.some(i => !i.value.trim()) ? 'Écris ta réponse, ou le calcul qui la donne.' : 'Je n\'arrive pas à lire ce calcul. Vérifie les parenthèses.', 'ind'); essayer(v); };
    r.append(l, act.val = el('p', 'val0')); const cl = el('div', 'clavier'), T = ['7', '8', '9', '(', ')', '⌫', '4', '5', '6', '×', '÷', 'C', '1', '2', '3', '+', '−', '√', '0', ',', 'π', 'x²', ...(R.niveau == 3 && (R.angles && Object.keys(R.angles).length || R.u == '°') ? TRIG : [])]; for (const t of T) { const b = bouton(t, /\d|,/.test(t) && t != 'x²' ? '' : t == '⌫' || t == 'C' ? 'ef' : TRIG.includes(t) ? 'fn' : 'op', () => taper(t)); b.type = 'button'; b.tabIndex = -1; if (t == '⌫') b.setAttribute('aria-label', 'Effacer'); b.onpointerdown = ev => ev.preventDefault(); cl.append(b); } r.append(cl); act.ch[0].parentNode.classList.add('actif'); if (!TACTILE) act.ch[0].focus({ preventScroll: true });
  }
  act.fig.onclick = ev => { const t = ev.target.closest?.('.val'); if (t && act.ch) taper(t.textContent.replace(/[^\d,]/g, '')); }; maj(); majLiens();
}
function taper(t) { son.jouer('touche'); const i = act.ch[act.champ], a = i.selectionStart ?? i.value.length, b = i.selectionEnd ?? a; let v = i.value, p = a; if (t == 'C') { v = ''; p = 0; } else if (t == '⌫') { const m = a == b ? /(arccos|arcsin|arctan|cos|sin|tan)\($|√\($|.$/.exec(v.slice(0, a))?.[0].length || 0 : 0; v = v.slice(0, a - m) + v.slice(b); p = a - m; } else { const x = t == 'x²' ? '²' : TRIG.includes(t) || t == '√' ? t + '(' : t; v = v.slice(0, a) + x + v.slice(b); p = a + x.length; } i.value = v; if (!TACTILE) i.focus({ preventScroll: true }); try { i.setSelectionRange(p, p); } catch { } majVal(); }
function majVal() { act.val.textContent = act.ch.map((i, j) => { const v = calcule(i.value); return v == null || /^[−-]?[\d\s,.]*$/.test(i.value) ? '' : (act.ch.length > 1 ? act.R.lab[j] + ' ' : '') + '= ' + f(v, 6); }).filter(Boolean).join('    '); }
const terme = (a, b) => !a ? f(b) : (a == 1 ? 'x' : f(a) + 'x') + (b ? ' + ' + f(b) : '');
function maj() { act.fig.innerHTML = figure(act.R, act.connus); if (act.eq) { const E = act.s.etat(); act.eq.textContent = (E.filets ? `${E.filets}(x + ${f(E.b / E.filets)})` : terme(E.a, E.b)) + ' = ' + terme(E.c, E.d); } majOutil(); }
function majOutil() { if (!act.info0) return; for (const n in act.bo) act.bo[n].setAttribute('aria-pressed', act.outil == n); act.info0.textContent = act.info || (act.outil == 'corde' ? act.R.carte && act.R.carte.cm ? 'La règle est posée sur ta carte. Lis la longueur.' : 'Touche deux piquets pour tendre la corde.' : "Touche le piquet d'où tu regardes."); act.piq?.forEach(q => q.b.className = act.pris == q.k ? 'pris' : ''); }
function dit(t, cl = '') { const z = $('#carnet .zdit'); z.innerHTML = ''; if (!t) return; z.append(el('div', 'dit ' + cl, [].concat(t).filter(Boolean).map(x => `<p>${typo(x)}</p>`).join(''))); $('#carnet').scrollTo({ top: 0, behavior: DOUX ? 'auto' : 'smooth' }); }
function majLiens() {
  const l = act.liens, R = act.R; l.innerHTML = ''; if (act.fini) return;
  if (act.aide < 2) l.append(bouton(act.aide ? 'Un coup de pouce' : 'Une piste', 'lien', () => { dit(`<b>${act.aide ? 'Coup de pouce' : 'Piste'}.</b> ${R.pistes[act.aide]}`, 'ind'); act.aide++; majLiens(); }));
  else l.append(bouton('Revoir la piste', 'lien', () => dit(R.pistes.map((p, i) => `<b>${i ? 'Coup de pouce' : 'Piste'}.</b> ${p}`), 'ind')));
  if (act.essais >= 3) l.append(bouton('Voir la méthode', 'lien', methode));
}
function resoudre(A) { const R = A.R, c = R.fig?.cible; A.connus = { ...R.connus, ...R.mes }; for (const a in R.angles) A.connus['^' + a] = R.angles[a].v; if (c) A.connus[c[0] == '^' ? c : cle(...c)] = Math.round(R.rep[0] * (c[0] == '^' ? 1 : 100)) / (c[0] == '^' ? 1 : 100); if (R.u == 'm' && c && c[0] != '^' && /dixième/.test(R.q)) A.connus[cle(...c)] = Math.round(R.rep[0] * 10) / 10; }
function methode() { const R = act.R; act.fini = 1; act.zr.innerHTML = ''; act.liens.innerHTML = ''; dit('Voici comment faire avec ces nombres-là. Ensuite, à toi avec d\'autres.', 'ind'); act.zr.append(el('div', 'red', R.red.map(t => `<p>${t}</p>`).join('')), bouton("Essayer avec d'autres nombres", 'gros', autres)); resoudre(act); $('#carnet').classList.add('fini'); maj(); }
function autres() { const { k, e } = act; corde(null); act = null; nouvelles(k, e); k == 8 ? [1, 2, 3].forEach(j => batir(8, j)) : batir(k, e); commencer2(k, e); }
function commencer2(k, e) { const n = P().faits[ILES[k].id]; const v = n?.[e - 1]; if (v) n[e - 1] = 0; commencer(k, e); if (v) { n[e - 1] = v; } }   // rejoue sans tirer d'autres nombres une deuxième fois
async function essayer(v) {
  if (act.occupe || act.fini) return; const A = act, { R, s, k, e } = A; A.occupe = 1; corde(null); A.pris = null; dit(''); B.classList.add('essai'); A.ch?.forEach(i => i.blur()); if (TACTILE) A.zr.classList.remove('ouvert'); A.go && (A.go.disabled = true); A.bc?.forEach(b => b.disabled = true); s.remettre?.(); if (A.eq) maj();
  if (L.w <= innerWidth && innerWidth < innerHeight) $('#carnet').scrollTo({ top: 0 });
  const r = await s.agir(v); if (act != A) return; A.occupe = 0; A.go && (A.go.disabled = false); A.bc?.forEach(b => b.disabled = false); if (A.eq) maj();
  if (R.juste(v)) return reussi(A); A.essais++; P().err++; garder(); dit([r.m, diagnostic(R, v)]); majLiens();
  if (R.choix && A.essais < 3) { A.fini = 1; A.liens.innerHTML = ''; A.zr.innerHTML = ''; A.zr.append(el('p', '', 'Le vent a tout déplacé. Il faut remesurer.'), bouton('Mesurer les nouveaux mâts', 'gros', () => { const n = A.essais, a = A.aide; autres(); act.essais = n; act.aide = a; majLiens(); })); }
}
async function reussi(A) {
  const { k, e, R } = A, id = ILES[k].id, avant = enCarte(k), F = P().faits[id] ||= [0, 0, 0], or = !A.essais && !A.aide, neufs = !F[e - 1]; F[e - 1] = max(F[e - 1], or ? 2 : 1); A.fini = 1; garder(); son.jouer('couleur'); xp({ [`${id}-${e}`]: 5, ...(or ? { [`${id}-${e}-or`]: 3 } : {}) });
  resoudre(A); A.liens.innerHTML = ''; A.zr.innerHTML = ''; maj(); $('#carnet').classList.add('fini'); $('#carnet .zdit').innerHTML = `<p class="bravo">${or ? 'Juste, du premier coup !' : 'C\'est juste !'}</p>`; A.zr.append(el('b', '', 'La rédaction'), el('div', 'red', R.red.map(t => `<p>${t}</p>`).join('')));
  A.suite = () => { corde(null); act = null; nuitC = S.nuit || 0; ranger(k, e); if (k == 8 && neufs) return dernierSuite(e); passer('ile'); if (!avant && enCarte(k)) son.jouer('couleur'); panneauIle(); };
  A.zr.append(bouton('Continuer', 'gros', A.suite)); $('#carnet').scrollTo({ top: 0 });
}
async function dernierSuite(e) { if (e < 3) { passer('ile'); await dire(DERNIER_MOT[e]); return commencer(8, e + 1); } await finale(); }

// ── La dernière nuit ───────────────────────────────────────────────────────
function allumer() { const s = PLAN[8].sites[2] || batir(8, 3), q = s.R.p; s.g.updateMatrixWorld(); FAIS.position.copy(s.g.localToWorld(new THREE.Vector3(q.hx - 5.3, q.H + .7, 0))); }   // le faisceau part de la lampe
async function finale() {
  passer('film'); const I = PLAN[8], p = I.places[2], x = I.x + p.x, z = I.z + p.z; nuitC = 1; allumer(); FAIS.visible = true; LUM.visible = true; son.nuit = 1; const a = p.a; const de = cp.clone(), vv = cv.clone(), A1 = new THREE.Vector3(x + cos(a) * 60, 20, z + sin(a) * 60), V1 = new THREE.Vector3(x, 8, z); dec = [0, 0]; cam.fov = 45;
  await temps(4, k => { const q = k * k * (3 - 2 * k); cp.lerpVectors(de, A1, q); cv.lerpVectors(vv, V1, q); }); son.jouer('lumiere'); await dire(FIN(P().err));
  const A2 = new THREE.Vector3(x + 120, 105, z + 75), V2 = new THREE.Vector3(x - 130, -10, z + 10); await temps(7, k => { const q = k * k * (3 - 2 * k); cp.lerpVectors(A1, A2, q); cv.lerpVectors(V1, V2, q); }); P().fin = 1; S.nuit = 1; garder(); xp({ fin: 30 }); await attendre(1.2);
  const d = feuille(`<h2>Signe ta carte</h2><p>Une carte juste porte le nom de la personne qui l'a mesurée.</p><form class="rep"><label class="champ"><input name="signature" maxlength="24" autocomplete="off" aria-label="Ta signature"></label><button class="gros">Signer</button></form>`, '', () => { ici = 8; bat.x = I.x - I.R * 1.35; bat.z = I.z + 30; bat.a = -1.9; passer('mer'); mot('L\'archipel est à toi. Il reste peut-être quelques étoiles à décrocher.'); }, 1); const i = d.querySelector('input'); i.value = S.sig || ''; d.querySelector('form').onsubmit = ev => { ev.preventDefault(); S.sig = i.value.trim(); garder(); const f0 = surFermer; surFermer = null; carte(); surFermer = f0; };
}

// ── Carte, journal, menu ───────────────────────────────────────────────────
function carte() {
  const fini = !!P().fin, svg = grandeCarte(P(), ouverte, faits, mode == 'mer' ? bat : null, fini ? S.sig ? `Carte juste, par ${S.sig.replace(/[<>&]/g, '')}` : 'Carte juste' : null), d = feuille(svg, 'carte'), p = el('div', 'pied', `<span>${nbCarte()} île${nbCarte() > 1 ? 's' : ''} sur 9 · ${nbOr()} étoile${nbOr() > 1 ? 's' : ''} sur 27${mode == 'mer' ? '<br>Touche une île pour y mettre le cap.' : ''}</span>`); p.append(bouton('Télécharger ma carte', '', telecharger)); d.append(p); son.jouer('page');
  d.querySelectorAll('.il[data-ile]').forEach(g => { const go = () => { if (mode != 'mer') return; const k = +g.dataset.ile; fermer(); mettreCap(k); S.bouge = 1; $('#aide').hidden = true; }; g.onclick = go; g.onkeydown = e => { if (e.key == 'Enter' || e.key == ' ') { e.preventDefault(); go(); } }; });
}
async function telecharger() {
  let s = $('#svgcarte').outerHTML; try { const u = new URL($('link[href*="patrick-hand"]').href), css = await (await fetch(u)).text(), F = [...css.matchAll(/@font-face\s*{[^}]*}/g)].map(m => m[0]).filter(b => /Patrick Hand/.test(b)); let ff = ''; for (const b of F) { const w = /url\(["']?([^"')]+)/.exec(b)?.[1]; if (!w) continue; const o = await (await fetch(new URL(w, u))).blob(), t = await new Promise(r => { const l = new FileReader(); l.onload = () => r(l.result); l.readAsDataURL(o); }); ff += b.replace(/url\([^)]*\)/, `url(${t})`); } s = s.replace('<style>', '<style>' + ff); } catch { }
  const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = 1760; c.height = 1900; c.getContext('2d').drawImage(i, 0, 0, 1760, 1900); c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'carte-de-l-archipel.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3); }); }; s = s.replace('<svg ', '<svg width="1760" height="1900" '); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
}
const page = (n, vide) => `<div class="page${vide ? ' vide' : ''}">${vide ? '<b>…</b>Cette page flotte encore quelque part, dans une bouteille.' : `<b>${JOURNAL[n][0]}</b>${JOURNAL[n][1]}`}</div>`;
function journal() { feuille(`<h2>Le journal d'Aristide</h2>${JOURNAL.map((_, n) => page(n, n >= P().bout.length)).join('')}`, '', menu); }
function menu() {
  const l = el('div', 'liste'), v = el('div', 'voiles'); VOILES.forEach((q, i) => { const b = bouton('', i == S.voile ? 'on' : '', () => { S.voile = i; garder(); BAT.voile.material.color.set(q.c); BAT.voile.material.emissive.set(q.c); menu(); }); b.style.background = '#' + q.c.toString(16).padStart(6, '0'); b.disabled = nbOr() < q.o; b.setAttribute('aria-label', `Voile ${i + 1}`); v.append(b); }); const pr = VOILES.find(q => q.o > nbOr());
  l.append(bouton('Reprendre', '', fermer), bouton(S.son ? 'Couper le son' : 'Remettre le son', '', () => { S.son = S.son ? 0 : 1; son.couper(!S.son); garder(); menu(); }), bouton(`Le journal d'Aristide (${P().bout.length} sur 8)`, '', journal)); if (P().fin) l.append(bouton(S.nuit ? 'Naviguer de jour' : 'Naviguer de nuit', '', () => { S.nuit = S.nuit ? 0 : 1; nuitC = S.nuit; son.nuit = S.nuit; garder(); fermer(); }));
  l.append(bouton(`Changer de classe (${S.n}e)`, '', () => { fermer(); memoriser(); accueil(); })); const a = el('a', '', 'Quitter vers Mathenlarge'); a.href = '../'; l.append(a); feuille([el('h2', '', 'Menu'), l, el('p', '', `<br><b>Ta voile</b>${pr ? `<br>Prochaine couleur : ${pr.o} étoiles. Une étoile, c'est un relevé juste du premier coup, sans piste.` : ''}`), v]);
}
$('#bcarte').onclick = carte; $('#bmenu').onclick = menu; $('#accoster').onclick = () => accoster(+$('#accoster').dataset.k); $('#cap').onclick = () => mettreCap(null);

// ── Les bouteilles : le coup d'œil ─────────────────────────────────────────
function ouvrirBouteille(b) {
  bat.v = 0; bat.cap = null; $('#cap').hidden = true; son.jouer('plouf'); const L3 = CORDES[S.n][b.n]; let j = 0;
  const poser = () => { const [t, v, a, z] = L3[j], d = feuille(`<h2>Une bouteille à la mer</h2><p>Pas de calcul : place ce nombre à l'œil sur la corde. (${j + 1} sur 3)</p><p class="gn">${t}</p><div class="corde" tabindex="0" role="slider" aria-label="Place du nombre" aria-valuemin="${a}" aria-valuemax="${z}"><i style="left:0"></i><i style="left:100%"></i>${a < 0 && z > 0 ? `<i style="left:${-a / (z - a) * 100}%"></i><s style="left:${-a / (z - a) * 100}%">0</s>` : ''}<s style="left:0">${f(a)}</s><s style="left:100%">${f(z)}</s><div class="cur" style="left:50%"></div></div><p class="mt" role="status">&nbsp;</p>`), c = d.querySelector('.corde'), u = c.querySelector('.cur'), m = d.querySelector('.mt'); let x = .5, fait = 0; const va = q => { if (fait) return; x = borne(q, 0, 1); u.style.left = x * 100 + '%'; c.setAttribute('aria-valuenow', f(a + x * (z - a), 1)); }, pt = ev => { const r = c.getBoundingClientRect(); va((ev.clientX - r.left) / r.width); }; c.onpointerdown = ev => { c.setPointerCapture(ev.pointerId); pt(ev); c.onpointermove = pt; }; c.onpointerup = () => c.onpointermove = null; c.onkeydown = ev => { if (ev.key == 'ArrowLeft') va(x - .02); if (ev.key == 'ArrowRight') va(x + .02); };
    const go = bouton('Lâcher ici', 'gros', () => { if (!fait) { fait = 1; const e = abs(a + x * (z - a) - v) / (z - a), r = el('div', 'vrai'); r.style.left = (v - a) / (z - a) * 100 + '%'; r.dataset.v = Number.isInteger(+v.toFixed(4)) || abs(v * 1000 % 1) < 1e-6 ? f(v) : '≈ ' + f(v, 2); c.append(r); m.textContent = e < .025 ? 'Pile dessus ! Quel œil.' : e < .07 ? 'Tout près. Bien vu.' : `C'était un peu plus à ${x * (z - a) + a < v ? 'droite' : 'gauche'}.`; son.jouer(e < .07 ? 'cloche' : 'pose'); go.textContent = j < 2 ? 'Nombre suivant' : 'Ouvrir la bouteille'; return; } j++; if (j < 3) return poser(); P().bout.push(b.n); b.m.visible = false; garder(); xp({ [`bouteille-${b.n}`]: 3 }); son.jouer('page'); feuille(`<h2>Une page du journal</h2>${page(P().bout.length - 1)}`); }); d.append(go); surFermer = () => { if (!P().bout.includes(b.n)) { bat.x -= sin(bat.a) * 14; bat.z -= cos(bat.a) * 14; } }; };
  poser();
}

// ── Accueil ────────────────────────────────────────────────────────────────
const memoriser = () => { if (S.n) { P().bat = [Math.round(bat.x), Math.round(bat.z), +bat.a.toFixed(2)]; garder(); } };
function accueil() { passer('titre'); $('#accueil').hidden = false; majAccueil(); }
function majAccueil() { document.querySelectorAll('.cl button').forEach(b => { b.classList.toggle('on', +b.dataset.n == S.n); b.setAttribute('aria-pressed', +b.dataset.n == S.n); }); $('#jouer').disabled = !S.n; const deja = S.n && Object.keys(P().faits).length; $('#jouer').textContent = deja || S.n && P().vus.length ? 'Reprendre la mer' : 'Prendre la mer'; $('#accueil .pt').textContent = deja ? `${nbCarte()} île${nbCarte() > 1 ? 's' : ''} sur 9 redessinée${nbCarte() > 1 ? 's' : ''}` : ''; repeindre(); }
document.querySelectorAll('.cl button').forEach(b => b.onclick = () => { S.n = +b.dataset.n; garder(); viderSites(); majAccueil(); son.jouer('touche'); });
$('#jouer').onclick = async () => {
  $('#accueil').hidden = true; const q = P().bat; [bat.x, bat.z, bat.a] = q || [40, 112, 2.8]; bat.v = 0; toutXp(); faireEtiquettes(); nuitC = S.nuit && P().fin ? 1 : 0; LUM.visible = FAIS.visible = !!P().fin; son.nuit = nuitC; if (P().fin) { allumer(); }
  passer('mer'); if (!P().vus.includes('intro')) { await attendre(1.4); await dire(INTRO); P().vus.push('intro'); garder(); } $('#aide').textContent = TACTILE ? 'Glisse ton doigt sur la mer pour naviguer, ou touche le nom d\'une île.' : 'Navigue avec les flèches du clavier, ou clique sur le nom d\'une île.'; $('#aide').hidden = !!S.bouge;
};

// ── Gestes et clavier ──────────────────────────────────────────────────────
const toile = $('#toile'); toile.addEventListener('pointerdown', e => { if (mode == 'mer' && !B.classList.contains('panneau')) { stick.on = 1; stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; stick.x = stick.y = 0; toile.setPointerCapture(e.pointerId); const m = $('#manche'); m.hidden = false; m.style.left = e.clientX + 'px'; m.style.top = e.clientY + 'px'; m.firstChild.style.transform = ''; } if (mode == 'releve') { stick.on = 2; stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; toile.setPointerCapture(e.pointerId); } });
toile.addEventListener('pointermove', e => { if (!stick.on || e.pointerId != stick.id) return; if (stick.on == 2) { tourne.a = borne(tourne.a - (e.clientX - stick.ox) * .004, -.65, .65); tourne.e = borne(tourne.e + (e.clientY - stick.oy) * .004, -.12, .6); stick.ox = e.clientX; stick.oy = e.clientY; return; } let x = (e.clientX - stick.ox) / 52, y = (e.clientY - stick.oy) / 52; const n = hypot(x, y); if (n > 1) { x /= n; y /= n; } stick.x = x; stick.y = y; $('#manche i').style.transform = `translate(${x * 40}px,${y * 40}px)`; });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) toile.addEventListener(n, e => { if (e.pointerId == stick.id) { stick.on = 0; stick.x = stick.y = 0; $('#manche').hidden = true; } });
addEventListener('keydown', e => { if (e.target.tagName == 'INPUT') { if (e.key == 'Escape') e.target.blur(); return; } if (suivante && !$('#bulle').hidden && (e.key == 'Enter' || e.key == ' ')) { e.preventDefault(); if (!e.repeat) suivante(); return; } if (e.key == 'Escape') { if (!$('#feuille').hidden) { if (!$('#feuille .fermer').hidden) fermer(); } else if (mode == 'releve') quitter(); else if (mode == 'ile' && $('#ile')) partir(); else if (mode == 'mer') menu(); return; } if (mode == 'mer' && !B.classList.contains('panneau')) { if (/^Arrow/.test(e.code)) e.preventDefault(); touches[e.code] = 1; if (e.key == 'Enter' && e.target == B && !$('#accoster').hidden) accoster(+$('#accoster').dataset.k); } });
addEventListener('keyup', e => { touches[e.code] = 0; }); addEventListener('blur', () => { for (const k in touches) touches[k] = 0; });
addEventListener('pagehide', () => { if (mode == 'mer') memoriser(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && mode == 'mer') memoriser(); });
son.couper(!S.son); for (const n of ['pointerdown', 'keydown']) addEventListener(n, son.reveiller); window.mlSonAuLancement?.(son.reveiller);

// ── La boucle ──────────────────────────────────────────────────────────────
let avant = 0, sauve = 0; function boucle(t) {
  requestAnimationFrame(boucle); const brut = (t - avant) / 1000; avant = t; if (document.hidden) return; const dt = min(.05, brut || .016) * vite;
  // la netteté s'adapte à l'appareil
  if (brut < .5) { lent += brut; if (++nb >= 45) { const m = lent / nb; if (m > .027 && ratio > .6 && T > 2) { if (monte) plafond = ratio * .95; ratio = max(.6, ratio * .82); monte = bien = 0; taille(); } else if (m < .0185 && ratio * 1.12 <= plafond) { if (++bien > 5) { ratio *= 1.12; bien = 0; monte = 1; taille(); } } else bien = 0; lent = nb = 0; } }
  T += dt / (vite > 1 ? vite : 1); MER.t.value = DOUX ? T * .4 : T; const L0 = taches; taches = []; for (const q of L0) { q.t += dt; const k = min(1, q.t / q.s); q.fn(k); if (k < 1) taches.push(q); else q.ok(); }
  nuit += (nuitC - nuit) * min(1, dt * .7); if (abs(nuit - MER.nuit.value) > .002) { CIEL.nuit(nuit); LUM.material.opacity = nuit; FAIS.children.forEach(m => m.material.opacity = nuit * .2); } if (FAIS.visible) FAIS.rotation.y = T * .45;
  if (mode == 'mer' && !B.classList.contains('panneau')) { naviguer(dt); if ((sauve += dt) > 6) { sauve = 0; memoriser(); } }
  PLAN.forEach((I, k) => { onde(I, k, dt); const D = hypot(I.x - (mode == 'titre' ? 0 : bat.x), I.z - (mode == 'titre' ? 0 : bat.z)); if (S.n && ouverte(k)) { if (D < 170) { const e = [1, 2, 3].find(e => !I.sites[e - 1]); if (e) batir(k, e); } else if (D > 260 && I.sites[0] && ici != k) [1, 2, 3].forEach(e => oter(k, e)); } I.maille.visible = k < 8 || !!P().ouvert; });
  son.richesse = nbCarte() / 9; CIEL.azur(son.richesse ** .6); poserBateau(dt); viser(dt); CIEL.dome.position.copy(cam.position); CIEL.nuages.rotation.y = T * .0035; if (mode == 'mer') poserEtiquettes(); if (mode == 'releve') poserPiquets(); rendu.render(scene, cam);
}
faireEtiquettes(); accueil(); taille(); rapide = 99; viser(1); rapide = 3; requestAnimationFrame(boucle);
window.__archipel = { S, P, bat, PLAN, get act() { return act; }, get mode() { return mode; }, set vite(v) { vite = v; }, get ratio() { return ratio; }, set ratio(v) { ratio = v; taille(); }, rendu, commencer: (k, e) => { ici = k; bat.x = PLAN[k].x + cos(PLAN[k].places[e - 1].a) * PLAN[k].R * 1.5; bat.z = PLAN[k].z + sin(PLAN[k].places[e - 1].a) * PLAN[k].R * 1.5; $('#accueil').hidden = true; corde(null); act = null; taches = []; commencer(k, e); }, accoster, finale, naviguer, mettreCap, cp, cv, batir, repeindre, faireEtiquettes, passer, ouvrirBouteille: n => ouvrirBouteille(BOUT[n]), direct() { rapide = 99; viser(1); } };
