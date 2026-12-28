// Sève — affichage, son et commandes. Les règles sont dans moteur.js.
{
const { T, LV, HV, DT, LP, HP, salles, tuile } = Seve, $ = i => document.getElementById(i);
const ecran = $('jeu'), X = ecran.getContext('2d'), toile = document.createElement('canvas'); toile.width = LV; toile.height = HV;
const c = toile.getContext('2d'); let ech = 1;
const hexa = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mel = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), rgb = a => `rgb(${a.map(Math.round)})`;
const bruit = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const doux = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, f = t => t * t * (3 - 2 * t); return (bruit(a, b) * (1 - f(u)) + bruit(a + 1, b) * f(u)) * (1 - f(v)) + (bruit(a, b + 1) * (1 - f(u)) + bruit(a + 1, b + 1) * f(u)) * f(v); };

// ─── Couleurs : de la nuit à l'aube, salle après salle ───
const pal = (ciel, loin, moyen, pres, pierre, ombre, mousse, vif) => ({ ciel: ciel.map(hexa), loin: loin.map(hexa), moyen: moyen.map(hexa), pres: pres.map(hexa), pierre: hexa(pierre), ombre: hexa(ombre), mousse: hexa(mousse), vif: hexa(vif) });
const nuit = pal(['#0b2440', '#1d5c74'], ['#1d5c74', '#4fa3a3'], ['#0e2d44', '#1c5064'], ['#071824', '#173f4c'], '#5d8a96', '#081722', '#3f9a68', '#a9e07a');
const indigo = pal(['#1a1c4c', '#4a4a92'], ['#4a4a92', '#8d7fc4'], ['#1b1d49', '#353878'], ['#0f1030', '#2b2d60'], '#7f82b8', '#0f1030', '#3f8f86', '#9fe39a');
const pourpre = pal(['#35184f', '#94468a'], ['#94468a', '#dc7fa6'], ['#33184c', '#63306f'], ['#1b0d30', '#47235a'], '#a57aa8', '#1b0d2e', '#58885f', '#cfe07a');
const aube = pal(['#6a2f6b', '#f59a76'], ['#e58476', '#ffd08a'], ['#5a2a60', '#a24f72'], ['#2e153c', '#6b3358'], '#c78f92', '#2a1234', '#7f9a4f', '#f2e67a');
const P = [nuit, nuit, indigo, indigo, pourpre, pourpre, aube, aube];

const img = {}; const charge = Promise.all(['back', 'far', 'middle', 'plante', 'mousse'].map(n => new Promise(r => { const i = img[n] = new Image(); i.onload = i.onerror = r; i.src = 'images/' + n + '.png'; })));
const cv = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };
function recolore(i, a, b) {              // la clarté du dessin d'origine choisit la couleur dans le dégradé a → b
  const k = cv(i.width || 1, i.height || 1), g = k.getContext('2d', { willReadFrequently: true }); if (!i.width) return k; g.drawImage(i, 0, 0);
  let D; try { D = g.getImageData(0, 0, k.width, k.height); } catch { return k; } const d = D.data; let mi = 255, ma = 0; const l = q => d[q] * .3 + d[q + 1] * .59 + d[q + 2] * .11;
  for (let q = 0; q < d.length; q += 4) if (d[q + 3] > 9) { mi = Math.min(mi, l(q)); ma = Math.max(ma, l(q)); }
  for (let q = 0; q < d.length; q += 4) if (d[q + 3] > 9) { const v = mel(a, b, (l(q) - mi) / (ma - mi || 1)); d[q] = v[0]; d[q + 1] = v[1]; d[q + 2] = v[2]; }
  g.putImageData(D, 0, 0); return k;
}
const fonds = new Map();
function fond(p) {
  if (fonds.has(p)) return fonds.get(p);
  const ciel = cv(LV, HV), g = ciel.getContext('2d');
  for (let y = 0; y < HV; y++) for (let k = 0; k < 2; k++) { const t = Math.min(1, Math.max(0, y / HV * 1.15)), q = 14, b = Math.floor(t * q + (k + y & 1) * .5) / q; g.fillStyle = rgb(mel(p.ciel[0], p.ciel[1], Math.min(1, b))); for (let x = k; x < LV; x += 2) g.fillRect(x, y, 1, 1); }
  // l'astre derrière la verrière
  const r = p === aube ? 30 : 15, cx = p === aube ? 205 : 236, cy = p === aube ? 92 : 40; g.fillStyle = rgb(mel(p.loin[1], [255, 250, 225], .7)); for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); g.fillRect(cx - w, cy + y, 2 * w, 1); }
  const arriere = recolore(img.back, p.ciel[1], p.loin[1]); { const h = arriere.getContext('2d'), k = cv(arriere.width, arriere.height).getContext('2d'); void k; h.globalCompositeOperation = 'destination-out'; const z = h.createLinearGradient(0, 40, 0, 85); z.addColorStop(0, '#000'); z.addColorStop(1, '#0000'); h.fillStyle = z; h.fillRect(0, 0, arriere.width, 85); }
  // charpente de la serre : grands arcs de fer et vitres
  const fer = cv(208, 260), f = fer.getContext('2d'), sombre = rgb(mel(p.moyen[0], p.moyen[1], .35)), clair = rgb(mel(p.moyen[1], p.loin[1], .45));
  const trait = (x, y, w, h, q) => { f.fillStyle = q; f.fillRect(Math.round(x), Math.round(y), w, h); };
  for (let a = 0; a <= 180; a += .35) { const t = a * Math.PI / 180, x = 104 - Math.cos(t) * 98, y = 112 - Math.sin(t) * 92; trait(x - 2, y, 5, 5, sombre); trait(x - 1, y, 2, 1, clair); const x2 = 104 - Math.cos(t) * 70, y2 = 112 - Math.sin(t) * 66; trait(x2, y2, 2, 2, sombre); }
  for (const x of [4, 200]) { trait(x, 110, 6, 150, sombre); trait(x, 110, 1, 150, clair); }
  for (let k = 1; k < 8; k++) { const t = k * Math.PI / 8; for (let q = 0; q < 1; q += .02) trait(104 - Math.cos(t) * (28 + 70 * q), 112 - Math.sin(t) * (26 + 66 * q), 2, 2, sombre); }
  for (const y of [150, 200]) trait(6, y, 198, 3, sombre); for (let k = 1; k < 6; k++) trait(4 + k * 33, 112, 2, 148, sombre);
  f.globalAlpha = .1; f.fillStyle = rgb(p.loin[1]); for (let k = 0; k < 4; k++) { f.beginPath(); f.moveTo(20 + k * 48, 112); f.lineTo(34 + k * 48, 112); f.lineTo(10 + k * 48, 150); f.lineTo(-4 + k * 48, 150); f.fill(); }
  const v = { ciel, arriere, moyen: recolore(img.far, p.moyen[0], p.moyen[1]), fer, pres: recolore(img.middle, p.pres[0], p.pres[1]), plante: recolore(img.plante, mel(p.ombre, p.mousse, .3), p.vif), mousse: recolore(img.mousse, mel(p.ombre, p.mousse, .3), p.vif) };
  fonds.set(p, v); return v;
}

