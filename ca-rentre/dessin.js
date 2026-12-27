// Dessins sur toile : ballon numéroté, plaques, filet, fresque du mur.
import { CanvasTexture, SRGBColorSpace, RepeatWrapping } from 'three';
import { LETTRES, NOMS, COULEURS } from './donnees.js';
export const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const tex = c => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };

// Écrit un nombre centré : fraction posée, racine avec sa barre
export function ecrire(g, s, x, y, h, large, trait) {
  const moins = s[0] === '−', c = moins ? s.slice(1) : s, f = c.split('/'), police = p => g.font = `900 ${p}px Rubik, sans-serif`;
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  const mes = k => { police(k * (f[1] ? .72 : 1)); const w = f[1] ? Math.max(g.measureText(f[0]).width, g.measureText(f[1]).width) + k * .16 : g.measureText(c.replace('√', '')).width + (c[0] === '√' ? k * .62 : 0); police(k); return [w, moins ? g.measureText('−').width + k * .04 : 0]; };
  let k = h; const [a, b] = mes(k); if (a + b > large) k *= large / (a + b);
  const [w, m] = mes(k), g0 = x - (w + m) / 2, X = g0 + m;
  const passe = plein => {
    const T = (t, u, v) => plein ? g.fillText(t, u, v) : g.strokeText(t, u, v);
    const L = pts => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); const o = g.lineWidth, st = g.strokeStyle; g.lineWidth = k * .085 + (plein ? 0 : trait); if (plein) g.strokeStyle = g.fillStyle; g.stroke(); g.lineWidth = o; g.strokeStyle = st; };
    police(k); if (moins) T('−', g0, y + k * .35);
    if (f[1]) { police(k * .72); for (const [t, dy] of [[f[0], -.12], [f[1], .66]]) T(t, X + (w - g.measureText(t).width) / 2, y + k * dy); L([[X, y], [X + w, y]]); }
    else if (c[0] === '√') { L([[X + k * .04, y + k * .06], [X + k * .15, y], [X + k * .3, y + k * .36], [X + k * .5, y - k * .48], [X + w + k * .03, y - k * .48]]); T(c.slice(1), X + k * .56, y + k * .35); }
    else T(c, X, y + k * .35);
  };
  g.lineWidth = trait; passe(false); passe(true);
}

export const PEAU = { a: '#e8742c', b: '#2a1108' };
const ton = (h, k) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
export function peindreBallon(c, g, nombre) {
  const W = c.width, H = c.height; const d = g.createLinearGradient(0, 0, 0, H); d.addColorStop(0, ton(PEAU.a, 1.15)); d.addColorStop(.5, PEAU.a); d.addColorStop(1, ton(PEAU.a, .74)); g.fillStyle = d; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(80,20,0,.16)'; for (let i = 0; i < 5200; i++) g.fillRect((i * 7919) % W, (i * 104729 % 99991) / 99991 * H, 2.4, 2.4);
  g.strokeStyle = PEAU.b; g.lineWidth = W / 110;
  for (const x of [0, .5, 1]) { g.beginPath(); g.moveTo(x * W, 0); g.lineTo(x * W, H); g.stroke(); }
  for (const u of [.25, .75]) for (const s of [-1, 1]) { g.beginPath(); g.moveTo((u - .25) * W, H * (.5 + s * .1)); g.bezierCurveTo((u - .13) * W, H * (.5 + s * .1), (u - .15) * W, H * (.5 + s * .3), u * W, H * (.5 + s * .3)); g.bezierCurveTo((u + .15) * W, H * (.5 + s * .3), (u + .13) * W, H * (.5 + s * .1), (u + .25) * W, H * (.5 + s * .1)); g.stroke(); }
  if (nombre) for (const u of [.25, .75]) { g.fillStyle = '#fff'; g.strokeStyle = '#1d0b05'; ecrire(g, nombre, u * W, H / 2, H * .27, W * .23, W / 62); }
}

