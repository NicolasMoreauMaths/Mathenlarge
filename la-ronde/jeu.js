import { T, L, ou, pente, sens, simplifier, juger, cache, parti, ouverte, auRdv, pris, regarde, deplier, tomber, chariot, relever, resoudre, fautes, voit, nb } from './regles.js';
import { NUITS, TUTO, auHasard } from './nuits.js';
import { creer } from './scene.js';
import { creerCarte } from './cahier.js';
const $ = i => document.getElementById(i), papier = $('papier'), toile = $('trace'), x = toile.getContext('2d');
const MOI = '#0b8457', LUI = '#c42f2f', ELLE = '#7a3db8', AMI = '#1f5fd0', ENCRE = '#3a3f55', ALERTE = '#d9480f';
// etat : menu, visite (on montre les nouveautés), demo, apres, ronde (on regarde), releve (on trace la ronde du gardien), trace, joue, perdu, gagne
let tombe = -1, S, nuit = 0, n = 0, N = NUITS[0].P[0], C = [], pile = [], etat = 'menu', t = 0, montre = 0, R = null, W, H, G, trait = null, prise = -1, portrait = false, suite = 0, pasT = 0, rapide = 1, demo = null, cleFaite = false, amiVu = false, rates = 0, aide = 0, pause = false, ferme = '', tl = 0, libre = null, tuto = -1, vis = 0;
const tout = new URLSearchParams(location.search).has('tout');
let relu = null; // la courbe mise de côté pendant qu'on relit les explications
let save = { faits: [], p: {} }; try { save = { ...save, ...JSON.parse(localStorage.getItem('mel-la-ronde')) }; } catch {}
// Les nuits 2 à 6 ont été refaites le 02/01/2027 : on ne garde d'une ancienne partie que la première.
if (save.v !== 2) { save.faits = save.faits.filter(i => i === 0); save.p = save.p[0] ? { 0: save.p[0] } : {}; save.vus = save.vus?.['0.0'] ? { '0.0': 1, '0.1': save.vus['0.1'] } : {}; save.v = 2; }
const garder = () => { try { localStorage.setItem('mel-la-ronde', JSON.stringify(save)); } catch {} };
const permis = i => tout || i === 0 || save.faits.includes(i - 1) || save.faits.includes(i), fini = () => tout || save.faits.length === NUITS.length;

/* ---------- Sons ---------- */
const ctx = new (window.AudioContext || window.webkitAudioContext)(), gm = ctx.createGain(), gb = ctx.createGain(), sons = {}; gm.connect(ctx.destination); gb.connect(ctx.destination);
const vol = () => { gm.gain.value = $('rm').value / 100 * .7; gb.gain.value = $('rb').value / 100; try { localStorage.setItem('mel-la-ronde-son', $('rm').value + ',' + $('rb').value); } catch {} };
try { const v = localStorage.getItem('mel-la-ronde-son')?.split(','); if (v) { $('rm').value = v[0]; $('rb').value = v[1]; } } catch {} vol(); $('rm').oninput = $('rb').oninput = vol;
for (const s of ['musique', 'pas1', 'pas2', 'pas3', 'casier', 'serrure', 'porte', 'choc', 'claque', 'inter', 'succes', 'page', 'grince', 'bois', 'tic', 'crayon-1', 'gomme-1', 'clic']) fetch(`sons/${s}.mp3`).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { sons[s] = b; if (s === 'musique') musique(s); }).catch(() => {});
let air = null; const musique = s => { if (!sons[s]) return; air?.stop(); air = ctx.createBufferSource(); air.buffer = sons[s]; air.loop = true; air.connect(gm); air.start(); };
const jouer = (s, v = 1, r = 1) => { if (!sons[s] || ctx.state !== 'running') return; const q = ctx.createBufferSource(), g = ctx.createGain(); q.buffer = sons[s]; q.playbackRate.value = r; g.gain.value = v; q.connect(g).connect(gb); q.start(); };
addEventListener('pointerdown', () => ctx.resume(), true); addEventListener('keydown', () => ctx.resume(), true); ctx.resume();
document.addEventListener('visibilitychange', () => document.hidden ? ctx.suspend() : ctx.resume());

/* ---------- Mise en page : la règle du papier et le couloir sont à la même hauteur ---------- */
const X = a => G.x0 + (G.x1 - G.x0) * a / T, Y = d => G.y0 + (G.y1 - G.y0) * d / L;
// Téléphone debout : grand papier quand on trace, grande scène quand on regarde. « vue » glisse de 0 à 1.
let vue = 0, attente = 0; const regarder = () => ['joue', 'ronde', 'visite'].includes(etat), calme = matchMedia('(prefers-reduced-motion:reduce)');
function glisser(dt) { if (!portrait) return; attente = regarder() ? 1.1 : Math.max(0, attente - dt); const c = regarder() || (attente > 0 && (etat === 'perdu' || etat === 'gagne')) ? 1 : 0; if (vue === c) return; vue = calme.matches ? c : c > vue ? Math.min(1, vue + dt * 3) : Math.max(0, vue - dt * 3); if (N.plan || N.mur) placer(); }
function placer() {
  const doux = vue * vue * (3 - 2 * vue);
  W = innerWidth; H = innerHeight; portrait = H > W; document.body.classList.toggle('ras', H < 480); document.body.classList.toggle('debout', portrait); const ras = H < 480, D = $('dit').style, B = $('bas').style; const plan = !!N.plan; let zone, cx, lg = 1e4, kp = 1, droite = W - 14;
  // Debout : le lieu en haut, sur toute la largeur, et le papier dessous. Rien n'est partagé en deux colonnes.
  if (portrait) { const z = 142, y0 = H - 106, r = y0 - z, mh = Math.round(plan ? r * (.38 + .2 * doux) : N.mur ? r * (.42 + .18 * doux) : Math.min(W * .43, r * .4)); zone = [0, z, W, mh]; if (plan) zone = [6, z + 14, W - 12, mh - 12]; kp = 1.4; G = { x0: 46, x1: W - 22, y1: z + mh + 42, y0 }; if (N.mur) cx = W / 2; Object.assign(D, { left: '0', right: '0', top: '54px', height: 'auto', width: 'auto' }); Object.assign(B, { left: '12px', right: '12px', bottom: '12px', width: 'auto' }); }
  // Couché et peu haut : la consigne, le lieu et les boutons à gauche, le papier sur toute la hauteur à droite.
  else if (ras) { const g = Math.round(W * .46), z = 132; zone = plan ? [6, z + 10, g - 14, H - z - 66] : [4, z, g - 8, H - z - 54]; kp = 1.4; cx = g / 2; G = { x0: g + 38, x1: W - 30, y1: 46, y0: H - 46 }; Object.assign(D, { left: '0', right: 'auto', top: '54px', height: 'auto', width: g - 4 + 'px' }); Object.assign(B, { left: '12px', right: 'auto', bottom: '8px', width: g - 24 + 'px' }); }
  else { const gx = Math.max(W * .4, W - 980); cx = gx * .52; droite = Math.min(W - 24, gx + 1000); G = { x0: gx + 56, x1: droite - 34, y1: 196, y0: H - 138 }; if (plan) zone = [14, 100, gx - 30, H - 130]; Object.assign(D, { left: gx + 'px', right: 'auto', width: Math.min(droite, W - 122) - gx + 'px', top: '14px', height: '122px' }); Object.assign(B, { left: 'auto', right: W - droite + 'px', bottom: '18px', width: 'auto' }); }
  const h = ras ? 26 : portrait ? 38 : 40, [ya, yb] = (portrait || ras) && N.mur ? [zone[1] + zone[3] - 8, zone[1] + 14] : [G.y0, G.y1]; Object.assign(papier.style, { left: G.x0 - (ras || portrait ? 36 : 56) + 'px', top: G.y1 - h + 'px', width: Math.min(W, G.x1 + (portrait ? 18 : 30)) - G.x0 + (ras || portrait ? 36 : 56) + 'px', height: G.y0 - G.y1 + h + (ras ? 30 : portrait ? 38 : 46) + 'px' });
  const k = Math.min(devicePixelRatio || 1, 2); if (toile.width !== Math.floor(W * k) || toile.height !== Math.floor(H * k)) { toile.width = W * k; toile.height = H * k; } x.setTransform(k, 0, 0, k, 0, 0); S?.cadrer(W, H, cx, ya, yb, lg, kp, zone); G.cx = cx; if (etat === 'menu') carte.placer();
}
addEventListener('resize', placer);