// ─── Murs : pierre moussue, éclairée au bord et noyée dans l'ombre au cœur ───
const murs = [];
function mur(s) {
  if (murs[s.i]) return murs[s.i];
  const dedans = (a, b) => salles.some(q => a * T >= q.x && a * T < q.x + q.w && b * T >= q.y && b * T < q.y + q.h), dur = (a, b) => dedans(a, b) ? tuile(s, a, b) === 1 : s.i < 7 || b * T >= s.y;
  const p = P[s.i], F = fond(p), M = 24, W = s.w + 2 * M, H = s.h + 2 * M, plein = new Uint8Array(W * H), d = new Uint8Array(W * H).fill(255), f = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (dur(Math.floor((s.x + x - M) / T), Math.floor((s.y + y - M) / T))) plein[y * W + x] = 1; else { d[y * W + x] = 0; f.push(y * W + x); }
  for (let q = 0; q < f.length; q++) { const k = f[q], v = d[k] + 1; if (v > 30) break; for (const n of [k - 1, k + 1, k - W, k + W]) if (n >= 0 && n < d.length && d[n] > v) { d[n] = v; f.push(n); } }
  const k = cv(s.w, s.h), g = k.getContext('2d'), D = g.createImageData(s.w, s.h), sombre = p.ombre, noir = mel(p.ombre, [4, 6, 14], .35);
  const air = (x, y) => !plein[(y + M) * W + x + M];
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const n = (y + M) * W + x + M; if (!plein[n]) continue; const mx = s.x + x, my = s.y + y, e = d[n];
    const rang = Math.floor(my / 8), dec = (rang & 1) * 7 + Math.floor(bruit(rang, 5) * 5), bx = Math.floor((mx + dec) / 15), ix = ((mx + dec) % 15 + 15) % 15, iy = ((my % 8) + 8) % 8;
    let t = .3 + bruit(bx, rang) * .3 + (doux(mx / 5, my / 5) - .5) * .28; if (iy === 0) t += .17; if (iy === 7 || ix === 14) t = .05; if (ix === 0) t += .08;
    if (e === 1) t += .28; else if (e === 2) t += .1;
    const prof = Math.min(1, Math.max(0, (e - 3 + (bruit(mx >> 1, my >> 1) - .5) * 5) / 17)), pal2 = Math.round(prof * 6) / 6;
    let col = mel(mel(sombre, p.pierre, Math.max(0, Math.min(1, Math.round(t * 7) / 7))), noir, pal2);
    // tapis de mousse sur le dessus, coulures sur les côtés
    let haut = 99; for (let q = 1; q < 11; q++) if (air(x, y - q)) { haut = q; break; }
    const ep = 3 + Math.floor(doux(mx / 6, 3) * 6); if (haut <= ep) { col = mel(p.mousse, p.vif, haut === 1 ? .9 : haut === 2 ? .45 : bruit(mx, my) * .25); if (haut === ep || haut === ep - 1 && bruit(mx, 9) > .5) col = mel(p.mousse, sombre, .5); }
    else if (e < 5 && doux(mx / 7 + 40, my / 9) > .6) col = mel(mel(p.mousse, sombre, .35), p.vif, bruit(mx, my) > .72 ? .5 : 0);
    const o = (y * s.w + x) * 4; D.data[o] = col[0]; D.data[o + 1] = col[1]; D.data[o + 2] = col[2]; D.data[o + 3] = 255;
  }
  g.putImageData(D, 0, 0);
  const px = (x, y, w, h, q) => { g.fillStyle = q; g.fillRect(Math.round(x), Math.round(y), w, h); };
  // herbes, plantes, lianes
  for (let x = 1; x < s.w - 1; x++) for (let y = 1; y < s.h; y++) if (!air(x, y) && air(x, y - 1)) { const b = bruit(s.x + x, s.y + y), cr = s.g[Math.floor((y - 1) / T) * s.cw + Math.floor(x / T)];
      if (cr) continue; if (b > .55) { const h = 1 + Math.floor((b - .55) * 9); px(x, y - h, 1, h, rgb(mel(p.mousse, p.vif, b > .85 ? 1 : .35))); }
      const libre = () => { for (let i = -4; i <= 4; i++) for (let j = -3; j <= 1; j++) { const v = tuile(s, Math.floor((s.x + x) / T) + i, Math.floor((s.y + y) / T) + j); if (v > 1) return false; } return !s.objets.some(o => o.type === 'champi' && Math.abs(o.x - s.x - x) < 36 && Math.abs(o.y - s.y - y) < 9); }; if (b < .006 && F.plante.width > 1 && libre()) g.drawImage(F.plante, x - 21, y - 24); if (b > .993) { px(x, y - 7, 1, 7, rgb(p.mousse)); const q = ['#ff8fb0', '#ffd66e', '#c9b6ff'][Math.floor(bruit(x, 77) * 3)]; px(x - 1, y - 9, 3, 1, q); px(x, y - 10, 1, 3, q); px(x, y - 9, 1, 1, '#fff'); } }
    else if (air(x, y) && !air(x, y - 1)) { const b = bruit(s.x + x + 9, s.y + y); if (b > .86) { const h = 4 + Math.floor((b - .86) * 190); let q = 0; for (; q < h && air(x, Math.min(s.h - 1, y + q)) && y + q < s.h; q++) px(x + Math.round(Math.sin(q / 5 + b * 40)), y + q, 1, 1, rgb(mel(p.mousse, sombre, .25))); for (let z = 3; z < q; z += 3) px(x + (z & 1 ? -1 : 1), y + z, 2, 1, rgb(mel(p.mousse, p.vif, .5))); } }
  // ronces et filets de lianes
  for (let j = 0; j < s.ch; j++) for (let i = 0; i < s.cw; i++) { const t = s.g[j * s.cw + i], x = i * T, y = j * T; if (t >= 2 && t <= 5) ronce(g, x, y, t, s.x + x + s.y + y); }
  return murs[s.i] = k;
}
function ronce(g, x, y, t, h) {
  g.save(); g.translate(x + 4, y + 4); g.rotate([0, Math.PI, -Math.PI / 2, Math.PI / 2][t - 2]); g.translate(-4, -4);
  const q = (a, b, w, z, k) => { g.fillStyle = k; g.fillRect(a, b, w, z); };
  q(0, 6, 8, 2, '#4b1236'); q(0, 5, 3, 1, '#7a1f4c'); q(5, 5, 3, 1, '#7a1f4c');
  for (const [a, b] of [[1, 1 + (h >> 3) % 2], [5, 2 - (h >> 3) % 2]]) { q(a - 1, 5, 3, 1, '#a92a5c'); q(a, b + 1, 1, 5 - b, '#e2487a'); q(a - 1, b + 3, 1, 3 - b + 1, '#8f2453'); q(a + 1, b + 3, 1, 3 - b + 1, '#c23a6a'); q(a, b, 1, 1, '#ffd9e2'); }
  g.restore();
}

