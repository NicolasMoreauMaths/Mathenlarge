import { T, L, NIVEAUX, ou, pente, sens, simplifier, juger, cache, nb } from './regles.js';
import { creer } from './scene.js';
const $ = i => document.getElementById(i), papier = $('papier'), toile = $('trace'), x = toile.getContext('2d');
const MOI = '#0b8457', LUI = '#c42f2f', ENCRE = '#3a3f55';
let S, n = 0, N = NIVEAUX[0], C = [], pile = [], etat = 'attente', t = 0, montre = 0, R = null, W, H, G, trait = null, prise = -1, fini = false, portrait = false, suite = null, ronde = 0, pasT = 0, rapide = 1, demo = null, cleFaite = false;

/* ---------- Sons ---------- */
const ctx = new (window.AudioContext || window.webkitAudioContext)(), gm = ctx.createGain(), gb = ctx.createGain(), sons = {}; gm.connect(ctx.destination); gb.connect(ctx.destination);
const vol = () => { gm.gain.value = $('rm').value / 100 * .7; gb.gain.value = $('rb').value / 100; try { localStorage.setItem('mel-la-ronde-son', $('rm').value + ',' + $('rb').value); } catch {} };
try { const v = localStorage.getItem('mel-la-ronde-son')?.split(','); if (v) { $('rm').value = v[0]; $('rb').value = v[1]; } } catch {} vol(); $('rm').oninput = $('rb').oninput = vol;
for (const s of ['musique', 'pas1', 'pas2', 'pas3', 'casier', 'serrure', 'porte', 'choc', 'inter', 'succes', 'crayon-1', 'gomme-1', 'clic']) fetch(`sons/${s}.mp3`).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { sons[s] = b; if (s === 'musique') { const q = ctx.createBufferSource(); q.buffer = b; q.loop = true; q.connect(gm); q.start(); } }).catch(() => {});
const jouer = (s, v = 1, r = 1) => { if (!sons[s] || ctx.state !== 'running') return; const q = ctx.createBufferSource(), g = ctx.createGain(); q.buffer = sons[s]; q.playbackRate.value = r; g.gain.value = v; q.connect(g).connect(gb); q.start(); };
addEventListener('pointerdown', () => ctx.resume(), true); addEventListener('keydown', () => ctx.resume(), true); ctx.resume();
document.addEventListener('visibilitychange', () => document.hidden ? ctx.suspend() : ctx.resume());

/* ---------- Mise en page : la règle du papier et le couloir sont à la même hauteur ---------- */
const X = a => G.x0 + (G.x1 - G.x0) * a / T, Y = d => G.y0 + (G.y1 - G.y0) * d / L;
function placer() {
  W = innerWidth; H = innerHeight; portrait = W < 700 && H > W; const ras = H < 480, D = $('dit').style, B = $('bas').style; let cx, lg = 1e4, kp = 1, droite = W - 14;
  if (portrait) { const gx = Math.round(W * .38); cx = gx * .5 - 2; lg = gx - 4; kp = .8; G = { x0: gx + 30, x1: W - 20, y1: 264, y0: H - 118 }; Object.assign(D, { left: '14px', right: '14px', top: '58px', height: '96px', width: 'auto' }); Object.assign(B, { left: '12px', right: '12px', bottom: '14px', width: 'auto' }); }
  else if (ras) { const gx = W * .34; cx = gx * .52; kp = 1.3; G = { x0: gx + 34, x1: W - 30, y1: 112, y0: H - 82 }; Object.assign(D, { left: '66px', right: '66px', top: '4px', height: '66px', width: 'auto' }); Object.assign(B, { left: 'auto', right: '12px', bottom: '8px', width: 'auto' }); }
  else { const gx = Math.max(W * .4, W - 980); cx = gx * .52; droite = Math.min(W - 24, gx + 1000); G = { x0: gx + 56, x1: droite - 34, y1: 196, y0: H - 138 }; Object.assign(D, { left: gx + 'px', right: 'auto', width: Math.min(droite, W - 70) - gx + 'px', top: '14px', height: '122px' }); Object.assign(B, { left: 'auto', right: W - droite + 'px', bottom: '18px', width: 'auto' }); }
  const h = ras ? 26 : 40; Object.assign(papier.style, { left: G.x0 - (ras || portrait ? 34 : 56) + 'px', top: G.y1 - h + 'px', width: Math.min(W, G.x1 + (portrait ? 18 : 30)) - G.x0 + (ras || portrait ? 34 : 56) + 'px', height: G.y0 - G.y1 + h + (ras ? 30 : 46) + 'px' });
  const k = Math.min(devicePixelRatio || 1, 2); toile.width = W * k; toile.height = H * k; x.setTransform(k, 0, 0, k, 0, 0); S?.cadrer(W, H, cx, G.y0, G.y1, lg, kp); G.cx = cx;
}
addEventListener('resize', placer);

