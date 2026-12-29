import * as THREE from 'three';
import { Rendu } from './rendu.js';
import * as W from './mondes.js';
const $ = i => document.getElementById(i), essai = new URLSearchParams(location.search);
const doigt = matchMedia('(pointer:coarse)').matches, calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
$('cmd').textContent = doigt ? 'Pouce gauche pour marcher, pouce droit pour regarder.' : 'Z Q S D ou les flèches pour marcher, la souris pour regarder.';
const canvas = $('vue'); let R;
try { R = new Rendu(canvas); } catch (e) { $('entrer').textContent = 'La 3D n’est pas disponible sur cet appareil'; throw e; }
const cam = new THREE.PerspectiveCamera(62, 1, .06, 1200); cam.rotation.order = 'YXZ';
const j = { x: W.px(5), z: 5, lacet: 0, tangage: .02, v: new THREE.Vector2(), pas: 0, bal: 0 }; let ici = 0, joue = false, fini = false, mondes, temps = 0, voile = 1;
const petit = doigt && Math.min(innerWidth, innerHeight) < 600; R.msaa = petit ? 2 : 4;
function dims() { cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < .8 ? 74 : 62; cam.updateProjectionMatrix(); R.taille(innerWidth, innerHeight, Math.min(devicePixelRatio, petit ? 1.25 : 1.5)); }
addEventListener('resize', dims); dims();

// ---- son
let ac, gains = {}, muet = false; const buf = {};
async function sons() {
  ac = new (window.AudioContext || window.webkitAudioContext)(); const maitre = gains.maitre = ac.createGain(); maitre.connect(ac.destination);
  const lire = async n => buf[n] = await ac.decodeAudioData(await (await fetch(`sons/${n}.mp3`)).arrayBuffer());
  await Promise.all(['sentier', 'hangar', 'vent', 'pas-1', 'pas-2', 'pas-3', 'pas-4'].map(n => lire(n).catch(() => { })));
  for (const n of ['sentier', 'hangar', 'vent']) if (buf[n]) { const s = ac.createBufferSource(), g = gains[n] = ac.createGain(); g.gain.value = 0; s.buffer = buf[n]; s.loop = true; s.connect(g).connect(maitre); s.start(); } ambiance();
}
const ambiance = () => { if (!ac) return; const c = [[.55, 0, .16], [.6, 0, .05], [0, .7, 0], [0, .8, .05]][ici];['sentier', 'hangar', 'vent'].forEach((n, i) => gains[n]?.gain.setTargetAtTime(c[i], ac.currentTime, 1.3)); };
function bruit(n, v, r = 1) { if (!buf[n]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; s.playbackRate.value = r; g.gain.value = v; s.connect(g).connect(gains.maitre); s.start(); }
function cloche(f, v = .05, d = 1.6) { if (!ac) return; const t = ac.currentTime; for (const [m, a] of [[1, 1], [2.76, .35], [5.4, .12]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(v * a, t); g.gain.exponentialRampToValueAtTime(1e-4, t + d / m); o.connect(g).connect(gains.maitre); o.start(); o.stop(t + d); } }
$('son').onclick = () => { muet = !muet; gains.maitre?.gain.setTargetAtTime(muet ? 0 : 1, ac.currentTime, .1); $('son').textContent = muet ? 'Remettre le son' : 'Couper le son'; canvas.focus(); };
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });

