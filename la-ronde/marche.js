import { creerCarte } from './cahier.js';
// Le marché : l'élève trace son tarif (le prix selon les kilos), puis chaque client vient lire son prix sur la courbe.
import { ou, simplifier, nb } from './regles.js';
import { K, P, lu, cout, prixR, eu, journee, rayon } from './marche-regles.js';
import { JOURS, auHasard } from './marche-jours.js';
import { creerMarche } from './marche-scene.js';
const $ = i => document.getElementById(i), MOI = '#0b8457', ENCRE = '#3a3f55', ALERTE = '#d9480f', RIV = ['#7a3db8', '#1f5fd0'];
const ins = s => s.replace(/(\d) (m|s|kg|€)(?![a-zé])/g, '$1\u00a0$2').replace(/ ([:?!])/g, '\u00a0$1');
export async function creer({ S, jouer, payer, retour, tout }) {
  const papier = $('mpapier'), toile = $('mtrace'), x = toile.getContext('2d'), M = await creerMarche(S.outils);
  let save = { faits: [], p: {}, vus: {} }; try { save = { ...save, ...JSON.parse(localStorage.getItem('mel-la-ronde-marche')) }; } catch {} const garder = () => { try { localStorage.setItem('mel-la-ronde-marche', JSON.stringify(save)); } catch {} };
  // etat : '' (fermé), jours, visite, trace, joue, perdu, gagne
  let etat = '', jour = 0, n = 0, N = null, C = [[0, 0]], pile = [], W, H, G, Z, J = null, t = 0, rapide = 1, vis = 0, rates = 0, aide = 0, montres = new Set(), prise = -1, trait = null, trT = 0, libre = false, flash = 9, debuts = [], fin = 0, compte = -1, bouge = false, petit = false;
  const permis = i => tout || i === 0 || save.faits.includes(i - 1) || save.faits.includes(i), fini = () => tout || save.faits.length === JOURS.length, niveau = () => libre ? 4 : etat === 'jours' ? Math.min(4, save.faits.length) : jour;
  const X = k => G.x0 + (G.x1 - G.x0) * k / K, Y = p => G.y0 + (G.y1 - G.y0) * p / P, ecrase = v => Math.max(0, Math.min(P, v));
  const dire = (a, b, c = '') => { $('mdt').textContent = ins(a); $('mdp').replaceChildren(...[b || ''].flat().map(s => { const e = document.createElement('span'); e.textContent = ins(s); return e; })); $('mdp').className = Array.isArray(b) ? 'liste' : ''; $('mdit').className = c; }, consigne = () => dire(N.t, N.p);

  function placer() {
    if (!etat) return; W = innerWidth; H = innerHeight; const po = H > W, ras = H < 480, D = $('mdit').style, B = $('mbas').style; petit = po || ras; document.body.classList.toggle('debout', po); document.body.classList.toggle('ras', ras);
    if (po) { const z = Math.round((H - 142 - 106) * .4); Z = [0, 142, W, z]; G = { x0: 46, x1: W - 22, y1: 142 + z + 46, y0: H - 108 }; Object.assign(D, { left: '0', right: '0', top: '54px', height: 'auto', width: 'auto' }); Object.assign(B, { left: '12px', right: '12px', bottom: '12px', width: 'auto' }); }
    else if (ras) { const g = Math.round(W * .46); Z = [0, 130, g - 8, H - 184]; G = { x0: g + 38, x1: W - 30, y1: 50, y0: H - 48 }; Object.assign(D, { left: '0', right: 'auto', top: '54px', height: 'auto', width: g - 8 + 'px' }); Object.assign(B, { left: '12px', right: 'auto', bottom: '8px', width: g - 24 + 'px' }); }
    else { const g = Math.max(W * .44, W - 900), d = Math.min(W - 24, g + 900); Z = [0, 90, g, H - 90]; G = { x0: g + 58, x1: d - 34, y1: 196, y0: H - 142 }; Object.assign(D, { left: g + 'px', right: 'auto', width: Math.min(d, W - 118) - g + 'px', top: '14px', height: '122px' }); Object.assign(B, { left: 'auto', right: W - d + 'px', bottom: '18px' }); }
    const g = petit ? 36 : 58, h = petit ? 36 : 42; Object.assign(papier.style, { left: G.x0 - g + 'px', top: G.y1 - h + 'px', width: Math.min(W, G.x1 + (po ? 18 : 30)) - G.x0 + g + 'px', height: G.y0 - G.y1 + h + (petit ? 42 : 50) + 'px' });
    const k = Math.min(devicePixelRatio || 1, 2); toile.width = W * k; toile.height = H * k; x.setTransform(k, 0, 0, k, 0, 0); M.cadrer(W, H, etat === 'jours' ? (po ? [0, H * .5, W, H * .4] : [W * .42, 40, W * .58, H - 40]) : Z, etat === 'jours');
  }
  addEventListener('resize', placer);

  /* ---------- Dessin ---------- */
  const ligne = (Q, c, ep, tir = []) => { x.strokeStyle = c; x.lineWidth = ep; x.setLineDash(tir); x.lineJoin = x.lineCap = 'round'; x.beginPath(); Q.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); x.stroke(); x.setLineDash([]); };
  const mot = (s, a, b, c, al = 'center', f = 500, h = 14, fond) => { x.font = `${f} ${h}px Rubik`; x.textAlign = al; x.textBaseline = 'middle'; if (fond) { x.lineWidth = 4; x.lineJoin = 'round'; x.strokeStyle = fond; x.strokeText(s, a, b); } x.fillStyle = c; x.fillText(s, a, b); };
  const rond = (a, b, r, c, bord) => { x.beginPath(); x.arc(a, b, r, 0, 7); if (c) { x.fillStyle = c; x.fill(); } if (bord) { x.strokeStyle = bord; x.lineWidth = 3; x.stroke(); } };
  const boite = (a, b, l, h, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, l, h, 8); x.fill(); };
  // Une droite a + b·k, coupée au haut du papier.
  const droite = (a, b) => [[0, a], a + b * K > P ? [(P - a) / b, P] : [K, a + b * K]];
  const nomme = (s, Q, c, k, f, dessous) => { const [A, B] = Q, y = A[1] + (B[1] - A[1]) * (k - A[0]) / (B[0] - A[0]); mot(s, X(k), Y(y) + (dessous ? f * 1.1 : -f * .9), c, 'center', 700, f, '#fbf6e9'); };
  const etape = i => t - debuts[i];
  function dessiner() {
    x.clearRect(0, 0, W, H); if (etat === 'jours') return; const f = petit ? 12 : 14;
    x.lineWidth = 1; for (let k = 0; k <= K; k++) { x.strokeStyle = '#8894b455'; x.beginPath(); x.moveTo(X(k), Y(0)); x.lineTo(X(k), Y(P)); x.stroke(); mot(k, X(k), Y(0) + f + 1, ENCRE, 'center', 500, f); } for (let p = 0; p <= P; p++) { x.strokeStyle = p % 2 ? '#8894b422' : '#8894b455'; x.beginPath(); x.moveTo(X(0), Y(p)); x.lineTo(X(K), Y(p)); x.stroke(); if (p % 2 === 0) mot(p, X(0) - 8, Y(p), ENCRE, 'right', 500, f); }
    ligne([[0, P], [0, 0], [K, 0]], ENCRE, 2); mot('Prix (€)', X(0) - (petit ? 26 : 30), Y(P) - f * 1.5, ENCRE, 'left', 700, f); mot('Masse (kg)', X(K), Y(0) + f * 2.3, ENCRE, 'right', 700, f);
    if (N.cout) { const Q = droite(...N.cout); x.fillStyle = '#3a3f5518'; x.beginPath(); x.moveTo(X(0), Y(0)); for (const p of Q) x.lineTo(X(p[0]), Y(p[1])); if (Q[1][0] < K) x.lineTo(X(K), Y(P)); x.lineTo(X(K), Y(0)); x.fill(); ligne(Q, '#6b7188', 2.5, [8, 6]); nomme('Ce que ça te coûte', Q, '#565c73', N.forme === 'droite' ? 3.4 : petit ? 7.2 : 7.8, f, true); }
    (N.riv || []).forEach((r, i) => { if (r.cache && !['joue', 'perdu', 'gagne'].includes(etat)) return; const Q = droite(r.a, r.b); ligne(Q, RIV[i], 3); nomme(r.nom, Q, RIV[i], Math.min(Q[1][0] - .9, i ? 8.6 : 5.4), f); });
    for (const [k, p, ok] of N.hier || []) { if (ok) rond(X(k), Y(p), 6, '#1f9d5a', '#fff'); else { const a = X(k), b = Y(p); x.strokeStyle = '#d3322f'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(a - 5, b - 5); x.lineTo(a + 5, b + 5); x.moveTo(a + 5, b - 5); x.lineTo(a - 5, b + 5); x.stroke(); } }
    N.cl.forEach((c, i) => { const m = c.max ?? c.cache; if (!montres.has(i) || !m) return; const a = X(c.k), b = Y(m); x.fillStyle = ALERTE; x.beginPath(); x.moveTo(a - 8, b - 11); x.lineTo(a + 8, b - 11); x.lineTo(a, b + 1); x.fill(); mot(eu(m), a, b - 19, ALERTE, 'center', 700, f, '#fbf6e9'); });
    const Q = trait || C; if (Q.length > 1) { ligne(Q, MOI, petit ? 4 : 5); if (!trait && N.forme === 'libre') for (const p of C) rond(X(p[0]), Y(p[1]), 6, '#fff', MOI); const z = Q.at(-1); if (N.forme === 'rayon') { rond(X(z[0]), Y(z[1]), 9, MOI, '#fff'); const p = Math.round(z[1] * 10) / 100, k = 6.2; mot(eu(p) + ' par kilo', X(k) - 10, Y(p * k) - f * 1.3, MOI, 'right', 700, f + 2, '#fbf6e9'); } if (N.forme === 'droite') { rond(X(0), Y(C[0][1]), 10, MOI, '#fff'); rond(X(K), Y(C[1][1]), 10, MOI, '#fff'); mot('départ : ' + eu(C[0][1]), X(0) + 16, Y(C[0][1]) + (C[0][1] < 2 ? -f * 1.6 : f * 1.4), MOI, 'left', 700, f, '#fbf6e9'); mot(eu(C[1][1]) + ' pour 10 kg', X(K) - 14, Y(C[1][1]) - f * 1.3, MOI, 'right', 700, f, '#fbf6e9'); } }
    else if (etat === 'trace') rond(X(0), Y(C[0][1]), 11 + 4 * Math.sin(trT * 5), MOI + '66'); if (Q.length === 1) rond(X(0), Y(Q[0][1]), 7, MOI, '#fff');
    montrerGeste();
    if (trait || prise >= 0) { const z = prise >= 0 ? C[prise] : trait.at(-1); if (N.forme === 'libre') mot(`${nb(Math.round(z[0]))} kg, ${eu(Math.round(z[1]))}`, Math.max(X(0) + 44, Math.min(X(K) - 44, X(z[0]))), Math.max(Y(P) + 10, Y(z[1]) - 24), MOI, 'center', 700, f + 1, '#fbf6e9'); }
    // La démonstration et le tour de chaque client : du nombre de kilos à la courbe, puis de la courbe au prix.
    const lire = (k, u, c, D) => { const p = lu(D, k); if (p === null) return; const a = Math.min(1, u / .6), b = Math.max(0, Math.min(1, (u - .6) / .6)); ligne([[k, 0], [k, p * a]], c, 3.5, [7, 5]); if (b > 0) ligne([[k, p], [k * (1 - b), p]], c, 3.5, [7, 5]); rond(X(k), Y(0), 7, c, '#fff'); if (b > 0) rond(X(k), Y(p), 7, c, '#fff'); if (b >= 1) { const s = eu(p), l = petit ? 54 : 62; boite(X(0) + 6, Y(p) - 13, l, 26, c); mot(s, X(0) + 6 + l / 2, Y(p), '#fff', 'center', 700, f + 1); } };
    if (etat === 'visite' && N.visite[vis][0] === 'papier' && N.forme === 'rayon') lire(5, (trT * .8) % 3, '#b3420b', [[0, 0], [10, 20]]), C.length < 2 && ligne([[0, 0], [10, 20]], MOI + '88', 4);
    if (etat === 'joue') { const i = debuts.findLastIndex(d => t >= d); if (i >= 0) { const u = etape(i) - .7, v = J.V[i], c = N.cl[i]; if (v.achats.length > 1 && u > 1.9) { lire(v.achats[u > 2.4 ? 1 : 0], 9, '#7a3db8', C); } else if (v.achats.length > 1) lire(u > .9 ? v.achats[0] : c.k, u > .9 ? 9 : u * 1.6, '#7a3db8', C); else if (u > 0 && u < 2.1) lire(c.k, u, '#b3420b', C); } }
    if ((etat === 'perdu' || etat === 'gagne') && J.i >= 0) { const k = N.cl[J.i].k, p = lu(C, k); if (p !== null) rond(X(k), Y(p), 14, null, ALERTE); }
    // Les demandes, au-dessus des têtes.
    const fs = petit ? 12 : 14; const act = etat === 'joue' ? debuts.findLastIndex(d => t >= d) : -1; N.cl.map((c, i) => [c, i]).sort((p, q) => (p[1] === act) - (q[1] === act)).forEach(([c, i]) => { let [a, b, vu] = M.tete(i); const v = J && (etat === 'perdu' || etat === 'gagne' || (etat === 'joue' && etape(i) > 2.2)) ? J.V[i] : null; if (!vu && !v) return; if (etat === 'perdu' || etat === 'gagne') { a = Z[0] + Z[2] * (i + .5) / N.cl.length; b = Z[1] + Z[3] * .98; } const s1 = `${c.k} kg`, s2 = v ? { toi: (v.achats.length > 1 ? '2 fois, ' : v.achats[0] > c.k ? `prend ${v.achats[0]} kg, ` : '') + (N.cout ? (v.gain < 0 ? 'perte ' : 'gain ') + eu(Math.abs(Math.round(v.gain * 100) / 100)) : eu(v.paye)), non: 'trop cher', rival: `chez ${v.r?.nom}`, vide: 'pas de prix' }[v.ou] : c.max ? `${c.max} € max` : c.cache ? 'budget ?' : N.riv ? 'compare' : 'panneau'; x.font = `500 ${fs}px Rubik`; const sm = c.malin ? 'le malin' : '', l = Math.max(x.measureText(s2).width, x.measureText(sm).width, 44) + 12, h = fs * (sm ? 3.9 : 2.8); a = Math.max(l / 2 + 3, Math.min(Z[0] + Z[2] - l / 2 - 3, a)); b = Math.max(Z[1] + h + 2, b); boite(a - l / 2, b - h, l, h, v ? { toi: v.gain < 0 ? '#c9541c' : '#0b7a50', non: '#b3312c', rival: '#7a3db8', vide: '#b3312c' }[v.ou] : '#fffdf5'); const co = v ? '#fff' : ENCRE; mot(s1, a, b - h + fs * .85, co, 'center', 700, fs + 1); mot(ins(s2), a, b - h + fs * 2.05, co, 'center', 500, fs); if (sm) mot(sm, a, b - h + fs * 3.2, v ? '#fff' : '#7a3db8', 'center', 700, fs); });
    if (N.texte && !petit || N.texte && etat !== 'joue') { const [a, b] = M.ecran(0, 2.5, .4), l = petit ? 132 : 168, h = petit ? 42 : 52, y = Math.max(Z[1] + 4, b - h); boite(a - l / 2, y, l, h, '#25324f'); mot(ins(N.texte[0]), a, y + h * .3, '#ffd166', 'center', 700, f + 1); mot(ins(N.texte[1]), a, y + h * .72, '#fff', 'center', 700, f + 1); }
    if (!N.panneau && etat !== 'visite') { const g = gainA(), s = ins(`${N.cout ? 'Gain' : 'Encaissé'} : ${eu(g)} sur ${eu(N.gain)}`); x.font = `700 ${f + 1}px Rubik`; const l = x.measureText(s).width + 20, a = petit ? G.x1 - l + 8 : G.x1 - l + 14, y = G.y1 - (petit ? 26 : 38); mot(s, a + l - 10, y + 12, g >= N.gain ? '#0b7a50' : ENCRE, 'right', 700, f + 1); }
    if (etat === 'visite') { const q = N.visite[vis][0], pu = 6 * Math.sin(trT * 5), e = (a, b, l, h) => { x.strokeStyle = '#ffd166'; x.lineWidth = 4; x.beginPath(); x.roundRect(a - pu / 2, b - pu / 2, l + pu, h + pu, 12); x.stroke(); }; if (q === 'clients' || q === 'malin') N.cl.forEach((c, i) => { if (q === 'malin' && !c.malin) return; const [a, b] = M.tete(i); rond(a, b + 26, (petit ? 26 : 34) + pu / 2, null, '#ffd166'); }); if (q === 'rival') { const [a, b] = M.ecran(N.riv.length > 1 ? 2.75 : -2.75, .8, -2.5); rond(a, b, (petit ? 44 : 70) + pu, null, '#ffd166'); } if (q === 'etal') { const [a, b] = M.ecran(0, 2.5, .4); rond(a, Math.max(Z[1] + 30, b - 20), (petit ? 74 : 100) + pu, null, '#ffd166'); } if (q === 'cout') { const p = Y(N.cout[0] + N.cout[1] * 5); rond(X(5), p, 20 + pu, null, '#e0a11b'); } if (q === 'papier' && N.forme !== 'rayon') e(X(0) - 4, Y(P) - 4, X(K) - X(0) + 8, Y(0) - Y(P) + 8); }
  }
  const gainA = () => !J || !['joue', 'perdu', 'gagne'].includes(etat) ? 0 : etat === 'joue' ? Math.round(J.V.reduce((s, v, i) => s + (etape(i) > (v.achats.length > 1 ? 4.2 : 2.2) ? v.gain : 0), 0) * 100) / 100 : J.total;

  /* ---------- Déroulé ---------- */
  // Tant que rien n'est tracé : un crayon montre le geste, et le bouton dit quoi faire.
  const crayon = new Image(); crayon.src = 'images/crayon.webp'; let geste = 0, avant = ''; const vide = () => (etat === 'trace' || etat === 'perdu') && C.length < 2;
  function montrerGeste() {
    const c = etat + n + jour; if (c !== avant) { avant = c; geste = performance.now(); } if (!vide() || trait || prise >= 0) return; const h = performance.now(), k = (h / 2200) % 1, q = Math.min(1, k / .75), b = C[0][1], u = X(3.2 * q), v = Y(b + 4.6 * q), l = petit ? 62 : 84, t = l * 177 / 292;
    x.globalAlpha = k > .88 ? (1 - k) / .12 : 1; ligne([[0, b], [3.2 * q, b + 4.6 * q]], MOI + '99', 4, [2, 8]); if (crayon.complete) x.drawImage(crayon, u - 1, v - t + 1, l, t); x.globalAlpha = 1;
    const d = h - geste; if (d > 7000) return; x.globalAlpha = Math.min(1, d / 250, (7000 - d) / 400); const s = 'Pars du point vert, et trace ton tarif', f = petit ? 14 : 16; x.font = `700 ${f}px Rubik`; boite(X(0) + 14, Y(b) - (petit ? 150 : 190), x.measureText(s).width + 24, 34, MOI); mot(s, X(0) + 26, Y(b) - (petit ? 132 : 172), '#fff', 'left', 700, f); x.globalAlpha = 1;
  }
  function boutons() {
    const tr = etat === 'trace' || etat === 'perdu', J0 = etat === 'jours'; for (const i of ['mpapier', 'mdit', 'mtrace', 'mou']) $(i).hidden = J0; $('mjours').hidden = !J0; $('mquit').lastElementChild.textContent = J0 ? 'La ronde' : 'Marché'; document.body.classList.toggle('cahier', J0); $('mannuler').hidden = $('meffacer').hidden = !tr || (vide() && !pile.length); $('mannuler').disabled = !pile.length; $('meffacer').disabled = C.length < 2; $('mrevoir').hidden = !tr || !N.visite; $('maide').hidden = !(tr && rates >= 1); $('maide').lastElementChild.textContent = aide && rates >= 2 ? 'Placer les clients' : 'Indice'; $('mgo').hidden = J0 && !fini(); $('mgo').classList.toggle('attend', vide());
    $('mgo').textContent = vide() ? 'Trace ton tarif' : J0 ? 'Un marché au hasard' : etat === 'visite' ? (vis < N.visite.length - 1 ? 'Suivant' : 'Compris') : etat === 'joue' ? (rapide > 1 ? 'Vitesse normale' : 'Aller plus vite') : etat === 'gagne' ? (libre ? 'Un autre marché' : n ? 'Ranger l’étal' : 'Continuer') : etat === 'perdu' ? 'Rouvrir' : 'Ouvrir l’étal'; $('mou').textContent = libre ? 'Marché au hasard' : W < 480 ? JOURS[jour].nom : `${JOURS[jour].nom} · ${n + 1} sur 2`;
  }
  const depart = () => N.forme === 'droite' ? [[0, 2], [K, 10]] : [[0, 0]];
  function installer() { J = null; t = 0; M.jour(N, niveau()); }
  function entrer(j, k = 0) { libre = false; jour = j; n = k; lancer(JOURS[j].P[k]); }
  function lancer(q) { N = q; C = depart(); pile = []; rates = aide = 0; montres = new Set(); trait = null; prise = -1; J = null; vis = 0; etat = N.visite && !save.vus[jour + '.' + n] ? 'visite' : 'trace'; placer(); installer(); if (etat === 'visite') dire(...N.visite[0].slice(1)); else consigne(); boutons(); }
  function hasard() { const q = auHasard(); if (!q) return; libre = true; lancer(q); }
  function jours(neuf = -1) {
    etat = 'jours'; libre = false; placer(); M.vide(Math.min(4, save.faits.length)); $('mjp').textContent = neuf >= 0 ? (neuf < 4 ? `Ton étal s’agrandit : tu vends maintenant ${JOURS[neuf + 1].dit}.` : 'Tu as le plus bel étal de la place. Il te reste des marchés au hasard.') : 'Trace ton tarif. Les clients le lisent, et décident.';
    boutons(); const q = JOURS.findIndex((_, i) => !save.faits.includes(i)); carte.montrer({ faits: save.faits, la: q, permis, neuf, mots: i => save.faits.includes(i) ? 'Réussi' : permis(i) ? (save.p[i] ? '2 sur 2' : 'À jouer') : 'Fermé' }); const xp = payer(); if (neuf >= 0) { $('mjp').textContent += xp; jouer('succes'); }
  }
  const carte = creerCarte($('mliste'), { noms: JOURS.map(q => q.nom), bande: 'produits', axes: ['masse', 'prix'], brisee: true, hauts: [0, .32, .56, .8, 1], points: [[.12, .28], [.3, .4], [.5, .53], [.7, .8], [.93, .95]], clic: i => { if (!permis(i)) { jouer('inter', .6); $('mjp').textContent = `Il faut d’abord réussir « ${JOURS[i - 1].nom} ».`; return; } jouer('page'); entrer(i, save.faits.includes(i) ? 0 : save.p[i] || 0); } });
  $('mgo').onclick = () => { if (vide()) { geste = performance.now(); jouer('crayon-1', .5); return; }
    jouer('clic'); if (etat === 'jours') return hasard(); if (etat === 'joue') { rapide = rapide > 1 ? 1 : 3; return boutons(); }
    if (etat === 'visite') { if (++vis < N.visite.length) { dire(...N.visite[vis].slice(1)); return boutons(); } save.vus[jour + '.' + n] = 1; garder(); etat = 'trace'; consigne(); return boutons(); }
    if (etat === 'gagne') { if (libre) return hasard(); if (!n) return entrer(jour, 1); return jours(jour); }
    installer(); J = journee(N, C); debuts = []; let d = .2; for (const v of J.V) { debuts.push(d); d += v.achats.length > 1 ? 4.7 : v.ou === 'toi' ? 2.7 : 3.1; } fin = d + .4; rapide = 1; compte = -1; flash = 9; etat = 'joue'; consigne(); boutons();
  };
  const reprendre = () => { if (etat === 'perdu') { etat = 'trace'; installer(); consigne(); } boutons(); };
  $('meffacer').onclick = () => { pile.push(C); C = depart(); jouer('gomme-1'); reprendre(); }; $('mannuler').onclick = () => { C = pile.pop(); jouer('gomme-1', .6); reprendre(); };
  $('maide').onclick = () => { jouer('page'); reprendre(); if (!aide || rates < 2) dire('Indice', N.i); else if (N.cl.some(c => c.max)) { N.cl.forEach((c, i) => { if (c.max) montres.add(i); }); dire('Les clients sont sur le papier.', 'Chaque flèche orange montre le prix le plus haut qu’un client accepte. Si ta courbe passe au-dessus, il s’en va.'); } else dire('Indice', N.i); aide = 1; boutons(); };
  $('mrevoir').onclick = () => { jouer('page'); reprendre(); etat = 'visite'; vis = 0; dire(...N.visite[0].slice(1)); boutons(); };
  $('mquit').onclick = () => { jouer('page'); etat === 'jours' ? fermer() : jours(); }; $('mronde').onclick = () => { jouer('page'); fermer(); };

  /* ---------- Le crayon ---------- */
  const pos = e => [Math.max(0, Math.min(K, (e.clientX - G.x0) / (G.x1 - G.x0) * K)), ecrase((e.clientY - G.y0) / (G.y1 - G.y0) * P)];
  function tourner(p) { if (N.forme === 'rayon') { if (p[0] < .4) return; C = rayon(Math.max(.1, Math.min(P / K, Math.round(p[1] / p[0] * 10) / 10))); } else { const D = C.map(q => [...q]); D[prise][1] = Math.round(p[1]); C = D; } }
  papier.addEventListener('pointerdown', e => {
    $('reg').hidden = true; if (etat !== 'trace' && etat !== 'perdu') return; reprendre(); papier.setPointerCapture(e.pointerId); const p = pos(e), r = e.pointerType === 'mouse' ? 13 : 24; pile.push(C.map(q => [...q])); jouer('crayon-1', .5); bouge = false;
    if (N.forme !== 'libre') { prise = N.forme === 'rayon' ? 0 : p[0] < K / 2 ? 0 : 1; tourner(p); return boutons(); }
    prise = C.findIndex(q => Math.hypot(X(q[0]) - e.clientX, Y(q[1]) - e.clientY) < r); if (prise === C.length - 1 && C[prise][0] < K) { trait = [[...C[prise]]]; prise = -1; } else if (prise < 0) trait = C.length === 1 && p[0] < 1.2 ? [[0, p[1]]] : [p]; boutons();
  });
  papier.addEventListener('pointermove', e => {
    if (!trait && prise < 0) return; const p = pos(e); if (N.forme !== 'libre') return tourner(p);
    if (prise >= 0) { const a = prise ? C[prise - 1][0] + 1 : 0, b = prise === 0 ? 0 : C[prise + 1] ? C[prise + 1][0] - 1 : K, k = Math.round(Math.max(a, Math.min(b, p[0]))); C = C.map((q, i) => i === prise ? [k, Math.round(p[1])] : q); return; }
    const d = trait.at(-1); if (Math.abs(p[0] - trait[0][0]) > .3) bouge = true; if (p[0] > d[0] + .02) trait.push(p); else if (p[0] < d[0] - .2) { while (trait.length > 1 && trait.at(-1)[0] >= p[0]) trait.pop(); } else if (trait.length > 1) d[1] = p[1];
  });
  const lacher = () => {
    if (!trait && prise < 0) return; if (trait) { const Q = (bouge && trait.length > 1 ? simplifier(trait.map(([a, b]) => [a, b / 2])).map(([a, b]) => [Math.round(a), Math.round(b * 2)]) : [trait[0].map(Math.round)]), a = Q[0][0], b = Q.at(-1)[0], D = [...C.filter(q => q[0] < a), ...Q, ...C.filter(q => q[0] > b)]; if (D[0][0] > 0) D.unshift([...C[0]]); C = D.filter((q, i) => !i || q[0] > D[i - 1][0]); }
    trait = null; prise = -1; boutons();
  };
  papier.addEventListener('pointerup', lacher); papier.addEventListener('pointercancel', lacher);

  /* ---------- Le temps qui passe ---------- */
  function avancer(dt) {
    trT += dt; flash += dt; if (etat === 'jours') return carte.image(dt);
    if (etat === 'joue') {
      const a = t; t += dt * rapide; const i = debuts.findLastIndex(d => t >= d); if (i >= 0) { const v = J.V[i], s = k => a < debuts[i] + k && t >= debuts[i] + k; if (s(.7)) jouer('pas1', .5); if (s(1.9) && v.ou !== 'vide') jouer('tic', .3); if (s(2.2)) { if (v.ou === 'toi') { jouer('piece', .8); flash = 0; } else { jouer('inter', .8); if (v.ou === 'non') montres.add(i); } } if (v.achats.length > 1 && s(4.2)) { jouer('piece', .8); flash = 0; } }
      if (t >= fin) { if (J.ok) { etat = 'gagne'; jouer('caisse', .8); jouer('succes', .7); dire(...N.b, 'oui'); if (!libre) { if (n) { if (!save.faits.includes(jour)) save.faits.push(jour); delete save.p[jour]; } else if (!save.faits.includes(jour)) save.p[jour] = 1; garder(); } } else { etat = 'perdu'; rates++; jouer('inter'); dire(...J.dit, 'non'); } boutons(); }
    }
    const vt = { ou: 'toi', achats: [1] }; N.cl.forEach((c, i) => M.client(i, J && etat !== 'trace' ? etape(i) : 0, J ? J.V[i] : vt, libre ? JOURS[i % 5].lot : JOURS[jour].lot, dt * (etat === 'joue' ? rapide : 1))); const g = etat === 'joue' ? debuts.findLastIndex(d => t >= d) : -1, u = g >= 0 ? etape(g) : 0; M.vendeur(u > 1.9 && u < 2.7 && J.V[g].ou === 'toi' ? 'interact-right' : etat === 'gagne' ? 'emote-yes' : 'idle', dt); M.argent(Math.max(0, gainA()) / 30, flash, dt);
  }
  function ouvrir() { $('marche').hidden = false; document.body.classList.add('enmarche'); if (!save.faits.length && !save.p[0]) entrer(0); else jours(); }
  function fermer() { etat = ''; $('marche').hidden = true; document.body.classList.remove('enmarche'); retour(); }
  return { ouvrir, actif: () => !!etat, image(dt) { avancer(dt); if (!etat) return; M.dessiner(); dessiner(); }, test: { sauter: s => { for (let k = 0; k < s * 20; k++) avancer(.05); }, voir: () => ({ etat, jour, n, C, t, J, libre }), entrer, jours: () => jours(), hasard, poser: q => { C = q; boutons(); }, XY: (a, b) => [X(a), Y(b)], N: () => N, save: () => save } };
}