/* ---------- Dessin du graphique ---------- */
function ligne(P, c, ep, tirets = []) { x.strokeStyle = c; x.lineWidth = ep; x.setLineDash(tirets); x.lineJoin = x.lineCap = 'round'; x.beginPath(); P.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); x.stroke(); x.setLineDash([]); }
const mot = (s, a, b, c, al = 'center', f = 500, h = 14) => { x.font = `${f} ${h}px Rubik`; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(s, a, b); };
const rond = (a, b, r, c, bord) => { x.beginPath(); x.arc(a, b, r, 0, 7); if (c) { x.fillStyle = c; x.fill(); } if (bord) { x.strokeStyle = bord; x.lineWidth = 3; x.stroke(); } };
function etiquette(s, a, b, c, h, dr = 1) { const [u, v] = [X(b[0]) - X(a[0]), Y(b[1]) - Y(a[1])], l = Math.hypot(u, v) || 1, g = v > 0 ? 1 : -1; mot(s, (X(a[0]) + X(b[0])) / 2 + g * v / l * 13, (Y(a[1]) + Y(b[1])) / 2 - g * u / l * 13, c, 'left', 700, h); }
function dessiner() {
  x.clearRect(0, 0, W, H); const pt = G.y0 - G.y1 < 260, f = pt ? 11 : 14;
  for (let i = 0; i <= T; i++) { x.strokeStyle = i ? '#7d94bf66' : ENCRE; x.lineWidth = i ? 1 : 2; x.beginPath(); x.moveTo(X(i), Y(0)); x.lineTo(X(i), Y(L)); x.stroke(); if (!portrait || i % 2 === 0) mot(i, X(i), Y(0) + (pt ? 10 : 15), ENCRE, 'center', 500, f); }
  for (let i = 0; i <= L; i++) { x.strokeStyle = i ? '#7d94bf66' : ENCRE; x.lineWidth = i ? 1 : 2; x.beginPath(); x.moveTo(X(0), Y(i)); x.lineTo(X(T), Y(i)); x.stroke(); mot(i, X(0) - 8, Y(i), ENCRE, 'right', 500, f); }
  mot(pt || portrait ? 'Distance (m)' : 'Distance depuis l’entrée (m)', X(0) - (pt || portrait ? 22 : 30), Y(L) - (pt ? 15 : 24), ENCRE, 'left', 500, f); mot('Temps (s)', X(T) + 6, Y(0) + (pt ? 21 : 33), ENCRE, 'right', 500, f);
  const gar = N.garde && etat !== 'demo', jg = etat === 'ronde' ? t : T;
  if (gar) { const P = N.garde.filter(p => p[0] < jg); P.push([jg, ou(N.garde, jg)]); ligne(P, LUI, pt ? 3 : 4); if (jg > 4) etiquette('Gardien', ...(N.noir ? [[0, 0], [2.6, 3.9]] : [[1, 10], [4, 7]]), LUI, f); }
  const Q = demo || (trait && trait.length > 1 ? trait : C), vit = etat === 'joue' || etat === 'perdu' || etat === 'gagne';
  if (etat !== 'ronde') {
    if (Q.length > 1) { const J = etat === 'demo' ? [...Q.filter(p => p[0] < t), [Math.min(t, Q.at(-1)[0]), ou(Q, t)]] : Q; ligne(J, vit ? '#0b845766' : MOI, pt ? 4 : 5); if (vit) { const e = Math.min(t, Q.at(-1)[0]); ligne([...Q.filter(p => p[0] < e), [e, ou(Q, e)]], MOI, pt ? 4 : 5); if (t > e) ligne([[e, ou(Q, e)], [t, ou(Q, e)]], MOI, 2, [3, 6]); } if (!trait && !demo) for (const p of Q) rond(X(p[0]), Y(p[1]), pt ? 5 : 6, '#fff', MOI); if (R?.seg) ligne([C[R.seg - 1], C[R.seg]], '#d9480f', 6, [8, 8]); }
    else if (etat === 'trace') { const b = (Math.sin(performance.now() / 260) + 1) * 3; rond(X(0), Y(N.depart), 9 + b, '#0b845733'); rond(X(0), Y(N.depart), 7, MOI); }
    if (Q.length > 1 && !R?.seg) { const e = trait ? 1.6 : Math.min(1.6, Q[1][0]); etiquette('Toi', Q[0], [e, ou(Q, e)], MOI, f); }
  }
  // Le fil qui relie le personnage à sa courbe.
  const fil = (p, c, d, tt) => { const [a] = S.ecran(p, 0); x.strokeStyle = c; x.lineWidth = 2; x.setLineDash([5, 6]); x.beginPath(); x.moveTo(a + 14, Y(d)); x.lineTo(X(tt), Y(d)); x.stroke(); x.setLineDash([]); rond(X(tt), Y(d), 8, c, '#fff'); };
  const A = etat === 'trace' && !fini ? (trait || prise >= 0 ? montre : -1) : etat === 'trace' ? -1 : t;
  if (A >= 0) { x.strokeStyle = '#3a3f5588'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X(A), Y(0)); x.lineTo(X(A), Y(L)); x.stroke(); if (gar && (!N.noir || etat !== 'trace')) fil('g', LUI, ou(N.garde, A), A); if (etat !== 'ronde' && Q.length) fil('e', MOI, ou(Q, A), A); }
  if (etat === 'perdu' && !R.vide) { rond(X(R.t), Y(ou(C, R.t)), 15, null, '#d9480f'); }
}