/* ---------- Dessin du graphique ---------- */
function ligne(P, c, ep, tirets = []) { x.strokeStyle = c; x.lineWidth = ep; x.setLineDash(tirets); x.lineJoin = x.lineCap = 'round'; x.beginPath(); P.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); x.stroke(); x.setLineDash([]); }
const mot = (s, a, b, c, al = 'center', f = 500, h = 14) => { x.font = `${f} ${h}px Rubik`; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(s, a, b); };
const rond = (a, b, r, c, bord) => { x.beginPath(); x.arc(a, b, r, 0, 7); if (c) { x.fillStyle = c; x.fill(); } if (bord) { x.strokeStyle = bord; x.lineWidth = 3; x.stroke(); } };
// Le nom d'une courbe, à côté de son plus long morceau en pente.
function nommer(s, P, c, h) {
  let m = -1, k = 1; for (let i = 1; i < P.length; i++) { const l = P[i][1] === P[i - 1][1] ? .1 : Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (l > m) { m = l; k = i; } } const a = P[k - 1], b = P[k];
  const u = X(b[0]) - X(a[0]), v = Y(b[1]) - Y(a[1]), l = Math.hypot(u, v) || 1, g = v > 0 ? 1 : -1; x.font = `700 ${h}px Rubik`; const w = x.measureText(s).width; let px = (X(a[0]) + X(b[0])) / 2 + g * v / l * 13, py = (Y(a[1]) + Y(b[1])) / 2 - g * u / l * 13; px = Math.min(px, X(T) - w); py = Math.max(Y(L) + h * .6, Math.min(Y(0) - h * .7, py)); x.lineWidth = 4; x.strokeStyle = '#fbf6e9'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.strokeText(s, px, py); mot(s, px, py, c, 'left', 700, h);
}
// Les taches de danger : pour chaque instant et chaque distance, est-ce qu'on serait pris ? Calculé une fois par passage.
const taches = new WeakMap();
function tache(N) {
  if (taches.has(N)) return taches.get(N); const k = 20, c = document.createElement('canvas'); c.width = T * k; c.height = L * k; const q = c.getContext('2d'), im = q.createImageData(c.width, c.height); let mieux = null, long = 0;
  for (let i = 0; i < c.width; i++) { let suite = 0; for (let h = 0; h < c.height; h++) { const t = (i + .5) / k, d = L - (h + .5) / k; if (pris(N, d, t) < 0 && !(N.gardes || []).some(g => voit(g, d, t))) { suite = 0; continue; } const o = (h * c.width + i) * 4; im.data[o] = 214; im.data[o + 1] = 40; im.data[o + 2] = 40; im.data[o + 3] = (i + h) % 12 < 2 ? 150 : 88; if (++suite > long && t > 1 && t < 10) { long = suite; mieux = [t, d + suite / k / 2]; } } }
  q.putImageData(im, 0, 0); const R0 = { c, mieux }; taches.set(N, R0); return R0;
}
const bande = (a, b, c, d, f) => { x.fillStyle = f; x.fillRect(X(a), Y(d), X(b) - X(a), Y(c) - Y(d)); };
// Pendant qu'on réfléchit, ce qui surveille continue de tourner.
const vivant = () => !N.noir && (N.menaces || N.gardes || N.suivre || N.chasse || N.portes || N.ami);
const vraie = () => N.gardes ? N.gardes[0].C : deplier(N.menaces[0]);
const pouls = () => (Math.sin(performance.now() / 260) + 1) / 2;
const courbes = () => [...(N.gardes || []).map((g, i) => ({ g, c: g.elle ? ELLE : LUI, s: g.elle ? 'Gardienne' : 'Gardien', cachee: etat === 'releve' && i === 0 })), ...(N.suivre || N.chasse ? [{ g: { C: (N.suivre || N.chasse).C, sort: 1 }, c: LUI, s: 'Gardien' }] : []), ...(N.ami ? [{ g: N.ami, c: AMI, s: 'Lina', ami: true }] : [])];
// observe : les taches se dessinent au passage de la barre du temps. 1 : elles restent ; 2 : elles s'effacent 3 s après, sauf si on s'est déjà fait prendre.
let encre = 0; const encrees = vu => { if (!N.observe || vu || rates) return [0, T]; encre = Math.max(encre, tl); return N.observe === 1 ? [0, Math.min(T, encre)] : [Math.max(0, tl - 3), Math.min(T, tl)]; };
// Téléphone debout : le couloir est couché, alors on écrit ses mètres au sol, comme sur la règle du papier.
const petit = () => portrait || H < 480, couche = () => petit() && !N.plan;
function graduer() { const pas = N.mur && Math.abs(S.regle(1)[1] - S.regle(0)[1]) < 15 ? 2 : 1; for (let d = 0; d <= 10; d += pas) { const [a, b] = S.regle(d); x.font = '700 13px Rubik'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 4; x.lineJoin = 'round'; x.strokeStyle = '#1a2338'; x.strokeText(d, a, b); x.fillStyle = '#fff'; x.fillText(d, a, b); } }
function dessiner() {
  x.clearRect(0, 0, W, H); if (etat === 'menu') return; const pt = H < 480, f = petit() ? 13 : 14, ep = pt ? 4 : 5;
  for (const [a, b] of N.grince || []) bande(0, T, a, b, N.lent && N.plan ? '#4fb6dc38' : '#d98a2b33'); for (const [a, b] of N.abris || []) bande(0, T, a, b, '#2f9a5530');
  const vu0 = ['joue', 'perdu', 'gagne'].includes(etat), rl = etat === 'releve', su = N.suivre, fs = su?.C.at(-1)[0];
  if (su) { x.fillStyle = '#2f9a5540'; x.beginPath(); const H1 = su.C.map(p => [p[0], Math.max(0, p[1] - su.min)]), B1 = su.C.map(p => [p[0], Math.max(0, p[1] - su.max)]), fin = []; for (let t = fs; t >= 0; t -= .1) fin.push([t, Math.max(0, ou(su.C, t) - su.max)]); [...H1, ...fin].forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); x.fill(); for (const [a, b] of su.regard || []) { bande(a, b, 0, L, '#d6282838'); } }
  if (N.chasse) { x.fillStyle = '#d6282838'; x.beginPath(); const Q = N.chasse.C.map(p => [p[0], p[1]]); x.moveTo(X(Q[0][0]), Y(L)); for (const p of Q) x.lineTo(X(p[0]), Y(p[1])); x.lineTo(X(T), Y(0)); x.lineTo(X(T), Y(L)); x.fill(); }
  if (couche()) graduer();
  const [e0, e1] = encrees(vu0), ta = (N.menaces || (N.gardes && rates)) && !rl && etat !== 'demo' && etat !== 'visite' ? tache(N) : null; if (ta && e1 > e0) { x.save(); x.beginPath(); x.rect(X(e0), Y(L), X(e1) - X(e0), Y(0) - Y(L)); x.clip(); x.imageSmoothingEnabled = true; x.drawImage(ta.c, X(0), Y(L), X(T) - X(0), Y(0) - Y(L)); x.restore(); }
  for (let i = 0; i <= T; i++) { x.strokeStyle = i ? '#7d94bf66' : ENCRE; x.lineWidth = i ? 1 : 2; x.beginPath(); x.moveTo(X(i), Y(0)); x.lineTo(X(i), Y(L)); x.stroke(); if (!portrait || i % 2 === 0) mot(i, X(i), Y(0) + (pt ? 10 : 15), ENCRE, 'center', 500, f); }
  for (let i = 0; i <= L; i++) { x.strokeStyle = i ? '#7d94bf66' : ENCRE; x.lineWidth = i ? 1 : 2; x.beginPath(); x.moveTo(X(0), Y(i)); x.lineTo(X(T), Y(i)); x.stroke(); if (i % 2 === 0 || Y(0) - Y(1) > 14) mot(i, X(0) - 8, Y(i), ENCRE, 'right', 500, f); }
  mot(N.mur ? 'Hauteur (m)' : pt || portrait ? 'Distance (m)' : 'Distance depuis l’entrée (m)', X(0) - (pt || portrait ? 22 : 30), Y(L) - (pt ? 15 : 24), ENCRE, 'left', 500, f); if (tuto < 0 || tuto > 4) mot(N.droite ? 'Vitesse : au plus 4 m en 1 s' : 'Au plus 4 m en 1 s', X(T) + 6, Y(L) - (pt ? 15 : 24), '#8a3a10', 'right', 700, f); mot('Temps (s)', X(T) + 6, Y(0) + (pt ? 21 : portrait ? 30 : 33), ENCRE, 'right', 500, f);
  const aDroite = (s, d, c) => { x.font = `500 ${f - 1}px Rubik`; x.lineWidth = 4; x.strokeStyle = '#fbf6e9cc'; x.textAlign = 'right'; x.textBaseline = 'middle'; x.strokeText(s, X(T) - 5, Y(d) - f * .75); mot(s, X(T) - 5, Y(d) - f * .75, c, 'right', 500, f - 1); };
  for (const [a, b] of N.grince || []) if (N.mur) mot('Le mur penche : 1 m par seconde au plus', X(0) + 7, Y(b) + f * (petit() ? 2.4 : 1), '#8a5310', 'left', 700, f - 1); else aDroite((!N.lent ? 'Ça grince' : 'Verglas') + ' : 1 m par seconde au plus', a, N.plan ? '#1d6f93' : '#8a5310'); for (const [a] of N.abris || []) aDroite('Arbres', a, '#1f6b3b');
  if (!rl) for (const c of N.corniches || N.caches || []) { if (c === N.cle) continue; const ab = (N.caches || []).includes(c); ligne([[0, c], [T, c]], ab ? '#1f7a4799' : '#8a531077', 2, [3, 7]); aDroite(N.corniches ? (ab ? 'Rebord qui cache' : 'Rebord') : 'Cachette', c, ab ? '#1f6b3b' : '#8a5310'); }
  // Ce qu'il faut faire, écrit là où il faut le faire.
  if (N.cle && !rl) { ligne([[0, N.cle], [T, N.cle]], '#8a5310aa', 2, [3, 7]); aDroite((N.repos ? 'Rebord' : (N.ou || 'casier')[0].toUpperCase() + (N.ou || 'casier').slice(1)) + (N.repos ? ' : pause de 2 s' : ' : reste 2 s'), N.cle, '#8a5310'); }
  if (tuto < 0 && !rl) { const a = X(N.limite || T) - 5, b = Y(N.but) + (N.but ? f * .85 : -f * .75); x.font = `700 ${f}px Rubik`; x.lineWidth = 4; x.strokeStyle = '#fbf6e9cc'; x.textAlign = 'right'; x.textBaseline = 'middle'; x.strokeText('Arrivée', a, b); mot('Arrivée', a, b, MOI, 'right', 700, f); }
  if (ta?.mieux && ta.mieux[0] >= e0 && ta.mieux[0] <= e1) { const m = N.menaces ? N.menaces[pris(N, ta.mieux[1], ta.mieux[0])] || N.menaces[0] : { type: 'garde' }, s = { garde: 'Il éclaire ici', drone: m.robot ? 'Robot' : 'Drone', robot: 'Robot', camera: 'Caméra', projecteur: 'Lumière' }[m.type]; x.font = `700 ${f}px Rubik`; x.lineWidth = 4; x.strokeStyle = '#fbf6e9'; x.textAlign = 'center'; x.textBaseline = 'middle'; const mx = Math.max(X(ta.mieux[0]), X(0) + 6 + x.measureText(s).width / 2); x.strokeText(s, mx, Y(ta.mieux[1])); mot(s, mx, Y(ta.mieux[1]), '#a51d1d', 'center', 700, f); }
  for (const [a, b] of su?.regard || []) { x.save(); x.translate(X((a + b) / 2), Y(.3)); x.rotate(-Math.PI / 2); mot('Il se retourne', 0, 0, '#a51d1d', 'left', 700, f); x.restore(); }
  // Une grille : un trait épais tant qu'elle est fermée. Dans le noir, c'est à l'élève de la placer.
  if (!N.noir) for (const p of N.portes || []) { let a = 0; for (const [b, c] of [...p.ouvert, [T, T]]) { if (b > a) ligne([[a, p.d], [b, p.d]], N.laser ? '#e0303a' : '#566077', pt ? 5 : 7); a = c; } mot(N.laser ? 'Laser allumé' : N.plan ? 'Portail fermé' : 'Grille fermée', X(0) + 7, Y(p.d) - f, N.laser ? '#a51d1d' : '#566077', 'left', 700, f); }
  if (N.limite) { bande(N.limite, T, 0, L, '#3a3f5526'); ligne([[N.limite, 0], [N.limite, L]], ENCRE, 2, [7, 6]); x.save(); x.translate(X(N.limite) + f, Y(.3)); x.rotate(-Math.PI / 2); mot('Trop tard', 0, 0, ENCRE, 'left', 700, f); x.restore(); }
  const montrees = !['demo', 'apres', 'visite'].includes(etat) ? courbes().filter(o => !o.cachee) : [], jg = etat === 'ronde' ? t : T;
  for (const o of montrees) { const d = o.g.C[0][0], e = Math.min(jg, o.g.sort ? o.g.C.at(-1)[0] : T); if (e <= d) continue; const P = o.g.C.filter(p => p[0] < e); P.push([e, ou(o.g.C, e)]); ligne(P, o.c, pt ? 3 : 4); if (jg === T || t - d > 4) nommer(o.s, P, o.c, f); }
  const rel = etat === 'releve', enc = rel ? LUI : MOI, Q = demo || (trait && trait.length > 1 ? trait : C), vit = etat === 'joue' || etat === 'perdu' || etat === 'gagne';
  if (etat !== 'ronde' && etat !== 'visite') {
    if (Q.length > 1) {
      const J = etat === 'demo' ? [...Q.filter(p => p[0] < t), [Math.min(t, Q.at(-1)[0]), ou(Q, t)]] : Q; ligne(J, vit ? '#0b845766' : enc, ep);
      if (vit) { const e = Math.min(t, Q.at(-1)[0]); ligne([...Q.filter(p => p[0] < e), [e, ou(Q, e)]], MOI, ep); if (t > e) ligne([[e, ou(Q, e)], [t, ou(Q, e)]], MOI, 2, [3, 6]); }
      if (!trait && !demo) for (const p of Q) rond(X(p[0]), Y(p[1]), pt ? 5 : 6, '#fff', enc);
      if (R?.seg && tombe >= 0 && etat === 'joue') ligne([C[R.seg - 1], C[R.seg]], ALERTE, 6, [8, 8]);
      if (!rel) nommer('Toi', J, MOI, f);
    } else if (etat === 'trace' || rel) { const b = (Math.sin(performance.now() / 260) + 1) * 3; rond(X(C[0][0]), Y(C[0][1]), 9 + b, enc + '33'); rond(X(C[0][0]), Y(C[0][1]), 7, enc); }
  }
  // L'entraînement : ce qui clignote, et le doigt fantôme qui montre le premier geste.
  if (etat === 'trace' && N.cible) { const [a, b] = N.cible; rond(X(a), Y(b), 12 + pouls() * 4, ALERTE + '22', ALERTE); }
  if (etat === 'trace' && N.jusqu) { ligne([[N.jusqu, 0], [N.jusqu, L]], ALERTE, 2, [7, 6]); mot(N.jusqu + ' s', X(N.jusqu) - 7, Y(L) + f, ALERTE, 'right', 700, f); const z = C.at(-1); if (!trait) rond(X(z[0]), Y(z[1]), 11 + pouls() * 5, MOI + '33'); }
  if (etat === 'trace' && N.point && C[N.point]) rond(X(C[N.point][0]), Y(C[N.point][1]), 13 + pouls() * 5, null, ALERTE);
  if (etat === 'visite') { const [q, d] = N.visite[vis], [a, b] = S.lieu(q, d), m = pt ? 20 : 30; x.strokeStyle = '#ffd166'; x.lineWidth = 2.5; x.setLineDash([6, 6]); if (!N.plan && !petit()) { x.beginPath(); x.moveTo(a + m, Y(d)); x.lineTo(X(0), Y(d)); x.stroke(); } x.setLineDash([]); x.lineWidth = 4; x.beginPath(); x.arc(a, b, m + pouls() * 5, 0, 7); x.stroke(); rond(X(0), Y(d), 9 + pouls() * 3, '#ffd166', ENCRE); return; }
  montrerGeste();
  // Le fil qui relie chaque personnage à sa courbe.
  const fil = (p, c, d, tt) => { const [a] = N.plan || petit() ? [X(0) - 14] : S.ecran(p, 0); x.strokeStyle = c; x.lineWidth = 2; x.setLineDash([5, 6]); x.beginPath(); x.moveTo(a + 14, Y(d)); x.lineTo(X(tt), Y(d)); x.stroke(); x.setLineDash([]); rond(X(tt), Y(d), 8, c, '#fff'); if (couche()) rond(...S.regle(d), 7, c, '#fff'); };
  const A = etat === 'trace' ? (trait || prise >= 0 ? montre : vivant() ? Math.min(tl, T) : -1) : t;
  if (A >= 0) { const net = rel || (N.observe && etat === 'trace'); x.strokeStyle = net ? '#3a3f55' : '#3a3f5588'; x.lineWidth = net ? 2.5 : 1.5; x.beginPath(); x.moveTo(X(A), Y(0)); x.lineTo(X(A), Y(L)); x.stroke(); if (!N.noir || vit) for (const o of montrees) if (!parti(o.g, A)) fil(o.ami ? 'a' : o.g.elle ? 1 : 0, o.c, ou(o.g.C, A), A); if (etat !== 'ronde' && !rel && Q.length && !(etat === 'trace' && !trait && prise < 0)) fil('e', MOI, ou(Q, A), A); }
  if ((etat === 'perdu' || etat === 'trace') && !trait && prise < 0) corriger(f);
  // On écrit au-dessus du crayon (ou du doigt, qui cache le point) où il en est.
  if ((trait || prise >= 0) && !rail) { const p = prise >= 0 ? C[prise] : trait.at(-1), s = `${nb(dem(p[0]))} s, ${nb(dem(p[1]))} m`; x.font = '700 17px Rubik'; const l = x.measureText(s).width + 22, a = Math.max(6 + l / 2, Math.min(W - 6 - l / 2, X(p[0]))), b = Math.max(24, Y(p[1]) - (doigt ? 62 : 36)); x.fillStyle = '#1d2a47'; x.beginPath(); x.roundRect(a - l / 2, b - 17, l, 34, 10); x.fill(); mot(s, a, b + 1, '#fff', 'center', 700, 17); }
  if (etat === 'perdu' && !R.vide) rond(X(R.t), Y(ou(C, R.t)), 15, null, ALERTE); if (rel && R && !R.ok && !R.vide) { x.fillStyle = ALERTE + '22'; x.fillRect(X(Math.max(0, R.t - .5)), Y(L), X(1) - X(0), Y(0) - Y(L)); }
}