const tache = (g, w, h, c) => { g.fillStyle = c; g.beginPath(); const n = 40; for (let i = 0; i <= n; i++) { const a = i / n * 6.283, r = .43 + .035 * Math.sin(i * 5.3) + .025 * Math.sin(i * 11.7); g.lineTo(w / 2 + Math.cos(a) * w * r, h / 2 + Math.sin(a) * h * r); } g.fill(); for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(w * (.08 + .84 * ((i * .37) % 1)), h * (i % 2 ? .94 : .06), w * .012 * (1 + i % 3), 0, 7); g.fill(); } };
export function plaque(i, mots) {
  const [c, g] = toile(256, mots ? 300 : 256); g.fillStyle = '#17131f'; g.fillRect(0, 0, 256, c.height); g.strokeStyle = COULEURS[i]; g.lineWidth = 12; g.strokeRect(6, 6, 244, c.height - 12);
  g.fillStyle = COULEURS[i]; g.font = '215px AMS'; g.textAlign = 'center'; g.fillText(LETTRES[i], 128, 206); g.lineWidth = 7; g.lineJoin = 'round'; g.strokeText(LETTRES[i], 128, 206);
  if (mots) { g.font = '700 30px Rubik'; g.fillStyle = '#fff'; g.fillText(NOMS[i], 128, 268, 226); }
  return tex(c);
}
export function planche(i) {   // panneau de basket peint à la bombe
  const [c, g] = toile(512, 384); g.fillStyle = '#ece7dc'; g.fillRect(0, 0, 512, 384); g.strokeStyle = '#1c1726'; g.lineWidth = 16; g.strokeRect(8, 8, 496, 368);
  g.save(); g.translate(56, 20); tache(g, 400, 344, COULEURS[i]); g.restore(); g.fillStyle = '#17131f'; g.font = '270px AMS'; g.textAlign = 'center'; g.fillText(LETTRES[i], 256, 286); g.lineWidth = 9; g.lineJoin = 'round'; g.strokeStyle = '#17131f'; g.strokeText(LETTRES[i], 256, 286); return tex(c);
}
export function etiquette(texte, coul) {
  const [c, g] = toile(640, 150); g.font = '900 92px Rubik'; const w = Math.min(620, g.measureText(texte).width + 70); g.fillStyle = '#17131f'; g.beginPath(); g.roundRect(320 - w / 2, 8, w, 134, 22); g.fill(); g.lineWidth = 9; g.strokeStyle = coul; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texte, 320, 80, 580); return tex(c);
}
export function nombreTex(t) { const [c, g] = toile(128, 96); g.fillStyle = '#fff'; g.font = '900 68px Rubik'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 64, 50); return tex(c); }
export function filet() {
  const [c, g] = toile(128, 128); g.lineCap = 'round';
  for (const [l, s] of [[17, 'rgba(40,30,60,.55)'], [11, '#f6f1ff']]) { g.lineWidth = l; g.strokeStyle = s; g.beginPath(); for (const [a, b, d, e] of [[-10, -10, 138, 138], [138, -10, -10, 138]]) { g.moveTo(a, b); g.lineTo(d, e); } g.stroke(); }
  const t = tex(c); t.wrapS = t.wrapT = RepeatWrapping; return t;
}
export function lueur() { const [c, g] = toile(128, 128), d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.25, 'rgba(255,255,255,.45)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); return tex(c); }

export function fresque(haute) {   // haute : titre sur deux lignes, pour le téléphone
  const W = haute ? 1125 : 2048, H = haute ? 1000 : 820, [c, g] = toile(W, H); g.textAlign = 'center'; g.lineJoin = 'round';
  const halo = (x, y, r, col) => { x *= W; y *= H; const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, col); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, W, H); };
  halo(.27, .5, 480, 'rgba(255,45,135,.5)'); halo(.73, .5, 500, 'rgba(30,190,220,.45)'); halo(.5, .7, 400, 'rgba(255,190,40,.3)');
  g.save(); g.translate(W / 2, haute ? 470 : 520); g.rotate(-.045); g.font = '330px "Wet Paint"';
  const l = haute ? ['ÇA', 'RENTRE'] : ['ÇA RENTRE'], w = Math.min(1, (W - (haute ? 150 : 268)) / Math.max(...l.map(t => g.measureText(t).width))); g.scale(w, w);
  const d = g.createLinearGradient(0, -260, 0, 60); d.addColorStop(0, '#ffe14d'); d.addColorStop(.5, '#ff7a3c'); d.addColorStop(1, '#ff2d87');
  l.forEach((T, i) => { g.save(); g.translate(0, i * 350); g.lineWidth = 74; g.strokeStyle = '#120c1c'; g.strokeText(T, 12, 16); g.lineWidth = 46; g.strokeStyle = '#35d9e6'; g.strokeText(T, 0, 0); g.lineWidth = 26; g.strokeStyle = '#fff'; g.strokeText(T, 0, 0); g.fillStyle = d; g.fillText(T, 0, 0); g.restore(); }); g.restore();
  g.fillStyle = 'rgba(255,255,255,.88)'; g.font = '92px Sedgwick';
  const tags = haute ? [['un nombre, un panier', 600, 945, -.04, .85], ['π', 990, 300, .15, 1.5], ['√2', 150, 330, -.1, 1], ['1/3', 940, 130, .08, .9]] : [['un nombre, un panier', 1650, 740, -.05, .72], ['3 ∈', 190, 210, -.12, 1.1], ['π', 1880, 190, .15, 1.6], ['√2', 330, 745, .06, 1.2], ['∞', 1660, 150, -.1, 1.5], ['1/3', 640, 160, .08, 1]];
  for (const [t, x, y, r, s] of tags) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.fillText(t, 0, 0); g.restore(); }
  if (!haute) { g.font = '100px AMS'; g.fillText('N', 290, 200); }
  g.save(); g.translate(haute ? -478 : 0, haute ? 10 : 0); g.strokeStyle = '#ffd23f'; g.lineWidth = 13; g.beginPath(); g.moveTo(960, 150); g.lineTo(940, 70); g.lineTo(995, 110); g.lineTo(1030, 40); g.lineTo(1065, 110); g.lineTo(1120, 70); g.lineTo(1100, 150); g.closePath(); g.stroke(); g.restore();
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(0,0,0,${.15 + (i % 5) * .12})`; g.fillRect((i * 7919) % W, (i * 104729 % 9973) / 9973 * H, 3 + i % 9, 2 + i % 3); }
  return tex(c);
}
export function marquage() {   // lignes du terrain
  const [c, g] = toile(1024, 1024); g.strokeStyle = 'rgba(240,236,250,.8)'; g.lineWidth = 11; g.strokeRect(300, 60, 424, 470); g.beginPath(); g.arc(512, 530, 150, 0, 7); g.stroke(); g.beginPath(); g.arc(512, 60, 480, 0, Math.PI); g.stroke(); g.fillStyle = 'rgba(255,45,135,.28)'; g.fillRect(306, 66, 412, 458);
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 2600; i++) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect((i * 7919) % 1024, (i * 104729 % 9973) / 9973 * 1024, 2 + i % 7, 2 + i % 5); } return tex(c);
}

// Médaillon : le ballon vu de face avec son nombre, pour l'affichage
export function medaillon(c, nombre) { const g = c.getContext('2d'), W = c.width, r = W / 2; g.clearRect(0, 0, W, W); g.save(); g.beginPath(); g.arc(r, r, r - 4, 0, 7); g.clip(); const d = g.createRadialGradient(r * .7, r * .55, r * .1, r, r, r * 1.15); d.addColorStop(0, ton(PEAU.a, 1.3)); d.addColorStop(.55, PEAU.a); d.addColorStop(1, ton(PEAU.a, .6)); g.fillStyle = d; g.fillRect(0, 0, W, W); g.strokeStyle = PEAU.b; g.lineWidth = W / 42; for (const s of [-1, 1]) { g.beginPath(); g.arc(r + s * r * 1.36, r, r * .85, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(0, r * .42); g.quadraticCurveTo(r, r * .12, W, r * .42); g.moveTo(0, r * 1.58); g.quadraticCurveTo(r, r * 1.88, W, r * 1.58); g.stroke(); g.restore(); g.lineWidth = 6; g.strokeStyle = '#17131f'; g.beginPath(); g.arc(r, r, r - 4, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.strokeStyle = '#1d0b05'; ecrire(g, nombre, r, r, W * .46, W * .74, W / 16); }
// Balle de tennis et boule de bowling, avec ce qu'elles portent
export function balle(sorte, texte, coul, k = 1) {
  const [c, g] = toile(1024, 512), W = 1024, H = 512; if (sorte === 'tennis') { g.fillStyle = '#d6f03c'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(120,150,0,.22)'; for (let i = 0; i < 6000; i++) g.fillRect((i * 7919) % W, (i * 104729 % 99991) / 99991 * H, 5, 1.6); g.strokeStyle = '#f7f7ee'; g.lineWidth = 15; g.beginPath(); for (let i = 0; i <= 200; i++) { const a = i / 200 * 6.283; g.lineTo((i / 200) * W, H / 2 + Math.sin(a * 2 + 1.57) * 170); } g.stroke(); }
  else { g.fillStyle = coul; g.fillRect(0, 0, W, H); for (let i = 0; i < 46; i++) { g.strokeStyle = i % 2 ? 'rgba(255,255,255,.13)' : 'rgba(0,0,0,.2)'; g.lineWidth = 6 + i * 7 % 26; g.beginPath(); const y = i * 97 % H; g.moveTo(0, y); g.bezierCurveTo(W * .3, y + 140 * Math.sin(i), W * .6, y - 160 * Math.cos(i * 2), W, y); g.stroke(); } }
  for (const u of [.25, .75]) { if (sorte === 'tennis') { g.fillStyle = '#1b2208'; g.strokeStyle = '#eaff7a'; ecrire(g, texte, u * W, H / 2, H * .34 * k, W * .27, W / 80); } else { g.fillStyle = '#17131f'; g.beginPath(); g.ellipse(u * W, H / 2, 125, 118, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.strokeStyle = '#17131f'; signe(g, texte, u * W, H / 2, 150 * k, 215); } } return tex(c);
}
// Un ensemble (ℕ, ℤ…) avec sa vraie lettre, ou un intervalle
const ENS = { 'ℕ': 'N', 'ℤ': 'Z', '𝔻': 'D', 'ℚ': 'Q', 'ℝ': 'R' };
export function signe(g, t, x, y, h, large) { const e = ENS[t]; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; if (!e && !/[;<>≤≥|]/.test(t)) return ecrire(g, t, x, y, h * .8, large, h * .1); let k = e ? h * 1.15 : h; g.font = e ? `${k}px AMS` : `900 ${k}px Rubik`; const w = g.measureText(e || t).width; if (w > large) { k *= large / w; g.font = e ? `${k}px AMS` : `900 ${k}px Rubik`; } g.lineWidth = Math.max(4, k * .09); g.strokeText(e || t, x, y + k * .36); g.fillText(e || t, x, y + k * .36); if (e) { g.lineWidth = k * .03; const s = g.strokeStyle; g.strokeStyle = g.fillStyle; g.strokeText(e, x, y + k * .36); g.strokeStyle = s; } }
export const pastille = (cv, t, coul) => { const g = cv.getContext('2d'), W = cv.width, r = W / 2; g.clearRect(0, 0, W, W); const d = g.createRadialGradient(r * .7, r * .55, r * .1, r, r, r * 1.1); d.addColorStop(0, '#fff'); d.addColorStop(.3, coul); d.addColorStop(1, ton(coul, .5)); g.fillStyle = d; g.beginPath(); g.arc(r, r, r - 4, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = '#17131f'; g.stroke(); g.fillStyle = '#17131fd0'; g.beginPath(); g.arc(r, r, r * .7, 0, 7); g.fill(); g.fillStyle = '#fff'; g.strokeStyle = '#17131f'; signe(g, t, r, r, W * .5, W * .64); };
