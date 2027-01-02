/* L'appartement — Calcul littéral, partie 2 (5e). Lien : deux pièces de même profondeur k ; avec la cloison k × a + k × b, sans cloison k × (a + b), et la surface est la même.
   Chaque question réussie livre un meuble à placer. Chapitre fini : troisième pièce, placard à retirer, k × (a − b), et meubles sans limite. */
MEL5({
  nom: 'appartement', titre: 'L\'appartement', retour: 'Retourner à l\'appartement',
  lien: 'Deux pièces ont la même profondeur. On peut ajouter leurs deux aires, ou abattre la cloison et calculer l\'aire d\'une seule grande pièce.', aide: 'Chaque question réussie te livre un meuble.',
  fiches: {'5eme_ch11_exercice2.html': 9},
  images: /*PLANCHE*/{"lit":[2,2,154,182],"lit1":[158,2,93,181],"tapisr":[253,2,149,149],"tapis":[404,2,252,148],"table":[658,2,112,130],"arbre2":[772,2,84,96],"bain":[2,186,191,91],"arbre":[195,186,100,86],"cuisine":[297,186,69,73],"canape":[368,186,158,66],"fauteuil":[528,186,80,66],"basse":[610,186,107,65],"bureau":[719,186,119,63],"chaise":[840,186,54,52],"frigo":[896,186,70,48],"buisson":[968,186,46,42],"tele":[2,279,129,41],"biblio":[133,279,65,40],"plante":[200,279,35,39],"ordi":[237,279,43,39],"assise":[282,279,32,32],"lampe":[316,279,25,29],"tv":[343,279,112,22]}/*FIN*/,
  scene(S) {
    const M = S.memo, {borne, doux, mel} = MEL5, PM = 96, EP = .14;            // PM : pixels par mètre dans la planche ; EP : demi-épaisseur des murs, en mètres
    /* un meuble : ses images (nom, décalage en mètres, quart de tour), et sa taille au sol */
    const CAT = {tapis: {n: 'un tapis', l: 2.6, h: 1.55, p: [['tapis', 0, 0]], bas: 1}, canape: {n: 'un canapé', l: 1.65, h: .7, p: [['canape', 0, 0]]}, basse: {n: 'une table basse', l: 1.1, h: .7, p: [['basse', 0, 0]]}, lit: {n: 'un grand lit', l: 1.6, h: 1.9, p: [['lit', 0, 0, 2]]}, plante: {n: 'une plante', l: .4, h: .4, p: [['plante', 0, 0]]},
      bureau: {n: 'un bureau', l: 1.25, h: 1.05, p: [['chaise', 0, .28, 2], ['bureau', 0, -.18], ['ordi', 0, -.16]]}, biblio: {n: 'une bibliothèque', l: .7, h: .42, p: [['biblio', 0, 0]]}, table: {n: 'une table et ses chaises', l: 1.75, h: 1.4, p: [['assise', -.68, 0, 1], ['assise', .68, 0, 3], ['table', 0, 0]]}, tele: {n: 'une télévision', l: 1.35, h: .42, p: [['tele', 0, 0], ['tv', 0, 0]]},
      fauteuil: {n: 'un fauteuil', l: .85, h: .7, p: [['fauteuil', 0, 0]]}, lit1: {n: 'un petit lit', l: 1, h: 1.9, p: [['lit1', 0, 0, 2]]}, tapisr: {n: 'un tapis rond', l: 1.55, h: 1.55, p: [['tapisr', 0, 0]], bas: 1}, bain: {n: 'une baignoire', l: 2, h: .95, p: [['bain', 0, 0]]}, frigo: {n: 'un réfrigérateur', l: .72, h: .5, p: [['frigo', 0, 0]]}, cuisine: {n: 'une cuisinière', l: .72, h: .76, p: [['cuisine', 0, 0]]}, lampe: {n: 'une lampe', l: .3, h: .3, p: [['lampe', 0, 0]]}};
    const DON = ['canape', 'tapis', 'lit', 'plante', 'basse', 'bureau', 'table', 'biblio', 'tele'], TOUS = Object.keys(CAT);
    const LIEU = [[.24, .12, 0], [.24, .5, 0], [.86, .28, 0], [.5, .1, 0], [.24, .48, 0], [.46, .86, 0], [.78, .8, 0], [.07, .95, 2], [.24, .95, 2]];      // où l'on livre, en part de l'appartement
    if (!M.d) Object.assign(M, {d: [4, 4, 3, 2], ab: 0, x: 0, mode: 0, m: [], livre: 0});         // d : profondeur, largeurs 1, 2 et 3 ; mode 0 deux pièces, 1 trois pièces, 2 le placard
    let sel = -1, tient = null, abat = M.ab ? 1 : 0, aff = M.d.slice(), chute = {}, B = {};
    const it = '<i style="font-family:serif">x</i>', P = () => M.d[0], pieces = () => M.mode === 1 ? 3 : 2, larg = () => M.mode === 2 ? M.d[1] + 2 : M.d[1] + M.d[2] + (M.mode === 1 ? M.d[3] : 0), plac = () => borne(M.d[2], 1, 3);

    /* ── Les écritures ── */
    function ecritures() {                                    // [avec la cloison, sans la cloison]
      const k = P(), [, a, b, c] = M.d, A = k * larg();
      if (M.mode === 2) { const w = larg(), p = plac(); return [`${k} × ${w} − ${k} × ${p} = ${k * w} − ${k * p} = ${k * (w - p)} m²`, `${k} × (${w} − ${p}) = ${k} × ${w - p} = ${k * (w - p)} m²`]; }
      if (M.x) return M.mode === 1 ? [`${k} × x + ${k} × ${b} + ${k} × ${c} = ${k}x + ${k * (b + c)}`, `${k} × (x + ${b} + ${c}) = ${k}(x + ${b + c})`] : [`${k} × x + ${k} × ${b} = ${k}x + ${k * b}`, `${k} × (x + ${b}) = ${k}(x + ${b})`];
      const t = M.mode === 1 ? [a, b, c] : [a, b]; return [t.map(v => `${k} × ${v}`).join(' + ') + ' = ' + t.map(v => k * v).join(' + ') + ` = ${A} m²`, `${k} × (${t.join(' + ')}) = ${k} × ${larg()} = ${A} m²`];
    }
    function dit() {
      const k = P(), [, a, b, c] = M.d, s = M.ab, it2 = e => e.replace(/x/g, it); let h;
      if (M.mode === 2) h = s ? 'On compte directement la largeur qui reste, puis on multiplie par la profondeur.' : 'On calcule l\'aire de toute la pièce, puis on retire celle du placard.';
      else if (M.x) { const r = b + (M.mode === 1 ? c : 0); h = `Soit ${it} la largeur, en mètres, de la pièce de gauche. L'aire totale, en m², s'écrit <b>${it2(`${k}(x + ${r}) = ${k}x + ${k * r}`)}</b>. Si ${it} = ${a} : ${k} × (${a} + ${r}) = <b>${k * (a + r)}</b> et ${k} × ${a} + ${k * r} = <b>${k * a + k * r}</b>.`; }
      else h = s ? 'La cloison est abattue : une seule grande pièce, même aire totale. Déplace les murs pour essayer d\'autres mesures.' : 'Avec la cloison, on ajoute les aires des pièces. Déplace les murs, ou abats la cloison.';
      if (S.n && !S.fini && !M.x) h += ` Prochain meuble à la prochaine question réussie.`; if (!S.n && !M.touche) return; S.dis(h);
    }
    const garde = () => { S.garde(); dit(); boutons(); S.reveille(); };
    function livre(nom, k) { const q = LIEU[k % LIEU.length], f = CAT[nom], t = Math.random; let m = {k: nom, x: q[0] * larg(), y: q[1] * P(), r: q[2]};
      if (k >= LIEU.length) { let mieux = 1e9; for (let i = 0; i < 90; i++) { const e = {k: nom, x: EP + f.l / 2 + t() * Math.max(0, larg() - f.l - 2 * EP), y: EP + f.h / 2 + t() * Math.max(0, P() - f.h - 2 * EP), r: 0}; let c = 0; M.m.forEach(o => { const g = CAT[o.k], [l, h] = o.r % 2 ? [g.h, g.l] : [g.l, g.h]; if (!g.bas || f.bas) c += Math.max(0, (l + f.l) / 2 - Math.abs(o.x - e.x)) * Math.max(0, (h + f.h) / 2 - Math.abs(o.y - e.y)); }); if (M.mode !== 2) c += Math.max(0, f.l / 2 + .1 - Math.abs(e.x - M.d[1])); if (c < mieux) { mieux = c; m = e; } } }
      M.m.push(m); chute[M.m.length - 1] = {t: S.calme ? 1 : 0}; cale(); return f; }
    function cale() { const L = larg(), k = P(); M.m.forEach(m => { const f = CAT[m.k], [l, h] = m.r % 2 ? [f.h, f.l] : [f.l, f.h]; m.x = borne(m.x, Math.min(L / 2, l / 2 + EP), Math.max(L / 2, L - l / 2 - EP)); m.y = borne(m.y, Math.min(k / 2, h / 2 + EP), Math.max(k / 2, k - h / 2 - EP)); }); }
    while (M.livre < Math.min(S.n, DON.length)) livre(DON[M.livre], M.livre++); chute = {};
    const regle = (i, v) => { M.d[i] = v; M.touche = 1; cale(); garde(); };
    function boutons() {
      if (!B.mur) {
        B.mur = S.bouton('', () => { M.ab = M.ab ? 0 : 1; M.touche = 1; garde(); }, 1);
        B.k = S.regle(v => `Profondeur : ${v} m`, 3, 5, 1, M.d[0], v => regle(0, v)); B.a = S.regle(v => (M.mode === 2 ? 'Largeur totale : ' + (v + 2) : M.x ? 'Largeur x : ' + v : 'Largeur à gauche : ' + v) + ' m', 2, 5, 1, M.d[1], v => regle(1, v)); B.b = S.regle(v => (M.mode === 2 ? 'Placard : ' + borne(v, 1, 3) : M.mode === 1 ? 'Largeur au milieu : ' + v : 'Largeur à droite : ' + v) + ' m', 2, 5, 1, M.d[2], v => regle(2, v));
        B.c = S.regle(v => `Largeur à droite : ${v} m`, 2, 3, 1, M.d[3], v => regle(3, v));
        B.x = S.bouton('Largeur inconnue', () => { M.x = M.x ? 0 : 1; M.touche = 1; if (M.mode === 2) M.mode = 0; garde(); });
        B.suiv = S.bouton('Choisir un meuble', () => { sel = (sel + 1) % M.m.length; garde(); }); B.tour = S.bouton('Tourner', () => { M.m[sel].r = (M.m[sel].r + 1) % 4; cale(); garde(); });
        B.place = S.bouton('Changer de place', () => { const m = M.m[sel], n = (Math.round(m.x / larg() * 4 - .5) + 1 + 4 * Math.round(m.y / P() * 3 - .5)) % 12; m.x = (n % 4 + .5) / 4 * larg(); m.y = (Math.floor(n / 4) + .5) / 3 * P(); cale(); garde(); });
      }
      if (S.fini && !B.trois) {
        B.trois = S.bouton('Troisième pièce', () => { M.mode = M.mode === 1 ? 0 : 1; cale(); garde(); }); B.plac = S.bouton('Retirer un placard', () => { M.mode = M.mode === 2 ? 0 : 2; M.x = 0; cale(); garde(); });
        B.plus = S.bouton('Encore un meuble', () => { livre(TOUS[(M.m.length + 9) % TOUS.length], M.m.length + 9); sel = M.m.length - 1; garde(); }); B.ote = S.bouton('Rendre ce meuble', () => { M.m.splice(sel, 1); sel = -1; chute = {}; garde(); });
      }
      B.mur.textContent = M.mode === 2 ? (M.ab ? 'Compter avec le placard' : 'Compter sans le placard') : M.ab ? (M.mode === 1 ? 'Remonter les cloisons' : 'Remonter la cloison') : M.mode === 1 ? 'Abattre les cloisons' : 'Abattre la cloison';
      B.c.hidden = M.mode !== 1; [B.k, B.a, B.b, B.c].forEach((b, i) => { b.champ.value = M.d[i]; b.redit(); b.style.flexBasis = '220px'; b.style.maxWidth = '330px'; b.style.display = b.hidden ? 'none' : ''; }); B.x.setAttribute('aria-pressed', !!M.x); B.suiv.hidden = !M.m.length; B.suiv.textContent = sel < 0 ? 'Choisir un meuble' : 'Meuble suivant'; B.tour.hidden = B.place.hidden = sel < 0;
      if (B.trois) { B.trois.setAttribute('aria-pressed', M.mode === 1); B.plac.setAttribute('aria-pressed', M.mode === 2); B.plus.hidden = M.m.length >= 30; B.ote.hidden = sel < 0; }
    }

    /* ── Le dessin ── */
    const geo = () => { const pc = !S.etroit, W = pc ? S.L - 430 : S.L, max = M.mode === 1 ? 13.6 : 10.6, u = Math.min((W - 66) / max, pc ? 47 : 41), H = pc ? 300 : 232, l = aff[1] + aff[2] + aff[3], y1 = pc ? 22 : 86; return {u, x: (pc ? 0 : 0) + 24 + W / 2 - l * u / 2, y: y1 + (H - 30 - aff[0] * u) / 2 - (pc ? 0 : 4), l, pc}; };
    function but() { return M.mode === 2 ? [M.d[0], larg() - plac(), plac(), 0] : [M.d[0], M.d[1], M.d[2], M.mode === 1 ? M.d[3] : 0]; }
    function texte(s, x, y, t, o) { const c = S.c; o = o || {}; const T = s.split(/(x)/).filter(Boolean), f = l => l === 'x' ? `italic 700 ${t * 1.14}px "Crimson Pro",Georgia,serif` : `${o.gras === 0 ? 500 : 700} ${t}px "DM Sans",sans-serif`; c.save(); c.textBaseline = 'middle'; c.textAlign = 'left'; let w = 0; T.forEach(u => { c.font = f(u); w += c.measureText(u).width; }); const e = o.max && w > o.max ? o.max / w : 1; c.translate(x, y); c.scale(e, e); let p = o.al === 'left' ? 0 : -w / 2;
      if (o.fond) { c.fillStyle = o.fond; c.beginPath(); c.roundRect(p - 7, -t * .8, w + 14, t * 1.6, t * .5); c.fill(); } c.fillStyle = o.c || '#2a2f55'; T.forEach(u => { c.font = f(u); c.fillText(u, p, 0); p += c.measureText(u).width; }); c.restore(); return w * e; }
    function meuble(m, G, z, ombre) {
      const f = CAT[m.k], c = S.c, e = G.u / PM; c.save(); c.translate(G.x + m.x * G.u, G.y + m.y * G.u - z * 40); c.rotate(m.r * Math.PI / 2); c.scale(1 + z * .25, 1 + z * .25); if (!f.bas) { c.shadowColor = 'rgba(40,25,10,.38)'; c.shadowBlur = 5 + z * 12; c.shadowOffsetX = 2; c.shadowOffsetY = 3 + z * 20; }
      f.p.forEach(p => S.img(p[0], p[1] * G.u, p[2] * G.u, {h: S.taille(p[0])[1] * e, ay: .5, rot: (p[3] || 0) * Math.PI / 2})); c.restore();
    }
    const sols = ['#e9c796', '#cfdcea', '#e5d3e6'];
    function sol(x, y, l, h, k, G, op) {                       // parquet, et un quadrillage d'un mètre
      const c = S.c; c.save(); c.globalAlpha *= op; c.beginPath(); c.rect(x, y, l, h); c.clip(); c.fillStyle = sols[k]; c.fillRect(x, y, l, h); const t = G.u / 4; c.fillStyle = k ? 'rgba(70,90,140,.07)' : 'rgba(130,80,30,.1)';
      for (let j = 0, v = G.y; v < y + h; v += t, j++) for (let w = G.x - ((j * 2.3) % 6) * t, i = 0; w < x + l; w += t * 6, i++) { c.globalAlpha = op * (.25 + .75 * ((j * 7 + i * 5 + k) % 4) / 3); c.fillRect(w + .6, v + .6, t * 6 - 1.2, t - 1.2); } c.restore();
    }
    const poignees = () => { const G = geo(), y = G.y + aff[0] * G.u / 2, L = [[0, G.x + G.l * G.u / 2, G.y + aff[0] * G.u]]; L.push([M.mode === 2 ? 2 : 1, G.x + aff[1] * G.u, y]); L.push([M.mode === 2 ? 1 : M.mode === 1 ? 3 : 2, G.x + G.l * G.u, y]); if (M.mode === 1) L.push([2, G.x + (aff[1] + aff[2]) * G.u, y]); return L; };
    const attrape = (x, y) => { const q = poignees().find(p => Math.hypot(x - p[1], y - p[2]) < 20); if (q) return {mur: q[0]}; const G = geo(), a = (x - G.x) / G.u, b = (y - G.y) / G.u; for (const bas of [0, 1]) for (let i = M.m.length - 1; i >= 0; i--) { const m = M.m[i], f = CAT[m.k]; if ((f.bas || 0) !== bas) continue; const [l, h] = m.r % 2 ? [f.h, f.l] : [f.l, f.h]; if (Math.abs(a - m.x) < Math.max(l / 2, .32) && Math.abs(b - m.y) < Math.max(h / 2, .32)) return {i, dx: m.x - a, dy: m.y - b, a, b}; } return null; };
    boutons(); dit();
    return {
      reussite(k, av) { while (M.livre < Math.min(S.n, DON.length)) livre(DON[M.livre], M.livre++); garde(); if (k > av && M.m.length && !M.x) S.dis(`On te livre ${CAT[M.m[M.m.length - 1].k].n}. Fais glisser les meubles pour les placer.`); },
      touche(q, x, y) {
        const G = geo();
        if (q === 'bas') { tient = attrape(x, y); if (!tient) { if (sel >= 0) { sel = -1; garde(); } return; } tient.bouge = 0; if (tient.i != null) { const o = M.m[tient.i]; tient.avant = sel >= 0 && M.m[sel] === o; M.m.splice(tient.i, 1); M.m.push(o); sel = tient.i = M.m.length - 1; chute = {}; garde(); } return true; }
        if (q === 'glisse' && tient) {
          const a = (x - G.x) / G.u, b = (y - G.y) / G.u; if (tient.i != null) { if (Math.hypot(a - tient.a, b - tient.b) > .15) tient.bouge = 1; if (tient.bouge) { const m = M.m[tient.i]; m.x = a + tient.dx; m.y = b + tient.dy; cale(); } return true; }
          const i = tient.mur; let v; if (i === 0) { if (tient.y0 == null) { tient.y0 = y; tient.v0 = M.d[0]; } v = tient.v0 + 2 * (y - tient.y0) / G.u; } else { if (tient.x0 == null) { tient.x0 = x; tient.v0 = M.d[i]; } v = tient.v0 + (M.mode === 2 && i === 2 ? -1 : 2) * (x - tient.x0) / G.u; }
          v = Math.round(borne(v, i ? (M.mode === 2 && i === 2 ? 1 : 2) : 3, i === 3 ? 3 : M.mode === 2 && i === 2 ? 3 : 5)); if (v !== M.d[i]) regle(i, v); return true;
        }
        if (q === 'haut' && tient) { if (tient.i != null) { if (!tient.bouge && tient.avant) { M.m[sel].r = (M.m[sel].r + 1) % 4; cale(); } garde(); } tient = null; }
        if (q === 'survol') return !!attrape(x, y);
      },
      dessine(t, dt) {
        const c = S.c, L = S.L; let bouge = false; but().forEach((v, i) => { const d = v - aff[i]; if (Math.abs(d) > .004) { aff[i] = S.calme || !dt ? v : aff[i] + d * Math.min(1, dt * 9); bouge = true; } else aff[i] = v; }); const ca = M.ab ? 1 : 0; if (abat !== ca) { abat = S.calme || !dt ? ca : borne(abat + Math.sign(ca - abat) * dt / .7, 0, 1); bouge = true; }
        const G = geo(), u = G.u, X = G.x, Y = G.y, W = G.l * u, H = aff[0] * u, e = EP * u, f = doux(abat);
        /* le jardin */
        let g = c.createLinearGradient(0, 0, L, 300); g.addColorStop(0, '#9be0b4'); g.addColorStop(1, '#79cfa2'); c.fillStyle = g; c.fillRect(0, 0, L, 300); c.fillStyle = 'rgba(255,255,255,.1)'; for (let x = -300; x < L; x += 64) { c.beginPath(); c.moveTo(x, 300); c.lineTo(x + 32, 300); c.lineTo(x + 192, 0); c.lineTo(x + 160, 0); c.fill(); }
        const A = (n, x, y, h) => { c.save(); c.shadowColor = 'rgba(20,80,60,.35)'; c.shadowBlur = 8; c.shadowOffsetX = 4; c.shadowOffsetY = 6; S.img(n, x, y, {h, ay: .5}); c.restore(); };
        if (G.pc) { [['arbre', 30, 40, 66], ['buisson', 84, 20, 30], ['arbre2', 24, 262, 74], ['buisson', 76, 284, 32], ['arbre', L - 426, 270, 56], ['buisson', L - 418, 20, 34]].forEach(p => A(...p)); } else { [['buisson', 12, 98, 30], ['arbre', L - 8, 288, 56], ['buisson', 8, 290, 34], ['buisson', L - 10, 96, 26]].forEach(p => A(...p)); }
        /* le sol, les murs */
        c.save(); c.shadowColor = 'rgba(20,50,50,.4)'; c.shadowBlur = 16; c.shadowOffsetY = 6; c.fillStyle = '#f4f2ee'; c.fillRect(X - e, Y - e, W + 2 * e, H + 2 * e); c.restore();
        sol(X, Y, W, H, 0, G, 1); const xs = [X + aff[1] * u, X + (aff[1] + aff[2]) * u]; if (M.mode !== 2 && f < 1) { sol(xs[0], Y, aff[2] * u, H, 1, G, 1 - f); if (aff[3] > .02) sol(xs[1], Y, aff[3] * u, H, 2, G, 1 - f); }
        c.fillStyle = 'rgba(60,50,80,.13)'; for (let i = 1; i < G.l - .01; i++) c.fillRect(X + i * u - .5, Y, 1, H); for (let j = 1; j < aff[0] - .01; j++) c.fillRect(X, Y + j * u - .5, W, 1);
        M.m.forEach((m, i) => { const q = chute[i]; let z = 0; if (q && q.t < 1) { q.t = Math.min(1, q.t + dt / .9); z = 1 - doux(q.t); bouge = true; } m._z = z; }); [1, 0].forEach(b => M.m.forEach((m, i) => { if (!!CAT[m.k].bas === !!b) meuble(m, G, m._z + (tient && tient.i === i && tient.bouge ? .25 : 0)); })); M.m.forEach(m => delete m._z);
        if (sel >= 0 && M.m[sel]) { const m = M.m[sel], q = CAT[m.k], [l, h] = m.r % 2 ? [q.h, q.l] : [q.l, q.h]; c.strokeStyle = '#2a2f55'; c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); c.roundRect(X + (m.x - l / 2) * u - 4, Y + (m.y - h / 2) * u - 4, l * u + 8, h * u + 8, 7); c.stroke(); c.setLineDash([]); }
        if (M.mode === 2) { c.save(); c.beginPath(); c.rect(xs[0], Y, aff[2] * u, H); c.clip(); c.fillStyle = '#7a6f96'; c.fillRect(xs[0], Y, aff[2] * u, H); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 3; for (let i = -H; i < aff[2] * u; i += 15) { c.beginPath(); c.moveTo(xs[0] + i, Y + H); c.lineTo(xs[0] + i + H, Y); c.stroke(); } c.restore(); texte('placard', xs[0] + aff[2] * u / 2, Y + H / 2 - 30, 16, {c: '#fff', max: aff[2] * u - 6}); }
        const mur = (x, y, l, h) => { c.fillStyle = '#4b5074'; c.fillRect(x, y, l, h); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(x, y, l, Math.min(2, h)); }; mur(X - e, Y - e, W + 2 * e, e * 1.6); mur(X - e, Y + H - e * .6, W + 2 * e, e * 1.6); mur(X - e, Y - e, e * 1.6, H + 2 * e); mur(X + W - e * .6, Y - e, e * 1.6, H + 2 * e);
        const vitre = (x, l) => { c.fillStyle = '#bfe6f7'; c.fillRect(x, Y - e + 1.5, l, e * 1.6 - 3); c.fillStyle = '#fff'; c.fillRect(x + l / 2 - 1, Y - e, 2, e * 1.6); }; const v1 = Math.min(1.1, aff[1] * .6) * u; vitre(X + aff[1] * u / 2 - v1 / 2, v1); if (M.mode !== 2) vitre(xs[0] + aff[2] * u / 2 - u * .55, u * 1.1);
        const cloison = (x, a) => { if (a <= 0) return; c.save(); c.globalAlpha = Math.min(1, a * 1.6); const h1 = (H * .68) * a; mur(x - e * .6, Y, e * 1.2, h1); mur(x - e * .6, Y + H * .68 + u * .78 + (1 - a) * (H * .32 - u * .78), e * 1.2, Math.max(0, H * .32 - u * .78) * a); c.restore(); if (a < 1) { c.fillStyle = `rgba(255,255,255,${.5 * Math.sin(a * Math.PI)})`; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(x + Math.sin(i * 5.3) * 26 * (1 - a), Y + H * (i + .5) / 9, 5 + 9 * (1 - a), 0, 7); c.fill(); } } };
        if (M.mode === 2) mur(xs[0] - e * .6, Y, e * 1.2, H); else { cloison(xs[0], 1 - f); if (aff[3] > .02) cloison(xs[1], 1 - f); if (f > 0) { c.save(); c.globalAlpha = f; c.setLineDash([4, 5]); c.strokeStyle = '#4b5074'; c.lineWidth = 1.5; for (const x of aff[3] > .02 ? xs : [xs[0]]) { c.beginPath(); c.moveTo(x, Y + 4); c.lineTo(x, Y + H - 4); c.stroke(); } c.restore(); } }
        /* les mesures et les poignées */
        const T = Math.max(15, S.px(13.5)), m = (s, x, y) => texte(s, x, y, T, {fond: '#fff'}), yl = Y - e - 13, n = v => String(Math.round(v)); m(P() + ' m', X - e - 20, Y + H / 2); m(M.x && M.mode !== 2 ? 'x' : n(but()[1]) + ' m', X + aff[1] * u / 2, yl); m(n(but()[2]) + ' m', xs[0] + aff[2] * u / 2, yl); if (M.mode === 1 && aff[3] > 1) m(M.d[3] + ' m', xs[1] + aff[3] * u / 2, yl);
        if (M.mode === 2) m(larg() + ' m', X + W * .22, Y + H + e + 11); poignees().forEach((p, i) => { c.fillStyle = '#fff'; c.strokeStyle = '#2a2f55'; c.lineWidth = 2; c.beginPath(); c.arc(p[1], p[2], 9, 0, 7); c.fill(); c.stroke(); c.save(); c.translate(p[1], p[2]); if (!p[0]) c.rotate(Math.PI / 2); c.fillStyle = '#2a2f55'; c.beginPath(); c.moveTo(-6, 0); c.lineTo(-2, -3.5); c.lineTo(-2, 3.5); c.moveTo(6, 0); c.lineTo(2, -3.5); c.lineTo(2, 3.5); c.fill(); c.restore(); });
        /* les deux calculs */
        const E = ecritures(), cx = G.pc ? L - 384 : 8, cw = G.pc ? 368 : L - 16, ch = G.pc ? 84 : 30; if (G.pc) { texte(M.mode === 2 ? 'Aire qui reste' : 'Aire totale', cx + 2, 42, 20, {al: 'left'}); }
        [0, 1].forEach(i => { const y = G.pc ? 62 + i * (ch + 14) : 6 + i * 33, on = i ? f : 1 - f; c.save(); c.shadowColor = 'rgba(20,60,60,.25)'; c.shadowBlur = 8; c.shadowOffsetY = 2; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(cx, y, cw, ch, 9); c.fill(); c.restore(); c.fillStyle = `rgba(255,209,94,${on * .6})`; c.beginPath(); c.roundRect(cx, y, cw, ch, 9); c.fill();
          if (G.pc) { texte([M.mode === 2 ? 'Toute la pièce moins le placard' : 'Avec ' + (M.mode === 1 ? 'les cloisons' : 'la cloison'), M.mode === 2 ? 'Directement ce qui reste' : 'Sans cloison'][i], cx + 14, y + 23, 15, {al: 'left', gras: 0}); texte(E[i], cx + 14, y + 55, 20, {al: 'left', max: cw - 28}); } else texte(E[i], L / 2, y + ch / 2 + .5, 17, {max: cw - 16}); });
        if (G.pc) texte('Chaque carreau fait 1 m².', cx + 2, 272, 15, {al: 'left', gras: 0});
        return bouge || !!tient;
      }
    };
  }
});
