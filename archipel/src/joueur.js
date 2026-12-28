// Les commandes (clavier, souris, doigts), la marche, le saut et la caméra.
import * as THREE from 'three'; import { pince, melange } from './terrain.js';
const TOUCHES = new Set(), $ = s => document.querySelector(s); export const manette = { x: 0, y: 0, saute: 0, libre: true };
export const CAM = { a: 0, p: .32, d: 7.2, x: 0, y: 3, z: 30, main: 0, plan: null, secousse: 0, vise: new THREE.Vector3(), viseur: 0 };
export function commandes(toile, { action, carnet, sauter }) {
  addEventListener('keydown', e => { if (e.target.tagName == 'INPUT') return; if (e.repeat) { if (/Arrow|Space/.test(e.code)) e.preventDefault(); return; } TOUCHES.add(e.code); if (!manette.libre) return; if (e.code == 'Space') { e.preventDefault(); sauter(); } if (e.code == 'KeyE' || e.code == 'Enter') { if (e.code == 'Enter' && e.target.tagName == 'BUTTON') return; e.preventDefault(); action(); } if (e.code == 'KeyC' || e.code == 'Tab') { e.preventDefault(); carnet(); } });
  addEventListener('keyup', e => TOUCHES.delete(e.code)); addEventListener('blur', () => TOUCHES.clear());
  let baton = null, reg = null, doigts = {}; const B = $('#baton'), R = 52;
  toile.addEventListener('pointerdown', e => { if (e.button > 0 && e.pointerType == 'mouse' && e.button != 2) return; try { toile.setPointerCapture(e.pointerId); } catch { } const tact = e.pointerType != 'mouse'; if (tact && manette.libre && !baton && e.clientX < innerWidth * .5 && e.clientY > innerHeight * .3) { baton = { id: e.pointerId, x: e.clientX, y: e.clientY }; B.hidden = false; B.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; B.firstElementChild.style.transform = ''; } else { doigts[e.pointerId] = [e.clientX, e.clientY]; reg ??= e.pointerId; } });
  toile.addEventListener('pointermove', e => {
    if (baton?.id == e.pointerId) { let x = e.clientX - baton.x, y = e.clientY - baton.y; const d = Math.hypot(x, y); if (d > R) { x *= R / d; y *= R / d; } B.firstElementChild.style.transform = `translate(${x}px,${y}px)`; manette.x = x / R; manette.y = y / R; return; }
    const D = doigts[e.pointerId]; if (!D) return; const L = Object.keys(doigts); if (L.length == 2) { const o = doigts[L.find(k => k != e.pointerId)], a = Math.hypot(D[0] - o[0], D[1] - o[1]), b = Math.hypot(e.clientX - o[0], e.clientY - o[1]); CAM.d = pince(CAM.d * a / b, 3.5, 12); } else if (reg == e.pointerId) { const k = e.pointerType == 'mouse' ? .0052 : .0075, f = CAM.viseur ? .35 : 1; CAM.a -= (e.clientX - D[0]) * k * f; CAM.p = pince(CAM.p + (e.clientY - D[1]) * k * .75 * f, CAM.viseur ? -1.2 : -.35, 1.25); CAM.main = 2.2; } D[0] = e.clientX; D[1] = e.clientY; });
  const fin = e => { if (baton?.id == e.pointerId) { baton = null; B.hidden = true; manette.x = manette.y = 0; } delete doigts[e.pointerId]; if (reg == e.pointerId) reg = null; }; toile.addEventListener('pointerup', fin); toile.addEventListener('pointercancel', fin);
  toile.addEventListener('contextmenu', e => e.preventDefault()); toile.addEventListener('wheel', e => { e.preventDefault(); CAM.d = pince(CAM.d * (1 + e.deltaY * .0011), 3.5, 13); }, { passive: false });
}
export function lireManette() { const t = c => TOUCHES.has(c); let x = manette.x + (t('KeyD') || t('ArrowRight') ? 1 : 0) - (t('KeyA') || t('ArrowLeft') ? 1 : 0), y = manette.y + (t('KeyS') || t('ArrowDown') ? 1 : 0) - (t('KeyW') || t('ArrowUp') ? 1 : 0); const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } return [x, y, Math.min(1, d)]; }

