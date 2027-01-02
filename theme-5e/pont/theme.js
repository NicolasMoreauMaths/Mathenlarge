/* Le pont en triangles — Triangles, partie 1 (5e). Lien : un triangle dont les trois longueurs sont fixées ne se déforme pas, un quadrilatère si.
   Chaque question réussie donne une pièce : deux barres qui ferment un triangle (si l'inégalité triangulaire le permet), ou une barre du haut. Fiche finie : pont libre, pont en carrés avec ou sans diagonales, et train. */
MEL5({
  nom: 'pont', titre: 'Le pont en triangles', retour: 'Retourner au pont',
  lien: 'Un triangle dont les trois longueurs sont fixées ne peut pas se déformer : c\'est ce qui rend un pont solide.', aide: 'Chaque question réussie te donne une pièce du pont.',
  fiches: {'5eme_ch12_exercice1.html': 7},
  images: /*PLANCHE*/{"nuages":[2,2,512,200],"nuages2":[2,204,512,200],"monts":[2,406,512,200],"collines":[2,608,512,200],"bloc":[516,608,168,170],"fourgon":[686,608,324,170],"pompiers":[2,810,323,170],"loco":[327,810,255,170],"pin2":[584,810,47,160],"pin":[633,810,77,150],"chene":[712,810,75,130],"gros":[789,810,83,130],"voiture":[2,982,222,120],"citerne":[226,982,182,120],"wagon":[410,982,240,110],"wagon2":[652,982,175,110],"ouvrier":[829,982,75,100],"roc":[2,1104,140,60],"buis":[144,1104,65,44],"cone":[211,1104,34,40],"canoe":[247,1104,182,34]}/*FIN*/,
  scene(S) {
    const M = S.memo, {borne, doux, mel, n} = MEL5, B = 4, NP = 4;     // 4 travées de 4 m
    if (!M.tri) Object.assign(M, {tri: [null, null, null, null], haut: [0, 0, 0], a: 3, b: 3.5, v: 0, carre: 0, diag: 0, k: 0});
    const VEH = [['voiture', 'voiture', 4, 1], ['camion', 'fourgon', 6.4, 1.7], ['camion de pompiers', 'pompiers', 6.6, 2.4], ['train', 'loco', 5.2, 3.4]];
    const pontIci = {cle: ''};
    let mode = 'chantier', anim = null, sim = null, rate = null, splash = [], retour = 0, elan = 0, dit = '', bAss, bHaut, bPasse, bVeh, bDem, bTri, bCar, bDia, rA, rB;
    const U = () => S.etroit ? 24 : 33, XG = () => S.L / 2 - 8 * U(), YP = 206, E = (x, y) => [XG() + x * U(), YP - y * U()], m = v => n(v, 1);
    const pose = () => M.tri.filter(Boolean).length, utilise = () => pose() + M.haut.reduce((a, b) => a + b, 0), reste = () => S.fini ? 99 : S.n - utilise(), libre = () => M.tri.findIndex(t => !t), cible = () => S.fini ? M.k : libre();
    const sommet = (k, t) => { const [a, b] = t, x = (a * a - b * b + B * B) / (2 * B); return [k * B + x, Math.sqrt(Math.max(0, a * a - x * x))]; };
    const ferme = (a, b) => a + b > B && Math.abs(a - b) < B, dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    const trou = () => M.haut.findIndex((h, i) => !h && M.tri[i] && M.tri[i + 1]), veh = () => VEH[Math.min(M.v, nv() - 1)], nv = () => S.fini ? 4 : S.n >= 5 ? 2 : 1;

    /* ── la charpente : des points et des barres de longueur fixe ── */
    function charpente() {
      const P = [], C = []; for (let i = 0; i <= NP; i++) P.push({x: i * B, y: 0, fixe: i === 0 ? 1 : i === NP ? 2 : 0}); for (let i = 0; i < NP; i++) C.push([i, i + 1, 'sol']);
      if (M.carre) { for (let i = 0; i <= NP; i++) { P.push({x: i * B, y: 3}); C.push([i, 5 + i, 'mont']); } for (let i = 0; i < NP; i++) { C.push([5 + i, 6 + i, 'haut']); if (M.diag) C.push(i < 2 ? [5 + i, i + 1, 'diag'] : [i, 6 + i, 'diag']); } }
      else { const id = M.tri.map((t, k) => { if (!t) return -1; const s = sommet(k, t); P.push({x: s[0], y: s[1]}); C.push([k, P.length - 1, 'g', t[0]], [P.length - 1, k + 1, 'd', t[1]]); return P.length - 1; }); M.haut.forEach((h, i) => { if (h && id[i] >= 0 && id[i + 1] >= 0) C.push([id[i], id[i + 1], 'haut']); }); }
      for (const p of P) Object.assign(p, {x0: p.x, y0: p.y, px: p.x, py: p.y}); for (const c of C) c.l = Math.hypot(P[c[0]].x - P[c[1]].x, P[c[0]].y - P[c[1]].y); return {P, C};
    }
    const complet = () => M.carre ? !!M.diag : pose() === 4 && M.haut.every(Boolean);
    function pas(dt) {                                                 // petite simulation : poids du véhicule, puis longueurs rétablies
      const {P, C} = sim, N = 4, h = dt / N;
      for (let s = 0; s < N; s++) {
        for (const p of P) p.f = 0;
        if (!sim.tombe) for (const q of sim.roues) { const x = sim.s + q; if (x > 0 && x < 16) { const i = Math.min(3, Math.floor(x / B)), f = x / B - i; P[i].f += (1 - f); P[i + 1].f += f; } }
        P.forEach((p, i) => { if (p.fixe === 1) return; const vx = (p.x - p.px) * .985, vy = (p.y - p.py) * .985; p.px = p.x; p.py = p.y; const k = sim.tombe ? 0 : i <= 4 ? 5 : 2; p.x += vx + (k ? -(p.x - p.x0) * k * .6 : 0) * h * h; p.y += vy + (-(p.f * sim.poids * 13) - k * (p.y - p.y0) - (sim.tombe ? 16 : 0)) * h * h; });
        for (let it = 0; it < 26; it++) {
          for (const c of C) { const a = P[c[0]], b = P[c[1]], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, k = (d - c.l) / d, wa = a.fixe === 1 ? 0 : 1, wb = b.fixe === 1 ? 0 : 1, w = wa + wb; a.x += dx * k * wa / w; a.y += dy * k * wa / w; b.x -= dx * k * wb / w; b.y -= dy * k * wb / w; }
          P[4].y = 0; P[4].x = borne(P[4].x, 13.6, 16); P[0].x = P[0].y = 0;
        }
      }
    }
    const sol = x => { if (!sim || x <= 0 || x >= 16) return 0; const P = sim.P; for (let i = 0; i < 4; i++) if (x <= P[i + 1].x) return mel(P[i].y, P[i + 1].y, borne((x - P[i].x) / (P[i + 1].x - P[i].x), 0, 1)); return 0; };

    function consigne() {
      const k = cible(), [a, b] = [M.a, M.b];
      if (dit) return S.dis(dit);
      if (M.carre) return S.dis(M.diag ? 'Chaque diagonale coupe un carré en deux triangles : plus rien ne peut tourner.' : 'Dans un carré, les longueurs des côtés sont fixées, mais pas les angles. Fais passer un véhicule pour voir.');
      if (reste() <= 0) return S.dis((S.n ? 'Toutes tes pièces sont posées. Réussis une question pour en recevoir une autre, ou essaie le pont tel quel.' : 'Un triangle dont les trois longueurs sont fixées ne peut pas se déformer. Chaque question réussie te donne une pièce du pont. Essaie déjà le tablier tout seul.'));
      if (k >= 0) S.dis(`Choisis deux barres pour fermer un triangle avec la barre de ${B} m du tablier. ${trou() >= 0 ? 'Tu peux aussi relier deux sommets avec une barre du haut.' : ''}`);
      else S.dis(complet() ? 'Le pont n\'est fait que de triangles. Fais passer un véhicule.' : 'Les quatre triangles sont posés. Relie leurs sommets avec les barres du haut.');
    }
    function assemble() {
      const k = cible(); if (k < 0 || anim || reste() <= 0 && !(S.fini)) return; const a = M.a, b = M.b; if (S.fini) { M.tri[k] = null; } anim = {k, a, b, ok: ferme(a, b), t: 0}; dit = ''; maj();
    }
    function finAssemble() {
      const {k, a, b, ok} = anim, s = `${m(a)} + ${m(b)} = ${m(a + b)}`;
      if (ok) { M.tri[k] = [a, b]; dit = `Triangle fermé : le plus grand côté, ${m(Math.max(a, b, B))} m, est plus court que la somme des deux autres, ${[a, b, B].sort((x, y) => x - y).slice(0, 2).map(m).join(' + ')} = ${m(a + b + B - Math.max(a, b, B))} m. Ses trois longueurs sont fixées, il ne se déforme plus.`; if (S.fini) M.k = (k + 1) % 4; anim = null; }
      else { dit = a + b < B ? `<b>Les barres ne se rejoignent pas.</b> ${s}, et la base mesure ${B} m : elles sont trop courtes.` : a + b === B ? `<b>Le triangle est aplati.</b> ${s} : les barres se rejoignent sur la base.` : `<b>Les barres ne se rejoignent pas.</b> La barre de ${m(Math.max(a, b))} m est trop longue : ${B} + ${m(Math.min(a, b))} = ${m(B + Math.min(a, b))}.`; rate = anim; anim = null; rate.fin = 3; }
      S.garde(); maj();
    }
    function passe() { if (mode !== 'chantier' || anim) return; rate = null; const v = veh(), l = v[2]; sim = {...charpente(), s: -l, l, roues: v[1] === 'loco' ? [-.8, .8, -5.6, -4, -10, -8.4] : [-l * .27, l * .27], poids: v[3], tombe: 0, v, max: 0}; sim.s = -(S.etroit ? 3 : 5); mode = 'passe'; dit = ''; S.dis(`Le ${v[0]} s'engage sur le pont.`.replace('Le voiture', 'La voiture')); maj(1); }
    function verdict(ok) {
      const la = sim.v[0] === 'voiture' ? 'La voiture' : 'Le ' + sim.v[0];
      dit = ok ? `<b>${la} est ${la[1] === 'a' ? 'passée' : 'passé'} !</b> ${complet() ? 'Dans un triangle, si les trois longueurs ne changent pas, les angles ne changent pas non plus.' : 'Le pont a plié, mais il a tenu.'}`
        : `<b>Le pont s'est plié.</b> ` + (M.carre ? 'Les carrés se sont déformés : les côtés ont gardé leur longueur, mais les angles ont changé.' : pose() < 4 ? 'Là où il n\'y a pas de triangle, les barres tournent autour des articulations.' : 'Deux triangles voisins tournent autour de leur articulation : relie leurs sommets avec une barre du haut.');
      consigne(); maj(1);
    }
    function maj(tait) {
      if (!bAss) {
        bAss = S.bouton('', assemble, 1); bHaut = S.bouton('Poser une barre du haut', () => { const i = trou(); if (i < 0 || reste() <= 0) return; M.haut[i] = 1; const d = dist(sommet(i, M.tri[i]), sommet(i + 1, M.tri[i + 1])); dit = `Barre du haut coupée à ${m(d)} m. Elle forme un nouveau triangle, la pointe en bas.`; S.garde(); maj(); });
        bPasse = S.bouton('Faire passer', passe); bVeh = S.bouton('', () => { M.v = (M.v + 1) % nv(); S.garde(); maj(); });
        rA = S.regle(v => `Barre de gauche : ${m(v)} m`, 1, 5.5, .5, M.a, v => { M.a = v; rate = null; dit = ''; S.garde(); maj(); }); rB = S.regle(v => `Barre de droite : ${m(v)} m`, 1, 5.5, .5, M.b, v => { M.b = v; rate = null; dit = ''; S.garde(); maj(); });
        bDem = S.bouton('Tout démonter', () => { Object.assign(M, {tri: [null, null, null, null], haut: [0, 0, 0], k: 0}); dit = ''; rate = null; S.garde(); maj(); });
      }
      if (S.fini && !bCar) {
        bTri = S.bouton('Autre triangle', () => { M.k = (M.k + 1) % 4; dit = ''; rate = null; S.garde(); maj(); });
        bCar = S.bouton('', () => { M.carre = M.carre ? 0 : 1; M.diag = 0; dit = ''; rate = null; S.garde(); maj(); }); bDia = S.bouton('', () => { M.diag = M.diag ? 0 : 1; dit = ''; S.garde(); maj(); });
      }
      const occ = mode !== 'chantier' || !!anim, k = cible(), r = reste();
      bAss.textContent = S.n ? (S.fini ? 'Assembler le triangle' : `Assembler le triangle${r > 0 ? ` (${r} pièce${r > 1 ? 's' : ''})` : ''}`) : 'Assembler (réussis une question)'; bAss.disabled = occ || k < 0 || r <= 0 || !!M.carre; bHaut.disabled = occ || trou() < 0 || r <= 0 || !!M.carre; bPasse.disabled = occ; bVeh.textContent = 'Véhicule : ' + veh()[0]; bVeh.disabled = occ || nv() < 2;
      rA.champ.disabled = rB.champ.disabled = occ || !!M.carre; bDem.disabled = occ || !utilise() || !!M.carre; if (bCar) { bCar.textContent = M.carre ? 'Pont en triangles' : 'Pont en carrés'; bDia.textContent = M.diag ? 'Enlever les diagonales' : 'Ajouter les diagonales'; bDia.style.display = M.carre ? '' : 'none'; bCar.disabled = bDia.disabled = occ; bTri.disabled = occ; bTri.style.display = M.carre ? 'none' : ''; }
      bHaut.textContent = `Poser une barre du haut${S.fini ? '' : ` (${r})`}`; bHaut.className = k < 0 ? 't5-fort' : ''; for (const q of [rA, rB, bAss]) q.style.display = M.carre || k < 0 && (S.n > 0) ? 'none' : '';
      for (const [b, v] of [[bHaut, trou() >= 0 && !M.carre && r > 0], [bVeh, nv() > 1], [bDem, utilise() && !M.carre]]) b.style.display = v ? '' : 'none';
      if (!tait) consigne();
    }

    /* ── le dessin ── */
    const couche = (nom, y, h, d, a) => { const l = h * S.taille(nom)[0] / S.taille(nom)[1]; for (let x = -((d % l) + l) % l; x < S.L; x += l - .7) S.img(nom, x, y, {ax: 0, ay: 0, h, a}); };
    function onde(y, co, amp, lg, d, ec) { const c = S.c, f = x => y + amp * Math.sin((x + d) / lg) + amp * .5 * Math.sin((x + d) / lg * 2.4 + 1); c.beginPath(); c.moveTo(0, 300); for (let x = 0; x <= S.L + 12; x += 12) c.lineTo(x, f(x)); c.lineTo(S.L + 12, 300); c.fillStyle = co; c.fill(); if (ec) { c.strokeStyle = ec; c.lineWidth = 1.6; c.beginPath(); for (let x = 0; x <= S.L + 12; x += 12) c[x ? 'lineTo' : 'moveTo'](x, f(x)); c.stroke(); } }
    const COUL = {g: '#e2653f', d: '#3d76c9', haut: '#3fa56a', diag: '#e2653f', mont: '#7c86a8', sol: '#5b617d'};
    function barre(a, b, co, ep, al) { const c = S.c; c.save(); if (al) c.globalAlpha = al; c.lineCap = 'round'; c.strokeStyle = 'rgba(25,30,55,.75)'; c.lineWidth = ep + 2.5; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.strokeStyle = co; c.lineWidth = ep; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = ep * .3; c.beginPath(); const s = ep * .2; c.moveTo(a[0] - s, a[1] - s); c.lineTo(b[0] - s, b[1] - s); c.stroke(); c.restore(); }
    const rivet = (p, r) => { const c = S.c; c.fillStyle = '#2a2f55'; c.beginPath(); c.arc(...p, r, 0, 7); c.fill(); c.fillStyle = '#e9ecf6'; c.beginPath(); c.arc(p[0] - .5, p[1] - .5, r * .5, 0, 7); c.fill(); };
    function etiq(a, b, l, co) { S.txt(m(l) + ' m', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, {t: S.etroit ? 13 : 14, c: co, fond: 'rgba(255,255,255,.93)'}); }
    function dessinePont(q, devant) {
      const {P, C} = q, ep = S.etroit ? 5 : 7, pt = p => E(p.x, p.y), dx = devant ? 0 : U() * .28, dy = devant ? 0 : -U() * .26;
      for (const c of C) { if (c[2] === 'sol') continue; const a = pt(P[c[0]]), b = pt(P[c[1]]); barre([a[0] + dx, a[1] + dy], [b[0] + dx, b[1] + dy], COUL[c[2]], devant ? ep : ep * .75, devant ? 1 : .45); }
      if (!devant) { const c = S.c; for (let i = 0; i < 4; i++) { const a = pt(P[i]), b = pt(P[i + 1]); c.fillStyle = '#7d8299'; c.beginPath(); c.moveTo(...a); c.lineTo(a[0] + dx, a[1] + dy); c.lineTo(b[0] + dx, b[1] + dy); c.lineTo(...b); c.fill(); } }
      else { for (let i = 0; i < 4; i++) { const a = pt(P[i]), b = pt(P[i + 1]); barre([a[0], a[1] + 4], [b[0], b[1] + 4], COUL.sol, ep + 2); } for (let i = 0; i < P.length; i++) { const p = pt(P[i]); rivet([p[0], p[1] + (i < 5 ? 4 : 0)], ep * .78); } }
    }
    function vehicule(nom, x, l) { const p = l * .27, y1 = sol(x - p), y2 = sol(x + p), q = E(x, (y1 + y2) / 2); S.img(nom, q[0], q[1] + 1, {l: l * U(), rot: -Math.atan2(y2 - y1, 2 * p)}); }
    maj();

    return {
      reussite(k, av) { if (k > av) elan = S.calme ? 0 : 3; dit = ''; maj(); if (S.loin && k > av && mode === 'chantier' && !anim) { const j = libre(); if (j >= 0 || complet()) passe(); } },
      touche(q, x, y) { if (mode !== 'chantier' || anim || !S.fini || M.carre) return false; const k = Math.floor((x - XG()) / U() / B); if (k < 0 || k > 3 || y < 40 || y > YP + 14) return false; if (q === 'bas') { M.k = k; rate = null; dit = ''; S.garde(); maj(); } return true; },
      dessine(t, dt) {
        const c = S.c, L = S.L, T = S.calme ? 0 : t, u = U(); elan = Math.max(0, elan - dt);
        const g = c.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, '#83c8f3'); g.addColorStop(1, '#eaf8ff'); c.fillStyle = g; c.fillRect(0, 0, L, 300); couche('nuages2', 46, 170, T * 3, .9); couche('monts', 84, 170, 130, .9); couche('nuages', 128, 120, T * 4 + 260, .9); couche('collines', 168, 110, 60, 1);
        onde(232, '#58b7e4', 2, 70, T * 11, 'rgba(255,255,255,.6)'); onde(250, '#3fa2d8', 2.6, 52, -T * 15); S.img('canoe', ((T * 9 + L * .3) % (L * .5)) + L * .25, 258 + 1.5 * Math.sin(T * 1.6), {h: 15});
        /* les deux falaises */
        const xg = XG(), lb = 124, gauche = xg + 5, droite = xg + 16 * u - 5; for (let x = gauche; x > -lb; x -= lb - 1) S.img('bloc', x, YP, {ax: 1, ay: 0, l: lb}); for (let x = droite; x < L + lb; x += lb - 1) S.img('bloc', x, YP, {ax: 0, ay: 0, l: lb});
        const arb = S.etroit ? [] : [['chene', gauche - 205, 88], ['pin', gauche - 158, 104], ['gros', droite + 205, 92], ['pin2', droite + 150, 108], ['buis', gauche - 118, 26], ['buis', droite + 104, 26]]; for (const [q, x, h] of arb) S.img(q, x, YP + 3, {h});
        const q = sim || (pontIci.cle === cle() ? pontIci : Object.assign(pontIci, charpente(), {cle: cle()}));
        dessinePont(q, 0);
        /* le véhicule */
        if (mode === 'passe') {
          const vi = (sim.v[1] === 'loco' ? 4.2 : 4.4) * (S.calme ? 3 : 1); if (!sim.tombe) { sim.s += vi * dt; for (let i = 0; i < 2; i++) pas(dt / 2); const bas = Math.min(...sim.P.slice(0, 5).map(p => p.y)); sim.max = Math.max(sim.max, -bas); if (bas < -.85) { sim.tombe = 1; sim.vx = vi; sim.vy = 0; sim.rot = 0; sim.y = sol(sim.s); verdict(false); } } else pas(dt);
          const fin = sim.v[1] === 'loco' ? 16 + 14 : 16 + (S.etroit ? 4 : 6);
          if (!sim.tombe) {
            if (sim.v[1] === 'loco') { vehicule('wagon2', sim.s - 9.3, 4); vehicule('wagon', sim.s - 4.9, 4.4); vehicule('loco', sim.s, 5.2); } else vehicule(sim.v[1], sim.s, sim.l);
            if (sim.s > fin) { verdict(true); mode = 'chantier'; sim = null; maj(1); }
          } else {
            sim.y += (sim.vy -= 11 * dt) * dt; sim.rot += .55 * dt; const p = E(sim.s, sim.y); if (p[1] < 340) { S.img(sim.v[1], p[0], p[1] + 2, {l: sim.l * u, rot: Math.min(.7, sim.rot)}); if (sim.v[1] === 'loco') { S.img('wagon', p[0] - 4.9 * u, p[1] - 20, {l: 4.4 * u, rot: -.1}); } }
            if (p[1] > 262 && !sim.plouf) { sim.plouf = 1; for (let i = 0; i < 26; i++) splash.push({x: p[0] + (i - 13) * 5, y: 262, vx: (i - 13) * 7, vy: -120 - 90 * Math.abs(Math.sin(i * 7)), r: 2 + i % 4}); } retour += dt; if (retour > 3.4) { retour = 0; sim = null; mode = 'chantier'; maj(1); }
          }
        }
        if (q === pontIci || sim) dessinePont(sim || q, 1);
        for (const s of splash) { s.vy += 260 * dt; s.x += s.vx * dt; s.y += s.vy * dt; c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(s.x, s.y, s.r, 0, 7); c.fill(); } splash = splash.filter(s => s.y < 275);
        onde(266, 'rgba(38,136,196,.93)', 3, 60, T * 18, 'rgba(255,255,255,.5)');
        /* le triangle en préparation : les deux barres tournent autour de leurs articulations */
        const k = anim ? anim.k : rate ? rate.k : cible();
        if (mode === 'chantier' && !M.carre && (anim || rate || k >= 0 && (reste() > 0 || !S.n))) {
          const a = anim ? anim.a : rate ? rate.a : M.a, b = anim ? anim.b : rate ? rate.b : M.b, x0 = k * B, A = E(x0, 0), D = E(x0 + B, 0), actif = !(S.fini && M.tri[k] && !anim && !rate), ep = S.etroit ? 5 : 7; let al = 1.95, be = Math.PI - 1.95;
          if (actif || S.fini) {
            c.setLineDash([3, 5]); c.lineWidth = 1.6; for (const [p, r, co, s] of [[A, a, COUL.g, 1], [D, b, COUL.d, -1]]) { c.strokeStyle = co; c.globalAlpha = .8; c.beginPath(); c.arc(p[0], p[1], r * u, s > 0 ? -2 : -Math.PI, s > 0 ? 0 : -Math.PI + 2); c.stroke(); } c.globalAlpha = 1; c.setLineDash([]);
          }
          if (actif) {
            const s = ferme(a, b) ? sommet(0, [a, b]) : null, fa = s ? Math.atan2(s[1], s[0]) : 0, fb = s ? Math.atan2(s[1], s[0] - B) : Math.PI;
            if (anim) { anim.t += S.calme ? 9 : dt / 1.1; const f = doux(borne(anim.t, 0, 1)); al = mel(al, fa, f); be = mel(be, fb, f); } else if (rate) { const f = S.calme ? 1 : borne(rate.fin / .5, 0, 1); al = mel(al, 0, doux(f)); be = mel(be, Math.PI, doux(f)); rate.fin -= dt; }
            const G = E(x0 + a * Math.cos(al), a * Math.sin(al)), H = E(x0 + B + b * Math.cos(be), b * Math.sin(be)), dec = rate ? [[0, -5], [0, a + b > B ? -14 : -5]] : [[0, 0], [0, 0]]; A[1] += dec[0][1]; G[1] += dec[0][1]; D[1] += dec[1][1]; H[1] += dec[1][1];
            barre(A, G, COUL.g, ep); barre(D, H, COUL.d, ep); for (const p of [A, G, D, H]) rivet(p, ep * .78);
            if (rate && a + b < B) { c.strokeStyle = '#d8433f'; c.lineWidth = 2; c.setLineDash([4, 3]); c.beginPath(); c.arc((G[0] + H[0]) / 2, G[1], Math.max(9, (H[0] - G[0]) / 2), 0, 7); c.stroke(); c.setLineDash([]); S.txt(`il manque ${m(B - a - b)} m`, (G[0] + H[0]) / 2, G[1] - Math.max(9, (H[0] - G[0]) / 2) - 16, {t: 14, c: '#b02c28', fond: '#fff'}); }
            if (!anim && !rate) { etiq(A, G, a, '#a8401f'); etiq(D, H, b, '#22549c'); }
            if (anim && anim.t >= 1) finAssemble();
            if (rate && rate.fin <= 0) { rate = null; }
          }
          const P1 = E(x0, 0), P2 = E(x0 + B, 0); S.txt(B + ' m', (P1[0] + P2[0]) / 2, YP + 24, {t: 14, fond: '#fff'});
        }
        if (mode === 'chantier' && !M.carre && !anim) { const att = rate ? rate.k : cible(), ouvert = att >= 0 && !M.tri[att] && reste() > 0; M.tri.forEach((r, i) => { if (r && (!S.etroit || S.fini && i === M.k) && !(ouvert && Math.abs(i - att) === 1)) { const s = E(...sommet(i, r)); etiq(E(i * B, 0), s, r[0], '#a8401f'); etiq(E(i * B + B, 0), s, r[1], '#22549c'); } }); M.haut.forEach((h, i) => { if (h && M.tri[i] && M.tri[i + 1]) { const a = sommet(i, M.tri[i]), b = sommet(i + 1, M.tri[i + 1]); if (!S.etroit) etiq(E(...a), E(...b), dist(a, b), '#1f6f42'); } }); }
        if (elan > .1 && mode === 'chantier') S.txt('+ 1 pièce', L / 2, 24, {t: 17, fond: '#c9f2d3'});
        if (!S.etroit) { S.img('ouvrier', gauche - 82, YP + 4, {h: 50}); if (!complet() && mode === 'chantier') S.img('cone', droite + 22, YP + 3, {h: 19}); }
        return !S.calme || mode === 'passe' || !!anim || !!rate || splash.length > 0;
      }
    };
    function cle() { return JSON.stringify([M.tri, M.haut, M.carre, M.diag]); }
  }
});