/* ---------- Ce que dit le jeu ---------- */
const dire = (a, b, c = '') => { const nbsp = s => s.replace(/(\d) (m|s)\b/g, '$1\u00a0$2').replace(/ ([:?!])/g, '\u00a0$1'); $('dt').textContent = nbsp(a); $('dp').textContent = nbsp(b || ''); $('dit').className = c; };
const consigne = () => dire(...[
  ['Prends la clé, puis va à la porte.', 'La clé est dans le casier, à 4 m : il te faut 2 s sur place. La porte est à 10 m.'],
  ['Va à la porte sans être vu.', 'Le gardien éclaire 4 m devant lui. Il ne te voit pas si tu es arrêté entre deux meubles, à 3 m ou à 7 m.'],
  ['Tu as ton sac. Reviens à l’entrée en 12 s.', 'Cette fois, le gardien reste dans le noir : tu n’as que sa courbe. Les cachettes sont à 3 m et à 7 m.'],
][n]);
const bravo = [
  ['La porte s’ouvre.', 'Au casier, ton trait était plat : le temps passe, la distance ne change pas. Donc tu ne bouges pas.'],
  ['Tu récupères ton sac.', 'Là où les deux courbes se coupent, vous étiez au même endroit, au même moment. Heureusement, tu étais caché.'],
  ['Tu es sorti, avec ton sac !', 'Ta courbe descend : tu te rapproches de l’entrée. Plus elle est raide, plus tu vas vite.'],
];
function boutons() { const tr = etat === 'trace' || etat === 'perdu'; $('annuler').hidden = $('effacer').hidden = !tr; $('annuler').disabled = !pile.length; $('effacer').disabled = C.length < 2; $('go').hidden = etat === 'demo' || etat === 'ronde'; $('go').disabled = tr && C.length < 2; $('go').textContent = etat === 'joue' ? (rapide > 1 ? 'Vitesse normale' : 'Aller plus vite') : etat === 'gagne' ? (n === 2 ? 'Rejouer' : 'Continuer') : etat === 'apres' ? 'À moi' : etat === 'perdu' ? 'Relancer' : 'Lancer'; }
function tracer() { etat = 'trace'; R = null; t = 0; S.alerte(false); $('bulle').hidden = true; boutons(); }
function entrer(k) {
  n = k; N = NIVEAUX[n]; demo = null; trait = null; prise = -1; C = [[0, N.depart]]; pile = []; R = null; t = 0; cleFaite = false; S.niveau(N); S.alerte(false); S.eleve(N.depart, 0, N.depart ? -1 : 1, false, false, 0);
  if (N.ronde) { etat = 'ronde'; dire('Regarde le gardien.', 'Sa courbe se trace pendant qu’il marche. Elle descend : il revient vers l’entrée.'); } else { consigne(); tracer(); } boutons();
}
$('debut').onclick = () => { $('charge').hidden = true; jouer('clic'); demo = [[0, 0], [4, 6]]; etat = 'demo'; t = 0; dire('Regarde.', 'Le trait dit où tu es à chaque seconde. Il monte : tu t’éloignes de l’entrée.'); boutons(); };
$('go').onclick = () => {
  jouer('clic');
  if (etat === 'joue') { rapide = rapide > 1 ? 1 : 3; return boutons(); }
  if (etat === 'apres') { demo = null; return entrer(0); }
  if (etat === 'gagne') return entrer((n + 1) % 3);
  R = juger(N, C); cleFaite = false; S.ouvrir(0); S.alerte(false); $('bulle').hidden = true; rapide = 1; t = 0;
  if (R.seg) { etat = 'perdu'; t = R.t; dire(...R.dit, 'non'); jouer('inter'); return boutons(); }
  etat = 'joue'; consigne(); S.eleve(N.depart, 0, N.depart ? -1 : 1, false, false, 0); boutons();
};
$('effacer').onclick = () => { pile.push(C); C = [[0, N.depart]]; jouer('gomme-1'); consigne(); tracer(); };
$('annuler').onclick = () => { C = pile.pop(); jouer('gomme-1', .6); consigne(); tracer(); };
$('breg').onclick = () => $('reg').hidden = !$('reg').hidden;