// Après un essai, toutes les règles manquées restent en orange, jusqu'à ce que l'élève retouche ces endroits-là.
let marques = []; const garde1 = m => { for (let t = m.a[0]; t <= m.b[0] + 1e-9; t += Math.max(.1, (m.b[0] - m.a[0]) / 2)) if (Math.abs(ou(C, t) - ou([m.a, m.b], t)) > .01) return false; return m.b[0] <= C.at(-1)[0] + 1e-9; };
function corriger(f) {
  const B = []; for (const m of marques) { if (!garde1(m)) continue; if (m.a[0] === m.b[0]) rond(X(m.a[0]), Y(m.a[1]), 13, null, ALERTE); else ligne([m.a, m.b], ALERTE, 6, [8, 8]);
    x.font = `700 ${f}px Rubik`; const l = x.measureText(m.mot).width + 16, h = f + 10; let a = (X(m.a[0]) + X(m.b[0])) / 2 + 12, b = (Y(m.a[1]) + Y(m.b[1])) / 2 + 14; a = Math.max(X(0) + 4, Math.min(X(T) - l, a)); b = Math.min(Y(0) - h - 2, b); for (let k = 0; k < 6 && B.some(q => a < q[0] + q[2] && q[0] < a + l && Math.abs(b - q[1]) < h + 2); k++) b = b + h + 3 > Y(0) - h ? b - 2 * (h + 3) : b + h + 3; B.push([a, b, l]);
    x.fillStyle = ALERTE; x.beginPath(); x.roundRect(a, b, l, h, 8); x.fill(); mot(m.mot, a + 8, b + h / 2 + 1, '#fff', 'left', 700, f); }
}
/* ---------- Tant que rien n'est tracé, un crayon montre le geste, et le bouton dit quoi faire ---------- */
const crayon = new Image(); crayon.src = 'images/crayon.webp'; let geste = 0; // geste : quand la bulle s'est affichée
const vide = () => ['trace', 'perdu', 'releve'].includes(etat) && C.length < 2 && !N.fixe;
function montrerGeste() {
  if (!vide() || trait || prise >= 0) return; if (N.observe && !rates && encre < T) { geste = performance.now(); return; } const [a, b] = C[0], h = performance.now(), c = etat === 'releve' ? LUI : MOI, k = (h / 2200) % 1, q = Math.min(1, k / .75), m = b > 5 ? -1 : 1, V = N.cible || [2.6, b + m * 2.2];
  x.globalAlpha = k > .88 ? (1 - k) / .12 : 1; const F = [[a, b], [a + (V[0] - a) * q, b + (V[1] - b) * q]]; ligne(F, c + '99', 4, [2, 8]); const [u, v] = [X(F[1][0]), Y(F[1][1])]; if (crayon.complete && crayon.naturalWidth) { const l = petit() ? 62 : 84; x.drawImage(crayon, u - 1, v - l * crayon.naturalHeight / crayon.naturalWidth + 1, l, l * crayon.naturalHeight / crayon.naturalWidth); } x.globalAlpha = 1;
  const d = h - geste; if (d > 7000 || tuto >= 0) return; x.globalAlpha = Math.min(1, d / 250, (7000 - d) / 400); const s = etat === 'releve' ? 'Pars de ce point, et trace sa course' : 'Pars du point vert, et trace ta courbe', f = petit() ? 14 : 16; x.font = `700 ${f}px Rubik`; const l = x.measureText(s).width + 24, g = X(0) + 14, y = Y(b) - (m > 0 ? (petit() ? 128 : 168) : petit() ? -92 : -122) * (Math.abs(Y(0) - Y(L)) < 200 ? .8 : 1); x.fillStyle = c; x.beginPath(); x.roundRect(g, y - 17, l, 34, 10); x.fill(); mot(s, g + 12, y + 1, '#fff', 'left', 700, f); x.globalAlpha = 1;
}
/* ---------- Ce que dit le jeu ---------- */
const dire = (a, b, c = '') => { const ins = s => s.replace(/(\d) (m|s)\b/g, '$1\u00a0$2').replace(/ ([:?!])/g, '\u00a0$1'); $('dt').textContent = ins(a); $('dp').replaceChildren(...[b || ''].flat().map(s => { const e = document.createElement('span'); e.textContent = ins(s); return e; })); $('dp').className = Array.isArray(b) ? 'liste' : ''; $('dit').className = c; };
const consigne = () => etat === 'releve' ? dire('D’abord, relève sa course.', N.releve) : dire(N.t, N.p);
function boutons() {
  const E = etat, tr = E === 'trace' || E === 'perdu', rel = E === 'releve', HM = E === 'menu'; for (const i of ['papier', 'dit', 'etag']) $(i).hidden = HM; $('ou').hidden = HM; $('menu').hidden = !HM; $('bas').hidden = $('breg').hidden = toile.hidden = HM; document.body.classList.toggle('cahier', HM);
  $('annuler').hidden = $('effacer').hidden = !(tr || rel) || !!N.fixe || (vide() && !pile.length); $('annuler').disabled = !pile.length; $('effacer').disabled = C.length < 2; $('pause').hidden = !rel; $('pause').setAttribute('aria-label', pause ? 'Reprendre' : 'Pause'); $('pause').firstElementChild.innerHTML = pause ? '<path d="M8 5v14l11-7z"/>' : '<path d="M8 5v14M16 5v14"/>'; $('pause').lastElementChild.textContent = pause ? 'Reprendre' : 'Pause';
  $('passer').hidden = tuto < 0; $('revoir').hidden = !(tr || E === 'joue') || !N.visite; $('aide').hidden = !(tr && rates >= 1 && tuto < 0); $('aide').lastElementChild.textContent = aide && rates >= 3 ? 'Montrer le début' : 'Indice'; $('go').hidden = E === 'demo' || E === 'ronde'; $('go').classList.toggle('attend', vide());
  $('go').textContent = vide() ? (rel ? 'Trace sa courbe' : 'Trace ta courbe') : E === 'visite' ? (vis < N.visite.length - 1 ? 'Suivant' : 'Compris') : tuto >= 0 && E === 'gagne' ? 'Continuer' : rel ? 'Vérifier' : E === 'joue' ? (rapide > 1 ? 'Vitesse normale' : 'Aller plus vite') : E === 'gagne' ? (libre ? 'Une autre nuit' : n === 2 ? 'Rapporter l’objet' : 'Continuer') : E === 'apres' ? 'Continuer' : E === 'perdu' ? 'Relancer' : 'Lancer';
  $('ou').textContent = tuto >= 0 ? `Entraînement · ${tuto + 1} sur ${TUTO.length}` : libre ? 'Nuit au hasard' : `${NUITS[nuit].nom} · ${n + 1}${W < 480 ? '/' : ' sur '}3`;
}
const revenir = () => { tombe = -1; S.chute(0); S.alerte(-1); S.grilles(0, 0); R = null; t = 0; $('bulle').hidden = true; cleFaite = amiVu = false; };
function tracer() { revenir(); etat = 'trace'; geste = performance.now(); boutons(); }
const passage = () => { S.passage(N, libre ? libre.lieu : NUITS[nuit].lieu, libre ? 0 : n); placer(); tl = encre = 0; S.eleve(N.depart, 0, N.depart ? -1 : 1, false, false, 0); };
function commencer() {   // on montre les rondes, on les fait relever, ou on trace tout de suite
  const cle = nuit + '.' + n; C = [[0, N.depart]]; pile = []; save.vus ||= {};
  if (N.visite && !save.vus[cle]) { etat = 'visite'; vis = 0; t = 0; dire(...N.visite[0].slice(2)); boutons(); return; }
  if (N.ronde) { etat = 'ronde'; t = 0; dire(...N.ronde); boutons(); } else if (N.releve && ferme !== N) { etat = 'releve'; pause = false; t = 0; C = [[0, vraie()[0][1]]]; geste = performance.now(); consigne(); boutons(); } else { tracer(); consigne(); } }