// Le monde vu par les pieds. SOLS : planchers mobiles {dans(x,z), y}, COLL : ronds, MURS : rectangles [x0,z0,x1,z1,y0,y1] ou fonctions
export function faireMonde(TR, COLL) {
  const W = { TR, COLL, SOLS: [], MURS: [], sol(x, z, y) { let h = TR.base(x, z); for (const s of W.SOLS) { if (s.actif === false || !s.dans(x, z)) continue; const q = typeof s.y == 'function' ? s.y(x, z) : s.y; if (q <= y + .6 && q > h) h = q; } return h; },
    bloque(x, z, y, r = .32) { if (W.sol(x, z, y) > y + .6) return true; for (const c of COLL) if (y < c[4] && y > c[3] - 1 && Math.hypot(x - c[0], z - c[1]) < c[2] + r) return true; for (const m of W.MURS) if (typeof m == 'function' ? m(x, z, y, r) : x > m[0] - r && x < m[2] + r && z > m[1] - r && z < m[3] + r && y > m[4] - 1.2 && y < m[5]) return true; return false; } };
  return W;
}
export function marcher(J, W, dt) {
  let [mx, my, f] = manette.libre && !J.fige ? lireManette() : [0, 0, 0]; const vmax = J.monture ? 10.5 : J.porte ? 4.1 : J.vase ? 2.4 : 6.1, a = CAM.a; if (f < .12) f = 0;
  const vx = (mx * Math.cos(a) + my * Math.sin(a)) * vmax, vz = (-mx * Math.sin(a) + my * Math.cos(a)) * vmax, k = Math.min(1, dt * (J.auSol ? 13 : 4)); J.vx = melange(J.vx, f ? vx : 0, k); J.vz = melange(J.vz, f ? vz : 0, k); const v = Math.hypot(J.vx, J.vz);
  if (f && v > .3) J.cap = Math.atan2(J.vx, J.vz);
  const n = Math.max(1, Math.ceil(v * dt / .22)); for (let i = 0; i < n; i++) { const dx = J.vx * dt / n, dz = J.vz * dt / n, dedansDeja = W.bloque(J.x, J.z, J.y); if (dedansDeja) { J.x += dx; J.z += dz; if (W.sol(J.x, J.z, J.y) > J.y + .6) J.x -= dx, J.z -= dz; continue; } if (!W.bloque(J.x + dx, J.z + dz, J.y)) { J.x += dx; J.z += dz; } else if (!W.bloque(J.x + dx, J.z, J.y)) { J.x += dx; J.z += dz * .0; } else if (!W.bloque(J.x, J.z + dz, J.y)) J.z += dz; else { let ok = 0; for (const s of [.7, -.7, 1.2, -1.2]) { const c = Math.cos(s), q = Math.sin(s), ex = dx * c - dz * q, ez = dx * q + dz * c; if (!W.bloque(J.x + ex, J.z + ez, J.y)) { J.x += ex * .8; J.z += ez * .8; ok = 1; break; } } if (!ok) break; } }
  const s = W.sol(J.x, J.z, J.y), av = J.auSol; J.vy -= 21 * dt; J.y += J.vy * dt; J.auSol = false; if (J.y <= s || (av && J.vy <= 0 && J.y - s < .45)) { if (!av && J.vy < -7) J.atterrit?.(-J.vy); J.y = s; J.vy = 0; J.auSol = true; J.air = 0; } else J.air = (J.air || 0) + dt; if (av && !J.auSol && J.vy < 0) J.vy = Math.min(0, J.vy);
  if (J.auSol && J.y > .6 && s == W.TR.base(J.x, J.z)) { J.sur = [J.x, J.y, J.z]; }
  return v;
}
// Cadrer une liste de points (CAM.plan.points) dans la place que le panneau laisse libre : on décale l'image, et on recule s'il le faut
const DC = { z: 1, x: 0, y: 0 }, VC = new THREE.Vector3();
function cadrage(cam, dt, portrait) {
  const L = CAM.plan?.points?.(), W = innerWidth, H = innerHeight; let z = 1, ox = 0, oy = 0;
  if (L?.length) {
    cam.clearViewOffset(); cam.zoom = 1; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of L) { VC.copy(p).project(cam); x0 = Math.min(x0, VC.x); x1 = Math.max(x1, VC.x); y0 = Math.min(y0, VC.y); y1 = Math.max(y1, VC.y); }
    const D = $('#cadran'), B = $('#bulle'), X = $('#choix'), r = !D.hidden ? D.getBoundingClientRect() : portrait && !X.hidden ? X.getBoundingClientRect() : portrait && !B.hidden && B.getBoundingClientRect(), bx = 1 - (!portrait && r ? (W - r.left) / W * 2 : 0), by = -1 + (portrait && r ? (H - r.top) / H * 2 : 0), mx = 60 / W * 2, my = 44 / H * 2; const fx0 = -1 + mx, fx1 = bx - mx, fy0 = by + my, fy1 = 1 - my * 1.3;
    z = Math.max(.35, Math.min(CAM.plan.max || 1.25, (fx1 - fx0) / Math.max(.01, x1 - x0), (fy1 - fy0) / Math.max(.01, y1 - y0))); ox = (fx0 + fx1) / 2 - (x0 + x1) / 2 * z; oy = (fy0 + fy1) / 2 - (y0 + y1) / 2 * z;
  }
  DC.z = fin(DC.z, z, 5, dt); DC.x = fin(DC.x, ox, 5, dt); DC.y = fin(DC.y, oy, 5, dt); if (CAM.plan?.sec) { DC.z = 1; DC.x = DC.y = 0; CAM.plan.sec = 0; } cam.zoom = DC.z; if (Math.abs(DC.x) + Math.abs(DC.y) > .002) cam.setViewOffset(1000 * cam.aspect, 1000, -DC.x * 500 * cam.aspect, DC.y * 500, 1000 * cam.aspect, 1000); else if (cam.view?.enabled) cam.clearViewOffset();
}
// ── La vue est-elle libre ? ────────────────────────────────────────────────
// gene : 0 si, depuis c, on voit tous les points P. Sinon, plus c'est bouché, plus c'est grand. Une caméra dans la roche ne passe jamais.
const TOUR = [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]];
export function gene(W, c, P) {
  let n = 0; for (const [a, b] of TOUR) if (W.TR.base(c.x + a, c.z + b) > c.y - (a || b ? .1 : .7)) n += a || b ? 40 : 200; if (c.y < .7) n += 100; for (const o of W.COLL) if (c.y < o[4] && c.y > o[3] && Math.hypot(c.x - o[0], c.z - o[1]) < o[2] + .5) n += 60;
  for (const p of P) { const ex = p.x - c.x, ey = p.y - c.y, ez = p.z - c.z, L = Math.hypot(ex, ey, ez) || 1, N = Math.min(40, Math.ceil(L / .6)), t1 = 1 - Math.min(.5, .35 / L); let b = 0; for (let i = 1; i < N && !b; i++) { const t = t1 * i / N; if (W.TR.base(c.x + ex * t, c.z + ez * t) > c.y + ey * t + .02) b = 14; } if (!b) for (const o of W.COLL) { const k = ex * ex + ez * ez, t = k ? Math.max(0, Math.min(t1, ((o[0] - c.x) * ex + (o[1] - c.z) * ez) / k)) : 0, y = c.y + ey * t; if (y < o[4] && y > o[3] && Math.hypot(o[0] - p.x, o[1] - p.z) > o[2] + .25 && Math.hypot(c.x + ex * t - o[0], c.z + ez * t - o[1]) < o[2] * (o[2] > 1 ? .95 : .8)) b = Math.max(b, o[2] > .7 ? 9 : 2.5); } n += b; }
  // Les autres habitants : jamais devant ceux qui parlent. Et on voit le visage de l'interlocuteur, pas son dos.
  for (const [x, y, z] of W.FIGURANTS || []) { if (Math.hypot(c.x - x, c.z - z) < 1.1 && Math.abs(c.y - y) < 2.6) n += 30; for (const p of P) { const ex = p.x - c.x, ez = p.z - c.z, k = ex * ex + ez * ez || 1, t = ((x - c.x) * ex + (z - c.z) * ez) / k; if (t > 0 && t < .97 && Math.hypot(c.x + ex * t - x, c.z + ez * t - z) < .75 && c.y + (p.y - c.y) * t < y + 2.3) n += 9; } }
  if (P.dos) { const [x, z, u, v] = P.dos, k = ((c.x - x) * u + (c.z - z) * v) / (Math.hypot(c.x - x, c.z - z) || 1); if (k < .25) n += 3 + (.25 - k) * 5; }
  return n;
}
// Trouver la place la plus proche de pos d'où l'on voit bien les points P : on tourne autour de vise, on monte, on se rapproche
const ESSAIS = []; for (const a of [0, .22, -.22, .45, -.45, .75, -.75, 1.1, -1.1, 1.5, -1.5, 2, -2, 2.6, -2.6, 3.14]) for (const h of [0, .16, .34, .6, .95]) for (const f of [1, .78, .58, .42]) ESSAIS.push([a, h, f, Math.abs(a) * 1.3 + h * 2.2 + (1 - f) * 3.2]); ESSAIS.sort((a, b) => a[3] - b[3]);
export function degager(W, pos, vise, P) {
  const dx = pos.x - vise.x, dy = pos.y - vise.y, dz = pos.z - vise.z, D = Math.hypot(dx, dy, dz) || 1, az = Math.atan2(dx, dz), el = Math.asin(dy / D); let mieux = null, nb = 1e9;
  for (const [a, h, f, k] of ESSAIS) { if (k >= nb) break; const e = Math.min(1.35, el + h), r = D * f, c = { x: vise.x + Math.sin(az + a) * Math.cos(e) * r, y: vise.y + Math.sin(e) * r, z: vise.z + Math.cos(az + a) * Math.cos(e) * r }, n = gene(W, c, P) + k; if (n < nb) { nb = n; mieux = c; } }
  return new THREE.Vector3(mieux.x, mieux.y, mieux.z);
}
// Le trajet de la caméra passe-t-il dans la roche ?
export const traverse = (W, a, b) => { for (let i = 1; i < 16; i++) { const t = i / 16; if (W.TR.base(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t) > a.y + (b.y - a.y) * t + .1) return true; } return false; };
const V = new THREE.Vector3(), Q = new THREE.Vector3(); function fin(a, b, k, dt) { return a + (b - a) * (1 - Math.exp(-k * dt)); }
export function camera(cam, J, W, dt, portrait) {
  CAM.main = Math.max(0, CAM.main - dt); if (CAM.plan) { const P = CAM.plan; const k = P.k || 3.2; if (!P.vu) { P.vu = 1; if (!P.brut && traverse(W, cam.position, P.pos)) P.net = 1; } if (P.net) { V.copy(P.pos); Q.copy(P.vise); P.net = 0; cam.position.copy(V); CAM.vise.copy(Q); } cam.position.x = fin(cam.position.x, P.pos.x, k, dt); cam.position.y = fin(cam.position.y, P.pos.y, k, dt); cam.position.z = fin(cam.position.z, P.pos.z, k, dt); CAM.vise.lerp(P.vise, 1 - Math.exp(-k * 1.25 * dt)); cam.fov = fin(cam.fov, P.fov || 48, 3, dt); }
  else if (CAM.viseur) { cam.position.set(J.x, J.y + 1.5, J.z); CAM.vise.set(J.x - Math.sin(CAM.a) * Math.cos(CAM.p), J.y + 1.5 - Math.sin(CAM.p), J.z - Math.cos(CAM.a) * Math.cos(CAM.p)); cam.fov = 42; }
  else {
    const v = Math.hypot(J.vx, J.vz); if (v > 1 && !CAM.main && !J.fige) { let d = J.cap + Math.PI - CAM.a; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < 2.5) CAM.a += Math.sin(d) * dt * .85 * Math.min(1, v / 5); }
    const h = 1.35 + (J.porte ? .4 : 0), cx = J.x, cy = J.y + h, cz = J.z, D = CAM.d * (portrait ? 1.12 : 1), sx = Math.sin(CAM.a) * Math.cos(CAM.p), sz = Math.cos(CAM.a) * Math.cos(CAM.p), sy = Math.sin(CAM.p); let L = D; for (let i = 1; i <= 12; i++) { const t = D * i / 12, x = cx + sx * t, z = cz + sz * t, y = cy + sy * t; if (W.TR.base(x, z) > y - .25 || y < .3) { L = Math.max(1.6, D * (i - 1) / 12); break; } for (const c of W.COLL) if (c[2] > 1 && y < c[4] && Math.hypot(x - c[0], z - c[1]) < c[2] * .85) { L = Math.max(2.4, Math.min(L, D * (i - 1) / 12)); break; } if (L < D) break; }
    CAM.L = fin(CAM.L ?? L, L, L < (CAM.L ?? L) ? 14 : 3, dt); V.set(cx + sx * CAM.L, cy + sy * CAM.L, cz + sz * CAM.L); const k = 11; cam.position.x = fin(cam.position.x, V.x, k, dt); cam.position.y = fin(cam.position.y, V.y, k * .8, dt); cam.position.z = fin(cam.position.z, V.z, k, dt); CAM.vise.x = fin(CAM.vise.x, cx, 13, dt); CAM.vise.y = fin(CAM.vise.y, cy, 8, dt); CAM.vise.z = fin(CAM.vise.z, cz, 13, dt); cam.fov = fin(cam.fov, portrait ? 60 : 52, 4, dt);
  }
  if (CAM.secousse > .01) { CAM.secousse *= Math.exp(-6 * dt); cam.position.x += (Math.random() - .5) * CAM.secousse; cam.position.y += (Math.random() - .5) * CAM.secousse; } cam.lookAt(CAM.vise);
  cadrage(cam, dt, portrait); cam.updateProjectionMatrix();
}