/* ---------- Le crayon ---------- */
const caler = (v, m) => Math.max(0, Math.min(m, v)), pos = e => [caler((e.clientX - G.x0) / (G.x1 - G.x0) * T, T), caler((e.clientY - G.y0) / (G.y1 - G.y0) * L, L)];
let recul = 0, max = 0, bouge = false;
papier.addEventListener('pointerdown', e => {
  $('reg').hidden = true; if (etat !== 'trace' && etat !== 'perdu') return; if (etat === 'perdu') { consigne(); tracer(); }
  papier.setPointerCapture(e.pointerId); const p = pos(e), r = e.pointerType === 'mouse' ? 13 : 24; pile.push(C.map(q => [...q])); bouge = false; recul = 0; max = p[0];
  prise = C.findIndex((q, i) => i && i < C.length - 1 && Math.hypot(X(q[0]) - e.clientX, Y(q[1]) - e.clientY) < r);
  const z = C.at(-1), bout = C.length > 1 && Math.hypot(X(z[0]) - e.clientX, Y(z[1]) - e.clientY) < r * 1.5;
  if (bout) { trait = C.map(q => [...q]); max = z[0]; } else if (prise < 0) { trait = [...C.filter(q => q[0] < p[0] - .05)]; if (!trait.length) trait = [[0, N.depart]]; if (p[0] < .3) trait = [[0, N.depart]]; else if (C.at(-1)[0] > p[0] && Math.abs(ou(C, p[0]) - p[1]) < .6) trait.push([p[0], ou(C, p[0])]); else trait.push(p); }
  montre = bout ? z[0] : p[0]; jouer('crayon-1', .5); boutons();
});
papier.addEventListener('pointermove', e => {
  if (!trait && prise < 0) return; const p = pos(e); bouge = true;
  if (prise >= 0) { const a = C[prise - 1][0] + .5, b = C[prise + 1] ? C[prise + 1][0] - .5 : T; C[prise] = [Math.max(a, Math.min(b, Math.round(p[0] * 2) / 2)), Math.round(p[1] * 2) / 2]; montre = C[prise][0]; return; }
  const d = trait.at(-1); max = Math.max(max, p[0]); recul = Math.max(recul, max - p[0]);
  if (p[0] > d[0] + .02) trait.push(p); else if (p[0] < d[0] - .25) { while (trait.length > 1 && trait.at(-1)[0] >= p[0]) trait.pop(); } else if (trait.length > 1) d[1] = p[1];
  montre = trait.at(-1)[0];
});
const lacher = () => {
  if (!trait && prise < 0) return; if (trait) { C = trait.length > 1 ? simplifier(trait) : trait; if (recul > 1.2) dire('Le temps ne recule pas.', 'Sur ce papier, aller à gauche, c’est revenir dans le passé. Pour revenir sur tes pas, fais descendre le trait.'); else if ($('dt').textContent.startsWith('Le temps')) consigne(); }
  trait = null; prise = -1; t = 0; boutons();
};
papier.addEventListener('pointerup', lacher); papier.addEventListener('pointercancel', lacher);