function entrer(k, p = 0) {
  relu = null; marques = [];  libre = null; tuto = -1; nuit = k; n = p; N = NUITS[k].P[p]; demo = trait = null; prise = -1; rates = aide = 0; ferme = ''; revenir(); passage();
  commencer();
}
// L'entraînement, étape par étape.
function apprendre(k) {
  if (k >= TUTO.length) { save.tuto = true; garder(); return menu(); } libre = relu = null; marques = []; tuto = k; N = { depart: 0, but: 0, ...TUTO[k] }; trait = null; prise = -1; pile = []; rates = aide = 0; revenir(); S.passage(N, 'couloir', 0); placer(); S.eleve(0, 0, 1, false, false, 0); demo = N.demo || null; C = (N.base || [[0, 0]]).map(p => [...p]); dire(N.t, N.p); if (demo) etat = 'demo'; else { tracer(); } boutons(); }
$('passer').onclick = () => { jouer('clic'); apprendre(TUTO.length); };
function hasard() { const q = auHasard(resoudre); if (!q) return; libre = { lieu: q.l }; N = q; relu = null; marques = []; demo = trait = null; prise = -1; rates = aide = 0; revenir(); passage(); commencer(); }

/* ---------- Le menu : une page de cahier. La courbe relie les six nuits. ---------- */
const suivante = () => NUITS.findIndex((_, k) => !save.faits.includes(k)), debute = () => save.tuto || save.faits.length || save.p[0];
const carte = creerCarte($('carte'), { noms: NUITS.map(q => q.nom), bande: 'objets', axes: ['temps', 'distance'], points: [[.1, .28], [.26, .34], [.43, .43], [.61, .63], [.78, .84], [.945, .95]], clic: i => { if (!permis(i)) { jouer('inter', .6); $('hp').textContent = `Il faut d’abord réussir « ${NUITS[i - 1].nom} ».`; return; } jouer('page'); entrer(i, save.faits.includes(i) ? 0 : save.p[i] || 0); } });
// Chaque nuit et chaque jour de marché réussis rapportent de l'XP sur le site, une seule fois.
const payer = () => { let m = []; try { m = JSON.parse(localStorage.getItem('mel-la-ronde-marche'))?.faits || []; } catch {} const g = tout ? 0 : window.mlXpAteliers?.crediter('la-ronde', Object.fromEntries([...save.faits.map(i => ['nuit-' + (i + 1), 50]), ...m.map(i => ['marche-' + (i + 1), 50])])) || 0; return g ? ` Tu gagnes ${g} XP.` : ''; };
function menu(neuf = -1) {
  etat = 'menu'; tuto = -1; demo = trait = null; prise = -1; libre = null; C = [[0, 0]]; revenir(); const q = suivante(), d = debute();
  $('hp').textContent = neuf >= 0 ? (q < 0 ? 'Tous tes objets sont revenus. Il te reste des nuits au hasard, toujours différentes.' : `${NUITS[neuf].objet} est de retour. Prochaine nuit : ${NUITS[q].nom.replace(/^L/, 'l')}.`) : q < 0 ? 'Tous tes objets sont là. Rejoue une nuit, ou essaie une nuit au hasard.' : 'Six objets sont restés au collège. Trace ta courbe, et va les chercher sans te faire voir.';
  const xp = payer(); if (neuf >= 0) $('hp').textContent += xp; $('debut').disabled = $('mmarche').disabled = false; $('debut').textContent = q < 0 ? 'Une nuit au hasard' : d && (q || save.p[0]) ? 'Continuer' : 'Jouer'; if (q >= 0 && d) { const s = document.createElement('small'); s.textContent = `${NUITS[q].nom}, ${(save.p[q] || 0) + 1} sur 3`; $('debut').append(s); }
  boutons(); placer(); carte.montrer({ faits: save.faits, la: q, permis, neuf, mots: i => save.faits.includes(i) ? NUITS[i].objet : permis(i) ? (save.p[i] ? `${save.p[i] + 1} sur 3` : 'À jouer') : 'Fermé' }); if (neuf >= 0) jouer('succes');
}
const quitter = () => { etat = ''; placer(); };
$('etag').onclick = () => { jouer('page'); menu(); };
$('debut').onclick = () => { jouer('page'); const q = suivante(); if (q < 0) hasard(); else if (!debute()) apprendre(0); else entrer(q, save.p[q] || 0); };
// Le marché : un autre mode, chargé seulement si on l'ouvre.
let marche = null; const son = s => sons[s] ? Promise.resolve() : fetch(`sons/${s}.mp3`).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { sons[s] = b; }).catch(() => {});
async function allerMarche() { const b = $('mmarche').querySelector('small'), s = b.textContent; if ($('mmarche').disabled) return; $('mmarche').disabled = true; b.textContent = 'Chargement…'; try { marche ||= await import('./marche.js').then(m => m.creer({ S, jouer, tout, payer, retour: () => { musique('musique'); menu(); } })); quitter(); $('menu').hidden = $('bas').hidden = $('dit').hidden = $('papier').hidden = toile.hidden = true; $('bulle').hidden = true; $('breg').hidden = false; document.body.classList.remove('cahier'); son('piece'); son('caisse'); son('marche').then(() => { if (marche.actif()) musique('marche'); }); marche.ouvrir(); } catch (e) { console.error(e); b.textContent = 'Chargement impossible, réessaie'; $('mmarche').disabled = false; return; } b.textContent = s; $('mmarche').disabled = false; }
$('mmarche').onclick = () => { jouer('clic'); allerMarche(); };
$('mcomment').onclick = () => { jouer('page'); apprendre(0); };
$('mson').onclick = () => { jouer('clic'); $('reg').hidden = !$('reg').hidden; };
$('go').onclick = () => {
  if (vide()) { encre = T; geste = performance.now(); jouer('crayon-1', .5); return; }
  jouer('clic'); 
  if (etat === 'joue') { rapide = rapide > 1 ? 1 : 3; return boutons(); }
  if (etat === 'apres') { demo = null; return apprendre(tuto + 1); }
  if (etat === 'visite') { if (++vis < N.visite.length) { dire(...N.visite[vis].slice(2)); return boutons(); } save.vus[nuit + '.' + n] = 1; garder(); if (relu) { C = relu.C; pile = relu.pile; relu = null; tracer(); return consigne(); } return commencer(); }
  if (tuto >= 0 && etat === 'gagne') return apprendre(tuto + 1);
  if (etat === 'gagne') { if (libre) return hasard(); if (n < 2) return entrer(nuit, n + 1); return menu(nuit); }
  if (etat === 'releve') { R = relever(vraie(), C); if (R.ok) { ferme = N; jouer('succes', .8); commencer(); dire('C’est exactement ça. ' + N.t, N.p, 'oui'); } else { jouer('inter'); dire(...R.dit, 'non'); } return; }
  R = tuto < 0 ? juger(N, C) : tomber(C) || (e => ({ ok: !e, t: N.fixe ? T : C.at(-1)[0], dit: e }))(N.juge(C, C.at(-1), ou)); if (N.fixe) R.ok = true; marques = []; cleFaite = amiVu = false; S.ouvrir(0); S.alerte(-1); tombe = -1; S.chute(0); $('bulle').hidden = true; rapide = 1; t = 0; etat = 'joue'; consigne(); if (tuto < 0) passage(); else S.eleve(0, 0, 1, false, false, 0); boutons();
};
$('effacer').onclick = () => { pile.push(C); C = N.base ? N.base.map(p => [...p]) : [C[0]]; jouer('gomme-1'); reprendre(); };
$('annuler').onclick = () => { C = pile.pop(); jouer('gomme-1', .6); reprendre(); };
$('pause').onclick = () => { pause = !pause; jouer('clic'); boutons(); };
$('aide').onclick = () => {
  jouer('page'); if (etat === 'perdu') tracer(); if (!aide || rates < 3) { aide = 1; dire('Indice', N.i); } else { const q = resoudre(N).C, k = Math.max(1, Math.floor((q.length - 1) / 2)); pile.push(C); C = q.slice(0, k + 1).map(p => [...p]); aide = 1; dire('Voici un début possible.', N.droite ? 'Ton chariot peut partir à cette heure-là. Cherche maintenant la bonne pente.' : 'Explique-toi pourquoi il marche, puis continue le trait.'); } boutons(); };