// ─── Petits dessins en pixels ───
const TEINTES = { L: '#8fd14f', l: '#d9f28a', v: '#5d9c3c', d: '#2f6b3a', s: '#f2c9a0', S: '#d79f7c', k: '#1a1626', c: '#efe3c4', C: '#c9b48c', b: '#c4563a', n: '#54382f' };
const FANEE = { ...TEINTES, L: '#c98a4a', l: '#e8b878', v: '#9a5f34', d: '#6e3d2a' }, BLANC = Object.fromEntries(Object.keys(TEINTES).map(k => [k, '#ffffff']));
const CHAPEAU = {
  plat: ['.....lll.....', '...lLLLLLl...', '.LLLLvLLLLLL.', 'LLLLLLvvLLLLd', 'd...dddddd..d'],
  haut: ['L...........L', 'LL..lllll..LL', '.LLLLvLLLLLL.', '..LLLLvvLLd..', '....ddddd....'],
  bas: ['.....lll.....', '...LLLvLLL...', '.LLLLLLvLLLL.', 'LLLddddddLLL.', 'Ld........dL.'],
};
const TETE = ['.ssssss.', '.Sssksks', '.Sssssss'], BUSTE = ['..bbbb..', '.cccccc.', '.CcccCc.'];
const JAMBES = { pose: ['..n..n..'], c0: ['.n....n.'], c1: ['..nn.n..'], c2: ['...nn...'], c3: ['..n.nn..'], air: ['.nn..n..'], mur: ['...nn...'] };
const CHAPEAU2 = ['....www....', '..WWWwWWW..', '.WWwWWWWwW.', 'WWWWWWWWWWW', '.d..ddd..d.'], T2 = { ...TEINTES, W: '#e0684f', w: '#ffe6c9', d: '#8c3440', c: '#7fb4c9', C: '#4f7f9c', b: '#ffd66e' };
function lignes(g, L, x, y, t, sens) { for (let j = 0; j < L.length; j++) for (let i = 0; i < L[j].length; i++) { const k = L[j][i]; if (k !== '.') { g.fillStyle = t[k]; g.fillRect(x + (sens < 0 ? L[j].length - 1 - i : i), y + j, 1, 1); } } }
const lutin = cv(24, 24), lg = lutin.getContext('2d');
function jardinier(g, x, y, o) {           // x = milieu, y = pieds
  lg.clearRect(0, 0, 24, 24); const t = o.blanc ? BLANC : o.elan ? TEINTES : FANEE, d = o.dec || 0;
  lignes(lg, JAMBES[o.jambes], 8, 21, t, o.sens); lignes(lg, BUSTE, 8, 18 + (d > 0 ? 0 : 0), t, o.sens); lignes(lg, TETE, 8, 15 - d, t, o.sens);
  if (o.cligne) { lg.fillStyle = t.s; lg.fillRect(8, 16 - d, 8, 1); }
  lignes(lg, CHAPEAU[o.chapeau], 6 + (o.sens < 0 ? -1 : 0), 10 - d, t, o.sens);
  if (o.mains) { lg.fillStyle = t.s; lg.fillRect(o.sens > 0 ? 15 : 7, 17 + o.mains % 2, 2, 1); lg.fillRect(o.sens > 0 ? 15 : 7, 19 - o.mains % 2, 2, 1); }
  const w = 24 * o.ex, h = 24 * o.ey; g.drawImage(lutin, Math.round(x - w / 2), Math.round(y - h * 22 / 24), Math.round(w), Math.round(h));
}
const halos = {}; function halo(g, x, y, r, col, a) { r = Math.round(r); const k = col + r; let h = halos[k]; if (!h) { h = halos[k] = cv(2 * r, 2 * r); const q = h.getContext('2d'), z = q.createRadialGradient(r, r, 0, r, r, r); z.addColorStop(0, col); z.addColorStop(.35, col + '66'); z.addColorStop(1, col + '00'); q.fillStyle = z; q.fillRect(0, 0, 2 * r, 2 * r); } g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(h, Math.round(x - r), Math.round(y - r)); g.restore(); }