/* ---------- Le temps qui passe ---------- */
function avancer(dt) {
  const Q = demo || (trait && trait.length > 1 ? trait : C); let A = 0;
  if (etat === 'demo') { t = Math.min(t + dt, 4); A = t; if (t >= 4) { etat = 'apres'; dire('À 4 s, tu es à 6 m.', 'Le point vert et ton personnage sont toujours à la même hauteur. À toi de tracer.'); boutons(); } }
  else if (etat === 'apres') A = t;
  else if (etat === 'ronde') { t += dt * 2; A = t; if (t >= T) { consigne(); tracer(); A = 0; } }
  else if (etat === 'joue') {
    t = Math.min(t + dt * rapide, R.t); A = t;
    if (!cleFaite && N.cle && R.t > t && ou(C, t) === N.cle && pente(C, t) === 0 && pente(C, t - .3) === 0) { cleFaite = true; jouer('casier'); }
    if (t >= R.t) { if (R.ok) { etat = 'gagne'; suite = 0; jouer(n < 2 ? 'porte' : 'serrure'); jouer('succes', .8); dire(...bravo[n], 'oui'); } else { etat = 'perdu'; dire(...R.dit, 'non'); if (/vu|croisez/.test(R.dit[0])) { jouer('choc', .5); S.alerte(true); $('bulle').hidden = false; } else jouer('inter'); } boutons(); }
  } else if (etat === 'perdu' || etat === 'gagne') A = t; else A = trait || prise >= 0 ? montre : 0;
  const main = trait || prise >= 0, mv = etat === 'joue' || etat === 'demo' || trait || prise >= 0, d0 = ou(Q, A), pres = N.caches.find(c => Math.abs(c - d0) < .3), d = main && pres !== undefined && Math.abs(ou(Q, A) - ou(Q, A - .4)) < .2 ? pres : d0, v = d !== d0 ? 0 : mv ? pente(Q, A) : 0, ca = N.garde && etat !== 'ronde' ? cache(N, Q, A) || ((!mv || (main && v === 0)) && N.caches.includes(d)) : false;
  S.eleve(d, v, Q.length > 1 ? sens(Q, A) : N.depart ? -1 : 1, ca, N.cle === d && v === 0 && Q.length > 1, dt);
  S.montrer(etat !== 'ronde');
  const g = N.garde && etat !== 'demo' && etat !== 'apres'; S.garde(g && (!N.noir || ['joue', 'perdu', 'gagne'].includes(etat)), g ? ou(N.garde, A) : 0, g && (mv || etat === 'ronde') ? pente(N.garde, A) : 0, g ? sens(N.garde, A) : 1, dt);
  if (etat === 'gagne' && n < 2 && suite < 1) { suite = Math.min(1, suite + dt * 2); S.ouvrir(suite); }
  const vm = Math.max(etat === 'ronde' ? Math.abs(pente(N.garde, A)) : Math.abs(v)); if (vm && (etat === 'joue' || etat === 'demo' || etat === 'ronde')) { pasT -= dt; if (pasT < 0) { jouer('pas' + (1 + Math.floor(Math.random() * 3)), .55, .95 + Math.random() * .1); pasT = .52 / Math.max(.8, Math.min(2.2, vm)); } }
  if (!$('bulle').hidden) { const [a, b] = S.ecran('g', 2.1); $('bulle').style.transform = `translate(${a - 15}px,${Math.max(b - 30, 4)}px)`; }
}
let av = 0, lent = 0; function image(h) { const dt = Math.min(.1, (h - av) / 1000 || 0); av = h; avancer(dt); S.dessiner(); dessiner(); if (dt > .045) { if (++lent > 60) { lent = 0; if (S.leger()) placer(); } } else lent = Math.max(0, lent - 1); requestAnimationFrame(image); }
placer(); document.fonts.load('500 14px Rubik'); document.fonts.load('700 14px Rubik');
creer($('toile'), k => $('debut').textContent = `Chargement… ${Math.round(k * 100)} %`).then(s => { S = s; placer(); S.niveau(N); C = [[0, 0]]; S.eleve(0, 0, 1, false, false, 0); $('debut').disabled = false; $('debut').textContent = 'Entrer'; requestAnimationFrame(image); window.ronde = { voir: () => ({ etat, n, C, t }), entrer, XY: (a, b) => [X(a), Y(b)], poser: q => C = q }; }).catch(e => { $('debut').textContent = 'Le jeu n’a pas pu se charger. Recharge la page.'; console.error(e); });