const reprendre = () => { if (etat === 'releve') { R = null; boutons(); consigne(); } else { tracer(); consigne(); } };
$('revoir').onclick = () => { jouer('page'); if (etat === 'joue') passage(); relu = { C, pile }; revenir(); trait = null; prise = -1; etat = 'visite'; vis = 0; dire(...N.visite[0].slice(2)); boutons(); };
$('breg').onclick = () => $('reg').hidden = !$('reg').hidden;

/* ---------- Le crayon ---------- */
const caler = (v, m) => Math.max(0, Math.min(m, v)), pos = e => [caler((e.clientX - G.x0) / (G.x1 - G.x0) * T, T), caler((e.clientY - G.y0) / (G.y1 - G.y0) * L, L)], dem = v => Math.round(v * 2) / 2;
let recul = 0, max = 0, rail = null, doigt = false;
function rouler(p) { if (rail.bord) { const u = Math.min(dem(p[0]), rail.fin - .5); C = chariot(N, Math.max(0, u), rail.fin, N.but); montre = C.length > 2 ? C[1][0] : 0; } else { C = chariot(N, rail.a, Math.max(p[0], rail.a + .1), p[1]); montre = caler(p[0], T); } }
papier.addEventListener('pointerdown', e => {
  $('reg').hidden = true; if (!['trace', 'perdu', 'releve'].includes(etat) || N.fixe) return; if (etat === 'perdu' || R) reprendre();
  papier.setPointerCapture(e.pointerId); doigt = e.pointerType !== 'mouse'; const p = pos(e), r = e.pointerType === 'mouse' ? 13 : 24, d0 = C[0][1]; pile.push(C.map(q => [...q])); recul = 0; max = p[0]; jouer('crayon-1', .5);
  // Le chariot : près de la ligne de départ on règle l'heure du départ, ailleurs on règle la pente.
  if (N.droite) { const pres = Math.abs(p[1] - N.depart) < .9, tient = C.length > 1; rail = { bord: pres && tient, a: pres && !tient ? dem(p[0]) : C.length > 2 ? C[1][0] : 0, fin: tient ? (C.at(-1)[1] === N.but ? C.at(-1)[0] : T) : T }; prise = 0; rouler(p); boutons(); return; }
  prise = C.findIndex((q, i) => i && i < C.length - 1 && Math.hypot(X(q[0]) - e.clientX, Y(q[1]) - e.clientY) < r);
  const z = C.at(-1), bout = C.length > 1 && Math.hypot(X(z[0]) - e.clientX, Y(z[1]) - e.clientY) < r * 1.5;
  if (bout) { trait = C.map(q => [...q]); max = z[0]; } else if (prise < 0) { trait = [...C.filter(q => q[0] < p[0] - .05)]; if (!trait.length || p[0] < .3) trait = [[0, d0]]; else if (C.at(-1)[0] > p[0] && Math.abs(ou(C, p[0]) - p[1]) < .6) trait.push([p[0], ou(C, p[0])]); else trait.push(p); }
  montre = bout ? z[0] : p[0]; boutons();
});
papier.addEventListener('pointermove', e => {
  if (!trait && prise < 0) return; const p = pos(e); if (rail) return rouler(p);
  if (prise >= 0) { const a = C[prise - 1][0] + .5, b = C[prise + 1] ? C[prise + 1][0] - .5 : T; C[prise] = [Math.max(a, Math.min(b, dem(p[0]))), dem(p[1])]; montre = C[prise][0]; return; }
  const d = trait.at(-1); max = Math.max(max, p[0]); recul = Math.max(recul, max - p[0]);
  if (p[0] > d[0] + .02) trait.push(p); else if (p[0] < d[0] - .25) { while (trait.length > 1 && trait.at(-1)[0] >= p[0]) trait.pop(); } else if (trait.length > 1) d[1] = p[1];
  montre = trait.at(-1)[0];
});
const lacher = () => {
  if (!trait && prise < 0) return; if (trait) { C = trait.length > 1 ? simplifier(trait) : trait; if (recul > 1.2) dire('Le temps ne recule pas.', 'Sur ce papier, aller à gauche, c’est revenir dans le passé. Pour revenir sur tes pas, fais descendre le trait.'); else if ($('dt').textContent.startsWith('Le temps')) consigne(); }
  trait = rail = null; prise = -1; if (etat !== 'releve') t = 0; boutons();
};
papier.addEventListener('pointerup', lacher); papier.addEventListener('pointercancel', lacher);