// ---- commandes
const t = new Set(); const DIR = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
addEventListener('keydown', e => { if (!joue || e.ctrlKey || e.metaKey || e.altKey) return; if (DIR[e.code]) { t.add(e.code); if (e.target.tagName !== 'BUTTON' || e.code.startsWith('Arrow')) e.preventDefault(); } if ((e.code === 'KeyE' || (e.code === 'Space' && e.target === canvas)) && !e.repeat) { e.preventDefault(); agir(); } });
addEventListener('keyup', e => t.delete(e.code)); addEventListener('blur', () => t.clear());
const tourner = (dx, dy, k) => { j.lacet -= dx * k; j.tangage = Math.max(-1.2, Math.min(1.2, j.tangage - dy * k)); };
const doigts = new Map(); let manche = null, depart = null;
canvas.addEventListener('pointerdown', e => {
  if (!joue) return; canvas.focus(); depart = [e.clientX, e.clientY, performance.now()];
  if (e.pointerType === 'mouse') { if (document.pointerLockElement === canvas) { if (vise) agir(); } else { try { canvas.requestPointerLock()?.catch?.(() => { }); } catch { } doigts.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); } return; }
  canvas.setPointerCapture(e.pointerId); if (!manche && e.clientX < innerWidth * .45) { manche = { id: e.pointerId, x: e.clientX, y: e.clientY, a: 0, b: 0 }; $('manche').hidden = false; $('manche').style.left = e.clientX + 'px'; $('manche').style.top = e.clientY + 'px'; $('manche').firstElementChild.style.transform = ''; } else doigts.set(e.pointerId, [e.clientX, e.clientY]);
});
canvas.addEventListener('pointermove', e => {
  if (!joue) return; if (document.pointerLockElement === canvas) { if (Math.abs(e.movementX) < 300) tourner(e.movementX, e.movementY, .0021); return; }
  if (manche?.id === e.pointerId) { let a = (e.clientX - manche.x) / 50, b = (e.clientY - manche.y) / 50; const n = Math.hypot(a, b); if (n > 1) { a /= n; b /= n; } manche.a = a; manche.b = -b; $('manche').firstElementChild.style.transform = `translate(${a * 40}px,${b * 40}px)`; return; }
  const d = doigts.get(e.pointerId); if (d) { tourner(e.clientX - d[0], e.clientY - d[1], .0048); doigts.set(e.pointerId, [e.clientX, e.clientY]); }
});
const leve = e => { if (manche?.id === e.pointerId) { manche = null; $('manche').hidden = true; } doigts.delete(e.pointerId); }; canvas.addEventListener('pointerup', leve); canvas.addEventListener('pointercancel', leve);

// ---- gestes et textes
let vise = null, minuteries = [];
const apres = (s, f) => minuteries.push(setTimeout(f, s * 1000));
function titre(n, p) { const e = $('nom'); minuteries.forEach(clearTimeout); minuteries = []; e.className = ''; apres(.7, () => { e.children[0].textContent = n; e.children[1].textContent = p; e.className = 'a'; }); apres(2.6, () => e.className = 'a b'); apres(10.5, () => e.className = ''); }
let aideT; function aide(x, s = 7) { const e = $('aide'); clearTimeout(aideT); e.textContent = x; e.hidden = false; e.style.opacity = 1; aideT = setTimeout(() => { e.style.opacity = 0; }, s * 1000); }
const vus = new Set();
function arrive(i) {
  ici = i; ambiance(); if (i === 1 || i === 2) cloche(i === 1 ? 392 : 220, .06, 3);
  if (vus.has(i)) return; vus.add(i);
  if (i === 1) titre('Ada Lovelace', '1843. Elle imagine qu’une machine à calculer pourrait un jour tisser des motifs d’algèbre, comme un métier à tisser fait naître des fleurs.');
  if (i === 2) titre('Marie Curie', '1902. Dans un hangar qui prend l’eau, elle a traité des tonnes de minerai pour obtenir un dixième de gramme de sel de radium.');
}
function chercher() {
  vise = null; const f = new THREE.Vector3(-Math.sin(j.lacet) * Math.cos(j.tangage), Math.sin(j.tangage), -Math.cos(j.lacet) * Math.cos(j.tangage)); let best = .80;
  const voir = (p, dm, o) => { const d = p.clone().sub(cam.position), n = d.length(); if (n > dm) return; const c = d.normalize().dot(f); if (c > best) { best = c; vise = o; } };
  const [, A, C] = mondes; A.cartes.forEach(m => m.userData.vise = false);
  if (ici === 1) A.cartes.forEach((m, i) => voir(m.position, 3.1, { i, txt: `Donner « ${W.CARTES[i].titre} » à la machine`, f() { A.jouer(i, temps); cloche(523, .05); j.lacet = Math.atan2(Math.sin(j.lacet), Math.cos(j.lacet)); vol = { fin: temps + [8.5, 10.5, 12.5][i] }; aide('La machine suit la carte, ligne par ligne.', 6); } }));
  if (ici === 2) { best = .5; voir(C.lampe, 3.9, C.eteinte ? { txt: 'Rallumer la lampe', f() { C.rallumer(temps); } } : { txt: 'Souffler la lampe', f() { C.souffler(temps); bruit('vent', .5, 2.2); gains.hangar?.gain.setTargetAtTime(.12, ac.currentTime, .2); setTimeout(ambiance, 4200); apres(9.5, () => titre('Ça brille tout seul', 'La lumière ne vient ni du feu, ni du soleil. Elle vient de la matière elle-même. Personne ne savait encore combien ces rayons étaient dangereux.')); } }); }
  if (vise?.i !== undefined) A.cartes[vise.i].userData.vise = true;
  if (vol) vise = null; $('geste').hidden = !vise || !joue || fini; if (vise && ici === 1) $('nom').className = ''; if (vise) $('geste').children[1].textContent = vise.txt;
}
function agir() { if (vise && joue && !fini) vise.f(); }
$('geste').onclick = () => { agir(); canvas.focus(); };

