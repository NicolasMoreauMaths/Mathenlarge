/* La nacelle — Parallélogrammes (5e). Lien : les barres croisées d'une nacelle à ciseaux sont les diagonales de parallélogrammes, c'est pour cela que la plateforme ne penche pas.
   Chaque question réussie donne un étage de ciseaux et trois lanternes à accrocher. Fiche finie : la rue s'illumine, pose libre, et on peut déplacer une articulation pour voir ce qui change.
   La propriété elle-même n'est dite qu'à la fin : c'est la réponse de la question 1. */
MEL5({
  nom: 'nacelle', titre: 'La nacelle', retour: 'Retourner à la nacelle',
  lien: 'Les barres de la nacelle dessinent des parallélogrammes qui se déforment : elle monte et descend sans jamais pencher.', aide: 'Chaque question réussie te donne un étage de plus et trois lanternes.',
  fiches: {'5eme_ch16_exercice1.html': 3},
  images: /*PLANCHE*/{"m0":[2,2,311,210],"m1":[315,2,252,210],"m2":[569,2,232,210],"m3":[2,214,237,210],"m4":[241,214,158,210],"m5":[401,214,175,210],"m6":[578,214,225,210],"m7":[2,426,288,210],"nuages":[292,426,512,200],"nuages2":[2,638,512,200],"collines":[2,840,512,200],"camion":[516,840,255,110],"c0":[773,840,98,110],"c1":[873,840,105,110],"c2":[2,1042,91,110],"c3":[95,1042,105,110],"c4":[202,1042,105,110],"c5":[309,1042,106,110],"ouvrier":[417,1042,80,100],"lanterne":[499,1042,59,90],"lune":[560,1042,80,80],"soleil":[642,1042,80,80]}/*FIN*/,
  scene(S) {
    const M = S.memo, {borne, doux, mel, n} = MEL5, U = 22, SOL = 276, LB = 2.3, PLAT = .95, BRAS = 1.6, H0 = [4.6, 6.4, 8.4, 5.6, 9.6, 7.4, 10.4, 6.6, 8.8];      // U : 1 m ; LB : longueur d'une barre
    if (!M.ok) Object.assign(M, {ok: [], x: .3, h: .12, nuit: 0, plus: [], r: 50});
    let vx = M.x, vh = M.h, vr = M.r, noir = 0, tient = null, fete = 0, roule = 0, bAcc, bNuit, bPot, bTout, rX, rH, rR, dit = '', pose = null;
    const etages = () => 1 + Math.min(3, S.n), lot = () => S.fini ? 99 : 3 * S.n, reste = () => lot() - M.ok.length;
    const XA = 60, XB = () => S.L, X = f => mel(XA, XB(), f), teta = h => (8 + 60 * h) * Math.PI / 180;
    const crochets = () => { const a = S.etroit ? 42 : 262, b = S.L - (S.etroit ? 26 : 44); return H0.map((h, i) => ({x: mel(a, b, i / 8), h, i})).concat(M.plus.map((p, i) => ({x: X(p[0]), h: p[1], i: 9 + i}))).sort((p, q) => p.x - q.x); };

    /* ── la géométrie : étage par étage, deux barres AC et BD fixées en P ; P est au milieu de BD, et à r % de AC ── */
    function nacelle() {
      const t = teta(vh), w = LB * Math.cos(t), cx = X(vx) - 26, N = etages(), E = []; let A = [-w / 2, PLAT], B = [w / 2, PLAT];
      for (let k = 0; k < N; k++) {
        const r = k ? .5 : vr / 100, a = r * LB, b = LB / 2, dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy), s = (d * d + a * a - b * b) / (2 * d), v = Math.sqrt(Math.max(.01, a * a - s * s)), ux = dx / d, uy = dy / d;
        const P = [A[0] + s * ux - v * uy, A[1] + s * uy + v * ux], C = [A[0] + (P[0] - A[0]) / r, A[1] + (P[1] - A[1]) / r], D = [B[0] + (P[0] - B[0]) * 2, B[1] + (P[1] - B[1]) * 2];
        E.push({A, B, C, D, P}); A = D; B = C;
      }
      const ang = Math.atan2(B[1] - A[1], B[0] - A[0]), m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], pt = p => [cx + p[0] * U, SOL - p[1] * U]; return {E, ang, m, pt, cx, haut: m[1]};
    }
    const droite = () => Math.abs(vr - 50) < .6, portee = () => nacelle().haut + BRAS;
    const proche = () => { const q = nacelle(), x = q.pt(q.m)[0], h = q.haut + BRAS; return crochets().filter(c => !M.ok.includes(c.i) && Math.abs(c.x - x) < 24 && Math.abs(c.h - h) < .5).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; };

    function consigne() {
      const p = proche(), deg = Math.round(Math.abs(nacelle().ang) * 180 / Math.PI);
      if (dit) return S.dis(dit);
      if (S.fini && M.r !== 50) return S.dis(`En bas, l'articulation n'est plus au milieu de la barre jaune : le quadrilatère <b>n'est plus un parallélogramme</b>. Ses côtés du haut et du bas ne sont plus parallèles, et la plateforme penche de ${Math.round(Math.abs(angle(M.r)))}°.`);
      if (S.fini) return S.dis('À chaque étage, les barres se coupent en leur milieu : ce sont les diagonales d\'un <b>parallélogramme</b>. Le haut reste parallèle au bas, la plateforme reste horizontale. Déplace l\'articulation du bas pour voir la différence.');
      if (!S.n) return S.dis('Les barres de la nacelle dessinent des parallélogrammes qui se déforment : elle monte et descend sans jamais pencher. Chaque question réussie te donne un étage de plus et trois lanternes.');
      const r = reste(); S.dis(r <= 0 ? `Toutes tes lanternes brillent. Réussis une question pour en avoir trois autres et un étage de plus.` : `Il te reste <b>${r} lanterne${r > 1 ? 's' : ''}</b>. Avance et monte jusqu'à un crochet : tes bras arrivent ${n(BRAS, 1)} m au-dessus de la plateforme.`);
    }
    const angle = r => { const v = [vr, vh]; vr = r; vh = M.h; const a = nacelle().ang * 180 / Math.PI; [vr, vh] = v; return a; };
    function accroche() { const c = proche(); if (!c || reste() <= 0 || !droite()) return; M.ok.push(c.i); pose = {i: c.i, t: 0}; fete = 1.2; dit = ''; S.garde(); maj(); }
    function maj() {
      if (!bAcc) {
        bAcc = S.bouton('', accroche, 1); rX = S.regle('Avancer', 0, 100, 1, M.x * 100, v => { M.x = v / 100; dit = ''; S.garde(); consigne(); }); rH = S.regle('Monter', 0, 100, 1, M.h * 100, v => { M.h = v / 100; dit = ''; S.garde(); consigne(); });
        bNuit = S.bouton('', () => { M.nuit = M.nuit ? 0 : 1; S.garde(); maj(); });
      }
      if (S.fini && !rR) {
        bPot = S.bouton('Planter un poteau ici', () => { if (M.plus.length >= 8 || M.r !== 50) return; vx = M.x; vh = M.h; vr = 50; const q = nacelle(), i = 9 + M.plus.length, x = q.pt(q.m)[0]; M.plus.push([(x - XA) / (XB() - XA), Math.round((q.haut + BRAS) * 10) / 10]); M.ok.push(i); pose = {i, t: 0}; fete = 1.2; S.garde(); maj(); });
        bTout = S.bouton('Tout décrocher', () => { M.ok = []; M.plus = []; S.garde(); maj(); });
        rR = S.regle(v => +v === 50 ? 'Articulation : au milieu' : `Articulation : à ${v} %`, 40, 60, 1, M.r, v => { M.r = v; dit = ''; S.garde(); maj(); });
      }
      bNuit.textContent = M.nuit ? 'Voir de jour' : 'Voir de nuit'; bNuit.style.display = M.ok.length ? '' : 'none'; if (bPot) { bPot.disabled = M.plus.length >= 8 || M.r !== 50; bTout.disabled = !M.ok.length; } bouton(); consigne();
    }
    let etat = ''; function bouton() { const p = proche(), r = reste(), e = [!!p, r > 0, droite(), S.n].join(); if (e === etat) return; etat = e; bAcc.textContent = !S.n ? 'Accrocher (réussis une question)' : 'Accrocher une lanterne'; bAcc.disabled = !p || r <= 0 || !droite(); }

    /* ── le dessin ── */
    const couche = (nom, y, h, d, a) => { const l = h * S.taille(nom)[0] / S.taille(nom)[1]; for (let x = -((d % l) + l) % l; x < S.L; x += l - .7) S.img(nom, x, y, {ax: 0, ay: 0, h, a}); };
    const ligne = (a, b, co, e) => { const c = S.c; c.strokeStyle = co; c.lineWidth = e; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
    const barre = (a, b, co, e) => { S.c.lineCap = 'round'; ligne(a, b, 'rgba(25,30,55,.8)', e + 2.2); ligne(a, b, co, e); ligne([a[0] - 1, a[1] - 1], [b[0] - 1, b[1] - 1], 'rgba(255,255,255,.4)', e * .3); };
    const rivet = (p, r, co) => { const c = S.c; c.fillStyle = '#2a2f55'; c.beginPath(); c.arc(...p, r, 0, 7); c.fill(); c.fillStyle = co || '#eef0f8'; c.beginPath(); c.arc(...p, r * .55, 0, 7); c.fill(); };
    const halo = (x, y, r, a) => { const c = S.c, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,206,110,${a})`); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
    const COUL = ['#ff6b5e', '#ffd257', '#5fd08a', '#5fb0ff', '#ff9ad0'];
    function guirlandes(t) {
      const c = S.c, L = crochets().filter(q => M.ok.includes(q.i)), y = q => SOL - q.h * U; c.lineCap = 'round';
      for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1], d = b.x - a.x, f = Math.min(26, 9 + d * .1), nb = Math.max(2, Math.round(d / 15)), P = s => [mel(a.x, b.x, s), mel(y(a), y(b), s) + 4 * f * s * (1 - s)]; c.strokeStyle = '#3b4163'; c.lineWidth = 1.6; c.beginPath(); for (let s = 0; s <= 20; s++) c[s ? 'lineTo' : 'moveTo'](...P(s / 20)); c.stroke();
        for (let s = 1; s < nb; s++) { const p = P(s / nb), co = COUL[(s + i) % 5], v = .75 + .25 * Math.sin(t * 3 + s * 1.9 + i); if (noir > .1) { c.globalAlpha = noir * .55 * v; c.fillStyle = co; c.beginPath(); c.arc(p[0], p[1] + 4, 8, 0, 7); c.fill(); c.globalAlpha = 1; } c.fillStyle = co; c.beginPath(); c.ellipse(p[0], p[1] + 4, 2.8, 3.8, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(p[0] - .8, p[1] + 3, .9, 0, 7); c.fill(); } }
      for (const q of L) { const e = pose && pose.i === q.i ? doux(Math.min(1, pose.t)) : 1, b = S.calme ? 0 : Math.sin(t * 1.5 + q.i) * .06; S.img('lanterne', q.x + 4, y(q) - 3, {h: 30 * (.4 + .6 * e), ay: 0, ax: .3, rot: b}); if (noir > .1) halo(q.x + 9, y(q) + 20, 30, .7 * noir); }
    }
    function loupe(q) {                                               // l'étage du bas, agrandi
      const c = S.c, e = q.E[0], W = S.etroit ? 98 : 196, H = S.etroit ? 92 : 148, x = 12, y = 12, u = S.etroit ? 27 : 50, c0 = [(e.A[0] + e.B[0]) / 2, (e.A[1] + e.B[1] + e.C[1] + e.D[1]) / 4], P = p => [x + W / 2 + (p[0] - c0[0]) * u, y + H / 2 - (S.etroit ? 0 : 8) - (p[1] - c0[1]) * u];
      c.save(); c.shadowColor = 'rgba(20,30,60,.35)'; c.shadowBlur = 14; c.shadowOffsetY = 3; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x, y, W, H, 12); c.fill(); c.restore(); c.save(); c.beginPath(); c.roundRect(x, y, W, H, 12); c.clip();
      const [A, B, C, D, O] = [e.A, e.B, e.C, e.D, e.P].map(P), bon = droite(); c.beginPath(); c.moveTo(...A); c.lineTo(...B); c.lineTo(...C); c.lineTo(...D); c.closePath(); c.fillStyle = bon ? 'rgba(95,176,255,.22)' : 'rgba(216,67,63,.16)'; c.fill(); c.strokeStyle = bon ? '#2f6fc0' : '#d8433f'; c.lineWidth = 2; c.setLineDash([6, 4]); c.stroke(); c.setLineDash([]);
      barre(A, C, '#f0a63a', S.etroit ? 4 : 6); barre(B, D, '#e2653f', S.etroit ? 4 : 6); for (const p of [A, B, C, D]) rivet(p, S.etroit ? 4 : 5); rivet(O, S.etroit ? 5 : 7, bon ? '#8fe0a8' : '#ffb3ae');
      if (S.fini && !S.etroit) { const tic = (p, r, k) => { const mx = (p[0] + r[0]) / 2, my = (p[1] + r[1]) / 2, a = Math.atan2(r[1] - p[1], r[0] - p[0]); for (let i = 0; i < k; i++) { const d = (i - (k - 1) / 2) * 5, X1 = mx + d * Math.cos(a), Y1 = my + d * Math.sin(a); ligne([X1 - 7 * Math.sin(a), Y1 + 7 * Math.cos(a)], [X1 + 7 * Math.sin(a), Y1 - 7 * Math.cos(a)], '#2a2f55', 2); } }; tic(B, O, 2); tic(O, D, 2); if (bon) { tic(A, O, 1); tic(O, C, 1); } }
      if (!S.etroit) S.txt(bon ? 'parallélogramme' : 'quadrilatère quelconque', x + W / 2, y + H - 15, {t: 14, c: bon ? '#22549c' : '#b02c28'}); c.restore();
    }
    vx = M.x; vh = M.h; maj();

    return {
      reussite(k, av) { dit = ''; if (k > av) { fete = 2; if (S.loin || M.h < .3) { M.h = Math.min(1, M.h < .5 ? .85 : .35); rH.champ.value = M.h * 100; S.garde(); } } if (S.fini) M.nuit = 1; etat = ''; maj(); },
      touche(q, x, y) {
        const k = nacelle(), p = k.pt(k.m), pres = Math.abs(p[0] - x) < 42 && y > p[1] - 46 && y < p[1] + 20;
        if (q === 'bas' && pres) { tient = [x - p[0], y - p[1]]; return true; }
        if (q === 'glisse' && tient) {
          M.x = borne((x - tient[0] + 26 - XA) / (XB() - XA), 0, 1); const but = (SOL - (y - tient[1])) / U; let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; PLAT + etages() * LB * Math.sin(teta(m)) < but ? a = m : b = m; } M.h = a; rX.champ.value = M.x * 100; rH.champ.value = M.h * 100; dit = ''; consigne(); return true;
        }
        if (q === 'haut' && tient) { tient = null; S.garde(); } return pres;
      },
      dessine(t, dt) {
        const c = S.c, L = S.L, T = S.calme ? 0 : t, v = S.calme ? 1 : Math.min(1, dt * 7), ax = vx; vx = mel(vx, M.x, v); vh = mel(vh, M.h, v); vr = mel(vr, S.fini ? M.r : 50, v); noir = mel(noir, M.nuit && M.ok.length ? 1 : 0, S.calme ? 1 : Math.min(1, dt * 2)); fete = Math.max(0, fete - dt); if (pose && (pose.t += dt * 2) > 1) pose = null; bouton();
        const g = c.createLinearGradient(0, 0, 0, 240); g.addColorStop(0, '#7cc4f3'); g.addColorStop(1, '#e8f7ff'); c.fillStyle = g; c.fillRect(0, 0, L, 300); const as = S.etroit ? [L - 74, 52, 34] : [L - 138, 84, 54]; S.img('soleil', as[0], as[1], {h: as[2], a: 1 - noir}); couche('nuages2', 50, 150, T * 3, .9); couche('nuages', 110, 130, T * 4 + 200, .9); couche('collines', 160, 110, 80, 1);
        if (noir > .01) { const s = c.createLinearGradient(0, 0, 0, 240); s.addColorStop(0, '#141a4a'); s.addColorStop(1, '#5a4a8c'); c.globalAlpha = noir * .93; c.fillStyle = s; c.fillRect(0, 0, L, 300); c.fillStyle = '#fff'; const R = MEL5.dé(91); for (let i = 0; i < 70; i++) { c.globalAlpha = noir * (.35 + .6 * R()); c.fillRect(R() * L, R() * 130, 1.7, 1.7); } c.globalAlpha = 1; S.img('lune', as[0], as[1], {h: as[2] - 2, a: noir}); }
        /* la rue */
        const R = S.etroit ? [[4, 128], [0, 118], [5, 140], [7, 124]] : [[2, 134], [4, 156], [1, 128], [6, 142], [0, 130], [5, 158], [7, 134], [3, 146]]; let x = -14; for (let i = 0; x < L; i++) { const [k, h] = R[i % R.length], l = h * S.taille('m' + k)[0] / S.taille('m' + k)[1]; S.img('m' + k, x, 247, {h, ax: 0}); x += l + 5; }
        c.fillStyle = '#b9bfd2'; c.fillRect(0, 244, L, 14); c.fillStyle = '#d7dbe8'; c.fillRect(0, 244, L, 3); c.fillStyle = '#4b5068'; c.fillRect(0, 258, L, 42); c.fillStyle = '#3b4056'; c.fillRect(0, 258, L, 2); c.fillStyle = '#f4f1e4'; for (let i = 0; i < L; i += 70) c.fillRect(i + 16, 288, 36, 3);
        for (let i = 0; i < (S.etroit ? 4 : 6); i++) { const px = L * (S.etroit ? [.1, .48, .72, .93] : [.03, .2, .37, .58, .79, .95])[i], s = fete > 0 && !S.calme ? Math.abs(Math.sin(t * 8 + i)) * 7 * Math.min(1, fete) : 0; S.img('c' + i, px, 256 - s, {h: 35}); }
        if (noir > .01) { const o = c.createLinearGradient(0, 70, 0, 150); o.addColorStop(0, 'rgba(20,20,66,0)'); o.addColorStop(1, `rgba(20,20,66,${.6 * noir})`); c.fillStyle = o; c.fillRect(0, 70, L, 230); c.globalCompositeOperation = 'lighter'; for (const q of crochets()) if (M.ok.includes(q.i)) halo(q.x + 8, SOL - q.h * U + 24, 92, .34 * noir); c.globalCompositeOperation = 'source-over'; }
        /* les poteaux et leurs crochets */
        const bon = proche(), K = nacelle(), kp = K.pt(K.m), gene = s => crochets().filter(q => !M.ok.includes(q.i) && Math.abs(q.x + 2 - kp[0] - s * 62) < 56 && Math.abs(SOL - q.h * U - 17 - kp[1] + 30) < 26), cote = kp[0] > L - 96 ? -1 : kp[0] < 96 || gene(1).length <= gene(-1).length ? 1 : -1, cache = gene(cote).concat(crochets().filter(q => !(bon && bon.i === q.i) && Math.abs(q.x + 2 - kp[0]) < 58 && Math.abs(SOL - q.h * U - 17 - kp[1] + 14) < 36)).map(q => q.i);
        for (const q of crochets()) { const y = SOL - q.h * U, fait = M.ok.includes(q.i); barre([q.x, 252], [q.x, y], noir > .5 ? '#8a6a58' : '#a9744a', 3.4); ligne([q.x, y], [q.x + 9, y - 3], '#2a2f55', 2.4); if (!fait) { const sel = bon && bon.i === q.i && S.n && reste() > 0; if (sel) { c.strokeStyle = '#2fa35c'; c.lineWidth = 3; c.beginPath(); c.arc(q.x + 4, y, 12, 0, 7); c.stroke(); } if (!cache.includes(q.i)) S.txt(n(q.h, 1) + ' m', q.x + 2, y - 17, {t: 13, fond: sel ? '#c9f2d3' : 'rgba(255,255,255,.9)'}); } }
        guirlandes(T);
        /* la nacelle */
        const q = nacelle(), P = q.pt, tx = q.cx + 26, rl = Math.abs(vx - ax) > .0004 && !S.calme ? Math.sin(t * 30) * .6 : 0; c.fillStyle = 'rgba(15,18,40,.3)'; c.beginPath(); c.ellipse(tx, SOL + 1, 62, 4, 0, 0, 7); c.fill(); S.img('camion', tx, SOL + 2 + rl, {l: 122});
        const e0 = q.E[0]; barre([P(e0.A)[0] - 4, P(e0.A)[1] + 2], [P(e0.B)[0] + 4, P(e0.B)[1] + 2], '#7c86a8', 4);
        for (const e of q.E) barre(P(e.A), P(e.C), '#f0a63a', 4); for (const e of q.E) { barre(P(e.B), P(e.D), '#e2653f', 4); rivet(P(e.P), 3.6, e === e0 && !droite() ? '#ff8e86' : '#8fe0a8'); rivet(P(e.A), 3); rivet(P(e.B), 3); } const h = q.E[q.E.length - 1]; rivet(P(h.C), 3); rivet(P(h.D), 3);
        c.save(); c.translate(...P(q.m)); c.rotate(-q.ang); const gl = borne(q.ang * -60, -15, 15); for (const i of [-29, 0, 29]) ligne([i, -4], [i, -21], '#8e96b5', 2); S.img('ouvrier', gl, -5, {h: 33}); barre([-30, -3], [30, -3], '#5b6fb5', 5); ligne([-30, -21], [30, -21], '#c4cade', 2.6); ligne([-30, -12], [30, -12], '#c4cade', 1.6); if (reste() > 0 && S.n) S.img('lanterne', gl + 15, -38, {h: 19, ay: 0, ax: .5}); c.restore();
        { const p = P(q.m); S.txt(n(portee(), 1) + ' m', p[0] + cote * 40, p[1] - 30, {t: 14, al: cote > 0 ? 'left' : 'right', c: '#fff', fond: '#2a2f55'}); }
        loupe(q);
        if (fete > 1.2) S.txt(S.fini ? 'La rue s\'illumine !' : '+ 1 étage, + 3 lanternes', L / 2 + (S.etroit ? 50 : 60), 24, {t: 16, fond: '#c9f2d3'});
        return !S.calme || Math.abs(vh - M.h) > .001 || Math.abs(vx - M.x) > .001 || !!pose;
      }
    };
  }
});