// ─── Sons ───
let A = null, filtre, sortie, sonOui = true;
function audio() {
  if (A) { A.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; A = new C();
  sortie = A.createGain(); sortie.connect(A.destination); filtre = A.createBiquadFilter(); filtre.type = 'lowpass'; filtre.frequency.value = 20000; const g = A.createGain(); g.gain.value = .42; filtre.connect(g).connect(sortie);
  fetch('sons/musique.mp3').then(r => r.arrayBuffer()).then(b => A.decodeAudioData(b)).then(b => { const s = A.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = Math.min(90, b.duration); s.connect(filtre); s.start(); }).catch(() => { const m = new Audio('sons/musique.mp3'); m.loop = true; m.volume = .4; m.play().catch(() => {}); });
}
function note(f0, f1, d, v, type = 'triangle', ret = 0) { if (!A) return; const t = A.currentTime + ret, o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(sortie); o.start(t); o.stop(t + d + .02); }
let souffleB; function vent(f0, f1, d, v, q = 1) { if (!A) return; if (!souffleB) { souffleB = A.createBuffer(1, A.sampleRate, A.sampleRate); const z = souffleB.getChannelData(0); for (let i = 0; i < z.length; i++) z[i] = Math.random() * 2 - 1; } const t = A.currentTime, s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = souffleB; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f).connect(g).connect(sortie); s.start(t, Math.random() * .5); s.stop(t + d); }
const SON = {
  saut: () => { note(260, 520, .11, .12); vent(900, 400, .06, .1); }, pose: () => vent(320, 140, .07, .2), elan: () => { vent(500, 3200, .2, .4, .8); note(700, 190, .17, .12, 'sawtooth'); },
  champi: () => { note(180, 620, .22, .22, 'sine'); note(360, 1100, .16, .08); }, rosee: () => { note(1180, 1200, .3, .12, 'sine'); note(1770, 1790, .35, .09, 'sine', .05); }, craque: () => { vent(1800, 700, .1, .16, 3); vent(900, 500, .16, .12, 5); }, tombe: () => vent(700, 200, .25, .15),
  luciole: () => [784, 988, 1175].forEach((f, i) => note(f, f, .2, .1, 'sine', i * .06)), gagne: () => [784, 1175, 1568, 1976].forEach((f, i) => note(f, f, .3, .11, 'triangle', i * .07)),
  mort: () => { vent(2400, 160, .32, .45, .7); note(420, 70, .3, .2, 'square'); }, renait: () => note(220, 660, .2, .09, 'sine'), fin: () => [392, 494, 587, 784, 988, 1175].forEach((f, i) => note(f, f, 1, .1, 'triangle', i * .13)),
};

// ─── Commandes : clavier (position des touches), manette, tactile ───
const tenu = {}, neuf = {}; const TOUCHE = { ArrowLeft: 'g', ArrowRight: 'd', ArrowUp: 'h', ArrowDown: 'b', KeyA: 'g', KeyD: 'd', KeyW: 'h', KeyS: 'b', KeyC: 's', Space: 's', KeyJ: 's', KeyX: 'e', KeyK: 'e', KeyZ: 'p', KeyL: 'p', KeyV: 'p' };
let ordreX = 0; const actif = {};
const appuie = (k, v, src) => { const cle = src + k; if (v && !actif[cle]) { neuf[k] = true; if (k === 'g') ordreX = -1; if (k === 'd') ordreX = 1; } actif[cle] = v; tenu[k] = Object.keys(actif).some(q => q.slice(1) === k && actif[q]); };
addEventListener('keydown', e => { if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) pause(); return; } const k = TOUCHE[e.code]; if (!k || e.ctrlKey || e.metaKey) return; if (etat === 'jeu') e.preventDefault(); if (!e.repeat) appuie(k, true, { ArrowLeft: '1', ArrowRight: '1', ArrowUp: '1', ArrowDown: '1' }[e.code] || (e.code === 'KeyV' ? '3' : e.code === 'ShiftLeft' ? '4' : e.code === 'Space' ? '5' : e.code.charCodeAt(3) > 73 && e.code.charCodeAt(3) < 77 ? '6' : '2')); });
addEventListener('keyup', e => { const k = TOUCHE[e.code]; if (k) for (const s of '123456') { const meme = { 1: /^Arrow/, 2: /^Key[ADWSCXZ]$/, 3: /^KeyV$/, 4: /^Shift/, 5: /^Space$/, 6: /^Key[JKL]$/ }[s]; if (meme.test(e.code)) appuie(k, false, s); } });
addEventListener('blur', () => { for (const k in actif) actif[k] = false; for (const k in tenu) tenu[k] = false; if (etat === 'jeu') pause(); });
let startAvant = false, manetteLa = false;
function manette() {
  const m = [...(navigator.getGamepads?.() || [])].find(Boolean); if (!m) return; const b = i => m.buttons[i]?.pressed || m.buttons[i]?.value > .4, [x, y] = m.axes, s = .38; manetteLa = true;
  appuie('g', x < -s || b(14), 'm'); appuie('d', x > s || b(15), 'm'); appuie('h', y < -s || b(12), 'm'); appuie('b', y > s || b(13), 'm'); appuie('s', b(0) || b(3), 'm'); appuie('e', b(1) || b(2), 'm'); appuie('p', b(4) || b(5) || b(6) || b(7), 'm');
  if (b(9) && !startAvant) etat === 'titre' ? go() : pause(); startAvant = b(9); if (etat === 'titre' && neuf.s) go();
}
if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('tactile');
{ const doigts = {}, zones = { ts: 's', te: 'e', tp: 'p' }, tm = $('tm'), rond = tm.firstChild;
  const lit = () => { const on = {}; let joy = false; for (const id in doigts) { const [x, y] = doigts[id]; if (x < innerWidth * .45) { const r = tm.getBoundingClientRect(), dx = x - r.x - r.width / 2, dy = y - r.y - r.height / 2, n = Math.hypot(dx, dy); joy = true; rond.style.transform = `translate(${dx / Math.max(1, n / 40)}px,${dy / Math.max(1, n / 40)}px)`; if (n > 14) { const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)); on[[, 'd', 'd', '', 'g', 'g', 'g', '', 'd'][a + 5 - 0] || ''] = 1; if (Math.abs(a) <= 1) on.d = 1; if (Math.abs(a) >= 3) on.g = 1; if (a >= 1 && a <= 3) on.b = 1; if (a <= -1 && a >= -3) on.h = 1; if (Math.abs(a) >= 3) delete on.d; if (Math.abs(a) <= 1) delete on.g; if (Math.abs(a) === 2) { delete on.d; delete on.g; } } } else { let m = null, d = 90; for (const z in zones) { const r = $(z).getBoundingClientRect(), q = Math.hypot(x - r.x - r.width / 2, y - r.y - r.height / 2); if (q < d) { d = q; m = z; } } if (m) on[zones[m]] = 1; } }
    if (!joy) rond.style.transform = ''; for (const k of 'gdhbsep') appuie(k, !!on[k], 't'); for (const z in zones) $(z).classList.toggle('on', !!on[zones[z]]); };
  for (const t of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) addEventListener(t, e => { if (etat !== 'jeu') return; if (e.target.closest?.('button')) return; if (e.cancelable) e.preventDefault(); for (const k in doigts) delete doigts[k]; for (const d of e.touches) doigts[d.identifier] = [d.clientX, d.clientY]; lit(); }, { passive: false });
}
function commandes() {
  const x = tenu.g && tenu.d ? ordreX : tenu.d ? 1 : tenu.g ? -1 : 0, y = (tenu.b ? 1 : 0) - (tenu.h ? 1 : 0);
  const r = { x, y, saut: !!tenu.s, elan: !!tenu.e, prise: !!tenu.p, sautP: !!neuf.s, elanP: !!neuf.e }; neuf.s = neuf.e = false; return r;
}