/* ---------- Le temps qui passe ---------- */
function gagne() {
  etat = 'gagne'; suite = 0; if (tuto < 0) jouer(N.but ? 'porte' : 'serrure'); jouer('succes', .8); dire(...N.b, N.fixe ? 'non' : 'oui'); if (!libre && tuto < 0) { if (n === 1) S.prendre(); if (n === 2) { if (!save.faits.includes(nuit)) save.faits.push(nuit); delete save.p[nuit]; } else if (!save.faits.includes(nuit)) save.p[nuit] = n + 1; garder(); } boutons();
}
function perdu() { etat = 'perdu'; rates++; marques = tuto < 0 && !R.vide ? fautes(N, C) : R.seg ? fautes({}, C) : []; dire(R.dit[0], R.dit[1] + (marques.length > 1 ? ` Il y a ${marques.length} endroits à corriger, en orange.` : ''), 'non'); if (R.laser || R.menace !== undefined && !R.chute || R.ecart) { jouer('choc', .5); $('bulle').hidden = false; } else if (R.garde !== undefined) { jouer('choc', .5); S.alerte(N.gardes[R.garde].elle ? 1 : 0); $('bulle').hidden = false; } else if (R.bruit) { jouer('grince'); $('bulle').hidden = false; } else if (!R.chute) jouer('inter'); boutons(); }
function avancer(dt) {
  const Q = demo || (trait && trait.length > 1 ? trait : C), rel = etat === 'releve'; let A = 0;
  if (etat === 'demo') { t = Math.min(t + dt, 4); A = t; if (t >= 4) { etat = 'apres'; dire(...N.b); boutons(); } }
  else if (etat === 'apres') A = t;
  else if (etat === 'ronde') { t += dt * 2; A = t; if (t >= T) { tracer(); consigne(); A = 0; } }
  else if (rel) { if (!pause) t = (t + dt) % (T + .8); A = Math.min(t, T); }
  else if (etat === 'joue') {
    const avt = t; t = Math.min(t + dt * rapide, R.t); A = t;
    if (!cleFaite && N.cle && R.t > t && ou(C, t) === N.cle && pente(C, t) === 0 && pente(C, t - .3) === 0) { cleFaite = true; jouer('casier'); }
    if (N.ami && !amiVu && t > .1 && !parti(N.ami, t) && Math.abs(ou(N.ami.C, t) - ou(C, t)) < .25 && (N.ami.d === undefined || auRdv(N.ami, t) || Math.abs(ou(C, t) - N.ami.d) < .26)) { amiVu = true; jouer('casier', .8); }
    for (const p of N.portes || []) if (ouverte(p, avt) !== ouverte(p, t)) jouer(N.laser ? 'tic' : 'bois', .5);
    if (t >= R.t && R.chute && tombe < 1) { if (tombe < 0) { tombe = 0; jouer(R.chute < 0 ? 'choc' : 'pas1', .9, R.chute < 0 ? 1 : 1.5); } const a = tombe; tombe = Math.min(1, tombe + dt / .95); if (a < .42 && tombe >= .42) jouer('claque', .9); } else if (t >= R.t) { if (R.ok) gagne(); else perdu(); }
  } else if (etat === 'perdu' || etat === 'gagne') A = t; else { A = trait || prise >= 0 ? montre : 0; if (etat === 'trace' && vivant()) tl = (tl + dt) % (T + .8); }
  const At = etat === 'trace' && !trait && prise < 0 && vivant() ? Math.min(tl, T) : A;
  const main = trait || prise >= 0, mv = etat === 'joue' || etat === 'demo' || main, d0 = ou(Q, A), cs = N.caches || [], pres = cs.find(c => Math.abs(c - d0) < .3), d = main && !rail && pres !== undefined && Math.abs(ou(Q, A) - ou(Q, A - .4)) < .2 ? pres : d0, v = d !== d0 ? 0 : mv ? pente(Q, A) : 0, ca = cache(N, Q, A) || ((!mv || (main && v === 0)) && cs.includes(d));
  S.montrer(etat !== 'ronde' && !rel); if (!rel) S.eleve(d, v, Q.length > 1 ? sens(Q, A) : N.depart ? -1 : 1, ca, N.cle === d && v === 0 && Q.length > 1, dt); if (tombe >= 0) S.chute(Math.max(.001, tombe), R?.chute || 1);
  const la = etat !== 'demo' && etat !== 'apres' && (!N.noir || ['joue', 'perdu', 'gagne'].includes(etat)), bo = mv || etat === 'ronde' || (rel && !pause); let vg = 0;
  const bouge = bo || At !== A;
  for (const i of [0, 1]) { const g = (N.gardes || []).find(q => !!q.elle === !!i), o = g && la && !parti(g, At); if (i === 0 && (N.suivre || N.chasse)) continue; if (o && bouge) vg = Math.max(vg, Math.abs(pente(g.C, At))); S.garde(i, o, o ? ou(g.C, At) : 0, o && bouge ? pente(g.C, At) : 0, o ? sens(g.C, At) : 1, dt); }
  const q = N.suivre || N.chasse; if (q) { const la2 = la && (N.chasse ? true : At <= q.C.at(-1)[0]), re = regarde(q, At), k = Math.sign(N.but - N.depart); S.garde(0, la2, ou(q.C, At), bouge ? pente(q.C, At) : 0, re ? -k : k, dt, re || !!N.chasse); }
  const a = N.ami, oa = a && la && !parti(a, At); S.ami(oa, oa ? ou(a.C, At) : 0, oa && bouge ? pente(a.C, At) : 0, oa ? sens(a.C, At) : 1, dt); S.menacer(At, etat !== 'demo', dt); S.grilles(At, dt);
  if (etat === 'gagne' && N.but && suite < 1) { suite = Math.min(1, suite + dt * 2); S.ouvrir(suite); }
  const vm = etat === 'ronde' || rel ? vg : Math.abs(v); if (vm && tombe < 0 && (etat === 'joue' || etat === 'demo' || etat === 'ronde' || rel)) { pasT -= dt; if (pasT < 0) { jouer('pas' + (1 + Math.floor(Math.random() * 3)), rel ? .3 : .55, .95 + Math.random() * .1); pasT = .52 / Math.max(.8, Math.min(2.2, vm)); } }
  if (!$('bulle').hidden) { const [a, b] = S.ecran(R?.garde !== undefined ? (N.gardes[R.garde].elle ? 1 : 0) : R?.ecart ? 0 : 'e', 2.1); $('bulle').style.transform = `translate(${a - 15}px,${Math.max(b - 30, 4)}px)`; }
}
let av = 0, lent = 0; function image(h) { const dt = Math.min(.1, (h - av) / 1000 || 0); av = h; if (marche?.actif()) { marche.image(dt); return requestAnimationFrame(image); } if (etat === 'menu') { carte.image(dt); return requestAnimationFrame(image); } avancer(dt); glisser(dt); S.dessiner(dt); dessiner(); if (dt > .045) { if (++lent > 60) { lent = 0; if (S.leger()) placer(); } } else lent = Math.max(0, lent - 1); requestAnimationFrame(image); }
placer(); document.fonts.load('500 14px Rubik'); document.fonts.load('700 14px Rubik');
creer($('toile'), k => $('debut').textContent = `Chargement… ${Math.round(k * 100)} %`).then(s => { S = s; N = NUITS[0].P[0]; S.passage(N, 'couloir', 0); placer(); S.dessiner(0); menu(); document.body.classList.add('pret'); requestAnimationFrame(image); window.ronde = { marche: async () => { await allerMarche(); return marche; }, leMarche: () => marche?.test, sauter: s => { for (let k = 0; k < s * 20; k++) avancer(.05); }, voir: () => ({ etat, nuit, n, C, t, R }), entrer: (a, b) => { entrer(a, b); }, carte, hasard, menu, apprendre: k => { apprendre(k); }, XY: (a, b) => [X(a), Y(b)], poser: q => { C = q; boutons(); }, N: () => N, save: () => save, rates: k => { rates = k; boutons(); } }; }).catch(e => { $('debut').textContent = 'Le jeu n’a pas pu se charger. Recharge la page.'; console.error(e); });
