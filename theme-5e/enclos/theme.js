/* L'enclos — Périmètres et aires (5e). Lien : les clôtures font le périmètre, l'herbe fait l'aire.
   Chaque question réussie donne 4 m de clôture. L'élève tire un côté : toutes les clôtures servent toujours, donc le périmètre ne change pas, l'aire si (1 animal pour 10 m²).
   Trois formes : rectangle, forme en L, demi-cercle au bout. Chapitre fini : longueur de clôture libre et enclos contre la rivière. 1 carreau d'herbe = 1 m². */
MEL5({
  nom: 'enclos', titre: 'L\'enclos', retour: 'Retourner à l\'enclos',
  lien: 'Les clôtures font le périmètre, l\'herbe fait l\'aire.', aide: 'Chaque question réussie te donne 4 m de clôture. Tire la poignée jaune pour changer la forme.',
  fiches: {'5eme_ch8_exercice1.html': 14},
  images: /*PLANCHE*/{"ferme":[2,2,291,230],"arbre":[295,2,99,190],"pin":[396,2,118,190],"chene":[516,2,109,170],"abri":[627,2,114,130],"c6":[743,2,9,107],"c5":[754,2,34,106],"c7":[790,2,34,106],"charrette":[826,2,115,100],"c4":[943,2,59,99],"c8":[2,234,59,99],"vache":[63,234,83,96],"cochon":[148,234,79,96],"lapin":[229,234,76,96],"c3":[307,234,79,87],"c9":[388,234,79,87],"buches":[469,234,80,80],"c2":[551,234,95,69],"c10":[648,234,95,69],"buisson":[745,234,60,60],"c1":[807,234,104,50],"c11":[913,234,104,50],"pierre":[2,335,50,50],"herbeb":[54,335,54,46],"fleur":[110,335,29,44],"fleurb":[141,335,40,44],"herbe":[183,335,50,40],"nenu":[235,335,48,34],"c0":[285,335,105,27]}/*FIN*/,
  scene(S) {
    const M = S.memo, {borne, mel, n} = MEL5, PI = Math.PI, DEB = 12;
    if (!M.L) Object.assign(M, {f: 0, L: 4, a: 2, d: 3, r: 10, bete: 0, lib: 0, max: {}});
    const BE = [['vache', 'Vaches'], ['cochon', 'Cochons'], ['lapin', 'Lapins']];
    const P = () => S.fini && M.lib ? M.lib : DEB + 4 * S.n, bl = (v, a, b) => borne(Math.round(v), a, Math.max(a, b));
    let forme, vu = null, betes = [], poignee = [0, 0], tenu = false, m = 20, cx = 0, cy = 158, sl = null, sb = null, mot = '', touffes = [];
    const g0 = MEL5.dé(77); for (let i = 0; i < 900; i++) touffes.push([Math.floor(i % 50) - 25 + g0() * .8 + .1, Math.floor(i / 50) - 9 + g0() * .8 + .1, g0()]);

    /* ── les mesures vraies, en mètres ── */
    const cap = p => Math.max(18, p / 4 + 1), lim = () => { const p = P(); return M.f === 2 ? [2, Math.min(18, Math.floor((p - 4) / (1 + PI / 2)))] : M.f === 3 ? [Math.max(2, Math.ceil((p - 56) / 2)), Math.min(24, p / 2 - 2)] : [Math.max(2, p / 2 - cap(p)), p / 2 - 2]; };
    const cle = () => M.f === 2 ? 'd' : M.f === 3 ? 'r' : 'L';
    function regle() { const [a, b] = lim(); M[cle()] = bl(M[cle()], a, b); M.a = bl(M.a, 1, Math.min(M.L, P() / 2 - M.L) - 1); }
    function mes() {
      regle(); const p = P(); if (M.f === 2) { const d = M.d, L = (p - d - PI * d / 2) / 2; return {L, l: d, a: 0, A: L * d + PI * d * d / 8}; }
      if (M.f === 3) return {L: p - 2 * M.r, l: M.r, a: 0, A: (p - 2 * M.r) * M.r}; const l = p / 2 - M.L, a = M.f === 1 ? M.a : 0; return {L: M.L, l, a, A: M.L * l - a * a};
    }
    /* le contour, en mètres, à partir du coin en haut à gauche */
    function contour(v) { const {L, l, a} = v; if (M.f === 1) return [[0, 0], [L - a, 0], [L - a, a], [L, a], [L, l], [0, l]]; if (M.f === 2) return [[0, 0], [L, 0], ...Array.from({length: Math.max(5, Math.round(l * PI / 2 / 2.4)) - 1}, (_, i) => { const t = -PI / 2 + PI * (i + 1) / (Math.max(5, Math.round(l * PI / 2 / 2.4))); return [L + l / 2 * Math.cos(t), l / 2 + l / 2 * Math.sin(t)]; }), [L, l], [0, l]]; return [[0, 0], [L, 0], [L, l], [0, l]]; }
    const larg = v => v.L + (M.f === 2 ? v.l / 2 : 0), haut = () => M.f === 3 ? 62 : cy - vu.l * m / 2, E = (x, y) => [cx + (x - larg(vu) / 2) * m, haut() + y * m];
    const dedans = (v, x, y, e) => { if (x < e || y < e || y > v.l - e) return false; if (M.f === 2 && x > v.L) return Math.hypot(x - v.L, y - v.l / 2) < v.l / 2 - e; if (x > v.L - (M.f === 2 ? 0 : e)) return M.f === 2; return !(v.a && x > v.L - v.a - e && y < v.a + e); };
    function echelle() { const p = P(), v = mes(); m = M.f === 3 ? Math.min(30, (S.L - (S.etroit ? 60 : 200)) / Math.min(56, p - 4), 196 / Math.min(24, p / 2 - 2)) : Math.min(30, (S.L - (S.etroit ? 90 : 220)) / (p / 2 + (M.f === 2 ? 2 : 0)), 214 / Math.min(M.f === 2 ? 18 : cap(p), p / 2 - 2)); cx = S.L / 2 + 8; cy = 150; return v; }

    /* ── textes et boutons ── */
    function dit() {
      const v = mes(), p = P(), N = Math.floor(v.A / 10 + 1e-9), k = M.f + '_' + p, nom = BE[M.bete][1].toLowerCase(); let t;
      const nb = N ? `, assez d'herbe pour <b>${N}</b> ${N > 1 ? nom : nom.slice(0, -1)} (1 pour 10 m²)` : ' : il faut 10 m² pour un animal';
      if (M.f === 0) t = `Périmètre : 2 × (${v.L} + ${v.l}) = <b>${p} m</b>. Aire : ${v.L} × ${v.l} = <b>${v.A} m²</b>${nb}.`;
      if (M.f === 1) t = `Périmètre : ${v.L - v.a} + ${v.a} + ${v.a} + ${v.l - v.a} + ${v.L} + ${v.l} = <b>${p} m</b>. Aire : ${v.L} × ${v.l} − ${v.a} × ${v.a} = <b>${v.A} m²</b>${nb}.`;
      if (M.f === 2) t = `Périmètre : deux côtés d'environ ${n(v.L, 2)} m, un côté de ${v.l} m et un demi-cercle d'environ ${n(PI * v.l / 2, 2)} m, soit <b>${p} m</b>. Aire : environ <b>${n(v.A, 1)} m²</b>${nb}.`;
      if (M.f === 3) t = `Clôtures : ${v.l} + ${v.L} + ${v.l} = <b>${p} m</b> (pas de clôture au bord de l'eau). Aire : ${v.L} × ${v.l} = <b>${v.A} m²</b>${nb}.`;
      const ex = M.max[k]; if (M.f !== 1 && ex && v.A > ex + .01) mot = `Nouveau record avec ${p} m de clôture : ton ancienne aire la plus grande était ${n(ex, 1)} m².`; else if (M.f !== 1 && ex && v.A < ex - .01) mot = `Ton record avec ${p} m de clôture : ${n(ex, 1)} m².`; else if (M.f === 1) mot = 'Le creux enlève de l\'herbe, mais il faut toujours autant de clôture.';
      if (!ex || v.A > ex) M.max[k] = v.A;
      if (M.f === 0 && v.L === v.l) mot = `Un carré : avec ${p} m de clôture, aucun rectangle n'a une aire plus grande.`; if (M.f === 3 && v.L === 2 * v.l) mot = `Avec ${p} m de clôture contre la rivière, aucun rectangle n'a une aire plus grande.`;
      S.dis((t + (mot ? '<br>' + mot : '')).replace(/ (m²?)(?![\wéèà])/g, '\u00a0$1')); mot = ''; S.garde();
    }
    const TX = {L: v => `Côté du bas : ${v} m`, d: v => `Largeur : ${v} m`, r: v => `Largeur : ${v} m`};
    function panneau(garde) {
      const bas = document.querySelector('.t5-rang'), pos = garde ? [...bas.children].indexOf(document.activeElement) : -1; bas.textContent = ''; regle();
      ['Rectangle', 'Forme en L', 'Demi-cercle', 'Rivière'].forEach((t, i) => { if (i < 3 || S.fini) S.bouton(t, () => { M.f = i; vu = null; panneau(1); dit(); }).setAttribute('aria-pressed', M.f === i); });
      const k = cle(), [a, b] = lim(); sl = S.regle(TX[k], a, b, 1, M[k], v => { M[k] = v; regle(); majCreux(); dit(); }); sb = null;
      if (M.f === 1) sb = S.regle(v => `Creux : ${v} m sur ${v} m`, 1, Math.max(1, Math.min(M.L, P() / 2 - M.L) - 1), 1, M.a, v => { M.a = v; dit(); });
      if (S.fini) S.regle(v => `Clôtures : ${v} m`, 12, 88, 4, P(), v => { M.lib = v; const [a, b] = lim(); regle(); Object.assign(sl.champ, {min: a, max: b, value: M[k]}); sl.redit(); majCreux(); dit(); });
      S.bouton('Animaux : ' + BE[M.bete][1].toLowerCase(), () => { M.bete = (M.bete + 1) % 3; panneau(1); dit(); });
      if (pos >= 0 && bas.children[pos]) { const e = bas.children[pos]; (e.querySelector('input') || e).focus({preventScroll: true}); }
    }
    function majCreux() { if (sb) { sb.champ.max = Math.max(1, Math.min(M.L, P() / 2 - M.L) - 1); sb.champ.value = M.a; sb.redit(); } }
    panneau(); if (S.n || S.fini) dit();

    /* ── dessin ── */
    function cloture(a, b) {                                  // une rangée de barrières entre deux points de l'écran : on prend l'image tournée du bon angle
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(d / Math.max(40, m * 2))), q = [];
      for (let i = 0; i < k; i++) { const x = mel(a[0], b[0], (i + .5) / k), y = mel(a[1], b[1], (i + .5) / k), dx = (b[0] - a[0]) / k, dy = (b[1] - a[1]) / k, an = ((Math.atan2(-dy, dx) * 180 / PI) % 180 + 180) % 180, j = Math.round(an / 15) % 12, [w, h] = S.taille('c' + j), s = d / k / 104, e = Math.abs(dy);
        q.push({y: y + e / 2, f() { S.img('c' + j, x, y + e / 2 + 3, {l: Math.max(w * s, 9), h: h * s * 1.15 + e * .18}); }}); }
      return q;
    }
    return {
      reussite(k, av) { const d = (k - av) * 1; if (!(S.fini && M.lib)) { M.L += d; M.d += Math.round(d * .7); M.r += d; } panneau(1); dit(); },
      taille() { vu = null; },
      touche(q, x, y) {
        const pres = Math.hypot(x - poignee[0], y - poignee[1]) < 30; if (q === 'haut') { if (tenu) panneau(); tenu = false; return; }
        if (q === 'bas') { tenu = pres; return pres; } if (q === 'glisse' && tenu) { const [a, b] = lim(), k = cle(), v = k === 'L' ? 2 * (x - cx) / m : k === 'd' ? 2 * (y - cy) / m : (y - 62) / m, w = bl(v, a, b); if (w !== M[k]) { M[k] = w; sl.champ.value = w; sl.redit(); regle(); majCreux(); dit(); } return true; }
        return pres;
      },
      dessine(t, dt) {
        const c = S.c, W = S.L, v = echelle(), riv = M.f === 3; let bouge = false;
        if (!vu || S.calme) vu = {...v, m}; else for (const k of ['L', 'l', 'a']) { const e = v[k] - vu[k]; if (Math.abs(e) > .01) { vu[k] += e * Math.min(1, dt * 9); bouge = true; } else vu[k] = v[k]; }
        if (vu.m && Math.abs(vu.m - m) > .05 && !S.calme) { vu.m += (m - vu.m) * Math.min(1, dt * 6); bouge = true; } else vu.m = m; m = vu.m;
        const X0 = E(0, 0), C = contour(vu).map(p => E(p[0], p[1])), objets = [];
        /* la prairie */
        const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#a9d46b'); g.addColorStop(1, '#86bf52'); c.fillStyle = g; c.fillRect(0, 0, W, 300);
        c.fillStyle = 'rgba(255,255,190,.13)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse((i * 173 + 60) % W, (i * 97 + 30) % 300, 90, 26, -.1, 0, 7); c.fill(); }
        if (riv) { const e = c.createLinearGradient(0, 0, 0, 58); e.addColorStop(0, '#58b7e0'); e.addColorStop(1, '#8fd8ee'); c.fillStyle = '#c99a63'; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); for (let x = W; x >= -10; x -= 10) c.lineTo(x, 59 + Math.sin(x / 40) * 1.6); c.fill(); c.fillStyle = e; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); for (let x = W; x >= -10; x -= 10) c.lineTo(x, 52 + Math.sin(x / 40) * 1.6); c.fill(); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2; c.lineCap = 'round'; for (let i = 0; i < W / 70; i++) { const x = (i * 83 + (S.calme ? 0 : t * 14)) % (W + 60) - 30, y = 11 + (i * 17) % 34; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 11, y - 3, x + 24, y); c.stroke(); } S.img('nenu', W * .12, 42, {h: 20}); S.img('nenu', W * .8, 26, {h: 17}); }
        if (!S.etroit && !riv) { c.strokeStyle = '#d9b47c'; c.lineWidth = 17; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, 172); c.bezierCurveTo(90, 150, 120, 190, 214, 168); c.bezierCurveTo(300, 148, 330, 240, 300, 310); c.stroke(); c.strokeStyle = '#e5c590'; c.lineWidth = 11; c.stroke(); }
        /* l'herbe de l'enclos : un carreau = 1 m² */
        c.save(); c.beginPath(); C.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = '#6db83f'; c.fill(); c.clip(); c.fillStyle = '#7cc64a'; for (let i = 0; i < larg(vu); i++) for (let j = 0; j < vu.l; j++) if ((i + j) % 2) c.fillRect(X0[0] + i * m, X0[1] + j * m, m + .3, m + .3); c.restore();
        /* autour : arbres, fleurs (seulement là où l'enclos ne passe pas) */
        const x1 = X0[0], x2 = E(larg(vu), 0)[0], dec = S.etroit ? [['chene', 48, 118, 84], ['arbre', 112, 74, 76], ['buisson', 64, 222, 34], ['fleurb', 96, 268, 22], ['pierre', 26, 286, 24], ['fleur', 120, 168, 22]] : [['ferme', 150, 142, 128], ['abri', 284, 104, 62], ['charrette', 262, 226, 46], ['chene', 42, 208, 92], ['arbre', 352, 288, 74], ['buisson', 106, 246, 34], ['fleur', 190, 196, 22], ['fleurb', 96, 282, 22], ['buches', 186, 276, 40], ['pierre', 26, 286, 24], ['fleurb', 330, 168, 20], ['herbe', 214, 250, 20]], de2 = [['arbre', 52, 126, 96], ['pin', 118, 88, 88], ['buisson', 130, 236, 36], ['fleurb', 74, 190, 22], ['fleur', 40, 262, 24], ['pierre', 156, 156, 22], ['fleur', 186, 282, 20], ['herbe', 176, 62, 20], ...(S.etroit ? [] : [['chene', 226, 112, 84], ['pin', 250, 262, 84], ['buisson', 318, 198, 32], ['fleur', 300, 96, 20], ['fleurb', 346, 276, 20]])];
        const pose = (k, x, y, h) => { const w = S.taille(k)[0] / S.taille(k)[1] * h; if (x + w / 2 + 52 > x1 && x - w / 2 - 24 < x2 && y > X0[1] - 8 || x < w * .3 || x > W - w * .3 || riv && y - h < 46) return; objets.push({y, f() { if (h > 30) { c.fillStyle = 'rgba(30,70,10,.2)'; c.beginPath(); c.ellipse(x + 4, y - 2, w * .42, h * .09, 0, 0, 7); c.fill(); } S.img(k, x, y, {h}); }}); };
        dec.forEach(d => pose(...d)); de2.forEach(d => pose(d[0], W - d[1], d[2], d[3]));
        touffes.forEach(([x, y, r]) => { const X = x + 25, Y = y + 9; if (r < .34 && dedans(vu, X, Y, .35)) { const p = E(X, Y); objets.push({y: p[1], f() { S.img(r < .06 ? 'fleurb' : r < .2 ? 'herbe' : 'herbeb', p[0], p[1], {h: Math.min(17, m * .8) * (r < .06 ? .9 : 1)}); }}); } });
        /* les barrières */
        for (let i = riv ? 1 : 0; i < C.length; i++) objets.push(...cloture(C[i], C[(i + 1) % C.length]));
        /* les animaux : 1 pour 10 m² */
        const N = Math.floor(v.A / 10 + 1e-9), e = .9, hasard = () => { for (let i = 0; i < 60; i++) { const x = Math.random() * larg(v), y = Math.random() * v.l; if (dedans(v, x, y, e)) return [x, y]; } return [v.L * .3, v.l / 2]; };
        while (betes.length < N) { const p = hasard(); betes.push({x: p[0], y: p[1], b: p, a: 0, p: Math.random() * 4, t: Math.random() * 9, s: 1}); } betes.length = N; const H = borne(m * 1.9, 22, 44);
        betes.forEach(b => {
          b.a = S.calme ? 1 : Math.min(1, b.a + dt * 2.5); b.t += dt; if (!dedans(v, b.b[0], b.b[1], e * .8)) b.b = hasard(); const dx = b.b[0] - b.x, dy = b.b[1] - b.y, d = Math.hypot(dx, dy), hors = !dedans(vu, b.x, b.y, .5), vi = (hors ? 7 : .9) * dt;
          if (S.calme) { if (hors) [b.x, b.y] = b.b; } else if (b.p > 0 && !hors) b.p -= dt; else if (d < .1) { b.p = 1 + Math.random() * 4; b.b = hasard(); } else { b.x += dx / d * Math.min(d, vi); b.y += dy / d * Math.min(d, vi); if (Math.abs(dx) > .1) b.s = dx > 0 ? 1 : -1; b.m = 1; }
          const marche = b.p <= 0 && !S.calme, q = marche ? Math.abs(Math.sin(b.t * 7)) : 0, p = E(b.x, b.y), h = H * (b.a < 1 ? 1.15 * Math.sin(b.a * 2) : 1), k = BE[M.bete][0], w = S.taille(k)[0] / S.taille(k)[1] * h;
          objets.push({y: p[1] + 2, f() { c.fillStyle = 'rgba(20,60,5,.25)'; c.beginPath(); c.ellipse(p[0], p[1], w * .46, h * .16, 0, 0, 7); c.fill(); S.img(k, p[0], p[1] + 3 - q * 3, {h, miroir: b.s < 0, rot: marche ? Math.sin(b.t * 7) * .04 : 0}); }});
        });
        objets.sort((a, b) => a.y - b.y).forEach(o => o.f());
        /* longueurs et poignée */
        const no = {t: 14, fond: 'rgba(255,255,255,.92)'}, y2 = E(0, vu.l)[1], d2 = M.f === 2 ? 2 : 0, pre = M.f === 2 ? '≈ ' : '';
        S.txt(pre + n(v.L, d2 ? 1 : 0) + ' m', E(vu.L / 2, 0)[0] + (riv ? -46 : M.f === 2 ? -S.px(50) : 0), Math.min(287, y2 + 17), no); S.txt(v.l + ' m', x1 < S.px(58) ? x1 + S.px(30) : x1 - S.px(28), E(0, vu.l / 2)[1], no);
        if (M.f === 1 && vu.a * m > 20) { const p = E(vu.L - vu.a / 2, vu.a / 2); S.txt(v.a + ' × ' + v.a, p[0] + 4, p[1] - 6, {t: 13, fond: 'rgba(255,255,255,.8)'}); }
        S.txt(`Aire ${M.f === 2 ? '≈' : '='} ${n(v.A, M.f === 2 ? 1 : 0)} m²`, riv ? cx : E(vu.L / 2, 0)[0], riv ? 24 : Math.max(16, X0[1] - 22), {t: 16, fond: '#fff3b8', c: '#5b4300'});
        poignee = M.f === 2 ? [E(vu.L / 2, 0)[0], y2 - 1] : riv ? [cx, y2 - 1] : [x2, E(0, (vu.l + vu.a) / 2)[1]]; const [px, py] = poignee, ho = M.f < 2; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 6; c.fillStyle = tenu ? '#ffb300' : '#ffd23e'; c.beginPath(); c.arc(px, py, S.etroit ? 17 : 14, 0, 7); c.fill(); c.shadowBlur = 0; c.strokeStyle = '#4a3600'; c.lineWidth = 2.4; c.lineCap = c.lineJoin = 'round';
        c.save(); c.translate(px, py); if (!ho) c.rotate(PI / 2); c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.moveTo(-4, -4); c.lineTo(-8, 0); c.lineTo(-4, 4); c.moveTo(4, -4); c.lineTo(8, 0); c.lineTo(4, 4); c.stroke(); c.restore();
        return !S.calme && (N > 0 || bouge || riv);
      }
    };
  }
});