// ─── Partie ───
let etat = 'titre', e = Seve.creer(), cam = { x: 0, y: 0 }, avant = { x: 0, y: 0 }, glisse = null, tMort = 0, tNaitre = 0, secoue = 0, secousses = true, temps = 0, ex = 1, ey = 1, traces = [], parts = [], ondes = [], nomT = 0, course = 0, sillage = [], auto = null;
const camCible = (s, x, y) => ({ x: Math.max(s.x, Math.min(s.x + s.w - LV, x + 3 - LV / 2)), y: Math.max(s.y, Math.min(s.y + s.h - HV, y + 5 - HV / 2)) });
const part = (x, y, n, col, v, vie, o = {}) => { for (let i = 0; i < n; i++) { const a = o.a !== undefined ? o.a + (Math.random() - .5) * (o.ouv ?? 1) : Math.random() * 6.283, q = v * (.4 + Math.random() * .8); parts.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, vie: vie * (.6 + Math.random() * .6), t: 0, col: Array.isArray(col) ? col[Math.floor(Math.random() * col.length)] : col, g: o.g ?? 0, r: o.r ?? 1, f: o.f ?? 2 }); } };
function evenement([n, x, y, a, b]) {
  SON[n]?.(); const p = P[e.salle], ms = [rgb(p.mousse), rgb(p.vif)];
  if (n === 'saut') { ex = .72; ey = 1.3; part(x, y, 5, ['#efe3c4', ms[0]], 35, .35, { a: -1.57, ouv: 2.8, g: 90 }); }
  if (n === 'pose') { ex = 1.3; ey = .74; part(x - 3, y, 3, ms, 30, .3, { a: 3.5, g: 60 }); part(x + 3, y, 3, ms, 30, .3, { a: -.4, g: 60 }); }
  if (n === 'elan') { secoue = Math.max(secoue, .16); ex = a ? 1.35 : .7; ey = a ? .75 : 1.35; ondes.push({ x, y, t: 0, r: 26 }); part(x, y, 12, ['#d9f28a', '#8fd14f', '#ffffff'], 120, .4, { a: Math.atan2(-b, -a), ouv: 1.3 }); }
  if (n === 'champi') { ex = .65; ey = 1.45; part(x, y, 12, ['#ffb46e', '#ffe6c9'], 80, .5, { a: -1.57, ouv: 2.4, g: 120 }); }
  if (n === 'rosee') { ondes.push({ x, y, t: 0, r: 22 }); part(x, y, 14, ['#bff6ff', '#6fd8f0', '#fff'], 100, .5); secoue = Math.max(secoue, .08); }
  if (n === 'craque') part(x, y + 3, 5, ['#e09a4a', '#a85d32'], 30, .5, { g: 160 }); if (n === 'tombe') part(x, y + 3, 16, ['#e09a4a', '#a85d32', '#f0c070'], 45, .8, { g: 200, r: 2 });
  if (n === 'luciole' || n === 'gagne') { ondes.push({ x, y, t: 0, r: 30 }); part(x, y, 18, ['#ffe98a', '#fff6cf'], 70, .8); }
  if (n === 'glisse' && Math.random() < .3) part(x, y, 1, ms, 14, .4, { g: 40 });
  if (n === 'mort') { secoue = .3; tMort = .001; part(x, y, 26, ['#d9f28a', '#8fd14f', '#efe3c4', '#e2487a'], 170, .6, { f: 4, r: 2 }); ondes.push({ x, y, t: 0, r: 40 }); }
  if (n === 'salle') { const s = salles[e.salle], k = camCible(s, e.p.x, e.p.y); glisse = { dx: cam.x, dy: cam.y, x: k.x, y: k.y, t: 0 }; nomT = 2.6; }
  if (n === 'fin') setTimeout(() => { etat = 'fin'; const m = Math.floor(e.temps / 60), q = Math.floor(e.temps % 60), l = Object.keys(e.lucioles).length; $('bilan').textContent = `Montée en ${m} min ${String(q).padStart(2, '0')} s · ${e.morts} chute${e.morts > 1 ? 's' : ''} · ${l} luciole${l > 1 ? 's' : ''} sur ${Seve.nbLucioles}`; $('fin').hidden = false; $('re').focus(); document.body.classList.remove('joue'); }, 2600);
}
function tic() {
  if (glisse) { glisse.t += DT / .42; if (glisse.t >= 1) { cam.x = glisse.x; cam.y = glisse.y; glisse = null; } else { const t = glisse.t, q = t * t * (3 - 2 * t); cam.x = glisse.dx + (glisse.x - glisse.dx) * q; cam.y = glisse.dy + (glisse.y - glisse.dy) * q; return; } }
  if (tMort) { tMort += DT; if (tMort > .42) { Seve.naitre(e); tMort = 0; tNaitre = .32; SON.renait(); const k = camCible(salles[e.salle], e.p.x, e.p.y); cam.x = k.x; cam.y = k.y; avant.x = e.p.x; avant.y = e.p.y; sillage = []; } return; }
  tNaitre = Math.max(0, tNaitre - DT); avant.x = e.p.x; avant.y = e.p.y;
  Seve.pas(e, auto ? auto() : commandes()); for (const v of e.ev.slice()) evenement(v); if (glisse || tMort) { avant.x = e.p.x; avant.y = e.p.y; return; }
  const p = e.p, k = camCible(salles[e.salle], p.x, p.y), r = 1 - Math.pow(.0008, DT); cam.x += (k.x - cam.x) * r; cam.y += (k.y - cam.y) * r;
  if (p.elanT > 0 && e.gel <= 0) { traces.push({ x: p.x + 3, y: p.y + HP, t: .3, sens: p.sens }); part(p.x + 3, p.y + 6, 1, ['#d9f28a', '#ffffff'], 16, .45); }
  course += p.sol ? Math.abs(p.vx) * DT / 5 : 0; ex += (1 - ex) * .18; ey += (1 - ey) * .18; sillage.unshift([p.x + 3, p.y]); sillage.length = Math.min(sillage.length, 60);
}
function vivre(dt) {                      // décor et particules : continuent même à l'arrêt du jeu
  temps += dt; secoue = Math.max(0, secoue - dt); nomT = Math.max(0, nomT - dt);
  for (const q of parts) { q.t += dt; q.vy += q.g * dt; const f = Math.exp(-q.f * dt); q.vx *= f; q.vy *= f; q.x += q.vx * dt; q.y += q.vy * dt; } parts = parts.filter(q => q.t < q.vie);
  for (const q of traces) q.t -= dt; traces = traces.filter(q => q.t > 0); for (const q of ondes) q.t += dt * 2.6; ondes = ondes.filter(q => q.t < 1);
}