// ---- marche
let tPas = 0, vol = null, haut = 0; // vol : le regard s'élève pour voir le dessin entier
function marcher(dt) {
  let a = 0, b = 0; for (const k of t) { a += DIR[k][0]; b += DIR[k][1]; } if (manche) { a += manche.a; b += manche.b; } if (!joue || fini) a = b = 0; const n = Math.hypot(a, b); if (n > 1) { a /= n; b /= n; }
  if (ici !== 1) { vol = null; haut = 0; }
  if (vol) { if (temps > vol.fin || (n > .3 && temps > vol.fin - 8)) vol = null; else a = b = 0; }
  haut += ((vol ? 1 : 0) - haut) * (1 - Math.exp(-dt * 1.5)); if (haut < .002) haut = 0;
  const v = 2.75, s = Math.sin(j.lacet), c = Math.cos(j.lacet), tx = (a * c - b * s) * v, tz = (-a * s - b * c) * v, k = 1 - Math.exp(-dt * 8); j.v.x += (tx - j.v.x) * k; j.v.y += (tz - j.v.y) * k;
  const z0 = j.z; let x = j.x + j.v.x * dt, z = j.z + j.v.y * dt; const w = mondes[ici];
  // bords du passage : on glisse sans se cogner
  const large = l => { const m = Math.min(...W.CADRES.map((q, i) => (i === ici || i === ici - 1) ? Math.abs(z - q.z) : 99)); return m < 2.5 ? Math.max(.95, l * m / 2.5) : l; };
  if (ici !== 2) { const l = large(w.limites[1]), ax = W.px(z); x = Math.max(ax - l, Math.min(ax + l, x)); } else x = Math.max(-2.45, Math.min(2.45, x));
  if (w.bloc) [x, z] = w.bloc(x, z);
  z = Math.min(z, 9);
  for (const [i, q] of W.CADRES.entries()) if ((i === ici && z < q.z + .25) || (i === ici - 1 && z > q.z - .25)) { // au seuil d'un cadre
    const ferme = i === 2 && !mondes[2].ouvert && ici === 2, dedans = Math.abs(x - W.px(q.z)) < q.l / 2 - .22; if (ferme || (!dedans && Math.abs(j.x - W.px(q.z)) >= q.l / 2 - .22)) { z = i === ici ? q.z + .25 : q.z - .25; } else x = Math.max(W.px(q.z) - q.l / 2 + .24, Math.min(W.px(q.z) + q.l / 2 - .24, x));
    if (ferme && !mondes[2].eteinte && !vus.has('ind')) { vus.add('ind'); aide('Ce cadre reste noir… comme s’il attendait la nuit.', 6); }
    if (i === ici && z0 >= q.z && z < q.z) { arrive(ici + 1); break; } if (i === ici - 1 && z0 <= q.z && z > q.z) { arrive(ici - 1); break; }
  }
  if (ici === 3) z = Math.max(z, -132);
  const d = Math.hypot(x - j.x, z - j.z); j.x = x; j.z = z; j.pas = d / Math.max(dt, 1e-3) / v; tPas += d; if (tPas > 1.45) { tPas = 0; if (ici < 3) bruit('pas-' + (1 + Math.random() * 4 | 0), ici === 2 ? .20 : .09, ici === 2 ? .8 : 1.05 + Math.random() * .1); }
  j.bal += d * 2.17; const am = calme ? 0 : .022 * Math.min(1, j.pas); const e = haut * haut * (3 - 2 * haut); cam.position.set(j.x * (1 - e), 1.64 + Math.sin(j.bal * 2) * am + e * 8.2, j.z + e * 1.5); cam.rotation.set(j.tangage * (1 - e) - .80 * e, j.lacet * (1 - e), calme ? 0 : Math.sin(j.bal) * am * .12);
  if (ici === 3 && j.z < -121 && !fini) { fini = true; document.exitPointerLock?.(); $('fin').classList.add('la'); $('fin').setAttribute('aria-hidden', 'false'); $('son').hidden = false; }
}
$('refaire').onclick = () => { fini = false; $('fin').classList.remove('la'); $('fin').setAttribute('aria-hidden', 'true'); voile = 1; j.x = W.px(5); j.z = 5; j.lacet = 0; j.tangage = .02; mondes[2].rallumer(-99); vus.clear(); ici = 0; ambiance(); canvas.focus(); };