function dessine(al) {
  const s = salles[e.salle], p = P[s.i], F = fond(p), sx = secousses && secoue > 0 ? Math.round((Math.random() - .5) * 12 * secoue) : 0, sy = secousses && secoue > 0 ? Math.round((Math.random() - .5) * 12 * secoue) : 0;
  const cx = Math.round(cam.x) + sx, cy = Math.round(cam.y) + sy;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(F.ciel, 0, 0);
  for (let i = 0; i < 40; i++) if (p !== aube) { const q = bruit(i, 1); c.fillStyle = `rgba(230,245,255,${.25 + .4 * Math.abs(Math.sin(temps * (.4 + q) + i))})`; c.fillRect(Math.floor(bruit(i, 2) * LV), Math.floor(bruit(i, 3) * 70), 1, 1); }
  const h = Math.max(0, Math.min(1, (cy + 920) / 920)), couche = (im, vx, y, a = 1) => { if (im.width < 2) return; let x = -((cx * vx) % im.width); if (x > 0) x -= im.width; c.globalAlpha = a; for (; x < LV; x += im.width) c.drawImage(im, Math.round(x), Math.round(y)); c.globalAlpha = 1; };
  couche(F.arriere, .08, 8 - h * 20); couche(F.moyen, .18, 10 - h * 46); couche(F.fer, .3, -8 - h * 30, .9);
  // rais de lumière
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgb(p.loin[1]); for (let i = 0; i < 4; i++) { const x = ((i * 113 - cx * .22) % 460 + 460) % 460 - 40; c.globalAlpha = .045 + .02 * Math.sin(temps * .5 + i * 2); c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 26 + i * 7, 0); c.lineTo(x - 60, HV); c.lineTo(x - 116, HV); c.fill(); } c.restore();
  couche(F.pres, .45, -10 - h * 42, .92);
  c.translate(-cx, -cy);
  const vues = salles.filter(q => q.x < cx + LV && q.x + q.w > cx && q.y < cy + HV && q.y + q.h > cy);
  for (const v of vues) objets(v, v.i === e.salle);
  for (const v of vues) c.drawImage(mur(v), v.x, v.y);
  // personnage
  const q = e.p, px = avant.x + (q.x - avant.x) * al, py = avant.y + (q.y - avant.y) * al;
  for (const t of traces) { c.globalAlpha = t.t * 1.9; jardinier(c, t.x, t.y, { sens: t.sens, elan: true, jambes: 'air', chapeau: 'plat', ex: 1, ey: 1, blanc: t.t > .25 }); } c.globalAlpha = 1;
  if (!tMort) {
    const monte = q.vy < -30, tombe = q.vy > 50 && !q.sol, bouge = q.sol && Math.abs(q.vx) > 12, fatigue = q.souffle < .7 && q.grimpe && Math.floor(temps * 12) % 2;
    jardinier(c, px + 3, py + HP, { sens: q.sens, elan: q.elans > 0, blanc: tNaitre > .22 || e.gel > 0 || fatigue, jambes: q.grimpe ? 'mur' : !q.sol ? 'air' : bouge ? 'c' + Math.floor(course) % 4 : 'pose', chapeau: monte ? 'bas' : tombe ? 'haut' : 'plat', dec: bouge ? Math.floor(course) % 2 : q.sol && Math.sin(temps * 2.6) > .3 ? 1 : 0, cligne: temps % 3.4 < .12, mains: q.grimpe ? 1 + Math.floor(-q.y / 5) % 2 + 2 : 0, ex, ey });
    halo(c, px + 3, py + 4, 34, q.elans > 0 ? '#a6e86a' : '#c98a4a', .2);
    if (q.grimpe && q.souffle < 1.4) { c.fillStyle = '#04101acc'; c.fillRect(Math.round(px) - 4, Math.round(py) - 9, 14, 3); c.fillStyle = q.souffle < .7 ? '#ff6a6a' : '#ffe08a'; c.fillRect(Math.round(px) - 3, Math.round(py) - 8, Math.max(1, Math.round(12 * q.souffle / 2.2)), 1); }
  }
  e.suivent.forEach((_, i) => { const z = sillage[Math.min(sillage.length - 1, 12 + i * 9)] || [px, py]; luciole(z[0] - q.sens * 5, z[1] - 4 + Math.sin(temps * 5 + i) * 2); });
  for (const o of parts) { c.globalAlpha = Math.min(1, 2 * (1 - o.t / o.vie)); c.fillStyle = o.col; c.fillRect(Math.round(o.x), Math.round(o.y), o.r, o.r); } c.globalAlpha = 1;
  for (const o of ondes) { c.strokeStyle = `rgba(255,255,255,${.7 * (1 - o.t)})`; c.lineWidth = 1 + 2 * (1 - o.t); c.beginPath(); c.arc(o.x, o.y, o.r * Math.sqrt(o.t), 0, 7); c.stroke(); }
  // pollen au premier plan
  c.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 34; i++) { const v = .6 + bruit(i, 6), x = ((bruit(i, 7) * 400 + temps * 7 * v - cx * v) % 340 + 340) % 340 - 10, y = ((bruit(i, 8) * 300 + Math.sin(temps * .7 + i) * 9 + temps * 3 - cy * v) % 200 + 200) % 200 - 8; c.fillStyle = `rgba(255,248,200,${.18 + .4 * bruit(i, 9)})`; c.fillRect(Math.round(x), Math.round(y), v > 1.3 ? 2 : 1, v > 1.3 ? 2 : 1); }
  if (e.fini) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,190,110,${.12 + .06 * Math.sin(temps)})`; c.fillRect(0, 0, LV, HV); c.globalCompositeOperation = 'source-over'; }
  const z = c.createRadialGradient(LV / 2, HV / 2, 90, LV / 2, HV / 2, 205); z.addColorStop(0, '#0000'); z.addColorStop(1, '#04060f99'); c.fillStyle = z; c.fillRect(0, 0, LV, HV);
  // iris de mort et de reprise
  const ir = tMort > .2 ? 1 - (tMort - .2) / .22 : tNaitre > 0 ? 1 - tNaitre / .32 : 1; if (ir < 1) { const x = q.x + 3 - cx, y = q.y + 5 - cy; c.fillStyle = '#06121c'; c.beginPath(); c.rect(0, 0, LV, HV); c.arc(x, y, Math.max(.1, 380 * ir * ir), 0, 7, true); c.fill('evenodd'); }
  X.imageSmoothingEnabled = false; X.drawImage(toile, 0, 0, ecran.width, ecran.height);
  if (etat !== 'titre') textes(vues, cx, cy);
}
function luciole(x, y, fort = 1) { halo(c, x, y, 20, '#ffd95a', .55 * fort); const a = Math.floor(temps * 16) % 2; c.fillStyle = '#ffffffaa'; c.fillRect(Math.round(x) - 3, Math.round(y) - 2 - a, 2, 2); c.fillRect(Math.round(x) + 1, Math.round(y) - 2 - a, 2, 2); c.fillStyle = '#ffe98a'; c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 3); c.fillStyle = '#fffbe0'; c.fillRect(Math.round(x) - 1, Math.round(y), 2, 1); }
function objets(s, ici) {
  const f = (x, y, w, h, q) => { c.fillStyle = q; c.fillRect(Math.round(x), Math.round(y), w, h); }, p = P[s.i];
  for (let i = 0; i < s.g.length; i++) if (s.g[i] === 6) { const x = s.x + i % s.cw * T, y = s.y + Math.floor(i / s.cw) * T; f(x, y, 8, 2, '#c9a56a'); f(x, y + 2, 8, 1, '#7a5636'); for (let k = 0; k < 8; k += 4) { f(x + k, y + 3, 1, 3, rgb(p.mousse)); f(x + k + 2, y + 1, 2, 2, rgb(p.vif)); } }
  for (const o of s.objets) {
    const t = ici ? e.objets[o.i] : 0, x = o.x, y = o.y;
    if (o.type === 'lampe') { const v = .85 + .1 * Math.sin(temps * 7 + x) + .05 * Math.sin(temps * 17); f(x + 3, y - 20, 2, 20, '#1d1a2a'); f(x + 2, y - 1, 4, 1, '#1d1a2a'); f(x + 1, y - 27, 6, 7, '#2b2438'); f(x + 2, y - 26, 4, 5, '#ffd27a'); f(x + 3, y - 25, 2, 3, '#fff6d8'); f(x + 2, y - 29, 4, 2, '#2b2438'); halo(c, x + 4, y - 23, 58, '#ffab4a', .5 * v); halo(c, x + 4, y - 23, 18, '#ffe0a0', .7 * v); }
    if (o.type === 'champi') { const k = t > .28 ? 3 : t > .1 ? -2 : 0, b = y + k; f(x + 1, y - 4 + Math.max(0, k), 6, 4 - Math.max(0, k), '#ffe6c9'); f(x + 5, y - 4 + Math.max(0, k), 2, 4 - Math.max(0, k), '#d9a98a'); f(x - 4, b - 6, 16, 3, '#e8703e'); f(x - 2, b - 8, 12, 2, '#ff9a55'); f(x, b - 9, 8, 1, '#ffc08a'); f(x - 4, b - 4, 16, 1, '#a83f35'); f(x - 1, b - 7, 2, 2, '#fff0d8'); f(x + 5, b - 8, 3, 2, '#fff0d8'); halo(c, x + 4, b - 5, 26, '#ff9a55', .28); }
    if (o.type === 'feuille') { const w = o.n * T; if (t < 0) { c.globalAlpha = .22; } const d = t > 0 ? Math.round((Math.random() - .5) * 2) : 0; for (let i = 0; i < w; i++) { const m = i / (w - 1), ep = 2 + Math.round(3.4 * Math.sin(Math.PI * m)), a = Math.round(1 - Math.sin(Math.PI * m)); f(x + i + d, y + a, 1, ep, i % 5 === 2 ? '#a85d32' : '#d98a42'); f(x + i + d, y + a, 1, 1, '#ffc674'); f(x + i + d, y + a + ep, 1, 1, '#7a3f2a'); } f(x + w / 2 - 1 + d, y + 6, 1, 3, '#7a3f2a'); c.globalAlpha = 1; }
    if (o.type === 'rosee') { const dy = Math.round(Math.sin(temps * 2.4 + x) * 1.6); if (t > 0) { c.globalAlpha = .3; f(x + 3, y + 1 + dy, 2, 1, '#bff6ff'); f(x + 1, y + 6 + dy, 1, 1, '#bff6ff'); f(x + 6, y + 6 + dy, 1, 1, '#bff6ff'); c.globalAlpha = 1; } else { const g = ['...ww...', '...bb...', '..bbbb..', '.bwbbbb.', '.wwbbbB.', '.bbbbbB.', '.bbbbBB.', '..BBBB..']; lignes(c, g, x, y + dy, { w: '#ffffff', b: '#7fe3f5', B: '#3f9fd0' }, 1); halo(c, x + 4, y + 4 + dy, 24, '#6fd8f0', .5); } }
    if (o.type === 'luciole') { const k = s.i + ':' + o.i; if (!e.suivent.includes(k)) luciole(x + 4 + Math.sin(temps * 1.7) * 3, y + 4 + Math.sin(temps * 2.9) * 3, e.lucioles[k] ? .25 : 1); }
    if (o.type === 'ami') { lignes(c, ['..n..n..'], x, y - 1, T2, -1); lignes(c, BUSTE, x, y - 4, T2, -1); lignes(c, TETE, x, y - 7, T2, -1); lignes(c, CHAPEAU2, x - 2, y - 12 - (e.fini ? Math.floor(temps * 5) % 2 : 0), T2, -1); f(x + 12, y - 34, 2, 34, '#2b2438'); f(x + 7, y - 48, 12, 14, '#2b2438'); f(x + 9, y - 46, 8, 10, '#ffdf8f'); f(x + 11, y - 44, 4, 6, '#fffbe6'); f(x + 9, y - 51, 8, 3, '#2b2438'); halo(c, x + 13, y - 41, e.fini ? 110 : 80, '#ff9a3a', .42); halo(c, x + 13, y - 41, 20, '#ffe0a0', .6); }
  }
}
function textes(vues, cx, cy) {
  const k = ecran.width / LV, tact = document.body.classList.contains('tactile'), T3 = { saut: tact ? 'Saut : plus long, plus haut' : manetteLa ? '[A] sauter (maintenir : plus haut)' : '[C] ou [Espace] sauter (maintenir : plus haut)', grimpe: tact ? 'Prise + haut : grimper' : manetteLa ? '[Gâchette] s’agripper + [↑] grimper' : '[W] s’agripper + [↑] grimper', elan: tact ? 'En l’air : Élan' : manetteLa ? 'En l’air : [→] + [X]' : 'En l’air : [→] + [X] élan', elanhaut: tact ? 'Haut + Élan' : '[↑] + [X]' };
  X.textBaseline = 'middle'; X.textAlign = 'left'; X.font = `600 ${Math.round(8.2 * k)}px "Pixelify Sans",monospace`;
  for (const v of vues) for (const o of v.objets) if (o.type === 'texte') { const m = T3[o.t].split(/(\[[^\]]+\])/).filter(Boolean), pad = 2.4 * k; let w = 0; for (const q of m) w += X.measureText(q[0] === '[' ? q.slice(1, -1) : q).width + (q[0] === '[' ? 2 * pad : 0);
    let x = Math.max(4 * k, Math.min(ecran.width - w - 4 * k, (o.x - cx) * k - w / 4)); const y = (o.y - cy) * k; for (const q of m) { if (q[0] === '[') { const l = q.slice(1, -1), z = X.measureText(l).width + 2 * pad; X.fillStyle = '#9a8f6a'; X.fillRect(x, y - 4.6 * k, z, 11 * k); X.fillStyle = '#f3ecd2'; X.fillRect(x, y - 5.6 * k, z, 10.6 * k); X.fillStyle = '#12303a'; X.fillText(l, x + pad, y); x += z; } else { X.fillStyle = '#04101a'; X.fillText(q, x, y + k); X.fillStyle = '#f3ecd2'; X.fillText(q, x, y); x += X.measureText(q).width; } } }
  if (nomT > 0) { X.globalAlpha = Math.min(1, nomT, (2.6 - nomT) * 3); X.font = `700 ${Math.round(13 * k)}px "Pixelify Sans",monospace`; const t = salles[e.salle].nom; X.fillStyle = '#04101a'; X.fillText(t, 10 * k, ecran.height - 13 * k + 1.3 * k); X.fillStyle = '#f3ecd2'; X.fillText(t, 10 * k, ecran.height - 13 * k); X.globalAlpha = 1; }
}
function taille() { const d = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight, k = Math.min(w / LV, h / HV); let q = Math.max(1, Math.round(k * d)); if (q > k * d) q = Math.floor(k * d) || 1; ecran.width = LV * q; ecran.height = HV * q; ecran.style.width = LV * k + 'px'; ecran.style.height = HV * k + 'px'; }
addEventListener('resize', taille); taille();

function neuve() { e = Seve.creer(); const k = camCible(salles[0], e.p.x, e.p.y); cam = { ...k }; avant = { x: e.p.x, y: e.p.y }; glisse = null; tMort = 0; tNaitre = .32; parts = []; traces = []; sillage = []; nomT = 2.6; }
function go() { audio(); neuve(); $('titre').hidden = $('fin').hidden = $('pause').hidden = true; etat = 'jeu'; neuf.s = neuf.e = false; document.body.classList.add('joue'); document.activeElement?.blur?.(); }
function pause() { if (etat === 'jeu' && !e.fini) { etat = 'pause'; $('pause').hidden = false; $('rep').focus(); if (filtre) filtre.frequency.setTargetAtTime(500, A.currentTime, .1); } else if (etat === 'pause') { etat = 'jeu'; $('pause').hidden = true; neuf.s = neuf.e = false; document.activeElement?.blur?.(); if (filtre) filtre.frequency.setTargetAtTime(20000, A.currentTime, .1); } }
$('go').onclick = $('re').onclick = go; $('rep').onclick = $('bp').onclick = pause; $('deb').onclick = () => { if (filtre) filtre.frequency.setTargetAtTime(20000, A.currentTime, .1); go(); };
$('son').onclick = () => { sonOui = !sonOui; if (sortie) sortie.gain.value = sonOui ? 1 : 0; $('son').textContent = 'Son : ' + (sonOui ? 'oui' : 'non'); };
$('sec').onclick = () => { secousses = !secousses; $('sec').textContent = 'Secousses : ' + (secousses ? 'oui' : 'non'); }; if (matchMedia('(prefers-reduced-motion:reduce)').matches) $('sec').click();

let der = 0, acc = 0;
function boucle(t) { requestAnimationFrame(boucle); const dt = Math.min(.1, (t - der) / 1000 || 0); der = t; manette(); vivre(dt); if (etat === 'jeu' || etat === 'fin') { acc += dt; while (acc >= DT) { tic(); acc -= DT; } } else acc = 0; dessine(acc / DT); }
charge.then(() => { neuve(); tNaitre = 0; requestAnimationFrame(boucle); // les murs des salles suivantes sont préparés à l'avance, un par un
  let i = 0; const prep = () => { if (i < salles.length) { mur(salles[i++]); setTimeout(prep, 60); } else window.seve.pret = true; }; prep(); });
window.seve = { get e() { return e; }, get etat() { return etat; }, aller(s, r = 0) { e = Seve.creer(s, r); const k = camCible(salles[s], e.p.x, e.p.y); cam = { ...k }; avant = { x: e.p.x, y: e.p.y }; glisse = null; nomT = 2.6; }, robot(f) { auto = f; } };
}