// ---- image
const melange = { expo: 1, halo: .5, seuil: 1, sature: 1, teinte: [1, 1, 1] };
function dessiner(dt) {
  const w = mondes[ici]; let q = null, la = null; const f = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
  for (const [i, c] of W.CADRES.entries()) { if (i !== ici && i !== ici - 1) continue; if (i === 2 && ici === 2 && !mondes[2].ouvert) continue; const dz = c.z - j.z, d = Math.abs(dz); // cadre visible ?
    const devant = [-1.4, 0, 1.4].some(o => { const p = new THREE.Vector3(W.px(c.z) + o, 1.5, c.z).sub(cam.position).normalize(); return p.dot(f) > .35; }) || d < 1.6; if (devant && (!q || d < Math.abs(q.z - j.z))) { q = c; la = mondes[i === ici ? ici + 1 : ici - 1]; } }
  for (const m of new Set([w, la])) m?.maj?.(temps, dt, j.pas, j);
  const k = 1 - Math.exp(-dt * 2.2), l = w.look; for (const p of ['expo', 'halo', 'seuil', 'sature']) melange[p] += (l[p] - melange[p]) * k; melange.teinte = melange.teinte.map((v, i) => v + (l.teinte[i] - v) * k);
  voile = Math.max(0, voile - dt * .6); R.mZ.uniforms.voile.value = voile; R.image(cam, w, la, q, melange, temps);
}
// la finesse de l'image s'adapte à la machine
let cumul = 0, nb = 0; function adapter(ms) { cumul += ms; if (++nb < 50) return; const m = cumul / nb; cumul = nb = 0; const e = R.echelle; if (m > 27 && e > .5) R.echelle = Math.max(.5, e * .82); else if (m < 14 && e < 1) R.echelle = Math.min(1, e * 1.12); R.loin = .4 + 1.2 * (R.echelle - .5); if (R.echelle !== e) dims(); }
let der = 0; function boucle(ms) { const b = ms - der; der = ms; const dt = Math.min(.05, b / 1000); temps += dt; marcher(dt); chercher(); if (!joue) { j.lacet = .10 * Math.sin(temps * .15); } dessiner(dt); if (b < 250 && !document.hidden) adapter(b); requestAnimationFrame(boucle); }

await document.fonts.load('500 40px Cormorant'); await document.fonts.load('italic 500 40px Cormorant');
await W.charger(p => $('entrer').textContent = `Le décor se prépare… ${Math.round(p * 100)} %`).catch(e => { $('entrer').textContent = 'Le décor n’a pas pu être chargé. Recharge la page.'; throw e; });
const etape = async (n, f) => { $('entrer').textContent = n; await new Promise(r => setTimeout(r, 30)); return f(); };
mondes = [await etape('L’herbe pousse…', W.sentier), await etape('La machine se monte…', W.ada), await etape('On allume la lampe…', W.curie), await etape('Les étoiles se lèvent…', W.suite)]; W.environnements(R.r, mondes);
Object.assign(melange, structuredClone({ ...mondes[0].look })); $('entrer').textContent = 'Entrer'; $('entrer').disabled = false;
$('entrer').onclick = () => { joue = true; j.lacet = 0; $('accueil').style.opacity = 0; $('accueil').style.pointerEvents = 'none'; setTimeout(() => $('accueil').hidden = true, 1400); $('son').hidden = false; canvas.focus(); sons(); if (!doigt) { try { canvas.requestPointerLock()?.catch?.(() => { }); } catch { } } aide(doigt ? 'Pouce gauche pour marcher, pouce droit pour regarder.' : 'Avance vers le cadre doré : Z ou la flèche du haut. La souris fait tourner le regard.', 8); };
if (essai.has('essai')) { window.E = { get haut() { return haut; }, titre, voile() { $('accueil').hidden = false; $('accueil').style.opacity = 1; }, j, cam, mondes, R, W, get ici() { return ici; }, set ici(v) { ici = v; }, melange, dessiner, marcher, chercher, t, agir, arrive, avance(s, n = 20) { for (let i = 0; i < n; i++) { temps += s / n; marcher(s / n); chercher(); for (const m of mondes) m.maj?.(temps, s / n, j.pas, j); } }, vue(i, x, z, l = 0, ta = 0) { ici = i; j.x = x; j.z = z; j.lacet = l; j.tangage = ta; j.v.set(0, 0); marcher(1e-4); Object.assign(melange, structuredClone({ ...mondes[i].look })); voile = 0; chercher(); dessiner(1e-4); }, jouer() { joue = true; $('accueil').hidden = true; }, get temps() { return temps; } }; } else requestAnimationFrame(boucle);
window.PRET = 1;
